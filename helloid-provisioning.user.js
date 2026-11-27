// ==UserScript==
// @name         HelloID: na login direct naar Provisioning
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