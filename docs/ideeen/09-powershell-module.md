# 09 – Kleine hulpmiddelen als één PowerShell-module

**Aannames**
- Werktitel: `IamToolkit`, met het voorvoegsel `Iam` voor functies (`New-IamAppCertificate`). Geen "HelloID" in de modulenaam, om merkverwarring met Tools4ever te voorkomen.
- De module moet werken in Windows PowerShell 5.1 én PowerShell 7. Functies die alleen op Windows werken (certificaatopslag) staan als zodanig gemarkeerd.
- Gebruikers: jij en collega-consultants.

## Doel en voor wie
Losse handelingen die je bij elke klant opnieuw opzoekt, worden één commando. Het eerste voorbeeld: een certificaat aanmaken voor een Entra-appregistratie (bijvoorbeeld voor een connector die met een certificaat inlogt), met de `.cer` voor Entra, een `.pfx` met wachtwoord, en de vingerafdruk en vervaldatum in één overzicht. De module is ook de plek waar de lintregels (idee 7) en de hook-installatie (idee 6) terechtkomen.

## Bestaande alternatieven
- **`New-SelfSignedCertificate`** (ingebouwd in Windows, [docs](https://learn.microsoft.com/powershell/module/pki/new-selfsignedcertificate)): kan alles, maar vraagt veel parameters en daarna nog aparte exportstappen.
- **[PSPKI](https://github.com/PKISolutions/PSPKI):** uitgebreid, gericht op een eigen CA. Te zwaar voor dit doel.
- **Microsoft Graph PowerShell / Entra-portaal:** het certificaat uploaden kan daar, maar dan heb je Graph-rechten nodig bij de klant. Bewust buiten de module gehouden.
- **Je eigen verzameling losse scripts:** werkt, maar zonder hulptekst, versies of tests.
- **Ontbreekt:** één plek met kleine, geteste hulpmiddelen en `Get-Help` in het Nederlands.

## Eerste functies (voorstel)
| Functie | Doet |
| --- | --- |
| `New-IamAppCertificate` | Maakt een self-signed certificaat (standaard 1 jaar, RSA 2048), exporteert `.cer` en `.pfx` en toont vingerafdruk, vervaldatum en de Base64-tekst voor een configuratieveld |
| `Get-IamCertificateInfo` | Leest een `.pfx` of `.cer` en toont onderwerp, vervaldatum en hoeveel dagen het nog geldig is |
| `New-IamPassword` | Sterk wachtwoord met instelbare tekens (zonder verwarrende tekens zoals l, 1, O en 0) |
| `ConvertFrom-IamJwt` | Toont de claims van een token (scope, rollen, verloopt-om) zonder iets te versturen |
| `Test-IamCsv` | Controleert een export: codering, scheidingsteken, dubbele sleutels, lege verplichte kolommen |
| `Install-IamSecretsHook` | Idee 6 |
| `Invoke-IamLint` | Idee 7: PSScriptAnalyzer met de eigen regels |

## Manieren om het te bouwen
| Optie | Voordelen | Nadelen |
| --- | --- | --- |
| A. **Eén module** in een eigen repo: map `Public/` en `Private/`, één bestand per functie, een `.psd1` met versienummer, Pester-tests | Overzichtelijk, groeit goed mee, standaardvorm | Iets meer opzetwerk |
| B. Losse `.ps1`-scripts in een map | Direct te gebruiken | Geen gedeelde hulpfuncties of versies; onhandig om te delen |
| C. Als A, en ook publiceren in de [PowerShell Gallery](https://www.powershellgallery.com/) | `Install-PSResource IamToolkit` voor collega's | Gallery-account nodig, publiek zichtbaar, je moet versies bijhouden |

**Aanbeveling: A**, met installatie door de repo te klonen en `Import-Module`, of een zip uit GitHub Releases. C pas als collega's er echt om vragen.

## Eerste werkende versie
- Modulestructuur, `New-IamAppCertificate` en `Get-IamCertificateInfo`, met Nederlandse hulptekst (`Get-Help New-IamAppCertificate -Examples`).
- Pester-tests die draaien in 5.1 en in 7.
- README: installeren, voorbeelden, en welke functies alleen op Windows werken.

## Risico's
- **Werkgever:** laag. Algemene beheerhulpmiddelen. Bespreek het als je er klantspecifieke stappen in wilt opnemen; die horen er niet in.
- **Veiligheid:** een `.pfx` bevat de private key. De functie vraagt het wachtwoord via `Read-Host -AsSecureString` (nooit als parameter in platte tekst), schrijft standaard naar een map die jij kiest, en waarschuwt als die map in een git-repo of OneDrive-map staat.
- **Certificaten in de opslag:** `New-SelfSignedCertificate` zet het certificaat in `Cert:\CurrentUser\My`. Bied een optie om het daarna weer te verwijderen, anders blijft er een private key op je laptop achter.
- **HelloID:** hoe HelloID-connectors een certificaat precies willen ontvangen (Base64, pfx-pad, vingerafdruk) verschilt per connector en heb ik **niet gecontroleerd**. De functie toont daarom alle drie.

## Open vragen
- Werkt het PKI-module-commando `New-SelfSignedCertificate` direct in PowerShell 7, of alleen via de compatibiliteitslaag voor Windows PowerShell? Dit test je eerst; anders valt het terug op .NET (`CertificateRequest`), wat in beide werkt.

## Omvang en eerste stappen
Klein, groeit mee: 2 avonden voor de basis.
1. Repo en mappenstructuur, `.psd1`.
2. `New-IamAppCertificate` met .NET `CertificateRequest` (werkt in 5.1 en 7 zonder certificaatopslag).
3. Pester-tests en README.
4. Daarna per idee een functie toevoegen.

## Kans op extra functionaliteit
- **Overzicht van certificaten die bijna verlopen,** uit een map met `.cer`-bestanden of een CSV-lijst. Dat is de basis voor de monitoring van idee 10, zonder dat je toegang tot klantomgevingen nodig hebt.
