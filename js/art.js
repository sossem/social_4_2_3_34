/* 그림: 모두 이 앱을 위해 새로 그린 SVG입니다. */
(function () {
  'use strict';

  function r1(n) { return Math.round(n * 10) / 10; }

  // ---------- 작은 그림 조각 ----------
  function mountain(x, y, w, h, fill, snow) {
    var s = '<path d="M' + (x - w / 2) + ' ' + y + ' Q' + (x - w / 5) + ' ' + (y - h * .7) + ' ' + x + ' ' + (y - h) +
      ' Q' + (x + w / 5) + ' ' + (y - h * .7) + ' ' + (x + w / 2) + ' ' + y + ' Z" fill="' + fill + '"/>';
    if (snow) s += '<path d="M' + (x - w * .12) + ' ' + (y - h * .78) + ' Q' + x + ' ' + (y - h * 1.02) + ' ' + (x + w * .12) + ' ' + (y - h * .78) + ' Q' + x + ' ' + (y - h * .7) + ' ' + (x - w * .12) + ' ' + (y - h * .78) + ' Z" fill="#ffffff" opacity=".9"/>';
    return s;
  }
  function tree(x, y, s, c) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-3" y="0" width="6" height="14" fill="#8a5a2b"/>' +
      '<path d="M0 -30 L16 4 L-16 4 Z" fill="' + (c || '#2f9e44') + '"/></g>';
  }
  function house(x, y, s, roof) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-18" y="-18" width="36" height="22" fill="#fff8e6" stroke="#7a5a3a" stroke-width="2"/>' +
      '<path d="M-24 -16 L0 -34 L24 -16 Z" fill="' + (roof || '#e8590c') + '"/><rect x="-5" y="-10" width="10" height="14" fill="#7a5a3a"/></g>';
  }
  function building(x, y, w, h, c) {
    var win = '';
    for (var yy = y + 10; yy < y + h - 10; yy += 16) for (var xx = x + 7; xx < x + w - 8; xx += 14) win += '<rect x="' + xx + '" y="' + yy + '" width="7" height="8" fill="#dbe9f6"/>';
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + (c || '#adb5bd') + '" stroke="#495057" stroke-width="2"/>' + win;
  }
  function turbine(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-3 0 L3 0 L1.5 -70 L-1.5 -70 Z" fill="#f1f3f5" stroke="#868e96"/>' +
      '<g transform="translate(0 -70)"><g class="spin"><path d="M0 0 L4 -38 L0 -42 L-3 -38 Z" fill="#fff" stroke="#868e96"/>' +
      '<path d="M0 0 L4 -38 L0 -42 L-3 -38 Z" fill="#fff" stroke="#868e96" transform="rotate(120)"/>' +
      '<path d="M0 0 L4 -38 L0 -42 L-3 -38 Z" fill="#fff" stroke="#868e96" transform="rotate(240)"/></g>' +
      '<circle r="4" fill="#868e96"/></g></g>';
  }
  function sheep(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><ellipse rx="12" ry="8" fill="#fff" stroke="#adb5bd"/><circle cx="12" cy="-3" r="5" fill="#495057"/>' +
      '<rect x="-8" y="6" width="3" height="6" fill="#495057"/><rect x="5" y="6" width="3" height="6" fill="#495057"/></g>';
  }
  function cabbageField(x, y, w, h) {
    var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="#c3e6a0" stroke="#74b816" stroke-width="2"/>';
    for (var yy = y + 14; yy < y + h - 6; yy += 18) for (var xx = x + 14; xx < x + w - 6; xx += 22) s += '<circle cx="' + xx + '" cy="' + yy + '" r="7" fill="#74b816"/><circle cx="' + xx + '" cy="' + yy + '" r="3.5" fill="#d8f5a2"/>';
    return s;
  }
  function greenhouse(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><path d="M-34 0 L-34 -14 Q0 -40 34 -14 L34 0 Z" fill="#f8f9fa" stroke="#adb5bd" stroke-width="2"/>' +
      '<path d="M-17 0 L-17 -26 M0 0 L0 -28 M17 0 L17 -26" stroke="#ced4da" stroke-width="2"/></g>';
  }
  function station(x, y, roof) {
    return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-50" y="-34" width="100" height="34" fill="#fff4e6" stroke="#7a5a3a" stroke-width="2"/>' +
      '<path d="M-60 -32 L0 -56 L60 -32 Z" fill="' + (roof || '#1971c2') + '"/>' +
      '<rect x="-36" y="-24" width="16" height="14" fill="#a5d8ff"/><rect x="-8" y="-24" width="16" height="24" fill="#7a5a3a"/><rect x="20" y="-24" width="16" height="14" fill="#a5d8ff"/></g>';
  }
  function bus(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><rect x="-26" y="-18" width="52" height="22" rx="5" fill="#fab005" stroke="#7a5a3a" stroke-width="2"/>' +
      '<rect x="-20" y="-13" width="10" height="8" fill="#e7f5ff"/><rect x="-6" y="-13" width="10" height="8" fill="#e7f5ff"/><rect x="8" y="-13" width="10" height="8" fill="#e7f5ff"/>' +
      '<circle cx="-14" cy="5" r="5" fill="#343a40"/><circle cx="14" cy="5" r="5" fill="#343a40"/></g>';
  }
  function rails(d) {
    return '<path d="' + d + '" fill="none" stroke="#868e96" stroke-width="10"/><path d="' + d + '" fill="none" stroke="#f1f3f5" stroke-width="4" stroke-dasharray="6 8"/>';
  }
  function trainCar(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-60 -30 L40 -30 Q62 -30 66 -8 L66 0 L-60 0 Z" fill="#f8f9fa" stroke="#343a40" stroke-width="2"/>' +
      '<path d="M-60 -22 L46 -22" stroke="#1c4f9c" stroke-width="6"/><path d="M-60 -8 L66 -8" stroke="#fcc419" stroke-width="5"/>' +
      '<rect x="-50" y="-27" width="16" height="10" rx="2" fill="#a5d8ff"/><rect x="-26" y="-27" width="16" height="10" rx="2" fill="#a5d8ff"/><rect x="-2" y="-27" width="16" height="10" rx="2" fill="#a5d8ff"/>' +
      '<path d="M44 -27 L56 -27 Q62 -24 63 -17 L44 -17 Z" fill="#343a40"/></g>';
  }
  function crane(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><path d="M-14 0 L-8 -70 L8 -70 L14 0" fill="none" stroke="#e03131" stroke-width="5"/>' +
      '<path d="M-30 -70 L60 -70" stroke="#e03131" stroke-width="6"/><path d="M40 -70 L40 -40" stroke="#495057" stroke-width="2"/><rect x="34" y="-40" width="12" height="8" fill="#495057"/></g>';
  }
  function containers(x, y) {
    var c = ['#e8590c', '#1971c2', '#2f9e44', '#f59f00', '#ae3ec9'], s = '';
    for (var i = 0; i < 5; i++) for (var j = 0; j < 2; j++) s += '<rect x="' + (x + i * 26) + '" y="' + (y - 16 - j * 16) + '" width="24" height="14" fill="' + c[(i + j) % 5] + '" stroke="#343a40" stroke-width="1"/>';
    return s;
  }
  function ship(x, y, s) {
    s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M-50 -10 L50 -10 L38 10 L-40 10 Z" fill="#c92a2a" stroke="#343a40" stroke-width="2"/>' +
      '<rect x="-30" y="-26" width="20" height="16" fill="#1971c2"/><rect x="-8" y="-26" width="20" height="16" fill="#f59f00"/><rect x="18" y="-34" width="18" height="24" fill="#f8f9fa" stroke="#343a40"/></g>';
  }
  function parasol(x, y, c) {
    return '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 0 L0 -26" stroke="#495057" stroke-width="2"/><path d="M-18 -24 Q0 -40 18 -24 Z" fill="' + c + '"/></g>';
  }
  function paddies(x, y, cols, rows, w, h) {
    var c = ['#d8f5a2', '#c0eb75', '#ffe066', '#e9fac8', '#fcc419'], s = '';
    for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
      s += '<rect x="' + (x + i * w) + '" y="' + (y + j * h) + '" width="' + (w - 4) + '" height="' + (h - 4) + '" rx="3" fill="' + c[(i * 3 + j * 2) % c.length] + '" stroke="#e8d7a0" stroke-width="1"/>';
    }
    return s;
  }
  function sky(h, c) {
    return '<rect width="1000" height="620" fill="' + (c || '#e3f4fd') + '"/>' +
      '<g fill="#fff" opacity=".9"><ellipse cx="120" cy="40" rx="50" ry="16"/><ellipse cx="160" cy="32" rx="34" ry="14"/><ellipse cx="900" cy="50" rx="44" ry="14"/></g>';
  }

  // ---------- 이름표 ----------
  function labelWidth(name) { return name.length * 26 + 70; }
  function labels(places, prefix) {
    return places.map(function (p) {
      var w = labelWidth(p.name), x = Math.max(4, Math.min(996 - w, p.x - w / 2));
      var tx = x + (w - 44) / 2 + 4;
      return '<g class="place" data-testid="' + prefix + 'place-' + p.id + '" data-id="' + p.id + '" role="button" tabindex="0" aria-label="' + p.name + '">' +
        '<rect x="' + (x - 6) + '" y="' + (p.y - 38) + '" width="' + (w + 12) + '" height="76" fill="transparent"/>' +
        '<rect class="place-pill" x="' + x + '" y="' + (p.y - 26) + '" width="' + w + '" height="52" rx="26"/>' +
        '<text class="place-name" x="' + tx + '" y="' + (p.y + 9) + '" text-anchor="middle">' + p.name + '</text>' +
        '<circle class="place-dot" cx="' + (x + w - 24) + '" cy="' + p.y + '" r="16"/>' +
        '<text class="place-mark" data-mark="' + p.id + '" x="' + (x + w - 24) + '" y="' + (p.y + 9) + '" text-anchor="middle"></text>' +
        '</g>';
    }).join('');
  }

  // ---------- 지역 그림 ----------
  function pyeongchangScene() {
    var s = sky();
    s += mountain(160, 360, 520, 300, '#8fc98a') + mountain(480, 340, 520, 280, '#74b816') + mountain(820, 360, 560, 320, '#69a84f', true);
    s += mountain(300, 420, 440, 200, '#5fa052') + mountain(700, 440, 420, 210, '#4c9a46');
    s += '<rect y="400" width="1000" height="220" fill="#9bd27a"/>';
    // 산 위 풍력 발전기
    s += turbine(410, 160, .9) + turbine(470, 140, 1) + turbine(560, 150, .95) + turbine(620, 170, .85);
    // 목장
    s += '<ellipse cx="860" cy="200" rx="120" ry="50" fill="#b2f2bb"/><path d="M750 215 Q860 250 970 215" fill="none" stroke="#8a5a2b" stroke-width="4" stroke-dasharray="2 8"/>' +
      sheep(820, 200) + sheep(860, 215) + sheep(900, 195) + sheep(845, 182);
    // 스키장
    s += '<path d="M690 400 L770 170 L850 400 Z" fill="#f8f9fa"/><path d="M740 400 Q760 300 770 180" fill="none" stroke="#dee2e6" stroke-width="6"/>' +
      '<path d="M705 395 L765 185" stroke="#495057" stroke-width="2"/><rect x="752" y="230" width="10" height="8" fill="#e03131"/><rect x="728" y="300" width="10" height="8" fill="#e03131"/>' +
      house(780, 410, 1.1, '#5c7cfa') + house(830, 405, 1, '#5c7cfa');
    // 고랭지 밭
    s += cabbageField(70, 360, 230, 90);
    // 강
    s += '<path d="M0 470 Q200 440 360 500 T700 520 T1000 480 L1000 520 Q860 560 700 560 T360 545 T0 510 Z" fill="#74c0fc"/>';
    // 버스 터미널
    s += building(400, 370, 110, 46, '#ffe8cc') + '<text x="455" y="400" text-anchor="middle" font-size="16" font-weight="700" fill="#7a4b00">BUS</text>' + bus(540, 410);
    // 기찻길과 역
    s += rails('M0 600 Q300 575 520 600 T1000 590') + station(250, 590, '#1971c2') + trainCar(470, 598, .7);
    s += tree(330, 445) + tree(360, 455, .8) + tree(620, 470) + tree(900, 450) + tree(40, 470, .9);
    return s;
  }

  function najuScene() {
    var s = sky();
    s += mountain(90, 250, 300, 200, '#69a84f') + mountain(250, 230, 260, 140, '#8fc98a') + mountain(960, 260, 260, 170, '#69a84f');
    s += '<rect y="200" width="1000" height="420" fill="#f3e9c6"/>';
    s += paddies(250, 230, 12, 7, 56, 52);
    // 영산강
    s += '<path d="M0 200 Q250 150 470 190 T1000 170 L1000 205 Q760 210 470 225 T0 235 Z" fill="#74c0fc"/>';
    // 혁신도시
    s += building(700, 80, 34, 110, '#ced4da') + building(740, 60, 40, 130, '#a5d8ff') + building(790, 90, 34, 100, '#dee2e6') + building(830, 70, 40, 120, '#ced4da') + building(880, 100, 34, 90, '#a5d8ff');
    s += '<ellipse cx="800" cy="205" rx="70" ry="16" fill="#4dabf7"/>';
    // 비닐하우스
    s += greenhouse(690, 450) + greenhouse(770, 450) + greenhouse(850, 450) + greenhouse(730, 500) + greenhouse(810, 500);
    // 나주호
    s += mountain(760, 620, 280, 120, '#69a84f') + '<path d="M780 560 Q880 520 990 545 L990 615 Q880 620 790 605 Z" fill="#4dabf7"/><path d="M780 560 L790 605" stroke="#868e96" stroke-width="8"/>';
    // 나주역과 기찻길
    s += rails('M0 330 Q120 320 200 330 T420 360 T560 620') + station(170, 330, '#2f9e44');
    s += house(90, 380, .9) + house(130, 400, .9, '#d9480f') + house(60, 420, .9, '#1971c2');
    s += tree(40, 240) + tree(300, 590, .8) + tree(650, 600, .8);
    return s;
  }

  function busanScene() {
    var s = sky();
    s += mountain(180, 250, 460, 200, '#69a84f') + mountain(500, 230, 420, 190, '#74b816') + mountain(850, 250, 440, 200, '#69a84f');
    s += '<rect y="230" width="1000" height="160" fill="#e9ecef"/>';
    // 바다
    s += '<path d="M0 380 Q120 360 260 400 Q380 440 520 410 Q700 380 760 430 Q880 470 1000 440 L1000 620 L0 620 Z" fill="#4dabf7"/>' +
      '<path d="M40 520 q20 -8 40 0 M600 560 q20 -8 40 0 M820 560 q20 -8 40 0" stroke="#fff" stroke-width="3" fill="none"/>';
    // 아파트·건물
    s += building(280, 270, 40, 110, '#dee2e6') + building(325, 290, 36, 90, '#a5d8ff') + building(366, 260, 40, 120, '#ced4da') + building(410, 300, 34, 80, '#dee2e6');
    s += building(600, 300, 80, 70, '#ffd8a8');
    s += '<path d="M760 300 Q830 250 900 300 L900 360 L760 360 Z" fill="#adb5bd" stroke="#495057" stroke-width="2"/><path d="M780 320 L880 320" stroke="#dee2e6" stroke-width="6"/>';
    s += building(930, 290, 34, 90, '#a5d8ff');
    // 부산역
    s += rails('M0 250 Q80 245 140 250 T320 240') + station(130, 245, '#c92a2a');
    // 항구
    s += '<path d="M40 470 L240 470 L240 490 L40 490 Z" fill="#868e96"/>' + crane(90, 470) + crane(180, 470) + containers(110, 470) + ship(150, 520, .9);
    // 광안대교
    s += '<path d="M330 450 Q500 420 690 450" fill="none" stroke="#495057" stroke-width="8"/><path d="M420 450 L420 380 M600 450 L600 380" stroke="#495057" stroke-width="6"/>' +
      '<path d="M330 448 Q420 380 510 440 Q600 380 690 448" fill="none" stroke="#adb5bd" stroke-width="3"/>';
    // 해수욕장
    s += '<path d="M700 420 Q820 460 1000 430 L1000 470 Q850 500 720 450 Z" fill="#ffe8a3"/>' + parasol(780, 460, '#f03e3e') + parasol(840, 470, '#fab005') + parasol(900, 462, '#4c6ef5');
    s += ship(560, 520, .7);
    return s;
  }

  var SCENES = { pyeongchang: pyeongchangScene, naju: najuScene, busan: busanScene };

  function regionMap(region) {
    return '<svg viewBox="0 0 1000 620" role="group" aria-label="' + region.name + ' 그림 지도">' + SCENES[region.id]() + labels(region.places, '') + '</svg>';
  }
  function regionScene(id, label) {
    return '<svg viewBox="0 0 1000 620" role="img" aria-label="' + (label || '') + '">' + SCENES[id]() + '</svg>';
  }

  // ---------- 우리나라 지도 ----------
  function proj(lon, lat) { return [r1((lon - 125.6) * 105), r1((38.8 - lat) * 120)]; }
  var OUTLINE = [[126.1, 37.75], [126.7, 37.95], [127.1, 38.3], [127.8, 38.3], [128.35, 38.6], [128.6, 38.2], [128.9, 37.8], [129.1, 37.5], [129.35, 37.0], [129.45, 36.4],
    [129.55, 36.0], [129.45, 35.6], [129.3, 35.35], [129.1, 35.1], [128.8, 35.05], [128.5, 34.85], [128.1, 34.9], [127.8, 34.75], [127.5, 34.6], [127.2, 34.5],
    [126.8, 34.4], [126.4, 34.35], [126.25, 34.6], [126.4, 35.0], [126.45, 35.4], [126.6, 35.9], [126.7, 36.1], [126.5, 36.4], [126.15, 36.7], [126.5, 36.9],
    [126.8, 37.0], [126.65, 37.3], [126.6, 37.5]];
  var PINS = { pyeongchang: [128.4, 37.37], naju: [126.71, 35.02], busan: [129.07, 35.18], seoul: [126.98, 37.57], taean: [126.3, 36.75] };

  function koreaMap(regions, seen) {
    var d = OUTLINE.map(function (p, i) { var q = proj(p[0], p[1]); return (i ? 'L' : 'M') + q[0] + ' ' + q[1]; }).join(' ') + ' Z';
    var jeju = proj(126.55, 33.38);
    var pc = proj.apply(null, PINS.pyeongchang), nj = proj.apply(null, PINS.naju), bs = proj.apply(null, PINS.busan), se = proj.apply(null, PINS.seoul);
    var route = 'M' + pc[0] + ' ' + pc[1] + ' Q' + (pc[0] - 260) + ' ' + (pc[1] + 120) + ' ' + nj[0] + ' ' + nj[1] + ' Q' + ((nj[0] + bs[0]) / 2) + ' ' + (nj[1] + 30) + ' ' + bs[0] + ' ' + bs[1];
    var pins = regions.map(function (r) {
      var p = proj.apply(null, PINS[r.id]), on = seen.indexOf(r.id) >= 0;
      return '<g class="pin' + (on ? ' is-seen' : '') + '" data-testid="pin-' + r.id + '" data-id="' + r.id + '" role="button" tabindex="0" aria-label="' + r.name + '">' +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="38" fill="transparent"/>' +
        '<path d="M' + p[0] + ' ' + p[1] + ' l-16 -26 a19 19 0 1 1 32 0 Z" class="pin-body"/>' +
        '<circle cx="' + p[0] + '" cy="' + (p[1] - 36) + '" r="8" fill="#fff"/>' +
        '<text x="' + p[0] + '" y="' + (p[1] - 58) + '" text-anchor="middle" class="pin-name">' + r.name.replace('광역시', '') + '</text></g>';
    }).join('');
    return '<svg viewBox="0 0 430 700" role="group" aria-label="우리나라 지도와 기차 여행 길">' +
      '<rect width="430" height="700" fill="#e7f5ff"/>' +
      '<text x="380" y="300" font-size="20" fill="#4dabf7" text-anchor="middle">동해</text><text x="40" y="380" font-size="20" fill="#4dabf7" text-anchor="middle">황해</text><text x="230" y="610" font-size="20" fill="#4dabf7" text-anchor="middle">남해</text>' +
      '<path d="' + d + '" fill="#fff3bf" stroke="#d9a400" stroke-width="3" stroke-linejoin="round"/>' +
      '<ellipse cx="' + jeju[0] + '" cy="' + jeju[1] + '" rx="42" ry="20" fill="#fff3bf" stroke="#d9a400" stroke-width="3"/>' +
      '<circle cx="' + se[0] + '" cy="' + se[1] + '" r="6" fill="#495057"/><text x="' + (se[0] + 10) + '" y="' + (se[1] + 6) + '" font-size="18" fill="#495057">서울</text>' +
      '<path d="' + route + '" fill="none" stroke="#e64980" stroke-width="5" stroke-dasharray="10 8" class="route"/>' +
      pins + '<text x="420" y="690" font-size="14" fill="#868e96" text-anchor="end">간단히 나타낸 지도예요.</text></svg>';
  }

  // ---------- 기후 그래프 ----------
  function climateChart(c, other, otherName) {
    var W = 760, H = 420, L = 64, R = 64, T = 30, B = 50, pw = W - L - R, ph = H - T - B;
    var all = c.tmin.concat(c.tmax).concat(other ? other.tmin.concat(other.tmax) : []);
    var tMin = Math.floor(Math.min.apply(null, all) / 5) * 5, tMax = Math.ceil(Math.max.apply(null, all) / 5) * 5;
    if (tMin > 0) tMin = 0;
    var rMax = window.Logic.niceMax(Math.max.apply(null, c.rain.concat(other ? other.rain : [])), 50);
    var bw = pw / 12;
    var ty = function (t) { return r1(T + ph - (t - tMin) / (tMax - tMin) * ph); };
    var ry = function (v) { return r1(T + ph - v / rMax * ph); };
    var cx = function (i) { return r1(L + bw * i + bw / 2); };
    var s = '<rect width="' + W + '" height="' + H + '" fill="#fff"/>';
    for (var t = tMin; t <= tMax; t += 5) {
      s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + ty(t) + '" y2="' + ty(t) + '" stroke="' + (t === 0 ? '#495057' : '#e9ecef') + '" stroke-width="' + (t === 0 ? 2 : 1) + '"/>' +
        '<text x="' + (L - 8) + '" y="' + (ty(t) + 5) + '" text-anchor="end" class="axis' + (t === 0 ? ' axis-zero' : '') + '">' + t + '</text>';
    }
    for (var v = 0; v <= rMax; v += 50) s += '<text x="' + (W - R + 8) + '" y="' + (ry(v) + 5) + '" class="axis">' + v + '</text>';
    s += '<text x="' + (L - 8) + '" y="18" text-anchor="end" class="axis">(℃)</text><text x="' + (W - R + 8) + '" y="18" class="axis">(mm)</text>';
    c.rain.forEach(function (v, i) {
      s += '<rect x="' + r1(L + bw * i + bw * .18) + '" y="' + ry(v) + '" width="' + r1(bw * .64) + '" height="' + r1(T + ph - ry(v)) + '" rx="3" fill="#74a9e0"><title>' + (i + 1) + '월 강수량 ' + v + 'mm</title></rect>' +
        '<text x="' + cx(i) + '" y="' + (H - B + 24) + '" text-anchor="middle" class="axis">' + (i + 1) + '월</text>';
    });
    function line(vals, color, cls, dash) {
      var d = vals.map(function (t, i) { return (i ? 'L' : 'M') + cx(i) + ' ' + ty(t); }).join(' ');
      var dots = vals.map(function (t, i) { return '<circle cx="' + cx(i) + '" cy="' + ty(t) + '" r="' + (dash ? 3 : 4.5) + '" fill="' + color + '"><title>' + (i + 1) + '월 ' + t + '℃</title></circle>'; }).join('');
      return '<g class="' + cls + '"><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + (dash ? 3 : 3.5) + '"' + (dash ? ' stroke-dasharray="8 6"' : '') + '/>' + dots + '</g>';
    }
    if (other) s += line(other.tavg, '#868e96', 'line-other', true);
    s += line(c.tmax, '#e03131', 'line-max') + line(c.tavg, '#2f9e44', 'line-avg') + line(c.tmin, '#1c7ed6', 'line-min');
    var legend = [['#1c7ed6', '최저 기온'], ['#2f9e44', '평균 기온'], ['#e03131', '최고 기온']];
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + c.station + ' 월별 기온과 강수량 그래프">' + s + '</svg>' +
      '<ul class="chart-legend"><li><span class="lg-bar"></span>강수량</li>' + legend.map(function (l) {
        return '<li><span class="lg-line" style="background:' + l[0] + '"></span>' + l[1] + '</li>';
      }).join('') + (other ? '<li><span class="lg-line lg-dash"></span>' + otherName + ' 평균 기온</li>' : '') + '</ul>';
  }

  // ---------- 눈 온 날 수 막대그래프 ----------
  function snowChart(years, vals, title, max, step) {
    var W = 420, H = 280, L = 44, T = 40, B = 40, R = 12, pw = W - L - R, ph = H - T - B, bw = pw / years.length;
    var y = function (v) { return r1(T + ph - v / max * ph); };
    var s = '<rect width="' + W + '" height="' + H + '" fill="#fff"/><text x="' + (W / 2) + '" y="24" text-anchor="middle" class="chart-title">' + title + '</text>';
    for (var v = 0; v <= max; v += step) s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e9ecef"/><text x="' + (L - 6) + '" y="' + (y(v) + 5) + '" text-anchor="end" class="axis">' + v + '</text>';
    years.forEach(function (yr, i) {
      var val = vals[i];
      s += '<rect x="' + r1(L + bw * i + bw * .15) + '" y="' + y(val) + '" width="' + r1(bw * .7) + '" height="' + r1(T + ph - y(val)) + '" fill="#8fd3f8"/>' +
        '<text x="' + r1(L + bw * i + bw / 2) + '" y="' + (H - B + 22) + '" text-anchor="middle" class="axis">' + yr + '</text>';
    });
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + (T + ph) + '" y2="' + (T + ph) + '" stroke="#495057" stroke-width="2"/>';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + title + '">' + s + '<text x="6" y="' + (T - 8) + '" class="axis">(일)</text></svg>';
  }

  // ---------- 부산과 태안 ----------
  function busanCoast() {
    return '<svg viewBox="0 0 480 280" role="img" aria-label="높은 건물이 늘어선 부산 바닷가 그림">' +
      '<rect width="480" height="280" fill="#d0ebff"/>' + mountain(380, 170, 260, 90, '#69a84f') +
      building(150, 60, 40, 110, '#ced4da') + building(195, 40, 44, 130, '#a5d8ff') + building(244, 70, 38, 100, '#dee2e6') + building(287, 50, 42, 120, '#ced4da') + building(334, 80, 36, 90, '#a5d8ff') +
      '<path d="M0 170 L480 170 L480 200 Q300 230 0 210 Z" fill="#ffe8a3"/>' + parasol(230, 205, '#f03e3e') + parasol(290, 200, '#fab005') +
      '<path d="M0 210 Q300 232 480 200 L480 280 L0 280 Z" fill="#339af0"/>' + crane(60, 200) + ship(120, 250, .8) + '</svg>';
  }
  function taeanCoast() {
    return '<svg viewBox="0 0 480 280" role="img" aria-label="넓은 갯벌과 작은 항구가 있는 태안 바닷가 그림">' +
      '<rect width="480" height="280" fill="#d0ebff"/>' + mountain(120, 130, 260, 60, '#5fa052') +
      '<rect y="120" width="480" height="40" fill="#8ce99a"/>' + tree(60, 130, .8, '#2b8a3e') + tree(90, 135, .9, '#2b8a3e') + tree(130, 130, .8, '#2b8a3e') + tree(170, 136, .9, '#2b8a3e') +
      house(260, 150, .7) + house(300, 152, .7, '#1971c2') +
      '<path d="M0 160 L480 160 L480 230 Q260 250 0 230 Z" fill="#c9a979"/><path d="M40 200 q30 -8 60 0 M180 215 q30 -8 60 0 M320 205 q30 -8 60 0" stroke="#a6885a" stroke-width="3" fill="none"/>' +
      '<path d="M0 230 Q260 250 480 230 L480 280 L0 280 Z" fill="#4dabf7"/>' +
      '<path d="M380 170 L440 170 L440 250" fill="none" stroke="#adb5bd" stroke-width="10"/>' +
      '<g transform="translate(410 255) scale(.5)"><path d="M-40 -8 L40 -8 L30 8 L-30 8 Z" fill="#fff" stroke="#343a40" stroke-width="3"/><path d="M0 -8 L0 -40 L20 -12 Z" fill="#fab005"/></g></svg>';
  }

  // ---------- 내용 정리 작은 그림 ----------
  function mini(kind) {
    if (kind === 'mountain') {
      return '<svg viewBox="0 0 320 200" role="img" aria-label="높은 산이 있는 지역 그림"><rect width="320" height="200" fill="#e3f4fd"/>' +
        mountain(110, 170, 240, 150, '#74b816', true) + mountain(250, 170, 200, 110, '#69a84f') + turbine(250, 70, .6) + turbine(285, 80, .55) +
        '<rect y="160" width="320" height="40" fill="#9bd27a"/>' + cabbageField(20, 162, 110, 34) + sheep(200, 180) + sheep(230, 186) + '</svg>';
    }
    if (kind === 'plain') {
      return '<svg viewBox="0 0 320 200" role="img" aria-label="넓은 들이 있는 지역 그림"><rect width="320" height="200" fill="#e3f4fd"/>' +
        '<rect y="80" width="320" height="120" fill="#f3e9c6"/>' + paddies(0, 90, 7, 3, 36, 36) + building(250, 40, 30, 90, '#dee2e6') + building(284, 56, 30, 74, '#ced4da') + '</svg>';
    }
    return '<svg viewBox="0 0 320 200" role="img" aria-label="바다와 접한 지역 그림"><rect width="320" height="200" fill="#e3f4fd"/>' +
      mountain(60, 110, 160, 60, '#69a84f') + '<path d="M0 110 L140 110 Q200 130 150 150 L0 150 Z" fill="#ffe8a3"/>' + parasol(60, 140, '#f03e3e') +
      '<path d="M0 150 L150 150 Q200 130 140 110 L320 110 L320 200 L0 200 Z" fill="#4dabf7"/>' + ship(240, 160, .8) + '</svg>';
  }

  // 시작 화면 그림: 기차가 세 지역을 지나요
  function hero() {
    return '<svg viewBox="0 0 640 300" role="img" aria-label="기차가 산과 들과 바다를 지나는 그림">' +
      '<rect width="640" height="300" fill="#e3f4fd"/>' +
      mountain(110, 220, 260, 170, '#74b816', true) + mountain(220, 220, 200, 120, '#69a84f') + turbine(130, 80, .55) +
      '<rect x="0" y="200" width="640" height="100" fill="#9bd27a"/>' +
      paddies(240, 205, 6, 2, 30, 26) +
      '<path d="M460 200 Q540 190 640 196 L640 300 L460 300 Q430 250 460 200 Z" fill="#4dabf7"/>' + building(520, 120, 30, 80, '#ced4da') + building(556, 100, 34, 100, '#a5d8ff') +
      rails('M0 270 Q320 250 640 268') + '<g class="hero-train">' + trainCar(260, 262, 1.1) + trainCar(116, 262, 1.1) + '</g></svg>';
  }

  window.Art = { regionMap: regionMap, regionScene: regionScene, koreaMap: koreaMap, climateChart: climateChart, snowChart: snowChart,
    busanCoast: busanCoast, taeanCoast: taeanCoast, mini: mini, hero: hero };
})();
