/* =====================================================
   PREPAREKORA STUDIO
   PROJECT STORAGE AND BACKUP SYSTEM
   ===================================================== */

(function (window) {
    "use strict";

    const DATA = window.PKStudioData;

    if (!DATA) {
        throw new Error("PKStudioData must load before storage.js");
    }

    const STORAGE = DATA.APP.storage;

    const PROJECT_KEY = STORAGE.projectKey;
    const SETTINGS_KEY = STORAGE.settingsKey;
    const TEMPLATES_KEY = STORAGE.templatesKey;
    const PASSWORD_KEY = DATA.APP.password.overrideStorageKey;

    const DB_NAME = "PrepareKoraStudioDB";
    const DB_VERSION = 1;
    const ASSET_STORE = "assets";

    const MAX_PROJECT_SIZE = 20 * 1024 * 1024;
    const MAX_IMAGE_SIZE = 15 * 1024 * 1024;

    let databasePromise = null;
    let autoSaveTimer = null;
    let pendingProject = null;


    /* =====================================================
       GENERAL HELPERS
       ===================================================== */

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }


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


    function isObject(value) {
        return (
            value !== null &&
            typeof value === "object" &&
            !Array.isArray(value)
        );
    }


    function safeParse(value) {

        if (typeof value !== "string") {
            return null;
        }

        try {
            return JSON.parse(value);
        } catch (error) {

            console.error("Invalid stored JSON:", error);

            return null;
        }
    }


    function getLocalStorage() {

        try {

            const testKey = "__pk_storage_test__";

            window.localStorage.setItem(testKey, "1");
            window.localStorage.removeItem(testKey);

            return window.localStorage;

        } catch (error) {

            throw new Error(
                "Browser storage is unavailable. Check browser permissions."
            );
        }
    }


    /* =====================================================
       DEFAULT PROJECT MERGING
       ===================================================== */

    function mergeDefaults(defaults, saved) {

        if (Array.isArray(defaults)) {
            return Array.isArray(saved) ? clone(saved) : clone(defaults);
        }

        if (!isObject(defaults)) {
            return saved === undefined ? defaults : saved;
        }

        if (!isObject(saved)) {
            return clone(defaults);
        }

        const result = {};

        Object.keys(defaults).forEach(function (key) {

            if (
                key === "__proto__" ||
                key === "constructor" ||
                key === "prototype"
            ) {
                return;
            }

            if (Object.prototype.hasOwnProperty.call(saved, key)) {

                result[key] = mergeDefaults(
                    defaults[key],
                    saved[key]
                );

            } else {

                result[key] = clone(defaults[key]);

            }

        });


        Object.keys(saved).forEach(function (key) {

            if (
                key === "__proto__" ||
                key === "constructor" ||
                key === "prototype"
            ) {
                return;
            }

            if (
                !Object.prototype.hasOwnProperty.call(defaults, key)
            ) {
                result[key] = clone(saved[key]);
            }

        });

        return result;
    }


    /* =====================================================
       PROJECT VALIDATION
       ===================================================== */

    function validateProject(project) {

        const errors = [];

        if (!isObject(project)) {
            errors.push("Project data must be an object.");
        }

        if (errors.length) {
            return {
                valid: false,
                errors: errors
            };
        }

        if (!isObject(project.metadata)) {
            errors.push("Project metadata is missing.");
        }

        if (
            !Array.isArray(project.pages) ||
            !Array.isArray(project.subjects)
        ) {
            errors.push("Pages or subjects data is invalid.");
        }

        if (!isObject(project.questions)) {
            errors.push("Question configuration is missing.");
        }

        if (
            project.questions &&
            !Array.isArray(project.questions.parsed)
        ) {
            errors.push("Parsed question data is invalid.");
        }

        if (errors.length) {
            return {
                valid: false,
                errors: errors
            };
        }

        const questionIds = new Set();

        project.questions.parsed.forEach(function (question, index) {

            if (!isObject(question)) {
                errors.push(
                    "Invalid question at position " + (index + 1)
                );
                return;
            }

            if (question.id) {

                if (questionIds.has(question.id)) {
                    errors.push(
                        "Duplicate question ID: " + question.id
                    );
                }

                questionIds.add(question.id);
            }

        });

        return {
            valid: errors.length === 0,
            errors: errors
        };
    }


    /* =====================================================
       LOCAL PROJECT STORAGE
       ===================================================== */

    function loadProject() {

        const storage = getLocalStorage();

        const savedText = storage.getItem(PROJECT_KEY);

        if (!savedText) {

            return DATA.createDefaultProject();
        }

        let savedProject = safeParse(savedText);

        if (!savedProject) {

            console.warn(
                "Saved project is invalid. Loading default project."
            );

            return DATA.createDefaultProject();
        }

        const savedVersion = Number(
            savedProject.schemaVersion ||
            savedProject.metadata?.schemaVersion ||
            1
        );

        if (savedVersion > DATA.APP.schemaVersion) {

            throw new Error(
                "This project was created with a newer application version."
            );
        }

        const defaults = DATA.createDefaultProject();

        let project = mergeDefaults(
            defaults,
            savedProject
        );

        const validation = validateProject(project);

        if (!validation.valid) {

            throw new Error(
                "Saved project validation failed: " +
                validation.errors.join(" ")
            );
        }

        /*
         * Synchronize separately saved custom templates.
         * Existing project custom templates take precedence.
         */

        const savedTemplates = safeParse(
            storage.getItem(TEMPLATES_KEY)
        );

        if (
            savedTemplates &&
            Array.isArray(savedTemplates.custom)
        ) {

            const currentCustom =
                project.templates?.custom || [];

            if (currentCustom.length === 0) {

                project.templates.custom = clone(
                    savedTemplates.custom
                );
            }
        }

        return project;
    }


    /* =====================================================
       SAVE PROJECT
       ===================================================== */

    function saveProject(project) {

        if (!isObject(project)) {
            throw new Error("A valid project is required.");
        }

        const validation = validateProject(project);

        if (!validation.valid) {

            throw new Error(
                validation.errors.join(" ")
            );
        }

        const storage = getLocalStorage();

        project.metadata.updatedAt = new Date().toISOString();

        project.metadata.schemaVersion = DATA.APP.schemaVersion;

        const serialized = JSON.stringify(project);

        if (serialized.length > MAX_PROJECT_SIZE) {

            throw new Error(
                "Project data is too large for LocalStorage. " +
                "Check that images are stored as asset references."
            );
        }

        try {

            storage.setItem(PROJECT_KEY, serialized);

        } catch (error) {

            if (error.name === "QuotaExceededError") {

                throw new Error(
                    "Browser storage is full. Export your project " +
                    "backup and remove unused stored data."
                );
            }

            throw error;
        }


        /* Save custom templates separately */

        if (
            project.templates &&
            Array.isArray(project.templates.custom)
        ) {

            storage.setItem(
                TEMPLATES_KEY,
                JSON.stringify({
                    version: 1,
                    custom: project.templates.custom
                })
            );
        }


        /* Keep application preferences synchronized */

        if (project.settings) {

            savePreferences({
                defaultLanguage:
                    project.settings.language?.default || "en",

                language:
                    project.settings.language?.active || "en"
            });
        }

        return {
            success: true,
            updatedAt: project.metadata.updatedAt,
            size: serialized.length
        };
    }


    /* =====================================================
       AUTOMATIC SAVE
       ===================================================== */

    function scheduleAutoSave(project, delay = 600) {

        if (!isObject(project)) {
            return false;
        }

        pendingProject = project;

        if (autoSaveTimer) {
            clearTimeout(autoSaveTimer);
        }

        autoSaveTimer = setTimeout(function () {

            const currentProject = pendingProject;

            pendingProject = null;
            autoSaveTimer = null;

            try {

                saveProject(currentProject);

                window.dispatchEvent(
                    new CustomEvent("pk:autosaved", {
                        detail: {
                            success: true
                        }
                    })
                );

            } catch (error) {

                console.error("Automatic save failed:", error);

                window.dispatchEvent(
                    new CustomEvent("pk:autosave-error", {
                        detail: {
                            message: error.message
                        }
                    })
                );
            }

        }, Math.max(0, Number(delay) || 600));

        return true;
    }


    function flushAutoSave() {

        if (autoSaveTimer) {
            clearTimeout(autoSaveTimer);
            autoSaveTimer = null;
        }

        if (!pendingProject) {
            return false;
        }

        const project = pendingProject;
        pendingProject = null;

        saveProject(project);

        return true;
    }


    /* =====================================================
       APPLICATION PREFERENCES
       ===================================================== */

    function loadPreferences() {

        const storage = getLocalStorage();

        const saved = safeParse(
            storage.getItem(SETTINGS_KEY)
        );

        const defaults = {
            language: "en",
            defaultLanguage: "en"
        };

        if (!isObject(saved)) {
            return defaults;
        }

        const supported = DATA.APP.languages.supported;

        return {
            language: supported.includes(saved.language)
                ? saved.language
                : defaults.language,

            defaultLanguage: supported.includes(saved.defaultLanguage)
                ? saved.defaultLanguage
                : defaults.defaultLanguage
        };
    }


    function savePreferences(preferences) {

        if (!isObject(preferences)) {
            throw new Error("Invalid application preferences.");
        }

        const current = loadPreferences();

        const supported = DATA.APP.languages.supported;

        const next = {
            ...current,

            language: supported.includes(preferences.language)
                ? preferences.language
                : current.language,

            defaultLanguage: supported.includes(preferences.defaultLanguage)
                ? preferences.defaultLanguage
                : current.defaultLanguage
        };

        getLocalStorage().setItem(
            SETTINGS_KEY,
            JSON.stringify(next)
        );

        return clone(next);
    }


    /* =====================================================
       PASSWORD OVERRIDE
       ===================================================== */

    function getPassword() {

        const storage = getLocalStorage();

        const override = storage.getItem(PASSWORD_KEY);

        return (
            override !== null &&
            override.length > 0
        )
            ? override
            : DATA.APP.password.initial;
    }


    function setPassword(newPassword) {

        if (typeof newPassword !== "string") {
            throw new Error("Invalid password.");
        }

        const cleanPassword = newPassword.trim();

        if (cleanPassword.length < 4) {
            throw new Error(
                "Password must contain at least four characters."
            );
        }

        if (cleanPassword.length > 128) {
            throw new Error(
                "Password must not exceed 128 characters."
            );
        }

        getLocalStorage().setItem(
            PASSWORD_KEY,
            cleanPassword
        );

        return true;
    }


    function resetPasswordOverride() {

        getLocalStorage().removeItem(PASSWORD_KEY);

        return true;
    }


    function verifyPassword(candidate) {

        if (typeof candidate !== "string") {
            return false;
        }

        return candidate === getPassword();
    }


    /* =====================================================
       INDEXEDDB ASSET DATABASE
       ===================================================== */

    function openAssetDatabase() {

        if (databasePromise) {
            return databasePromise;
        }

        databasePromise = new Promise(function (resolve, reject) {

            if (!window.indexedDB) {

                reject(
                    new Error(
                        "IndexedDB is not supported by this browser."
                    )
                );

                databasePromise = null;

                return;
            }

            const request = window.indexedDB.open(
                DB_NAME,
                DB_VERSION
            );

            request.onupgradeneeded = function (event) {

                const db = event.target.result;

                if (!db.objectStoreNames.contains(ASSET_STORE)) {

                    db.createObjectStore(
                        ASSET_STORE,
                        {
                            keyPath: "id"
                        }
                    );
                }
            };

            request.onsuccess = function () {

                const db = request.result;

                db.onversionchange = function () {
                    db.close();
                    databasePromise = null;
                };

                resolve(db);
            };

            request.onerror = function () {

                databasePromise = null;

                reject(
                    request.error ||
                    new Error("Unable to open asset database.")
                );
            };

        });

        return databasePromise;
    }


    function assetRequest(mode, operation) {

        return openAssetDatabase().then(function (db) {

            return new Promise(function (resolve, reject) {

                const transaction = db.transaction(
                    ASSET_STORE,
                    mode
                );

                const store = transaction.objectStore(ASSET_STORE);

                let request;

                try {

                    request = operation(store);

                } catch (error) {

                    reject(error);

                    return;
                }

                if (request) {

                    request.onsuccess = function () {
                        resolve(request.result);
                    };

                    request.onerror = function () {
                        reject(
                            request.error ||
                            new Error("Asset database operation failed.")
                        );
                    };

                } else {

                    transaction.oncomplete = function () {
                        resolve(true);
                    };
                }

                transaction.onerror = function () {

                    reject(
                        transaction.error ||
                        new Error("Asset database transaction failed.")
                    );
                };

            });

        });
    }


    /* =====================================================
       SAVE IMAGE ASSET
       ===================================================== */

    async function saveAsset(file, metadata = {}) {

        if (!(file instanceof Blob)) {
            throw new Error("A valid image file is required.");
        }

        if (
            file.type &&
            !file.type.startsWith("image/")
        ) {
            throw new Error("Only image files are supported.");
        }

        if (file.size > MAX_IMAGE_SIZE) {

            throw new Error(
                "Image must be 15 MB or smaller."
            );
        }

        const asset = {

            id: "asset-" + createId(),

            name: String(
                metadata.name || file.name || "Uploaded image"
            ).slice(0, 150),

            type: file.type || "application/octet-stream",

            size: file.size,

            blob: file,

            createdAt: new Date().toISOString()

        };

        await assetRequest(
            "readwrite",
            function (store) {
                return store.add(asset);
            }
        );

        return {
            id: asset.id,
            name: asset.name,
            type: asset.type,
            size: asset.size,
            createdAt: asset.createdAt
        };
    }


    /* =====================================================
       GET IMAGE ASSET
       ===================================================== */

    async function getAsset(assetId) {

        if (
            typeof assetId !== "string" ||
            !assetId.trim()
        ) {
            return null;
        }

        const asset = await assetRequest(
            "readonly",
            function (store) {
                return store.get(assetId);
            }
        );

        if (!asset) {
            return null;
        }

        return {
            id: asset.id,
            name: asset.name,
            type: asset.type,
            size: asset.size,
            blob: asset.blob,
            createdAt: asset.createdAt
        };
    }


    /* =====================================================
       CREATE TEMPORARY IMAGE URL
       ===================================================== */

    async function getAssetURL(assetId) {

        const asset = await getAsset(assetId);

        if (!asset || !asset.blob) {
            throw new Error("Image asset not found.");
        }

        return URL.createObjectURL(asset.blob);
    }


    /* =====================================================
       DELETE IMAGE ASSET
       ===================================================== */

    async function deleteAsset(assetId) {

        if (typeof assetId !== "string") {
            throw new Error("Invalid asset ID.");
        }

        await assetRequest(
            "readwrite",
            function (store) {
                return store.delete(assetId);
            }
        );

        return true;
    }


    /* =====================================================
       LIST IMAGE ASSETS
       ===================================================== */

    async function listAssets() {

        const assets = await assetRequest(
            "readonly",
            function (store) {
                return store.getAll();
            }
        );

        return assets.map(function (asset) {

            return {
                id: asset.id,
                name: asset.name,
                type: asset.type,
                size: asset.size,
                createdAt: asset.createdAt
            };

        });
    }


    /* =====================================================
       IMAGE ASSET EXPORT HELPERS
       ===================================================== */

    function blobToDataURL(blob) {

        return new Promise(function (resolve, reject) {

            const reader = new FileReader();

            reader.onload = function () {
                resolve(reader.result);
            };

            reader.onerror = function () {

                reject(
                    new Error("Unable to read image for export.")
                );
            };

            reader.readAsDataURL(blob);
        });
    }


    function dataURLToBlob(dataURL) {

        if (
            typeof dataURL !== "string" ||
            !/^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(dataURL)
        ) {
            throw new Error("Invalid image backup data.");
        }

        const parts = dataURL.split(",");

        const mimeMatch = parts[0].match(
            /^data:(image\/[a-zA-Z0-9.+-]+);base64$/
        );

        if (!mimeMatch) {
            throw new Error("Unsupported image format.");
        }

        const binary = window.atob(parts[1]);

        const bytes = new Uint8Array(binary.length);

        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }

        return new Blob(
            [bytes],
            {
                type: mimeMatch[1]
            }
        );
    }


    /* =====================================================
       FIND PROJECT IMAGE REFERENCES
       ===================================================== */

    function collectAssetIds(project) {

        const ids = new Set();

        function addAsset(value) {

            if (typeof value === "string" && value.trim()) {
                ids.add(value);
                return;
            }

            if (
                isObject(value) &&
                typeof value.id === "string" &&
                value.id.trim()
            ) {
                ids.add(value.id);
            }
        }


        if (project.assets) {

            addAsset(project.assets.coverImage);

            if (Array.isArray(project.assets.additionalImages)) {

                project.assets.additionalImages.forEach(addAsset);
            }
        }


        function inspect(value, parentKey = "") {

            if (Array.isArray(value)) {

                value.forEach(function (item) {
                    inspect(item, parentKey);
                });

                return;
            }

            if (!isObject(value)) {
                return;
            }

            Object.keys(value).forEach(function (key) {

                if (
                    key === "assetId" ||
                    key === "imageAssetId" ||
                    key === "coverImageId"
                ) {

                    addAsset(value[key]);

                } else if (isObject(value[key]) || Array.isArray(value[key])) {

                    inspect(value[key], key);
                }

            });
        }

        inspect(project.pages);

        return Array.from(ids);
    }


    /* =====================================================
       EXPORT COMPLETE PROJECT
       ===================================================== */

    async function exportProject(project, options = {}) {

        if (!isObject(project)) {
            throw new Error("Project is required.");
        }

        const validation = validateProject(project);

        if (!validation.valid) {

            throw new Error(
                validation.errors.join(" ")
            );
        }

        const backup = {

            application: "PrepareKora Studio",

            type: "preparekora-project-backup",

            version: DATA.APP.version,

            schemaVersion: DATA.APP.schemaVersion,

            exportedAt: new Date().toISOString(),

            project: clone(project),

            preferences: loadPreferences(),

            assets: []

        };


        const includeAssets = options.includeAssets !== false;

        if (includeAssets) {

            const ids = collectAssetIds(project);

            for (const id of ids) {

                const asset = await getAsset(id);

                if (!asset) continue;

                const dataURL = await blobToDataURL(asset.blob);

                backup.assets.push({

                    id: asset.id,
                    name: asset.name,
                    type: asset.type,
                    size: asset.size,
                    data: dataURL

                });
            }
        }

        return backup;
    }


    /* =====================================================
       DOWNLOAD JSON BACKUP
       ===================================================== */

    async function downloadProject(project, options = {}) {

        const backup = await exportProject(
            project,
            options
        );

        const json = JSON.stringify(
            backup,
            null,
            2
        );

        const blob = new Blob(
            [json],
            {
                type: "application/json;charset=utf-8"
            }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        const date = new Date()
            .toISOString()
            .slice(0, 10);

        link.href = url;

        link.download = "preparekora-project-" + date + ".json";

        document.body.appendChild(link);

        try {
            link.click();
        } finally {

            link.remove();

            setTimeout(function () {
                URL.revokeObjectURL(url);
            }, 1000);
        }

        return {
            success: true,
            filename: link.download,
            size: blob.size
        };
    }


    /* =====================================================
       IMPORT AND VALIDATE PROJECT
       ===================================================== */

    async function importProjectData(data) {

        if (!isObject(data)) {
            throw new Error("Invalid project backup.");
        }

        if (
            data.type !== "preparekora-project-backup" ||
            data.application !== "PrepareKora Studio"
        ) {
            throw new Error("Unrecognized project backup format.");
        }

        if (!isObject(data.project)) {
            throw new Error("Project data is missing.");
        }

        if (
            data.schemaVersion > DATA.APP.schemaVersion
        ) {
            throw new Error(
                "This backup belongs to a newer application version."
            );
        }


        const defaults = DATA.createDefaultProject();

        const project = mergeDefaults(
            defaults,
            data.project
        );

        const validation = validateProject(project);

        if (!validation.valid) {

            throw new Error(
                validation.errors.join(" ")
            );
        }


        /* Restore uploaded images */

        if (Array.isArray(data.assets)) {

            let totalBytes = 0;

            for (const asset of data.assets) {

                if (
                    !asset ||
                    typeof asset.id !== "string" ||
                    typeof asset.data !== "string"
                ) {
                    throw new Error("Invalid image asset in backup.");
                }

                const blob = dataURLToBlob(asset.data);

                if (blob.size > MAX_IMAGE_SIZE) {

                    throw new Error(
                        "An imported image exceeds the 15 MB limit."
                    );
                }

                totalBytes += blob.size;

                if (totalBytes > 50 * 1024 * 1024) {

                    throw new Error(
                        "Total imported image assets exceed 50 MB."
                    );
                }

                await assetRequest(
                    "readwrite",
                    function (store) {

                        return store.put({

                            id: asset.id,

                            name: String(
                                asset.name || "Imported image"
                            ).slice(0, 150),

                            type: blob.type,

                            size: blob.size,

                            blob: blob,

                            createdAt: new Date().toISOString()

                        });

                    }
                );
            }
        }


        project.metadata.updatedAt = new Date().toISOString();

        if (
            data.preferences &&
            isObject(data.preferences)
        ) {
            savePreferences(data.preferences);
        }

        return project;
    }


    /* =====================================================
       IMPORT PROJECT FROM FILE
       ===================================================== */

    async function importProjectFile(file) {

        if (!(file instanceof Blob)) {
            throw new Error("Select a valid JSON project file.");
        }

        if (file.size > MAX_PROJECT_SIZE) {

            throw new Error(
                "Project backup is too large."
            );
        }

        const text = await file.text();

        const data = safeParse(text);

        if (!data) {
            throw new Error("Unable to read project JSON.");
        }

        return importProjectData(data);
    }


    /* =====================================================
       IMPORT AND SAVE PROJECT
       ===================================================== */

    async function importAndSave(file) {

        const project = await importProjectFile(file);

        saveProject(project);

        return project;
    }


    /* =====================================================
       STORAGE INFORMATION
       ===================================================== */

    function getLocalStorageUsage() {

        const storage = getLocalStorage();

        let total = 0;

        for (let i = 0; i < storage.length; i++) {

            const key = storage.key(i);

            const value = storage.getItem(key) || "";

            total += (key.length + value.length) * 2;
        }

        return {
            bytes: total,
            kilobytes: Math.round(total / 1024),
            megabytes: Number(
                (total / (1024 * 1024)).toFixed(2)
            )
        };
    }


    async function getStorageSummary() {

        const usage = getLocalStorageUsage();

        let assets = [];

        try {

            assets = await listAssets();

        } catch (error) {

            console.warn(
                "Unable to inspect image storage:",
                error
            );
        }

        const assetBytes = assets.reduce(
            function (sum, asset) {
                return sum + asset.size;
            },
            0
        );

        return {

            localStorage: usage,

            assetCount: assets.length,

            assetBytes: assetBytes,

            assetMegabytes: Number(
                (assetBytes / (1024 * 1024)).toFixed(2)
            )

        };
    }


    /* =====================================================
       RESET PROJECT
       ===================================================== */

    function resetProject(options = {}) {

        const storage = getLocalStorage();

        const current = loadProject();

        const fresh = DATA.createDefaultProject();

        if (options.keepCustomTemplates !== false) {

            fresh.templates.custom = clone(
                current.templates?.custom || []
            );
        }

        if (options.keepPreferences !== false) {

            fresh.settings.language = clone(
                current.settings.language
            );
        }

        saveProject(fresh);

        return fresh;
    }


    /* =====================================================
       PUBLIC STORAGE API
       ===================================================== */

    const STORAGE_API = {

        /* Project */

        loadProject: loadProject,

        saveProject: saveProject,

        resetProject: resetProject,

        validateProject: validateProject,

        scheduleAutoSave: scheduleAutoSave,

        flushAutoSave: flushAutoSave,


        /* Preferences */

        loadPreferences: loadPreferences,

        savePreferences: savePreferences,


        /* Password */

        getPassword: getPassword,

        setPassword: setPassword,

        resetPasswordOverride: resetPasswordOverride,

        verifyPassword: verifyPassword,


        /* Images */

        saveAsset: saveAsset,

        getAsset: getAsset,

        getAssetURL: getAssetURL,

        deleteAsset: deleteAsset,

        listAssets: listAssets,


        /* Project backup */

        exportProject: exportProject,

        downloadProject: downloadProject,

        importProjectData: importProjectData,

        importProjectFile: importProjectFile,

        importAndSave: importAndSave,


        /* Storage information */

        getStorageSummary: getStorageSummary,

        getLocalStorageUsage: getLocalStorageUsage,


        /* Constants */

        limits: Object.freeze({

            maxProjectSize: MAX_PROJECT_SIZE,

            maxImageSize: MAX_IMAGE_SIZE,

            maxTotalImportedAssets: 50 * 1024 * 1024

        })

    };


    Object.freeze(STORAGE_API);

    window.PKStudioStorage = STORAGE_API;


    /* =====================================================
       SAVE PENDING CHANGES BEFORE PAGE EXIT
       ===================================================== */

    window.addEventListener("pagehide", function () {

        try {

            flushAutoSave();

        } catch (error) {

            console.error(
                "Unable to save project during page exit:",
                error
            );
        }

    });

})(window);
