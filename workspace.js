/* =========================================================
   PREPAREKORA STUDIO
   WORKSPACE INTERFACE CONTROLLER

   - Password gate and workspace lock
   - Navigation between workspace sections
   - Language switching
   - Dashboard statistics
   - Bulk question preview and clear button
   - A4 preview page selection
   - Project JSON import/export
   - Save and answer-key settings
   ========================================================= */

(function (window, document) {
    "use strict";

    const PASSWORD_KEY = "pk_studio_access_password_v1";
    const DEFAULT_PASSWORD = "08092003";

    const state = {
        initialized: false,
        activeView: "dashboard",
        previewPage: 1
    };

    const VIEW_NAMES = {
        dashboard: "Dashboard",
        content: "Question Input",
        pages: "Page Manager",
        design: "Design Settings",
        templates: "Templates",
        preview: "Live Preview",
        settings: "Settings"
    };

    function getElement(id) {
        return document.getElementById(id);
    }

    function getApp() {
        return window.PKStudioApp || null;
    }

    function getProject() {
        return getApp()?.getProject?.() || null;
    }

    function showMessage(element, message, type) {
        if (!element) return;

        element.textContent = message;
        element.dataset.status = type || "info";
        element.setAttribute("aria-live", "polite");
    }

    function getPassword() {
        try {
            return window.localStorage.getItem(PASSWORD_KEY) ||
                DEFAULT_PASSWORD;
        } catch (error) {
            return DEFAULT_PASSWORD;
        }
    }

    /* -----------------------------------------------------
       PASSWORD GATE
       ----------------------------------------------------- */

    function openWorkspace() {
        const gate = getElement("gateScreen");
        const workspace = getElement("workspace");

        if (gate) gate.hidden = true;
        if (workspace) workspace.hidden = false;

        const passwordInput = getElement("accessPassword");
        if (passwordInput) passwordInput.value = "";

        refreshDashboard();
        refreshPreviewSelector();

        window.dispatchEvent(
            new CustomEvent("pk:workspace-unlocked")
        );
    }

    function lockWorkspace() {
        const gate = getElement("gateScreen");
        const workspace = getElement("workspace");

        if (workspace) workspace.hidden = true;
        if (gate) gate.hidden = false;

        const passwordInput = getElement("accessPassword");
        if (passwordInput) {
            passwordInput.value = "";
            passwordInput.focus();
        }

        window.dispatchEvent(
            new CustomEvent("pk:workspace-locked")
        );
    }

    function bindLogin() {
        const form = getElement("loginForm");

        if (!form) return;

        form.addEventListener("submit", function (event) {
            event.preventDefault();

            const input = getElement("accessPassword");
            const message = getElement("loginMessage");

            if (!input) return;

            if (input.value === getPassword()) {
                showMessage(message, "", "success");
                openWorkspace();
            } else {
                showMessage(
                    message,
                    state.language === "as"
                        ? "ভুল পাছৱৰ্ড। পুনৰ চেষ্টা কৰক।"
                        : "Incorrect password. Please try again.",
                    "error"
                );

                input.value = "";
                input.focus();
            }
        });

        const lock = getElement("lockWorkspace");

        if (lock) {
            lock.addEventListener("click", lockWorkspace);
        }
    }

    /* -----------------------------------------------------
       PASSWORD SETTINGS
       ----------------------------------------------------- */

    function bindPasswordSettings() {
        const form = getElement("passwordSettingsForm");

        if (!form) return;

        form.addEventListener("submit", function (event) {
            event.preventDefault();

            const first = getElement("newAccessPassword");
            const second = getElement("confirmAccessPassword");
            const message = getElement("passwordSettingsMessage");

            if (!first || !second) return;

            const password = first.value.trim();

            if (password.length < 4 || password.length > 32) {
                showMessage(
                    message,
                    state.language === "as"
                        ? "পাছৱৰ্ড ৪ৰ পৰা ৩২ আখৰৰ ভিতৰত হ'ব লাগিব।"
                        : "Password must contain between 4 and 32 characters.",
                    "error"
                );
                return;
            }

            if (password !== second.value) {
                showMessage(
                    message,
                    state.language === "as"
                        ? "দুয়োটা পাছৱৰ্ড মিল নাই।"
                        : "The passwords do not match.",
                    "error"
                );
                return;
            }

            try {
                window.localStorage.setItem(PASSWORD_KEY, password);

                first.value = "";
                second.value = "";

                showMessage(
                    message,
                    state.language === "as"
                        ? "পাছৱৰ্ড সফলভাৱে সলনি কৰা হৈছে।"
                        : "Workspace password updated successfully.",
                    "success"
                );

            } catch (error) {
                console.error("Password update failed:", error);

                showMessage(
                    message,
                    "Could not update the password in this browser.",
                    "error"
                );
            }
        });
    }

    /* -----------------------------------------------------
       NAVIGATION
       ----------------------------------------------------- */

    function openView(viewName) {
        if (!VIEW_NAMES[viewName]) return;

        state.activeView = viewName;

        document.querySelectorAll("[data-page-view]").forEach(function (panel) {
            const active = panel.dataset.pageView === viewName;

            panel.classList.toggle("is-active", active);
            panel.hidden = !active;
        });

        document.querySelectorAll("[data-view]").forEach(function (button) {
            const active = button.dataset.view === viewName;

            button.classList.toggle("is-active", active);

            if (button.matches("button")) {
                button.setAttribute("aria-current", active ? "page" : "false");
            }
        });

        const title = getElement("currentViewTitle");

        if (title) {
            title.textContent = VIEW_NAMES[viewName];
            title.removeAttribute("data-i18n");
        }

        if (viewName === "dashboard") {
            refreshDashboard();
        }

        if (viewName === "preview") {
            refreshPreview();
        }

        window.dispatchEvent(
            new CustomEvent("pk:view-changed", {
                detail: { view: viewName }
            })
        );
    }

    function bindNavigation() {
        document.querySelectorAll("[data-view]").forEach(function (button) {
            button.addEventListener("click", function () {
                openView(button.dataset.view);
            });
        });
    }

    /* -----------------------------------------------------
       LANGUAGE BUTTONS
       ----------------------------------------------------- */

    function setLanguage(language) {
        const cleanLanguage = language === "as" ? "as" : "en";

        state.language = cleanLanguage;

        const app = getApp();

        if (app && typeof app.setLanguage === "function") {
            app.setLanguage(cleanLanguage);
        }

        document.querySelectorAll("[data-set-language]").forEach(function (button) {
            const active = button.dataset.setLanguage === cleanLanguage;

            button.classList.toggle("is-active", active);
            button.setAttribute("aria-pressed", String(active));
        });

        const defaultLanguage = getElement("defaultLanguage");

        if (defaultLanguage) {
            defaultLanguage.value = cleanLanguage;
        }

        refreshDashboard();
        refreshPreviewSelector();

        window.dispatchEvent(
            new CustomEvent("pk:workspace-language-changed", {
                detail: { language: cleanLanguage }
            })
        );
    }

    function bindLanguageButtons() {
        document.querySelectorAll("[data-set-language]").forEach(function (button) {
            button.addEventListener("click", function () {
                setLanguage(button.dataset.setLanguage);
            });
        });

        const defaultLanguage = getElement("defaultLanguage");

        if (defaultLanguage) {
            defaultLanguage.addEventListener("change", function () {
                setLanguage(defaultLanguage.value);
            });
        }
    }

    /* -----------------------------------------------------
       DASHBOARD STATISTICS
       ----------------------------------------------------- */

    function refreshDashboard() {
        const project = getProject();

        if (!project) return;

        const subjects = Array.isArray(project.subjects)
            ? project.subjects.filter(subject => subject.enabled !== false)
            : [];

        const questionCount = subjects.reduce(function (total, subject) {
            return total + (Array.isArray(subject.questions)
                ? subject.questions.length
                : 0);
        }, 0);

        const totalQuestions = getElement("totalQuestions");
        const totalSubjects = getElement("totalSubjects");
        const totalPages = getElement("totalPages");

        if (totalQuestions) {
            totalQuestions.textContent = questionCount;
        }

        if (totalSubjects) {
            totalSubjects.textContent = subjects.length;
        }

        let pages = [];

        try {
            pages = window.PKStudioExport?.getPagePlan?.(project) || [];
        } catch (error) {
            console.warn("Could not calculate page count:", error);
        }

        if (totalPages) {
            totalPages.textContent = pages.length;
        }

        const dashboardStatus = getElement("dashboardStatus");

        if (dashboardStatus) {
            dashboardStatus.textContent = questionCount
                ? (state.language === "as"
                    ? questionCount + "টা প্ৰশ্ন প্ৰস্তুত কৰা হৈছে।"
                    : questionCount + " questions ready for document generation.")
                : (state.language === "as"
                    ? "এতিয়ালৈকে কোনো প্ৰশ্ন যোগ কৰা হোৱা নাই।"
                    : "No questions have been added yet.");
        }
    }

    /* -----------------------------------------------------
       BULK INPUT CONTROLS
       ----------------------------------------------------- */

    function bindBulkControls() {
        const input = getElement("bulkQuestionsInput");
        const count = getElement("inputCharacterCount");
        const clear = getElement("clearBulkQuestions");

        if (input && count) {
            const updateCount = function () {
                count.textContent = input.value.length + " characters";
            };

            input.addEventListener("input", updateCount);
            updateCount();
        }

        if (clear && input) {
            clear.addEventListener("click", function () {
                input.value = "";

                if (count) {
                    count.textContent = "0 characters";
                }

                showMessage(getElement("bulkStatus"), "", "info");
            });
        }

        const process = getElement("processBulkQuestions");

        if (process) {
            process.addEventListener("click", function () {
                if (getApp()?.importBulkQuestions?.()) {
                    refreshDashboard();
                }
            });
        }

        window.addEventListener("pk:project-saved", refreshDashboard);
        window.addEventListener("pk:studio-updated", refreshDashboard);
    }

    /* -----------------------------------------------------
       PREVIEW PAGE SELECTOR
       ----------------------------------------------------- */

    function refreshPreviewSelector() {
        const select = getElement("previewPageSelect");

        if (!select) return;

        const exporter = window.PKStudioExport;
        const project = getProject();

        if (!exporter || !project) return;

        let pages;

        try {
            pages = exporter.getPagePlan(project);
        } catch (error) {
            console.warn("Preview page list unavailable:", error);
            return;
        }

        const previous = Number(select.value) || state.previewPage;

        select.replaceChildren();

        pages.forEach(function (page) {
            const option = document.createElement("option");

            option.value = String(page.pageNumber);
            option.textContent =
                "Page " + page.pageNumber + " — " + page.title;

            select.appendChild(option);
        });

        if (pages.length) {
            state.previewPage = Math.min(
                Math.max(previous, 1),
                pages.length
            );

            select.value = String(state.previewPage);
        }

        const count = getElement("previewPageCount");

        if (count) {
            count.textContent = pages.length + " pages";
        }
    }

    function selectPreviewPage(pageNumber) {
        const frame = document.querySelector(
            "#previewCanvas iframe, #previewCanvas iframe.pk-live-preview-frame"
        );

        if (!frame || !frame.contentDocument) return;

        const pages = frame.contentDocument.querySelectorAll(".pk-page");

        if (!pages.length) return;

        const selected = Math.min(
            Math.max(Number(pageNumber) || 1, 1),
            pages.length
        );

        state.previewPage = selected;

        pages.forEach(function (page, index) {
            page.style.display = index + 1 === selected ? "block" : "none";
        });
    }

    function refreshPreview() {
        const app = getApp();

        if (app && typeof app.renderPreview === "function") {
            Promise.resolve(app.renderPreview()).then(function (success) {
                if (success) {
                    refreshPreviewSelector();

                    window.setTimeout(function () {
                        selectPreviewPage(state.previewPage);
                    }, 100);
                }
            });
        }
    }

    function bindPreview() {
        const select = getElement("previewPageSelect");
        const refresh = getElement("refreshPreview");

        if (select) {
            select.addEventListener("change", function () {
                selectPreviewPage(select.value);
            });
        }

        if (refresh) {
            refresh.addEventListener("click", refreshPreview);
        }

        window.addEventListener("pk:preview-updated", function () {
            refreshPreviewSelector();

            window.setTimeout(function () {
                selectPreviewPage(state.previewPage);
            }, 100);
        });
    }

    /* -----------------------------------------------------
       SAVE BUTTON
       ----------------------------------------------------- */

    function bindSaveButton() {
        const button = getElement("saveProject");

        if (!button) return;

        button.addEventListener("click", function () {
            const success = getApp()?.save?.();

            if (success) {
                button.textContent =
                    state.language === "as" ? "সংৰক্ষিত" : "Saved";

                window.setTimeout(function () {
                    button.textContent =
                        state.language === "as" ? "সংৰক্ষণ" : "Save";
                }, 1500);
            }
        });
    }

    /* -----------------------------------------------------
       ANSWER KEY SETTINGS
       ----------------------------------------------------- */

    function bindAnswerKeySettings() {
        const select = getElement("answerKeyMode");

        if (!select) return;

        const project = getProject();
        if (!project) return;

        const output = project.settings.output || {};

        select.value = output.answerKeyMode || "separate";

        select.addEventListener("change", function () {
            const currentProject = getProject();

            if (!currentProject) return;

            currentProject.settings.output.answerKeyMode = select.value;

            // Export engine currently supports a separate answer-key section
            // or hiding the answer key.
            currentProject.settings.output.includeAnswerKey =
                select.value !== "hidden";

            getApp()?.scheduleSave?.();
            getApp()?.schedulePreview?.();
            refreshDashboard();
        });
    }

    /* -----------------------------------------------------
       TABLE OF CONTENTS SETTINGS
       ----------------------------------------------------- */

    function bindTocSettings() {
        const select = getElement("tocMode");

        if (!select) return;

        const project = getProject();
        if (!project) return;

        project.settings.toc = project.settings.toc || {};

        select.value = project.settings.toc.mode || "automatic";

        select.addEventListener("change", function () {
            const currentProject = getProject();

            if (!currentProject) return;

            currentProject.settings.toc = currentProject.settings.toc || {};
            currentProject.settings.toc.mode = select.value;

            getApp()?.scheduleSave?.();
            getApp()?.schedulePreview?.();
        });
    }

    /* -----------------------------------------------------
       PROJECT BACKUP EXPORT
       ----------------------------------------------------- */

    function downloadJSON(data, filename) {
        const blob = new Blob(
            [JSON.stringify(data, null, 2)],
            { type: "application/json;charset=utf-8" }
        );

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = filename;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.setTimeout(function () {
            URL.revokeObjectURL(url);
        }, 1000);
    }

    function bindProjectBackup() {
        const exportButton = getElement("exportProject");
        const importButton = getElement("importProjectButton");
        const fileInput = getElement("importProjectFile");

        if (exportButton) {
            exportButton.addEventListener("click", function () {
                const project = getProject();
                if (!project) return;

                const name = String(project.title || "PrepareKora-Project")
                    .trim()
                    .replace(/[^a-z0-9-_]+/gi, "-");

                downloadJSON(
                    project,
                    name + ".json"
                );
            });
        }

        if (importButton && fileInput) {
            importButton.addEventListener("click", function () {
                fileInput.click();
            });

            fileInput.addEventListener("change", async function () {
                const file = fileInput.files?.[0];

                if (!file) return;

                try {
                    const text = await file.text();
                    const project = JSON.parse(text);

                    if (
                        !project ||
                        typeof project !== "object" ||
                        !Array.isArray(project.pages) ||
                        !Array.isArray(project.subjects)
                    ) {
                        throw new Error("Invalid PrepareKora project file.");
                    }

                    const confirmed = window.confirm(
                        state.language === "as"
                            ? "বৰ্তমানৰ প্ৰজেক্টৰ সলনি আমদানি কৰা প্ৰজেক্ট ব্যৱহাৰ কৰিবনে?"
                            : "Replace the current project with this imported project?"
                    );

                    if (!confirmed) return;

                    getApp()?.setProject?.(project);

                    refreshDashboard();
                    refreshPreviewSelector();
                    refreshPreview();

                    window.alert(
                        state.language === "as"
                            ? "প্ৰজেক্ট সফলভাৱে আমদানি কৰা হৈছে।"
                            : "Project imported successfully."
                    );

                } catch (error) {
                    console.error("Project import failed:", error);

                    window.alert(
                        error.message || "Could not import project."
                    );

                } finally {
                    fileInput.value = "";
                }
            });
        }
    }

    /* -----------------------------------------------------
       LANGUAGE URL DISPLAY
       ----------------------------------------------------- */

    function updateLanguageURL() {
        const display = getElement("languageUrlDisplay");

        if (!display) return;

        display.textContent =
            state.language === "as"
                ? "Current interface language: Assamese"
                : "Current interface language: English";
    }

    /* -----------------------------------------------------
       INITIALIZATION
       ----------------------------------------------------- */

    function initialize() {
        if (state.initialized) return;

        const app = getApp();

        if (!app || !app.getProject?.()) {
            return;
        }

        state.initialized = true;

        state.language =
            getProject()?.settings?.language === "as" ? "as" : "en";

        bindLogin();
        bindPasswordSettings();
        bindNavigation();
        bindLanguageButtons();
        bindBulkControls();
        bindPreview();
        bindSaveButton();
        bindAnswerKeySettings();
        bindTocSettings();
        bindProjectBackup();

        setLanguage(state.language);
        refreshDashboard();
        refreshPreviewSelector();
        updateLanguageURL();

        window.addEventListener("pk:language-changed", function () {
            state.language =
                getProject()?.settings?.language === "as" ? "as" : "en";

            updateLanguageURL();
        });
    }

    const API = Object.freeze({
        initialize: initialize,
        openView: openView,
        openWorkspace: openWorkspace,
        lockWorkspace: lockWorkspace,
        setLanguage: setLanguage,
        refreshDashboard: refreshDashboard,
        refreshPreview: refreshPreview
    });

    window.PKStudioWorkspace = API;

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, { once: true });
    } else {
        initialize();
    }

    window.addEventListener("pk:studio-ready", initialize);

})(window, document);
