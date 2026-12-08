# 01 – Business rules als overzichtelijke tabel

**Aannames**
- HelloID Provisioning kan business rules exporteren naar CSV. Dit staat in een gebruikersverzoek op het HelloID-feedbackforum (zie hieronder). De kolomindeling heb ik **niet kunnen controleren**: docs.helloid.com was vanuit mijn omgeving niet bereikbaar. Het plan gaat daarom uit van een tool die zelf de kolommen herkent en die je achteraf kunt koppelen.
- Een rule bestaat grofweg uit een naam, voorwaarden (bijvoorbeeld afdeling of functie) en rechten per doelsysteem. Dit komt uit de publieke uitleg van Tools4ever. De precieze vorm in de CSV is onbekend.
- Gebruikers: consultants en functioneel beheerders. Ze moeten het zonder installatie kunnen openen.

## Doel en voor wie
Een export van tientallen of honderden rules is in Excel of in de HelloID-interface moeilijk te overzien. De tool is één HTML-bestand. Je sleept de CSV erin en krijgt een tabel waarin je kunt zoeken, filteren op systeem, recht en voorwaarde, en sorteren. Bedoeld voor consultants (analyse, overdracht) en functioneel beheerders bij de klant (zelf nakijken: "wie krijgt groep X?").

## Bestaande alternatieven
- **De HelloID-interface zelf:** toont de rules per stuk, maar geeft geen totaaloverzicht (volgens het forumverzoek).
- **Excel / Power Query:** kan filteren, maar je moet voorwaarden die in één cel staan zelf uitsplitsen. Elke keer handwerk.
- **Out-GridView** in PowerShell ([docs](https://learn.microsoft.com/powershell/module/microsoft.powershell.utility/out-gridview)): snel, met filters, maar alleen op Windows en zonder uitsplitsen of delen.
- **Algemene CSV-viewers** zoals [Tad](https://www.tadviewer.com/), [Modern CSV](https://www.moderncsv.com/) en [VisiData](https://www.visidata.org/): goed, maar ze weten niets van rules, voorwaarden of systemen.
- **Ontbreekt:** een viewer die de opbouw van een rule begrijpt (rule → voorwaarden → rechten per systeem) en lokaal draait, zodat de export de laptop niet verlaat.

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. Eén HTML-bestand met gewone JavaScript, CSV-lezer ingebouwd | Werkt offline, geen installatie, makkelijk te delen met klanten | Zelf filters en sortering schrijven |
| B. HTML-bestand met een tabelbibliotheek die in het bestand zelf is opgenomen ([Tabulator](https://tabulator.info/), MIT) | Filters, sorteren en export naar Excel zitten erin | Groter bestand; bibliotheek bijhouden |
| C. PowerShell-script dat de CSV omzet en toont in Out-GridView of [ConsoleGuiTools](https://github.com/PowerShell/ConsoleGuiTools) | Past bij je werkwijze | Niet bruikbaar voor klanten; minder visueel |

**Aanbeveling: B**, met de bibliotheek in het HTML-bestand zelf opgenomen, zodat het bestand niets van internet haalt. De CSV-lezer en de kolomherkenning worden een los onderdeel dat idee 2, 4, 5 en 11 ook gebruiken.

## Eerste werkende versie
1. CSV erin slepen; scheidingsteken (`,` of `;`) en codering (UTF-8 met BOM) automatisch herkennen.
2. Kolommen tonen; de gebruiker geeft één keer aan welke kolom rule, voorwaarde, systeem en recht is. Die keuze wordt bewaard in localStorage.
3. Tabel met een zoekveld en een filter per kolom.
4. Knop "kopieer gefilterde rijen" (om in een mail of document te plakken).
5. Een verzonnen voorbeeld-CSV in de repo om mee te testen.

## Risico's
- **Werkgever:** laag. Het gebruikt alleen een export die HelloID zelf aanbiedt, en het is een algemene viewer. Vermeld in de README dat het geen product van Tools4ever is en gebruik hun logo niet.
- **Klantdata:** de export bevat namen van groepen en afdelingen, wat klantinformatie is. De pagina doet geen netwerkverzoeken. Leg dat vast met een Content-Security-Policy in de HTML (`connect-src 'none'`) en zet het in de README.
- **HelloID:** het exportformaat kan zonder aankondiging veranderen. Daarom kolommen koppelen in plaats van vaste namen gebruiken.

## Geparkeerd idee: rules importeren via Tampermonkey
Resultaat van de korte controle: ik heb **geen officiële import of API voor business rules** gevonden. Een verzoek op het feedbackforum vraagt juist om een CSV-import, omdat er alleen een export is ([Allow import of business rules through CSV file](https://helloid.canny.io/provisioning/p/allow-import-of-business-rules-through-csv-file)). De status van dat verzoek kon ik niet lezen (site onbereikbaar). Het idee blijft geparkeerd. Kijk af en toe naar dat verzoek en naar de [HelloID-changelog](https://helloid.canny.io/changelog). Daar staat ook een bèta "rule mining", die ik niet heb kunnen bekijken.

## Open vragen
- Hoe ziet de export precies uit: één rij per rule, of per rule × recht? Dit controleer je met één echte export, en daarna bouw je een verzonnen variant na voor de repo.
- Staan meerdere voorwaarden in één cel, en met welk scheidingsteken?

## Omvang en eerste stappen
Klein: 1 tot 2 avonden.
1. Een echte export bekijken en alleen de kolomkoppen en de vorm noteren.
2. Een verzonnen `voorbeeld-rules.csv` maken.
3. De CSV-lezer met kolomkoppeling bouwen als los, herbruikbaar stuk.
4. Tabel met filters, dan de kopieerknop.

## Kans op extra functionaliteit
- **Twee exports vergelijken** (voor en na een wijziging, of test tegenover productie). Dezelfde lezer laat dan toegevoegde, verwijderde en gewijzigde rules zien. Dat sluit aan bij idee 4 en is waarschijnlijk het meest waardevol.
- **Opvallende rules melden:** rules zonder voorwaarden, rules die precies hetzelfde zijn, of rules met een recht dat verder nergens voorkomt.
