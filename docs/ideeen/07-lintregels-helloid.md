# 07 – HelloID-lint: controleregels voor connectorscripts

**In één zin:** extra PSScriptAnalyzer-regels die de afspraken uit het HelloID V2-template kennen. Ze waarschuwen in VS Code, bij een commit en in een rapport, met per regel een Nederlandse uitleg, een goed en fout voorbeeld, en waar mogelijk een snelle oplossing met één klik.

**Wat ik heb nagelezen** (publiek [V2-template](https://github.com/Tools4everBV/HelloID-Conn-Prov-Target-V2-Template), branch `main`, december 2026; alle scripts onder `target/`, inclusief permissions en resources):
- Elke actie gebruikt `$actionContext` en `$outputContext`. Schrijfacties staan binnen `if (-not($actionContext.DryRun -eq $true))`.
- Update, delete, enable, disable en revoke werken met een vaste stap `$lifecycleProcess` en een `switch` met waarden zoals `NotFound`, `NoChanges`, `UpdateAccount`, `DeleteAccount` en `RevokePermission`.
- Bij **delete en revoke** is `NotFound` een **succes** (`Success = $true`): wat al weg is, hoeft niet opnieuw weg. Bij **update** is `NotFound` een **fout**.
- Elke actie behalve create controleert eerst of `$actionContext.References.Account` gevuld is.
- Update vergelijkt de huidige en de nieuwe gegevens (`Compare-Object`, `$outputContext.PreviousData`) en schrijft alleen bij verschil.
- Delete en revoke behandelen `$actionContext.Origin -eq 'reconciliation'` apart.
- Een opmerking in het template zegt dat arrays in `$outputContext.Data` niet worden ondersteund, tenzij ze in de fieldmapping als Array zijn ingesteld.
- In `configuration.json` heeft een wachtwoordveld `"templateOptions": { "type": "password" }`.
- Foutafhandeling via een functie `Resolve-{connectorName}Error`; in de catch `Success = $false` en een AuditLog met `IsError = $true`.

**Aannames**
- De regels gaan over **V2-target-connectors**. Source-connectors en V1-connectors (`$p`, `$dryRun`) komen later; die vorm heb ik niet nagelezen.
- Welke PowerShell-versie HelloID zelf gebruikt, heb ik **niet gecontroleerd**. Een regelset voor 5.1-compatibiliteit is daarom optioneel.
- Werktitel: **HelloID-lint**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** | Golflijnen in VS Code terwijl hij typt, met een snelle oplossing ("zet in een DryRun-blok") | Fouten vóór de klant ze ziet. De duurste fout (preview voert echt iets uit) wordt vooraf gevangen |
| **Ontwerper** | Neemt "voldoet aan HelloID-lint, profiel Strikt" op als acceptatiecriterium in ontwerp of offerte | Een meetbare kwaliteitsafspraak in plaats van "netjes gebouwd" |
| **Verteller** | Gebruikt de regelpagina's als lesmateriaal ("10 regels voor een goede connector") en de **scorekaart** in een klantgesprek | Kennisoverdracht met echte voorbeelden; kwaliteit begrijpelijk maken |
| **FB** | Draait de controle voordat een eigen aanpassing wordt gepubliceerd | Minder kans dat een kleine aanpassing de koppeling breekt |
| **Manager / HR** | Indirect, via de scorekaart in een periodiek overleg | Minder incidenten; zicht op de kwaliteit van de koppelingen |

## Regelcatalogus
| Code | Regel (in gewone taal) | Hoe herkend | Ernst | Snelle oplossing |
| --- | --- | --- | --- | --- |
| HID001 | Een schrijfactie staat niet binnen een DryRun-controle | `Invoke-RestMethod`/`Invoke-WebRequest` met POST, PUT, PATCH of DELETE, of een `Set-`/`New-`/`Remove-`/`Add-`-cmdlet, buiten een `if` op `$actionContext.DryRun` | Fout | Omhullen met het DryRun-blok uit het template |
| HID002 | `Success` wordt niet gezet in de try-tak, of niet op `$false` in de catch | Toewijzingen aan `$outputContext.Success` per tak | Fout | — |
| HID003 | Een AuditLog in de catch is niet als fout gemarkeerd | `AuditLogs.Add` in de catch zonder `IsError = $true` | Waarschuwing | `IsError = $true` toevoegen |
| HID004 | Sjabloontekst is blijven staan | `{connectorName}` of `{…}` in strings en functienamen | Waarschuwing | — |
| HID005 | Persoonsgegevens in de logging | `Write-Information`/`Write-Warning` met `$actionContext.Data`, `$personContext` of `ConvertTo-Json` van een persoon | Waarschuwing (AVG) | — |
| HID006 | Vaste URL of tenantnaam | URL-strings buiten `$actionContext.Configuration.*` | Waarschuwing | — |
| HID007 | Lege catch | `catch {}` zonder inhoud | Waarschuwing | — |
| HID008 | Vaste waarde voor een wachtwoord of secret | Dezelfde patronen als de Deelcontrole (06) | Fout | — |
| HID009 | Delete of revoke faalt bij "niet gevonden" | In delete en revoke: tak `NotFound` met `Success = $false` | Waarschuwing | `Success = $true`, zoals in het template |
| HID010 | Geen controle op een lege accountreferentie | Update, delete, enable, disable, grant of revoke zonder controle `IsNullOrEmpty($actionContext.References.Account)` vóór het eerste gebruik | Waarschuwing | Controleblok uit het template invoegen |
| HID011 | Update schrijft altijd, ook zonder wijziging | Update zonder vergelijking (geen `Compare-Object` of `PreviousData`) vóór de schrijfactie | Advies | — |
| HID012 | Reconciliation niet afgehandeld | Delete of revoke zonder verwijzing naar `$actionContext.Origin` | Advies | — |
| HID013 | Array in `$outputContext.Data` | Toewijzing van een `@(...)` of een verzameling aan een veld van `$outputContext.Data` | Advies | — |
| HIDC01 | Geheim veld niet als wachtwoord gemarkeerd | In `configuration.json`: een veld met een naam als Password, Secret of Token zonder `"type": "password"` | Fout | `"type": "password"` toevoegen |
| HIDC02 | Configuratieveld wordt nergens gebruikt, of het script gebruikt een veld dat niet bestaat | Sleutels in `configuration.json` tegenover `$actionContext.Configuration.<naam>` in de scripts | Waarschuwing | — |

HIDC-regels controleren JSON, niet PowerShell. Die draaien daarom als een losse controle in hetzelfde commando en rapport.

**Profielen:**
- *Strikt* (eigen en nieuwe connectors): alles aan.
- *Bestaand* (overgenomen klantconnectors): alleen fouten, zodat je niet verdrinkt in meldingen.
- *Les*: alles aan, en elke melding met een link naar de regelpagina.

## Hoe het eruitziet
**In VS Code:**
```
 98 │ $createdAccount = Invoke-RestMethod @splatCreateParams
    │ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    │ HID001 Schrijfactie (POST) staat niet binnen een DryRun-controle.
    │ In preview wordt dit dan echt uitgevoerd.          💡 Zet in DryRun-blok
```
**Opdrachtregel en CI:**
```
PS> Invoke-IamLint .\Connector-Topdesk\ -Profiel Strikt
Bestand              Code    Ernst         Regel  Melding
create.ps1           HID001  Fout          98     Schrijfactie buiten DryRun-controle
delete.ps1           HID009  Waarschuwing  96     'NotFound' geeft Success = $false
configuration.json   HIDC01  Fout          –      Veld 'ApiKey' niet als wachtwoord gemarkeerd
3 meldingen (2 fouten) · Scorekaart: lint-rapport.html
```
**Scorekaart** (HTML, af te drukken):
```
Connector Topdesk — 9 december 2026 — profiel Strikt
 DryRun-veiligheid       ✔        Foutafhandeling      ⚠ 1
 Geheimen                ✘ 1      Privacy in logging   ✔
 Idempotent (delete)     ⚠ 1      Templateafstand      12% (update.ps1 wijkt het meest af)
 [Details per bestand]
```
**Templateafstand:** per script hoeveel van de vaste blokken uit het template aanwezig zijn (controle accountreferentie, lifecycle-switch, DryRun-blok, catch-blok). Vooral nuttig bij oude connectors: het laat zien waar ze achterlopen.

## Werking in het dagelijks werk
1. **Tijdens het typen:** de VS Code-extensie voor PowerShell leest `PSScriptAnalyzerSettings.psd1` in de map, met daarin het pad naar de eigen regels (`CustomRulePath`).
2. **Bij een commit:** de globale hook van de Deelcontrole (06) roept ook `Invoke-IamLint -Profiel Bestand` aan. Fouten blokkeren de commit, waarschuwingen niet.
3. **In CI:** een GitHub Action of Azure DevOps-pipeline met hetzelfde commando, met het rapport als bijlage.
4. **Bij overname van een connector:** `Invoke-IamLint -Profiel Bestaand -Rapport`. De scorekaart gaat in het overdrachtsdossier (04).

## Techniek
| Keuze | Advies |
| --- | --- |
| Regels | PowerShell-functies `Measure-HID…` volgens de [documentatie voor eigen regels](https://learn.microsoft.com/powershell/utility-modules/psscriptanalyzer/create-custom-rule), in een submodule van IamToolkit (09) |
| Snelle oplossingen | Via `SuggestedCorrections` in het resultaat van een regel; VS Code toont die als 💡 |
| JSON-regels (HIDC) | Gewone PowerShell (`ConvertFrom-Json`), dezelfde uitvoer als de PSSA-regels |
| Rapport en scorekaart | HTML uit een sjabloon; dezelfde gegevens als JSON voor het Omgevingsdossier (04) |
| Ontleding | Een gedeelde functie die per script de **stappen** herkent (DryRun-blokken, lifecycle-switch, catch). Die functie gebruikt de Connector-plaat (03) ook |
| Uitzonderingen | Standaard `SuppressMessageAttribute` met een verplichte reden; de scorekaart toont hoeveel uitzonderingen er zijn |

## Testen
- Per regel een map met een **foute** en een **goede** voorbeeldfile (verzonnen code).
- **Het template zelf als ijkpunt:** het V2-template moet in profiel *Strikt* nul fouten geven, behalve HID004 (sjabloontekst). Geeft een nieuwe templateversie wel fouten, dan is óf de regel fout, óf het template veranderd. Dat wordt een vaste test in CI.
- Pester-tests die `Invoke-ScriptAnalyzer` met de eigen regels aanroepen en het aantal meldingen per bestand controleren.

## Bestaande alternatieven
[PSScriptAnalyzer](https://github.com/PowerShell/PSScriptAnalyzer) (algemeen; kent HelloID niet; de ingebouwde regels blijven aan), [Pester](https://pester.dev/) (gedrag testen met een nep-`$actionContext`: een goede aanvulling voor eigen connectors), en code review (niet consequent). Wat ontbreekt: regels die de afspraken van het HelloID-template kennen, plus uitleg in het Nederlands.

## Risico's
- **Valse meldingen** (bijvoorbeeld een schrijfactie via een eigen hulpfunctie): profiel *Bestaand*, uitzonderingen met reden, en een regelpagina die uitlegt wanneer je de melding mag negeren.
- **Template verandert:** de ijkpunttest vangt dat; vermeld in de README naar welke templateversie de regels kijken.
- **Licentie en eigendom:** gebruik verzonnen voorbeeldcode. Controleer de licentie van het template voordat je stukken overneemt in de snelle oplossingen of de regelpagina's.
- **Werkgever:** positief (kwaliteit). Deel de scorekaart van een klantconnector alleen binnen het project.

## Open vragen
- Gebruiken jullie connectors met een eigen hulpfunctie voor API-aanroepen (zoals `Invoke-…Request`)? Dan moet HID001 die kunnen herkennen; zet de functienamen in de instellingen.
- Wil je regels voor source-connectors? Dan eerst het source-template nalezen.

## Omvang en eerste stappen
Klein tot middel: 5 tot 6 avonden voor de catalogus, 2 extra voor de scorekaart.
1. HID004 en HIDC01 (de eenvoudigste) om het mechanisme te leren.
2. De gedeelde stappenherkenning; daarna HID001, 002, 009 en 010.
3. Ijkpunttest op het template in CI.
4. Regelpagina's, profielen, de koppeling met de hook, de scorekaart.
