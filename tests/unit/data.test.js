'use strict';
/* 자료 점검: 정답이 보기 안에 있는지, id가 겹치지 않는지, 그래프 값이 12개월인지 */
const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
require('../../data/regions.js');
require('../../data/quiz.js');
const { REGIONS, SNOW, COASTS, REVIEW, BLANKS, QUIZ } = global;

test('지역마다 장소·카드·잇기 자료가 바르다', () => {
  assert.deepEqual(REGIONS.map(r => r.id), ['pyeongchang', 'naju', 'busan']);
  for (const r of REGIONS) {
    const ids = r.places.map(p => p.id).concat(r.cards.map(c => c.id));
    assert.equal(new Set(ids).size, ids.length, r.name + ' id 겹침');
    for (const x of r.places.concat(r.cards)) assert.ok(['natural', 'human'].includes(x.type), x.id);
    for (const p of r.places) assert.ok(p.x >= 0 && p.x <= 1000 && p.y >= 0 && p.y <= 620, p.id + ' 위치');
    for (const c of r.causes) assert.ok(c.choices.includes(c.answer), c.id);
    assert.ok(r.climateQ.choices.includes(r.climateQ.answer));
    for (const k of ['rain', 'tmin', 'tavg', 'tmax']) assert.equal(r.climate[k].length, 12, r.id + ' ' + k);
    r.climate.tavg.forEach((t, i) => assert.ok(r.climate.tmin[i] <= t && t <= r.climate.tmax[i], r.id + ' ' + (i + 1) + '월 기온 순서'));
  }
});

test('부산의 겨울 최저 기온은 0℃ 아래로 내려가지 않는다 (기후 질문의 정답과 맞음)', () => {
  const b = REGIONS.find(r => r.id === 'busan').climate;
  assert.ok(b.tmin[0] >= 0 && b.tmin[11] >= 0);
});

test('눈 온 날 수, 부산·태안, 복습, 빈칸, 퀴즈 자료', () => {
  assert.equal(SNOW.busan.length, SNOW.years.length);
  assert.equal(SNOW.seoul.length, SNOW.years.length);
  for (const k of COASTS) assert.ok(['busan', 'taean', 'both'].includes(k.where));
  for (const r of REVIEW) assert.ok(['natural', 'human'].includes(r.answer));
  for (const b of BLANKS.items) assert.ok(BLANKS.words.includes(b.answer), b.id);
  for (const q of QUIZ) assert.ok(q.choices.includes(q.answer), q.id);
  assert.equal(new Set(QUIZ.map(q => q.id)).size, QUIZ.length);
});
