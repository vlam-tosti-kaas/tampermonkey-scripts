// ==UserScript==
// @name         ServiceNow UI Improvements
// @namespace    https://github.com/vlam-tosti-kaas/tampermonkey-scripts
// @version      0.3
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
    buttonText: 'Open',
    openInNewTab: false
  };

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
    a.className = 'btn btn-default';
    a.href = '#';
    a.textContent = OPEN_RECORD.buttonText;
    a.title = 'Open Record';
    a.style.marginInlineStart = '4px';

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

  run();
  new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
})();