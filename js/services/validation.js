
"use strict";

import { getTranslation } from "./i18n.js";

/* =========================================
   INPUT HELPERS
   ========================================= */

function getInputValue(id) {
    const element = document.getElementById(id);

    return element
        ? element.value.trim()
        : "";
}

function readInteger(id) {
    const raw = getInputValue(id);

    if (raw === "") {
        return null;
    }

    const value = Number(raw);

    return Number.isSafeInteger(value)
        ? value
        : null;
}

/* =========================================
   GLOBAL ERROR MESSAGE
   ========================================= */

export function showVisibleError(message) {
    const error = document.getElementById("errorMessage");

    if (!error) return;

    error.textContent = message;
    error.hidden = false;
}

export function clearVisibleError() {
    const error = document.getElementById("errorMessage");

    if (!error) return;

    error.textContent = "";
    error.hidden = true;
}

/* =========================================
   FIELD ERRORS
   ========================================= */

function showError(id, messageKey) {
    const input = document.getElementById(id);

    if (!input) return;

    const group = input.closest(".input-group");

    const error = group?.querySelector(".field-error");

    input.setAttribute("aria-invalid", "true");

    if (error) {
        error.textContent = getTranslation(messageKey);
    }
}

function clearError(id) {
    const input = document.getElementById(id);

    if (!input) return;

    input.removeAttribute("aria-invalid");

    const group = input.closest(".input-group");

    const error = group?.querySelector(".field-error");

    if (error) {
        error.textContent = "";
    }
}

/* =========================================
   CLEAR ALL ERRORS
   ========================================= */

export function clearAllErrors() {
    [
        "arrivalTime",
        "burstTime",
        "periodInput",
        "deadlineInput",
        "cpuCountInput",
        "quantumInput"
    ].forEach(clearError);

    clearVisibleError();
}

/* =========================================
   PROCESS VALIDATION
   ========================================= */

export function validateProcessInput() {
    clearAllErrors();

    const algorithm =
        document.getElementById("algorithmSelect")?.value;

    const arrival = readInteger("arrivalTime");

    const burst = readInteger("burstTime");

    let period = null;
    let deadline = null;

    let valid = true;

    /* ARRIVAL TIME */

    if (arrival === null || arrival < 0) {
        showError(
            "arrivalTime",
            "invalidArrival"
        );

        valid = false;
    }

    /* BURST TIME */

    if (burst === null || burst <= 0) {
        showError(
            "burstTime",
            "invalidBurst"
        );

        valid = false;
    }

    /* REAL-TIME ALGORITHMS */

    const realtimeAlgorithms = ["RMS", "EDF"];

    if (realtimeAlgorithms.includes(algorithm)) {

        period = readInteger("periodInput");

        deadline = readInteger("deadlineInput");

        /* PERIOD */

        if (period === null || period <= 0) {
            showError(
                "periodInput",
                "invalidPeriod"
            );

            valid = false;
        }

        /* DEADLINE */

        if (deadline === null || deadline <= 0) {
            showError(
                "deadlineInput",
                "invalidDeadline"
            );

            valid = false;
        }
    }

    /* VALIDATION RESULT */

    if (!valid) {
        showVisibleError(
            getTranslation("validationError")
        );

        return null;
    }

    /* VALID DATA */

    return {
        arrival,
        burst,
        period,
        deadline
    };
}


/* =========================================
   SETTINGS VALIDATION
   ========================================= */

export function validateSettingsInput() {

    /* CLEAR PREVIOUS ERRORS */

    clearAllErrors();

    const system =
        document.getElementById("systemType")?.value;

    const algorithm =
        document.getElementById("algorithmSelect")?.value;

    /* VALID SYSTEM */

    const validSystems = [
        "SINGLE",
        "SMP",
        "ASYMMETRIC"
    ];

    if (!validSystems.includes(system)) {

        showVisibleError(
            getTranslation("simulationWarning")
        );

        return null;
    }

    /* VALID ALGORITHM */

    const validAlgorithms = [
        "FCFS",
        "SJF",
        "RR",
        "RMS",
        "EDF"
    ];

    if (!validAlgorithms.includes(algorithm)) {

        showVisibleError(
            getTranslation("simulationWarning")
        );

        return null;
    }

    /* CPU COUNT */

    const cpuCount = system === "SINGLE"
        ? 1
        : readInteger("cpuCountInput");

    if (
        system === "SMP" &&
        (
            cpuCount === null ||
            cpuCount < 2 ||
            cpuCount > 8
        )
    ) {
        showError(
            "cpuCountInput",
            "invalidSmpCpu"
        );

        showVisibleError(
            getTranslation("simulationWarning")
        );

        return null;
    }

    if (
        system === "ASYMMETRIC" &&
        (
            cpuCount === null ||
            cpuCount < 2 ||
            cpuCount > 8
        )
    ) {
        showError(
            "cpuCountInput",
            "invalidAsymmetricCpu"
        );

        showVisibleError(
            getTranslation("simulationWarning")
        );

        return null;
    }

    /* ROUND ROBIN QUANTUM */

    const quantumRaw = getInputValue("quantumInput");

    const quantum = quantumRaw === ""
        ? 2
        : readInteger("quantumInput");

    if (
        algorithm === "RR" &&
        (
            quantum === null ||
            quantum < 1
        )
    ) {
        showError(
            "quantumInput",
            "invalidQuantum"
        );

        showVisibleError(
            getTranslation("simulationWarning")
        );

        return null;
    }

    /* VALID SETTINGS */

    return {
        system,
        algorithm,
        cpuCount,
        quantum
    };
}
