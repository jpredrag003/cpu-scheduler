
"use strict";

import {
    loadTheme,
    saveTheme
} from "./storage.js";

let currentTheme = "dark";

export function getCurrentTheme() {
    return currentTheme;
}

export function setTheme(theme) {
    if (!["dark", "light"].includes(theme)) {
        return false;
    }

    currentTheme = theme;

    document.documentElement.dataset.theme = theme;

    const icon = document.getElementById("themeIcon");

    if (icon) {
        icon.textContent = theme === "dark" ? "☀️" : "🌙";
    }

    const button = document.getElementById("themeToggleBtn");

    if (button) {
        button.setAttribute(
            "aria-pressed",
            String(theme === "light")
        );
    }

    saveTheme(theme);

    return true;
}

export function toggleTheme() {
    const nextTheme =
        currentTheme === "dark" ? "light" : "dark";

    setTheme(nextTheme);

    return nextTheme;
}

export function initializeTheme() {
    const savedTheme = loadTheme();

    setTheme(savedTheme);
}
