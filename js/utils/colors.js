
"use strict";

import { state } from "../core/state.js";

export const processColors = [
    "#6366f1",
    "#f43f5e",
    "#10b981",
    "#8b5cf6",
    "#f59e0b",
    "#06b6d4",
    "#ec4899",
    "#64748b",
    "#84cc16",
    "#f97316",
    "#14b8a6",
    "#a855f7"
];

export function getProcessColor(id) {
    if (!state.colorAssignments.has(id)) {
        const index =
            state.colorAssignments.size % processColors.length;

        state.colorAssignments.set(
            id,
            processColors[index]
        );
    }

    return state.colorAssignments.get(id);
}

export function getContrastText(background) {
    const hex = background.replace("#", "");

    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    const linear = [r, g, b].map(value => {
        value /= 255;

        return value <= 0.04045
            ? value / 12.92
            : Math.pow((value + 0.055) / 1.055, 2.4);
    });

    const luminance =
        0.2126 * linear[0] +
        0.7152 * linear[1] +
        0.0722 * linear[2];

    return luminance > 0.179 ? "#172033" : "#ffffff";
}
