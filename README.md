# Simulator CPU raspoređivanja

**Simulator CPU raspoređivanja** (*CPU Scheduling Simulator*) je interaktivna web aplikacija zasnovana na čistom HTML5, CSS3 i modularnom JavaScript-u (ES moduli) koja simulira i vizuelizuje raspoređivanje procesa na jednoprocesorskim i višeprocesorskim sistemima. Aplikacija radi direktno u pregledaču bez potrebe za build alatima ili eksternim zavisnostima, a korisnicima omogućava upoređivanje klasičnih i real-time algoritama kroz dinamičku tabelu rezultata, detaljnu računicu i interaktivni Gantt dijagram sa kontrolom zuma.

## Ključne funkcionalnosti

Aplikacija podržava konfigurisanje arhitekture sistema, dodavanje i brisanje procesa u realnom vremenu, kao i automatsko ponovno pokretanje simulacije pri svakoj promeni parametara. Pri prvom učitavanju automatski se inicijalizuje skup od četiri primer-procesa (`P1`–`P4`) kako bi korisnik odmah mogao da vidi rad simulacije.

- **Podržane arhitekture sistema:** jednoprocesorska (`SINGLE`), simetrična multiprocesorska (`SMP`) i asimetrična Master-Slave arhitektura (`ASYMMETRIC`), uz podršku za 2 do 8 procesora kod višeprocesorskih sistema.
- **Pet algoritama raspoređivanja:** FCFS, SJF, Round Robin (RR), Rate Monotonic Scheduling (RMS) i Earliest Deadline First (EDF).
- **Interaktivni Gantt dijagram:** prikaz izvršavanja po svakom procesoru uz zajedničku vremensku osu, sinhronizovano horizontalno skrolovanje, legendu boja sa automatskim prilagođavanjem kontrasta teksta, prikaz neaktivnih (`idle`) intervala i zumiranje od 50% do 400%.
- **Detaljne metrike i koraci:** izračunavanje vremena završetka, vremena obilaska (*turnaround time*), vremena čekanja (*waiting time*), prosečnih vrednosti i statusa ispunjenosti roka za real-time algoritme, uz hronološki ispis početka i završetka svakog procesa.
- **Dvojezični interfejs i teme:** podrška za srpski (`sr`, podrazumevano) i engleski (`en`) jezik, kao i tamna (`dark`, podrazumevano) i svetla (`light`) tema sa čuvanjem podešavanja u `localStorage`.
- **Pristupačnost i validacija:** stroga celobrojna validacija ulaznih vrednosti sa inline porukama o greškama, `aria-live` obaveštenja za čitače ekrana, podrška za navigaciju tastaturom, `forced-colors` režim visokog kontrasta i `prefers-reduced-motion`.

## Podržane arhitekture i algoritmi

U modulu `js/scheduler/cpu.js` definisane su tri sistemske arhitekture:

- **`SINGLE`:** dostupan je isključivo jedan radni procesor (`CPU 0`).
- **`SMP`:** svi procesori (2 do 8) ravnopravno imaju ulogu radnih jedinica (`WORKER`).
- **`ASYMMETRIC` (2 do 8 procesora):** `CPU 0` je rezervisan kao Master CPU (`available: false`) i ne izvršava korisničke procese, dok preostali procesori (`CPU 1` do `CPU n-1`) rade kao `WORKER` čvorovi.

| Algoritam | Tip | Kriterijum prioriteta | Tie-break pravilo | Dodatni parametri |
| :--- | :--- | :--- | :--- | :--- |
| **FCFS** (First Come First Served) | Nepreemptivni | Vreme dolaska (`arrival`) | Numerički ID procesa | Nema |
| **SJF** (Shortest Job First) | Nepreemptivni | Vreme izvršavanja (`burst`) | Dolazak, zatim ID | Nema |
| **RR** (Round Robin) | Preemptivni | FIFO red po vremenskom kvantumu | Dolazak, zatim ID | Kvantum `Q >= 1` (podrazumevano `2`) |
| **RMS** (Rate Monotonic) | Preemptivni | Kraći period (`period`) | Dolazak, zatim ID | Period `T`, relativni rok `D` |
| **EDF** (Earliest Deadline First) | Preemptivni | Najbliži apsolutni rok (`arrival + deadline`) | Dolazak, zatim ID | Period `T`, relativni rok `D` |

Kod algoritma **Round Robin** (`js/scheduler/scheduler.js`), novi procesi koji pristignu u trenutnom taktu dodaju se u FIFO red pre procesa kojima je u istom trenutku istekao vremenski kvantum.

> **Napomena o modelu real-time algoritama:** Za RMS i EDF simulator trenutno obrađuje jednokratne poslove (konačne CPU burst-ove), bez automatskog periodičnog ponavljanja instanci zadataka.

## Metrike simulacije i podrazumevani primeri

Simulacioni engine (`js/scheduler/scheduler.js`) radi diskretno po jednoj vremenskoj jedinici (`time += 1`), uz bezbednosno ograničenje `MAX_SIMULATION_TIME = 100000`. Za svaki završeni proces u modulu `js/scheduler/metrics.js` računaju se:

