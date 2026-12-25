
"use strict";

import { numericIdCompare } from "../utils/helpers.js";

export function compareFCFS(a, b) {
    return (
        a.arrival - b.arrival ||
        numericIdCompare(a.id, b.id)
    );
}

export function scheduleFCFS(jobs) {
    return [...jobs].sort(compareFCFS);
}

export const FCFS = {
    name: "FCFS",
    preemptive: false,
    roundRobin: false,
    compare: compareFCFS,
    schedule: scheduleFCFS
};
