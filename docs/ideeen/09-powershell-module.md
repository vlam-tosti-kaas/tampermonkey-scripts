# 09 – IamToolkit: kleine hulpmiddelen als één PowerShell-module

**In één zin:** één PowerShell-module met korte, geteste commando's voor terugkerende klussen (certificaten, wachtwoorden, tokens, CSV-controles), met Nederlandse hulptekst, en de thuisbasis voor de PowerShell-onderdelen van de andere ideeën.

**Aannames**
- Werkt in Windows PowerShell 5.1 én PowerShell 7. Functies die alleen op Windows werken, zijn gemarkeerd.
- Werktitel: **IamToolkit**, met het voorvoegsel `Iam`. Geen "HelloID" in de naam, om verwarring met Tools4ever-producten te voorkomen.
- Hoe HelloID-connectors een certificaat willen ontvangen (Base64, pfx of vingerafdruk) verschilt per connector en is **niet gecontroleerd**; de module levert alle drie.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** | `New-IamAppCertificate` in plaats van vijf stappen opzoeken | Minuten per keer, en geen vergeten stap (zoals de private key in de certificaatopslag laten staan) |
| **FB** | Vernieuwt zelf een verlopend certificaat met een kort stappenplan dat de module gebruikt | Minder afhankelijk van de consultant, en geen storing omdat iemand de stappen niet wist |
| **Ontwerper** | `Test-IamCsv` op een eerste HR-export bij de start van een project | In de eerste week zicht op de datakwaliteit (dubbele sleutels, lege verplichte velden) |
| **Verteller** | Gebruikt de `-Examples` van elk commando in een kennissessie of handleiding | Uitleg en werkende voorbeelden op één plek |
| **HR / Manager** | Indirect | Minder vertraging door verlopen certificaten of fouten in de export |

## Hoe het eruitziet
```
PS> New-IamAppCertificate -Naam "HelloID-Graph-KlantAppel" -Jaren 1 -Map C:\Certs
Wachtwoord voor .pfx: ********

Certificaat gemaakt
  Onderwerp      CN=HelloID-Graph-KlantAppel
  Vingerafdruk   3F2A…9C1D
  Geldig tot     08-12-2027  (365 dagen)
  Bestanden      C:\Certs\HelloID-Graph-KlantAppel.cer   ← uploaden in Entra
                 C:\Certs\HelloID-Graph-KlantAppel.pfx   ← voor de connector
  Base64 (pfx)   gekopieerd naar klembord
  Certificaatopslag: niet gebruikt (niets achtergebleven)
  Volgende stap: Get-Help New-IamAppCertificate -Examples

PS> Test-IamCsv .\export.csv -Sleutel Personeelsnummer -Verplicht Achternaam,Afdeling
  Codering       UTF-8 met BOM ✔     Scheidingsteken ;  ✔     Rijen 1.204
  ⚠ 3 dubbele Personeelsnummers (rij 88, 412, 977)
  ⚠ 14 rijen zonder Afdeling
```

## Eerste commando's
| Commando | Doet |
| --- | --- |
| `New-IamAppCertificate` | Self-signed certificaat (standaard 1 jaar, RSA 2048), `.cer` en `.pfx`, vingerafdruk, vervaldatum en Base64; laat niets achter in de certificaatopslag |
| `Get-IamCertificateInfo` | Leest een `.cer` of `.pfx` (of een map ervan) en toont het resterend aantal dagen; met `-Csv` voor idee 10 |
| `New-IamPassword` | Sterk wachtwoord zonder verwarrende tekens |
| `ConvertFrom-IamJwt` | Toont de claims van een token lokaal (scope, rollen, verloopt-om) |
| `Test-IamCsv` | Codering, scheidingsteken, dubbele sleutels, lege verplichte kolommen |
| Later | `Install-IamSecretsHook` (6), `Invoke-IamLint` (7), `ConvertTo-IamFlowchart` (3), `Build-IamConnector` (8), `New-IamTestPersons` (14), `New-IamAccessReview` (11) |

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. **Eén module** in een eigen repo: `Public/` en `Private/`, één bestand per functie, Pester-tests in 5.1 en 7, GitHub Action die de tests draait | PowerShell | Standaardvorm, groeit goed mee | Iets opzetwerk |
| B. Losse scripts | PowerShell | Direct bruikbaar | Geen versies, geen gedeelde code |
| C. Als A, en ook in de [PowerShell Gallery](https://www.powershellgallery.com/) | PowerShell | `Install-PSResource IamToolkit` | Account; publiek versiebeheer |

**Aanbeveling:** **A**; installeren via een zip uit GitHub Releases of door de repo te klonen. **C** zodra collega's het gebruiken. Certificaten via .NET `CertificateRequest` (werkt in 5.1 en 7, zonder certificaatopslag), niet via `New-SelfSignedCertificate`.

## Bestaande alternatieven
[`New-SelfSignedCertificate`](https://learn.microsoft.com/powershell/module/pki/new-selfsignedcertificate) (veel parameters en stappen), [PSPKI](https://github.com/PKISolutions/PSPKI) (voor een eigen CA, te zwaar), je eigen losse scripts. Wat ontbreekt: één geteste verzameling met Nederlandse uitleg.

## Risico's
- **Private keys:** wachtwoord alleen via `Read-Host -AsSecureString`; waarschuwing als de doelmap in git of OneDrive staat.
- **Werkgever:** laag; geen klantspecifieke stappen in de module.

## Omvang en eerste stappen
Klein: 2 avonden voor de basis, daarna per idee.
1. Repo, mappenstructuur, `.psd1`, GitHub Action met Pester.
2. `New-IamAppCertificate` en `Get-IamCertificateInfo`.
3. `Test-IamCsv`; README met voorbeelden en een stappenplan "certificaat vernieuwen" voor FB.
