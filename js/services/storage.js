
"use strict";

const STORAGE_KEYS = {
    theme: "cpuSimulatorTheme",
    language: "cpuSimulatorLanguage"
};

export function saveTheme(theme) {
    if (!["dark", "light"].includes(theme)) return;

    try {
        localStorage.setItem(STORAGE_KEYS.theme, theme);
    } catch (error) {
        console.warn("Theme could not be saved.", error);
    }
}

export function loadTheme() {
    try {
        const theme = localStorage.getItem(STORAGE_KEYS.theme);

        return ["dark", "light"].includes(theme)
            ? theme
            : "dark";
    } catch (_) {
        return "dark";
    }
}

export function saveLanguage(language) {
    if (!["sr", "en"].includes(language)) return;

    try {
        localStorage.setItem(STORAGE_KEYS.language, language);
    } catch (error) {
        console.warn("Language could not be saved.", error);
    }
}

export function loadLanguage() {
    try {
        const language = localStorage.getItem(STORAGE_KEYS.language);

        return ["sr", "en"].includes(language)
            ? language
            : "sr";
    } catch (_) {
        return "sr";
    }
}
