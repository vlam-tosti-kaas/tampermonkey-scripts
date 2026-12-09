# 19 – Afwijkingenscan: welke rechten komen níét uit een business rule? (eigen voorstel)

**In één zin:** een lokale analyse die de werkelijke groepslidmaatschappen (uit AD of Entra) vergelijkt met wat HelloID volgens de business rules toekent, en drie lijsten maakt: **handmatig toegekend** (geen rule), **ontbreekt** (rule zegt ja, lidmaatschap is er niet) en **in orde**. Dit is de basis voor een gerichte access review (idee 11), voor het opruimen van groepen, en voor het verbeteren van het rolmodel.

> **Onderdeel van [20 – Rule Studio](20-business-rule-studio.md)** (tabbladen Afwijkingen en Kalibratie).

**Aannames**
- Invoer 1: een export van groepslidmaatschappen (AD via PowerShell, of het Entra-portaal), met een sleutel om personen te koppelen (personeelsnummer of UPN).
- Invoer 2, bij voorkeur: een export uit HelloID van **wat HelloID per persoon toekent** (entitlements). Op het feedbackforum wordt een export van de entitlementgeschiedenis genoemd ([forumbericht](https://helloid.canny.io/provisioning/p/priovisioning-export-error-from-entilements-history-to-a-csv)); welke exports er precies zijn en welke kolommen ze hebben, is **niet gecontroleerd**.
- Invoer 2, terugvaloptie: de business-rules-export (idee 1) plus een HR-export, waarna de tool **eenvoudige** voorwaarden zelf uitvoert (zoals de matrix, idee 2 optie A). Complexe rules worden gemeld en niet beoordeeld.
- Werktitel: **Afwijkingenscan**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **FB** | Draait de scan elk kwartaal en ziet hoeveel rechten buiten HelloID om zijn toegekend | Concreet zicht op "schaduwbeheer"; een lijst om op te ruimen |
| **Manager** | Krijgt in de access review (idee 11) alleen de handmatige rechten voorgelegd, niet alles | Review van 10 regels in plaats van 200; echte aandacht voor de risico's |
| **HR** | Ziet in de lijst "ontbreekt" gevallen die door HR-registratie komen (verkeerde afdeling, ontbrekende functiecode) | Fouten bij de bron oplossen |
| **Ontwerper** | Ziet welke groepen vaak handmatig worden toegekend aan dezelfde functie, en dus kandidaat zijn voor een nieuwe rule | Het rolmodel verbeteren op basis van feiten (een lichte vorm van role mining) |
| **Verteller** | Presenteert één cijfer: *"92% van de groepslidmaatschappen komt uit IAM, 8% handmatig"*, met een trend | Begrijpelijke maat voor de volwassenheid van IAM, voor stuurgroep of management |
| **Bouwer** | Controleert na een migratie of livegang of HelloID alles heeft toegekend wat het moest toekennen | Lijst "ontbreekt" als acceptatietest |

## Hoe het eruitziet
```
Afwijkingenscan — KlantAppel — 8 december 2026
Bronnen: groepen-ad.csv (3.912 lidmaatschappen) · helloid-entitlements.csv · rules.csv
Methode: HelloID-entitlements (aanbevolen)     ○ eigen evaluatie van eenvoudige rules

 In orde           3.587  (91,7%)   ████████████████████████████████████░░░
 Handmatig           302  ( 7,7%)   ███
 Ontbreekt            23  ( 0,6%)   ▏
 Niet te beoordelen   —   (alleen bij eigen evaluatie: complexe rules)

Handmatig, gegroepeerd per groep                     Kandidaat voor een rule?
 grp-topdesk-behandelaar   41 leden   38 met functie "Servicedesk"      ⭐ ja (93%)
 grp-fin-rw                12 leden   functies wisselend                 nee
 …
[Exporteer voor Toegangscheck (idee 11)]  [Exporteer lijst "ontbreekt"]  [Afdrukken]
```
- **Kandidaat voor een rule:** als de meeste handmatige leden van een groep hetzelfde kenmerk delen (functie, afdeling), toont de scan dat met het percentage.
- **Uitzonderingenlijst:** groepen die bewust handmatig zijn (bijvoorbeeld beheerdersgroepen) kun je markeren; die tellen apart.

## Scenario's
1. **Kwartaalcontrole (FB):** 302 handmatige lidmaatschappen; 41 daarvan zijn één groep die bij één functie hoort. De Ontwerper stelt een nieuwe rule voor; het volgende kwartaal is het aantal handmatige lidmaatschappen 260.
2. **Access review (Manager):** de Toegangscheck krijgt alleen de 302 handmatige regels; managers zijn in 5 minuten klaar.
3. **Na livegang (Bouwer):** de lijst "ontbreekt" toont 23 personen; 20 blijken een verkeerde afdelingscode in HR te hebben.

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. **Tabblad in de werkbankpagina** (idee 1), met de CSV-lezer en de rule-evaluatie van de matrix | HTML + TypeScript | Voor FB zonder installatie; deelt code met 1, 2 en 11 | Grote AD-exports (meer dan 100.000 regels) vragen zuinige code |
| B. PowerShell-commando `Compare-IamEntitlements` in IamToolkit, met een HTML-rapport | PowerShell | Kan de AD-export direct zelf ophalen (`Get-ADGroupMember`) | Niet voor FB zonder PowerShell |
| C. SQL-achtige analyse met [DuckDB](https://duckdb.org/) (kan in de browser draaien via WebAssembly) | SQL + JS | Snel bij grote bestanden; vergelijkingen zijn eenvoudige queries | Nieuwe technologie; groter bestand |

**Aanbeveling:** **A**, met **B** als hulpje voor de Bouwer om de AD-export te maken (een klein script dat precies de juiste kolommen oplevert). **C** pas als de bestanden in de praktijk te groot blijken.

## Bestaande alternatieven
Role mining in grote IGA-pakketten (SailPoint, Omada: duur en zwaar), de HelloID "rule mining"-bèta ([changelog](https://helloid.canny.io/changelog/beta-rule-mining), **niet bekeken**; mogelijk overlap, dus eerst controleren), handmatige Excel-vergelijking met VERT.ZOEKEN (tijdrovend), AD-rapportagetools (kennen de HelloID-rules niet).

## Risico's
- **Correctheid:** de eigen evaluatie van rules is een benadering. Toon daarom altijd de methode bovenaan, en tel "niet te beoordelen" apart. De HelloID-entitlementexport heeft de voorkeur.
- **Koppelen van personen:** een AD-account zonder personeelsnummer valt buiten de vergelijking; toon die lijst apart (dat zijn vaak ook interessante accounts: service-accounts en externen).
- **Klantdata:** lokaal; het rapport bevat namen en hoort binnen het project.
- **Werkgever:** mogelijk overlap met de rule-mining-bèta van HelloID; stem af, en positioneer het als analysehulpmiddel van de consultant.

## Open vragen
- Bestaat er een HelloID-export van de huidige entitlements per persoon (niet alleen de geschiedenis)? Dit bepaalt of de betrouwbare methode beschikbaar is. **Navragen.**

## Omvang en eerste stappen
Middel: 5 tot 7 avonden, als 1, 2 en 14 er zijn.
1. Navragen welke entitlementexport er is; de vorm vastleggen.
2. Verzonnen set: HR-export, rules, AD-export met opzettelijk 30 handmatige en 5 ontbrekende lidmaatschappen (idee 14).
3. Vergelijking en de drie lijsten; daarna de "kandidaat voor een rule"-analyse.
4. Export naar de Toegangscheck (idee 11).
