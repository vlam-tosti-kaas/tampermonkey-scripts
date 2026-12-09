# 20a – Rule Studio: scenario's en details voor inzet bij klanten

Hoort bij [20 – Rule Studio](20-business-rule-studio.md). Dit document beschrijft **hoe** de tool bij klanten wordt ingezet: de inzetvormen, de werking in detail, en per scenario wie, wat, hoe en met welke uitkomst. De [mockup](mockups/rule-studio-mockup.html) laat zien hoe het eruit kan zien (verzonnen data).

**Uitgangspunt over de export** (van de gebruiker): de CSV is goed leesbaar. Elke regel is één business rule met naam, categorie, voorwaarden en entitlements. Binnen een cel zijn waarden gescheiden door komma's, bijvoorbeeld `daysbeforecontract=0, department=oneOf(hr,it)`. Het exacte formaat volgt met de voorbeeld-CSV; de details hieronder zijn daarop aan te passen.

---

## 1. Inzetvormen bij klanten

| Vorm | Wie bedient de tool | Welke data | Wanneer |
| --- | --- | --- | --- |
| **A. Consultant analyseert** | Consultant op de eigen laptop | Rules-export (bevat geen persoonsgegevens) en een **gepseudonimiseerde** HR-export (05/18) | Inventarisatie, ontwerp, advies, vóór livegang |
| **B. Klant werkt zelf** | FB of HR bij de klant, op hun eigen werkplek | Rules-export en de **echte** HR-export; niets verlaat de werkplek | Dagelijkse vragen, reorganisaties, kwartaalcontrole |
| **C. Live in een sessie** | Verteller of Ontwerper, scherm gedeeld | Verzonnen data (14) of gepseudonimiseerd, met presentatiestand | Workshops, stuurgroep, training |

Een rules-export alleen (zonder personen) is al genoeg voor Verkennen, Matrix, Vergelijken en de rule-kwaliteit. Voor Wat-als, Afwijkingen, Testset en de licentie- en SoD-rapporten zijn personen nodig.

## 2. Werking in detail

