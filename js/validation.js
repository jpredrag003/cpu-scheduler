
/* ==========================================
   CPU SCHEDULING SIMULATOR
   js/validation.js
   VALIDACIJA UNOSA I PODEŠAVANJA
   ========================================== */

/**
 * Prikazuje inline poruku o grešci.
 * Poruka se prikazuje pored odgovarajućeg polja.
 */
function showFieldError(fieldId, messageKey) {
    const field = document.getElementById(fieldId);

    if (!field) return;

    const group = field.closest(".input-group");

    if (!group) return;

    let errorElement = group.querySelector(".field-error");

    if (!errorElement) {
        errorElement = document.createElement("small");
        errorElement.className = "field-error";
        errorElement.setAttribute("role", "alert");
        errorElement.setAttribute("aria-live", "polite");

        group.appendChild(errorElement);
    }

    const message = getTranslation(messageKey);

    errorElement.textContent = message || messageKey;

    field.setAttribute("aria-invalid", "true");
    field.setAttribute(
        "aria-describedby",
        errorElement.id || (errorElement.id = `error-${fieldId}`)
    );
}

/**
 * Uklanja grešku sa konkretnog polja.
 */
function clearFieldError(fieldId) {
    const field = document.getElementById(fieldId);

    if (!field) return;

    const group = field.closest(".input-group");

    if (!group) return;

    const errorElement = group.querySelector(".field-error");

    if (errorElement) {
        errorElement.remove();
    }

    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
}

/**
 * Uklanja sve prikazane validacione greške.
 */
function clearAllErrors() {
    document.querySelectorAll(".field-error").forEach(error => {
        error.remove();
    });

    document.querySelectorAll('[aria-invalid="true"]').forEach(field => {
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
    });
}

/**
 * Proverava da li je vrednost validan broj.
 */
function isValidNumber(value) {
    return (
        typeof value === "number" &&
        Number.isFinite(value)
    );
}

/**
 * Validacija unosa novog procesa.
 */
function validateProcessInput(
    arrival,
    burst,
    period,
    deadline
) {
    clearAllErrors();

    let valid = true;

    if (!isValidNumber(arrival) || arrival < 0) {
        showFieldError("arrivalTime", "invalidArrival");
        valid = false;
    }

    if (!isValidNumber(burst) || burst <= 0) {
        showFieldError("burstTime", "invalidBurst");
        valid = false;
    }

    const algorithm =
        document.getElementById("algorithmSelect")?.value;

    if (
        (algorithm === "RMS" || algorithm === "EDF") &&
        (!isValidNumber(period) || period <= 0)
    ) {
        showFieldError("periodInput", "invalidPeriod");
        valid = false;
    }

    if (
        (algorithm === "RMS" || algorithm === "EDF") &&
        (!isValidNumber(deadline) || deadline <= 0)
    ) {
        showFieldError("deadlineInput", "invalidDeadline");
        valid = false;
    }

    return valid;
}

/**
 * Validacija podešavanja simulacije.
 */
function validateSimulationSettings() {
    clearFieldError("cpuCountInput");
    clearFieldError("quantumInput");

    const sysType =
        document.getElementById("systemType").value;

    const algo =
        document.getElementById("algorithmSelect").value;

    const cpuInput =
        document.getElementById("cpuCountInput");

    const quantumInput =
        document.getElementById("quantumInput");

    const cpuCount = sysType === "SINGLE"
        ? 1
        : Number(cpuInput.value);

    if (
        !Number.isInteger(cpuCount) ||
        cpuCount < 2 ||
        cpuCount > 8
    ) {
        if (sysType !== "SINGLE") {
            showFieldError("cpuCountInput", "invalidCpu");
            cpuInput.focus();
            return null;
        }
    }

    let quantum = null;

    if (algo === "RR") {
        quantum = Number(quantumInput.value);

        if (
            !isValidNumber(quantum) ||
            quantum < 1 ||
            !Number.isInteger(quantum)
        ) {
            showFieldError("quantumInput", "invalidQuantum");
            quantumInput.focus();
            return null;
        }
    }

    return {
        sysType,
        algo,
        cpuCount,
        quantum
    };
}

/**
 * Povezivanje automatskog uklanjanja grešaka
 * kada korisnik promeni vrednost polja.
 */
function connectValidationEvents() {
    const fields = [
        "arrivalTime",
        "burstTime",
        "periodInput",
        "deadlineInput",
        "cpuCountInput",
        "quantumInput"
    ];

    fields.forEach(id => {
        const field = document.getElementById(id);

        if (!field) return;

        field.addEventListener("input", () => {
            clearFieldError(id);
        });
    });
}

// Izvoz funkcija za korišćenje u ostalim JS modulima.
window.Validation = {
    showFieldError,
    clearFieldError,
    clearAllErrors,
    isValidNumber,
    validateProcessInput,
    validateSimulationSettings,
    connectValidationEvents
};
