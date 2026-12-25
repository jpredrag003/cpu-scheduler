
"use strict";

import {
    initializeApplication
} from "./app.js";

import {
    initializeLanguage
} from "./services/i18n.js";

import {
    loadLanguage
} from "./services/storage.js";

function startApplication() {
    initializeLanguage(loadLanguage());

    initializeApplication();
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        startApplication,
        { once: true }
    );
} else {
    startApplication();
}
