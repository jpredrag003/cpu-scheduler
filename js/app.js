"use strict";

/* ==========================================
   CPU SCHEDULING SIMULATOR
   js/app.js
   ========================================== */

   
/* ---------- PREVODI ---------- */

const translations = {
    sr: {
        mainTitle: "Simulator CPU raspoređivanja",
        configTitle: "Konfiguracija sistema i procesa",
        lblArch: "Arhitektura",
        optSingle: "Jednoprocesorski",
        optSmp: "SMP (Simetrični)",
        optAsym: "Asimetrični (Master-Slave)",
        lblCpuCount: "Broj procesora",
        lblAlgo: "Algoritam",
        lblQuantum: "Kvantum (Q)",
        lblArrival: "Vreme dolaska",
        lblBurst: "Izvršavanje",
        lblPeriod: "Period (T)",
        lblDeadline: "Rok (D)",
        btnReset: "Resetuj sve",
        btnAdd: "Dodaj proces",
        tableTitle: "Pregled procesa i statistika",
        thProc: "Proces",
        thArrival: "Dolazak",
        thBurst: "Izvršavanje",
        thPeriod: "Period",
        thDeadline: "Rok",
        thComp: "Završetak",
        thTurnaround: "Vreme obilaska",
        thWaiting: "Vreme čekanja",
        thStatus: "Status roka",
        thAction: "Akcija",
        ganttTitle: "Gantt dijagram izvršavanja",
        calcTitle: "Detaljna računica",
        noProc: "Nema unetih procesa. Dodajte proces da biste pokrenuli simulaciju.",
        avgTurn: "Prosečno vreme obilaska: ",
        avgWait: "Prosečno vreme čekanja: ",
        deadlineMet: "Ispunjen rok",
        deadlineMissed: "Probijen rok",
        delBtn: "Obriši",
        idle: "Neaktivno",
        incomplete: "Nije završeno",
        invalidInput: "Unesite ispravne numeričke vrednosti.",
        invalidArrival: "Vreme dolaska ne može biti negativno.",
        invalidBurst: "Vreme izvršavanja mora biti veće od nule.",
        invalidQuantum: "Kvantum mora biti najmanje 1.",
        invalidCpu: "Broj procesora mora biti između 1 i 8.",
        simulationWarning: "Simulacija nije mogla biti završena.",
        cpuError: "Proverite broj procesora.",
        processAdded: "Proces je uspešno dodat.",
        processDeleted: "Proces je obrisan.",
        resetDone: "Lista procesa je resetovana.",
        sysSingle: "Jednoprocesorski sistem.",
        sysSmp: "Simetrični multiprocesorski sistem.",
        sysAsym: "Asimetrični multiprocesorski sistem.",
        descFcfs: " FCFS: procesi se izvršavaju redom dolaska.",
        descSjf: " SJF: prednost imaju procesi sa kraćim izvršavanjem.",
        descRr: " Round Robin: procesi dele procesorsko vreme po kvantumima.",
        descRms: " RMS: prioritet zavisi od perioda zadatka.",
        descEdf: " EDF: prednost ima spreman posao sa najbližim apsolutnim rokom.",
        cpu: "Procesor",
        completion: "završen",
        starts: "počinje izvršavanje",
        at: "u trenutku",
        formulaTurn: "Vreme obilaska",
        formulaWait: "Vreme čekanja",
        zoom: "Skala dijagrama",
        zoomOut: "Umanji",
        zoomIn: "Uvećaj",
        time: "Vreme",
        execution: "Izvršavanje"
    },

    en: {
        mainTitle: "CPU Scheduling Simulator",
        configTitle: "System and Process Configuration",
        lblArch: "Architecture",
        optSingle: "Uniprocessor",
        optSmp: "SMP (Symmetric)",
        optAsym: "Asymmetric (Master-Slave)",
        lblCpuCount: "CPU Count",
        lblAlgo: "Algorithm",
        lblQuantum: "Quantum (Q)",
        lblArrival: "Arrival Time",
        lblBurst: "Burst Time",
        lblPeriod: "Period (T)",
        lblDeadline: "Deadline (D)",
        btnReset: "Reset All",
        btnAdd: "Add Process",
        tableTitle: "Process Overview and Statistics",
        thProc: "Process",
        thArrival: "Arrival",
        thBurst: "Burst",
        thPeriod: "Period",
        thDeadline: "Deadline",
        thComp: "Completion",
        thTurnaround: "Turnaround",
        thWaiting: "Waiting",
        thStatus: "Deadline Status",
        thAction: "Action",
        ganttTitle: "CPU Execution Gantt Chart",
        calcTitle: "Detailed Calculation",
        noProc: "No processes available. Add a process to start the simulation.",
        avgTurn: "Average turnaround time: ",
        avgWait: "Average waiting time: ",
        deadlineMet: "Deadline met",
        deadlineMissed: "Deadline missed",
        delBtn: "Delete",
        idle: "Idle",
        incomplete: "Incomplete",
        invalidInput: "Enter valid numerical values.",
        invalidArrival: "Arrival time cannot be negative.",
        invalidBurst: "Burst time must be greater than zero.",
        invalidQuantum: "Quantum must be at least 1.",
        invalidCpu: "CPU count must be between 1 and 8.",
        simulationWarning: "Simulation could not be completed.",
        cpuError: "Check the CPU count.",
        processAdded: "Process successfully added.",
        processDeleted: "Process deleted.",
        resetDone: "Process list reset.",
        sysSingle: "Uniprocessor system.",
        sysSmp: "Symmetric multiprocessor system.",
        sysAsym: "Asymmetric multiprocessor system.",
        descFcfs: " FCFS: processes execute in arrival order.",
        descSjf: " SJF: shorter jobs have priority.",
        descRr: " Round Robin: processes share CPU time using fixed quanta.",
        descRms: " RMS: task priority depends on its period.",
        descEdf: " EDF: the ready job with the earliest absolute deadline has priority.",
        cpu: "CPU",
        completion: "completed",
        starts: "starts execution",
        at: "at time",
        formulaTurn: "Turnaround time",
        formulaWait: "Waiting time",
        zoom: "Chart scale",
        zoomOut: "Zoom out",
        zoomIn: "Zoom in",
        time: "Time",
        execution: "Execution"
    }
};

