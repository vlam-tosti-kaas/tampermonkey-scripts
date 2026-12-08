# 13 – Gebruikersscripts voor bedrijfstools (ServiceNow, HelloID, Microsoft-portals)

**In één zin:** een paar kleine Tampermonkey-scripts die fouten voorkomen en klikken besparen: een **klantbanner** (in welke klant en omgeving werk ik?), een **presentatiemodus** (persoonsgegevens vervagen tijdens schermdelen), en ServiceNow-gemakken zoals **ticket kopiëren** en **standaardteksten**.

> **Uitgewerkt in eigen plannen:** de klantbanner staat in [15](15-klantbanner.md) en de presentatiemodus in [16](16-presentatiemodus.md). Die plannen gaan voor; dit plan richt zich verder op de ServiceNow-gemakken.

**Aannames**
- De twee bestaande ServiceNow-scripts (`snow-ui-improvements`, `snow-preview`) werken in de klassieke UI. Nieuwe scripts volgen dezelfde stijl, met automatische updates (zie idee 12).
- De opbouw van HelloID-pagina's en Microsoft-portals is **niet gecontroleerd**; scripts daar lezen alleen wat zichtbaar is en doen bij twijfel niets.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** | Ziet altijd een gekleurde balk: *"KLANT APPEL – PRODUCTIE"* in HelloID, Entra en Azure | Voorkomt de duurste fout: een wijziging bij de verkeerde klant of in productie in plaats van test |
| **FB** | Gebruikt de klantbanner met alleen "TEST" en "PRODUCTIE" voor de eigen omgevingen | Minder vergissingen tussen test en productie |
| **Verteller** | Zet tijdens een demo of schermdeling de presentatiemodus aan: namen, e-mailadressen en telefoonnummers worden vervaagd | Veilig live demonstreren in HelloID of ServiceNow, zonder vooraf een demo-omgeving te vullen |
| **Ontwerper** | Kopieert met één klik `CHG0012345 – omschrijving` als link naar een ontwerpdocument of Teams | Nette verwijzingen; minder knip- en plakwerk |
| **Bouwer, collega's servicedesk** | Standaardteksten in werknotities (`Hoi {voornaam}, …`) | Snellere, consistente communicatie |
| **Manager / HR** | Indirect | Minder fouten en een professionelere communicatie |

## Hoe het eruitziet
**Klantbanner** (bovenaan de pagina, 24 pixels hoog, kleur per omgeving):
```
███ KLANT APPEL · PRODUCTIE ████████████████████████████  [wijzig] ███
```
Instellen via het Tampermonkey-menu: *"Deze omgeving een naam en kleur geven"*. Opgeslagen per browserprofiel (`GM_setValue`), nooit in de code.

**Presentatiemodus:** sneltoets (bijvoorbeeld Ctrl+Alt+P) of menu-item. E-mailadressen, telefoonnummers en kolommen die je instelt (zoals Naam of Caller) krijgen een vervaging (CSS `filter: blur`). Een klein label "🎥 presentatiemodus" rechtsonder.

**Ticket kopiëren (ServiceNow):** knop 📋 naast het nummer, met als resultaat op het klembord:
- als link (Teams of Outlook): **CHG0012345 – Nieuwe koppeling Topdesk**
- als platte tekst: `CHG0012345 - Nieuwe koppeling Topdesk - https://…`

**Standaardteksten:** knop ✎ bij werknotities en comments, met een lijstje eigen sjablonen. Variabelen (`{nummer}`, `{caller.voornaam}`) worden ingevuld; het script verstuurt niets, het vult alleen het tekstvak.

## Volgorde en omvang
| Script | Omvang | Waarom deze volgorde |
| --- | --- | --- |
| 1. Klantbanner | K | Grootste risicoverlaging, geen klantdata in de code |
| 2. Presentatiemodus | K–M | Direct nuttig voor demo's en kennissessies |
| 3. Ticket kopiëren | K | Dagelijkse tijdwinst; eerst nagaan of [SN Utils](https://arnoudkooi.com/) dit al doet |
| 4. Standaardteksten | K–M | Idem |
| 5. On-hold-herinnering | K | Bouwt voort op de bestaande on-hold-bolletjes |

## Techniek
| Optie | Voor | Tegen |
| --- | --- | --- |
| A. **Los script per functie** (zoals nu), in JavaScript | Kiezen wat je wilt; een fout raakt één script | Gedeelde code wordt gekopieerd |
| B. A plus een gedeeld `lib/ui.js` via `@require`, vastgezet op een commit | Minder dubbele code | `@require` wordt niet automatisch bijgewerkt |
| C. Eigen browserextensie | Meer mogelijkheden | Publicatie in de Web Store en beheer door IT |

**Aanbeveling:** **A**; **B** pas bij meer dan drie scripts met dezelfde code. De presentatiemodus en de klantbanner werken op dezelfde sites en kunnen samen in één script "Veilig werken".

## Bestaande alternatieven
[SN Utils](https://arnoudkooi.com/) (veel ServiceNow-hulp; eerst controleren), eigen ServiceNow-instellingen (sjablonen, sneltoetsen), browserprofielen met een eigen kleur per klant (een goede, gratis aanvulling op de banner).

## Risico's
- **Werkgever:** scripts op bedrijfssystemen veranderen alleen de weergave; laat het één keer goedkeuren (zie idee 12). Scripts die iets versturen of opslaan, niet bouwen zonder toestemming.
- **Presentatiemodus is geen garantie:** wat het script niet herkent, blijft zichtbaar. Zeg dit in de README en in het label op het scherm.
- **Klantdata:** klantnamen alleen in de lokale opslag van Tampermonkey; de controle van idee 6 bewaakt de repo.
- **Onderhoud:** updates van ServiceNow (Next Experience of Workspace) en wijzigingen in de portals kunnen selectors breken; per script vermelden voor welke UI het werkt.

## Eerste stappen
1. Klantbanner bouwen en zelf een week gebruiken.
2. Presentatiemodus, eerst voor ServiceNow-lijsten en HelloID.
3. SN Utils naast de ideeën 3 en 4 leggen; alleen bouwen wat ontbreekt.
4. Elk script een README-sectie en een vertrouwenskaart (idee 12); `@version` ophogen volgens CLAUDE.md.
