/**
 * VetaOS Mass Organization, Multi-Select Batch Engine & Macro Controller
 * Coordinates multi-select (including Shift+Click ranges), atomic bulk actions,
 * 6 Big Commands (macros) with dry-run previews, Undo (Cmd+Z) snapshot stack,
 * floating bulk action bar (#veta-bulk-bar), and toast notifications (#veta-toast-region).
 * Zero external network calls and zero unsafe HTML string injection.
 */
(() => {
  'use strict';

  const MAX_UNDO_STACK = 30;
  const TOAST_TTL_MS = 8000;

  const MACROS = [
    {
      id: 'triage-all',
      title: 'Triage All Pillars',
      domain: 'all',
      badge: 'Global Macro',
      description: 'Promotes top open CHEM-107/PHYS-131 deadlines to Life, sorts Life by open/high priority, locks Core & Guard (95%), and verifies $5/day guardrails.'
    },
    {
      id: 'organize-school',
      title: 'Mass Organize School',
      domain: 'school',
      badge: '02 / School',
      description: 'Promotes top 3 open CHEM-107 / PHYS-131 deadlines to Life Spine, switches School filter to All Courses, and sorts incomplete items first.'
    },
    {
      id: 'organize-life',
      title: 'Mass Organize Life',
      domain: 'life',
      badge: '01 / Life',
      description: 'Sorts open/high-priority items to top, deduplicates priority titles, and locks morning focus anchors.'
    },
    {
      id: 'organize-fitness',
      title: 'Organize Combat Readiness',
      domain: 'fitness',
      badge: '03 / Fitness',
      description: 'Locks Core & Guard (95%) holographic zone and orders Muay Thai & Upper Push drills first.'
    },
    {
      id: 'organize-money',
      title: 'Verify Money & Spend Cap',
      domain: 'money',
      badge: '04 / Money',
      description: 'Filters Alpaca Long Bias signals and marks OpenRouter $5/day + ledger guardrails verified.'
    },
    {
      id: 'organize-knowledge',
      title: 'Cluster Savant Knowledge',
      domain: 'knowledge',
      badge: 'Knowledge',
      description: 'Routes to Knowledge, clears search/type filters, and selects savant-knowledge-dep-surface (Savant KG :8094).'
    }
  ];

  const SVG_NS = 'http://www.w3.org/2000/svg';

  /** @type {Map<string, { domain: string, id: string }>} */
  const selectedMap = new Map();
  /** @type {{ domain: string, id: string } | null} */
  let lastAnchor = null;
  /** @type {Array<{ snapshot: object | null, selectedBefore: Array<{ domain: string, id: string }>, label: string, macroId?: string, prevDomain?: string }>} */
  const undoStack = [];
  let toastTimer = null;

  function makeKey(domain, id) {
    return `${String(domain || '').trim()}::${String(id || '').trim()}`;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function createCheckSvg() {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', '10');
    svg.setAttribute('height', '10');
    svg.setAttribute('viewBox', '0 0 12 12');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M2.5 6.2L4.9 8.6L9.5 3.6');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.9');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);
    return svg;
  }

  function getActiveDomainFallback() {
    if (window.__vetaTabs && window.__vetaTabs.activeDomain) {
      return String(window.__vetaTabs.activeDomain);
    }
    const shell = document.getElementById('v4-viewport-shell');
    if (shell) {
      return shell.getAttribute('data-domain') || 'life';
    }
    return 'life';
  }

  function getDomainsController() {
    return window.__vetaDomains || null;
  }

  function syncSelectionDom() {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    const toggles = document.querySelectorAll('.veta-select-toggle[data-select-id][data-select-domain]');
    toggles.forEach((toggle) => {
      const d = toggle.getAttribute('data-select-domain') || '';
      const id = toggle.getAttribute('data-select-id') || '';
      const active = selectedMap.has(makeKey(d, id));
      toggle.classList.toggle('is-selected', active);
      toggle.setAttribute('aria-checked', String(active));
      if (active) {
        if (toggle.childNodes.length === 0) {
          toggle.appendChild(createCheckSvg());
        }
      } else {
        toggle.replaceChildren();
      }

      let row = typeof toggle.closest === 'function'
        ? toggle.closest('.veta-check-row, .veta-schedule-row')
        : toggle.parentNode;
      if (!row && toggle.parentNode && toggle.parentNode.classList) {
        row = toggle.parentNode;
      }
      if (row && row.classList) {
        row.classList.toggle('is-selected', active);
      }
    });
  }

  function getOrCreateBulkBar() {
    if (typeof document === 'undefined') return null;
    let bar = document.getElementById('veta-bulk-bar');
    if (!bar) {
      bar = el('div', 'veta-bulk-bar v4-liquid-glass');
      bar.id = 'veta-bulk-bar';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Bulk selection actions');
      bar.hidden = true;
      const host = document.getElementById('v4-viewport-shell') || document.body;
      if (host) host.appendChild(bar);
    }
    return bar;
  }

  function getOrCreateToastRegion() {
    if (typeof document === 'undefined') return null;
    let region = document.getElementById('veta-toast-region');
    if (!region) {
      region = el('div', 'veta-toast-region');
      region.id = 'veta-toast-region';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      region.setAttribute('aria-atomic', 'true');
      region.hidden = true;
      const host = document.getElementById('v4-viewport-shell') || document.body;
      if (host) host.appendChild(region);
    }
    return region;
  }

  function dismissToast() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    const region = typeof document !== 'undefined' ? document.getElementById('veta-toast-region') : null;
    if (region) {
      region.replaceChildren();
      region.hidden = true;
    }
  }

  function showToast(message, canUndo = false) {
    const region = getOrCreateToastRegion();
    if (!region) return null;

    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }

    const toast = el('div', 'veta-toast v4-liquid-glass');
    const msgSpan = el('span', 'veta-toast-msg', String(message || ''));
    const actions = el('div', 'veta-toast-actions');

    if (canUndo && undoStack.length > 0) {
      const undoBtn = el('button', 'obs-btn obs-btn-pill is-primary veta-toast-undo', 'Undo (⌘Z)');
      undoBtn.setAttribute('type', 'button');
      undoBtn.setAttribute('data-toast-undo', '1');
      undoBtn.addEventListener('click', () => undo());
      actions.appendChild(undoBtn);
    }

    const closeBtn = el('button', 'obs-btn obs-btn-pill obs-btn-ghost veta-toast-dismiss', '×');
    closeBtn.setAttribute('type', 'button');
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.addEventListener('click', () => dismissToast());
    actions.appendChild(closeBtn);

    toast.append(msgSpan, actions);
    region.replaceChildren(toast);
    region.hidden = false;

    toastTimer = setTimeout(() => {
      dismissToast();
    }, TOAST_TTL_MS);
    if (toastTimer && typeof toastTimer.unref === 'function') {
      toastTimer.unref();
    }

    return toast;
  }

  function renderBulkBar() {
    const bar = getOrCreateBulkBar();
    if (!bar) return null;

    const count = selectedMap.size;
    if (count === 0) {
      bar.hidden = true;
      bar.replaceChildren();
      return bar;
    }

    const domains = [];
    selectedMap.forEach((entry) => {
      if (!domains.includes(entry.domain)) domains.push(entry.domain);
    });
    const domainLabel = domains.length === 1 ? domains[0] : domains.join('+');

    const countPill = el('span', 'veta-bulk-count v4-badge is-blue', `${count} selected · ${domainLabel}`);

    const btnComplete = el('button', 'obs-btn obs-btn-pill is-primary', 'Complete');
    btnComplete.setAttribute('type', 'button');
    btnComplete.setAttribute('data-bulk-action', 'complete');
    btnComplete.addEventListener('click', () => executeBulk('complete'));

    const btnPromote = el('button', 'obs-btn obs-btn-pill', 'Promote -> Life');
    btnPromote.setAttribute('type', 'button');
    btnPromote.setAttribute('data-bulk-action', 'promote-life');
    btnPromote.addEventListener('click', () => executeBulk('promote-life'));

    const btnHigh = el('button', 'obs-btn obs-btn-pill', 'Priority: High');
    btnHigh.setAttribute('type', 'button');
    btnHigh.setAttribute('data-bulk-action', 'priority-high');
    btnHigh.addEventListener('click', () => executeBulk('priority-high'));

    const btnClear = el('button', 'obs-btn obs-btn-pill obs-btn-ghost', 'Clear');
    btnClear.setAttribute('type', 'button');
    btnClear.setAttribute('data-bulk-action', 'clear');
    btnClear.addEventListener('click', () => clearSelection());

    bar.replaceChildren(countPill, btnComplete, btnPromote, btnHigh, btnClear);
    bar.hidden = false;
    return bar;
  }

  function toggleSelect(domain, id, isShift = false) {
    const cleanDomain = String(domain || '').trim();
    const cleanId = String(id || '').trim();
    if (!cleanDomain || !cleanId) return getSelectedCount();

    const domainsApi = getDomainsController();
    if (isShift && lastAnchor && lastAnchor.domain === cleanDomain && domainsApi && typeof domainsApi.getSelectableIds === 'function') {
      const visibleIds = domainsApi.getSelectableIds(cleanDomain) || [];
      const startIdx = visibleIds.indexOf(lastAnchor.id);
      const endIdx = visibleIds.indexOf(cleanId);
      if (startIdx !== -1 && endIdx !== -1) {
        const lo = Math.min(startIdx, endIdx);
        const hi = Math.max(startIdx, endIdx);
        visibleIds.slice(lo, hi + 1).forEach((rangeId) => {
          selectedMap.set(makeKey(cleanDomain, rangeId), { domain: cleanDomain, id: rangeId });
        });
        syncSelectionDom();
        renderBulkBar();
        return getSelectedCount();
      }
    }

    const key = makeKey(cleanDomain, cleanId);
    if (selectedMap.has(key)) {
      selectedMap.delete(key);
    } else {
      selectedMap.set(key, { domain: cleanDomain, id: cleanId });
    }
    lastAnchor = { domain: cleanDomain, id: cleanId };

    syncSelectionDom();
    renderBulkBar();
    return getSelectedCount();
  }

  function selectAllVisible(domain) {
    const targetDomain = String(domain || getActiveDomainFallback()).trim().toLowerCase();
    const domainsApi = getDomainsController();
    if (!domainsApi || typeof domainsApi.getSelectableIds !== 'function') return 0;

    const ids = domainsApi.getSelectableIds(targetDomain) || [];
    ids.forEach((id) => {
      selectedMap.set(makeKey(targetDomain, id), { domain: targetDomain, id });
    });
    if (ids.length > 0) {
      lastAnchor = { domain: targetDomain, id: ids[0] };
    }
    syncSelectionDom();
    renderBulkBar();
    return ids.length;
  }

  function clearSelection() {
    selectedMap.clear();
    lastAnchor = null;
    syncSelectionDom();
    renderBulkBar();
    return 0;
  }

  function isSelected(domain, id) {
    return selectedMap.has(makeKey(domain, id));
  }

  function getSelectedCount() {
    return selectedMap.size;
  }

  function getSelectedItems() {
    return Array.from(selectedMap.values()).map((entry) => ({ domain: entry.domain, id: entry.id }));
  }

  function pushUndoEntry(entry) {
    undoStack.push(entry);
    while (undoStack.length > MAX_UNDO_STACK) {
      undoStack.shift();
    }
  }

  function executeBulk(action) {
    const selected = getSelectedItems();
    if (selected.length === 0) {
      return { changedCount: 0, summary: 'No items selected' };
    }

    const domainsApi = getDomainsController();
    if (!domainsApi || typeof domainsApi.applyBulkAction !== 'function' || typeof domainsApi.exportSnapshot !== 'function') {
      return { changedCount: 0, summary: 'Domains controller unavailable' };
    }

    const preSnapshot = domainsApi.exportSnapshot();
    const result = domainsApi.applyBulkAction(action, selected) || { changedCount: 0, summary: `Bulk ${action}` };

    pushUndoEntry({
      snapshot: preSnapshot,
      selectedBefore: selected,
      label: result.summary || `Bulk ${action}`
    });

    clearSelection();
    if (typeof domainsApi.renderAll === 'function') {
      domainsApi.renderAll();
    }
    renderBulkBar();
    showToast(result.summary || `Applied ${action} (${selected.length})`, true);
    return result;
  }

  function getMacros() {
    return MACROS.map((m) => ({ ...m }));
  }

  function dryRunMacro(macroId) {
    const macro = MACROS.find((m) => m.id === macroId);
    if (!macro) return null;

    const domainsApi = getDomainsController();
    const st = domainsApi && typeof domainsApi.getState === 'function' ? domainsApi.getState() : null;
    const steps = [];
    let affectedCount = 0;

    if (macro.id === 'triage-all' && st) {
      const existingTexts = new Set((st.lifeTasks || []).map((t) => t.text.trim().toLowerCase()));
      const schoolCandidates = (st.schoolDueItems || []).filter(
        (item) => !item.done && (item.course === 'CHEM-107' || item.course === 'PHYS-131') && !existingTexts.has(item.text.trim().toLowerCase())
      );
      const promoCount = Math.min(3, schoolCandidates.length);
      const openLife = (st.lifeTasks || []).filter((t) => !t.done).length;
      const zoneShift = st.fitnessZone === 'core-combat' ? 0 : 1;
      const openGuards = (st.moneyGuardrails || []).filter((g) => !g.done && /\$5\/day|ledger|openrouter/i.test(g.text)).length;
      affectedCount = promoCount + openLife + zoneShift + openGuards;
      steps.push(`Promote ${promoCount} open CHEM-107/PHYS-131 deadlines to Life`);
      steps.push(`Sort ${openLife} open Life priorities to top`);
      steps.push(zoneShift ? 'Lock Fitness Core & Guard (95%) zone' : 'Confirm Fitness Core & Guard (95%) lock');
      steps.push(`Verify ${openGuards} Money $5/day guardrails`);
    } else if (macro.id === 'organize-school' && st) {
      const existingTexts = new Set((st.lifeTasks || []).map((t) => t.text.trim().toLowerCase()));
      const promoCount = Math.min(
        3,
        (st.schoolDueItems || []).filter(
          (item) => !item.done && (item.course === 'CHEM-107' || item.course === 'PHYS-131') && !existingTexts.has(item.text.trim().toLowerCase())
        ).length
      );
      const openSchool = (st.schoolDueItems || []).filter((s) => !s.done).length;
      affectedCount = promoCount + openSchool + (st.schoolCourse !== 'all' ? 1 : 0);
      steps.push(`Promote ${promoCount} open CHEM-107/PHYS-131 items to Life Spine`);
      steps.push('Reset School filter to All Courses & sort incomplete first');
    } else if (macro.id === 'organize-life' && st) {
      const seen = new Set();
      let dupes = 0;
      (st.lifeTasks || []).forEach((t) => {
        const key = t.text.trim().toLowerCase();
        if (seen.has(key)) dupes += 1;
        else seen.add(key);
      });
      const openAnchors = (st.routineAnchors || []).filter((r) => !r.done && /primal|fresh wax|\$5\/day/i.test(r.text)).length;
      affectedCount = dupes + (st.lifeTasks || []).length + openAnchors;
      steps.push(`Sort ${(st.lifeTasks || []).length} Life priorities (open/high first)`);
      steps.push(`Remove ${dupes} duplicate priority title(s)`);
      steps.push(`Lock ${openAnchors} morning focus anchor(s)`);
    } else if (macro.id === 'organize-fitness' && st) {
      const combatDrills = (st.fitnessExercises || []).filter(
        (ex) => ex.zone === 'core-combat' || ex.zone === 'upper-push' || /muay thai/i.test(ex.day)
      ).length;
      affectedCount = combatDrills + (st.fitnessZone !== 'core-combat' ? 1 : 0);
      steps.push('Lock Core & Guard (95%) anatomical zone');
      steps.push(`Prioritize ${combatDrills} Muay Thai & Upper Push drills`);
    } else if (macro.id === 'organize-money' && st) {
      const openGuards = (st.moneyGuardrails || []).filter((g) => !g.done && /\$5\/day|ledger|openrouter/i.test(g.text)).length;
      affectedCount = openGuards + (st.moneyFilter !== 'Long Bias' ? 1 : 0);
      steps.push('Filter Alpaca screener signals to Long Bias');
      steps.push(`Verify ${openGuards} OpenRouter $5/day & ledger guardrail(s)`);
    } else if (macro.id === 'organize-knowledge') {
      affectedCount = 1;
      steps.push('Route to Knowledge · Savant');
      steps.push('Clear search/type/tag filters');
      steps.push('Select savant-knowledge-dep-surface (Savant KG :8094)');
    }

    return {
      id: macro.id,
      title: macro.title,
      domain: macro.domain,
      description: macro.description,
      affectedCount,
      steps,
      summary: `${macro.title}: ${affectedCount} item(s) affected`
    };
  }

  function executeKnowledgeMacro() {
    if (window.__vetaTabs && typeof window.__vetaTabs.selectVetaDomain === 'function') {
      window.__vetaTabs.selectVetaDomain('knowledge');
    } else if (window.__vetaDomains && typeof window.__vetaDomains.routeToDomain === 'function') {
      window.__vetaDomains.routeToDomain('knowledge');
    }

    if (typeof document !== 'undefined') {
      const searchInput = document.getElementById('knowledge-search-input');
      if (searchInput) {
        searchInput.value = '';
        if (typeof searchInput.dispatchEvent === 'function' && typeof Event === 'function') {
          searchInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      const allTypeBtn = document.querySelector('[data-knowledge-type="all"]');
      if (allTypeBtn && typeof allTypeBtn.click === 'function') {
        allTypeBtn.click();
      }
      const savantCard = document.querySelector('#knowledge-savant-strip [data-savant-doc="savant-knowledge-dep-surface"]');
      if (savantCard && typeof savantCard.click === 'function') {
        savantCard.click();
      }
    }

    return {
      changedCount: 1,
      summary: 'Clustered Savant Knowledge -> Savant KG :8094'
    };
  }

  function runMacro(macroId) {
    const macro = MACROS.find((m) => m.id === macroId);
    if (!macro) return null;

    const domainsApi = getDomainsController();
    const prevDomain = getActiveDomainFallback();
    const preSnapshot = domainsApi && typeof domainsApi.exportSnapshot === 'function'
      ? domainsApi.exportSnapshot()
      : null;

    let result;
    if (macro.id === 'organize-knowledge') {
      result = executeKnowledgeMacro();
    } else if (domainsApi && typeof domainsApi.runPillarMacro === 'function') {
      result = domainsApi.runPillarMacro(macro.id);
    } else {
      result = { changedCount: 0, summary: `${macro.title} unavailable` };
    }

    pushUndoEntry({
      snapshot: preSnapshot,
      selectedBefore: getSelectedItems(),
      label: macro.title,
      macroId: macro.id,
      prevDomain
    });

    clearSelection();
    renderBulkBar();
    showToast(result && result.summary ? result.summary : `${macro.title} complete`, true);
    return result;
  }

  function undo() {
    if (undoStack.length === 0) {
      showToast('Nothing to undo', false);
      return null;
    }

    const entry = undoStack.pop();
    const domainsApi = getDomainsController();

    if (entry.snapshot && domainsApi && typeof domainsApi.importSnapshot === 'function') {
      domainsApi.importSnapshot(entry.snapshot);
    }

    if (entry.macroId === 'organize-knowledge' && entry.prevDomain && entry.prevDomain !== 'knowledge') {
      if (window.__vetaTabs && typeof window.__vetaTabs.selectVetaDomain === 'function') {
        window.__vetaTabs.selectVetaDomain(entry.prevDomain);
      }
    }

    selectedMap.clear();
    lastAnchor = null;
    if (Array.isArray(entry.selectedBefore) && entry.selectedBefore.length > 0) {
      entry.selectedBefore.forEach((item) => {
        if (item && item.domain && item.id) {
          selectedMap.set(makeKey(item.domain, item.id), { domain: item.domain, id: item.id });
        }
      });
      const last = entry.selectedBefore[entry.selectedBefore.length - 1];
      lastAnchor = { domain: last.domain, id: last.id };
    }

    syncSelectionDom();
    renderBulkBar();
    showToast(`Restored before: ${entry.label}`, undoStack.length > 0);
    return entry;
  }

  function bindGlobalListeners() {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    if (window.__vetaBatchListenersBound) return;
    window.__vetaBatchListenersBound = true;

    window.addEventListener('veta:domains-rendered', () => {
      syncSelectionDom();
      renderBulkBar();
    });

    window.addEventListener('veta:domain-change', () => {
      syncSelectionDom();
      renderBulkBar();
    });

    window.addEventListener('keydown', (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return;
      if (String(e.key || '').toLowerCase() !== 'z') return;

      const activeEl = typeof document !== 'undefined' ? document.activeElement : null;
      const tag = activeEl ? String(activeEl.tagName || '').toUpperCase() : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (activeEl && activeEl.isContentEditable)) {
        return;
      }

      if (undoStack.length > 0) {
        e.preventDefault();
        undo();
      }
    });
  }

  window.__vetaBatch = {
    MACROS,
    toggleSelect,
    selectAllVisible,
    clearSelection,
    isSelected,
    getSelectedCount,
    getSelectedItems,
    executeBulk,
    getMacros,
    dryRunMacro,
    runMacro,
    undo,
    getUndoStackDepth: () => undoStack.length,
    renderBulkBar,
    showToast,
    dismissToast
  };

  bindGlobalListeners();

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        syncSelectionDom();
        renderBulkBar();
      });
    } else {
      syncSelectionDom();
      renderBulkBar();
    }
  }
})();
