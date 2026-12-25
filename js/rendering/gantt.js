
"use strict";

import {
    getProcessColor,
    getContrastText
} from "../utils/colors.js";

import {
    getTranslation
} from "../services/i18n.js";

import {
    clamp,
    createElement
} from "../utils/helpers.js";

/* =========================================
   ZOOM SETTINGS
   ========================================= */

let currentZoom = 1;

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 4;

const MIN_SCALE = 2;
const MAX_SCALE = 70;

const MAX_TIMELINE_WIDTH = 12000;

const LABEL_WIDTH = 125;

export function getCurrentZoom() {
    return currentZoom;
}

export function setZoom(value) {
    currentZoom = clamp(
        value,
        MIN_ZOOM,
        MAX_ZOOM
    );
}

/* =========================================
   CALCULATE SAFE SCALE
   ========================================= */

function calculateScale(endTime) {

    const desiredScale = 30 * currentZoom;

    const safeScale = Math.min(
        desiredScale,
        MAX_TIMELINE_WIDTH / Math.max(endTime, 1)
    );

    return Math.max(
        Math.min(MIN_SCALE, MAX_TIMELINE_WIDTH / Math.max(endTime, 1)),
        Math.min(MAX_SCALE, safeScale)
    );
}

/* =========================================
   GANTT PROCESS BLOCK
   ========================================= */

function createGanttBlock(segment, scale) {

    const block = createElement(
        "div",
        "gantt-block"
    );

    const color = getProcessColor(segment.id);

    const duration = Math.max(
        0,
        segment.end - segment.start
    );

    block.style.width =
        `${duration * scale}px`;

    block.style.backgroundColor = color;

    block.style.color =
        getContrastText(color);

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

    block.title =
        `${segment.id}: ${segment.start} - ${segment.end}`;

    return block;
}

/* =========================================
   IDLE BLOCK
   ========================================= */

function createIdleBlock(duration, scale) {

    const block = createElement(
        "div",
        "gantt-block gantt-empty",
        getTranslation("idle")
    );

    block.style.width =
        `${duration * scale}px`;

    block.title =
        `${getTranslation("idle")}: ${duration}`;

    return block;
}

/* =========================================
   LEGEND
   ========================================= */

function createLegend(ids) {

    const legend = createElement(
        "div",
        "gantt-legend"
    );

    ids.forEach(id => {

        const item = createElement(
            "div",
            "legend-item"
        );

        const color = createElement(
            "span",
            "legend-color"
        );

        color.style.backgroundColor =
            getProcessColor(id);

        const label = createElement(
            "span",
            "",
            id
        );

        item.append(color, label);

        legend.appendChild(item);
    });

    return legend;
}

/* =========================================
   ZOOM CONTROLS
   ========================================= */

function createZoomControls(onZoomChange) {

    const controls = createElement(
        "div",
        "gantt-controls"
    );

    const zoomOut = createElement(
        "button",
        "",
        "− " + getTranslation("zoomOut")
    );

    zoomOut.type = "button";

    zoomOut.addEventListener("click", () => {

        onZoomChange(
            clamp(
                currentZoom - 0.25,
                MIN_ZOOM,
                MAX_ZOOM
            )
        );

    });

    const label = createElement(
        "span",
        "zoom-label",
        `${getTranslation("zoom")}: ${Math.round(currentZoom * 100)}%`
    );

    const zoomIn = createElement(
        "button",
        "",
        "+ " + getTranslation("zoomIn")
    );

    zoomIn.type = "button";

    zoomIn.addEventListener("click", () => {

        onZoomChange(
            clamp(
                currentZoom + 0.25,
                MIN_ZOOM,
                MAX_ZOOM
            )
        );

    });

    controls.append(
        zoomOut,
        label,
        zoomIn
    );

    return controls;
}


/* =========================================
   TIMELINE
   ========================================= */

