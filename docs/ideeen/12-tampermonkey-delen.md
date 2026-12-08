# 12 – Tampermonkey-scripts delen met collega's

**In één zin:** deze repo omvormen tot een betrouwbare "scriptwinkel" voor collega's: één installatiepagina met uitleg en installatieknoppen per script, een licentie, een duidelijke vertrouwensverklaring, en automatische controles zodat updates altijd goed aankomen.

**Aannames (vastgesteld in december 2026)**
- De repo is **publiek**, heeft een goede Nederlandse README en automatische updates via `@updateURL`.
- Er is **geen licentie**; formeel mag dan niemand de code hergebruiken of aanpassen.
- `ms-login-account.user.js` draait op **alle sites** (`@match *://*/*`).
- De ServiceNow-scripts bevatten maatwerkvelden van de omgeving van je werkgever (`u_ria`, `u_specification_proposal`, `u_notes`).
- Collega's mogen Tampermonkey gebruiken in Chrome of Edge (**niet gecontroleerd**).

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** (jij, als beheerder) | Publiceert wijzigingen; controles bewaken het versienummer | Minder vragen ("ik krijg de update niet"), minder kans op fouten |
| **Bouwer, Ontwerper, Verteller** (als gebruiker) | Installeren de scripts die bij hun werk passen | Tijdwinst in ServiceNow en minder klikken bij het inloggen in klanttenants |
| **Verteller** | Laat in een teamoverleg de installatiepagina zien | Drempel om te beginnen is één klik; de uitleg staat er al |
| **FB** | Kan HelloID-scripts (zoals de doorverwijzing naar Provisioning, of later de klantbanner uit idee 13) ook gebruiken | Kleine gemakken in het eigen beheer |
| **Manager (van je werkgever)** | Leest de vertrouwensverklaring voordat het team het gaat gebruiken | Kan onderbouwd ja zeggen |

## Hoe het eruitziet
**Installatiepagina** (GitHub Pages, statische pagina uit de repo, geen eigen server):
```
Tampermonkey-scripts                                    v-overzicht · changelog
──────────────────────────────────────────────────────────────────────────────
Eerst: installeer Tampermonkey → zet "Gebruikersscripts toestaan" aan  [hoe?]

┌ ServiceNow Preview  v0.4 ─────────────────────┐ ┌ Microsoft login  v0.1 ──────┐
│ [screenshot met verzonnen data]               │ │ [screenshot]                │
│ Preview van CTASK, change, klant en caller.   │ │ Kiest automatisch je account│
│ Draait op: *.service-now.com                  │ │ Draait op: alle sites ⓘ     │
│ Leest: ServiceNow-API met jouw rechten        │ │ Leest/stuurt: niets         │
│ Stuurt naar derden: niets                     │ │                             │
│ [Installeren]  [Broncode]                     │ │ [Installeren]  [Broncode]   │
└───────────────────────────────────────────────┘ └─────────────────────────────┘
```
Per script een vaste **vertrouwenskaart**: waar het draait, wat het leest, wat het opslaat, wat het verstuurt, welke `@grant`-rechten en waarom.

## Wat er komt
1. **`LICENSE`** (MIT).
2. **Installatiepagina** via GitHub Pages, gemaakt uit de kop van elk script (`@name`, `@version`, `@match`, `@grant`) plus een klein metadatablok per script (screenshot, vertrouwenskaart).
3. **`CHANGELOG.md`**, of GitHub Releases per scriptversie.
4. **GitHub Action "versiecontrole"**: faalt als een `.user.js` is gewijzigd zonder hogere `@version` dan op `main`, dezelfde regel als in CLAUDE.md. Daarnaast een syntaxcontrole (ESLint) en de gitleaks-controle van idee 6.
5. **Issue-sjabloon** met browser- en scriptversie, en de waarschuwing geen klantgegevens te plakken.
6. **`ms-login-account`**: uitzoeken of het automatisch klikken (`login.microsoftonline.com`) en het menu gescheiden kunnen, zodat `@match` kleiner wordt. Anders duidelijk uitleggen waarom het overal draait.
7. **Repo-beveiliging:** tweestapsverificatie op je GitHub-account, branchbeveiliging op `main` (wijzigingen alleen via een pull request). Een automatische update betekent dat jouw code direct in de browser van collega's draait.

## Scenario
Een nieuwe collega krijgt van je in Teams één link. Hij leest op de pagina wat elk script doet, klikt twee keer op Installeren, en krijgt voortaan automatisch updates. Bij een probleem maakt hij een issue aan met het sjabloon.

## Techniek
| Onderdeel | Taal |
| --- | --- |
| Installatiepagina | HTML/CSS, gegenereerd door een klein Node-script of een GitHub Action uit de scriptkoppen (of handgeschreven Markdown, als dat genoeg is) |
| Versiecontrole | GitHub Actions (YAML) met een klein JavaScript- of PowerShell-script |
| Lint | ESLint met de regels voor browser en Greasemonkey |

**Alternatieven voor verspreiding:** [Greasy Fork](https://greasyfork.org/) of [OpenUserJS](https://openuserjs.org/) (niet geschikt voor scripts die op je werkgever zijn afgestemd), interne SharePoint (dan vervallen de automatische updates), een eigen browserextensie (veel werk en beheer).

## Risico's
- **Werkgever:** leg het één keer voor aan je leidinggevende of security officer, vooral `snow-preview` (leest via de ServiceNow-API). Vraag ook of de namen van de maatwerkvelden publiek mogen staan. Zo niet, verplaats ze naar instellingen die collega's zelf invullen.
- **Browserbeleid:** IT kan Tampermonkey blokkeren; in Manifest V3 moet "Gebruikersscripts toestaan" aan.
- **Supply chain:** wie schrijfrechten op de repo heeft, kan code laten draaien bij collega's. Houd de schrijfrechten bij jou.

## Omvang en eerste stappen
Klein: 2 avonden, plus een gesprek met je werkgever.
1. Licentie, vertrouwenskaarten in de README, en het gesprek met je werkgever.
2. GitHub Action voor de versiecontrole.
3. Installatiepagina via GitHub Pages.
4. Changelog en issue-sjabloon.
