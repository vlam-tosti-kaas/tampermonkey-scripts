# 15 – Klantcockpit: startpagina met alle klanten, plus de klantbanner (eigen voorstel)

**In één zin:** een lokale browserstartpagina met al je klanten. Per klant staan er links naar de omgevingen (HelloID test en productie, Entra, Azure, ServiceNow, documentatie) en de klantinformatie (afspraken, contactpersonen, aandachtspunten). Dezelfde gegevens voeden de **klantbanner**, die in elk portaal toont bij welke klant en in welke omgeving je bent.

**Aannames**
- Alles lokaal: geen server, geen account. De klantgegevens staan in bestanden op een plek die je werkgever goedkeurt (bijvoorbeeld een map in de OneDrive van je werkgever op een versleutelde laptop), **nooit** in de publieke repo. De repo bevat alleen de pagina, het script en verzonnen voorbeeldklanten.
- Browser: Edge of Chrome. De pagina kan een lokale map lezen en schrijven via de File System Access API (Chromium). Firefox ondersteunt dat niet.
- Herkenning voor de banner: HelloID via het subdomein (`<tenant>.helloid.com`). Entra en Azure via de tenant-ID of het domein in de URL of op de pagina; hoe betrouwbaar dat is, is **niet gecontroleerd**.
- Uitbreiding op verzoek van de gebruiker (9 december 2026); vervangt de kandidaat "Klantstartpagina".

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Bouwer** | Begint de dag op de startpagina: Ctrl+K, "app", Enter, en hij is in HelloID-productie van Klant Appel, met een rode banner | Sneller schakelen tussen klanten; nooit meer zoeken naar de juiste tenant-URL; minder vergissingen tussen klanten en omgevingen |
| **Ontwerper** | Leest vóór een overleg de klantkaart: afspraken, contactpersonen, lopende punten, laatste notities | Goed voorbereid in twee minuten; context blijft bewaard tussen projecten |
| **Verteller** | Zet de presentatiestand aan (idee 16): contactgegevens en notities verborgen, alleen klantnamen en logo's | Kan de pagina tonen in een teamoverleg ("zo werk ik") zonder klantinformatie te laten zien |
| **Collega-consultants** | Gebruiken dezelfde pagina met hun eigen klantenmap | Een gedeelde werkwijze; bij overdracht van een klant geef je de klantmap door |
| **FB** (variant) | Een eigen startpagina met de eigen omgevingen (test, acceptatie, productie) en leveranciersafspraken | Dezelfde winst in het eigen beheer |

## Hoe het eruitziet
```
┌ Klantcockpit ───────────────────────── 🔍 Ctrl+K  zoek klant, contact, omgeving… ── [⚙] ┐
│ Recent:  Appel · Peer · Druif                                                        │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ ┌ 🍎 Klant Appel ─────────────┐ ┌ 🍐 Klant Peer ──────────────┐ ┌ 🍇 Klant Druif ──────┐ │
│ │ HelloID  [T] [P]            │ │ HelloID  [T] [A] [P]        │ │ HelloID  [P]         │ │
│ │ Entra  Azure  SNOW  Docs    │ │ Entra  SNOW  Docs           │ │ Entra  SNOW          │ │
│ │ ⚠ Cert. Graph: nog 21 dagen │ │ ⓘ Onderhoud do 18–20 u      │ │                      │ │
│ │ 2 open punten               │ │                             │ │ 1 open punt          │ │
│ └─────────────────────────────┘ └─────────────────────────────┘ └──────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────────────┘
```
**Klantkaart (klik op de klantnaam):**
```
🍎 Klant Appel                                        laatst bijgewerkt 02-12-2026  [Bewerk]
Omgevingen   HelloID test · HelloID productie (rood) · Entra-tenant · Azure · Topdesk
Contact      J. de Boer – FB IAM            ✉ Mail  💬 Teams  ☎
             S. Visser – HR-applicatiebeheer ✉ Mail  💬 Teams
             Account Team in ServiceNow →   (link naar het klantrecord, niet gekopieerd)
Afspraken    Wijzigingen in productie alleen na akkoord van J. de Boer; change via ServiceNow
             Onderhoudsvenster: do 18–20 u · Contract: beheer 8 u/maand
Let op       AFAS-koppeling: medewerkers met twee contracten, zie notitie 14-10
Open punten  ☐ Certificaat Graph vernieuwen (vóór 30-12)   ☐ Rule "Contractbeheer" herzien
Notities     [Markdown, doorzoekbaar]
```
**Klantbanner** in de portals (zelfde kleur als de kaart):
```
████ KLANT APPEL · PRODUCTIE ████████████████████████████████████ [kaart] ████
```
Het tabblad heet `[APPEL-P] …`. Klik je in productie op Opslaan, Publiceren of Verwijderen, dan vraagt het script eerst om bevestiging (optioneel per omgeving). De knop **[kaart]** opent de klantkaart.

