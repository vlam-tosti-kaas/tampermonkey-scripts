# 20 – Rule Studio: alles-in-één tooling voor HelloID business rules

**In één zin:** één lokale pagina die de business-rules-export begrijpt en daarmee zes dingen doet: **verkennen**, **matrix**, **wat-als simuleren**, **twee exports vergelijken**, **afwijkingen vinden** en **testsets maken**. In het hart zit één rule-motor die kan uitleggen *waarom* iemand een recht wel of niet krijgt.

Dit plan bundelt 01 (Rules-verkenner), 02 (Rechtenmatrix) en 19 (Afwijkingenscan) en de kandidaten Wat-als-simulator, Acceptatietestset en Workshopkit. Die plannen blijven bestaan als beschrijving van hun onderdeel; dit plan bepaalt de samenhang en de volgorde.

> **Uitgewerkt:** alle scenario's, inzetvormen bij klanten en extra doeleinden staan in [20a – Scenario's en details](20a-rule-studio-scenarios.md). Een mockup met verzonnen data staat in [mockups/rule-studio-mockup.html](mockups/rule-studio-mockup.html).

## Wat we weten over de export (van de gebruiker, 9 december 2026)
- CSV met ongeveer de kolommen **Naam, Categorie, Conditions, Entitlements**.
- Binnen een cel staan meerdere waarden, **gescheiden door komma's**.
- Een conditie ziet er ongeveer zo uit: `daysbeforecontract=0, department=oneOf(hr,it)`. Dit is de strekking, niet het exacte formaat.
- Volgens de gebruiker is de CSV goed leesbaar: elke regel is één rule met naam, voorwaarden en entitlements. Een voorbeeld-CSV volgt.

**Gevolgen voor het ontwerp**
1. **Komma's binnen haakjes** (`oneOf(hr,it)`) zijn geen scheidingstekens. De lezer moet haakjes en aanhalingstekens tellen, niet gewoon op komma's splitsen.
2. Er zijn **tijdgebonden condities** (`daysbeforecontract`). Wie wat krijgt, hangt dus af van een **peildatum**. De simulator heeft daarom een datumkiezer en een tijdlijn nodig, niet alleen een momentopname.
3. De condities verwijzen naar velden als `department`. Of die op de persoon of op het **dienstverband** zitten, bepaalt hoe iemand met twee contracten wordt beoordeeld (zie de open vragen).
4. Onbekende operators mogen de tool niet laten vastlopen. Ze worden **"niet te beoordelen"** en apart geteld.

## Doelgroepen en toegevoegde waarde
| Rol | Belangrijkste onderdeel | Waarde |
| --- | --- | --- |
| **HR** | **Wat-als** | Vóór een reorganisatie of functiewijziging zien welke medewerkers welke rechten erbij krijgen of verliezen, en vanaf welke datum. Geen verrassingen op maandagochtend |
| **Manager** | Wat-als (per team), Matrix | "Als Piet per 1 februari teamleider wordt, krijgt hij dit erbij en verliest hij dat." Begrijpelijk, zonder IAM-kennis |
| **FB** | Verkennen, Vergelijken, Afwijkingen | Vragen beantwoorden ("waarom heeft X dit?"), na een wijziging precies zien wat er veranderd is, en schaduwbeheer vinden |
| **Ontwerper** | Wat-als (rulewijziging), Matrix, Afwijkingen | Een rulewijziging eerst doorrekenen op de hele populatie; het rolmodel onderbouwen met cijfers |
| **Bouwer** | Testset, Vergelijken | De kleinste set testpersonen die elke rule raakt; een controle vóór het publiceren |
| **Verteller** | Matrix, kaarten, presentatiestand | Het rolmodel van de klant in gewone taal en in één plaat tonen; live een wat-als doorlopen in een workshop |

## Hoe het eruitziet
```
┌ Rule Studio ───────── rules: export-2026-12-09.csv (148) · personen: hr-gepseud.csv (1.204) ─┐
│ [Verkennen] [Matrix] [Wat-als] [Vergelijken] [Afwijkingen] [Testset]        Peildatum: 09-12-2026 │
├──────────────────────────────────────────────────────────────────────────────────────────────┤
│ WAT-ALS                                                                                        │
│ Scenario: "Reorganisatie Inkoop"                                                               │
│  ① Wie:     department = Inkoop                        (37 personen)                           │
│  ② Wat:     department → Logistiek                     vanaf 01-01-2027                        │
│  ③ [Doorrekenen]                                                                               │
│                                                                                                │
│ Resultaat per 01-01-2027                    37 personen geraakt                                │
│  + AD  grp-logistiek            37   ← rule "Logistiek basis"                                  │
│  + AD  grp-magazijn-scanner     12   ← rule "Logistiek magazijn" (alleen functie Magazijnier)  │
│  − AD  grp-inkoop               37                                                             │
│  − Topdesk  rol Inkoopaanvrager 9                                                              │
│  ? 3 personen: rule "Contractbeheer" niet te beoordelen (onbekende operator "matches")         │
│ [Per persoon] [Per manager] [Tijdlijn] [Exporteer] [Presentatiestand]                          │
└──────────────────────────────────────────────────────────────────────────────────────────────┘
```
**"Waarom?"-uitleg** (klik op een persoon en een recht):
```
A. Jansen  —  grp-magazijn-scanner  ✔ krijgt dit per 01-01-2027
Rule "Logistiek magazijn"
  ✔ department = oneOf(logistiek)   waarde: Logistiek (gesimuleerd, was: Inkoop)
  ✔ title = oneOf(magazijnier)      waarde: Magazijnier
  ✔ daysbeforecontract = 0          contract begint 01-03-2019
```

