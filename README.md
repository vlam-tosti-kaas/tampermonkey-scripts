# Tampermonkey-scripts

Kleine userscripts voor [Tampermonkey](https://www.tampermonkey.net/) die dagelijkse handelingen in de browser overnemen.

| Script | Wat het doet |
| --- | --- |
| [helloid-provisioning.user.js](helloid-provisioning.user.js) | Stuurt je na het openen van HelloID direct door naar Provisioning. |
| [ms-login-account.user.js](ms-login-account.user.js) | Kiest op de Microsoft-loginpagina automatisch een vooraf ingesteld account, per browserprofiel. |

## Installatie

1. Installeer de Tampermonkey-extensie in je browser.
2. Open de raw-link van het script. Tampermonkey toont dan een installatiescherm:
   - [helloid-provisioning.user.js](https://github.com/vlam-tosti-kaas/tampermonkey-scripts/raw/main/helloid-provisioning.user.js)
   - [ms-login-account.user.js](https://github.com/vlam-tosti-kaas/tampermonkey-scripts/raw/main/ms-login-account.user.js)
3. Klik op **Installeren**.

Je kunt de code ook handmatig plakken via **Tampermonkey-dashboard → Nieuw script**.

### Updates

Elk script heeft een `@updateURL` en `@downloadURL` die naar de `main`-branch op GitHub wijzen. Tampermonkey zoekt daar periodiek naar updates en installeert een nieuwe versie als het `@version`-nummer hoger is dan de geïnstalleerde versie. Handmatig controleren kan via **Tampermonkey-dashboard → Op updates controleren**.

Heb je een script handmatig geplakt en daarna lokaal aangepast, dan overschrijft een update je wijzigingen.

## Bijdragen

Verhoog bij elke wijziging aan een script het `@version`-nummer in de header (bijvoorbeeld `0.1` → `0.2`). Zonder ophoging krijgen gebruikers de wijziging niet via de automatische update.

> In Chromium-browsers (Chrome, Edge) moet je voor Tampermonkey mogelijk de **ontwikkelaarsmodus** aanzetten of **Gebruikersscripts toestaan** inschakelen in de extensie-instellingen.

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
