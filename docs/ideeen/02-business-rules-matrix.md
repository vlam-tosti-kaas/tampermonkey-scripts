# 02 – Rechtenmatrix: rules als matrix van rechten × afdelingen of functies

**In één zin:** een extra tabblad in de Rules-verkenner (idee 1) dat de rules toont als matrix, met rechten als rijen en afdelingen of functies als kolommen, zodat gaten, overlap en uitzonderingen in één oogopslag zichtbaar zijn.

> **Onderdeel van [20 – Rule Studio](20-business-rule-studio.md)** (tabblad Matrix).

**Aannames**
- Bouwt op idee 1: dezelfde pagina, dezelfde CSV-lezer.
- Voorwaarden kunnen meer zijn dan "veld = waarde" (EN/OF, "bevat", "niet gelijk aan"). Hoe dat in de export staat, is **niet gecontroleerd**.
- Werktitel: **Rechtenmatrix**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Manager** | Kijkt naar de kolom van de eigen afdeling: "dit krijgt een nieuwe medewerker bij ons" | Kan zonder IAM-kennis zeggen wat er mist of te veel is; dat is input voor het ontwerp |
| **FB** | Controleert na wijzigingen of er geen gaten zijn ontstaan; legt de matrix vast als referentie | Overzicht dat in HelloID niet bestaat; houvast bij audits |
| **HR** | Ziet welke afdelingen en functies rechten bepalen | Begrijpt waarom een nieuwe afdeling of functiecode eerst bij IAM gemeld moet worden |
| **Ontwerper** | Vergelijkt de huidige matrix met de gewenste (die de klant aanlevert) | Gerichte lijst met verschillen in plaats van een gevoel |
| **Verteller** | Toont de matrix in een workshop of stuurgroep | Het "plaatje" dat bij een rolmodel hoort, direct uit de werkelijke configuratie |
| **Bouwer** | Ziet in één scherm welke rules dubbel zijn | Opruimen met minder risico |

## Hoe het eruitziet
```
Kolommen: [Afdeling ▼]   Systeem: [Alle ▼]   ☐ Alleen afwijkingen   38 van 45 rules in matrix · 7 complex ⓘ

                        Financiën  HR   ICT  Inkoop  Juridisch  Zorg-Noord
AD
  grp-alle-medewerkers     ●       ●    ●     ●        ●          ●
  grp-fin                  ●                                         
  grp-hr-dossiers                  ●                                 
  grp-ict-beheer                        ●●                           ← ●● = twee rules (overlap)
Entra
  lic-E3                   ●       ●    ●     ●        ●          
  lic-F3                                                          ●
                                                    ↑ lege kolom: Juridisch krijgt alleen basis
```
- Hover of klik op een cel: welke rule(s) en welke voorwaarde.
- Kleuren: ● één rule, ●● overlap (oranje), complexe rule die er mogelijk ook onder valt (grijze ◌).
- **Verschilweergave:** gewenste matrix (CSV of Excel van de klant) erbij laden; afwijkende cellen rood of groen.
- **Afdrukweergave** voor A3 of PDF, met datum en bron in de voettekst.

## Scenario's
1. **Ontwerpworkshop:** de Verteller toont de matrix, de managers zetten per kolom een kruis in een geprinte versie, de Ontwerper verwerkt dat als "gewenste matrix" en laat de verschillen zien.
2. **Jaarlijkse controle door FB:** export, matrix, afwijkingen tegenover vorig jaar (verschilweergave op twee exports), en de PDF in het auditdossier.

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. **Matrix op eenvoudige voorwaarden** in dezelfde HTML-pagina; complexe rules apart vermeld | JS/TS | Eenvoudig; eerlijk over wat er niet in past | Onvolledig bij veel complexe rules |
| B. **Simulatie**: verzonnen of gepseudonimiseerde personen (idee 14 of 5) door de rules halen en tellen | JS/TS | Klopt ook bij complexe voorwaarden; aantallen per cel | De regelsyntaxis van HelloID moet nagebouwd worden, en die is niet volledig bekend |
| C. Excel-matrix via PowerShell en [ImportExcel](https://github.com/dfinke/ImportExcel) | PowerShell | Klanten willen Excel | Niet interactief |

**Aanbeveling:** **A**, met een knop "exporteer als CSV of Excel" (via een MIT-bibliotheek in de pagina, of als CSV). **B** alleen als je zeker weet hoe HelloID voorwaarden uitvoert.

## Bestaande alternatieven
Excel-draaitabel (handwerk, complexe voorwaarden passen niet), role mining in grote IGA-pakketten (te zwaar), HelloID "rule mining" bèta ([changelog](https://helloid.canny.io/changelog/beta-rule-mining), **niet bekeken**; eerst controleren).

## Risico's
- **Schijnbare volledigheid:** daarom altijd de teller "x complexe rules niet getoond".
- **Grootte:** 300 × 80 is onleesbaar; filters, inklappen per systeem, en "alleen afwijkingen".
- **Klantdata:** lokaal; de PDF is klantinformatie binnen het project.

## Omvang en eerste stappen
Klein tot middel: 3 avonden bovenop idee 1, plus 2 voor de verschilweergave.
1. Verzonnen rules met eenvoudige en complexe voorwaarden.
2. Eenvoudige voorwaarden herkennen; matrix met vaste kop en eerste kolom.
3. Overlap en de teller; afdrukweergave.
4. Gewenste matrix inlezen en verschillen kleuren.
