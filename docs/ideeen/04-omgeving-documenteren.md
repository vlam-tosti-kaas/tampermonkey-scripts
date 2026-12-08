# 04 – Een HelloID-omgeving documenteren en tussen klanten vergelijken

**Aannames**
- HelloID Provisioning heeft geen API (jouw informatie). Invoer is dus wat je handmatig kunt exporteren of kopiëren: de business-rules-CSV (bestaat volgens het feedbackforum) en de connectorscripts en mappings die je uit de interface kopieert. **Welke andere exports HelloID biedt, heb ik niet kunnen controleren** (docs.helloid.com was onbereikbaar). Het plan werkt daarom met een vaste mappenindeling die je zelf vult.
- "Tussen klanten vergelijken" betekent: de **opbouw** vergelijken (welke connectors, welke templateversie, hoeveel rules, welke instellingen afwijken), niet de klantdata zelf.

## Doel en voor wie
1. **Documenteren:** van een map met exports een leesbaar overzicht maken (connectors, mappings, rules, aantallen), dat je aan de klant of aan een collega kunt overdragen.
2. **Vergelijken:** dezelfde klant op twee momenten (wat is er sinds de livegang veranderd?), test tegenover productie, of de opbouw bij klant A naast klant B (waarom werkt het daar wel?).
Voor consultants en, voor het documentdeel, functioneel beheerders.

## Bestaande alternatieven
- **Handmatig een Word-document bijhouden:** veroudert direct.
- **Diff-programma's** ([WinMerge](https://winmerge.org/), de vergelijkingsfunctie van VS Code): goed voor één bestand, maar niet voor een hele omgeving.
- **Documentatie of exportfuncties in HelloID zelf:** niet kunnen controleren. Vraag Tools4ever-support of de partnerkanalen of er een "configuratie-export" bestaat, vóór je dit bouwt.
- **Ontbreekt:** een vaste vorm om een omgeving vast te leggen, en een vergelijking op omgevingsniveau.

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. **Snapshotmap + PowerShell**: vaste mapindeling (`rules.csv`, `connectors/<naam>/create.ps1`, `mapping.json`, ...). `New-IamEnvironmentReport` maakt Markdown, `Compare-IamEnvironment` maakt een verschilrapport | Past in git (dan zie je de geschiedenis per klant), herbruikt idee 1, 7 en 9 | Vullen van de map is handwerk |
| B. HTML-pagina waarin je de snapshotmap sleept (de browser kan een map inlezen) | Geen PowerShell nodig voor functioneel beheerders | Twee implementaties naast elkaar (PowerShell en JavaScript) |
| C. Tampermonkey-script dat schermen in HelloID uitleest en als snapshot opslaat | Minder handwerk | Breekt bij elke wijziging van de interface; mogelijk in strijd met de gebruiksvoorwaarden (**niet gecontroleerd**); risico bij klanttenants |

**Aanbeveling: A.** Het documentdeel als Markdown, dat ook als HTML of PDF te gebruiken is. C alleen als experiment op je eigen demo-omgeving, en nooit zonder toestemming van Tools4ever en je werkgever.

## Eerste werkende versie
- Een beschreven mapindeling (`snapshot.json` met klantcode, datum en HelloID-omgeving; daaronder de bestanden).
- Rapport: lijst met connectors, aantal rules per systeem (uit idee 1), per connector de vergelijking met het V2-template (idee 7: welke bestanden en functies wijken af).
- Vergelijking van twee snapshots: rules toegevoegd, verwijderd of gewijzigd; connectorscripts gewijzigd (met de regels die verschillen).
- Verzonnen voorbeeldsnapshots "Klant Appel" en "Klant Peer".

## Risico's
- **Klantdata:** een snapshot is klantinformatie. Bewaar snapshots alleen op de plek die je werkgever voorschrijft, nooit in de openbare toolrepo. Bij vergelijken tussen klanten: alleen de opbouw in het rapport, geen namen van groepen of personen. Bied een optie om namen te vervangen via de pseudoniemen van idee 5.
- **Werkgever:** vergelijken tussen klanten kan gevoelig liggen (klant A mag niets van klant B zien). Het rapport is voor intern gebruik; zet dat in de kop van elk rapport.
- **HelloID:** zonder API is de volledigheid afhankelijk van wat je kopieert. Het rapport toont welke onderdelen ontbreken.

## Open vragen
- Welke exports bestaan er naast de business rules (mappings, configuratie, gebruikte velden)? Dit eerst navragen; het bepaalt hoeveel handwerk optie A is.

## Omvang en eerste stappen
Middel: 5 tot 8 avonden, als idee 1, 7 en 9 er al zijn.
1. Navragen welke exports er zijn.
2. Mapindeling vastleggen en twee verzonnen snapshots maken.
3. Rapport per snapshot, daarna de vergelijking.

## Kans op extra functionaliteit
- **"Gezondheidscheck" per omgeving:** rules zonder voorwaarden, connectors die ver achterlopen op het template, of DryRun-fouten volgens de lint. Een lijst die je bij een periodiek klantgesprek kunt gebruiken.
