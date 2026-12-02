
/* =====================================================
   PREPAREKORA STUDIO
   CENTRAL DATA MODEL AND DEFAULT CONFIGURATION
   ===================================================== */

(function (window) {
    "use strict";

    const APP = {
        name: "PrepareKora Studio",
        brand: "preparekora",
        version: "1.0.0",
        schemaVersion: 1,

        languages: {
            default: "en",
            supported: ["en", "as"],
            queryParameter: "lang",
            font: {
                en: "Arial, Helvetica, sans-serif",
                as: "Jyotirupa, Arial, sans-serif",
                jyotirupaPath: "assets/fonts/Jyotirupa.ttf"
            }
        },

        password: {
            initial: "08092003",
            allowChange: true,
            overrideStorageKey: "pk_studio_password_override",
            warning: "This browser-based password is not secure authentication."
        },

        storage: {
            projectKey: "pk_studio_project_v1",
            settingsKey: "pk_studio_settings_v1",
            templatesKey: "pk_studio_templates_v1",
            languageKey: "pk_studio_language"
        },

        document: {
            size: "A4",
            width: 210,
            height: 297,
            unit: "mm",
            orientation: "portrait"
        }
    };


    /* =====================================================
       TRANSLATIONS
       ===================================================== */

    const TRANSLATIONS = {

        en: {

            "gate.title": "Workspace Access",
            "gate.description": "Enter your password to access PrepareKora Studio.",
            "gate.passwordLabel": "Password",
            "gate.passwordPlaceholder": "Enter your password",
            "gate.submit": "Enter Workspace",

            "common.language": "Language Mode",
            "common.breadcrumb": "PREPAREKORA / STUDIO",
            "common.save": "Save Project",
            "common.export": "Export PDF",

            "header.lock": "Lock Workspace",

            "nav.workspace": "WORKSPACE",
            "nav.dashboard": "Dashboard",
            "nav.content": "Question Input",
            "nav.pages": "Page Manager",
            "nav.design": "Design Settings",
            "nav.templates": "Templates",
            "nav.preview": "Live Preview",
            "nav.settings": "Settings",
            "nav.subtitle": "MCQ Paper Generator",

            "dashboard.heading": "Document Overview",
            "dashboard.description": "Manage your question paper, pages and design from one workspace.",
            "dashboard.questions": "Total Questions",
            "dashboard.subjects": "Subjects",
            "dashboard.pages": "Generated Pages",
            "dashboard.quickActions": "Quick Actions",
            "dashboard.addQuestions": "Bulk Question Input",
            "dashboard.addQuestionsDesc": "Paste a complete MCQ set.",
            "dashboard.managePages": "Manage Pages",
            "dashboard.managePagesDesc": "Configure page visibility and content.",
            "dashboard.customize": "Customize Design",
            "dashboard.customizeDesc": "Change colors, fonts and spacing.",
            "dashboard.openPreview": "Open Preview",
            "dashboard.openPreviewDesc": "Check your generated A4 document.",
            "dashboard.documentStatus": "Document Status",
            "dashboard.emptyStatus": "Document not yet generated.",

            "content.heading": "Bulk Question Input",
            "content.description": "Paste hundreds of MCQs together. Questions will be detected and processed automatically.",
            "content.subject": "Select Subject",
            "content.bulkLabel": "Paste Your Complete Question Set",
            "content.bulkPlaceholder": "1: Write your question here\n\nA. First option\nB. Second option\nC. Third option\nD. Fourth option\n\nAnswer: B\n\n2: Write the next question here",
            "content.formatHelp": "Use numbered questions, options A-D and Answer. The next numbered question starts a new MCQ. No separator required.",
            "content.process": "Process Questions",
            "content.clear": "Clear Input",
            "content.parsedHeading": "Processed Questions",

            "pages.heading": "Page Manager",
            "pages.description": "Manage page order, content and visibility.",
            "pages.sequence": "Document Sequence",
            "pages.dragHint": "Configure page order",
            "pages.fieldSettings": "Page Field Settings",
            "pages.choosePage": "Select Page",

            "design.heading": "Design Settings",
            "design.description": "Customize each page independently or apply global document styles.",
            "design.selectPage": "Select Page to Customize",
            "design.colors": "Page Colors",
            "design.typography": "Typography",
            "design.spacing": "Margins and Spacing",
            "design.background": "Background Settings",
            "design.visibility": "Field Visibility",

            "templates.heading": "Color Templates",
            "templates.description": "Choose a built-in theme or create your own.",
            "templates.customHeading": "Create Custom Template",
            "templates.name": "Template Name",
            "templates.placeholder": "My custom template",
            "templates.save": "Save Custom Template",

            "preview.heading": "Live A4 Preview",
            "preview.description": "Review your generated document before export.",
            "preview.choosePage": "Page",
            "preview.refresh": "Refresh Preview",
            "preview.download": "Export A4 PDF",

            "settings.heading": "Workspace Settings",
            "settings.description": "Manage language, access and document preferences.",
            "settings.security": "Workspace Password",
            "settings.newPassword": "New Password",
            "settings.confirmPassword": "Confirm New Password",
            "settings.updatePassword": "Update Password",
            "settings.passwordWarning": "Browser-based password settings are not server-secured.",
            "settings.language": "Language Settings",
            "settings.defaultLanguage": "Default Application Language",
            "settings.answerKey": "Answer Key Settings",
            "settings.answerMode": "Answer Display Mode",
            "settings.separate": "Separate Answer Key",
            "settings.inline": "Answers Below Questions",
            "settings.both": "Both",
            "settings.hidden": "Do Not Print Answers",
            "settings.toc": "Table of Contents",
            "settings.tocMode": "Page Number Calculation",
            "settings.automatic": "Automatic",
            "settings.manual": "Manual",
            "settings.override": "Automatic with Manual Override",
            "settings.projectData": "Project Data",
            "settings.projectDataDescription": "Export your project for backup or import a previously saved project.",
            "settings.exportProject": "Export Project",
            "settings.importProject": "Import Project",

            "messages.loginRequired": "Enter your password.",
            "messages.invalidPassword": "Incorrect password. Please try again.",
            "messages.loginSuccess": "Access granted.",
            "messages.passwordUpdated": "Workspace password updated.",
            "messages.passwordMismatch": "Passwords do not match.",
            "messages.passwordEmpty": "Enter a new password.",
            "messages.saved": "Project saved successfully.",
            "messages.exported": "Project exported successfully.",
            "messages.imported": "Project imported successfully.",
            "messages.invalidProject": "Invalid project file.",
            "messages.invalidQuestions": "Please correct the question format.",
            "messages.noQuestions": "No questions found.",
            "messages.confirmClear": "Clear the bulk question input?",
            "messages.languageChanged": "Language updated.",
            "messages.working": "Processing...",
            "messages.loading": "Loading...",
            "messages.error": "Something went wrong."
        },


        as: {

            "gate.title": "ৱাৰ্কস্পেচত প্ৰৱেশ",
            "gate.description": "PrepareKora Studio ব্যৱহাৰ কৰিবলৈ পাছৱৰ্ড দিয়ক।",
            "gate.passwordLabel": "পাছৱৰ্ড",
            "gate.passwordPlaceholder": "আপোনাৰ পাছৱৰ্ড দিয়ক",
            "gate.submit": "ৱাৰ্কস্পেচত প্ৰৱেশ কৰক",

            "common.language": "ভাষা নিৰ্বাচন",
            "common.breadcrumb": "PREPAREKORA / STUDIO",
            "common.save": "প্ৰজেক্ট সংৰক্ষণ",
            "common.export": "PDF এক্সপ'ৰ্ট",

            "header.lock": "ৱাৰ্কস্পেচ লক কৰক",

            "nav.workspace": "ৱাৰ্কস্পেচ",
            "nav.dashboard": "ডেশ্বব'ৰ্ড",
            "nav.content": "প্ৰশ্ন প্ৰৱেশ",
            "nav.pages": "পৃষ্ঠা ব্যৱস্থাপনা",
            "nav.design": "ডিজাইন ছেটিংছ",
            "nav.templates": "টেমপ্লেট",
            "nav.preview": "লাইভ প্ৰিভিউ",
            "nav.settings": "ছেটিংছ",
            "nav.subtitle": "MCQ প্ৰশ্নকাকত নিৰ্মাতা",

            "dashboard.heading": "নথিৰ আভাস",
            "dashboard.description": "এটা ৱাৰ্কস্পেচৰ পৰা প্ৰশ্নকাকত, পৃষ্ঠা আৰু ডিজাইন পৰিচালনা কৰক।",
            "dashboard.questions": "মুঠ প্ৰশ্ন",
            "dashboard.subjects": "বিষয়",
            "dashboard.pages": "সৃষ্টি কৰা পৃষ্ঠা",
            "dashboard.quickActions": "দ্ৰুত কাৰ্যসমূহ",
            "dashboard.addQuestions": "একেলগে প্ৰশ্ন প্ৰৱেশ",
            "dashboard.addQuestionsDesc": "সম্পূৰ্ণ MCQ ছেট পেষ্ট কৰক।",
            "dashboard.managePages": "পৃষ্ঠা পৰিচালনা",
            "dashboard.managePagesDesc": "পৃষ্ঠা দেখুওৱা আৰু বিষয়বস্তু নিয়ন্ত্ৰণ কৰক।",
            "dashboard.customize": "ডিজাইন সজাওক",
            "dashboard.customizeDesc": "ৰং, ফণ্ট আৰু ব্যৱধান সলনি কৰক।",
            "dashboard.openPreview": "প্ৰিভিউ চাওক",
            "dashboard.openPreviewDesc": "A4 নথিখন পৰীক্ষা কৰক।",
            "dashboard.documentStatus": "নথিৰ অৱস্থা",
            "dashboard.emptyStatus": "এতিয়ালৈকে কোনো নথি সৃষ্টি কৰা হোৱা নাই।",

            "content.heading": "একেলগে প্ৰশ্ন প্ৰৱেশ",
            "content.description": "এবাৰতে বহুতো MCQ পেষ্ট কৰক। প্ৰশ্নসমূহ স্বয়ংক্ৰিয়ভাৱে চিনাক্ত আৰু প্ৰক্ৰিয়াকৰণ কৰা হ'ব।",
            "content.subject": "বিষয় নিৰ্বাচন কৰক",
            "content.bulkLabel": "সম্পূৰ্ণ প্ৰশ্নৰ ছেট পেষ্ট কৰক",
            "content.bulkPlaceholder": "1: ইয়াত প্ৰশ্ন লিখক\n\nA. প্ৰথম বিকল্প\nB. দ্বিতীয় বিকল্প\nC. তৃতীয় বিকল্প\nD. চতুৰ্থ বিকল্প\n\nAnswer: B\n\n2: পৰৱৰ্তী প্ৰশ্ন লিখক",
            "content.formatHelp": "ক্ৰমিক নম্বৰ, A-D বিকল্প আৰু Answer ব্যৱহাৰ কৰক। পৰৱৰ্তী নম্বৰযুক্ত প্ৰশ্নই নতুন MCQ আৰম্ভ কৰিব। কোনো পৃথক চিহ্নৰ প্ৰয়োজন নাই।",
            "content.process": "প্ৰশ্নসমূহ প্ৰক্ৰিয়াকৰণ কৰক",
            "content.clear": "ইনপুট মচক",
            "content.parsedHeading": "প্ৰক্ৰিয়াকৰণ কৰা প্ৰশ্নসমূহ",

            "pages.heading": "পৃষ্ঠা ব্যৱস্থাপনা",
            "pages.description": "পৃষ্ঠাৰ ক্ৰম, বিষয়বস্তু আৰু দৃশ্যমানতা নিয়ন্ত্ৰণ কৰক।",
            "pages.sequence": "নথিৰ ক্ৰম",
            "pages.dragHint": "পৃষ্ঠাৰ ক্ৰম নিৰ্ধাৰণ কৰক",
            "pages.fieldSettings": "পৃষ্ঠা ফিল্ডৰ ছেটিংছ",
            "pages.choosePage": "পৃষ্ঠা নিৰ্বাচন কৰক",

            "design.heading": "ডিজাইন ছেটিংছ",
            "design.description": "প্ৰতিটো পৃষ্ঠা পৃথকে সজাওক অথবা সম্পূৰ্ণ নথিৰ ডিজাইন সলনি কৰক।",
            "design.selectPage": "সজাবলৈ পৃষ্ঠা নিৰ্বাচন কৰক",
            "design.colors": "পৃষ্ঠাৰ ৰং",
            "design.typography": "টাইপোগ্ৰাফী",
            "design.spacing": "মাৰ্জিন আৰু ব্যৱধান",
            "design.background": "পটভূমিৰ ছেটিংছ",
            "design.visibility": "ফিল্ডৰ দৃশ্যমানতা",

            "templates.heading": "ৰঙৰ টেমপ্লেট",
            "templates.description": "এটা প্ৰস্তুত থীম বাছক অথবা নিজৰ টেমপ্লেট বনাওক।",
            "templates.customHeading": "নিজৰ টেমপ্লেট সৃষ্টি কৰক",
            "templates.name": "টেমপ্লেটৰ নাম",
            "templates.placeholder": "মোৰ নিজৰ টেমপ্লেট",
            "templates.save": "কাষ্টম টেমপ্লেট সংৰক্ষণ",

            "preview.heading": "A4 লাইভ প্ৰিভিউ",
            "preview.description": "PDF এক্সপ'ৰ্ট কৰাৰ আগতে নথিখন পৰীক্ষা কৰক।",
            "preview.choosePage": "পৃষ্ঠা",
            "preview.refresh": "প্ৰিভিউ সতেজ কৰক",
            "preview.download": "A4 PDF এক্সপ'ৰ্ট",

            "settings.heading": "ৱাৰ্কস্পেচ ছেটিংছ",
            "settings.description": "ভাষা, প্ৰৱেশাধিকাৰ আৰু নথিৰ পছন্দসমূহ পৰিচালনা কৰক।",
            "settings.security": "ৱাৰ্কস্পেচ পাছৱৰ্ড",
            "settings.newPassword": "নতুন পাছৱৰ্ড",
            "settings.confirmPassword": "নতুন পাছৱৰ্ড নিশ্চিত কৰক",
            "settings.updatePassword": "পাছৱৰ্ড আপডেট কৰক",
            "settings.passwordWarning": "ব্ৰাউজাৰত সংৰক্ষিত পাছৱৰ্ড ছাৰ্ভাৰ-সুৰক্ষিত নহয়।",
            "settings.language": "ভাষাৰ ছেটিংছ",
            "settings.defaultLanguage": "এপ্লিকেচনৰ ডিফল্ট ভাষা",
            "settings.answerKey": "উত্তৰসূচীৰ ছেটিংছ",
            "settings.answerMode": "উত্তৰ প্ৰদৰ্শনৰ পদ্ধতি",
            "settings.separate": "পৃথক উত্তৰসূচী",
            "settings.inline": "প্ৰশ্নৰ তলত উত্তৰ",
            "settings.both": "দুয়োটাই",
            "settings.hidden": "উত্তৰ প্ৰিন্ট নকৰিব",
            "settings.toc": "সূচীপত্ৰ",
            "settings.tocMode": "পৃষ্ঠা নম্বৰ গণনা",
            "settings.automatic": "স্বয়ংক্ৰিয়",
            "settings.manual": "হাতেৰে",
            "settings.override": "স্বয়ংক্ৰিয় আৰু হাতেৰে সলনি কৰাৰ সুবিধা",
            "settings.projectData": "প্ৰজেক্টৰ ডাটা",
            "settings.projectDataDescription": "বেকআপৰ বাবে প্ৰজেক্ট এক্সপ'ৰ্ট কৰক অথবা আগৰ প্ৰজেক্ট আমদানি কৰক।",
            "settings.exportProject": "প্ৰজেক্ট এক্সপ'ৰ্ট",
            "settings.importProject": "প্ৰজেক্ট আমদানি",

            "messages.loginRequired": "আপোনাৰ পাছৱৰ্ড দিয়ক।",
            "messages.invalidPassword": "ভুল পাছৱৰ্ড। পুনৰ চেষ্টা কৰক।",
            "messages.loginSuccess": "প্ৰৱেশৰ অনুমতি দিয়া হৈছে।",
            "messages.passwordUpdated": "ৱাৰ্কস্পেচৰ পাছৱৰ্ড আপডেট কৰা হৈছে।",
            "messages.passwordMismatch": "দুয়োটা পাছৱৰ্ড একে নহয়।",
            "messages.passwordEmpty": "নতুন পাছৱৰ্ড দিয়ক।",
            "messages.saved": "প্ৰজেক্ট সফলভাৱে সংৰক্ষণ কৰা হৈছে।",
            "messages.exported": "প্ৰজেক্ট সফলভাৱে এক্সপ'ৰ্ট কৰা হৈছে।",
            "messages.imported": "প্ৰজেক্ট সফলভাৱে আমদানি কৰা হৈছে।",
            "messages.invalidProject": "অবৈধ প্ৰজেক্ট ফাইল।",
            "messages.invalidQuestions": "অনুগ্ৰহ কৰি প্ৰশ্নৰ ফৰ্মেট সংশোধন কৰক।",
            "messages.noQuestions": "কোনো প্ৰশ্ন পোৱা নগ'ল।",
            "messages.confirmClear": "একেলগে দিয়া প্ৰশ্নসমূহ মচি পেলাবনে?",
            "messages.languageChanged": "ভাষা আপডেট কৰা হৈছে।",
            "messages.working": "প্ৰক্ৰিয়াকৰণ চলি আছে...",
            "messages.loading": "লোড হৈ আছে...",
            "messages.error": "কিবা এটা সমস্যা হৈছে।"
        }

    };


    /* =====================================================
       FIELD FACTORY
       ===================================================== */

    function createField(value = "", visible = true, type = "text") {
        return {
            value: value,
            visible: visible,
            type: type,
            style: {}
        };
    }


    /* =====================================================
       DEFAULT SUBJECTS
       ===================================================== */

    function createDefaultSubjects() {

        const names = [
            "Computer Knowledge",
            "English",
            "General Knowledge",
            "History",
            "Logical Reasoning",
            "Mathematics"
        ];

        return names.map(function (name, index) {

            return {
                id: "subject-" + (index + 1),
                name: name,
                enabled: true,
                order: index + 1,
                questions: [],
                divider: {
                    enabled: true,
                    fields: {
                        brand: createField("preparekora.in", true),
                        label: createField("TEST", true),
                        subjectName: createField(name, true)
                    }
                },
                toc: {
                    visible: true,
                    manualPageNumber: null
                }
            };

        });
    }


    /* =====================================================
       PAGE STYLE DEFAULTS
       ===================================================== */

    function createPageStyle(type = "standard") {

        const styles = {

            cover: {
                background: {
                    type: "gradient",
                    value: "linear-gradient(145deg, #ffffff, #eaf2ed)",
                    imageAssetId: null,
                    fit: "cover",
                    position: "center",
                    fadeTop: true,
                    fadeBottom: true,
                    fadeStrength: 30
                },
                margins: {
                    top: 25.4,
                    bottom: 25.4,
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
                    titleSize: 76,
                    subtitleSize: 14,
                    fontFamily: "Arial",
                    lineHeight: 1.3,
                    textAlign: "center"
                },
                colors: {
                    primary: "#174b38",
                    secondary: "#103729",
                    background: "#ffffff",
                    text: "#202820",
                    border: "#d9dfda",
                    accent: "#eaf2ed"
                }
            },

            introduction: {
                background: {
                    type: "gradient",
                    value: "linear-gradient(145deg, #ffffff, #f3f8f4)",
                    imageAssetId: null
                },
                margins: {
                    top: 25.4,
                    bottom: 25.4,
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
                    titleSize: 57,
                    subtitleSize: 15,
                    fontFamily: "Arial",
                    lineHeight: 1.5
                },
                colors: {
                    primary: "#174b38",
                    secondary: "#103729",
                    background: "#ffffff",
                    text: "#202820",
                    border: "#d9dfda",
                    accent: "#eaf2ed"
                }
            },

            standard: {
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
                    bodySize: 11,
                    fontFamily: "Arial",
                    lineHeight: 1.6
                },
                colors: {
                    primary: "#174b38",
                    secondary: "#103729",
                    background: "#ffffff",
                    text: "#292d2a",
                    border: "#d9dfda",
                    accent: "#eaf2ed"
                }
            },

            subject: {
                background: {
                    type: "gradient",
                    value: "linear-gradient(135deg, #ffffff 0%, #e5eee7 30%, #477b5d 70%, #174b38 100%)",
                    imageAssetId: null
                },
                margins: {
                    top: 25.4,
                    bottom: 25.4,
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
                    titleSize: 38,
                    labelSize: 11,
                    fontFamily: "Arial",
                    textAlign: "center"
                },
                colors: {
                    primary: "#174b38",
                    secondary: "#103729",
                    background: "#ffffff",
                    text: "#ffffff",
                    border: "#d9dfda",
                    accent: "#eaf2ed"
                }
            },

            questions: {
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
                    titleSize: 12,
                    questionSize: 10.5,
                    optionSize: 9.5,
                    answerSize: 9,
                    fontFamily: "Arial",
                    lineHeight: 1.4
                },
                colors: {
                    primary: "#174b38",
                    secondary: "#103729",
                    background: "#ffffff",
                    text: "#202820",
                    border: "#d9dfda",
                    accent: "#eaf2ed"
                }
            }

        };

        return JSON.parse(
            JSON.stringify(styles[type] || styles.standard)
        );
    }


    /* =====================================================
       DEFAULT PAGE DEFINITIONS
       ===================================================== */

    function createDefaultPages() {

        return [

            /* FRONT COVER */

            {
                id: "front-cover",
                type: "cover",
                title: "Main / Front Cover",
                enabled: true,
                order: 1,

                fields: {
                    brand: createField("preparekora.in"),
                    edition: createField("EXAM PRACTICE EDITION"),
                    topText: createField("For All Competitive Examinations of Assam"),
                    title: createField("2000+ MCQs"),
                    grade: createField("Grade-III and Grade-IV"),
                    subjectHeading: createField(""),
                    subjects: createField([], true, "collection"),
                    image: createField(null, false, "image"),
                    imageBadge: createField("PDF"),
                    imageEdition: createField("Edition: Exam Practice"),
                    footer: createField("Excel in Assam Government Exams with Essential MCQs!")
                },

                style: createPageStyle("cover")
            },


            /* INTRODUCTION */

            {
                id: "introduction",
                type: "introduction",
                title: "Introduction",
                enabled: true,
                order: 2,

                fields: {
                    brand: createField("preparekora.in"),
                    edition: createField("ASSAM COMPETITIVE EXAM PREPARATION"),
                    title: createField("MOCK TEST"),
                    subtitle: createField("Grade-III and Grade-IV Examinations"),
                    subjectHeading: createField(""),
                    subjects: createField([], true, "collection"),
                    languageAssamese: createField("অসমীয়া"),
                    languageEnglish: createField("English"),
                    languageNote: createField("Prepare smarter, not harder. Build your confidence with PrepareKora."),
                    buttonText: createField("YOUR PREPARATION STARTS HERE")
                },

                style: createPageStyle("introduction")
            },


            /* DISCLAIMER */

            {
                id: "disclaimer",
                type: "disclaimer",
                title: "Disclaimer",
                enabled: true,
                order: 3,

                fields: {
                    heading: createField("DISCLAIMER"),

                    introduction: createField(
                        "PrepareKora provides educational materials, practice questions and study resources for general knowledge and competitive examination preparation. All content is intended for informational and educational purposes only."
                    ),

                    paragraphs: createField([
                        {
                            id: "disclaimer-1",
                            value: "We make reasonable efforts to ensure the accuracy and relevance of the information provided. However, errors, omissions or outdated information may occur. Users are encouraged to verify important information through official sources before relying on it.",
                            visible: true
                        },
                        {
                            id: "disclaimer-2",
                            value: "The questions and materials are provided for practice purposes only. PrepareKora does not guarantee that any question will appear in an actual examination or that using these resources will result in qualification or selection.",
                            visible: true
                        },
                        {
                            id: "disclaimer-3",
                            value: "PrepareKora is an independent educational platform and is not officially affiliated with any government department or examination authority.",
                            visible: true
                        }
                    ], true, "paragraphs")
                },

                style: createPageStyle("standard")
            },


            /* COPYRIGHT */

            {
                id: "copyright",
                type: "copyright",
                title: "Copyright",
                enabled: true,
                order: 4,

                fields: {
                    heading: createField("COPYRIGHT"),

                    copyrightNotice: createField(
                        "© 2026 PrepareKora. All rights reserved."
                    ),

                    paragraphs: createField([], false, "paragraphs"),

                    owner: createField("PrepareKora"),

                    additionalNotice: createField("", false)
                },

                style: createPageStyle("standard")
            },


            /* TABLE OF CONTENTS */

            {
                id: "contents",
                type: "toc",
                title: "Table of Contents",
                enabled: true,
                order: 5,

                fields: {
                    heading: createField("CONTENTS"),
                    topicHeading: createField("Topics"),
                    pageHeading: createField("Page No."),
                    rows: createField([], true, "collection"),
                    introductionPage: createField(false, false, "boolean"),
                    answerKeyPage: createField(true, true, "boolean")
                },

                style: createPageStyle("standard")
            }

        ];
    }


    /* =====================================================
       QUESTION FORMAT CONFIGURATION
       ===================================================== */

    const QUESTION_CONFIG = {

        inputMode: "bulk",

        format: {
            questionPattern: "^\\s*(\\d+)\\s*[:.)-]\\s*(.+)$",
            optionPattern: "^\\s*([A-Da-d])\\s*[.)-]\\s*(.+)$",
            answerPattern: "^\\s*(?:Answer|Ans|Correct Answer)\\s*[:：-]\\s*([A-Da-d])\\s*$",

            expectedOptions: 4,
            requiredAnswer: true,
            allowBlankLines: true,
            separatorRequired: false
        },

        validation: {
            requireQuestionText: true,
            requireFourOptions: true,
            requireCorrectAnswer: true,
            rejectDuplicateOptionLabels: true
        },

        numbering: {
            start: 1,
            mode: "continuous"
        },

        pagination: {
            questionsPerPage: 10,
            columns: 2,
            rowsPerColumn: 5,
            preventQuestionSplit: true
        },

        importedText: "",

        parsedQuestions: [],
        validationErrors: [],
        lastProcessedAt: null
    };


    /* =====================================================
       DEFAULT APPLICATION SETTINGS
       ===================================================== */

    const DEFAULT_SETTINGS = {

        language: {
            active: "en",
            default: "en",
            available: ["en", "as"],
            useJyotirupaForAssamese: true
        },

        paper: {
            size: "A4",
            orientation: "portrait",
            unit: "mm"
        },

        answerKey: {
            mode: "separate"
        },

        toc: {
            mode: "automatic",
            allowManualOverride: true,
            includeSubjectDividers: true,
            includeAnswerKey: true
        },

        pagination: {
            questionsPerPage: 10,
            columns: 2,
            rowsPerColumn: 5,
            numbering: "continuous"
        },

        output: {
            includeBlankPages: false,
            includeBackgroundGraphics: true,
            exportFormat: "pdf"
        }
    };


    /* =====================================================
       ASSET CONFIGURATION
       ===================================================== */

    const DEFAULT_ASSETS = {

        coverImage: null,
        additionalImages: [],

        fonts: {
            english: {
                family: "Arial",
                path: null
            },

            assamese: {
                family: "Jyotirupa",
                path: "assets/fonts/Jyotirupa.ttf",
                format: "ttf"
            }
        }
    };


    /* =====================================================
       PROJECT FACTORY
       ===================================================== */

    function createDefaultProject() {

        return {

            metadata: {
                projectId: "preparekora-project",
                projectName: "PrepareKora MCQ Question Paper",
                version: APP.version,
                schemaVersion: APP.schemaVersion,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            },

            project: {
                name: "PrepareKora",
                documentTitle: "MCQ Question Paper",
                edition: "Exam Practice Edition"
            },

            pages: createDefaultPages(),

            subjects: createDefaultSubjects(),

            questions: {
                mode: "bulk",
                sourceText: {},
                parsed: []
            },

            settings: JSON.parse(
                JSON.stringify(DEFAULT_SETTINGS)
            ),

            questionConfig: JSON.parse(
                JSON.stringify(QUESTION_CONFIG)
            ),

            assets: JSON.parse(
                JSON.stringify(DEFAULT_ASSETS)
            ),

            globalStyle: {
                templateId: "forest",
                pageBackground: "#ffffff",
                primaryColor: "#174b38",
                secondaryColor: "#103729",
                textColor: "#202820",
                borderColor: "#d9dfda",
                accentColor: "#eaf2ed"
            },

            templates: {
                active: "forest",
                custom: []
            }

        };
    }


    /* =====================================================
       DEFAULT DOCUMENT ORDER
       ===================================================== */

    const DEFAULT_DOCUMENT_ORDER = [
        "front-cover",
        "introduction",
        "disclaimer",
        "copyright",
        "contents",
        "subject-dividers",
        "question-pages",
        "answer-key"
    ];


    /* =====================================================
       TRANSLATION HELPER
       ===================================================== */

    function translate(key, language = "en") {

        const selected = TRANSLATIONS[language] ||
                         TRANSLATIONS.en;

        return selected[key] ||
               TRANSLATIONS.en[key] ||
               key;
    }


    /* =====================================================
       SAFE PROJECT CLONING
       ===================================================== */

    function cloneDefaultProject() {

        return JSON.parse(
            JSON.stringify(createDefaultProject())
        );
    }


    /* =====================================================
       PUBLIC DATA API
       ===================================================== */

    const PUBLIC_DATA = {

        APP: APP,

        TRANSLATIONS: TRANSLATIONS,

        SUBJECT_DEFAULTS: [
            "Computer Knowledge",
            "English",
            "General Knowledge",
            "History",
            "Logical Reasoning",
            "Mathematics"
        ],

        DEFAULT_SETTINGS: DEFAULT_SETTINGS,

        DEFAULT_DOCUMENT_ORDER: DEFAULT_DOCUMENT_ORDER,

        QUESTION_CONFIG: QUESTION_CONFIG,

        createField: createField,

        createPageStyle: createPageStyle,

        createDefaultPages: createDefaultPages,

        createDefaultSubjects: createDefaultSubjects,

        createDefaultProject: createDefaultProject,

        cloneDefaultProject: cloneDefaultProject,

        translate: translate

    };


    /* Prevent accidental replacement of the main API */

    Object.freeze(PUBLIC_DATA);

    window.PKStudioData = PUBLIC_DATA;

})(window);
