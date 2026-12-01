if (typeof window === 'undefined') global.window = global;
/* 통과 조건, 퀴즈 만들기, 채점 */
(function () {
  'use strict';

  var LABEL = { natural: '자연환경', human: '인문환경' };
  var MARK = { natural: '○', human: '△' };
  var REGION_STEP = { pyeongchang: 3, naju: 4, busan: 5 };

  // 지역 화면 안의 활동. 앞 활동을 마쳐야 다음 활동이 열린다.
  var COMMON_PARTS = [
    { id: 'map', name: '그림 지도' },
    { id: 'climate', name: '기후 그래프' },
    { id: 'cards', name: '카드 나누기' },
    { id: 'causes', name: '특징 정리' }
  ];
  var EXTRA_PARTS = {
    pyeongchang: [{ id: 'compare', name: '우리 지역과 비교' }],
    naju: [{ id: 'plan', name: '나주 여행 계획' }],
    busan: [{ id: 'snow', name: '눈 온 날 수' }, { id: 'coast', name: '부산과 태안' }]
  };

  function isBlank(s) { return s == null || String(s).trim() === ''; }
  function len(s) { return isBlank(s) ? 0 : String(s).trim().length; }

  function hasFinal(word) {
    var ch = String(word).trim().slice(-1);
    var code = ch.charCodeAt(0) - 0xac00;
    if (code < 0 || code > 11171) return false;
    return code % 28 !== 0;
  }
  function topic(word) { return word + (hasFinal(word) ? '은' : '는'); }
  function copula(word) { return word + (hasFinal(word) ? '이에요' : '예요'); }

  // 한 번 맞히거나 두 번 틀리면(정답을 본 뒤) 끝난 것으로 본다.
  function finished(rec) { return !!rec && (rec.correct || rec.tries >= 2); }

  function parts(regionId) { return COMMON_PARTS.concat(EXTRA_PARTS[regionId] || []); }

  function cardTarget(region, config) {
    var n = config.cardPassCount;
    return n > 0 ? Math.min(n, region.cards.length) : region.cards.length;
  }

  // 지역의 한 활동이 끝났는지와 남은 일
  function partStatus(rs, region, partId, data, config) {
    var left, min = config.minWriteLength || 1;
    switch (partId) {
      case 'map':
        left = region.places.filter(function (p) { return !finished(rs.map[p.id]); }).length;
        return { done: !left, remaining: left ? '그림 지도에서 ' + left + '곳이 남았어요.' : '' };
      case 'climate':
        return { done: !!rs.climate.done, remaining: rs.climate.done ? '' : '기후 그래프 질문에 답해요.' };
      case 'cards': {
        var ok = region.cards.filter(function (c) { return rs.cards[c.id] && rs.cards[c.id].correct; }).length;
        left = Math.max(0, cardTarget(region, config) - ok);
        return { done: !left, remaining: left ? '카드를 ' + left + '장 더 맞게 놓아요.' : '' };
      }
      case 'causes':
        left = region.causes.filter(function (c) { return !finished(rs.causes[c.id]); }).length;
        if (left) return { done: false, remaining: '잇기 문제가 ' + left + '개 남았어요.' };
        if (len(rs.feature) < min) return { done: false, remaining: region.name + ' 환경의 특징을 써요.' };
        return { done: true, remaining: '' };
      case 'compare':
        if (len(rs.extra.same) < min) return { done: false, remaining: '비슷한 점을 써요.' };
        if (len(rs.extra.diff) < min) return { done: false, remaining: '다른 점을 써요.' };
        return { done: true, remaining: '' };
      case 'plan': {
        var need = [['title', '여행 제목'], ['d1place', '1일 차 방문하는 곳'], ['d1do', '1일 차 할 일'], ['d2place', '2일 차 방문하는 곳'], ['d2do', '2일 차 할 일']];
        var miss = need.filter(function (f) { return isBlank(rs.extra[f[0]]); });
        return { done: !miss.length, remaining: miss.length ? "'" + miss[0][1] + "' 칸이 비어 있어요." : '' };
      }
      case 'snow': {
        var years = data.snow.years;
        left = years.filter(function (y) { return !finished(rs.extra.snow[y]); }).length;
        if (left) return { done: false, remaining: '눈 온 날 수를 ' + left + '칸 더 써요.' };
        if (!rs.extra.snowQ.done) return { done: false, remaining: '서울과 비교하는 질문에 답해요.' };
        return { done: true, remaining: '' };
      }
      case 'coast':
        left = data.coasts.filter(function (k) { return !finished(rs.extra.coast[k.id]); }).length;
        return { done: !left, remaining: left ? '문장을 ' + left + '개 더 나눠요.' : '' };
      default:
        return { done: true, remaining: '' };
    }
  }

  function regionStatus(state, region, data, config) {
    var rs = state.regions[region.id];
    var list = parts(region.id);
    for (var i = 0; i < list.length; i++) {
      var st = partStatus(rs, region, list[i].id, data, config);
      if (!st.done) return { done: false, remaining: st.remaining, part: i };
    }
    return { done: true, remaining: '', part: list.length };
  }

  // 몇 번째 활동까지 열 수 있는가 (앞 활동을 다 마친 곳까지)
  function unlockedPart(state, region, data, config) {
    return Math.min(regionStatus(state, region, data, config).part, parts(region.id).length - 1);
  }

  function regionById(data, id) { return data.regions.filter(function (r) { return r.id === id; })[0]; }

  function stepStatus(state, step, data, config) {
    var left;
    switch (step) {
      case 1: {
        var f = 2 - state.review.flipped.length;
        if (f > 0) return { done: false, remaining: '뜻 카드를 ' + f + '장 더 뒤집어 봐요.' };
        left = data.review.filter(function (r) { return !finished(state.review.answers[r.id]); }).length;
        return { done: !left, remaining: left ? '확인 문제가 ' + left + '개 남았어요.' : '' };
      }
      case 2:
        left = data.regions.filter(function (r) { return state.trip.seen.indexOf(r.id) < 0; }).length;
        return { done: !left, remaining: left ? '여행지를 ' + left + '곳 더 눌러 봐요.' : '' };
      case 3: return regionStatus(state, regionById(data, 'pyeongchang'), data, config);
      case 4: return regionStatus(state, regionById(data, 'naju'), data, config);
      case 5: return regionStatus(state, regionById(data, 'busan'), data, config);
      case 6:
        left = data.blanks.items.filter(function (b) { return !finished(state.blanks[b.id]); }).length;
        if (left) return { done: false, remaining: '빈칸이 ' + left + '개 남았어요.' };
        return { done: !!state.quiz.done, remaining: state.quiz.done ? '' : '정리 퀴즈를 끝까지 풀어요.' };
      default:
        return { done: true, remaining: '' };
    }
  }

  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // 다시 풀 때 보기 순서를 한 칸 돌린다(늘 처음과 다른 순서).
  function retryChoices(choices) { return choices.slice(1).concat(choices.slice(0, 1)); }

  function buildQuiz(pool, count, rng) {
    return shuffle(pool, rng).slice(0, Math.min(count, pool.length)).map(function (q) {
      return { id: q.id, question: q.question, choices: shuffle(q.choices, rng), answer: q.answer, explain: q.explain };
    });
  }

  function grade(q, pick) { return pick !== undefined && pick === q.answer; }

  // 눈 온 날 수 칸: 숫자만 받는다.
  function parseCount(v) {
    var s = String(v == null ? '' : v).replace(/[^0-9]/g, '');
    return s === '' ? null : Number(s);
  }

  // 그래프 축 눈금: 0부터 max를 넘는 가장 작은 step 배수까지
  function niceMax(max, step) { return Math.ceil(max / step) * step; }

  window.Logic = {
    LABEL: LABEL, MARK: MARK, REGION_STEP: REGION_STEP,
    isBlank: isBlank, len: len, topic: topic, copula: copula, finished: finished,
    parts: parts, cardTarget: cardTarget, partStatus: partStatus, regionStatus: regionStatus, unlockedPart: unlockedPart,
    stepStatus: stepStatus, shuffle: shuffle, retryChoices: retryChoices, buildQuiz: buildQuiz, grade: grade,
    parseCount: parseCount, niceMax: niceMax
  };
  if (typeof module !== 'undefined') module.exports = window.Logic;
})();
