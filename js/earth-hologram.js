import createGlobe from '../vendor/cobe.mjs';

// COBE 2.0.0 k() and ie(): geographic inputs match COBE's spherical coordinates exactly.
const RAD = Math.PI / 180;
const SCALE = 1.04;
const ELEVATION = 0.035;

function vector(location) {
  const lat = location[0] * RAD;
  const lon = location[1] * RAD - Math.PI;
  const c = Math.cos(lat);
  return [-c * Math.cos(lon), Math.sin(lat), c * Math.sin(lon)];
}

function locationOf(h, i) {
  const loc = h.location || h.coordinates || h.coords;
  if (Array.isArray(loc) && loc.length >= 2) return loc.map(Number);
  if (Number.isFinite(Number(h.lat)) && Number.isFinite(Number(h.lon ?? h.lng))) {
    return [Number(h.lat), Number(h.lon ?? h.lng)];
  }
  return [-30 + (i % 4) * 22, -120 + i * 45];
}

function shortest(a, b) {
  return ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
}

function markerColorFor(h) {
  const status = String(h.status || '').toLowerCase();
  if (h.id === 'codex' || h.id === 'opencode') return [1.0, 0.34, 0.42];
  if (status === 'idle') return [1.0, 0.78, 0.34];
  if (status === 'offline') return [1.0, 0.54, 0.54];
  return [0.44, 0.89, 1.0];
}

export class EarthHologram {
  constructor({ canvas, overlayEl, harnesses = [], arcs = [], onSelectHarness = () => {}, onHoverHarness = () => {} }) {
    this.canvas = canvas;
    this.overlayEl = overlayEl;
    this.harnesses = harnesses;
    this.allArcs = arcs;
    this.onSelectHarness = onSelectHarness;
    this.onHoverHarness = onHoverHarness;

    this.phi = -0.32;
    this.theta = 0.14;
    this.selected = null;
    this.timeSlice = 1;
    this.userPaused = false;
    this.visible = true;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.destroyed = false;
    this.running = false;
    this.frame = 0;
    this.last = 0;
    this.velocity = 0;
    this.focus = null;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    this.items = harnesses.map((h, i) => {
      const location = locationOf(h, i);
      return { h, id: String(h.id ?? i), location, vector: vector(location) };
    });
    this.markers = this.items.map(({ h, location }) => ({
      location,
      size: 0.04,
      color: markerColorFor(h),
    }));
    this.pins = this.items.map((item) => this.makePin(item));

    this.canvas.tabIndex = this.canvas.tabIndex < 0 ? 0 : this.canvas.tabIndex;
    this.canvas.setAttribute('aria-label', 'Interactive holographic Earth. Use arrow keys to rotate.');
    this.measure();

    const initialArcs = this.computeSliceArcs(this.timeSlice);

    try {
      const gl = canvas.getContext('webgl2', { alpha: true }) || canvas.getContext('webgl', { alpha: true });
      if (!gl) throw new Error('WebGL unavailable');
      this.globe = createGlobe(canvas, {
        devicePixelRatio: this.dpr,
        width: this.width,
        height: this.height,
        phi: this.phi,
        theta: this.theta,
        dark: 1,
        diffuse: 1.35,
        scale: SCALE,
        mapSamples: 14000,
        mapBrightness: 8.2,
        mapBaseBrightness: 0.13,
        baseColor: [0.06, 0.28, 0.38],
        markerColor: [0.44, 0.89, 1],
        glowColor: [0.18, 0.72, 0.90],
        offset: [0, 0],
        markers: this.markers,
        arcs: initialArcs,
        arcColor: [0.44, 0.89, 1],
        arcWidth: 0.52,
        arcHeight: 0.26,
        markerElevation: ELEVATION,
      });
      this.backend = 'webgl';
    } catch (_error) {
      this.backend = '2d';
      this.fallbackCanvas = document.createElement('canvas');
      this.fallbackCanvas.className = 'earth-canvas';
      this.fallbackCanvas.style.cssText = 'position:absolute;inset:0;pointer-events:none';
      canvas.parentElement.append(this.fallbackCanvas);
      this.ctx = this.fallbackCanvas.getContext('2d');
    }

    this.bind();
    this.render();
    this.start();
  }

  makePin(item) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'earth-pin';
    button.dataset.harnessId = item.id;
    const status = String(item.h.status || '').toLowerCase();
    if (['working', 'idle', 'offline'].includes(status)) {
      button.classList.add(`status-${status}`);
    }
    if (item.id === 'codex' || item.id === 'opencode') {
      button.classList.add('is-collision-node');
    }

    const dot = document.createElement('span');
    dot.className = 'earth-pin-dot';
    dot.setAttribute('aria-hidden', 'true');

