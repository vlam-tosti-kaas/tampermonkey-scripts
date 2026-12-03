// ==UserScript==
// @name         ServiceNow UI Improvements
// @namespace    https://github.com/vlam-tosti-kaas/tampermonkey-scripts
// @version      0.4
// @description  On-hold bolletjes in lijsten + Open-record knop naast referentievelden
// @author       vlam-tosti-kaas
// @updateURL    https://raw.githubusercontent.com/vlam-tosti-kaas/tampermonkey-scripts/main/snow-ui-improvements.user.js
// @downloadURL  https://raw.githubusercontent.com/vlam-tosti-kaas/tampermonkey-scripts/main/snow-ui-improvements.user.js
// @match        https://*.service-now.com/*
// @grant        unsafeWindow
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  /* ============================================================
     1. On hold als gekleurd bolletje in lijsten
     ============================================================ */
  const ONHOLD = {
    columnName: 'On hold',
    trueColor:  'Red',        // on hold
    falseColor: 'LimeGreen',  // kan verder
    trueLabel:  'On hold',
    falseLabel: 'Open',
    bgSelector: '.list2_cell_background'
  };

  function makeDot(color, label) {
    const el = document.createElement('div');
    el.className = 'list2_cell_background';
    el.style.backgroundColor = color;

    const frag = document.createDocumentFragment();
    frag.appendChild(el);
    frag.appendChild(document.createTextNode(label));
    return frag;
  }

  function processOnHoldTable(table) {
    let index = -1;
    table.querySelectorAll('th').forEach((th, i) => {
      if (th.textContent.trim().toLowerCase() === ONHOLD.columnName.toLowerCase()) index = i;
    });
    if (index < 0) return;

    table.querySelectorAll('tbody tr').forEach(row => {
      const cell = row.children[index];
      if (!cell || cell.querySelector(ONHOLD.bgSelector)) return;
      const value = cell.textContent.trim().toLowerCase();
      if (value !== 'true' && value !== 'false') return;

      const isOnHold = value === 'true';
      cell.textContent = '';
      cell.appendChild(makeDot(
        isOnHold ? ONHOLD.trueColor : ONHOLD.falseColor,
        isOnHold ? ONHOLD.trueLabel : ONHOLD.falseLabel
      ));
    });
  }

  function onHoldDots() {
    document.querySelectorAll('table').forEach(processOnHoldTable);
  }

  /* ============================================================
     2. Open-record knop naast referentievelden
     ============================================================ */
  const OPEN_RECORD = {
    fields: [   // data-ref van de (i)-knop
      'change_task.change_request',
      'change_task.change_request.u_ria_number',
      'change_request.u_ria_number',
      'change_request.u_case_number',
      'change_request.company',
      'change_request.requested_by',
      'u_ria.u_change_number'
    ],
    buttonText: '↗',
    buttonColor: '#2e9e44',   // groen: duidelijk anders dan de (blauwe) knoppen van ServiceNow
    openInNewTab: false
  };

  const OPEN_BUTTON_CLASS = 'tm-open-record-btn';
  const ADDONS_CLASS = 'tm-snow-addons';

  const SYS_ID = /^[0-9a-f]{32}$/i;

  function getSysId(ref, table) {
    const el = document.getElementById(ref) || document.getElementsByName(ref)[0];
    if (el && SYS_ID.test(el.value || '')) return el.value;

    try {
      const gf = unsafeWindow.g_form;
      if (gf) {
        const name = ref.startsWith(table + '.') ? ref.slice(table.length + 1) : ref;
        const v = gf.getValue(name);
        if (SYS_ID.test(v || '')) return v;
      }
    } catch (e) { /* negeren */ }
    return '';
  }

  function addOpenButton(infoBtn) {
    if (infoBtn.dataset.tmOpenAdded) return;
    const ref = infoBtn.getAttribute('data-ref');
    const form = infoBtn.getAttribute('data-form');
    const table = infoBtn.getAttribute('data-table');
    if (!OPEN_RECORD.fields.includes(ref) || !form) return;

    const a = document.createElement('a');
    // Zelfde vorm als de (i)-knop van ServiceNow, maar groen
    a.className = 'btn btn-default btn-ref ' + OPEN_BUTTON_CLASS;
    a.href = '#';
    a.textContent = OPEN_RECORD.buttonText;
    a.title = 'Open record';
    a.setAttribute('aria-label', 'Open record');

    // Zet de echte URL klaar, zodat Ctrl-klik, middelklik en rechtermuisknop werken
    function updateHref() {
      const id = getSysId(ref, table);
      a.href = id ? '/' + form + '?sys_id=' + id + '&sysparm_view=' : '#';
      return id;
    }
    ['mouseenter', 'focus', 'mousedown', 'contextmenu'].forEach(evt =>
      a.addEventListener(evt, updateHref));
    updateHref();

    a.addEventListener('click', function (ev) {
      const id = updateHref();
      if (!id) { ev.preventDefault(); return; }          // veld is leeg

      // Ctrl/Cmd/Shift-klik of niet-linkse knop: browser regelt het zelf
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0) return;

      ev.preventDefault();
      if (OPEN_RECORD.openInNewTab) window.open(a.href, '_blank');
      else window.location.href = a.href;
    });

    infoBtn.parentElement.insertAdjacentElement('afterend', a);
    // Knoppenkolom als flex-rij met vaste tussenruimte (zelfde class als in snow-preview)
    infoBtn.parentElement.parentElement.classList.add(ADDONS_CLASS);
    infoBtn.dataset.tmOpenAdded = '1';
  }

  function openRecordButtons() {
    document.querySelectorAll('button[data-type="reference_popup"][data-ref]').forEach(addOpenButton);
  }

  /* ============================================================
     Alles samen uitvoeren
     ============================================================ */
  function run() {
    onHoldDots();
    openRecordButtons();
  }

  const style = document.createElement('style');
  style.textContent = `
    /* Knoppenkolom: flex met vaste tussenruimte, zodat alle knoppen even ver uit elkaar staan.
       Dezelfde regels staan in snow-preview, zodat het met één of beide scripts klopt. */
    .${ADDONS_CLASS} { display: flex !important; flex-wrap: nowrap !important; align-items: center; gap: 4px; }
    .${ADDONS_CLASS} > * { margin: 0 !important; float: none !important; }
    .${OPEN_BUTTON_CLASS} { color: ${OPEN_RECORD.buttonColor} !important;
      border-color: ${OPEN_RECORD.buttonColor} !important; font-weight: bold; text-decoration: none !important; }
    .${OPEN_BUTTON_CLASS}:hover, .${OPEN_BUTTON_CLASS}:focus-visible { color: #fff !important;
      background: ${OPEN_RECORD.buttonColor} !important; }
  `;
  document.head.appendChild(style);

  run();
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
})();