## De zes onderdelen
| Onderdeel | Doet | Komt uit |
| --- | --- | --- |
| **Verkennen** | Tabel en kaarten in gewone taal; zoeken en filteren; meldingen (geen condities, dubbele rules, onbekende operators) | 01 |
| **Matrix** | Rechten × afdeling of functie; overlap; gewenste matrix ernaast | 02 |
| **Wat-als** | Drie soorten scenario's: **HR-wijziging** (velden wijzigen voor een selectie, vanaf een datum), **rulewijziging** (conditie of recht aanpassen in de tool, of een tweede export laden), **tijd** (peildatum verschuiven: wat heeft iedereen op 1 januari?). Uitkomst per recht, per persoon, per manager, als tijdlijn | nieuw |
| **Vergelijken** | Twee exports: rules nieuw, verwijderd of gewijzigd, en het effect daarvan op de personen | 01 + Wat-als |
| **Afwijkingen** | Werkelijke lidmaatschappen tegenover de uitkomst van de rule-motor: handmatig, ontbreekt, kandidaat voor een rule | 19 |
| **Testset** | De kleinste set (test)personen die elke rule minstens één keer raakt, plus randgevallen; export als testscript | kandidaat Acceptatietestset |

## De rule-motor (het hart)
- **Lezer:** splitst de cellen met aandacht voor haakjes en aanhalingstekens. Elke conditie wordt *veld, operator, waarde(n)*. Wat niet te lezen is, blijft als ruwe tekst bewaard en wordt gemeld.
- **Operators als tabel:** `=`, `oneOf(...)` en de tijdcondities zoals `daysbeforecontract`, uit te breiden zonder de rest aan te passen. Onbekend betekent "niet te beoordelen", nooit "nee".
- **Personen en contracten:** het personenmodel kent dienstverbanden met begin- en einddatum. De peildatum bepaalt welke contracten actief zijn en hoe tijdcondities uitvallen.
- **Uitleg:** elke beoordeling bewaart per conditie "waar of niet waar, met deze waarde". Daaruit komt de Waarom-uitleg.
- **Kalibratie (belangrijk):** als er een export is van wat HelloID **nu werkelijk** toekent, rekent de motor dezelfde situatie door met de peildatum op vandaag en vergelijkt de uitkomst. Het resultaat staat bovenaan elk scherm: *"Overeenkomst met HelloID: 98,7% (16 verschillen, bekijk)"*. Zonder kalibratie staat er *"Niet gekalibreerd: uitkomst is een benadering"*.
- **Testgevallen:** een tabel met conditie, persoon, peildatum en verwachte uitkomst, geschreven vóór de motor. Elke vraag die morgen beantwoord wordt, wordt een testgeval.

## Scenario's
1. **HR plant een reorganisatie:** FB laadt de rules en een gepseudonimiseerde export (Aanleverkit, 18), maakt het scenario "Inkoop → Logistiek per 1 januari" en stuurt HR de PDF: 37 personen, 4 rechten erbij, 2 eraf, 3 gevallen ter controle.
2. **Ontwerper wil een rule aanscherpen:** hij past de conditie aan in de tool, ziet dat 14 mensen het recht verliezen, van wie 9 het volgens de Afwijkingen al handmatig hebben, en neemt dat mee in het advies.
3. **Verteller in de workshop:** de matrix op het scherm, een manager vraagt "en als iemand van mijn team ook planner wordt?", en het antwoord staat er binnen een minuut. Wil ze weten waarom iemand een recht twee keer krijgt, dan toont het diagram "Persoon door de rules" beide rules als lijnen naar hetzelfde recht (20a, groep G).
4. **Bouwer vóór livegang:** de Testset kiest 23 testpersonen die alle 148 rules raken; het acceptatiescript komt daaruit.

