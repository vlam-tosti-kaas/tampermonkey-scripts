# 05 – Pseudonimiseerder: HR-exports veilig delen, met terugvertalen

**In één zin:** een lokale pagina die een personeelsexport omzet naar consequente, realistische nepnamen en -nummers, waarbij de IAM-logica (tussenvoegsels, e-mailconventies, manager-verwijzingen) blijft kloppen, en die met een sleutelbestand alles weer kan terugvertalen.

> **Uitgewerkt in een eigen plan:** de vorm waarin HR zelf pseudonimiseert, met controle op het afgesproken formaat, staat in [18 – Aanleverkit](18-veilig-aanleveren-hr.md).

**Aannames**
- Invoer: CSV uit een HR-bron (zoals AFAS of Visma) of een HelloID-export. Excel als invoer komt later.
- "Omkeerbaar" betekent: een versleuteld sleutelbestand vertaalt pseudoniemen terug, ook in vrije tekst (een antwoord van een collega, Tools4ever-support of een AI-tool).
- Ik ben geen jurist; wat hier over de AVG staat, is een algemene richtlijn.
- Werktitel: **Pseudonimiseerder**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **HR** | Pseudonimiseert de export **zelf**, vóórdat die naar de consultant gaat; houdt het sleutelbestand | De echte gegevens verlaten HR niet; kleiner risico bij het delen; past bij dataminimalisatie |
| **FB** | Deelt een probleemgeval met een consultant of leverancier zonder echte namen | Snellere hulp zonder AVG-twijfel |
| **Bouwer** | Test naamconventies en matching op data met echte randgevallen; vraagt hulp aan een AI-tool met pseudoniemen en vertaalt het antwoord terug | Realistische tests zonder echte personen |
| **Ontwerper** | Analyseert de structuur (hoeveel dienstverbanden, hoe vaak tussenvoegsels, welke functies) | Ontwerp op basis van echte patronen, zonder namen |
| **Verteller** | Gebruikt een gepseudonimiseerde (of verzonnen) set in demo's | Demo's die herkenbaar zijn voor de klant, zonder iemand bloot te stellen |
| **Manager** | Niet direct | — |

## Hoe het eruitziet
Drie stappen op één pagina:
```
① Bestand          ② Kolommen                          ③ Resultaat
[sleep CSV hier]   Kolom          Type (geraden)       Voorbeeld voor → na
                   Voornaam       Voornaam        ▼    Jan → Ruben
                   Voorvoegsel    Tussenvoegsel   ▼    van der → de
                   Achternaam     Achternaam      ▼    Berg → Wit
                   Email          E-mail (afgeleid)▼   jan.vanderberg@klant.nl
                                                        → ruben.dewit@voorbeeld.nl
                   Manager        Verwijzing → PersNr ▼ 1043 → 7781
                   Opmerking      Leegmaken       ▼    (vrije tekst)
                                                   [Pseudonimiseer]
                   ⚠ 2 groepen kleiner dan 5 (functie "Directeur", afd. "Juridisch")
[Download CSV]  [Download sleutelbestand 🔒]   Tabblad: [Terugvertalen]
```
Tabblad **Terugvertalen:** sleutelbestand + wachtwoord kiezen, daarna een CSV slepen of tekst plakken; de echte waarden komen terug.

## Wat het doet
- **Consequent:** dezelfde echte waarde krijgt overal hetzelfde pseudoniem, ook over meerdere bestanden met hetzelfde sleutelbestand.
- **Vorm behouden:** een tussenvoegsel blijft een tussenvoegsel, een accent blijft een accent, een dubbele naam blijft dubbel; partnernaam en naamgebruik blijven consistent. Een BSN wordt 9 cijfers (standaard bewust ongeldig volgens de elfproef). Een IBAN krijgt een kloppend controlegetal en een verzonnen bankcode. Datums schuiven per persoon een paar dagen, zodat de volgorde blijft kloppen.
- **Afgeleid:** e-mailadres en gebruikersnaam worden opnieuw opgebouwd uit de pseudoniemen, in de vorm van het origineel.
- **Verwijzingen** (manager, personeelsnummer in andere bestanden) blijven kloppen.
- **Waarschuwingen:** kleine groepen die herleidbaar zijn; vrije tekstkolommen.

## Scenario's
1. **HR → consultant:** HR draait de pagina op de eigen pc, stuurt de gepseudonimiseerde export en houdt de sleutel. De consultant vindt 12 personen met een fout in het naamgebruik en meldt de pseudoniem-personeelsnummers. HR vertaalt die terug en lost het op.
2. **Bouwer en AI-tool:** een connectorlog met namen gaat door de pagina, de vraag gaat naar een AI-tool, en het antwoord wordt geplakt in Terugvertalen.

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. **HTML-pagina**, versleuteling met Web Crypto (AES-GCM, sleutel afgeleid van een wachtwoord met PBKDF2) | JavaScript/TypeScript | HR en FB kunnen het zonder installatie; data blijft in de browser | Trager boven ongeveer 100.000 rijen |
| B. PowerShell-module | PowerShell | Te automatiseren | Niet voor HR |
| C. Python met [Presidio](https://github.com/microsoft/presidio) voor namen in vrije tekst | Python | Vindt ook namen in opmerkingen en logs | Zware installatie; alleen voor de Bouwer |

**Aanbeveling:** **A**, met de kern (pseudonimiseren en het formaat van het sleutelbestand) als los TypeScript-onderdeel, dat ook in idee 14 wordt gebruikt. **C** pas als vrije tekst echt nodig blijkt.

## Bestaande alternatieven
[Presidio](https://github.com/microsoft/presidio) (vrije tekst, weinig NL-patronen), [deduce](https://github.com/vmenger/deduce) (NL, medische tekst, niet omkeerbaar), [ARX](https://arx.deidentifier.org/) (statistisch, zwaar), Faker of Bogus (alleen nepdata). Wat ontbreekt: consequent vervangen met behoud van IAM-logica en terugvertalen.

## Risico's
- **AVG:** gepseudonimiseerde data blijft een persoonsgegeven zolang er een sleutel is ([AVG overweging 26](https://eur-lex.europa.eu/legal-content/NL/TXT/?uri=CELEX:32016R0679)). Dat staat bovenaan de pagina. Zonder sleutelbestand bewaren ontstaat (bijna) anonieme data.
- **Verwerkersafspraken:** of je klantexports mag bewerken en delen, volgt uit de afspraken met de klant. Stem het gebruik af met je werkgever; de variant waarin HR zelf pseudonimiseert is het veiligst.
- **Herleidbaarheid:** zeldzame functies blijven herkenbaar; daarom de waarschuwing en de optie "ook functie en afdeling vervangen".
- **Vrije tekst** wordt in de eerste versie leeggemaakt, niet doorzocht.

## Open vragen
- Elfproef geldig of ongeldig als standaard? Aanname: ongeldig, met een schakelaar.

## Omvang en eerste stappen
Middel: 6 tot 8 avonden.
1. Met idee 14 een verzonnen export van 50 personen met randgevallen maken.
2. Kern met tests: consequent, vorm behouden, verwijzingen kloppen.
3. Sleutelbestand en terugvertalen.
4. Pagina met de drie stappen (CSV-lezer uit idee 1).
