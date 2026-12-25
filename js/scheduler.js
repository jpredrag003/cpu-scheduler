/* ==========================================
   CPU SCHEDULING SIMULATOR
   js/scheduler.js
   CPU SCHEDULING ENGINE
   ========================================== */

import { simulateFCFS } from "./algorithms/fcfs.js";
import { simulateSJF } from "./algorithms/sjf.js";
import { simulateRR } from "./algorithms/rr.js";
import { simulateRMS } from "./algorithms/rms.js";
import { simulateEDF } from "./algorithms/edf.js";


/**
 * Pomoćna funkcija za poređenje procesa.
 */
function compareProcesses(a, b, algorithm) {
    switch (algorithm) {
        case "SJF":
            return (
                a.remaining - b.remaining ||
                a.arrival - b.arrival ||
                a.id.localeCompare(b.id)
            );

        case "RMS":
            return (
                a.period - b.period ||
                a.arrival - b.arrival ||
                a.id.localeCompare(b.id)
            );

        case "EDF":
            return (
                a.absDeadline - b.absDeadline ||
                a.arrival - b.arrival ||
                a.id.localeCompare(b.id)
            );

        default:
            return (
                a.arrival - b.arrival ||
                a.id.localeCompare(b.id)
            );
    }
}

/**
 * Kreiranje CPU procesora.
 */
function createCPUs(sysType, cpuCount) {
    const cpus = [];

    for (let i = 0; i < cpuCount; i++) {
        cpus.push({
            id: sysType === "ASYMMETRIC"
                ? (i === 0 ? "Master CPU 0" : `Slave CPU ${i}`)
                : `CPU ${i}`,

            isMaster: sysType === "ASYMMETRIC" && i === 0,

            activeProcess: null,
            startTime: null,
            freeAt: 0,

            timeline: []
        });
    }

    return cpus;
}

/**
 * Kreiranje kopije procesa za simulaciju.
 */
function prepareProcesses(sourceProcesses) {
    return sourceProcesses.map(process => ({
        ...process,

        remaining: process.burst,

        absDeadline:
            process.arrival + process.deadline,

        completion: null,
        firstStart: null,

        executedTime: 0,
        waitingTime: 0
    }));
}

/**
 * Provera da li je proces već pokrenut
 * na nekom procesoru.
 */
function isRunning(processId, cpus) {
    return cpus.some(cpu =>
        cpu.activeProcess &&
        cpu.activeProcess.id === processId
    );
}

/**
 * Dohvatanje spremnih procesa.
 */
function getReadyProcesses(procs, currentTime, cpus) {
    return procs.filter(process =>
        process.arrival <= currentTime &&
        process.remaining > 0 &&
        !isRunning(process.id, cpus)
    );
}

/**
 * Dodavanje segmenta u Gantt dijagram.
 */
function addTimelineSegment(cpu, process, start, end) {
    if (end <= start) return;

    const previous =
        cpu.timeline[cpu.timeline.length - 1];

    // Spajanje susednih intervala istog procesa.
    if (
        previous &&
        previous.id === process.id &&
        previous.end === start
    ) {
        previous.end = end;
        return;
    }

    cpu.timeline.push({
        id: process.id,
        start,
        end
    });
}

/**
 * Završetak procesa.
 */
function finishProcess(process, time, steps) {
    if (
        process.remaining <= 0 &&
        process.completion === null
    ) {
        process.remaining = 0;
        process.completion = time;

        steps.push({
            type: "complete",
            processId: process.id,
            time
        });
    }
}

/**
 * Oslobađanje procesora.
 */
function releaseCPU(cpu, currentTime, steps) {
    const process = cpu.activeProcess;

    if (!process) return;

    const elapsed = currentTime - cpu.startTime;

    if (elapsed > 0) {
        addTimelineSegment(
            cpu,
            process,
            cpu.startTime,
            currentTime
        );

        process.remaining -= elapsed;
        process.executedTime += elapsed;
    }

    if (process.remaining < 0) {
        process.remaining = 0;
    }

    cpu.activeProcess = null;
    cpu.startTime = null;
    cpu.freeAt = currentTime;

    if (process.remaining === 0) {
        finishProcess(process, currentTime, steps);
    }

    return process;
}