/* ---------- STANJE APLIKACIJE ---------- */

let processes = [];

let nextProcessId = 1;

let currentZoom = 1;

const processColors = [
    "#6366f1",
    "#f43f5e",
    "#10b981",
    "#8b5cf6",
    "#f59e0b",
    "#06b6d4",
    "#ec4899",
    "#64748b",
    "#84cc16",
    "#f97316",
    "#14b8a6",
    "#a855f7"
];

const colorAssignments = new Map();

/* ---------- POMOĆNE FUNKCIJE ---------- */

const $ = id => document.getElementById(id);

function lang() {
    return document.documentElement.dataset.lang || "sr";
}

function tr(key) {
    return translations[lang()][key] || key;
}

function getProcessColor(id) {
    if (!colorAssignments.has(id)) {
        const index = colorAssignments.size % processColors.length;
        colorAssignments.set(id, processColors[index]);
    }

    return colorAssignments.get(id);
}

function setVisible(element, visible) {
    if (element) {
        element.hidden = !visible;
    }
}

function setError(fieldId, messageKey) {
    const field = $(fieldId);
    if (!field) return;

    const group = field.closest(".input-group");

    if (!group) return;

    let error = group.querySelector(".field-error");

    if (!error) {
        error = document.createElement("small");
        error.className = "field-error";
        error.setAttribute("role", "alert");
        group.appendChild(error);
    }

    error.textContent = messageKey ? tr(messageKey) : "";

    field.setAttribute("aria-invalid", messageKey ? "true" : "false");

    if (!messageKey) {
        error.remove();
        field.removeAttribute("aria-invalid");
    }
}

function clearErrors() {
    [
        "arrivalTime",
        "burstTime",
        "periodInput",
        "deadlineInput",
        "cpuCountInput",
        "quantumInput"
    ].forEach(id => setError(id, null));
}

function notify(message) {
    const status = $("statusMessage");

    if (status) {
        status.textContent = message;
    }
}

