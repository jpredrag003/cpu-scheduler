
"use strict";

import { numericIdCompare } from "../utils/helpers.js";

export function compareRMS(a, b) {
    return (
        a.period - b.period ||
        a.arrival - b.arrival ||
        numericIdCompare(a.id, b.id)
    );
}

export function scheduleRMS(jobs) {
    return [...jobs].sort(compareRMS);
}

export const RMS = {
    name: "RMS",
    preemptive: true,
    roundRobin: false,
    compare: compareRMS,
    schedule: scheduleRMS
};
