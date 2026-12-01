#!/usr/bin/env node
/*
 * 전체 흐름 시험: 태블릿 가로(1024x768, 터치)로 앱을 처음부터 마무리까지 진행한다.
 *   node tests/e2e/flow.js            모든 단계
 *   node tests/e2e/flow.js --shots    단계마다 화면을 tests/e2e/screens/ 에 찍는다
 */
'use strict';
const path = require('path');
const fs = require('fs');
const assert = require('assert/strict');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..', '..');
const URL = pathToFileURL(path.join(ROOT, 'index.html')).href;
const SHOTS = process.argv.includes('--shots');
const SHOT_DIR = path.join(__dirname, 'screens');

global.window = global;
require(path.join(ROOT, 'data/regions.js'));
require(path.join(ROOT, 'data/quiz.js'));
const { REGIONS, SNOW, COASTS, REVIEW, BLANKS, QUIZ } = global;

function watchErrors(page) {
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => { if (r.url().startsWith('file:')) errors.push('missing file: ' + r.url()); });
  return errors;
}
const tid = (page, id) => page.locator(`[data-testid="${id}"]`);
async function shot(page, name) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: path.join(SHOT_DIR, name + '.png'), fullPage: true });
}
async function next(page) {
  await page.waitForSelector('#next:not([disabled])');
  await page.click('#next');
}
async function heading(page) { return (await page.locator('#screen h2').first().innerText()).trim(); }

async function layoutCheck(page) {
  return page.evaluate(() => {
    const problems = [];
    const over = document.documentElement.scrollWidth - window.innerWidth;
    if (over > 1) problems.push('가로 스크롤 ' + over + 'px');
    document.querySelectorAll('button, a[href], input:not([type=hidden]), textarea, [role=button]').forEach(el => {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || el.closest('[hidden]')) return;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      if (Math.min(r.width, r.height) < 44) problems.push('작은 누르는 곳 ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + (el.dataset.testid || el.id || el.className || el.tagName));
    });
    return problems;
  });
}
async function noLayoutProblems(page, where) {
  const p = await layoutCheck(page);
  assert.deepEqual(p, [], where + ': ' + p.join(', '));
}

async function doRegion(page, r, opts) {
  assert.match(await heading(page), new RegExp(r.name));
  // ① 그림 지도: 첫 장소는 일부러 두 번 틀려 정답 보기, 나머지는 바로 맞히기
  for (let i = 0; i < r.places.length; i++) {
    const p = r.places[i];
    await tid(page, 'place-' + p.id).tap();
    const wrong = p.type === 'natural' ? 'human' : 'natural';
    if (i === 0) {
      await tid(page, 'choose-' + wrong).tap();
      assert.match(await page.locator('#part .fb').innerText(), /다시 생각해 봐요/);
      await tid(page, 'choose-' + wrong).tap();
      assert.match(await page.locator('#part .fb').innerText(), /정답은/);
    } else {
      await tid(page, 'choose-' + p.type).tap();
    }
    await page.waitForSelector(`[data-testid="mark-${p.id}"]`);
  }
  await noLayoutProblems(page, r.name + ' 그림 지도');
  await shot(page, r.id + '-1-map');
  await tid(page, 'part-next').tap();

  // ② 기후 그래프
  if (r.id !== 'busan') await tid(page, 'overlay').tap();
  const k = r.climateQ.choices.indexOf(r.climateQ.answer);
  const wrongK = k === 0 ? 1 : 0;
  await tid(page, 'climate-choice-' + wrongK).tap();
  assert.match(await page.locator('#part .fb').innerText(), /다시 생각해 봐요/);
  await tid(page, 'climate-choice-' + k).tap();
  assert.match(await page.locator('#part .fb').innerText(), /맞아요/);
  await shot(page, r.id + '-2-climate');
  await tid(page, 'part-next').tap();

  // ③ 카드 나누기: 첫 카드는 마우스로 끌어다 놓고, 나머지는 누르고 칸 누르기
  let first = true;
  for (;;) {
    const card = page.locator('#deck .card').first();
    if (!(await card.count())) break;
    const id = await card.getAttribute('data-id');
    const c = r.cards.find(x => x.id === id);
    const bin = tid(page, 'bin-' + c.type);
    if (first) {
      const a = await card.boundingBox(), b = await bin.boundingBox();
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await page.mouse.down();
      await page.mouse.move(a.x + 40, a.y + 40, { steps: 4 });
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
      await page.mouse.up();
      first = false;
    } else {
      await card.tap();
      await bin.tap();
    }
    await page.waitForFunction(i => !document.querySelector(`#deck [data-id="${i}"]`), id);
  }
  await shot(page, r.id + '-3-cards');
  await noLayoutProblems(page, r.name + ' 카드 나누기');
  await tid(page, 'part-next').tap();

  // ④ 특징 정리
  for (const c of r.causes) await tid(page, 'cause-' + c.id + '-' + c.choices.indexOf(c.answer)).tap();
  await tid(page, 'feature').fill(r.featureFrame.replace('예) ', ''));
  await page.waitForSelector('[data-testid=summary]');
  await shot(page, r.id + '-4-causes');
  await tid(page, 'part-next').tap();

  await opts.extra(page);
  await noLayoutProblems(page, r.name + ' 마지막 활동');
}

