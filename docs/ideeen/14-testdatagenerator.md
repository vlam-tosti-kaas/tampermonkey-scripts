# 14 – Testpersoneel: generator voor verzonnen Nederlandse HR-exports (eigen voorstel)

**In één zin:** een generator die een volledig verzonnen, maar realistische Nederlandse personeelsorganisatie maakt (personen, dienstverbanden, afdelingen, managers), inclusief de randgevallen waarop IAM-logica breekt. Het levert de voorbeelddata voor alle andere tools, demo's en trainingen.

**Aannames**
- Deelt de namenlijsten en vormregels met de Pseudonimiseerder (idee 5); geen echte invoer, dus geen AVG-risico.
- Werktitel: **Testpersoneel**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** | Test naamconventies, matching en connectors op 200 personen met randgevallen | Fouten vinden die bij de klant pas na maanden opduiken (de tweede "Jan de Vries", een tussenvoegsel met hoofdletter) |
| **Verteller** | Vult een demo- of trainingsomgeving met een geloofwaardige organisatie ("Zorggroep Appelgaard") | Demo's die herkenbaar zijn voor de branche van de klant, zonder echte personen |
| **Ontwerper** | Maakt een voorbeeldorganisatie die lijkt op die van de klant (aantal afdelingen, deeltijd, meerdere dienstverbanden) | Ontwerp vooraf toetsen, nog voordat de echte data er is |
| **HR** | Krijgt een voorbeeld van "zo moet de export eruitzien" met alle verplichte velden | Duidelijke afspraak over het aanleverformaat |
| **FB** | Gebruikt de set om na een wijziging in de testomgeving te controleren | Testen zonder productiedata naar test te kopiëren |

## Hoe het eruitziet
```
PS> New-IamTestPersons -Profiel Zorg -Aantal 200 -Seed 42 -Uitvoer .\testset
  Organisatie   Zorggroep Appelgaard (3 locaties, 14 afdelingen)
  Personen      200  (dienstverbanden: 243)
  Randgevallen  31 met tussenvoegsel · 9 met accent · 12 partnernaam · 4 dubbele namen
                18 meerdere dienstverbanden · 6 uit en weer in dienst · 3 managers zonder manager
  Bestanden     testset\personen.csv  testset\dienstverbanden.csv  testset\afdelingen.csv
                testset\README.md (wat er in de set zit en welke randgevallen waar)
```
**Profielen:** *Zorg* (veel deeltijd en meerdere dienstverbanden), *Onderwijs* (schooljaren, tijdelijke contracten), *Gemeente* (afdelingen en teams, veel functies), *Zakelijk* (eenvoudig). Per profiel zijn de percentages instelbaar.
Een **HTML-variant** in dezelfde pagina als idee 5 (tabblad "Verzinnen") voor wie geen PowerShell gebruikt.

## Wat het maakt
Personeelsnummer, voornaam, roepnaam, voorletters, tussenvoegsel, achternaam, partnernaam en naamgebruik, geslacht, geboortedatum, e-mailadres op `voorbeeld.nl`, telefoonnummer (uit nummerreeksen die voor fictief gebruik bedoeld zijn, als die bestaan; **niet gecontroleerd**, anders duidelijk nep), dienstverbanden (afdeling, functie, kostenplaats, uren, begin, einde, manager) en de afdelingsboom. Met een vaste seed komt er steeds dezelfde set uit.

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. `New-IamTestPersons` in de module van idee 9 | PowerShell | Past bij de andere tools | Alleen voor PowerShell-gebruikers |
| B. Gedeelde TypeScript-kern, gebruikt in de HTML-pagina én als opdrachtregelprogramma (Node) | TypeScript | Eén bron voor idee 5 en 14; ook voor niet-PowerShell-gebruikers | Node nodig om op de opdrachtregel te draaien |
| C. Python met [Faker](https://faker.readthedocs.io/en/master/locales/nl_NL.html) als basis | Python | Veel nepdata kant-en-klaar | Nog een taal; geen organisatielogica |

**Aanbeveling:** **B**, omdat de vormregels (tussenvoegsels, naamgebruik) dan op één plek staan voor de Pseudonimiseerder en de generator. Bied daarnaast een PowerShell-commando dat de Node-versie aanroept, of houd A als je liever bij één taal blijft. Leg een paar vaste testsets in de repo's van de andere tools, zodat niemand de generator hoeft te draaien.

## Bestaande alternatieven
Faker en [Bogus](https://github.com/bchavez/Bogus) (losse nepwaarden), [NameIT](https://github.com/dfinke/NameIT) (PowerShell, eenvoudig), [Mockaroo](https://www.mockaroo.com/) (online, met account). Wat ontbreekt: organisatiestructuur, dienstverbanden, naamgebruik en Nederlandse randgevallen.

## Risico's
Vrijwel geen. Gebruik namen uit lijsten met veelvoorkomende namen of eigen verzinsels, en voorkom combinaties met bekende personen. Gebruik nooit echte domeinen of telefoonnummers van bestaande organisaties.

## Omvang en eerste stappen
Klein tot middel: 3 avonden.
1. Namenlijsten en tussenvoegsels samenstellen; de lijst met randgevallen opschrijven.
2. Profiel *Zakelijk*, daarna *Zorg*.
3. Vaste testsets publiceren voor de ideeën 1, 2, 5 en 11.