    const label = document.createElement('span');
    label.className = 'earth-pin-label';
    label.textContent = item.h.name ?? item.id;

    button.setAttribute('aria-label', `${label.textContent}${status ? `, ${status}` : ''}`);
    button.title = `${label.textContent} · ${item.h.domain ?? ''}`;
    button.append(dot, label);
    this.overlayEl.append(button);

    button.addEventListener('click', () => this.onSelectHarness(item.id));
    button.addEventListener('pointerenter', () => this.onHoverHarness(item.id));
    button.addEventListener('pointerleave', () => this.onHoverHarness(null));
    button.addEventListener('focus', () => this.onHoverHarness(item.id));
    button.addEventListener('blur', () => this.onHoverHarness(null));
    return button;
  }

  computeSliceArcs(fraction01) {
    return this.allArcs
      .filter((arc) => (arc.minSlice ?? 0) <= fraction01 + 0.05)
      .map((arc) => {
        const isCollision = arc.kind === 'collision';
        const isCurrent = Math.abs((arc.minSlice ?? 0) - fraction01) < 0.25;
        const color = isCollision
          ? [1.0, 0.24, 0.34]
          : isCurrent
            ? arc.color || [0.44, 0.89, 1.0]
            : (arc.color || [0.44, 0.89, 1.0]).map((c) => Number((c * 0.72).toFixed(2)));
        return { ...arc, color };
      });
  }

  measure() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(1, Math.round(rect.width || this.canvas.clientWidth || 520));
    this.height = Math.max(1, Math.round(rect.height || this.canvas.clientHeight || 450));
  }

  project(v) {
    const [x, y, z] = v;
    const cp = Math.cos(this.phi);
    const sp = Math.sin(this.phi);
    const ct = Math.cos(this.theta);
    const st = Math.sin(this.theta);
    const r = 0.8 + ELEVATION;
    const X = (cp * x + sp * z) * r;
    const Y = (sp * st * x + ct * y - cp * st * z) * r;
    const Z = (-sp * ct * x + st * y + cp * ct * z) * r;
    return {
      x: ((X / (this.width / this.height)) * SCALE + 1) / 2,
      y: (-Y * SCALE + 1) / 2,
      z: Z,
    };
  }

  render() {
    if (this.destroyed) return;
    if (this.globe) {
      this.globe.update({ phi: this.phi, theta: this.theta });
    } else {
      this.drawFallback();
    }

    const canvasRect = this.canvas.getBoundingClientRect();
    const overlayRect = this.overlayEl.getBoundingClientRect();
    const ow = overlayRect.width || this.width;
    const oh = overlayRect.height || this.height;
    const cw = canvasRect.width || this.width;
    const ch = canvasRect.height || this.height;
    const offsetX = canvasRect.left - overlayRect.left;
    const offsetY = canvasRect.top - overlayRect.top;

    // Safe central bounding box avoiding the 4 corner telemetry readouts
    const minX = ow * 0.18;
    const maxX = ow * 0.82;
    const minY = oh * 0.16;
    const maxY = oh * 0.84;

    const visibleNodes = [];

    this.items.forEach((item, i) => {
      const p = this.project(item.vector);
      const pin = this.pins[i];
      const behind = p.z < 0.04;
      pin.classList.toggle('is-behind', behind);
      pin.tabIndex = behind ? -1 : 0;
      pin.setAttribute('aria-hidden', behind ? 'true' : 'false');

      if (behind) {
        const rawX = offsetX + p.x * cw;
        const rawY = offsetY + p.y * ch;
        pin.style.left = `${rawX.toFixed(1)}px`;
        pin.style.top = `${rawY.toFixed(1)}px`;
        pin.style.zIndex = '1';
        return;
      }

      const rawX = Math.max(minX, Math.min(maxX, offsetX + p.x * cw));
      const rawY = Math.max(minY, Math.min(maxY, offsetY + p.y * ch));
      visibleNodes.push({
        pin,
        id: item.id,
        z: p.z,
        x: rawX,
        y: rawY,
      });
    });

    // 2-pass lightweight 2D screen-space separation nudge
    const minSepX = 96;
    const minSepY = 34;
    for (let pass = 0; pass < 2; pass += 1) {
      for (let i = 0; i < visibleNodes.length; i += 1) {
        for (let j = i + 1; j < visibleNodes.length; j += 1) {
          const a = visibleNodes[i];
          const b = visibleNodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          if (Math.abs(dx) < minSepX && Math.abs(dy) < minSepY) {
            const signY = dy >= 0 ? 1 : -1;
            const pushY = (minSepY - Math.abs(dy)) * 0.56;
            a.y -= signY * pushY;
            b.y += signY * pushY;

            const signX = dx >= 0 ? 1 : -1;
            const pushX = (minSepX - Math.abs(dx)) * 0.16;
            a.x -= signX * pushX;
            b.x += signX * pushX;

            a.x = Math.max(minX, Math.min(maxX, a.x));
            a.y = Math.max(minY, Math.min(maxY, a.y));
            b.x = Math.max(minX, Math.min(maxX, b.x));
            b.y = Math.max(minY, Math.min(maxY, b.y));
          }
        }
      }
    }

    visibleNodes.forEach((node) => {
      node.pin.style.left = `${node.x.toFixed(1)}px`;
      node.pin.style.top = `${node.y.toFixed(1)}px`;
      node.pin.style.zIndex = node.id === this.selected ? '30' : String(Math.round(10 + node.z * 10));
    });
  }

  drawFallback() {
    if (!this.ctx) return;
    const c = this.fallbackCanvas;
    const ctx = this.ctx;
    c.width = this.width * this.dpr;
    c.height = this.height * this.dpr;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);

    const css = getComputedStyle(this.canvas);
    ctx.strokeStyle = css.getPropertyValue('--line').trim();
    ctx.fillStyle = css.getPropertyValue('--cyan').trim();
    ctx.lineWidth = 1;

    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lon = -180; lon <= 180; lon += 4) {
        const p = this.project(vector([lat, lon]));
        if (p.z < 0) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(p.x * this.width, p.y * this.height);
          started = true;
        } else {
          ctx.lineTo(p.x * this.width, p.y * this.height);
        }
      }
      ctx.stroke();
    }

    for (let lon = -180; lon < 180; lon += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -90; lat <= 90; lat += 4) {
        const p = this.project(vector([lat, lon]));
        if (p.z < 0) {
          started = false;
          continue;
        }
        if (!started) {
          ctx.moveTo(p.x * this.width, p.y * this.height);
          started = true;
        } else {
          ctx.lineTo(p.x * this.width, p.y * this.height);
        }
      }
      ctx.stroke();
    }

    this.items.forEach((item) => {
      const p = this.project(item.vector);
      if (p.z >= 0) {
        ctx.beginPath();
        ctx.arc(p.x * this.width, p.y * this.height, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  bind() {
    this.handlers = {
      visibility: () => this.sync(),
      down: (e) => {
        this.drag = { x: e.clientX, y: e.clientY, time: performance.now() };
        this.velocity = 0;
        this.focus = null;
        this.canvas.setPointerCapture?.(e.pointerId);
      },
      move: (e) => {
        if (!this.drag) return;
        const now = performance.now();
        const dx = e.clientX - this.drag.x;
        const dy = e.clientY - this.drag.y;
        this.phi += dx * 0.008;
        this.theta = Math.max(-1.4, Math.min(1.4, this.theta + dy * 0.008));
        this.velocity = (dx * 0.008) / Math.max(1, now - this.drag.time);
        this.drag = { x: e.clientX, y: e.clientY, time: now };
        this.render();
      },
      up: () => {
        this.drag = null;
        this.sync();
      },
      key: (e) => {
        const keys = {
          ArrowLeft: [-0.12, 0],
          ArrowRight: [0.12, 0],
          ArrowUp: [0, -0.12],
          ArrowDown: [0, 0.12],
        };
        if (!keys[e.key]) return;
        e.preventDefault();
        this.focus = null;
        this.phi += keys[e.key][0];
        this.theta = Math.max(-1.4, Math.min(1.4, this.theta + keys[e.key][1]));
        this.render();
      },
      resize: () => {
        this.measure();
        this.globe?.update({ width: this.width, height: this.height });
        this.render();
      },
      motion: (e) => this.setReducedMotion(e.matches),
    };

    document.addEventListener('visibilitychange', this.handlers.visibility);
    for (const [event, fn] of [
      ['pointerdown', 'down'],
      ['pointermove', 'move'],
      ['pointerup', 'up'],
      ['pointercancel', 'up'],
      ['keydown', 'key'],
    ]) {
      this.canvas.addEventListener(event, this.handlers[fn]);
    }
    this.motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
    this.motionQuery.addEventListener?.('change', this.handlers.motion);

    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(this.handlers.resize);
      this.resizeObserver.observe(this.canvas);
    } else {
      window.addEventListener('resize', this.handlers.resize);
    }

    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver((entries) => {
        this.visible = entries[0].isIntersecting;
        this.sync();
      });
      this.observer.observe(this.canvas);
    }
  }

  sync() {
    const shouldRun = !this.destroyed && !this.userPaused && !this.reduced && !document.hidden && this.visible;
    if (shouldRun && !this.running) {
      this.running = true;
      this.last = 0;
      this.frame = requestAnimationFrame((t) => this.tick(t));
    } else if (!shouldRun && this.running) {
      this.running = false;
      cancelAnimationFrame(this.frame);
      this.last = 0;
    }
  }

  tick(t) {
    if (!this.running) return;
    if (!this.last || t - this.last >= 32) {
      const dt = this.last ? Math.min(t - this.last, 80) : 32;
      this.last = t;
      if (this.focus) {
        const progress = Math.min(1, (t - this.focus.start) / 300);
        const eased = 1 - (1 - progress) ** 3;
        this.phi = this.focus.phi + this.focus.dphi * eased;
        this.theta = this.focus.theta + this.focus.dtheta * eased;
        if (progress === 1) this.focus = null;
      } else if (!this.drag) {
        this.phi += dt * (0.00012 + this.velocity);
        this.velocity *= Math.exp(-dt / 160);
      }
      this.render();
    }
    this.frame = requestAnimationFrame((next) => this.tick(next));
  }

  start() {
    this.userPaused = false;
    this.sync();
  }

  pause() {
    this.userPaused = true;
    this.sync();
  }

  togglePause() {
    this.userPaused ? this.start() : this.pause();
    return this.userPaused;
  }

  focusHarness(id) {
    const item = this.items.find((x) => x.id === String(id));
    if (!item) return;
    const [x, y, z] = item.vector;
    const targetPhi = Math.atan2(-x, z);
    const targetTheta = Math.max(-0.85, Math.min(0.85, Math.atan2(y, Math.hypot(x, z))));
    const dphi = shortest(this.phi, targetPhi);
    const dtheta = targetTheta - this.theta;

    if (this.userPaused || this.reduced || document.hidden || !this.visible) {
      this.phi += dphi;
      this.theta = targetTheta;
      this.render();
      return;
    }

    this.focus = {
      phi: this.phi,
      theta: this.theta,
      dphi,
      dtheta,
      start: performance.now(),
    };
    this.sync();
  }

  setSelected(id) {
    this.selected = id == null ? null : String(id);
    this.pins.forEach((pin, i) => pin.classList.toggle('is-selected', this.items[i].id === this.selected));
    this.render();
  }

  setTimeSlice(fraction01, { rotate = true } = {}) {
    const clamped = Math.max(0, Math.min(1, Number(fraction01) || 0));
    this.timeSlice = clamped;
    const sliceArcs = this.computeSliceArcs(clamped);
    const pulseBoost = clamped >= 0.45 ? 0.28 : 0.22;
    const glowBoost = clamped >= 0.45 ? [0.22, 0.76, 0.94] : [0.16, 0.66, 0.84];

    if (this.globe) {
      this.globe.update({
        arcs: sliceArcs,
        arcHeight: pulseBoost,
        glowColor: glowBoost,
      });
    }

    if (rotate) {
      const targetPhi = -0.95 + clamped * 0.68;
      const targetTheta = 0.10 + Math.sin(clamped * Math.PI) * 0.12;
      const dphi = shortest(this.phi, targetPhi);
      const dtheta = targetTheta - this.theta;
      if (this.userPaused || this.reduced || document.hidden || !this.visible) {
        this.phi += dphi;
        this.theta = targetTheta;
      } else {
        this.focus = {
          phi: this.phi,
          theta: this.theta,
          dphi,
          dtheta,
          start: performance.now(),
        };
        this.sync();
      }
    }

    this.render();
  }

  setReducedMotion(value) {
    this.reduced = Boolean(value);
    this.sync();
    this.render();
  }

  getStats() {
    return {
      backend: this.backend,
      dpr: this.dpr,
      paused: !this.running,
      userPaused: this.userPaused,
      visible: this.visible,
      reducedMotion: this.reduced,
      phi: this.phi,
      theta: this.theta,
      timeSlice: this.timeSlice,
    };
  }

  destroy() {
    this.destroyed = true;
    this.sync();
    this.observer?.disconnect();
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.handlers.resize);
    document.removeEventListener('visibilitychange', this.handlers.visibility);
    this.motionQuery.removeEventListener?.('change', this.handlers.motion);
    for (const [event, fn] of [
      ['pointerdown', 'down'],
      ['pointermove', 'move'],
      ['pointerup', 'up'],
      ['pointercancel', 'up'],
      ['keydown', 'key'],
    ]) {
      this.canvas.removeEventListener(event, this.handlers[fn]);
    }
    this.globe?.destroy();
    this.fallbackCanvas?.remove();
    this.pins.forEach((p) => p.remove());
  }
}