function hideSimulationResults() {
    ["summarySection", "ganttSection", "calcSection"].forEach(id => {
        const element = $(id);

        if (element) {
            element.hidden = true;
        }
    });
}

/* ---------- LOKALIZACIJA ---------- */

function applyTranslations() {
    const dictionary = translations[lang()];

    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;

        if (dictionary[key]) {
            element.textContent = dictionary[key];
        }
    });

    const languageButton = $("langText");

    if (languageButton) {
        languageButton.textContent = lang() === "sr" ? "EN" : "SR";
    }

    updateDescription();
    renderTable();
}

function toggleLanguage() {
    const next = lang() === "sr" ? "en" : "sr";

    document.documentElement.dataset.lang = next;

    try {
        localStorage.setItem("lang", next);
    } catch (_) {}

    applyTranslations();
}

function updateDescription() {
    const algorithm = $("algorithmSelect").value;
    const system = $("systemType").value;

    const systemDescription = {
        SINGLE: tr("sysSingle"),
        SMP: tr("sysSmp"),
        ASYMMETRIC: tr("sysAsym")
    };

    const algorithmDescription = {
        FCFS: tr("descFcfs"),
        SJF: tr("descSjf"),
        RR: tr("descRr"),
        RMS: tr("descRms"),
        EDF: tr("descEdf")
    };

    const description = $("algoDesc");

    if (description) {
        description.textContent =
            (systemDescription[system] || "") +
            (algorithmDescription[algorithm] || "");
    }
}

/* ---------- TEMA ---------- */

function toggleTheme() {
    const current = document.documentElement.dataset.theme || "dark";

    const next = current === "dark" ? "light" : "dark";

    document.documentElement.dataset.theme = next;

    try {
        localStorage.setItem("theme", next);
    } catch (_) {}

    const icon = $("themeIcon");

    if (icon) {
        icon.textContent = next === "dark" ? "☀️" : "🌙";
    }

    const button = $("themeToggleBtn");

    if (button) {
        button.setAttribute("aria-pressed", String(next === "light"));
    }
}

function initSettings() {
    try {
        const theme = localStorage.getItem("theme");
        const language = localStorage.getItem("lang");

        if (theme === "light" || theme === "dark") {
            document.documentElement.dataset.theme = theme;
        }

        if (language === "sr" || language === "en") {
            document.documentElement.dataset.lang = language;
        }
    } catch (_) {}

    toggleThemeButtonInitial();
}

function toggleThemeButtonInitial() {
    const theme = document.documentElement.dataset.theme || "dark";

    const icon = $("themeIcon");

    if (icon) {
        icon.textContent = theme === "dark" ? "☀️" : "🌙";
    }

    const button = $("themeToggleBtn");

    if (button) {
        button.setAttribute("aria-pressed", String(theme === "light"));
    }
}

/* ---------- SISTEM ---------- */

function handleSystemChange() {
    const system = $("systemType").value;

    const cpuGroup = $("cpuCountGroup");

    if (cpuGroup) {
        cpuGroup.hidden = system === "SINGLE";
    }

    updateDescription();
    renderTable();
}

function handleAlgorithmChange() {
    const algorithm = $("algorithmSelect").value;

    setVisible($("quantumGroup"), algorithm === "RR");

    const realtime = algorithm === "EDF" || algorithm === "RMS";

    setVisible($("periodGroup"), realtime);
    setVisible($("deadlineGroup"), realtime);

    ["thPeriod", "thDeadline", "thRealTimeStatus"].forEach(id => {
        const element = $(id);

        if (element) {
            element.hidden = !realtime;
        }
    });

    updateDescription();
    renderTable();
}

/* ---------- PROCESI ---------- */

