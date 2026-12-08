# 10 – Taakbalkwidget die je omgeving bewaakt

**Aannames**
- Geen API op HelloID Provisioning, en de agentstatus is alleen in HelloID zelf te zien (jouw informatie). De widget kan de status van klantagents dus **niet** rechtstreeks ophalen.
- Wat wél te bewaken is zonder account of klanttoegang:
  - de **officiële HelloID-statuspagina** `helloid.statuspage.io` (genoemd door de statusmonitors [StatusGator](https://statusgator.com/services/helloid) en [IsDown](https://isdown.app/status/helloid)). Het is een Atlassian Statuspage; die bieden normaal een openbare `/api/v2/summary.json`. **Niet zelf kunnen openen**;
  - **exports uit Elastic Reporting**: volgens een [forumbericht](https://helloid.canny.io/provisioning/p/priovisioning-export-error-from-entilements-history-to-a-csv) kun je rapporten zoals "Entitlement Actions" als CSV exporteren. Welke rapporten er zijn en of je ze automatisch kunt ophalen, is **niet gecontroleerd**;
  - je **eigen certificatenlijst** (idee 9) en publieke bronnen zoals nieuwe versies van connectorrepo's op GitHub.
- Het draait op je Windows-werklaptop, alleen voor jezelf.

## Doel en voor wie
Een icoon in het systeemvak (naast de klok) dat groen, oranje of rood kleurt en een melding geeft bij: een storing bij HelloID, een certificaat of secret dat binnen 30 dagen verloopt, een nieuwe versie van een connector die je bij klanten gebruikt, of fouten in een net gedownloade Elastic-export. Klik geeft een lijstje met details.

## Bestaande alternatieven
- **Abonneren op de statuspagina** (e-mail of RSS) of [StatusGator](https://statusgator.com/): dekt alleen storingen bij HelloID.
- **[BurntToast](https://github.com/Windos/BurntToast):** PowerShell-module voor Windows-meldingen. Een bouwsteen, geen monitor.
- **[Rainmeter](https://www.rainmeter.net/):** bureaubladwidgets; kan het tonen, maar de logica moet je toch zelf schrijven.
- **Agenda-herinneringen voor certificaten:** gangbaar, maar vergeten en verspreid.
- **Ontbreekt:** één klein overzicht van de dingen die jíj als consultant bewaakt, zonder server.

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. **PowerShell met Windows Forms `NotifyIcon`** (systeemvak-icoon), start bij het inloggen via een snelkoppeling in de map Opstarten | Geen extra software; werkt in 5.1; één scriptbestand | Een PowerShell-venster op de achtergrond verbergen is wat gepruts; menu's zijn basaal |
| B. **Taakplanner + BurntToast**: elk uur een controlescript dat alleen een melding geeft als er iets is | Heel eenvoudig, robuust | Geen permanent icoon of overzicht |
| C. Kleine desktop-app (bijvoorbeeld .NET of Tauri) | Mooier, uitbreidbaar | Andere taal, bouwen en ondertekenen; te groot voor een hobbyproject |

**Aanbeveling: B eerst, daarna A.** De controles zijn losse functies in de module van idee 9 (`Get-IamHealth`), die een lijst met bevindingen teruggeven. B en A tonen die alleen. Zo zit de logica niet vast aan de weergave.

## Eerste werkende versie
- Controle 1: HelloID-statuspagina, met een melding als een onderdeel niet "operational" is.
- Controle 2: een CSV `certificaten.csv` (klantcode, naam, vervaldatum), aangevuld door `Get-IamCertificateInfo`, met een melding bij minder dan 30 dagen.
- Controle 3: per connectorrepo in een lijst de laatste commit of release via de openbare GitHub-API (zonder sleutel: 60 verzoeken per uur, ruim voldoende).
- Taakplanner elk uur, en een melding met BurntToast.

## Risico's
- **Werkgever:** een eigen monitor naast de officiële kanalen kan dubbel werk of verwarring geven ("ik zag het eerder dan de servicedesk"). Positioneer het als persoonlijk geheugensteuntje. Als het team het wil gebruiken, hoort het in de officiële monitoring.
- **Klantdata:** `certificaten.csv` bevat klantnamen en is dus intern; bewaar het niet in de toolrepo. Elastic-exports bevatten persoonsgegevens: lees ze alleen in, tel ze op, en verwijder ze daarna (optioneel).
- **HelloID:** agentstatus en Elastic-rapporten automatisch ophalen zonder API zou neerkomen op het nabootsen van een browser met jouw sessie. Dat is kwetsbaar en mogelijk in strijd met de gebruiksvoorwaarden. Niet doen.
- **Ruis:** te veel meldingen zorgen dat je ze uitzet. Per controle een drempel, en een melding maximaal één keer per dag herhalen.

## Open vragen
- Kan HelloID zelf meldingen sturen (bijvoorbeeld bij een offline agent of mislukte acties)? Als dat per e-mail of webhook kan, is een Outlook-regel misschien genoeg. **Navragen** voordat je controle 4 bouwt.

## Omvang en eerste stappen
Middel: 3 tot 5 avonden.
1. `https://helloid.statuspage.io/api/v2/summary.json` in de browser openen en kijken of het werkt.
2. Controles 1 en 2 als functies, met een verzonnen `certificaten.csv`.
3. Taakplanner en BurntToast.
4. Later het systeemvak-icoon (A).

## Kans op extra functionaliteit
- **Tampermonkey-hulp in HelloID zelf:** een script dat, wanneer je toch al in HelloID bent, de agentstatus of het aantal fouten opvallend bovenaan de pagina toont. Dat leest alleen wat je op het scherm ziet, zonder nabootsing op de achtergrond. Dat past bij de bestaande `helloid-provisioning.user.js`.
- **Elastic-export samenvatten:** sleep een "Entitlement Actions"-export in de pagina van idee 1 en krijg fouten per systeem en per dag te zien. Dat is waarschijnlijk nuttiger dan een widget.
