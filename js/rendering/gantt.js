
/* ==========================================
   CPU SCHEDULING SIMULATOR
   js/rendering/gantt.js
   ========================================== */

import { t } from "../i18n.js";
import { processes } from "../state.js";

const PROCESS_COLORS = [
    "#6366f1",
    "#f43f5e",
    "#10b981",
    "#8b5cf6",
    "#f59e0b",
    "#06b6d4",
    "#ec4899",
    "#64748b",
    "#14b8a6",
    "#f97316"
];

/* ---------- STABILNE BOJE PROCESA ---------- */

function getProcessColor(processId) {
    const match = String(processId).match(/\d+/);

    const index = match
        ? Math.max(0, Number(match[0]) - 1)
        : 0;

    return PROCESS_COLORS[index % PROCESS_COLORS.length];
}

/* ---------- POMOĆNE FUNKCIJE ---------- */

function createElement(tag, className, text = "") {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== "") {
        element.textContent = text;
    }

    return element;
}

function getAllSegments(timelines) {
    return Object.values(timelines || {}).flat();
}

/* ---------- PRAZAN DIJAGRAM ---------- */

function renderEmptyGantt(container) {
    container.innerHTML = "";

    const message = createElement(
        "p",
        "gantt-empty-message",
        t("noGanttData")
    );

    container.appendChild(message);
}

/* ---------- LEGENDA ---------- */

function renderLegend(container, processIds) {
    const legend = createElement(
        "div",
        "gantt-legend"
    );

    processIds.forEach(id => {
        const item = createElement(
            "div",
            "legend-item"
        );

        const colorBox = createElement(
            "span",
            "legend-color"
        );

        colorBox.style.backgroundColor =
            getProcessColor(id);

        const label = createElement(
            "span",
            "",
            id
        );

        item.append(colorBox, label);
        legend.appendChild(item);
    });

    container.appendChild(legend);
}

/* ---------- VREMENSKA OSA ---------- */

function renderTimelineAxis(wrapper, endTime, scale) {
    const axis = createElement(
        "div",
        "gantt-timeline-axis"
    );

    const step = endTime <= 50
        ? 1
        : Math.ceil(endTime / 50);

    for (let time = 0; time <= endTime; time += step) {
        const marker = createElement(
            "span",
            "axis-marker",
            String(time)
        );

        marker.style.left = `${time * scale}px`;

        axis.appendChild(marker);
    }

    if (endTime % step !== 0) {
        const marker = createElement(
            "span",
            "axis-marker",
            String(endTime)
        );

        marker.style.left = `${endTime * scale}px`;

        axis.appendChild(marker);
    }

    wrapper.appendChild(axis);
}

/* ---------- MREŽA ---------- */

function renderGrid(wrapper, endTime, scale) {
    const grid = createElement(
        "div",
        "gantt-chart-grid"
    );

    const step = endTime <= 50
        ? 1
        : Math.ceil(endTime / 50);

    for (let time = 0; time <= endTime; time += step) {
        const line = createElement(
            "div",
            "grid-line"
        );

        line.style.left = `${time * scale}px`;

        grid.appendChild(line);
    }

    wrapper.appendChild(grid);
}

/* ---------- BLOK PROCESA ---------- */

function createProcessBlock(segment, scale) {
    const duration = segment.end - segment.start;

    const block = createElement(
        "div",
        "gantt-block"
    );

    block.style.width = `${duration * scale}px`;
    block.style.minWidth = "0";
    block.style.flexShrink = "0";

    block.style.backgroundColor =
        getProcessColor(segment.id);

    block.style.left = `${segment.start * scale}px`;

    const name = createElement(
        "b",
        "",
        segment.id
    );

    const time = createElement(
        "span",
        "sub-time",
        `[${segment.start} - ${segment.end}]`
    );

    block.append(name, time);

    block.title = `${segment.id}: ${segment.start} - ${segment.end}`;

    block.setAttribute("role", "img");

    block.setAttribute(
        "aria-label",
        `${segment.id}, ${segment.start} - ${segment.end}`
    );

    return block;
}

/* ---------- PRAZAN INTERVAL ---------- */

function createIdleBlock(start, end, scale) {
    const duration = end - start;

    const block = createElement(
        "div",
        "gantt-block gantt-empty"
    );

    block.style.width = `${duration * scale}px`;
    block.style.minWidth = "0";
    block.style.flexShrink = "0";

    block.style.left = `${start * scale}px`;

    block.textContent = t("idle");

    return block;
}

/* ---------- RED PROCESORA ---------- */

function renderCpuRow(container, cpuName, segments, endTime, scale) {
    const row = createElement(
        "div",
        "cpu-row"
    );

    const label = createElement(
        "div",
        "cpu-label",
        `💻 ${cpuName}`
    );

    const wrapper = createElement(
        "div",
        "gantt-track-wrapper"
    );

    const trackWidth = endTime * scale;

    wrapper.style.overflowX = "auto";

    wrapper.style.width = "100%";

    wrapper.style.position = "relative";

    renderGrid(wrapper, endTime, scale);

    const chart = createElement(
        "div",
        "gantt-chart"
    );

    chart.style.width = `${trackWidth}px`;
    chart.style.minWidth = `${trackWidth}px`;
    chart.style.height = "50px";
    chart.style.position = "relative";
    chart.style.display = "block";

    const sortedSegments = [...segments].sort(
        (a, b) => a.start - b.start
    );

    let currentTime = 0;

    sortedSegments.forEach(segment => {
        if (
            !Number.isFinite(segment.start) ||
            !Number.isFinite(segment.end) ||
            segment.end <= segment.start
        ) {
            return;
        }

        if (segment.start > currentTime) {
            const idleBlock = createIdleBlock(
                currentTime,
                segment.start,
                scale
            );

            idleBlock.style.position = "absolute";

            chart.appendChild(idleBlock);
        }

        const processBlock = createProcessBlock(
            segment,
            scale
        );

        processBlock.style.position = "absolute";

        chart.appendChild(processBlock);

        currentTime = Math.max(
            currentTime,
            segment.end
        );
    });

    if (currentTime < endTime) {
        const idleBlock = createIdleBlock(
            currentTime,
            endTime,
            scale
        );

        idleBlock.style.position = "absolute";

        chart.appendChild(idleBlock);
    }

    wrapper.appendChild(chart);

    renderTimelineAxis(
        wrapper,
        endTime,
        scale
    );

    row.append(label, wrapper);

    container.appendChild(row);
}

/* ---------- GLAVNA FUNKCIJA ---------- */

export function renderGantt(timelines) {
    const container = document.getElementById(
        "ganttChartsContainer"
    );

    const section = document.getElementById(
        "ganttSection"
    );

    if (!container || !section) {
        return;
    }

    container.innerHTML = "";

    const segments = getAllSegments(timelines);

    if (!segments.length) {
        section.hidden = false;
        renderEmptyGantt(container);
        return;
    }

    const endTime = Math.max(
        ...segments.map(segment => segment.end),
        1
    );

    // Najmanje 40px po vremenskoj jedinici.
    // Kod dugih simulacija prikaz ostaje skrolabilan.
    const scale = endTime <= 50
        ? 40
        : Math.max(12, 2000 / endTime);

    const processIds = [
        ...new Set(segments.map(segment => segment.id))
    ];

    renderLegend(container, processIds);

    Object.entries(timelines).forEach(
        ([cpuName, cpuSegments]) => {
            renderCpuRow(
                container,
                cpuName,
                cpuSegments,
                endTime,
                scale
            );
        }
    );

    section.hidden = false;
}
