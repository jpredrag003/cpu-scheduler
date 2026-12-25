
/* ==========================================
   CPU SCHEDULING SIMULATOR
   js/rendering/calculations.js
   ========================================== */

import { t } from "../i18n.js";

/* ---------- POMOĆNE FUNKCIJE ---------- */

function createElement(tag, className = "", text = "") {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== "") {
        element.textContent = text;
    }

    return element;
}

function formatNumber(value) {
    if (!Number.isFinite(value)) {
        return "—";
    }

    return Number.isInteger(value)
        ? String(value)
        : value.toFixed(2);
}

/* ---------- PROSEČNE VREDNOSTI ---------- */

function calculateAverages(results) {
    const completed = results.filter(
        process => process.completion !== null
    );

    if (completed.length === 0) {
        return {
            turnaround: null,
            waiting: null,
            completed: 0
        };
    }

    const totalTurnaround = completed.reduce(
        (sum, process) => sum + process.turnaround,
        0
    );

    const totalWaiting = completed.reduce(
        (sum, process) => sum + process.waiting,
        0
    );

    return {
        turnaround: totalTurnaround / completed.length,
        waiting: totalWaiting / completed.length,
        completed: completed.length
    };
}

/* ---------- PRIKAZ PROSEČNIH VREDNOSTI ---------- */

function renderSummary(results) {
    const summary = document.getElementById(
        "summarySection"
    );

    const avgTurnaround = document.getElementById(
        "avgTurnaround"
    );

    const avgWaiting = document.getElementById(
        "avgWaiting"
    );

    if (!summary || !avgTurnaround || !avgWaiting) {
        return;
    }

    if (!results.length) {
        summary.hidden = true;
        return;
    }

    const averages = calculateAverages(results);

    avgTurnaround.textContent =
        `${t("avgTurn")} ${
            formatNumber(averages.turnaround)
        }`;

    avgWaiting.textContent =
        `${t("avgWait")} ${
            formatNumber(averages.waiting)
        }`;

    summary.hidden = false;
}

/* ---------- IZRAČUNAVANJE PO PROCESU ---------- */

function renderProcessCalculation(process) {
    const item = createElement("li", "calculation-item");

    const heading = createElement(
        "strong",
        "calculation-process-title",
        `${t("process")} ${process.id}`
    );

    item.appendChild(heading);

    if (process.completion === null) {
        const incomplete = createElement(
            "p",
            "calculation-incomplete",
            t("incomplete")
        );

        item.appendChild(incomplete);

        return item;
    }

    const turnaround = createElement(
        "p",
        "calculation-line",
        `${t("turnaroundFormula")}: ` +
        `${formatNumber(process.completion)} - ` +
        `${formatNumber(process.arrival)} = ` +
        `${formatNumber(process.turnaround)}`
    );

    const waiting = createElement(
        "p",
        "calculation-line",
        `${t("waitingFormula")}: ` +
        `${formatNumber(process.turnaround)} - ` +
        `${formatNumber(process.burst)} = ` +
        `${formatNumber(process.waiting)}`
    );

    const response = createElement(
        "p",
        "calculation-line",
        `${t("completionTime")}: ` +
        `${formatNumber(process.completion)}`
    );

    item.append(
        turnaround,
        waiting,
        response
    );

    if (process.deadline !== undefined) {
        const deadlineTime =
            process.arrival + process.deadline;

        const deadlineStatus = createElement(
            "p",
            process.isMet
                ? "calculation-success"
                : "calculation-danger",
            process.isMet
                ? t("deadlineMet")
                : t("deadlineMissed")
        );

        const deadlineFormula = createElement(
            "p",
            "calculation-line",
            `${t("absoluteDeadline")}: ` +
            `${formatNumber(process.arrival)} + ` +
            `${formatNumber(process.deadline)} = ` +
            `${formatNumber(deadlineTime)}`
        );

        item.append(
            deadlineFormula,
            deadlineStatus
        );
    }

    return item;
}

/* ---------- DETALJNI KORACI ALGORITMA ---------- */

function renderAlgorithmSteps(steps, list) {
    if (!Array.isArray(steps)) {
        return;
    }

    if (!steps.length) {
        return;
    }

    const heading = createElement(
        "h4",
        "calculation-subtitle",
        t("algorithmSteps")
    );

    list.appendChild(heading);

    const stepsList = createElement(
        "ol",
        "algorithm-steps"
    );

    steps.forEach((step, index) => {
        const item = createElement(
            "li",
            "",
            typeof step === "string"
                ? step
                : String(step.description ?? "")
        );

        item.setAttribute(
            "data-step",
            String(index + 1)
        );

        stepsList.appendChild(item);
    });

    list.appendChild(stepsList);
}

/* ---------- GLAVNA FUNKCIJA ---------- */

export function renderCalculations(results, steps = []) {
    const section = document.getElementById(
        "calcSection"
    );

    const list = document.getElementById(
        "calcStepsList"
    );

    if (!section || !list) {
        return;
    }

    list.replaceChildren();

    if (!Array.isArray(results) || results.length === 0) {
        section.hidden = true;
        renderSummary([]);
        return;
    }

    // Prosečne vrednosti.
    renderSummary(results);

    // Naslov računice.
    const processHeading = createElement(
        "h4",
        "calculation-subtitle",
        t("processCalculations")
    );

    list.appendChild(processHeading);

    // Pojedinačni procesi.
    results.forEach(process => {
        list.appendChild(
            renderProcessCalculation(process)
        );
    });

    // Koraci algoritma.
    renderAlgorithmSteps(steps, list);

    section.hidden = false;
}

/* ---------- ČIŠĆENJE PRIKAZA ---------- */

export function clearCalculations() {
    const section = document.getElementById(
        "calcSection"
    );

    const summary = document.getElementById(
        "summarySection"
    );

    const list = document.getElementById(
        "calcStepsList"
    );

    if (list) {
        list.replaceChildren();
    }

    if (section) {
        section.hidden = true;
    }

    if (summary) {
        summary.hidden = true;
    }
}
