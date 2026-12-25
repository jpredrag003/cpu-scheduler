
"use strict";

import {
    state,
    createProcessId,
    addProcessToState,
    removeProcessFromState,
    clearProcesses,
    setLastSimulation
} from "./core/state.js";

import {
    settings,
    updateSettings
} from "./core/settings.js";

import {
    connectEvents
} from "./core/events.js";

import {
    simulateProcesses
} from "./scheduler/scheduler.js";

import {
    renderTable
} from "./rendering/table.js";

import {
    renderGantt,
    setZoom
} from "./rendering/gantt.js";

import {
    renderSummary
} from "./rendering/summary.js";

import {
    renderCalculations
} from "./rendering/calculations.js";

import {
    getProcessColor
} from "./utils/colors.js";

import {
    getTranslation,
    applyTranslations,
    toggleLanguage
} from "./services/i18n.js";

import {
    validateProcessInput,
    validateSettingsInput,
    clearAllErrors
} from "./services/validation.js";

import {
    initializeTheme,
    toggleTheme
} from "./services/theme.js";

import {
    saveLanguage
} from "./services/storage.js";

import { $ } from "./utils/helpers.js";

let initialized = false;

/* =========================================
   GLOBAL NOTIFICATIONS
   ========================================= */

function notify(message) {
    const status = $("statusMessage");

    if (status) {
        status.textContent = message;
    }
}

/* =========================================
   GLOBAL ERROR
   ========================================= */

function showGlobalError(message) {
    const error = $("errorMessage");

    if (!error) return;

    error.textContent = message;
    error.hidden = false;

    error.setAttribute("role", "alert");
}

function clearGlobalError() {
    const error = $("errorMessage");

    if (!error) return;

    error.textContent = "";
    error.hidden = true;
}

/* =========================================
   HIDE SIMULATION RESULTS
   ========================================= */

function hideResults() {
    [
        "summarySection",
        "ganttSection",
        "calcSection"
    ].forEach(id => {
        const element = $(id);

        if (element) {
            element.hidden = true;
        }
    });
}

/* =========================================
   SETTINGS VALIDATION
   ========================================= */

function readSettings() {
    const validated = validateSettingsInput();

    if (!validated) {
        showGlobalError(
            getTranslation("simulationWarning")
        );

        return false;
    }

    updateSettings(validated);

    return true;
}

/* =========================================
   EMPTY STATE
   ========================================= */

function renderEmptyState() {
    const emptyState = $("emptyState");
    const tableRegion = document.querySelector(
        ".table-responsive"
    );

    const hasProcesses = state.processes.length > 0;

    if (emptyState) {
        emptyState.hidden = hasProcesses;
    }

    if (tableRegion) {
        tableRegion.hidden = !hasProcesses;
    }
}

/* =========================================
   UPDATE ALGORITHM DESCRIPTION
   ========================================= */

function updateDescription() {
    const algorithm = $("algorithmSelect")?.value;
    const system = $("systemType")?.value;

    const systemDescriptions = {
        SINGLE: "sysSingle",
        SMP: "sysSmp",
        ASYMMETRIC: "sysAsym"
    };

    const algorithmDescriptions = {
        FCFS: "descFcfs",
        SJF: "descSjf",
        RR: "descRr",
        RMS: "descRms",
        EDF: "descEdf"
    };

    const description = $("algoDesc");

    if (!description) return;

    description.textContent =
        getTranslation(systemDescriptions[system]) +
        getTranslation(algorithmDescriptions[algorithm]);

    if (["RMS", "EDF"].includes(algorithm)) {
        description.textContent +=
            " Simulator trenutno obrađuje jednokratne poslove, " +
            "bez periodičnog ponavljanja zadataka.";
    }
}

/* =========================================
   UPDATE FIELD VISIBILITY
   ========================================= */

function updateVisibility() {
    const system = $("systemType")?.value;
    const algorithm = $("algorithmSelect")?.value;

    const cpuGroup = $("cpuCountGroup");
    const quantumGroup = $("quantumGroup");
    const periodGroup = $("periodGroup");
    const deadlineGroup = $("deadlineGroup");

    if (cpuGroup) {
        cpuGroup.hidden = system === "SINGLE";
    }

    if (quantumGroup) {
        quantumGroup.hidden = algorithm !== "RR";
    }

    const realtime = ["EDF", "RMS"].includes(algorithm);

    if (periodGroup) {
        periodGroup.hidden = !realtime;
    }

    if (deadlineGroup) {
        deadlineGroup.hidden = !realtime;
    }

    [
        "thPeriod",
        "thDeadline",
        "thRealTimeStatus"
    ].forEach(id => {
        const element = $(id);

        if (element) {
            element.hidden = !realtime;
        }
    });

    updateDescription();
}


/* =========================================
   SIMULATE AND RENDER
   ========================================= */

