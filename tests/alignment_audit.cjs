#!/usr/bin/env node
/**
 * Alignment audit. Run on the rig with the same playwright-core path as rig_render.sh.
 *
 *   PLAYWRIGHT_CORE=/home/zapitking/.hermes/work/figma-cua/node_modules/playwright-core \
 *   node tests/alignment_audit.cjs http://127.0.0.1:8491/ out/alignment.json
 *
 * Exit 1 when shell chrome has a 1-4px near-miss, an empty region taller than 160px
 * inside the chrome bands, or the page scrolls at 1440x900. Station-content findings
 * are reported and do not fail the process.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const corePath = process.env.PLAYWRIGHT_CORE
  || '/home/zapitking/.hermes/work/figma-cua/node_modules/playwright-core';
const { chromium } = require(corePath);

const url = process.argv[2];
const outPath = process.argv[3] || 'alignment-audit.json';
if (!url) {
  console.error('usage: node tests/alignment_audit.cjs <url> [out.json]');
  process.exit(2);
}

function auditInPage() {
  const chromeSel = '[data-shell-chrome]';
  const viewH = window.innerHeight;
  const viewW = window.innerWidth;
  const scroll = document.documentElement.scrollHeight > viewH + 1;

  function textOf(el) {
    return (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 48);
  }

  function baseline(el) {
    const range = document.createRange();
    const textNode = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    if (textNode) {
      range.selectNodeContents(textNode);
      const rect = range.getBoundingClientRect();
      if (rect.height) return rect.bottom;
    }
    return el.getBoundingClientRect().bottom;
  }

  const nearMisses = [];
  document.querySelectorAll('[data-align-group]').forEach((el) => {
    if (!el.getClientRects().length) return;
    const group = el.dataset.alignGroup;
    const peers = [...document.querySelectorAll('[data-align-group="' + group + '"]')]
      .filter((peer) => peer !== el && peer.getClientRects().length);
    const box = el.getBoundingClientRect();
    peers.forEach((peer) => {
      const other = peer.getBoundingClientRect();
      const sameRow = Math.abs(box.top - other.top) < 8;
      const sameCol = Math.abs(box.left - other.left) < 8;
      const leftDelta = Math.abs(box.left - other.left);
      const baseDelta = Math.abs(baseline(el) - baseline(peer));
      if (sameRow && leftDelta >= 1 && leftDelta <= 4) {
        nearMisses.push({
          kind: 'left',
          group,
          delta: Math.round(leftDelta * 10) / 10,
          text: textOf(el),
          chrome: el.closest(chromeSel) != null
        });
      }
      if (sameCol && baseDelta >= 1 && baseDelta <= 4) {
        nearMisses.push({
          kind: 'baseline',
          group,
          delta: Math.round(baseDelta * 10) / 10,
          text: textOf(el),
          chrome: el.closest(chromeSel) != null
        });
      }
    });
  });

  const empty = [];
  const step = 40;
  for (let x = 20; x < viewW; x += step) {
    let runStart = null;
    for (let y = 0; y <= viewH; y += 8) {
      const hit = document.elementFromPoint(x, Math.min(y, viewH - 1));
      const covered = hit && hit !== document.body && hit !== document.documentElement
        && !hit.classList.contains('wallpaper')
        && !hit.classList.contains('apple-wallpaper');
      if (!covered && runStart == null) runStart = y;
      if ((covered || y >= viewH) && runStart != null) {
        const tall = y - runStart;
        if (tall > 160) {
          const mid = runStart + tall / 2;
          const probe = document.elementFromPoint(x, Math.min(mid, viewH - 1));
          empty.push({
            x,
            y: runStart,
            height: tall,
            chrome: probe ? probe.closest(chromeSel) != null : false
          });
        }
        runStart = null;
      }
    }
  }

  const chromeNear = nearMisses.filter((item) => item.chrome);
  const contentNear = nearMisses.filter((item) => !item.chrome);
  const chromeEmpty = empty.filter((item) => item.chrome);
  const contentEmpty = empty.filter((item) => !item.chrome);
  return {
    viewport: viewW + 'x' + viewH,
    pageScroll: scroll,
    scrollHeight: document.documentElement.scrollHeight,
    chromeNearMisses: chromeNear,
    contentNearMisses: contentNear,
    chromeEmptyRegions: chromeEmpty,
    contentEmptyRegions: contentEmpty,
    fail: chromeNear.length > 0 || chromeEmpty.length > 0 || scroll
  };
}

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 }).catch((err) => errors.push(String(err)));
  await page.evaluate(() => document.fonts.ready);
  const report = await page.evaluate(auditInPage);
  report.pageErrors = errors;
  report.url = url;
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify({
    fail: report.fail,
    pageScroll: report.pageScroll,
    chromeNearMisses: report.chromeNearMisses.length,
    chromeEmptyRegions: report.chromeEmptyRegions.length,
    contentNearMisses: report.contentNearMisses.length,
    contentEmptyRegions: report.contentEmptyRegions.length,
    out: outPath
  }));
  await browser.close();
  process.exit(report.fail || errors.length ? 1 : 0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
