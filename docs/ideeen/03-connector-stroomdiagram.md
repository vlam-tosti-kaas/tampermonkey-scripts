# 03 – Connector-plaat: een connector als stroomdiagram

**In één zin:** een commando dat een connectorscript leest en er een Mermaid-stroomdiagram van maakt, in twee detailniveaus: een **technisch** diagram per actie voor consultants, en een **levensloopplaat** in gewone taal ("wat gebeurt er bij in dienst, wijziging en uit dienst") voor de klant.

> **Koppeling met [20 – Rule Studio](20-business-rule-studio.md):** de levensloopplaat kan het *wanneer* (tijdcondities uit de business rules, zoals `daysbeforecontract`) uit de rule-motor halen, in plaats van het met de hand in te vullen. De connector levert het *wat*.

**Aannames**
- Invoer: de actiescripts van een V2-target-connector (`create.ps1`, `update.ps1`, `enable.ps1`, `disable.ps1`, `delete.ps1`, permissions). Die vorm staat in het publieke [V2-template](https://github.com/Tools4everBV/HelloID-Conn-Prov-Target-V2-Template).
- Wanneer HelloID welke actie aanroept (bijvoorbeeld hoeveel dagen na uit dienst er verwijderd wordt) staat in de HelloID-configuratie, niet in het script. Dat deel is **niet gecontroleerd** en moet in de levensloopplaat met de hand worden ingevuld.
- [Mermaid](https://mermaid.js.org/) (MIT) tekent de diagrammen. GitHub en Azure DevOps-wiki's tonen Mermaid ook direct in Markdown.
- Werktitel: **Connector-plaat**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **HR** | Ziet de levensloopplaat: "bij uit dienst wordt het AD-account uitgeschakeld, na 30 dagen verwijderd" | Begrijpt welke HR-handeling welk gevolg heeft, en waarom een einddatum op tijd moet staan |
| **Manager** | Krijgt dezelfde plaat in een handleiding of intranetpagina | Weet wat er gebeurt bij een nieuwe medewerker of vertrek; minder vragen bij de servicedesk |
| **FB** | Gebruikt het technische diagram bij een storing: "waar kan het misgaan bij een update?" | Sneller zelf de oorzaak vinden; minder escalaties |
| **Bouwer** | Neemt een onbekende connector over en heeft in een minuut de opbouw | Uren uitzoekwerk minder |
| **Ontwerper** | Neemt de platen op in het ontwerpdocument | Ontwerp en werkelijkheid sluiten aan, en het diagram komt uit de echte code |
| **Verteller** | Plakt de levensloopplaat in een presentatie of handleiding | Uitleg zonder dat het publiek code hoeft te lezen |

## Hoe het eruitziet
**Technisch diagram (create.ps1), vereenvoudigd:**
```mermaid
flowchart TD
  A[Start create] --> B{Correlatie aan?}
  B -- ja --> C[GET /users?filter=...]
  C --> D{Aantal gevonden}
  D -- 0 --> E{DryRun?}
  D -- 1 --> F[Correleren]
  D -- meer --> X[[Fout: meerdere accounts]]
  E -- nee --> G[POST /users]
  E -- ja --> H[Alleen loggen]
  G & F & H --> I[Success = true + auditlog]
  B -- nee --> X2[[Fout: correlatie niet ingesteld]]
```
**Levensloopplaat (gewone taal, één kolom per actie):**
```
 In dienst            Wijziging              Uit dienst             Verwijderen
 ─────────            ─────────              ──────────             ───────────
 Account zoeken       Gegevens vergelijken   Account uitschakelen   Account verwijderen
 Bestaat het?         Alleen wijzigen wat    (naam blijft bestaan)  (na … dagen*)
  ja → koppelen       anders is
  nee → aanmaken
                                             * in te vullen uit de HelloID-instellingen
```
Een **viewerpagina** (HTML) toont beide, met knoppen "Opslaan als SVG/PNG" en "Kopieer Mermaid".

## Wat het doet
- Leest de scripts met de PowerShell-parser (AST): try/catch, if/else (voorwaarde ingekort als label), `Invoke-RestMethod`/`Invoke-WebRequest` met methode en het laatste deel van de URL, DryRun-controles, `throw`, `$outputContext.Success`.
- Hulpfuncties worden ingeklapt tot één blok.
- Voor de levensloopplaat: per actie een korte omschrijving uit een sjabloon ("aanmaken", "uitschakelen"), aan te vullen met een klein invulbestand per klant (termijnen, uitzonderingen).
- Onder elk diagram: bestand, datum, "automatisch gemaakt".

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. **AST naar Mermaid**: `ConvertTo-IamFlowchart` in de module van idee 9; viewer als HTML met Mermaid erin | PowerShell + HTML/JS | Altijd hetzelfde resultaat; klopt met de code; lokaal | Drukke diagrammen bij complexe scripts |
| B. Promptsjabloon voor een AI-chat, plus dezelfde viewer | Tekst | Snel, kan in gewone taal uitleggen | Niet herhaalbaar; kan dingen verzinnen; code gaat naar buiten |
| C. Pagina roept zelf een AI-API aan | JS | Eén knop | Account en sleutel nodig, kosten, data naar buiten |

**Aanbeveling:** **A** voor beide platen. **B** alleen als aanvulling op het diagram (niet op klantcode), om er een uitleg in gewone taal van te laten maken. **C** laten vallen.

## Bestaande alternatieven
[PSGraph](https://github.com/KevinMarquette/PSGraph) (zelf de knopen opgeven), [code2flow](https://github.com/scottrogowski/code2flow) (geen PowerShell), een AI-chat (niet herhaalbaar). Wat ontbreekt: een herhaalbaar diagram dat HelloID-bouwstenen herkent, plus een versie in gewone taal voor de klant.

## Risico's
- **Klantcode** blijft lokaal bij optie A; het diagram zelf bevat alleen URL-paden en voorwaarden, maar controleer op klantnamen (idee 6) voordat je het deelt.
- **Misleidend:** een diagram laat details weg; daarom de vermelding "automatisch gemaakt, hulpfuncties ingeklapt".
- **Grootte:** Mermaid wordt onleesbaar boven ongeveer 60 knopen; daarom het detailniveau "alleen beslissingen en API-aanroepen".

## Omvang en eerste stappen
Middel tot groot: 6 tot 10 avonden.
1. Met de hand beide platen tekenen voor het V2-template; dat is het doelbeeld. Laat ze zien aan een FB of HR-contactpersoon: is dit begrijpelijk?
2. AST: try/catch en if/else, daarna API-aanroepen en DryRun.
3. Viewer en de levensloopplaat met invulbestand.
