# 05 – Anonimiseertool met omkeerbare pseudoniemen

**Aannames**
- Invoer: CSV-exports van personeelsbestanden (HR-bron zoals AFAS of Visma) en HelloID-exports. Geen Excel-bestanden in de eerste versie.
- "Omkeerbaar" betekent: met een sleutelbestand dat alleen jij hebt, kun je pseudoniemen terugvertalen, ook in vrije tekst, zoals een antwoord van een collega of een AI-tool.
- Gebruikers: consultants en jijzelf. Functioneel beheerders bij de klant zijn een mogelijke tweede doelgroep.
- Ik ben geen jurist. Wat hieronder over de AVG staat, is een algemene richtlijn.

## Doel en voor wie
Een export van echte medewerkers zo omzetten dat je hem kunt delen (met een collega, leverancier of AI-tool) of als testdata kunt gebruiken, terwijl de **IAM-logica blijft kloppen**: namen met tussenvoegsels, accenten, partnernamen, manager-verwijzingen en e-mailadressen die uit de naam zijn afgeleid. Daarna kun je antwoorden en resultaten terugvertalen naar de echte namen.

## Bestaande alternatieven
- **[Microsoft Presidio](https://github.com/microsoft/presidio):** sterk in herkennen en vervangen in vrije tekst. Het is Python, kent standaard weinig Nederlandse patronen en heeft geen IAM-logica.
- **[deduce](https://github.com/vmenger/deduce):** Nederlands, maar gericht op medische tekst en zonder terugvertalen.
- **[ARX](https://arx.deidentifier.org/):** voor statistische anonimisering. Zwaar, en voor dit doel te academisch.
- **Faker ([nl_NL](https://faker.readthedocs.io/en/master/locales/nl_NL.html)) en [Bogus](https://github.com/bchavez/Bogus):** maken nepdata, maar vervangen geen bestaande export met behoud van verbanden.
- **Ontbreekt:** een lokale tool die kolommen in een HR-export consequent vervangt, de vorm van Nederlandse namen en nummers behoudt, verwijzingen tussen rijen heel laat, en terugvertalen ondersteunt.

## Hoe het werkt
1. Kolommen koppelen aan een **type**: voornaam, tussenvoegsel, achternaam, partnernaam, personeelsnummer, BSN, e-mail of UPN, gebruikersnaam, telefoon, IBAN, geboortedatum, adres en postcode, afdeling, functie, manager (verwijzing naar personeelsnummer), of "laten staan".
2. Elke unieke echte waarde krijgt **steeds hetzelfde pseudoniem**, zodat de manager-kolom nog naar de juiste rij wijst.
3. **Vorm behouden:** een naam met tussenvoegsel krijgt een pseudoniem met tussenvoegsel, een naam met een accent (é, ë) een pseudoniem met een accent, een dubbele achternaam een dubbele. Een BSN wordt een getal van 9 cijfers. Een IBAN wordt `NL` met een kloppend controlegetal en een verzonnen bankcode. Datums schuiven per persoon een paar dagen op, zodat de volgorde (in dienst vóór uit dienst) blijft kloppen.
4. **Afgeleide velden opnieuw opbouwen:** het e-mailadres wordt `pseudovoornaam.pseudoachternaam@voorbeeld.nl`, in dezelfde vorm als het origineel. Zo blijft een naamconventie testbaar.
5. **Sleutelbestand:** een tabel van echt naar pseudoniem, versleuteld met een wachtwoord. Terugvertalen werkt op een CSV en op geplakte vrije tekst.

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. **Eén HTML-pagina** (dezelfde CSV-lezer als idee 1, sleutelbestand versleuteld via Web Crypto AES-GCM) | Geen installatie, makkelijk te geven aan consultants, data blijft in de browser | Grote bestanden (meer dan 100.000 rijen) worden traag |
| B. **PowerShell-module** (`ConvertTo-Pseudonym`, `ConvertFrom-Pseudonym`) | Te automatiseren, past in andere scripts | Minder toegankelijk voor niet-technische gebruikers |
| C. Python met Presidio | Herkent ook namen in vrije tekst | Zware installatie, extra taal naast PowerShell |

**Aanbeveling: A**, met het pseudonimiseren als los JavaScript-onderdeel zonder schermlogica. Een PowerShell-versie (B) kan later hetzelfde formaat van het sleutelbestand lezen.

## Eerste werkende versie
- CSV inlezen, kolommen aan een type koppelen (het type wordt geraden op de kolomnaam).
- Namen, personeelsnummer, e-mail, BSN en datums pseudonimiseren met behoud van vorm.
- Manager-verwijzingen blijven kloppen.
- Sleutelbestand downloaden (versleuteld) en terugvertalen van een CSV.
- Een ingebouwde lijst met verzonnen Nederlandse voornamen, achternamen en tussenvoegsels (een paar honderd), zelf samengesteld.

## Risico's
- **AVG:** gepseudonimiseerde data is nog steeds een persoonsgegeven, zolang een sleutel bestaat ([AVG overweging 26](https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679)). De tool maakt delen veiliger, maar geeft geen vrijbrief. Zet dat bovenaan de pagina en in de README. Voor echt anonieme testdata: het sleutelbestand niet bewaren.
- **Werkgever en klant:** mag je klantexports überhaupt op je laptop bewerken en daarna delen? Dat volgt uit de verwerkersovereenkomst, niet uit de tool. Stem dit eerst af met je werkgever, vóór je het bij klanten gebruikt.
- **Restrisico:** een zeldzame functie of kleine afdeling verraadt nog steeds wie het is. Bied een optie "afdeling en functie ook vervangen" en waarschuw bij groepen kleiner dan 5.
- **Vrije tekstkolommen** (opmerkingen) worden niet doorzocht. In de eerste versie: zulke kolommen standaard leegmaken.
- **HelloID:** geen afhankelijkheid.

## Open vragen
- Moet het pseudoniem van een BSN geldig zijn volgens de elfproef (nodig als een doelsysteem controleert), of juist ongeldig (dan kan het nooit een echt BSN zijn)? Aanname: standaard ongeldig, met een schakelaar.
- Is Excel als invoer nodig? Aanname: nee, eerst CSV.

## Omvang en eerste stappen
Middel: 5 tot 8 avonden.
1. Een verzonnen voorbeeldexport maken van 50 medewerkers met lastige gevallen (tussenvoegsels, accenten, partnernaam, manager-ketens).
2. Pseudonimiseren als los onderdeel met tests: dezelfde invoer geeft hetzelfde pseudoniem, en de verwijzingen blijven kloppen.
3. Sleutelbestand en terugvertalen.
4. Pagina met kolomkoppeling (de CSV-lezer van idee 1 hergebruiken).

## Kans op extra functionaliteit
- **Testdatagenerator:** met dezelfde namenlijsten en vormregels een volledig verzonnen HR-export maken. Dat levert de voorbeelddata voor álle andere ideeën. Mogelijk nuttiger dan het pseudonimiseren zelf, en zonder AVG-risico.
- **Controle op lekken na het pseudonimiseren:** zoeken naar echte waarden die toch nog in het resultaat staan, met de klantenlijst uit idee 6.
