
"use strict";

(function (global) {

    const translations = {

        sr: {
            appName: "Simulator CPU raspoređivanja",
            mainTitle: "Simulator CPU Raspoređivanja",
            description: "Izaberite algoritam, arhitekturu sistema i pratite izvršavanje procesa.",

            configTitle: "⚙️ Konfiguracija sistema i procesa",

            lblArch: "Arhitektura",
            lblCpuCount: "Broj procesora",
            lblAlgo: "Algoritam",
            lblQuantum: "Kvantum (Q)",
            lblArrival: "Vreme dolaska",
            lblBurst: "Vreme izvršavanja",
            lblPeriod: "Period (T)",
            lblDeadline: "Rok (D)",

            optSingle: "Jednoprocesorski",
            optSmp: "SMP (Simetrični)",
            optAsym: "Asimetrični (Master-Slave)",

            algoFCFS: "First Come First Served (FCFS)",
            algoSJF: "Shortest Job First (SJF)",
            algoRR: "Round Robin (RR)",
            algoRMS: "Rate Monotonic (RMS)",
            algoEDF: "Earliest Deadline First (EDF)",

            descFcfs: "FCFS: Procesi se izvršavaju redosledom dolaska.",
            descSjf: "SJF: Prednost imaju procesi sa kraćim vremenom izvršavanja.",
            descRr: "Round Robin: Procesi dobijaju vremenske kvantume.",
            descRms: "RMS: Prioritet zavisi od perioda zadatka.",
            descEdf: "EDF: Prioritet ima spreman proces sa najbližim apsolutnim rokom.",

            sysSingle: "Jednoprocesorski sistem.",
            sysSmp: "Simetrični multiprocesorski sistem.",
            sysAsym: "Asimetrični multiprocesorski sistem.",

            btnAdd: "Dodaj proces",
            btnReset: "Resetuj sve",
            btnDelete: "Obriši",
            btnRun: "Pokreni simulaciju",
            btnZoomIn: "Uvećaj",
            btnZoomOut: "Umanji",
            btnZoomReset: "Resetuj zum",

            tableTitle: "📋 Pregled procesa i statistika",

            thProc: "Proces",
            thArrival: "Dolazak",
            thBurst: "Izvršavanje",
            thPeriod: "Period (T)",
            thDeadline: "Rok (D)",
            thComp: "Završetak",
            thTurnaround: "Vreme obilaska",
            thWaiting: "Vreme čekanja",
            thStatus: "Status roka",
            thAction: "Akcija",

            noProc: "Nema unetih procesa.",
            noProcDescription: "Dodajte prvi proces pomoću forme iznad.",

            resultsTitle: "Rezultati simulacije",
            avgTurn: "Prosečno vreme obilaska: ",
            avgWait: "Prosečno vreme čekanja: ",

            incomplete: "Nije završeno",
            deadlineMet: "Ispunjen rok",
            deadlineMissed: "PROBIJEN ROK",

            calcTitle: "📐 Detaljna računica i koraci izračunavanja",
            calculationTurnaround: "Vreme obilaska",
            calculationWaiting: "Vreme čekanja",

            processStarted: "Proces",
            processStartedAt: "počinje izvršavanje na",
            processFinished: "je završen u trenutku",

            ganttTitle: "📊 Gantt dijagram izvršavanja po procesorima",
            ganttLegend: "Legenda procesa",
            ganttCpu: "Procesor",
            ganttIdle: "Neaktivan",
            ganttEnd: "Kraj",
            ganttTime: "Vreme",
            ganttProcess: "Proces",
            ganttZoom: "Skala dijagrama",

            validationTitle: "Proverite unete podatke.",
            invalidInput: "Unesite ispravne numeričke vrednosti.",
            invalidArrival: "Vreme dolaska mora biti 0 ili veće.",
            invalidBurst: "Vreme izvršavanja mora biti veće od 0.",
            invalidQuantum: "Kvantum mora biti pozitivan ceo broj.",
            invalidCpu: "Broj procesora mora biti između 2 i 8.",
            invalidPeriod: "Period mora biti veći od 0.",
            invalidDeadline: "Rok mora biti veći od 0.",
            invalidArchitecture: "Izabrana arhitektura nije podržana.",
            invalidProcess: "Izabrani proces ne postoji.",
            invalidSettings: "Podešavanja simulacije nisu ispravna.",

            processAdded: "Proces je uspešno dodat.",
            processDeleted: "Proces je uspešno obrisan.",
            processesReset: "Lista procesa je resetovana.",
            simulationCompleted: "Simulacija je uspešno završena.",
            simulationFailed: "Simulacija nije mogla da se završi.",
            simulationEmpty: "Dodajte najmanje jedan proces pre simulacije.",

            mathUnavailable: "Matematički prikaz nije dostupan.",
            mathFallback: "Formula je prikazana u tekstualnom obliku.",

            langToggle: "Promeni jezik",
            themeToggle: "Promeni temu",
            processTableLabel: "Tabela procesa",
            ganttRegionLabel: "Grafički prikaz raspoređivanja procesa",

            themeDark: "Tamna tema",
            themeLight: "Svetla tema",

            yes: "Da",
            no: "Ne",
            loading: "Učitavanje...",
            error: "Greška",
            success: "Uspešno",
            warning: "Upozorenje",
            noGanttData: "Nema podataka za prikaz Gantt dijagrama.",
            idle: "Slobodno",

            process: "Proces",
            avgTurn: "Prosečno vreme obilaska:",
            avgWait: "Prosečno vreme čekanja:",
            turnaroundFormula: "Vreme obilaska",
            waitingFormula: "Vreme čekanja",
            completionTime: "Vreme završetka",
            absoluteDeadline: "Apsolutni rok",
            deadlineMet: "Rok je ispunjen",
            deadlineMissed: "Rok je probijen",
            incomplete: "Nije završeno",
            algorithmSteps: "Koraci izvršavanja algoritma",
            processCalculations: "Izračunavanje po procesima"
        },

        en: {
            appName: "CPU Scheduling Simulator",
            mainTitle: "CPU Scheduling Simulator",
            description: "Choose an algorithm and system architecture and observe process execution.",

            configTitle: "⚙️ System and Process Configuration",

            lblArch: "Architecture",
            lblCpuCount: "CPU Count",
            lblAlgo: "Algorithm",
            lblQuantum: "Quantum (Q)",
            lblArrival: "Arrival Time",
            lblBurst: "Burst Time",
            lblPeriod: "Period (T)",
            lblDeadline: "Deadline (D)",

            optSingle: "Uniprocessor",
            optSmp: "SMP (Symmetric)",
            optAsym: "Asymmetric (Master-Slave)",

            algoFCFS: "First Come First Served (FCFS)",
            algoSJF: "Shortest Job First (SJF)",
            algoRR: "Round Robin (RR)",
            algoRMS: "Rate Monotonic (RMS)",
            algoEDF: "Earliest Deadline First (EDF)",

            descFcfs: "FCFS: Processes execute in arrival order.",
            descSjf: "SJF: Shorter burst times have priority.",
            descRr: "Round Robin: Processes receive fixed time quanta.",
            descRms: "RMS: Priority depends on task period.",
            descEdf: "EDF: The ready process with the earliest absolute deadline has priority.",

            sysSingle: "Uniprocessor system.",
            sysSmp: "Symmetric multiprocessor system.",
            sysAsym: "Asymmetric multiprocessor system.",

            btnAdd: "Add Process",
            btnReset: "Reset All",
            btnDelete: "Delete",
            btnRun: "Run Simulation",
            btnZoomIn: "Zoom In",
            btnZoomOut: "Zoom Out",
            btnZoomReset: "Reset Zoom",

            tableTitle: "📋 Process Overview & Statistics",

            thProc: "Process",
            thArrival: "Arrival",
            thBurst: "Burst",
            thPeriod: "Period (T)",
            thDeadline: "Deadline (D)",
            thComp: "Completion",
            thTurnaround: "Turnaround Time",
            thWaiting: "Waiting Time",
            thStatus: "Deadline Status",
            thAction: "Action",

            noProc: "No processes entered.",
            noProcDescription: "Add your first process using the form above.",

            resultsTitle: "Simulation Results",
            avgTurn: "Average Turnaround Time: ",
            avgWait: "Average Waiting Time: ",

            incomplete: "Not completed",
            deadlineMet: "Deadline Met",
            deadlineMissed: "DEADLINE MISSED",

            calcTitle: "📐 Detailed Step-by-Step Calculation",
            calculationTurnaround: "Turnaround Time",
            calculationWaiting: "Waiting Time",

            processStarted: "Process",
            processStartedAt: "starts execution on",
            processFinished: "finished at time",

            ganttTitle: "📊 CPU Execution Gantt Chart",
            ganttLegend: "Process Legend",
            ganttCpu: "CPU",
            ganttIdle: "Idle",
            ganttEnd: "End",
            ganttTime: "Time",
            ganttProcess: "Process",
            ganttZoom: "Chart Scale",

            validationTitle: "Please check the entered values.",
            invalidInput: "Enter valid numerical values.",
            invalidArrival: "Arrival time must be 0 or greater.",
            invalidBurst: "Burst time must be greater than 0.",
            invalidQuantum: "Quantum must be a positive integer.",
            invalidCpu: "CPU count must be between 2 and 8.",
            invalidPeriod: "Period must be greater than 0.",
            invalidDeadline: "Deadline must be greater than 0.",
            invalidArchitecture: "The selected architecture is not supported.",
            invalidProcess: "The selected process does not exist.",
            invalidSettings: "Simulation settings are invalid.",

            processAdded: "Process successfully added.",
            processDeleted: "Process successfully deleted.",
            processesReset: "Process list has been reset.",
            simulationCompleted: "Simulation completed successfully.",
            simulationFailed: "Simulation could not be completed.",
            simulationEmpty: "Add at least one process before running the simulation.",

            mathUnavailable: "Mathematical rendering is unavailable.",
            mathFallback: "The formula is displayed in plain text.",

            langToggle: "Change language",
            themeToggle: "Change theme",
            processTableLabel: "Process table",
            ganttRegionLabel: "Process scheduling visualization",

            themeDark: "Dark theme",
            themeLight: "Light theme",

            yes: "Yes",
            no: "No",
            loading: "Loading...",
            error: "Error",
            success: "Success",
            warning: "Warning",
            noGanttData: "No data available for the Gantt chart.",
            idle: "Idle",

            process: "Process",
            avgTurn: "Average turnaround time:",
            avgWait: "Average waiting time:",
            turnaroundFormula: "Turnaround time",
            waitingFormula: "Waiting time",
            completionTime: "Completion time",
            absoluteDeadline: "Absolute deadline",
            deadlineMet: "Deadline met",
            deadlineMissed: "Deadline missed",
            incomplete: "Not completed",
            algorithmSteps: "Algorithm execution steps",
            processCalculations: "Per-process calculations"

        }

    };

    let currentLanguage = "sr";

    function setLanguage(language) {

        if (!translations[language]) {
            language = "sr";
        }

        currentLanguage = language;

        document.documentElement.setAttribute(
            "data-lang",
            language
        );

        document.documentElement.setAttribute(
            "lang",
            language
        );

        applyTranslations();

        try {
            localStorage.setItem("lang", language);
        } catch (error) {
            // Aplikacija radi i bez localStorage podrške.
        }

        return currentLanguage;
    }

    function getLanguage() {
        return currentLanguage;
    }

    function t(key, replacements = {}) {

        const dictionary =
            translations[currentLanguage] || translations.sr;

        let value = dictionary[key];

        if (value === undefined) {
            value = translations.sr[key];
        }

        if (value === undefined) {
            return key;
        }

        Object.entries(replacements).forEach(
            ([placeholder, replacement]) => {

                value = value.replaceAll(
                    `{${placeholder}}`,
                    String(replacement)
                );

            }
        );

        return value;
    }

    function applyTranslations() {

        const dictionary =
            translations[currentLanguage] || translations.sr;

        document.querySelectorAll("[data-i18n]").forEach(element => {

            const key = element.dataset.i18n;

            if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
                element.textContent = dictionary[key];
            }

        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {

            const key = element.dataset.i18nPlaceholder;

            if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
                element.placeholder = dictionary[key];
            }

        });

        document.querySelectorAll("[data-i18n-title]").forEach(element => {

            const key = element.dataset.i18nTitle;

            if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
                element.title = dictionary[key];
            }

        });

        document.querySelectorAll("[data-i18n-aria]").forEach(element => {

            const key = element.dataset.i18nAria;

            if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
                element.setAttribute(
                    "aria-label",
                    dictionary[key]
                );
            }

        });

    }

    global.I18N = Object.freeze({
        translations,
        t,
        setLanguage,
        getLanguage,
        applyTranslations
    });

    const savedLanguage = (() => {

        try {
            return localStorage.getItem("lang") || "sr";
        } catch (error) {
            return "sr";
        }

    })();

    setLanguage(savedLanguage);

})(window);
