# 10 – Wachter en maandrapport: je omgevingen bewaken zonder API

**In één zin:** twee delen. (1) **Wachter**: een persoonlijke bewaking op je laptop die je waarschuwt bij HelloID-storingen, verlopende certificaten en nieuwe connectorversies. (2) **Maandrapport**: een lokale pagina die een export uit HelloID Elastic Reporting omzet in een begrijpelijk overzicht van fouten en trends voor de klant.

**Aannames**
- Geen API op HelloID Provisioning; agentstatus is alleen in HelloID te zien. De Wachter kan klantagents dus **niet** bewaken.
- Bronnen zonder account of klanttoegang:
  - de officiële statuspagina `helloid.statuspage.io` (genoemd door [StatusGator](https://statusgator.com/services/helloid) en [IsDown](https://isdown.app/status/helloid)). Statuspages van Atlassian bieden normaal een openbare `/api/v2/summary.json`; **niet zelf kunnen openen**;
  - je eigen certificatenlijst (idee 9) en openbare GitHub-repo's van connectors.
- Elastic Reporting: volgens een [forumbericht](https://helloid.canny.io/provisioning/p/priovisioning-export-error-from-entilements-history-to-a-csv) zijn rapporten zoals "Entitlement Actions" als CSV te exporteren. **Kolommen en beschikbare rapporten niet gecontroleerd**; het Maandrapport werkt daarom met kolomkoppeling (CSV-lezer uit idee 1).

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** | Wachter geeft een melding: *"Certificaat KlantAppel-Graph verloopt over 21 dagen"* of *"HelloID: storing Provisioning West-Europa"* | Geen verrassingen meer; je weet het vóór de klant belt |
| **FB** | Sleept maandelijks de Elastic-export in het Maandrapport | Ziet welke systemen en acties het vaakst falen, en wat de top-5 foutmeldingen zijn; gerichter beheer |
| **HR** | Krijgt uit het Maandrapport de lijst "fouten die door HR-gegevens komen" (bijvoorbeeld een lege afdeling of een ontbrekende manager) | Kan de gegevens bij de bron verbeteren, in plaats van dat IAM het steeds opvangt |
| **Manager** (opdrachtgever) | Leest de eerste pagina van het Maandrapport | Begrijpelijk beeld van de gezondheid van IAM: aantallen, trend, wat er is opgelost |
| **Ontwerper** | Ziet trends over maanden (welk systeem geeft structureel problemen) | Onderbouwing voor verbetervoorstellen |
| **Verteller** | Gebruikt de grafieken in een serviceoverleg met de klant | Maandelijkse rapportage zonder handwerk in Excel |

## Hoe het eruitziet
**Wachter** (melding in Windows en een systeemvak-icoon):
```
 🟠 IAM-wachter                          (klik voor details)
 ┌───────────────────────────────────────────────┐
 │ ⚠ Certificaat KlantAppel-Graph   nog 21 dagen │
 │ ✔ HelloID-status                 alles operationeel │
 │ ℹ Connector AFAS-Profit          nieuwe versie 2.3.0 │
 │ Laatste controle 14:00   [Nu controleren] [Instellingen] │
 └───────────────────────────────────────────────┘
```
**Maandrapport** (HTML, af te drukken als PDF):
```
IAM-maandrapport KlantAppel — november 2026         bron: elastic-export.csv
 Acties 4.812   Geslaagd 98,6%   Mislukt 67   (oktober: 112 ▼)
 [staafgrafiek mislukt per dag]        [mislukt per doelsysteem]
 Top-5 foutmeldingen                    Mogelijke oorzaak in HR-gegevens
 1. Manager not found (23)              → 23 personen zonder geldige manager
 2. Duplicate email (11)                → 11 naamconflicten
 …
```
De koppeling "foutmelding → mogelijke oorzaak" staat in een kleine, aanpasbare lijst per connector.

## Techniek
| Deel | Optie | Taal | Toelichting |
| --- | --- | --- | --- |
| Wachter, controles | `Get-IamHealth` in de module van idee 9 | PowerShell | Losse controles die bevindingen teruggeven |
| Wachter, weergave | Eerst Taakplanner + [BurntToast](https://github.com/Windos/BurntToast)-meldingen; later een systeemvak-icoon (Windows Forms `NotifyIcon` in PowerShell, of een kleine C#/.NET-app als het moet groeien) | PowerShell / C# | Stap voor stap; geen server |
| Maandrapport | Tabblad of zusterpagina van de Rules-verkenner (idee 1), grafieken met een kleine MIT-bibliotheek in het bestand | HTML/JS/TS | FB en de consultant kunnen het zonder installatie gebruiken |

**Alternatieven:** abonneren op de statuspagina (alleen storingen), [StatusGator](https://statusgator.com/), [Rainmeter](https://www.rainmeter.net/) (alleen weergave), agenda-herinneringen (verspreid), handmatige Excel-rapportage (tijdrovend).

## Risico's
- **Werkgever:** de Wachter is een persoonlijk geheugensteuntje, geen vervanging van de officiële monitoring. Het Maandrapport kan overlappen met een rapportagedienst van je werkgever; stem af voordat je het bij klanten inzet.
- **Klantdata:** Elastic-exports bevatten persoonsgegevens; ze blijven in de browser en het rapport toont standaard alleen aantallen. Persoonslijsten (voor HR) alleen op aanvraag.
- **HelloID:** agentstatus of rapporten ophalen door een browser na te bootsen: **niet doen** (kwetsbaar en mogelijk in strijd met de gebruiksvoorwaarden).
- **Ruis:** drempels per controle, en een melding maximaal één keer per dag.

## Open vragen
- Kan HelloID zelf meldingen sturen (e-mail of webhook) bij een offline agent of veel fouten? Zo ja, dan kan de Wachter die e-mails gebruiken. **Navragen.**

## Omvang en eerste stappen
Middel: Wachter 3 avonden, Maandrapport 4 tot 5 avonden.
1. `summary.json` van de statuspagina in de browser openen.
2. Wachter: statuspagina en certificaten, Taakplanner en meldingen.
3. Eén Elastic-export bekijken (alleen de vorm), daarna een verzonnen variant maken.
4. Maandrapport: aantallen en grafieken, daarna de lijst met foutmeldingen en oorzaken.
