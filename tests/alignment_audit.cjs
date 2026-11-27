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

  function shown(el) {
    if (!el || !el.getClientRects().length) return false;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
    return true;
  }

  function intersect(a, b) {
    const left = Math.max(a.left, b.left);
    const top = Math.max(a.top, b.top);
    const right = Math.min(a.right, b.right);
    const bottom = Math.min(a.bottom, b.bottom);
    if (right - left <= 1 || bottom - top <= 1) return null;
    return { left: left, top: top, right: right, bottom: bottom, width: right - left, height: bottom - top };
  }

  function visibleRect(el) {
    let rect = el.getBoundingClientRect();
    let node = el.parentElement;
    while (node && node !== document.documentElement) {
      const style = getComputedStyle(node);
      const clip = style.overflow + style.overflowX + style.overflowY;
      if (/(auto|scroll|hidden|clip)/.test(clip)) {
        const next = intersect(rect, node.getBoundingClientRect());
        if (!next) return null;
        rect = next;
      }
      node = node.parentElement;
    }
    return intersect(rect, { left: 0, top: 0, right: viewW, bottom: viewH });
  }

  const nearMisses = [];
  document.querySelectorAll('[data-align-group]').forEach((el) => {
    if (!shown(el)) return;
    const group = el.dataset.alignGroup;
    const peers = [...document.querySelectorAll('[data-align-group="' + group + '"]')]
      .filter((peer) => peer !== el && shown(peer));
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
          group: group,
          delta: Math.round(leftDelta * 10) / 10,
          text: textOf(el),
          chrome: el.closest(chromeSel) != null
        });
      }
      if (sameCol && baseDelta >= 1 && baseDelta <= 4) {
        nearMisses.push({
          kind: 'baseline',
          group: group,
          delta: Math.round(baseDelta * 10) / 10,
          text: textOf(el),
          chrome: el.closest(chromeSel) != null
        });
      }
    });
  });

  const contentNear = [];
  const seen = new Set();
  document.querySelectorAll('body *').forEach((parent) => {
    if (!shown(parent) || parent.closest(chromeSel)) return;
    const display = getComputedStyle(parent).display;
    if (display !== 'flex' && display !== 'inline-flex' && display !== 'grid' && display !== 'inline-grid') return;
    const kids = [...parent.children].filter((el) => {
      if (!shown(el) || el.closest(chromeSel)) return false;
      return [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim());
    });
    for (let i = 0; i < kids.length; i += 1) {
      for (let j = i + 1; j < kids.length; j += 1) {
        const a = kids[i].getBoundingClientRect();
        const b = kids[j].getBoundingClientRect();
        const row = a.top < b.bottom && b.top < a.bottom;
        const col = a.left < b.right && b.left < a.right;
        const leftDelta = Math.abs(a.left - b.left);
        const baseDelta = Math.abs(baseline(kids[i]) - baseline(kids[j]));
        const key = textOf(kids[i]) + '|' + textOf(kids[j]);
        if (row && baseDelta >= 1 && baseDelta <= 4 && !seen.has('b' + key)) {
          seen.add('b' + key);
          contentNear.push({
            kind: 'baseline',
            delta: Math.round(baseDelta * 10) / 10,
            text: textOf(kids[i]),
            peer: textOf(kids[j])
          });
        }
        if (col && leftDelta >= 1 && leftDelta <= 4 && !seen.has('l' + key)) {
          seen.add('l' + key);
          contentNear.push({
            kind: 'left',
            delta: Math.round(leftDelta * 10) / 10,
            text: textOf(kids[i]),
            peer: textOf(kids[j])
          });
        }
      }
    }
  });

  const chromeBoxes = [...document.querySelectorAll(chromeSel)].filter((el) => {
    if (!shown(el)) return false;
    const box = el.getBoundingClientRect();
    return box.width > 8 && box.height > 8;
  }).map((el) => ({
    id: el.id || el.getAttribute('aria-label') || 'chrome',
    rect: el.getBoundingClientRect()
  }));

  const under = [];
  document.querySelectorAll('body *').forEach((el) => {
    if (!shown(el) || el.closest(chromeSel)) return;
    if (el.id === 'apple-wallpaper' || el.id === 'sky-backdrop' || el.id === 'earth-stage' || el.id === 'v4-viewport-shell') return;
    if (el.classList.contains('wallpaper') || el.classList.contains('apple-wallpaper')) return;
    const vis = visibleRect(el);
    if (!vis) return;
    chromeBoxes.forEach((chrome) => {
      const hit = intersect(vis, chrome.rect);
      if (!hit) return;
      under.push({
        chrome: chrome.id,
        text: textOf(el) || el.id || el.className.toString().slice(0, 32),
        width: Math.round(hit.width),
        height: Math.round(hit.height)
      });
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
            x: x,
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
  const taggedContentNear = nearMisses.filter((item) => !item.chrome);
  const chromeEmpty = empty.filter((item) => item.chrome);
  const contentEmpty = empty.filter((item) => !item.chrome);
  const contentNearMisses = contentNear.concat(taggedContentNear);
  return {
    viewport: viewW + 'x' + viewH,
    pageScroll: scroll,
    scrollHeight: document.documentElement.scrollHeight,
    chromeNearMisses: chromeNear,
    contentNearMisses: contentNearMisses.slice(0, 40),
    contentNearMissCount: contentNearMisses.length,
    contentUnderChrome: under.slice(0, 40),
    contentUnderChromeCount: under.length,
    chromeEmptyRegions: chromeEmpty,
    contentEmptyRegions: contentEmpty,
    chromeFailures: chromeNear.length + chromeEmpty.length + (scroll ? 1 : 0),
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
    chromeFailures: report.chromeFailures,
    chromeNearMisses: report.chromeNearMisses.length,
    chromeEmptyRegions: report.chromeEmptyRegions.length,
    contentNearMisses: report.contentNearMissCount,
    contentUnderChrome: report.contentUnderChromeCount,
    contentEmptyRegions: report.contentEmptyRegions.length,
    out: outPath
  }));
  await browser.close();
  process.exit(report.fail || errors.length ? 1 : 0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
