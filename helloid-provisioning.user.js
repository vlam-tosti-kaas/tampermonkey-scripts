// ==UserScript==
// @name         HelloID: na login direct naar Provisioning
// @namespace    https://github.com/vlam-tosti-kaas/tampermonkey-scripts
// @version      0.1
// @description  Stuurt je na het openen van HelloID direct door naar Provisioning (eenmalig per tabblad).
// @author       vlam-tosti-kaas
// @updateURL    https://raw.githubusercontent.com/vlam-tosti-kaas/tampermonkey-scripts/main/helloid-provisioning.user.js
// @downloadURL  https://raw.githubusercontent.com/vlam-tosti-kaas/tampermonkey-scripts/main/helloid-provisioning.user.js
// @match        https://*.helloid.com/app*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  // Alleen de eerste keer per tabblad doorsturen
  if (sessionStorage.getItem('helloid_doorgestuurd') === '1') return;

  sessionStorage.setItem('helloid_doorgestuurd', '1');
  location.replace('/provisioning');
})();