/**
 * Sledeći trenutak događaja.
 */
function findNextEvent(procs, cpus, currentTime) {
    const events = [];

    procs.forEach(process => {
        if (
            process.remaining > 0 &&
            process.arrival > currentTime
        ) {
            events.push(process.arrival);
        }
    });

    cpus.forEach(cpu => {
        if (
            cpu.activeProcess &&
            cpu.freeAt > currentTime
        ) {
            events.push(cpu.freeAt);
        }
    });

    if (events.length === 0) return null;

    return Math.min(...events);
}

/**
 * Prekid procesa zbog preotimanja procesora.
 */
function preemptProcess(cpu, currentTime, steps) {
    const process = releaseCPU(
        cpu,
        currentTime,
        steps
    );

    if (process && process.remaining > 0) {
        steps.push({
            type: "preempt",
            processId: process.id,
            cpuId: cpu.id,
            time: currentTime
        });
    }

    return process;
}

/**
 * Izbor procesa za izvršavanje.
 */
function selectProcess(
    procs,
    currentTime,
    cpus,
    algorithm,
    rrQueue
) {
    if (algorithm === "RR") {
        while (rrQueue.length > 0) {
            const processId = rrQueue.shift();

            const process = procs.find(
                p => p.id === processId
            );

            if (
                process &&
                process.remaining > 0 &&
                process.arrival <= currentTime &&
                !isRunning(process.id, cpus)
            ) {
                return process;
            }
        }

        return null;
    }

    const ready = getReadyProcesses(
        procs,
        currentTime,
        cpus
    );

    ready.sort((a, b) =>
        compareProcesses(a, b, algorithm)
    );

    return ready[0] || null;
}

/**
 * Glavna simulacija raspoređivanja.
 *
 * Napomena:
 * Ovo je simulator konačnih CPU burst-ova.
 * RMS/EDF periodični zadaci zahtevaju generisanje
 * novih instanci zadataka, što je odvojeni model.
 */
