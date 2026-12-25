/* ==========================================
   CPU SCHEDULING SIMULATOR
   SJF ALGORITHM
   js/algorithms/sjf.js
   ========================================== */

export function simulateSJF(processes, cpuCount = 1) {
    if (!Array.isArray(processes)) {
        throw new TypeError("Processes must be an array.");
    }

    if (!Number.isInteger(cpuCount) || cpuCount < 1) {
        throw new RangeError("CPU count must be at least 1.");
    }

    if (processes.length === 0) {
        return {
            results: [],
            timelines: {},
            steps: [],
            error: false
        };
    }

    const pending = processes.map(process => ({
        ...process,
        remaining: process.burst,
        completion: null,
        firstStart: null
    }));

    const timelines = {};

    for (let i = 0; i < cpuCount; i++) {
        timelines[`CPU ${i}`] = [];
    }

    const steps = [];
    const cpuAvailable = Array(cpuCount).fill(0);

    let completed = 0;
    let currentTime = 0;

    while (completed < pending.length) {
        let assigned = false;

        for (let cpu = 0; cpu < cpuCount; cpu++) {
            if (cpuAvailable[cpu] > currentTime) {
                continue;
            }

            const ready = pending
                .filter(process =>
                    process.completion === null &&
                    process.arrival <= currentTime
                )
                .sort((a, b) =>
                    a.burst - b.burst ||
                    a.arrival - b.arrival ||
                    a.id.localeCompare(b.id, undefined, {
                        numeric: true
                    })
                );

            if (ready.length === 0) {
                continue;
            }

            const process = ready[0];

            const start = Math.max(
                currentTime,
                process.arrival
            );

            const end = start + process.burst;

            process.firstStart = start;
            process.completion = end;
            process.remaining = 0;

            cpuAvailable[cpu] = end;

            timelines[`CPU ${cpu}`].push({
                id: process.id,
                start,
                end
            });

            steps.push({
                type: "start",
                processId: process.id,
                cpu: `CPU ${cpu}`,
                time: start,
                algorithm: "SJF"
            });

            steps.push({
                type: "finish",
                processId: process.id,
                cpu: `CPU ${cpu}`,
                time: end
            });

            completed++;
            assigned = true;
        }

        if (completed >= pending.length) {
            break;
        }

        if (assigned) {
            const nextCompletion = Math.min(
                ...cpuAvailable.filter(time => time > currentTime)
            );

            if (Number.isFinite(nextCompletion)) {
                currentTime = nextCompletion;
            }

            continue;
        }

        // Ako nema spremnih procesa, prelazi se na sledeći dolazak.
        const nextArrival = pending
            .filter(process => process.completion === null)
            .reduce(
                (min, process) =>
                    Math.min(min, process.arrival),
                Infinity
            );

        if (!Number.isFinite(nextArrival)) {
            break;
        }

        currentTime = Math.max(
            currentTime,
            nextArrival
        );
    }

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
                waiting: null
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