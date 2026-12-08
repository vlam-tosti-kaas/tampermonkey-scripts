# 17 – Plakcontrole: tekst en scripts controleren voordat je ze deelt (eigen voorstel)

**In één zin:** een lokale HTML-pagina waarin je een script, log of tekst plakt vóór je die in Teams, een mail, een presentatie, een supportticket of een AI-chat zet. De pagina markeert secrets, persoonsgegevens en klantnamen en geeft met één klik een gemaskeerde versie.

**Aannames**
- Dezelfde regels als de Deelcontrole (idee 6), maar dan buiten git: de gitleaks-regels worden bij het bouwen omgezet naar regels die de browser begrijpt, aangevuld met patronen voor persoonsgegevens.
- Klantnamen komen uit een lokaal bestand dat je in de pagina laadt; de pagina onthoudt het alleen in de browser (localStorage) als je dat aanzet.
- Kwam voort uit idee 6; daar staat het nu als verwijzing.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** | Plakt een connectorlog in de pagina voor een vraag aan een collega, Tools4ever-support of een AI-tool | Geen tenantnaam, token of persoonsnaam per ongeluk naar buiten; minder bewerkingswerk |
| **Verteller** | Controleert een codevoorbeeld voor een slide of kennisartikel | Veilige voorbeelden, consequent gemaskeerd (`<KLANT>`, `<GEHEIM>`) |
| **FB** | Controleert een foutmelding of export voordat die naar de leverancier of consultant gaat | Een eenvoudige, zelfstandige controle zonder technische kennis |
| **Ontwerper** | Controleert een ontwerpdocument of mailtekst op klantnamen voordat het een sjabloon wordt | Herbruikbare documenten zonder restanten van een vorige klant |
| **HR** | Kan een tekst of lijst controleren op BSN, IBAN en geboortedata vóór het versturen | Extra vangnet naast de eigen privacyregels |

## Hoe het eruitziet
```
┌ Plakcontrole ── deze pagina verstuurt niets ─────────────── [Klantenlijst laden] ┐
│ Plak hier je tekst                    │ Resultaat: 5 meldingen                    │
│                                       │ 12  $uri = "https://█appel█.helloid.com"   │ Klantnaam
│                                       │ 31  Authorization = "Bearer ████████"      │ Token
│                                       │ 77  Persoon: ██████████ (j.devries@…)      │ E-mail
│                                       │ 80  BSN 12345678█                          │ Mogelijk BSN
│                                       │ [Kopieer gemaskeerd] [Kopieer met labels]  │
└───────────────────────────────────────┴───────────────────────────────────────────┘
```
- **Gemaskeerd:** `https://<KLANT>.helloid.com`, `Bearer <GEHEIM>`, `<EMAIL-1>`, `<PERSOON-1>`. Dezelfde waarde krijgt steeds hetzelfde label, zodat een log leesbaar blijft.
- **Met terugvertaling (optioneel):** de pagina onthoudt binnen deze sessie welk label bij welke waarde hoort. Als je een antwoord terugplakt, kan *"Zet labels terug"* de echte waarden weer invullen.
- Per melding: *negeren* (eenmalig) of *altijd toestaan* (op een lokale lijst).

## Wat het controleert
1. Secrets: de regels van idee 6 (wachtwoorden, tokens, connection strings, private keys).
2. Klantnamen, domeinen en tenant-ID's uit de lokale lijst; `*.helloid.com`-subdomeinen.
3. Persoonsgegevens: e-mailadressen, Nederlandse telefoonnummers, IBAN (met controlegetal), BSN-achtige nummers (elfproef), postcodes, geboortedata in de buurt van namen.
4. Namen: alleen via de woordenlijst en via veldnamen (`"DisplayName": "…"`, `Voornaam;Achternaam`-kolommen in CSV). Vrije namen in lopende tekst herkennen valt buiten de eerste versie.

## Scenario's
1. **Bouwer** wil een AI-tool vragen waarom een update faalt. Hij plakt 80 regels log, krijgt 9 meldingen en kopieert de gemaskeerde versie. Het antwoord bevat `<PERSOON-2>`; met "Zet labels terug" weet hij om wie het gaat.
2. **FB** stuurt een foutmelding naar Tools4ever-support en controleert die eerst; de tenantnaam en twee e-mailadressen worden gemaskeerd.

## Techniek
| Optie | Taal | Voor | Tegen |
| --- | --- | --- | --- |
| A. **Losse HTML-pagina** met de regels als JSON erin, gebouwd uit de gitleaks-TOML van idee 6 | HTML + TypeScript | Eén bron voor alle regels; geen installatie; werkt voor iedereen | Bouwstap om de regels om te zetten |
| B. PowerShell-commando `Protect-IamText` (klembord in, klembord uit) | PowerShell | Snel voor de Bouwer | Niet voor FB of HR |
| C. Python met [Presidio](https://github.com/microsoft/presidio) | Python | Herkent ook namen in lopende tekst | Zware installatie |

**Aanbeveling:** **A** als hoofdvorm, als tabblad in de werkbankpagina (zie INDEX) of als losse pagina. **B** als klein extraatje in IamToolkit, met dezelfde regelset. **C** pas als vrije namen echt een probleem blijken.

## Bestaande alternatieven
Gitleaks (`gitleaks stdin` kan ook geplakte tekst controleren, maar alleen secrets, via de opdrachtregel, en zonder maskeren), [Presidio](https://github.com/microsoft/presidio) (zwaar), handmatig zoeken en vervangen (foutgevoelig), AI-tools zelf vragen om gegevens weg te laten (dan zijn de gegevens al verstuurd).

## Risico's
- **Geen garantie:** wat niet herkend wordt, blijft staan. De pagina zegt *"controleer zelf"* en toont wat ze wél heeft gevonden.
- **Klantenlijst in de browser:** alleen opslaan in localStorage als de gebruiker dat aanzet; een knop "vergeet lijst".
- **Valse meldingen** (getallen van 9 cijfers die de elfproef toevallig halen): als *mogelijk BSN* aanduiden, niet als zekerheid.
- **Werkgever:** positief; het ondersteunt het beleid rond het delen van klantgegevens, ook met AI-tools.

## Omvang en eerste stappen
Klein: 2 à 3 avonden, als de regels van idee 6 er zijn.
1. Regelset van idee 6 omzetten naar JSON (klein bouwscript).
2. Pagina met plakken, markeren en gemaskeerd kopiëren.
3. Persoonsgegevenspatronen met testteksten (verzonnen, idee 14).
4. Labels terugzetten.