## Techniek
| Keuze | Advies |
| --- | --- |
| Vorm | Eén HTML-bestand dat lokaal draait (offline, zonder netwerkverzoeken, met een Content-Security-Policy) |
| Taal | **TypeScript**, gebundeld met Vite tot één bestand. Door de omvang (motor, zes onderdelen) is een gestructureerde taal hier echt nodig |
| Rule-motor | Los TypeScript-pakket zonder schermcode, met een eigen testsuite (bijvoorbeeld Vitest). Later ook bruikbaar op de opdrachtregel (Node) of vanuit PowerShell |
| Tabellen | [Tabulator](https://tabulator.info/) (MIT) of eigen eenvoudige tabellen |
| Grote bestanden | Eerst gewoon in het geheugen; [DuckDB-WASM](https://duckdb.org/docs/api/wasm/overview) pas als het te traag blijkt |
| Scenario's bewaren | Als JSON-bestand dat je downloadt en weer opent (geen opslag op een server) |

## Extra doeleinden (kort; details in 20a)
Autorisatiematrix als oplevering voor audits, licentieprognose, functiescheiding (SoD), HR-datakwaliteit, rules opschonen, migratie en ontwerp met een gewenste matrix, offerte en scoping, training, en een benchmark tussen klanten (alleen de opbouw).

## Bestaande alternatieven
De HelloID-interface toont rules per stuk; een functie om rules te simuleren of door te rekenen heb ik **niet gevonden**, maar ik heb het niet kunnen controleren (de documentatie was onbereikbaar). Controleer ook de "rule mining"-bèta ([changelog](https://helloid.canny.io/changelog/beta-rule-mining)) en de previewmodus van HelloID, die per persoon laat zien wat er zou gebeuren. Excel met formules kan een paar rules nabootsen, maar is onhoudbaar. Grote IGA-pakketten hebben role mining en simulatie, maar niet voor HelloID-rules.

## Risico's
- **Andere uitkomst dan HelloID** (het grootste risico): een simulator die iets anders zegt dan HelloID doet, is schadelijk. Daarom de kalibratie bovenaan elk scherm, "niet te beoordelen" in plaats van gokken, en in elke export de tekst *"simulatie, geen garantie"*.
- **Klantdata:** de HR-export bevat persoonsgegevens. De tool draait lokaal; liefst met een gepseudonimiseerde export (05/18). Gebruikt FB of HR hem bij de klant zelf, dan is echte data ook in orde, omdat er niets de deur uit gaat.
- **Werkgever en Tools4ever:** dit raakt de kern van het product. Zet in de README duidelijk dat het een onafhankelijk hulpmiddel is. Overleg met je werkgever, en eventueel met Tools4ever, voordat je het bij klanten inzet; het kan ook een mooie bijdrage of een feature-verzoek worden.
- **Exportformaat verandert:** de lezer is tolerant en meldt wat hij niet begrijpt; testgevallen laten direct zien wat er stuk is.

## Vragen voor morgen (bepalen het ontwerp van de motor)
1. Welke operators komen voor naast `=` en `oneOf(...)`? Bijvoorbeeld niet-gelijk, bevat, begint-met, leeg/niet leeg, groter/kleiner?
2. Hoe worden condities gecombineerd: altijd EN? Bestaan er OF-groepen, en hoe zien die eruit in de export?
3. Wat betekenen de tijdcondities precies (`daysbeforecontract=0`; is er ook iets als dagen ná het einde van een contract)?
4. Gaan condities over de persoon, over één dienstverband, of over "minstens één actief dienstverband"?
5. Hoe zien entitlements eruit in de cel (bijvoorbeeld `systeem:recht`), en wat betekent Categorie?
6. Hoe gaat de export om met komma's of aanhalingstekens in waarden?
7. Is er een export van wat HelloID nu per persoon toekent (nodig voor de kalibratie)?
8. Mag ik een **geanonimiseerde** voorbeeldregel van de echte export zien (namen van afdelingen en groepen vervangen)? Eén of twee regels zijn genoeg om de lezer goed te ontwerpen.

## Fasering
| Fase | Oplevering | Indicatie |
| --- | --- | --- |
| 0 | Antwoorden op de vragen; testgevallen in een tabel; verzonnen rules en personen (idee 14) | 2 avonden |
| 1 | Lezer + **Verkennen** (tabel, kaarten, meldingen) | 3 avonden |
| 2 | **Matrix** + **Vergelijken** (twee exports) | 3 avonden |
| 3 | Rule-motor met uitleg en peildatum + **Wat-als** (HR-wijziging en tijd) | 5 tot 7 avonden |
| 4 | Wat-als voor rulewijzigingen; tijdlijn; afdrukken en presentatiestand | 3 avonden |
| 5 | **Kalibratie** + **Afwijkingen** | 4 avonden |
| 6 | **Testset** | 2 avonden |

Na fase 1 heb je al een bruikbare tool voor FB en de Verteller. Na fase 3 heb je het onderdeel dat het meest onderscheidt.
