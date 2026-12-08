# 07 – HelloID-lint: eigen controleregels voor connectorscripts

**In één zin:** extra PSScriptAnalyzer-regels die de afspraken uit het HelloID-connectortemplate kennen, en die in VS Code en bij elke commit waarschuwen, met per regel een Nederlandse uitleg en een goed en fout voorbeeld.

**Aannames**
- De regels gaan over **target-connectors in de V2-vorm** (`$actionContext` / `$outputContext`). Die vorm heb ik nagelezen in het publieke [V2-template](https://github.com/Tools4everBV/HelloID-Conn-Prov-Target-V2-Template) (`target/create.ps1`, december 2026): DryRun-controle met `if (-not($actionContext.DryRun -eq $true))`, `$outputContext.success`, `$outputContext.AuditLogs.Add(...)` met `IsError`, en de sjabloonnaam `{connectorName}`.
- Welke PowerShell-versie HelloID zelf gebruikt, heb ik **niet gecontroleerd**.
- Werktitel: **HelloID-lint**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** | Ziet in VS Code een golflijn: *"Schrijfactie buiten DryRun-controle"* | Fouten vóór de klant ze ziet. De duurste fout (preview maakt echte accounts aan) wordt vooraf gevangen |
| **FB** | Klanten die zelf scripts aanpassen, draaien de controle vóór ze publiceren | Minder kans dat een eigen aanpassing de koppeling breekt |
| **Ontwerper** | Gebruikt de regels als acceptatiecriteria ("connector voldoet aan HelloID-lint") | Een meetbare kwaliteitsdefinitie in het ontwerp of de offerte |
| **Verteller** | Gebruikt de regelpagina's als lesmateriaal: "8 regels voor een goede connector" | Kennisoverdracht aan junioren en klanten, met voorbeelden |
| **Manager / HR** | Indirect | Minder incidenten zoals een onterecht uitgeschakeld account of verkeerde gegevens |

## Hoe het eruitziet
**In VS Code** (de PowerShell-extensie toont PSScriptAnalyzer-meldingen in de editor):
```
 98 │ $createdAccount = Invoke-RestMethod @splatCreateParams
    │ ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    │ HID001 Schrijfactie (POST) staat niet binnen een DryRun-controle.
    │ In preview wordt dit dan echt uitgevoerd. Zie: docs/regels/HID001.md
```
**Op de opdrachtregel en in CI:**
```
PS> Invoke-IamLint .\connector\
Bestand          Regel   Ernst          Regel  Melding
create.ps1       HID001  Fout           98     Schrijfactie buiten DryRun-controle
update.ps1       HID004  Waarschuwing   2      Sjabloontekst {connectorName} staat er nog
delete.ps1       HID005  Waarschuwing   61     Hele persoonsobject in logging (AVG)
3 meldingen (1 fout). Rapport: lint-rapport.html
```
**Regelpagina** (`docs/regels/HID001.md`): wat, waarom, fout voorbeeld, goed voorbeeld, wanneer je hem mag uitzetten.

## Regels (eerste lijst)
| Code | Regel | Ernst |
| --- | --- | --- |
| HID001 | Schrijvende aanroep (`Invoke-RestMethod`/`Invoke-WebRequest` met POST, PUT, PATCH of DELETE, of `Set-`/`New-`/`Remove-`/`Add-`-cmdlets) buiten een DryRun-controle | Fout |
| HID002 | `$outputContext.Success` niet gezet in de try-tak, of niet `$false` in de catch | Fout |
| HID003 | `AuditLogs.Add` in de catch zonder `IsError = $true` | Waarschuwing |
| HID004 | Sjabloontekst `{connectorName}` is blijven staan | Waarschuwing |
| HID005 | Hele persoonsobject of `$actionContext.Data` in de logging | Waarschuwing |
| HID006 | Vaste URL of tenantnaam in plaats van `$actionContext.Configuration.*` | Waarschuwing |
| HID007 | Lege `catch {}` | Waarschuwing |
| HID008 | Vaste waarde voor een wachtwoord of secret (dezelfde patronen als idee 6) | Fout |

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. **Eigen [PSScriptAnalyzer-regels](https://learn.microsoft.com/powershell/utility-modules/psscriptanalyzer/create-custom-rule)** in de module van idee 9, plus een `PSScriptAnalyzerSettings.psd1` | PowerShell | Meldingen in VS Code; werkt in CI | De API voor eigen regels is even wennen |
| B. Los AST-script met een eigen rapport | PowerShell | Eenvoudiger te begrijpen | Geen meldingen in de editor |
| C. Pester-tests met een nep-`$actionContext` (gedrag testen: in DryRun geen schrijfaanroep) | PowerShell | Test echt gedrag | Veel werk per connector |

**Aanbeveling:** **A**. Het HTML-rapport komt uit dezelfde resultaten (voor de Ontwerper en voor overdracht). **C** is een latere aanvulling voor eigen connectors. Regels die je bewust negeert, zet je uit met het standaard `SuppressMessageAttribute`.

## Bestaande alternatieven
[PSScriptAnalyzer](https://github.com/PowerShell/PSScriptAnalyzer) (algemeen; kent HelloID niet), [Pester](https://pester.dev/) (tests), code review door collega's (niet consequent). Wat ontbreekt: regels die het HelloID-template kennen, met uitleg in het Nederlands.

## Risico's
- **Valse meldingen** (schrijfacties via een eigen functie): met een uitzonderingsmogelijkheid en een duidelijke regelpagina.
- **Template verandert:** vermeld in de README naar welke templateversie de regels kijken.
- **Werkgever / licentie:** gebruik verzonnen voorbeeldcode; controleer de licentie van het template voordat je er stukken uit overneemt.

## Omvang en eerste stappen
Klein tot middel: 4 avonden.
1. De templatescripts (create, update, delete, permissions) doorlezen en de patronen noteren.
2. HID004 bouwen om eigen regels te leren; daarna HID001 en HID002 met goede en foute voorbeeldscripts.
3. Instellingenbestand voor VS Code, regelpagina's en het HTML-rapport.