function addProcess() {
    clearErrors();

    const arrivalInput = $("arrivalTime");
    const burstInput = $("burstTime");
    const periodInput = $("periodInput");
    const deadlineInput = $("deadlineInput");

    const arrival = Number(arrivalInput.value);
    const burst = Number(burstInput.value);

    const period = Number(periodInput.value || 10);
    const deadline = Number(deadlineInput.value || 10);

    let valid = true;

    if (arrivalInput.value.trim() === "" || !Number.isFinite(arrival) || arrival < 0) {
        setError("arrivalTime", "invalidArrival");
        valid = false;
    }

    if (burstInput.value.trim() === "" || !Number.isFinite(burst) || burst <= 0) {
        setError("burstTime", "invalidBurst");
        valid = false;
    }

    if (!Number.isFinite(period) || period <= 0) {
        setError("periodInput", "invalidInput");
        valid = false;
    }

    if (!Number.isFinite(deadline) || deadline <= 0) {
        setError("deadlineInput", "invalidInput");
        valid = false;
    }

    if (!valid) return;

    const id = "P" + nextProcessId++;

    processes.push({
        id,
        arrival,
        burst,
        period,
        deadline
    });

    getProcessColor(id);

    arrivalInput.value = "0";
    burstInput.value = "5";
    periodInput.value = "10";
    deadlineInput.value = "10";

    renderTable();

    notify(`${id}: ${tr("processAdded")}`);
}

function deleteProcess(id) {
    const index = processes.findIndex(process => process.id === id);

    if (index === -1) return;

    processes.splice(index, 1);

    // ID i boja se ne menjaju za ostale procese.
    renderTable();

    notify(`${id}: ${tr("processDeleted")}`);
}

function resetProcesses() {
    processes = [];

    // Brojač se ne vraća na početak.
    // Time se sprečava ponovno korišćenje starih ID-jeva.
    colorAssignments.clear();

    renderTable();

    notify(tr("resetDone"));
}

/* ---------- VALIDACIJA PODEŠAVANJA ---------- */

function validateSettings() {
    clearErrors();

    const system = $("systemType").value;
    const algorithm = $("algorithmSelect").value;

    const cpuCount = system === "SINGLE"
        ? 1
        : Number($("cpuCountInput").value);

    const quantum = Number($("quantumInput").value);

    if (!Number.isInteger(cpuCount) || cpuCount < 1 || cpuCount > 8) {
        setError("cpuCountInput", "invalidCpu");
        return null;
    }

    if (algorithm === "RR" && (!Number.isFinite(quantum) || quantum < 1)) {
        setError("quantumInput", "invalidQuantum");
        return null;
    }

    return {
        system,
        algorithm,
        cpuCount,
        quantum
    };
}

/* ==========================================
   ALGORITMI RASPOREĐIVANJA
   ========================================== */

