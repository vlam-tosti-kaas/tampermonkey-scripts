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

| Nr | Werktitel | Idee | Omvang | Status | Plan |
| --- | --- | --- | --- | --- | --- |
| 1 | Rules-verkenner | Business rules als tabel, kaarten en vergelijking | K | herzien | [01](01-business-rules-tabel.md) |
| 6 | Deelcontrole | Secrets en klantnamen tegenhouden (gitleaks-hook + plakpagina) | K | herzien | [06](06-secrets-gitleaks.md) |
| 5 | Pseudonimiseerder | HR-exports veilig delen, met terugvertalen | M | herzien | [05](05-anonimiseertool.md) |
| 2 | Rechtenmatrix | Rules als matrix van rechten × afdelingen | K-M | herzien | [02](02-business-rules-matrix.md) |
| 12 | Scriptwinkel | Tampermonkey-scripts delen met collega's | K | herzien | [12](12-tampermonkey-delen.md) |
| 7 | HelloID-lint | Controleregels voor connectorscripts | K-M | herzien | [07](07-lintregels-helloid.md) |
| 9 | IamToolkit | Hulpmiddelen als PowerShell-module | K | herzien | [09](09-powershell-module.md) |
| 3 | Connector-plaat | Technisch diagram en levensloopplaat | M-G | herzien | [03](03-connector-stroomdiagram.md) |
| 4 | Omgevingsdossier | Omgeving documenteren en vergelijken | M | herzien | [04](04-omgeving-documenteren.md) |
| 8 | Connectorbouwer | Modulaire connectors met buildstap | M | herzien | [08](08-modulaire-connectors.md) |
| 10 | Wachter en maandrapport | Persoonlijke bewaking + rapport uit Elastic-export | M | herzien | [10](10-taakbalkwidget.md) |
| 11 | Toegangscheck | Lichte access review met bewijs | M | herzien | [11](11-access-review.md) |
| 13 | ServiceNow-gemak | Ticket kopiëren, standaardteksten (klantbanner en presentatiemodus: zie 15 en 16) | K | herzien | [13](13-gebruikersscripts-bedrijfstools.md) |
| 14 | Testpersoneel | *Eigen voorstel:* generator voor verzonnen NL HR-exports | K-M | herzien | [14](14-testdatagenerator.md) |
| 15 | Klantcockpit | *Eigen voorstel:* lokale startpagina met alle klanten (links, afspraken, contacten) + klantbanner in de portals | K-M | klaar | [15](15-klantbanner.md) |
| 16 | Presentatiemodus | *Eigen voorstel:* persoonsgegevens vervagen tijdens schermdelen | K-M | klaar | [16](16-presentatiemodus.md) |
| 17 | Plakcontrole | *Eigen voorstel:* tekst en scripts controleren vóór het delen | K | klaar | [17](17-plakcontrole.md) |
| 18 | Aanleverkit | *Eigen voorstel:* HR levert exports gecontroleerd en gepseudonimiseerd aan | M | klaar | [18](18-veilig-aanleveren-hr.md) |
| 19 | Afwijkingenscan | *Eigen voorstel:* welke rechten komen niet uit een business rule? | M | klaar | [19](19-afwijkingenscan.md) |
| **20** | **Rule Studio** | **Alles-in-één business-rules-tooling: verkennen, matrix, wat-als, vergelijken, afwijkingen, testset. Overkoepelt 01, 02 en 19** | **G** | **klaar** | [20](20-business-rule-studio.md) · [20a scenario's](20a-rule-studio-scenarios.md) · [mockup](mockups/rule-studio-mockup.html) |

## Welke tool voor welke rol
● = belangrijkste doelgroep, ○ = profiteert ook

| Tool | Manager | FB | HR | Bouwer | Ontwerper | Verteller |
| --- | :-: | :-: | :-: | :-: | :-: | :-: |
| 01 Rules-verkenner | ○ | ● | ○ | ○ | ● | ● |
| 02 Rechtenmatrix | ● | ● | ○ | ○ | ● | ● |
| 03 Connector-plaat | ○ | ● | ● | ● | ● | ● |
| 04 Omgevingsdossier | ○ | ● | ○ | ○ | ● | ○ |
| 05 Pseudonimiseerder | | ○ | ● | ● | ○ | ○ |
| 06 Deelcontrole | | ○ | | ● | ○ | ● |
| 07 HelloID-lint | | ○ | | ● | ○ | ○ |
| 08 Connectorbouwer | | ○ | | ● | ● | ○ |
| 09 IamToolkit | | ○ | | ● | ○ | ○ |
| 10 Wachter en maandrapport | ○ | ● | ● | ● | ○ | ● |
| 11 Toegangscheck | ● | ● | ○ | ○ | ○ | ○ |
| 12 Scriptwinkel | | ○ | | ● | ○ | ○ |
| 13 ServiceNow-gemak | | ○ | | ● | ○ | ○ |
| 14 Testpersoneel | | ○ | ○ | ● | ● | ● |
| 15 Klantcockpit | | ● | | ● | ○ | ○ |
| 16 Presentatiemodus | ○ | ○ | | ○ | ○ | ● |
| 17 Plakcontrole | | ○ | ○ | ● | ○ | ● |
| 18 Aanleverkit | ○ | ○ | ● | ○ | ● | ○ |
| 19 Afwijkingenscan | ○ | ● | ○ | ○ | ● | ● |

**Lezing:** de klantrollen (Manager, FB, HR) worden vooral bediend door de "begrijpelijk maken"-tools (01, 02, 03, 10, 11). Die zijn het zichtbaarst en bepalen de waarde richting klanten. De tools voor de Bouwer (06, 07, 08, 09) zijn het fundament. Voor de Verteller zijn de presentatiestanden (01, 02), de platen (03), de presentatiemodus (16) en de plakcontrole (17) het belangrijkst. HR heeft met de Aanleverkit (18) voor het eerst een tool die bij HR zelf draait.

**Geparkeerd:** business rules importeren via Tampermonkey. Er is geen officiële import of API gevonden, alleen een openstaand verzoek op het feedbackforum. Zie plan 01.

**Beperking bij het onderzoek:** docs.helloid.com en helloid.canny.io waren vanuit de onderzoeksomgeving niet bereikbaar. Feiten over HelloID komen uit zoekresultaten en uit het publieke V2-connectortemplate op GitHub. In de plannen staat steeds wat niet gecontroleerd is.

## Samenvatting

### Gedeelde onderdelen
| Onderdeel | Taal | Gebruikt door |
| --- | --- | --- |
| **CSV-lezer met kolomkoppeling** (scheidingsteken, codering, koppeling onthouden) | JavaScript/TypeScript | 01, 02, 04, 05, 10 (Elastic-export), 11, 18, 19 |
| **Eén lokale "werkbank"-pagina** met tabbladen Rules, Matrix, Afwijkingen, Maandrapport, Pseudonimiseren, Verzinnen, Plakcontrole | HTML + TypeScript, gebundeld tot één bestand | 01, 02, 05, 10, 14, 17, 19 (de Aanleverkit 18 als aparte, kleinere pagina voor HR) |
| **PowerShell-module `IamToolkit`** | PowerShell | 03, 04, 06, 07, 08, 09, 10, 11 |
| **AST-ontleding van connectorscripts** | PowerShell | 07, 03, 04, 08 |
| **Namenlijsten en vormregels voor Nederlandse namen** | TypeScript | 05, 14, 16 (vervangstand), 18 |
| **Eenvoudige rule-evaluatie** | TypeScript | 02, 19 |
| **Lokale klantenlijst en patronen voor secrets** (nooit in git) | TOML, tekst | 06, 07 (HID008), 05, 15, 16, 17 |
| **Vertaallijst technische naam → gewone taal** (groepen, systemen) | CSV | 01 (kaarten), 02, 03 (levensloopplaat), 11 |
| **Presentatie- en afdrukstand** | CSS | 01, 02, 04, 10, 11 |

### Wat ik als eerste zou bouwen
1. **06 Deelcontrole (hook)**: één avond, en het beschermt alles wat volgt.
2. **12 Scriptwinkel** (licentie, vertrouwenskaarten, versiecontrole) en het gesprek met je werkgever.
3. **15 Klantbanner**: één avond, en het voorkomt de duurste fout. Probeer in dezelfde week DataBlur uit voor de presentatiemodus (16).
4. **14 Testpersoneel, dan 01 Rules-verkenner**: de eerste tool die klanten (FB) en de Verteller direct zien, en de basis van de werkbank.
5. **09 IamToolkit, dan 07 HelloID-lint.**

Daarna **17 Plakcontrole** (hergebruikt de regels van 06), **02 Rechtenmatrix** en **03 Connector-plaat** (levensloopplaat). Die hebben de meeste waarde voor Manager en HR. Daarna **19 Afwijkingenscan** met **11 Toegangscheck** (samen het sterkste verhaal richting klanten), en **05 met 18** (Pseudonimiseerder en Aanleverkit delen één motor). 10 (maandrapport), 04 en 08 als laatste.

### Wat ik zou laten vallen of uitstellen
- **10, deel Wachter als systeemvak-app**: begin met de Taakplanner en meldingen. Het Maandrapport is waardevoller dan de widget.
- **03 met een AI-API in de pagina**: accounts, sleutels en data naar buiten. De AST-variant is betrouwbaarder.
- **08** uitstellen tot je weet of HelloID zelf code kan delen tussen acties; hier ligt de grens met werkgeverseigendom het scherpst.
- **04 optie C** (HelloID-schermen uitlezen met Tampermonkey): kwetsbaar en mogelijk in strijd met de gebruiksvoorwaarden.
- **02 simulatie** (optie B): pas als de regelsyntaxis van HelloID zeker bekend is.

### Wat elke tool vooraf nodig heeft
- **Toestemming werkgever:** 05, 10 (maandrapport), 11 en 12/13 (scripts op bedrijfssystemen). Eén gesprek voor alles samen is efficiënter dan losse vragen.
- **Navragen bij Tools4ever of partnerkanalen:** het exportformaat van de business rules, welke andere exports er zijn, gedeelde code tussen acties, meldingen bij een offline agent. Dit raakt 01, 02, 04, 08 en 10.

## Kandidaten (nog niet uitgewerkt)
Nieuwe ideeën na de tweede ronde. ⭐ = aanbevolen om als eerste uit te werken.

| Kandidaat | Wat | Vooral voor | Bouwt op |
| --- | --- | --- | --- |
| ⭐ **Naamconventietester** | Een naamconventie (UPN, e-mail, sAMAccountName, weergavenaam) loslaten op testpersonen of een gepseudonimiseerde export. Toont de uitkomst, conflicten, te lange namen (sAMAccountName max. 20 tekens), accenten en tussenvoegsels | Ontwerper, HR, FB | 14, 05 |
| ~~Wat-als-simulator~~ → opgenomen in **20 Rule Studio** | "Als afdeling Inkoop per 1 januari opgaat in Logistiek, of als deze rule wijzigt: wie krijgt wat erbij of verliest wat?" Vooraf de gevolgen van een HR-reorganisatie of rulewijziging zien | HR, Manager, Ontwerper | 02, 19 (rule-evaluatie) |
| ⭐ **Foutenwoordenboek** | Doorzoekbare verzameling connector- en HelloID-foutmeldingen met oorzaak en oplossing in gewone taal; gedeeld met collega's (Markdown in git, als statische site). Voedt het maandrapport (10) | FB, Bouwer, Verteller | 10 |
| ~~Acceptatietestset~~ → opgenomen in **20** | Uit rules en testpersonen de kleinste set personen kiezen die elke rule minstens één keer raakt, plus de randgevallen. Levert een testscript voor de acceptatie vóór livegang | Bouwer, FB | 14, 02 |
| **Bronkwaliteitscheck** | Periodieke controle van de HR-export: ontbrekende of rondlopende managerketens, onbekende functiecodes, toekomstige mutaties, dubbele e-mailadressen. Als rapport voor HR | HR, FB | 18, 09 |
| **Mapping-uitlegger** | `fieldMapping.json` (bestaat in het V2-template) omzetten naar een tabel "HR-veld → doelveld" in gewone taal | HR, FB, Verteller | 04 |
| ~~Klantstartpagina~~ → opgenomen in **15 Klantcockpit** | Lokale startpagina per klant: links naar de HelloID-omgevingen, het portaal, documentatie en de ServiceNow-wachtrij, met het juiste browserprofiel | Bouwer | 15 |
| ~~Workshopkit rolmodel~~ → deels in **20** (presentatiestand, matrix) | Afdrukbare matrix en kaarten uit de Rechtenmatrix voor een workshop met managers; ingevulde resultaten worden de "gewenste matrix" | Verteller, Ontwerper, Manager | 02 |
| **HelloID-snippets voor VS Code** | Codefragmenten voor vaste patronen (DryRun-blok, AuditLogs, foutafhandeling), in lijn met de lint | Bouwer | 07 |

**Observatie (uitgewerkt in plan 20):** een gedeelde **rule-motor** (eenvoudige business rules uitvoeren op personen) komt nu terug in 02, 19, de Wat-als-simulator en de Acceptatietestset. Die verdient een eigen ontwerp met testgevallen, en hangt sterk af van het exportformaat van de rules.

## Update 9 december
De gebruiker koos de business-rules-tooling als speerpunt. **Plan 20 (Rule Studio)** is nu het belangrijkste plan. Fase 1 (lezer + Verkennen) vervangt plan 01 als eerste bouwproject, na de kleine veiligheidsstappen 06 en 15.

**Diagrammen (9 december):** de mockup heeft een tab Diagrammen met "Persoon door de rules" (gestapelde en dubbel toegekende rechten) en "Mapping: van HR-veld tot recht". Uitgewerkt in [20a, groep G](20a-rule-studio-scenarios.md). Dit hoort in fase 2 van plan 20.

## Focus van de gebruiker (9 december)
Voorkeur: **20 Rule Studio**, **03 Connector-plaat**, **07 HelloID-lint** en **15 Klantcockpit**.

**Samenhang**
- **07 en 03** delen de ontleding van connectorscripts (AST). Bouw eerst 07 (kleiner, direct nut), dan gebruikt 03 dezelfde ontleding.
- **03 en 20** vullen elkaar aan in de levensloopplaat: de rules (20) bepalen *wanneer* iemand in scope komt (bijvoorbeeld `daysbeforecontract`), de connector (03) bepaalt *wat* er dan gebeurt. Samen vormen ze het volledige verhaal "wat gebeurt er met een nieuwe medewerker" voor HR en managers.
- **15** staat los en levert de snelste winst in het dagelijks werk.

**Voorgestelde volgorde**
1. 06 Deelcontrole (1 avond, veiligheid eerst).
2. 15 Klantcockpit, eerste versie (startpagina en banner voor HelloID).
3. 20 Rule Studio fase 0 en 1 (vragen, testgevallen, lezer, Verkennen).
4. 07 HelloID-lint (HID001, 002, 004, 007).
5. 20 fase 2 en 3 (Matrix, Vergelijken, rule-motor met Wat-als).
6. 03 Connector-plaat, met de tijdinformatie uit 20 in de levensloopplaat.
