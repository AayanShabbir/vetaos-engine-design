(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const colors = {
    'CHEM-107': '#30D158',
    'PHYS-131': '#0A84FF',
    'MATH-224/225': '#FF9F0A',
    'PHIL-150': '#BF5AF2',
    'CHEM-105': '#FFD60A',
    'CS-220': '#64D2FF'
  };
  const prompts = {
    'sch-1': 'Review the reaction types and balance each equation. Calculate the required mole ratios and show your stoichiometry work. Check units and significant figures before submitting.',
    'sch-2': 'Write the Methods and Introduction for Labs 1–2. Explain the purpose of each experiment and the underlying chemical principles. Describe the procedure in past tense, including materials and measurements. Cite sources and review the report for clarity.',
    'sch-3': 'Review the Lab 03 procedure and identify key safety precautions. Study periodic trends and the assigned video before answering each quiz question. Check your responses before submitting.',
    'sch-4': 'Prepare a study sheet for Exam 1 covering kinematics and vectors. Include the principal equations, variable definitions and units. Work through a displacement problem and a vector-components example.',
    'sch-5': 'Complete the energy problems in WebAssign HW07–08. Draw a diagram for each situation and identify the system. Apply conservation of energy, show calculations and check units.',
    'sch-6': 'Review antiderivatives and the fundamental theorem of calculus. Sketch a function and interpret the area under its curve. Practice substitution and check each result by differentiation.',
    'sch-7': 'Read the assigned texts on technology, ethics and policy. Summarize the central argument and identify its supporting evidence. Choose a short quotation and explain one question for seminar discussion.'
  };

  function hashStr(str) {
    let h = 2166136261;
    const s = String(str || '');
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function classify(item) {
    const t = ((item && item.text ? item.text : '') + ' ' + (item && item.meta ? item.meta : '')).toLowerCase();
    if (/lab report|lab writeup|lab notebook|titration|calorimetry|collision/.test(t)) return 'lab';
    if (/quiz|\bcq\d/.test(t)) return 'quiz';
    if (/\blab\b/.test(t)) return 'lab';
    if (/study sheet|formula|exam prep|final exam/.test(t)) return 'exam';
    if (/webassign|energy/.test(t)) return 'homework';
    if (/calculus|integral|derivative|limits|series|taylor|parametric|partial|volumes|area between/.test(t)) return 'calculus';
    if (/motion|vector|projectile|newton|friction|momentum|rotational|torque|angular|oscillations|wave|electric/.test(t)) return 'physics';
    if (/reading|brief|plato|aristotle|descartes|hume|kant|essay|paper|ethics|virtue|free will|justice|debate|argument|validity|empiricism|moral/.test(t)) return 'reading';
    if (/problem|worksheet|practice|calculations|structure|stoichiometry|gas laws|geometry|bond|equilibrium|solubility|electrochemistry|reaction/.test(t)) return 'worksheet';
    return 'paragraph';
  }

  function prompt(item) {
    if (item && item.prompt) return item.prompt;
    if (item && prompts[item.id]) return prompts[item.id];
    const title = item && item.text ? item.text : 'this assignment';
    return 'Review the course material for ' + title + '. Identify the main concepts and work through the relevant examples. Show your reasoning and check your work before submitting.';
  }

  function shape(parent, name, attrs) {
    const n = document.createElementNS(NS, name);
    Object.keys(attrs).forEach((k) => n.setAttribute(k, String(attrs[k])));
    parent.appendChild(n);
    return n;
  }

  const artCache = new Map();

  function buildArtwork(item, color) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 56 72');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');

    const rect = (x, y, w, h, fill, rx) => {
      const attrs = { x, y, width: w, height: h, fill };
      if (rx) attrs.rx = rx;
      return shape(svg, 'rect', attrs);
    };
    const line = (x1, y1, x2, y2, stroke, width) =>
      shape(svg, 'line', { x1, y1, x2, y2, stroke: stroke || '#a5a7aa', 'stroke-width': width || '.7', 'stroke-linecap': 'round' });
    const path = (d, stroke, width, fill) =>
      shape(svg, 'path', { d, fill: fill || 'none', stroke: stroke || 'none', 'stroke-width': width || '.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });

    const id = item && item.id ? item.id : '';
    const title = item && item.text ? item.text : '';
    const seed = hashStr(id + '|' + title);
    const ink = '#243b5a';
    const softAccent = color + '2e';

    // Paper sheet + course stripe
    rect(0, 0, 56, 72, '#f7f7f5');
    rect(0, 0, 56, 4, color);

    // Assignment-specific header block (varies per item)
    const hdrW = 20 + (seed % 14);
    rect(7, 8, hdrW, 2.5, '#3b4148', 0.6);
    rect(7, 12.5, 30 + ((seed >> 3) % 13), 1.2, '#b0b4b9');
    rect(41, 8, 8, 2.5, softAccent, 0.8);

    // Tailored layouts for built-in sch-1..sch-7
    if (id === 'sch-1') {
      // CHEM-107 Stoichiometry & Reactions: chemical equation strokes + mole ratio table + check
      rect(7, 17, 42, 11, softAccent, 1.5);
      path('M11 24 C10 21 13 20 14 23 M17 22 h3 M18.5 20.5 v3 M23 20.5 h3 v4 h-3 M29 22.5 h5 M32.5 21 l2 1.5 -2 1.5 M38 20.5 l2 4 2 -4', color, '.9');
      line(7, 32, 49, 32, '#8b9096', '.8');
      for (let r = 0; r < 3; r += 1) {
        const y = 36 + r * 7;
        rect(7, y, 12, 4.5, '#e5e7ea', 0.8);
        line(22, y + 2.2, 36 + (r % 2) * 8, y + 2.2, '#91969c', '.75');
      }
      // Handwritten check & underline
      path('M40 53 l2.2 2.4 4.5 -5', ink, '1.1');
      path('M11 26.5 Q24 27.5 39 26', ink, '.65');
    } else if (id === 'sch-2') {
      // CHEM-107 Partial Lab Report: 2 sections (Intro + Methods) + flask figure + data table
      rect(7, 17, 18, 2, color, 0.5);
      line(7, 21, 31, 21, '#8c9197', '.7');
      line(7, 24, 28, 24, '#a7acb2', '.7');
      // Lab flask silhouette
      path('M39 17 h4 M40 17 v4 l-4 7 a1 1 0 0 0 .9 1.5 h8.2 a1 1 0 0 0 .9 -1.5 l-4 -7 v-4', '#5c636b', '.85', softAccent);
      rect(7, 32, 14, 2, color, 0.5);
      rect(7, 36, 42, 22, '#eceef0', 1);
      for (let y = 41; y <= 53; y += 6) line(7, y, 49, y, '#c8ccd0', '.6');
      for (let x = 21; x <= 35; x += 14) line(x, 36, x, 58, '#c8ccd0', '.6');
      path('M6 34 C4.5 39 4.5 47 6 52', ink, '.9');
      path('M11 63 Q22 61.5 33 63', ink, '.75');
    } else if (id === 'sch-3') {
      // CHEM-107 Lab-03 Quiz & Periodic Table: stepped periodic table + MCQ bubbles
      const cols = [0, 1, 2, 3, 4, 5, 6, 7];
      cols.forEach((c) => {
        const h = c === 0 || c === 7 ? 3 : c >= 2 && c <= 5 ? 2 : 2;
        for (let r = 0; r < h; r += 1) {
          rect(7 + c * 5.2, 17 + (3 - h + r) * 3.8, 4.4, 3, (c === 6 && r === 0) ? color : '#dfe2e5', 0.5);
        }
      });
      for (let i = 0; i < 4; i += 1) {
        const y = 33 + i * 7.5;
        line(7, y, 47, y, '#9da2a7', '.75');
        for (let j = 0; j < 3; j += 1) {
          shape(svg, 'circle', {
            cx: 11 + j * 9,
            cy: y + 3.5,
            r: 1.5,
            fill: (i === 1 && j === 2) || (i === 2 && j === 0) ? color : 'none',
            stroke: '#8a9096',
            'stroke-width': '.65'
          });
        }
      }
      path('M27 42.5 a3.2 2.4 0 1 0 4 0 a3.2 2.4 0 1 0 -4 0', ink, '.75');
    } else if (id === 'sch-4') {
      // PHYS-131 Exam 1 Study Sheet: vector diagram + kinematics v-t graph + boxed equations
      // Vector axes + resultant
      line(9, 34, 27, 34, '#70767d', '.75');
      line(11, 36, 11, 18, '#70767d', '.75');
      path('M11 34 L24 21 M21 21 h3 v3', color, '1.2');
      line(11, 34, 24, 34, ink, '.8');
      line(24, 34, 24, 21, '#98a0a8', '.65');
      // Kinematics trace
      line(31, 34, 49, 34, '#70767d', '.75');
      line(31, 36, 31, 18, '#70767d', '.75');
      path('M32 32 Q39 30 47 20', color, '1.2');
      // Equation boxes
      rect(7, 40, 20, 10, '#e8eaed', 1.2);
      path('M10 45 h5 M17 44 v2 M16 45 h2 M20 45 h4', '#495057', '.8');
      rect(29, 40, 20, 10, '#e8eaed', 1.2);
      path('M32 45 h6 M40 43 l3 4 M43 43 l-3 4', '#495057', '.8');
      rect(7, 53, 42, 8, softAccent, 1.2);
      line(11, 57, 38, 57, '#495057', '.8');
      path('M42 18 l1 2.2 2.2 .3 -1.6 1.5 .4 2.2 -2 -1 -2 1 .4 -2.2 -1.6 -1.5 2.2 -.3 z', ink, '.55');
    } else if (id === 'sch-5') {
      // PHYS-131 HW07-08 Energy WebAssign: energy curve track + PE/KE bar pair + numbered steps
      path('M8 22 Q18 35 28 24 T48 29', color, '1.3');
      shape(svg, 'circle', { cx: 18, cy: 28, r: 2, fill: color });
      line(7, 33, 49, 33, '#c5c9ce', '.6');
      // Bar chart PE vs KE
      rect(9, 38, 5, 13, color, 0.8);
      rect(16, 43, 5, 8, '#7d8590', 0.8);
      // Numbered worked rows
      for (let i = 0; i < 4; i += 1) {
        const y = 38 + i * 6.5;
        rect(25, y, 4, 3.5, softAccent, 0.6);
        line(31, y + 1.8, 47 - (i % 2) * 4, y + 1.8, '#787e85', '.75');
      }
      path('M10 58 Q23 56.5 34 59', ink, '.8');
      path('M40 57 l2 2.2 4 -4.4', ink, '1');
    } else if (id === 'sch-6') {
      // MATH-224/225 Integral Calculus Prep: axes + curve + shaded Riemann area + integral stroke
      path('M14 54 L14 26 C21 26 24 41 31 39 S40 23 46 21 L46 54 Z', softAccent);
      line(9, 54, 49, 54, '#60666d', '.8');
      line(13, 58, 13, 18, '#60666d', '.8');
      path('M14 26 C21 26 24 41 31 39 S40 23 46 21', color, '1.4');
      for (let x = 19; x <= 41; x += 5.5) line(x, 54, x, 37, '#b5bbc1', '.5');
      // Integral symbol shape stroke
      path('M19 60 c-2 0 -2 7 -4 7 M23 63 h14 M23 65.5 h10', ink, '.9');
    } else if (id === 'sch-7') {
      // PHIL-150 Technology, Ethics & Policy Reading Brief: editorial layout + drop cap + pull quote
      rect(7, 18, 7, 7, color, 1);
      line(16, 19.5, 48, 19.5, '#686e75', '.75');
      line(16, 22, 46, 22, '#868b91', '.7');
      line(16, 24.5, 42, 24.5, '#868b91', '.7');
      line(7, 29, 48, 29, '#868b91', '.7');
      line(7, 32, 44, 32, '#868b91', '.7');
      // Indented pull quote with accent rule
      rect(9, 36, 2, 11, color);
      rect(13, 36, 35, 11, softAccent, 1);
      line(15, 39.5, 44, 39.5, '#464c54', '.75');
      line(15, 42.5, 40, 42.5, '#464c54', '.75');
      line(7, 51, 47, 51, '#868b91', '.7');
      line(7, 54, 45, 54, '#868b91', '.7');
      line(7, 57, 34, 57, '#868b91', '.7');
      path('M4 37 c-1.5 3 -1.5 6 0 9 M15 45.5 Q27 46.5 39 45.5', ink, '.7');
    } else {
      // Deterministic topic + per-item distinct structure for sch-8..sch-71 and quick-add
      const type = classify(item);
      const variant = seed % 5;
      const shiftX = (seed >> 2) % 5;
      const shiftY = (seed >> 5) % 4;
      if (type === 'lab') {
        rect(7, 17, 42, 6 + variant, softAccent, 1);
        line(10, 20, 28 + variant * 3, 20, '#50565d', '.8');
        const rows = 3 + (variant % 3);
        for (let r = 0; r <= rows; r += 1) line(7, 28 + r * 7, 49, 28 + r * 7, '#adb2b8', '.65');
        const splitX = 19 + (variant * 3);
        line(7, 28, 7, 28 + rows * 7, '#adb2b8', '.65');
        line(splitX, 28, splitX, 28 + rows * 7, '#adb2b8', '.65');
        line(49, 28, 49, 28 + rows * 7, '#adb2b8', '.65');
        path(`M${38 + (seed % 5)} 56 l2 2.2 4 -4.5`, ink, '.95');
      } else if (type === 'physics') {
        // Axes + physics trace (sine / parabola / vector fan depending on seed)
        const axY = 44 + shiftY;
        line(9, axY, 48, axY, '#666c73', '.8');
        line(12, axY + 4, 12, 19, '#666c73', '.8');
        if (variant % 3 === 0) {
          path(`M13 ${axY - 12} Q22 18 31 ${axY - 11} T47 ${axY - 14}`, color, '1.35');
        } else if (variant % 3 === 1) {
          path(`M13 ${axY - 2} Q28 16 46 ${axY - 4}`, color, '1.35');
        } else {
          path(`M12 ${axY} L${28 + shiftX} ${21 + shiftY}`, color, '1.3');
          path(`M12 ${axY} L${40 - shiftX} ${30 + shiftY}`, '#5f666d', '.9');
        }
        rect(8, 52, 18 + variant * 2, 7, softAccent, 1);
        line(11, 55.5, 24 + variant * 2, 55.5, '#4b5158', '.75');
        path(`M34 55 Q40 53 46 56`, ink, '.8');
      } else if (type === 'calculus') {
        // Worked integral/derivative curve + shape-stroke equations
        const base = 44 + (variant % 3) * 2;
        const c1 = 20 + (seed % 7);
        const c2 = 34 + ((seed >> 4) % 8);
        path(`M14 ${base} L14 34 Q${c1} ${20 + shiftY} ${c2} ${26 + shiftY} L46 22 L46 ${base} Z`, softAccent);
        line(9, base, 48, base, '#666c73', '.8');
        line(13, base + 4, 13, 18, '#666c73', '.8');
        path(`M14 34 Q${c1} ${20 + shiftY} ${c2} ${26 + shiftY} T46 22`, color, '1.35');
        // Worked equation strokes below
        path(`M9 53 c-1.5 0 -1.5 6 -3 6 M13 56 h${14 + variant * 2} M13 60 h${10 + variant * 3}`, ink, '.85');
        rect(34, 52, 14, 9, '#e7e9ec', 1);
      } else if (type === 'reading') {
        const quoteY = 26 + variant * 4;
        rect(7, 17, 6, 6, color, 0.8);
        line(15, 18.5, 47 - shiftX, 18.5, '#767c84', '.75');
        line(15, 21.5, 45, 21.5, '#8e939a', '.7');
        rect(9, quoteY, 2, 10, color);
        rect(13, quoteY, 34, 10, softAccent, 1);
        line(15, quoteY + 3.5, 42, quoteY + 3.5, '#4c525a', '.75');
        line(15, quoteY + 6.8, 38 - shiftX, quoteY + 6.8, '#4c525a', '.75');
        for (let y = 44; y <= 58; y += 5) {
          if (y >= quoteY && y <= quoteY + 11) continue;
          line(7, y, 47 - ((y + seed) % 9), y, '#8e939a', '.7');
        }
        path(`M5 ${quoteY + 1} C3.5 ${quoteY + 4} 3.5 ${quoteY + 7} 5 ${quoteY + 9}`, ink, '.85');
      } else if (type === 'quiz') {
        const checked = seed % 3;
        for (let i = 0; i < 4; i += 1) {
          const y = 20 + i * 11;
          line(7, y, 47 - ((i + seed) % 6), y, '#7e848b', '.75');
          for (let j = 0; j < 3; j += 1) {
            shape(svg, 'circle', {
              cx: 10 + j * 9,
              cy: y + 4.5,
              r: 1.4,
              fill: (i === (seed % 4) && j === checked) ? color : 'none',
              stroke: '#90969c',
              'stroke-width': '.65'
            });
          }
        }
        path(`M${9 + checked * 9 - 2} ${22.5 + (seed % 4) * 11} a2.8 2 0 1 0 4 0 a2.8 2 0 1 0 -4 0`, ink, '.7');
      } else {
        // Worked equations / chemistry / structured worksheet
        const boxCount = 2 + (variant % 2);
        for (let i = 0; i < boxCount; i += 1) {
          const y = 18 + i * 14;
          rect(7, y, 25 + ((seed + i * 3) % 7), 10, softAccent, 1.2);
          path(`M10 ${y + 5} h${8 + ((seed + i) % 6)} M${22 + (seed % 4)} ${y + 3.5} v3 M${21 + (seed % 4)} ${y + 5} h2`, '#434950', '.8');
        }
        rect(36, 18, 13, 24, '#e6e8eb', 1);
        line(38, 23 + shiftY, 47, 23 + shiftY, color, '.9');
        line(38, 28 + shiftY, 46, 28 + shiftY, '#757b82', '.7');
        for (let y = 47; y <= 59; y += 5) line(7, y, 47 - ((y + seed) % 10), y, '#8c9197', '.7');
        path(`M${38 + (seed % 5)} 56 l2 2.2 4 -4.4`, ink, '.95');
      }
    }

    // Subtle page-curl shadow at bottom right
    path('M45 72 L56 61 L56 72 Z', 'none', '0', 'rgba(20,24,30,0.12)');
    path('M46 72 L46 63 Q46 62 47 62 L56 62 Z', '#caccd0', '.45', '#e7e8e5');

    return svg;
  }

  function artwork(item, color) {
    const c = color || (item && colors[item.course]) || '#8e8e93';
    const key = [item && item.id, item && item.text, c].join('|');
    let cached = artCache.get(key);
    if (!cached) {
      cached = buildArtwork(item || {}, c);
      if (artCache.size > 200) artCache.clear();
      artCache.set(key, cached);
    }
    return cached.cloneNode(true);
  }

  function isReducedMotion() {
    if (typeof document !== 'undefined' && document.documentElement && document.documentElement.getAttribute('data-motion') === 'reduced') {
      return true;
    }
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }
    return false;
  }

  let overlay = null;
  let overlayCard = null;
  let previous = null;
  let closeTimer = null;
  let openRaf = null;

  function focusablesIn(root) {
    if (!root || typeof root.querySelectorAll !== 'function') return [];
    return Array.from(root.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'));
  }

  function clearStaleOverlays(except) {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    document.querySelectorAll('.school-ql-scrim').forEach((node) => {
      if (node !== except && typeof node.remove === 'function') node.remove();
    });
  }

  function close() {
    if (!overlay) return;
    const old = overlay;
    const oldCard = overlayCard;
    overlay = null;
    overlayCard = null;
    if (openRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(openRaf);
      openRaf = null;
    }
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    document.removeEventListener('keydown', onKey, true);
    const prevTarget = previous;
    previous = null;
    if (prevTarget && prevTarget.isConnected && typeof prevTarget.focus === 'function') {
      prevTarget.focus({ preventScroll: true });
    }
    if (isReducedMotion()) {
      old.remove();
      return;
    }
    old.classList.add('is-closing');
    old.style.transition = 'opacity 160ms ease';
    old.style.opacity = '0';
    if (oldCard) {
      oldCard.style.transition = 'transform 160ms ease, opacity 160ms ease';
      oldCard.style.transform = 'scale(0.96)';
      oldCard.style.opacity = '0';
    }
    closeTimer = setTimeout(() => {
      closeTimer = null;
      if (old && old.isConnected) old.remove();
    }, 160);
    if (closeTimer && typeof closeTimer.unref === 'function') closeTimer.unref();
  }

  function onKey(e) {
    if (!overlay) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === ' ' || e.code === 'Space') {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat) close();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const list = focusablesIn(overlay);
      if (!list.length) return;
      const idx = list.indexOf(document.activeElement);
      const delta = e.shiftKey ? -1 : 1;
      const nextIdx = idx === -1 ? 0 : (idx + delta + list.length) % list.length;
      list[nextIdx].focus({ preventScroll: true });
    }
  }

  function open(item, color, due, origin) {
    if (openRaf && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(openRaf);
      openRaf = null;
    }
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    overlay = null;
    overlayCard = null;
    document.removeEventListener('keydown', onKey, true);
    clearStaleOverlays(null);

    previous = origin || document.activeElement;
    color = color || (item && colors[item.course]) || '#8e8e93';

    const scrim = document.createElement('div');
    scrim.className = 'school-ql-scrim';
    const card = document.createElement('section');
    card.className = 'school-ql-card';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-modal', 'true');
    card.setAttribute('aria-labelledby', 'school-ql-title');

    const head = document.createElement('header');
    head.className = 'school-ql-header';
    const chip = document.createElement('span');
    chip.className = 'school-ql-chip';
    chip.style.backgroundColor = color;
    chip.textContent = (item && item.course) || 'School';

    const title = document.createElement('h2');
    title.id = 'school-ql-title';
    title.textContent = (item && item.text) || '';

    const date = document.createElement('div');
    date.className = 'school-ql-date';
    date.textContent = due ? 'Due ' + due.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No due date';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'school-ql-close';
    closeButton.dataset.testid = 'school-ql-close';
    closeButton.setAttribute('aria-label', 'Close preview');
    closeButton.textContent = '×';
    closeButton.addEventListener('click', close);

    head.append(chip, title, date, closeButton);

    const preview = document.createElement('div');
    preview.className = 'school-ql-preview';
    const originSvg = origin && typeof origin.querySelector === 'function' ? origin.querySelector('svg') : null;
    preview.appendChild(originSvg ? originSvg.cloneNode(true) : artwork(item, color));

    const body = document.createElement('p');
    body.className = 'school-ql-prompt';
    body.textContent = prompt(item);

    card.append(head, preview, body);
    scrim.appendChild(card);
    scrim.addEventListener('click', (e) => {
      if (e.target === scrim) close();
    });

    document.body.appendChild(scrim);
    overlay = scrim;
    overlayCard = card;
    document.addEventListener('keydown', onKey, true);

    const reduced = isReducedMotion();
    const originRect = origin && typeof origin.getBoundingClientRect === 'function' ? origin.getBoundingClientRect() : null;
    // Card is centered by the scrim flex; skip a forced layout read on the open frame.
    const cardW = Math.min(520, (window.innerWidth || 0) - 32);
    const cardH = Math.min(520, (window.innerHeight || 0) - 32);

    if (!reduced && originRect && originRect.width > 0 && originRect.height > 0 && cardW > 0 && cardH > 0) {
      const dx = (originRect.left + originRect.width / 2) - (window.innerWidth / 2);
      const dy = (originRect.top + originRect.height / 2) - (window.innerHeight / 2);
      const scale = Math.max(0.12, Math.min(0.96, originRect.width / cardW, originRect.height / cardH));
      scrim.style.transition = 'none';
      scrim.style.opacity = '0';
      card.style.transition = 'none';
      card.style.opacity = '0';
      card.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0) scale(' + scale.toFixed(3) + ')';
      if (typeof requestAnimationFrame === 'function') {
        openRaf = requestAnimationFrame(() => {
          openRaf = null;
          if (overlay !== scrim) return;
          scrim.style.transition = 'opacity 240ms cubic-bezier(0.32, 0.72, 0, 1)';
          scrim.style.opacity = '1';
          card.style.transition = 'transform 240ms cubic-bezier(0.32, 0.72, 0, 1), opacity 240ms cubic-bezier(0.32, 0.72, 0, 1)';
          card.style.transform = 'translate3d(0, 0, 0) scale(1)';
          card.style.opacity = '1';
        });
      } else {
        scrim.style.opacity = '1';
        card.style.transform = 'translate3d(0, 0, 0) scale(1)';
        card.style.opacity = '1';
      }
    } else {
      scrim.style.opacity = '1';
      card.style.opacity = '1';
      card.style.transform = 'none';
    }

    closeButton.focus({ preventScroll: true });
  }

  function thumb(item, color, due) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'school-ql-thumb';
    button.dataset.qlId = item.id;
    button.dataset.testid = 'school-ql-thumb-' + item.id;
    button.setAttribute('aria-label', 'Preview ' + item.text);
    button.appendChild(artwork(item, color || colors[item.course] || '#8e8e93'));
    button.addEventListener('click', (e) => {
      e.stopPropagation();
      open(item, color, due, button);
    });
    return button;
  }

  window.VetaSchoolQuickLook = { thumb, open, artwork, classify, prompt };

  let deepOpened = false;
  function deepLink() {
    const id = new URLSearchParams(location.search).get('ql');
    if (!id || deepOpened) return;
    const target = Array.from(document.querySelectorAll('.school-ql-thumb')).find((n) => n.dataset.qlId === id);
    if (target) {
      deepOpened = true;
      target.click();
    }
  }
  window.addEventListener('veta:domains-rendered', deepLink);
  function initialize() {
    if (window.__vetaDomains && !document.querySelector('.school-ql-thumb')) window.__vetaDomains.renderAll();
    deepLink();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize);
  else initialize();
  window.addEventListener('load', initialize);
}());
