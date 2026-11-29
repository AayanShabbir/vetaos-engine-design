#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || '/home/zapitking/.hermes/work/figma-cua/node_modules/playwright-core');

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:18491/';
const OUT_PATH = process.env.OUT_PATH || '';
const MODE = process.env.P2_MODE || 'all'; // 'red-check' | 'all'

function launchOpts() {
  const executablePath = process.env.CHROMIUM_PATH || '/usr/bin/chromium';
  const useSwift = process.env.USE_SWIFTSHADER === '1';
  const args = useSwift
    ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
    : ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=vulkan', '--enable-features=Vulkan', '--enable-gpu-rasterization'];
  return { executablePath, args };
}

async function runCheck(name, fn, results) {
  try {
    const detail = await fn();
    results.push({ name, pass: true, detail: detail || 'ok' });
    console.log('PASS', name, detail ? `- ${detail}` : '');
  } catch (err) {
    const msg = err && err.message ? err.message : String(err);
    results.push({ name, pass: false, detail: msg });
    console.log('FAIL', name, '-', msg);
  }
}

(async () => {
  const browser = await chromium.launch(launchOpts());
  const results = [];
  const notes = [];

  try {
    // 1. Activity geometry & Today layout at 1440x900
    const ctx1 = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const page1 = await ctx1.newPage();
    await page1.goto(new URL('/?tab=life', BASE_URL).href, { waitUntil: 'networkidle', timeout: 30000 });
    await page1.waitForSelector('.life-grid');

    await runCheck('activity_geometry_1440', async () => {
      const info = await page1.evaluate(() => {
        const card = document.querySelector('.life-activity');
        const svg = document.querySelector('.life-rings svg');
        const ul = document.querySelector('.life-rings .chart-ring-values');
        const vals = [...document.querySelectorAll('.life-rings .chart-ring-value')];
        if (!card || !svg || !ul) return { ok: false, reason: 'missing activity nodes' };
        const cr = card.getBoundingClientRect();
        const sr = svg.getBoundingClientRect();
        const ur = ul.getBoundingClientRect();
        const us = getComputedStyle(ul);
        const minClearance = vals.length
          ? Math.min(...vals.map((v) => cr.right - v.getBoundingClientRect().right))
          : -1;
        return {
          ok: sr.width <= 112 && (ur.left - sr.right) >= 15 && parseFloat(us.fontSize) === 12 && parseFloat(us.lineHeight) === 16 && vals.length === 3 && minClearance >= 16,
          svgW: Math.round(sr.width),
          gap: Math.round(ur.left - sr.right),
          fontSize: us.fontSize,
          lineHeight: us.lineHeight,
          valCount: vals.length,
          minClearance: Math.round(minClearance * 10) / 10
        };
      });
      assert.equal(info.ok, true, JSON.stringify(info));
      return JSON.stringify(info);
    }, results);

    // 2. Goals native checkbox & persistence
    await page1.click('[data-testid="life-tab-goals"]');
    await page1.waitForSelector('.life-goals');

    await runCheck('goals_checkbox_toggle_and_persist', async () => {
      const checkCount = await page1.locator('.life-goal input[type="checkbox"].life-goal-checkbox').count();
      assert.equal(checkCount, 20, `expected 20 native checkboxes in Goals, got ${checkCount}`);

      const schBox = page1.locator('input[type="checkbox"][data-goal-id="sch-1"]');
      await schBox.click();
      const focusedAfterClick = await page1.evaluate(() => document.activeElement && document.activeElement.getAttribute('data-goal-id'));
      assert.equal(focusedAfterClick, 'sch-1', 'focus must stay on toggled checkbox');

      const routineBox = page1.locator('input[type="checkbox"][data-goal-id="routine-2"]');
      await routineBox.click(); // checked -> unchecked
      assert.equal(await routineBox.isChecked(), false, 'checked item must untick');

      // Reload & round-trip School
      await page1.reload({ waitUntil: 'networkidle', timeout: 30000 });
      await page1.waitForSelector('.life-goals');
      const reloadedOpen = await page1.evaluate(() => window.__vetaDomains.getState().schoolDueItems.filter((i) => !i.done).length);
      assert.equal(reloadedOpen, 6, `expected 6 open school items after reload, got ${reloadedOpen}`);

      await page1.click('#veta-dock [data-veta-domain="school"]');
      await page1.waitForSelector('#panel-school.is-active');
      const schoolDoneText = await page1.locator('#panel-school [data-column="done"]').innerText();
      assert.ok(schoolDoneText.includes('CQ9 Reactions & Stoichiometry check'), 'toggled item must reflect in School Done column');

      await page1.click('#veta-dock [data-veta-domain="life"]');
      await page1.waitForSelector('#panel-life.is-active');
      await page1.click('[data-testid="life-tab-goals"]');

      // Restore original state
      await page1.locator('input[type="checkbox"][data-goal-id="sch-1"]').click();
      await page1.locator('input[type="checkbox"][data-goal-id="routine-2"]').click();
      const restored = await page1.evaluate(() => {
        const s = window.__vetaDomains.getState();
        return s.schoolDueItems.find((i) => i.id === 'sch-1').done === false && s.routineAnchors.find((i) => i.id === 'routine-2').done === true;
      });
      assert.equal(restored, true, 'must restore original state');
      await page1.click('[data-testid="life-tab-today"]');
      await page1.waitForSelector('.life-grid');
      return 'toggled, persisted across reload, synced School, restored';
    }, results);

    if (MODE !== 'red-check') {
      // 3. Mocked clocks: Saturday, Sunday, scheduled Wednesday, skipped Wednesday, week wrap, empty
      const clockCases = [
        { label: 'saturday', iso: '2026-11-28T14:00:00', expectedHeading: 'Next classes · Monday', expectedDate: 'Nov 30', expectHint: true },
        { label: 'sunday', iso: '2026-11-29T14:00:00', expectedHeading: 'Next classes · Monday', expectedDate: 'Nov 30', expectHint: true },
        { label: 'wednesday_scheduled', iso: '2026-11-25T08:00:00', expectedHeading: "Today's classes", expectedDate: 'Nov 25', expectHint: false }
      ];
      for (const tc of clockCases) {
        await runCheck(`mock_clock_${tc.label}`, async () => {
          const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
          const p = await ctx.newPage();
          await p.addInitScript((fixedIso) => {
            const Fixed = new Date(fixedIso).getTime();
            const OrigDate = Date;
            class MockDate extends OrigDate {
              constructor(...args) {
                if (args.length === 0) super(Fixed);
                else super(...args);
              }
              static now() { return Fixed; }
            }
            window.Date = MockDate;
          }, tc.iso);
          await p.goto(new URL('/?tab=life', BASE_URL).href, { waitUntil: 'networkidle', timeout: 30000 });
          await p.waitForSelector('.life-grid');
          const out = await p.evaluate(() => ({
            calTitle: document.querySelector('.life-calendar .life-widget-title')?.textContent?.trim(),
            calGroup: document.querySelector('.life-calendar-group-date')?.textContent?.trim(),
            calHint: document.querySelector('.life-calendar-hint')?.textContent?.trim() || '',
            clsFoot: document.querySelector('.life-class .life-widget-foot')?.textContent?.trim(),
            clsCourse: document.querySelector('.life-class .life-course')?.textContent?.trim(),
            firstCalRow: document.querySelector('.life-calendar .life-calendar-row')?.textContent?.trim()
          }));
          await ctx.close();
          assert.equal(out.calTitle, tc.expectedHeading, JSON.stringify(out));
          assert.ok(out.calGroup && out.calGroup.includes(tc.expectedDate), JSON.stringify(out));
          assert.equal(Boolean(out.calHint.includes('No classes today')), tc.expectHint, JSON.stringify(out));
          assert.ok(out.firstCalRow && out.firstCalRow.includes(out.clsCourse), 'Next class and Calendar must share same day/group: ' + JSON.stringify(out));
          return JSON.stringify(out);
        }, results);
      }

      // Skipped weekday, week wrap, and empty schedule calculation via exposed resolveLifeSchedule
      await runCheck('schedule_skipped_wrap_empty_calc', async () => {
        const calc = await page1.evaluate(() => {
          const fn = window.__vetaDomains && window.__vetaDomains.resolveLifeSchedule;
          if (typeof fn !== 'function') return { ok: false, reason: 'resolveLifeSchedule missing' };
          const wed = new Date(2026, 10, 25, 10, 0, 0); // Wed Nov 25
          const noWed = [
            { day: 'Mon', blocks: [{ course: 'CHEM-107', time: '8:30a', kind: 'Lecture', room: 'LH 007' }] },
            { day: 'Thu', blocks: [{ course: 'PHYS-131', time: '3:15p', kind: 'Lecture', room: 'LH 002' }] }
          ];
          const skipped = fn(wed, noWed);
          const fri = new Date(2026, 10, 27, 10, 0, 0); // Fri Nov 27 -> wraps to Mon Nov 30
          const wrap = fn(fri, noWed);
          const empty = fn(wed, []);
          return {
            ok: skipped.weekday === 'Thursday' && skipped.isToday === false && wrap.weekday === 'Monday' && wrap.dateLabel.includes('Nov 30') && empty.day === null && empty.blocks.length === 0,
            skipped: { weekday: skipped.weekday, dateLabel: skipped.dateLabel },
            wrap: { weekday: wrap.weekday, dateLabel: wrap.dateLabel },
            empty: { heading: empty.heading, len: empty.blocks.length }
          };
        });
        assert.equal(calc.ok, true, JSON.stringify(calc));
        return JSON.stringify(calc);
      }, results);

      // 4. 1280px long title wrapping + Week horizontal scroll + continuation cue + keyboard access
      await runCheck('1280_long_title_wrap_and_week_scroll', async () => {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
        const p = await ctx.newPage();
        await p.goto(new URL('/?tab=life', BASE_URL).href, { waitUntil: 'networkidle', timeout: 30000 });
        await p.waitForSelector('.life-grid');
        const longTitle = 'PHYS-131 Comprehensive Kinematics Rotational Dynamics Conservation Lab Report Extended Analysis Verification';
        await p.evaluate((title) => {
          window.__vetaDomains.addLifeTask(title, 'School · High');
        }, longTitle);
        const wrapInfo = await p.evaluate((title) => {
          const row = [...document.querySelectorAll('.life-priorities .life-detail-row')].find((n) => n.textContent.includes('Comprehensive Kinematics'));
          const dueCard = document.querySelector('.life-athena');
          if (!row || !dueCard) return { ok: false, reason: 'missing injected row' };
          const rr = row.getBoundingClientRect();
          const cr = dueCard.getBoundingClientRect();
          return {
            ok: rr.height > 24 && rr.right <= cr.right - 12 && row.scrollWidth <= row.clientWidth + 2,
            rowH: Math.round(rr.height),
            scrollW: row.scrollWidth,
            clientW: row.clientWidth
          };
        }, longTitle);
        assert.equal(wrapInfo.ok, true, '1280 long title wrap failed: ' + JSON.stringify(wrapInfo));

        await p.click('[data-testid="life-tab-week"]');
        await p.waitForSelector('.life-week');
        const agendaInfo = await p.evaluate(() => {
          const ag = document.querySelector('.life-agenda');
          const cue = document.querySelector('.life-agenda-cue');
          if (!ag || !cue) return { ok: false, reason: 'missing agenda or cue' };
          const cs = getComputedStyle(cue);
          ag.focus();
          const focused = document.activeElement === ag;
          return {
            ok: ag.scrollWidth > ag.clientWidth && ag.tabIndex >= 0 && focused && cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0,
            scrollW: ag.scrollWidth,
            clientW: ag.clientWidth,
            cueText: cue.textContent.trim(),
            focused
          };
        });
        assert.equal(agendaInfo.ok, true, '1280 week scroll failed: ' + JSON.stringify(agendaInfo));
        await p.keyboard.press('ArrowRight');
        await ctx.close();
        return JSON.stringify({ wrapInfo, agendaInfo });
      }, results);

      // 5. Reduced motion (both OS media and app data-motion="reduced")
      await runCheck('reduced_motion_os_and_app', async () => {
        const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
        const p = await ctx.newPage();
        await p.goto(new URL('/?tab=life', BASE_URL).href, { waitUntil: 'networkidle', timeout: 30000 });
        await p.click('[data-testid="life-tab-week"]');
        const osDur = await p.evaluate(() => getComputedStyle(document.querySelector('.life-week')).animationName);
        await p.emulateMedia({ reducedMotion: 'no-preference' });
        await p.evaluate(() => document.documentElement.setAttribute('data-motion', 'reduced'));
        await p.click('[data-testid="life-tab-goals"]');
        const appDur = await p.evaluate(() => getComputedStyle(document.querySelector('.life-goals')).animationName);
        await ctx.close();
        assert.equal(osDur, 'none', `expected OS reduced-motion animationName=none, got ${osDur}`);
        assert.equal(appDur, 'none', `expected app data-motion=reduced animationName=none, got ${appDur}`);
        return `os=${osDur}, app=${appDur}`;
      }, results);

      // 6. Diagnostic check for Needs Root (shell) items (non-blocking)
      const shellCheck = await page1.evaluate(async () => {
        const tabs = document.querySelectorAll('#panel-life .veta-station-tab');
        return { tabCount: tabs.length };
      });
      await page1.locator('[data-testid="life-tab-today"]').focus();
      await page1.keyboard.press('ArrowRight');
      const arrowSelected = await page1.getAttribute('[data-testid="life-tab-week"]', 'aria-selected');
      await page1.click('.life-ask');
      await page1.waitForSelector('#veta-ai-drawer');
      await page1.keyboard.press('Escape');
      const escFocus = await page1.evaluate(() => document.activeElement ? document.activeElement.className : '');
      notes.push(`Needs Root shell diagnostics: ArrowRight_selects_week=${arrowSelected}, Athena_Escape_focus=${escFocus}, tabs=${shellCheck.tabCount}`);
    }

    await ctx1.close();
  } finally {
    await browser.close();
  }

  const summary = {
    mode: MODE,
    passed: results.filter((r) => r.pass).length,
    total: results.length,
    results,
    notes
  };
  if (OUT_PATH) {
    fs.mkdirSync(path.dirname(path.resolve(OUT_PATH)), { recursive: true });
    fs.writeFileSync(OUT_PATH, JSON.stringify(summary, null, 2));
  }
  console.log('SUMMARY', `${summary.passed}/${summary.total}`, notes.join(' | '));
  process.exit(summary.passed === summary.total ? 0 : 1);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
