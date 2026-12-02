/* =========================================================
   PREPAREKORA STUDIO
   DIGITAL TEXT PDF / PRINT EXPORT

   - Uses real HTML text; no page screenshots or canvas PDFs.
   - Browser print dialog -> choose "Save as PDF".
   - A4 pages with 10 MCQs per question page.
   - Dynamic front pages, subject dividers, questions, TOC,
     and answer key are read from the shared project data.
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

    /* -----------------------------------------------------
       BASIC HELPERS
       ----------------------------------------------------- */

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, function (character) {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };
            return entities[character];
        });
    }

    function safeText(value) {
        return String(value ?? "").trim();
    }

    function slug(value) {
        return safeText(value)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || "question-paper";
    }

    function getProject(explicitProject) {
        if (explicitProject && Array.isArray(explicitProject.pages)) {
            return explicitProject;
        }

        if (typeof getProjectCallback === "function") {
            const result = getProjectCallback();
            if (result && Array.isArray(result.pages)) return result;
        }

        if (window.PKStudioCustomize &&
            typeof window.PKStudioCustomize.getProject === "function") {
            const result = window.PKStudioCustomize.getProject();
            if (result && Array.isArray(result.pages)) return result;
        }

        if (configuredProject && Array.isArray(configuredProject.pages)) {
            return configuredProject;
        }

        if (window.PKStudioProject && Array.isArray(window.PKStudioProject.pages)) {
            return window.PKStudioProject;
        }

        throw new Error("The project is not ready. Initialize the workspace before exporting.");
    }

    function getLanguage(project, requestedLanguage) {
        const candidate = requestedLanguage ||
            project?.settings?.language ||
            project?.language ||
            document.documentElement.dataset.language ||
            currentLanguage;

        return candidate === "as" ? "as" : "en";
    }

    function getField(field) {
        if (field && typeof field === "object" &&
            Object.prototype.hasOwnProperty.call(field, "value")) {
            return field.value;
        }
        return field;
    }

    function isFieldVisible(field) {
        return !(field && typeof field === "object" && field.visible === false);
    }

    function normalizeOptions(question) {
        const raw = question?.options ?? question?.choices ?? question?.answers;

        if (Array.isArray(raw)) {
            return raw.map(function (option) {
                if (option && typeof option === "object") {
                    return safeText(option.text ?? option.value ?? option.label ?? option.option);
                }
                return safeText(option);
            });
        }

        if (raw && typeof raw === "object") {
            return ["A", "B", "C", "D"].map(function (letter) {
                const option = raw[letter] ?? raw[letter.toLowerCase()] ?? raw["option" + letter];
                return safeText(option?.text ?? option?.value ?? option);
            }).filter(Boolean);
        }

        return [
            question?.optionA,
            question?.optionB,
            question?.optionC,
            question?.optionD
        ].map(safeText).filter(Boolean);
    }

    function questionText(question) {
        return safeText(
            question?.q ??
            question?.question ??
            question?.text ??
            question?.questionText ??
            ""
        );
    }

    function normalizeQuestions(subject) {
        if (!Array.isArray(subject?.questions)) return [];

        return subject.questions.filter(function (question) {
            return question && typeof question === "object" && questionText(question);
        });
    }

    function getAnswerInfo(question) {
        const options = normalizeOptions(question);
        let answer = question?.answer ??
            question?.correctAnswer ??
            question?.correctOption ??
            question?.correct ??
            question?.answerIndex ??
            question?.correctIndex;

        if (answer && typeof answer === "object") {
            answer = answer.index ?? answer.value ?? answer.text ?? answer.label;
        }

        let index = -1;
        let label = "";
        let text = "";

        if (typeof answer === "number" && Number.isInteger(answer)) {
            // Numeric answer values are treated as zero-based option indexes.
            if (answer >= 0 && answer < options.length) index = answer;
        } else if (typeof answer === "string") {
            const clean = answer.trim();
            const letterMatch = clean.match(/^\(?([A-D])\)?[.)]?$/i);

            if (letterMatch) {
                index = letterMatch[1].toUpperCase().charCodeAt(0) - 65;
            } else if (/^\d+$/.test(clean)) {
                // Numeric strings 1-4 are treated as human option numbers.
                const number = Number(clean);
                index = number >= 1 && number <= options.length ? number - 1 : -1;
            } else {
                index = options.findIndex(function (option) {
                    return option.toLowerCase() === clean.toLowerCase();
                });

                if (index === -1 && clean) text = clean;
            }
        }

        if (index >= 0 && index < options.length) {
            label = String.fromCharCode(65 + index);
            text = options[index] || "";
        }

        return { index: index, label: label, text: text };
    }

    function getPageTitle(page) {
        const names = {
            "front-cover": currentLanguage === "as" ? "প্ৰচ্ছদ পৃষ্ঠা" : "Front Cover",
            "introduction": currentLanguage === "as" ? "পৰিচয়" : "Introduction",
            "disclaimer": currentLanguage === "as" ? "অস্বীকৃতি" : "Disclaimer",
            "copyright": currentLanguage === "as" ? "স্বত্বাধিকাৰ" : "Copyright",
            "contents": currentLanguage === "as" ? "সূচীপত্ৰ" : "Table of Contents"
        };

        return safeText(page?.title || names[page?.id] || page?.name || page?.id || "Page");
    }

    function getOutputSettings(project) {
        if (!project.settings || typeof project.settings !== "object") {
            project.settings = {};
        }
        if (!project.settings.output || typeof project.settings.output !== "object") {
            project.settings.output = {};
        }
        return project.settings.output;
    }

    function chunk(items, size) {
        const result = [];
        for (let index = 0; index < items.length; index += size) {
            result.push(items.slice(index, index + size));
        }
        return result;
    }

    /* -----------------------------------------------------
       PAGE PLAN AND AUTOMATIC PAGE NUMBERS
       ----------------------------------------------------- */

    function buildPagePlan(project) {
        const output = getOutputSettings(project);
        const plan = [];
        const pageMap = new Map();
        const subjectFirstPage = new Map();
        const subjectStartQuestion = new Map();
        const allAnswerRows = [];

        const staticPages = [...project.pages]
            .filter(page => page && page.enabled !== false)
            .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

        staticPages.forEach(function (page) {
            plan.push({
                kind: "static",
                id: page.id,
                page: page,
                title: getPageTitle(page)
            });
        });

        const subjects = Array.isArray(project.subjects)
            ? [...project.subjects].filter(subject => subject && subject.enabled !== false)
                .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
            : [];

        if (output.includeQuestions !== false) {
            subjects.forEach(function (subject) {
                const questions = normalizeQuestions(subject);
                const dividerEnabled = subject.divider && subject.divider.enabled !== false;

                if (dividerEnabled) {
                    plan.push({
                        kind: "divider",
                        subject: subject,
                        title: safeText(subject.name) || (currentLanguage === "as" ? "বিষয়" : "Subject")
                    });
                }

                if (questions.length) {
                    const pages = chunk(questions, QUESTIONS_PER_PAGE);

                    pages.forEach(function (questionsOnPage, index) {
                        const descriptor = {
                            kind: "questions",
                            subject: subject,
                            questions: questionsOnPage,
                            startIndex: index * QUESTIONS_PER_PAGE,
                            part: index + 1,
                            totalParts: pages.length,
                            title: safeText(subject.name) || "Questions"
                        };

                        plan.push(descriptor);

                        if (!subjectStartQuestion.has(subject.id)) {
                            subjectStartQuestion.set(subject.id, descriptor);
                        }
                    });
                }

                if (!subjectFirstPage.has(subject.id)) {
                    subjectFirstPage.set(subject.id, null);
                }

                questions.forEach(function (question, index) {
                    allAnswerRows.push({
                        subject: subject,
                        question: question,
                        number: index + 1
                    });
                });
            });
        } else {
            // Keep subject divider pages independent from the question-page switch.
            subjects.forEach(function (subject) {
                if (subject.divider && subject.divider.enabled !== false) {
                    plan.push({
                        kind: "divider",
                        subject: subject,
                        title: safeText(subject.name) || "Subject"
                    });
                }
            });

            subjects.forEach(function (subject) {
                normalizeQuestions(subject).forEach(function (question, index) {
                    allAnswerRows.push({ subject: subject, question: question, number: index + 1 });
                });
            });
        }

        if (output.includeAnswerKey !== false && allAnswerRows.length) {
            chunk(allAnswerRows, ANSWERS_PER_PAGE).forEach(function (rows, index, pages) {
                plan.push({
                    kind: "answer-key",
                    rows: rows,
                    part: index + 1,
                    totalParts: pages.length,
                    title: currentLanguage === "as" ? "উত্তৰসূচী" : "Answer Key"
                });
            });
        }

        plan.forEach(function (descriptor, index) {
            descriptor.pageNumber = index + 1;

            if (descriptor.kind === "static") {
                pageMap.set("page:" + descriptor.id, descriptor.pageNumber);
                pageMap.set("title:" + normalizeLookup(descriptor.title), descriptor.pageNumber);
            }

            if (descriptor.kind === "divider") {
                const id = descriptor.subject.id;
                if (!subjectFirstPage.get(id)) subjectFirstPage.set(id, descriptor.pageNumber);
                pageMap.set("subject:" + normalizeLookup(descriptor.subject.name), descriptor.pageNumber);
                pageMap.set("title:" + normalizeLookup(descriptor.subject.name), descriptor.pageNumber);
            }

            if (descriptor.kind === "questions") {
                const id = descriptor.subject.id;
                if (!subjectFirstPage.get(id)) subjectFirstPage.set(id, descriptor.pageNumber);
                if (!pageMap.has("subject:" + normalizeLookup(descriptor.subject.name))) {
                    pageMap.set("subject:" + normalizeLookup(descriptor.subject.name), descriptor.pageNumber);
                }
            }

            if (descriptor.kind === "answer-key" && !pageMap.has("title:" + normalizeLookup(descriptor.title))) {
                pageMap.set("title:" + normalizeLookup(descriptor.title), descriptor.pageNumber);
            }
        });

        return {
            pages: plan,
            pageMap: pageMap,
            subjectFirstPage: subjectFirstPage,
            subjectStartQuestion: subjectStartQuestion,
            answerRows: allAnswerRows
        };
    }

    function normalizeLookup(value) {
        return safeText(value).toLowerCase().replace(/\s+/g, " ");
    }

    function findTocPageNumber(topic, pageMap) {
        const key = normalizeLookup(topic);
        if (!key) return "";
        return pageMap.get("title:" + key) ?? pageMap.get("subject:" + key) ?? "";
    }

    function getTocRows(project, page, planData) {
        const rowsField = page?.fields?.rows;
        const customRows = getField(rowsField);

        if (Array.isArray(customRows) && customRows.length) {
            return customRows.filter(isFieldVisible).map(function (row) {
                const topic = safeText(row?.topic ?? row?.title ?? "");
                if (!topic) return null;

                const manual = row.manualOverride === true;
                const pageNumber = manual && safeText(row.page)
                    ? safeText(row.page)
                    : findTocPageNumber(topic, planData.pageMap);

                return { topic: topic, page: pageNumber };
            }).filter(Boolean);
        }

        const rows = [];
        planData.pages.forEach(function (descriptor) {
            if (descriptor.kind === "static" &&
                descriptor.page.id !== "front-cover" &&
                descriptor.page.id !== "contents") {
                rows.push({ topic: descriptor.title, page: descriptor.pageNumber });
            }

            if (descriptor.kind === "divider" &&
                !rows.some(row => normalizeLookup(row.topic) === normalizeLookup(descriptor.subject.name))) {
                rows.push({ topic: safeText(descriptor.subject.name), page: descriptor.pageNumber });
            }

            if (descriptor.kind === "questions" &&
                !rows.some(row => normalizeLookup(row.topic) === normalizeLookup(descriptor.subject.name))) {
                rows.push({ topic: safeText(descriptor.subject.name), page: descriptor.pageNumber });
            }

            if (descriptor.kind === "answer-key" && descriptor.part === 1) {
                rows.push({ topic: descriptor.title, page: descriptor.pageNumber });
            }
        });

        return rows;
    }

    /* -----------------------------------------------------
       IMAGE ASSET RESOLUTION
       ----------------------------------------------------- */

    function isSafeImageURL(value) {
        return typeof value === "string" &&
            (/^https?:\/\//i.test(value) ||
             /^data:image\//i.test(value) ||
             /^blob:/i.test(value) ||
             /^\.\.?\//.test(value) ||
             value.startsWith("/"));
    }

    function assetToSource(asset) {
        if (!asset) return "";

        if (typeof asset === "string") {
            return isSafeImageURL(asset) ? asset : "";
        }

        if (typeof Blob !== "undefined" && asset instanceof Blob) {
            return URL.createObjectURL(asset);
        }

        const direct = asset.dataURL || asset.dataUrl || asset.src || asset.url || asset.uri;
        if (typeof direct === "string" && isSafeImageURL(direct)) return direct;

        const blob = asset.blob || asset.file || asset.data;
        if (typeof Blob !== "undefined" && blob instanceof Blob) {
            return URL.createObjectURL(blob);
        }

        return "";
    }

    async function resolveImageSource(assetId, project) {
        if (!assetId) return "";
        if (imageCache.has(assetId)) return imageCache.get(assetId);

        let source = "";

        if (typeof assetId === "string" && isSafeImageURL(assetId)) {
            source = assetId;
        }

        if (!source && project?.assets && typeof project.assets === "object") {
            const asset = project.assets[assetId] ||
                (project.assets.coverImage === assetId ? project.assets.coverImage : null);
            source = assetToSource(asset);
        }

        if (!source && window.PKStudioStorage) {
            const storage = window.PKStudioStorage;
            const getter = typeof storage.getAsset === "function"
                ? storage.getAsset
                : (typeof storage.loadAsset === "function" ? storage.loadAsset : null);

            if (getter) {
                try {
                    const asset = await getter.call(storage, assetId);
                    source = assetToSource(asset);
                } catch (error) {
                    console.warn("Could not load PDF image asset:", assetId, error);
                }
            }
        }

        imageCache.set(assetId, source);
        return source;
    }

    /* -----------------------------------------------------
       SAFE STYLE BUILDERS
       ----------------------------------------------------- */

    function validColor(value, fallback) {
        const color = safeText(value);
        if (/^#[0-9a-f]{3,8}$/i.test(color)) return color;
        if (/^(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)$/i.test(color)) return color;

        const named = new Set([
            "black", "white", "gray", "grey", "red", "green", "blue",
            "transparent", "ivory", "cream", "beige", "maroon", "navy"
        ]);

        return named.has(color.toLowerCase()) ? color : fallback;
    }

    function validBackground(value, type) {
        const clean = safeText(value);

        if (type === "gradient" &&
            /^(linear|radial)-gradient\([\w\s#%,.()\-]+\)$/i.test(clean)) {
            return clean;
        }

        return validColor(clean, "#ffffff");
    }

    function validFont(value, language) {
        const fonts = ["Arial", "Georgia", "Times New Roman", "Jyotirupa"];
        if (fonts.includes(value)) return value;
        return language === "as" ? "Jyotirupa" : "Arial";
    }

    function numberInRange(value, fallback, min, max) {
        const number = Number(value);
        return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
    }

    function getPageStyle(page, language) {
        const style = page?.style || {};
        const margins = style.margins || {};
        const padding = style.padding || {};
        const typography = style.typography || {};
        const colors = style.colors || {};
        const specialCentered = ["introduction", "disclaimer", "copyright", "contents"]
            .includes(page?.id);

        return {
            margins: {
                top: numberInRange(margins.top, 25.4, 0, 80),
                bottom: numberInRange(margins.bottom, 25.4, 0, 80),
                left: numberInRange(margins.left, 12.7, 0, 80),
                right: numberInRange(margins.right, 12.7, 0, 80)
            },
            padding: {
                top: numberInRange(padding.top, 0, 0, 80),
                bottom: numberInRange(padding.bottom, 0, 0, 80),
                left: numberInRange(padding.left, 0, 0, 80),
                right: numberInRange(padding.right, 0, 0, 80)
            },
            typography: {
                titleSize: numberInRange(typography.titleSize, 28, 5, 100),
                subtitleSize: numberInRange(typography.subtitleSize, 14, 5, 100),
                bodySize: numberInRange(typography.bodySize, 11, 5, 100),
                questionSize: numberInRange(typography.questionSize, 10.5, 5, 100),
                optionSize: numberInRange(typography.optionSize, 9.5, 5, 100),
                answerSize: numberInRange(typography.answerSize, 9, 5, 100),
                labelSize: numberInRange(typography.labelSize, 10, 5, 100),
                lineHeight: numberInRange(typography.lineHeight, 1.5, 1, 3),
                fontFamily: validFont(typography.fontFamily, language),
                textAlign: ["left", "center", "right", "justify"].includes(typography.textAlign)
                    ? typography.textAlign
                    : (specialCentered ? "center" : "left")
            },
            colors: {
                primary: validColor(colors.primary, "#174b38"),
                secondary: validColor(colors.secondary, "#68736d"),
                background: validColor(colors.background, "#ffffff"),
                surface: validColor(colors.surface, "#ffffff"),
                text: validColor(colors.text, "#202520"),
                border: validColor(colors.border, "#d8ded9"),
                accent: validColor(colors.accent, "#174b38"),
                answer: validColor(colors.answer, "#174b38")
            },
            background: style.background || { type: "solid", value: "#ffffff" }
        };
    }

    function pageInlineStyle(page, language, backgroundImage) {
        const style = getPageStyle(page, language);
        const m = style.margins;
        const p = style.padding;
        const t = style.typography;
        const background = style.background;

        let backgroundCSS = "background-color:" + style.colors.background + ";";

        if (background.type === "gradient") {
            backgroundCSS = "background:" + validBackground(background.value, "gradient") + ";";
        } else if (background.type === "solid") {
            backgroundCSS = "background-color:" + validBackground(background.value, "solid") + ";";
        } else if (background.type === "image" && backgroundImage) {
            backgroundCSS = "background-image:url(" + JSON.stringify(backgroundImage) + ");background-size:cover;background-position:center;";
        }

        return [
            "padding:" + (m.top + p.top) + "mm " + (m.right + p.right) + "mm " +
                (m.bottom + p.bottom) + "mm " + (m.left + p.left) + "mm;",
            backgroundCSS,
            "color:" + style.colors.text + ";",
            "--pk-primary:" + style.colors.primary + ";",
            "--pk-secondary:" + style.colors.secondary + ";",
            "--pk-text:" + style.colors.text + ";",
            "--pk-border:" + style.colors.border + ";",
            "--pk-accent:" + style.colors.accent + ";",
            "--pk-answer:" + style.colors.answer + ";",
            "--pk-title-size:" + t.titleSize + "pt;",
            "--pk-subtitle-size:" + t.subtitleSize + "pt;",
            "--pk-body-size:" + t.bodySize + "pt;",
            "--pk-question-size:" + t.questionSize + "pt;",
            "--pk-option-size:" + t.optionSize + "pt;",
            "--pk-answer-size:" + t.answerSize + "pt;",
            "--pk-label-size:" + t.labelSize + "pt;",
            "--pk-line-height:" + t.lineHeight + ";",
            "--pk-font:'" + t.fontFamily.replace(/'/g, "") + "',Arial,sans-serif;",
            "text-align:" + t.textAlign + ";"
        ].join("");
    }

    function fieldInlineStyle(field) {
        const style = field?.style || {};
        const parts = [];

        if (style.fontSize !== undefined) {
            const size = numberInRange(style.fontSize, 11, 5, 100);
            parts.push("font-size:" + size + "pt;");
        }
        if (style.color) parts.push("color:" + validColor(style.color, "#202520") + ";");
        if (["left", "center", "right", "justify"].includes(style.textAlign)) {
            parts.push("text-align:" + style.textAlign + ";");
        }
        if (["normal", "bold", "600", "700", "800"].includes(String(style.fontWeight))) {
            parts.push("font-weight:" + style.fontWeight + ";");
        }
        if (["Arial", "Georgia", "Times New Roman", "Jyotirupa"].includes(style.fontFamily)) {
            parts.push("font-family:'" + style.fontFamily + "',Arial,sans-serif;");
        }

        return parts.join("");
    }

    /* -----------------------------------------------------
       TEXT / FIELD RENDERERS
       ----------------------------------------------------- */

    function renderText(value, className, extraStyle) {
        const text = safeText(value);
        if (!text) return "";
        const content = escapeHTML(text).replace(/\r?\n/g, "<br>");
        return "<div class=\"" + className + "\"" +
            (extraStyle ? " style=\"" + escapeHTML(extraStyle) + "\"" : "") +
            ">" + content + "</div>";
    }

    function renderBrand(value, className, extraStyle) {
        const text = safeText(value);
        if (text.toLowerCase() === "preparekora.in") {
            return "<div class=\"" + className + " pk-brand\"" +
                (extraStyle ? " style=\"" + escapeHTML(extraStyle) + "\"" : "") +
                "><span class=\"pk-brand-main\">preparekora</span>" +
                "<span class=\"pk-brand-domain\">.in</span></div>";
        }
        return renderText(text, className, extraStyle);
    }

    async function renderImage(assetId, project, className, alt) {
        const source = await resolveImageSource(assetId, project);
        if (!source) return "";
        return "<div class=\"pk-image-wrap\"><img class=\"" + className +
            "\" src=\"" + escapeHTML(source) + "\" alt=\"" +
            escapeHTML(alt || "") + "\"></div>";
    }

    function semanticClass(key) {
        const normalized = String(key).toLowerCase();
        if (["title", "heading", "subjectheading", "topicheading"].includes(normalized)) return "pk-heading";
        if (["subtitle", "grade", "edition", "toptext", "label", "imagebadge", "imageedition"].includes(normalized)) return "pk-subtitle";
        if (["brand"].includes(normalized)) return "pk-brand";
        if (["footer"].includes(normalized)) return "pk-footer-text";
        return "pk-body-text";
    }

    async function renderParagraphs(value, project, field) {
        if (!Array.isArray(value)) return "";

        const paragraphs = value.map(function (item) {
            if (item && typeof item === "object") {
                if (item.visible === false) return "";
                return safeText(item.value ?? item.text ?? item.paragraph ?? "");
            }
            return safeText(item);
        }).filter(Boolean);

        if (!paragraphs.length) return "";
        return paragraphs.map(function (paragraph) {
            return renderText(paragraph, "pk-body-text", fieldInlineStyle(field));
        }).join("");
    }

    async function renderSubjectNames(project) {
        const subjects = Array.isArray(project.subjects)
            ? project.subjects.filter(subject => subject && subject.enabled !== false)
            : [];

        if (!subjects.length) return "";
        return "<ul class=\"pk-subject-list\">" + subjects.map(function (subject) {
            return "<li>" + escapeHTML(subject.name || "") + "</li>";
        }).join("") + "</ul>";
    }

    function renderToc(rows) {
        if (!rows.length) return "";
        return "<div class=\"pk-toc-list\">" + rows.map(function (row) {
            return "<div class=\"pk-toc-row\"><span class=\"pk-toc-topic\">" +
                escapeHTML(row.topic) + "</span><span class=\"pk-toc-dots\"></span>" +
                "<span class=\"pk-toc-page\">" + escapeHTML(row.page) + "</span></div>";
        }).join("") + "</div>";
    }

    async function renderPageFields(page, project, planData, language) {
        const fields = page?.fields || {};
        const output = [];
        const keys = Object.keys(fields);

        for (const key of keys) {
            const field = fields[key];
            if (!isFieldVisible(field)) continue;

            const value = getField(field);
            const type = field?.type || "";
            const style = fieldInlineStyle(field);

            if (type === "image" || key === "image") {
                if (value) {
                    output.push(await renderImage(value, project, "pk-cover-image", ""));
                }
                continue;
            }

            if (key === "subjects") {
                output.push(await renderSubjectNames(project));
                continue;
            }

            if (key === "rows" && page.id === "contents") {
                output.push(renderToc(getTocRows(project, page, planData)));
                continue;
            }

            if (type === "paragraphs" || Array.isArray(value)) {
                output.push(await renderParagraphs(value, project, field));
                continue;
            }

            if (value === null || value === undefined || value === "" || typeof value === "boolean") {
                continue;
            }

            if (typeof value === "object") {
                continue;
            }

            const className = semanticClass(key);
            if (key === "brand") {
                output.push(renderBrand(value, className, style));
            } else {
                output.push(renderText(value, className, style));
            }
        }

        const hasHeadingField = ["title", "heading", "subjectHeading"]
            .some(key => fields[key] && isFieldVisible(fields[key]) && safeText(getField(fields[key])));

        if (!hasHeadingField && page.title && page.id !== "front-cover") {
            output.unshift(renderText(page.title, "pk-page-title"));
        }

        return output.filter(Boolean).join("\n");
    }

    async function renderStaticPage(descriptor, project, planData, language) {
        const page = descriptor.page;
        const style = getPageStyle(page, language);
        let backgroundImage = "";

        if (style.background.type === "image" && style.background.imageAssetId) {
            backgroundImage = await resolveImageSource(style.background.imageAssetId, project);
        }

        const content = await renderPageFields(page, project, planData, language);
        const classes = "pk-page pk-static-page page-" + slug(page.id);
        return "<section class=\"" + classes + "\" style=\"" +
            escapeHTML(pageInlineStyle(page, language, backgroundImage)) + "\">" +
            "<div class=\"pk-page-content\">" + content + "</div></section>";
    }

    async function renderDividerPage(descriptor, project, language) {
        const subject = descriptor.subject;
        const divider = subject.divider || {};
        const fields = divider.fields || {};
        const stylePage = divider.style ? { style: divider.style } : null;
        const style = getPageStyle(stylePage, language);
        const parts = [];

        for (const key of Object.keys(fields)) {
            const field = fields[key];
            if (!isFieldVisible(field)) continue;
            const value = getField(field);
            if (value === null || value === undefined || value === "") continue;

            if (key === "brand") {
                parts.push(renderBrand(value, "pk-divider-brand", fieldInlineStyle(field)));
            } else if (key === "label") {
                parts.push(renderText(value, "pk-divider-label", fieldInlineStyle(field)));
            } else if (key === "subjectName") {
                parts.push(renderText(value, "pk-divider-title", fieldInlineStyle(field)));
            } else if (typeof value === "string" || typeof value === "number") {
                parts.push(renderText(value, "pk-body-text", fieldInlineStyle(field)));
            }
        }

        if (!fields.subjectName || !isFieldVisible(fields.subjectName)) {
            parts.push(renderText(subject.name || "", "pk-divider-title"));
        }

        const margins = style.margins;
        return "<section class=\"pk-page pk-divider-page\" style=\"" +
            "padding:" + margins.top + "mm " + margins.right + "mm " + margins.bottom +
            "mm " + margins.left + "mm;background:" + style.colors.background +
            ";color:" + style.colors.text + ";--pk-primary:" + style.colors.primary +
            ";--pk-font:'" + style.typography.fontFamily + "',Arial,sans-serif;\">" +
            "<div class=\"pk-divider-content\">" + parts.join("\n") + "</div></section>";
    }

    function renderOptions(options) {
        if (!options.length) return "";
        return "<div class=\"pk-options\">" + options.map(function (option, index) {
            const letter = String.fromCharCode(65 + index);
            return "<div class=\"pk-option\"><span class=\"pk-option-letter\">" +
                letter + ".</span><span>" + escapeHTML(option) + "</span></div>";
        }).join("") + "</div>";
    }

    function renderQuestionsPage(descriptor, project, language) {
        const subjectName = safeText(descriptor.subject.name);
        const pageLike = project.pages.find(function (page) {
            return ["questions", "question-pages"].includes(page.id);
        }) || null;
        const style = getPageStyle(pageLike, language);
        const questions = descriptor.questions.map(function (question, index) {
            const number = descriptor.startIndex + index + 1;
            const direction = safeText(question.direction);
            const options = normalizeOptions(question);
            const content = questionText(question);

            return "<article class=\"pk-question\"><div class=\"pk-question-line\">" +
                "<span class=\"pk-question-number\">" + number + ".</span>" +
                "<span class=\"pk-question-text\">" + escapeHTML(content) + "</span></div>" +
                (direction ? "<div class=\"pk-direction\">" + escapeHTML(direction) + "</div>" : "") +
                renderOptions(options) + "</article>";
        }).join("");

        const pageTitle = descriptor.totalParts > 1
            ? subjectName + " - " + (language === "as" ? "প্ৰশ্ন" : "Questions") +
                " (" + descriptor.part + "/" + descriptor.totalParts + ")"
            : subjectName;

        const title = renderText(pageTitle, "pk-question-page-title");
        return "<section class=\"pk-page pk-question-page\" style=\"" +
            escapeHTML(pageInlineStyle(pageLike, language, "")) +
            "--pk-border:" + style.colors.border + "\">" +
            "<div class=\"pk-question-page-inner\">" + title +
            "<div class=\"pk-question-list\">" + questions + "</div></div></section>";
    }

    function renderAnswerKeyPage(descriptor, project, language) {
        const title = language === "as" ? "উত্তৰসূচী" : "Answer Key";
        const rows = descriptor.rows.map(function (row) {
            const answer = getAnswerInfo(row.question);
            const subject = safeText(row.subject.name);
            const questionNumber = row.number;
            const answerText = answer.text || (language === "as" ? "উত্তৰ উপলব্ধ নহয়" : "Answer not available");

            return "<div class=\"pk-answer-row\"><span class=\"pk-answer-subject\">" +
                escapeHTML(subject) + " - Q" + questionNumber + "</span><strong>" +
                escapeHTML(answer.label || "-") + "</strong><span class=\"pk-answer-text\">" +
                escapeHTML(answerText) + "</span></div>";
        }).join("");

        const partLabel = descriptor.totalParts > 1
            ? " (" + descriptor.part + "/" + descriptor.totalParts + ")"
            : "";

        return "<section class=\"pk-page pk-answer-page\"><div class=\"pk-answer-inner\">" +
            "<h1 class=\"pk-answer-title\">" + escapeHTML(title + partLabel) + "</h1>" +
            "<div class=\"pk-answer-list\">" + rows + "</div></div></section>";
    }

    async function renderDescriptor(descriptor, project, planData, language) {
        if (descriptor.kind === "static") {
            return renderStaticPage(descriptor, project, planData, language);
        }
        if (descriptor.kind === "divider") {
            return renderDividerPage(descriptor, project, language);
        }
        if (descriptor.kind === "questions") {
            return renderQuestionsPage(descriptor, project, language);
        }
        if (descriptor.kind === "answer-key") {
            return renderAnswerKeyPage(descriptor, project, language);
        }
        return "";
    }

    /* -----------------------------------------------------
       PRINT DOCUMENT
       ----------------------------------------------------- */

    function createPrintCSS(language, fontURL) {
        const fontFace = language === "as"
            ? "@font-face{font-family:'Jyotirupa';src:url('" + escapeHTML(fontURL) +
                "') format('truetype');font-style:normal;font-weight:100 900;font-display:swap;}"
            : "";

        return fontFace + `
            * { box-sizing: border-box; }
            html, body { margin: 0; padding: 0; }
            body {
                color: #202520;
                background: #e8ebe9;
                font-family: ${language === "as" ? "'Jyotirupa'," : ""} Arial, sans-serif;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            .pk-page {
                width: 210mm;
                height: 297mm;
                margin: 0 auto 12px;
                position: relative;
                overflow: hidden;
                box-sizing: border-box;
                page-break-after: always;
                break-after: page;
                background: #fff;
                color: #202520;
            }
            .pk-page:last-child { page-break-after: auto; break-after: auto; }
            .pk-page-content {
                width: 100%;
                height: 100%;
                min-height: 0;
                display: flex;
                flex-direction: column;
                justify-content: center;
                font-family: var(--pk-font, ${language === "as" ? "'Jyotirupa'" : "Arial"}, sans-serif);
                line-height: var(--pk-line-height, 1.5);
                overflow-wrap: anywhere;
            }
            .page-front-cover .pk-page-content { justify-content: space-between; text-align: center; }
            .pk-page-title, .pk-heading {
                margin: 0 0 7mm;
                color: var(--pk-primary, #174b38);
                font-size: var(--pk-title-size, 28pt);
                font-weight: 700;
                line-height: 1.15;
            }
            .pk-subtitle {
                margin: 0 0 4mm;
                color: var(--pk-secondary, #68736d);
                font-size: var(--pk-subtitle-size, 14pt);
                font-weight: 600;
            }
            .pk-body-text, .pk-footer-text {
                margin: 0 0 4mm;
                font-size: var(--pk-body-size, 11pt);
                line-height: var(--pk-line-height, 1.5);
                white-space: normal;
            }
            .pk-footer-text { margin-top: auto; }
            .pk-brand { font-size: 20pt; font-weight: 800; letter-spacing: -0.4px; }
            .pk-brand-main { color: #111; }
            .pk-brand-domain { color: #858b87; }
            .pk-image-wrap { width: 100%; text-align: center; margin: 3mm 0; }
            .pk-cover-image { max-width: 100%; max-height: 175mm; object-fit: contain; }
            .pk-subject-list { display: inline-block; text-align: left; margin: 2mm auto; padding-left: 7mm; }
            .pk-subject-list li { margin: 1.5mm 0; font-size: var(--pk-body-size, 11pt); }
            .pk-toc-list { width: 100%; margin-top: 3mm; }
            .pk-toc-row { display: flex; align-items: baseline; gap: 3mm; margin: 0 0 4mm; font-size: var(--pk-body-size, 11pt); }
            .pk-toc-topic { flex: 0 1 auto; }
            .pk-toc-dots { flex: 1 1 auto; border-bottom: 1px dotted #7b827e; min-width: 8mm; transform: translateY(-1mm); }
            .pk-toc-page { flex: 0 0 auto; min-width: 7mm; text-align: right; }
            .pk-divider-page { display: flex; align-items: center; justify-content: center; text-align: center; }
            .pk-divider-content { width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8mm; font-family: var(--pk-font, Arial, sans-serif); }
            .pk-divider-brand { font-size: 22pt; font-weight: 800; }
            .pk-divider-label { color: var(--pk-primary, #174b38); font-size: 14pt; font-weight: 700; letter-spacing: 1.5px; }
            .pk-divider-title { max-width: 100%; color: var(--pk-primary, #174b38); font-size: 32pt; font-weight: 800; line-height: 1.15; overflow-wrap: anywhere; }
            .pk-question-page { padding: 25.4mm 12.7mm; }
            .pk-question-page-inner { height: 100%; display: flex; flex-direction: column; min-height: 0; font-family: var(--pk-font, Arial, sans-serif); }
            .pk-question-page-title { margin: 0 0 5mm; text-align: center; color: var(--pk-primary, #174b38); font-size: 17pt; font-weight: 700; line-height: 1.15; }
            .pk-question-list { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; gap: 2mm; }
            .pk-question { flex: 0 0 auto; min-width: 0; break-inside: avoid; page-break-inside: avoid; }
            .pk-question-line { display: flex; align-items: flex-start; gap: 2mm; font-size: var(--pk-question-size, 10.5pt); font-weight: 600; line-height: var(--pk-line-height, 1.45); }
            .pk-question-number { flex: 0 0 auto; color: var(--pk-primary, #174b38); font-weight: 800; }
            .pk-question-text { flex: 1 1 auto; }
            .pk-direction { margin: 1mm 0 1mm 7mm; font-size: var(--pk-option-size, 9.5pt); font-style: italic; }
            .pk-options { display: grid; grid-template-columns: 1fr 1fr; column-gap: 5mm; row-gap: 1mm; margin: 1.5mm 0 0 7mm; }
            .pk-option { display: flex; gap: 1.5mm; align-items: flex-start; font-size: var(--pk-option-size, 9.5pt); line-height: 1.3; }
            .pk-option-letter { flex: 0 0 auto; font-weight: 700; }
            .pk-answer-inner { height: 100%; padding: 25.4mm 12.7mm; font-family: var(--pk-font, Arial, sans-serif); }
            .pk-answer-title { margin: 0 0 7mm; text-align: center; font-size: 20pt; color: #174b38; }
            .pk-answer-list { display: grid; grid-template-columns: 1fr 1fr; gap: 2.5mm 6mm; }
            .pk-answer-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 1mm 3mm; padding: 1.5mm 0; border-bottom: 0.2mm solid #d8ded9; font-size: 9pt; break-inside: avoid; }
            .pk-answer-subject { grid-column: 1 / -1; font-size: 8pt; color: #68736d; }
            .pk-answer-row strong { color: #174b38; }
            .pk-answer-text { grid-column: 1 / -1; font-size: 8.5pt; overflow-wrap: anywhere; }
            @media screen {
                .pk-page { box-shadow: 0 2px 12px rgba(0,0,0,.12); }
            }
            @media print {
                @page { size: A4; margin: 0; }
                html, body { width: 210mm; margin: 0 !important; padding: 0 !important; background: #fff; }
                .pk-page { margin: 0; box-shadow: none; }
                .pk-page:last-child { page-break-after: auto; }
            }
        `;
    }

    async function buildDocument(project, options) {
        imageCache = new Map();
        const language = getLanguage(project, options?.language);
        currentLanguage = language;
        const planData = buildPagePlan(project);

        if (!planData.pages.length) {
            throw new Error("There are no visible pages or questions to export.");
        }

        const pageHTML = [];
        for (const descriptor of planData.pages) {
            pageHTML.push(await renderDescriptor(descriptor, project, planData, language));
        }

        const title = safeText(
            options?.fileName ||
            project.title ||
            project.metadata?.title ||
            project.name ||
            "PrepareKora Question Paper"
        );
        const fontURL = new URL(FONT_FILE, document.baseURI).href;

        return {
            language: language,
            title: title,
            pageCount: planData.pages.length,
            html: "<!doctype html><html lang=\"" + (language === "as" ? "as" : "en") + "\"><head>" +
                "<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">" +
                "<title>" + escapeHTML(title) + "</title><style>" +
                createPrintCSS(language, fontURL) + "</style></head><body>" +
                pageHTML.join("\n") + "</body></html>"
        };
    }

    function waitForPrintAssets(printWindow) {
        return new Promise(function (resolve) {
            const doc = printWindow.document;
            const images = Array.from(doc.images || []);
            const imagePromises = images.map(function (image) {
                if (image.complete) return Promise.resolve();
                return new Promise(function (done) {
                    let finished = false;
                    const finish = function () {
                        if (finished) return;
                        finished = true;
                        done();
                    };
                    image.addEventListener("load", finish, { once: true });
                    image.addEventListener("error", finish, { once: true });
                    window.setTimeout(finish, 6000);
                });
            });

            const fontPromise = doc.fonts && doc.fonts.ready
                ? doc.fonts.ready.catch(function () {})
                : Promise.resolve();

            Promise.all([fontPromise].concat(imagePromises)).then(function () {
                resolve();
            });
        });
    }

    function fitOverflowPages(printWindow) {
        const doc = printWindow.document;
        const selectors = [
            ".pk-page-content",
            ".pk-question-page-inner",
            ".pk-divider-content",
            ".pk-answer-inner"
        ].join(",");

        doc.querySelectorAll(".pk-page").forEach(function (page) {
            const content = page.querySelector(selectors);
            if (!content) return;

            const availableHeight = content.clientHeight;
            const availableWidth = content.clientWidth;
            if (!availableHeight || !availableWidth) return;

            let scale = 1;
            for (let attempt = 0; attempt < 3; attempt += 1) {
                const heightRatio = content.scrollHeight > availableHeight
                    ? availableHeight / content.scrollHeight
                    : 1;
                const widthRatio = content.scrollWidth > availableWidth
                    ? availableWidth / content.scrollWidth
                    : 1;
                const nextScale = Math.min(scale, heightRatio, widthRatio, 1);
                if (nextScale >= 0.999) break;
                scale = nextScale;
                content.style.width = (100 / scale) + "%";
                content.style.height = (100 / scale) + "%";
                content.style.transformOrigin = "top left";
                content.style.transform = "scale(" + scale + ")";
            }

            if (scale < 0.999) {
                page.dataset.contentFitScale = scale.toFixed(3);
                if (scale < 0.72) {
                    console.warn("A PDF page needed significant text scaling to fit:", page);
                }
            }
        });
    }

    function openPrintWindow() {
        const printWindow = window.open("", "_blank");
        if (!printWindow) {
            throw new Error("Your browser blocked the PDF export window. Allow pop-ups for this site and try again.");
        }
        return printWindow;
    }

    async function exportPDF(options = {}) {
        // Open synchronously from the user's click to avoid popup blockers.
        const printWindow = openPrintWindow();

        try {
            printWindow.document.open();
            printWindow.document.write(
                "<!doctype html><html><head><title>Preparing PDF...</title></head><body>Preparing your digital PDF...</body></html>"
            );
            printWindow.document.close();

            const project = getProject(options.project);
            const built = await buildDocument(project, options);

            if (printWindow.closed) {
                throw new Error("The export window was closed before the PDF was ready.");
            }

            printWindow.document.open();
            printWindow.document.write(built.html);
            printWindow.document.close();
            printWindow.document.title = built.title;

            await waitForPrintAssets(printWindow);

            if (printWindow.closed) return false;

            fitOverflowPages(printWindow);
            printWindow.focus();
            // Delay one frame so the browser finishes applying page and font styles.
            printWindow.requestAnimationFrame(function () {
                printWindow.requestAnimationFrame(function () {
                    printWindow.print();
                });
            });

            return {
                pageCount: built.pageCount,
                title: built.title,
                language: built.language,
                method: "browser-print-to-pdf"
            };
        } catch (error) {
            if (printWindow && !printWindow.closed) printWindow.close();
            throw error;
        }
    }

    /* -----------------------------------------------------
       EVENT BINDING AND PUBLIC API
       ----------------------------------------------------- */

    function handleExportClick(event) {
        const trigger = event.target.closest(
            "[data-export-pdf], [data-print-pdf], #exportPdfBtn, #printPdfBtn, #downloadPdfBtn"
        );

        if (!trigger) return;
        event.preventDefault();

        exportPDF().catch(function (error) {
            console.error("PDF export failed:", error);
            window.alert(error.message || "Could not prepare the PDF.");
        });
    }

    function initialize(options = {}) {
        if (options.project) configuredProject = options.project;
        if (typeof options.getProject === "function") getProjectCallback = options.getProject;
        if (options.language === "en" || options.language === "as") {
            currentLanguage = options.language;
        }

        if (!bound) {
            document.addEventListener("click", handleExportClick);
            window.addEventListener("pk:export-pdf", function (event) {
                exportPDF(event.detail || {}).catch(function (error) {
                    console.error("PDF export failed:", error);
                    window.alert(error.message || "Could not prepare the PDF.");
                });
            });
            bound = true;
        }

        return API;
    }

    function setProject(project) {
        if (!project || !Array.isArray(project.pages)) {
            throw new Error("Invalid project supplied to PDF export.");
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
        const previousLanguage = currentLanguage;
        currentLanguage = getLanguage(target);
        const result = buildPagePlan(target).pages.map(function (page) {
            return {
                kind: page.kind,
                title: page.title,
                pageNumber: page.pageNumber,
                subjectId: page.subject?.id || null,
                questionCount: page.questions?.length || 0
            };
        });
        currentLanguage = previousLanguage;
        return result;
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
