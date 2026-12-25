
/* ==========================================
   CPU SCHEDULING SIMULATOR
   TABLE RENDERING
   js/rendering/table.js
   ========================================== */

import { processes } from "../state.js";
import { getTranslation, getCurrentLanguage } from "../i18n.js";

/* ---------- POMOĆNE FUNKCIJE ---------- */

function getElement(id) {
    return document.getElementById(id);
}

function createCell(value, className = "") {
    const td = document.createElement("td");

    td.textContent = value ?? "—";

    if (className) {
        td.className = className;
    }

    return td;
}

function createBadge(text, success) {
    const badge = document.createElement("span");

    badge.className = success
        ? "badge-success"
        : "badge-danger";

    badge.textContent = text;

    return badge;
}

function formatNumber(value) {
    if (value === null || value === undefined) {
        return "—";
    }

    return Number.isInteger(value)
        ? String(value)
        : value.toFixed(2);
}

/* ---------- PRAZNA TABELA ---------- */

function renderEmptyTable() {
    const tbody = getElement("processTableBody");

    if (!tbody) return;

    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 10;
    cell.className = "empty-table-message";
    cell.textContent = getTranslation("noProc");

    row.appendChild(cell);
    tbody.appendChild(row);

    const summary = getElement("summarySection");
    const calculation = getElement("calcSection");
    const gantt = getElement("ganttSection");

    if (summary) summary.hidden = true;
    if (calculation) calculation.hidden = true;
    if (gantt) gantt.hidden = true;
}

/* ---------- STATISTIKA ---------- */

function renderSummary(results) {
    const summary = getElement("summarySection");
    const avgTurnaround = getElement("avgTurnaround");
    const avgWaiting = getElement("avgWaiting");

    if (!summary || !avgTurnaround || !avgWaiting) {
        return;
    }

    const completed = results.filter(
        process => process.completion !== null
    );

    if (completed.length === 0) {
        avgTurnaround.textContent =
            getTranslation("avgTurn") + "—";

        avgWaiting.textContent =
            getTranslation("avgWait") + "—";

        summary.hidden = false;
        return;
    }

    const totalTurnaround = completed.reduce(
        (sum, process) => sum + process.turnaround,
        0
    );

    const totalWaiting = completed.reduce(
        (sum, process) => sum + process.waiting,
        0
    );

    avgTurnaround.textContent =
        getTranslation("avgTurn") +
        formatNumber(totalTurnaround / completed.length);

    avgWaiting.textContent =
        getTranslation("avgWait") +
        formatNumber(totalWaiting / completed.length);

    summary.hidden = false;
}

/* ---------- DUGME ZA BRISANJE ---------- */

function createDeleteButton(processId, onDelete) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "btn-danger table-delete-btn";
    button.textContent = getTranslation("delBtn");

    button.setAttribute(
        "aria-label",
        `${getTranslation("delBtn")} ${processId}`
    );

    button.addEventListener("click", () => {
        if (typeof onDelete === "function") {
            onDelete(processId);
        }
    });

    return button;
}

/* ---------- RED PROCESA ---------- */

function renderProcessRow(
    process,
    algorithm,
    onDelete
) {
    const row = document.createElement("tr");

    const showRT =
        algorithm === "EDF" ||
        algorithm === "RMS";

    // ID procesa.
    const idCell = createCell(process.id);

    const strong = document.createElement("strong");
    strong.textContent = process.id;

    idCell.replaceChildren(strong);

    // Osnovni podaci.
    row.appendChild(idCell);
    row.appendChild(createCell(process.arrival));
    row.appendChild(createCell(process.burst));

    // Period i rok prikazuju se kod RMS i EDF.
    if (showRT) {
        row.appendChild(createCell(process.period));
        row.appendChild(createCell(process.deadline));
    }

    // Rezultati izvršavanja.
    row.appendChild(
        createCell(
            process.completion === null
                ? getTranslation("incomplete")
                : formatNumber(process.completion)
        )
    );

    row.appendChild(
        createCell(formatNumber(process.turnaround))
    );

    row.appendChild(
        createCell(formatNumber(process.waiting))
    );

    // Status roka.
    if (showRT) {
        const statusCell = document.createElement("td");

        if (process.completion === null) {
            statusCell.appendChild(
                createBadge(
                    getTranslation("incomplete"),
                    false
                )
            );
        } else {
            statusCell.appendChild(
                createBadge(
                    process.isMet
                        ? getTranslation("deadlineMet")
                        : getTranslation("deadlineMissed"),
                    process.isMet
                )
            );
        }

        row.appendChild(statusCell);
    }

    // Akcija.
    const actionCell = document.createElement("td");

    actionCell.appendChild(
        createDeleteButton(process.id, onDelete)
    );

    row.appendChild(actionCell);

    return row;
}

/* ---------- GLAVNA FUNKCIJA ---------- */

export function renderTable({
    results = [],
    algorithm = "FCFS",
    onDelete = null
} = {}) {

    const tbody = getElement("processTableBody");

    if (!tbody) return;

    tbody.replaceChildren();

    const language = getCurrentLanguage();

    // Prikazivanje ili sakrivanje kolona.
    const showRT =
        algorithm === "EDF" ||
        algorithm === "RMS";

    const conditionalColumns = [
        "thPeriod",
        "thDeadline",
        "thRealTimeStatus"
    ];

    conditionalColumns.forEach(id => {
        const element = getElement(id);

        if (element) {
            element.hidden = !showRT;
        }
    });

    // Prazna tabela.
    if (processes.length === 0) {
        renderEmptyTable();
        return;
    }

    // Prikaz redova.
    const fragment = document.createDocumentFragment();

    results.forEach(process => {
        fragment.appendChild(
            renderProcessRow(
                process,
                algorithm,
                onDelete
            )
        );
    });

    tbody.appendChild(fragment);

    // Statistika.
    renderSummary(results);

    // Prikaz računice i Gantt dijagrama.
    const calculation = getElement("calcSection");
    const gantt = getElement("ganttSection");

    if (calculation) {
        calculation.hidden = false;
    }

    if (gantt) {
        gantt.hidden = false;
    }
}