function createTimeline(endTime, scale) {

    const timeline = createElement(
        "div",
        "gantt-timeline"
    );

    timeline.style.width =
        `${endTime * scale}px`;

    timeline.style.marginLeft =
        `${LABEL_WIDTH}px`;

    const maxMarkers = 100;

    const step = Math.max(
        1,
        Math.ceil(endTime / maxMarkers)
    );

    for (
        let time = 0;
        time <= endTime;
        time += step
    ) {

        const marker = createElement(
            "span",
            "gantt-timeline-marker",
            String(time)
        );

        marker.style.left =
            `${time * scale}px`;

        timeline.appendChild(marker);
    }

    if (endTime % step !== 0) {

        const marker = createElement(
            "span",
            "gantt-timeline-marker",
            String(endTime)
        );

        marker.style.left =
            `${endTime * scale}px`;

        timeline.appendChild(marker);
    }

    return timeline;
}

/* =========================================
   CPU ROW
   ========================================= */

function createCpuRow(
    cpuName,
    segments,
    endTime,
    scale
) {

    const row = createElement(
        "div",
        "cpu-row"
    );

    const label = createElement(
        "div",
        "cpu-label",
        cpuName
    );

    const chart = createElement(
        "div",
        "gantt-chart"
    );

    const width = Math.max(
        100,
        endTime * scale
    );

    chart.style.width =
        `${width}px`;

    chart.style.minWidth =
        `${width}px`;

    let cursor = 0;

    const sorted = [...segments].sort(
        (a, b) => a.start - b.start
    );

    sorted.forEach(segment => {

        if (segment.start > cursor) {

            chart.appendChild(
                createIdleBlock(
                    segment.start - cursor,
                    scale
                )
            );
        }

        chart.appendChild(
            createGanttBlock(
                segment,
                scale
            )
        );

        cursor = Math.max(
            cursor,
            segment.end
        );
    });

    if (cursor < endTime) {

        chart.appendChild(
            createIdleBlock(
                endTime - cursor,
                scale
            )
        );
    }

    const track = createElement(
        "div",
        "gantt-track-wrapper"
    );

    track.appendChild(chart);

    row.append(
        label,
        track
    );

    return row;
}

/* =========================================
   MAIN GANTT RENDER
   ========================================= */

export function renderGantt(
    timelines,
    onZoomChange
) {

    const section = document.getElementById(
        "ganttSection"
    );

    const container = document.getElementById(
        "ganttChartsContainer"
    );

    const scrollContainer = document.getElementById(
        "ganttScrollContainer"
    );

    if (!section || !container) {
        return;
    }

    /* SAVE SCROLL POSITION */

    const previousScroll = scrollContainer
        ? scrollContainer.scrollLeft
        : 0;

    /* COLLECT SEGMENTS */

    const allSegments = Object.values(
        timelines
    ).flat();

    container.replaceChildren();

    section.hidden = false;

    if (!allSegments.length) {

        const empty = createElement(
            "div",
            "gantt-empty-message",
            getTranslation("noProc")
        );

        container.appendChild(empty);

        return;
    }

    /* CALCULATE END TIME */

    const endTime = Math.max(
        ...allSegments.map(
            segment => segment.end
        ),
        1
    );

    /* SAFE SCALE */

    const scale = calculateScale(endTime);

    /* PROCESS IDS */

    const ids = [
        ...new Set(
            allSegments.map(
                segment => segment.id
            )
        )
    ];

    /* LEGEND */

    container.appendChild(
        createLegend(ids)
    );

    /* ZOOM */

    container.appendChild(
        createZoomControls(onZoomChange)
    );

    /* SHARED TIMELINE */

    container.appendChild(
        createTimeline(
            endTime,
            scale
        )
    );

    /* CPU ROWS */

    Object.entries(timelines).forEach(
        ([cpuName, segments]) => {

            const row = createCpuRow(
                cpuName,
                segments,
                endTime,
                scale
            );

            container.appendChild(row);
        }
    );

    /* RESTORE SHARED SCROLL */

    if (scrollContainer) {

        scrollContainer.scrollLeft =
            previousScroll;
    }
}
