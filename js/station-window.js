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
    var names = ['Today', 'Week', 'Goals'];
    var buttons = names.map(function (name) {
      var b = tab(name, false);
      b.dataset.testid = 'life-tab-' + name.toLowerCase();
      return b;
    });
    function select(name, update) {
      buttons.forEach(function (button) { button.setAttribute('aria-selected', button.textContent.toLowerCase() === name ? 'true' : 'false'); });
      shell.dataset.pane = name;
      var title = shell.querySelector('.life-section-title'); if (title) title.textContent = name === 'week' ? 'This week' : 'Goals';
      shell.querySelectorAll('[data-life-pane]').forEach(function (pane) { pane.hidden = pane.dataset.lifePane !== name; });
      if (update) { var url = new URL(window.location.href); if (name === 'today') url.searchParams.delete('life'); else url.searchParams.set('life', name); history.replaceState(null, '', url); }
    }
    buttons.forEach(function (button) { button.addEventListener('click', function () { select(button.textContent.toLowerCase(), true); }); bar.appendChild(button); });
    win.insertBefore(bar, shell);
    var initial = new URLSearchParams(window.location.search).get('life');
    select(initial === 'week' || initial === 'goals' ? initial : 'today', false);
  }

  function schoolTabs(win, shell) {
    var bar = el('div', 'veta-station-tabs liquid-glass');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', 'School sections');
    var names = ['Board', 'Calendar', 'Courses'];
    var buttons = names.map(function (name) {
      var b = tab(name, false);
      b.dataset.testid = 'school-tab-' + name.toLowerCase();
      return b;
    });
    function select(name, update) {
      var pane = name === 'calendar' || name === 'courses' ? name : 'board';
      buttons.forEach(function (button) {
        button.setAttribute('aria-selected', button.textContent.toLowerCase() === pane ? 'true' : 'false');
      });
      shell.dataset.pane = pane;
      shell.querySelectorAll('[data-school-pane]').forEach(function (node) {
        node.hidden = node.getAttribute('data-school-pane') !== pane;
      });
      if (update) {
        var url = new URL(window.location.href);
        url.searchParams.set('school', pane);
        history.replaceState(null, '', url);
      }
    }
    buttons.forEach(function (button) {
      button.addEventListener('click', function () { select(button.textContent.toLowerCase(), true); });
      bar.appendChild(button);
    });
    win.insertBefore(bar, shell);
    var initial = new URLSearchParams(window.location.search || '').get('school');
    select(initial || 'board', false);
  }

  function fitnessTabs(win, shell) {
    var bar = el('div', 'veta-station-tabs liquid-glass');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', 'Fitness sections');
    var names = [
      { id: 'summary', label: 'Summary' },
      { id: 'workouts', label: 'Workouts' },
      { id: 'trends', label: 'Trends' }
    ];
    var buttons = names.map(function (item) {
      var b = tab(item.label, false);
      b.dataset.testid = 'fitness-tab-' + item.id;
      return b;
    });
    function select(name, update) {
      var pane = name === 'workouts' || name === 'trends' ? name : 'summary';
      buttons.forEach(function (button, index) {
        button.setAttribute('aria-selected', names[index].id === pane ? 'true' : 'false');
      });
      shell.dataset.pane = pane;
      shell.querySelectorAll('[data-fitness-pane]').forEach(function (node) {
        node.hidden = node.getAttribute('data-fitness-pane') !== pane;
      });
      if (update) {
        var url = new URL(window.location.href);
        url.searchParams.set('fitness', pane);
        history.replaceState(null, '', url);
      }
      if (window.dispatchEvent && window.CustomEvent) {
        window.dispatchEvent(new CustomEvent('veta:station-pane', { detail: { id: 'fitness', pane: pane } }));
      }
    }
    buttons.forEach(function (button, index) {
      button.addEventListener('click', function () { select(names[index].id, true); });
      bar.appendChild(button);
    });
    win.insertBefore(bar, shell);
    var initial = new URLSearchParams(window.location.search || '').get('fitness');
    select(initial || 'summary', false);
  }

  function moneyTabs(win, shell) {
    var bar = el('div', 'veta-station-tabs liquid-glass');
    bar.setAttribute('role', 'tablist');
    bar.setAttribute('aria-label', 'Money sections');
    var names = [
      { id: 'stocks', label: 'Stocks' },
      { id: 'budget', label: 'Budget' },
      { id: 'paper', label: 'Paper trade' }
    ];
    var buttons = names.map(function (item) {
      var b = tab(item.label, false);
      b.dataset.testid = 'money-tab-' + item.id;
      return b;
    });
    function select(name, update) {
      var pane = name === 'budget' || name === 'paper' ? name : 'stocks';
      buttons.forEach(function (button, index) {
        button.setAttribute('aria-selected', names[index].id === pane ? 'true' : 'false');
      });
      shell.dataset.pane = pane;
      shell.querySelectorAll('[data-money-pane]').forEach(function (node) {
        node.hidden = node.getAttribute('data-money-pane') !== pane;
      });
      if (update) {
        var url = new URL(window.location.href);
        url.searchParams.set('money', pane);
        history.replaceState(null, '', url);
      }
      if (window.dispatchEvent && window.CustomEvent) {
        window.dispatchEvent(new CustomEvent('veta:station-pane', { detail: { id: 'money', pane: pane } }));
      }
    }
    buttons.forEach(function (button, index) {
      button.addEventListener('click', function () { select(names[index].id, true); });
      bar.appendChild(button);
    });
    win.insertBefore(bar, shell);
    var initial = new URLSearchParams(window.location.search || '').get('money');
    select(initial || 'stocks', false);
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
      else if (panel.id === 'panel-school') schoolTabs(win, shell);
      else if (panel.id === 'panel-fitness') fitnessTabs(win, shell);
      else if (panel.id === 'panel-money') moneyTabs(win, shell);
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