function simulate() {
    if (processes.length === 0) {
        return null;
    }

    const settings = validateSettings();

    if (!settings) {
        return null;
    }

    const {
        system,
        algorithm,
        cpuCount,
        quantum
    } = settings;

    const cpus = [];

    for (let i = 0; i < cpuCount; i++) {
        if (system === "ASYMMETRIC" && i === 0) {
            cpus.push({
                id: "Master CPU",
                available: false,
                segments: []
            });
        } else {
            cpus.push({
                id: `CPU ${i}`,
                available: true,
                segments: []
            });
        }
    }

    const workers = cpus.filter(cpu => cpu.available);

    const jobs = processes.map(process => ({
        ...process,
        remaining: process.burst,
        completion: null,
        firstStart: null,
        absDeadline: process.arrival + process.deadline,
        started: false
    }));

    const steps = [];

    let time = 0;

    const maxTime = 100000;

    const running = new Map();

    const rrQueue = [];

    const finished = new Set();

    function readyJobs() {
        return jobs.filter(job =>
            job.arrival <= time &&
            job.remaining > 0 &&
            !running.has(job.id)
        );
    }

    function compare(a, b) {
        if (algorithm === "SJF") {
            return a.burst - b.burst ||
                a.arrival - b.arrival ||
                a.id.localeCompare(b.id);
        }

        if (algorithm === "EDF") {
            return a.absDeadline - b.absDeadline ||
                a.arrival - b.arrival ||
                a.id.localeCompare(b.id);
        }

        if (algorithm === "RMS") {
            return a.period - b.period ||
                a.arrival - b.arrival ||
                a.id.localeCompare(b.id);
        }

        return a.arrival - b.arrival ||
            a.id.localeCompare(b.id);
    }

    function addSegment(cpu, job, start, end) {
        if (end <= start) return;

        const last = cpu.segments[cpu.segments.length - 1];

        if (
            last &&
            last.id === job.id &&
            last.end === start
        ) {
            last.end = end;
        } else {
            cpu.segments.push({
                id: job.id,
                start,
                end
            });
        }
    }

    function finishJob(job, finishTime) {
        job.remaining = 0;
        job.completion = finishTime;

        finished.add(job.id);

        steps.push({
            type: "finish",
            id: job.id,
            time: finishTime
        });
    }

    /*
       EDF i RMS su preemptivni algoritmi.
       Svaki posao može biti izvršavan na najviše jednom CPU-u.
    */

    function preemptiveSchedule() {
        const candidates = jobs
            .filter(job =>
                job.arrival <= time &&
                job.remaining > 0
            )
            .sort(compare);

        const selected = candidates.slice(0, workers.length);

        const selectedIds = new Set(
            selected.map(job => job.id)
        );

        workers.forEach(cpu => {
            const current = running.get(cpu.id);

            if (current && !selectedIds.has(current.id)) {
                running.delete(cpu.id);
                cpu.current = null;
            }
        });

        selected.forEach(job => {
            const alreadyRunning = [...running.values()]
                .some(item => item.id === job.id);

            if (alreadyRunning) return;

            const freeCpu = workers.find(cpu => !cpu.current);

            if (!freeCpu) return;

            freeCpu.current = job;

            running.set(freeCpu.id, job);

            if (!job.started) {
                job.started = true;
                job.firstStart = time;

                steps.push({
                    type: "start",
                    id: job.id,
                    cpu: freeCpu.id,
                    time
                });
            }
        });
    }

    function nonPreemptiveSchedule() {
        const ready = readyJobs().sort(compare);

        workers.forEach(cpu => {
            if (cpu.current) return;

            const job = ready.find(candidate =>
                ![...running.values()].some(
                    active => active.id === candidate.id
                )
            );

            if (!job) return;

            cpu.current = job;
            running.set(cpu.id, job);

            if (!job.started) {
                job.started = true;
                job.firstStart = time;

                steps.push({
                    type: "start",
                    id: job.id,
                    cpu: cpu.id,
                    time
                });
            }
        });
    }

    /*
       Round Robin koristi jedan zajednički FIFO red
       za sve raspoložive procesore.

       Proces se uklanja iz reda dok je aktivan.
       Ne može se istovremeno dodeliti drugom CPU-u.
    */

    function rrSchedule() {
        const arrived = jobs
            .filter(job =>
                job.arrival <= time &&
                job.remaining > 0 &&
                !runningHas(job.id) &&
                !rrQueue.includes(job.id)
            )
            .sort((a, b) =>
                a.arrival - b.arrival ||
                a.id.localeCompare(b.id)
            );

        arrived.forEach(job => rrQueue.push(job.id));

        workers.forEach(cpu => {
            if (cpu.current) return;

            while (rrQueue.length) {
                const id = rrQueue.shift();

                const job = jobs.find(item => item.id === id);

                if (
                    !job ||
                    job.remaining <= 0 ||
                    runningHas(job.id)
                ) {
                    continue;
                }

                cpu.current = job;
                running.set(cpu.id, job);

                cpu.sliceEnd = time + Math.min(quantum, job.remaining);

                if (!job.started) {
                    job.started = true;
                    job.firstStart = time;

                    steps.push({
                        type: "start",
                        id: job.id,
                        cpu: cpu.id,
                        time
                    });
                }

                break;
            }
        });
    }

    function runningHas(id) {
        return [...running.values()].some(job => job.id === id);
    }

    /*
       Simulacija se izvršava po događajima:
       dolazak, završetak, istek kvantuma ili preempcija.
    */

    while (finished.size < jobs.length && time < maxTime) {

        if (algorithm === "EDF" || algorithm === "RMS") {
            preemptiveSchedule();
        } else if (algorithm === "RR") {
            rrSchedule();
        } else {
            nonPreemptiveSchedule();
        }

        const nextArrival = jobs
            .filter(job =>
                job.remaining > 0 &&
                job.arrival > time
            )
            .reduce(
                (min, job) => Math.min(min, job.arrival),
                Infinity
            );

        const nextCompletion = workers
            .filter(cpu => cpu.current)
            .reduce((min, cpu) => {
                const job = cpu.current;

                const duration = algorithm === "RR"
                    ? Math.min(quantum, job.remaining)
                    : job.remaining;

                return Math.min(min, time + duration);
            }, Infinity);

        let nextTime = Math.min(nextArrival, nextCompletion);

        /*
           Kod EDF/RMS proverava se i dolazak novog
           procesa, jer novi posao može izazvati preempciju.
        */

        if (!Number.isFinite(nextTime)) {
            break;
        }

        if (nextTime <= time) {
            nextTime = time + 1;
        }

        workers.forEach(cpu => {
            const job = cpu.current;

            if (!job) return;

            const elapsed = nextTime - time;

            const actualElapsed = Math.min(
                elapsed,
                job.remaining
            );

            addSegment(cpu, job, time, time + actualElapsed);

            job.remaining -= actualElapsed;
        });

        time = nextTime;

        workers.forEach(cpu => {
            const job = cpu.current;

            if (!job) return;

            const finishedJob = job.remaining <= 0;

            const quantumExpired =
                algorithm === "RR" &&
                !finishedJob &&
                time >= cpu.sliceEnd;

            if (finishedJob) {
                finishJob(job, time);

                running.delete(cpu.id);
                cpu.current = null;

                return;
            }

            if (quantumExpired) {
                running.delete(cpu.id);
                cpu.current = null;

                rrQueue.push(job.id);
            }
        });
    }

    const results = jobs.map(job => {
        const completion = job.completion;

        const turnaround = completion === null
            ? null
            : completion - job.arrival;

        const waiting = turnaround === null
            ? null
            : turnaround - job.burst;

        return {
            ...job,
            turnaround,
            waiting,
            isMet: completion !== null &&
                completion <= job.absDeadline
        };
    });

    return {
        results,
        timelines: Object.fromEntries(
            cpus.map(cpu => [cpu.id, cpu.segments])
        ),
        steps,
        error: finished.size !== jobs.length
    };
}

