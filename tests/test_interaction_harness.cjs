#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('fs');
const http = require('http');
const path = require('path');

const {
  DEFAULT_PLAYWRIGHT,
  getChromiumLaunchOptions,
  runJourney,
  captureStrip,
  makeContactSheet
} = require('./interaction/harness.cjs');

const { chromium } = require(DEFAULT_PLAYWRIGHT);

function startStaticServer(rootDir) {
  const server = http.createServer((req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    const filePath = path.join(rootDir, reqPath === '/' ? 'fixture.html' : reqPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.statusCode = 404;
      res.end('not found');
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

(async () => {
  const fixtureDir = path.join(__dirname, 'interaction', 'fixtures');
  const outDir = path.join('/tmp', `vetaos-harness-selftest-${process.pid}`);
  fs.mkdirSync(outDir, { recursive: true });
  const server = await startStaticServer(fixtureDir);
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/`;
  const browser = await chromium.launch(getChromiumLaunchOptions());

  try {
    // 1. Click, expect, smooth animation fps >= 55, and strip contact sheet
    const page1 = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const smoothJourney = {
      name: 'fixture-smooth',
      route: '/fixture.html',
      viewport: [1280, 800],
      steps: [
        {
          action: 'click',
          target: '#btn-smooth',
          fpsMs: 500,
          expect: {
            visible: '#anim-box',
            textIncludes: { sel: '#status', text: 'smooth-clicked' },
            noOverlap: ['#clean-a', '#clean-b']
          }
        }
      ]
    };
    const res1 = await runJourney(page1, smoothJourney, { baseUrl, browser, outDir });
    assert.equal(res1.steps[0].ok, true, 'smooth click/expect must pass');
    assert.ok(res1.steps[0].fps >= 55, `smooth animation fps expected >= 55, got ${res1.steps[0].fps}`);
    assert.equal(res1.errors.length, 0, 'no console errors expected: ' + JSON.stringify(res1.errors));

    // Verify standalone captureStrip + makeContactSheet
    await page1.click('#btn-smooth');
    const strip = await captureStrip(page1, 320, 40);
    assert.ok(strip.length >= 3, `expected >= 3 PNG frames, got ${strip.length}`);
    const sheetPath = path.join(outDir, 'self-test-sheet.png');
    await makeContactSheet(browser, strip, sheetPath);
    assert.ok(fs.existsSync(sheetPath) && fs.statSync(sheetPath).size > 1000, 'contact sheet PNG created');
    await page1.close();

    // 2. Deliberately janky 300ms layout-thrash animation yields fps < 50
    const page2 = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const jankyJourney = {
      name: 'fixture-jank',
      route: '/fixture.html',
      viewport: [1280, 800],
      steps: [
        {
          action: 'click',
          target: '#btn-jank',
          fpsMs: 500,
          expect: {
            textIncludes: { sel: '#status', text: 'jank-clicked' }
          }
        }
      ]
    };
    const res2 = await runJourney(page2, jankyJourney, { baseUrl, browser, outDir });
    assert.equal(res2.steps[0].ok, true, 'janky functional expect passes');
    assert.ok(res2.steps[0].fps < 50, `janky animation fps expected < 50, got ${res2.steps[0].fps}`);
    await page2.close();

    // 3. Overflow clipping & overlap detection
    const page3 = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const clipJourney = {
      name: 'fixture-clip-overlap',
      route: '/fixture.html',
      viewport: [1280, 800],
      steps: [
        {
          action: 'wait',
          value: 50,
          expect: { visible: '#clipped-label' }
        },
        {
          action: 'wait',
          value: 50,
          expect: { noOverlap: ['#overlap-a', '#overlap-b'] }
        }
      ]
    };
    const res3 = await runJourney(page3, clipJourney, { baseUrl, browser, outDir });
    assert.equal(res3.steps[0].ok, false, 'clipped element must fail visible check');
    assert.match(res3.steps[0].expectResults[0].detail, /clipped/, 'clipped detail reported');
    assert.equal(res3.steps[1].ok, false, 'overlapping elements must fail noOverlap check');
    assert.match(res3.steps[1].expectResults[0].detail, /overlap/, 'overlap detail reported');
    await page3.close();

    console.log(
      `PASS interaction_harness self-test (smooth=${res1.steps[0].fps}fps, jank=${res2.steps[0].fps}fps, clipDetected=true, overlapDetected=true)`
    );
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(outDir, { recursive: true, force: true });
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
