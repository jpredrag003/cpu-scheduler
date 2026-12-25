
"use strict";

import { numericIdCompare } from "../utils/helpers.js";

export function compareEDF(a, b) {
    const deadlineA = a.arrival + a.deadline;
    const deadlineB = b.arrival + b.deadline;

    return (
        deadlineA - deadlineB ||
        a.arrival - b.arrival ||
        numericIdCompare(a.id, b.id)
    );
}

export function scheduleEDF(jobs) {
    return [...jobs].sort(compareEDF);
}

export const EDF = {
    name: "EDF",
    preemptive: true,
    roundRobin: false,
    compare: compareEDF,
    schedule: scheduleEDF
};
