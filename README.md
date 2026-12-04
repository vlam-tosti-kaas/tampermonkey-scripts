# Tampermonkey-scripts

Kleine userscripts voor [Tampermonkey](https://www.tampermonkey.net/) die dagelijkse handelingen in de browser overnemen.

| Script | Wat het doet |
| --- | --- |
| [helloid-provisioning.user.js](helloid-provisioning.user.js) | Stuurt je na het openen van HelloID direct door naar Provisioning. |
| [ms-login-account.user.js](ms-login-account.user.js) | Kiest op de Microsoft-loginpagina automatisch een vooraf ingesteld account, per browserprofiel. |
| [snow-ui-improvements.user.js](snow-ui-improvements.user.js) | Toont in ServiceNow-lijsten de on-hold-status als gekleurd bolletje en zet een groene Open-knop (↗) naast referentievelden. |
| [snow-preview.user.js](snow-preview.user.js) | Zet in ServiceNow-lijsten een klein i-bolletje met preview achter links naar een CTASK, Change, RIA, incident of klant, en achter de Caller in incidentlijsten. Bij een klant toont het de Account Team Members met knoppen voor mail en Teams. Op formulieren toont het de requester van een change, de caller van een incident, de Description, de Specification Proposal of de Account Team Members. |

## Installatie

1. Installeer de Tampermonkey-extensie in je browser.
2. Open de raw-link van het script. Tampermonkey toont dan een installatiescherm:
   - [helloid-provisioning.user.js](https://github.com/vlam-tosti-kaas/tampermonkey-scripts/raw/main/helloid-provisioning.user.js)
   - [ms-login-account.user.js](https://github.com/vlam-tosti-kaas/tampermonkey-scripts/raw/main/ms-login-account.user.js)
   - [snow-ui-improvements.user.js](https://github.com/vlam-tosti-kaas/tampermonkey-scripts/raw/main/snow-ui-improvements.user.js)
   - [snow-preview.user.js](https://github.com/vlam-tosti-kaas/tampermonkey-scripts/raw/main/snow-preview.user.js)
3. Klik op **Installeren**.

Je kunt de code ook handmatig plakken via **Tampermonkey-dashboard → Nieuw script**.

> In Chromium-browsers (Chrome, Edge) moet je voor Tampermonkey mogelijk de **ontwikkelaarsmodus** aanzetten of **Gebruikersscripts toestaan** inschakelen in de extensie-instellingen.

### Updates

Elk script heeft een `@updateURL` en `@downloadURL` die naar de `main`-branch op GitHub wijzen. Tampermonkey zoekt daar periodiek naar updates en installeert een nieuwe versie als het `@version`-nummer hoger is dan de geïnstalleerde versie. Handmatig controleren kan via **Tampermonkey-dashboard → Op updates controleren**.

Heb je een script handmatig geplakt en daarna lokaal aangepast, dan overschrijft een update je wijzigingen.

## Bijdragen

Verhoog bij elke wijziging aan een script het `@version`-nummer in de header (bijvoorbeeld `0.1` → `0.2`). Zonder ophoging krijgen gebruikers de wijziging niet via de automatische update.

---

## HelloID: na login direct naar Provisioning

**Bestand:** `helloid-provisioning.user.js`
**Draait op:** `https://*.helloid.com/app*`

Open je een HelloID-omgeving, dan stuurt het script je meteen door naar `/provisioning`.

**Werking**

- Het script draait bij `document-start`, dus voordat de pagina is geladen.
- Het stuurt alleen de **eerste keer per tabblad** door. Daarna zet het de vlag `helloid_doorgestuurd` in `sessionStorage`, zodat je binnen dat tabblad gewoon naar andere onderdelen van HelloID kunt.
- Een nieuw tabblad begint met een lege `sessionStorage` en wordt dus opnieuw doorgestuurd.
- Het gebruikt `location.replace`, zodat de oorspronkelijke pagina niet in je geschiedenis komt en de terugknop niet terugspringt.

**Instellingen:** geen.

---

## Microsoft login: standaardaccount per profiel

**Bestand:** `ms-login-account.user.js`
**Draait op:** alle sites (`*://*/*`); het automatisch klikken gebeurt alleen op `login.microsoftonline.com`.

Werk je met meerdere Microsoft-accounts (bijvoorbeeld per klant of per browserprofiel), dan klikt dit script op de accountkiezer automatisch het account aan dat je voor dat profiel hebt gekozen.

**Werking**

- Op `login.microsoftonline.com` zoekt het script de tegel van het gekozen account, eerst via `data-test-id` en anders op de tekst in de tegel. Vindt het die, dan klikt het erop.
- Het script blijft 10 seconden kijken of de accountlijst nog verschijnt (`MutationObserver`) en klikt per paginalading maximaal één keer.
- Het draait alleen in het hoofdvenster, niet in iframes.
- De instellingen staan in de opslag van Tampermonkey (`GM_setValue`). Elk browserprofiel heeft zijn eigen Tampermonkey en dus zijn eigen keuze.

**Menu**

Het menu zit onder het Tampermonkey-icoon en werkt op elke site:

| Menu-item | Functie |
| --- | --- |
| `✔ account@domein.nl` | Kies dit account als standaard. Het vinkje toont de huidige keuze. |
| Geen automatische keuze | Zet het automatisch klikken uit voor dit profiel. |
| ⏭ Volgende login: zelf kiezen | Slaat de automatische keuze één keer over. De vlag gaat daarna vanzelf weer uit. |
| ➕ Account toevoegen… | Voeg een e-mailadres toe aan de lijst. |
| ➖ Account verwijderen… | Verwijder een account uit de lijst via het nummer. Was dit de gekozen standaard, dan wordt de keuze leeggemaakt. |

**Instellingen**

Bovenin het script staat:

```js
const STANDAARD_ACCOUNT = 'account1@werkgever.nl';
```

Dit account wordt gebruikt zolang je in een profiel nog niets hebt gekozen, en komt bij de eerste keer in de accountlijst. Pas het aan naar je eigen account, of zet het op `''` als je standaard geen automatische keuze wilt.

**Opgeslagen waarden**

| Sleutel | Inhoud |
| --- | --- |
| `accounts` | Lijst met e-mailadressen in het menu. |
| `standaardAccount` | Het gekozen account (`''` = geen automatische keuze). |
| `eenmaligOverslaan` | `true` als de volgende login handmatig moet. |

**Rechten (`@grant`):** `GM_getValue`, `GM_setValue`, `GM_registerMenuCommand`, `GM_unregisterMenuCommand`.

---

## ServiceNow UI Improvements

**Bestand:** `snow-ui-improvements.user.js`
**Draait op:** `https://*.service-now.com/*`

Het script bevat twee verbeteringen voor ServiceNow. Ze worden opnieuw toegepast zodra de pagina verandert (`MutationObserver`), dus ook op inhoud die later wordt geladen. Wil je het script tot één omgeving beperken, pas dan `@match` aan.

### On-hold-bolletjes in lijsten

In tabellen met een kolom **On hold** vervangt het script de waarden door een gekleurd bolletje met tekst:

| Waarde | Weergave |
| --- | --- |
| `true` | Rood bolletje, `On hold` |
| `false` | Groen bolletje, `Open` |

Andere waarden blijven ongewijzigd.

**Instellingen (`ONHOLD`)**

| Instelling | Betekenis |
| --- | --- |
| `columnName` | Kolomkop waarop wordt gezocht (hoofdletterongevoelig). |
| `trueColor` / `falseColor` | CSS-kleur van het bolletje. |
| `trueLabel` / `falseLabel` | Tekst naast het bolletje. |
| `bgSelector` | Selector waarmee het script herkent dat een cel al een bolletje heeft. |

### Open-knop naast referentievelden

Naast de (i)-knop van de ingestelde referentievelden komt een groene knop **↗** (Open record), waarmee je het gekoppelde record direct opent. De knop heeft dezelfde vorm als de (i)-knop van ServiceNow; de groene kleur laat zien dat hij door het script is toegevoegd.

- De link bevat het actuele record, zodat Ctrl-klik, middelklik en het rechtermuismenu ook werken.
- Het script leest de `sys_id` uit het veld op de pagina en anders via `g_form`. Daarvoor is `unsafeWindow` nodig.
- Is het veld leeg, dan doet een gewone klik op de knop niets.

**Instellingen (`OPEN_RECORD`)**

| Instelling | Betekenis |
| --- | --- |
| `fields` | Velden die een knop krijgen: de `data-ref` van de (i)-knop. Zie de standaardvelden hieronder. |
| `buttonText` | Teken op de knop (standaard `↗`). |
| `buttonColor` | CSS-kleur van de knop (standaard groen). |
| `openInNewTab` | `true` opent bij een gewone klik een nieuw tabblad, `false` (standaard) hetzelfde venster. |

**Standaardvelden**

| Formulier | Veld (`data-ref`) | Opent |
| --- | --- | --- |
| Change task | `change_task.change_request` | Change |
| Change task | `change_task.change_request.u_ria_number` | RIA |
| Change | `change_request.u_ria_number` | RIA |
| Change | `change_request.u_case_number` | Case |
| Change | `change_request.company` | Company |
| Change | `change_request.requested_by` | Gebruiker (aanvrager) |
| RIA | `u_ria.u_change_number` | Change |

**Rechten (`@grant`):** `unsafeWindow`.

---

## ServiceNow Preview

**Bestand:** `snow-preview.user.js`
**Draait op:** `https://*.service-now.com/*`

In lijsten komt achter links naar een CTASK, Change, RIA, incident of klant een klein **i-bolletje**. Daarmee lees je de belangrijkste inhoud zonder het item te openen.

| Item | Tabel | Toont |
| --- | --- | --- |
| CTASK | `change_task` | On hold explanation (indien gevuld) en de laatste 5 activities |
| Change | `change_request` | Requested by met e-mailadres, On hold explanation (indien gevuld) en Description |
| Incident | `incident` | Caller met e-mailadres en Description |
| RIA | `u_ria` | Specification Proposal |
| Klant | `core_company` / `customer_account` | Account Team Members (zie hieronder) |
| Caller (alleen de kolom Caller in incidentlijsten) | `sys_user` | Naam, e-mailadres, telefoon en mobiel, met een knop **✉ Mail** (onderwerp: het incident in dezelfde rij) |

### Klant: Account Team Members

Achter de klantnaam toont de preview alle teamleden uit het tabblad **Account Team Members** (tabel `sn_customerservice_team_member`). De **Service Manager** staat bovenaan; de rest is gesorteerd op rol.

Per teamlid zie je:

- rol en naam;
- e-mailadres, telefoon en mobiel (uit het gebruikersrecord, als die gevuld zijn); telefoonnummers zijn klikbaar (`tel:`);
- de notitie bij het teamlid (vaak een telefoonnummer of toelichting);
- knoppen, als het teamlid een e-mailadres heeft:

| Knop | Doet |
| --- | --- |
| ✉ Mail | Opent een nieuwe mail. De body begint met `Hoi [voornaam],`. |
| 💬 Teams-chat | Opent een Teams-chat met dit teamlid (nieuw tabblad, daarna de vraag om Teams te openen). |
| 🔗 Kopieer link | Kopieert de URL van de change naar je klembord. |

Staat er in dezelfde rij een **change**, dan vult het script die in:

- onderwerp van de mail en tekst in de Teams-chat: `CHG0012345 - Klantnaam - Short description`;
- de knop **Kopieer link** verschijnt alleen als er een change in de rij staat.

Het bericht wordt niet automatisch verstuurd. De e-mail en de telefoonnummers haalt het script apart op uit `sys_user`, omdat dot-walken vanaf de teamledentabel geen gegevens oplevert.

### Formulieren

Op formulieren komt een oranje (i)-knop, in dezelfde stijl als die van ServiceNow, achteraan in de regel van een aantal referentievelden, dus ook na de groene Open-knop (↗) van [ServiceNow UI Improvements](#servicenow-ui-improvements):

| Formulier | Naast veld | Toont |
| --- | --- | --- |
| Change | Requested by | Requester van deze change |
| CTASK | Change request | Requester en Description van de change |
| RIA | Change number | Requester en Description van de change |
| Change | RIA number | Specification Proposal van de RIA |
| CTASK | RIA number | Specification Proposal van de RIA |
| Change | Company | Account Team Members van de klant |
| RIA | Company (Change number → Company) | Account Team Members van de klant |
| CTASK | Company (extra regel onder Assigned to, zie hieronder) | Account Team Members van de klant |
| Incident | Caller | Contactgegevens van de caller |
| Incident | Company | Account Team Members van de klant |

Een CTASK heeft geen Company-veld. Het script voegt daarom onder **Assigned to** een alleen-lezen regel **Company** toe, met de klant van de change. Die regel is alleen weergave en wordt niet opgeslagen. De plek en het label stel je in met `ctaskCompany`.

Het requester-blok staat bovenaan en toont naam, e-mailadres, telefoon en mobiel, met een knop **✉ Mail**: een nieuwe mail met onderwerp `CHG0012345 - Short description` en een body die begint met `Hoi [voornaam],`. Er is geen Teams- of Kopieer-link-knop, omdat requesters extern zijn en niet bij deze omgeving kunnen.

Het caller-blok op een incident werkt hetzelfde, met onderwerp `INC0012345 - Short description`.

De Account Team Members op een formulier werken zoals [bij de klant in een lijst](#klant-account-team-members), met de change van het formulier in het onderwerp. Op een incident is dat het incident: onderwerp `INC0012345 - Klantnaam - Short description`, en **Kopieer link** kopieert de link naar het incident.

Is het veld leeg, dan toont het paneel *Geen change gekoppeld*, *Geen RIA gekoppeld*, *Geen klant gekoppeld* of *Geen caller gekoppeld*.

**Werking**

- Het script haalt de gegevens pas op als je op het bolletje klikt, via de REST Table API met je eigen sessie en rechten. Het leest alleen en slaat niets op.
- Het paneel sluit met ✕, Esc of een klik ernaast.
- Van HTML blijft alleen eenvoudige opmaak over, zoals koppen, lijsten en tabellen. Scripts, afbeeldingen en links vervallen.
- Activities zijn de comments en work notes. Veldwijzigingen staan er niet bij.
- Het script is gemaakt voor lijsten en formulieren in de klassieke UI, niet voor Workspaces.

**Instellingen (`PREVIEW`)**

| Instelling | Betekenis |
| --- | --- |
| `buttonText` | Teken in het bolletje. Houd het bij één teken. |
| `maxActivities` | Aantal activities dat wordt getoond. |
| `panelWidth` | Maximale breedte van het paneel in pixels. |
| `buttonColor` | CSS-kleur van het bolletje. |
| `tables` | Per tabel de velden die worden getoond. Gekoppelde velden kunnen met een punt (`requested_by.email`). Het `type` is `inline` (label en waarde op één regel), `text`, `html`, `journal` (notities) of `onhold` (alleen als het veld gevuld is). |
| `accountTeam.linkTables` | Tabellen waarvan links een klantpreview krijgen. |
| `accountTeam.table` / `accountField` | Tabel met de teamleden en het veld dat naar de klant verwijst. |
| `accountTeam.firstRole` | Rol die bovenaan staat (standaard `Service Manager`). |
| `accountTeam.maxMembers` | Maximaal aantal teamleden dat wordt opgehaald. |
| `listPersons` | Gebruikerskolommen in lijsten die een bolletje krijgen, op `glide_field` van de kolomkop (bijv. `incident.caller_id`). `label` is de kop in het paneel, `table` de tabel van het record in dezelfde rij dat het onderwerp van de mail levert. |
| `formFields` | Formuliervelden die een bolletje krijgen, op `data-ref` van de (i)-knop. `show` is `requester`, `caller` (deze gebruiker), `ria` (Specification Proposal) of `team` (Account Team Members). `change` geeft aan waar de change vandaan komt: `record` (het formulier zelf), `self` (dit veld) of de `data-ref` van een ander veld. `table` is bij `team` de tabel van dat record als het geen change is (bijv. `incident`). `description: true` toont ook de Description. |
| `ctaskCompany` | Extra Company-regel op de CTASK: `after` (veld waaronder de regel komt), `changeRef` (veld met de change) en `label`. |

De tabel `u_ria`, het veld `u_specification_proposal` en het notitieveld `u_notes` van teamleden zijn omgevingsspecifiek. De klantpreview vereist de CSM-module (Customer Service Management).

**Rechten (`@grant`):** `unsafeWindow`.
