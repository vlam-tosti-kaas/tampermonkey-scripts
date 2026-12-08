# 18 – Aanleverkit: HR levert exports veilig en correct aan (eigen voorstel)

**In één zin:** een kit voor HR van de klant: een lokale pagina die een HR-export eerst **controleert** op het afgesproken formaat en de datakwaliteit, daarna **pseudonimiseert** (met de motor van idee 5), en een klein **aanleverbewijs** maakt. Zo gaat er alleen bruikbare, geminimaliseerde data naar de consultant.

**Aannames**
- Bij de start van een implementatie of bij een probleem levert HR een export aan (bijvoorbeeld uit AFAS of Visma). Nu gaat dat vaak als volledige export per mail of bestandsdeling, met meer velden dan nodig.
- De pseudonimiseermotor van idee 5 en de testdata van idee 14 bestaan, of worden samen gebouwd.
- De kit draait bij HR op een gewone werkplek in de browser, zonder installatie.
- Ik ben geen jurist; afspraken over verwerking blijven tussen klant, werkgever en eventueel Tools4ever.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **HR** | Opent de kit, sleept de export erin, ziet "groen: klopt met de afspraak", pseudonimiseert en stuurt het resultaat; houdt het sleutelbestand | Grip op wat er de deur uit gaat; minder heen-en-weer over ontbrekende velden; past bij dataminimalisatie |
| **FB** | Gebruikt dezelfde kit bij elke nieuwe export of storing | Vaste, herhaalbare werkwijze; minder discussie over het formaat |
| **Manager** (opdrachtgever of privacyverantwoordelijke) | Krijgt het aanleverbewijs: welke velden, hoeveel rijen, gepseudonimiseerd ja of nee, door wie en wanneer | Aantoonbare zorgvuldigheid, bruikbaar bij een DPIA of audit |
| **Ontwerper** | Stelt aan het begin van het project het **aanleverprofiel** op: welke velden zijn nodig, welke niet | Dataminimalisatie wordt een ontwerpkeuze, geen achteraf-discussie |
| **Bouwer** | Krijgt een export die gegarandeerd het juiste formaat heeft, met realistische maar niet-echte namen | Direct aan de slag; geen tijdverlies aan opschonen |
| **Verteller** | Legt in de kick-off met HR uit hoe aanleveren werkt, aan de hand van de kit met verzonnen data | Vertrouwen bij HR vanaf dag één |

## Hoe het eruitziet
**Aanleverprofiel** (gemaakt door de Ontwerper, één klein JSON-bestand dat met de kit wordt meegestuurd):
```
Profiel: KlantAppel – HelloID-implementatie – v1
Velden nodig:      Personeelsnummer, Voornaam, Tussenvoegsel, Achternaam, Naamgebruik,
                   Afdelingscode, Functiecode, Begindatum, Einddatum, Manager
Niet aanleveren:   BSN, IBAN, Adres, Geboortedatum, Salaris
Pseudonimiseren:   Voornaam, Tussenvoegsel, Achternaam, Personeelsnummer, Manager
```
**De kit (HTML), drie stappen:**
```
① Controleren                               ② Pseudonimiseren              ③ Aanleveren
✔ 10 van 10 verplichte velden aanwezig      Personen 1.204                 [Download export]
✘ Veld 'BSN' aanwezig → wordt verwijderd     Sleutelbestand 🔒 blijft bij   [Download aanleverbewijs]
⚠ 14 rijen zonder Afdelingscode              HR (wachtwoord kiezen)         Sleutelbestand: bewaar bij HR,
⚠ 3 dubbele Personeelsnummers                                               NIET meesturen
⚠ 2 einddatums vóór begindatum
[Toon rijen met waarschuwingen]
```
**Aanleverbewijs** (één A4, PDF via de browser): profiel en versie, bestandsnaam, datum, aantal rijen, welke velden verwijderd en gepseudonimiseerd zijn, controlecode (SHA-256) van het verstuurde bestand, naam van de aanleveraar.

## Scenario's
1. **Kick-off:** de Ontwerper stelt het aanleverprofiel op; de Verteller laat HR de kit zien met de verzonnen organisatie van idee 14.
2. **Eerste aanlevering:** HR vindt 14 lege afdelingscodes, herstelt ze in de bron, en stuurt de volgende dag een schone, gepseudonimiseerde export. De Bouwer vindt 6 naamconflicten en meldt de pseudoniem-personeelsnummers; HR zoekt de echte personen op met het sleutelbestand.
3. **Storing een jaar later:** FB gebruikt hetzelfde profiel voor een export van 3 personen.

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. **Eén HTML-pagina** met de motor van idee 5, controles op basis van het profiel, en een printvriendelijk bewijs | HTML + TypeScript | Geen installatie bij HR; data blijft op de werkplek | Werkgever en klant moeten de pagina vertrouwen (zie risico's) |
| B. Excel-sjabloon met macro's | VBA | Bekend voor HR | Macro's vaak geblokkeerd; geen goede pseudonimisering |
| C. PowerShell-script | PowerShell | Krachtig | Niet voor HR |

**Aanbeveling:** **A**, als variant van de Pseudonimiseerder met een vaste "HR-stand": alleen de drie stappen, geen kolomkoppeling met de hand (dat regelt het profiel). Profielen zijn kleine JSON-bestanden die de Ontwerper maakt met een eenvoudige editorpagina of met de hand.

## Bestaande alternatieven
Volledige export mailen of delen (meer data dan nodig), handmatig kolommen verwijderen in Excel (foutgevoelig; geen pseudonimisering), beveiligde bestandsdeling van de klant (lost het transport op, niet de inhoud), de pseudonimiseertools uit idee 5 (zonder controle op het afgesproken formaat).

## Risico's
- **Vertrouwen in de pagina:** HR draait software van een externe partij. Maak het controleerbaar: open source, één bestand, geen netwerkverzoeken (Content-Security-Policy), een controlecode van de versie in de README. Laat de security officer van de klant het één keer beoordelen.
- **Sleutelbestand:** blijft bij HR; de kit waarschuwt nadrukkelijk het niet mee te sturen.
- **AVG:** gepseudonimiseerde data blijft een persoonsgegeven zolang de sleutel bestaat. Het bewijs maakt geen verwerkersovereenkomst overbodig.
- **Werkgever:** het verandert de werkwijze bij klanten; dat vraagt een akkoord van je werkgever, maar het past bij zorgvuldig werken en is goed uit te leggen.

## Open vragen
- Willen klanten liever een export zonder pseudonimisering, maar met minimale velden? De kit ondersteunt dat met een profiel zonder pseudonimiseervelden.

## Omvang en eerste stappen
Middel: 4 tot 5 avonden bovenop idee 5.
1. Profielformaat vastleggen; een voorbeeldprofiel voor een gangbare HelloID-implementatie.
2. Controles: verplichte velden, verboden velden, dubbele sleutels, lege waarden, datumvolgorde.
3. HR-stand van de Pseudonimiseerder; aanleverbewijs.
4. Proef met een collega die de rol van HR speelt, met verzonnen data.
