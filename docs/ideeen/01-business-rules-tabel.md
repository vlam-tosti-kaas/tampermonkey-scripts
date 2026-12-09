# 01 – Rules-verkenner: business rules als overzichtelijke tabel

**In één zin:** een HTML-bestand waar je de CSV-export van de business rules in sleept, waarna je in begrijpelijke taal ziet wie wat krijgt, kunt zoeken en filteren, en twee exports kunt vergelijken.

> **Onderdeel van [20 – Rule Studio](20-business-rule-studio.md)** (tabblad Verkennen en Vergelijken). Formaat van de export, voor zover bekend: kolommen Naam, Categorie, Conditions, Entitlements; waarden in een cel gescheiden door komma's.

**Aannames**
- HelloID Provisioning kan business rules exporteren naar CSV. Dit staat in een gebruikersverzoek op het HelloID-feedbackforum. De kolomindeling heb ik **niet kunnen controleren** (docs.helloid.com was onbereikbaar). Daarom werkt de tool met kolomkoppeling in plaats van vaste kolomnamen.
- Een rule bestaat grofweg uit: naam, voorwaarden (bijvoorbeeld afdeling of functie) en rechten per doelsysteem (account, groepen, licenties). Dit komt uit de publieke uitleg van Tools4ever; de vorm in de CSV is onbekend.
- Werktitel: **Rules-verkenner**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **FB** | Vragen beantwoorden zoals "waarom heeft Piet groep X?" of "welke rules gebruiken kostenplaats 4100?" | Antwoord in seconden in plaats van rules één voor één openen in HelloID; minder afhankelijk van de consultant |
| **Manager** | Krijgt van FB een gefilterde weergave: "dit krijgt iedereen in jouw afdeling" | Begrijpelijk overzicht zonder HelloID-toegang |
| **HR** | Zien welke HR-velden (afdeling, functie, kostenplaats) rechten bepalen | Weet welke mutaties in de HR-bron gevolgen hebben voor toegang, en waarom een fout in een functiecode ertoe doet |
| **Bouwer** | Snel controleren na een wijziging: wat is er veranderd tegenover de vorige export? | Fouten vóór de livegang zien |
| **Ontwerper** | Bij een nieuwe klant of overname de huidige rules in één middag doorgronden | Sneller een ontwerpadvies, op basis van feiten |
| **Verteller** | Tonen in een workshop met een "presentatiestand" (grote letters, alleen de kolommen die ertoe doen) | Klant ziet het eigen model in gewone taal |

## Hoe het eruitziet
```
┌──────────────────────────────────────────────────────────────────────┐
│ Rules-verkenner      [ Bestand: rules-2026-12-01.csv ]  [Vergelijk…] │
│ 🔍 zoek: "groep-financien"                    Weergave: (•)Tabel ( )Kaart │
├──────────────┬───────────────────────────────────────────────────────┤
│ FILTERS      │ 12 van 148 rules                                      │
│ Systeem      │ Rule                  Voorwaarde          Recht       │
│ ☑ AD         │ Financiën basis       Afdeling = Financiën  AD: grp-fin│
│ ☐ Entra      │ Controller            Functie = Controller AD: grp-fin│
│ ☐ Topdesk    │ …                                                     │
│ Status       │                                                       │
│ ☑ Gepubliceerd                                                       │
│ ☐ Concept    │ ⚠ 3 meldingen: 1 rule zonder voorwaarde, 2 dubbel    │
├──────────────┴───────────────────────────────────────────────────────┤
│ [Kopieer selectie]  [Exporteer CSV]  [Presentatiestand]               │
└──────────────────────────────────────────────────────────────────────┘
```
- **Tabelweergave:** één regel per rule × recht. Sorteren en een filter per kolom.
- **Kaartweergave:** per rule een kaartje in gewone taal: *"Iedereen met afdeling **Financiën** krijgt in **AD** de groep **grp-fin**."* Dit is de weergave voor Manager, HR en Verteller.
- **Vergelijken:** tweede CSV erbij; regels in groen (nieuw), rood (weg) en geel (gewijzigd).
- **Meldingen:** rules zonder voorwaarde, dubbele rules, rechten die maar één keer voorkomen, conceptrules.

