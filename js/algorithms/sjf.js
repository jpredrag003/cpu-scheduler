
"use strict";

import { numericIdCompare } from "../utils/helpers.js";

export function compareSJF(a, b) {
    return (
        a.burst - b.burst ||
        a.arrival - b.arrival ||
        numericIdCompare(a.id, b.id)
    );
}

export function scheduleSJF(jobs) {
    return [...jobs].sort(compareSJF);
}

export const SJF = {
    name: "SJF",
    preemptive: false,
    roundRobin: false,
    compare: compareSJF,
    schedule: scheduleSJF
};
