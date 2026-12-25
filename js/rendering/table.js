
"use strict";

import { getTranslation } from "../services/i18n.js";
import { getProcessColor } from "../utils/colors.js";
import { createElement, replaceContent } from "../utils/helpers.js";

export function renderTable(results, algorithm, onDelete) {
    const tbody = document.getElementById("processTableBody");

    if (!tbody) return;

    const realtime = ["EDF", "RMS"].includes(algorithm);

    const periodHeader = document.getElementById("thPeriod");
    const deadlineHeader = document.getElementById("thDeadline");
    const statusHeader = document.getElementById("thRealTimeStatus");

    [periodHeader, deadlineHeader, statusHeader].forEach(element => {
        if (element) {
            element.hidden = !realtime;
        }
    });

    const fragment = document.createDocumentFragment();

    if (!results.length) {
        const row = createElement("tr");
        const cell = createElement("td");

        cell.colSpan = 10;
        cell.className = "empty-state";
        cell.textContent = getTranslation("noProc");

        row.appendChild(cell);
        fragment.appendChild(row);

        replaceContent(tbody, fragment);

        return;
    }

    results.forEach(process => {
        const row = createElement("tr");

        const processCell = createElement("td");

        const colorMarker = createElement("span");
        colorMarker.className = "process-color";
        colorMarker.style.backgroundColor =
            getProcessColor(process.id);

        const processName = createElement("span", "", process.id);

        processCell.append(colorMarker, processName);
        row.appendChild(processCell);

        row.appendChild(createElement("td", "", process.arrival));
        row.appendChild(createElement("td", "", process.burst));

        if (realtime) {
            row.appendChild(createElement("td", "", process.period));
            row.appendChild(createElement("td", "", process.deadline));
        }

        row.appendChild(createElement(
            "td",
            "",
            process.completion === null
                ? getTranslation("incomplete")
                : process.completion
        ));

        row.appendChild(createElement(
            "td",
            "",
            process.turnaround ?? "—"
        ));

        row.appendChild(createElement(
            "td",
            "",
            process.waiting ?? "—"
        ));

        if (realtime) {
            const statusCell = createElement("td");

            const badge = createElement(
                "span",
                process.isMet ? "badge-success" : "badge-danger",
                process.completion === null
                    ? getTranslation("incomplete")
                    : process.isMet
                        ? getTranslation("deadlineMet")
                        : getTranslation("deadlineMissed")
            );

            statusCell.appendChild(badge);
            row.appendChild(statusCell);
        }

        const actionCell = createElement("td");
        const button = createElement(
            "button",
            "btn-danger",
            getTranslation("delBtn")
        );

        button.type = "button";
        button.addEventListener("click", () => {
            onDelete(process.id);
        });

        actionCell.appendChild(button);
        row.appendChild(actionCell);

        fragment.appendChild(row);
    });

    replaceContent(tbody, fragment);
}
