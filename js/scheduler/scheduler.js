
"use strict";

import { getAlgorithm } from "../algorithms/index.js";

import {
    createCpus,
    getWorkerCpus,
    assignProcess,
    releaseProcess,
    addExecutionSegment
} from "./cpu.js";

import {
    calculateProcessMetrics
} from "./metrics.js";

import {
    numericIdCompare
} from "../utils/helpers.js";

const MAX_SIMULATION_TIME = 100000;

export function simulateProcesses(processes, settings) {
    if (!Array.isArray(processes) || processes.length === 0) {
        return null;
    }

    const algorithm = getAlgorithm(settings.algorithm);

    if (!algorithm) {
        throw new Error("Unknown scheduling algorithm.");
    }

    if (
        !Number.isInteger(settings.cpuCount) ||
        settings.cpuCount < 1 ||
        settings.cpuCount > 8
    ) {
        throw new Error("Invalid CPU count.");
    }

    if (
        settings.system === "ASYMMETRIC" &&
        settings.cpuCount < 2
    ) {
        throw new Error("Asymmetric architecture requires two CPUs.");
    }

    if (
        settings.system === "SMP" &&
        settings.cpuCount < 2
    ) {
        throw new Error("SMP requires at least two CPUs.");
    }

    if (
        algorithm.roundRobin &&
        (!Number.isInteger(settings.quantum) || settings.quantum < 1)
    ) {
        throw new Error("Invalid Round Robin quantum.");
    }

    const cpus = createCpus(
        settings.system,
        settings.cpuCount
    );

    const workers = getWorkerCpus(cpus);

    if (workers.length === 0) {
        throw new Error("No available worker CPUs.");
    }

    const jobs = processes.map(process => ({
        ...process,
        remaining: process.burst,
        completion: null,
        firstStart: null,
        started: false
    }));

    const steps = [];
    const finished = new Set();

    const rrQueue = [];
    const queuedIds = new Set();

    let expiredJobs = [];
    let time = 0;

    function isRunning(id) {
        return workers.some(
            cpu => cpu.current?.id === id
        );
    }

    function isFinished(job) {
        return job.remaining <= 0;
    }

    function addToRRQueue(job) {
        if (
            !job ||
            job.remaining <= 0 ||
            finished.has(job.id) ||
            isRunning(job.id) ||
            queuedIds.has(job.id)
        ) {
            return;
        }

        rrQueue.push(job);
        queuedIds.add(job.id);
    }

    function collectArrivals() {
        const arrived = jobs
            .filter(job =>
                job.arrival === time &&
                job.remaining > 0
            )
            .sort((a, b) =>
                numericIdCompare(a.id, b.id)
            );

        arrived.forEach(addToRRQueue);
    }

    function completeJob(job, cpu) {
        job.remaining = 0;
        job.completion = time;

        finished.add(job.id);

        steps.push({
            type: "finish",
            processId: job.id,
            id: job.id,
            cpuId: cpu.id,
            cpu: cpu.id,
            time
        });

        releaseProcess(cpu);
    }

    function startJob(job, cpu) {
        const assigned = assignProcess(cpu, job, time);

        if (!assigned) return false;

        if (job.firstStart === time) {
            steps.push({
                type: "start",
                processId: job.id,
                id: job.id,
                cpuId: cpu.id,
                cpu: cpu.id,
                time
            });
        }

        return true;
    }

    function getReadyJobs() {
        return jobs
            .filter(job =>
                job.arrival <= time &&
                job.remaining > 0
            )
            .sort(algorithm.compare);
    }

    function scheduleNonPreemptive() {
        const ready = getReadyJobs();

        workers.forEach(cpu => {
            if (cpu.current) return;

            const candidate = ready.find(job =>
                !isRunning(job.id)
            );

            if (candidate) {
                startJob(candidate, cpu);
            }
        });
    }

    function schedulePreemptive() {
        const selected = getReadyJobs().slice(
            0,
            workers.length
        );

        const selectedIds = new Set(
            selected.map(job => job.id)
        );

        workers.forEach(cpu => {
            if (
                cpu.current &&
                !selectedIds.has(cpu.current.id)
            ) {
                releaseProcess(cpu);
            }
        });

        selected.forEach(job => {
            if (isRunning(job.id)) return;

            const freeCpu = workers.find(
                cpu => !cpu.current
            );

            if (freeCpu) {
                startJob(job, freeCpu);
            }
        });
    }

    function scheduleRoundRobin() {
        /*
         * Novi procesi se dodaju pre procesa
         * kojima je upravo istekao kvantum.
         */
        collectArrivals();

        expiredJobs.forEach(addToRRQueue);
        expiredJobs = [];

        workers.forEach(cpu => {
            if (cpu.current) return;

            let job = null;

            while (rrQueue.length > 0) {
                const candidate = rrQueue.shift();

                queuedIds.delete(candidate.id);

                if (
                    candidate.remaining > 0 &&
                    !isRunning(candidate.id)
                ) {
                    job = candidate;
                    break;
                }
            }

            if (!job) return;

            startJob(job, cpu);

            cpu.sliceEnd =
                time + Math.min(
                    settings.quantum,
                    job.remaining
                );
        });
    }

    function executeOneUnit() {
        workers.forEach(cpu => {
            const job = cpu.current;

            if (!job) return;

            addExecutionSegment(
                cpu,
                job,
                time,
                time + 1
            );

            job.remaining -= 1;
        });

        time += 1;

        workers.forEach(cpu => {
            const job = cpu.current;

            if (!job) return;

            if (isFinished(job)) {
                completeJob(job, cpu);
                return;
            }

            if (
                algorithm.roundRobin &&
                time >= cpu.sliceEnd
            ) {
                const expired = releaseProcess(cpu);

                if (expired) {
                    expiredJobs.push(expired);
                }
            }
        });
    }

    while (
        finished.size < jobs.length &&
        time < MAX_SIMULATION_TIME
    ) {
        if (algorithm.roundRobin) {
            scheduleRoundRobin();
        } else {
            if (algorithm.preemptive) {
                schedulePreemptive();
            } else {
                scheduleNonPreemptive();
            }
        }

        executeOneUnit();
    }

    const results = jobs.map(calculateProcessMetrics);

    const timelines = Object.fromEntries(
        cpus.map(cpu => [
            cpu.id,
            cpu.segments
        ])
    );

    return {
        results,
        timelines,
        steps,
        error: finished.size !== jobs.length,
        finishedCount: finished.size,
        totalProcesses: jobs.length,
        totalTime: time
    };
}
