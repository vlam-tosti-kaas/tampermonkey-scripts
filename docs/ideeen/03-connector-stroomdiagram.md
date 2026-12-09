# 03 – Connector-plaat: een connector als stroomdiagram en levensloopplaat

**In één zin:** een commando leest de scripts van een connector en maakt daar een **model** van (stappen, beslissingen, API-aanroepen, auditmeldingen). Een lokale viewer tekent dat model op drie niveaus: een **technisch diagram** per actie, een **levensloopplaat** in gewone taal voor HR en managers, en een **tabel** met wat de connector doet en welke velden hij gebruikt.

> **Koppeling met [20 – Rule Studio](20-business-rule-studio.md):** de levensloopplaat kan het *wanneer* (tijdcondities uit de business rules, zoals `daysbeforecontract`) uit de rule-motor halen. De connector levert het *wat*.

**Wat ik heb nagelezen** (publiek [V2-template](https://github.com/Tools4everBV/HelloID-Conn-Prov-Target-V2-Template), december 2026): een connector bestaat uit losse scripts per actie (`create`, `update`, `enable`, `disable`, `delete`, en voor rechten `permissions`, `grantPermission`, `revokePermission` en `resources`), plus `configuration.json` en `fieldMapping.json`. De scripts hebben een herkenbare opbouw:
- een `$lifecycleProcess` met een `switch` op vaste namen (`NotFound`, `NoChanges`, `UpdateAccount`, `DeleteAccount`, `RevokePermission`);
- DryRun-blokken;
- een aparte route voor `$actionContext.Origin -eq 'reconciliation'`;
- auditmeldingen (`AuditLogs.Add` met een `Message`) die al in redelijk gewone taal zijn geschreven.

Dat maakt automatisch tekenen goed haalbaar.

**Aannames**
- Wanneer HelloID welke actie aanroept (bijvoorbeeld hoeveel dagen na uit dienst een account wordt verwijderd) staat in de HelloID-configuratie en de business rules, niet in het script. Dat deel is **niet gecontroleerd**. Zonder Rule Studio (20) vul je het met de hand in.
- [Mermaid](https://mermaid.js.org/) (MIT) tekent de diagrammen; GitHub en Azure DevOps-wiki's tonen Mermaid ook direct in Markdown.
- Werktitel: **Connector-plaat**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **HR** | Krijgt de levensloopplaat: "bij uit dienst wordt het account uitgeschakeld, na 30 dagen verwijderd; bij een functiewijziging worden alleen gewijzigde gegevens bijgewerkt" | Begrijpt de gevolgen van HR-handelingen, en waarom een einddatum op tijd moet staan |
| **Manager** | Leest dezelfde plaat als handout of intranetpagina | Weet wat er gebeurt bij instroom en uitstroom; minder vragen bij de servicedesk |
| **FB** | Gebruikt het technische diagram bij een storing; klikt op een stap en ziet de bijbehorende code en auditmelding | Een foutmelding uit de log terugvinden in het diagram; sneller de oorzaak vinden |
| **Bouwer** | Neemt een onbekende connector over en heeft in een minuut de opbouw; vergelijkt twee versies | Uren uitzoekwerk minder; wijzigingen zichtbaar maken bij een review |
| **Ontwerper** | Neemt de platen en de veldentabel op in het ontwerp of het overdrachtsdossier (04) | Ontwerp en werkelijkheid sluiten aan, en het diagram komt uit de echte code |
| **Verteller** | Plakt de levensloopplaat in slides; gebruikt de verschilplaat om een wijziging uit te leggen | Uitleg zonder code; altijd actueel |

## Hoe het eruitziet
**1. Technisch diagram (per actie), bijvoorbeeld `delete.ps1`:**
```mermaid
flowchart TD
  A([Start: verwijderen]) --> B{Accountreferentie gevuld?}
  B -- nee --> X[[Fout: geen referentie]]
  B -- ja --> C[GET /users/:id]
  C --> D{Gevonden?}
  D -- ja --> E{Preview?}
  E -- nee --> F[DELETE /users/:id]
  E -- ja --> G[Alleen loggen]
  D -- nee --> H[Al verwijderd: in orde]
  F & G & H --> I([Succes + auditmelding])
  C -. fout .-> Y[[Fout + auditmelding]]
```
Vormen: ruit = beslissing, rechthoek = API-aanroep, gestippeld = alleen buiten preview, dubbele rand = fout, afgerond = begin en einde. Klik op een stap toont de coderegels en de auditmelding.

**2. Levensloopplaat (gewone taal, één kolom per actie):**
```
 Nieuwe medewerker        Wijziging               Uit dienst              Definitief weg
 ─────────────────        ─────────               ──────────              ──────────────
 Wanneer: 0 dagen vóór    Wanneer: bij elke       Wanneer: op de          Wanneer: … dagen na
 start contract (rule)    wijziging in HR         einddatum (rule)        einde (HelloID)*
 Wat:                     Wat:                    Wat:                    Wat:
 • Bestaat er al een      • Alleen gewijzigde     • Account wordt         • Account wordt
   account? → koppelen      gegevens bijwerken      uitgeschakeld           verwijderd
 • Anders: aanmaken       • Niets veranderd?      • Naam en gegevens      • Was het al weg?
                            → niets doen            blijven bestaan         → geen fout
 Velden: naam, e-mail, afdeling, functie, manager             * in te vullen of uit Rule Studio
```
De tekst komt uit drie bronnen: vaste vertalingen van de bekende stappen (`NotFound` → "bestaat niet (meer)"), de auditmeldingen uit het script (ingekort), en een klein invulbestand per klant voor wat niet in het script staat (termijnen, uitzonderingen).

**3. Tabel "wat doet deze connector"**: per actie de API-aanroepen (methode en pad), de gebruikte configuratievelden, en uit `fieldMapping.json` welke persoonsvelden naar welk doelveld gaan.

**4. Verschilplaat** (twee versies van een connector): gewijzigde stappen oranje, nieuwe groen, verdwenen rood. Voor een review, een wijzigingsverzoek of het Omgevingsdossier (04).

## Opbouw (zo werkt het)
```
connectorscripts ──► Export-IamConnectorModel (PowerShell, AST) ──► model.json ──► Viewer (HTML/TS)
                                                         ▲                         ├ technisch diagram (Mermaid)
          invulbestand per klant (termijnen) ────────────┤                         ├ levensloopplaat
          Rule Studio (20): tijdcondities ───────────────┘                         ├ tabel
                                                                                   └ verschilplaat
```
- **Model als tussenstap:** de PowerShell-kant herkent de stappen (met de gedeelde stappenherkenning van HelloID-lint, 07). De viewer kiest pas bij het tekenen het detailniveau. Zo kan Rule Studio hetzelfde model inladen.
- **Herkenning:** try/catch; if/else met de voorwaarde als korte tekst; de `switch` op `$lifecycleProcess` (elke tak een route); DryRun-blokken; `Origin = reconciliation`; `Invoke-RestMethod`/`Invoke-WebRequest` met methode en het laatste stuk van de URL; `throw`; toewijzingen aan `Success`; `AuditLogs.Add` met de tekst van `Message`. Hulpfuncties worden één blok, met de functienaam.
- **Onbekende constructies** worden een grijs blok "overige code (regels 40–58)", zodat er niets ongemerkt verdwijnt.

## Techniek
| Onderdeel | Taal | Toelichting |
| --- | --- | --- |
| Model maken | PowerShell (de ingebouwde parser) | `Export-IamConnectorModel -Path .\connector\` in IamToolkit (09) |
| Viewer | HTML + TypeScript, één bestand, met Mermaid erin | Plakken of slepen van `model.json`; zoom; klikbare stappen; detailniveau; NL/EN; opslaan als SVG/PNG; afdrukken als PDF-handout |
| Markdown | Mermaid-tekst in de README van een connector | GitHub en Azure DevOps tonen het direct; een build- of commitstap (08) kan het bijwerken |
| Uitleg in gewone taal (optioneel) | Promptsjabloon voor een AI-chat | Alleen op het **model of diagram**, nooit op klantcode, en alleen met toestemming |

**Bewust niet:** een AI-API die direct vanuit de pagina wordt aangeroepen (account, sleutel, kosten, data naar buiten).

## Testen
- **Gouden voorbeelden:** het model van elk template-script wordt één keer met de hand gecontroleerd en opgeslagen. Elke wijziging in de herkenning moet dezelfde uitkomst geven, of bewust worden bijgewerkt.
- Een verzonnen connector met lastige gevallen (geneste try, eigen hulpfuncties, early `return`).
- Laat de eerste levensloopplaat lezen door iemand van HR of een FB: begrijpen ze hem zonder uitleg?

## Bestaande alternatieven
[PSGraph](https://github.com/KevinMarquette/PSGraph) (zelf de knopen opgeven), [code2flow](https://github.com/scottrogowski/code2flow) (geen PowerShell), een AI-chat (niet herhaalbaar, code gaat naar buiten), en diagrammen met de hand in Visio of draw.io (verouderen). Wat ontbreekt: een herhaalbaar diagram dat de HelloID-bouwstenen herkent, plus een versie in gewone taal voor de klant.

## Risico's
- **Misleidend diagram:** details vallen weg. Onder elke plaat staat daarom "automatisch gemaakt uit <bestand>, <datum>, <versie>", en grijze blokken voor wat niet herkend is.
- **"Wanneer" klopt niet:** termijnen staan niet in het script. Zonder Rule Studio of invulbestand toont de plaat "onbekend", nooit een gok.
- **Klantcode en klantnamen:** het model bevat URL-paden en meldingen. Controleer het met de Plakcontrole (17) voordat het buiten het project komt; de levensloopplaat zelf bevat normaal geen klantgegevens.
- **Grootte:** Mermaid wordt onleesbaar boven ongeveer 60 stappen. Het detailniveau "alleen beslissingen en API-aanroepen" en inklappen per tak helpen.

## Open vragen
- Kun je de termijnen (wanneer HelloID verwijdert, wanneer rechten vervallen) ergens uit HelloID halen of exporteren? Dan hoeft het invulbestand niet met de hand.
- Willen klanten de levensloopplaat per doelsysteem, of één plaat over alle systemen ("wat gebeurt er met Jan in AD, Entra en Topdesk")? Aanname: eerst per systeem, daarna een overzicht.

## Omvang en eerste stappen
Middel tot groot: 8 tot 10 avonden, waarvan 2 gedeeld met 07.
1. Met de hand beide platen maken voor het template (`delete.ps1` en de levensloop); voorleggen aan een FB of HR-contactpersoon.
2. Stappenherkenning (samen met 07) en `model.json`.
3. Viewer: het technische diagram, daarna de levensloopplaat met het invulbestand.
4. Tabel met velden uit `fieldMapping.json`; verschilplaat.
5. Koppeling met Rule Studio voor het "wanneer".
