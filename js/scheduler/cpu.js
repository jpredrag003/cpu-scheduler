
"use strict";

export function createCpus(system, cpuCount) {
    if (!Number.isInteger(cpuCount) || cpuCount < 1 || cpuCount > 8) {
        throw new RangeError("CPU count must be between 1 and 8.");
    }

    if (system === "SINGLE" && cpuCount !== 1) {
        throw new Error("SINGLE architecture requires exactly one CPU.");
    }

    if (
        (system === "SMP" || system === "ASYMMETRIC") &&
        cpuCount < 2
    ) {
        throw new Error(`${system} requires at least two CPUs.`);
    }

    const cpus = [];

    for (let i = 0; i < cpuCount; i++) {
        const isMaster =
            system === "ASYMMETRIC" && i === 0;

        cpus.push({
            id: isMaster ? "Master CPU" : `CPU ${i}`,
            index: i,
            role: isMaster ? "MASTER" : "WORKER",
            available: !isMaster,
            current: null,
            sliceEnd: null,
            segments: []
        });
    }

    return cpus;
}

export function getWorkerCpus(cpus) {
    return cpus.filter(cpu =>
        cpu.available && cpu.role === "WORKER"
    );
}

export function assignProcess(cpu, job, time) {
    if (!cpu || !cpu.available || cpu.current) {
        return false;
    }

    if (!job || job.remaining <= 0) {
        return false;
    }

    cpu.current = job;

    if (!job.started) {
        job.started = true;
        job.firstStart = time;
    }

    return true;
}

export function releaseProcess(cpu) {
    if (!cpu) return null;

    const job = cpu.current;

    cpu.current = null;
    cpu.sliceEnd = null;

    return job;
}

export function addExecutionSegment(cpu, job, start, end) {
    if (!cpu || !job || end <= start) return;

    const last = cpu.segments[cpu.segments.length - 1];

    if (
        last &&
        last.id === job.id &&
        last.end === start
    ) {
        last.end = end;
        return;
    }

    cpu.segments.push({
        id: job.id,
        start,
        end
    });
}
