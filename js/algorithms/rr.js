
"use strict";

import { numericIdCompare } from "../utils/helpers.js";

export function compareRR(a, b) {
    return (
        a.arrival - b.arrival ||
        numericIdCompare(a.id, b.id)
    );
}

export function createRRQueue() {
    return [];
}

export function enqueueRR(queue, job) {
    if (!queue.some(item => item.id === job.id)) {
        queue.push(job);
    }
}

export function dequeueRR(queue) {
    return queue.shift() ?? null;
}

export function scheduleRR(jobs) {
    return [...jobs].sort(compareRR);
}

export function getQuantumDuration(job, quantum) {
    return Math.min(job.remaining, quantum);
}

export const RR = {
    name: "RR",
    preemptive: true,
    roundRobin: true,
    compare: compareRR,
    schedule: scheduleRR,
    createQueue: createRRQueue,
    enqueue: enqueueRR,
    dequeue: dequeueRR,
    getQuantumDuration
};
