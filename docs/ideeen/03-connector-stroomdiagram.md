# 03 – Een connector als stroomdiagram

**Aannames**
- Invoer: één connectorscript (bijvoorbeeld `create.ps1` van een target-connector in de V2-vorm, zie idee 7).
- Uitvoer: een [Mermaid](https://mermaid.js.org/)-stroomdiagram (tekst), dat een lokale pagina tekent. Mermaid is MIT-gelicenseerd en past als één JavaScript-bestand in de pagina.
- Doelgroep: consultants die een onbekende connector overnemen, en functioneel beheerders die willen begrijpen "wat gebeurt er bij een nieuwe medewerker".

## Doel en voor wie
Een connector van 200 tot 400 regels in één plaatje: welke controles (correlatie, DryRun), welke API-aanroepen (GET, POST), welke beslissingen (account bestaat wel of niet), en waar het fout kan gaan. Handig bij overdracht, bij een ontwerpdocument voor de klant, en bij het zoeken van fouten.

## Bestaande alternatieven
- **[PSGraph](https://github.com/KevinMarquette/PSGraph):** PowerShell naar Graphviz, maar je moet zelf de knopen opgeven; het leest geen script.
- **[code2flow](https://github.com/scottrogowski/code2flow):** maakt diagrammen van aanroepen tussen functies, maar ondersteunt geen PowerShell.
- **Een AI-chat (Claude) met de vraag "maak hier een Mermaid-diagram van":** werkt vaak goed, maar het resultaat verschilt per keer en kan stappen verzinnen of overslaan. Het script verlaat ook je laptop.
- **Ontbreekt:** een herhaalbaar diagram dat de HelloID-bouwstenen herkent (DryRun, correlatie, AuditLogs) en lokaal werkt.

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. **Promptsjabloon + lokale viewer**: een vaste prompt die je zelf in Claude plakt, plus een HTML-pagina waarin je de Mermaid-tekst plakt en ziet | Snelste resultaat; Claude kan in gewone taal uitleggen | Niet herhaalbaar; kan onjuist zijn; je plakt code in een externe dienst |
| B. **PowerShell leest de AST** (dezelfde ontleding als idee 7) en schrijft Mermaid: try/catch, if/else, aanroepen van `Invoke-RestMethod` met methode en URL-pad, `$outputContext`-toewijzingen | Altijd hetzelfde resultaat, klopt met de code, geen data naar buiten | Ingewikkelde scripts geven drukke diagrammen; bouwen kost meer werk |
| C. Pagina roept de Claude-API rechtstreeks aan met je eigen sleutel | Eén knop | Account en API-sleutel nodig, sleutel in de browser, kosten, data naar buiten. Botst met "geen accounts als het niet hoeft" |

**Aanbeveling: B als kern, A als aanvulling.** B levert het betrouwbare skelet. Daarna kun je het diagram (niet de code) aan Claude geven voor een beschrijving in gewone taal, als de klant dat goed vindt. Laat C vallen.

## Eerste werkende versie
- `ConvertTo-IamFlowchart -Path create.ps1` (in de module van idee 9) maakt Mermaid-tekst.
- Herkent: `try`/`catch`, `if`/`else` (met de voorwaarde als label, ingekort), `Invoke-RestMethod`/`Invoke-WebRequest` (methode en het laatste stuk van de URL), DryRun-controle (aparte vorm), `throw` (rode knoop), `$outputContext.Success`.
- Een HTML-viewer (offline, met Mermaid in het bestand) waarin je de tekst plakt of het `.mmd`-bestand sleept, met een knop "opslaan als SVG".
- Getest op het publieke [V2-template](https://github.com/Tools4everBV/HelloID-Conn-Prov-Target-V2-Template) en op een verzonnen connector.

## Risico's
- **Klantdata en werkgever:** connectorscripts van klanten kunnen namen, URL's of maatwerklogica bevatten. Optie B houdt alles lokaal. Bij optie A: alleen gebruiken met toestemming, en nooit met configuratiewaarden.
- **Misleidend diagram:** een diagram laat logica weg (bijvoorbeeld wat er in hulpfuncties gebeurt). Zet onder elk diagram "automatisch gemaakt uit <bestand>, <datum>; hulpfuncties ingeklapt".
- **HelloID:** het diagram toont de scriptlogica, niet hoe HelloID het script aanroept (welke actie wanneer, en wat er gebeurt bij opnieuw proberen). Dat deel is **niet gecontroleerd** en blijft buiten het diagram.
- **Grootte:** Mermaid wordt onleesbaar boven ongeveer 60 knopen. Biedt daarom een detailniveau "alleen API-aanroepen en beslissingen".

## Open vragen
- Moet een diagram over één actie gaan (alleen create), of over de hele levensloop (create, update, enable, disable, delete) naast elkaar? Aanname: eerst één actie; daarna een overzicht met één kolom per actie.

## Omvang en eerste stappen
Middel tot groot: 5 tot 10 avonden.
1. Met de hand een Mermaid-diagram tekenen van het V2-template `create.ps1`: dit is het doelbeeld.
2. Optie A meteen gebruiken (het promptsjabloon is in een uur klaar) om te leren welk detailniveau nuttig is.
3. De AST-ontleding van idee 7 hergebruiken; eerst alleen try/catch en if/else.
4. API-aanroepen en DryRun toevoegen, daarna de viewer.

## Kans op extra functionaliteit
- **Diagram in de README van de connector:** GitHub toont Mermaid in Markdown direct. Een build- of pre-commit-stap kan het diagram bijwerken. Dat sluit aan bij idee 8.