## Waar de gegevens staan
Eén map met per klant één tekstbestand, leesbaar en bewerkbaar in elke editor:
```
Klantcockpit-data\
  appel.md      ← kop in YAML (naam, kleur, emoji, omgevingen, contacten, afspraken) + vrije notities in Markdown
  peer.md
  instellingen.json
```
Voorbeeld van de kop:
```yaml
naam: Klant Appel
kleur: "#c0392b"
omgevingen:
  - { naam: HelloID productie, url: "https://appel.helloid.com", type: productie, herken: "appel.helloid.com" }
  - { naam: HelloID test, url: "https://appel-test.helloid.com", type: test, herken: "appel-test.helloid.com" }
  - { naam: Entra, url: "https://entra.microsoft.com/…", type: productie, herken: "<tenant-ID>" }
contacten:
  - { naam: J. de Boer, rol: FB IAM, mail: j.deboer@appel.example }
```
Waarom zo: tekstbestanden zijn duurzaam, te doorzoeken, makkelijk door te geven bij een overdracht, en eventueel te bewaren in een **privé**-repo of SharePoint van je werkgever met geschiedenis.

## Hoe de banner aan de gegevens komt
| Optie | Voor | Tegen |
| --- | --- | --- |
| A. **Synchroniseren via de startpagina:** Tampermonkey draait ook op de startpagina, leest daar de omgevingen (alleen URL, herkenning, naam en kleur; geen contacten) en bewaart ze met `GM_setValue`. Elke keer dat je de startpagina opent, is de banner bijgewerkt | Eén bron, automatisch | Tampermonkey moet bij lokale bestanden mogen ("Toegang tot bestands-URL's toestaan" in de extensie-instellingen); werkt alleen in Chromium |
| B. Exporteren en importeren: de startpagina maakt een klein JSON-bestand dat je via het Tampermonkey-menu importeert | Werkt overal | Handwerk bij elke wijziging |

**Aanbeveling:** **A**, met **B** als terugvaloptie. De banner krijgt bewust alleen wat hij nodig heeft (naam, kleur, herkenning), geen contactgegevens.

## Techniek
| Onderdeel | Taal | Toelichting |
| --- | --- | --- |
| Startpagina | HTML + TypeScript (één bestand) | Leest en schrijft de map via de File System Access API. De toegang tot de map wordt onthouden; de browser vraagt per sessie eenmalig om toestemming |
| Zoeken (Ctrl+K) | TypeScript | Over klanten, contacten, omgevingen en notities |
| Bewerken | Formulier voor de vaste velden, tekstvak voor notities | Schrijft terug naar `appel.md` |
| Klantbanner | Tampermonkey-script (JavaScript) | In deze repo, met automatische updates (idee 12) |
| Als startpagina | Instellen als opstartpagina van Edge of Chrome (een lokaal bestand mag). Het nieuw-tabbladscherm vervangen kan alleen met een extensie; niet nodig | |
| Koppelingen | Certificaatwaarschuwingen uit de Wachter (10) of `certificaten.csv`; open punten als eenvoudige lijst | Later |

## Bestaande alternatieven
Browserfavorieten (geen context, geen banner), OneNote of een wiki per klant (context, maar geen snelle links of banner), CRM of ServiceNow (de officiële bron voor contactgegevens, maar traag voor dagelijks schakelen), startpagina-extensies (geen klantgegevens, data vaak in de cloud), en voor de banner alleen [AzPeacock](https://chromewebstore.google.com/detail/azpeacock/jpbadbdbandbncmcldgkgngkhkdnhipp) (Azure) of [Environment Highlighter](https://addons.mozilla.org/firefox/addon/environment-highlighter) (op basis van de URL). Wat ontbreekt: één persoonlijke cockpit die links, context en de banner combineert, volledig lokaal.

## Risico's
- **Klantgegevens:** contactpersonen zijn persoonsgegevens, afspraken zijn vertrouwelijk. Bewaar de map alleen op een plek die je werkgever goedkeurt. De pagina waarschuwt als de map in een git-map staat die geen privé-repo lijkt, en de Deelcontrole (06) blokkeert `Klantcockpit-data` in elke repo.
- **Dubbele administratie:** contactgegevens veranderen. Link liever naar de bron (het ServiceNow-klantrecord met de Account Team Members, die `snow-preview` al toont) en houd hier alleen eigen notities en de contacten die je echt dagelijks nodig hebt. Elke kaart toont "laatst bijgewerkt".
- **Banner die zich vergist:** bij twijfel een grijze balk ("onbekende omgeving"), nooit een verkeerde klantnaam. Herken op een sleutel die zeker uniek is (subdomein of tenant-ID).
- **Werkgever:** een persoonlijk hulpmiddel. Als collega's het gebruiken, stem dan af of de officiële bron (CRM of ServiceNow) leidend blijft.

## Eerste werkende versie
1. Startpagina die de map leest, met klantkaarten en links; zoeken met Ctrl+K.
2. Banner voor HelloID (subdomein), gevoed via de synchronisatie (optie A).
3. Klantkaart met contacten en afspraken; bewerken.
4. Later: Entra en Azure in de banner, bevestiging in productie, open punten, certificaatwaarschuwingen, en de presentatiestand (16).

## Open vragen
- Staat de tenant-ID betrouwbaar in de URL van het Entra-portaal? Eerst uitproberen in je eigen tenant.
- Waar mag je bij je werkgever klantnotities bewaren (OneDrive, SharePoint, een privé-repo)?

## Omvang en eerste stappen
Klein tot middel: 5 tot 6 avonden in totaal.
1. Bestandsformaat vastleggen met drie verzonnen klanten (Appel, Peer, Druif).
2. Startpagina: lezen, kaarten, zoeken (2 avonden).
3. Banner voor HelloID met synchronisatie (1 à 2 avonden).
4. Klantkaart bewerken; Entra en Azure (2 avonden).
