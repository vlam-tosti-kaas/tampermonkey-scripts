# 08 – Modulaire HelloID-connectors met een buildstap

**Aannames**
- Wat ik heb nagelezen in het publieke [V2-template](https://github.com/Tools4everBV/HelloID-Conn-Prov-Target-V2-Template): elke actie is een **los script** (`target/create.ps1`, enzovoort) met een eigen blok `#region functions`. Hulpfuncties zoals `Resolve-{connectorName}Error` staan dus **in elk script opnieuw**. Daarnaast zijn er `target/configuration.json` en `target/fieldMapping.json`.
- Ik ga ervan uit dat HelloID per actie één script plakt of uploadt en geen eigen modules of losse bestanden kan laden, zeker niet in de cloud. **Niet gecontroleerd**; dit is de reden voor de buildstap.
- Gebruikers: jij en collega's die eigen of aangepaste connectors bijhouden voor meerdere klanten.

## Doel en voor wie
Eén bron voor gedeelde code. Je schrijft een hulpfunctie één keer, en per klant zet je onderdelen aan of uit (bijvoorbeeld "manager bijwerken", "e-mailadres uniek maken", "account ook in groep X"). Een buildstap maakt daaruit de losse scripts die je in HelloID plakt. Zo voorkom je dat een fix in `create.ps1` vergeten wordt in `update.ps1`, of bij klant B.

## Bestaande alternatieven
- **Kopiëren en plakken** (huidige praktijk): werkt, maar de versies lopen uit elkaar.
- **[ModuleBuilder](https://github.com/PoshCode/ModuleBuilder):** voegt losse `.ps1`-bestanden samen tot één `.psm1`. Dat is het juiste idee, maar het levert een module op, geen HelloID-actiescript, en kent geen aan/uit-schakelaars.
- **[Invoke-Build](https://github.com/nightroman/Invoke-Build) / psake:** taaklopers. Bruikbaar als motor, maar ze doen het samenvoegen niet zelf.
- **Instellingen in `configuration.json`:** schakelaars die in HelloID zichtbaar zijn en tijdens het draaien gelden. Dat is goed voor wat de klant zelf mag wijzigen, maar alle code staat dan nog steeds in elk script.
- **Ontbreekt:** een kleine bouwer die HelloID-actiescripts maakt uit gedeelde delen, met per-klant-schakelaars tijdens het bouwen.

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. **Invoegmarkeringen**: in `src/create.ps1` staat `#include functions/Resolve-Error.ps1`; onderdelen tussen `#region feature:manager` … `#endregion` blijven alleen staan als die schakelaar aan staat in `klant.psd1` | Eenvoudig te begrijpen; de uitvoer is gewoon leesbaar PowerShell | Eigen mini-taaltje; testen moet op het gebouwde script |
| B. Onderdelen als functies, en schakelaars tijdens het draaien via `configuration.json` (alles in elk script, `if ($actionContext.Configuration.UseManager)`) | Geen buildstap; de klant kan het zelf omzetten | Grote scripts; dode code bij elke klant; meer om te reviewen |
| C. Sjablonen (bijvoorbeeld [Plaster](https://github.com/PowerShellOrg/Plaster)) om eenmalig een connector te genereren | Bekend gereedschap | Na het genereren geen gedeelde bron meer: het probleem komt terug |

**Aanbeveling: A** voor hulpfuncties en per-klant-onderdelen. Combineer met B voor schakelaars die de klant zelf moet kunnen omzetten. De bouwer wordt een functie `Build-IamConnector` in de module van idee 9.

## Eerste werkende versie
- Mapindeling: `src/` (actiescripts met markeringen), `shared/` (functies), `klanten/<code>.psd1` (schakelaars en eventueel overschreven waarden; geen secrets), `dist/<code>/` (uitvoer, niet in git).
- `#include` en `#region feature:<naam>` verwerken; aan het begin van elk gebouwd script een kop met bronversie, datum en de gebruikte schakelaars.
- Na het bouwen: PSScriptAnalyzer met de regels van idee 7 draaien op `dist/`.
- Een verzonnen voorbeeldconnector (bijvoorbeeld tegen een nep-REST-API) met twee klanten en verschillende schakelaars.

## Risico's
- **Werkgever:** connectorcode die je voor klanten maakt, is mogelijk eigendom van je werkgever, of het is maatwerk van Tools4ever. De **bouwer** publiceer je open source; echte connectors en klantbestanden alleen in een repo van je werkgever. Leg dit vooraf vast.
- **Klantdata:** `klanten/*.psd1` bevat alleen schakelaars, geen URL's of secrets; die blijven in de HelloID-configuratie.
- **HelloID:** gebouwde scripts moeten nog steeds met de hand in de interface worden geplakt (geen API). Laat de bouwer daarom ook een overzicht maken van "welk bestand in welk veld van HelloID".
- **Fout in gedeelde code raakt alle klanten:** draai de lint en een Pester-rooktest per gebouwde klant voordat je plakt.

## Open vragen
- Kan HelloID gedeelde code (bijvoorbeeld een "global script" of agent-module) al delen tussen acties? Als dat bestaat, wordt een deel van dit idee overbodig. **Navragen.**

## Omvang en eerste stappen
Middel: 5 tot 7 avonden.
1. Navragen of HelloID gedeelde code ondersteunt.
2. Het V2-template opsplitsen in `src/` en `shared/` als proefobject.
3. `#include` bouwen, daarna de schakelaars.
4. De kop en de lintstap.

## Kans op extra functionaliteit
- **"Welke klant draait welke versie":** de kop in elk gebouwd script plus de snapshots van idee 4 geven een overzicht van welke klanten nog een oude functie hebben.
- Het stroomdiagram (idee 3) bij het bouwen automatisch meemaken.
