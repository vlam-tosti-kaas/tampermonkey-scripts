# 07 – Eigen lintregels voor HelloID-scripts

**Aannames**
- De regels gaan over **target-connectors in de V2-vorm** (`$actionContext` / `$outputContext`). Die vorm heb ik nagelezen in het publieke template [HelloID-Conn-Prov-Target-V2-Template](https://github.com/Tools4everBV/HelloID-Conn-Prov-Target-V2-Template) (`target/create.ps1`, branch `main`, december 2026). Oudere connectors (V1, met `$p`, `$dryRun`) laat ik in de eerste versie buiten beschouwing.
- Welke PowerShell-versie HelloID zelf gebruikt (in de cloud en op de agent) heb ik **niet kunnen controleren**. Daarom geen regels die daarvan afhangen.
- Gebruikers: jij en collega-consultants die connectors aanpassen.

## Doel en voor wie
Fouten vinden voordat een connector bij een klant draait: een schrijfactie die ook in preview (DryRun) wordt uitgevoerd, een vergeten `Success = $false` in de catch, persoonsgegevens in de logging, of een sjabloonnaam die is blijven staan. Je ziet de meldingen direct in VS Code, net als gewone PSScriptAnalyzer-waarschuwingen.

## Bestaande alternatieven
- **[PSScriptAnalyzer](https://github.com/PowerShell/PSScriptAnalyzer):** algemene PowerShell-regels, en het ondersteunt [eigen regels](https://learn.microsoft.com/powershell/utility-modules/psscriptanalyzer/create-custom-rule). Kent HelloID niet.
- **[Pester](https://pester.dev/):** tests, geen lint. Daarmee kun je een connector draaien met een nep-`$actionContext`; dat is een goede aanvulling, maar meer werk.
- **Code review door collega's:** vangt veel, maar niet consequent.
- **Ontbreekt:** regels die de afspraken uit het HelloID-template kennen.

## Eerste regels (voorstel, allemaal af te leiden uit het template)
| Code | Regel | Ernst |
| --- | --- | --- |
| HID001 | Een schrijvende aanroep (`Invoke-RestMethod` / `Invoke-WebRequest` met POST, PUT, PATCH of DELETE, of `Set-`, `New-`, `Remove-`, `Add-`) staat niet binnen een controle op `$actionContext.DryRun` | Fout |
| HID002 | `$outputContext.Success` wordt niet gezet in de try-tak, of niet op `$false` in de catch | Fout |
| HID003 | Een `AuditLogs.Add` in een catch heeft geen `IsError = $true` | Waarschuwing |
| HID004 | Sjabloontekst is blijven staan, zoals `{connectorName}` | Waarschuwing |
| HID005 | Hele persoonsobjecten in de logging (`Write-Information ($actionContext.Data \| ConvertTo-Json)`, `$personContext` in logging) | Waarschuwing (AVG) |
| HID006 | Vaste URL of tenantnaam in plaats van `$actionContext.Configuration.*` | Waarschuwing |
| HID007 | Lege `catch {}` | Waarschuwing |
| HID008 | Vaste waarde voor een wachtwoord of secret (dezelfde patronen als idee 6) | Fout |

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. **Module met eigen PSScriptAnalyzer-regels** plus een instellingenbestand (`PSScriptAnalyzerSettings.psd1`) | Meldingen in VS Code, werkt met bestaande tooling, ook in CI | De API voor eigen regels (AST, DiagnosticRecord) is even wennen |
| B. Los PowerShell-script dat de code ontleedt (`[System.Management.Automation.Language.Parser]`) en een rapport geeft | Eenvoudiger te begrijpen | Geen meldingen in de editor |
| C. Pester-tests met een nep-`$actionContext` | Test echt gedrag (bijvoorbeeld: in DryRun geen aanroep) | Veel werk per connector |

**Aanbeveling: A.** Sla de regels op als modulebestand in dezelfde PowerShell-module als idee 9 (`Measure-HelloID*`-functies), zodat er één installatie is. C komt later, voor je eigen connectors.

## Eerste werkende versie
- HID001, HID002, HID004 en HID007 (het makkelijkst te herkennen in de AST).
- Een map `voorbeelden/` met een correct en een fout verzonnen connectorscript.
- Een instellingenbestand dat de VS Code-extensie oppikt via `powershell.scriptAnalysis.settingsPath`.

## Risico's
- **Valse meldingen bij HID001:** schrijfacties lopen soms via een eigen functie. Laat een uitzondering toe met de standaard `[Diagnostics.CodeAnalysis.SuppressMessageAttribute]`.
- **Template verandert:** Tools4ever kan namen aanpassen. Vermeld in de README naar welke templateversie de regels kijken.
- **Werkgever:** positief (kwaliteit). Gebruik in voorbeelden alleen verzonnen code. Kopieer geen code uit klantconnectors in de repo; het template zelf staat publiek op GitHub, maar controleer de licentie voordat je er stukken uit overneemt.
- **Klantdata:** geen; de lint leest alleen code.

## Open vragen
- Draaien source-connectors en powershell-acties in HelloID ook met `$actionContext`? Dat is niet nagekeken. Eerste versie: alleen target-connectors.

## Omvang en eerste stappen
Klein tot middel: 3 tot 4 avonden.
1. De vier template-scripts (create, update, delete, permissions) doorlezen en de patronen noteren.
2. HID004 bouwen (de makkelijkste) om de werking van eigen regels te leren.
3. HID001 en HID002 met voorbeeldscripts als test.
4. VS Code-instelling en README.

## Kans op extra functionaliteit
- **Templateverschil:** laten zien waar een connector afwijkt van de nieuwste versie van het template (welke verbeteringen je mist). Erg nuttig bij oudere connectors bij klanten.
- De AST-kennis van deze regels kan idee 3 (stroomdiagram) voeden: dezelfde ontleding, een andere uitvoer.
