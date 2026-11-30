// ==UserScript==
// @name         ServiceNow Preview
// @namespace    https://github.com/vlam-tosti-kaas/tampermonkey-scripts
// @version      0.1
// @description  Preview-knop achter links naar een CTASK, Change, RIA of incident in lijsten
// @author       vlam-tosti-kaas
// @updateURL    https://raw.githubusercontent.com/vlam-tosti-kaas/tampermonkey-scripts/main/snow-preview.user.js
// @downloadURL  https://raw.githubusercontent.com/vlam-tosti-kaas/tampermonkey-scripts/main/snow-preview.user.js
// @match        https://*.service-now.com/*
// @grant        unsafeWindow
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  /* ============================================================
     Instellingen
     ============================================================ */
  const PREVIEW = {
    buttonText: 'i',
    maxActivities: 5,
    panelWidth: 560,
    buttonColor: '#c2600a',   // donkeroranje, zichtbaar op een lichte en donkere achtergrond
    // Per tabel: welke velden de preview toont, in deze volgorde.
    // type: 'inline' | 'text' | 'html' | 'journal' | 'onhold'
    tables: {
      change_task: [
        { field: 'on_hold_reason', label: 'On hold explanation', type: 'onhold' },
        { field: 'comments_and_work_notes', label: 'Laatste activities', type: 'journal' }
      ],
      change_request: [
        { field: 'requested_by', label: 'Requested by', type: 'inline' },
        { field: 'requested_by.email', label: 'E-mail', type: 'inline' },
        { field: 'on_hold_reason', label: 'On hold explanation', type: 'onhold' },
        { field: 'description', label: 'Description', type: 'text' }
      ],
      incident: [
        { field: 'caller_id', label: 'Caller', type: 'inline' },
        { field: 'caller_id.email', label: 'E-mail', type: 'inline' },
        { field: 'description', label: 'Description', type: 'text' }
      ],
      u_ria: [
        { field: 'u_specification_proposal', label: 'Specification Proposal', type: 'html' }
      ]
    }
  };

  const BUTTON_CLASS = 'tm-snow-preview-btn';
  const PANEL_CLASS = 'tm-snow-preview-panel';

  const LINK = new RegExp(
    '(?:^|[/=])(' + Object.keys(PREVIEW.tables).join('|') + ')\\.do\\?(?:[^#]*&)?sys_id=([0-9a-f]{32})', 'i');

  // Kopregel van een notitie: "datum tijd - naam (soort)"
  const JOURNAL_HEADER =
    /^(\d{2,4}[-\/.]\d{2}[-\/.]\d{2,4} \d{2}:\d{2}(?::\d{2})?(?: [AP]M)?)\s+-\s+(.+?)\s*\(([^()\r\n]{1,40})\)[ \t]*$/gm;

  // Alleen deze HTML-elementen blijven behouden, zonder attributen
  const ALLOWED_TAGS = new Set([
    'P', 'BR', 'DIV', 'HR', 'UL', 'OL', 'LI', 'B', 'STRONG', 'I', 'EM', 'U', 'PRE', 'CODE', 'BLOCKQUOTE',
    'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TH', 'TD'
  ]);

  // Van deze elementen vervalt ook de inhoud
  const DROPPED_TAGS = new Set([
    'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'TEMPLATE', 'NOSCRIPT', 'SVG', 'MATH', 'IMG', 'VIDEO', 'AUDIO'
  ]);

  /* ============================================================
     Hulpfuncties voor opmaak
     ============================================================ */
  function createElement(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function appendSafe(source, target) {
    source.childNodes.forEach(node => {
      if (node.nodeType === Node.TEXT_NODE) {
        target.appendChild(document.createTextNode(node.nodeValue));
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;

      const tag = node.tagName.toUpperCase();
      if (DROPPED_TAGS.has(tag)) return;

      let next = target;                                 // onbekend element: alleen de inhoud overnemen
      if (ALLOWED_TAGS.has(tag)) next = target.appendChild(document.createElement(tag));
      appendSafe(node, next);
    });
  }

  function parseHtml(html) {
    return new DOMParser().parseFromString(html, 'text/html').body;
  }

  function renderText(text) {
    return createElement('div', 'tm-snow-preview-text', text.trim());
  }

  function renderHtml(html) {
    if (!/<[a-z][^>]*>/i.test(html)) return renderText(html);
    const el = createElement('div', 'tm-snow-preview-html');
    appendSafe(parseHtml(html), el);
    return el;
  }

  // Notities kunnen HTML bevatten tussen [code] en [/code]; die wordt platte tekst
  function cleanNote(text) {
    return text.replace(/\[code\]([\s\S]*?)\[\/code\]/gi, (match, html) =>
      parseHtml(html.replace(/<br\s*\/?>|<\/(?:p|div|li|tr)>/gi, '$&\n')).textContent).trim();
  }

  function renderJournal(text) {
    const matches = [...text.matchAll(JOURNAL_HEADER)];
    if (!matches.length) return renderText(cleanNote(text));   // onbekend formaat: ruwe tekst

    const el = createElement('div');
    matches.slice(0, PREVIEW.maxActivities).forEach((m, i) => {
      const end = matches[i + 1] ? matches[i + 1].index : text.length;
      const entry = createElement('div', 'tm-snow-preview-entry');
      entry.appendChild(createElement('div', 'tm-snow-preview-meta', m[1] + ' · ' + m[2] + ' · ' + m[3]));
      entry.appendChild(renderText(cleanNote(text.slice(m.index + m[0].length, end))));
      el.appendChild(entry);
    });
    return el;
  }

  function renderSection(section, record) {
    const value = record[section.field];
    const text = String(value === undefined || value === null ? '' : value);
    if (section.type === 'onhold' && !text.trim()) return null;

    if (section.type === 'inline') {
      const line = createElement('div', 'tm-snow-preview-inline');
      line.appendChild(createElement('strong', '', section.label + ': '));
      const shown = value === undefined ? 'Niet beschikbaar' : text.trim() || 'Leeg';
      line.appendChild(createElement('span', '', shown));
      return line;
    }

    const el = createElement('div', 'tm-snow-preview-section');
    el.appendChild(createElement('div', 'tm-snow-preview-label', section.label));

    if (value === undefined) {
      el.appendChild(createElement('div', 'tm-snow-preview-meta', 'Niet beschikbaar'));
    } else if (!text.trim()) {
      el.appendChild(createElement('div', 'tm-snow-preview-meta', 'Leeg'));
    } else if (section.type === 'html') {
      el.appendChild(renderHtml(text));
    } else if (section.type === 'journal') {
      el.appendChild(renderJournal(text));
    } else {
      if (section.type === 'onhold' && record.on_hold === 'false') {
        el.appendChild(createElement('div', 'tm-snow-preview-meta', 'Staat niet meer on hold'));
      }
      el.appendChild(renderText(text));
    }
    return el;
  }

  /* ============================================================
     Gegevens ophalen (alleen lezen)
     ============================================================ */
  async function fetchRecord(table, sysId, signal) {
    const sections = PREVIEW.tables[table];
    const fields = new Set(sections.map(s => s.field));
    if (sections.some(s => s.type === 'onhold')) fields.add('on_hold');

    const url = '/api/now/table/' + table + '/' + sysId +
      '?sysparm_display_value=true&sysparm_exclude_reference_link=true&sysparm_fields=' + [...fields].join(',');

    const response = await fetch(url, {
      credentials: 'same-origin',
      headers: { Accept: 'application/json', 'X-UserToken': unsafeWindow.g_ck || '' },
      signal
    });

    if (response.status === 401 || response.status === 403) throw new Error('Geen toegang (' + response.status + ')');
    if (response.status === 404) throw new Error('Record niet gevonden');
    if (!response.ok) throw new Error('Ophalen mislukt (' + response.status + ')');

    let data;
    try { data = await response.json(); } catch (e) {
      if (e.name === 'AbortError') throw e;
      throw new Error('Onverwacht antwoord, ben je nog ingelogd?');
    }
    if (!data || !data.result) throw new Error('Onverwacht antwoord');
    return data.result;
  }

  /* ============================================================
     Paneel
     ============================================================ */
  let current = null;   // { panel, button, controller }

  function closePanel() {
    if (!current) return;
    const { panel, button, controller } = current;
    current = null;
    controller.abort();
    const hadFocus = panel.contains(document.activeElement);
    panel.remove();
    if (hadFocus && button.isConnected) button.focus();
  }

  function positionPanel(panel, button) {
    const margin = 8;
    const rect = button.getBoundingClientRect();
    const width = Math.min(PREVIEW.panelWidth, window.innerWidth - 2 * margin);
    const below = window.innerHeight - rect.bottom - 2 * margin;
    const above = rect.top - 2 * margin;

    panel.style.width = width + 'px';
    panel.style.left = Math.max(margin, Math.min(rect.left, window.innerWidth - width - margin)) + 'px';
    if (below >= 300 || below >= above) {
      panel.style.top = (rect.bottom + margin) + 'px';
      panel.style.maxHeight = Math.max(below, 100) + 'px';
    } else {
      panel.style.bottom = (window.innerHeight - rect.top + margin) + 'px';
      panel.style.maxHeight = Math.max(above, 100) + 'px';
    }
  }

  async function openPanel(button, title, table, sysId) {
    closePanel();

    const panel = createElement('div', PANEL_CLASS);
    panel.tabIndex = -1;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Preview ' + title);

    const header = createElement('div', 'tm-snow-preview-header');
    header.appendChild(createElement('strong', '', title));
    const close = createElement('button', 'tm-snow-preview-close', '✕');
    close.type = 'button';
    close.title = 'Sluiten';
    close.addEventListener('click', closePanel);
    header.appendChild(close);

    const body = createElement('div', 'tm-snow-preview-body', 'Laden…');
    panel.append(header, body);

    const controller = new AbortController();
    current = { panel, button, controller };
    positionPanel(panel, button);
    document.body.appendChild(panel);
    panel.focus({ preventScroll: true });

    try {
      const record = await fetchRecord(table, sysId, controller.signal);
      if (controller.signal.aborted) return;
      body.textContent = '';
      PREVIEW.tables[table].forEach(section => {
        const el = renderSection(section, record);
        if (el) body.appendChild(el);
      });
    } catch (e) {
      if (controller.signal.aborted) return;
      body.textContent = e.message;
    }
  }

  // Capture, zodat dit ook werkt als ServiceNow events tegenhoudt
  document.addEventListener('mousedown', ev => {
    if (!current || !(ev.target instanceof Element)) return;
    if (current.panel.contains(ev.target) || ev.target.closest('.' + BUTTON_CLASS)) return;
    closePanel();
  }, true);

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') closePanel();
  }, true);

  /* ============================================================
     Knoppen in lijsten
     ============================================================ */
  function parseLink(a) {
    let href = a.getAttribute('href') || '';
    try { href = decodeURIComponent(href); } catch (e) { /* ongewijzigd gebruiken */ }
    const m = href.match(LINK);
    return m ? { table: m[1].toLowerCase(), sysId: m[2].toLowerCase() } : null;
  }

  function addPreviewButton(a) {
    // Icoonlinks en knoppen (o.a. het (i)-icoon van ServiceNow) overslaan
    if (a.matches('.btn, .list_popup, [class*="icon-"]') || !a.textContent.trim()) return;

    const target = parseLink(a);
    if (!target) return;

    // Maximaal één knop per record per rij
    const row = a.closest('tr');
    if (row.querySelector('.' + BUTTON_CLASS + '[data-sys-id="' + target.sysId + '"]')) return;

    // Een span in plaats van een button: ServiceNow geeft buttons een eigen (grotere) stijl
    const button = createElement('span', BUTTON_CLASS, PREVIEW.buttonText);
    button.tabIndex = 0;
    button.setAttribute('role', 'button');
    button.title = 'Preview ' + a.textContent.trim();
    button.setAttribute('aria-label', button.title);
    button.dataset.sysId = target.sysId;

    // Voorkom dat ServiceNow de cel gaat bewerken of de link volgt
    ['mousedown', 'dblclick'].forEach(evt => button.addEventListener(evt, ev => ev.stopPropagation()));
    function toggle(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (current && current.button === button) closePanel();
      else openPanel(button, a.textContent.trim(), target.table, target.sysId);
    }
    button.addEventListener('click', toggle);
    button.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') toggle(ev);
    });

    a.insertAdjacentElement('afterend', button);
  }

  function run() {
    document.querySelectorAll('tbody td a[href*="sys_id"]').forEach(addPreviewButton);
  }

  /* ============================================================
     Stijl en start
     ============================================================ */
  const style = document.createElement('style');
  style.textContent = `
    .${BUTTON_CLASS} { display: inline-block; box-sizing: border-box; width: 14px; height: 14px; margin-inline-start: 4px;
      font: italic bold 10px/12px Georgia, serif; text-align: center; vertical-align: middle; user-select: none;
      color: #fff; background: ${PREVIEW.buttonColor}; border: 1px solid ${PREVIEW.buttonColor}; border-radius: 50%;
      cursor: pointer; }
    .${BUTTON_CLASS}:hover, .${BUTTON_CLASS}:focus-visible { box-shadow: 0 0 0 1px ${PREVIEW.buttonColor}; }
    .${PANEL_CLASS} { position: fixed; z-index: 100000; display: flex; flex-direction: column; box-sizing: border-box;
      color: #222; background: #fff; border: 1px solid #999; border-radius: 4px; box-shadow: 0 4px 16px rgba(0, 0, 0, .3);
      font-size: 13px; line-height: 1.4; text-align: start; outline: none; }
    .tm-snow-preview-header { display: flex; justify-content: space-between; align-items: center; padding: 8px 12px;
      border-bottom: 1px solid #ddd; }
    .tm-snow-preview-close { color: #333; background: none; border: 0; cursor: pointer; }
    .tm-snow-preview-body { padding: 12px; overflow: auto; overflow-wrap: anywhere; }
    .tm-snow-preview-section + .tm-snow-preview-section,
    .tm-snow-preview-inline + .tm-snow-preview-section { margin-top: 14px; }
    .tm-snow-preview-label { margin-bottom: 4px; font-weight: bold; }
    .tm-snow-preview-text { white-space: pre-wrap; }
    .tm-snow-preview-entry { padding: 6px 0; border-top: 1px solid #eee; }
    .tm-snow-preview-meta { color: #666; font-size: 12px; }
    .tm-snow-preview-html td, .tm-snow-preview-html th { padding: 2px 6px; border: 1px solid #ccc; }
  `;
  document.head.appendChild(style);

  let scheduled = false;
  function scheduleRun() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; run(); });
  }

  run();
  new MutationObserver(scheduleRun).observe(document.body, { childList: true, subtree: true });
})();
