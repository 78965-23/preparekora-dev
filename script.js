/* =========================================================
   PREPAREKORA STUDIO
   MAIN APPLICATION CONTROLLER

   - Shared project initialization
   - Automatic local saving
   - Restore saved project
   - Customization integration
   - Live text-based PDF preview
   - Bulk MCQ import
   - English / Assamese selection
   - PDF export integration
   ========================================================= */

(function (window, document) {
    "use strict";

    const STORAGE_KEY = "pk_studio_project_v1";
    const SAVE_DELAY = 450;
    const PREVIEW_DELAY = 350;

    const state = {
        project: null,
        language: "en",
        saveTimer: null,
        previewTimer: null,
        initialized: false,
        saving: false,
        previewFrame: null
    };

    const messages = {
        en: {
            saved: "All changes saved",
            saving: "Saving changes...",
            saveError: "Could not save changes",
            restored: "Previous project restored",
            ready: "Workspace ready",
            noSubject: "Please select a subject first.",
            noQuestions: "No valid questions found.",
            imported: "questions imported successfully.",
            importError: "Could not import questions.",
            missingAnswer: "Some questions have no correct answer.",
            previewError: "Preview could not be generated.",
            exportError: "PDF export is not available.",
            invalidProject: "Invalid project data."
        },
        as: {
            saved: "সকলো পৰিৱৰ্তন সংৰক্ষণ কৰা হৈছে",
            saving: "সংৰক্ষণ কৰা হৈছে...",
            saveError: "পৰিৱৰ্তন সংৰক্ষণ কৰিব পৰা নগ'ল",
            restored: "পূৰ্বৰ প্ৰজেক্ট পুনৰুদ্ধাৰ কৰা হৈছে",
            ready: "ৱৰ্কস্পেচ সাজু",
            noSubject: "প্ৰথমে এটা বিষয় বাছনি কৰক।",
            noQuestions: "কোনো শুদ্ধ প্ৰশ্ন পোৱা নগ'ল।",
            imported: "টা প্ৰশ্ন সফলভাৱে যোগ কৰা হৈছে।",
            importError: "প্ৰশ্ন যোগ কৰিব পৰা নগ'ল।",
            missingAnswer: "কিছুমান প্ৰশ্নৰ শুদ্ধ উত্তৰ দিয়া হোৱা নাই।",
            previewError: "প্ৰিভিউ প্ৰস্তুত কৰিব পৰা নগ'ল।",
            exportError: "PDF এক্সপ'ৰ্ট উপলব্ধ নহয়।",
            invalidProject: "প্ৰজেক্টৰ ডাটা শুদ্ধ নহয়।"
        }
    };

    /* -----------------------------------------------------
       GENERAL HELPERS
       ----------------------------------------------------- */

    function t(key) {
        return messages[state.language]?.[key] ||
            messages.en[key] ||
            key;
    }

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function createId(prefix) {
        const id = window.crypto &&
            typeof window.crypto.randomUUID === "function"
            ? window.crypto.randomUUID().replace(/-/g, "")
            : Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

        return (prefix || "pk") + "-" + id;
    }

    function getElement(id) {
        return document.getElementById(id);
    }

    function setStatus(message, type) {
        const ids = [
            "saveStatus",
            "autoSaveStatus",
            "projectSaveStatus"
        ];

        ids.forEach(function (id) {
            const element = getElement(id);
            if (!element) return;

            element.textContent = message;
            element.dataset.status = type || "info";
            element.setAttribute("aria-live", "polite");
        });
    }

    function showMessage(message, type) {
        const targets = [
            "bulkImportStatus",
            "bulkStatus",
            "formStatus"
        ];

        let displayed = false;

        targets.forEach(function (id) {
            const element = getElement(id);
            if (!element) return;

            element.textContent = message;
            element.dataset.status = type || "info";
            displayed = true;
        });

        if (!displayed) {
            console.info("[PrepareKora Studio]", message);
        }
    }

    function isValidProject(project) {
        return Boolean(
            project &&
            typeof project === "object" &&
            Array.isArray(project.pages) &&
            Array.isArray(project.subjects)
        );
    }

    /* -----------------------------------------------------
       DEFAULT PROJECT
       ----------------------------------------------------- */

    function createField(value, type) {
        const field = {
            value: value,
            visible: true,
            style: {}
        };

        if (type) field.type = type;

        return field;
    }

    function createPageStyle() {
        if (
            window.PKStudioData &&
            typeof window.PKStudioData.createPageStyle === "function"
        ) {
            return window.PKStudioData.createPageStyle("standard");
        }

        return {
            colors: {
                primary: "#174b38",
                secondary: "#68736d",
                background: "#ffffff",
                surface: "#ffffff",
                text: "#202520",
                border: "#d8ded9",
                accent: "#174b38",
                answer: "#174b38"
            },
            background: {
                type: "solid",
                value: "#ffffff",
                imageAssetId: null
            },
            margins: {
                top: 12.7,
                bottom: 12.7,
                left: 12.7,
                right: 12.7
            },
            padding: {
                top: 0,
                bottom: 0,
                left: 0,
                right: 0
            },
            typography: {
                titleSize: 28,
                subtitleSize: 14,
                bodySize: 11,
                questionSize: 10.5,
                optionSize: 9.5,
                answerSize: 9,
                labelSize: 10,
                lineHeight: 1.5,
                fontFamily: "Arial",
                textAlign: "left"
            }
        };
    }

    function createDefaultProject() {
        const data = window.PKStudioData;

        if (data) {
            const factories = [
                "createDefaultProject",
                "getDefaultProject",
                "createInitialProject"
            ];

            for (const name of factories) {
                if (typeof data[name] === "function") {
                    try {
                        const project = data[name]();

                        if (isValidProject(project)) {
                            return project;
                        }
                    } catch (error) {
                        console.warn(
                            "Project factory failed:",
                            name,
                            error
                        );
                    }
                }
            }

            const presets = [
                data.DEFAULT_PROJECT,
                data.defaultProject,
                data.INITIAL_PROJECT
            ];

            for (const preset of presets) {
                if (isValidProject(preset)) {
                    return clone(preset);
                }
            }
        }

        const pages = [
            {
                id: "front-cover",
                title: "Front Cover",
                type: "cover",
                order: 1,
                enabled: true,
                style: createPageStyle(),
                fields: {
                    brand: createField("preparekora.in"),
                    edition: createField(""),
                    topText: createField(""),
                    title: createField(""),
                    grade: createField(""),
                    subtitle: createField(""),
                    subjects: createField([]),
                    image: createField(null, "image"),
                    imageBadge: createField(""),
                    imageEdition: createField(""),
                    footer: createField("")
                }
            },
            {
                id: "introduction",
                title: "Introduction",
                type: "introduction",
                order: 2,
                enabled: true,
                style: createPageStyle(),
                fields: {
                    heading: createField("Introduction"),
                    paragraphs: createField([], "paragraphs")
                }
            },
            {
                id: "disclaimer",
                title: "Disclaimer",
                type: "disclaimer",
                order: 3,
                enabled: true,
                style: createPageStyle(),
                fields: {
                    heading: createField("Disclaimer"),
                    paragraphs: createField([], "paragraphs")
                }
            },
            {
                id: "copyright",
                title: "Copyright",
                type: "copyright",
                order: 4,
                enabled: true,
                style: createPageStyle(),
                fields: {
                    heading: createField("Copyright"),
                    copyrightNotice: createField(""),
                    owner: createField(""),
                    additionalNotice: createField(""),
                    paragraphs: createField([], "paragraphs")
                }
            },
            {
                id: "contents",
                title: "Table of Contents",
                type: "contents",
                order: 5,
                enabled: true,
                style: createPageStyle(),
                fields: {
                    heading: createField("Table of Contents"),
                    topicHeading: createField("Topic"),
                    pageHeading: createField("Page"),
                    rows: createField([], "collection")
                }
            }
        ];

        return {
            id: createId("project"),
            title: "PrepareKora Question Paper",
            language: "en",
            pages: pages,
            subjects: [],
            assets: {},
            settings: {
                language: "en",
                output: {
                    includeQuestions: true,
                    includeAnswerKey: true
                }
            },
            metadata: {
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                version: 1
            }
        };
    }

    function normalizeProject(project) {
        if (!isValidProject(project)) {
            throw new Error(t("invalidProject"));
        }

        project.subjects = Array.isArray(project.subjects)
            ? project.subjects
            : [];

        project.assets = project.assets &&
            typeof project.assets === "object"
            ? project.assets
            : {};

        project.settings = project.settings &&
            typeof project.settings === "object"
            ? project.settings
            : {};

        project.settings.output = project.settings.output &&
            typeof project.settings.output === "object"
            ? project.settings.output
            : {};

        if (
            typeof project.settings.output.includeQuestions !== "boolean"
        ) {
            project.settings.output.includeQuestions = true;
        }

        if (
            typeof project.settings.output.includeAnswerKey !== "boolean"
        ) {
            project.settings.output.includeAnswerKey = true;
        }

        project.subjects.forEach(function (subject, index) {
            if (!subject.id) subject.id = createId("subject");
            if (!Array.isArray(subject.questions)) subject.questions = [];
            if (typeof subject.enabled !== "boolean") subject.enabled = true;
            if (!Number.isFinite(Number(subject.order))) subject.order = index + 1;
        });

        project.pages.forEach(function (page, index) {
            if (!page.id) page.id = createId("page");
            if (!page.fields || typeof page.fields !== "object") page.fields = {};
            if (!page.style) page.style = createPageStyle();
            if (typeof page.enabled !== "boolean") page.enabled = true;
            if (!Number.isFinite(Number(page.order))) page.order = index + 1;
        });

        project.settings.language =
            project.settings.language === "as" ? "as" : "en";

        if (!project.metadata) project.metadata = {};
        if (!project.metadata.createdAt) {
            project.metadata.createdAt = new Date().toISOString();
        }

        return project;
    }

    /* -----------------------------------------------------
       LOCAL PROJECT STORAGE
       ----------------------------------------------------- */

    function loadSavedProject() {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;

            const project = JSON.parse(raw);

            if (!isValidProject(project)) {
                console.warn("Saved project data is invalid.");
                return null;
            }

            return normalizeProject(project);
        } catch (error) {
            console.warn("Could not restore saved project:", error);
            return null;
        }
    }

    function saveProjectNow() {
        if (!state.project || state.saving) return false;

        state.saving = true;
        setStatus(t("saving"), "saving");

        try {
            state.project.metadata = state.project.metadata || {};
            state.project.metadata.updatedAt = new Date().toISOString();

            const serialized = JSON.stringify(state.project);

            window.localStorage.setItem(STORAGE_KEY, serialized);

            window.PKStudioProject = state.project;

            setStatus(t("saved"), "saved");

            window.dispatchEvent(
                new CustomEvent("pk:project-saved", {
                    detail: {
                        project: state.project,
                        savedAt: state.project.metadata.updatedAt
                    }
                })
            );

            return true;

        } catch (error) {
            console.error("Project save failed:", error);
            setStatus(t("saveError"), "error");
            return false;

        } finally {
            state.saving = false;
        }
    }

    function scheduleSave() {
        if (state.saveTimer) {
            window.clearTimeout(state.saveTimer);
        }

        setStatus(t("saving"), "saving");

        state.saveTimer = window.setTimeout(function () {
            state.saveTimer = null;
            saveProjectNow();
        }, SAVE_DELAY);
    }

    function restoreProject() {
        const restored = loadSavedProject();

        if (restored) {
            state.project = restored;
            return true;
        }

        state.project = normalizeProject(createDefaultProject());
        return false;
    }

    /* -----------------------------------------------------
       LIVE PREVIEW
       ----------------------------------------------------- */

    function findPreviewTarget() {
        const selectors = [
            "[data-live-preview]",
            "#livePreview",
            "#previewContainer",
            "#previewArea",
            "#previewStage"
        ];

        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element) return element;
        }

        return null;
    }

    function getPreviewFrame() {
        const target = findPreviewTarget();

        if (!target) return null;

        if (target.tagName === "IFRAME") {
            state.previewFrame = target;
            return target;
        }

        let frame = target.querySelector("iframe.pk-live-preview-frame");

        if (!frame) {
            frame = document.createElement("iframe");
            frame.className = "pk-live-preview-frame";
            frame.title = "Question paper live preview";
            frame.setAttribute("loading", "eager");
            frame.setAttribute("sandbox", "allow-same-origin");

            frame.style.display = "block";
            frame.style.width = "100%";
            frame.style.minWidth = "820px";
            frame.style.height = "850px";
            frame.style.border = "0";
            frame.style.background = "#e8ebe9";

            target.replaceChildren(frame);
        }

        state.previewFrame = frame;
        return frame;
    }

    async function renderPreview() {
        if (!state.project) return false;

        const exporter = window.PKStudioExport;

        if (!exporter ||
            typeof exporter.buildDocument !== "function") {
            return false;
        }

        const frame = getPreviewFrame();

        if (!frame) return false;

        try {
            const result = await exporter.buildDocument(
                state.project,
                { language: state.language }
            );

            if (!result || !result.html) {
                throw new Error("Preview document is empty.");
            }

            frame.srcdoc = result.html;

            const meta = getElement("previewMeta");
            if (meta) {
                meta.textContent =
                    result.pageCount + " pages · A4 · Digital text preview";
            }

            window.dispatchEvent(
                new CustomEvent("pk:preview-updated", {
                    detail: {
                        pageCount: result.pageCount,
                        language: result.language
                    }
                })
            );

            return true;

        } catch (error) {
            console.error("Preview generation failed:", error);
            showMessage(t("previewError"), "error");
            return false;
        }
    }

    function schedulePreview() {
        if (state.previewTimer) {
            window.clearTimeout(state.previewTimer);
        }

        state.previewTimer = window.setTimeout(function () {
            state.previewTimer = null;
            renderPreview();
        }, PREVIEW_DELAY);
    }

    /* -----------------------------------------------------
       PROJECT CHANGE HANDLING
       ----------------------------------------------------- */

    function handleProjectChange(project, reason) {
        if (project && isValidProject(project)) {
            state.project = project;
            window.PKStudioProject = project;
        }

        scheduleSave();
        schedulePreview();

        window.dispatchEvent(
            new CustomEvent("pk:studio-updated", {
                detail: {
                    reason: reason || "project-change",
                    project: state.project
                }
            })
        );
    }

    /* -----------------------------------------------------
       LANGUAGE
       ----------------------------------------------------- */

    function applyLanguage(language) {
        state.language = language === "as" ? "as" : "en";

        if (state.project) {
            state.project.settings.language = state.language;
            state.project.language = state.language;
        }

        document.documentElement.dataset.language = state.language;
        document.documentElement.lang =
            state.language === "as" ? "as" : "en";

        if (
            window.PKStudioCustomize &&
            typeof window.PKStudioCustomize.setLanguage === "function"
        ) {
            window.PKStudioCustomize.setLanguage(state.language);
        }

        if (
            window.PKStudioExport &&
            typeof window.PKStudioExport.setLanguage === "function"
        ) {
            window.PKStudioExport.setLanguage(state.language);
        }

        scheduleSave();
        schedulePreview();

        window.dispatchEvent(
            new CustomEvent("pk:language-changed", {
                detail: { language: state.language }
            })
        );
    }

    function bindLanguageControls() {
        const controls = document.querySelectorAll(
            "#languageSelect, #uiLanguage, [data-language-select]"
        );

        controls.forEach(function (control) {
            control.value = state.language;

            control.addEventListener("change", function () {
                applyLanguage(control.value);
            });
        });
    }

    /* -----------------------------------------------------
       BULK QUESTION PARSER
       Supports:
       1: Question
       A) Option A
       B) Option B
       C) Option C
       D) Option D
       Answer: B
       ----------------------------------------------------- */

    function parseBulkQuestions(rawText) {
        const lines = String(rawText || "").split(/\r?\n/);
        const questions = [];
        let current = null;

        function startQuestion(text) {
            current = {
                q: text.trim(),
                options: ["", "", "", ""],
                answer: null
            };
            questions.push(current);
        }

        function finishQuestion() {
            if (!current) return;

            current.q = current.q.trim();
            current.options = current.options.map(value => value.trim());

            if (!current.q) {
                questions.pop();
                current = null;
                return;
            }

            current = null;
        }

        for (const originalLine of lines) {
            const line = originalLine.trim();

            if (!line) continue;

            const numbered = line.match(
                /^\s*(?:Q\s*)?(\d+)\s*[:.)-]\s*(.+)$/i
            );

            const qPrefix = line.match(/^Q\s*:\s*(.+)$/i);

            if (numbered || qPrefix) {
                finishQuestion();
                startQuestion((numbered ? numbered[2] : qPrefix[1]).trim());
                continue;
            }

            if (!current) continue;

            const answerMatch = line.match(
                /^(?:ans(?:wer)?|correct(?:\s+answer)?)\s*[:=-]\s*(.+)$/i
            );

            if (answerMatch) {
                const answerText = answerMatch[1].trim().toUpperCase();
                const letter = answerText.match(/^[A-D]$/);

                if (letter) {
                    current.answer = letter[0].charCodeAt(0) - 65;
                } else if (/^[1-4]$/.test(answerText)) {
                    current.answer = Number(answerText) - 1;
                } else {
                    const optionIndex = current.options.findIndex(
                        option => option.toLowerCase() === answerMatch[1].trim().toLowerCase()
                    );

                    if (optionIndex >= 0) current.answer = optionIndex;
                }

                continue;
            }

            const optionMatch = line.match(
                /^\s*(?:\(?([A-D])\)?[.)\]:-]|\[([A-D])\])\s*(.+)$/i
            );

            if (optionMatch) {
                const letter = (optionMatch[1] || optionMatch[2]).toUpperCase();
                const index = letter.charCodeAt(0) - 65;
                current.options[index] = optionMatch[3].trim();
                continue;
            }

            const nextEmpty = current.options.findIndex(option => !option);

            if (nextEmpty >= 0) {
                current.options[nextEmpty] = line;
            } else {
                current.q += " " + line;
            }
        }

        finishQuestion();

        return questions.filter(function (question) {
            return question.q &&
                question.options.length === 4 &&
                question.options.every(Boolean);
        });
    }

    /* -----------------------------------------------------
       BULK QUESTION IMPORT
       ----------------------------------------------------- */

    function getBulkInput() {
        const selectors = [
            "#bulkQuestionInput",
            "#bulkQuestionsInput",
            "#bulkInput",
            "[data-bulk-questions]"
        ];

        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element) return element;
        }

        return null;
    }

    function getSelectedSubject() {
        const select = getElement("bulkSubjectSelect");
        if (!select || !select.value) return null;

        return state.project.subjects.find(
            subject => subject.id === select.value
        ) || null;
    }

    function importBulkQuestions() {
        const input = getBulkInput();
        const subject = getSelectedSubject();

        if (!subject) {
            showMessage(t("noSubject"), "error");
            return false;
        }

        if (!input || !input.value.trim()) {
            showMessage(t("noQuestions"), "error");
            return false;
        }

        try {
            const parsed = parseBulkQuestions(input.value);

            if (!parsed.length) {
                showMessage(t("noQuestions"), "error");
                return false;
            }

            subject.questions = Array.isArray(subject.questions)
                ? subject.questions
                : [];

            const missingAnswers = parsed.some(
                question => question.answer === null
            );

            subject.questions.push(...parsed);

            input.value = "";

            handleProjectChange(state.project, "bulk-questions-imported");

            showMessage(
                parsed.length + " " + t("imported"),
                "success"
            );

            if (missingAnswers) {
                console.warn(t("missingAnswer"));
            }

            return true;

        } catch (error) {
            console.error("Bulk import failed:", error);
            showMessage(t("importError"), "error");
            return false;
        }
    }

    function bindBulkImport() {
        const selectors = [
            "#bulkImportBtn",
            "#addBulkQuestionsBtn",
            "#importQuestionsBtn",
            "[data-import-questions]"
        ];

        selectors.forEach(function (selector) {
            document.querySelectorAll(selector).forEach(function (button) {
                button.addEventListener("click", function (event) {
                    event.preventDefault();
                    importBulkQuestions();
                });
            });
        });
    }

    /* -----------------------------------------------------
       PROJECT TITLE
       ----------------------------------------------------- */

    function bindProjectTitle() {
        const selectors = [
            "#projectTitle",
            "#documentTitle",
            "[data-project-title]"
        ];

        selectors.forEach(function (selector) {
            document.querySelectorAll(selector).forEach(function (input) {
                if (input.value !== undefined) {
                    input.value = state.project.title || "";
                }

                input.addEventListener("input", function () {
                    state.project.title = input.value;
                    handleProjectChange(state.project, "project-title");
                });
            });
        });
    }

    /* -----------------------------------------------------
       CUSTOMIZATION AND PDF EXPORT
       ----------------------------------------------------- */

    function initializeModules() {
        const customize = window.PKStudioCustomize;

        if (!customize) {
            throw new Error(
                "customize.js must load before script.js."
            );
        }

        customize.initialize({
            project: state.project,
            language: state.language,
            onChange: handleProjectChange
        });

        const exporter = window.PKStudioExport;

        if (exporter && typeof exporter.initialize === "function") {
            exporter.initialize({
                getProject: function () {
                    return state.project;
                },
                language: state.language
            });
        }
    }

    function bindExportButtons() {
        const buttons = document.querySelectorAll(
            "#exportPdfBtn, #printPdfBtn, #downloadPdfBtn, [data-export-pdf], [data-print-pdf]"
        );

        buttons.forEach(function (button) {
            button.addEventListener("click", function (event) {
                event.preventDefault();

                if (
                    !window.PKStudioExport ||
                    typeof window.PKStudioExport.exportPDF !== "function"
                ) {
                    window.alert(t("exportError"));
                    return;
                }

                window.PKStudioExport.exportPDF({
                    project: state.project,
                    language: state.language
                }).catch(function (error) {
                    console.error("PDF export error:", error);
                    window.alert(error.message || t("exportError"));
                });
            });
        });
    }

    /* -----------------------------------------------------
       APPLICATION INITIALIZATION
       ----------------------------------------------------- */

    function initialize() {
        if (state.initialized) return API;

        const wasRestored = restoreProject();

        state.language =
            state.project.settings.language === "as" ? "as" : "en";

        window.PKStudioProject = state.project;

        document.documentElement.dataset.language = state.language;
        document.documentElement.lang =
            state.language === "as" ? "as" : "en";

        initializeModules();

        bindLanguageControls();
        bindBulkImport();
        bindProjectTitle();
        bindExportButtons();

        state.initialized = true;

        if (wasRestored) {
            setStatus(t("restored"), "saved");
        } else {
            saveProjectNow();
            setStatus(t("ready"), "saved");
        }

        renderPreview();

        window.dispatchEvent(
            new CustomEvent("pk:studio-ready", {
                detail: {
                    project: state.project,
                    language: state.language
                }
            })
        );

        return API;
    }

    /* -----------------------------------------------------
       PUBLIC APPLICATION API
       ----------------------------------------------------- */

    const API = Object.freeze({
        initialize: initialize,

        getProject: function () {
            return state.project;
        },

        setProject: function (project) {
            state.project = normalizeProject(project);
            window.PKStudioProject = state.project;

            if (window.PKStudioCustomize) {
                window.PKStudioCustomize.setProject(state.project);
            }

            if (window.PKStudioExport) {
                window.PKStudioExport.setProject(state.project);
            }

            handleProjectChange(state.project, "project-replaced");
            return state.project;
        },

        save: saveProjectNow,

        scheduleSave: scheduleSave,

        renderPreview: renderPreview,

        schedulePreview: schedulePreview,

        setLanguage: applyLanguage,

        parseBulkQuestions: parseBulkQuestions,

        importBulkQuestions: importBulkQuestions,

        exportPDF: function () {
            if (!window.PKStudioExport) {
                throw new Error(t("exportError"));
            }

            return window.PKStudioExport.exportPDF({
                project: state.project,
                language: state.language
            });
        }
    });

    window.PKStudioApp = API;

    /* -----------------------------------------------------
       START AFTER HTML IS READY
       ----------------------------------------------------- */

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize, {
            once: true
        });
    } else {
        initialize();
    }

})(window, document);
