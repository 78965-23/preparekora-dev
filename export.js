/* =========================================================
   PREPAREKORA STUDIO
   DIGITAL TEXT PDF EXPORT ENGINE

   A4 portrait | Selectable text | Copyable PDF
   No screenshots | No canvas PDF | No scanned pages

   Page templates:
   1. Front Cover
   2. Introduction / Mock Test Cover
   3. Disclaimer
   4. Copyright
   5. Table of Contents
   6. Subject Divider
   7. MCQ Question Pages
   8. Answer Key

   Ten questions per A4 question page.
   ========================================================= */

(function (window, document) {
    "use strict";

    const QUESTIONS_PER_PAGE = 10;
    const ANSWERS_PER_PAGE = 40;
    const FONT_FILE = "fonts/Jyotirupa.ttf";

    let configuredProject = null;
    let getProjectCallback = null;
    let currentLanguage = "en";
    let bound = false;
    let imageCache = new Map();

    /* =====================================================
       1. BASIC HELPERS
       ===================================================== */

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (character) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[character];
        });
    }

    function text(value) {
        return String(value ?? "").trim();
    }

    function getField(field) {
        if (
            field &&
            typeof field === "object" &&
            Object.prototype.hasOwnProperty.call(field, "value")
        ) {
            return field.value;
        }

        return field;
    }

    function isVisible(field) {
        return !(field && typeof field === "object" && field.visible === false);
    }

    function getProject(explicitProject) {
        if (explicitProject && Array.isArray(explicitProject.pages)) {
            return explicitProject;
        }

        if (typeof getProjectCallback === "function") {
            const project = getProjectCallback();
            if (project && Array.isArray(project.pages)) return project;
        }

        if (
            window.PKStudioCustomize &&
            typeof window.PKStudioCustomize.getProject === "function"
        ) {
            const project = window.PKStudioCustomize.getProject();
            if (project && Array.isArray(project.pages)) return project;
        }

        if (configuredProject && Array.isArray(configuredProject.pages)) {
            return configuredProject;
        }

        if (
            window.PKStudioProject &&
            Array.isArray(window.PKStudioProject.pages)
        ) {
            return window.PKStudioProject;
        }

        throw new Error("Initialize the workspace before exporting.");
    }

    function getLanguage(project, requestedLanguage) {
        const language =
            requestedLanguage ||
            project?.settings?.language ||
            project?.language ||
            document.documentElement.dataset.language ||
            currentLanguage;

        return language === "as" ? "as" : "en";
    }

    function getOutput(project) {
        project.settings = project.settings || {};
        project.settings.output = project.settings.output || {};
        return project.settings.output;
    }

    function createChunks(items, size) {
        const result = [];

        for (let index = 0; index < items.length; index += size) {
            result.push(items.slice(index, index + size));
        }

        return result;
    }

    function normalizeKey(value) {
        return text(value).toLowerCase().replace(/\s+/g, " ");
    }

    function getPageStyle(page, language) {
        const style = page?.style || {};
        const margins = style.margins || {};
        const padding = style.padding || {};
        const typography = style.typography || {};
        const colors = style.colors || {};

        const allowedFonts = [
            "Arial",
            "Georgia",
            "Times New Roman",
            "Jyotirupa"
        ];

        const font = allowedFonts.includes(typography.fontFamily)
            ? typography.fontFamily
            : (language === "as" ? "Jyotirupa" : "Arial");

        function number(value, fallback, min, max) {
            const n = Number(value);
            return Number.isFinite(n)
                ? Math.max(min, Math.min(max, n))
                : fallback;
        }

        function color(value, fallback) {
            const v = text(value);

            if (/^#[0-9a-f]{3,8}$/i.test(v)) return v;

            if (/^(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)$/i.test(v)) {
                return v;
            }

            return fallback;
        }

        return {
            margins: {
                top: number(margins.top, 12.7, 0, 80),
                bottom: number(margins.bottom, 12.7, 0, 80),
                left: number(margins.left, 12.7, 0, 80),
                right: number(margins.right, 12.7, 0, 80)
            },

            padding: {
                top: number(padding.top, 0, 0, 80),
                bottom: number(padding.bottom, 0, 0, 80),
                left: number(padding.left, 0, 0, 80),
                right: number(padding.right, 0, 0, 80)
            },

            typography: {
                titleSize: number(typography.titleSize, 28, 5, 100),
                subtitleSize: number(typography.subtitleSize, 14, 5, 100),
                bodySize: number(typography.bodySize, 11, 5, 100),
                questionSize: number(typography.questionSize, 10.5, 5, 100),
                optionSize: number(typography.optionSize, 9.5, 5, 100),
                answerSize: number(typography.answerSize, 9, 5, 100),
                labelSize: number(typography.labelSize, 10, 5, 100),
                lineHeight: number(typography.lineHeight, 1.5, 1, 3),
                fontFamily: font,
                textAlign: ["left", "center", "right", "justify"].includes(
                    typography.textAlign
                ) ? typography.textAlign : "left"
            },

            colors: {
                primary: color(colors.primary, "#174b38"),
                secondary: color(colors.secondary, "#68746b"),
                background: color(colors.background, "#ffffff"),
                surface: color(colors.surface, "#ffffff"),
                text: color(colors.text, "#202520"),
                border: color(colors.border, "#d8ded9"),
                accent: color(colors.accent, "#174b38"),
                answer: color(colors.answer, "#174b38")
            },

            background: style.background || {
                type: "solid",
                value: "#ffffff",
                imageAssetId: null
            }
        };
    }

    function fieldStyle(field) {
        const style = field?.style || {};
        const rules = [];

        if (style.fontSize !== undefined) {
            const n = Number(style.fontSize);
            if (Number.isFinite(n) && n >= 5 && n <= 100) {
                rules.push("font-size:" + n + "pt");
            }
        }

        if (style.color && /^#[0-9a-f]{3,8}$/i.test(style.color)) {
            rules.push("color:" + style.color);
        }

        if (["left", "center", "right", "justify"].includes(style.textAlign)) {
            rules.push("text-align:" + style.textAlign);
        }

        if (["normal", "bold", "600", "700", "800"].includes(String(style.fontWeight))) {
            rules.push("font-weight:" + style.fontWeight);
        }

        return rules.join(";");
    }

    /* =====================================================
       2. QUESTION NORMALIZATION
       ===================================================== */

    function questionText(question) {
        return text(
            question?.q ??
            question?.question ??
            question?.text ??
            question?.questionText
        );
    }

    function questionOptions(question) {
        const raw = question?.options ?? question?.choices;

        if (Array.isArray(raw)) {
            return raw.map(function (item) {
                if (item && typeof item === "object") {
                    return text(item.text ?? item.value ?? item.label ?? item.option);
                }

                return text(item);
            });
        }

        if (raw && typeof raw === "object") {
            return ["A", "B", "C", "D"].map(function (letter) {
                const value = raw[letter] ?? raw[letter.toLowerCase()];
                return text(value?.text ?? value?.value ?? value);
            });
        }

        return [];
    }

    function getAnswer(question) {
        const options = questionOptions(question);

        let answer =
            question?.answer ??
            question?.correctAnswer ??
            question?.correctOption ??
            question?.correct ??
            question?.answerIndex ??
            question?.correctIndex;

        if (answer && typeof answer === "object") {
            answer = answer.index ?? answer.value ?? answer.text;
        }

        let index = -1;

        if (typeof answer === "number" && Number.isInteger(answer)) {
            // Project question data uses zero-based answer indexes.
            index = answer;
        } else if (typeof answer === "string") {
            const value = answer.trim();
            const letter = value.match(/^\(?([A-D])\)?[.)]?$/i);

            if (letter) {
                index = letter[1].toUpperCase().charCodeAt(0) - 65;
            } else if (/^[1-4]$/.test(value)) {
                index = Number(value) - 1;
            } else {
                index = options.findIndex(function (option) {
                    return normalizeKey(option) === normalizeKey(value);
                });
            }
        }

        if (index < 0 || index >= options.length) {
            return { index: -1, label: "", value: "" };
        }

        return {
            index: index,
            label: String.fromCharCode(65 + index),
            value: options[index]
        };
    }

    function getQuestions(subject) {
        if (!Array.isArray(subject?.questions)) return [];

        return subject.questions.filter(function (question) {
            return question && questionText(question);
        });
    }

    /* =====================================================
       3. DOCUMENT PAGE PLAN
       ===================================================== */

    function buildPagePlan(project) {
        const output = getOutput(project);
        const plan = [];

        const staticPages = [...project.pages]
            .filter(page => page && page.enabled !== false)
            .sort(function (a, b) {
                return (Number(a.order) || 0) - (Number(b.order) || 0);
            });

        staticPages.forEach(function (page) {
            plan.push({
                kind: "static",
                page: page,
                id: page.id,
                title: text(page.title || page.id)
            });
        });

        const subjects = Array.isArray(project.subjects)
            ? [...project.subjects]
                .filter(subject => subject && subject.enabled !== false)
                .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
            : [];

        const answerRows = [];

        subjects.forEach(function (subject) {
            const questions = getQuestions(subject);

            if (subject.divider && subject.divider.enabled !== false) {
                plan.push({
                    kind: "divider",
                    subject: subject,
                    title: text(subject.name)
                });
            }

            if (output.includeQuestions !== false && questions.length) {
                const parts = createChunks(questions, QUESTIONS_PER_PAGE);

                parts.forEach(function (items, index) {
                    plan.push({
                        kind: "questions",
                        subject: subject,
                        questions: items,
                        startIndex: index * QUESTIONS_PER_PAGE,
                        part: index + 1,
                        totalParts: parts.length,
                        title: text(subject.name)
                    });
                });
            }

            questions.forEach(function (question, index) {
                answerRows.push({
                    subject: subject,
                    question: question,
                    number: index + 1
                });
            });
        });

        if (
            output.includeAnswerKey !== false &&
            answerRows.length
        ) {
            const answerPages = createChunks(answerRows, ANSWERS_PER_PAGE);

            answerPages.forEach(function (items, index) {
                plan.push({
                    kind: "answer-key",
                    rows: items,
                    part: index + 1,
                    totalParts: answerPages.length,
                    title: "Answer Key"
                });
            });
        }

        const pageMap = new Map();
        const subjectRanges = new Map();

        plan.forEach(function (descriptor, index) {
            descriptor.pageNumber = index + 1;

            if (descriptor.kind === "static") {
                pageMap.set(
                    "title:" + normalizeKey(descriptor.title),
                    descriptor.pageNumber
                );
            }

            if (descriptor.kind === "questions") {
                const id = descriptor.subject.id;
                const range = subjectRanges.get(id) || {
                    start: descriptor.pageNumber,
                    end: descriptor.pageNumber
                };

                range.end = descriptor.pageNumber;
                subjectRanges.set(id, range);
            }
        });

        subjects.forEach(function (subject) {
            const range = subjectRanges.get(subject.id);

            if (range) {
                pageMap.set(
                    "subject:" + normalizeKey(subject.name),
                    range.start === range.end
                        ? String(range.start)
                        : range.start + "-" + range.end
                );
            }
        });

        return {
            pages: plan,
            pageMap: pageMap,
            subjectRanges: subjectRanges,
            subjects: subjects,
            answerRows: answerRows
        };
    }

    /* =====================================================
       4. TABLE OF CONTENTS
       ===================================================== */

    function getTocRows(project, page, planData) {
        const rowsField = page?.fields?.rows;
        const customRows = getField(rowsField);
        const tocMode = project.settings?.toc?.mode || "automatic";

        if (Array.isArray(customRows) && customRows.length) {
            return customRows
                .filter(row => row && isVisible(row))
                .map(function (row) {
                    const topic = text(row.topic || row.title);
                    if (!topic) return null;

                    const automatic =
                        planData.pageMap.get("subject:" + normalizeKey(topic)) ||
                        planData.pageMap.get("title:" + normalizeKey(topic)) ||
                        "";

                    const manualPage = text(row.page);

                    let pageNumber = automatic;

                    if (
                        row.manualOverride === true ||
                        tocMode === "manual" ||
                        tocMode === "override" && manualPage
                    ) {
                        pageNumber = manualPage || automatic;
                    }

                    return {
                        topic: topic,
                        page: pageNumber
                    };
                })
                .filter(Boolean);
        }

        return planData.subjects
            .filter(function (subject) {
                return subject.toc?.visible !== false;
            })
            .map(function (subject) {
                return {
                    topic: text(subject.name),
                    page: planData.pageMap.get(
                        "subject:" + normalizeKey(subject.name)
                    ) || ""
                };
            })
            .filter(row => row.topic && row.page);
    }

    /* =====================================================
       5. IMAGE STORAGE
       ===================================================== */

    function safeImageURL(value) {
        return typeof value === "string" &&
            (
                /^https?:\/\//i.test(value) ||
                /^data:image\//i.test(value) ||
                /^blob:/i.test(value) ||
                /^\.\.?\//.test(value) ||
                value.startsWith("/")
            );
    }

    function sourceFromAsset(asset) {
        if (!asset) return "";

        if (typeof asset === "string") {
            return safeImageURL(asset) ? asset : "";
        }

        if (typeof Blob !== "undefined" && asset instanceof Blob) {
            return URL.createObjectURL(asset);
        }

        const direct =
            asset.dataURL ||
            asset.dataUrl ||
            asset.src ||
            asset.url ||
            asset.uri;

        if (typeof direct === "string" && safeImageURL(direct)) {
            return direct;
        }

        const blob = asset.blob || asset.file || asset.data;

        if (typeof Blob !== "undefined" && blob instanceof Blob) {
            return URL.createObjectURL(blob);
        }

        return "";
    }

    async function resolveImage(assetId, project) {
        if (!assetId) return "";

        if (imageCache.has(assetId)) {
            return imageCache.get(assetId);
        }

        let source = "";

        if (typeof assetId === "string" && safeImageURL(assetId)) {
            source = assetId;
        }

        if (!source && project.assets) {
            const asset = project.assets[assetId];
            source = sourceFromAsset(asset);
        }

        if (!source && window.PKStudioStorage) {
            const storage = window.PKStudioStorage;
            const getter =
                storage.getAsset ||
                storage.loadAsset ||
                storage.get;

            if (typeof getter === "function") {
                try {
                    const asset = await getter.call(storage, assetId);
                    source = sourceFromAsset(asset);
                } catch (error) {
                    console.warn("Image asset could not be loaded:", error);
                }
            }
        }

        imageCache.set(assetId, source);
        return source;
    }

    /* =====================================================
       6. FIELD CONTENT HELPERS
       ===================================================== */

    function renderBrand(value, className) {
        const brand = text(value);

        if (brand.toLowerCase() === "preparekora.in") {
            return '<div class="' + className + '">' +
                '<span class="pk-brand-main">preparekora</span>' +
                '<span class="pk-brand-domain">.in</span></div>';
        }

        return '<div class="' + className + '">' +
            escapeHTML(brand) + '</div>';
    }

    function renderText(value, className, style) {
        if (value === null || value === undefined || value === "") {
            return "";
        }

        return '<div class="' + className + '"' +
            (style ? ' style="' + escapeHTML(style) + '"' : '') +
            '>' + escapeHTML(value).replace(/\r?\n/g, "<br>") + '</div>';
    }

    function renderParagraphs(value, style) {
        if (!Array.isArray(value)) {
            return "";
        }

        return value.map(function (item) {
            if (item && typeof item === "object" && item.visible === false) {
                return "";
            }

            const paragraph = text(
                item && typeof item === "object"
                    ? item.value ?? item.text ?? item.paragraph
                    : item
            );

            return paragraph
                ? '<p class="pk-legal-paragraph"' +
                    (style ? ' style="' + escapeHTML(style) + '"' : '') +
                    '>' + escapeHTML(paragraph) + '</p>'
                : "";
        }).join("");
    }

    function semanticClass(key) {
        const name = String(key).toLowerCase();

        if (["title", "heading", "subjectheading"].includes(name)) {
            return "pk-heading";
        }

        if (["subtitle", "grade", "edition", "toptext"].includes(name)) {
            return "pk-subtitle";
        }

        if (name === "footer") return "pk-footer-text";

        return "pk-body-text";
    }

    async function renderFieldImage(field, project, className, alt) {
        if (!isVisible(field)) return "";

        const source = await resolveImage(getField(field), project);
        if (!source) return "";

        return '<img class="' + className + '" src="' +
            escapeHTML(source) + '" alt="' + escapeHTML(alt || "") + '">';
    }

    function getFieldText(page, keys) {
        const parts = [];

        keys.forEach(function (key) {
            const field = page?.fields?.[key];

            if (!field || !isVisible(field)) return;

            const value = getField(field);

            if (typeof value === "string" || typeof value === "number") {
                if (text(value)) parts.push(text(value));
            }
        });

        return parts;
    }

    /* =====================================================
       7. FRONT COVER TEMPLATE
       Based on the supplied 2000+ MCQs A4 cover
       ===================================================== */

    async function renderFrontCover(page, project) {
        const fields = page.fields || {};

        const get = key => {
            const field = fields[key];
            return field && isVisible(field) ? getField(field) : "";
        };

        const style = getPageStyle(page, currentLanguage);
        const image = await renderFieldImage(
            fields.image,
            project,
            "pk-cover-image",
            "Cover image"
        );

        const topText = get("topText");
        const grade = get("grade");
        const title = get("title");
        const subtitle = get("subtitle");
        const badge = get("imageBadge");
        const edition = get("imageEdition");
        const footer = get("footer");

        const subjects = project.subjects
            .filter(subject => subject && subject.enabled !== false)
            .map(subject => text(subject.name))
            .filter(Boolean);

        const subjectText = subjects.length
            ? subjects.join(" | ")
            : text(subtitle);

        const imageHTML = image
            ? image
            : '<div class="pk-cover-placeholder">' +
                '<strong>Add Your Cover Photograph</strong>' +
                '<span>Choose an image from Page Settings</span></div>';

        return `
            <section class="pk-page pk-front-cover"
                style="--pk-primary:${style.colors.primary};
                       --pk-text:${style.colors.text};
                       --pk-title-size:${style.typography.titleSize}pt;">

                ${isVisible(fields.topText) && topText
                    ? `<div class="pk-cover-top">${escapeHTML(topText)}</div>`
                    : ""}

                ${isVisible(fields.grade) && grade
                    ? `<div class="pk-cover-grade">${escapeHTML(grade)}</div>`
                    : ""}

                <div class="pk-cover-title-area">
                    ${isVisible(fields.brand) && get("brand")
                        ? renderBrand(get("brand"), "pk-cover-brand")
                        : ""}

                    ${isVisible(fields.edition) && get("edition")
                        ? renderText(get("edition"), "pk-cover-edition")
                        : ""}

                    ${isVisible(fields.title) && title
                        ? renderText(title, "pk-cover-title")
                        : ""}

                    ${isVisible(fields.subtitle) && subjectText
                        ? renderText(subjectText, "pk-cover-subjects")
                        : ""}
                </div>

                <div class="pk-cover-image-area">
                    ${imageHTML}

                    ${isVisible(fields.imageBadge) && badge
                        ? `<div class="pk-cover-badge">${escapeHTML(badge)}</div>`
                        : ""}

                    ${isVisible(fields.imageEdition) && edition
                        ? `<div class="pk-cover-image-edition">${escapeHTML(edition)}</div>`
                        : ""}
                </div>

                ${isVisible(fields.footer) && footer
                    ? `<div class="pk-cover-footer">${escapeHTML(footer)}</div>`
                    : ""}
            </section>
        `;
    }

    /* =====================================================
       8. INTRODUCTION / MOCK TEST COVER
       Based on supplied Mock Test cover structure
       ===================================================== */

    function renderIntroduction(page, project) {
        const fields = page.fields || {};

        function get(key) {
            const field = fields[key];
            return field && isVisible(field) ? getField(field) : "";
        }

        const subjects = project.subjects
            .filter(subject => subject && subject.enabled !== false);

        const subjectList = subjects.map(function (subject, index) {
            return `
                <div class="pk-intro-subject">
                    <span class="pk-intro-subject-number">${index + 1}</span>
                    <span class="pk-intro-subject-name">${escapeHTML(subject.name)}</span>
                </div>
            `;
        }).join("");

        const heading = get("heading") || get("title") || "MOCK TEST";
        const introduction = get("introduction") || get("subtitle");
        const edition = get("edition") || get("topText");
        const buttonText = get("buttonText") || "YOUR PREPARATION STARTS HERE";
        const languageNote = get("languageNote");

        return `
            <section class="pk-page pk-introduction-page">
                <div class="pk-intro-content">

                    ${isVisible(fields.brand)
                        ? renderBrand(get("brand") || "preparekora.in", "pk-intro-brand")
                        : ""}

                    ${edition
                        ? `<div class="pk-intro-edition">${escapeHTML(edition)}</div>`
                        : ""}

                    <div class="pk-intro-heading">
                        <h1>${escapeHTML(heading)}</h1>
                        ${introduction
                            ? `<p>${escapeHTML(introduction)}</p>`
                            : ""}
                    </div>

                    <div class="pk-intro-subject-list">
                        ${subjectList}
                    </div>

                    <div class="pk-intro-language">
                        ${isVisible(fields.languageAssamese)
                            ? `<div class="pk-intro-language-as">${escapeHTML(get("languageAssamese") || "অসমীয়া")}</div>`
                            : ""}
                        ${isVisible(fields.languageEnglish)
                            ? `<div class="pk-intro-language-en">${escapeHTML(get("languageEnglish") || "English")}</div>`
                            : ""}
                    </div>

                    ${languageNote
                        ? `<p class="pk-intro-note">${escapeHTML(languageNote)}</p>`
                        : ""}

                    ${buttonText
                        ? `<div class="pk-intro-action">${escapeHTML(buttonText)}</div>`
                        : ""}

                    ${isVisible(fields.paragraphs)
                        ? renderParagraphs(get("paragraphs"))
                        : ""}

                </div>
            </section>
        `;
    }

    /* =====================================================
       9. DISCLAIMER AND COPYRIGHT TEMPLATE
       Based on supplied Disclaimer layout.

       Disclaimer: multiple paragraphs.
       Copyright: ONE continuous paragraph.
       ===================================================== */

    function collectDisclaimerParagraphs(page) {
        const fields = page.fields || {};

        if (fields.paragraphs && isVisible(fields.paragraphs)) {
            const value = getField(fields.paragraphs);

            if (Array.isArray(value) && value.length) {
                return value
                    .filter(isVisible)
                    .map(item => text(
                        item && typeof item === "object"
                            ? item.value ?? item.text
                            : item
                    ))
                    .filter(Boolean);
            }
        }

        const body = getField(fields.content || fields.body || fields.text);

        if (typeof body === "string" && body.trim()) {
            return body
                .split(/\n\s*\n/)
                .map(text)
                .filter(Boolean);
        }

        return getFieldText(page, [
            "introduction",
            "copyrightNotice",
            "owner",
            "additionalNotice"
        ]);
    }

    function collectCopyrightParagraph(page) {
        const fields = page.fields || {};
        const combined = [];

        // Prefer a single manually entered content field.
        const bodyField =
            fields.content ||
            fields.body ||
            fields.copyrightText ||
            fields.copyrightNotice;

        if (bodyField && isVisible(bodyField)) {
            const value = getField(bodyField);

            if (typeof value === "string" && text(value)) {
                return text(value).replace(/\s*\n\s*/g, " ");
            }
        }

        // Compatibility with an older multi-field project.
        // All visible fields are combined into one paragraph.
        [
            "copyrightNotice",
            "owner",
            "additionalNotice",
            "introduction"
        ].forEach(function (key) {
            const field = fields[key];

            if (!field || !isVisible(field)) return;

            const value = getField(field);

            if (typeof value === "string" && text(value)) {
                combined.push(text(value));
            }
        });

        if (Array.isArray(getField(fields.paragraphs))) {
            getField(fields.paragraphs).forEach(function (item) {
                if (item && typeof item === "object" && item.visible === false) {
                    return;
                }

                const value = text(
                    item && typeof item === "object"
                        ? item.value ?? item.text
                        : item
                );

                if (value) combined.push(value);
            });
        }

        return combined.join(" ").replace(/\s+/g, " ").trim();
    }

    function renderLegalPage(page) {
        const isCopyright = page.id === "copyright";
        const fields = page.fields || {};

        const titleField = fields.heading || fields.title;
        const title = titleField && isVisible(titleField)
            ? text(getField(titleField))
            : (isCopyright ? "COPYRIGHT" : "DISCLAIMER");

        let contentHTML = "";

        if (isCopyright) {
            const paragraph = collectCopyrightParagraph(page);

            contentHTML = paragraph
                ? '<p class="pk-legal-paragraph">' +
                    escapeHTML(paragraph) +
                  '</p>'
                : "";
        } else {
            contentHTML = collectDisclaimerParagraphs(page)
                .map(paragraph =>
                    '<p class="pk-legal-paragraph">' +
                    escapeHTML(paragraph) +
                    '</p>'
                )
                .join("");
        }

        const style = getPageStyle(page, currentLanguage);

        return `
            <section class="pk-page pk-legal-page"
                style="--pk-primary:${style.colors.primary};
                       --pk-text:${style.colors.text};">

                <div class="pk-legal-box">

                    <div class="pk-legal-title">
                        ${escapeHTML(title)}
                    </div>

                    <div class="pk-legal-text">
                        ${contentHTML}
                    </div>

                </div>

            </section>
        `;
    }

    /* =====================================================
       10. TABLE OF CONTENTS TEMPLATE
       Based on supplied Contents page structure
       ===================================================== */

    function renderContentsPage(page, project, planData) {
        const fields = page.fields || {};

        const headingField = fields.heading || fields.title;
        const heading = headingField && isVisible(headingField)
            ? text(getField(headingField))
            : "CONTENTS";

        const topicHeading = isVisible(fields.topicHeading)
            ? text(getField(fields.topicHeading)) || "Topics"
            : "Topics";

        const pageHeading = isVisible(fields.pageHeading)
            ? text(getField(fields.pageHeading)) || "Page No."
            : "Page No.";

        const rows = getTocRows(project, page, planData);

        const rowHTML = rows.map(function (row) {
            return `
                <tr>
                    <td>${escapeHTML(row.topic)}</td>
                    <td>${escapeHTML(row.page)}</td>
                </tr>
            `;
        }).join("");

        return `
            <section class="pk-page pk-contents-page">

                <div class="pk-contents-box">

                    <div class="pk-contents-title">
                        ${escapeHTML(heading)}
                    </div>

                    <table class="pk-contents-table">
                        <thead>
                            <tr>
                                <th>${escapeHTML(topicHeading)}</th>
                                <th>${escapeHTML(pageHeading)}</th>
                            </tr>
                        </thead>

                        <tbody>
                            ${rowHTML}
                        </tbody>
                    </table>

                </div>

            </section>
        `;
    }

    /* =====================================================
       11. SUBJECT DIVIDER TEMPLATE
       Based on supplied Subject page.

       ASSAM label replaced with preparekora.in.
       ===================================================== */

    function renderSubjectDivider(descriptor) {
        const subject = descriptor.subject;
        const fields = subject.divider?.fields || {};

        function get(key) {
            const field = fields[key];
            return field && isVisible(field) ? text(getField(field)) : "";
        }

        const brand = get("brand") || "preparekora.in";
        const label = get("label") || "TEST";
        const name = get("subjectName") || text(subject.name);

        return `
            <section class="pk-page pk-subject-divider">

                <div class="pk-subject-content">

                    <div class="pk-subject-label">

                        <span class="pk-subject-label-primary">
                            ${brand.toLowerCase() === "preparekora.in"
                                ? '<span class="pk-brand-main">preparekora</span><span class="pk-brand-domain">.in</span>'
                                : escapeHTML(brand)}
                        </span>

                        <span class="pk-subject-label-secondary">
                            ${escapeHTML(label)}
                        </span>

                    </div>

                    <h1 class="pk-subject-name">
                        ${escapeHTML(name)}
                    </h1>

                </div>

            </section>
        `;
    }

    /* =====================================================
       12. QUESTION PAGES
       ===================================================== */

    function renderOptions(options) {
        return `
            <div class="pk-options">
                ${options.map(function (option, index) {
                    return `
                        <div class="pk-option">
                            <span class="pk-option-letter">
                                ${String.fromCharCode(65 + index)}.
                            </span>
                            <span>${escapeHTML(option)}</span>
                        </div>
                    `;
                }).join("")}
            </div>
        `;
    }

    function renderQuestionPage(descriptor, project) {
        const pageStyle = project.pages.find(function (page) {
            return page.id === "questions" || page.id === "question-pages";
        });

        const style = getPageStyle(pageStyle, currentLanguage);
        const subjectName = text(descriptor.subject.name);

        const questions = descriptor.questions.map(function (question, index) {
            const number = descriptor.startIndex + index + 1;
            const options = questionOptions(question);
            const direction = text(question.direction);

            return `
                <article class="pk-question">

                    <div class="pk-question-line">
                        <span class="pk-question-number">${number}.</span>
                        <span class="pk-question-text">
                            ${escapeHTML(questionText(question))}
                        </span>
                    </div>

                    ${direction
                        ? `<div class="pk-question-direction">${escapeHTML(direction)}</div>`
                        : ""}

                    ${renderOptions(options)}

                </article>
            `;
        }).join("");

        const title = descriptor.totalParts > 1
            ? subjectName + " (" + descriptor.part + "/" + descriptor.totalParts + ")"
            : subjectName;

        return `
            <section class="pk-page pk-question-page"
                style="--pk-primary:${style.colors.primary};
                       --pk-text:${style.colors.text};
                       --pk-border:${style.colors.border};
                       --pk-question-size:${style.typography.questionSize}pt;
                       --pk-option-size:${style.typography.optionSize}pt;
                       --pk-line-height:${style.typography.lineHeight};">

                <div class="pk-question-page-inner">

                    <h1 class="pk-question-page-title">
                        ${escapeHTML(title)}
                    </h1>

                    <div class="pk-question-list">
                        ${questions}
                    </div>

                </div>

            </section>
        `;
    }

    /* =====================================================
       13. ANSWER KEY
       ===================================================== */

    function renderAnswerKey(descriptor) {
        const title = currentLanguage === "as"
            ? "উত্তৰসূচী"
            : "ANSWER KEY";

        const rows = descriptor.rows.map(function (item) {
            const answer = getAnswer(item.question);
            const subject = text(item.subject.name);

            return `
                <div class="pk-answer-row">

                    <div class="pk-answer-subject">
                        ${escapeHTML(subject)} · Q${item.number}
                    </div>

                    <strong class="pk-answer-letter">
                        ${escapeHTML(answer.label || "-")}
                    </strong>

                    <span class="pk-answer-text">
                        ${escapeHTML(
                            answer.value ||
                            (currentLanguage === "as"
                                ? "উত্তৰ উপলব্ধ নহয়"
                                : "Answer not available")
                        )}
                    </span>

                </div>
            `;
        }).join("");

        const part = descriptor.totalParts > 1
            ? " (" + descriptor.part + "/" + descriptor.totalParts + ")"
            : "";

        return `
            <section class="pk-page pk-answer-page">

                <div class="pk-answer-inner">

                    <h1 class="pk-answer-title">
                        ${escapeHTML(title + part)}
                    </h1>

                    <div class="pk-answer-list">
                        ${rows}
                    </div>

                </div>

            </section>
        `;
    }

    /* =====================================================
       14. GENERIC PAGE RENDERER
       ===================================================== */

    async function renderGenericPage(page, project, planData) {
        const fields = page.fields || {};
        const content = [];

        for (const key of Object.keys(fields)) {
            const field = fields[key];

            if (!isVisible(field)) continue;

            const value = getField(field);

            if (key === "image" || field.type === "image") {
                content.push(
                    await renderFieldImage(
                        field,
                        project,
                        "pk-generic-image",
                        ""
                    )
                );
                continue;
            }

            if (key === "subjects") {
                const subjects = project.subjects
                    .filter(subject => subject.enabled !== false);

                content.push(
                    '<ul class="pk-generic-subjects">' +
                    subjects.map(subject =>
                        "<li>" + escapeHTML(subject.name) + "</li>"
                    ).join("") +
                    "</ul>"
                );
                continue;
            }

            if (field.type === "paragraphs" || Array.isArray(value)) {
                content.push(renderParagraphs(value, fieldStyle(field)));
                continue;
            }

            if (value === null || value === undefined || value === "") {
                continue;
            }

            if (typeof value === "object" || typeof value === "boolean") {
                continue;
            }

            if (key === "brand") {
                content.push(renderBrand(value, "pk-generic-brand"));
            } else {
                content.push(
                    renderText(
                        value,
                        semanticClass(key),
                        fieldStyle(field)
                    )
                );
            }
        }

        return `
            <section class="pk-page pk-generic-page">
                <div class="pk-generic-content">
                    ${content.join("\n")}
                </div>
            </section>
        `;
    }

    /* =====================================================
       15. PAGE ROUTER
       ===================================================== */

    async function renderPage(descriptor, project, planData) {
        if (descriptor.kind === "divider") {
            return renderSubjectDivider(descriptor);
        }

        if (descriptor.kind === "questions") {
            return renderQuestionPage(descriptor, project);
        }

        if (descriptor.kind === "answer-key") {
            return renderAnswerKey(descriptor);
        }

        const page = descriptor.page;

        switch (page.id) {
            case "front-cover":
                return renderFrontCover(page, project);

            case "introduction":
                return renderIntroduction(page, project);

            case "disclaimer":
            case "copyright":
                return renderLegalPage(page);

            case "contents":
                return renderContentsPage(page, project, planData);

            default:
                return renderGenericPage(page, project, planData);
        }
    }

    /* =====================================================
       16. PRINT CSS
       ===================================================== */

    function createPrintCSS(language, fontURL) {
        const fontFace = `
            @font-face {
                font-family: "Jyotirupa";
                src: url("${escapeHTML(fontURL)}") format("truetype");
                font-style: normal;
                font-weight: normal;
                font-display: swap;
            }
        `;

        return fontFace + `
            * {
                box-sizing: border-box;
            }

            html, body {
                margin: 0;
                padding: 0;
            }

            body {
                color: #202520;
                background: #e9eee9;
                font-family: ${language === "as" ? "'Jyotirupa'," : ""} Arial, sans-serif;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }

            .pk-page {
                position: relative;
                width: 210mm;
                height: 297mm;
                margin: 0 auto 12px;
                overflow: hidden;
                page-break-after: always;
                break-after: page;
                background: #ffffff;
                color: #202520;
            }

            .pk-page:last-child {
                page-break-after: auto;
                break-after: auto;
            }

            /* BRAND */

            .pk-brand-main {
                color: #111111;
                font-weight: 800;
            }

            .pk-brand-domain {
                color: #858b86;
                font-weight: 500;
            }

            /* FRONT COVER */

            .pk-front-cover {
                display: flex;
                flex-direction: column;
                background: #f4f7f4;
            }

            .pk-cover-top {
                flex: 0 0 9%;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 5px 12px;
                background: #f2f6f2;
                color: #26332a;
                text-align: center;
                font-size: 17px;
            }

            .pk-cover-grade {
                flex: 0 0 10%;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 5px 10px;
                background: #174b38;
                color: white;
                font-size: 27px;
                font-weight: 800;
                text-align: center;
            }

            .pk-cover-title-area {
                flex: 0 0 25%;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 8px 10px;
                text-align: center;
                background: linear-gradient(135deg,#e8f0ea,#f4f7f4);
            }

            .pk-cover-brand {
                margin-bottom: 5mm;
                font-size: 18pt;
            }

            .pk-cover-edition {
                margin-bottom: 3mm;
                color: #526056;
                font-size: 11pt;
                font-weight: 700;
            }

            .pk-cover-title {
                width: 100%;
                color: var(--pk-primary, #174b38);
                font-family: "Arial Black",Arial,sans-serif;
                font-size: var(--pk-title-size, 57pt);
                font-weight: 900;
                line-height: 1.05;
                letter-spacing: -2px;
                text-align: center;
            }

            .pk-cover-subjects {
                margin-top: 4mm;
                color: #202a23;
                font-size: 10pt;
                font-weight: 600;
                line-height: 1.6;
                text-align: center;
            }

            .pk-cover-image-area {
                position: relative;
                flex: 1;
                min-height: 0;
                width: 100%;
                overflow: hidden;
                display: flex;
                align-items: center;
                justify-content: center;
                background: linear-gradient(135deg,#dce8df,#aebfb2,#eaf1eb);
            }

            .pk-cover-image {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                display: block;
                object-fit: cover;
                object-position: center;
                animation: pkImageFade 1.4s ease both;
            }

            @keyframes pkImageFade {
                from { opacity: 0; transform: scale(1.04); }
                to { opacity: 1; transform: scale(1); }
            }

            .pk-cover-image-area::before {
                content: "";
                position: absolute;
                z-index: 2;
                top: 0;
                left: 0;
                width: 100%;
                height: 25%;
                background: linear-gradient(
                    to bottom,
                    #eaf1ec 0%,
                    rgba(234,241,236,.85) 20%,
                    rgba(234,241,236,.4) 60%,
                    transparent 100%
                );
                backdrop-filter: blur(12px);
                pointer-events: none;
            }

            .pk-cover-image-area::after {
                content: "";
                position: absolute;
                z-index: 2;
                bottom: 0;
                left: 0;
                width: 100%;
                height: 27%;
                background: linear-gradient(
                    to top,
                    #f0f4f0 0%,
                    rgba(240,244,240,.82) 25%,
                    rgba(240,244,240,.35) 65%,
                    transparent 100%
                );
                backdrop-filter: blur(12px);
                pointer-events: none;
            }

            .pk-cover-placeholder {
                display: flex;
                flex-direction: column;
                gap: 8px;
                align-items: center;
                color: #174b38;
                text-align: center;
            }

            .pk-cover-badge {
                position: absolute;
                z-index: 3;
                top: 14%;
                left: 10%;
                width: 55px;
                height: 55px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 50%;
                background: #d82029;
                color: white;
                border: 3px solid rgba(255,255,255,.45);
                font-size: 12px;
                font-weight: 900;
            }

            .pk-cover-image-edition {
                position: absolute;
                z-index: 3;
                bottom: 8%;
                left: 50%;
                transform: translateX(-50%);
                padding: 10px 23px;
                border-radius: 30px;
                background: #111111;
                color: white;
                white-space: nowrap;
                font-size: 10pt;
                font-weight: 800;
            }

            .pk-cover-footer {
                flex: 0 0 8%;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 5px 12px;
                background: #101513;
                color: white;
                font-size: 10pt;
                text-align: center;
            }

            /* INTRODUCTION / MOCK TEST COVER */

            .pk-introduction-page {
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 12.7mm;
                background:
                    radial-gradient(circle at top left,rgba(48,123,81,.12),transparent 43%),
                    radial-gradient(circle at bottom right,rgba(48,123,81,.1),transparent 43%),
                    linear-gradient(145deg,#ffffff,#f3f8f4);
            }

            .pk-intro-content {
                width: 100%;
                max-width: 165mm;
                display: flex;
                flex-direction: column;
                align-items: center;
                text-align: center;
                font-family: ${language === "as" ? "'Jyotirupa'," : ""} Arial,sans-serif;
            }

            .pk-intro-brand {
                margin-bottom: 5mm;
                font-size: 23px;
                letter-spacing: -1px;
            }

            .pk-intro-edition {
                display: inline-block;
                padding: 7px 13px;
                margin-bottom: 5mm;
                background: #eaf3ed;
                color: #174b38;
                border: 1px solid #d3e2d7;
                border-radius: 4px;
                font-size: 9pt;
                font-weight: 800;
                letter-spacing: .8px;
            }

            .pk-intro-heading {
                margin-bottom: 3mm;
            }

            .pk-intro-heading h1 {
                margin: 0;
                color: #111713;
                font-size: 38pt;
                line-height: 1.05;
                letter-spacing: -1.5px;
                font-weight: 900;
            }

            .pk-intro-heading p {
                margin-top: 3mm;
                color: #59665d;
                font-size: 11pt;
                line-height: 1.5;
            }

            .pk-intro-subject-list {
                width: 100%;
                margin-top: 6mm;
                display: flex;
                flex-direction: column;
                gap: 2.5mm;
            }

            .pk-intro-subject {
                min-height: 10mm;
                padding: 1.2mm 4mm 1.2mm 1.5mm;
                display: flex;
                align-items: center;
                gap: 3mm;
                border: 1px solid #bdcec1;
                border-radius: 30px;
                background: rgba(255,255,255,.94);
                text-align: left;
            }

            .pk-intro-subject-number {
                width: 7mm;
                height: 7mm;
                flex-shrink: 0;
                display: flex;
                justify-content: center;
                align-items: center;
                border-radius: 50%;
                background: #103729;
                color: white;
                font-size: 9pt;
                font-weight: 700;
            }

            .pk-intro-subject-name {
                color: #354039;
                font-size: 10pt;
                font-weight: 600;
            }

            .pk-intro-language {
                width: 100%;
                margin-top: 7mm;
                display: flex;
                overflow: hidden;
                border: 1px solid #174b38;
                border-radius: 35px;
                background: white;
            }

            .pk-intro-language-as,
            .pk-intro-language-en {
                flex: 1;
                padding: 3mm 2mm;
                text-align: center;
                font-size: 12pt;
                font-weight: 800;
            }

            .pk-intro-language-as {
                background: #174b38;
                color: white;
                font-family: "Jyotirupa",Arial,sans-serif;
            }

            .pk-intro-language-en {
                color: #174b38;
            }

            .pk-intro-note {
                margin-top: 3mm;
                color: #68746b;
                font-size: 8pt;
                line-height: 1.5;
            }

            .pk-intro-action {
                width: 100%;
                margin-top: 6mm;
                padding: 4mm;
                border-radius: 30px;
                background: #103729;
                color: white;
                font-size: 11pt;
                font-weight: 800;
                text-align: center;
            }

            /* DISCLAIMER AND COPYRIGHT */

            .pk-legal-page {
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 12.7mm;
                background:
                    radial-gradient(circle at top left,rgba(48,123,81,.10),transparent 43%),
                    radial-gradient(circle at bottom right,rgba(48,123,81,.08),transparent 43%),
                    #ffffff;
            }

            .pk-legal-box {
                position: relative;
                width: 155mm;
                max-width: 100%;
                padding: 30px 25px 24px;
                background: rgba(255,255,255,.96);
                border: 1px solid #174b38;
                color: #292d2a;
                font-family: ${language === "as" ? "'Jyotirupa'," : ""} Arial,sans-serif;
            }

            .pk-legal-title {
                position: absolute;
                top: -13px;
                left: 50%;
                transform: translateX(-50%);
                width: 135px;
                padding: 7px 12px;
                background: #103729;
                color: white;
                border-radius: 30px;
                text-align: center;
                font-size: 12px;
                font-weight: 700;
                letter-spacing: .7px;
                white-space: nowrap;
            }

            .pk-legal-text {
                color: #303430;
                font-size: 11px;
                line-height: 1.7;
                text-align: left;
                overflow-wrap: anywhere;
            }

            .pk-legal-paragraph {
                margin: 0 0 16px;
                white-space: normal;
            }

            .pk-legal-paragraph:last-child {
                margin-bottom: 0;
            }

            /* SUBJECT DIVIDER */

            .pk-subject-divider {
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 25.4mm 12.7mm;
                background:
                    radial-gradient(ellipse at 15% 15%,rgba(46,115,75,.15),transparent 48%),
                    radial-gradient(ellipse at 85% 85%,rgba(46,115,75,.12),transparent 48%),
                    linear-gradient(145deg,#ffffff 5%,#f5f9f5 48%,#e7f1e9 100%);
            }

            .pk-subject-content {
                width: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                text-align: center;
            }

            .pk-subject-label {
                display: inline-flex;
                align-items: center;
                overflow: hidden;
                margin-bottom: 13px;
                border: 1px solid #b8cdbd;
                border-radius: 3px;
                background: white;
                font-size: 10px;
                font-weight: 700;
                letter-spacing: .5px;
            }

            .pk-subject-label-primary {
                padding: 5px 9px;
                color: #ffffff;
                background: #174b38;
            }

            .pk-subject-label-primary .pk-brand-main {
                color: white;
            }

            .pk-subject-label-primary .pk-brand-domain {
                color: #d5e0d8;
            }

            .pk-subject-label-secondary {
                padding: 5px 9px;
                color: #103729;
                background: #ffffff;
            }

            .pk-subject-name {
                color: #174b38;
                font-size: 27pt;
                line-height: 1.2;
                font-weight: 800;
                letter-spacing: -.8px;
                overflow-wrap: anywhere;
            }

            /* CONTENTS */

            .pk-contents-page {
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 12.7mm;
                background:
                    radial-gradient(circle at top left,rgba(48,123,81,.10),transparent 43%),
                    radial-gradient(circle at bottom right,rgba(48,123,81,.08),transparent 43%),
                    #ffffff;
            }

            .pk-contents-box {
                position: relative;
                width: 155mm;
                max-width: 100%;
                border: 1px solid #174b38;
                background: rgba(255,255,255,.96);
            }

            .pk-contents-title {
                position: absolute;
                top: -13px;
                left: 50%;
                transform: translateX(-50%);
                width: 135px;
                padding: 7px 12px;
                background: #103729;
                color: white;
                border-radius: 30px;
                text-align: center;
                font-size: 12px;
                font-weight: 700;
                letter-spacing: .7px;
                white-space: nowrap;
            }

            .pk-contents-table {
                width: 100%;
                border-collapse: collapse;
                table-layout: fixed;
                margin-top: 26px;
            }

            .pk-contents-table thead {
                background: #174b38;
                color: white;
            }

            .pk-contents-table th {
                padding: 9px 12px;
                font-size: 10px;
                font-weight: 700;
                text-align: left;
            }

            .pk-contents-table th:last-child {
                width: 32%;
                text-align: center;
            }

            .pk-contents-table td {
                padding: 9px 12px;
                font-size: 10.5px;
                line-height: 1.4;
                border-bottom: 1px solid #e9eee9;
                overflow-wrap: anywhere;
            }

            .pk-contents-table td:last-child {
                text-align: center;
                color: #103729;
                font-weight: 600;
            }

            .pk-contents-table tbody tr:last-child td {
                border-bottom: none;
            }

            /* QUESTIONS */

            .pk-question-page {
                padding: 25.4mm 12.7mm;
            }

            .pk-question-page-inner {
                height: 100%;
                min-height: 0;
                display: flex;
                flex-direction: column;
                font-family: ${language === "as" ? "'Jyotirupa'," : ""} Arial,sans-serif;
            }

            .pk-question-page-title {
                margin: 0 0 5mm;
                text-align: center;
                color: var(--pk-primary,#174b38);
                font-size: 17pt;
                font-weight: 700;
            }

            .pk-question-list {
                flex: 1 1 auto;
                min-height: 0;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                gap: 2mm;
            }

            .pk-question {
                flex: 0 0 auto;
                min-width: 0;
                break-inside: avoid;
                page-break-inside: avoid;
            }

            .pk-question-line {
                display: flex;
                align-items: flex-start;
                gap: 2mm;
                font-size: var(--pk-question-size,10.5pt);
                font-weight: 600;
                line-height: var(--pk-line-height,1.45);
            }

            .pk-question-number {
                flex: 0 0 auto;
                color: var(--pk-primary,#174b38);
                font-weight: 800;
            }

            .pk-question-text {
                flex: 1 1 auto;
            }

            .pk-question-direction {
                margin: 1mm 0 1mm 7mm;
                font-size: var(--pk-option-size,9.5pt);
                font-style: italic;
            }

            .pk-options {
                display: grid;
                grid-template-columns: 1fr 1fr;
                column-gap: 5mm;
                row-gap: 1mm;
                margin: 1.5mm 0 0 7mm;
            }

            .pk-option {
                display: flex;
                gap: 1.5mm;
                align-items: flex-start;
                font-size: var(--pk-option-size,9.5pt);
                line-height: 1.3;
            }

            .pk-option-letter {
                flex: 0 0 auto;
                font-weight: 700;
            }

            /* ANSWER KEY */

            .pk-answer-inner {
                height: 100%;
                padding: 25.4mm 12.7mm;
                font-family: ${language === "as" ? "'Jyotirupa'," : ""} Arial,sans-serif;
            }

            .pk-answer-title {
                margin: 0 0 7mm;
                text-align: center;
                font-size: 20pt;
                color: #174b38;
            }

            .pk-answer-list {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 2.5mm 6mm;
            }

            .pk-answer-row {
                display: grid;
                grid-template-columns: minmax(0,1fr) auto;
                gap: 1mm 3mm;
                padding: 1.5mm 0;
                border-bottom: .2mm solid #d8ded9;
                font-size: 9pt;
                break-inside: avoid;
            }

            .pk-answer-subject {
                grid-column: 1/-1;
                font-size: 8pt;
                color: #68736d;
            }

            .pk-answer-letter {
                color: #174b38;
            }

            .pk-answer-text {
                grid-column: 1/-1;
                font-size: 8.5pt;
                overflow-wrap: anywhere;
            }

            /* GENERIC PAGE */

            .pk-generic-page {
                padding: 25.4mm 12.7mm;
            }

            .pk-generic-content {
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                justify-content: center;
                font-family: ${language === "as" ? "'Jyotirupa'," : ""} Arial,sans-serif;
                text-align: center;
                line-height: 1.5;
            }

            .pk-heading {
                color: #174b38;
                font-size: 26pt;
                font-weight: 800;
                margin-bottom: 6mm;
            }

            .pk-subtitle {
                color: #68746b;
                font-size: 13pt;
                font-weight: 600;
                margin-bottom: 4mm;
            }

            .pk-body-text {
                margin-bottom: 4mm;
                font-size: 11pt;
                line-height: 1.5;
            }

            .pk-footer-text {
                margin-top: auto;
                font-size: 10pt;
            }

            .pk-generic-image {
                max-width: 100%;
                max-height: 160mm;
                object-fit: contain;
                margin: 4mm auto;
            }

            .pk-generic-subjects {
                display: inline-block;
                text-align: left;
                margin: 3mm auto;
                padding-left: 7mm;
            }

            @media screen {
                .pk-page {
                    box-shadow: 0 3px 18px rgba(0,0,0,.10);
                }
            }

            @media print {
                @page {
                    size: A4 portrait;
                    margin: 0;
                }

                html, body {
                    width: 210mm;
                    margin: 0 !important;
                    padding: 0 !important;
                    background: #ffffff;
                }

                .pk-page {
                    width: 210mm;
                    height: 297mm;
                    margin: 0;
                    box-shadow: none;
                }

                .pk-page:last-child {
                    page-break-after: auto;
                }
            }
        `;
    }

    /* =====================================================
       17. COMPLETE DOCUMENT BUILDER
       ===================================================== */

    async function buildDocument(project, options = {}) {
        imageCache = new Map();

        const language = getLanguage(project, options.language);
        currentLanguage = language;

        const planData = buildPagePlan(project);

        if (!planData.pages.length) {
            throw new Error("No visible pages are available to export.");
        }

        const pages = [];

        for (const descriptor of planData.pages) {
            pages.push(
                await renderPage(descriptor, project, planData)
            );
        }

        const title = text(
            options.fileName ||
            project.title ||
            project.metadata?.title ||
            project.name ||
            "PrepareKora Question Paper"
        );

        const fontURL = new URL(
            FONT_FILE,
            document.baseURI
        ).href;

        const html = `
            <!DOCTYPE html>
            <html lang="${language === "as" ? "as" : "en"}">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width,initial-scale=1">
                <title>${escapeHTML(title)}</title>
                <style>
                    ${createPrintCSS(language, fontURL)}
                </style>
            </head>
            <body>
                ${pages.join("\n")}
            </body>
            </html>
        `;

        return {
            title: title,
            language: language,
            pageCount: pages.length,
            html: html
        };
    }

    /* =====================================================
       18. PRINT ASSET WAITING
       ===================================================== */

    async function waitForAssets(printWindow) {
        const doc = printWindow.document;

        const images = Array.from(doc.images || []);

        const imagePromises = images.map(function (image) {
            if (image.complete) return Promise.resolve();

            return new Promise(function (resolve) {
                let finished = false;

                function finish() {
                    if (finished) return;
                    finished = true;
                    resolve();
                }

                image.addEventListener("load", finish, { once: true });
                image.addEventListener("error", finish, { once: true });

                window.setTimeout(finish, 8000);
            });
        });

        const fontPromise = doc.fonts?.ready
            ? doc.fonts.ready.catch(() => {})
            : Promise.resolve();

        await Promise.all([
            fontPromise,
            ...imagePromises
        ]);
    }

    function fitPageContents(printWindow) {
        const doc = printWindow.document;

        doc.querySelectorAll(".pk-page").forEach(function (page) {
            const content = page.querySelector(
                ".pk-question-page-inner, .pk-answer-inner, .pk-generic-content"
            );

            if (!content) return;

            const availableHeight = content.clientHeight;

            if (!availableHeight) return;

            const actualHeight = content.scrollHeight;

            if (actualHeight <= availableHeight) return;

            const scale = Math.max(
                0.75,
                Math.min(1, availableHeight / actualHeight)
            );

            content.style.transformOrigin = "top left";
            content.style.transform = "scale(" + scale + ")";
            content.style.width = (100 / scale) + "%";
            content.style.height = (100 / scale) + "%";
        });
    }

    /* =====================================================
       19. PDF EXPORT
       ===================================================== */

    async function exportPDF(options = {}) {
        // Open synchronously to prevent browser popup blocking.
        const printWindow = window.open("", "_blank");

        if (!printWindow) {
            throw new Error(
                "Allow pop-ups for this website before exporting the PDF."
            );
        }

        try {
            printWindow.document.open();
            printWindow.document.write(
                "<!doctype html><html><head><title>Preparing PDF</title></head><body>Preparing document...</body></html>"
            );
            printWindow.document.close();

            const project = getProject(options.project);

            const result = await buildDocument(
                project,
                options
            );

            if (printWindow.closed) {
                return false;
            }

            printWindow.document.open();
            printWindow.document.write(result.html);
            printWindow.document.close();
            printWindow.document.title = result.title;

            await waitForAssets(printWindow);

            if (printWindow.closed) {
                return false;
            }

            fitPageContents(printWindow);
            printWindow.focus();

            printWindow.requestAnimationFrame(function () {
                printWindow.requestAnimationFrame(function () {
                    printWindow.print();
                });
            });

            return {
                pageCount: result.pageCount,
                title: result.title,
                language: result.language,
                method: "browser-print-to-pdf"
            };

        } catch (error) {
            if (!printWindow.closed) {
                printWindow.close();
            }

            throw error;
        }
    }

    /* =====================================================
       20. BUTTON EVENT BINDING
       ===================================================== */

    function handleExportClick(event) {
        const button = event.target.closest(
            "[data-export-pdf], [data-print-pdf], " +
            "#exportPdfBtn, #printPdfBtn, #downloadPdfBtn, " +
            "#exportPDF, #downloadPDF"
        );

        if (!button) return;

        event.preventDefault();

        exportPDF().catch(function (error) {
            console.error("PDF export failed:", error);
            window.alert(error.message || "PDF export failed.");
        });
    }

    /* =====================================================
       21. PUBLIC API
       ===================================================== */

    function initialize(options = {}) {
        if (options.project) {
            configuredProject = options.project;
        }

        if (typeof options.getProject === "function") {
            getProjectCallback = options.getProject;
        }

        if (options.language === "en" || options.language === "as") {
            currentLanguage = options.language;
        }

        if (!bound) {
            document.addEventListener("click", handleExportClick);

            window.addEventListener("pk:export-pdf", function (event) {
                exportPDF(event.detail || {}).catch(function (error) {
                    console.error("PDF export failed:", error);
                    window.alert(error.message || "PDF export failed.");
                });
            });

            bound = true;
        }

        return API;
    }

    function setProject(project) {
        if (!project || !Array.isArray(project.pages)) {
            throw new Error("Invalid project for PDF export.");
        }

        configuredProject = project;
        return true;
    }

    function setLanguage(language) {
        if (language !== "en" && language !== "as") {
            throw new Error("Unsupported export language.");
        }

        currentLanguage = language;
        return currentLanguage;
    }

    function getPagePlan(project) {
        const target = getProject(project);
        const oldLanguage = currentLanguage;

        currentLanguage = getLanguage(target);

        const pages = buildPagePlan(target).pages.map(function (item) {
            return {
                kind: item.kind,
                title: item.title,
                pageNumber: item.pageNumber,
                subjectId: item.subject?.id || null,
                questionCount: item.questions?.length || 0
            };
        });

        currentLanguage = oldLanguage;
        return pages;
    }

    const API = Object.freeze({
        initialize: initialize,
        setProject: setProject,
        setLanguage: setLanguage,
        exportPDF: exportPDF,
        buildDocument: buildDocument,
        getPagePlan: getPagePlan
    });

    window.PKStudioExport = API;

})(window, document);
