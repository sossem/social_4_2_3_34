#!/usr/bin/env node
/*
 * 화면 점검: 모든 단계(지역은 활동마다)를 학교 기기 크기 5가지로 열어
 * 가로 스크롤, 44px보다 작은 누르는 곳, 16px보다 작은 글자, 콘솔 오류를 검사하고 화면을 찍는다.
 * 먼저 `node tests/e2e/flow.js`를 돌려 tests/e2e/done-state.json(다 마친 기록)을 만들어 둔다.
 */
'use strict';
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..', '..');
const URL = pathToFileURL(path.join(ROOT, 'index.html')).href;
const OUT = path.join(__dirname, 'screens');
const KEY = 'social4-2-3-34-regions-v1';
const STATE = fs.readFileSync(path.join(__dirname, 'done-state.json'), 'utf8');
const VIEWPORTS = [
  { name: 'tablet-portrait', width: 768, height: 1024 },
  { name: 'tablet-landscape', width: 1024, height: 768 },
  { name: 'galaxy-tab', width: 1280, height: 800 },
  { name: 'chromebook', width: 1366, height: 768 },
  { name: 'phone', width: 390, height: 844 }
];
const PARTS = { 3: 5, 4: 5, 5: 6 };

async function check(page) {
  return page.evaluate(() => {
    const out = [];
    const over = document.documentElement.scrollWidth - window.innerWidth;
    if (over > 1) out.push('가로 스크롤 ' + over + 'px');
    document.querySelectorAll('button, a[href], input, textarea, [role=button]').forEach(el => {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || el.closest('[hidden]')) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      if (Math.min(r.width, r.height) < 44) out.push('작은 누르는 곳 ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + (el.dataset.testid || el.id || el.className));
    });
    document.querySelectorAll('#screen *, .topbar *, .nav *').forEach(el => {
      if (el.closest('svg') || !el.childNodes.length) return;
      const own = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim());
      if (!own) return;
      const st = getComputedStyle(el);
      if (st.display === 'none' || el.closest('[hidden]')) return;
      if (parseFloat(st.fontSize) < 16) out.push('작은 글자 ' + st.fontSize + ' ' + el.textContent.trim().slice(0, 12));
    });
    return out;
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  let fail = 0;
  for (const vp of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text()); });
    await page.goto(URL);
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, STATE]);
    await page.reload();
    for (let step = 0; step <= 7; step++) {
      const parts = PARTS[step] || 1;
      for (let p = 0; p < parts; p++) {
        await page.evaluate(([n, i]) => {
          window.App.store.update(s => { s.step = n; if (s.regions) Object.keys(s.regions).forEach(k => { s.regions[k].part = i; }); });
          window.App.render();
        }, [step, p]);
        await page.waitForTimeout(80);
        const name = vp.name + '-step' + step + (PARTS[step] ? '-' + (p + 1) : '');
        const probs = await check(page);
        if (probs.length) { fail++; console.log('✗', name, [...new Set(probs)].slice(0, 6).join(' | ')); }
        await page.screenshot({ path: path.join(OUT, name + '.png'), fullPage: true });
      }
    }
    if (errors.length) { fail++; console.log('✗', vp.name, '오류:', errors.join(' | ')); }
    else console.log('✓', vp.name);
    await ctx.close();
  }
  await browser.close();
  process.exit(fail ? 1 : 0);
})();