### 2.0 Gegevens laden (zo ziet het eruit)
**Werkwijze voor de klant**
1. De klant exporteert zelf uit HelloID: de business rules (CSV), de data vault (JSON) en eventueel de personmapping (JSON). Liefst kort na elkaar, zodat rules en personen bij elkaar passen.
2. De bestanden komen in een eigen map, bijvoorbeeld `Rule Studio\exports\2026-12-10\`. Het tool-bestand mag ergens anders staan.
3. De klant opent `rule-studio.html` (dubbelklikken) en kiest het tabblad **Gegevens**:
   - **Slepen** of **📂 Open bestanden** (alle browsers), meerdere bestanden tegelijk; of
   - **🗂 Open map** (Edge en Chrome): de hele exportmap in één keer.
4. De tool herkent elk bestand **aan de inhoud**, niet aan de naam, en toont per soort een vakje met ✔, het aantal rules of personen, en de datum van het bestand. Een onbekend bestand geeft een duidelijke foutmelding. Als de bestanden meer dan een dag na elkaar gemaakt zijn, volgt een waarschuwing.

**Waarom niet "zet de bestanden naast de tool"?** Een lokaal geopend HTML-bestand mag van de browser om veiligheidsredenen niet zelf bestanden uit zijn map lezen. Dat kan alleen met een lokale webserver, en die willen we juist niet. Voor de klant is de knop ook beter te begrijpen: je ziet precies welke bestanden je de tool geeft.

**Hoe de klant ziet dat alles lokaal blijft** (staat ook zichtbaar op het tabblad Gegevens)
- De bestanden worden alleen in het geheugen van het browsertabblad gelezen; sluit je het tabblad, dan is alles weg. Niets wordt opgeslagen, tenzij de gebruiker zelf een scenario- of instellingenbestand downloadt.
- De pagina verbiedt zichzelf elke netwerkverbinding (Content-Security-Policy `connect-src 'none'`). Dat dwingt de browser af, niet de tool.
- Zelf te controleren: wifi uit en de tool werkt gewoon; of F12 → tabblad Netwerk blijft leeg.
- Eén bestand met open broncode, met versie en controlecode (SHA-256) onderaan. De security officer kan die vergelijken met de gepubliceerde versie.

**Optioneel, later:** in Edge en Chrome de laatst gekozen exportmap onthouden (de browser vraagt per sessie toestemming), met een knop **"Opnieuw laden"** na een nieuwe export.

In de [mockup](mockups/rule-studio-mockup.html) werkt het tabblad Gegevens al echt voor de **rules-CSV** (komma of puntkomma, kolommen op naam herkend, met of zonder BOM). Data vault en personmapping worden herkend, maar nog niet ingelezen tot het formaat bekend is.

### 2.1 Invoer
| Bestand | Verplicht | Inhoud | Bron |
| --- | --- | --- | --- |
| Rules-export | ja | Naam, Categorie, Conditions, Entitlements | HelloID |
| Personen / dienstverbanden | voor simulatie | Personeelsnummer, velden die in condities voorkomen, begin- en einddatum per contract | **Data-vault-export van HelloID (JSON)**, zodat de velden al dezelfde namen hebben als in de condities; anders een HR-export. Gepseudonimiseerd of echt |
| Personmapping | nee, wel waardevol | Welk HR-veld naar welk HelloID-veld gaat | **Personmapping-export van HelloID (JSON)**; gebruikt voor F4 en om de veldkoppeling automatisch te doen |
| Werkelijke rechten | voor Afwijkingen en kalibratie | Persoon, recht | HelloID-export van toekenningen (**bestaan nog navragen**) of AD/Entra-groepsexport |
| Tweede rules-export | voor Vergelijken | als de eerste | HelloID, ander moment of andere omgeving |
| Instellingen | nee | Veldkoppeling, vertaallijst, SoD-paren, licentieprijzen, scenario's | Eerder opgeslagen JSON |

### 2.2 Veldkoppeling HR ↔ condities
Condities gebruiken HelloID-veldnamen (bijvoorbeeld `department`, `title`), de HR-export gebruikt eigen kolomnamen (`Afdeling`, `Functie`). Na het inlezen toont de tool een koppelscherm:
```
Veld in condities     Kolom in HR-export      Waarden gevonden    Waarden in rules die NIET in HR voorkomen
department            Afdeling ▼   ✔           14                  ⚠ "fianciën" (rule: Financiën basis)
title                 Functie  ▼   ✔           22                  –
daysbeforecontract    (contractdatums) ✔
```
De laatste kolom is meteen een kwaliteitscontrole: tikfouten in rules of verouderde waarden vallen direct op. De koppeling wordt in de instellingen bewaard.

### 2.3 Uitkomst per persoon en recht: drie standen
- **✔ ja**: alle voorwaarden van minstens één rule met dit recht zijn waar.
- **✘ nee**: bij elke rule met dit recht is minstens één voorwaarde zeker onwaar.
- **? onbekend**: geen rule zegt zeker ja, maar minstens één rule kon niet beoordeeld worden (onbekende operator, ontbrekend veld).

"Onbekend" wordt nooit als ja of nee geteld. Elk scherm toont het aantal apart.

### 2.4 Tijd
- **Peildatum**: standaard vandaag. Bepaalt welke contracten actief zijn en hoe tijdcondities (`daysbeforecontract`) uitvallen.
- **Tijdlijn**: voor een persoon of een scenario de komende 90 dagen. Op welke dag komt welk recht erbij of gaat het eraf?
- De precieze betekenis van de tijdcondities wordt vastgelegd na de voorbeeld-CSV en als testgevallen opgeschreven.

### 2.5 Uitleg ("Waarom?")
Bij elke uitkomst kun je doorklikken naar de rules, en per voorwaarde: de verwachte waarde, de werkelijke waarde (en bij een scenario: "was X, wordt Y") en het oordeel ✔, ✘ of ?.

### 2.6 Scenario's bewaren
Een scenario is een klein JSON-bestand: naam, peildatum, persoonswijzigingen (selectie, veld, nieuwe waarde, vanaf-datum), rulewijzigingen (rule, voorwaarde of recht toevoegen of verwijderen) en een vrije toelichting. Het is te bewaren bij het wijzigingsverzoek en later opnieuw te openen.

### 2.7 Uitvoer
| Uitvoer | Voor wie | Vorm |
| --- | --- | --- |
| Scenariorapport | HR, Manager, change-board | Eén A4 (PDF via de browser): samenvatting, plussen en minnen per recht, aandachtspunten, bijlage per persoon |
| Lijst per manager | Manager | Alleen het eigen team, in gewone taal |
| Wijzigingsbewijs | FB, change-board | Vergelijking van twee exports, met datum en controlecode van beide bestanden |
| Autorisatiematrix | Auditor, FB | Matrix + rulelijst + datum (zie doeleinde D1) |
| CSV-export | Iedereen | Elke tabel |

---

## 3. Scenario's

### Groep A – Begrijpen en uitleggen

**A1. "Waarom heeft Piet dit recht (niet)?"**
- *Wie:* FB, servicedesk (vorm B).
- *Invoer:* rules en HR-export.
- *In de tool:* zoek de persoon, kies het recht, open Waarom.
- *Uitkomst:* "Piet krijgt grp-fin-rw niet: rule *Financiën basis* vereist department = Financiën, Piet heeft *Financien* (zonder trema)."
- *Waarde:* antwoord in een minuut in plaats van rules één voor één openen; de oorzaak ligt vaak in de HR-data, en die wordt hiermee zichtbaar.
- *Let op:* de uitkomst is een simulatie. Bij twijfel controleren met de preview van HelloID voor die persoon.

**A2. Inventarisatie bij een nieuwe of overgenomen klant**
- *Wie:* Ontwerper (vorm A).
- *In de tool:* rules inlezen, kwaliteitsmeldingen bekijken, matrix per afdeling, rule-kwaliteitsrapport.
- *Uitkomst:* lijst met rules zonder voorwaarden, dubbele rules, overlap, onbekende operators, rechten die maar één keer voorkomen, waarden in rules die niet in HR bestaan, en rules die niemand raken.
- *Waarde:* in één middag een onderbouwd beeld en een adviesrapport ("van 148 rules zijn er 12 dubbel en 9 ongebruikt").

**A3. Uitleg aan de klant in een workshop**
- *Wie:* Verteller met Manager, FB en HR (vorm C).
- *In de tool:* presentatiestand; kaarten in gewone taal per afdeling; matrix; live een vraag doorrekenen ("en als iemand van mijn team ook planner wordt?").
- *Waarde:* de klant ziet het eigen rolmodel in begrijpelijke taal; de vragen worden ter plekke beantwoord.

**A4. Functiekaart voor managers**
- *Wie:* Manager, via FB.
- *In de tool:* tab Rapporten → Functiekaart; kies afdeling en functie.
- *Uitkomst:* "Een nieuwe *Planner* bij *Zorg Noord* krijgt: account, mail en Teams (M365 F3), Nedap met rol Planner, map Zorg. Vanaf 7 dagen voor de startdatum."
- *Waarde:* managers weten wat een nieuwe medewerker op dag 1 heeft; minder losse aanvragen. Bruikbaar op het intranet.

### Groep B – Wat-als

**B1. Reorganisatie: afdelingen samenvoegen of hernoemen**
- *Wie:* HR met FB (vorm B), of de Ontwerper met gepseudonimiseerde data (vorm A).
- *Invoer:* scenario "department Inkoop → Logistiek, vanaf 01-01-2027".
- *Uitkomst:* 37 personen geraakt; +grp-logistiek (37), +grp-magazijn-scanner (12, alleen magazijniers), −grp-inkoop (37), −Topdesk Inkoopaanvrager (9); 3 personen "onbekend" door een rule met een onbekende operator.
- *Vervolg:* vaak blijkt dat een recht weg zou gaan dat mensen nog nodig hebben. Dan volgt een rulewijziging (B4) vóór de reorganisatie. Het scenariorapport gaat naar HR en het change-board.
- *Waarde:* geen verrassingen op de eerste werkdag na de reorganisatie; vooraf afstemmen met managers.

**B2. Individuele wijziging: promotie of functiewissel**
- *Wie:* Manager of HR.
- *Invoer:* persoon kiezen, title Verpleegkundige → Teamleider vanaf 01-02-2027.
- *Uitkomst:* +grp-leidinggevenden, +Topdesk Aanvrager; niets eraf.
- *Waarde:* de manager weet vooraf wat er verandert, en kan aanvullende aanvragen gericht doen.

**B3. Nieuwe afdeling of functiecode invoeren in HR**
- *Wie:* HR met FB.
- *Invoer:* scenario "nieuwe department *Thuiszorg* voor 15 personen", of een nieuwe functiecode.
- *Uitkomst:* deze personen krijgen alleen de basisrechten; **geen enkele afdelingsrule raakt hen**. De tool meldt: "nieuwe waarde *Thuiszorg* komt in geen enkele rule voor".
- *Waarde:* voorkomt het klassieke probleem "nieuwe afdeling, niemand kan werken". HR weet vóór het invoeren dat IAM eerst moet worden aangepast.

**B4. Rulewijziging doorrekenen vóór het publiceren**
- *Wie:* Ontwerper of FB.
- *Invoer:* in de tool een voorwaarde aanpassen (bijvoorbeeld *Kantoor* krijgt ook `teamleider`), of de conceptexport na de wijziging in HelloID inlezen.
- *Uitkomst:* wie krijgt het erbij en wie verliest het; aantallen per recht; overlap met bestaande rules.
- *Waarde:* geen onbedoelde massawijziging na het publiceren; een onderbouwing voor het wijzigingsverzoek.
- *Let op:* HelloID heeft zelf een conceptstatus voor rules. Het advies is: wijziging als concept in HelloID, export, doorrekenen, pas dan publiceren.

**B5. Instroom: wat is er klaar op dag 1?**
- *Wie:* HR, Manager.
- *Invoer:* peildatum op de startdatum van de nieuwe medewerkers (bijvoorbeeld 01-02-2027).
- *Uitkomst:* per nieuwe medewerker de rechten op dag 1 en vanaf welke dag ze actief worden (door `daysbeforecontract`).
- *Waarde:* de manager weet wat er op dag 1 werkt; HR ziet wie geen of te weinig rechten krijgt door ontbrekende gegevens.

**B6. Uitstroom: wat vervalt wanneer?**
- *Wie:* HR, FB.
- *Invoer:* peildatum na de einddatum; tijdlijn per persoon.
- *Uitkomst:* welke rechten vervallen op welke dag; personen met meerdere contracten die rechten **behouden** via een ander contract.
- *Waarde:* geen misverstanden bij vertrek of contractwissel; aandacht voor de lastige gevallen met meerdere contracten.

**B7. Nieuw doelsysteem of nieuw recht uitrollen**
- *Wie:* Ontwerper, opdrachtgever.
- *Invoer:* een nieuwe rule in de tool ("alle Zorg-medewerkers krijgen app X").
- *Uitkomst:* aantal personen, verdeling per afdeling, en ingangsdatum per persoon; met de licentieprijs de kosten (zie D2).
- *Waarde:* goede planning en onderbouwing van het aantal licenties.

### Groep C – Vergelijken en vastleggen

**C1. Vóór en na een wijziging (wijzigingsbewijs)**
- *Wie:* FB, change-board.
- *Invoer:* twee exports.
- *Uitkomst:* rules nieuw, verwijderd of gewijzigd (per voorwaarde en recht), en met personen erbij het effect.
- *Waarde:* bewijs bij het wijzigingsverzoek; controle dat alleen het bedoelde is veranderd.

**C2. Test tegenover productie**
- *Wie:* Bouwer, FB.
- *Uitkomst:* welke rules in test anders zijn dan in productie.
- *Waarde:* geen vergeten wijzigingen bij het overzetten; geen testrules in productie.

**C3. Periodieke vastlegging**
- *Wie:* FB, auditor.
- *In de tool:* elk kwartaal de export bewaren en vergelijken met het vorige kwartaal; de autorisatiematrix maken.
- *Waarde:* een audittrail van het rolmodel zonder extra werk.

### Groep D – Afwijkingen en kalibratie

**D-a. Kalibratie: klopt de simulatie?**
- *Wie:* Bouwer of FB, één keer per klant en na grote wijzigingen.
- *Invoer:* werkelijke toekenningen met peildatum vandaag.
- *Uitkomst:* "Overeenkomst 98,7%; 16 verschillen". Elk verschil is óf een fout in de tool (wordt een testgeval), óf een echte afwijking.
- *Waarde:* vertrouwen in alle andere scenario's. Zonder kalibratie toont de tool overal "benadering".

**D-b. Schaduwbeheer: rechten die niet uit rules komen**
- *Wie:* FB (kwartaal), Ontwerper.
- *Uitkomst:* drie lijsten: handmatig, ontbreekt, in orde. Per groep met veel handmatige leden: "kandidaat voor een rule (93% heeft functie Servicedesk)".
- *Waarde:* opruimen, rules verbeteren, en de basis voor een gerichte access review (11).

### Groep E – Testen

**E1. Acceptatietest vóór livegang**
- *Wie:* Bouwer, FB.
- *In de tool:* tab Testset: de kleinste set (test)personen die elke rule minstens één keer raakt, plus de randgevallen (twee contracten, toekomstige start, afgelopen contract).
- *Uitkomst:* een testscript (CSV of Markdown): persoon, verwacht resultaat per recht, afvinken.
- *Waarde:* systematisch testen in plaats van "een paar collega's proberen".

**E2. Regressie na een wijziging**
- *Wie:* FB.
- *In de tool:* dezelfde testset opnieuw doorrekenen met de nieuwe rules; alleen de verschillen tonen.
- *Waarde:* je ziet direct of een wijziging iets onbedoelds raakt.

### Groep F – Vanuit de rule (omgekeerd analyseren)
*Idee van de gebruiker (10 december): niet vanuit de persoon of de HR-wijziging, maar vanuit één rule kijken.*

**F1. Wie vallen er in deze rule?**
- *Wie:* FB, Ontwerper, Verteller.
- *In de tool:* klik op een rule → lijst van alle personen die erin vallen op de peildatum, met afdeling, functie, contract en manager.
- *Trechter:* per voorwaarde hoeveel personen er nog over zijn:
  ```
  Alle personen met een contract        1.204
  └ contract actief (daysbeforecontract=0)   1.087
    └ department = oneOf(hr, it)               96
      └ title = oneOf(…)                       41  ← in de rule
  ```
- *Waarde:* direct zien hoe groot een rule is en welke voorwaarde het meest bepaalt. Goed uit te leggen aan een klant.

**F2. Wie vallen er uit (of in) als ik de rule aanpas?**
- *Wie:* Ontwerper, FB.
- *In de tool:* de rule-editor naast de personenlijst. Elke wijziging aan een voorwaarde (waarde toevoegen of weghalen, voorwaarde toevoegen, tijdconditie aanpassen) toont direct drie lijsten: **blijven**, **vallen eruit** en **komen erbij**, met de reden per persoon.
- *Extra:* andere rules die hetzelfde recht geven worden meegenomen. Wie uit deze rule valt maar het recht via een andere rule houdt, staat apart ("valt uit de rule, houdt het recht").
- *Waarde:* een rulewijziging is vooraf volledig doorgerekend, op persoonsniveau.

**F3. Bijna-in-de-rule (net niet)**
- *In de tool:* personen die aan **alle voorwaarden op één na** voldoen, gegroepeerd per voorwaarde die faalt.
- *Uitkomst:* "12 personen voldoen aan alles behalve `department`: hun afdeling is *HR & Facilitair* in plaats van *HR*."
- *Waarde:* dit is de snelste manier om **datafouten en vergeten waarden** te vinden. Vaak horen deze personen er wél in, en ligt de oorzaak in de HR-data of in een vergeten waarde in de rule.

**F4. Van voorwaarde terug naar het HR-systeem** (met de personmapping)
- *In de tool:* bij elke voorwaarde staat uit welk HR-veld de waarde komt: "`department` ← AFAS: *Afdeling.Omschrijving*".
- *Waarde:* HR weet precies welk veld in het eigen systeem een recht bepaalt, en kan de oorzaak van F3 daar oplossen.

### Groep G – Diagrammen (tab "Diagrammen" in de mockup)
Tekeningen in de browser met SVG: ingebouwd, geen extra software, alles lokaal.

**G1. Persoon door de rules**
- *In de tool:* drie kolommen: contract(en) → business rules → rechten. Een groene lijn betekent dat de rule klopt, oranje gestreept betekent niet te beoordelen. Rechten die via meer dan één rule binnenkomen krijgen een oranje rand en een melding: "Dubbel: ICT-beheertools (ICT beheer + ICT systeembeheer)". Beweeg je over een lijn, dan zie je de voorwaarden. Een vinkje toont ook de rules die niet van toepassing zijn.
- *Waarde:* je ziet gestapelde en dubbele rechten in één oogopslag. Dubbel is een concreet risico: wie één rule opruimt, denkt dat het recht weg is, maar de persoon houdt het via de andere rule. Iemand met twee contracten laat zien welk contract welk recht oplevert.
- *Uitbreiding:* een melding op organisatieniveau: "deze 12 rechten worden bij 340 personen dubbel toegekend", met de rule-paren erbij (komt in Rapporten).

**G2. Mapping: van HR-veld tot recht** (heeft de personmapping-JSON nodig)
- *In de tool:* vier kolommen: HR-veld → HelloID-veld → business rules → doelsysteem. Beweeg je over een blok, dan licht het hele pad op, vooruit en achteruit. HR-velden die geen enkele rule gebruikt zijn gestippeld; rules zonder voorwaarden en velden die wel in rules staan maar niet in de mapping krijgen een rode rand. Hoe dikker de lijn, hoe meer rechten.
- *Waarde:* HR ziet welk veld in het eigen systeem wat bepaalt ("als wij Afdelingscode aanpassen, raakt dat 12 rules"). De ontwerper vindt dode velden en gaten in de mapping.

**Schaal:** bij honderden rules wordt een volledige tekening onleesbaar. Daarom moet de tool kunnen filteren: op doelsysteem, op categorie, op HR-veld, en standaard alleen tonen wat van toepassing is. Exporteren gaat als SVG of PNG voor in een rapport.

---

## 4. Meer doeleinden (naast de scenario's)

| # | Doeleinde | Wat de tool doet | Voor wie | Waarde |
| --- | --- | --- | --- | --- |
| **D1** | **Autorisatiematrix als oplevering** | Matrix plus rulelijst in gewone taal als nette PDF, met datum en controlecode van de export | Auditor, FB, opdrachtgever | Veel organisaties moeten voor ISO 27001, NEN 7510 of BIO een actuele autorisatiematrix laten zien. Die komt nu rechtstreeks uit de werkelijke configuratie |
| **D2** | **Licentieprognose** | Aantal personen per licentierecht (nu en op een peildatum), keer een ingevoerde prijs | Opdrachtgever, inkoop | Onderbouwing van licentieaantallen; het effect van een rulewijziging op de kosten |
| **D3** | **Functiescheiding (SoD)** | Lijst van rechtencombinaties die niet samen mogen (zelf in te voeren). Toont rules en personen die beide krijgen, nu of na een scenario | FB, auditor, Ontwerper | Toxische combinaties vinden vóór de auditor ze vindt |
| **D4** | **HR-datakwaliteit** | Waarden in HR die in geen enkele rule voorkomen, waarden in rules die niet in HR bestaan, personen zonder rechten buiten de basis | HR, FB | Tikfouten en verouderde codes vinden; de oorzaak bij de bron oplossen |
| **D5** | **Rules opschonen** | Ongebruikte rules (0 personen), dubbele, overlappende, rules zonder voorwaarden, en een naamconventiecheck op rulenamen | FB, Ontwerper | Een kleiner, begrijpelijker rolmodel |
| **D6** | **Migratie en ontwerp** | Een gewenste matrix (Excel of CSV van de klant) naast de rules leggen; verschillen per cel | Ontwerper | Bij een overstap of herontwerp controleren of de rules doen wat de klant wil |
| **D7** | **Offerte en scoping** | Aantal rules, systemen, condities en complexiteit (onbekende operators, tijdcondities) in één overzicht | Consultant, sales | Betere inschatting van de omvang van een herontwerp of beheeropdracht |
| **D8** | **Training** | Een verzonnen organisatie (14) met opdrachten ("zorg dat de nieuwe afdeling werkt") | Nieuwe consultants, FB | Oefenen met rules zonder risico |
| **D9** | **Benchmark tussen klanten** (alleen opbouw) | Aantal rules per 100 medewerkers, aandeel handmatige rechten, aandeel rules met tijdcondities | Ontwerper, intern | Inzicht in wat "normaal" is, zonder klantdata te delen |

## 5. Gegevensbehandeling bij klanten
- De pagina draait volledig lokaal, doet geen netwerkverzoeken (Content-Security-Policy `connect-src 'none'`) en bewaart niets, tenzij je zelf een instellings- of scenariobestand downloadt.
- In vorm A alleen gepseudonimiseerde personen (05/18); de rules-export zelf bevat normaal geen persoonsgegevens, maar wel organisatie-informatie.
- Rapporten met namen alleen binnen het project; de samenvattingen zonder namen zijn breder te delen.
- Versienummer en controlecode van de pagina staan in de voettekst, zodat een security officer kan nagaan welke versie wordt gebruikt.

## 6. Wat er na de voorbeeld-CSV vastgelegd moet worden
1. Lijst met operators en hun betekenis, als testgevallen.
2. Hoe condities worden gecombineerd (EN, OF-groepen).
3. Betekenis van de tijdcondities, met voorbeelden op de tijdlijn.
4. Of condities over de persoon of over een contract gaan.
5. Vorm van de entitlements (systeem en recht) en de betekenis van Categorie.
6. Of er een export van de werkelijke toekenningen is (voor kalibratie en D-b).
