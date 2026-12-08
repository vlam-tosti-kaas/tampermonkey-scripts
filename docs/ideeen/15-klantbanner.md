# 15 – Klantbanner: altijd zien in welke klant en omgeving je werkt (eigen voorstel)

**In één zin:** een Tampermonkey-script dat bovenaan HelloID, het Entra-portaal, het Azure-portaal en andere beheerportals een gekleurde balk toont met klantnaam en omgeving (*KLANT APPEL · PRODUCTIE*), en waarschuwt als je in productie op een knop als Opslaan of Publiceren klikt.

**Aannames**
- Herkenning per site: HelloID via het subdomein (`<tenant>.helloid.com`). In Entra en Azure staat de tenant niet altijd in de URL; daar leest het script de getoonde directorynaam of de tenant-ID uit de pagina of de URL. Hoe betrouwbaar dat is, is **niet gecontroleerd**.
- Klantnamen staan alleen in de lokale opslag van Tampermonkey (`GM_setValue`), per browserprofiel, nooit in de code. Zo blijft het script publiek te delen (idee 12).
- Kwam voort uit idee 13; dit plan vervangt dat onderdeel daar.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** | Wisselt per dag tussen vier of vijf klanttenants en ziet altijd welke het is | Voorkomt de duurste fout: een wijziging bij de verkeerde klant of in productie in plaats van test |
| **FB** | Gebruikt alleen *TEST* (geel) en *PRODUCTIE* (rood) voor de eigen HelloID-omgevingen | Minder vergissingen tussen test en productie, zonder consultant |
| **Verteller** | Laat in een demo zien in welke omgeving hij werkt; met de presentatiemodus (idee 16) verborgen of vervangen door "DEMO" | Publiek ziet direct dat het een testomgeving is; geen klantnaam in beeld |
| **Ontwerper** | Werkt tijdelijk in meerdere omgevingen voor een analyse | Minder kans op vergissingen tijdens een vergelijking (idee 4) |
| **Manager / HR** | Indirect | Minder incidenten door menselijke fouten |

## Hoe het eruitziet
```
████ KLANT APPEL · PRODUCTIE ███████████████████████████████████ [⚙] ████   ← rood, 24 px, altijd bovenaan
┌ HelloID ─────────────────────────────────────────────────────────────┐
│ …                                                                    │
```
- **Kleuren:** productie rood, acceptatie oranje, test geel, eigen demo groen. Te wijzigen.
- **Onbekende omgeving:** grijze balk *"Onbekende omgeving – klik om een naam te geven"*.
- **Bevestiging in productie (optioneel per omgeving):** bij klikken op knoppen met tekst als *Opslaan*, *Publiceren* of *Verwijderen* eerst een venster *"Je werkt in PRODUCTIE bij Klant Appel. Doorgaan?"*.
- **Tabbladtitel:** begint met `[APPEL-P]`, zodat je ook in de tabbladenbalk ziet wat open staat.
- **Menu** (Tampermonkey-icoon): *Deze omgeving instellen…*, *Banner verbergen voor 10 minuten*, *Instellingen exporteren of importeren* (JSON, om naar een tweede browserprofiel over te zetten).

## Scenario's
1. **Bouwer** heeft HelloID-test en -productie van Klant Appel naast elkaar open. De tabbladen heten `[APPEL-T]` en `[APPEL-P]`; bij Publiceren in productie volgt een bevestiging.
2. **FB** krijgt van de consultant een instellingenbestand met de twee omgevingen, importeert het via het menu en heeft direct de juiste kleuren.

## Techniek
| Optie | Voor | Tegen |
| --- | --- | --- |
| A. **Eén Tampermonkey-script** (JavaScript) met een kleine "omgevingsherkenner" per site | Past in de bestaande repo en het updatemechanisme | Herkenning in Entra en Azure is kwetsbaar |
| B. Bestaande extensies: [AzPeacock](https://chromewebstore.google.com/detail/azpeacock/jpbadbdbandbncmcldgkgngkhkdnhipp) (Azure-portalbalk in een kleur per directory), [Environment Highlighter](https://addons.mozilla.org/firefox/addon/environment-highlighter) (balk op basis van de URL) | Geen bouwwerk | Werken per product; HelloID en de bevestiging bij Publiceren zitten er niet in; extensies van één ontwikkelaar met brede rechten |
| C. Een eigen kleur per browserprofiel (Edge of Chrome) per klant | Gratis, robuust | Werkt per profiel, niet per omgeving binnen een klant |

**Aanbeveling:** **A**, gecombineerd met **C** (een browserprofiel per klant is een goede gewoonte, en `ms-login-account` werkt al per profiel). Begin met HelloID (eenvoudig via de URL) en voeg Entra en Azure toe zodra de herkenning betrouwbaar blijkt. Bij twijfel toont het script de grijze balk, nooit een verkeerde naam.

## Eerste werkende versie
- HelloID via het subdomein; balk, tabbladtitel en menu "Deze omgeving instellen".
- Opslag in `GM_setValue`; export en import als JSON.
- Daarna: Entra en Azure, en de bevestiging in productie.

## Risico's
- **Valse geruststelling:** een verkeerd herkende omgeving is erger dan geen banner. Daarom bij twijfel grijs, en per omgeving een sleutel die zeker uniek is (subdomein of tenant-ID).
- **Klantdata:** klantnamen alleen lokaal. Het exportbestand is intern en hoort niet in een repo; de Deelcontrole (idee 6) vangt het.
- **Werkgever:** alleen weergave, geen gegevens versturen; laag risico. Vermeld het wel bij de goedkeuring van de scripts (idee 12).
- **Onderhoud:** portals veranderen; de herkenning staat per site in een eigen kleine functie, zodat een fix klein blijft.

## Open vragen
- Staat de tenant-ID betrouwbaar in de URL van het Entra-portaal (`entra.microsoft.com`)? Eerst uitproberen in je eigen tenant.

## Omvang en eerste stappen
Klein: 1 avond voor HelloID, 1 à 2 extra voor Entra en Azure.
1. Script met balk en menu voor HelloID; zelf een week gebruiken.
2. Tabbladtitel en export/import.
3. Entra en Azure; bevestiging in productie.
4. README-sectie en vertrouwenskaart (idee 12).
