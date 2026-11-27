'use strict';
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || '/home/zapitking/.hermes/work/figma-cua/node_modules/playwright-core');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(process.env.BASE_URL || 'http://127.0.0.1:18491/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    const before = await page.locator('#panel-life .veta-graphs-row').evaluate(el => ({ display: getComputedStyle(el).display, height: el.getBoundingClientRect().height, hidden: el.hidden, parent: el.parentElement.outerHTML.slice(0, 250) }));
    console.log('Today chart:', JSON.stringify(before));
    assert.equal(before.display, 'none', 'Today must hide the weekly charts');
    await page.getByRole('tab', { name: 'Activity', exact: true }).click();
    assert.notEqual(await page.locator('#panel-life .veta-graphs-row').evaluate(el => getComputedStyle(el).display), 'none');
    await page.getByRole('tab', { name: 'Today', exact: true }).click();
    assert.equal(await page.locator('#panel-life .veta-graphs-row').evaluate(el => getComputedStyle(el).display), 'none');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