function simulateMultiProcessor() {

    const sourceProcesses = window.processes;

    if (!Array.isArray(sourceProcesses)) {
        return {
            results: [],
            timelines: {},
            steps: [],
            error: true
        };
    }

    if (sourceProcesses.length === 0) {
        return {
            results: [],
            timelines: {},
            steps: [],
            error: false
        };
    }

    const settings =
        validateSimulationSettings();

    if (!settings) {
        return {
            results: [],
            timelines: {},
            steps: [],
            error: true
        };
    }

    const {
        sysType,
        algo,
        cpuCount,
        quantum
    } = settings;

    const cpus = createCPUs(
        sysType,
        cpuCount
    );

    // Master procesor ne izvršava korisničke procese.
    const executionCPUs = cpus.filter(
        cpu => !cpu.isMaster
    );

    const procs = prepareProcesses(
        sourceProcesses
    );

    const steps = [];

    const rrQueue = [];
    const queuedIds = new Set();

    let currentTime = 0;
    let completedCount = 0;

    const maxIterations = 100000;
    let iterations = 0;

    const enqueue = process => {
        if (
            process.remaining > 0 &&
            !queuedIds.has(process.id) &&
            !isRunning(process.id, cpus)
        ) {
            rrQueue.push(process.id);
            queuedIds.add(process.id);
        }
    };

    const enqueueArrivals = () => {
        procs
            .filter(process =>
                process.arrival <= currentTime &&
                process.remaining > 0 &&
                !isRunning(process.id, cpus) &&
                !queuedIds.has(process.id)
            )
            .sort((a, b) =>
                a.arrival - b.arrival
            )
            .forEach(enqueue);
    };

    while (
        completedCount < procs.length &&
        iterations < maxIterations
    ) {
        iterations++;

        // 1. Dodavanje procesa koji su stigli.
        if (algo === "RR") {
            enqueueArrivals();
        }

        // 2. Oslobađanje procesora kojima je istekao
        //    vremenski interval.
        executionCPUs.forEach(cpu => {
            if (
                cpu.activeProcess &&
                cpu.freeAt <= currentTime
            ) {
                const finishedOrPaused = releaseCPU(
                    cpu,
                    currentTime,
                    steps
                );

                if (
                    finishedOrPaused &&
                    finishedOrPaused.remaining > 0 &&
                    algo === "RR"
                ) {
                    enqueue(finishedOrPaused);
                }
            }
        });

        // 3. Preemptivno raspoređivanje EDF i RMS.
        if (algo === "EDF" || algo === "RMS") {

            const candidates = procs.filter(process =>
                process.arrival <= currentTime &&
                process.remaining > 0
            );

            candidates.sort((a, b) =>
                compareProcesses(a, b, algo)
            );

            const selectedIds = new Set(
                candidates
                    .slice(0, executionCPUs.length)
                    .map(process => process.id)
            );

            executionCPUs.forEach(cpu => {
                if (
                    cpu.activeProcess &&
                    !selectedIds.has(cpu.activeProcess.id)
                ) {
                    preemptProcess(
                        cpu,
                        currentTime,
                        steps
                    );
                }
            });
        }

        // 4. Raspoređivanje slobodnih procesora.
        let assigned = false;

        for (const cpu of executionCPUs) {

            if (cpu.activeProcess) continue;

            const process = selectProcess(
                procs,
                currentTime,
                cpus,
                algo,
                rrQueue
            );

            if (!process) continue;

            queuedIds.delete(process.id);

            if (isRunning(process.id, cpus)) {
                continue;
            }

            process.firstStart ??= currentTime;

            let duration = process.remaining;

            if (algo === "RR") {
                duration = Math.min(
                    process.remaining,
                    quantum
                );
            }

            cpu.activeProcess = process;
            cpu.startTime = currentTime;
            cpu.freeAt = currentTime + duration;

            steps.push({
                type: "start",
                processId: process.id,
                cpuId: cpu.id,
                time: currentTime
            });

            assigned = true;
        }

        // 5. Provera završenih procesa.
        completedCount = procs.filter(
            process => process.completion !== null
        ).length;

        if (completedCount === procs.length) {
            break;
        }

        // 6. Pronalazak sledećeg događaja.
        const nextEvent = findNextEvent(
            procs,
            executionCPUs,
            currentTime
        );

        if (nextEvent === null) {
            if (!assigned) break;
        }

        if (nextEvent === null) {
            const activeEvents = executionCPUs
                .filter(cpu => cpu.activeProcess)
                .map(cpu => cpu.freeAt);

            if (activeEvents.length === 0) break;

            currentTime = Math.min(...activeEvents);
        } else {
            currentTime = nextEvent;
        }
    }

    // 7. Završna obrada.
    const results = sourceProcesses.map(source => {

        const process = procs.find(
            p => p.id === source.id
        );

        if (!process) {
            return {
                ...source,
                completion: null,
                turnaround: null,
                waiting: null,
                isMet: false
            };
        }

        const completion = process.completion;

        const turnaround = completion === null
            ? null
            : completion - process.arrival;

        const waiting = turnaround === null
            ? null
            : turnaround - process.burst;

        return {
            ...source,

            completion,
            turnaround,
            waiting,

            isMet: completion !== null
                ? completion <= process.absDeadline
                : false
        };
    });

    // 8. Priprema Gantt podataka.
    const timelines = {};

    cpus.forEach(cpu => {
        timelines[cpu.id] = cpu.timeline;
    });

    const incomplete = results.some(
        process => process.completion === null
    );

    return {
        results,
        timelines,
        steps,
        error: incomplete,
        currentTime,
        iterations
    };
}

/**
 * Javni API scheduler modula.
 */
window.Scheduler = {
    compareProcesses,
    createCPUs,
    prepareProcesses,
    getReadyProcesses,
    simulateMultiProcessor
};
