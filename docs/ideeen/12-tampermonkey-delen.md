# 12 – Tampermonkey-scripts delen met collega's

**Aannames**
- Het gaat om deze repo (`vlam-tosti-kaas/tampermonkey-scripts`). Wat ik heb vastgesteld (december 2026):
  - De repo is **al publiek** en heeft een goede Nederlandse README met installatie en updates via `@updateURL`.
  - Er is **geen licentiebestand**. Dan mag niemand de code officieel hergebruiken of aanpassen, ook collega's niet.
  - `ms-login-account.user.js` draait op **alle sites** (`@match *://*/*`), omdat het menu overal moet werken.
  - De ServiceNow-scripts bevatten velden en tabellen die specifiek zijn voor de omgeving van je werkgever (`u_ria`, `u_specification_proposal`, `u_notes`).
- Collega's gebruiken Chrome of Edge, en Tampermonkey is niet door IT geblokkeerd. Dit is **niet gecontroleerd**.

## Doel en voor wie
Collega's (consultants en servicedesk) moeten de scripts zonder hulp kunnen installeren, bijwerken en vertrouwen. Jij wilt weinig onderhoud en geen vragen over veiligheid.

## Bestaande alternatieven
- **Wat er nu is:** raw-links en automatische updates. Dat werkt al.
- **[Greasy Fork](https://greasyfork.org/) en [OpenUserJS](https://openuserjs.org/):** publieke scriptsites. Niet geschikt voor scripts die op de ServiceNow-omgeving van je werkgever zijn afgestemd.
- **Een eigen browserextensie** via het bedrijfsbeleid: veel werk, en het vergt beheer door IT.
- **Ontbreekt:** licentie, vertrouwen (wat doet het script wel en niet), een controle op het ophogen van `@version`, en een duidelijke grens tussen algemeen en werkgever-specifiek.

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. **Repo afmaken zoals hij is**: licentie, een vertrouwenssectie, een changelog en een GitHub Action die `@version` controleert | Klein, je bouwt verder op wat er al staat | Werkgever-specifieke ServiceNow-velden blijven publiek |
| B. Opsplitsen: algemene scripts publiek, werkgever-specifieke instellingen in een apart instellingenblok dat collega's zelf invullen (of in een private repo) | Netjes gescheiden, ook bruikbaar voor anderen | Updates en instellingen worden ingewikkelder |
| C. Interne distributie (SharePoint of de GitHub-organisatie van je werkgever) | Werkgever houdt zicht | Je hebt gekozen voor je eigen repo; updates via raw GitHub vervallen |

**Aanbeveling: A nu, B als de ServiceNow-scripts buiten je eigen team gebruikt gaan worden.** Vraag je werkgever kort of het goed is dat de namen van de ServiceNow-maatwerkvelden publiek staan. Dat zijn geen secrets, maar het is wel interne configuratie.

## Eerste werkende versie (checklist)
1. `LICENSE` toevoegen (MIT is gebruikelijk voor userscripts).
2. README-sectie **"Wat de scripts wel en niet doen"**: geen gegevens naar derden, alleen lezen via je eigen sessie, welke `@grant`-rechten er zijn en waarom. Dit staat nu verspreid per script.
3. Bij `ms-login-account`: uitleggen waarom het op alle sites draait. Kijk of het automatisch klikken op `login.microsoftonline.com` en het menu uit elkaar kunnen, zodat de `@match` smaller kan.
4. `CHANGELOG.md` of GitHub Releases, zodat collega's zien wat er veranderd is.
5. **GitHub Action** die faalt als een `.user.js` is gewijzigd zonder hogere `@version`. Dat is de regel uit CLAUDE.md, nu automatisch.
6. Screenshots met verzonnen data (fictieve CHG-nummers en namen).
7. Een issue-sjabloon "probleem melden" met de vraag naar browser- en scriptversie, en de waarschuwing geen klantgegevens te plakken.

## Risico's
- **Werkgever:** de scripts werken in de ServiceNow van je werkgever. Leg het kort voor aan je leidinggevende of security officer. Zeker het `snow-preview`-script, dat gegevens ophaalt via de REST-API. Het gebruikt je eigen rechten, maar het is wel automatisering op een bedrijfssysteem.
- **Browserbeleid:** IT kan Tampermonkey of userscripts blokkeren via groepsbeleid. In Chromium-browsers met Manifest V3 moet "Gebruikersscripts toestaan" aan (staat al in de README).
- **Vertrouwen en aanvalsoppervlak:** iedereen met schrijfrechten op de repo kan via een automatische update code uitvoeren in de browser van je collega's. Houd de repo bij jou alleen, zet tweestapsverificatie aan op GitHub en bescherm de `main`-branch.
- **Klantdata:** de scripts tonen klantgegevens, maar slaan ze niet op. Houd dat zo.

## Open vragen
- Willen collega's eigen accounts in `ms-login-account` zetten? Dat kan al via het menu, dus waarschijnlijk geen werk.

## Omvang en eerste stappen
Klein: 1 avond, plus een gesprek met je werkgever.
1. Licentie en de vertrouwenssectie.
2. GitHub Action voor de versiecontrole.
3. Vraag aan de werkgever over de ServiceNow-velden.

## Kans op extra functionaliteit
- **Eén instellingenpagina** via het Tampermonkey-menu voor alle ServiceNow-scripts, in plaats van constanten in de code. Dat maakt optie B later eenvoudig.
- De gitleaks-hook van idee 6 ook op deze repo.
