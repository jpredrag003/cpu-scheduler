
"use strict";

import { getTranslation } from "../services/i18n.js";
import { createElement, replaceContent } from "../utils/helpers.js";

export function renderCalculations(results, steps) {
    const section = document.getElementById("calcSection");
    const list = document.getElementById("calcStepsList");

    if (!section || !list) return;

    const fragment = document.createDocumentFragment();

    results.forEach(process => {
        const item = createElement("li");

        if (process.completion === null) {
            item.textContent =
                `${process.id}: ${getTranslation("incomplete")}`;

            fragment.appendChild(item);
            return;
        }

        item.textContent =
            `${process.id}: ` +
            `${getTranslation("formulaTurn")} = ` +
            `${process.completion} - ${process.arrival} = ` +
            `${process.turnaround}; ` +
            `${getTranslation("formulaWait")} = ` +
            `${process.turnaround} - ${process.burst} = ` +
            `${process.waiting}`;

        fragment.appendChild(item);
    });

    steps.forEach(step => {
        const item = createElement("li");

        if (step.type === "start") {
            item.textContent =
                `${step.processId} ` +
                `${getTranslation("starts")} ` +
                `${step.cpuId} ` +
                `${getTranslation("at")} ${step.time}.`;
        } else if (step.type === "finish") {
            item.textContent =
                `${step.processId} ` +
                `${getTranslation("completion")} ${step.time}.`;
        }

        fragment.appendChild(item);
    });

    replaceContent(list, fragment);

    section.hidden = false;
}
