/* Station window. One glass sheet, pill tabs at the top. */
(function () {
  'use strict';

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function show(shell, pred) {
    [...shell.children].forEach(function (child) {
      if (child.classList.contains('veta-pillar-header')) {
        child.hidden = false;
        return;
      }
      child.hidden = !pred(child);
    });
  }

  function tab(label, selected) {
    var button = el('button', 'veta-station-tab', label);
    button.type = 'button';
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', selected ? 'true' : 'false');
    return button;
  }

  function pairTabs(win, shell, leftLabel, rightLabel, rightClass) {
    var bar = el('div', 'veta-station-tabs liquid-glass');
    bar.setAttribute('role', 'tablist');
    var left = tab(leftLabel, true);
    var right = tab(rightLabel, false);
    function select(button, pred) {
      left.setAttribute('aria-selected', button === left ? 'true' : 'false');
      right.setAttribute('aria-selected', button === right ? 'true' : 'false');
      show(shell, pred);
    }
    left.addEventListener('click', function () {
      select(left, function (child) { return !child.classList.contains(rightClass); });
    });
    right.addEventListener('click', function () {
      select(right, function (child) { return child.classList.contains(rightClass); });
    });
    bar.append(left, right);
    win.insertBefore(bar, shell);
    select(left, function (child) { return !child.classList.contains(rightClass); });
  }

  function lifeTabs(win, shell) {
    var bar = el('div', 'veta-station-tabs liquid-glass');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', 'Life sections');
    var today = tab('Today', true);
    var activity = tab('Activity', false);
    var queue = tab('Queue', false);
    function select(button, pred) {
      [today, activity, queue].forEach(function (item) {
        item.setAttribute('aria-selected', item === button ? 'true' : 'false');
      });
      shell.dataset.pane = button.textContent.toLowerCase();
      show(shell, pred);
    }
    today.addEventListener('click', function () {
      select(today, function (child) {
        return !child.classList.contains('veta-pillar-grid') && !child.classList.contains('veta-graphs-row');
      });
    });
    activity.addEventListener('click', function () {
      select(activity, function (child) { return child.classList.contains('veta-graphs-row'); });
    });
    queue.addEventListener('click', function () {
      select(queue, function (child) { return child.classList.contains('veta-pillar-grid'); });
    });
    bar.append(today, activity, queue);
    win.insertBefore(bar, shell);
    select(today, function (child) {
      return !child.classList.contains('veta-pillar-grid') && !child.classList.contains('veta-graphs-row');
    });
  }

  function hoistControls(win, shell) {
    var controls = shell.querySelector('.veta-school-controls');
    if (!controls) return false;
    controls.classList.add('veta-station-tabs', 'liquid-glass');
    controls.setAttribute('role', 'tablist');
    win.insertBefore(controls, shell);
    return true;
  }

  function wrap(panel) {
    if (!panel || panel.querySelector(':scope > .veta-station-window')) return;
    var shell = panel.querySelector('.veta-pillar-shell');
    if (!shell) return;
    var win = el('div', 'veta-station-window liquid-glass');
    panel.appendChild(win);
    win.appendChild(shell);
    if (!hoistControls(win, shell)) {
      if (panel.id === 'panel-life') lifeTabs(win, shell);
      else if (panel.id === 'panel-fitness') pairTabs(win, shell, 'Overview', 'Body', 'veta-body-hud-layout');
      else if (panel.id === 'panel-money') pairTabs(win, shell, 'Overview', 'Book', 'veta-pillar-grid');
      else {
        var bar = el('div', 'veta-station-tabs liquid-glass');
        bar.setAttribute('role', 'tablist');
        bar.appendChild(tab('Overview', true));
        win.insertBefore(bar, shell);
      }
    }
    if (window.VetaGlass) window.VetaGlass.mount();
  }

  function mount() {
    ['panel-life', 'panel-school', 'panel-fitness', 'panel-money', 'panel-knowledge', 'panel-settings'].forEach(function (id) {
      wrap(document.getElementById(id));
    });
  }

  window.addEventListener('veta:domains-rendered', mount);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
}());
