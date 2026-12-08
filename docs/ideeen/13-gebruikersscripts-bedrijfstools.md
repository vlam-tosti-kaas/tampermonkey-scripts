# 13 – Gebruikersscripts voor bedrijfstools (ServiceNow en verder)

**Aannames**
- Er staan al twee ServiceNow-scripts in deze repo (`snow-ui-improvements`, `snow-preview`) voor de klassieke UI. Nieuwe scripts volgen dezelfde stijl: Nederlandse README-sectie, instellingenblok bovenin, automatische updates (zie idee 12).
- Doelgroep: jijzelf en collega's van dezelfde servicedesk of hetzelfde consultancyteam.
- Ook andere webtools waarin je dagelijks werkt tellen mee: HelloID, het Entra- of Azure-portaal en de Microsoft-inlog.

## Doel en voor wie
Kleine handelingen die je tientallen keren per dag doet, sneller en met minder fouten. De grootste winst zit in **fouten voorkomen** (in de verkeerde klanttenant werken) en **kopiëren en plakken** (ticketnummer plus omschrijving naar Teams).

## Bestaande alternatieven
- **[SN Utils](https://arnoudkooi.com/)** (browserextensie van Arnoud Kooi): veel ServiceNow-hulpmiddelen voor ontwikkelaars en beheerders. Controleer eerst of een idee daar al in zit.
- **Eigen instellingen in ServiceNow** (lijstweergaven, sneltoetsen, sjablonen): gratis en ondersteund, maar beperkt.
- **Je eigen scripts in deze repo:** een goede basis.
- **Ontbreekt:** hulpmiddelen voor wie dagelijks **tussen veel klanten** wisselt.

## Kandidaat-scripts (op volgorde van waarde)
| Script | Doet | Omvang |
| --- | --- | --- |
| **Klantbanner** | Gekleurde balk bovenaan HelloID, Entra en Azure met de klantnaam, op basis van het tenant-subdomein of de tenant-ID. Kleur en naam stel je zelf in via het Tampermonkey-menu, opgeslagen in `GM_setValue`, dus niet in de code | K |
| **Ticket kopiëren** | Knop in ServiceNow: kopieert `CHG0012345 – korte omschrijving` als link (opgemaakt voor Teams of Outlook, en als platte tekst) | K |
| **Standaardteksten** | Knop bij werknotities en comments met eigen sjablonen (`{caller.firstname}`, `{number}`) | K–M |
| **Herinnering bij "on hold"** | Markering in lijsten als een ticket langer dan X dagen on hold staat (bouwt voort op de on-hold-bolletjes) | K |
| **HelloID-persoon kopiëren** | In HelloID de ID of naam van een persoon in één klik kopiëren voor een ticket | K. Hangt af van de opbouw van de HelloID-pagina; **niet gecontroleerd** |

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. **Los script per functie** (zoals nu) | Collega's kiezen wat ze willen; fouten blijven beperkt tot één script | Gedeelde code (paneel, kopieerfunctie, menu) wordt gekopieerd |
| B. A, plus één gedeeld bestand `lib/ui.js` dat de scripts laden via `@require`, vastgezet op een specifieke commit | Minder dubbele code | `@require` wordt niet automatisch bijgewerkt; een versie per commit bijhouden vraagt discipline |
| C. Eigen browserextensie | Meer mogelijkheden | Publicatie, review in de Web Store, en beheer door IT |

**Aanbeveling: A**, en B pas als er meer dan drie scripts met dezelfde code zijn. **Begin met de klantbanner**: hij voorkomt de duurste fout (een wijziging bij de verkeerde klant) en werkt zonder klantdata in de code.

## Eerste werkende versie (klantbanner)
- Werkt op `*.helloid.com`, `portal.azure.com` en `entra.microsoft.com`.
- Menu: "Deze omgeving een naam en kleur geven". Opslag per browserprofiel, net als bij `ms-login-account`.
- In de klassieke Azure-portal is de tenant niet altijd in de URL te zien. Daar leest het script de getoonde directorynaam; dat is **niet gecontroleerd** en kan breken.

## Risico's
- **Werkgever:** scripts op bedrijfssystemen (ServiceNow) wijzigen alleen de weergave, maar het blijft automatisering op een bedrijfssysteem. Laat dit één keer goedkeuren, net als bij idee 12. Scripts die iets **versturen of opslaan** in ServiceNow: niet bouwen zonder toestemming.
- **Klantdata:** klantnamen alleen in de lokale opslag van Tampermonkey, nooit in de repo (de gitleaks-regels van idee 6 controleren dit).
- **Onderhoud:** ServiceNow-upgrades en de Workspace- of Next Experience-interface kunnen selectors breken. Vermeld per script voor welke UI het werkt.
- **HelloID en Microsoft:** wijzigingen in de interface breken scripts zonder aankondiging. Houd ze klein en laat ze bij twijfel niets doen.

## Open vragen
- Gebruiken collega's ServiceNow vooral in de klassieke UI of in Workspace? Aanname: klassiek, zoals de bestaande scripts.

## Omvang en eerste stappen
Klein: per script 1 avond.
1. Nagaan of SN Utils "ticket kopiëren" en sjablonen al dekt.
2. Klantbanner bouwen en zelf een week gebruiken.
3. Ticket kopiëren.
4. Elk script een README-sectie, en `@version` ophogen volgens CLAUDE.md.
