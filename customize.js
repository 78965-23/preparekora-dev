/* =====================================================
   PREPAREKORA STUDIO
   DYNAMIC PAGE CUSTOMIZATION ENGINE
   ===================================================== */

(function (window) {
    "use strict";

    const DATA = window.PKStudioData;

    if (!DATA) {
        throw new Error("PKStudioData must load before customize.js");
    }

    const labels = {
        en: {
            enabled: "Visible",
            disabled: "Hidden",
            edit: "Content",
            add: "Add",
            remove: "Remove",
            delete: "Delete",
            moveUp: "Move up",
            moveDown: "Move down",
            addSubject: "Add Subject",
            addParagraph: "Add Paragraph",
            addRow: "Add TOC Row",
            subjectName: "Subject Name",
            topic: "Topic",
            pageNumber: "Page Number",
            paragraph: "Paragraph",
            image: "Page Image",
            uploadImage: "Upload Image",
            removeImage: "Remove Image",
            noImage: "No image selected",
            noFields: "No editable fields available.",
            noPages: "No pages available.",
            backgroundType: "Background Type",
            backgroundValue: "Background Value",
            solid: "Solid Color",
            gradient: "Gradient",
            imageBackground: "Image",
            titleSize: "Title Size",
            subtitleSize: "Subtitle Size",
            bodySize: "Body Text Size",
            questionSize: "Question Size",
            optionSize: "Option Size",
            answerSize: "Answer Size",
            labelSize: "Label Size",
            lineHeight: "Line Height",
            fontFamily: "Font Family",
            alignment: "Text Alignment",
            top: "Top",
            bottom: "Bottom",
            left: "Left",
            right: "Right",
            margins: "Margins (mm)",
            padding: "Padding (mm)",
            colors: "Colors",
            primary: "Primary",
            secondary: "Secondary",
            background: "Background",
            surface: "Surface",
            text: "Text",
            border: "Border",
            accent: "Accent",
            answer: "Answer",
            normal: "Normal",
            bold: "Bold",
            center: "Center",
            leftAlign: "Left",
            rightAlign: "Right",
            englishFont: "Arial",
            assameseFont: "Jyotirupa",
            uploadFailed: "Image upload failed.",
            invalidNumber: "Enter a valid number.",
            invalidJSON: "Invalid collection data.",
            subjectExists: "This subject already exists.",
            emptySubject: "Subject name cannot be empty.",
            confirmDelete: "Delete this item?",
            imageSaved: "Image uploaded successfully.",
            fieldLabel: "Field",
            page: "Page"
        },

        as: {
            enabled: "দৃশ্যমান",
            disabled: "লুকুৱাই ৰখা",
            edit: "বিষয়বস্তু",
            add: "যোগ কৰক",
            remove: "আঁতৰাওক",
            delete: "মচক",
            moveUp: "ওপৰলৈ নিয়ক",
            moveDown: "তললৈ নিয়ক",
            addSubject: "বিষয় যোগ কৰক",
            addParagraph: "অনুচ্ছেদ যোগ কৰক",
            addRow: "সূচীৰ শাৰী যোগ কৰক",
            subjectName: "বিষয়ৰ নাম",
            topic: "বিষয়বস্তু",
            pageNumber: "পৃষ্ঠা নম্বৰ",
            paragraph: "অনুচ্ছেদ",
            image: "পৃষ্ঠাৰ ছবি",
            uploadImage: "ছবি আপলোড কৰক",
            removeImage: "ছবি আঁতৰাওক",
            noImage: "কোনো ছবি নিৰ্বাচন কৰা হোৱা নাই",
            noFields: "সম্পাদনাযোগ্য কোনো ফিল্ড নাই।",
            noPages: "কোনো পৃষ্ঠা উপলব্ধ নাই।",
            backgroundType: "পটভূমিৰ ধৰণ",
            backgroundValue: "পটভূমিৰ মান",
            solid: "এটা ৰং",
            gradient: "গ্ৰেডিয়েণ্ট",
            imageBackground: "ছবি",
            titleSize: "শিৰোনামৰ আকাৰ",
            subtitleSize: "উপশিৰোনামৰ আকাৰ",
            bodySize: "মূল লিখনীৰ আকাৰ",
            questionSize: "প্ৰশ্নৰ আকাৰ",
            optionSize: "বিকল্পৰ আকাৰ",
            answerSize: "উত্তৰৰ আকাৰ",
            labelSize: "লেবেলৰ আকাৰ",
            lineHeight: "শাৰীৰ ব্যৱধান",
            fontFamily: "ফণ্ট",
            alignment: "লিখনীৰ অৱস্থান",
            top: "ওপৰ",
            bottom: "তল",
            left: "বাওঁ",
            right: "সোঁ",
            margins: "মাৰ্জিন (mm)",
            padding: "পেডিং (mm)",
            colors: "ৰং",
            primary: "প্ৰাথমিক",
            secondary: "দ্বিতীয়",
            background: "পটভূমি",
            surface: "ছাৰ্ফেচ",
            text: "লিখনী",
            border: "ব'ৰ্ডাৰ",
            accent: "এচেণ্ট",
            answer: "উত্তৰ",
            normal: "সাধাৰণ",
            bold: "গাঢ়",
            center: "মাজত",
            leftAlign: "বাওঁফালে",
            rightAlign: "সোঁফালে",
            englishFont: "Arial",
            assameseFont: "Jyotirupa",
            uploadFailed: "ছবি আপলোড কৰিব পৰা নগ'ল।",
            invalidNumber: "শুদ্ধ সংখ্যা দিয়ক।",
            invalidJSON: "সংগ্ৰহৰ ডাটা শুদ্ধ নহয়।",
            subjectExists: "এই বিষয়টো ইতিমধ্যে আছে।",
            emptySubject: "বিষয়ৰ নাম খালী হ'ব নোৱাৰে।",
            confirmDelete: "এইটো মচি পেলাবনে?",
            imageSaved: "ছবি সফলভাৱে আপলোড কৰা হৈছে।",
            fieldLabel: "ফিল্ড",
            page: "পৃষ্ঠা"
        }
    };


    /* =====================================================
       INTERNAL STATE
       ===================================================== */

    let currentProject = null;

    let activePageId = null;

    let currentLanguage = "en";

    let onChangeCallback = null;

    let bound = false;


    /* =====================================================
       HELPERS
       ===================================================== */

    function t(key) {

        const languageLabels =
            labels[currentLanguage] || labels.en;

        return languageLabels[key] || labels.en[key] || key;
    }


    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }


    function escapeHTML(value) {

        return String(value ?? "").replace(
            /[&<>"']/g,
            function (character) {

                const entities = {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                };

                return entities[character];
            }
        );
    }


    function getElement(id) {
        return document.getElementById(id);
    }


    function notifyChange(reason = "customization") {

        if (currentProject?.metadata) {

            currentProject.metadata.updatedAt =
                new Date().toISOString();
        }

        if (typeof onChangeCallback === "function") {

            try {
                onChangeCallback(currentProject, reason);

            } catch (error) {

                console.error(
                    "Customization change callback failed:",
                    error
                );
            }
        }

        window.dispatchEvent(
            new CustomEvent("pk:project-change", {
                detail: {
                    reason: reason
                }
            })
        );
    }


    function getPage(pageId) {

        if (!currentProject) return null;

        return currentProject.pages.find(function (page) {
            return page.id === pageId;
        }) || null;
    }


    function getActivePageObject() {
        return getPage(activePageId);
    }


    function ensurePageStyle(page) {

        if (!page.style) {
            page.style = DATA.createPageStyle("standard");
        }

        if (!page.style.colors) {
            page.style.colors = {};
        }

        if (!page.style.background) {
            page.style.background = {
                type: "solid",
                value: "#ffffff",
                imageAssetId: null
            };
        }

        if (!page.style.margins) {
            page.style.margins = {
                top: 12.7,
                bottom: 12.7,
                left: 12.7,
                right: 12.7
            };
        }

        if (!page.style.padding) {
            page.style.padding = {
                top: 0,
                bottom: 0,
                left: 0,
                right: 0
            };
        }

        if (!page.style.typography) {
            page.style.typography = {};
        }

        return page.style;
    }


    function titleForPage(page) {

        const pageNames = {
            "front-cover": "Front Cover",
            "introduction": "Introduction",
            "disclaimer": "Disclaimer",
            "copyright": "Copyright",
            "contents": "Table of Contents"
        };

        const assameseNames = {
            "front-cover": "প্ৰচ্ছদ পৃষ্ঠা",
            "introduction": "পৰিচয়",
            "disclaimer": "অস্বীকৃতি",
            "copyright": "স্বত্বাধিকাৰ",
            "contents": "সূচীপত্ৰ"
        };

        const source =
            currentLanguage === "as"
                ? assameseNames
                : pageNames;

        return source[page.id] || page.title || page.id;
    }


    function prettyName(key) {

        return String(key)
            .replace(/([A-Z])/g, " $1")
            .replace(/[_-]/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .replace(/^./, function (letter) {
                return letter.toUpperCase();
            });
    }


    function getFieldLabel(key) {

        const map = {
            en: {
                brand: "Brand Name",
                edition: "Edition",
                topText: "Top Text",
                title: "Main Title",
                grade: "Grade",
                subtitle: "Subtitle",
                subjectHeading: "Subject Heading",
                subjects: "Subjects",
                image: "Cover Image",
                imageBadge: "Image Badge",
                imageEdition: "Image Edition",
                footer: "Footer Text",
                heading: "Page Heading",
                introduction: "Introduction Text",
                paragraphs: "Paragraphs",
                copyrightNotice: "Copyright Notice",
                owner: "Copyright Owner",
                additionalNotice: "Additional Notice",
                topicHeading: "TOC Topic Heading",
                pageHeading: "TOC Page Heading",
                rows: "TOC Rows",
                languageAssamese: "Assamese Label",
                languageEnglish: "English Label",
                languageNote: "Language Note",
                buttonText: "Action Text"
            },

            as: {
                brand: "ব্ৰেণ্ডৰ নাম",
                edition: "সংস্কৰণ",
                topText: "ওপৰৰ লিখনী",
                title: "মূল শিৰোনাম",
                grade: "শ্ৰেণী",
                subtitle: "উপশিৰোনাম",
                subjectHeading: "বিষয়ৰ শিৰোনাম",
                subjects: "বিষয়সমূহ",
                image: "প্ৰচ্ছদৰ ছবি",
                imageBadge: "ছবিৰ বেজ",
                imageEdition: "ছবিৰ সংস্কৰণ",
                footer: "শেষৰ লিখনী",
                heading: "পৃষ্ঠা শিৰোনাম",
                introduction: "পাতনিৰ লিখনী",
                paragraphs: "অনুচ্ছেদসমূহ",
                copyrightNotice: "স্বত্বাধিকাৰৰ জাননী",
                owner: "স্বত্বাধিকাৰী",
                additionalNotice: "অতিৰিক্ত জাননী",
                topicHeading: "সূচীৰ বিষয় শিৰোনাম",
                pageHeading: "পৃষ্ঠা নম্বৰৰ শিৰোনাম",
                rows: "সূচীৰ শাৰীসমূহ",
                languageAssamese: "অসমীয়া লেবেল",
                languageEnglish: "ইংৰাজী লেবেল",
                languageNote: "ভাষাৰ টোকা",
                buttonText: "বুটামৰ লিখনী"
            }
        };

        return (
            map[currentLanguage]?.[key] ||
            map.en[key] ||
            prettyName(key)
        );
    }


    function ensureField(field) {

        if (!field || typeof field !== "object") {
            return null;
        }

        if (!Object.prototype.hasOwnProperty.call(field, "visible")) {
            field.visible = true;
        }

        if (!Object.prototype.hasOwnProperty.call(field, "style")) {
            field.style = {};
        }

        return field;
    }


    function makeButton(text, attributes, className = "secondary-button") {

        const button = document.createElement("button");

        button.type = "button";
        button.className = className;
        button.textContent = text;

        Object.entries(attributes || {}).forEach(function ([key, value]) {
            button.setAttribute(key, String(value));
        });

        return button;
    }


    function createToggle(visible, attributes) {

        const button = document.createElement("button");

        button.type = "button";
        button.className =
            "toggle-control" + (visible ? " is-on" : "");

        button.setAttribute("aria-pressed", String(Boolean(visible)));

        button.setAttribute(
            "aria-label",
            visible ? t("enabled") : t("disabled")
        );

        Object.entries(attributes || {}).forEach(function ([key, value]) {
            button.setAttribute(key, String(value));
        });

        return button;
    }


    function createInput(value, attributes = {}) {

        const input = document.createElement("input");

        input.type = attributes.type || "text";

        input.value = value ?? "";

        Object.entries(attributes).forEach(function ([key, val]) {

            if (key !== "type") {
                input.setAttribute(key, String(val));
            }
        });

        return input;
    }


    function createTextArea(value, attributes = {}) {

        const area = document.createElement("textarea");

        area.value = value ?? "";

        Object.entries(attributes).forEach(function ([key, val]) {
            area.setAttribute(key, String(val));
        });

        return area;
    }


    /* =====================================================
       PROJECT INITIALIZATION
       ===================================================== */

    function initialize(options = {}) {

        if (options.project) {

            currentProject = options.project;
        }

        if (typeof options.getProject === "function") {

            const project = options.getProject();

            if (project) {
                currentProject = project;
            }
        }

        if (typeof options.onChange === "function") {
            onChangeCallback = options.onChange;
        }

        if (
            options.language === "en" ||
            options.language === "as"
        ) {
            currentLanguage = options.language;

        } else {

            currentLanguage =
                document.documentElement.dataset.language === "as"
                    ? "as"
                    : "en";
        }

        if (!currentProject) {
            throw new Error(
                "Customize requires a valid project."
            );
        }

        if (!activePageId || !getPage(activePageId)) {

            activePageId =
                currentProject.pages[0]?.id || null;
        }

        bindEvents();

        return renderAll();
    }


    function setProject(project) {

        if (!project || !Array.isArray(project.pages)) {
            throw new Error("Invalid project for customization.");
        }

        currentProject = project;

        if (!getPage(activePageId)) {
            activePageId = project.pages[0]?.id || null;
        }

        return renderAll();
    }


    function setLanguage(language) {

        if (!["en", "as"].includes(language)) {
            throw new Error("Unsupported language.");
        }

        currentLanguage = language;

        return renderAll();
    }


    /* =====================================================
       PAGE SELECTION
       ===================================================== */

    function populatePageSelectors() {

        if (!currentProject) return;

        const selectors = [
            "pageEditorSelect",
            "stylePageSelect"
        ];

        selectors.forEach(function (id) {

            const select = getElement(id);

            if (!select) return;

            select.innerHTML = "";

            currentProject.pages.forEach(function (page) {

                const option = document.createElement("option");

                option.value = page.id;
                option.textContent = titleForPage(page);

                select.appendChild(option);
            });

            select.value = activePageId || "";
        });
    }


    function setActivePage(pageId) {

        const page = getPage(pageId);

        if (!page) {
            throw new Error("Page not found.");
        }

        activePageId = pageId;

        populatePageSelectors();

        renderFieldSettings();

        renderDesignSettings();

        return page;
    }


    /* =====================================================
       PAGE MANAGER
       ===================================================== */

    function renderPageManager() {

        const container = getElement("pageManagerList");

        if (!container || !currentProject) return;

        container.replaceChildren();

        const pages = [...currentProject.pages].sort(
            (a, b) => (a.order || 0) - (b.order || 0)
        );

        if (!pages.length) {

            container.textContent = t("noPages");

            return;
        }


        pages.forEach(function (page, index) {

            const row = document.createElement("div");

            row.className = "page-manager-item";

            const info = document.createElement("div");

            info.className = "page-manager-info";

            const title = document.createElement("strong");

            title.textContent =
                (index + 1) + ". " + titleForPage(page);

            const subtitle = document.createElement("span");

            subtitle.textContent = page.type || "custom";

            info.append(title, subtitle);


            const actions = document.createElement("div");

            actions.style.display = "flex";
            actions.style.alignItems = "center";
            actions.style.gap = "7px";


            const visibility = createToggle(
                page.enabled !== false,
                {
                    "data-page-toggle": page.id
                }
            );

            const up = makeButton(
                "↑",
                {
                    "data-page-move": page.id,
                    "data-direction": "-1",
                    "aria-label": t("moveUp")
                }
            );

            const down = makeButton(
                "↓",
                {
                    "data-page-move": page.id,
                    "data-direction": "1",
                    "aria-label": t("moveDown")
                }
            );

            const edit = makeButton(
                t("edit"),
                {
                    "data-page-edit": page.id
                }
            );

            actions.append(
                visibility,
                up,
                down,
                edit
            );

            row.append(info, actions);

            container.appendChild(row);

        });


        /* Add dynamic subject divider entries */

        const dividerHeading = document.createElement("h3");

        dividerHeading.style.marginTop = "18px";

        dividerHeading.textContent =
            currentLanguage === "as"
                ? "বিষয় বিভাজক পৃষ্ঠা"
                : "Subject Divider Pages";

        container.appendChild(dividerHeading);


        currentProject.subjects.forEach(function (subject) {

            if (!subject.divider) {
                subject.divider = {
                    enabled: true
                };
            }

            const row = document.createElement("div");

            row.className = "page-manager-item";

            const info = document.createElement("div");

            info.className = "page-manager-info";

            const title = document.createElement("strong");

            title.textContent = subject.name;

            const subtitle = document.createElement("span");

            subtitle.textContent =
                currentLanguage === "as"
                    ? "বিষয় বিভাজক"
                    : "Subject divider";

            info.append(title, subtitle);

            const toggle = createToggle(
                subject.divider.enabled !== false,
                {
                    "data-subject-divider": subject.id
                }
            );

            row.append(info, toggle);

            container.appendChild(row);
        });


        /* Question section visibility */

        if (!currentProject.settings.output) {

            currentProject.settings.output = {};
        }

        const generatedSections = [

            {
                id: "question-pages",
                title: currentLanguage === "as"
                    ? "প্ৰশ্নৰ পৃষ্ঠা"
                    : "Question Pages",

                enabled:
                    currentProject.settings.output.includeQuestions !== false
            },

            {
                id: "answer-key",
                title: currentLanguage === "as"
                    ? "উত্তৰসূচী"
                    : "Answer Key",

                enabled:
                    currentProject.settings.output.includeAnswerKey !== false
            }

        ];

        generatedSections.forEach(function (section) {

            const row = document.createElement("div");

            row.className = "page-manager-item";

            const title = document.createElement("strong");

            title.textContent = section.title;

            const toggle = createToggle(
                section.enabled,
                {
                    "data-section-toggle": section.id
                }
            );

            row.append(title, toggle);

            container.appendChild(row);
        });
    }


    function movePage(pageId, direction) {

        const pages = currentProject.pages;

        const currentIndex = pages.findIndex(
            page => page.id === pageId
        );

        if (currentIndex === -1) return false;

        const nextIndex = currentIndex + direction;

        if (nextIndex < 0 || nextIndex >= pages.length) {
            return false;
        }

        const temp = pages[currentIndex];

        pages[currentIndex] = pages[nextIndex];

        pages[nextIndex] = temp;

        pages.forEach(function (page, index) {
            page.order = index + 1;
        });

        renderPageManager();

        populatePageSelectors();

        notifyChange("page-order");

        return true;
    }


    /* =====================================================
       FIELD VISIBILITY
       ===================================================== */

    function renderFieldVisibility(page) {

        const container = getElement("designVisibilitySettings");

        if (!container) return;

        container.replaceChildren();

        if (!page.fields) {
            return;
        }

        Object.entries(page.fields).forEach(function ([key, field]) {

            ensureField(field);

            const row = document.createElement("div");

            row.className = "field-setting-item";

            const label = document.createElement("span");

            label.textContent = getFieldLabel(key);

            const toggle = createToggle(
                field.visible,
                {
                    "data-field-toggle": key
                }
            );

            row.append(label, toggle);

            container.appendChild(row);
        });
    }


    /* =====================================================
       PARAGRAPH COLLECTION EDITOR
       ===================================================== */

    function renderParagraphCollection(key, field) {

        const wrapper = document.createElement("div");

        wrapper.className = "custom-row-list";

        const paragraphs = Array.isArray(field.value)
            ? field.value
            : [];

        paragraphs.forEach(function (paragraph, index) {

            if (typeof paragraph === "string") {

                field.value[index] = {
                    id: "paragraph-" + index,
                    value: paragraph,
                    visible: true
                };

                paragraph = field.value[index];
            }

            const row = document.createElement("div");

            row.className = "custom-row";

            const heading = document.createElement("div");

            heading.className = "field-heading";

            const title = document.createElement("strong");

            title.textContent =
                t("paragraph") + " " + (index + 1);

            const toggle = createToggle(
                paragraph.visible !== false,
                {
                    "data-paragraph-toggle": key,
                    "data-index": index
                }
            );

            heading.append(title, toggle);

            const textarea = createTextArea(
                paragraph.value,
                {
                    rows: 4,
                    "data-paragraph-value": key,
                    "data-index": index
                }
            );

            const remove = makeButton(
                t("remove"),
                {
                    "data-paragraph-remove": key,
                    "data-index": index
                },
                "danger-button"
            );

            row.append(heading, textarea, remove);

            wrapper.appendChild(row);

        });

        const add = makeButton(
            "+ " + t("addParagraph"),
            {
                "data-paragraph-add": key
            }
        );

        wrapper.appendChild(add);

        return wrapper;
    }


    /* =====================================================
       SUBJECT COLLECTION EDITOR
       ===================================================== */

    function renderSubjectCollection() {

        const wrapper = document.createElement("div");

        wrapper.className = "custom-row-list";

        currentProject.subjects.forEach(function (subject, index) {

            const row = document.createElement("div");

            row.className = "custom-row";

            const heading = document.createElement("div");

            heading.className = "field-heading";

            const number = document.createElement("strong");

            number.textContent =
                t("subjectName") + " " + (index + 1);

            const toggle = createToggle(
                subject.enabled !== false,
                {
                    "data-subject-toggle": subject.id
                }
            );

            heading.append(number, toggle);

            const input = createInput(
                subject.name,
                {
                    "data-subject-name": subject.id
                }
            );

            const remove = makeButton(
                t("remove"),
                {
                    "data-subject-remove": subject.id
                },
                "danger-button"
            );

            row.append(heading, input, remove);

            wrapper.appendChild(row);

        });

        wrapper.appendChild(
            makeButton(
                "+ " + t("addSubject"),
                {
                    "data-subject-add": "true"
                }
            )
        );

        return wrapper;
    }


    /* =====================================================
       TABLE OF CONTENTS ROW EDITOR
       ===================================================== */

    function renderTocCollection(field) {

        const wrapper = document.createElement("div");

        wrapper.className = "custom-row-list";

        if (!Array.isArray(field.value)) {
            field.value = [];
        }

        field.value.forEach(function (item, index) {

            const row = document.createElement("div");

            row.className = "custom-row";

            const heading = document.createElement("strong");

            heading.textContent =
                t("topic") + " " + (index + 1);

            const topicInput = createInput(
                item.topic || "",
                {
                    "data-toc-topic": index
                }
            );

            const pageInput = createInput(
                item.page ?? "",
                {
                    type: "number",
                    min: "1",
                    "data-toc-page": index
                }
            );

            const remove = makeButton(
                t("remove"),
                {
                    "data-toc-remove": index
                },
                "danger-button"
            );

            row.append(
                heading,
                topicInput,
                pageInput,
                remove
            );

            wrapper.appendChild(row);
        });

        wrapper.appendChild(
            makeButton(
                "+ " + t("addRow"),
                {
                    "data-toc-add": "true"
                }
            )
        );

        return wrapper;
    }


    /* =====================================================
       FIELD EDITOR
       ===================================================== */

    function renderFieldEditor(key, rawField) {

        const field = ensureField(rawField);

        if (!field) return null;

        const wrapper = document.createElement("div");

        wrapper.className = "custom-field-editor";

        wrapper.style.display = "flex";
        wrapper.style.flexDirection = "column";
        wrapper.style.gap = "8px";

        const heading = document.createElement("div");

        heading.className = "field-heading";

        const label = document.createElement("strong");

        label.textContent = getFieldLabel(key);

        const visibility = createToggle(
            field.visible,
            {
                "data-field-toggle": key
            }
        );

        heading.append(label, visibility);

        wrapper.appendChild(heading);


        /* Specialized field types */

        if (key === "subjects") {

            wrapper.appendChild(
                renderSubjectCollection()
            );

        } else if (key === "rows") {

            wrapper.appendChild(
                renderTocCollection(field)
            );

        } else if (field.type === "paragraphs") {

            wrapper.appendChild(
                renderParagraphCollection(key, field)
            );

        } else if (field.type === "image") {

            const assetStatus = document.createElement("p");

            assetStatus.className = "field-help";

            assetStatus.textContent =
                field.value
                    ? "Asset ID: " + field.value
                    : t("noImage");

            wrapper.appendChild(assetStatus);

            const input = document.createElement("input");

            input.type = "file";
            input.accept = "image/*";
            input.setAttribute("data-image-upload", key);

            wrapper.appendChild(input);

            if (field.value) {

                wrapper.appendChild(
                    makeButton(
                        t("removeImage"),
                        {
                            "data-image-remove": key
                        },
                        "danger-button"
                    )
                );
            }

        } else if (
            typeof field.value === "boolean" ||
            field.type === "boolean"
        ) {

            wrapper.appendChild(
                createToggle(
                    Boolean(field.value),
                    {
                        "data-field-value-toggle": key
                    }
                )
            );

        } else if (Array.isArray(field.value)) {

            const area = createTextArea(
                JSON.stringify(field.value, null, 2),
                {
                    rows: 6,
                    "data-field-json": key
                }
            );

            wrapper.appendChild(area);

        } else if (
            typeof field.value === "string" &&
            field.value.length > 140
        ) {

            const area = createTextArea(
                field.value,
                {
                    rows: 5,
                    "data-field-value": key
                }
            );

            wrapper.appendChild(area);

        } else {

            wrapper.appendChild(
                createInput(
                    field.value,
                    {
                        "data-field-value": key
                    }
                )
            );

        }

        return wrapper;
    }


    /* =====================================================
       FIELD SETTINGS RENDERER
       ===================================================== */

    function renderFieldSettings() {

        const container = getElement("fieldVisibilityList");

        const page = getActivePageObject();

        if (!container) return;

        container.replaceChildren();

        if (!page || !page.fields) {
            container.textContent = t("noFields");
            return;
        }

        Object.entries(page.fields).forEach(function ([key, field]) {

            const editor = renderFieldEditor(key, field);

            if (editor) {
                container.appendChild(editor);
            }

        });

        renderFieldVisibility(page);
    }


    /* =====================================================
       DYNAMIC COLOR CONTROLS
       ===================================================== */

    function renderColorSettings(page) {

        const container = getElement("pageColorSettings");

        if (!container) return;

        container.replaceChildren();

        const style = ensurePageStyle(page);

        const colors = style.colors;

        const colorKeys = [
            "primary",
            "secondary",
            "background",
            "surface",
            "text",
            "border",
            "accent",
            "answer"
        ];

        colorKeys.forEach(function (key) {

            if (!/^#[0-9a-fA-F]{6}$/.test(colors[key] || "")) {
                colors[key] = "#174b38";
            }

            const item = document.createElement("div");

            item.className = "setting-control";

            const label = document.createElement("label");

            label.textContent = t(key);

            const input = createInput(
                colors[key],
                {
                    type: "color",
                    "data-style-color": key
                }
            );

            item.append(label, input);

            container.appendChild(item);
        });
    }


    /* =====================================================
       TYPOGRAPHY CONTROLS
       ===================================================== */

    function renderTypographySettings(page) {

        const container = getElement("fontSettings");

        if (!container) return;

        container.replaceChildren();

        const typography =
            ensurePageStyle(page).typography;

        const defaults = {
            titleSize: 28,
            subtitleSize: 14,
            bodySize: 11,
            questionSize: 10.5,
            optionSize: 9.5,
            answerSize: 9,
            labelSize: 10,
            lineHeight: 1.5
        };

        Object.keys(defaults).forEach(function (key) {

            const value = Number(
                typography[key] ?? defaults[key]
            );

            const item = document.createElement("div");

            item.className = "setting-control";

            const label = document.createElement("label");

            label.textContent =
                t(key) + " (" + value + "pt)";

            const input = createInput(
                value,
                {
                    type: "number",
                    min: key === "lineHeight" ? "1" : "5",
                    max: key === "lineHeight" ? "3" : "100",
                    step: key === "lineHeight" ? "0.1" : "0.5",
                    "data-style-typography": key
                }
            );

            item.append(label, input);

            container.appendChild(item);
        });


        const fontItem = document.createElement("div");

        fontItem.className = "setting-control";

        const fontLabel = document.createElement("label");

        fontLabel.textContent = t("fontFamily");

        const fontSelect = document.createElement("select");

        fontSelect.setAttribute(
            "data-style-font",
            "fontFamily"
        );

        const fonts = [
            ["Arial", "Arial"],
            ["Georgia", "Georgia"],
            ["Times New Roman", "Times New Roman"],
            ["Jyotirupa", "Jyotirupa"]
        ];

        fonts.forEach(function ([value, label]) {

            const option = document.createElement("option");

            option.value = value;
            option.textContent = label;

            fontSelect.appendChild(option);
        });

        fontSelect.value =
            typography.fontFamily ||
            (currentLanguage === "as" ? "Jyotirupa" : "Arial");

        fontItem.append(fontLabel, fontSelect);

        container.appendChild(fontItem);


        const alignmentItem = document.createElement("div");

        alignmentItem.className = "setting-control";

        const alignmentLabel = document.createElement("label");

        alignmentLabel.textContent = t("alignment");

        const alignmentSelect = document.createElement("select");

        alignmentSelect.setAttribute(
            "data-style-typography",
            "textAlign"
        );

        [
            ["left", t("leftAlign")],
            ["center", t("center")],
            ["right", t("rightAlign")]
        ].forEach(function ([value, label]) {

            const option = document.createElement("option");

            option.value = value;
            option.textContent = label;

            alignmentSelect.appendChild(option);
        });

        alignmentSelect.value = typography.textAlign || "left";

        alignmentItem.append(
            alignmentLabel,
            alignmentSelect
        );

        container.appendChild(alignmentItem);
    }


    /* =====================================================
       MARGIN AND PADDING CONTROLS
       ===================================================== */

    function renderSpacingGroup(container, values, attribute) {

        const positions = [
            "top",
            "bottom",
            "left",
            "right"
        ];

        const group = document.createElement("div");

        group.className = "setting-control";

        const heading = document.createElement("strong");

        heading.textContent = t(attribute);

        group.appendChild(heading);

        positions.forEach(function (position) {

            const item = document.createElement("div");

            item.className = "setting-control";

            const label = document.createElement("label");

            label.textContent =
                t(position) + " (mm)";

            const input = createInput(
                Number(values[position] ?? 0),
                {
                    type: "number",
                    min: "0",
                    max: "80",
                    step: "0.1",
                    "data-style-spacing": attribute,
                    "data-position": position
                }
            );

            item.append(label, input);

            group.appendChild(item);
        });

        container.appendChild(group);
    }


    function renderSpacingSettings(page) {

        const container = getElement("spacingSettings");

        if (!container) return;

        container.replaceChildren();

        const style = ensurePageStyle(page);

        renderSpacingGroup(
            container,
            style.margins,
            "margins"
        );

        renderSpacingGroup(
            container,
            style.padding,
            "padding"
        );
    }


    /* =====================================================
       BACKGROUND SETTINGS
       ===================================================== */

    function renderBackgroundSettings(page) {

        const container = getElement("backgroundSettings");

        if (!container) return;

        container.replaceChildren();

        const background = ensurePageStyle(page).background;

        const typeItem = document.createElement("div");

        typeItem.className = "setting-control";

        const typeLabel = document.createElement("label");

        typeLabel.textContent = t("backgroundType");

        const select = document.createElement("select");

        select.setAttribute("data-background-type", "true");

        [
            ["solid", t("solid")],
            ["gradient", t("gradient")],
            ["image", t("imageBackground")]
        ].forEach(function ([value, text]) {

            const option = document.createElement("option");

            option.value = value;
            option.textContent = text;

            select.appendChild(option);
        });

        select.value = background.type || "solid";

        typeItem.append(typeLabel, select);

        container.appendChild(typeItem);


        const valueItem = document.createElement("div");

        valueItem.className = "setting-control";

        const valueLabel = document.createElement("label");

        valueLabel.textContent = t("backgroundValue");

        const valueInput = createInput(
            background.value || "#ffffff",
            {
                "data-background-value": "true"
            }
        );

        valueItem.append(valueLabel, valueInput);

        container.appendChild(valueItem);


        if (background.type === "image") {

            const imageInput = document.createElement("input");

            imageInput.type = "file";
            imageInput.accept = "image/*";

            imageInput.setAttribute(
                "data-background-image-upload",
                "true"
            );

            container.appendChild(imageInput);
        }
    }


    /* =====================================================
       COMPLETE DESIGN SETTINGS RENDERER
       ===================================================== */

    function renderDesignSettings() {

        const page = getActivePageObject();

        if (!page) return;

        renderColorSettings(page);

        renderTypographySettings(page);

        renderSpacingSettings(page);

        renderBackgroundSettings(page);

        renderFieldVisibility(page);
    }


    /* =====================================================
       UPDATE FIELD VALUE
       ===================================================== */

    function updateField(pageId, key, value) {

        const page = getPage(pageId);

        if (!page || !page.fields || !page.fields[key]) {
            throw new Error("Page field not found.");
        }

        page.fields[key].value = value;

        notifyChange("field-value");

        return true;
    }


    /* =====================================================
       UPDATE FIELD VISIBILITY
       ===================================================== */

    function updateFieldVisibility(pageId, key, visible) {

        const page = getPage(pageId);

        if (!page || !page.fields || !page.fields[key]) {
            throw new Error("Field not found.");
        }

        page.fields[key].visible = Boolean(visible);

        notifyChange("field-visibility");

        return true;
    }


    /* =====================================================
       UPDATE PAGE STYLE
       ===================================================== */

    function updatePageStyle(pageId, category, key, value) {

        const page = getPage(pageId);

        if (!page) {
            throw new Error("Page not found.");
        }

        const style = ensurePageStyle(page);

        const allowedCategories = [
            "colors",
            "typography",
            "margins",
            "padding",
            "background"
        ];

        if (!allowedCategories.includes(category)) {

            throw new Error(
                "Invalid page style category."
            );
        }

        if (category === "background" && key === "type") {

            if (!["solid", "gradient", "image"].includes(value)) {
                throw new Error("Invalid background type.");
            }

            style.background.type = value;

        } else if (category === "background" && key === "value") {

            if (typeof value !== "string" || value.length > 500) {
                throw new Error("Invalid background value.");
            }

            style.background.value = value;

        } else if (category === "background" && key === "imageAssetId") {

            style.background.imageAssetId = value;

        } else if (category === "colors") {

            if (!/^#[0-9a-fA-F]{6}$/.test(value)) {
                throw new Error("Invalid color value.");
            }

            style.colors[key] = value;

        } else if (category === "typography") {

            if (key === "fontFamily") {

                const allowedFonts = [
                    "Arial",
                    "Georgia",
                    "Times New Roman",
                    "Jyotirupa"
                ];

                if (!allowedFonts.includes(value)) {
                    throw new Error("Unsupported font.");
                }

                style.typography[key] = value;

            } else if (key === "textAlign") {

                if (!["left", "center", "right"].includes(value)) {
                    throw new Error("Invalid text alignment.");
                }

                style.typography[key] = value;

            } else {

                const numeric = Number(value);

                if (!Number.isFinite(numeric)) {
                    throw new Error("Invalid typography value.");
                }

                style.typography[key] = numeric;
            }

        } else if (
            category === "margins" ||
            category === "padding"
        ) {

            const allowedPositions = [
                "top",
                "bottom",
                "left",
                "right"
            ];

            const numeric = Number(value);

            if (!allowedPositions.includes(key)) {
                throw new Error("Invalid spacing position.");
            }

            if (!Number.isFinite(numeric) || numeric < 0 || numeric > 80) {
                throw new Error("Spacing must be between 0 and 80 mm.");
            }

            style[category][key] = numeric;
        }

        notifyChange("page-style");

        return true;
    }


    /* =====================================================
       SUBJECT MANAGEMENT
       ===================================================== */

    function addSubject(name = "") {

        const cleanName = String(name).trim();

        if (!cleanName) {
            throw new Error(t("emptySubject"));
        }

        const duplicate = currentProject.subjects.some(
            function (subject) {

                return subject.name.toLowerCase() ===
                    cleanName.toLowerCase();
            }
        );

        if (duplicate) {
            throw new Error(t("subjectExists"));
        }

        const id = "subject-" + createId();

        currentProject.subjects.push({

            id: id,

            name: cleanName,

            enabled: true,

            order: currentProject.subjects.length + 1,

            questions: [],

            divider: {
                enabled: true,

                fields: {
                    brand: {
                        value: "preparekora.in",
                        visible: true
                    },

                    label: {
                        value: "TEST",
                        visible: true
                    },

                    subjectName: {
                        value: cleanName,
                        visible: true
                    }
                }
            },

            toc: {
                visible: true,
                manualPageNumber: null
            }
        });

        renderSubjectCollectionAfterChange();

        notifyChange("subject-added");

        return id;
    }


    function renderSubjectCollectionAfterChange() {

        renderFieldSettings();

        renderPageManager();

        refreshSubjectSelectors();
    }


    function refreshSubjectSelectors() {

        const select = getElement("bulkSubjectSelect");

        if (!select) return;

        const selected = select.value;

        select.replaceChildren();

        currentProject.subjects.forEach(function (subject) {

            if (subject.enabled === false) return;

            const option = document.createElement("option");

            option.value = subject.id;
            option.textContent = subject.name;

            select.appendChild(option);
        });

        if (
            Array.from(select.options).some(
                option => option.value === selected
            )
        ) {
            select.value = selected;
        }
    }


    function removeSubject(subjectId) {

        const index = currentProject.subjects.findIndex(
            subject => subject.id === subjectId
        );

        if (index === -1) return false;

        const subject = currentProject.subjects[index];

        if (
            subject.questions &&
            subject.questions.length > 0
        ) {
            throw new Error(
                "This subject contains questions. Remove or reassign them first."
            );
        }

        currentProject.subjects.splice(index, 1);

        currentProject.subjects.forEach(function (item, i) {
            item.order = i + 1;
        });

        renderSubjectCollectionAfterChange();

        notifyChange("subject-removed");

        return true;
    }


    /* =====================================================
       PAGE AND SUBJECT TOGGLES
       ===================================================== */

    function updatePageVisibility(pageId, visible) {

        const page = getPage(pageId);

        if (!page) return false;

        page.enabled = Boolean(visible);

        renderPageManager();

        notifyChange("page-visibility");

        return true;
    }


    function updateSubjectVisibility(subjectId, visible) {

        const subject = currentProject.subjects.find(
            item => item.id === subjectId
        );

        if (!subject) return false;

        subject.divider = subject.divider || {};

        subject.divider.enabled = Boolean(visible);

        renderPageManager();

        notifyChange("subject-divider-visibility");

        return true;
    }


    /* =====================================================
       PAGE SECTION VISIBILITY
       ===================================================== */

    function updateGeneratedSection(sectionId, visible) {

        if (!currentProject.settings.output) {

            currentProject.settings.output = {};
        }

        if (sectionId === "question-pages") {

            currentProject.settings.output.includeQuestions =
                Boolean(visible);

        } else if (sectionId === "answer-key") {

            currentProject.settings.output.includeAnswerKey =
                Boolean(visible);

        } else {

            return false;
        }

        renderPageManager();

        notifyChange("generated-section-visibility");

        return true;
    }


    /* =====================================================
       ADD / REMOVE PARAGRAPHS
       ===================================================== */

    function addParagraph(pageId, fieldKey) {

        const page = getPage(pageId);

        const field = page?.fields?.[fieldKey];

        if (!field) {
            throw new Error("Paragraph field not found.");
        }

        if (!Array.isArray(field.value)) {
            field.value = [];
        }

        field.value.push({

            id: "paragraph-" + createId(),

            value: "",

            visible: true

        });

        renderFieldSettings();

        notifyChange("paragraph-added");
    }


    function removeParagraph(pageId, fieldKey, index) {

        const field = getPage(pageId)?.fields?.[fieldKey];

        if (!field || !Array.isArray(field.value)) {
            return false;
        }

        field.value.splice(index, 1);

        renderFieldSettings();

        notifyChange("paragraph-removed");

        return true;
    }


    /* =====================================================
       TABLE OF CONTENTS ROWS
       ===================================================== */

    function addTocRow() {

        const page = getPage("contents");

        if (!page || !page.fields.rows) return false;

        if (!Array.isArray(page.fields.rows.value)) {
            page.fields.rows.value = [];
        }

        page.fields.rows.value.push({

            id: "toc-" + createId(),

            topic: "",

            page: "",

            visible: true,

            manualOverride: false

        });

        renderFieldSettings();

        notifyChange("toc-row-added");

        return true;
    }


    function removeTocRow(index) {

        const field = getPage("contents")?.fields?.rows;

        if (!field || !Array.isArray(field.value)) {
            return false;
        }

        field.value.splice(index, 1);

        renderFieldSettings();

        notifyChange("toc-row-removed");

        return true;
    }


    /* =====================================================
       UNIQUE ID
       ===================================================== */

    function createId() {

        if (
            window.crypto &&
            typeof window.crypto.randomUUID === "function"
        ) {
            return window.crypto.randomUUID().replace(/-/g, "");
        }

        return (
            Date.now().toString(36) +
            Math.random().toString(36).slice(2, 10)
        );
    }


    /* =====================================================
       FIELD AND DESIGN EVENT HANDLING
       ===================================================== */

    function bindEvents() {

        if (bound) return;

        const fieldContainer = getElement("fieldVisibilityList");

        const visibilityContainer = getElement("designVisibilitySettings");

        const pageManager = getElement("pageManagerList");

        const colorContainer = getElement("pageColorSettings");

        const fontContainer = getElement("fontSettings");

        const spacingContainer = getElement("spacingSettings");

        const backgroundContainer = getElement("backgroundSettings");


        /* PAGE SELECTORS */

        ["pageEditorSelect", "stylePageSelect"].forEach(function (id) {

            const select = getElement(id);

            if (!select) return;

            select.addEventListener("change", function () {

                setActivePage(this.value);
            });

        });


        /* FIELD CONTAINER EVENTS */

        if (fieldContainer) {

            fieldContainer.addEventListener("click", function (event) {

                const toggle = event.target.closest(
                    "[data-field-toggle], [data-field-value-toggle], " +
                    "[data-subject-toggle], [data-subject-add], " +
                    "[data-subject-remove], [data-paragraph-toggle], " +
                    "[data-paragraph-add], [data-paragraph-remove], " +
                    "[data-toc-add], [data-toc-remove], " +
                    "[data-image-remove]"
                );

                if (!toggle) return;


                if (toggle.hasAttribute("data-field-toggle")) {

                    const key = toggle.dataset.fieldToggle;

                    const page = getActivePageObject();

                    const value = !page.fields[key].visible;

                    updateFieldVisibility(
                        page.id,
                        key,
                        value
                    );

                    renderFieldSettings();

                    return;
                }


                if (toggle.hasAttribute("data-field-value-toggle")) {

                    const key = toggle.dataset.fieldValueToggle;

                    const page = getActivePageObject();

                    updateField(
                        page.id,
                        key,
                        !page.fields[key].value
                    );

                    renderFieldSettings();

                    return;
                }


                if (toggle.hasAttribute("data-subject-toggle")) {

                    const subject = currentProject.subjects.find(
                        item => item.id === toggle.dataset.subjectToggle
                    );

                    if (subject) {

                        subject.enabled = !subject.enabled;

                        renderSubjectCollectionAfterChange();

                        notifyChange("subject-visibility");
                    }

                    return;
                }


                if (toggle.hasAttribute("data-subject-add")) {

                    const name = window.prompt(
                        currentLanguage === "as"
                            ? "বিষয়ৰ নাম দিয়ক"
                            : "Enter subject name"
                    );

                    if (name === null) return;

                    try {

                        addSubject(name);

                    } catch (error) {

                        window.alert(error.message);
                    }

                    return;
                }


                if (toggle.hasAttribute("data-subject-remove")) {

                    const subjectId = toggle.dataset.subjectRemove;

                    if (!window.confirm(t("confirmDelete"))) return;

                    try {

                        removeSubject(subjectId);

                    } catch (error) {

                        window.alert(error.message);
                    }

                    return;
                }


                if (toggle.hasAttribute("data-paragraph-toggle")) {

                    const key = toggle.dataset.paragraphToggle;

                    const index = Number(toggle.dataset.index);

                    const page = getActivePageObject();

                    const paragraph = page.fields[key].value[index];

                    paragraph.visible = paragraph.visible === false;

                    renderFieldSettings();

                    notifyChange("paragraph-visibility");

                    return;
                }


                if (toggle.hasAttribute("data-paragraph-add")) {

                    try {

                        addParagraph(
                            activePageId,
                            toggle.dataset.paragraphAdd
                        );

                    } catch (error) {

                        window.alert(error.message);
                    }

                    return;
                }


                if (toggle.hasAttribute("data-paragraph-remove")) {

                    const key = toggle.dataset.paragraphRemove;

                    const index = Number(toggle.dataset.index);

                    if (!window.confirm(t("confirmDelete"))) return;

                    removeParagraph(
                        activePageId,
                        key,
                        index
                    );

                    return;
                }


                if (toggle.hasAttribute("data-toc-add")) {

                    addTocRow();

                    return;
                }


                if (toggle.hasAttribute("data-toc-remove")) {

                    if (!window.confirm(t("confirmDelete"))) return;

                    removeTocRow(
                        Number(toggle.dataset.tocRemove)
                    );

                    return;
                }


                if (toggle.hasAttribute("data-image-remove")) {

                    const key = toggle.dataset.imageRemove;

                    const page = getActivePageObject();

                    page.fields[key].value = null;
                    page.fields[key].visible = false;

                    if (
                        page.id === "front-cover" &&
                        currentProject.assets
                    ) {
                        currentProject.assets.coverImage = null;
                    }

                    renderFieldSettings();

                    notifyChange("image-removed");
                }

            });


            fieldContainer.addEventListener("input", function (event) {

                const input = event.target;

                if (input.hasAttribute("data-field-value")) {

                    const key = input.dataset.fieldValue;

                    updateField(
                        activePageId,
                        key,
                        input.value
                    );

                    return;
                }


                if (input.hasAttribute("data-paragraph-value")) {

                    const key = input.dataset.paragraphValue;

                    const index = Number(input.dataset.index);

                    const field =
                        getActivePageObject()?.fields?.[key];

                    if (!field || !field.value[index]) return;

                    field.value[index].value = input.value;

                    notifyChange("paragraph-edited");

                    return;
                }


                if (input.hasAttribute("data-toc-topic")) {

                    const index = Number(input.dataset.tocTopic);

                    const field =
                        getPage("contents")?.fields?.rows;

                    if (field?.value[index]) {

                        field.value[index].topic = input.value;

                        field.value[index].manualOverride = true;

                        notifyChange("toc-topic-edited");
                    }

                    return;
                }


                if (input.hasAttribute("data-toc-page")) {

                    const index = Number(input.dataset.tocPage);

                    const field =
                        getPage("contents")?.fields?.rows;

                    if (field?.value[index]) {

                        field.value[index].page = input.value;

                        field.value[index].manualOverride = true;

                        notifyChange("toc-page-edited");
                    }

                    return;
                }


                if (input.hasAttribute("data-subject-name")) {

                    const subject = currentProject.subjects.find(
                        item => item.id === input.dataset.subjectName
                    );

                    if (!subject) return;

                    subject.name = input.value;

                    const dividerName =
                        subject.divider?.fields?.subjectName;

                    if (dividerName) {
                        dividerName.value = input.value;
                    }

                    notifyChange("subject-name-edited");
                }

            });


            fieldContainer.addEventListener("change", async function (event) {

                const input = event.target;

                if (input.hasAttribute("data-field-json")) {

                    try {

                        const result = JSON.parse(input.value);

                        if (!Array.isArray(result)) {
                            throw new Error(t("invalidJSON"));
                        }

                        updateField(
                            activePageId,
                            input.dataset.fieldJson,
                            result
                        );

                    } catch (error) {

                        window.alert(t("invalidJSON"));
                    }

                    return;
                }


                if (input.hasAttribute("data-image-upload")) {

                    await handleImageUpload(
                        input,
                        input.dataset.imageUpload
                    );
                }

            });

        }


        /* PAGE MANAGER EVENTS */

        if (pageManager) {

            pageManager.addEventListener("click", function (event) {

                const toggle = event.target.closest(
                    "[data-page-toggle], [data-page-move], " +
                    "[data-page-edit], [data-subject-divider], " +
                    "[data-section-toggle]"
                );

                if (!toggle) return;


                if (toggle.hasAttribute("data-page-toggle")) {

                    const id = toggle.dataset.pageToggle;

                    const page = getPage(id);

                    if (!page) return;

                    updatePageVisibility(
                        id,
                        page.enabled === false
                    );

                    return;
                }


                if (toggle.hasAttribute("data-page-move")) {

                    movePage(
                        toggle.dataset.pageMove,
                        Number(toggle.dataset.direction)
                    );

                    return;
                }


                if (toggle.hasAttribute("data-page-edit")) {

                    setActivePage(
                        toggle.dataset.pageEdit
                    );

                    const selector = getElement("pageEditorSelect");

                    if (selector) {
                        selector.value = activePageId;
                    }

                    return;
                }


                if (toggle.hasAttribute("data-subject-divider")) {

                    const subject = currentProject.subjects.find(
                        item => item.id === toggle.dataset.subjectDivider
                    );

                    if (!subject) return;

                    subject.divider.enabled =
                        subject.divider.enabled === false;

                    renderPageManager();

                    notifyChange("subject-divider-visibility");

                    return;
                }


                if (toggle.hasAttribute("data-section-toggle")) {

                    const id = toggle.dataset.sectionToggle;

                    const section =
                        currentProject.settings.output;

                    const key = id === "question-pages"
                        ? "includeQuestions"
                        : "includeAnswerKey";

                    updateGeneratedSection(
                        id,
                        section[key] === false
                    );
                }

            });

        }


        /* COLOR CONTROLS */

        if (colorContainer) {

            colorContainer.addEventListener("input", function (event) {

                const input = event.target.closest(
                    "[data-style-color]"
                );

                if (!input) return;

                try {

                    updatePageStyle(
                        activePageId,
                        "colors",
                        input.dataset.styleColor,
                        input.value
                    );

                } catch (error) {

                    console.error(error);
                }

            });

        }


        /* TYPOGRAPHY CONTROLS */

        if (fontContainer) {

            function handleTypography(event) {

                const input = event.target;

                if (
                    !input.hasAttribute("data-style-typography") &&
                    !input.hasAttribute("data-style-font")
                ) {
                    return;
                }

                const key =
                    input.dataset.styleTypography ||
                    input.dataset.styleFont;

                const value = input.value;

                try {

                    updatePageStyle(
                        activePageId,
                        "typography",
                        key,
                        value
                    );

                } catch (error) {

                    console.error(error);
                }
            }

            fontContainer.addEventListener("input", handleTypography);

            fontContainer.addEventListener("change", handleTypography);

        }


        /* MARGINS AND PADDING */

        if (spacingContainer) {

            spacingContainer.addEventListener("input", function (event) {

                const input = event.target;

                if (!input.hasAttribute("data-style-spacing")) {
                    return;
                }

                try {

                    updatePageStyle(
                        activePageId,
                        input.dataset.styleSpacing,
                        input.dataset.position,
                        input.value
                    );

                } catch (error) {

                    console.error(error);
                }

            });

        }


        /* BACKGROUND */

        if (backgroundContainer) {

            backgroundContainer.addEventListener("change", async function (event) {

                const input = event.target;

                if (input.hasAttribute("data-background-type")) {

                    updatePageStyle(
                        activePageId,
                        "background",
                        "type",
                        input.value
                    );

                    renderBackgroundSettings(
                        getActivePageObject()
                    );

                    return;
                }


                if (input.hasAttribute("data-background-image-upload")) {

                    const page = getActivePageObject();

                    if (!input.files?.[0]) return;

                    try {

                        const asset = await window.PKStudioStorage.saveAsset(
                            input.files[0]
                        );

                        page.style.background.imageAssetId = asset.id;

                        notifyChange("background-image");

                    } catch (error) {

                        window.alert(error.message || t("uploadFailed"));
                    }
                }

            });


            backgroundContainer.addEventListener("input", function (event) {

                const input = event.target;

                if (input.hasAttribute("data-background-value")) {

                    updatePageStyle(
                        activePageId,
                        "background",
                        "value",
                        input.value
                    );
                }

            });

        }


        bound = true;
    }


    /* =====================================================
       IMAGE UPLOAD HANDLER
       ===================================================== */

    async function handleImageUpload(input, key) {

        const file = input.files?.[0];

        if (!file) return;

        const page = getActivePageObject();

        if (!page) return;

        try {

            const asset = await window.PKStudioStorage.saveAsset(
                file
            );

            page.fields[key].value = asset.id;

            page.fields[key].visible = true;


            if (page.id === "front-cover") {

                currentProject.assets =
                    currentProject.assets || {};

                currentProject.assets.coverImage = asset.id;
            }

            renderFieldSettings();

            notifyChange("image-uploaded");

            window.dispatchEvent(
                new CustomEvent("pk:asset-uploaded", {
                    detail: {
                        asset: asset
                    }
                })
            );

        } catch (error) {

            console.error(error);

            window.alert(
                error.message || t("uploadFailed")
            );
        }
    }


    /* =====================================================
       FULL SETTINGS RENDER
       ===================================================== */

    function renderAll() {

        if (!currentProject) return false;

        populatePageSelectors();

        renderPageManager();

        renderFieldSettings();

        renderDesignSettings();

        refreshSubjectSelectors();

        return true;
    }


    /* =====================================================
       PUBLIC CUSTOMIZATION API
       ===================================================== */

    const API = {

        initialize: initialize,

        bindEvents: bindEvents,

        setProject: setProject,

        setLanguage: setLanguage,

        renderAll: renderAll,

        renderPageManager: renderPageManager,

        renderFieldSettings: renderFieldSettings,

        renderDesignSettings: renderDesignSettings,

        setActivePage: setActivePage,

        getActivePage: getActivePageObject,

        updateField: updateField,

        updateFieldVisibility: updateFieldVisibility,

        updatePageVisibility: updatePageVisibility,

        updatePageStyle: updatePageStyle,

        updateSubjectVisibility: updateSubjectVisibility,

        updateGeneratedSection: updateGeneratedSection,

        movePage: movePage,

        addSubject: addSubject,

        removeSubject: removeSubject,

        addParagraph: addParagraph,

        removeParagraph: removeParagraph,

        addTocRow: addTocRow,

        removeTocRow: removeTocRow,

        handleImageUpload: handleImageUpload,

        getProject: function () {
            return currentProject;
        },

        getActivePageId: function () {
            return activePageId;
        }

    };


    Object.freeze(API);

    window.PKStudioCustomize = API;

})(window);
