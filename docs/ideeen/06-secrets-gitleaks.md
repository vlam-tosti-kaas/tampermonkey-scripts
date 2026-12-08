# 06 – Deelcontrole: secrets en klantnamen tegenhouden

**In één zin:** een gitleaks-regelset met een globale pre-commit-hook die secrets en klantnamen tegenhoudt vóór een commit, plus een plakpagina die hetzelfde controleert voordat je een script in Teams, een mail of een AI-chat plakt.

> **Uitgewerkt in een eigen plan:** de plakpagina staat in [17 – Plakcontrole](17-plakcontrole.md).

**Aannames**
- [Gitleaks](https://github.com/gitleaks/gitleaks) v8 is de motor, te installeren met `winget install --id Gitleaks.Gitleaks -e` ([winstall](https://winstall.app/apps/Gitleaks.Gitleaks), versie 8.30.1 bij het schrijven).
- Ik heb **geen** officieel formaat van HelloID-sleutels gevonden. De regels kijken daarom naar hoe een geheim in een script staat, niet naar het formaat van de sleutel zelf.
- In de publieke V2-connectorscripts komen instellingen uit `$actionContext.Configuration` (nagelezen in het [V2-template](https://github.com/Tools4everBV/HelloID-Conn-Prov-Target-V2-Template)).
- Werktitel: **Deelcontrole**.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** | Hook draait vanzelf bij elke commit, in elke repo | Geen wachtwoord of klantnaam meer per ongeluk op GitHub; geen gênant incident |
| **Verteller** | Plakt een script in de plakpagina vóór het in een presentatie, Teams of mail gaat | Zichtbaar welke regels gemaskeerd moeten worden; met één klik een gemaskeerde versie |
| **Ontwerper** | Controleert documenten en voorbeeldbestanden voor een ontwerp | Geen klantnamen in herbruikbare sjablonen |
| **FB** | Kan de regelset gebruiken voor de eigen scriptrepo (Azure DevOps, GitHub) als de klant scripts in git beheert | Dezelfde bescherming bij de klant |
| **Manager / HR** | Indirect | Vertrouwen dat de consultant zorgvuldig met hun gegevens omgaat; een concreet antwoord op de vraag "hoe voorkom je datalekken?" |

## Hoe het eruitziet
**Bij een commit (terminal):**
```
PS> git commit -m "Connector bijgewerkt"
Deelcontrole: 2 problemen gevonden. Commit is tegengehouden.

  create.ps1:42   Wachtwoord als vaste tekst        $password = '********'
  create.ps1:88   Klantnaam uit je lokale lijst      https://*****.helloid.com

Oplossen: haal de waarde uit $actionContext.Configuration.
Echt bedoeld? Voeg  # deelcontrole:toegestaan  toe aan het einde van de regel.
```
**Plakpagina (HTML):** links een tekstvak, rechts dezelfde tekst met gemarkeerde regels en een knop **"Kopieer gemaskeerde versie"** (de geheimen vervangen door `<GEHEIM>`, klantnamen door `<KLANT>`).

## Wat de regels vangen
1. Vaste waarden bij namen als `password`, `secret`, `clientSecret`, `apiKey` of `token`.
2. `ConvertTo-SecureString '…' -AsPlainText` met een vaste waarde.
3. `Authorization`-headers met `Bearer` of `Basic` gevolgd door een vaste waarde.
4. Connection strings met `Password=` of `Pwd=`.
5. HelloID-subdomeinen `<naam>.helloid.com`, behalve namen uit een lijst met toegestane voorbeelden.
6. Klantnamen, klantdomeinen en tenant-ID's uit een **lokaal** bestand (`%USERPROFILE%\.deelcontrole\klanten.txt`) dat nooit in git komt.
7. Bestanden die er niet in horen: `*.pfx`, `*.p12`, `*.key`, en `*.csv` buiten een map `voorbeelddata/`.
8. Standaardregels van gitleaks (Azure, AWS, private keys) blijven aan via `[extend] useDefault = true`.
Toegestaan: placeholders (`<geheim>`, `xxxx`), `$actionContext.Configuration.*` en `$configuration.*`.

## Scenario's
1. **Bouwer** past een connector aan en test met een tijdelijk wachtwoord in de code. Vergeten weg te halen; de commit wordt tegengehouden.
2. **Verteller** wil in een kennissessie een stuk connector laten zien. Plakt het in de plakpagina, krijgt drie markeringen (één tenantnaam, twee URL's) en kopieert de gemaskeerde versie naar de slides.
3. **Nieuwe collega** installeert het met één commando en is beschermd in al zijn repo's.

## Techniek
| Onderdeel | Taal | Toelichting |
| --- | --- | --- |
| Regelset | TOML (gitleaks-configuratie) | Eén bron voor alle regels |
| Installatie | PowerShell (`Install-IamSecretsHook`, module idee 9) | Zet een globale hookmap via `git config --global core.hooksPath` |
| Hook | Shellscript (Git for Windows voert hooks uit met zijn eigen meegeleverde shell) dat `gitleaks git --pre-commit --staged --redact` aanroept | Werkt zonder pre-commit-framework of Python |
| Plakpagina | HTML/JavaScript | Leest de regels uit dezelfde TOML (omgezet naar JSON bij het bouwen) en de klantenlijst via een bestandskiezer; niets gaat over het netwerk |
| Vangnet | GitHub Action met dezelfde configuratie | Voor collega's zonder lokale hook |

**Alternatief voor de hook:** het [pre-commit](https://pre-commit.com/)-framework met de officiële gitleaks-hook. Dit is prima voor collega's die het al gebruiken; vermeld het in de README.

## Bestaande alternatieven
Gitleaks-standaardregels (missen PowerShell-patronen en klantnamen), [TruffleHog](https://github.com/trufflesecurity/trufflehog), [detect-secrets](https://github.com/Yelp/detect-secrets), [GitHub push protection](https://docs.github.com/code-security/secret-scanning/introduction/about-push-protection) (pas bij het pushen, en alleen bekende formaten), PSScriptAnalyzer `PSAvoidUsingPlainTextForPassword` (alleen parameternamen). Wat ontbreekt: PowerShell- en HelloID-patronen, klantnamen, en een controle buiten git (plakken).

## Risico's
- **Valse meldingen** leiden tot omzeilen (`--no-verify`). Begin met een ruime lijst toegestane waarden en houd bij wat er vals gemeld wordt.
- **Klantenlijst is zelf gevoelig.** Hij staat buiten elke repo; het installatiescript waarschuwt als hij in een git- of OneDrive-map staat.
- **Geen garantie voor het verleden:** scan bestaande repo's één keer met `gitleaks git`.
- **Werkgever:** positief; het is een concrete maatregel voor de omgang met klantdata.

## Omvang en eerste stappen
Klein: 1 avond voor de hook, 1 à 2 avonden voor de plakpagina.
1. Gitleaks installeren; `gitleaks dir` draaien op deze repo om de standaardregels te zien.
2. Testmap met verzonnen goede en foute scripts.
3. Regels toevoegen tot de testmap klopt; installatiescript en README.
4. Plakpagina.
