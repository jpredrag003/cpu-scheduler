
/* ==========================================
   CPU SCHEDULING SIMULATOR
   ROUND ROBIN ALGORITHM
   js/algorithms/rr.js
   ========================================== */

export function simulateRR(processes, cpuCount = 1, quantum = 2) {

    if (!Array.isArray(processes)) {
        throw new TypeError("Processes must be an array.");
    }

    if (!Number.isInteger(cpuCount) || cpuCount < 1) {
        throw new RangeError("CPU count must be at least 1.");
    }

    if (!Number.isFinite(quantum) || quantum < 1) {
        throw new RangeError("Quantum must be at least 1.");
    }

    if (processes.length === 0) {
        return {
            results: [],
            timelines: {},
            steps: [],
            error: false
        };
    }

    const pending = processes.map((p, index) => ({
        ...p,
        remaining: p.burst,
        firstStart: null,
        completion: null,
        originalIndex: index
    }));

    const timelines = {};
    const cpus = [];

    for (let i = 0; i < cpuCount; i++) {
        const id = `CPU ${i}`;

        timelines[id] = [];

        cpus.push({
            id,
            busy: false,
            process: null,
            start: 0,
            end: 0
        });
    }

    const steps = [];
    const queue = [];

    let currentTime = 0;
    let completed = 0;

    // Procesi se dodaju u FIFO red po vremenu dolaska.
    const arrivals = [...pending].sort((a, b) =>
        a.arrival - b.arrival ||
        a.originalIndex - b.originalIndex
    );

    let arrivalIndex = 0;

    function addArrivals(time) {
        while (
            arrivalIndex < arrivals.length &&
            arrivals[arrivalIndex].arrival <= time
        ) {
            const process = arrivals[arrivalIndex++];

            if (process.remaining > 0) {
                queue.push(process);
            }
        }
    }

    function addSegment(cpu, process, start, end) {
        if (end <= start) return;

        timelines[cpu.id].push({
            id: process.id,
            start,
            end
        });
    }

    function dispatch(cpu) {
        if (cpu.busy || queue.length === 0) {
            return false;
        }

        const process = queue.shift();

        if (
            !process ||
            process.remaining <= 0 ||
            process.completion !== null
        ) {
            return false;
        }

        const executionTime = Math.min(
            process.remaining,
            quantum
        );

        process.firstStart ??= currentTime;

        cpu.busy = true;
        cpu.process = process;
        cpu.start = currentTime;
        cpu.end = currentTime + executionTime;

        steps.push({
            type: "start",
            processId: process.id,
            cpu: cpu.id,
            time: currentTime,
            quantum: executionTime
        });

        return true;
    }

    let safetyCounter = 0;
    const MAX_ITERATIONS = 1000000;

    while (completed < pending.length) {

        safetyCounter++;

        if (safetyCounter > MAX_ITERATIONS) {
            return {
                results: [],
                timelines,
                steps,
                error: true
            };
        }

        // 1. Dodavanje pristiglih procesa.
        addArrivals(currentTime);

        // 2. Dodela slobodnih procesora.
        for (const cpu of cpus) {
            if (!cpu.busy) {
                dispatch(cpu);
            }
        }

        // 3. Pronalaženje sledećeg događaja.
        const nextCompletion = cpus
            .filter(cpu => cpu.busy)
            .reduce(
                (min, cpu) => Math.min(min, cpu.end),
                Infinity
            );

        const nextArrival =
            arrivalIndex < arrivals.length
                ? arrivals[arrivalIndex].arrival
                : Infinity;

        const nextTime = Math.min(
            nextCompletion,
            nextArrival
        );

        if (!Number.isFinite(nextTime)) {
            break;
        }

        if (nextTime <= currentTime) {
            return {
                results: [],
                timelines,
                steps,
                error: true
            };
        }

        // 4. Pomeri simulacioni sat.
        currentTime = nextTime;

        // 5. Obrada završenih kvantuma.
        for (const cpu of cpus) {

            if (!cpu.busy || cpu.end !== currentTime) {
                continue;
            }

            const process = cpu.process;

            const elapsed = currentTime - cpu.start;

            process.remaining -= elapsed;

            addSegment(
                cpu,
                process,
                cpu.start,
                currentTime
            );

            cpu.busy = false;
            cpu.process = null;

            if (process.remaining <= 0) {

                process.remaining = 0;
                process.completion = currentTime;

                completed++;

                steps.push({
                    type: "finish",
                    processId: process.id,
                    cpu: cpu.id,
                    time: currentTime
                });

            } else {

                steps.push({
                    type: "preempt",
                    processId: process.id,
                    cpu: cpu.id,
                    time: currentTime,
                    remaining: process.remaining
                });

                // Proces se vraća na kraj FIFO reda.
                // Novi procesi koji su pristigli do ovog
                // trenutka imaju prednost u redu čekanja.
                process._requeue = true;
            }
        }

        // 6. Prvo dodaj nove procese koji su pristigli
        // u trenutku završetka kvantuma.
        addArrivals(currentTime);

        // 7. Zatim vrati prekinute procese na kraj reda.
        for (const process of pending) {
            if (process._requeue) {
                queue.push(process);
                delete process._requeue;
            }
        }
    }

    // 8. Rezultati simulacije.
    const results = processes.map(original => {

        const process = pending.find(
            p => p.id === original.id
        );

        if (!process || process.completion === null) {
            return {
                ...original,
                firstStart: null,
                completion: null,
                turnaround: null,
                waiting: null,
                remaining: process?.remaining ?? original.burst
            };
        }

        const turnaround =
            process.completion - process.arrival;

        const waiting =
            turnaround - process.burst;

        return {
            ...original,
            firstStart: process.firstStart,
            completion: process.completion,
            turnaround,
            waiting,
            remaining: 0
        };
    });

    return {
        results,
        timelines,
        steps,
        error: completed !== pending.length
    };
}