/* ==========================================
   TABELA PROCESA
   ========================================== */

function renderTable() {
    const tbody = $("processTableBody");

    if (!tbody) return;

    tbody.innerHTML = "";

    const algorithm = $("algorithmSelect").value;

    const realtime =
        algorithm === "EDF" ||
        algorithm === "RMS";

    ["thPeriod", "thDeadline", "thRealTimeStatus"].forEach(id => {
        const element = $(id);

        if (element) {
            element.hidden = !realtime;
        }
    });

    if (processes.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 10;
        cell.className = "empty-state";
        cell.textContent = tr("noProc");

        row.appendChild(cell);
        tbody.appendChild(row);

        hideSimulationResults();

        return;
    }

    const output = simulate();

    if (!output) {
        hideSimulationResults();
        return;
    }

    if (output.error) {
        hideSimulationResults();
        notify(tr("simulationWarning"));
        return;
    }

    let totalTurnaround = 0;
    let totalWaiting = 0;
    let completed = 0;

    output.results.forEach(process => {
        const row = document.createElement("tr");

        const addCell = value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
            return cell;
        };

        const processCell = addCell(process.id);

        processCell.style.color = getProcessColor(process.id);
        processCell.style.fontWeight = "bold";

        addCell(process.arrival);
        addCell(process.burst);

        if (realtime) {
            addCell(process.period);
            addCell(process.deadline);
        }

        addCell(
            process.completion === null
                ? tr("incomplete")
                : process.completion
        );

        addCell(
            process.turnaround === null
                ? "—"
                : process.turnaround
        );

        addCell(
            process.waiting === null
                ? "—"
                : process.waiting
        );

        if (realtime) {
            const statusCell = document.createElement("td");
            const badge = document.createElement("span");

            badge.className = process.isMet
                ? "badge-success"
                : "badge-danger";

            badge.textContent = process.isMet
                ? tr("deadlineMet")
                : tr("deadlineMissed");

            statusCell.appendChild(badge);
            row.appendChild(statusCell);
        }

        const actionCell = document.createElement("td");
        const button = document.createElement("button");

        button.type = "button";
        button.className = "btn-danger";
        button.textContent = tr("delBtn");

        button.addEventListener("click", () => {
            deleteProcess(process.id);
        });

        actionCell.appendChild(button);
        row.appendChild(actionCell);

        tbody.appendChild(row);

        if (process.completion !== null) {
            totalTurnaround += process.turnaround;
            totalWaiting += process.waiting;
            completed++;
        }
    });

    renderSummary(totalTurnaround, totalWaiting, completed);

    renderCalculations(output.results, output.steps);

    renderGantt(output.timelines);
}