- **Vreme obilaska:** `T_turnaround = T_completion - T_arrival`
- **Vreme čekanja:** `T_waiting = T_turnaround - T_burst`
- **Vreme odziva:** `T_response = T_firstStart - T_arrival`
- **Apsolutni rok:** `D_abs = T_arrival + D_rel` (rok je ispunjen ukoliko važi `T_completion <= D_abs`)

Vreme odziva i njegov prosek izračunavaju se u modulu metrika, ali se trenutno ne prikazuju u tabeli ni rezimeu.

U rezimeu se prikazuju prosečno vreme obilaska i prosečno vreme čekanja za sve završene procese, zaokruženo na dve decimale. Početni skup podataka učitan pri pokretanju čine četiri procesa, uz podrazumevana podešavanja **SMP**, **2 procesora**, algoritam **FCFS** i kvantum **2**:

| Proces | Vreme dolaska | Vreme izvršavanja | Period | Rok |
| :--- | :---: | :---: | :---: | :---: |
| `P1` | `0` | `8` | `10` | `10` |
| `P2` | `1` | `4` | `15` | `15` |
| `P3` | `2` | `6` | `20` | `20` |
| `P4` | `3` | `5` | `25` | `25` |

## Struktura projekta

Aplikacija je organizovana u modularnu arhitekturu koju pokreće `index.html` preko `js/main.js`. Ispod je pregled aktivnih fajlova i njihovih odgovornosti:

| Putanja | Uloga |
| :--- | :--- |
| `index.html` | Glavni HTML dokument, forma za unos, tabela, sekcije za rezime, računicu i Gantt dijagram |
| `style.css` | CSS promenljive za tamnu i svetlu temu, responzivni raspored (`768px`, `420px`), stilovi za Gantt i pristupačnost |
| `js/main.js` | Ulazna tačka; učitava sačuvani jezik i inicijalizuje aplikaciju na `DOMContentLoaded` |
| `js/app.js` | Orkestrator aplikacije: upravlja životnim ciklusom simulacije, vidljivošću polja, primer-procesima i događajima |
| `js/core/state.js` | Centralizovano stanje (lista procesa, brojač ID-jeva, mapa boja, poslednji rezultat simulacije) |
| `js/core/settings.js` | Podrazumevana i trenutna podešavanja sistema, kao i pomoćne funkcije za broj radnih procesora |
| `js/core/events.js` | Povezivanje DOM događaja za formu, dugmad, selektore i prekidače teme/jezika |
| `js/algorithms/index.js` | Registar svih algoritama (FCFS, SJF, RR, RMS, EDF) |
| `js/algorithms/fcfs.js`, `sjf.js`, `rr.js`, `rms.js`, `edf.js` | Pojedinačne implementacije komparatora i metapodataka svakog algoritma |
| `js/scheduler/cpu.js` | Kreiranje procesora, dodela i oslobađanje procesa i spajanje susednih segmenata izvršavanja |
| `js/scheduler/scheduler.js` | Glavni simulacioni engine za nepreemptivno, preemptivno i Round Robin raspoređivanje |
| `js/scheduler/metrics.js` | Izračunavanje pojedinačnih i prosečnih metrika performansi |
| `js/rendering/table.js` | Generisanje tabele procesa sa dinamičkim real-time kolonama i dugmetom za brisanje |
| `js/rendering/gantt.js` | Renderovanje Gantt dijagrama, vremenske ose, legende i kontrola zuma (`0.5x–4x`, skala `2–70 px`, maks. širina `12000 px`) |
| `js/rendering/summary.js` | Prikaz prosečnog vremena obilaska i čekanja |
| `js/rendering/calculations.js` | Prikaz formula i hronoloških koraka simulacije |
| `js/services/i18n.js` | Prevodi za srpski i engleski jezik i primena `data-i18n` / `data-i18n-aria` atributa |
| `js/services/theme.js` | Upravljanje tamnom i svetlom temom preko `data-theme` atributa |
| `js/services/storage.js` | Sigurno čitanje i upis teme (`cpuSimulatorTheme`) i jezika (`cpuSimulatorLanguage`) u `localStorage` |
| `js/services/validation.js` | Celobrojna validacija procesa i sistemskih podešavanja uz prikaz grešaka po poljima |
| `js/utils/colors.js` | Paleta od 12 boja za procese i izračunavanje kontrastne boje teksta pomoću relativne luminancije |
| `js/utils/helpers.js` | Pomoćne funkcije (`$`, `clamp`, `numericIdCompare`, `createElement`, `formatNumber` i dr.) |

## Pokretanje lokalno
Otvorite `http://localhost:8000` u pregledaču.Alternativno, možete koristiti bilo koji drugi statički server (npr. VS Code ekstenziju **Live Server**).Budući da aplikacija koristi nativne ES module (`<script type="module" src="js/main.js">`), preporučuje se pokretanje preko lokalnog HTTP servera kako bi pregledač dozvolio učitavanje modula (otvaranje `index.html` direktno preko `file://` protokola može biti blokirano CORS politikom). Projekat ne sadrži `package.json` ni korak kompilacije.

1. Klonirajte repozitorijum ili preuzmite fajlove projekta lokalno.
2. U korenskom direktorijumu projekta pokrenite lokalni statički server, na primer putem Python-a:

   ```bash
   python3 -m http.server 8000
   
