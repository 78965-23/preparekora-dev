
/* =====================================================
   PREPAREKORA STUDIO
   TEMPLATE MANAGEMENT SYSTEM
   ===================================================== */

(function (window) {
    "use strict";

    const DATA = window.PKStudioData;

    if (!DATA) {
        throw new Error("PKStudioData must load before template.js");
    }

    const STORAGE_KEY = DATA.APP.storage.templatesKey;
    const TEMPLATE_VERSION = 1;


    /* =====================================================
       BUILT-IN TEMPLATE DEFINITIONS
       ===================================================== */

    const BUILT_IN_TEMPLATES = [

        {
            id: "forest",
            name: "Forest",
            description: "Deep green and clean white",
            colors: {
                primary: "#174b38",
                secondary: "#103729",
                background: "#ffffff",
                surface: "#f3f7f4",
                text: "#202820",
                border: "#d9dfda",
                accent: "#eaf2ed",
                answer: "#174b38"
            }
        },

        {
            id: "emerald",
            name: "Emerald",
            description: "Rich emerald and ivory",
            colors: {
                primary: "#087f5b",
                secondary: "#075b43",
                background: "#fffefa",
                surface: "#f1f8f4",
                text: "#18352a",
                border: "#d6e7dc",
                accent: "#e0f2e9",
                answer: "#087f5b"
            }
        },

        {
            id: "sage",
            name: "Sage",
            description: "Soft sage and off-white",
            colors: {
                primary: "#657d68",
                secondary: "#435c48",
                background: "#ffffff",
                surface: "#f4f6f1",
                text: "#343c34",
                border: "#dfe4dc",
                accent: "#e9efe6",
                answer: "#435c48"
            }
        },

        {
            id: "olive",
            name: "Olive",
            description: "Olive green and cream",
            colors: {
                primary: "#687438",
                secondary: "#454f25",
                background: "#fffef8",
                surface: "#f8f6e9",
                text: "#343625",
                border: "#e2dfc9",
                accent: "#eeedd9",
                answer: "#687438"
            }
        },

        {
            id: "mint",
            name: "Mint",
            description: "Fresh mint and white",
            colors: {
                primary: "#16846d",
                secondary: "#0d5d4d",
                background: "#ffffff",
                surface: "#effaf5",
                text: "#203b32",
                border: "#d2e9df",
                accent: "#dff5eb",
                answer: "#16846d"
            }
        },

        {
            id: "teal",
            name: "Teal",
            description: "Professional deep teal",
            colors: {
                primary: "#126b6b",
                secondary: "#084949",
                background: "#ffffff",
                surface: "#eff6f5",
                text: "#203635",
                border: "#d4e3e1",
                accent: "#deefec",
                answer: "#126b6b"
            }
        },

        {
            id: "monochrome",
            name: "Monochrome",
            description: "Minimal black and white",
            colors: {
                primary: "#202020",
                secondary: "#080808",
                background: "#ffffff",
                surface: "#f5f5f5",
                text: "#202020",
                border: "#d9d9d9",
                accent: "#eeeeee",
                answer: "#202020"
            }
        },

        {
            id: "charcoal",
            name: "Charcoal",
            description: "Charcoal and clean white",
            colors: {
                primary: "#3b4650",
                secondary: "#252c33",
                background: "#ffffff",
                surface: "#f1f3f4",
                text: "#252d33",
                border: "#d9dfe3",
                accent: "#e6eaed",
                answer: "#3b4650"
            }
        },

        {
            id: "sandstone",
            name: "Sandstone",
            description: "Natural brown and cream",
            colors: {
                primary: "#876443",
                secondary: "#62452f",
                background: "#fffdf9",
                surface: "#faf4eb",
                text: "#382e25",
                border: "#e8ddce",
                accent: "#f2e8d9",
                answer: "#876443"
            }
        },

        {
            id: "burgundy",
            name: "Burgundy",
            description: "Elegant burgundy and ivory",
            colors: {
                primary: "#81354c",
                secondary: "#5e2438",
                background: "#ffffff",
                surface: "#f8f1f3",
                text: "#34272c",
                border: "#e8d9df",
                accent: "#f1e4e9",
                answer: "#81354c"
            }
        },

        {
            id: "navy",
            name: "Navy",
            description: "Classic navy and white",
            colors: {
                primary: "#244d78",
                secondary: "#163552",
                background: "#ffffff",
                surface: "#f0f4f8",
                text: "#243446",
                border: "#d7e0e9",
                accent: "#e3edf6",
                answer: "#244d78"
            }
        },

        {
            id: "forest-classic",
            name: "Forest Classic",
            description: "Dark forest and warm cream",
            colors: {
                primary: "#28533d",
                secondary: "#183927",
                background: "#fffdf8",
                surface: "#f4f1e8",
                text: "#28332b",
                border: "#dedbce",
                accent: "#e8e5d8",
                answer: "#28533d"
            }
        }

    ];


    /* =====================================================
       TEMPLATE COLOR SCHEMA
       ===================================================== */

    const REQUIRED_COLORS = [
        "primary",
        "secondary",
        "background",
        "surface",
        "text",
        "border",
        "accent",
        "answer"
    ];

    const COLOR_NAMES = {
        primary: "Primary Color",
        secondary: "Secondary Color",
        background: "Background Color",
        surface: "Surface Color",
        text: "Text Color",
        border: "Border Color",
        accent: "Accent Color",
        answer: "Answer Color"
    };


    /* =====================================================
       HELPERS
       ===================================================== */

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }


    function isValidHexColor(value) {
        return typeof value === "string" &&
            /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(value);
    }


    function normalizeColors(colors) {

        if (!colors || typeof colors !== "object") {
            throw new Error("Template colors are required.");
        }

        const result = {};

        REQUIRED_COLORS.forEach(function (key) {

            const value = colors[key];

            if (!isValidHexColor(value)) {
                throw new Error(
                    "Invalid color value for " + key
                );
            }

            result[key] = value;
        });

        return result;
    }


    function normalizeTemplateName(name) {

        if (typeof name !== "string") {
            throw new Error("Template name is required.");
        }

        const cleanName = name.trim();

        if (!cleanName) {
            throw new Error("Template name cannot be empty.");
        }

        if (cleanName.length > 50) {
            throw new Error("Template name must be 50 characters or fewer.");
        }

        return cleanName;
    }


    /* =====================================================
       CUSTOM TEMPLATE STORAGE
       ===================================================== */

    function getSavedCustomTemplates(project) {

        if (
            project &&
            project.templates &&
            Array.isArray(project.templates.custom)
        ) {
            return project.templates.custom;
        }

        try {
            const stored = localStorage.getItem(STORAGE_KEY);

            if (!stored) return [];

            const parsed = JSON.parse(stored);

            if (!parsed || !Array.isArray(parsed.custom)) {
                return [];
            }

            return parsed.custom;

        } catch (error) {

            console.error(
                "Unable to read custom templates:",
                error
            );

            return [];
        }
    }


    function persistCustomTemplates(templates, project) {

        const payload = {
            version: TEMPLATE_VERSION,
            custom: clone(templates)
        };

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(payload)
            );

        } catch (error) {

            console.error(
                "Unable to save custom templates:",
                error
            );

            throw new Error(
                "Custom templates could not be saved in this browser."
            );
        }

        if (project) {

            if (!project.templates) {
                project.templates = {
                    active: "forest",
                    custom: []
                };
            }

            project.templates.custom = clone(templates);
        }

        return true;
    }


    /* =====================================================
       GET ALL TEMPLATES
       ===================================================== */

    function getAllTemplates(project) {

        const customTemplates = getSavedCustomTemplates(project);

        const builtIn = BUILT_IN_TEMPLATES.map(function (template) {

            return {
                ...clone(template),
                builtIn: true
            };

        });

        const custom = customTemplates.map(function (template) {

            return {
                ...clone(template),
                builtIn: false
            };

        });

        return builtIn.concat(custom);
    }


    function getTemplateById(templateId, project) {

        if (typeof templateId !== "string" || !templateId.trim()) {
            return null;
        }

        return getAllTemplates(project).find(function (template) {

            return template.id === templateId;

        }) || null;
    }


    /* =====================================================
       GENERATE TEMPLATE PREVIEW DATA
       ===================================================== */

    function getTemplatePreview(templateId, project) {

        const template = getTemplateById(templateId, project);

        if (!template) {
            throw new Error("Template not found.");
        }

        const colors = clone(template.colors);

        return {
            id: template.id,
            name: template.name,
            description: template.description,
            colors: colors,

            swatches: [
                colors.primary,
                colors.secondary,
                colors.background,
                colors.accent
            ],

            active: Boolean(
                project &&
                project.templates &&
                project.templates.active === templateId
            )
        };
    }


    /* =====================================================
       APPLY TEMPLATE TO PROJECT
       ===================================================== */

    function applyTemplate(project, templateId) {

        if (!project || typeof project !== "object") {
            throw new Error("A valid project is required.");
        }

        const template = getTemplateById(templateId, project);

        if (!template) {
            throw new Error("Selected template does not exist.");
        }

        const colors = normalizeColors(template.colors);

        if (!project.globalStyle) {
            project.globalStyle = {};
        }

        if (!project.templates) {
            project.templates = {
                active: "forest",
                custom: []
            };
        }

        /* Update global colors */

        project.globalStyle = {
            ...project.globalStyle,

            templateId: template.id,

            primaryColor: colors.primary,
            secondaryColor: colors.secondary,
            pageBackground: colors.background,
            textColor: colors.text,
            borderColor: colors.border,
            accentColor: colors.accent,

            answerColor: colors.answer,
            surfaceColor: colors.surface
        };


        /* Update existing page color schemes */

        if (!Array.isArray(project.pages)) {
            project.pages = [];
        }

        project.pages.forEach(function (page) {

            if (!page || typeof page !== "object") {
                return;
            }

            if (!page.style) {
                page.style = {};
            }

            page.style.colors = {
                ...page.style.colors,

                primary: colors.primary,
                secondary: colors.secondary,
                background: colors.background,
                text: colors.text,
                border: colors.border,
                accent: colors.accent,
                answer: colors.answer,
                surface: colors.surface
            };

            /*
             * Update background color without removing the
             * background configuration or uploaded asset.
             */

            if (!page.style.background) {
                page.style.background = {
                    type: "solid",
                    value: colors.background,
                    imageAssetId: null
                };

            } else {

                page.style.background = {
                    ...page.style.background,
                    baseColor: colors.background
                };
            }

        });


        project.templates.active = template.id;

        if (project.metadata) {
            project.metadata.updatedAt = new Date().toISOString();
        }

        return {
            success: true,
            templateId: template.id,
            name: template.name,
            colors: clone(colors)
        };
    }


    /* =====================================================
       CREATE CUSTOM TEMPLATE
       ===================================================== */

    function createCustomTemplate(data, project) {

        if (!data || typeof data !== "object") {
            throw new Error("Custom template data is required.");
        }

        const name = normalizeTemplateName(data.name);
        const colors = normalizeColors(data.colors);

        const templates = getSavedCustomTemplates(project);

        const duplicate = templates.some(function (template) {

            return template.name.toLowerCase() === name.toLowerCase();

        });

        if (duplicate) {
            throw new Error(
                "A custom template with this name already exists."
            );
        }

        const customTemplate = {

            id: "custom-" + createId(),

            name: name,

            description: (
                typeof data.description === "string" ?
                data.description.trim().slice(0, 120) :
                "Custom color template"
            ),

            colors: colors,

            builtIn: false,

            createdAt: new Date().toISOString()

        };

        templates.push(customTemplate);

        persistCustomTemplates(templates, project);

        return clone(customTemplate);
    }


    /* =====================================================
       UPDATE CUSTOM TEMPLATE
       ===================================================== */

    function updateCustomTemplate(templateId, updates, project) {

        if (!updates || typeof updates !== "object") {
            throw new Error("Template updates are required.");
        }

        const templates = getSavedCustomTemplates(project);

        const index = templates.findIndex(function (template) {

            return template.id === templateId;

        });

        if (index === -1) {
            throw new Error("Custom template not found.");
        }

        const existing = templates[index];

        if (updates.name !== undefined) {

            const name = normalizeTemplateName(updates.name);

            const duplicate = templates.some(function (template, i) {

                return i !== index &&
                    template.name.toLowerCase() === name.toLowerCase();

            });

            if (duplicate) {
                throw new Error("That template name already exists.");
            }

            existing.name = name;
        }

        if (updates.colors !== undefined) {
            existing.colors = normalizeColors(updates.colors);
        }

        if (updates.description !== undefined) {

            existing.description = String(
                updates.description
            ).trim().slice(0, 120);
        }

        existing.updatedAt = new Date().toISOString();

        templates[index] = existing;

        persistCustomTemplates(templates, project);

        return clone(existing);
    }


    /* =====================================================
       DELETE CUSTOM TEMPLATE
       ===================================================== */

    function deleteCustomTemplate(templateId, project) {

        const templates = getSavedCustomTemplates(project);

        const index = templates.findIndex(function (template) {

            return template.id === templateId;

        });

        if (index === -1) {
            throw new Error(
                "Custom template not found or cannot be deleted."
            );
        }

        templates.splice(index, 1);

        persistCustomTemplates(templates, project);

        /*
         * Existing document colors remain unchanged.
         * Only the deleted template is removed.
         */

        return true;
    }


    /* =====================================================
       COLOR UPDATE
       ===================================================== */

    function updateTemplateColors(colors) {

        return normalizeColors(colors);
    }


    /* =====================================================
       TEMPLATE EXPORT / IMPORT
       ===================================================== */

    function exportTemplates(project) {

        return {
            application: "PrepareKora Studio",

            type: "template-collection",

            version: TEMPLATE_VERSION,

            exportedAt: new Date().toISOString(),

            customTemplates: clone(
                getSavedCustomTemplates(project)
            )
        };
    }


    function importTemplates(data, project) {

        if (
            !data ||
            data.type !== "template-collection" ||
            !Array.isArray(data.customTemplates)
        ) {
            throw new Error("Invalid template collection.");
        }

        const imported = data.customTemplates.map(function (item) {

            if (!item || typeof item !== "object") {
                throw new Error("Invalid custom template.");
            }

            return {
                id: "custom-" + createId(),
                name: normalizeTemplateName(item.name),
                description: String(
                    item.description || ""
                ).trim().slice(0, 120),
                colors: normalizeColors(item.colors),
                builtIn: false,
                createdAt: new Date().toISOString()
            };

        });

        const current = getSavedCustomTemplates(project);

        const names = new Set(
            current.map(function (item) {
                return item.name.toLowerCase();
            })
        );

        const additions = imported.filter(function (item) {

            const key = item.name.toLowerCase();

            if (names.has(key)) return false;

            names.add(key);

            return true;
        });

        persistCustomTemplates(
            current.concat(additions),
            project
        );

        return {
            imported: additions.length,
            skipped: imported.length - additions.length
        };
    }


    /* =====================================================
       UNIQUE ID GENERATOR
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
            Math.random().toString(36).slice(2, 12)
        );
    }


    /* =====================================================
       PUBLIC TEMPLATE API
       ===================================================== */

    const TEMPLATE_API = {

        builtIn: clone(BUILT_IN_TEMPLATES),

        requiredColors: clone(REQUIRED_COLORS),

        colorNames: clone(COLOR_NAMES),

        getAll: getAllTemplates,

        getById: getTemplateById,

        getPreview: getTemplatePreview,

        apply: applyTemplate,

        create: createCustomTemplate,

        update: updateCustomTemplate,

        remove: deleteCustomTemplate,

        validateColors: normalizeColors,

        updateColors: updateTemplateColors,

        export: exportTemplates,

        import: importTemplates

    };


    Object.freeze(TEMPLATE_API);

    window.PKStudioTemplates = TEMPLATE_API;

})(window);
