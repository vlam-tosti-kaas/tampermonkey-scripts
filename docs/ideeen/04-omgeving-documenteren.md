# 04 – Omgevingsdossier: een HelloID-omgeving documenteren en vergelijken

**In één zin:** een vaste map ("snapshot") waarin je per klant en datum de HelloID-exports en connectorscripts bewaart, en een commando dat daar een leesbaar dossier van maakt en twee snapshots met elkaar vergelijkt.

**Aannames**
- Geen API op HelloID Provisioning. Invoer is wat je kunt exporteren of kopiëren: de business-rules-CSV (bestaat volgens het feedbackforum), connectorscripts, `configuration.json` en `fieldMapping.json` (die bestanden bestaan in het [V2-template](https://github.com/Tools4everBV/HelloID-Conn-Prov-Target-V2-Template)). **Welke andere exports HelloID biedt, is niet gecontroleerd.**
- "Tussen klanten vergelijken" gaat over de **opbouw** (connectors, templateversie, aantallen, afwijkende instellingen), niet over klantdata.
- Werktitel: **Omgevingsdossier**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **FB** | Krijgt bij de oplevering een dossier, en kan later zelf een nieuwe snapshot maken en vergelijken | Overdracht die niet veroudert; zien wat er sinds de livegang is veranderd |
| **Manager** (opdrachtgever) | Leest de samenvatting op de eerste pagina | Bewijs van wat er is opgeleverd; basis voor beheerafspraken |
| **HR** | Ziet in het hoofdstuk "Bronvelden" welke HR-velden naar welke systemen gaan | Weet welke velden kritisch zijn en wat een wijziging raakt |
| **Bouwer** | Vergelijkt test met productie vóór het overzetten | Minder "vergeten mee te nemen" |
| **Ontwerper** | Vergelijkt de opbouw bij klant A en B: "waarom werkt het daar wel?", "welke klanten lopen achter op het template?" | Onderbouwd advies; hergebruik van goede oplossingen |
| **Verteller** | Gebruikt het dossier als basis voor de overdrachtspresentatie | Minder voorbereidingstijd |

## Hoe het eruitziet
**Snapshotmap:**
```
KlantAppel_2026-12-08\
  snapshot.json            klantcode, datum, omgeving (test/productie), wie
  rules.csv                business-rules-export
  connectors\AD\           create.ps1, update.ps1, …, configuration.json, fieldMapping.json
  connectors\Topdesk\      …
  bronnen\AFAS\            mapping en scripts van het bronsysteem
```
**Dossier (HTML, af te drukken als PDF):**
```
Omgevingsdossier KlantAppel — productie — 8 december 2026
1. Samenvatting      2 bronnen · 5 doelsystemen · 148 rules · 3 aandachtspunten
2. Bronvelden        Afdeling → AD (department, groepen), Topdesk (afdeling) …
3. Doelsystemen      per connector: acties, templateversie, afwijkingen van het template
4. Business rules    aantallen per systeem; link naar de Rules-verkenner (idee 1)
5. Aandachtspunten   lint-meldingen (idee 7), rules zonder voorwaarde, ontbrekende bestanden
6. Bijlagen          levensloopplaten (idee 3)
```
**Vergelijking (twee snapshots):**
```
KlantAppel productie: 2026-06-01 → 2026-12-08
  Rules        +4  −1  ~2 gewijzigd       [details]
  Connectors   AD: update.ps1 gewijzigd (12 regels)   Topdesk: ongewijzigd
  Mapping      AD: veld 'title' nu uit Functie i.p.v. Functiecode
```

## Wat het doet
- `New-IamSnapshot` maakt de lege mapstructuur met `snapshot.json` en een controlelijst "wat moet ik kopiëren uit HelloID".
- `New-IamDossier` leest de map en maakt het dossier, gebruikmakend van idee 1 (rules), 3 (platen) en 7 (lint en templateverschil).
- `Compare-IamSnapshot` maakt de vergelijking; met `-AlleenOpbouw` worden namen van groepen en personen weggelaten, zodat je tussen klanten kunt vergelijken.
- Toont welke onderdelen ontbreken in de snapshot.

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. **PowerShell** voor het inlezen en vergelijken, dossier als HTML via een sjabloon (en Markdown voor git of wiki) | PowerShell + HTML | Past bij idee 7 en 9; snapshots kunnen in een git-repo van je werkgever (dan zie je de geschiedenis) | Snapshot vullen is handwerk |
| B. HTML-pagina waarin je de snapshotmap sleept | JS/TS | FB heeft geen PowerShell nodig | Dubbele logica |
| C. Tampermonkey-script dat HelloID-schermen uitleest | JS | Minder handwerk | Kwetsbaar; mogelijk in strijd met de gebruiksvoorwaarden (**niet gecontroleerd**) |

**Aanbeveling:** **A**. **C** niet doen. Als het handwerk te groot blijkt: eerst navragen bij Tools4ever of er een configuratie-export bestaat.

## Bestaande alternatieven
Een Word-dossier met de hand (veroudert), diff-programma's zoals [WinMerge](https://winmerge.org/) of VS Code (per bestand), mogelijke eigen export- of documentatiefuncties van HelloID (**niet gecontroleerd**; eerst navragen).

## Risico's
- **Klantdata:** snapshots zijn klantinformatie; alleen bewaren waar je werkgever dat voorschrijft, nooit in de openbare toolrepo.
- **Tussen klanten vergelijken** is gevoelig: alleen met `-AlleenOpbouw`, en alleen voor intern gebruik (staat in de kop van het rapport).
- **Volledigheid:** afhankelijk van wat je kopieert; het dossier toont wat ontbreekt.

## Omvang en eerste stappen
Middel: 6 tot 8 avonden, als 1, 3, 7 en 9 er zijn.
1. Navragen welke exports HelloID biedt.
2. Mapindeling vastleggen; twee verzonnen snapshots maken (Klant Appel, Klant Peer).
3. Dossier, daarna de vergelijking.
