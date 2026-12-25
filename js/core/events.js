
"use strict";

export function connectEvents(handlers) {
    const form = document.getElementById("processForm");

    if (form) {
        form.addEventListener("submit", event => {
            event.preventDefault();
            handlers.addProcess();
        });
    }

    const resetButton =
        document.getElementById("resetProcessesBtn");

    resetButton?.addEventListener("click", handlers.resetProcesses);

    const systemSelect =
        document.getElementById("systemType");

    systemSelect?.addEventListener(
        "change",
        handlers.settingsChanged
    );

    const algorithmSelect =
        document.getElementById("algorithmSelect");

    algorithmSelect?.addEventListener(
        "change",
        handlers.settingsChanged
    );

    const cpuInput =
        document.getElementById("cpuCountInput");

    cpuInput?.addEventListener(
        "change",
        handlers.settingsChanged
    );

    const quantumInput =
        document.getElementById("quantumInput");

    quantumInput?.addEventListener(
        "change",
        handlers.settingsChanged
    );

    const themeButton =
        document.getElementById("themeToggleBtn");

    themeButton?.addEventListener(
        "click",
        handlers.toggleTheme
    );

    const languageButton =
        document.getElementById("langToggleBtn");

    languageButton?.addEventListener(
        "click",
        handlers.toggleLanguage
    );
}
