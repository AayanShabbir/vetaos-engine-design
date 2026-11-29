/**
 * VetaOS AI Screen Controller (#veta-ai-drawer + #veta-ai-popup)
 * Grounded purely on local VetaVault / Savant / domain fixtures and live UI state.
 * Executes real cross-pillar screen control, EDITH telemetry actions, Brightspace
 * triage, Savant Olympus switching, and batch macros with full Undo support.
 * Zero unsafe HTML string injection and zero external network calls.
 */
(() => {
  'use strict';

  const PILLAR_LABELS = {
    life: 'Life',
    school: 'School',
    fitness: 'Fitness',
    money: 'Money',
    knowledge: 'Knowledge',
    engine: 'Engine',
    settings: 'Settings'
  };

  const SAVANT_OLYMPUS_VIEWS = [
    { id: 'graph', docId: 'savant-knowledge-dep-surface', label: 'Knowledge Graph :8094' },
    { id: 'abilities', docId: 'savant-abilities-completion', label: 'Abilities :8092' },
    { id: 'ast', docId: 'savant-researcher-audit', label: 'Context AST :8093' },
    { id: 'console', docId: 'savant-checker-audit', label: 'Olympus Console' }
  ];

  const PILLAR_CHIPS = {
    life: [
      'Triage all urgent tasks',
      'Open School Brightspace',
      'Focus Lumbar EDITH zone',
      'Check Papertrade :8768 posture'
    ],
    school: [
      'Switch Brightspace to PHYS 131',
      'Switch Brightspace to CHEM 107',
      'Send urgent coursework to Life Spine',
      'Mass organize School'
    ],
    fitness: [
      'Focus Lumbar (72% caution)',
      'Focus Shoulders (86% caution)',
      'Log +40g Protein',
      'Sync Hevy routines'
    ],
    money: [
      'Mass organize Money Long Bias',
      'Check Papertrade :8768 & $5 cap',
      'Jump to Engine Fleet',
      'Open Life Spine'
    ],
    knowledge: [
      'Switch to Knowledge Graph :8094',
      'Switch to Abilities :8092',
      'Switch to Context AST :8093',
      'Open Olympus Console'
    ],
    engine: [
      'Show Pipelines DAG',
      'Inspect Fleet harnesses',
      'Open Knowledge Graph :8094',
      'Go back to Life Spine'
    ]
  };

  let drawerOpen = false;
  let lastUndoEntry = null;
  let popupTimer = null;
  const history = [];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function makeLivingSprite(className) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 32 32');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', `veta-sprite ${className || 'is-idle'}`);
    const rings = [
      ['sprite-ring sprite-ring-outer', '13', '1.5', 'var(--hv-accent)'],
      ['sprite-ring sprite-ring-fringe', '8', '1', 'var(--hv-fringe-magenta)']
    ];
    rings.forEach(([cls, r, sw, stroke]) => {
      const circle = document.createElementNS(ns, 'circle');
      circle.setAttribute('class', cls);
      circle.setAttribute('cx', '16');
      circle.setAttribute('cy', '16');
      circle.setAttribute('r', r);
      circle.setAttribute('fill', 'none');
      circle.setAttribute('stroke', stroke);
      circle.setAttribute('stroke-width', sw);
      svg.appendChild(circle);
    });
    const core = document.createElementNS(ns, 'circle');
    core.setAttribute('class', 'sprite-core');
    core.setAttribute('cx', '16');
    core.setAttribute('cy', '16');
    core.setAttribute('r', '2.4');
    core.setAttribute('fill', 'var(--hv-text-primary)');
    svg.appendChild(core);
    return svg;
  }

  function getDomainsApi() {
    return typeof window !== 'undefined' ? window.__vetaDomains || null : null;
  }

  function getBatchApi() {
    return typeof window !== 'undefined' ? window.__vetaBatch || null : null;
  }

  function getTabsApi() {
    return typeof window !== 'undefined' ? window.__vetaTabs || null : null;
  }

  function detectActiveDomainAndTab() {
    const tabsApi = getTabsApi();
    let domain = '';
    let activeTab = '';

    if (tabsApi) {
      if (tabsApi.activeDomain) domain = String(tabsApi.activeDomain).toLowerCase();
      if (tabsApi.activeTab) activeTab = String(tabsApi.activeTab).toLowerCase();
    }

    if (typeof document !== 'undefined') {
      if (!domain) {
        const activeDockBtn = document.querySelector('#v4-dock .v4-dock-btn.is-active, #veta-domain-nav [data-veta-domain].is-active');
        if (activeDockBtn) {
          domain = String(activeDockBtn.getAttribute('data-tab-target') || activeDockBtn.getAttribute('data-veta-domain') || '').toLowerCase();
        }
      }
      if (!domain) {
        const shell = document.getElementById('v4-viewport-shell');
        if (shell) domain = String(shell.getAttribute('data-domain') || '').toLowerCase();
      }
      if (!domain) {
        domain = String(document.documentElement.getAttribute('data-domain') || 'life').toLowerCase();
      }
      if (!activeTab) {
        const shell = document.getElementById('v4-viewport-shell');
        activeTab = shell ? String(shell.getAttribute('data-active-tab') || domain).toLowerCase() : domain;
      }
    }

    if (domain === 'vault') domain = 'knowledge';
    if (!PILLAR_LABELS[domain]) domain = 'life';
    return { domain, activeTab: activeTab || domain };
  }

  function detectSavantViewLabel() {
    if (typeof document === 'undefined') return 'Knowledge Graph :8094';
    const activeCard = document.querySelector('#knowledge-savant-strip .veta-savant-card.is-active, #knowledge-savant-strip [aria-pressed="true"]');
    const docAttr = activeCard ? activeCard.getAttribute('data-savant-doc') : '';
    const tabsState = getTabsApi() && typeof getTabsApi().getState === 'function' ? getTabsApi().getState() : null;
    const docId = docAttr || (tabsState && tabsState.knowledgeDocId) || 'savant-knowledge-dep-surface';
    const match = SAVANT_OLYMPUS_VIEWS.find((v) => v.docId === docId);
    if (match) return match.label;
    const titleEl = document.querySelector('#knowledge-article-body h2');
    return titleEl && titleEl.textContent ? titleEl.textContent.trim() : 'Knowledge Graph :8094';
  }

  function detectEngineDetail(activeTab) {
    const tabMap = {
      orbital: 'Map',
      pipelines: 'Pipelines',
      fleet: 'Fleet',
      overview: 'Overview',
      system: 'System'
    };
    const sector = tabMap[activeTab] || 'Map';
    const inspName = typeof document !== 'undefined' ? document.getElementById('inspector-name') : null;
    const harness = inspName && inspName.textContent ? inspName.textContent.trim() : 'Antigravity';
    return `${sector} · ${harness}`;
  }

  function readLiveContext() {
    const { domain, activeTab } = detectActiveDomainAndTab();
    const domainsApi = getDomainsApi();
    const st = domainsApi && typeof domainsApi.getState === 'function' ? domainsApi.getState() : null;
    const label = PILLAR_LABELS[domain] || 'Life';
    let detail = '';

    if (domain === 'life' && st) {
      const openCount = (st.lifeTasks || []).filter((t) => !t.done).length;
      const totalCount = (st.lifeTasks || []).length;
      detail = `${openCount}/${totalCount} priorities open · ${st.lifeDay || 'Mon'}`;
    } else if (domain === 'school' && st) {
      const course = st.brightspaceCourse && st.brightspaceCourse !== 'all'
        ? st.brightspaceCourse
        : (st.schoolCourse && st.schoolCourse !== 'all' ? st.schoolCourse : 'All Courses');
      const win = st.schoolWindow && st.schoolWindow !== 'all' ? st.schoolWindow : 'Board';
      const openDue = (st.schoolDueItems || []).filter((s) => !s.done).length;
      detail = `${win} · ${course} · ${openDue} open`;
    } else if (domain === 'fitness' && st) {
      const zm = st.fitnessZoneMeta || {};
      const zoneLabel = zm.label || st.fitnessZone || 'Core & Guard';
      const readiness = zm.shortReadiness || '95%';
      const macros = st.fitnessMacros || { calories: 2420, proteinG: 182 };
      const nextRoutine = st.hevyState && st.hevyState.nextRoutine ? st.hevyState.nextRoutine : 'Pull B';
      detail = `EDITH ${zoneLabel} (${readiness}) · ${macros.proteinG}g P · Hevy ${nextRoutine}`;
    } else if (domain === 'money' && st) {
      detail = `Papertrade :8768 ($147,350.86) · ${st.moneyFilter || 'All'} · $1.84/$5 cap`;
    } else if (domain === 'knowledge') {
      detail = `Savant Olympus · ${detectSavantViewLabel()}`;
    } else if (domain === 'engine') {
      detail = detectEngineDetail(activeTab);
    } else {
      detail = 'Single-spine context ready';
    }

    return {
      domain,
      activeTab,
      pillarLabel: label,
      detail,
      pillText: `Active: ${label} · ${detail}`,
      state: st
    };
  }

  function ensureDrawerElements() {
    if (typeof document === 'undefined') return null;

    const host = document.getElementById('v4-viewport-shell') || document.body;
    let drawer = document.getElementById('veta-ai-drawer');
    if (!drawer && host) {
      drawer = el('aside', 'veta-ai-drawer v4-liquid-glass hv-glass-island');
      drawer.id = 'veta-ai-drawer';
      drawer.setAttribute('role', 'dialog');
      drawer.setAttribute('aria-label', 'VetaOS AI Screen Controller');
      drawer.setAttribute('data-open', String(drawerOpen));
      drawer.setAttribute('aria-hidden', String(!drawerOpen));
      drawer.hidden = !drawerOpen;
      host.appendChild(drawer);
    }

    if (!drawer) return null;

    let contextPill = document.getElementById('veta-ai-context-pill');
    let chipsBox = document.getElementById('veta-ai-chips');
    let messagesBox = document.getElementById('veta-ai-messages');
    let form = document.getElementById('veta-ai-form');
    let input = document.getElementById('veta-ai-input');
    let sendBtn = document.getElementById('veta-ai-send');
    let closeBtn = document.getElementById('veta-ai-close-btn') || drawer.querySelector('[data-ai-close]');

    if (!contextPill || !messagesBox || !input || !sendBtn) {
      const header = el('header', 'veta-ai-header panel-header');
      const lockup = el('div', 'veta-ai-brand-lockup');
      const mascotStage = el('div', 'veta-mascot-stage');
      mascotStage.id = 'veta-ai-living-sprite';
      mascotStage.setAttribute('aria-hidden', 'true');
      const mascotImg = el('img', 'veta-living-mascot-img is-animated');
      mascotImg.id = 'veta-ai-mascot-img';
      mascotImg.src = './assets/sprites/mascots/clawd-idle.png';
      mascotImg.alt = '';
      mascotImg.width = 34;
      mascotImg.height = 34;
      mascotStage.appendChild(mascotImg);

      const headCopy = el('div', 'panel-heading-group');
      headCopy.append(
        el('p', 'veta-pillar-eyebrow', 'SAVANT ATHENA · UNIVERSAL COPILOT'),
        el('h2', 'panel-title', 'VetaOS Athena')
      );
      lockup.append(mascotStage, headCopy);

      if (!closeBtn) {
        closeBtn = el('button', 'obs-btn obs-btn-pill obs-btn-ghost', 'Close');
        closeBtn.id = 'veta-ai-close-btn';
        closeBtn.setAttribute('type', 'button');
        closeBtn.setAttribute('data-ai-close', '1');
        closeBtn.setAttribute('data-testid', 'athena-close');
        closeBtn.setAttribute('aria-label', 'Close VetaOS Athena drawer');
      }
      header.append(lockup, closeBtn);

      if (!contextPill) {
        contextPill = el('div', 'veta-ai-context-bar veta-ai-context-pill v4-badge is-blue', 'Active: Life');
        contextPill.id = 'veta-ai-context-pill';
      }

      if (!chipsBox) {
        chipsBox = el('div', 'veta-ai-chips');
        chipsBox.id = 'veta-ai-chips';
        chipsBox.setAttribute('role', 'group');
        chipsBox.setAttribute('aria-label', 'Contextual VetaVault prompts');
      }

      if (!messagesBox) {
        messagesBox = el('div', 'veta-ai-messages');
        messagesBox.id = 'veta-ai-messages';
        messagesBox.setAttribute('role', 'log');
        messagesBox.setAttribute('aria-live', 'polite');
      }

      if (!form) {
        form = el('form', 'veta-ai-form veta-ai-input-row');
        form.id = 'veta-ai-form';
        form.setAttribute('autocomplete', 'off');
      }

      if (!input) {
        input = el('input', 'veta-ai-input dock-search-input');
        input.id = 'veta-ai-input';
        input.setAttribute('type', 'text');
        input.setAttribute('placeholder', 'Ask Athena anything or command any VetaOS screen…');
        input.setAttribute('aria-label', 'Message VetaOS Athena');
      }

      if (!sendBtn) {
        sendBtn = el('button', 'obs-btn obs-btn-pill is-primary', 'Send');
        sendBtn.id = 'veta-ai-send';
        sendBtn.setAttribute('type', 'submit');
      }

      if (form.childNodes.length === 0) {
        form.append(input, sendBtn);
      }

      if (drawer.childNodes.length === 0) {
        drawer.append(header, contextPill, chipsBox, messagesBox, form);
      }
    }

    if (!chipsBox && drawer) {
      chipsBox = el('div', 'veta-ai-chips');
      chipsBox.id = 'veta-ai-chips';
      chipsBox.setAttribute('role', 'group');
      chipsBox.setAttribute('aria-label', 'Contextual VetaVault prompts');
      if (messagesBox && messagesBox.parentNode === drawer && typeof drawer.insertBefore === 'function') {
        drawer.insertBefore(chipsBox, messagesBox);
      } else {
        drawer.appendChild(chipsBox);
      }
    }

    if (closeBtn && !closeBtn.dataset.vetaAiBound) {
      closeBtn.dataset.vetaAiBound = '1';
      closeBtn.addEventListener('click', () => close());
    }

    if (form && !form.dataset.vetaAiBound) {
      form.dataset.vetaAiBound = '1';
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = input ? String(input.value || '').trim() : '';
        if (!val) return;
        if (input) input.value = '';
        ask(val);
      });
    } else if (sendBtn && !sendBtn.dataset.vetaAiBound) {
      sendBtn.dataset.vetaAiBound = '1';
      sendBtn.addEventListener('click', (e) => {
        if (form) return;
        e.preventDefault();
        const val = input ? String(input.value || '').trim() : '';
        if (!val) return;
        if (input) input.value = '';
        ask(val);
      });
    }

    if (!form && input && !input.dataset.vetaAiEnterBound) {
      input.dataset.vetaAiEnterBound = '1';
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          const val = String(input.value || '').trim();
          if (!val) return;
          input.value = '';
          ask(val);
        }
      });
    }

    if (messagesBox && messagesBox.childNodes.length === 0 && history.length === 0) {
      appendMessageDom('assistant', 'VetaOS AI ready. Grounded on VetaVault, Binghamton Brightspace, EDITH telemetry, Hevy/Fitdays/MFP, Papertrade :8768, and Savant Olympus.', null);
    }

    return { drawer, contextPill, chipsBox, messagesBox, form, input, sendBtn, closeBtn };
  }

  function ensurePopupElements() {
    if (typeof document === 'undefined') return null;

    const host = document.getElementById('v4-viewport-shell') || document.body;
    let popup = document.getElementById('veta-ai-popup');
    if (!popup && host) {
      popup = el('div', 'veta-ai-action-popup v4-liquid-glass');
      popup.id = 'veta-ai-popup';
      popup.setAttribute('role', 'status');
      popup.setAttribute('aria-live', 'polite');
      popup.hidden = true;
      host.appendChild(popup);
    }

    if (!popup) return null;
    if (!popup.classList.contains('veta-ai-action-popup')) {
      popup.classList.add('veta-ai-action-popup');
    }

    let summaryEl = document.getElementById('veta-ai-popup-summary') || popup.querySelector('.veta-ai-popup-summary');
    let undoBtn = document.getElementById('veta-ai-undo-btn');
    let dismissBtn = document.getElementById('veta-ai-popup-dismiss');

    if (!summaryEl || !undoBtn) {
      popup.replaceChildren();
      const badge = el('span', 'v4-badge is-blue', 'AI Action');
      summaryEl = el('span', 'veta-ai-popup-summary', '');
      summaryEl.id = 'veta-ai-popup-summary';

      const actions = el('div', 'veta-ai-popup-actions');
      undoBtn = el('button', 'obs-btn obs-btn-pill is-primary', 'Undo');
      undoBtn.id = 'veta-ai-undo-btn';
      undoBtn.setAttribute('type', 'button');

      dismissBtn = el('button', 'obs-btn obs-btn-pill obs-btn-ghost', '×');
      dismissBtn.id = 'veta-ai-popup-dismiss';
      dismissBtn.setAttribute('type', 'button');
      dismissBtn.setAttribute('aria-label', 'Dismiss action notification');

      actions.append(undoBtn, dismissBtn);
      popup.append(badge, summaryEl, actions);
    }

    if (undoBtn && !undoBtn.dataset.vetaAiBound) {
      undoBtn.dataset.vetaAiBound = '1';
      undoBtn.addEventListener('click', () => undoLastMutation());
    }

    if (dismissBtn && !dismissBtn.dataset.vetaAiBound) {
      dismissBtn.dataset.vetaAiBound = '1';
      dismissBtn.addEventListener('click', () => hidePopup());
    }

    return { popup, summaryEl, undoBtn, dismissBtn };
  }

  function hidePopup() {
    if (popupTimer) {
      clearTimeout(popupTimer);
      popupTimer = null;
    }
    if (typeof document === 'undefined') return;
    const popup = document.getElementById('veta-ai-popup');
    if (popup) {
      popup.hidden = true;
      popup.setAttribute('data-visible', 'false');
    }
  }

  function showMutationPopup(summaryText) {
    const refs = ensurePopupElements();
    if (!refs) return;
    refs.summaryEl.textContent = summaryText;
    refs.undoBtn.disabled = !lastUndoEntry;
    refs.popup.hidden = false;
    refs.popup.setAttribute('data-visible', 'true');

    if (popupTimer) {
      clearTimeout(popupTimer);
      popupTimer = null;
    }
    popupTimer = setTimeout(() => {
      hidePopup();
    }, 10000);
    if (popupTimer && typeof popupTimer.unref === 'function') {
      popupTimer.unref();
    }
  }

  function setMascotThinking(thinking) {
    if (typeof document === 'undefined') return;
    const stage = document.getElementById('veta-ai-living-sprite');
    if (stage) {
      stage.classList.toggle('is-thinking', Boolean(thinking));
      stage.classList.toggle('is-idle', !thinking);
      const mark = stage.querySelector('.veta-sprite') || stage;
      mark.classList.toggle('is-thinking', Boolean(thinking));
      mark.classList.toggle('is-idle', !thinking);
    }
  }

  function appendMessageDom(role, text, mutationSummary) {
    const box = typeof document !== 'undefined' ? document.getElementById('veta-ai-messages') : null;
    if (!box) return;

    if (role === 'assistant') {
      box.querySelectorAll('.veta-thinking-orb-live').forEach((oldOrb) => oldOrb.remove());
    }

    const item = el('div', `veta-ai-msg is-${role} veta-ai-msg--${role}`);
    const head = el('div', 'veta-ai-msg-head');
    if (role === 'assistant') {
      const orb = makeLivingSprite('veta-thinking-orb-live is-thinking');
      head.append(
        orb,
        el('span', 'g-chip chamfer ch-sm', 'Athena'),
        el('span', 'veta-card-meta num', new Date().toISOString().slice(11, 16))
      );
    } else {
      head.append(
        el('span', 'v4-badge is-neutral', 'You'),
        el('span', 'veta-card-meta', new Date().toISOString().slice(11, 16))
      );
    }

    const body = el('p', 'veta-ai-msg-body', text);
    item.append(head, body);

    if (mutationSummary) {
      item.appendChild(el('span', 'v4-badge is-green veta-ai-msg-mutation', `Executed: ${mutationSummary}`));
    }

    box.appendChild(item);
    box.scrollTop = box.scrollHeight;
  }

  function renderChips(domain) {
    const chipsBox = typeof document !== 'undefined' ? document.getElementById('veta-ai-chips') : null;
    if (!chipsBox) return;

    const prompts = PILLAR_CHIPS[domain] || PILLAR_CHIPS.life;
    chipsBox.replaceChildren();
    prompts.forEach((prompt) => {
      const chip = el('button', 'obs-btn obs-btn-pill veta-ai-chip', prompt);
      chip.setAttribute('type', 'button');
      chip.addEventListener('click', () => ask(prompt));
      chipsBox.appendChild(chip);
    });
  }

  function refreshContext() {
    const ctx = readLiveContext();
    const refs = ensureDrawerElements();
    if (refs && refs.contextPill) {
      const names = {
        life: 'Life',
        school: 'School',
        fitness: 'Fitness',
        money: 'Money',
        knowledge: 'Knowledge',
        engine: 'Engine'
      };
      refs.contextPill.textContent = names[ctx.domain] || 'Life';
    }
    renderChips(ctx.domain);
    return ctx;
  }

  function navigateToScreen(targetDomain, subTarget) {
    const clean = String(targetDomain || 'life').trim().toLowerCase();
    const tabsApi = getTabsApi();
    const domainsApi = getDomainsApi();
    const engineTabs = ['orbital', 'pipelines', 'fleet', 'overview', 'system'];

    if (engineTabs.includes(clean)) {
      if (tabsApi && typeof tabsApi.selectTab === 'function') {
        tabsApi.selectTab(clean);
      } else if (domainsApi && typeof domainsApi.routeToDomain === 'function') {
        domainsApi.routeToDomain('engine', clean);
      }
      return { domain: 'engine', tab: clean };
    }

    const mappedDomain = clean === 'map' ? 'engine' : clean;

    if (typeof document !== 'undefined') {
      const dockBtn = document.querySelector(`.v4-dock-btn[data-tab-target="${mappedDomain}"], #veta-domain-nav [data-veta-domain="${mappedDomain}"]`);
      if (dockBtn && typeof dockBtn.click === 'function') {
        dockBtn.click();
        if (subTarget && tabsApi && typeof tabsApi.selectVetaDomain === 'function') {
          tabsApi.selectVetaDomain(mappedDomain, subTarget);
        }
        return { domain: mappedDomain, tab: mappedDomain };
      }
    }

    if (tabsApi && typeof tabsApi.selectVetaDomain === 'function') {
      tabsApi.selectVetaDomain(mappedDomain, subTarget);
    } else if (domainsApi && typeof domainsApi.routeToDomain === 'function') {
      domainsApi.routeToDomain(mappedDomain, subTarget);
    }
    return { domain: mappedDomain, tab: mappedDomain };
  }

  function switchSavantOlympusView(viewKey) {
    const view = SAVANT_OLYMPUS_VIEWS.find((v) => v.id === viewKey) || SAVANT_OLYMPUS_VIEWS[0];
    navigateToScreen('knowledge');

    if (typeof document !== 'undefined') {
      const card = document.querySelector(`#knowledge-savant-strip [data-savant-doc="${view.docId}"]`);
      if (card && typeof card.click === 'function') {
        card.click();
      } else {
        const docBtn = document.querySelector(`[data-knowledge-doc="${view.docId}"]`);
        if (docBtn && typeof docBtn.click === 'function') docBtn.click();
      }
    }
    return view;
  }

  function undoLastMutation() {
    if (!lastUndoEntry) {
      hidePopup();
      return null;
    }

    const entry = lastUndoEntry;
    lastUndoEntry = null;
    const domainsApi = getDomainsApi();
    const batchApi = getBatchApi();

    if (entry.usedBatchMacro && batchApi && typeof batchApi.undo === 'function') {
      batchApi.undo();
    } else if (entry.prevSnapshot && domainsApi && typeof domainsApi.importSnapshot === 'function') {
      domainsApi.importSnapshot(entry.prevSnapshot);
    }

    if (entry.prevKnowledgeDoc && typeof document !== 'undefined') {
      const prevCard = document.querySelector(`#knowledge-savant-strip [data-savant-doc="${entry.prevKnowledgeDoc}"], [data-knowledge-doc="${entry.prevKnowledgeDoc}"]`);
      if (prevCard && typeof prevCard.click === 'function') {
        prevCard.click();
      }
    }

    if (entry.prevDomain) {
      const targetNav = entry.prevDomain === 'engine' && entry.prevTab ? entry.prevTab : entry.prevDomain;
      navigateToScreen(targetNav);
    }

    const summary = `Undid: ${entry.summary}`;
    appendMessageDom('assistant', summary, null);
    history.push({
      id: `ai-undo-${Date.now()}`,
      role: 'assistant',
      text: summary,
      timestamp: Date.now(),
      mutation: null
    });

    if (batchApi && typeof batchApi.showToast === 'function') {
      batchApi.showToast(summary, false);
    }
    hidePopup();
    refreshContext();
    return entry;
  }

  function resolveZoneIntent(q) {
    if (/\blumbar\b|lower\s*back|\bback\b/i.test(q)) return 'lumbar';
    if (/\bshoulders?\b|\bdelts?\b/i.test(q)) return 'shoulders';
    if (/\bquads?\b|\blegs?\b|lower\s*power/i.test(q)) return 'lower-power';
    if (/\brecover(?:y)?\b|\bcns\b|\bhydrat|\bneural\b/i.test(q)) return 'cns-recovery';
    if (/\bcore\b|\bguard\b|\bcombat\b|\bmuay\b/i.test(q)) return 'core-combat';
    if (/upper\s*push|\bchest\b/i.test(q)) return 'upper-push';
    if (/upper\s*pull|\blats\b|\bgrip\b/i.test(q)) return 'upper-pull';
    return null;
  }

  function resolveBrightspaceCourseIntent(q) {
    if (/\bphys(?:ics)?(?:\s|-)*131\b|\bphys\b/i.test(q)) return 'PHYS-131';
    if (/\bchem(?:\s|-)*105\b/i.test(q)) return 'CHEM-105';
    if (/\bchem(?:istry)?(?:\s|-)*107\b|\bchem\b/i.test(q)) return 'CHEM-107';
    if (/\bcs(?:\s|-)*220\b|\bcs\b/i.test(q)) return 'CS-220';
    if (/\bmath(?:\s|-)*224|225\b/i.test(q)) return 'MATH-224/225';
    if (/\bphil(?:\s|-)*150\b|\bphil\b/i.test(q)) return 'PHIL-150';
    if (/\ball\s*courses?\b|brightspace.*all/i.test(q)) return 'all';
    return null;
  }

  function executeCommand(rawText, preContext) {
    const q = String(rawText || '').trim();
    const lower = q.toLowerCase();
    const domainsApi = getDomainsApi();
    const batchApi = getBatchApi();
    const tabsApi = getTabsApi();

    const prevDomain = preContext.domain;
    const prevTab = preContext.activeTab;
    const prevSnapshot = domainsApi && typeof domainsApi.exportSnapshot === 'function'
      ? domainsApi.exportSnapshot()
      : null;
    const prevKnowledgeDoc = tabsApi && typeof tabsApi.getState === 'function'
      ? tabsApi.getState().knowledgeDocId
      : null;

    const mutations = [];
    let actionType = 'answer';
    let usedBatchMacro = false;

    // 1. Batch / Mass Organize macros
    if (/\b(mass\s*organize|triage\s*all|batch\s*triage|organize\s+(school|life|fitness|money|knowledge|all)|clear\s+priorit)/i.test(lower)) {
      let macroId = 'triage-all';
      if (/\bschool\b|brightspace/i.test(lower)) macroId = 'organize-school';
      else if (/\bfitness\b|combat|muay/i.test(lower)) macroId = 'organize-fitness';
      else if (/\bmoney\b|papertrade|spend/i.test(lower)) macroId = 'organize-money';
      else if (/\bknowledge\b|savant/i.test(lower)) macroId = 'organize-knowledge';
      else if (/\blife\b/i.test(lower) && !/\ball\b/i.test(lower)) macroId = 'organize-life';

      if (batchApi && typeof batchApi.runMacro === 'function') {
        const res = batchApi.runMacro(macroId);
        usedBatchMacro = true;
        actionType = `macro:${macroId}`;
        mutations.push((res && res.summary) || `Executed ${macroId}`);
      }
    }

    // 2. Fitness EDITH zone + Protein + Hevy Pro Sync (can chain, e.g. "focus lumbar and sync hevy")
    const zoneIntent = resolveZoneIntent(lower);
    const wantsProtein = /\b(log|add|track)\b.*\bprotein\b|\+\s*\d+\s*g\s*protein|\+40g/i.test(lower);
    const wantsHevy = /\bhevy\b|\bpush\s*routine\b|\bsync\s*routine/i.test(lower) && !/\bwhat\b|\bstatus\b|\bcheck\b/i.test(lower);
    const wantsZoneFocus = Boolean(zoneIntent) && (
      /\bfocus\b|\bselect\b|\bhighlight\b|\binspect\b|\bshow\b|\bswitch\b|\bedith\b/i.test(lower) ||
      lower === zoneIntent ||
      /\b(lumbar|shoulders?|quads?|recover(?:y)?)\b/i.test(lower)
    );

    if (mutations.length === 0 && (wantsZoneFocus || wantsProtein || wantsHevy)) {
      if (prevDomain !== 'fitness') {
        navigateToScreen('fitness');
      }

      if (wantsZoneFocus && domainsApi && typeof domainsApi.selectFitnessZone === 'function') {
        const selectedId = domainsApi.selectFitnessZone(zoneIntent);
        const stAfter = domainsApi.getState();
        const zm = stAfter.fitnessZoneMeta;
        const readiness = zm ? zm.shortReadiness : '';
        const statusTag = zm && zm.readiness < 90 ? ' caution' : ' nominal';
        actionType = 'fitness:zone';
        mutations.push(`Selected ${zm ? zm.label : selectedId} EDITH zone (${readiness}${statusTag})`);
      }

      if (wantsProtein && domainsApi && typeof domainsApi.logFitnessProtein === 'function') {
        const gramsMatch = lower.match(/(\d+)\s*g/);
        const grams = gramsMatch ? Number(gramsMatch[1]) : 40;
        const macroRes = domainsApi.logFitnessProtein(grams);
        actionType = 'fitness:protein';
        mutations.push(`Logged +${macroRes.addedGrams}g protein (${macroRes.proteinG}g/${macroRes.proteinGoal}g P · ${macroRes.calories} kcal)`);
      }

      if (wantsHevy && domainsApi && typeof domainsApi.syncHevyRoutines === 'function') {
        const mode = /\bpush\b|\bqueue\b|\bdeload\b/i.test(lower) ? 'push' : 'sync';
        const hevyRes = domainsApi.syncHevyRoutines(mode);
        actionType = 'fitness:hevy';
        mutations.push(mode === 'push'
          ? `Queued Hevy ${hevyRes.pushedRoutine || hevyRes.nextRoutine}`
          : `Synced Hevy Pro (${hevyRes.lastSync})`);
      }
    }

    // 3. School Brightspace: Send to Life Spine / Switch Course
    if (mutations.length === 0) {
      const wantsSendToLife = /\bsend\b.*\blife\b|\badd\b.*\b(chem|phys|cs|brightspace|coursework).*\blife\b|\bsync\s*spine\b|\bpromote\b.*\b(chem|phys|brightspace)\b/i.test(lower);
      const courseIntent = resolveBrightspaceCourseIntent(lower);
      const wantsCourseSwitch = Boolean(courseIntent) && (
        /\bswitch\b|\bfilter\b|\bshow\b|\bopen\b|\bselect\b|\bbrightspace\b/i.test(lower) ||
        /^(phys|chem|cs|math|phil)/i.test(lower)
      );

      if (wantsCourseSwitch && domainsApi && typeof domainsApi.selectBrightspaceCourse === 'function') {
        if (prevDomain !== 'school') navigateToScreen('school');
        const nextCourse = domainsApi.selectBrightspaceCourse(courseIntent);
        actionType = 'school:course';
        mutations.push(`Switched Brightspace portal to ${nextCourse === 'all' ? 'All Courses' : nextCourse}`);
      }

      if (wantsSendToLife && domainsApi) {
        if (typeof domainsApi.sendBrightspaceToLife === 'function') {
          const sent = domainsApi.sendBrightspaceToLife();
          if (sent) {
            actionType = 'school:send-life';
            mutations.push(`Sent "${sent.title}" to Life Spine`);
          }
        } else if (typeof domainsApi.addLifeTask === 'function') {
          const added = domainsApi.addLifeTask('CHEM-107 Partial Lab Report 1 & 2 — Methods / Intro', 'CHEM-107 · Brightspace');
          if (added) {
            actionType = 'school:send-life';
            mutations.push(`Sent "${added.text}" to Life Spine`);
          }
        }
      }
    }

    // 4. Knowledge Savant Olympus views
    if (mutations.length === 0 && /\b(knowledge\s*graph|8094|abilities|8092|context\s*ast|\bast\b|8093|olympus(?:\s*console)?)\b/i.test(lower)) {
      let viewKey = 'graph';
      if (/\babilities\b|8092/i.test(lower)) viewKey = 'abilities';
      else if (/\bast\b|8093|context/i.test(lower)) viewKey = 'ast';
      else if (/\bolympus\b|\bconsole\b/i.test(lower)) viewKey = 'console';
      const switched = switchSavantOlympusView(viewKey);
      actionType = `knowledge:${switched.id}`;
      mutations.push(`Switched Savant Olympus to ${switched.label}`);
    }

    // 5. Cross-screen navigation
    if (mutations.length === 0) {
      const navPatterns = [
        { key: 'pipelines', re: /\bpipelines?\b|\bdag\b/i, label: 'Engine · Pipelines' },
        { key: 'fleet', re: /\bfleet\b|\bharnesses?\b/i, label: 'Engine · Fleet' },
        { key: 'overview', re: /\boverview\b/i, label: 'Engine · Overview' },
        { key: 'system', re: /\bsystem\b|\boptics\b/i, label: 'Engine · System' },
        { key: 'orbital', re: /\borbital\b|\bengine\s*map\b/i, label: 'Engine · Map' },
        { key: 'engine', re: /\bengine\b/i, label: 'Engine' },
        { key: 'knowledge', re: /\bknowledge\b|\bsavant\b|\bvault\b/i, label: 'Knowledge · Savant' },
        { key: 'school', re: /\bschool\b|\bbrightspace\b|\bgradescope\b/i, label: 'School' },
        { key: 'fitness', re: /\bfitness\b|\bedith\b|\bworkout\b|\bmuay\s*thai\b/i, label: 'Fitness' },
        { key: 'money', re: /\bmoney\b|\bpapertrade\b|\balpaca\b/i, label: 'Money' },
        { key: 'life', re: /\blife\b|\bspine\b|\bhome\b/i, label: 'Life' }
      ];
      const hasNavVerb = /\b(go\s*to|open|switch\s*to|show|navigate\s*to|jump\s*to|view|back\s*to)\b/i.test(lower)
        || /^(life|school|fitness|money|knowledge|engine|pipelines|fleet|overview|system|orbital)$/i.test(lower);

      if (hasNavVerb) {
        const hit = navPatterns.find((p) => p.re.test(lower));
        if (hit) {
          navigateToScreen(hit.key);
          actionType = `navigate:${hit.key}`;
          mutations.push(`Navigated to ${hit.label}`);
        }
      }
    }

    const mutated = mutations.length > 0;
    const mutationSummary = mutated ? mutations.join(' & ') : '';

    if (mutated) {
      lastUndoEntry = {
        summary: mutationSummary,
        prevDomain,
        prevTab,
        prevSnapshot,
        prevKnowledgeDoc,
        usedBatchMacro
      };
      showMutationPopup(mutationSummary);
    }

    const postCtx = refreshContext();
    const replyText = buildGroundedReply(lower, postCtx, mutationSummary);

    return {
      text: replyText,
      domain: postCtx.domain,
      action: actionType,
      mutated,
      mutationSummary,
      context: postCtx,
      canUndo: Boolean(lastUndoEntry)
    };
  }

  function buildGroundedReply(lower, ctx, mutationSummary) {
    const st = ctx.state || {};

    if (mutationSummary) {
      return `${mutationSummary}. Active context is now ${ctx.pillarLabel} (${ctx.detail}).`;
    }

    if (/gradescope|iclicker|brightspace|chem|phys|cs\s*220|degreeworks|school/i.test(lower)) {
      const openDue = (st.schoolDueItems || []).filter((s) => !s.done).length;
      return `School snapshot (Binghamton Biochem '30): Brightspace D2L (le 1.97 / lp 1.63, 102 synced items across 12 org-units), Gradescope Quiz 1 at 7.5/15.0, iClicker PHYS 100% / CHEM 40%, DegreeWorks 44% Reqs / 29% Credits, and ${openDue} open due items.`;
    }

    if (/fitdays|mfp|myfitnesspal|macro|protein|calorie|hevy|edith|lumbar|shoulder|readiness|fitness/i.test(lower)) {
      const m = st.fitnessMacros || { calories: 2420, calorieGoal: 2500, proteinG: 182, proteinGoal: 190, carbsG: 260, fatG: 68 };
      const fd = st.fitdaysMetrics || { weightLbs: 140.2, bodyFatPct: 10.1, smmLbs: 59.8, visceralFat: 2 };
      const zm = st.fitnessZoneMeta || { label: 'Core & Guard', shortReadiness: '95%' };
      return `Fitness EDITH telemetry: Selected zone ${zm.label} (${zm.shortReadiness}). Fitdays: ${fd.weightLbs} lbs · ${fd.bodyFatPct}% BF · ${fd.smmLbs} lb SMM. MyFitnessPal: ${m.calories}/${m.calorieGoal} kcal · ${m.proteinG}/${m.proteinGoal}g P · ${m.carbsG}g C · ${m.fatG}g F. Hevy Pro: Push / Pull / Legs (Next: ${(st.hevyState && st.hevyState.nextRoutine) || 'Pull B'}).`;
    }

    if (/papertrade|8768|money|cash|equity|openrouter|\$5|alpaca/i.test(lower)) {
      const account = st.paperAccount;
      return account ? `Money posture: Papertrade equity $${account.equity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} across ${account.holdings} positions with $${account.cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} cash.` : 'Money account is unavailable.';
    }

    if (/savant|olympus|8094|8090|8092|8093|knowledge|vault|ast/i.test(lower)) {
      return `Knowledge Savant Olympus: Knowledge Graph :8094, Savant Server :8090 (16 ctx_repos, 4,016 ctx_files, 4,341 ctx_chunks), Abilities :8092 (-54% prompt tokens), and Context AST :8093. Current view: ${detectSavantViewLabel()}.`;
    }

    if (/engine|harness|fleet|pipeline|antigravity|hermes/i.test(lower)) {
      return `Engine control plane: ${(window.VetaV3Shell?.getHarnesses() || []).length} harnesses (${(window.VetaV3Shell?.getHarnesses() || []).filter(h => h.mapped).length} mapped · ${(window.VetaV3Shell?.getHarnesses() || []).filter(h => h.cluster === 'local').length} local), animated character mascots per harness, Thinking Orbs dedicated strictly to your active messaged harness, and active sector ${detectEngineDetail(ctx.activeTab)}.`;
    }

    const openLife = (st.lifeTasks || []).filter((t) => !t.done).length;
    return `Athena online on ${ctx.pillarLabel} (${ctx.detail}). Ask me anything — study strategy (CHEM-107 / PHYS-131), training recovery (EDITH + Hevy Pro), VetaVault notes, Papertrade :8768 risk, or screen commands like "focus lumbar", "log +40g protein", "sync hevy", or "switch to Knowledge Graph :8094". Life Spine has ${openLife} open priorities.`;
  }

  function ask(text) {
    const clean = String(text || '').trim();
    const preContext = readLiveContext();
    ensureDrawerElements();

    if (!clean) {
      return {
        text: 'Enter a question or screen control command.',
        domain: preContext.domain,
        action: 'noop',
        mutated: false,
        mutationSummary: '',
        context: preContext,
        canUndo: Boolean(lastUndoEntry)
      };
    }

    setMascotThinking(true);
    appendMessageDom('user', clean, null);
    history.push({
      id: `user-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: Date.now(),
      context: { domain: preContext.domain, detail: preContext.detail },
      mutation: null
    });

    const reply = executeCommand(clean, preContext);
    appendMessageDom('assistant', reply.text, reply.mutationSummary || null);
    history.push({
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      text: reply.text,
      timestamp: Date.now(),
      context: { domain: reply.domain, detail: reply.context.detail },
      mutation: reply.mutationSummary || null
    });
    const resetTimer = setTimeout(() => setMascotThinking(false), 900);
    if (resetTimer && typeof resetTimer.unref === 'function') resetTimer.unref();

    return reply;
  }

  function open() {
    drawerOpen = true;
    const refs = ensureDrawerElements();
    if (refs && refs.drawer) {
      refs.drawer.hidden = false;
      refs.drawer.setAttribute('data-open', 'true');
      refs.drawer.setAttribute('aria-hidden', 'false');
      refs.drawer.classList.add('is-open');
    }
    refreshContext();
    if (refs && refs.input && typeof refs.input.focus === 'function') {
      refs.input.focus();
    }
    return true;
  }

  function close() {
    drawerOpen = false;
    if (typeof document !== 'undefined') {
      const drawer = document.getElementById('veta-ai-drawer');
      if (drawer) {
        drawer.hidden = true;
        drawer.setAttribute('data-open', 'false');
        drawer.setAttribute('aria-hidden', 'true');
        drawer.classList.remove('is-open');
      }
    }
    return false;
  }

  function toggle() {
    return drawerOpen ? close() : open();
  }

  function isOpen() {
    return drawerOpen;
  }

  function getHistory() {
    return history.map((entry) => ({ ...entry }));
  }

  function bindGlobalListeners() {
    if (typeof window === 'undefined' || window.__vetaAIListenersBound) return;
    window.__vetaAIListenersBound = true;

    window.addEventListener('veta:domain-change', refreshContext);
    window.addEventListener('veta:tab-change', refreshContext);
    window.addEventListener('veta:domains-rendered', refreshContext);
    window.addEventListener('veta:harness-select', refreshContext);

    if (typeof document !== 'undefined') {
      document.addEventListener('click', (e) => {
        const target = e && e.target && typeof e.target.closest === 'function'
          ? e.target.closest('#veta-ai-toggle, #btn-veta-ai, [data-ai-toggle]')
          : null;
        if (target) {
          e.preventDefault();
          toggle();
        }
      });
    }
  }

  function initAssistant() {
    ensureDrawerElements();
    ensurePopupElements();
    refreshContext();
    bindGlobalListeners();
  }

  window.__vetaAI = {
    open,
    close,
    toggle,
    isOpen,
    refreshContext,
    ask,
    getHistory
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAssistant);
    } else {
      initAssistant();
    }
  }
})();
