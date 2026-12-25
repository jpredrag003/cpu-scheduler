
"use strict";

export const defaultSettings = {
    system: "SMP",
    algorithm: "FCFS",
    cpuCount: 2,
    quantum: 2
};

export const settings = {
    ...defaultSettings
};

export function getSettings() {
    return { ...settings };
}

export function updateSettings(newSettings) {
    Object.assign(settings, newSettings);
}

export function resetSettings() {
    Object.assign(settings, defaultSettings);
}

export function getWorkerCount() {
    if (settings.system === "SINGLE") {
        return 1;
    }

    if (settings.system === "ASYMMETRIC") {
        return settings.cpuCount - 1;
    }

    return settings.cpuCount;
}

export function getAvailableCpuCount() {
    return settings.cpuCount;
}
