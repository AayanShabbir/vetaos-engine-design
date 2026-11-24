/**
 * VetaOS Engine — Bi-Directional Luminous Optical Fiber Tethers
 * Links:
 *   Left Harnesses rows (optical ports) <-> Live 3D spacecraft
 *   Repo Collision / V-3 Gate <-> Right Decisions wing cards (optical ports)
 *   Core bottom anchor -> View pipelines bridge -> Top spine of #section-pipelines
 *
 * Guarantees:
 *   - Dynamic SVG cutout mask keeps all 4 corner HUD cards + both wings 100% unobstructed.
 *   - Mid-height channel Bezier routing keeps beams flowing cleanly between top & bottom corner cards.
 *   - Crisp 1.1px optical fibers; inactive lines dim to ~14% ghost opacity, illuminating only the active causal chain.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function createSvgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, String(v));
  }
  return el;
}

function cubicPath(x1, y1, x2, y2, tension = 0.48) {
  const dx = (x2 - x1) * tension;
  const c1x = x1 + dx;
  const c2x = x2 - dx;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${y1.toFixed(1)}, ${c2x.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function leftCorridorPath(x1, y1, x2, y2, entryX, exitX, laneY) {
  // Route out of left wing into the open mid-height optical corridor ABOVE #readout-burn
  // before crossing the left edge of #mission-core, then smoothly to the spacecraft.
  const c0x = x1 + Math.max(6, (entryX - x1) * 0.55);
  const seg1 = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c0x.toFixed(1)} ${y1.toFixed(1)}, ${(entryX - 4).toFixed(1)} ${laneY.toFixed(1)}, ${entryX.toFixed(1)} ${laneY.toFixed(1)}`;
  if (x2 <= exitX + 8) {
    const midX = (entryX + x2) * 0.5;
    return `${seg1} C ${midX.toFixed(1)} ${laneY.toFixed(1)}, ${midX.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  const seg2 = ` L ${exitX.toFixed(1)} ${laneY.toFixed(1)}`;
  const span = Math.max(24, x2 - exitX);
  const c1x = exitX + span * 0.44;
  const c2x = x2 - span * 0.36;
  return `${seg1}${seg2} C ${c1x.toFixed(1)} ${laneY.toFixed(1)}, ${c2x.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function rightCorridorPath(x1, y1, x2, y2, entryX, exitX, laneY) {
  // Route out of right Decisions wing into the open right optical corridor between DIFF & GATES,
  // then dock cleanly into its own outer-right JARVIS core perimeter anchor ring.
  const c0x = x1 - Math.max(6, (x1 - entryX) * 0.55);
  const seg1 = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c0x.toFixed(1)} ${y1.toFixed(1)}, ${(entryX + 4).toFixed(1)} ${laneY.toFixed(1)}, ${entryX.toFixed(1)} ${laneY.toFixed(1)}`;
  if (x2 >= exitX - 8) {
    const midX = (entryX + x2) * 0.5;
    return `${seg1} C ${midX.toFixed(1)} ${laneY.toFixed(1)}, ${midX.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  const seg2 = ` L ${exitX.toFixed(1)} ${laneY.toFixed(1)}`;
  const span = Math.max(24, exitX - x2);
  const c1x = exitX - span * 0.44;
  const c2x = x2 + span * 0.36;
  return `${seg1}${seg2} C ${c1x.toFixed(1)} ${laneY.toFixed(1)}, ${c2x.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export function createTetherLayer(svgEl, { getProjectedNodes, getState }) {
  if (!svgEl) return { update() {} };

  const defs = createSvgEl('defs');
  defs.innerHTML = `
    <filter id="tether-glow-filter" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2.4" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <mask id="tether-hud-cutout" maskUnits="userSpaceOnUse"></mask>
  `;
  svgEl.appendChild(defs);

  const cutoutMask = defs.querySelector('#tether-hud-cutout');
  const gMaskedStage = createSvgEl('g', { mask: 'url(#tether-hud-cutout)' });
  const gDim = createSvgEl('g', { class: 'tether-group-dim' });
  const gActive = createSvgEl('g', { class: 'tether-group-active' });
  const gPorts = createSvgEl('g', { class: 'tether-group-ports' });

  gMaskedStage.appendChild(gDim);
  gMaskedStage.appendChild(gActive);
  svgEl.appendChild(gMaskedStage);
  svgEl.appendChild(gPorts);

  function addBeam(container, { d, colorVar, active, alert, animated, x1, y1, x2, y2, portSide, endRing }) {
    const strokeOpacity = active ? 0.94 : alert ? 0.46 : 0.14;
    const glowOpacity = active ? 0.22 : alert ? 0.12 : 0.0;
    const width = active ? 1.3 : alert ? 1.15 : 0.9;

    if (glowOpacity > 0) {
      container.appendChild(
        createSvgEl('path', {
          d,
          class: 'tether-beam-glow',
          stroke: `var(${colorVar})`,
          'stroke-width': (width * 2.8).toFixed(2),
          'stroke-opacity': glowOpacity,
          filter: 'url(#tether-glow-filter)',
        })
      );
    }

    container.appendChild(
      createSvgEl('path', {
        d,
        class: 'tether-beam-core',
        stroke: `var(${colorVar})`,
        'stroke-width': width,
        'stroke-opacity': strokeOpacity,
      })
    );

    if (animated && active) {
      container.appendChild(
        createSvgEl('path', {
          d,
          class: 'tether-beam-flow',
          stroke: 'var(--fu-text-1)',
          'stroke-width': 0.95,
          'stroke-opacity': 0.82,
        })
      );
    }

    if (endRing) {
      container.appendChild(
        createSvgEl('circle', {
          cx: x2.toFixed(1),
          cy: y2.toFixed(1),
          r: active ? 4.2 : 3.2,
          fill: 'var(--fu-void)',
          stroke: `var(${colorVar})`,
          'stroke-width': active ? 1.5 : 1.1,
          'stroke-opacity': active ? 0.96 : alert ? 0.65 : 0.35,
          class: 'tether-core-ring',
        })
      );
      if (active) {
        container.appendChild(
          createSvgEl('circle', {
            cx: x2.toFixed(1),
            cy: y2.toFixed(1),
            r: 1.6,
            fill: `var(${colorVar})`,
            'fill-opacity': 0.95,
          })
        );
      }
    } else if (active) {
      container.appendChild(
        createSvgEl('circle', {
          cx: x2.toFixed(1),
          cy: y2.toFixed(1),
          r: 2.6,
          fill: `var(${colorVar})`,
          'fill-opacity': 0.92,
          class: 'tether-anchor-dot',
        })
      );
    }

    if (portSide && (active || alert)) {
      gPorts.appendChild(
        createSvgEl('circle', {
          cx: x1.toFixed(1),
          cy: y1.toFixed(1),
          r: active ? 3.5 : 2.6,
          fill: 'var(--fu-void)',
          stroke: `var(${colorVar})`,
          'stroke-width': active ? 1.4 : 1.0,
          'stroke-opacity': active ? 0.95 : 0.55,
          class: 'tether-port-ring',
        })
      );
    }
  }

  function update() {
    const viewSection = svgEl.closest('.view-section');
    if (viewSection && !viewSection.classList.contains('is-active')) return;

    const svgRect = svgEl.getBoundingClientRect();
    if (svgRect.width < 10 || svgRect.height < 10) return;

    const state = getState();
    if (state.activeView !== 'engine') return;

    const projected = getProjectedNodes?.() || new Map();
    const focusHarnessId = state.hoveredHarnessId || state.selectedHarnessId;
    const focusDecisionId = state.hoveredDecisionId || state.selectedDecisionId;
    const focusedDecision = state.decisions?.find((d) => d.id === focusDecisionId) || null;
    const animated = !state.reducedMotion;

    // 1. Batch-read all DOM bounding rects before mutating SVG DOM
    const leftWingEl = document.getElementById('panel-harnesses');
    const rightWingEl = document.getElementById('panel-decisions');
    const leftWingRect = leftWingEl?.getBoundingClientRect();
    const rightWingRect = rightWingEl?.getBoundingClientRect();

    const tlRect = document.getElementById('readout-tests')?.getBoundingClientRect();
    const trRect = document.getElementById('readout-diff')?.getBoundingClientRect();
    const blRect = document.getElementById('readout-burn')?.getBoundingClientRect();
    const brRect = document.getElementById('readout-gates')?.getBoundingClientRect();
    const coreVpRect = document.getElementById('core-viewport')?.getBoundingClientRect();
    const focusBarRect = document.getElementById('core-focus-popover')?.getBoundingClientRect();
    const recorderEl = document.getElementById('flight-recorder');
    const recRect = recorderEl?.getBoundingClientRect();

    const leftTopBound = tlRect && tlRect.width > 0 ? tlRect.bottom - svgRect.top + 14 : svgRect.height * 0.25;
    const leftBotBound = blRect && blRect.width > 0 ? blRect.top - svgRect.top - 14 : svgRect.height * 0.55;
    const leftMinY = Math.min(leftTopBound, leftBotBound);
    const leftMaxY = Math.max(leftTopBound + 8, leftBotBound);
    const leftEntryX =
      blRect && blRect.width > 0
        ? Math.max((leftWingRect ? leftWingRect.right - svgRect.left : 0) + 6, blRect.left - svgRect.left - 3)
        : (leftWingRect ? leftWingRect.right - svgRect.left : 200) + 12;
    const leftExitX =
      blRect && blRect.width > 0
        ? Math.max(blRect.right, tlRect?.right ?? blRect.right) - svgRect.left + 16
        : leftEntryX + 240;

    const rightTopBound = trRect && trRect.width > 0 ? trRect.bottom - svgRect.top + 14 : svgRect.height * 0.25;
    const rightBotBound = brRect && brRect.width > 0 ? brRect.top - svgRect.top - 14 : svgRect.height * 0.55;
    const rightMinY = Math.min(rightTopBound, rightBotBound);
    const rightMaxY = Math.max(rightTopBound + 8, rightBotBound);
    const rightEntryX =
      brRect && brRect.width > 0
        ? Math.min((rightWingRect ? rightWingRect.left - svgRect.left : svgRect.width) - 6, brRect.right - svgRect.left + 3)
        : (rightWingRect ? rightWingRect.left - svgRect.left : svgRect.width - 200) - 12;
    const rightExitX =
      brRect && brRect.width > 0
        ? Math.min(brRect.left, trRect?.left ?? brRect.left) - svgRect.left - 16
        : rightEntryX - 240;

    const harnessAnchors = [];
    const leftEdgeX = leftWingRect ? leftWingRect.right - svgRect.left : null;
    document.querySelectorAll('#panel-harnesses .harness-row[data-harness-id]').forEach((row) => {
      const r = row.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      harnessAnchors.push({
        id: row.dataset.harnessId,
        x: (leftEdgeX ?? r.right - svgRect.left) + 1,
        y: r.top + r.height / 2 - svgRect.top,
      });
    });

    const decisionAnchors = [];
    const rightEdgeX = rightWingRect ? rightWingRect.left - svgRect.left : null;
    document.querySelectorAll('#panel-decisions .decision-card[data-decision-id]').forEach((card) => {
      const r = card.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      decisionAnchors.push({
        id: card.dataset.decisionId,
        resolved: card.classList.contains('is-resolved'),
        blocking: card.classList.contains('severity-blocking'),
        x: (rightEdgeX ?? r.left - svgRect.left) - 1,
        y: r.top + Math.min(34, r.height / 2) - svgRect.top,
      });
    });

    const bridgeBtn = document.getElementById('btn-scroll-pipelines');
    const pipelinesTop = document.getElementById('section-pipelines');

    const bridgeRect = bridgeBtn?.getBoundingClientRect();
    const pipeRect = pipelinesTop?.getBoundingClientRect();

    // 2. Update HUD cutout mask cleanly via createSvgEl so no tether ever crosses HUD cards or wing text
    if (cutoutMask) {
      const maskRects = [
        { rect: leftWingRect, rx: 28, pad: 2 },
        { rect: rightWingRect, rx: 28, pad: 2 },
        { rect: tlRect, rx: 14, pad: 5 },
        { rect: trRect, rx: 14, pad: 5 },
        { rect: blRect, rx: 14, pad: 5 },
        { rect: brRect, rx: 14, pad: 5 },
        { rect: focusBarRect, rx: 20, pad: 3 },
        { rect: recRect, rx: 20, pad: 3 },
      ];
      cutoutMask.setAttribute('x', '0');
      cutoutMask.setAttribute('y', '0');
      cutoutMask.setAttribute('width', svgRect.width.toFixed(1));
      cutoutMask.setAttribute('height', svgRect.height.toFixed(1));
      cutoutMask.textContent = '';
      cutoutMask.appendChild(
        createSvgEl('rect', {
          x: 0,
          y: 0,
          width: svgRect.width.toFixed(1),
          height: svgRect.height.toFixed(1),
          fill: 'white',
        })
      );
      maskRects
        .filter((item) => item.rect && item.rect.width > 0 && item.rect.height > 0)
        .forEach(({ rect, rx, pad }) => {
          cutoutMask.appendChild(
            createSvgEl('rect', {
              x: (rect.left - svgRect.left - pad).toFixed(1),
              y: (rect.top - svgRect.top - pad).toFixed(1),
              width: (rect.width + pad * 2).toFixed(1),
              height: (rect.height + pad * 2).toFixed(1),
              rx,
              fill: 'black',
            })
          );
        });
    }

    // 3. Rebuild beam paths cleanly
    gDim.textContent = '';
    gActive.textContent = '';
    gPorts.textContent = '';

    // Left Harnesses -> Open mid-height corridor above #readout-burn -> Projected 3D Spacecraft
    const hCount = Math.max(1, harnessAnchors.length);
    harnessAnchors.forEach((ha, idx) => {
      const node = projected.get(ha.id);
      if (!node || !node.visible) return;
      const x2 = node.clientX - svgRect.left;
      const y2 = node.clientY - svgRect.top;
      const isChain =
        ha.id === focusHarnessId ||
        Boolean(focusedDecision?.linkedHarnessIds?.includes(ha.id)) ||
        (state.hoveredStarHarnesses?.includes(ha.id) ?? false);
      const isCollisionAlert =
        !state.ultronResolved && (ha.id === 'codex' || ha.id === 'opencode');
      const colorVar = isCollisionAlert
        ? '--tether-alert'
        : ha.id === 'gemini'
        ? '--tether-violet'
        : ha.id === 'xai' || ha.id === 'grokbot'
        ? '--tether-green'
        : '--tether-cyan';

      const laneRatio = (idx + 0.5) / hCount;
      const laneY = leftMinY + laneRatio * (leftMaxY - leftMinY);

      const targetGroup = isChain ? gActive : gDim;
      addBeam(targetGroup, {
        d: leftCorridorPath(ha.x, ha.y, x2, y2, leftEntryX, leftExitX, laneY),
        colorVar,
        active: isChain,
        alert: isCollisionAlert && !isChain,
        animated,
        x1: ha.x,
        y1: ha.y,
        x2,
        y2,
        portSide: 'left',
      });
    });

    // Right Decisions cards -> Distinct outer-right JARVIS core perimeter anchor rings
    const coreCx =
      coreVpRect && coreVpRect.width > 0
        ? coreVpRect.left + coreVpRect.width * 0.5 - svgRect.left
        : svgRect.width * 0.5;
    const coreCy =
      coreVpRect && coreVpRect.height > 0
        ? coreVpRect.top + coreVpRect.height * 0.5 - svgRect.top
        : svgRect.height * 0.38;
    const jarvisOuterR =
      coreVpRect && coreVpRect.width > 0
        ? 0.31 * Math.min(coreVpRect.width, coreVpRect.height)
        : 150;

    const dCount = Math.max(1, decisionAnchors.length);
    decisionAnchors.forEach((da, dIdx) => {
      const decObj = state.decisions?.find((d) => d.id === da.id);
      const isFocused =
        da.id === focusDecisionId ||
        Boolean(decObj?.linkedHarnessIds?.includes(focusHarnessId));
      const isAlert = !da.resolved && (da.blocking || decObj?.id === 'dec-sync-evidence');

      // Space anchor rings cleanly along the outer-right arc of the JARVIS ring (no floating Y-junctions)
      const tNorm = dCount === 1 ? 0 : (dIdx / (dCount - 1)) * 2 - 1; // -1 .. +1
      const theta = tNorm * 0.42; // +/- ~24 deg on the right perimeter
      const sx = coreCx + jarvisOuterR * Math.cos(theta);
      const sy = Math.max(rightMinY, Math.min(rightMaxY, coreCy + jarvisOuterR * Math.sin(theta)));
      const laneY = rightMinY + ((dIdx + 0.5) / dCount) * (rightMaxY - rightMinY);

      const colorVar = da.resolved
        ? '--tether-green'
        : isAlert
        ? '--tether-alert'
        : decObj?.severity === 'waiting'
        ? '--tether-amber'
        : '--tether-cyan';

      const targetGroup = isFocused ? gActive : gDim;
      addBeam(targetGroup, {
        d: rightCorridorPath(da.x, da.y, sx, sy, rightEntryX, rightExitX, laneY),
        colorVar,
        active: isFocused,
        alert: isAlert && !isFocused,
        animated,
        x1: da.x,
        y1: da.y,
        x2: sx,
        y2: sy,
        portSide: 'right',
        endRing: true,
      });
    });

    // Subtle vertical optical bridge: Flight Recorder -> View pipelines -> Pipelines Deck
    if (recRect && bridgeRect && pipeRect && recRect.width > 0) {
      const rx = recRect.left + recRect.width / 2 - svgRect.left;
      const ry = recRect.bottom - svgRect.top;
      const bx = bridgeRect.left + bridgeRect.width / 2 - svgRect.left;
      const byTop = bridgeRect.top - svgRect.top;
      const byBot = bridgeRect.bottom - svgRect.top;
      const px = pipeRect.left + pipeRect.width / 2 - svgRect.left;
      const py = pipeRect.top - svgRect.top + 8;

      addBeam(gDim, {
        d: cubicPath(rx, ry, bx, byTop, 0.2),
        colorVar: '--tether-cyan',
        active: false,
        alert: true,
        animated: false,
        x1: rx,
        y1: ry,
        x2: bx,
        y2: byTop,
      });
      addBeam(gDim, {
        d: cubicPath(bx, byBot, px, py, 0.2),
        colorVar: '--tether-violet',
        active: false,
        alert: true,
        animated: false,
        x1: bx,
        y1: byBot,
        x2: px,
        y2: py,
      });
    }
  }

  window.addEventListener('scroll', update, { passive: true });
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(update).observe(svgEl);
  }

  return { update };
}
