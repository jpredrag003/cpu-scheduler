
/* ==========================================
   CPU SCHEDULING SIMULATOR
   RATE MONOTONIC SCHEDULING
   js/algorithms/rms.js
   ========================================== */

export function simulateRMS(processes, cpuCount = 1) {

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

    // Validacija ulaznih podataka.
    for (const p of processes) {
        if (
            !Number.isFinite(p.arrival) ||
            !Number.isFinite(p.burst) ||
            !Number.isFinite(p.period) ||
            p.arrival < 0 ||
            p.burst <= 0 ||
            p.period <= 0
        ) {
            throw new RangeError("Invalid RMS process parameters.");
        }
    }

    // Kreiranje kopije procesa.
    const jobs = processes.map((p, index) => ({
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
            job: null,
            start: null
        });
    }

    const steps = [];

    let currentTime = 0;
    let completed = 0;

    const runningJobs = new Set();

    // RMS prioritet:
    // Manji period = viši prioritet.
    function comparePriority(a, b) {
        return (
            a.period - b.period ||
            a.arrival - b.arrival ||
            a.originalIndex - b.originalIndex
        );
    }

    function getReadyJobs() {
        return jobs
            .filter(job =>
                job.remaining > 0 &&
                !job.completion &&
                job.arrival <= currentTime
            )
            .sort(comparePriority);
    }

    function addSegment(cpu, job, start, end) {
        if (end <= start) return;

        timelines[cpu.id].push({
            id: job.id,
            start,
            end
        });
    }

    function stopJob(cpu, time) {
        const job = cpu.job;

        if (!job) return;

        const elapsed = time - cpu.start;

        if (elapsed > 0) {
            addSegment(
                cpu,
                job,
                cpu.start,
                time
            );

            job.remaining -= elapsed;
        }

        runningJobs.delete(job.id);

        steps.push({
            type: "preempt",
            processId: job.id,
            cpu: cpu.id,
            time,
            remaining: job.remaining
        });

        cpu.job = null;
        cpu.start = null;
    }

    function finishJob(cpu, time) {
        const job = cpu.job;

        if (!job) return;

        const elapsed = time - cpu.start;

        addSegment(
            cpu,
            job,
            cpu.start,
            time
        );

        job.remaining -= elapsed;

        if (job.remaining <= 0) {
            job.remaining = 0;
            job.completion = time;

            completed++;

            steps.push({
                type: "finish",
                processId: job.id,
                cpu: cpu.id,
                time
            });
        }

        runningJobs.delete(job.id);

        cpu.job = null;
        cpu.start = null;
    }

    function assignJob(cpu, job) {
        cpu.job = job;
        cpu.start = currentTime;

        runningJobs.add(job.id);

        job.firstStart ??= currentTime;

        steps.push({
            type: "start",
            processId: job.id,
            cpu: cpu.id,
            time: currentTime
        });
    }

    let safetyCounter = 0;
    const MAX_ITERATIONS = 1000000;

    while (completed < jobs.length) {

        safetyCounter++;

        if (safetyCounter > MAX_ITERATIONS) {
            break;
        }

        // 1. Odredi skup spremnih i aktivnih poslova.
        const ready = getReadyJobs();

        const running = cpus
            .filter(cpu => cpu.job !== null)
            .map(cpu => ({
                cpu,
                job: cpu.job
            }));

        // 2. Kombinuj aktivne i spremne poslove.
        const candidates = [
            ...ready,
            ...running.map(item => item.job)
        ];

        const uniqueCandidates = [
            ...new Map(
                candidates.map(job => [job.id, job])
            ).values()
        ];

        uniqueCandidates.sort(comparePriority);

        // 3. Izaberi poslove sa najvišim prioritetom.
        const selected = uniqueCandidates.slice(
            0,
            cpuCount
        );

        const selectedIds = new Set(
            selected.map(job => job.id)
        );

        // 4. Prekini poslove koji više nisu izabrani.
        for (const cpu of cpus) {
            if (
                cpu.job &&
                !selectedIds.has(cpu.job.id)
            ) {
                stopJob(cpu, currentTime);
            }
        }

        // 5. Dodeli poslove slobodnim procesorima.
        for (const cpu of cpus) {

            if (cpu.job) continue;

            const nextJob = selected.find(job =>
                !runningJobs.has(job.id) &&
                job.remaining > 0 &&
                !job.completion
            );

            if (nextJob) {
                assignJob(cpu, nextJob);
            }
        }

        // 6. Pronađi sledeći događaj:
        // završetak aktivnog izvršavanja ili novi dolazak.
        const events = [];

        for (const cpu of cpus) {
            if (cpu.job) {
                events.push(
                    currentTime + cpu.job.remaining
                );
            }
        }

        for (const job of jobs) {
            if (
                job.remaining > 0 &&
                !job.completion &&
                job.arrival > currentTime
            ) {
                events.push(job.arrival);
            }
        }

        if (events.length === 0) {
            break;
        }

        const nextTime = Math.min(...events);

        if (nextTime <= currentTime) {
            break;
        }

        currentTime = nextTime;

        // 7. Obradi završene poslove.
        for (const cpu of cpus) {
            if (
                cpu.job &&
                currentTime - cpu.start >= cpu.job.remaining
            ) {
                finishJob(cpu, currentTime);
            }
        }
    }

    // 8. Izračunavanje rezultata.
    const results = processes.map(original => {

        const job = jobs.find(
            p => p.id === original.id
        );

        if (!job || job.completion === null) {
            return {
                ...original,
                firstStart: job?.firstStart ?? null,
                completion: null,
                turnaround: null,
                waiting: null,
                remaining: job?.remaining ?? original.burst
            };
        }

        const turnaround =
            job.completion - job.arrival;

        const waiting =
            turnaround - job.burst;

        return {
            ...original,
            firstStart: job.firstStart,
            completion: job.completion,
            turnaround,
            waiting,
            remaining: 0
        };
    });

    return {
        results,
        timelines,
        steps,
        error: completed !== jobs.length
    };
}
