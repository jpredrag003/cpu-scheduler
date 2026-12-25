
"use strict";

/* ==========================================
   CPU SCHEDULING SIMULATOR
   STATE MANAGEMENT
   File: js/state.js
   ========================================== */

(function (global) {

    /* ======================================
       PROCESS COLORS
       ====================================== */

    const PROCESS_COLORS = [
        "#6366f1",
        "#f43f5e",
        "#10b981",
        "#8b5cf6",
        "#f59e0b",
        "#06b6d4",
        "#ec4899",
        "#64748b",
        "#14b8a6",
        "#f97316",
        "#a855f7",
        "#84cc16",
        "#0ea5e9",
        "#e11d48",
        "#d946ef",
        "#64748b"
    ];

    /* ======================================
       DEFAULT SETTINGS
       ====================================== */

    const DEFAULT_SETTINGS = {
        architecture: "SMP",
        cpuCount: 2,
        algorithm: "EDF",
        quantum: 2,
        language: "sr",
        theme: "dark",
        ganttZoom: 1
    };

    /* ======================================
       INITIAL PROCESSES
       ====================================== */

    const INITIAL_PROCESSES = [
        {
            id: "P1",
            arrival: 0,
            burst: 8,
            period: 10,
            deadline: 10
        },
        {
            id: "P2",
            arrival: 1,
            burst: 4,
            period: 15,
            deadline: 15
        },
        {
            id: "P3",
            arrival: 2,
            burst: 6,
            period: 20,
            deadline: 20
        },
        {
            id: "P4",
            arrival: 3,
            burst: 5,
            period: 25,
            deadline: 25
        }
    ];

    /* ======================================
       STATE
       ====================================== */

    let processes = [];

    let settings = {
        ...DEFAULT_SETTINGS
    };

    let nextProcessId = 1;

    let simulationResults = null;

    let ganttTimelines = {};

    let calculationSteps = [];

    let lastError = null;

    let lastStatus = null;

    /* ======================================
       HELPERS
       ====================================== */

    function clone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function getNextId() {

        const id = `P${nextProcessId}`;

        nextProcessId++;

        return id;
    }

    function getProcessColor(processId) {

        const number = Number(
            String(processId).replace("P", "")
        );

        const index = Number.isInteger(number) && number > 0
            ? (number - 1) % PROCESS_COLORS.length
            : 0;

        return PROCESS_COLORS[index];
    }

    function isValidInteger(value, min, max = Infinity) {

        return (
            Number.isInteger(value) &&
            value >= min &&
            value <= max
        );
    }

    /* ======================================
       PROCESS MANAGEMENT
       ====================================== */

    function getProcesses() {
        return clone(processes);
    }

    function getProcessById(id) {

        const process = processes.find(
            p => p.id === id
        );

        return process ? clone(process) : null;
    }

    function addProcess(data) {

        if (!data || typeof data !== "object") {
            throw new Error("invalidProcess");
        }

        const arrival = Number(data.arrival);
        const burst = Number(data.burst);
        const period = Number(data.period ?? 10);
        const deadline = Number(data.deadline ?? 10);

        if (!isValidInteger(arrival, 0)) {
            throw new Error("invalidArrival");
        }

        if (!isValidInteger(burst, 1)) {
            throw new Error("invalidBurst");
        }

        if (!isValidInteger(period, 1)) {
            throw new Error("invalidPeriod");
        }

        if (!isValidInteger(deadline, 1)) {
            throw new Error("invalidDeadline");
        }

        const process = {
            id: getNextId(),
            arrival,
            burst,
            period,
            deadline
        };

        processes.push(process);

        clearSimulation();

        setStatus("processAdded");

        return clone(process);
    }

    function deleteProcess(id) {

        const index = processes.findIndex(
            p => p.id === id
        );

        if (index === -1) {
            return false;
        }

        processes.splice(index, 1);

        // ID-jevi se NIKADA ne menjaju nakon brisanja.
        // P3 ostaje P3 čak i kada se P2 obriše.

        clearSimulation();

        setStatus("processDeleted");

        return true;
    }

    function resetProcesses() {

        processes = [];

        // Brojač se ne resetuje.
        // Sprečava ponovno korišćenje starih ID-jeva.

        clearSimulation();

        setStatus("processesReset");
    }

    function restoreInitialProcesses() {

        processes = INITIAL_PROCESSES.map(
            process => clone(process)
        );

        nextProcessId = 5;

        clearSimulation();

        return getProcesses();
    }

    function setProcesses(newProcesses) {

        if (!Array.isArray(newProcesses)) {
            throw new Error("invalidProcess");
        }

        const ids = new Set();

        const normalized = newProcesses.map(process => {

            if (!process || typeof process !== "object") {
                throw new Error("invalidProcess");
            }

            const id = String(process.id || "");

            if (!/^P[1-9]\d*$/.test(id) || ids.has(id)) {
                throw new Error("invalidProcess");
            }

            ids.add(id);

            const arrival = Number(process.arrival);
            const burst = Number(process.burst);
            const period = Number(process.period ?? 10);
            const deadline = Number(process.deadline ?? 10);

            if (
                !isValidInteger(arrival, 0) ||
                !isValidInteger(burst, 1) ||
                !isValidInteger(period, 1) ||
                !isValidInteger(deadline, 1)
            ) {
                throw new Error("invalidProcess");
            }

            return {
                id,
                arrival,
                burst,
                period,
                deadline
            };

        });

        processes = normalized;

        const highestId = normalized.reduce((max, process) => {

            const number = Number(
                process.id.replace("P", "")
            );

            return Math.max(max, number);

        }, 0);

        nextProcessId = Math.max(
            nextProcessId,
            highestId + 1
        );

        clearSimulation();

        return getProcesses();
    }

    function getProcessCount() {
        return processes.length;
    }

    function hasProcesses() {
        return processes.length > 0;
    }

    /* ======================================
       SETTINGS MANAGEMENT
       ====================================== */

    function getSettings() {
        return { ...settings };
    }

    function updateSettings(newSettings) {

        if (!newSettings || typeof newSettings !== "object") {
            throw new Error("invalidSettings");
        }

        const updated = {
            ...settings,
            ...newSettings
        };

        const validArchitectures = [
            "SINGLE",
            "SMP",
            "ASYMMETRIC"
        ];

        const validAlgorithms = [
            "FCFS",
            "SJF",
            "RR",
            "RMS",
            "EDF"
        ];

        if (!validArchitectures.includes(updated.architecture)) {
            throw new Error("invalidArchitecture");
        }

        if (!validAlgorithms.includes(updated.algorithm)) {
            throw new Error("invalidSettings");
        }

        if (
            !isValidInteger(
                Number(updated.cpuCount),
                updated.architecture === "SINGLE" ? 1 : 2,
                8
            )
        ) {
            throw new Error("invalidCpu");
        }

        if (!isValidInteger(Number(updated.quantum), 1)) {
            throw new Error("invalidQuantum");
        }

        if (!["sr", "en"].includes(updated.language)) {
            throw new Error("invalidSettings");
        }

        if (!["dark", "light"].includes(updated.theme)) {
            throw new Error("invalidSettings");
        }

        const zoom = Number(updated.ganttZoom);

        if (!Number.isFinite(zoom) || zoom < 0.25 || zoom > 5) {
            throw new Error("invalidSettings");
        }

        updated.cpuCount = Number(updated.cpuCount);
        updated.quantum = Number(updated.quantum);
        updated.ganttZoom = zoom;

        settings = updated;

        return getSettings();
    }

    function updateSetting(key, value) {

        if (!Object.prototype.hasOwnProperty.call(settings, key)) {
            throw new Error("invalidSettings");
        }

        return updateSettings({
            [key]: value
        });
    }

    /* ======================================
       GANTT ZOOM
       ====================================== */

    function setGanttZoom(value) {

        const zoom = Number(value);

        if (!Number.isFinite(zoom)) {
            return settings.ganttZoom;
        }

        settings.ganttZoom = Math.min(
            5,
            Math.max(0.25, zoom)
        );

        return settings.ganttZoom;
    }

    function zoomIn() {

        return setGanttZoom(
            settings.ganttZoom + 0.25
        );
    }

    function zoomOut() {

        return setGanttZoom(
            settings.ganttZoom - 0.25
        );
    }

    function resetGanttZoom() {

        settings.ganttZoom = 1;

        return settings.ganttZoom;
    }

    /* ======================================
       SIMULATION RESULTS
       ====================================== */

    function setSimulationResults(results) {

        simulationResults = results
            ? clone(results)
            : null;

        return getSimulationResults();
    }

    function getSimulationResults() {

        return simulationResults
            ? clone(simulationResults)
            : null;
    }

    function setGanttTimelines(timelines) {

        ganttTimelines = timelines
            ? clone(timelines)
            : {};

        return getGanttTimelines();
    }

    function getGanttTimelines() {
        return clone(ganttTimelines);
    }

    function setCalculationSteps(steps) {

        calculationSteps = Array.isArray(steps)
            ? clone(steps)
            : [];

        return getCalculationSteps();
    }

    function getCalculationSteps() {
        return clone(calculationSteps);
    }

    function clearSimulation() {

        simulationResults = null;

        ganttTimelines = {};

        calculationSteps = [];

    }

    /* ======================================
       ERROR AND STATUS MANAGEMENT
       ====================================== */

    function setError(error) {

        lastError = error || null;

        return lastError;
    }

    function getError() {
        return lastError;
    }

    function clearError() {
        lastError = null;
    }

    function setStatus(status) {

        lastStatus = status || null;

        return lastStatus;
    }

    function getStatus() {
        return lastStatus;
    }

    function clearStatus() {
        lastStatus = null;
    }

    /* ======================================
       RESET APPLICATION STATE
       ====================================== */

    function resetApplicationState() {

        processes = [];

        settings = {
            ...DEFAULT_SETTINGS
        };

        nextProcessId = 1;

        clearSimulation();

        clearError();

        clearStatus();
    }

    /* ======================================
       PUBLIC API
       ====================================== */

    global.AppState = Object.freeze({

        // Process management
        getProcesses,
        getProcessById,
        addProcess,
        deleteProcess,
        resetProcesses,
        restoreInitialProcesses,
        setProcesses,
        getProcessCount,
        hasProcesses,

        // Process colors
        getProcessColor,
        PROCESS_COLORS,

        // Settings
        getSettings,
        updateSettings,
        updateSetting,

        // Gantt zoom
        setGanttZoom,
        zoomIn,
        zoomOut,
        resetGanttZoom,

        // Simulation results
        setSimulationResults,
        getSimulationResults,

        setGanttTimelines,
        getGanttTimelines,

        setCalculationSteps,
        getCalculationSteps,

        clearSimulation,

        // Errors and notifications
        setError,
        getError,
        clearError,

        setStatus,
        getStatus,
        clearStatus,

        // Application
        resetApplicationState

    });

})(window);
