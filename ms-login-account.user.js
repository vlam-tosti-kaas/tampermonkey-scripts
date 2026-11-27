// ==UserScript==
// @name         Microsoft login: standaardaccount per profiel
// @namespace    https://github.com/vlam-tosti-kaas/tampermonkey-scripts
// @version      0.1
// @description  Kiest op de Microsoft-loginpagina automatisch het ingestelde account, per browserprofiel.
// @author       vlam-tosti-kaas
// @updateURL    https://raw.githubusercontent.com/vlam-tosti-kaas/tampermonkey-scripts/main/ms-login-account.user.js
// @downloadURL  https://raw.githubusercontent.com/vlam-tosti-kaas/tampermonkey-scripts/main/ms-login-account.user.js
// @match        *://*/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// ==/UserScript==

(function () {
  // Alleen in het hoofdvenster draaien, niet in iframes (voorkomt dubbele menu's)
  if (window.top !== window.self) return;

  // Wordt gebruikt zolang je in dit profiel nog niets hebt gekozen.
  // Laat leeg ('') als je standaard géén automatische keuze wilt.
  const STANDAARD_ACCOUNT = 'account1@werkgever.nl';

  const IS_MS_LOGIN = location.hostname === 'login.microsoftonline.com';
  let menuIds = [];
  let geklikt = false;

  // ---------- Opslag ----------
  function getAccounts() {
    const opgeslagen = GM_getValue('accounts', null);
    if (opgeslagen === null) {
      const start = STANDAARD_ACCOUNT ? [STANDAARD_ACCOUNT] : [];
      GM_setValue('accounts', start);
      return start;
    }
    return opgeslagen;
  }

  function getGekozen() {
    return GM_getValue('standaardAccount', STANDAARD_ACCOUNT);
  }

  // ---------- Menu ----------
  function bouwMenu() {
    menuIds.forEach(id => GM_unregisterMenuCommand(id));
    menuIds = [];

    const huidig = getGekozen();
    const overslaan = GM_getValue('eenmaligOverslaan', false);

    getAccounts().forEach(acc => {
      menuIds.push(GM_registerMenuCommand(
        (huidig === acc ? '✔ ' : '   ') + acc,
        () => kies(acc)
      ));
    });

    menuIds.push(GM_registerMenuCommand(
      (huidig === '' ? '✔ ' : '   ') + 'Geen automatische keuze',
      () => kies('')
    ));

    menuIds.push(GM_registerMenuCommand(
      (overslaan ? '✔ ' : '   ') + '⏭ Volgende login: zelf kiezen',
      () => {
        GM_setValue('eenmaligOverslaan', !GM_getValue('eenmaligOverslaan', false));
        bouwMenu();
      }
    ));

    menuIds.push(GM_registerMenuCommand('➕ Account toevoegen…', () => {
      const nieuw = (prompt('E-mailadres van het account:') || '').trim().toLowerCase();
      if (!nieuw) return;
      const lijst = getAccounts();
      if (!lijst.includes(nieuw)) {
        lijst.push(nieuw);
        GM_setValue('accounts', lijst);
      }
      bouwMenu();
    }));

    menuIds.push(GM_registerMenuCommand('➖ Account verwijderen…', () => {
      const lijst = getAccounts();
      if (!lijst.length) return;
      const keuze = prompt(
        'Welk account verwijderen? Typ het nummer:\n' +
        lijst.map((a, i) => `${i + 1}. ${a}`).join('\n')
      );
      const index = parseInt(keuze, 10) - 1;
      if (isNaN(index) || !lijst[index]) return;
      const weg = lijst.splice(index, 1)[0];
      GM_setValue('accounts', lijst);
      if (getGekozen() === weg) GM_setValue('standaardAccount', '');
      bouwMenu();
    }));
  }

  function kies(acc) {
    GM_setValue('standaardAccount', acc);
    bouwMenu();
    if (IS_MS_LOGIN) kiesAccount();
  }

  bouwMenu();

  // ---------- Automatisch klikken (alleen op de Microsoft-loginpagina) ----------
  if (!IS_MS_LOGIN) return;

  function kiesAccount() {
    const gekozen = getGekozen();
    if (geklikt || !gekozen) return;

    let tegel = document.querySelector(`[data-test-id="${gekozen}"]`);
    if (!tegel) {
      tegel = [...document.querySelectorAll('#tilesHolder .table, .tile-container .table')]
        .find(el => el.textContent.toLowerCase().includes(gekozen.toLowerCase()));
    }
    if (!tegel) return;

    geklikt = true;

    // Eenmalig overslaan? Dan niet klikken en de vlag weer uitzetten.
    if (GM_getValue('eenmaligOverslaan', false)) {
      GM_setValue('eenmaligOverslaan', false);
      return;
    }

    tegel.click();
  }

  const observer = new MutationObserver(kiesAccount);
  observer.observe(document.body, { childList: true, subtree: true });
  kiesAccount();
  setTimeout(() => observer.disconnect(), 10000);
})();