/* ---------- STATISTIKA ---------- */

function renderSummary(totalTurnaround, totalWaiting, completed) {
    const section = $("summarySection");

    if (!section) return;

    section.hidden = false;

    $("avgTurnaround").textContent =
        tr("avgTurn") +
        (completed
            ? (totalTurnaround / completed).toFixed(2)
            : "—");

    $("avgWaiting").textContent =
        tr("avgWait") +
        (completed
            ? (totalWaiting / completed).toFixed(2)
            : "—");
}

/* ---------- RAČUNICA ---------- */

function renderCalculations(results, steps) {
    const section = $("calcSection");
    const list = $("calcStepsList");

    if (!section || !list) return;

    list.innerHTML = "";

    results.forEach(process => {
        const item = document.createElement("li");

        if (process.completion === null) {
            item.textContent =
                `${process.id}: ${tr("incomplete")}`;

            list.appendChild(item);
            return;
        }

        item.textContent =
            `${process.id}: ${tr("formulaTurn")} = ` +
            `${process.completion} - ${process.arrival} = ` +
            `${process.turnaround}; ` +
            `${tr("formulaWait")} = ` +
            `${process.turnaround} - ${process.burst} = ` +
            `${process.waiting}`;

        list.appendChild(item);
    });

    steps.forEach(step => {
        const item = document.createElement("li");

        if (step.type === "start") {
            item.textContent =
                `${step.id} ${tr("starts")} ${step.cpu} ` +
                `${tr("at")} ${step.time}.`;
        } else {
            item.textContent =
                `${step.id} ${tr("completion")} ${step.time}.`;
        }

        list.appendChild(item);
    });

    section.hidden = false;
}

/* ==========================================
   GANTT DIJAGRAM
   ========================================== */

