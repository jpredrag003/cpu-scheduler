
/* ==========================================
   CPU SCHEDULING SIMULATOR
   EARLIEST DEADLINE FIRST
   js/algorithms/edf.js
   ========================================== */

export function simulateEDF(processes, cpuCount = 1) {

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

    // Validacija procesa.
    for (const p of processes) {
        if (
            !Number.isFinite(p.arrival) ||
            !Number.isFinite(p.burst) ||
            !Number.isFinite(p.deadline) ||
            p.arrival < 0 ||
            p.burst <= 0 ||
            p.deadline <= 0
        ) {
            throw new RangeError("Invalid EDF process parameters.");
        }
    }

    // Kreiranje nezavisnih kopija procesa.
    const jobs = processes.map((p, index) => ({
        ...p,
        remaining: p.burst,

        // Apsolutni rok.
        absDeadline: p.arrival + p.deadline,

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

    // EDF prioritet:
    // Raniji apsolutni rok = viši prioritet.
    function comparePriority(a, b) {
        return (
            a.absDeadline - b.absDeadline ||
            a.arrival - b.arrival ||
            a.originalIndex - b.originalIndex
        );
    }

    // Procesi koji su pristigli i nisu završeni.
    function getReadyJobs() {
        return jobs
            .filter(job =>
                job.remaining > 0 &&
                job.completion === null &&
                job.arrival <= currentTime
            )
            .sort(comparePriority);
    }

    // Dodavanje segmenta u Gantt dijagram.
    function addSegment(cpu, job, start, end) {
        if (end <= start) return;

        timelines[cpu.id].push({
            id: job.id,
            start,
            end
        });
    }

    // Prekid procesa.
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

    // Završetak procesa.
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
                time,
                deadline: job.absDeadline,
                deadlineMet: time <= job.absDeadline
            });
        }

        runningJobs.delete(job.id);

        cpu.job = null;
        cpu.start = null;
    }

    // Pokretanje procesa na procesoru.
    function assignJob(cpu, job) {
        cpu.job = job;
        cpu.start = currentTime;

        runningJobs.add(job.id);

        job.firstStart ??= currentTime;

        steps.push({
            type: "start",
            processId: job.id,
            cpu: cpu.id,
            time: currentTime,
            deadline: job.absDeadline
        });
    }

    let safetyCounter = 0;
    const MAX_ITERATIONS = 1000000;

    while (completed < jobs.length) {

        safetyCounter++;

        if (safetyCounter > MAX_ITERATIONS) {
            break;
        }

        // 1. Pronađi spremne procese.
        const ready = getReadyJobs();

        const running = cpus
            .filter(cpu => cpu.job !== null)
            .map(cpu => cpu.job);

        // 2. Kombinuj aktivne i spremne procese.
        const candidates = [
            ...ready,
            ...running
        ];

        const uniqueCandidates = [
            ...new Map(
                candidates.map(job => [job.id, job])
            ).values()
        ];

        uniqueCandidates.sort(comparePriority);

        // 3. Izaberi procese sa najbližim rokovima.
        const selected = uniqueCandidates.slice(
            0,
            cpuCount
        );

        const selectedIds = new Set(
            selected.map(job => job.id)
        );

        // 4. Prekini procese koji su izgubili prioritet.
        for (const cpu of cpus) {
            if (
                cpu.job &&
                !selectedIds.has(cpu.job.id)
            ) {
                stopJob(cpu, currentTime);
            }
        }

        // 5. Dodeli slobodne procesore.
        for (const cpu of cpus) {

            if (cpu.job) continue;

            const nextJob = selected.find(job =>
                !runningJobs.has(job.id) &&
                job.remaining > 0 &&
                job.completion === null
            );

            if (nextJob) {
                assignJob(cpu, nextJob);
            }
        }

        // 6. Pronađi sledeći događaj.
        const events = [];

        // Završetak aktivnih procesa.
        for (const cpu of cpus) {
            if (cpu.job) {
                events.push(
                    currentTime + cpu.job.remaining
                );
            }
        }

        // Dolazak novih procesa.
        for (const job of jobs) {
            if (
                job.remaining > 0 &&
                job.completion === null &&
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

        // 7. Obrada završenih procesa.
        for (const cpu of cpus) {

            if (!cpu.job) continue;

            const elapsed = currentTime - cpu.start;

            if (elapsed >= cpu.job.remaining) {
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
                remaining: job?.remaining ?? original.burst,
                absDeadline: job?.absDeadline ?? null,
                isMet: false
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
            remaining: 0,
            absDeadline: job.absDeadline,
            isMet: job.completion <= job.absDeadline
        };
    });

    return {
        results,
        timelines,
        steps,
        error: completed !== jobs.length
    };
}
