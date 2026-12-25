
"use strict";

export const state = {
    processes: [],
    nextProcessId: 1,
    currentZoom: 1,
    colorAssignments: new Map(),
    lastSimulation: null
};

export function getProcesses() {
    return state.processes;
}

export function addProcessToState(process) {
    state.processes.push(process);
}

export function removeProcessFromState(id) {
    const index = state.processes.findIndex(
        process => process.id === id
    );

    if (index === -1) return false;

    state.processes.splice(index, 1);
    return true;
}

export function clearProcesses() {
    state.processes = [];
    state.colorAssignments.clear();
    state.lastSimulation = null;
}

export function createProcessId() {
    return `P${state.nextProcessId++}`;
}

export function setLastSimulation(result) {
    state.lastSimulation = result;
}

export function getLastSimulation() {
    return state.lastSimulation;
}
