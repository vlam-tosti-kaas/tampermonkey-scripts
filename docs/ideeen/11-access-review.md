# 11 – Toegangscheck: lichte access review met bewijs

**In één zin:** van een export van groepslidmaatschappen per manager een eenvoudig reviewbestand maken ("klopt het dat deze mensen dit hebben?"), de antwoorden samenvoegen en er een bewijsdossier van maken dat een auditor accepteert.

> **Uitgewerkt in een eigen plan:** het bepalen welke rechten niet uit een rule komen ("uitzonderingen reviewen") staat in [19 – Afwijkingenscan](19-afwijkingenscan.md).

**Aannames**
- Invoer: een CSV met groep, lid, en manager of eigenaar (uit AD, Entra, een applicatie of een HelloID-export).
- Volgens Tools4ever is HelloID-hercertificering bedoeld voor **individueel aangevraagde toegang (Service Automation)**, niet voor rechten uit rules ([blog over recertificering](https://www.tools4ever.com/blog/governance-recertification); marketing, **niet in het product gecontroleerd**). De Toegangscheck richt zich op wat daar buiten valt: handmatig toegekende groepen, systemen zonder HelloID, of klanten zonder governance-module.
- Werktitel: **Toegangscheck**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Manager** | Krijgt één bestand met alleen eigen mensen en per regel een keuze *Behouden / Intrekken / Weet ik niet*, met uitleg in gewone taal (niet "grp-fin-rw" maar "Financiën – lezen en schrijven") | Klaar in 10 minuten; snapt wat hij goedkeurt |
| **FB** | Stuurt de bestanden rond, ziet wie nog niet heeft gereageerd, voert de intrekkingen uit | Overzicht in plaats van een mailbox vol Excel-versies; een duidelijke takenlijst |
| **HR** | Ziet in het rapport welke afwijkingen door de HR-registratie komen (verkeerde manager, oude afdeling) | Verbetert de bron, zodat de volgende review kleiner wordt |
| **Ontwerper** | Gebruikt de uitkomst om rules aan te scherpen: veel handmatig toegekende groepen = kandidaat voor een rule | Datagedreven verbetering van het rolmodel |
| **Verteller** | Presenteert de resultaten aan het management of de auditor | Kant-en-klare samenvatting met cijfers |
| **Bouwer** | Zet het in een paar uur op bij een klant | Een herbruikbare dienst zonder zware software |

## Hoe het eruitziet
**Reviewbestand voor de manager** (Excel):
```
Toegangscheck — Team Inkoop — beoordelaar: M. de Vries — uiterlijk 20 december
Bron: groepen-2026-12-01.csv · controlecode 7F3A…E21 (niet wijzigen)

Medewerker      Toegang                          Bron            Keuze ▼      Toelichting
A. Jansen       Inkoop – gedeelde map            rule (auto)     (vooringevuld: Behouden)
A. Jansen       Financiën – lezen en schrijven   handmatig ⚠     [          ]
P. Bakker       Topdesk – behandelaar            handmatig ⚠     [          ]
```
- **"Bron"**: als de business rules (idee 1) zijn meegeladen, krijgen rechten uit een rule het label *rule (auto)* en zijn ze vooraf ingevuld. Alleen handmatige rechten vragen echt een besluit (**uitzonderingen reviewen**). Dat scheelt de manager veel werk.
- Een vertaallijst van groepsnamen naar gewone taal (één keer gemaakt door FB).

**Voortgang (FB):** `Import-IamAccessReview` toont per beoordelaar: terug / niet terug / onvolledig.
**Bewijsdossier (HTML/PDF):** reikwijdte, bron en controlecode, beoordelaars en datums, besluiten, in te trekken rechten met status "uitgevoerd op…", en afwijkingen door HR-gegevens.

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. **PowerShell + [ImportExcel](https://github.com/dfinke/ImportExcel)**: Excel per manager met keuzelijsten; samenvoegen en rapport | PowerShell | Managers kennen Excel; auditors accepteren het | Excel is te wijzigen; het bewijs leunt op de controlecode en de e-mail |
| B. Zelfstandige HTML per manager die een besluitbestand oplevert | JS/TS | Vaste vorm, mooier | Onbekend voor managers; bestand moet terug |
| C. Microsoft Forms of een SharePoint-lijst bij de klant | — | Identiteit van de beoordelaar vastgelegd | Inrichting in de tenant van de klant; geen losse tool meer |

**Aanbeveling:** **A**. De bron krijgt een SHA-256-controlecode die in elk reviewbestand en in het dossier staat. Elk bestand komt per e-mail terug; die e-mail is het bewijs van de beoordelaar.

## Bestaande alternatieven
[Microsoft Entra access reviews](https://learn.microsoft.com/entra/id-governance/access-reviews-overview) (licentie ID Governance of P2; alleen Entra), HelloID-hercertificering (zie aanname), Excel rondsturen (rommelig bewijs), grote IGA-pakketten (te zwaar).

## Risico's
- **Audit:** de tool levert hulpmiddelen, geen certificering; de security officer van de klant keurt het format goed.
- **Klantdata:** alles blijft bij de klant of binnen het project; nooit echte voorbeelden in de repo.
- **Werkgever:** mogelijk overlap met een dienst van je werkgever of een module van Tools4ever; stem af voordat je het bij klanten inzet.
- **Intrekken** gebeurt niet door de tool; dat blijft een gecontroleerd proces bij FB.

## Omvang en eerste stappen
Middel: 6 tot 8 avonden.
1. Het dossier eerst als voorbeeld uittekenen en laten beoordelen door iemand met auditervaring.
2. Verzonnen export (idee 14) met 3 managers en 40 lidmaatschappen.
3. Reviewbestanden, samenvoegen, dossier; daarna "uitzonderingen reviewen" met de rules uit idee 1.
