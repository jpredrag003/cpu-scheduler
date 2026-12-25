
"use strict";

export function calculateProcessMetrics(job) {
    const completed = job.completion !== null;

    const turnaround = completed
        ? job.completion - job.arrival
        : null;

    const waiting = completed
        ? turnaround - job.burst
        : null;

    const response = job.firstStart !== null
        ? job.firstStart - job.arrival
        : null;

    const absoluteDeadline =
        job.arrival + job.deadline;

    return {
        ...job,
        turnaround,
        waiting,
        response,
        absoluteDeadline,
        isMet: completed &&
            job.completion <= absoluteDeadline
    };
}

export function calculateAverage(results, property) {
    const completed = results.filter(result =>
        Number.isFinite(result[property])
    );

    if (completed.length === 0) {
        return null;
    }

    const total = completed.reduce(
        (sum, result) => sum + result[property],
        0
    );

    return total / completed.length;
}

export function calculateSummary(results) {
    return {
        total: results.length,

        completed: results.filter(
            result => result.completion !== null
        ).length,

        incomplete: results.filter(
            result => result.completion === null
        ).length,

        averageTurnaround: calculateAverage(
            results,
            "turnaround"
        ),

        averageWaiting: calculateAverage(
            results,
            "waiting"
        ),

        averageResponse: calculateAverage(
            results,
            "response"
        ),

        deadlinesMet: results.filter(
            result => result.completion !== null && result.isMet
        ).length,

        deadlinesMissed: results.filter(
            result => result.completion !== null && !result.isMet
        ).length
    };
}