function simulateAndRender() {
    clearGlobalError();

    renderEmptyState();

    /* NEMA PROCESA */

    if (state.processes.length === 0) {
        renderTable(
            [],
            settings.algorithm,
            deleteProcess
        );

        hideResults();

        setLastSimulation(null);

        return;
    }

    /* VALIDACIJA PODEŠAVANJA */

    if (!readSettings()) {
        hideResults();
        setLastSimulation(null);
        return;
    }

    let output;

    /* POKRETANJE SIMULACIJE */

    try {
        output = simulateProcesses(
            state.processes,
            settings
        );

    } catch (error) {
        console.error(
            "Simulation error:",
            error
        );

        showGlobalError(
            getTranslation("simulationWarning")
        );

        hideResults();
        setLastSimulation(null);

        return;
    }

    /* PROVERA REZULTATA */

    if (!output || output.error) {
        showGlobalError(
            getTranslation("simulationWarning")
        );

        hideResults();
        setLastSimulation(null);

        return;
    }

    /* ČUVANJE REZULTATA */

    setLastSimulation(output);

    /* TABELA */

    renderTable(
        output.results,
        settings.algorithm,
        deleteProcess
    );

    /* STATISTIKA */

    renderSummary(
        output.results
    );

    /* RAČUNICA */

    renderCalculations(
        output.results,
        output.steps
    );

    /* GANTT */

    renderGantt(
        output.timelines,
        handleZoomChange
    );

    /* PRIKAZ REZULTATA */

    const sections = [
        "summarySection",
        "calcSection",
        "ganttSection"
    ];

    sections.forEach(id => {
        const element = $(id);

        if (element) {
            element.hidden = false;
        }
    });

    renderEmptyState();

    clearGlobalError();
}

/* =========================================
   ADD PROCESS
   ========================================= */

function addProcess() {
    clearAllErrors();
    clearGlobalError();

    const values = validateProcessInput();

    if (!values) {
        showGlobalError(
            getTranslation("simulationWarning")
        );

        return;
    }

    const process = {
        id: createProcessId(),
        ...values
    };

    /* DODAVANJE U STATE */

    addProcessToState(process);

    getProcessColor(process.id);

    /* RESETOVANJE POLJA */

    const defaults = {
        arrivalTime: "0",
        burstTime: "5",
        periodInput: "10",
        deadlineInput: "10"
    };

    Object.entries(defaults).forEach(
        ([id, value]) => {
            const input = $(id);

            if (input) {
                input.value = value;
            }
        }
    );

    notify(
        `${process.id}: ${getTranslation("processAdded")}`
    );

    simulateAndRender();
}

/* =========================================
   DELETE PROCESS
   ========================================= */

function deleteProcess(id) {
    clearGlobalError();

    const removed = removeProcessFromState(id);

    if (!removed) return;

    notify(
        `${id}: ${getTranslation("processDeleted")}`
    );

    simulateAndRender();
}

/* =========================================
   RESET PROCESSES
   ========================================= */

function resetProcesses() {
    const confirmed = window.confirm(
        "Da li ste sigurni da želite da obrišete sve procese?"
    );

    if (!confirmed) return;

    clearProcesses();

    clearGlobalError();

    notify(
        getTranslation("resetDone")
    );

    simulateAndRender();
}

/* =========================================
   GANTT ZOOM
   ========================================= */

function handleZoomChange(value) {
    setZoom(value);

    const lastSimulation = state.lastSimulation;

    if (!lastSimulation) return;

    renderGantt(
        lastSimulation.timelines,
        handleZoomChange
    );
}

/* =========================================
   SETTINGS CHANGED
   ========================================= */

function handleSettingsChanged() {
    clearGlobalError();

    updateVisibility();

    if (state.processes.length > 0) {
        simulateAndRender();
    }
}

/* =========================================
   LANGUAGE TOGGLE
   ========================================= */

function handleLanguageToggle() {
    const language = toggleLanguage();

    saveLanguage(language);

    clearGlobalError();

    applyTranslations();

    updateVisibility();

    if (state.processes.length > 0) {
        simulateAndRender();
    }
}

/* =========================================
   INITIAL SAMPLE PROCESSES
   ========================================= */

function initializeSampleProcesses() {
    const initialProcesses = [
        {
            arrival: 0,
            burst: 8,
            period: 10,
            deadline: 10
        },
        {
            arrival: 1,
            burst: 4,
            period: 15,
            deadline: 15
        },
        {
            arrival: 2,
            burst: 6,
            period: 20,
            deadline: 20
        },
        {
            arrival: 3,
            burst: 5,
            period: 25,
            deadline: 25
        }
    ];

    initialProcesses.forEach(values => {
        const process = {
            id: createProcessId(),
            ...values
        };

        addProcessToState(process);

        getProcessColor(process.id);
    });
}

/* =========================================
   INITIALIZE APPLICATION
   ========================================= */

export function initializeApplication() {
    if (initialized) return;

    initialized = true;

    /* TEMA */

    initializeTheme();

    /* PRIMERI PROCESA */

    initializeSampleProcesses();

    /* DOGAĐAJI */

    connectEvents({
        addProcess,
        deleteProcess,
        resetProcesses,
        toggleTheme,
        toggleLanguage: handleLanguageToggle,
        settingsChanged: handleSettingsChanged
    });

    /* PREVODI */

    applyTranslations();

    updateVisibility();

    /* POČETNA SIMULACIJA */

    simulateAndRender();
}
