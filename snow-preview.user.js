// ==UserScript==
// @name         ServiceNow Preview
// @namespace    https://github.com/vlam-tosti-kaas/tampermonkey-scripts
// @version      0.4
// @description  Preview-knop achter links naar een CTASK, Change, RIA, incident, klant (Account Team Members) of caller in lijsten, en naast Change-, RIA-, requester-, caller- en company-velden op formulieren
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
    },
    // Klant: teamleden uit de related list "Account Team Members"
    accountTeam: {
      linkTables: ['core_company', 'customer_account'],
      table: 'sn_customerservice_team_member',
      accountField: 'account',
      firstRole: 'Service Manager',
      maxMembers: 50
    },
    // Lijsten: gebruikerskolommen met een preview van de contactgegevens (glide_field van de kolomkop).
    // table: record in dezelfde rij dat het onderwerp van de mail levert
    listPersons: {
      'incident.caller_id': { label: 'Caller', table: 'incident' }
    },
    // Formulieren: preview-knop naast referentievelden (data-ref van de (i)-knop).
    // show:   'requester' (requester van de change, optioneel + description) |
    //         'caller' (deze gebruiker, mail met het formulier als onderwerp) |
    //         'ria' (Specification Proposal) | 'team' (Account Team Members van de klant)
    // change: waar de change vandaan komt: 'record' (het formulier zelf), 'self' (dit veld)
    //         of de data-ref van een ander veld op het formulier
    // table:  bij 'team': tabel van dat record, als het geen change is
    formFields: {
      'incident.caller_id':                      { show: 'caller' },
      'incident.company':                        { show: 'team', change: 'record', table: 'incident' },
      'change_request.requested_by':             { show: 'requester', change: 'record' },
      'change_task.change_request':              { show: 'requester', change: 'self', description: true },
      'u_ria.u_change_number':                   { show: 'requester', change: 'self', description: true },
      'change_request.u_ria_number':             { show: 'ria' },
      'change_task.change_request.u_ria_number': { show: 'ria' },
      'change_request.company':                  { show: 'team', change: 'record' },
      'u_ria.u_change_number.company':           { show: 'team', change: 'u_ria.u_change_number' },
      'change_task.change_request.company':      { show: 'team', change: 'change_task.change_request' }
    },
    // CTASK: extra regel "Company" (klant van de change) onder dit veld; alleen weergave, wordt niet opgeslagen
    ctaskCompany: {
      after: 'change_task.assigned_to',
      changeRef: 'change_task.change_request',
      label: 'Company'
    }
  };

  const BUTTON_CLASS = 'tm-snow-preview-btn';
  const FORM_BUTTON_CLASS = 'tm-snow-preview-form-btn';
  const PANEL_CLASS = 'tm-snow-preview-panel';

  const LINK = new RegExp(
    '(?:^|[/=])(' + Object.keys(PREVIEW.tables).concat(PREVIEW.accountTeam.linkTables).join('|') + ')\\.do\\?(?:[^#]*&)?sys_id=([0-9a-f]{32})', 'i');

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

  // change: { title, url } van de change in dezelfde rij, of null
  function renderTeam(members, change) {
    if (!members.length) return createElement('div', 'tm-snow-preview-meta', 'Geen Account Team Members');

    const first = PREVIEW.accountTeam.firstRole;
    const role = m => String(m.responsibility || '').trim();
    const sorted = members.slice().sort((a, b) =>
      (role(b) === first) - (role(a) === first) || role(a).localeCompare(role(b)));

    const el = createElement('div');
    sorted.forEach(m => {
      const entry = createElement('div', 'tm-snow-preview-entry');
      entry.appendChild(createElement('div', 'tm-snow-preview-label', role(m) || 'Geen rol'));
      renderContact(entry, m);

      if (m.email) {
        const teamsParams = change ? '&message=' + encodeURIComponent(change.title) : '';

        const actions = createElement('div', 'tm-snow-preview-actions');
        actions.append(
          actionLink('✉ Mail', mailHref(m, change ? change.title : ''), 'Nieuw mailbericht aan ' + m.email),
          actionLink('💬 Teams-chat', 'https://teams.microsoft.com/l/chat/0/0?users=' + encodeURIComponent(m.email) +
            teamsParams, 'Teams-chat starten met ' + m.email));
        if (change) actions.appendChild(copyLinkButton(change));
        entry.appendChild(actions);
      }

      if (m.notes) entry.appendChild(createElement('div', 'tm-snow-preview-meta tm-snow-preview-text', m.notes));
      el.appendChild(entry);
    });
    return el;
  }

  // Naam, e-mail en telefoonnummers van een persoon: { user, email, phone, mobile }
  function renderContact(target, m) {
    target.appendChild(createElement('div', '', m.user || 'Onbekend'));
    if (m.email) target.appendChild(createElement('div', '', m.email));
    [['Telefoon', m.phone], ['Mobiel', m.mobile]].forEach(([label, number]) => {
      if (!number) return;
      const line = createElement('div', '', label + ': ');
      const link = createElement('a', '', number);
      link.href = 'tel:' + number.replace(/[^\d+]/g, '');
      line.appendChild(link);
      target.appendChild(line);
    });
  }

  // mailto met optioneel onderwerp en "Hoi [voornaam]," als begin van de body
  function mailHref(m, subject) {
    const params = [];
    if (subject) params.push('subject=' + encodeURIComponent(subject));
    if (m.firstName) params.push('body=' + encodeURIComponent('Hoi ' + m.firstName + ',\r\n\r\n'));
    return 'mailto:' + m.email + (params.length ? '?' + params.join('&') : '');
  }

  // Contactgegevens van een persoon met een Mail-knop.
  // Geen Teams of Kopieer link: requesters en callers zijn extern en kunnen niet bij deze omgeving.
  function renderPerson(label, person, subject) {
    const el = createElement('div', 'tm-snow-preview-section');
    el.appendChild(createElement('div', 'tm-snow-preview-label', label));
    if (person.user) renderContact(el, person);
    else el.appendChild(createElement('div', 'tm-snow-preview-meta', 'Leeg'));

    if (person.email) {
      const actions = createElement('div', 'tm-snow-preview-actions');
      actions.appendChild(actionLink('✉ Mail', mailHref(person, subject), 'Nieuw mailbericht aan ' + person.email));
      el.appendChild(actions);
    }
    return el;
  }

  // Requester van een change (bovenaan), optioneel gevolgd door de description
  function renderRequester(record, withDescription) {
    const value = field => String(record[field] || '').trim();
    const person = {
      user: value('requested_by'),
      firstName: value('requested_by.first_name'),
      email: value('requested_by.email'),
      phone: value('requested_by.phone'),
      mobile: value('requested_by.mobile_phone')
    };
    const subject = [value('number'), value('short_description')].filter(Boolean).join(' - ');

    const nodes = [renderPerson('Requested by', person, subject)];
    if (withDescription) nodes.push(renderSection({ field: 'description', label: 'Description', type: 'text' }, record));
    return nodes;
  }

  function renderRecord(table, record) {
    return PREVIEW.tables[table].map(section => renderSection(section, record)).filter(Boolean);
  }

  function actionLink(text, href, title) {
    const a = createElement('a', 'tm-snow-preview-action', text);
    a.href = href;
    a.title = title;
    if (href.startsWith('https:')) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    return a;
  }

  // Kopieert alleen de URL van de change naar het klembord
  function copyLinkButton(change) {
    const label = '🔗 Kopieer link';
    // Een span in plaats van een button: ServiceNow geeft buttons een eigen stijl
    const button = createElement('span', 'tm-snow-preview-action', label);
    button.tabIndex = 0;
    button.setAttribute('role', 'button');
    button.title = 'Kopieer de link naar ' + change.title.split(' - ')[0];

    let timer;
    async function copy(ev) {
      ev.preventDefault();
      try {
        await navigator.clipboard.writeText(change.url);
        button.textContent = '✓ Gekopieerd';
      } catch (e) {
        button.textContent = '✗ Kopiëren mislukt';
      }
      clearTimeout(timer);
      timer = setTimeout(() => { button.textContent = label; }, 2000);
    }
    button.addEventListener('click', copy);
    button.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') copy(ev);
    });
    return button;
  }

  /* ============================================================
     Gegevens ophalen (alleen lezen)
     ============================================================ */
  async function fetchRecord(table, sysId, signal) {
    const sections = PREVIEW.tables[table];
    const fields = new Set(sections.map(s => s.field));
    if (sections.some(s => s.type === 'onhold')) fields.add('on_hold');

    return fetchJson('/api/now/table/' + table + '/' + sysId +
      '?sysparm_display_value=true&sysparm_exclude_reference_link=true&sysparm_fields=' + [...fields].join(','), signal);
  }

  async function fetchTeam(sysId, signal) {
    const t = PREVIEW.accountTeam;
    const rows = await fetchJson('/api/now/table/' + t.table +
      '?sysparm_query=' + encodeURIComponent(t.accountField + '=' + sysId) +
      '&sysparm_display_value=all&sysparm_exclude_reference_link=true' +
      '&sysparm_fields=responsibility,user,u_notes&sysparm_limit=' + t.maxMembers, signal);

    const get = (field, key) => String((field && field[key]) || '').trim();
    const members = rows.map(r => ({
      responsibility: get(r.responsibility, 'display_value'),
      user: get(r.user, 'display_value'),
      userId: get(r.user, 'value'),
      notes: get(r.u_notes, 'display_value')
    }));

    // Dot-walken naar sys_user (user.email) levert hier niets op, daarom apart ophalen
    const ids = [...new Set(members.map(m => m.userId).filter(Boolean))];
    if (ids.length) {
      try {
        const users = await fetchJson('/api/now/table/sys_user?sysparm_query=' +
          encodeURIComponent('sys_idIN' + ids.join(',')) +
          '&sysparm_fields=sys_id,first_name,email,phone,mobile_phone&sysparm_limit=' + ids.length, signal);
        const byId = new Map(users.map(u => [u.sys_id, u]));
        members.forEach(m => {
          const u = byId.get(m.userId) || {};
          m.firstName = String(u.first_name || '').trim();
          m.email = String(u.email || '').trim();
          m.phone = String(u.phone || '').trim();
          m.mobile = String(u.mobile_phone || '').trim();
        });
      } catch (e) {
        if (e.name === 'AbortError') throw e;   // anders: teamleden tonen zonder contactgegevens
      }
    }
    return members;
  }

  // Naam en contactgegevens van een gebruiker
  async function fetchPerson(userId, signal) {
    const u = await fetchJson('/api/now/table/sys_user/' + userId +
      '?sysparm_fields=name,first_name,email,phone,mobile_phone', signal);
    const value = field => String(u[field] || '').trim();
    return { user: value('name'), firstName: value('first_name'), email: value('email'),
      phone: value('phone'), mobile: value('mobile_phone') };
  }

  // Zoekt een record van deze tabel (standaard de change) in dezelfde rij
  function fetchRowRecord(row, customer, signal, table) {
    table = table || 'change_request';
    let found = null;
    row.querySelectorAll('a[href*="sys_id"]').forEach(a => {
      const target = parseLink(a);
      if (!found && target && target.table === table) found = { sysId: target.sysId, number: a.textContent.trim() };
    });
    return found ? fetchRecordInfo(table, found.sysId, found.number, customer, signal) : null;
  }

  // Haalt nummer en short description van een change of ander record op.
  // Titel: "CHG... - klant - short description" (zonder klant: "CHG... - short description")
  async function fetchRecordInfo(table, sysId, number, customer, signal) {
    let description = '';
    try {
      const record = await fetchJson('/api/now/table/' + table + '/' + sysId +
        '?sysparm_display_value=true&sysparm_fields=number,short_description', signal);
      number = String(record.number || number || '').trim();
      description = String(record.short_description || '').trim();
    } catch (e) {
      if (e.name === 'AbortError') throw e;   // anders: zonder short description
    }
    return {
      title: [number, customer, description].filter(Boolean).join(' - '),
      url: location.origin + '/' + table + '.do?sys_id=' + sysId
    };
  }

  async function fetchJson(url, signal) {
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

  // load(signal) levert de inhoud van het paneel: één element of een lijst elementen
  async function openPanel(button, title, load) {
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
      const content = await load(controller.signal);
      if (controller.signal.aborted) return;
      body.textContent = '';
      body.append(...[].concat(content).filter(Boolean));
    } catch (e) {
      if (controller.signal.aborted) return;
      body.textContent = e.message;
    }
  }

  // Preview vanuit een lijst; row is de tabelrij met de link
  // person: instelling uit listPersons als de link een gebruiker in zo'n kolom is
  function loadListPreview(table, sysId, title, row, person) {
    return async signal => {
      if (person) {
        const [user, info] = await Promise.all([
          fetchPerson(sysId, signal),
          fetchRowRecord(row, '', signal, person.table)
        ]);
        return renderPerson(person.label, user, info ? info.title : '');
      }
      if (PREVIEW.accountTeam.linkTables.includes(table)) {
        const [members, change] = await Promise.all([
          fetchTeam(sysId, signal),
          fetchRowRecord(row, title, signal)
        ]);
        return renderTeam(members, change);
      }
      return renderRecord(table, await fetchRecord(table, sysId, signal));
    };
  }

  // Preview vanaf een formulierveld. fieldId: sys_id in het veld; changeId: sys_id van de change;
  // customer: de getoonde klantnaam (alleen bij show 'team')
  function loadFormPreview(config, fieldId, changeId, customer) {
    const empty = text => createElement('div', 'tm-snow-preview-meta', text);
    return async signal => {
      if (config.show === 'ria') {
        if (!fieldId) return empty('Geen RIA gekoppeld');
        return renderRecord('u_ria', await fetchRecord('u_ria', fieldId, signal));
      }

      if (config.show === 'team') {
        if (!fieldId) return empty('Geen klant gekoppeld');
        const [members, change] = await Promise.all([
          fetchTeam(fieldId, signal),
          changeId ? fetchRecordInfo(config.table || 'change_request', changeId, '', customer, signal) : null
        ]);
        return renderTeam(members, change);
      }

      if (config.show === 'caller') {
        if (!fieldId) return empty('Geen caller gekoppeld');
        return renderPerson('Caller', await fetchPerson(fieldId, signal), getFormSubject());
      }

      if (!changeId) return empty('Geen change gekoppeld');
      const fields = ['number', 'short_description', 'description', 'requested_by', 'requested_by.first_name',
        'requested_by.email', 'requested_by.phone', 'requested_by.mobile_phone'];
      const record = await fetchJson('/api/now/table/change_request/' + changeId +
        '?sysparm_display_value=true&sysparm_exclude_reference_link=true&sysparm_fields=' + fields.join(','), signal);
      return renderRequester(record, config.description);
    };
  }

  // Capture, zodat dit ook werkt als ServiceNow events tegenhoudt
  document.addEventListener('mousedown', ev => {
    if (!current || !(ev.target instanceof Element)) return;
    if (current.panel.contains(ev.target) || ev.target.closest('.' + BUTTON_CLASS + ', .' + FORM_BUTTON_CLASS)) return;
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

  const USER_LINK = /(?:^|[/=])sys_user\.do\?(?:[^#]*&)?sys_id=([0-9a-f]{32})/i;

  // Link naar een gebruiker in een kolom uit listPersons: { table: 'sys_user', sysId, person }
  function parsePersonLink(a) {
    const m = (a.getAttribute('href') || '').match(USER_LINK);
    const cell = a.closest('td');
    const list = a.closest('table');
    if (!m || !cell || !list) return null;
    for (const field of Object.keys(PREVIEW.listPersons)) {
      const th = list.querySelector('th[glide_field="' + field + '"]');
      if (th && th.cellIndex === cell.cellIndex) {
        return { table: 'sys_user', sysId: m[1].toLowerCase(), person: PREVIEW.listPersons[field] };
      }
    }
    return null;
  }

  function addPreviewButton(a) {
    // Icoonlinks en knoppen (o.a. het (i)-icoon van ServiceNow) overslaan
    if (a.matches('.btn, .list_popup, [class*="icon-"]') || !a.textContent.trim()) return;

    const target = parseLink(a) || parsePersonLink(a);
    if (!target) return;

    // Maximaal één knop per record per rij
    const row = a.closest('tr');
    if (row.querySelector('.' + BUTTON_CLASS + '[data-sys-id="' + target.sysId + '"]')) return;

    const title = a.textContent.trim();
    const button = makePreviewButton('Preview ' + title, btn =>
      openPanel(btn, title, loadListPreview(target.table, target.sysId, title, row, target.person)));
    button.dataset.sysId = target.sysId;
    a.insertAdjacentElement('afterend', button);
  }

  // open(button) wordt aangeroepen als het paneel open moet.
  // onForm: een knop in de stijl van de (i)-knop van ServiceNow, anders een klein bolletje voor lijsten.
  function makePreviewButton(title, open, onForm) {
    let button;
    if (onForm) {
      button = createElement('button', 'btn btn-default btn-ref icon icon-info ' + FORM_BUTTON_CLASS);
      button.type = 'button';
    } else {
      // Een span in plaats van een button: ServiceNow geeft buttons een eigen (grotere) stijl
      button = createElement('span', BUTTON_CLASS, PREVIEW.buttonText);
      button.tabIndex = 0;
      button.setAttribute('role', 'button');
    }
    button.title = title;
    button.setAttribute('aria-label', title);

    // Voorkom dat ServiceNow de cel gaat bewerken of de link volgt
    ['mousedown', 'dblclick'].forEach(evt => button.addEventListener(evt, ev => ev.stopPropagation()));
    function toggle(ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (current && current.button === button) closePanel();
      else open(button);
    }
    button.addEventListener('click', toggle);
    // Een echte button reageert zelf al op Enter en spatie
    if (!onForm) {
      button.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') toggle(ev);
      });
    }
    return button;
  }

  /* ============================================================
     Knoppen op formulieren
     ============================================================ */
  const SYS_ID = /^[0-9a-f]{32}$/i;

  // Zelfde aanpak als snow-ui-improvements: verborgen veld, anders g_form
  function getFieldSysId(ref, table) {
    const el = document.getElementById(ref) || document.getElementsByName(ref)[0];
    if (el && SYS_ID.test(el.value || '')) return el.value;
    try {
      const gf = unsafeWindow.g_form;
      if (gf) {
        const value = gf.getValue(ref.startsWith(table + '.') ? ref.slice(table.length + 1) : ref);
        if (SYS_ID.test(value || '')) return value;
      }
    } catch (e) { /* negeren */ }
    return '';
  }

  function getRecordSysId() {
    try {
      const value = unsafeWindow.g_form && unsafeWindow.g_form.getUniqueValue();
      if (SYS_ID.test(value || '')) return value;
    } catch (e) { /* negeren */ }
    const el = document.getElementById('sys_uniqueValue');
    return el && SYS_ID.test(el.value || '') ? el.value : '';
  }

  function getDisplayValue(ref) {
    const display = document.getElementById('sys_display.' + ref);
    return display ? display.value.trim() : '';
  }

  function getFormTitle(ref, config) {
    if (config.show === 'requester' && config.change === 'record') {
      try {
        const number = unsafeWindow.g_form && unsafeWindow.g_form.getValue('number');
        if (number) return number;
      } catch (e) { /* negeren */ }
      return 'Requested by';
    }
    return getDisplayValue(ref) || 'Preview';
  }

  // Onderwerp voor een mail vanaf het formulier: "INC... - short description"
  function getFormSubject() {
    try {
      const gf = unsafeWindow.g_form;
      if (gf) return [gf.getValue('number'), gf.getValue('short_description')].filter(Boolean).join(' - ');
    } catch (e) { /* negeren */ }
    return '';
  }

  function getChangeSysId(ref, table, config) {
    if (config.change === 'record') return getRecordSysId();
    if (config.change === 'self') return getFieldSysId(ref, table);
    return config.change ? getFieldSysId(config.change, table) : '';
  }

  const FORM_LABELS = {
    ria: 'Preview Specification Proposal',
    team: 'Preview Account Team Members',
    requester: 'Preview requester',
    caller: 'Preview caller'
  };

  function addFormPreviewButton(infoBtn) {
    if (infoBtn.dataset.tmPreviewAdded) return;
    const ref = infoBtn.getAttribute('data-ref');
    const config = PREVIEW.formFields[ref];
    if (!config) return;
    const table = infoBtn.getAttribute('data-table');

    const label = FORM_LABELS[config.show] + (config.description ? ' en description' : '');
    const button = makePreviewButton(label, btn => {
      // sys_id's pas bij het klikken lezen: velden kunnen intussen gewijzigd zijn
      const fieldId = getFieldSysId(ref, table);
      const changeId = getChangeSysId(ref, table, config);
      openPanel(btn, getFormTitle(ref, config), loadFormPreview(config, fieldId, changeId, getDisplayValue(ref)));
    }, true);

    // Achteraan in de veldregel, dus ook na de Open-knop van snow-ui-improvements.
    // Knoppenkolom als flex-rij met vaste tussenruimte (zelfde class als in snow-ui-improvements)
    const addons = infoBtn.parentElement.parentElement;
    addons.classList.add('tm-snow-addons');
    addons.appendChild(button);
    infoBtn.dataset.tmPreviewAdded = '1';
  }

  // CTASK heeft geen Company-veld: voeg een regel in dezelfde opmaak als de velden van ServiceNow toe
  const COMPANY_ROW_ID = 'tm-snow-preview-company';

  function addCtaskCompanyRow() {
    const cfg = PREVIEW.ctaskCompany;
    const anchor = document.getElementById('element.' + cfg.after);
    if (!anchor || document.getElementById(COMPANY_ROW_ID)) return;

    const row = createElement('div', 'form-group');
    row.id = COMPANY_ROW_ID;
    const labelWrap = createElement('div');
    const label = createElement('label', 'col-xs-12 col-md-3 col-lg-4 control-label');
    label.appendChild(createElement('span', 'label-text', cfg.label));
    labelWrap.appendChild(label);

    const controls = createElement('div', 'col-xs-10 col-sm-9 col-md-6 col-lg-5 form-field input_controls');
    const input = createElement('input', 'form-control disabled');
    input.readOnly = true;
    input.value = 'Laden…';
    input.setAttribute('aria-label', cfg.label);
    controls.appendChild(input);

    const changeId = getFieldSysId(cfg.changeRef, 'change_task');
    const company = { id: '', name: '' };
    const addons = createElement('div', 'col-xs-2 col-sm-3 col-lg-2 form-field-addons');
    addons.appendChild(makePreviewButton('Preview Account Team Members', btn =>
      openPanel(btn, company.name || cfg.label, loadFormPreview({ show: 'team' }, company.id, changeId, company.name)), true));

    row.append(labelWrap, controls, addons);
    anchor.insertAdjacentElement('afterend', row);

    if (!changeId) { input.value = 'Geen change gekoppeld'; return; }
    fetchJson('/api/now/table/change_request/' + changeId +
      '?sysparm_display_value=all&sysparm_exclude_reference_link=true&sysparm_fields=company')
      .then(record => {
        company.id = String((record.company && record.company.value) || '');
        company.name = String((record.company && record.company.display_value) || '').trim();
        input.value = company.name || 'Leeg';
      })
      .catch(e => { input.value = e.message; });
  }

  function run() {
    document.querySelectorAll('tbody td a[href*="sys_id"]').forEach(addPreviewButton);
    document.querySelectorAll('button[data-type="reference_popup"][data-ref]').forEach(addFormPreviewButton);
    addCtaskCompanyRow();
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
    /* Op formulieren: de (i)-knop van ServiceNow, maar oranje */
    .${FORM_BUTTON_CLASS} { color: ${PREVIEW.buttonColor} !important;
      border-color: ${PREVIEW.buttonColor} !important; }
    .${FORM_BUTTON_CLASS}:hover, .${FORM_BUTTON_CLASS}:focus-visible { color: #fff !important;
      background: ${PREVIEW.buttonColor} !important; }
    /* Knoppenkolom: flex met vaste tussenruimte, zodat alle knoppen even ver uit elkaar staan.
       Dezelfde regels staan in snow-ui-improvements, zodat het met één of beide scripts klopt. */
    .tm-snow-addons { display: flex !important; flex-wrap: nowrap !important; align-items: center; gap: 4px; }
    .tm-snow-addons > * { margin: 0 !important; float: none !important; }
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
    .tm-snow-preview-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 4px 0; }
    /* !important: ServiceNow-stijlen voor links en knoppen overschrijven */
    .tm-snow-preview-action { display: inline-block !important; box-sizing: border-box !important; height: auto !important;
      min-height: 0 !important; margin: 0 !important; padding: 2px 10px !important; color: #fff !important;
      background: ${PREVIEW.buttonColor} !important; border: 0 !important; border-radius: 10px !important;
      box-shadow: none !important; font-style: normal !important; font-weight: normal !important; font-family: inherit !important;
      font-size: 12px !important; line-height: 16px !important; text-decoration: none !important;
      white-space: nowrap; cursor: pointer; user-select: none; }
    .tm-snow-preview-action:hover, .tm-snow-preview-action:focus-visible { filter: brightness(1.15); }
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
