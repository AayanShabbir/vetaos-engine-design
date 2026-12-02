#!/usr/bin/env node
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const {
  DEFAULT_PLAYWRIGHT,
  getChromiumLaunchOptions,
  measureFps,
  runJourney
} = require('./harness.cjs');

const { chromium } = require(DEFAULT_PLAYWRIGHT);

function parseArgs(argv) {
  const positional = [];
  let viewports = ['1440x900', '1920x1080'];
  let perfE1 = false;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--perf-e1') {
      perfE1 = true;
    } else if (argv[i] === '--viewports' && argv[i + 1]) {
      viewports = argv[i + 1].split(',').map((s) => s.trim()).filter(Boolean);
      i += 1;
    } else if (argv[i].startsWith('--viewports=')) {
      viewports = argv[i].slice('--viewports='.length).split(',').map((s) => s.trim()).filter(Boolean);
    } else {
      positional.push(argv[i]);
    }
  }
  return { positional, viewports, perfE1 };
}

async function runPerfE1(browser, baseUrl, outDir) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));

  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.waitForFunction(
    () => Boolean(window.__vetaSolar && window.__vetaSolar.getState().texturedFrames > 0 && window.__vetaSolar.getState().settled),
    null,
    { timeout: 15000 }
  );

  const idle = await measureFps(page, 2000);

  // Warm transitions once so Earth import + shader compile are warm
  await page.click('[data-testid="dock-school"]');
  await page.waitForFunction(() => window.__vetaSolar?.getState().focus === 'mars' && window.__vetaSolar?.getState().settled);
  await page.click('[data-testid="dock-life"]');
  await page.waitForFunction(() => window.__vetaSolar?.getState().focus === 'earth' && window.__vetaSolar?.getState().settled);
  await page.click('[data-testid="dock-engine"]');
  await page.waitForFunction(() => window.__vetaEngine?.getState?.()?.mode === 'webgl');
  await page.click('[data-testid="engine-back"]');
  await page.waitForFunction(() => window.__vetaSolar?.getState().focus === 'earth' && window.__vetaSolar?.getState().settled);

  async function measureTransition(clickSel, readyFn) {
    const t0 = await page.evaluate(() => performance.now());
    await page.click(clickSel);
    await page.waitForFunction(readyFn, null, { polling: 'raf', timeout: 5000 });
    const t1 = await page.evaluate(() => performance.now());
    return Math.round((t1 - t0) * 10) / 10;
  }

  const lifeToSchoolMs = await measureTransition('[data-testid="dock-school"]', () => {
    const panel = document.querySelector('#panel-school.is-active');
    const s = window.__vetaSolar?.getState();
    return Boolean(window.location.pathname === '/school' && panel && s && s.focus === 'mars' && s.settled);
  });

  await page.click('[data-testid="dock-life"]');
  await page.waitForFunction(() => window.__vetaSolar?.getState().focus === 'earth' && window.__vetaSolar?.getState().settled);

  const lifeToMapMs = await measureTransition('[data-testid="dock-engine"]', () => {
    const panel = document.querySelector('#panel-orbital.is-active');
    const eng = window.__vetaEngine?.getState?.();
    return Boolean(window.location.pathname === '/engine/map' && panel && eng && eng.mode === 'webgl');
  });

  const mapToLifeMs = await measureTransition('[data-testid="engine-back"]', () => {
    const panel = document.querySelector('#panel-life.is-active');
    const s = window.__vetaSolar?.getState();
    return Boolean((window.location.pathname === '/' || window.location.pathname === '/life') && panel && s && s.focus === 'earth' && s.settled);
  });

  await context.close();

  const load1m = Math.round(os.loadavg()[0] * 100) / 100;
  const pass = idle.fps >= 50 && lifeToSchoolMs < 400 && lifeToMapMs < 400 && mapToLifeMs < 400 && errors.length === 0;
  const report = {
    load1m,
    informational: load1m >= 4,
    idle2s: idle,
    transitionsMs: { lifeToSchoolMs, lifeToMapMs, mapToLifeMs },
    errors,
    pass,
  };
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'e1-perf.json'), JSON.stringify(report, null, 2));
  console.log('E1 PERF:', JSON.stringify(report));
  return report;
}

(async () => {
  const { positional, viewports, perfE1 } = parseArgs(process.argv.slice(2));
  const [baseUrl, journeyFile, outDir] = positional;
  if (perfE1) {
    const perfOutDir = positional[1];
    if (!baseUrl || !perfOutDir) {
      console.error('Usage: node tests/interaction/run.cjs <url> --perf-e1 <outDir>');
      process.exit(2);
    }
    const browser = await chromium.launch(getChromiumLaunchOptions());
    try {
      const report = await runPerfE1(browser, baseUrl, perfOutDir);
      process.exit(report.pass || report.informational ? 0 : 1);
    } finally {
      await browser.close();
    }
  }
  if (!baseUrl || !journeyFile || !outDir) {
    console.error('Usage: node tests/interaction/run.cjs <url> <journeyFile> <outDir> [--viewports 1440x900,1920x1080]');
    process.exit(2);
  }

  const journey = JSON.parse(fs.readFileSync(journeyFile, 'utf8'));
  const slug = path.basename(journeyFile, '.json');
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch(getChromiumLaunchOptions());
  let anyFailure = false;

  try {
    for (const vp of viewports) {
      const [w, h] = vp.split('x').map(Number);
      const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const result = await runJourney(page, journey, {
        baseUrl,
        browser,
        outDir,
        viewport: [w, h],
        stripPrefix: `${slug}-${w}x${h}`
      });
      await context.close();

      const outJson = path.join(outDir, `${slug}-${w}x${h}.json`);
      fs.writeFileSync(outJson, JSON.stringify(result, null, 2));

      const total = result.steps.length;
      const okCount = result.steps.filter((s) => s.ok).length;
      const interactionFps = result.steps
        .filter((s) => !['wait', 'goto'].includes(s.action) && s.fps > 0)
        .map((s) => s.fps);
      const minFps = interactionFps.length ? Math.min(...interactionFps) : 0;
      const maxWorstFrameMs = result.steps.reduce((m, s) => Math.max(m, s.worstFrameMs || 0), 0);
      const errCount = result.errors.length + result.failedRequests.length;

      console.log(
        `${slug} ${w}x${h}: steps ${okCount}/${total}, minFps ${minFps} (worst ${maxWorstFrameMs}ms), cls ${result.cls}, errors ${errCount}`
      );

      for (const s of result.steps) {
        if (!s.ok) {
          anyFailure = true;
          const bad = (s.expectResults || []).filter((r) => !r.ok).map((r) => `${r.check}:${r.detail}`).join('; ');
          console.log(`FLAG step ${s.i} (${s.action} ${s.target || ''}): FAIL [${bad}]`);
        }
        if (!['wait', 'goto', 'resize'].includes(s.action) && s.fps > 0 && (s.fps < 50 || s.worstFrameMs > 50)) {
          console.log(`FLAG step ${s.i} (${s.action} ${s.target || ''}): PERF fps=${s.fps} worstFrameMs=${s.worstFrameMs}`);
        }
      }
      if (result.cls > 0.05) {
        console.log(`FLAG ${slug} ${w}x${h}: CLS ${result.cls} > 0.05`);
      }
      if (errCount > 0) {
        anyFailure = true;
        result.errors.forEach((e) => console.log(`FLAG console-error: ${e}`));
        result.failedRequests.forEach((r) => console.log(`FLAG failed-request: ${r}`));
      }
    }
  } finally {
    await browser.close();
  }

  process.exit(anyFailure ? 1 : 0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
