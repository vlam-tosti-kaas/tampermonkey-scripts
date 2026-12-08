# 14 – Testdatagenerator voor Nederlandse HR- en IAM-exports (eigen voorstel)

**Aannames**
- Bijna elk ander plan heeft verzonnen voorbeelddata nodig (1, 2, 4, 5, 10, 11). Dit idee levert die één keer goed.
- Het gebruikt de namenlijsten en vormregels van idee 5 (pseudoniemen), maar zonder echte invoer, en heeft dus geen AVG-risico.

## Doel en voor wie
Een realistische, volledig verzonnen personeelsexport maken (bijvoorbeeld 200 medewerkers), met de lastige gevallen waarop IAM-logica breekt: tussenvoegsels (`van der`, `de`), accenten, partnernaam en het naamgebruik dat daarbij hoort, meerdere dienstverbanden per persoon, manager-ketens, uit dienst en weer in dienst, en dezelfde naam bij twee personen. Voor jezelf (testen van tools en connectors), voor collega's (trainingen en demo's) en voor issues op GitHub (een voorbeeld zonder klantdata).

## Bestaande alternatieven
- **Faker [nl_NL](https://faker.readthedocs.io/en/master/locales/nl_NL.html), [Bogus](https://github.com/bchavez/Bogus), [NameIT](https://github.com/dfinke/NameIT) (PowerShell):** losse nepwaarden, maar geen organisatiestructuur, dienstverbanden of naamgebruik.
- **[Mockaroo](https://www.mockaroo.com/):** online en algemeen, en daarvoor heb je een account nodig.
- **Ontbreekt:** gegevens die als een Nederlandse HR-bron aanvoelen, met de randgevallen die er bij IAM toe doen.

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. PowerShell-functie `New-IamTestPersons` in de module van idee 9, met een instelbaar profiel (aantal, percentage met tussenvoegsel, enzovoort) | Past bij de andere tools; uitvoer als CSV of JSON | Alleen voor PowerShell-gebruikers |
| B. Losse HTML-pagina | Ook voor functioneel beheerders | Twee implementaties als idee 5 ook in de browser draait |

**Aanbeveling:** A, en een paar vaste voorbeeldbestanden in de repo's van de andere tools, zodat niemand de generator hoeft te draaien.

## Eerste werkende versie
Personen met personeelsnummer, naamdelen, naamgebruik, geboortedatum, één of meer dienstverbanden (afdeling, functie, kostenplaats, begin- en einddatum, manager), en een e-mailadres op `voorbeeld.nl`. Met een vaste seed geeft elke keer draaien dezelfde uitvoer, wat handig is voor tests.

## Risico's
Vrijwel geen. Gebruik alleen namen uit openbare lijsten met veelvoorkomende namen, of zelf verzonnen namen. Voorkom combinaties die naar bekende personen verwijzen.

## Omvang
Klein tot middel: 2 tot 3 avonden. Het is een randvoorwaarde voor 1, 2, 5 en 11, dus als tweede bouwen.
