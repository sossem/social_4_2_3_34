/* 앱 동작: 단계마다 화면을 그린다. */
(function () {
  'use strict';

  var CONFIG = window.CONFIG;
  var L = window.Logic;
  var DATA = { regions: window.REGIONS, snow: window.SNOW, coasts: window.COASTS, review: window.REVIEW, blanks: window.BLANKS, quiz: window.QUIZ };
  var LABEL = L.LABEL, MARK = L.MARK;
  var HOME = CONFIG.homeName || '부산광역시';

  var STEPS = [
    { n: 0, name: '시작' },
    { n: 1, name: '지난 시간 떠올리기' },
    { n: 2, name: '여행 지도' },
    { n: 3, name: '평창군' },
    { n: 4, name: '나주시' },
    { n: 5, name: '부산광역시' },
    { n: 6, name: '내용 정리' },
    { n: 7, name: '마무리' }
  ];
  var LAST = 7;

  function safeStorage() {
    try {
      var s = window.localStorage;
      s.setItem('__test__', '1'); s.removeItem('__test__');
      return s;
    } catch (e) {
      return { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} };
    }
  }

  var store = window.Store.create(safeStorage(), CONFIG.storageKey);
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function S() { return store.get(); }
  function region(id) { return DATA.regions.filter(function (r) { return r.id === id; })[0]; }
  function RS(id) { return S().regions[id]; }

  // ---------- 공통 ----------
  var screen = $('#screen');
  var globalFb = $('#feedback');
  var cleanup = null;

  // 화면 안에 .fb가 있으면 거기에, 없으면 아래 칸에 결과를 보여 준다.
  function feedback(html, kind, where) {
    var el = where || $('.fb:not([hidden])', screen) || globalFb;
    el.className = (el === globalFb ? 'feedback' : 'feedback fb') + (kind ? ' is-' + kind : '');
    el.innerHTML = html || '';
  }
  function clearFeedback() { $$('.fb', screen).forEach(function (f) { f.innerHTML = ''; f.className = 'feedback fb'; }); globalFb.innerHTML = ''; globalFb.className = 'feedback'; }
  function ok(text) { return '<span class="mark-ok">○ 맞아요!</span> ' + esc(text); }
  function no(text) { return '<span class="mark-no">✕</span> ' + text; }
  // '스키장이', '논 (쌀농사)이': 괄호 앞 낱말의 받침으로 이/가를 붙인다.
  function subj(word) {
    var base = String(word).replace(/\s*\(.*\)\s*$/, '');
    var code = base.charCodeAt(base.length - 1) - 0xac00;
    var fin = code >= 0 && code <= 11171 && code % 28 !== 0;
    return word + (fin ? '이' : '가');
  }
  function fbBox() { return '<div class="feedback fb" aria-live="polite"></div>'; }

  function renderStepper() {
    var st = S();
    $('#stepper').innerHTML = STEPS.slice(1).map(function (s) {
      var cls = 'step-btn' + (s.n === st.step ? ' is-current' : '') + (s.n < st.maxStep ? ' is-done' : '');
      var disabled = st.step === 0 || s.n > st.maxStep ? ' disabled' : '';
      return '<button type="button" class="' + cls + '" data-step="' + s.n + '"' + disabled +
        (s.n === st.step ? ' aria-current="step"' : '') + '>' +
        '<span class="step-no">' + (s.n === LAST ? '🏁' : s.n) + '</span> <span class="step-name">' + esc(s.name) + '</span></button>';
    }).join('');
  }

  function updateNav() {
    var st = S();
    $('#nav').hidden = st.step === 0;
    $('#back').hidden = st.step <= 1;
    $('#next').hidden = st.step >= LAST;
    var status = L.stepStatus(st, st.step, DATA, CONFIG);
    $('#next').disabled = !status.done;
    $('#next-hint').textContent = status.done ? '' : status.remaining;
    $('#next').textContent = st.step >= 3 && st.step <= 4 ? '다음 여행지 ▶' : (st.step === 6 ? '마무리 ▶' : '다음 ▶');
  }

  function go(n) {
    store.update(function (s) { s.step = n; });
    render();
    screen.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function render() {
    if (cleanup) { cleanup(); cleanup = null; }
    clearFeedback();
    renderStepper();
    var fn = RENDER[S().step] || RENDER[0];
    cleanup = fn(screen) || null;
    updateNav();
  }

  function heading(n, title, lead, tag) {
    return '<span class="eyebrow">' + (tag || (n >= LAST ? '마무리' : '미션 ' + n)) + '</span><h2>' + esc(title) + '</h2>' +
      (lead ? '<p class="lead">' + lead + '</p>' : '');
  }

  function scrollOnFocus(el) {
    el.addEventListener('focus', function () { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  }

  // 고르기 문제 공통: 첫 번째 틀리면 힌트, 두 번째 틀리면 정답을 보여 준다.
  function judge(prev, right) {
    var tries = (prev && prev.tries || 0) + 1;
    return { tries: tries, correct: right, done: right || tries >= 2 };
  }

  // ---------- 0. 시작 ----------
  function renderStart(root) {
    var st = S();
    var missions = ['지난 시간 떠올리기', '여행 지도 살펴보기', '높은 산에 있는 평창군', '넓은 들이 있는 나주시', '바다와 접한 부산광역시', '내용 정리하기'];
    root.innerHTML =
      '<div class="start">' +
        '<div>' +
          '<span class="eyebrow">사회 · 지역의 다양한 환경 (교과서 100~105쪽)</span>' +
          '<h2>기차 타고 지역 환경 여행</h2>' +
          '<p class="lead">여러 지역에서는 어떤 환경이 나타날까요? 기차를 타고 세 지역을 여행하며 알아봐요.</p>' +
          '<div class="start-art">' + window.Art.hero() + '</div>' +
          '<p class="goal">🎯 학습 문제: 여러 지역의 자연환경과 인문환경을 살펴봅시다.</p>' +
        '</div>' +
        '<div>' +
          '<h3>오늘의 미션</h3>' +
          '<ol class="mission-list">' + missions.map(function (m, i) {
            return '<li><span class="mission-no">' + (i + 1) + '</span>' + esc(m) + '</li>';
          }).join('') + '</ol>' +
          '<div class="start-form">' +
            '<div class="field"><label for="student-no">번호</label>' +
              '<input id="student-no" type="text" inputmode="numeric" autocomplete="off" value="' + esc(st.student.no) + '"></div>' +
            '<div class="field"><label for="student-name">이름</label>' +
              '<input id="student-name" type="text" autocomplete="off" value="' + esc(st.student.name) + '"></div>' +
          '</div>' +
          '<button class="btn btn-primary btn-wide" type="button" data-testid="start">여행 출발 🚆</button>' +
          '<p class="note" id="start-hint">이름을 쓰면 출발할 수 있어요.</p>' +
        '</div>' +
      '</div>';
    var no_ = $('#student-no', root), name = $('#student-name', root), start = $('[data-testid=start]', root);
    function sync() {
      start.disabled = L.isBlank(name.value);
      $('#start-hint', root).hidden = !start.disabled;
    }
    no_.addEventListener('input', sync);
    name.addEventListener('input', sync);
    sync();
    start.addEventListener('click', function () {
      if (L.isBlank(name.value)) return;
      store.update(function (s) { s.student = { no: no_.value.trim(), name: name.value.trim() }; });
      go(Math.max(1, S().maxStep));
    });
  }

  // ---------- 1. 지난 시간 떠올리기 ----------
  var DEFS = [
    { id: 'natural', title: '○ 자연환경', back: '자연 그대로의 환경', ex: '산, 들, 강, 바다, 비, 바람, 기온' },
    { id: 'human', title: '△ 인문환경', back: '사람들이 만든 환경', ex: '논, 밭, 다리, 항구, 아파트, 도로' }
  ];

  function renderReview(root) {
    root.innerHTML = heading(1, '지난 시간 떠올리기', '지난 시간에 배운 두 가지 환경을 떠올려 봐요. 카드를 눌러 뒤집어요.') +
      '<div class="defs">' + DEFS.map(function (d) {
        var open = S().review.flipped.indexOf(d.id) >= 0;
        return '<button type="button" class="def-card def-' + d.id + (open ? ' is-open' : '') + '" data-testid="def-' + d.id + '" data-def="' + d.id + '" aria-pressed="' + open + '">' +
          '<span class="def-title">' + d.title + '</span>' +
          (open ? '<span class="def-back"><strong>' + d.back + '</strong><small>예) ' + d.ex + '</small></span>' : '<span class="def-q">어떤 환경일까요? 눌러 봐요</span>') +
          '</button>';
      }).join('') + '</div>' +
      '<div id="review-quiz"></div>';

    function paintQuiz() {
      var box = $('#review-quiz', root);
      if (S().review.flipped.length < 2) { box.innerHTML = ''; return; }
      var ans = S().review.answers;
      box.innerHTML = '<h3>확인해 봐요: 어떤 환경일까요?</h3><div class="check">' + DATA.review.map(function (r) {
        var a = ans[r.id], done = L.finished(a);
        return '<div class="check-q' + (done ? ' is-done' : '') + '"><p><span aria-hidden="true" class="check-emoji">' + r.emoji + '</span> ' + esc(r.name) + '</p>' +
          ['natural', 'human'].map(function (k) {
            var cls = 'btn btn-' + k + (done && r.answer === k ? ' is-picked' : '');
            return '<button type="button" class="' + cls + '" data-testid="review-' + r.id + '-' + k + '" data-r="' + r.id + '" data-k="' + k + '"' + (done ? ' disabled' : '') + '>' + MARK[k] + ' ' + LABEL[k] + '</button>';
          }).join('') + '</div>';
      }).join('') + '</div>' + fbBox();
      $$('[data-r]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          var r = DATA.review.filter(function (x) { return x.id === b.dataset.r; })[0];
          var right = b.dataset.k === r.answer;
          var rec = judge(S().review.answers[r.id], right);
          store.update(function (s) { s.review.answers[r.id] = rec; });
          var html = right ? ok(r.explain) : rec.done ? no('정답은 <strong>' + MARK[r.answer] + ' ' + LABEL[r.answer] + '</strong>이에요. ' + esc(r.explain))
            : '🤔 다시 생각해 봐요. <strong>' + esc(L.topic(r.name)) + '</strong> 사람이 만들었을까요?';
          paintQuiz();
          feedback(html, right ? 'ok' : 'no', $('.fb', box));
          updateNav();
        });
      });
    }

    $$('[data-def]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        if (S().review.flipped.indexOf(b.dataset.def) < 0) store.update(function (s) { s.review.flipped.push(b.dataset.def); });
        var d = DEFS.filter(function (x) { return x.id === b.dataset.def; })[0];
        b.classList.add('is-open');
        b.setAttribute('aria-pressed', 'true');
        b.innerHTML = '<span class="def-title">' + d.title + '</span><span class="def-back"><strong>' + d.back + '</strong><small>예) ' + d.ex + '</small></span>';
        paintQuiz();
        updateNav();
      });
    });
    paintQuiz();
  }

  // ---------- 2. 여행 지도 ----------
  function renderTrip(root) {
    root.innerHTML = heading(2, '여행 지도', '우리는 기차로 3개의 지역을 여행할 거예요. 지도의 여행지를 하나씩 눌러 봐요.') +
      '<div class="trip">' +
        '<div class="korea" id="korea"></div>' +
        '<div class="trip-side"><p class="map-progress" id="trip-progress"></p><div id="trip-card" class="trip-card"><p class="note">📍 분홍색 표시를 눌러 봐요.</p></div></div>' +
      '</div>';
    var current = null;
    function paint() {
      $('#korea', root).innerHTML = window.Art.koreaMap(DATA.regions, S().trip.seen);
      var n = S().trip.seen.length;
      $('#trip-progress', root).textContent = '여행지 3곳 중 ' + n + '곳을 살펴봤어요.';
      $$('.pin', root).forEach(function (g) {
        g.classList.toggle('is-current', g.dataset.id === current);
        g.addEventListener('click', function () { show(g.dataset.id); });
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(g.dataset.id); } });
      });
    }
    function show(id) {
      current = id;
      if (S().trip.seen.indexOf(id) < 0) store.update(function (s) { s.trip.seen.push(id); });
      var r = region(id);
      $('#trip-card', root).innerHTML = '<span class="eyebrow">' + esc(r.order) + '</span>' +
        '<h3 data-testid="trip-title">' + esc(r.theme) + ' ' + esc(r.name) + '</h3>' +
        '<div class="trip-pic">' + window.Art.regionScene(r.id, r.name + ' 모습') + '</div>' +
        '<p>' + esc(r.intro) + '</p>' +
        (S().trip.seen.length >= 3 ? '<p class="callout">🚆 각 지역의 <strong>자연환경</strong>과 <strong>인문환경</strong>을 잘 찾아봐요!</p>' : '');
      paint();
      updateNav();
    }
    paint();
  }

  // ---------- 3~5. 지역 여행 ----------
  function renderRegion(id) {
    return function (root) {
      var r = region(id);
      var n = L.REGION_STEP[id];
      var partList = L.parts(id);
      var unlocked = L.unlockedPart(S(), r, DATA, CONFIG);
      var cur = Math.min(RS(id).part || 0, unlocked);
      var partCleanup = null;

      root.innerHTML = heading(n, r.theme + ' ' + r.name, esc(r.intro), r.order) +
        '<nav class="parts" id="parts" aria-label="' + esc(r.name) + ' 활동"></nav>' +
        '<div id="part" class="part"></div>';

      function paintTabs() {
        var st = S();
        unlocked = L.unlockedPart(st, r, DATA, CONFIG);
        $('#parts', root).innerHTML = partList.map(function (p, i) {
          var done = L.partStatus(st.regions[id], r, p.id, DATA, CONFIG).done;
          var locked = i > unlocked;
          return '<button type="button" class="part-btn' + (i === cur ? ' is-current' : '') + (done ? ' is-done' : '') + '" data-part="' + i + '" data-testid="part-' + p.id + '"' +
            (locked ? ' disabled aria-label="' + esc(p.name) + ' (앞 활동을 마치면 열려요)"' : '') + (i === cur ? ' aria-current="true"' : '') + '>' +
            '<span class="part-no">' + (done ? '✓' : locked ? '🔒' : (i + 1)) + '</span> ' + esc(p.name) + '</button>';
        }).join('');
        $$('[data-part]', root).forEach(function (b) {
          b.addEventListener('click', function () { if (!b.disabled) openPart(Number(b.dataset.part)); });
        });
      }

      // 활동 하나가 끝나면 아래에 '다음 활동' 단추를 보여 준다.
      function refresh() {
        paintTabs();
        var st = S();
        var p = partList[cur];
        var done = L.partStatus(st.regions[id], r, p.id, DATA, CONFIG).done;
        var bar = $('#part-next', root);
        if (bar) {
          var nextP = partList[cur + 1];
          bar.hidden = !done;
          bar.innerHTML = done ? (nextP
            ? '<span>🎉 잘했어요! 다음 활동으로 가요.</span><button type="button" class="btn btn-primary" data-testid="part-next">' + esc(nextP.name) + ' ▶</button>'
            : '<span>🎉 ' + esc(r.name) + ' 여행을 다 마쳤어요! 아래의 단추를 눌러요.</span>') : '';
          var nb = $('[data-testid=part-next]', bar);
          if (nb) nb.addEventListener('click', function () { openPart(cur + 1); });
        }
        updateNav();
      }

      function openPart(i) {
        if (partCleanup) { partCleanup(); partCleanup = null; }
        cur = i;
        store.update(function (s) { s.regions[id].part = i; });
        var box = $('#part', root);
        var p = partList[i];
        box.setAttribute('data-active', p.id);
        partCleanup = PARTS[p.id](box, r, refresh) || null;
        box.insertAdjacentHTML('beforeend', '<div id="part-next" class="part-next" hidden></div>');
        refresh();
        if (i > 0) $('#parts', root).scrollIntoView({ block: 'start', behavior: 'smooth' });
      }

      openPart(cur);
      return function () { if (partCleanup) partCleanup(); };
    };
  }

  function linkBtn(url, text) {
    return url ? '<a class="btn btn-ghost btn-link" href="' + esc(url) + '" target="_blank" rel="noopener">' + text + '</a>' : '';
  }

  // ① 그림 지도
  function partMap(box, r, refresh) {
    var selected = null;
    var video = CONFIG.videos && CONFIG.videos[r.id];
    box.innerHTML =
      '<h3>① 그림 지도에서 찾기</h3>' +
      '<p class="note">' + esc(r.sightTip) + ' 이름표를 누르고 <span class="kind-natural">○ 자연환경</span>인지 <span class="kind-human">△ 인문환경</span>인지 골라요.</p>' +
      '<div class="map-layout">' +
        '<div class="town-map">' + window.Art.regionMap(r) + '</div>' +
        '<aside class="map-side">' +
          '<p class="map-progress" id="map-progress"></p>' +
          '<div id="choice-sheet" class="choice-sheet" hidden>' +
            '<p id="choice-q" class="choice-q"></p>' +
            '<div class="choice-row">' +
              '<button type="button" class="btn btn-natural" data-testid="choose-natural" data-choose="natural">○ 자연환경</button>' +
              '<button type="button" class="btn btn-human" data-testid="choose-human" data-choose="human">△ 인문환경</button>' +
            '</div>' +
          '</div>' +
          '<p class="note" id="map-help">지도에서 이름표를 하나 눌러 봐요.</p>' +
          fbBox() +
          '<div class="side-links">' + linkBtn(video, '▶ 영상 보기') + linkBtn(CONFIG.links[r.id], '🔗 ' + esc(r.name) + ' 누리집') + '</div>' +
        '</aside>' +
      '</div>';

    function rec(pid) { return RS(r.id).map[pid]; }
    function paintMarks() {
      r.places.forEach(function (p) {
        var g = $('[data-id="' + p.id + '"]', box), t = $('[data-mark="' + p.id + '"]', box);
        var done = L.finished(rec(p.id));
        g.classList.toggle('is-done', done);
        g.classList.toggle('is-natural', done && p.type === 'natural');
        g.classList.toggle('is-human', done && p.type === 'human');
        g.classList.toggle('is-selected', selected === p.id);
        t.textContent = done ? MARK[p.type] : '';
        if (done) t.setAttribute('data-testid', 'mark-' + p.id); else t.removeAttribute('data-testid');
      });
      var count = r.places.filter(function (p) { return L.finished(rec(p.id)); }).length;
      $('#map-progress', box).textContent = r.places.length + '곳 중 ' + count + '곳을 표시했어요.';
    }
    function placeOf(pid) { return r.places.filter(function (p) { return p.id === pid; })[0]; }
    function select(pid) {
      selected = pid;
      var p = placeOf(pid);
      $('#choice-sheet', box).hidden = false;
      $('#map-help', box).hidden = true;
      $('#choice-q', box).innerHTML = '<strong>' + esc(L.topic(p.name)) + '</strong> 어떤 환경일까요?';
      if (L.finished(rec(pid))) feedback('<strong>' + esc(p.name) + '</strong>: ' + MARK[p.type] + ' ' + LABEL[p.type] + '. ' + esc(p.reason), 'ok', $('.fb', box));
      else feedback('', null, $('.fb', box));
      paintMarks();
    }
    function choose(kind) {
      if (!selected) return;
      var p = placeOf(selected), m = rec(p.id);
      if (L.finished(m)) { select(p.id); return; }
      var right = kind === p.type;
      var j = judge(m, right);
      store.update(function (s) { s.regions[r.id].map[p.id] = { tries: j.tries, correct: right }; });
      if (right) feedback(ok(p.reason), 'ok', $('.fb', box));
      else if (!j.done) feedback('🤔 다시 생각해 봐요. ' + esc(p.hint), 'no', $('.fb', box));
      else feedback(no('정답은 <strong>' + MARK[p.type] + ' ' + LABEL[p.type] + '</strong>이에요. ' + esc(p.reason)), 'no', $('.fb', box));
      paintMarks();
      refresh();
    }
    $$('.place', box).forEach(function (g) {
      g.addEventListener('click', function () { select(g.dataset.id); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(g.dataset.id); } });
    });
    $$('[data-choose]', box).forEach(function (b) { b.addEventListener('click', function () { choose(b.dataset.choose); }); });
    paintMarks();
  }

  // ② 기후 그래프
  function partClimate(box, r, refresh) {
    var home = region('busan');
    var canCompare = r.id !== 'busan';
    var overlay = false;
    var q = r.climateQ;
    box.innerHTML =
      '<h3>② ' + esc(r.name) + '의 기후</h3>' +
      '<p class="note">월별 기온(선)과 강수량(막대)이에요. 그래프를 보고 질문에 답해요.</p>' +
      '<div class="climate">' +
        '<figure class="chart"><div id="chart"></div>' +
          '<figcaption>출처: 기상자료개방포털, ' + esc(r.climate.station) + ' 평년값(1991~2020년)을 바탕으로 다시 그림</figcaption></figure>' +
        '<div class="climate-side">' +
          (canCompare ? '<button type="button" class="btn btn-ghost" data-testid="overlay" aria-pressed="false">🔁 ' + esc(HOME.replace('광역시', '')) + '과 겹쳐 보기</button>' : '') +
          '<div class="choice-sheet"><p class="choice-q">' + esc(q.question) + '</p><p class="note">' + esc(q.tip) + '</p>' +
          '<div class="choice-col" id="climate-choices"></div></div>' + fbBox() +
          '<div class="side-links">' + linkBtn(CONFIG.links.kma, '🔗 기상자료개방포털') + '</div>' +
        '</div>' +
      '</div>';
    function paintChart() {
      $('#chart', box).innerHTML = window.Art.climateChart(r.climate, overlay ? home.climate : null, HOME.replace('광역시', ''));
    }
    function paintChoices() {
      var c = RS(r.id).climate;
      $('#climate-choices', box).innerHTML = q.choices.map(function (ch, k) {
        var cls = 'btn btn-ghost choice';
        if (c.done && ch === q.answer) cls += ' is-right';
        else if (c.pick === ch && !c.correct) cls += ' is-wrong';
        return '<button type="button" class="' + cls + '" data-testid="climate-choice-' + k + '" data-k="' + k + '"' + (c.done ? ' disabled' : '') + '>' + esc(ch) + '</button>';
      }).join('');
      $$('[data-k]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          var pick = q.choices[Number(b.dataset.k)], right = pick === q.answer;
          var j = judge(RS(r.id).climate, right);
          store.update(function (s) { s.regions[r.id].climate = { tries: j.tries, correct: right, done: j.done, pick: pick }; });
          paintChoices();
          if (right) feedback(ok(q.explain), 'ok', $('.fb', box));
          else if (!j.done) feedback('🤔 다시 생각해 봐요. ' + esc(q.hint), 'no', $('.fb', box));
          else feedback(no('정답은 <strong>' + esc(q.answer) + '</strong>예요. ' + esc(q.explain)), 'no', $('.fb', box));
          refresh();
        });
      });
    }
    var ob = $('[data-testid=overlay]', box);
    if (ob) ob.addEventListener('click', function () {
      overlay = !overlay;
      ob.setAttribute('aria-pressed', String(overlay));
      ob.classList.toggle('is-on', overlay);
      paintChart();
    });
    paintChart();
    paintChoices();
    if (RS(r.id).climate.done) feedback((RS(r.id).climate.correct ? ok(q.explain) : esc(q.explain)), 'ok', $('.fb', box));
  }

  // ③ 카드 나누기 (학습지 표)
  var DECK_SIZE = 6;
  function cardFace(c) {
    return (c.image ? '<img src="' + esc(c.image) + '" alt="" class="card-img">' : '<span class="card-emoji" aria-hidden="true">' + c.emoji + '</span>') +
      '<span class="card-name">' + esc(c.name) + '</span>';
  }
  function partCards(box, r, refresh) {
    var ids = r.cards.map(function (c) { return c.id; });
    var order = RS(r.id).cardOrder;
    var valid = order.length === ids.length && ids.every(function (x) { return order.indexOf(x) >= 0; });
    if (!valid) store.update(function (s) { s.regions[r.id].cardOrder = L.shuffle(ids, Math.random); });
    var target = L.cardTarget(r, CONFIG);
    function cardOf(cid) { return r.cards.filter(function (c) { return c.id === cid; })[0]; }

    box.innerHTML =
      '<h3>③ 카드 나누기: 학습지 표 채우기</h3>' +
      '<p class="note">카드를 끌어다 알맞은 칸에 놓아요. 카드를 누르고 칸을 눌러도 돼요. 날씨도 환경이에요!</p>' +
      '<p class="card-count" id="card-count" data-testid="card-count"></p>' +
      '<div id="board" class="board">' +
        '<div id="deck" class="deck" aria-label="카드 더미"></div>' +
        '<div class="bins">' +
          '<div class="bin bin-natural" data-testid="bin-natural" data-bin="natural" role="button" aria-label="자연환경 칸"><p class="bin-title">○ 자연환경</p><ul class="bin-list" data-list="natural"></ul></div>' +
          '<div class="bin bin-human" data-testid="bin-human" data-bin="human" role="button" aria-label="인문환경 칸"><p class="bin-title">△ 인문환경</p><ul class="bin-list" data-list="human"></ul></div>' +
        '</div>' +
      '</div>' + fbBox();

    var drag;
    function paint() {
      var rs = RS(r.id);
      var placed = function (cid) { return rs.cards[cid] && rs.cards[cid].correct; };
      var left = rs.cardOrder.filter(function (cid) { return !placed(cid); });
      $('#deck', box).innerHTML = left.length ? left.slice(0, DECK_SIZE).map(function (cid) {
        var c = cardOf(cid);
        return '<div class="card" data-testid="card-' + cid + '" data-id="' + cid + '" aria-label="' + esc(c.name) + '">' + cardFace(c) + '</div>';
      }).join('') : '<p class="note deck-done">카드를 모두 나누었어요! 👏</p>';
      ['natural', 'human'].forEach(function (kind) {
        $('[data-list="' + kind + '"]', box).innerHTML = rs.cardOrder.filter(function (cid) { return placed(cid) && cardOf(cid).type === kind; })
          .map(function (cid) { var c = cardOf(cid); return '<li class="bin-chip"><span aria-hidden="true">' + c.emoji + '</span> ' + esc(c.name) + '</li>'; }).join('');
      });
      var okN = rs.cardOrder.filter(placed).length;
      $('#card-count', box).textContent = '맞게 놓은 카드 ' + Math.min(okN, target) + ' / ' + target;
      if (drag) drag.refresh();
    }
    function place(item, zone) {
      var c = cardOf(item.dataset.id), kind = zone.dataset.bin;
      var prev = RS(r.id).cards[c.id] || { tries: 0, correct: false };
      if (prev.correct) return;
      var tries = prev.tries + 1, right = kind === c.type;
      store.update(function (s) { s.regions[r.id].cards[c.id] = { tries: tries, correct: right }; });
      if (right) feedback(ok(c.reason), 'ok', $('.fb', box));
      else if (tries === 1) feedback('🤔 다시 생각해 봐요. <strong>' + esc(L.topic(c.name)) + '</strong> 사람이 만들었을까요?', 'no', $('.fb', box));
      else feedback(no('정답은 <strong>' + MARK[c.type] + ' ' + LABEL[c.type] + '</strong>이에요. ' + esc(c.reason) + ' 알맞은 칸에 다시 놓아 봐요.'), 'no', $('.fb', box));
      paint();
      refresh();
    }
    drag = window.PointerDrag.attach({ root: $('#board', box), itemSelector: '.card', zoneSelector: '.bin', onDrop: place });
    paint();
    return function () { drag.destroy(); };
  }

  // ④ 특징 정리
  function partCauses(box, r, refresh) {
    box.innerHTML =
      '<h3>④ ' + esc(r.name) + ' 환경의 특징</h3>' +
      '<p class="note">사람들은 자연환경을 이용해 필요한 것을 만들어요. 자연환경에 어울리는 인문환경을 골라 이어 봐요.</p>' +
      '<div id="causes" class="causes"></div>' + fbBox() +
      '<div id="feature-box"></div>';
    function paintFeature() {
      var fb = $('#feature-box', box);
      var allDone = r.causes.every(function (c) { return L.finished(RS(r.id).causes[c.id]); });
      if (!allDone) { fb.innerHTML = ''; return; }
      if ($('#feature', fb)) return;
      fb.innerHTML = '<div class="field"><label for="feature">✏️ ' + esc(r.name) + ' 환경의 특징을 내 말로 써요.</label>' +
        '<textarea id="feature" data-testid="feature" placeholder="' + esc(r.featureFrame) + '">' + esc(RS(r.id).feature) + '</textarea></div>' +
        '<div id="summary-slot"></div>';
      var t = $('#feature', fb);
      scrollOnFocus(t);
      t.addEventListener('input', function () {
        store.update(function (s) { s.regions[r.id].feature = t.value; });
        paintSummary();
        refresh();
      });
      paintSummary();
    }
    function paintSummary() {
      var slot = $('#summary-slot', box);
      if (!slot) return;
      var show = L.len(RS(r.id).feature) >= CONFIG.minWriteLength;
      slot.innerHTML = show ? '<div class="callout" data-testid="summary">📒 <strong>함께 정리해요</strong><br>' + esc(r.summary) + '<br><span class="note">' + esc(r.name) + '의 인문환경은 자연환경의 영향을 많이 받았어요.</span></div>' : '';
    }
    function paint() {
      var rs = RS(r.id);
      $('#causes', box).innerHTML = r.causes.map(function (c, i) {
        var a = rs.causes[c.id], done = L.finished(a);
        return '<div class="cause' + (done ? ' is-done' : '') + '">' +
          '<p class="cause-nat"><span class="kind-natural">○</span> ' + esc(c.natural) + '</p>' +
          '<span class="cause-arrow" aria-hidden="true">➜</span>' +
          '<div class="cause-choices" role="group" aria-label="' + (i + 1) + '번에 어울리는 인문환경">' + c.choices.map(function (ch, k) {
            var cls = 'btn btn-ghost choice';
            if (done && ch === c.answer) cls += ' is-right';
            else if (a && a.pick === ch && !a.correct) cls += ' is-wrong';
            return '<button type="button" class="' + cls + '" data-testid="cause-' + c.id + '-' + k + '" data-c="' + c.id + '" data-k="' + k + '"' + (done ? ' disabled' : '') + '>' + esc(ch) + '</button>';
          }).join('') + '</div></div>';
      }).join('');
      $$('[data-c]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          var c = r.causes.filter(function (x) { return x.id === b.dataset.c; })[0];
          var pick = c.choices[Number(b.dataset.k)], right = pick === c.answer;
          var j = judge(RS(r.id).causes[c.id], right);
          store.update(function (s) { s.regions[r.id].causes[c.id] = { tries: j.tries, correct: right, pick: pick }; });
          paint();
          if (right) feedback(ok(c.natural + ' 그래서 ' + subj(c.answer) + ' 있어요.'), 'ok', $('.fb', box));
          else if (!j.done) feedback('🤔 다시 생각해 봐요. 이 자연환경을 이용하면 무엇을 만들 수 있을까요?', 'no', $('.fb', box));
          else feedback(no('정답은 <strong>' + esc(c.answer) + '</strong>예요.'), 'no', $('.fb', box));
          paintFeature();
          refresh();
        });
      });
    }
    paint();
    paintFeature();
  }

  // ⑤ 평창: 우리 지역과 비교
  function partCompare(box, r, refresh) {
    var ex = RS(r.id).extra;
    var chips = ['산', '강', '기차역', '버스 터미널', '스키장', '바다', '항구', '여름 날씨', '겨울 눈'];
    box.innerHTML =
      '<h3>⑤ 우리 지역(' + esc(HOME) + ')과 비교하기</h3>' +
      '<p class="note">' + esc(r.name) + '의 환경을 우리 지역과 비교해 봐요. 비슷한 점과 다른 점을 하나씩 써요.</p>' +
      '<div class="compare">' +
        '<div class="compare-card"><h4>' + esc(r.name) + '</h4>' + window.Art.regionScene(r.id, r.name) + '</div>' +
        '<div class="compare-card"><h4>우리 지역 ' + esc(HOME) + '</h4>' + window.Art.regionScene('busan', HOME) + '</div>' +
      '</div>' +
      '<p class="note">💡 도움 낱말: ' + chips.map(function (c) { return '<span class="word">' + esc(c) + '</span>'; }).join(' ') + '</p>' +
      '<div class="field"><label for="same">비슷한 점</label><textarea id="same" data-testid="same" placeholder="예) 두 지역 모두 산이 있고 기차역이 있어요.">' + esc(ex.same) + '</textarea></div>' +
      '<div class="field"><label for="diff">다른 점</label><textarea id="diff" data-testid="diff" placeholder="예) 평창군에는 스키장이 있지만, 부산에는 바다와 해수욕장이 있어요.">' + esc(ex.diff) + '</textarea></div>';
    ['same', 'diff'].forEach(function (k) {
      var t = $('#' + k, box);
      scrollOnFocus(t);
      t.addEventListener('input', function () { store.update(function (s) { s.regions[r.id].extra[k] = t.value; }); refresh(); });
    });
  }

  // ⑤ 나주: 1박 2일 여행 계획표
  function partPlan(box, r, refresh) {
    var ex = RS(r.id).extra;
    var spots = ['영산강', '나주평야', '빛가람 호수공원', '전망대', '나주호', '혁신도시', '나주역'];
    function dayRow(d) {
      return '<tr><th scope="row">' + d + '일 차</th>' +
        '<td><input type="text" id="d' + d + 'place" data-testid="d' + d + 'place" placeholder="예) ' + (d === 1 ? '영산강' : '빛가람 호수공원') + '" value="' + esc(ex['d' + d + 'place']) + '">' +
          '<div class="spot-chips">' + spots.map(function (s) { return '<button type="button" class="chip-btn" data-day="' + d + '" data-spot="' + esc(s) + '">' + esc(s) + '</button>'; }).join('') + '</div></td>' +
        '<td><textarea id="d' + d + 'do" data-testid="d' + d + 'do" placeholder="예) ' + (d === 1 ? '강을 따라 자전거를 타요.' : '호수공원을 걷고 전망대에서 들을 내려다봐요.') + '">' + esc(ex['d' + d + 'do']) + '</textarea></td></tr>';
    }
    box.innerHTML =
      '<h3>⑤ 1박 2일 나주 여행 계획표</h3>' +
      '<p class="note">살펴본 내용을 바탕으로 나주 여행 계획을 세워 봐요. 나주시 누리집의 문화관광 자료를 참고해도 좋아요.</p>' +
      '<div class="plan">' +
        '<p class="plan-head"><strong>' + esc(S().student.name || '나') + '</strong>의 1박 2일 나주 여행 계획표</p>' +
        '<div class="field"><label for="title">나의 여행 제목</label><input type="text" id="title" data-testid="title" placeholder="예) 영산강 따라 자전거 여행" value="' + esc(ex.title) + '"></div>' +
        '<table class="plan-table"><thead><tr><th scope="col">구분</th><th scope="col">방문하는 곳</th><th scope="col">그곳에서 할 일</th></tr></thead>' +
        '<tbody>' + dayRow(1) + dayRow(2) + '</tbody></table>' +
        '<div class="field"><label for="source">참고한 자료 (출처를 밝혀요)</label><input type="text" id="source" data-testid="source" placeholder="예) 나주시 누리집 문화관광, 교과서 102~103쪽" value="' + esc(ex.source) + '"></div>' +
        '<div class="side-links">' + linkBtn(CONFIG.links.naju, '🔗 나주시 누리집 문화관광') + '</div>' +
      '</div>';
    ['title', 'd1place', 'd1do', 'd2place', 'd2do', 'source'].forEach(function (k) {
      var el = $('#' + k, box);
      scrollOnFocus(el);
      el.addEventListener('input', function () { store.update(function (s) { s.regions[r.id].extra[k] = el.value; }); refresh(); });
    });
    $$('[data-spot]', box).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = 'd' + b.dataset.day + 'place', el = $('#' + k, box);
        var cur = el.value.trim();
        if (cur.split(/\s*,\s*/).indexOf(b.dataset.spot) >= 0) return;
        el.value = cur ? cur + ', ' + b.dataset.spot : b.dataset.spot;
        store.update(function (s) { s.regions[r.id].extra[k] = el.value; });
        refresh();
      });
    });
  }

  // ⑤ 부산: 눈 온 날 수
  function partSnow(box, r, refresh) {
    var sn = DATA.snow;
    var Q = { question: '서울과 비교하면 부산의 눈 온 날 수는 어떤가요?', choices: ['서울보다 훨씬 적어요', '서울보다 훨씬 많아요', '서울과 비슷해요'], answer: '서울보다 훨씬 적어요',
      hint: '두 그래프의 왼쪽 숫자(일)를 비교해 봐요. 서울은 20일이 넘어요.', explain: '부산은 겨울에도 기온이 영하로 잘 내려가지 않아서 서울보다 눈이 훨씬 적게 와요.' };
    box.innerHTML =
      '<h3>⑤ 부산광역시에 눈 온 날 수</h3>' +
      '<p class="note">기상자료개방포털에서 찾은 최근 5년의 그래프예요. 그래프를 읽고 표에 눈 온 날 수를 써요.</p>' +
      '<div class="snow">' +
        '<figure class="chart small">' + window.Art.snowChart(sn.years, sn.busan, '눈 온 날 수 부산 (2020~2024년)', 3, 1) + '<figcaption>출처: 기상자료개방포털</figcaption></figure>' +
        '<div><table class="snow-table"><tr><th scope="row">연도(년)</th>' + sn.years.map(function (y) { return '<th scope="col">' + y + '</th>'; }).join('') + '</tr>' +
          '<tr><th scope="row">일 수(일)</th>' + sn.years.map(function (y) {
            return '<td><input type="text" inputmode="numeric" maxlength="2" id="snow-' + y + '" data-testid="snow-' + y + '" data-year="' + y + '" aria-label="' + y + '년 눈 온 날 수"></td>';
          }).join('') + '</tr></table>' +
          '<button type="button" class="btn btn-primary" data-testid="snow-check">확인하기</button>' + fbBox() +
          '<div class="side-links">' + linkBtn(CONFIG.links.kma, '🔗 기상자료개방포털') + '</div>' +
        '</div>' +
      '</div>' +
      '<div id="snow-compare"></div>';

    function paintTable() {
      var rec = RS(r.id).extra.snow;
      sn.years.forEach(function (y, i) {
        var el = $('#snow-' + y, box), a = rec[y];
        if (a && L.finished(a)) { el.value = String(sn.busan[i]); el.disabled = true; el.classList.add(a.correct ? 'is-right' : 'is-shown'); }
      });
      $('[data-testid=snow-check]', box).hidden = sn.years.every(function (y) { return L.finished(rec[y]); });
    }
    function paintCompare() {
      var slot = $('#snow-compare', box);
      var rec = RS(r.id).extra.snow;
      if (!sn.years.every(function (y) { return L.finished(rec[y]); })) { slot.innerHTML = ''; return; }
      var qr = RS(r.id).extra.snowQ;
      slot.innerHTML = '<div class="callout">❄️ 부산에는 생각보다 눈이 안 오네요! 서울과 비교해 볼까요?</div>' +
        '<div class="snow-two">' +
          '<figure class="chart small">' + window.Art.snowChart(sn.years, sn.busan, '부산광역시 눈 온 날 수', 35, 5) + '</figure>' +
          '<figure class="chart small">' + window.Art.snowChart(sn.years, sn.seoul, '서울특별시 눈 온 날 수', 35, 5) + '</figure>' +
        '</div><p class="note">두 그래프는 같은 눈금(0~35일)으로 그렸어요. 출처: 기상자료개방포털</p>' +
        '<div class="choice-sheet"><p class="choice-q">' + esc(Q.question) + '</p><div class="choice-col">' + Q.choices.map(function (ch, k) {
          var cls = 'btn btn-ghost choice';
          if (qr.done && ch === Q.answer) cls += ' is-right';
          else if (qr.pick === ch && !qr.correct) cls += ' is-wrong';
          return '<button type="button" class="' + cls + '" data-testid="snowq-' + k + '" data-k="' + k + '"' + (qr.done ? ' disabled' : '') + '>' + esc(ch) + '</button>';
        }).join('') + '</div></div>' + '<div class="feedback fb" id="snowq-fb" aria-live="polite"></div>';
      $$('[data-k]', slot).forEach(function (b) {
        b.addEventListener('click', function () {
          var pick = Q.choices[Number(b.dataset.k)], right = pick === Q.answer;
          var j = judge(RS(r.id).extra.snowQ, right);
          store.update(function (s) { s.regions[r.id].extra.snowQ = { tries: j.tries, correct: right, done: j.done, pick: pick }; });
          paintCompare();
          var f = $('#snowq-fb', box);
          if (right) feedback(ok(Q.explain), 'ok', f);
          else if (!j.done) feedback('🤔 다시 생각해 봐요. ' + esc(Q.hint), 'no', f);
          else feedback(no('정답은 <strong>' + esc(Q.answer) + '</strong>예요. ' + esc(Q.explain)), 'no', f);
          refresh();
        });
      });
    }
    $$('[data-year]', box).forEach(function (el) {
      scrollOnFocus(el);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
    });
    function check() {
      var rec = RS(r.id).extra.snow, empty = [], wrong = [], shown = [];
      sn.years.forEach(function (y, i) {
        if (L.finished(rec[y])) return;
        var v = L.parseCount($('#snow-' + y, box).value);
        if (v === null) { empty.push(y); return; }
        var right = v === sn.busan[i], j = judge(rec[y], right);
        store.update(function (s) { s.regions[r.id].extra.snow[y] = { tries: j.tries, correct: right }; });
        if (!right) (j.done ? shown : wrong).push(y);
      });
      paintTable();
      var f = $('.fb', box);
      if (empty.length) feedback('아직 비어 있는 칸이 있어요: ' + empty.join('년, ') + '년', 'no', f);
      else if (wrong.length) feedback('🤔 ' + wrong.join('년, ') + '년 칸을 다시 봐요. 막대 끝이 왼쪽 눈금의 어느 숫자와 같은 높이인가요? 막대가 없으면 0일이에요.', 'no', f);
      else if (shown.length) feedback('정답을 보여 줄게요. ' + shown.join('년, ') + '년 칸을 확인해 봐요.', 'no', f);
      else feedback(ok('그래프를 정확하게 읽었어요.'), 'ok', f);
      paintCompare();
      refresh();
    }
    $('[data-testid=snow-check]', box).addEventListener('click', check);
    paintTable();
    paintCompare();
  }

  // ⑥ 부산: 부산과 태안
  var WHERE = { busan: '부산', taean: '태안', both: '둘 다' };
  function partCoast(box, r, refresh) {
    box.innerHTML =
      '<h3>⑥ 똑같이 바다에 접해 있어도</h3>' +
      '<p class="note">부산광역시와 충청남도 태안군은 모두 바다에 접해 있어요. 그림을 보고 문장이 어느 지역의 모습인지 골라요.</p>' +
      '<div class="compare">' +
        '<figure class="compare-card"><h4>부산광역시</h4>' + window.Art.busanCoast() + '</figure>' +
        '<figure class="compare-card"><h4>충청남도 태안군</h4>' + window.Art.taeanCoast() + '</figure>' +
      '</div><p class="note">그림은 두 지역의 모습을 간단히 나타낸 것이에요. 실제 사진은 부산관광공사와 태안군청 누리집에서 볼 수 있어요.</p>' +
      '<div id="coasts" class="coasts"></div>' + fbBox() + '<div id="coast-end"></div>';
    function paint() {
      var rec = RS(r.id).extra.coast;
      $('#coasts', box).innerHTML = DATA.coasts.map(function (k) {
        var a = rec[k.id], done = L.finished(a);
        return '<div class="coast' + (done ? ' is-done' : '') + '"><p>' + esc(k.text) + '</p><div class="coast-btns">' + ['busan', 'taean', 'both'].map(function (w) {
          var cls = 'btn btn-ghost choice';
          if (done && w === k.where) cls += ' is-right';
          else if (a && a.pick === w && !a.correct) cls += ' is-wrong';
          return '<button type="button" class="' + cls + '" data-testid="coast-' + k.id + '-' + w + '" data-c="' + k.id + '" data-w="' + w + '"' + (done ? ' disabled' : '') + '>' + WHERE[w] + '</button>';
        }).join('') + '</div></div>';
      }).join('');
      var all = DATA.coasts.every(function (k) { return L.finished(rec[k.id]); });
      $('#coast-end', box).innerHTML = all ? '<div class="callout" data-testid="coast-end">🌊 똑같이 바다에 접해 있더라도 환경이 다르게 나타나기도 해요. 사람들이 환경을 이용하고 함께 살아가는 모습은 참 다양해요!</div>' : '';
      $$('[data-c]', box).forEach(function (b) {
        b.addEventListener('click', function () {
          var k = DATA.coasts.filter(function (x) { return x.id === b.dataset.c; })[0];
          var right = b.dataset.w === k.where, j = judge(RS(r.id).extra.coast[k.id], right);
          store.update(function (s) { s.regions[r.id].extra.coast[k.id] = { tries: j.tries, correct: right, pick: b.dataset.w }; });
          paint();
          if (right) feedback(ok(k.explain), 'ok', $('.fb', box));
          else if (!j.done) feedback('🤔 다시 봐요. 두 그림 가운데 어느 쪽에 이 모습이 있나요? 두 그림 모두에 있을 수도 있어요.', 'no', $('.fb', box));
          else feedback(no('정답은 <strong>' + WHERE[k.where] + '</strong>예요. ' + esc(k.explain)), 'no', $('.fb', box));
          refresh();
        });
      });
    }
    paint();
  }

  var PARTS = { map: partMap, climate: partClimate, cards: partCards, causes: partCauses, compare: partCompare, plan: partPlan, snow: partSnow, coast: partCoast };

  // ---------- 6. 내용 정리 ----------
  function quizScore(q) { return q.questions.filter(function (_, i) { return q.answers[i] && q.answers[i].correct; }).length; }
  function quizPosition() {
    var q = S().quiz, i;
    for (i = 0; i < q.questions.length; i++) if (!q.answers[i]) return { phase: 'main', pos: i, q: q.questions[i] };
    if (!q.done) for (i = 0; i < q.retry.length; i++) if (!q.retryAnswers[i]) return { phase: 'retry', pos: i, q: q.questions[q.retry[i]] };
    return { phase: 'done' };
  }
  function finishIfComplete() {
    store.update(function (s) {
      var q = s.quiz;
      if (!q.questions.length || q.done || !q.questions.every(function (_, i) { return q.answers[i]; })) return;
      if (!q.retryStarted) {
        q.retry = q.questions.map(function (_, i) { return i; }).filter(function (i) { return !q.answers[i].correct; });
        q.retryStarted = true;
      }
      if (q.retry.every(function (_, j) { return q.retryAnswers[j]; })) q.done = true;
    });
  }

  function renderSummary(root) {
    var B = DATA.blanks;
    root.innerHTML = heading(6, '내용 정리', '여러 지역의 환경을 정리해 봐요. 낱말을 끌어다 빈칸에 놓아요. 낱말을 누르고 빈칸을 눌러도 돼요.') +
      '<div id="blank-board" class="blank-board">' +
        '<div class="word-bank" id="word-bank" aria-label="낱말 상자"></div>' +
        '<div class="blank-list">' + B.items.map(function (b, i) {
          return '<div class="blank-row' + (b.title ? '' : ' no-title') + '"><div class="blank-pic">' + window.Art.mini(b.scene) + '</div>' +
            '<p class="blank-text">' + (b.title ? '<strong>' + esc(b.title) + '</strong>: ' : '') + esc(b.before) +
            '<span class="blank" data-blank="' + b.id + '" data-testid="blank-' + b.id + '" role="button" aria-label="' + (i + 1) + '번 빈칸"></span>' + esc(b.after) + '</p></div>';
        }).join('') + '</div>' +
      '</div>' + fbBox() +
      '<div id="quiz-slot"></div>';

    var drag;
    function paintBlanks() {
      var rec = S().blanks;
      var used = B.items.filter(function (b) { return L.finished(rec[b.id]); }).map(function (b) { return b.answer; });
      $('#word-bank', root).innerHTML = B.words.filter(function (w) { return used.indexOf(w) < 0; }).map(function (w) {
        return '<div class="word-card" data-testid="word-' + esc(w) + '" data-word="' + esc(w) + '">' + esc(w) + '</div>';
      }).join('');
      B.items.forEach(function (b) {
        var el = $('[data-blank="' + b.id + '"]', root), done = L.finished(rec[b.id]);
        el.textContent = done ? b.answer : '?';
        el.classList.toggle('is-filled', done);
        el.classList.toggle('is-shown', done && !rec[b.id].correct);
      });
      if (drag) drag.refresh();
      paintQuizSlot();
    }
    function drop(item, zone) {
      var b = B.items.filter(function (x) { return x.id === zone.dataset.blank; })[0];
      if (L.finished(S().blanks[b.id])) return;
      var w = item.dataset.word, right = w === b.answer, j = judge(S().blanks[b.id], right);
      store.update(function (s) { s.blanks[b.id] = { tries: j.tries, correct: right }; });
      var f = $('.fb', root);
      if (right) feedback(ok('빈칸에 들어갈 말은 ' + L.copula(b.answer) + '.'), 'ok', f);
      else if (!j.done) feedback('🤔 다시 생각해 봐요. ' + esc(b.hint), 'no', f);
      else feedback(no('정답은 <strong>' + esc(b.answer) + '</strong>예요. ' + esc(b.hint)), 'no', f);
      paintBlanks();
      updateNav();
    }

    function paintQuizSlot() {
      var slot = $('#quiz-slot', root);
      var rec = S().blanks;
      if (!B.items.every(function (b) { return L.finished(rec[b.id]); })) { slot.innerHTML = ''; return; }
      if ($('#quiz-box', slot)) return;
      if (!S().quiz.questions.length) store.update(function (s) { s.quiz.questions = L.buildQuiz(DATA.quiz, CONFIG.quizCount, Math.random); });
      finishIfComplete();
      slot.innerHTML = '<h3 class="quiz-title">🚆 어느 지역일까요? 정리 퀴즈</h3><p class="note">틀린 문제는 마지막에 한 번 더 풀어요.</p><div id="quiz-box" class="quiz-box"></div>' +
        '<div class="feedback fb" id="quiz-fb" aria-live="polite"></div>';
      paintQuiz();
    }

    function paintQuiz() {
      var box = $('#quiz-box', root), f = $('#quiz-fb', root);
      var at = quizPosition(), total = S().quiz.questions.length;
      if (at.phase === 'done') {
        var q = S().quiz;
        box.setAttribute('data-phase', 'done');
        box.innerHTML = '<p class="quiz-done-title">🎉 퀴즈를 다 풀었어요!</p>' +
          '<p class="quiz-score">내 점수 <strong data-testid="quiz-score">' + quizScore(q) + ' / ' + total + '</strong></p>' +
          '<ol class="quiz-review">' + q.questions.map(function (qq, i) {
            var a = q.answers[i];
            return '<li><span class="' + (a.correct ? 'mark-ok' : 'mark-no') + '">' + (a.correct ? '○' : '✕') + '</span> ' + esc(qq.question) + '</li>';
          }).join('') + '</ol>';
        updateNav();
        return;
      }
      var shown = at.phase === 'retry' ? L.retryChoices(at.q.choices) : at.q.choices;
      box.setAttribute('data-phase', at.phase);
      box.innerHTML = '<p class="quiz-progress">' + (at.phase === 'retry' ? '🔁 틀린 문제 다시 풀기 ' + (at.pos + 1) + ' / ' + S().quiz.retry.length : '문제 ' + (at.pos + 1) + ' / ' + total) + '</p>' +
        '<p class="quiz-question">' + esc(at.q.question) + '</p>' +
        '<div class="quiz-choices' + (shown.length > 2 ? ' is-many' : '') + '">' + shown.map(function (c, k) {
          return '<button type="button" class="btn btn-ghost quiz-choice" data-testid="quiz-choice-' + k + '" data-k="' + k + '">' + esc(c) + '</button>';
        }).join('') + '</div>' +
        '<div class="quiz-actions"><button type="button" class="btn btn-primary" data-testid="quiz-next" hidden>다음 문제 ▶</button></div>';
      var answered = false;
      $$('.quiz-choice', box).forEach(function (b) {
        b.addEventListener('click', function () {
          if (answered) return;
          answered = true;
          var pick = shown[Number(b.dataset.k)], right = L.grade(at.q, pick);
          store.update(function (s) {
            var rec = { pick: pick, correct: right };
            if (at.phase === 'main') s.quiz.answers[at.pos] = rec; else s.quiz.retryAnswers[at.pos] = rec;
          });
          $$('.quiz-choice', box).forEach(function (o) {
            o.disabled = true;
            var c = shown[Number(o.dataset.k)];
            if (c === at.q.answer) o.classList.add('is-right'); else if (o === b) o.classList.add('is-wrong');
          });
          feedback(right ? ok(at.q.explain) : no('정답은 <strong>' + esc(at.q.answer) + '</strong>예요. ' + esc(at.q.explain)), right ? 'ok' : 'no', f);
          finishIfComplete();
          var after = quizPosition(), nb = $('[data-testid=quiz-next]', box);
          nb.textContent = after.phase === 'done' ? '결과 보기 ▶' : (after.phase === 'retry' && at.phase === 'main' ? '틀린 문제 다시 풀기 ▶' : '다음 문제 ▶');
          nb.hidden = false;
          nb.focus({ preventScroll: true });
        });
      });
      $('[data-testid=quiz-next]', box).addEventListener('click', function () { feedback('', null, f); paintQuiz(); });
      updateNav();
    }

    drag = window.PointerDrag.attach({ root: $('#blank-board', root), itemSelector: '.word-card', zoneSelector: '.blank',
      canDrop: function (item, zone) { return !zone.classList.contains('is-filled'); }, onDrop: drop });
    paintBlanks();
    return function () { drag.destroy(); };
  }

  // ---------- 7. 마무리 ----------
  function renderWrap(root) {
    var st = S();
    var q = st.quiz, total = q.questions.length || CONFIG.quizCount;
    function placed(r, kind) {
      var rs = st.regions[r.id];
      return r.cards.filter(function (c) { return c.type === kind && rs.cards[c.id] && rs.cards[c.id].correct; })
        .map(function (c) { return esc(c.name); }).join(', ') || '-';
    }
    function txt(s) { return L.isBlank(s) ? '<span class="note">(비어 있어요)</span>' : esc(s); }
    var pc = st.regions.pyeongchang.extra, nj = st.regions.naju.extra, bs = st.regions.busan.extra;

    root.innerHTML =
      '<div id="record" class="record">' +
        heading(LAST, '마무리', '오늘 여행하며 한 활동을 학습지로 모아 봤어요.') +
        '<div class="badge">' +
          '<div class="badge-medal" aria-hidden="true">🎫</div>' +
          '<div><p class="badge-title">지역 환경 여행 완주</p>' +
          '<p class="badge-name">' + esc(st.student.no ? st.student.no + '번 ' : '') + esc(st.student.name) + '</p></div>' +
          '<div class="badge-score"><span>퀴즈 점수</span><strong data-testid="score">' + quizScore(q) + ' / ' + total + '</strong></div>' +
        '</div>' +
        DATA.regions.map(function (r, i) {
          var rs = st.regions[r.id];
          var extra = '';
          if (r.id === 'pyeongchang') extra = '<tr><th scope="row">우리 지역과<br>비슷한 점</th><td colspan="2">' + txt(pc.same) + '</td></tr><tr><th scope="row">우리 지역과<br>다른 점</th><td colspan="2">' + txt(pc.diff) + '</td></tr>';
          if (r.id === 'naju') extra = '<tr><th scope="row">여행 계획</th><td colspan="2"><strong>' + txt(nj.title) + '</strong><br>1일 차: ' + txt(nj.d1place) + ' — ' + txt(nj.d1do) + '<br>2일 차: ' + txt(nj.d2place) + ' — ' + txt(nj.d2do) +
            (L.isBlank(nj.source) ? '' : '<br><span class="note">참고한 자료: ' + esc(nj.source) + '</span>') + '</td></tr>';
          if (r.id === 'busan') extra = '<tr><th scope="row">눈 온 날 수</th><td colspan="2">' + DATA.snow.years.map(function (y, k) { return y + '년 ' + DATA.snow.busan[k] + '일'; }).join(', ') + ' (서울은 해마다 20일이 넘어요)</td></tr>';
          return '<section class="rec"><h3>' + (i + 1) + '. ' + esc(r.full) + '</h3>' +
            '<table class="sheet"><colgroup><col class="c-label"><col><col></colgroup><thead><tr><th scope="col"></th><th scope="col" class="kind-natural">○ 자연환경</th><th scope="col" class="kind-human">△ 인문환경</th></tr></thead>' +
            '<tbody><tr><th scope="row">내가 찾은<br>환경</th><td>' + placed(r, 'natural') + '</td><td>' + placed(r, 'human') + '</td></tr>' +
            '<tr><th scope="row">' + esc(r.name) + '<br>환경의 특징</th><td colspan="2">' + txt(rs.feature) + '</td></tr>' + extra + '</tbody></table></section>';
        }).join('') +
        '<section class="rec"><h3>오늘 알게 된 점</h3>' +
          '<textarea data-testid="learned" id="learned" placeholder="예) 높은 산이 있는 평창군에는 스키장이 있는 것처럼, 인문환경은 자연환경의 영향을 받는다는 것을 알게 되었어요.">' + esc(st.learned) + '</textarea></section>' +
        '<p class="next-lesson">다음 시간에 만나요! 사람들은 환경을 어떻게 이용하고 개발할까요?</p>' +
      '</div>' +
      '<div class="wrap-actions no-print">' + fbBox() +
        '<button type="button" class="btn btn-ghost" data-testid="print">🖨️ 인쇄하기</button>' +
        '<button type="button" class="btn btn-ghost" data-testid="save-image">🖼️ 이미지로 저장</button>' +
      '</div>';
    var learned = $('#learned', root);
    scrollOnFocus(learned);
    learned.addEventListener('input', function () { store.update(function (s) { s.learned = learned.value; }); });
    $('[data-testid=print]', root).addEventListener('click', function () { window.print(); });
    $('[data-testid=save-image]', root).addEventListener('click', function () { saveImage($('#record', root)); });
  }

  function saveImage(target) {
    var f = $('.wrap-actions .fb', screen);
    var fallback = function () {
      feedback('이미지로 저장하지 못했어요. <strong>인쇄하기</strong>를 누르고 프린터에서 <strong>PDF로 저장</strong>을 골라 저장해 주세요.', 'no', f);
    };
    if (!window.html2canvas) { fallback(); return; }
    var name = S().student.name || '여행자';
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      return window.html2canvas(target, { scale: 2, backgroundColor: '#ffffff' });
    }).then(function (canvas) {
      var a = document.createElement('a');
      a.download = '지역환경여행-' + name + '.png';
      a.href = canvas.toDataURL('image/png');
      document.body.appendChild(a); a.click(); a.remove();
      feedback('이미지를 저장했어요.', 'ok', f);
    }).catch(fallback);
  }

  var RENDER = {
    0: renderStart, 1: renderReview, 2: renderTrip,
    3: renderRegion('pyeongchang'), 4: renderRegion('naju'), 5: renderRegion('busan'),
    6: renderSummary, 7: renderWrap
  };

  // ---------- 이벤트 ----------
  $('#next').addEventListener('click', function () {
    var st = S();
    if (!L.stepStatus(st, st.step, DATA, CONFIG).done) return;
    go(Math.min(LAST, st.step + 1));
  });
  $('#back').addEventListener('click', function () { go(Math.max(1, S().step - 1)); });
  $('#stepper').addEventListener('click', function (e) {
    var b = e.target.closest('[data-step]');
    if (b && !b.disabled) go(Number(b.dataset.step));
  });
  $('#reset').addEventListener('click', function () {
    if (!window.confirm('지금까지 한 활동이 모두 지워져요. 처음부터 다시 할까요?')) return;
    store.reset();
    render();
  });

  window.App = { go: go, render: render, store: store, DATA: DATA };
  render();
})();
