#!/usr/bin/env node
/**
 * Rig-side Chromium GPU/WebGL screenshot & behavioral inspection runner.
 * Executed on Omarchy rig (thedon) via SSH against a synced/tunneled local HTTP server.
 * Zero Chromium execution on Mac (complies with rule.browser_automation_lightpanda).
 */
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('/home/zapitking/.hermes/work/figma-cua/node_modules/playwright-core');

const args = process.argv.slice(2);
const getArg = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

const url = getArg('--url', 'http://127.0.0.1:8476/');
const outDir = getArg('--out', '/tmp/vetaos-v3-captures');
const phase = getArg('--phase', 'phase1');

fs.mkdirSync(outDir, { recursive: true });

async function run() {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--use-gl=angle',
      '--use-angle=swiftshader-webgl',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--disable-dev-shm-usage',
    ],
  });

  const report = {
    phase,
    url,
    timestamp: new Date().toISOString(),
    viewports: {},
    interactions: {},
    consoleErrors: [],
    pageErrors: [],
    failedRequests: [],
  };

  try {
    for (const vp of [
      { name: '1920x1080', width: 1920, height: 1080 },
      { name: '1440x900', width: 1440, height: 900 },
    ]) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
      const page = await context.newPage();

      const vpConsoleErrors = [];
      const vpPageErrors = [];
      const vpFailed = [];

      page.on('console', (msg) => {
        if (msg.type() === 'error') vpConsoleErrors.push(msg.text());
      });
      page.on('pageerror', (err) => vpPageErrors.push(String(err)));
      page.on('requestfailed', (req) => vpFailed.push({ url: req.url(), reason: req.failure()?.errorText || 'failed' }));
      page.on('response', (res) => {
        if (res.status() >= 400 && !res.url().includes('/api/savant/')) {
          vpFailed.push({ url: res.url(), status: res.status() });
        }
      });

      await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 });
      await page.waitForTimeout(1200);

      // Capture above-the-fold hero
      const heroPath = path.join(outDir, `${phase}-${vp.name}-hero.png`);
      await page.screenshot({ path: heroPath, fullPage: false });

      // Measure layout geometry & non-overlap
      const metrics = await page.evaluate(() => {
        const box = (sel) => {
          const el = document.querySelector(sel);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), right: Math.round(r.right), bottom: Math.round(r.bottom) };
        };
        const overlaps = (a, b) => a && b && !(a.right <= b.x || b.right <= a.x || a.bottom <= b.y || b.bottom <= a.y);
        const topbar = box('#v3-topbar');
        const dock = box('#harness-dock');
        const inspector = box('#harness-inspector');
        const controls = box('#orbital-controls');
        const earthStage = box('#earth-stage');
        const pipelines = box('#section-pipelines');

        const hOverflow = document.documentElement.scrollWidth > window.innerWidth + 2;
        const fontsLoaded = Array.from(document.fonts).map((f) => `${f.family}:${f.weight}:${f.status}`);

        // Check keyboard focus
        const firstBtn = document.querySelector('#v3-topbar button, #v3-topbar a');
        let focusOk = false;
        if (firstBtn) {
          firstBtn.focus();
          const st = getComputedStyle(firstBtn);
          focusOk = document.activeElement === firstBtn && (st.outlineStyle !== 'none' || st.boxShadow !== 'none');
        }

        // Check webgl canvas if present
        const canvas = document.querySelector('#earth-canvas');
        const canvasRect = canvas ? box('#earth-canvas') : null;

        return {
          innerWidth: window.innerWidth,
          innerHeight: window.innerHeight,
          scrollWidth: document.documentElement.scrollWidth,
          horizontalOverflow: hOverflow,
          boxes: { topbar, dock, inspector, controls, earthStage, pipelines, canvasRect },
          overlaps: {
            dock_inspector: overlaps(dock, inspector),
            topbar_dock: overlaps(topbar, dock),
            topbar_inspector: overlaps(topbar, inspector),
            dock_controls: overlaps(dock, controls),
            inspector_controls: overlaps(inspector, controls),
          },
          focusOk,
          fontsCount: fontsLoaded.filter((x) => x.endsWith(':loaded')).length,
          fontsSample: fontsLoaded.slice(0, 12),
          engineApiPresent: Boolean(window.__vetaEngine),
        };
      });

      // Test toggles on 1920x1080
      if (vp.name === '1920x1080') {
        // Test reduced motion toggle
        const rmBtn = page.locator('#btn-reduced-motion');
        if (await rmBtn.count()) {
          await rmBtn.click();
          await page.waitForTimeout(200);
          report.interactions.reducedMotionAfterClick = await page.evaluate(() => ({
            attr: document.documentElement.getAttribute('data-motion') || document.body.getAttribute('data-motion'),
            pressed: document.getElementById('btn-reduced-motion')?.getAttribute('aria-pressed'),
          }));
          // Toggle back off for normal captures
          await rmBtn.click();
          await page.waitForTimeout(200);
        }

        // Test high contrast toggle
        const hcBtn = page.locator('#btn-high-contrast');
        if (await hcBtn.count()) {
          await hcBtn.click();
          await page.waitForTimeout(200);
          report.interactions.highContrastAfterClick = await page.evaluate(() => ({
            attr: document.documentElement.getAttribute('data-contrast') || document.body.getAttribute('data-contrast'),
            pressed: document.getElementById('btn-high-contrast')?.getAttribute('aria-pressed'),
          }));
          await page.screenshot({ path: path.join(outDir, `${phase}-${vp.name}-high-contrast.png`), fullPage: false });
          await hcBtn.click();
          await page.waitForTimeout(200);
        }

        // Phase 2+: test reduced-motion spin delta + WebGL fallback + multiple globe orientations
        const hasEngine = await page.evaluate(() => Boolean(window.__vetaEngine));
        if (hasEngine) {
          const stBefore = await page.evaluate(() => window.__vetaEngine.getState());
          await page.waitForTimeout(700);
          const stAfter = await page.evaluate(() => window.__vetaEngine.getState());
          report.interactions.earthInitialState = stBefore;
          report.interactions.earthAfter700ms = stAfter;

          // Verify reduced motion freezes rotation
          await page.evaluate(() => window.__vetaEngine.setReducedMotion(true));
          const stRm1 = await page.evaluate(() => window.__vetaEngine.getState());
          await page.waitForTimeout(600);
          const stRm2 = await page.evaluate(() => window.__vetaEngine.getState());
          report.interactions.earthReducedMotionCheck = {
            before: stRm1,
            after: stRm2,
            azimuthFrozen: Math.abs((stRm1.cameraAzimuth || 0) - (stRm2.cameraAzimuth || 0)) < 0.001,
          };
          await page.evaluate(() => window.__vetaEngine.setReducedMotion(false));

          // Verify WebGL fallback renders cleanly
          await page.evaluate(() => window.__vetaEngine.simulateWebGLFallback(true));
          await page.waitForTimeout(400);
          report.interactions.webglFallbackState = await page.evaluate(() => ({
            engine: window.__vetaEngine.getState(),
            fallbackVisible: Boolean(document.getElementById('earth-fallback') && !document.getElementById('earth-fallback').hidden),
          }));
          await page.screenshot({ path: path.join(outDir, `${phase}-${vp.name}-webgl-fallback.png`), fullPage: false });
          await page.evaluate(() => window.__vetaEngine.simulateWebGLFallback(false));
          await page.waitForTimeout(400);
        }

        const presets = ['europe', 'asia', 'americas'];
        for (const preset of presets) {
          const btn = page.locator(`[data-globe-preset="${preset}"]`);
          if (await btn.count()) {
            await btn.click();
            await page.waitForTimeout(900);
            await page.screenshot({ path: path.join(outDir, `${phase}-${vp.name}-globe-${preset}.png`), fullPage: false });
            report.interactions[`globe_${preset}`] = await page.evaluate(() => window.__vetaEngine?.getState?.() || null);
          }
        }

        // Phase 3+: click several harnesses including an unmapped local one
        const harnessRows = page.locator('[data-harness-id]');
        const hCount = await harnessRows.count();
        report.interactions.harnessCount = hCount;
        if (hCount >= 8) {
          await page.locator('[data-harness-id="deepseek"]').first().click();
          await page.waitForTimeout(800);
          report.interactions.selectedDeepseek = await page.evaluate(() => ({
            inspectorText: document.getElementById('harness-inspector')?.innerText?.slice(0, 500) || '',
          }));
          await page.screenshot({ path: path.join(outDir, `${phase}-${vp.name}-harness-deepseek.png`), fullPage: false });

          await page.locator('[data-harness-id="grokbot"]').first().click();
          await page.waitForTimeout(500);
          report.interactions.selectedGrokbot = await page.evaluate(() => ({
            inspectorText: document.getElementById('harness-inspector')?.innerText?.slice(0, 500) || '',
          }));
          await page.screenshot({ path: path.join(outDir, `${phase}-${vp.name}-harness-grokbot.png`), fullPage: false });
        }

        // Verify #dock-empty is genuinely hidden when search is empty
        report.interactions.dockEmptyHidden = await page.evaluate(() => {
          const el = document.getElementById('dock-empty');
          if (!el) return true;
          const st = getComputedStyle(el);
          return el.hidden && st.display === 'none';
        });

        // Scroll to Pipelines below the fold
        const pipeSec = page.locator('#section-pipelines');
        if (await pipeSec.count()) {
          await pipeSec.scrollIntoViewIfNeeded();
          await page.waitForTimeout(900);
          await page.screenshot({ path: path.join(outDir, `${phase}-${vp.name}-pipelines-live.png`), fullPage: false });
          report.interactions.pipelinesLive = await page.evaluate(() => ({
            api: window.__vetaPipelines?.getState?.() || null,
            textSample: document.getElementById('section-pipelines')?.innerText?.slice(0, 700) || '',
            svgNodeCount: document.querySelectorAll('#section-pipelines svg .pipeline-node, #section-pipelines [data-task-node]').length,
          }));

          // Test keyboard pan/zoom/fit + demo mode if API is present
          const hasPipeApi = await page.evaluate(() => Boolean(window.__vetaPipelines));
          if (hasPipeApi) {
            // Test switching to AGY Bridge Refactor Completion (14 edges) or first workspace with edges
            await page.evaluate(() => {
              const st = window.__vetaPipelines.getState();
              window.__vetaPipelines.panBy(40, -20);
              window.__vetaPipelines.zoomBy(1.15);
            });
            const afterPanZoom = await page.evaluate(() => window.__vetaPipelines.getState().transform);
            await page.evaluate(() => window.__vetaPipelines.fitView());
            const afterFit = await page.evaluate(() => window.__vetaPipelines.getState().transform);
            report.interactions.pipelinesPanZoomFit = { afterPanZoom, afterFit };

            // Capture Simulated Demo mode
            await page.evaluate(() => window.__vetaPipelines.setMode('demo'));
            await page.waitForTimeout(500);
            await page.screenshot({ path: path.join(outDir, `${phase}-${vp.name}-pipelines-demo.png`), fullPage: false });
            report.interactions.pipelinesDemo = await page.evaluate(() => window.__vetaPipelines.getState());

            // Switch back to live
            await page.evaluate(() => window.__vetaPipelines.setMode('live'));
            await page.waitForTimeout(500);
          }
        }
      }

      report.viewports[vp.name] = {
        heroPath,
        metrics,
        consoleErrors: vpConsoleErrors,
        pageErrors: vpPageErrors,
        failedRequests: vpFailed,
      };
      report.consoleErrors.push(...vpConsoleErrors);
      report.pageErrors.push(...vpPageErrors);
      report.failedRequests.push(...vpFailed);

      await context.close();
    }
  } finally {
    await browser.close();
  }

  fs.writeFileSync(path.join(outDir, `${phase}-report.json`), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    phase: report.phase,
    consoleErrorCount: report.consoleErrors.length,
    pageErrorCount: report.pageErrors.length,
    failedRequestCount: report.failedRequests.length,
    viewports: Object.fromEntries(
      Object.entries(report.viewports).map(([k, v]) => [k, {
        horizontalOverflow: v.metrics.horizontalOverflow,
        overlaps: v.metrics.overlaps,
        focusOk: v.metrics.focusOk,
        fontsCount: v.metrics.fontsCount,
      }])
    ),
    interactionsKeys: Object.keys(report.interactions),
  }, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
