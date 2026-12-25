
"use strict";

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
        lblBurst: "Vreme izvršavanja",
        lblPeriod: "Period (T)",
        lblDeadline: "Relativni rok (D)",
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
        noProc: "Nema unetih procesa.",
        emptyHint: "Dodajte proces da biste pokrenuli simulaciju.",
        tableCaption: "Pregled procesa i rezultata simulacije.",
        avgTurn: "Prosečno vreme obilaska: ",
        avgWait: "Prosečno vreme čekanja: ",
        deadlineMet: "Ispunjen rok",
        deadlineMissed: "Probijen rok",
        delBtn: "Obriši",
        idle: "Neaktivno",
        incomplete: "Nije završeno",
        invalidInput: "Unesite ispravne celobrojne vrednosti.",
        invalidArrival: "Vreme dolaska mora biti ceo broj veći ili jednak nuli.",
        invalidBurst: "Vreme izvršavanja mora biti pozitivan ceo broj.",
        invalidPeriod: "Period mora biti pozitivan ceo broj.",
        invalidDeadline: "Rok mora biti pozitivan ceo broj.",
        invalidQuantum: "Kvantum mora biti pozitivan ceo broj.",
        invalidCpu: "Broj procesora nije ispravan.",
        invalidAsymmetricCpu: "Asimetrični sistem zahteva najmanje dva procesora.",
        invalidSmpCpu: "SMP sistem zahteva najmanje dva procesora.",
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
        descEdf: " EDF: prednost ima posao sa najbližim apsolutnim rokom.",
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
        execution: "Izvršavanje",
        changeLanguage: "Promeni jezik",
        changeTheme: "Promeni temu",
        displaySettings: "Podešavanja prikaza",
        processTable: "Tabela procesa",
        defaultDescription: "Izaberite algoritam i arhitekturu sistema."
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
        lblDeadline: "Relative Deadline (D)",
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
        noProc: "No processes available.",
        emptyHint: "Add a process to start the simulation.",
        tableCaption: "Overview of processes and simulation results.",
        avgTurn: "Average turnaround time: ",
        avgWait: "Average waiting time: ",
        deadlineMet: "Deadline met",
        deadlineMissed: "Deadline missed",
        delBtn: "Delete",
        idle: "Idle",
        incomplete: "Incomplete",
        invalidInput: "Enter valid integer values.",
        invalidArrival: "Arrival time must be a non-negative integer.",
        invalidBurst: "Burst time must be a positive integer.",
        invalidPeriod: "Period must be a positive integer.",
        invalidDeadline: "Deadline must be a positive integer.",
        invalidQuantum: "Quantum must be a positive integer.",
        invalidCpu: "Invalid CPU count.",
        invalidAsymmetricCpu: "Asymmetric architecture requires at least two CPUs.",
        invalidSmpCpu: "SMP requires at least two CPUs.",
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
        descEdf: " EDF: the job with the earliest absolute deadline has priority.",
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
        execution: "Execution",
        changeLanguage: "Change language",
        changeTheme: "Change theme",
        displaySettings: "Display settings",
        processTable: "Process table",
        defaultDescription: "Choose an algorithm and system architecture."
    }
};

let currentLanguage = "sr";

export function getCurrentLanguage() {
    return currentLanguage;
}

export function getTranslation(key) {
    return translations[currentLanguage][key] ?? key;
}

export function setLanguage(language) {
    if (!translations[language]) return false;

    currentLanguage = language;

    document.documentElement.dataset.lang = language;

    return true;
}

export function toggleLanguage() {
    setLanguage(currentLanguage === "sr" ? "en" : "sr");
    applyTranslations();

    return currentLanguage;
}

export function applyTranslations() {
    document.querySelectorAll("[data-i18n]").forEach(element => {
        const key = element.dataset.i18n;
        const translation = getTranslation(key);

        element.textContent = translation;
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(element => {
        const key = element.dataset.i18nAria;

        element.setAttribute(
            "aria-label",
            getTranslation(key)
        );
    });

    const languageButton = document.getElementById("langText");

    if (languageButton) {
        languageButton.textContent =
            currentLanguage === "sr" ? "EN" : "SR";
    }
}

export function initializeLanguage(savedLanguage) {
    const language =
        savedLanguage === "en" ? "en" : "sr";

    setLanguage(language);
    applyTranslations();
}
