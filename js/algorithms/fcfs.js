
/* ==========================================
   CPU SCHEDULING SIMULATOR
   js/algorithms/fcfs.js
   FIRST COME, FIRST SERVED
   ========================================== */

/**
 * FCFS poređenje procesa.
 *
 * Prvo se poredi vreme dolaska.
 * Ako je vreme dolaska isto, koristi se
 * stabilan redosled iz početne liste.
 */
function fcfsCompare(a, b) {
    return (
        a.arrival - b.arrival ||
        a.originalIndex - b.originalIndex
    );
}

/**
 * Priprema procesa za FCFS simulaciju.
 */
function fcfsPrepareProcesses(processes) {
    if (!Array.isArray(processes)) {
        throw new TypeError("Processes must be an array.");
    }

    return processes.map((process, index) => ({
        ...process,
        originalIndex: index,
        remaining: process.burst,
        firstStart: null,
        completion: null,
        executedTime: 0
    }));
}

/**
 * Kreiranje procesora.
 */
function fcfsCreateCPUs(cpuCount, sysType) {
    const cpus = [];

    for (let i = 0; i < cpuCount; i++) {
        cpus.push({
            id: sysType === "ASYMMETRIC"
                ? `Slave CPU ${i + 1}`
                : `CPU ${i}`,

            timeline: [],
            availableAt: 0,
            activeProcess: null
        });
    }

    return cpus;
}

/**
 * Dodavanje segmenta u vremensku liniju.
 */
function fcfsAddSegment(cpu, process, start, end) {
    if (end <= start) return;

    cpu.timeline.push({
        id: process.id,
        start,
        end
    });
}

/**
 * Glavna FCFS simulacija.
 *
 * @param {Array} sourceProcesses Lista procesa.
 * @param {Object} settings Podešavanja sistema.
 * @returns {Object} Rezultati simulacije.
 */
function simulateFCFS(sourceProcesses, settings) {

    if (!Array.isArray(sourceProcesses)) {
        throw new TypeError("Invalid process list.");
    }

    if (!settings || typeof settings !== "object") {
        throw new TypeError("Invalid simulation settings.");
    }

    const sysType = settings.sysType || "SINGLE";

    const cpuCount = sysType === "SINGLE"
        ? 1
        : settings.cpuCount;

    if (
        !Number.isInteger(cpuCount) ||
        cpuCount < 1 ||
        cpuCount > 8
    ) {
        throw new RangeError("Invalid CPU count.");
    }

    if (sourceProcesses.length === 0) {
        return {
            algorithm: "FCFS",
            results: [],
            timelines: {},
            steps: [],
            error: false
        };
    }

    // Provera ulaznih podataka.
    for (const process of sourceProcesses) {
        if (
            !Number.isFinite(process.arrival) ||
            !Number.isFinite(process.burst) ||
            process.arrival < 0 ||
            process.burst <= 0 ||
            !process.id
        ) {
            throw new TypeError("Invalid process data.");
        }
    }

    // Priprema procesa.
    const processes = fcfsPrepareProcesses(
        sourceProcesses
    );

    // Sortiranje prema vremenu dolaska.
    processes.sort(fcfsCompare);

    // Kreiranje procesora.
    const cpus = fcfsCreateCPUs(
        cpuCount,
        sysType
    );

    const steps = [];

    // Svaki proces se dodeljuje procesoru
    // koji će najranije biti slobodan.
    processes.forEach(process => {

        let selectedCPU = cpus[0];

        for (const cpu of cpus) {
            if (
                cpu.availableAt < selectedCPU.availableAt
            ) {
                selectedCPU = cpu;
            }
        }

        // Proces ne može početi pre svog dolaska.
        const start = Math.max(
            process.arrival,
            selectedCPU.availableAt
        );

        const end = start + process.burst;

        // Evidencija izvršavanja.
        process.firstStart = start;
        process.completion = end;
        process.remaining = 0;
        process.executedTime = process.burst;

        fcfsAddSegment(
            selectedCPU,
            process,
            start,
            end
        );

        selectedCPU.availableAt = end;

        steps.push({
            type: "start",
            processId: process.id,
            cpuId: selectedCPU.id,
            time: start
        });

        steps.push({
            type: "complete",
            processId: process.id,
            cpuId: selectedCPU.id,
            time: end
        });
    });

    // Izračunavanje statistike.
    const results = processes.map(process => {

        const turnaround =
            process.completion - process.arrival;

        const waiting =
            turnaround - process.burst;

        return {
            ...process,

            completion: process.completion,
            turnaround,
            waiting,

            responseTime:
                process.firstStart - process.arrival
        };
    });

    // Vraćanje rezultata u originalnom redosledu.
    results.sort(
        (a, b) => a.originalIndex - b.originalIndex
    );

    // Priprema Gantt dijagrama.
    const timelines = {};

    cpus.forEach(cpu => {
        timelines[cpu.id] = cpu.timeline;
    });

    return {
        algorithm: "FCFS",
        results,
        timelines,
        steps,
        error: false
    };
}

/**
 * Izračunavanje prosečnih vrednosti.
 */
function fcfsCalculateAverages(results) {

    if (!results.length) {
        return {
            averageWaiting: 0,
            averageTurnaround: 0,
            averageResponse: 0
        };
    }

    const count = results.length;

    const totalWaiting = results.reduce(
        (sum, p) => sum + p.waiting,
        0
    );

    const totalTurnaround = results.reduce(
        (sum, p) => sum + p.turnaround,
        0
    );

    const totalResponse = results.reduce(
        (sum, p) => sum + p.responseTime,
        0
    );

    return {
        averageWaiting: totalWaiting / count,
        averageTurnaround: totalTurnaround / count,
        averageResponse: totalResponse / count
    };
}

/**
 * Javni FCFS API.
 */
window.FCFS = {
    compare: fcfsCompare,
    prepare: fcfsPrepareProcesses,
    createCPUs: fcfsCreateCPUs,
    simulate: simulateFCFS,
    calculateAverages: fcfsCalculateAverages
};