function renderGantt(timelines) {
    const section = $("ganttSection");
    const container = $("ganttChartsContainer");

    if (!section || !container) return;

    container.innerHTML = "";

    section.hidden = false;

    const allSegments = Object.values(timelines).flat();

    if (!allSegments.length) {
        container.textContent = tr("noProc");
        return;
    }

    const endTime = Math.max(
        ...allSegments.map(segment => segment.end),
        1
    );

    const scale = Math.max(40, 70 * currentZoom);

    const legend = document.createElement("div");
    legend.className = "gantt-legend";

    const ids = [...new Set(
        allSegments.map(segment => segment.id)
    )];

    ids.forEach(id => {
        const item = document.createElement("div");
        item.className = "legend-item";

        const color = document.createElement("span");
        color.className = "legend-color";
        color.style.backgroundColor = getProcessColor(id);

        const label = document.createElement("span");
        label.textContent = id;

        item.append(color, label);
        legend.appendChild(item);
    });

    container.appendChild(legend);

    const controls = document.createElement("div");
    controls.className = "gantt-controls";

    const zoomOut = document.createElement("button");
    zoomOut.type = "button";
    zoomOut.textContent = "− " + tr("zoomOut");

    zoomOut.addEventListener("click", () => {
        currentZoom = Math.max(0.5, currentZoom - 0.25);
        renderGantt(timelines);
    });

    const zoomLabel = document.createElement("span");
    zoomLabel.textContent =
        `${tr("zoom")}: ${Math.round(currentZoom * 100)}%`;

    const zoomIn = document.createElement("button");
    zoomIn.type = "button";
    zoomIn.textContent = "+ " + tr("zoomIn");

    zoomIn.addEventListener("click", () => {
        currentZoom = Math.min(4, currentZoom + 0.25);
        renderGantt(timelines);
    });

    controls.append(zoomOut, zoomLabel, zoomIn);
    container.appendChild(controls);

    Object.entries(timelines).forEach(([cpuName, segments]) => {
        const row = document.createElement("div");
        row.className = "cpu-row";

        const label = document.createElement("div");
        label.className = "cpu-label";
        label.textContent = cpuName;

        const wrapper = document.createElement("div");
        wrapper.className = "gantt-track-wrapper";

        const chart = document.createElement("div");
        chart.className = "gantt-chart";

        chart.style.width =
            `${Math.max(100, endTime * scale)}px`;

        chart.style.minWidth =
            `${Math.max(100, endTime * scale)}px`;

        const sorted = [...segments].sort(
            (a, b) => a.start - b.start
        );

        let cursor = 0;

        sorted.forEach(segment => {
            if (segment.start > cursor) {
                const idle = document.createElement("div");

                idle.className = "gantt-block gantt-empty";

                idle.style.width =
                    `${(segment.start - cursor) * scale}px`;

                idle.textContent = tr("idle");

                chart.appendChild(idle);
            }

            const block = document.createElement("div");

            block.className = "gantt-block";

            block.style.width =
                `${(segment.end - segment.start) * scale}px`;

            block.style.backgroundColor =
                getProcessColor(segment.id);

            const name = document.createElement("b");
            name.textContent = segment.id;

            const time = document.createElement("span");
            time.className = "sub-time";
            time.textContent =
                `[${segment.start} - ${segment.end}]`;

            block.append(name, time);

            block.title =
                `${segment.id}: ${segment.start} - ${segment.end}`;

            chart.appendChild(block);

            cursor = segment.end;
        });

        if (cursor < endTime) {
            const idle = document.createElement("div");

            idle.className = "gantt-block gantt-empty";

            idle.style.width =
                `${(endTime - cursor) * scale}px`;

            idle.textContent = tr("idle");

            chart.appendChild(idle);
        }

        wrapper.appendChild(chart);

        row.append(label, wrapper);

        container.appendChild(row);
    });

    /*
       Zajednička horizontalna skala.
       Svaki CPU red ima sopstveni skrol.
    */
}

/* ==========================================
   POVEZIVANJE DOGAĐAJA
   ========================================== */

function connectApplication() {
    initSettings();

    const addButton = $("addProcessBtn");
    const resetButton = $("resetProcessesBtn");

    if (addButton) {
        addButton.addEventListener("click", addProcess);
    }

    if (resetButton) {
        resetButton.addEventListener("click", resetProcesses);
    }

    const system = $("systemType");

    if (system) {
        system.addEventListener("change", handleSystemChange);
    }

    const algorithm = $("algorithmSelect");

    if (algorithm) {
        algorithm.addEventListener("change", handleAlgorithmChange);
    }

    const themeButton = $("themeToggleBtn");

    if (themeButton) {
        themeButton.addEventListener("click", toggleTheme);
    }

    const languageButton = $("langToggleBtn");

    if (languageButton) {
        languageButton.addEventListener("click", toggleLanguage);
    }

    const cpuInput = $("cpuCountInput");

    if (cpuInput) {
        cpuInput.addEventListener("change", renderTable);
    }

    const quantumInput = $("quantumInput");

    if (quantumInput) {
        quantumInput.addEventListener("change", renderTable);
    }

    /*
       Početni procesi.
       ID-jevi su trajni i ne zavise od pozicije u nizu.
    */

    const initialProcesses = [
        { arrival: 0, burst: 8, period: 10, deadline: 10 },
        { arrival: 1, burst: 4, period: 15, deadline: 15 },
        { arrival: 2, burst: 6, period: 20, deadline: 20 },
        { arrival: 3, burst: 5, period: 25, deadline: 25 }
    ];

    initialProcesses.forEach(process => {
        const id = "P" + nextProcessId++;

        processes.push({
            id,
            ...process
        });

        getProcessColor(id);
    });

    applyTranslations();

    handleSystemChange();
    handleAlgorithmChange();

    renderTable();
}

/* ---------- POKRETANJE ---------- */

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        connectApplication,
        { once: true }
    );
} else {
    connectApplication();
}
