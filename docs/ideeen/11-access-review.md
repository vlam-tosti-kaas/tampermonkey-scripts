# 11 – Lichte access-review-generator met bewijs

**Aannames**
- Invoer: een CSV met groepslidmaatschappen (bijvoorbeeld uit AD, Entra of een applicatie), met per regel groep, lid, en eigenaar of manager als beoordelaar.
- Volgens Tools4ever is HelloID-hercertificering bedoeld voor **individueel aangevraagde toegang (Service Automation)**, niet voor rechten uit rollen of business rules ([blog over recertificering](https://www.tools4ever.com/blog/governance-recertification)). Dit is marketing en **niet in het product gecontroleerd**. Deze tool vult het gat voor wat daar buiten valt: handmatig toegekende groepen, rechten in systemen zonder HelloID, of klanten zonder de governance-module.
- Gebruikers: functioneel beheerders en klanten die een audit (ISO 27001, NEN 7510, BIO) moeten onderbouwen; consultants die dit voor de klant opzetten.

## Doel en voor wie
Per beoordelaar een overzicht maken: "deze mensen zitten in jouw groepen, klopt dat?". Daarna de beslissingen (behouden of intrekken, met reden) verzamelen en een **bewijsdossier** maken dat een auditor accepteert: welke lijst (met datum en hash), wie heeft beoordeeld en wanneer, welke beslissingen, en of de intrekkingen zijn uitgevoerd.

## Bestaande alternatieven
- **[Microsoft Entra access reviews](https://learn.microsoft.com/entra/id-governance/access-reviews-overview):** volwaardig, maar vereist een ID Governance- of P2-licentie en geldt alleen voor Entra.
- **HelloID-hercertificering:** zie de aanname hierboven.
- **Excel per e-mail rondsturen:** de huidige praktijk bij veel klanten. Het werkt, maar levert rommelig bewijs op (welke versie, wie heeft wat gewijzigd).
- **Commerciële IGA (SailPoint, Omada):** te zwaar voor kleine organisaties.
- **Ontbreekt:** een gratis, lokale manier om van een export naar nette reviewbestanden en een samengevoegd bewijsrapport te gaan.

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. **PowerShell + [ImportExcel](https://github.com/dfinke/ImportExcel)**: per beoordelaar een Excel-bestand met een keuzelijst (Behouden/Intrekken) en een kolom Reden; terugkomende bestanden worden samengevoegd tot een rapport | Managers kennen Excel; auditors accepteren het; geen installatie bij de beoordelaar | Excel is te wijzigen; het bewijs leunt op hash en e-mail |
| B. **Zelfstandige HTML per beoordelaar**: invullen in de browser, "Download besluit" geeft een JSON met tijdstempel en de hash van de bronlijst | Vastere vorm, geen Excel nodig, mooi rapport | Voor beoordelaars onbekend; bestand moet terug per e-mail |
| C. Microsoft Forms of een SharePoint-lijst | De identiteit van de beoordelaar staat vast | Vereist inrichting in de tenant van de klant; geen "losse tool" meer |

**Aanbeveling: A**, met hetzelfde bewijsprincipe als B: de bronexport krijgt een SHA-256-hash die in elk reviewbestand en in het eindrapport staat, en elk reviewbestand komt per e-mail terug (die e-mail is het bewijs van wie het beoordeeld heeft). B kan later een tweede vorm worden.

## Eerste werkende versie
- `New-IamAccessReview -Path export.csv` maakt per beoordelaar een `.xlsx` met lidmaatschappen, keuzelijst, uitleg en de hash van de bron.
- `Import-IamAccessReview -Path map\` leest de teruggekomen bestanden, controleert de hash, en meldt beoordelaars die ontbreken en regels zonder keuze.
- Rapport (HTML, af te drukken als PDF): samenvatting, beslissingen per groep, lijst met in te trekken rechten, en het bewijs (bron, hash, datums, beoordelaars).
- Een verzonnen export met 3 beoordelaars en 40 lidmaatschappen.

## Risico's
- **Juridisch en audit:** de tool levert hulpmiddelen, geen certificering. Laat de klant (de security officer) het format goedkeuren. Vermeld in de README dat de tool niet aangeeft wat "voldoende bewijs" is.
- **Klantdata:** exports en reviewbestanden bevatten namen. Alles blijft bij de klant; de tool draait op hun machine of op die van de consultant binnen het project. Gebruik nooit echte voorbeelden in de repo.
- **Werkgever:** dit kan overlappen met wat je werkgever of Tools4ever als dienst of module verkoopt. Stem af voordat je het bij klanten inzet; als open-sourceproject is het waarschijnlijk geen probleem, maar vraag het.
- **Intrekken:** de tool trekt zelf niets in (geen schrijfacties). De opvolging blijft een apart, gecontroleerd proces.

## Open vragen
- Hoe ziet de groepsexport er bij klanten meestal uit (AD via PowerShell, Entra-portaal, een HelloID-export)? Aanname: de gebruiker koppelt de kolommen, zoals in idee 1.

## Omvang en eerste stappen
Middel: 5 tot 7 avonden.
1. Bewijsvereisten noteren (welke velden wil een auditor zien) en het rapport eerst als voorbeeld uittekenen.
2. Verzonnen export maken (de testdatagenerator uit idee 5).
3. Excel-bestanden aanmaken, daarna samenvoegen en het rapport.

## Kans op extra functionaliteit
- **Vergelijken met de business rules (idee 1 en 2):** markeer lidmaatschappen die níet uit een rule komen. Dat zijn de echte risico's die een review nodig hebben. Reviewen alleen op deze uitzonderingen scheelt beoordelaars veel werk.
