# 16 – Presentatiemodus: persoonsgegevens vervagen tijdens schermdelen (eigen voorstel)

**In één zin:** een Tampermonkey-script dat met één sneltoets namen, e-mailadressen, telefoonnummers en klantnamen op het scherm vervaagt of vervangt, zodat je HelloID, ServiceNow of het Entra-portaal veilig live kunt laten zien in een demo, training of Teams-overleg.

**Aannames**
- Werkt op de sites die je instelt (standaard HelloID, ServiceNow, Entra- en Azure-portaal).
- Herkenning gebeurt in de browser: patronen (e-mail, telefoon, BSN-achtige nummers), kolommen die je aanwijst (bijvoorbeeld *Naam*, *Caller*) en een lokale woordenlijst (klantnamen, de lijst van idee 6).
- Kwam voort uit idee 13; dit plan vervangt dat onderdeel daar.

## Doelgroepen en toegevoegde waarde
| Rol | Wat ze ermee doen | Waarde |
| --- | --- | --- |
| **Verteller** | Geeft een demo of kennissessie in een echte omgeving en zet vooraf de presentatiemodus aan | Live laten zien wat er echt gebeurt, zonder vooraf een demo-omgeving te vullen en zonder datalek in de opname |
| **Bouwer** | Deelt het scherm met een collega of met Tools4ever-support tijdens het zoeken naar een fout | Hulp krijgen zonder persoonsgegevens van de klant te tonen |
| **FB** | Laat in een overleg met managers of een leverancier de HelloID-schermen zien | Veilig uitleggen, ook als de opname wordt gedeeld |
| **Ontwerper** | Maakt screenshots voor een ontwerpdocument of offerte | Schermafbeeldingen zonder echte namen, zonder te hoeven bewerken |
| **Manager / HR** | Zien in een sessie de schermen zonder gegevens van collega's | Vertrouwen dat er zorgvuldig met hun gegevens wordt omgegaan |

## Hoe het eruitziet
```
Ctrl+Alt+P  →  rechtsonder:  🎥 Presentatiemodus aan (klik voor instellingen)

Number       Caller            Short description            Assigned to
INC0012345   ▒▒▒▒▒▒▒▒▒▒▒▒      Account ▒▒▒▒▒▒▒ geblokkeerd     ▒▒▒▒▒▒▒▒
INC0012346   ▒▒▒▒▒▒▒▒          Wachtwoord reset               ▒▒▒▒▒▒▒▒
```
Twee standen:
- **Vervagen** (CSS-blur): snel en robuust; de structuur blijft zichtbaar.
- **Vervangen**: consequente nepnamen (*Persoon 1*, of namen uit idee 14) via dezelfde vormregels als de Pseudonimiseerder (idee 5). Een pagina waarin overal "Persoon 3" staat, leest prettiger in een training.

**Instellingenpaneel:** per site welke kolommen of velden altijd vervaagd worden; een knop *"Klik een element aan om het te verbergen"* (onthouden per site); de woordenlijst.
**Veiligheidsnet:** de modus blijft aan na het herladen van de pagina, tot je hem zelf uitzet. Een rode rand rond het scherm als de modus **uit** staat op een site waar je hem normaal gebruikt (optioneel).

## Scenario's
1. **Kennissessie (Verteller):** in Teams wordt het scherm gedeeld met 30 collega's. De HelloID-persoonsweergave toont "Persoon 1 … Persoon 12"; de klantbanner (idee 15) toont "DEMO". De opname kan veilig op SharePoint.
2. **Supportcall (Bouwer):** met Tools4ever-support samen een fout in de log bekijken; namen en e-mailadressen in de log zijn vervaagd, de foutmelding is leesbaar.

## Techniek
| Optie | Voor | Tegen |
| --- | --- | --- |
| A. **Tampermonkey-script** (JavaScript), met een `MutationObserver` voor inhoud die later wordt geladen | Past in de repo; je bepaalt zelf wat het doet; open en controleerbaar | Herkenning per site onderhouden |
| B. Bestaande extensies zoals [DataBlur](https://addons.mozilla.org/firefox/addon/datablur/) (patronen en woordenlijst, demomodus bij schermdelen) of [DemoGuards](https://addons.mozilla.org/firefox/addon/demoguards/) | Geen bouwwerk; DataBlur doet al veel van dit plan | Eén ontwikkelaar, rechten op alle sites, geen nepnamen; "lokaal" is een claim van de maker, niet gecontroleerd |
| C. Schermdelen beperken tot één venster en een demo-omgeving gebruiken | Veiligst | Kost voorbereiding; niet altijd mogelijk |

**Aanbeveling:** eerst **B uitproberen**: DataBlur dekt mogelijk 80% van het doel. Bouw **A** als je de vervangstand met nepnamen wilt, de koppeling met de klantbanner, of als IT een onbekende extensie niet toestaat. In beide gevallen blijft **C** de standaard voor opnames die buiten de organisatie komen.

## Eerste werkende versie (als je A bouwt)
- Sneltoets en menu-item; vervagen van e-mailadressen en telefoonnummers via patronen.
- Kolommen vervagen in ServiceNow-lijsten op de kolomkop; velden in HelloID die je aanwijst.
- Woordenlijst uit een lokaal bestand of de opslag van Tampermonkey.
- Daarna: vervangstand met consequente nepnamen.

## Risico's
- **Geen garantie:** wat niet herkend wordt, blijft zichtbaar (een naam in een vrij tekstveld, een afbeelding, een tooltip). Dat staat in de README en in het label op het scherm: *"hulpmiddel, controleer zelf"*.
- **Opnames:** de eerste frames vóór het vervagen kunnen in een opname terechtkomen; zet de modus aan **vóór** je gaat delen.
- **Werkgever:** alleen weergave; laag risico, en het verkleint juist een bestaand risico.
- **Prestaties:** grote lijsten met veel wijzigingen; de controle loopt per wijziging en niet steeds op de hele pagina.

## Open vragen
- Staat IT extensies zoals DataBlur toe? Zo niet, dan is A de enige weg.

## Omvang en eerste stappen
Klein tot middel: 2 tot 4 avonden voor A.
1. DataBlur een week proberen in je eigen omgevingen; noteren wat het mist.
2. Bij A: patronen en sneltoets, daarna kolommen en velden per site.
3. Vervangstand en koppeling met de klantbanner.
