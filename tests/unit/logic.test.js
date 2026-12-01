'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
require('../../js/config.js');
require('../../data/regions.js');
require('../../data/quiz.js');
require('../../js/store.js');
const L = require('../../js/logic.js');
const DATA = { regions: global.REGIONS, snow: global.SNOW, coasts: global.COASTS, review: global.REVIEW, blanks: global.BLANKS, quiz: global.QUIZ };
const CONFIG = global.CONFIG;
const fresh = () => global.Store.defaults();

test('지역 활동은 앞 활동을 마쳐야 다음이 열린다', () => {
  const s = fresh(), r = DATA.regions[0];
  assert.equal(L.unlockedPart(s, r, DATA, CONFIG), 0);
  r.places.forEach(p => { s.regions.pyeongchang.map[p.id] = { tries: 1, correct: true }; });
  assert.equal(L.unlockedPart(s, r, DATA, CONFIG), 1);
  assert.match(L.stepStatus(s, 3, DATA, CONFIG).remaining, /기후/);
});

test('두 번 틀리면 끝난 것으로 본다', () => {
  assert.equal(L.finished({ tries: 1, correct: false }), false);
  assert.equal(L.finished({ tries: 2, correct: false }), true);
  assert.equal(L.finished(undefined), false);
});

test('카드 통과 수: 0이면 모든 카드', () => {
  const r = DATA.regions[1];
  assert.equal(L.cardTarget(r, { cardPassCount: 0 }), r.cards.length);
  assert.equal(L.cardTarget(r, { cardPassCount: 5 }), 5);
});

test('여행 계획은 빈 칸을 콕 집어 알려 준다', () => {
  const s = fresh(), r = DATA.regions[1];
  const st = L.partStatus(s.regions.naju, r, 'plan', DATA, CONFIG);
  assert.equal(st.done, false);
  assert.match(st.remaining, /여행 제목/);
});

test('퀴즈는 문항 수만큼, 보기 안에 정답이 있다', () => {
  const qs = L.buildQuiz(DATA.quiz, 8, Math.random);
  assert.equal(qs.length, 8);
  for (const q of qs) assert.ok(q.choices.includes(q.answer));
});

test('숫자 읽기와 조사', () => {
  assert.equal(L.parseCount(' 3일'), 3);
  assert.equal(L.parseCount(''), null);
  assert.equal(L.topic('스키장'), '스키장은');
  assert.equal(L.copula('바다'), '바다예요');
});
