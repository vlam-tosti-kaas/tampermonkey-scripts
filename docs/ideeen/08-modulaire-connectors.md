# 08 – Connectorbouwer: modulaire connectors met aan/uit-schakelaars

**In één zin:** connectors opbouwen uit gedeelde onderdelen met per klant aan/uit-schakelaars, waarna een buildstap per klant de losse actiescripts maakt die je in HelloID plakt, gecontroleerd door de lint (idee 7).

**Aannames**
- Nagelezen in het [V2-template](https://github.com/Tools4everBV/HelloID-Conn-Prov-Target-V2-Template): elke actie is een **los script** met een eigen blok `#region functions`. Hulpfuncties (zoals `Resolve-{connectorName}Error`) staan in elk script opnieuw. Daarnaast zijn er `configuration.json` en `fieldMapping.json`.
- Ik ga ervan uit dat HelloID per actie één script gebruikt en geen gedeelde modules kan laden. **Niet gecontroleerd**; als HelloID gedeelde code ondersteunt, vervalt een deel van dit idee.
- Werktitel: **Connectorbouwer**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** | Herstelt een fout één keer in `shared/`, bouwt opnieuw voor alle klanten | Geen uiteenlopende kopieën meer; een fix bereikt elke klant |
| **Ontwerper** | Kiest in het ontwerp per klant welke onderdelen aan gaan (bijvoorbeeld "manager bijwerken: ja", "e-mail uniek maken: nee") | Het ontwerp wordt direct een instellingenbestand; minder vertaalfouten tussen ontwerp en bouw |
| **Verteller** | Toont aan de klant of collega's een "menukaart" met onderdelen, gemaakt uit de beschikbare onderdelen | Heldere keuzes in het ontwerpgesprek; collega's zien wat er al bestaat |
| **FB** | Krijgt bij elk gebouwd script een kop met versie en gekozen onderdelen | Weet bij een storing welke versie draait; betere overdracht |
| **Manager / HR** | Indirect | Snellere en voorspelbaardere wijzigingen |

## Hoe het eruitziet
**Bronmap:**
```
connector-rest-voorbeeld\
  src\create.ps1                    # met #include en #region feature:…
  shared\Resolve-Error.ps1
  shared\Get-UniqueEmail.ps1
  features\manager.ps1
  klanten\appel.psd1                @{ Features = @{ Manager = $true; UniekeEmail = $false } }
  klanten\peer.psd1
  dist\                             (gebouwd, niet in git)
```
**In een bronscript:**
```powershell
#include shared/Resolve-Error.ps1
...
#region feature:Manager
    $account.manager = Get-ManagerReference -Person $personContext
#endregion
```
**Bouwen:**
```
PS> Build-IamConnector -Klant appel
  create.ps1   ✔ 214 regels   onderdelen: Manager
  update.ps1   ✔ 198 regels   onderdelen: Manager
  delete.ps1   ✔  96 regels
  Lint (idee 7): 0 fouten, 1 waarschuwing
  Plaklijst:    dist\appel\PLAKLIJST.md  (welk bestand in welk HelloID-veld)
```
**Kop van elk gebouwd script:**
```
# Gebouwd met Connectorbouwer | bron v1.4.0 (a1b2c3d) | 2026-12-08 | klant: appel | onderdelen: Manager
```
**Menukaart** (Markdown of HTML, gemaakt uit `features\`): naam, uitleg in gewone taal, welke velden nodig zijn.

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. **Invoegmarkeringen** (`#include`, `#region feature:`) en een bouwfunctie in PowerShell (`Build-IamConnector`, module idee 9) | PowerShell | Eenvoudig; uitvoer is leesbaar PowerShell | Een eigen mini-taaltje |
| B. Alle onderdelen in elk script, schakelaars tijdens het draaien via `configuration.json` | PowerShell | Geen bouwstap; de klant kan zelf schakelen | Grote scripts, dode code |
| C. Een sjabloontaal (bijvoorbeeld Scriban of Handlebars) met een bouwer in .NET of Node | C# of JS | Krachtig | Extra taal en hulpmiddelen; overkill |

**Aanbeveling:** **A** voor gedeelde code en voor onderdelen die per klant verschillen; **B** voor schakelaars die de klant zelf moet kunnen omzetten. Na het bouwen draaien de lint (idee 7) en een Pester-rooktest per klant.

## Bestaande alternatieven
Kopiëren en plakken (versies lopen uiteen), [ModuleBuilder](https://github.com/PoshCode/ModuleBuilder) (voegt samen tot een module, niet tot actiescripts), [Invoke-Build](https://github.com/nightroman/Invoke-Build) (taakloper, kan de motor zijn), [Plaster](https://github.com/PowerShellOrg/Plaster) (eenmalig genereren, daarna weer los).

## Risico's
- **Eigendom:** connectorcode voor klanten is mogelijk van je werkgever. Publiceer **de bouwer** open source, met alleen een verzonnen voorbeeldconnector; echte connectors en klantbestanden in een repo van je werkgever. Leg dit vooraf vast.
- **Fout in gedeelde code raakt iedereen:** daarom de lint en een rooktest per klant vóór het plakken.
- **HelloID:** plakken blijft handwerk (geen API); de plaklijst maakt dat foutloos.

## Omvang en eerste stappen
Middel: 6 tot 8 avonden.
1. Navragen of HelloID gedeelde code ondersteunt.
2. Het V2-template opsplitsen in `src/` en `shared/` als proef.
3. `#include`, daarna schakelaars, de kop, de plaklijst en de menukaart.
