
"use strict";

export const $ = id => document.getElementById(id);

export function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

export function numericIdCompare(a, b) {
    return String(a).localeCompare(
        String(b),
        undefined,
        { numeric: true }
    );
}

export function sortByArrival(a, b) {
    return (
        a.arrival - b.arrival ||
        numericIdCompare(a.id, b.id)
    );
}

export function createElement(tag, className = "", text = "") {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== "") {
        element.textContent = String(text);
    }

    return element;
}

export function replaceContent(element, ...children) {
    if (!element) return;

    element.replaceChildren(...children);
}

export function isValidInteger(value, min = 0) {
    return Number.isInteger(value) && value >= min;
}

export function formatNumber(value, decimals = 2) {
    if (!Number.isFinite(value)) return "—";

    return Number(value).toFixed(decimals);
}
