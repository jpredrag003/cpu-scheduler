
"use strict";

import { calculateSummary } from "../scheduler/metrics.js";
import { getTranslation } from "../services/i18n.js";
import { formatNumber } from "../utils/helpers.js";

export function renderSummary(results) {
    const section = document.getElementById("summarySection");

    const turnaroundElement =
        document.getElementById("avgTurnaround");

    const waitingElement =
        document.getElementById("avgWaiting");

    if (!section || !turnaroundElement || !waitingElement) {
        return;
    }

    const summary = calculateSummary(results);

    turnaroundElement.textContent =
        getTranslation("avgTurn") +
        formatNumber(summary.averageTurnaround);

    waitingElement.textContent =
        getTranslation("avgWait") +
        formatNumber(summary.averageWaiting);

    section.hidden = false;
}