const steps = [
  ['시작', async page => {
    assert.equal(await tid(page, 'start').isDisabled(), true, '이름이 비면 출발할 수 없어요');
    await shot(page, '0-start');
    await page.fill('#student-no', '7');
    await page.fill('#student-name', '김하람');
    await tid(page, 'start').tap();
    assert.match(await heading(page), /지난 시간/);
  }],
  ['지난 시간 떠올리기', async page => {
    assert.equal(await page.isDisabled('#next'), true);
    await tid(page, 'def-natural').tap();
    await tid(page, 'def-human').tap();
    for (const r of REVIEW) await tid(page, `review-${r.id}-${r.answer}`).tap();
    await shot(page, '1-review');
    await next(page);
  }],
  ['여행 지도', async page => {
    for (const r of REGIONS) await tid(page, 'pin-' + r.id).tap();
    await shot(page, '2-trip');
    await noLayoutProblems(page, '여행 지도');
    await next(page);
  }],
  ['평창군', async page => {
    await doRegion(page, REGIONS[0], { extra: async p => {
      await tid(p, 'same').fill('두 지역 모두 산과 기차역이 있어요.');
      assert.equal(await p.isDisabled('#next'), true, '다른 점을 써야 다음');
      await tid(p, 'diff').fill('평창군에는 스키장이 있고 부산에는 바다가 있어요.');
      await shot(p, 'pyeongchang-5-compare');
    } });
    await next(page);
  }],
  ['나주시', async page => {
    await doRegion(page, REGIONS[1], { extra: async p => {
      await tid(p, 'title').fill('영산강 따라 자전거 여행');
      await p.locator('[data-day="1"][data-spot="영산강"]').tap();
      await tid(p, 'd1do').fill('강을 따라 자전거를 타요.');
      await p.locator('[data-day="2"][data-spot="빛가람 호수공원"]').tap();
      assert.equal(await tid(p, 'd2place').inputValue(), '빛가람 호수공원');
      await tid(p, 'd2do').fill('호수공원을 걸어요.');
      await shot(p, 'naju-5-plan');
    } });
    await next(page);
  }],
  ['부산광역시', async page => {
    await doRegion(page, REGIONS[2], { extra: async p => {
      // 2020년은 일부러 한 번 틀린다
      await tid(p, 'snow-2020').fill('5');
      for (let i = 1; i < SNOW.years.length; i++) await tid(p, 'snow-' + SNOW.years[i]).fill(String(SNOW.busan[i]));
      await tid(p, 'snow-check').tap();
      assert.match(await p.locator('#part .fb').first().innerText(), /2020년 칸을 다시/);
      await tid(p, 'snow-2020').fill(String(SNOW.busan[0]));
      await tid(p, 'snow-check').tap();
      await tid(p, 'snowq-0').tap();
      await shot(p, 'busan-5-snow');
      await tid(p, 'part-next').tap();
      for (const k of COASTS) await tid(p, `coast-${k.id}-${k.where}`).tap();
      await p.waitForSelector('[data-testid=coast-end]');
      await shot(p, 'busan-6-coast');
    } });
    await next(page);
  }],
  ['내용 정리', async page => {
    assert.match(await heading(page), /내용 정리/);
    // 첫 빈칸은 틀린 낱말을 한 번 놓아 본다
    await tid(page, 'word-사막').tap();
    await tid(page, 'blank-b1').tap();
    assert.match(await page.locator('#screen > .fb').innerText(), /다시 생각해 봐요/);
    for (const b of BLANKS.items) {
      await tid(page, 'word-' + b.answer).tap();
      await tid(page, 'blank-' + b.id).tap();
    }
    await page.waitForSelector('#quiz-box');
    await shot(page, '6-summary');
    // 퀴즈: 첫 문제는 틀리고, 나머지는 맞힌다. 틀린 문제는 다시 푼다.
    let n = 0;
    for (;;) {
      const phase = await page.getAttribute('#quiz-box', 'data-phase');
      if (phase === 'done') break;
      const qText = await page.locator('.quiz-question').innerText();
      const q = QUIZ.find(x => x.question === qText.trim());
      const labels = await page.locator('.quiz-choice').allInnerTexts();
      const right = labels.findIndex(t => t.trim() === q.answer);
      const pick = n === 0 ? (right === 0 ? 1 : 0) : right;
      await tid(page, 'quiz-choice-' + pick).tap();
      await tid(page, 'quiz-next').tap();
      n++;
      assert.ok(n < 30, '퀴즈가 끝나지 않아요');
    }
    assert.match(await tid(page, 'quiz-score').innerText(), /7 \/ 8/);
    await next(page);
  }],
  ['마무리', async page => {
    assert.match(await heading(page), /마무리/);
    await tid(page, 'learned').fill('인문환경은 자연환경의 영향을 받아요.');
    const text = await page.locator('#record').innerText();
    assert.match(text, /스키장/);
    assert.match(text, /영산강 따라 자전거 여행/);
    await shot(page, '7-wrap');
    await noLayoutProblems(page, '마무리');
  }]
];

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto(URL);
  let failed = false;
  for (const [name, fn] of steps) {
    try {
      await fn(page);
      console.log('✓', name);
    } catch (e) {
      failed = true;
      console.log('✗', name, '\n  ', e.message);
      await page.screenshot({ path: path.join(__dirname, 'fail-' + name + '.png'), fullPage: true });
      break;
    }
  }
  if (!failed) {
    // 새로고침해도 기록이 남는지
    await page.reload();
    assert.match(await heading(page), /마무리/);
    assert.equal(await tid(page, 'learned').inputValue(), '인문환경은 자연환경의 영향을 받아요.');
    console.log('✓ 새로고침 뒤 기록 유지');
    // 지나간 단계로 돌아가도 기록이 남는지
    await page.locator('[data-step="3"]').tap();
    assert.equal(await page.locator('#parts .part-btn.is-done').count(), 5);
    console.log('✓ 지난 단계 다시 보기');
    // screens.js가 쓰는 '다 마친 기록'을 남긴다
    const saved = await page.evaluate(k => localStorage.getItem(k), 'social4-2-3-34-regions-v1');
    fs.writeFileSync(path.join(__dirname, 'done-state.json'), saved);
    // 처음부터 다시
    page.once('dialog', d => d.accept());
    await page.click('#reset');
    assert.match(await heading(page), /기차 타고/);
    assert.equal(await page.inputValue('#student-name'), '');
    console.log('✓ 처음부터 다시');
  }
  if (errors.length) { failed = true; console.log('✗ 콘솔 오류:\n  ' + errors.join('\n  ')); }
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