## Scenario's
1. **FB krijgt een melding van de servicedesk:** "Medewerker uit Inkoop heeft geen toegang tot map X." FB sleept de export erin, zoekt op "Inkoop", ziet in 10 seconden dat de rule op `Afdeling = Inkoop` filtert terwijl HR "Inkoop & Logistiek" gebruikt.
2. **Consultant (Ontwerper) neemt een klant over:** opent de export, zet de kaartweergave aan, en schrijft op basis van de meldingen een advieslijst.
3. **Na een wijziging (Bouwer):** export vóór en na naast elkaar. De klant krijgt als bijlage een lijst van de 4 gewijzigde rules, als bewijs voor het wijzigingsverzoek.

## Functies
**Eerste versie:** CSV erin slepen (`,`/`;`, UTF-8 met of zonder BOM), kolommen koppelen (wordt onthouden), tabel met zoeken en filters, kaartweergave in gewone taal, kopiëren en exporteren.
**Tweede versie:** vergelijken van twee exports, meldingen, presentatiestand, afdrukken als PDF (via de browser).
**Later:** Elastic-exports (zie idee 10) en de matrix (idee 2) als extra tabbladen in dezelfde pagina.

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. Eén HTML-bestand, gewone JavaScript, [Tabulator](https://tabulator.info/) (MIT) ingebouwd | HTML/JS | Geen installatie; dubbelklik en het werkt; te mailen naar de klant | Zonder hulpmiddelen wordt een groot JavaScript-bestand onoverzichtelijk |
| B. Als A, maar geschreven in TypeScript met [Vite](https://vite.dev/) en een plugin die alles tot één HTML-bestand bundelt | TypeScript | Beter onderhoudbaar, met typecontrole | Een bouwstap en Node nodig (bij de bouwer, niet bij de gebruiker) |
| C. PowerShell met Out-GridView | PowerShell | Snel voor de Bouwer | Niet bruikbaar voor FB, Manager of HR |

**Aanbeveling:** begin met **A**. Stap over op **B** zodra de gedeelde CSV-lezer ook door idee 2, 5 en 11 wordt gebruikt. Het resultaat blijft voor de gebruiker één HTML-bestand. De pagina doet nooit netwerkverzoeken; dat wordt vastgelegd met een Content-Security-Policy (`connect-src 'none'`).

## Bestaande alternatieven
De HelloID-interface (rules per stuk), Excel of Power Query (handwerk), algemene CSV-viewers ([Tad](https://www.tadviewer.com/), [Modern CSV](https://www.moderncsv.com/), [VisiData](https://www.visidata.org/)). Wat ontbreekt: begrip van de opbouw van een rule, uitleg in gewone taal, en vergelijken, alles lokaal.

## Risico's
- **Klantdata:** de export bevat groepsnamen en organisatiestructuur. Alles blijft in de browser; dat staat zichtbaar in de pagina ("deze pagina verstuurt niets").
- **Werkgever:** laag. Vermeld dat het geen Tools4ever-product is; gebruik hun logo niet.
- **HelloID:** het exportformaat kan veranderen; de kolomkoppeling vangt dat op.
- **Gewone taal kan misleiden:** complexe voorwaarden (EN/OF, "bevat") correct vertalen is lastig. Bij twijfel de ruwe voorwaarde tonen.

## Geparkeerd: rules importeren via Tampermonkey
Ik heb **geen officiële import of API voor business rules** gevonden. Op het feedbackforum vraagt een gebruiker juist om een CSV-import, omdat er alleen een export is ([forumverzoek](https://helloid.canny.io/provisioning/p/allow-import-of-business-rules-through-csv-file)). De status daarvan kon ik niet lezen. Het idee blijft geparkeerd; houd dat verzoek en de [changelog](https://helloid.canny.io/changelog) in de gaten (daar staat ook een niet-bekeken bèta "rule mining").

## Open vragen
- Eén rij per rule, of per rule × recht? Meerdere voorwaarden in één cel? Dit stel je vast met één echte export, waarna je een verzonnen kopie maakt.

## Omvang en eerste stappen
Klein: 2 tot 3 avonden voor de eerste versie, 2 extra voor de tweede.
1. Een echte export bekijken en alleen de vorm noteren; met idee 14 een verzonnen variant maken.
2. CSV-lezer en kolomkoppeling (het herbruikbare stuk).
3. Tabel, daarna de kaartweergave.
4. Vergelijken en meldingen.
