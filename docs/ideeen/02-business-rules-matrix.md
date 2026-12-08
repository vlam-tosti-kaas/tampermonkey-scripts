# 02 – Business rules als matrix

**Aannames**
- Bouwt voort op idee 1: dezelfde pagina, met dezelfde CSV-lezer en kolomkoppeling, en een extra tabblad "Matrix".
- Voorwaarden in een rule kunnen meer zijn dan "afdeling = X" (bijvoorbeeld "bevat", "niet gelijk aan", combinaties met EN/OF). Hoe dat er in de export uitziet, is **niet gecontroleerd** (zie idee 1).
- Gebruikers: consultants (ontwerp nalopen) en functioneel beheerders of klanten (begrijpen wie wat krijgt).

## Doel en voor wie
Op één scherm zien welk recht (groep, licentie, account) bij welke afdeling of functie hoort. Zo vind je gaten ("afdeling Y krijgt niets") en overlap ("twee rules geven dezelfde groep"). Dit is het plaatje dat klanten in een ontwerp- of acceptatiegesprek willen zien.

## Bestaande alternatieven
- **Excel-draaitabel** op de export: werkt bij eenvoudige voorwaarden, maar elke keer handwerk, en complexe voorwaarden passen er niet in.
- **Role-mining in grote IGA-pakketten** (SailPoint, Saviynt): te zwaar en niet gemaakt voor HelloID-rules.
- **HelloID "rule mining" (bèta):** staat in de [HelloID-changelog](https://helloid.canny.io/changelog/beta-rule-mining), maar ik kon de inhoud **niet bekijken**. Controleer eerst of dit een matrix al deels oplost.
- **Ontbreekt:** een matrix die direct uit de export komt, lokaal draait en eerlijk laat zien welke rules niet in een matrix passen.

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. **Matrix op voorwaarden**: alleen rules met eenvoudige "veld = waarde"-voorwaarden in de matrix; de rest in een aparte lijst "complexe rules" | Eenvoudig, sluit direct aan op idee 1 | Onvolledig bij veel complexe rules |
| B. **Simulatie met testpersonen**: een (verzonnen of gepseudonimiseerde) personenlijst langs de rules halen en tellen wie welk recht krijgt | Klopt ook bij complexe voorwaarden; laat aantallen zien | De regelsyntaxis van HelloID moet nagebouwd worden, en die is niet volledig bekend: kans op fouten |
| C. Matrix in Excel genereren via PowerShell (ImportExcel-module) | Klanten willen vaak Excel | Niet interactief; extra module |

**Aanbeveling: A** als eerste versie, met een duidelijke teller ("38 van 45 rules in matrix, 7 complex"). B pas later, en alleen als je zeker weet hoe HelloID de voorwaarden uitvoert; anders laat de matrix iets anders zien dan wat er werkelijk gebeurt. Exporteer naar CSV, zodat Excel-gebruikers ook bediend worden zonder optie C.

## Eerste werkende versie
- Keuze: welk veld komt in de kolommen (afdeling, functie, kostenplaats)?
- Rijen zijn rechten, gegroepeerd per doelsysteem; kolommen zijn de waarden van het gekozen veld.
- In een cel een vinkje, met de naam van de rule als tooltip. Een cel waar meer dan één rule hetzelfde recht geeft, krijgt een andere kleur (overlap).
- Lege kolommen ("afdeling zonder rechten") en lege rijen vallen op.
- Filter per doelsysteem; de matrix exporteren als CSV.

## Risico's
- **Misleidend beeld:** een matrix suggereert volledigheid. Toon altijd welke rules niet zijn meegenomen.
- **Grootte:** 300 rechten × 80 afdelingen is onleesbaar. Daarom filteren, rijen en kolommen inklappen, en een optie "alleen afwijkingen".
- **Klantdata:** zelfde als idee 1, lokaal en zonder netwerkverzoeken. Een matrix die je met een klant deelt, bevat klantinformatie; dat is in orde binnen het project.
- **Werkgever:** laag; het is een weergave van een standaardexport.

## Open vragen
- Gebruiken klanten vooral afdeling, functie of een combinatie? Aanname: de gebruiker kiest één veld; combinaties komen later.

## Omvang en eerste stappen
Klein tot middel: 2 tot 3 avonden bovenop idee 1.
1. In de voorbeeld-CSV van idee 1 een mix van eenvoudige en complexe rules opnemen.
2. Herkennen welke voorwaarden eenvoudig zijn.
3. Matrix tekenen als HTML-tabel met een vaste kop en vaste eerste kolom.
4. Kleur voor overlap en de teller voor complexe rules.

## Kans op extra functionaliteit
- **Afwijkingen ten opzichte van een gewenst ontwerp:** een tweede CSV met de gewenste matrix (die de klant aanlevert) naast de werkelijke leggen en de verschillen kleuren. Dit sluit aan bij de access review van idee 11.
