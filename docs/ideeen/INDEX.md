# Ideeën: IAM- en PowerShell-tools

Plannen voor kleine hobbytools naast het werk met HelloID. Er wordt nog niets gebouwd. Elk plan staat in een eigen bestand.

**Uitgangspunten voor alle plannen**
- Geen klantdata, alleen verzonnen voorbeelddata.
- Geen servers of accounts als het niet hoeft: een losse HTML-pagina die lokaal draait, of een PowerShell-script of -module.
- Publicatie op de eigen GitHub-account van de maker (werkzaam bij een HelloID-partner, niet bij Tools4ever).
- HelloID Provisioning heeft geen API; invoer komt uit CSV-exports.
- De laptop draait Windows met PowerShell 5.1 en 7. Software installeren mag.

## Rollen (standpunten)
Elk plan beschrijft per rol wat de tool oplevert. Niet elke rol komt in elk plan terug; alleen waar het iets toevoegt.

| Rol | Wie | Wil vooral |
| --- | --- | --- |
| **Manager** | Klant: manager of teamleider | In begrijpelijke taal zien wat zijn mensen hebben en waarom; snel akkoord geven; geen IAM-jargon |
| **FB** | Klant: functioneel beheerder IAM | Grip op rules, fouten en wijzigingen; vragen van de servicedesk snel beantwoorden; zelfstandig werken zonder consultant |
| **HR** | Klant: HR-medewerker of HR-applicatiebeheer | Dat in dienst, uit dienst en mutaties goed gaan; weten welke HR-velden wat veroorzaken; privacy bewaken |
| **Bouwer** | Consultant die bouwt en scripts schrijft (de maker) | Minder herhaalwerk, minder fouten, sneller schakelen tussen klanten |
| **Ontwerper** | Consultant die plant en ideeën uitwerkt | Snel een beeld van de huidige situatie, ontwerpkeuzes onderbouwen, afwijkingen vinden |
| **Verteller** | Consultant die uitlegt en presenteert aan klant of collega's | Een helder plaatje of overzicht dat zonder uitleg te snappen is, en veilig te tonen |

## Status

| Nr | Idee | Omvang | Status | Plan |
| --- | --- | --- | --- | --- |
| 1 | Business rules als tabel met filters | K | herzien | [01](01-business-rules-tabel.md) |
| 6 | Secrets-regels (gitleaks + pre-commit) | K | herzien | [06](06-secrets-gitleaks.md) |
| 5 | Anonimiseertool met omkeerbare pseudoniemen | M | herzien | [05](05-anonimiseertool.md) |
| 2 | Business rules als matrix | K-M | herzien | [02](02-business-rules-matrix.md) |
| 12 | Tampermonkey-scripts delen met collega's | K | herzien: todo | [12](12-tampermonkey-delen.md) |
| 7 | Lintregels voor HelloID-scripts | K-M | herzien: todo | [07](07-lintregels-helloid.md) |
| 9 | Hulpmiddelen als PowerShell-module | K | herzien: todo | [09](09-powershell-module.md) |
| 3 | Connector als stroomdiagram | M-G | herzien: todo | [03](03-connector-stroomdiagram.md) |
| 4 | HelloID-omgeving documenteren en vergelijken | M | herzien: todo | [04](04-omgeving-documenteren.md) |
| 8 | Modulaire connectors met buildstap | M | herzien: todo | [08](08-modulaire-connectors.md) |
| 10 | Taakbalkwidget voor monitoring | M | herzien: todo | [10](10-taakbalkwidget.md) |
| 11 | Access-review-generator | M | herzien: todo | [11](11-access-review.md) |
| 13 | Gebruikersscripts voor bedrijfstools | K | herzien: todo | [13](13-gebruikersscripts-bedrijfstools.md) |
| 14 | *Eigen voorstel:* testdatagenerator voor NL HR-exports | K-M | herzien: todo | [14](14-testdatagenerator.md) |

**Geparkeerd:** business rules importeren via Tampermonkey. Er is geen officiële import of API gevonden, alleen een openstaand verzoek op het feedbackforum. Zie plan 01.

**Beperking bij het onderzoek:** docs.helloid.com en helloid.canny.io waren vanuit de onderzoeksomgeving niet bereikbaar. Feiten over HelloID komen uit zoekresultaten en uit het publieke V2-connectortemplate op GitHub. In de plannen staat steeds wat niet gecontroleerd is.

## Samenvatting

### Gedeelde onderdelen
| Onderdeel | Gebruikt door |
| --- | --- |
| **CSV-lezer met kolomkoppeling** (JavaScript: scheidingsteken, codering, kolommen koppelen, onthouden) | 1, 2, 4 (rules-vergelijking), 5, 10 (Elastic-export), 11 |
| **PowerShell-module `IamToolkit`** (één installatie voor alle PowerShell-hulpmiddelen) | 6, 7, 3, 4, 8, 9, 10, 11, 14 |
| **AST-ontleding van connectorscripts** | 7 (lint), 3 (diagram), 4 (templatevergelijking), 8 (lint na bouwen) |
| **Namenlijsten en vormregels voor Nederlandse namen en nummers** | 5, 14, en daarmee de voorbeelddata van alle andere |
| **Lijst met klantnamen en patronen voor secrets** (lokaal, nooit in git) | 6, 7 (HID008), 5 (controle op lekken), 13 (klantbanner) |
| **Kennis van het V2-template** | 7, 3, 4, 8 |

### Wat ik als eerste zou bouwen
1. **06 Secrets-hook.** Eén avond werk, en het beschermt alles wat daarna komt.
2. **12 Repo afmaken** (licentie, vertrouwenssectie, versiecontrole) en het gesprek met je werkgever. Klein, en het maakt de bestaande scripts deelbaar.
3. **14 Testdatagenerator, daarna 01 Rules-tabel.** Snel zichtbaar resultaat voor collega's en klanten, en de CSV-lezer is daarna klaar voor 2, 5 en 11.
4. **09 Module, daarna 07 Lint.** De basis voor alle PowerShell-ideeën.

Daarna 02, 13 (klantbanner), 05 en 11. Het grotere werk (03, 04, 08) pas als de bouwstenen er zijn.

### Wat ik zou laten vallen of uitstellen
- **10 Taakbalkwidget** in de huidige vorm: zonder API kan het de agentstatus, het belangrijkste doel, niet zien. Houd alleen de statuspagina- en certificaatcontrole als taak in de Taakplanner (zie plan 10), en zet de samenvatting van Elastic-exports in de pagina van idee 1.
- **03 met de Claude-API in de pagina** (optie C): accounts, sleutels en data naar buiten. De AST-variant is betrouwbaarder.
- **08** uitstellen tot je weet of HelloID zelf code kan delen tussen acties. Daarnaast ligt de grens met werkgeverseigendom hier het scherpst.
- **04 optie C** (HelloID-schermen uitlezen met Tampermonkey): kwetsbaar en mogelijk in strijd met de gebruiksvoorwaarden.
