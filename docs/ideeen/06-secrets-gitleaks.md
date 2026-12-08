# 06 – Regelset voor secrets in HelloID- en PowerShell-scripts

**Aannames**
- [Gitleaks](https://github.com/gitleaks/gitleaks) v8 is de basis. Het is te installeren met `winget install --id Gitleaks.Gitleaks -e` ([winstall](https://winstall.app/apps/Gitleaks.Gitleaks), versie 8.30.1 bij het schrijven).
- De hook moet in **al je eigen repo's** werken, niet alleen in één. Je werkt op Windows met Git for Windows.
- Ik heb **geen** officieel formaat van HelloID-API-sleutels of agent-sleutels gevonden. Daarom geen regel die op een HelloID-sleutelformaat zoekt, wel regels op hoe zulke waarden in een script staan.

## Doel en voor wie
Voorkomen dat een wachtwoord, client secret, token of klantnaam in een publieke repo terechtkomt. Eerst voor jezelf. Daarna kunnen collega's die ook scripts delen het overnemen met één installatiestap.

## Bestaande alternatieven
- **Gitleaks met standaardregels:** vindt bekende formaten (AWS, Azure AD client secret, private keys), maar mist PowerShell-patronen zoals `ConvertTo-SecureString 'Welkom01!' -AsPlainText`.
- **[TruffleHog](https://github.com/trufflesecurity/trufflehog)** en **[detect-secrets](https://github.com/Yelp/detect-secrets)**: vergelijkbaar. TruffleHog controleert sleutels live, wat je hier niet wilt.
- **GitHub secret scanning en push protection** ([docs](https://docs.github.com/code-security/secret-scanning/introduction/about-push-protection)): een goed tweede vangnet, maar het werkt pas bij het pushen, alleen voor bekende formaten, en het weet niets van klantnamen.
- **[PSScriptAnalyzer](https://github.com/PowerShell/PSScriptAnalyzer)-regel `PSAvoidUsingPlainTextForPassword`:** kijkt naar parameternamen, niet naar ingevulde waarden.
- **Ontbreekt:** regels voor PowerShell en HelloID, plus een controle op **klantnamen en klantdomeinen**. Die zijn niet geheim, maar horen ook niet in een publieke repo.

## Wat de regelset vangt (eerste lijst)
1. Waarden in een gewone string bij namen als `password`, `secret`, `clientSecret`, `apiKey`, `token` (`$x = '...'`, `-Password '...'`, `"password": "..."`).
2. `ConvertTo-SecureString ... -AsPlainText` met een vaste waarde.
3. `Authorization`-headers met `Bearer` of `Basic` gevolgd door een vaste waarde.
4. Connection strings met `Password=` of `Pwd=`.
5. HelloID-subdomeinen (`<naam>.helloid.com`), behalve een lijst met toegestane namen zoals `voorbeeld` en `demo`.
6. **Klantnamen en klantdomeinen** uit een lokaal bestand dat nooit in een repo komt.
7. Bestanden die er nooit in horen: `*.pfx`, `*.p12`, `*.key`, exports `*.csv` buiten een map `voorbeelddata/`.

Uitzonderingen (allowlist): placeholders zoals `<geheim>`, `xxxx`, `$actionContext.Configuration.*` en `$configuration.*`. Zo hoort HelloID een secret aan te leveren; ik heb dat niet kunnen nalezen in de documentatie.

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. [pre-commit](https://pre-commit.com/)-framework met de officiële gitleaks-hook | Standaard, makkelijk te delen per repo | Python nodig; je moet het per repo aanzetten |
| B. Eigen hook per repo in `.git/hooks` | Geen extra software | Vergeet je makkelijk bij een nieuwe repo |
| C. **Eén globale hookmap** (`git config --global core.hooksPath`) met een hook die `gitleaks git --pre-commit --staged --redact` aanroept, plus een eigen configuratiebestand | Werkt meteen in elke repo, ook in nieuwe | Overschrijft hooks die per repo zijn ingesteld (komt bij jou weinig voor) |

**Aanbeveling: C.** Zet daar optie A naast als README-instructie voor collega's die het framework al gebruiken. De configuratie gebruikt `[extend] useDefault = true`, zodat de standaardregels blijven werken en jouw regels er alleen bij komen.

## Eerste werkende versie
- `gitleaks-helloid.toml` met regels 1 t/m 5 en 7.
- Een PowerShell-installatiescript `Install-SecretsHook.ps1` dat de hookmap aanmaakt en `core.hooksPath` instelt.
- Een map `tests/` met verzonnen scripts waarin een secret zit (moet falen) en zonder secret (moet slagen). `gitleaks dir tests/` laat het resultaat zien.
- Regel 6 (klantnamen) als tweede stap: een lokaal bestand `%USERPROFILE%\.gitleaks-klanten.toml` dat het installatiescript met `[extend] path` laat meenemen.

## Risico's
- **Werkgever:** positief. Het beschermt juist klantdata. Zet de klantenlijst nooit in een repo; het installatiescript waarschuwt als dat bestand in een git-map staat.
- **Valse meldingen:** te strenge regels zorgen dat je de hook gaat omzeilen (`--no-verify`). Begin daarom ruim met de allowlist en houd bij wat er vals gemeld wordt.
- **Geen garantie:** de hook ziet alleen nieuwe commits. Scan bestaande repo's één keer met `gitleaks git` over de hele geschiedenis.
- **HelloID:** geen afhankelijkheid van HelloID zelf.

## Open vragen
- Gebruiken HelloID-scripts altijd `$actionContext.Configuration`, of in oudere connectors ook `$configuration | ConvertFrom-Json`? Dit kun je nakijken in een paar publieke Tools4everBV-repo's op GitHub; beide staan alvast in de allowlist.

## Omvang en eerste stappen
Klein: 1 avond.
1. Gitleaks installeren met winget en `gitleaks dir` draaien op deze repo om te zien wat de standaardregels melden.
2. Testbestanden met verzonnen secrets maken.
3. Regels één voor één toevoegen tot de testbestanden kloppen.
4. Installatiescript en README.

## Kans op extra functionaliteit
- **Dezelfde regels in idee 7 (lint)** en in idee 5 (anonimiseren): de lijst met klantnamen kan alle drie de tools voeden.
- **GitHub Action** die dezelfde configuratie draait bij elke push, als vangnet voor collega's zonder lokale hook.
