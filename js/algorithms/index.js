
"use strict";

import { FCFS } from "./fcfs.js";
import { SJF } from "./sjf.js";
import { RR } from "./rr.js";
import { RMS } from "./rms.js";
import { EDF } from "./edf.js";

export const algorithms = {
    FCFS,
    SJF,
    RR,
    RMS,
    EDF
};

export function getAlgorithm(name) {
    return algorithms[name] ?? null;
}

export function getAlgorithmNames() {
    return Object.keys(algorithms);
}
