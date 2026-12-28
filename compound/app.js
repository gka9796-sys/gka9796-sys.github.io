/* Compound Stack — bilingual (EN default / KO) savings calculator, built as a
   pure static Telegram Mini App. No backend, no analytics, no payments. */
(function () {
  'use strict';

  var STORE_PREFIX = 'compound.v3.';
  var MAX_MONTHS = 480;

  // ------------------------------------------------------------------ config
  var CONFIG = {
    en: {
      currency: 'USD',
      locale: 'en-US',
      initial: { min: 0, max: 100000, step: 500, def: 5000 },
      monthly: { min: 0, max: 2000, step: 50, def: 500 },
      years: { min: 1, max: 40, step: 1, def: 20 },
      rate: { min: 0, max: 15, step: 0.5, def: 7 },
      inflation: { min: 0, max: 5, step: 0.5, def: 2.5 },
      goal: 300000,
      goals: [10000, 50000, 100000, 300000, 500000, 1000000],
      presets: {
        starter: { initial: 0, monthly: 300, years: 10, rate: 6 },
        steady: { initial: 5000, monthly: 500, years: 20, rate: 7 },
        retire: { initial: 10000, monthly: 1000, years: 30, rate: 7 }
      }
    },
    ko: {
      currency: 'KRW',
      locale: 'ko-KR',
      initial: { min: 0, max: 100000000, step: 500000, def: 5000000 },
      monthly: { min: 0, max: 2000000, step: 50000, def: 500000 },
      years: { min: 1, max: 40, step: 1, def: 20 },
      rate: { min: 0, max: 15, step: 0.5, def: 7 },
      inflation: { min: 0, max: 5, step: 0.5, def: 2.5 },
      goal: 300000000,
      goals: [10000000, 50000000, 100000000, 300000000, 500000000],
      presets: {
        starter: { initial: 0, monthly: 300000, years: 10, rate: 6 },
        steady: { initial: 5000000, monthly: 500000, years: 20, rate: 7 },
        retire: { initial: 10000000, monthly: 1000000, years: 30, rate: 7 }
      }
    }
  };

  // ------------------------------------------------------------------- texts
  var STR = {
    en: {
      docTitle: 'Compound Stack — Savings Calculator',
      appTitle: 'Compound Stack',
      appSub: 'How much will regular savings grow? Move the sliders to see your principal, your gains, and when you reach your goal.',
      hello: 'Hi, {name} 👋',
      langLabel: '한국어',
      langAria: 'Switch to Korean',
      kicker: '{years}-year projection',
      chips: { principal: 'Total principal', gain: 'Gains', roi: 'Return (gains ÷ principal)' },
      goalTitle: 'Goal amount',
      goalAria: 'Choose a goal amount',
      goalLabels: null,
      goalHit0: 'Your starting amount alone already beats your {goal} goal.',
      goalNever: 'Even after 40 years you would not reach {goal}. Try raising your monthly contribution or return.',
      goalWithin: 'On track — you will pass your {goal} goal in <b>{months}</b>.',
      goalBeyond: 'In {years} you will have {fv}. Reaching {goal} takes <b>{months}</b> ({extra}).',
      extraMore: '{n} more year',
      extraMorePl: '{n} more years',
      chartTitle: 'Growth year by year',
      legend: { principal: 'Principal', gain: 'Gains', real: "In today's money" },
      chartNote: 'Each bar is principal (bottom) and gains (top) at the end of that year. The vertical axis is shortened to K / M.',
      chartAria: 'Bar chart of principal and gains building up each year. After {years}: {amount}.',
      goalLine: 'Goal {goal}',
      yearTick: '{y}y',
      controlsAria: 'Assumptions',
      labels: { initial: 'Starting amount', monthly: 'Monthly contribution', years: 'Time horizon', rate: 'Annual return', inflation: 'Inflation adjustment' },
      ticks: { initial: ['$0', '$100K'], monthly: ['$0', '$2K'], years: ['1 yr', '40 yrs'], rate: ['0%', '15%'], inflation: ['0%', '5%'] },
      inflationAria: 'Annual inflation rate',
      stateOn: 'On',
      stateOff: 'Off',
      presetTitle: 'Start with a quick example',
      presets: {
        starter: ['First paycheck', '$300/mo · 10 yrs'],
        steady: ['Steady saver', '$500/mo · 20 yrs'],
        retire: ['Retirement prep', '$1,000/mo · 30 yrs']
      },
      realOn: "With inflation at {rate} a year, that's about {value} in today's money.",
      realOff: "Inflation adjustment is off. Turn it on to also see today's value.",
      disclaimer: "<b>For illustration only.</b> Assumes contributions at month end and a constant annual return. Taxes and fees are not included; the inflation switch only shows today's-money equivalent. Not investment advice — actual returns will vary.",
      privacy: 'Privacy Policy',
      reset: 'Reset saved inputs',
      share: 'Share',
      shareText: 'Compound Stack — see how regular savings grow',
      toastOn: 'Inflation adjustment on.',
      toastOff: 'Inflation adjustment off.',
      toastReset: 'Saved inputs cleared.',
      toastCopied: 'Link copied.'
    },
    ko: {
      docTitle: '복리 쌓기 — 적립식 모의계산기',
      appTitle: '복리 쌓기',
      appSub: '매달 얼마를 얼마나 넣으면 얼마가 될까요? 슬라이더를 움직이면 원금과 수익, 목표 도달 시점을 바로 보여 줘요.',
      hello: '안녕하세요, {name}님 👋',
      langLabel: 'English',
      langAria: 'Switch to English',
      kicker: '{years}년 뒤 예상 금액',
      chips: { principal: '총 원금', gain: '수익', roi: '수익률 (수익 ÷ 원금)' },
      goalTitle: '목표 금액',
      goalAria: '목표 금액 선택',
      goalLabels: ['1천만', '5천만', '1억', '3억', '5억'],
      goalHit0: '지금 초기 투자금만으로도 목표 {goal}을 이미 넘어요.',
      goalNever: '40년을 넣어도 목표 {goal}에는 닿지 않아요. 적립금이나 수익률을 올려 보세요.',
      goalWithin: '기간 안에 목표 {goal} 달성 — <b>{months}</b>에 넘어요.',
      goalBeyond: '{years}이면 {fv}. 목표 {goal}까지는 <b>{months}</b> ({extra}) 필요해요.',
      extraMore: '{n}년 더',
      extraMorePl: '{n}년 더',
      chartTitle: '해마다 쌓이는 돈',
      legend: { principal: '원금', gain: '수익', real: '실질 가치' },
      chartNote: '막대는 해마다 그 해 말 기준 원금(아래)과 수익(위)이에요. 종축은 원 단위가 아니라 억·만 원으로 줄여 표시해요.',
      chartAria: '해마다 원금과 수익이 쌓이는 막대그래프. {years} 뒤 {amount}',
      goalLine: '목표 {goal}',
      yearTick: '{y}년',
      controlsAria: '계산 조건',
      labels: { initial: '초기 투자금', monthly: '매달 적립금', years: '투자 기간', rate: '연 수익률', inflation: '물가상승률 반영' },
      ticks: { initial: ['0원', '1억 원'], monthly: ['0원', '200만 원'], years: ['1년', '40년'], rate: ['0%', '15%'], inflation: ['0%', '5%'] },
      inflationAria: '연 물가상승률',
      stateOn: '켜짐',
      stateOff: '꺼짐',
      presetTitle: '빠른 예시로 시작하기',
      presets: {
        starter: ['사회초년생', '월 30만 · 10년'],
        steady: ['차곡차곡', '월 50만 · 20년'],
        retire: ['은퇴 준비', '월 100만 · 30년']
      },
      realOn: '물가 {rate}씩 오른다고 보면, 오늘 가치로는 {value}',
      realOff: '물가상승률 반영이 꺼져 있어요. 켜면 오늘 가치로 얼마인지도 보여 줘요.',
      disclaimer: '<b>참고용 모의 계산이에요.</b> 매달 말에 적립하고 수익률이 매년 똑같다고 가정했어요. 세금과 수수료, 물가 변동은 넣지 않았고, 종목 추천이나 투자 조언이 아니에요. 실제 수익률은 달라질 수 있어요.',
      privacy: '개인정보 처리방침',
      reset: '저장된 값 초기화',
      share: '공유',
      shareText: '복리 쌓기 — 적립식 모의계산기',
      toastOn: '물가상승률을 반영했어요.',
      toastOff: '물가상승률 반영을 껐어요.',
      toastReset: '저장된 값을 초기화했어요.',
      toastCopied: '링크를 복사했어요.'
    }
  };

  // ------------------------------------------------------------------ element
  function $(id) { return document.getElementById(id); }
  var els = {
    hello: $('hello'), appTitle: $('appTitle'), langBtn: $('langBtn'), appSub: $('appSub'),
    heroKicker: $('heroKicker'), finalAmount: $('finalAmount'), realLine: $('realLine'),
    chipPrincipalLabel: $('chipPrincipalLabel'), chipGainLabel: $('chipGainLabel'), chipRoiLabel: $('chipRoiLabel'),
    totalPrincipal: $('totalPrincipal'), totalGain: $('totalGain'), totalRoi: $('totalRoi'),
    goalTitle: $('goalTitle'), goalChips: $('goalChips'), goalFill: $('goalFill'), goalText: $('goalText'),
    chartTitle: $('chartTitle'), legendPrincipal: $('legendPrincipal'), legendGain: $('legendGain'),
    legendReal: $('legendReal'), legendRealText: $('legendRealText'), chart: $('chart'), chartNote: $('chartNote'),
    controls: $('controls'),
    labelInitial: $('labelInitial'), initialOut: $('initialOut'), initial: $('initial'), tickInitialMin: $('tickInitialMin'), tickInitialMax: $('tickInitialMax'),
    labelMonthly: $('labelMonthly'), monthlyOut: $('monthlyOut'), monthly: $('monthly'), tickMonthlyMin: $('tickMonthlyMin'), tickMonthlyMax: $('tickMonthlyMax'),
    labelYears: $('labelYears'), yearsOut: $('yearsOut'), years: $('years'), tickYearsMin: $('tickYearsMin'), tickYearsMax: $('tickYearsMax'),
    labelRate: $('labelRate'), rateOut: $('rateOut'), rate: $('rate'), tickRateMin: $('tickRateMin'), tickRateMax: $('tickRateMax'),
    labelInflation: $('labelInflation'), inflCtrl: $('inflCtrl'), inflToggle: $('inflToggle'), inflState: $('inflState'), inflation: $('inflation'),
    tickInflMin: $('tickInflMin'), tickInflMax: $('tickInflMax'),
    presetTitle: $('presetTitle'),
    presetStarterName: $('presetStarterName'), presetStarterSub: $('presetStarterSub'),
    presetSteadyName: $('presetSteadyName'), presetSteadySub: $('presetSteadySub'),
    presetRetireName: $('presetRetireName'), presetRetireSub: $('presetRetireSub'),
    disclaimer: $('disclaimer'), privacyLink: $('privacyLink'), resetBtn: $('resetBtn'), shareBtn: $('shareBtn'),
    toast: $('toast')
  };
  var presetBtns = Array.prototype.slice.call(document.querySelectorAll('.preset'));
  var goalChipEls = [];

  // -------------------------------------------------------------------- state
  var state = { lang: 'en', initial: 0, monthly: 0, years: 0, rate: 0, inflationOn: true, inflation: 0, goal: 0 };
  var lastResult = null;

  function curCfg() { return CONFIG[state.lang]; }
  function T() { return STR[state.lang]; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function readNum(key, fb) {
    try { var raw = localStorage.getItem(key); if (raw == null || raw === '') return fb; var v = Number(raw); return isFinite(v) ? v : fb; } catch (e) { return fb; }
  }
  function writeStore(key, val) { try { localStorage.setItem(key, String(val)); } catch (e) {} }
  function storeKey(field) { return STORE_PREFIX + state.lang + '.' + field; }
  function save(field, val) { writeStore(storeKey(field), val); }

  function loadLang() {
    try { var l = localStorage.getItem(STORE_PREFIX + 'lang'); return (l === 'ko' || l === 'en') ? l : 'en'; } catch (e) { return 'en'; }
  }
  function loadStateForLang() {
    var cfg = curCfg();
    state.initial = clamp(readNum(storeKey('initial'), cfg.initial.def), cfg.initial.min, cfg.initial.max);
    state.monthly = clamp(readNum(storeKey('monthly'), cfg.monthly.def), cfg.monthly.min, cfg.monthly.max);
    state.years = clamp(Math.round(readNum(storeKey('years'), cfg.years.def)), cfg.years.min, cfg.years.max);
    state.rate = clamp(readNum(storeKey('rate'), cfg.rate.def), cfg.rate.min, cfg.rate.max);
    state.inflation = clamp(readNum(storeKey('inflation'), cfg.inflation.def), cfg.inflation.min, cfg.inflation.max);
    var on = null; try { on = localStorage.getItem(storeKey('inflationOn')); } catch (e) {}
    state.inflationOn = on == null ? true : on !== 'off';
    var g = readNum(storeKey('goal'), cfg.goal);
    state.goal = g >= cfg.goals[0] ? g : cfg.goal;
  }

  // --------------------------------------------------------------- formatting
  var nfMoney = {};
  function moneyIntEn(v) {
    if (!nfMoney.en) nfMoney.en = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0, minimumFractionDigits: 0 });
    return nfMoney.en.format(Math.round(v));
  }
  function moneyCompactEn(v) {
    if (!nfMoney.enShort) nfMoney.enShort = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 });
    return nfMoney.enShort.format(v);
  }
  function fmtWonKo(v) {
    v = Math.round(v / 10000) * 10000; // round to 만 원
    if (v < 0) v = 0;
    if (v >= 100000000) {
      var eok = Math.floor(v / 100000000);
      var man = Math.round((v % 100000000) / 10000);
      if (man === 0) return eok + '억 원';
      return eok + '억 ' + man.toLocaleString('en-US') + '만 원';
    }
    if (v >= 10000) return Math.round(v / 10000).toLocaleString('en-US') + '만 원';
    return Math.round(v).toLocaleString('en-US') + '원';
  }
  function fmtShortKo(v) {
    if (v >= 100000000) { var e = v / 100000000; return (Math.round(e * 10) / 10).toString().replace(/\.0$/, '') + '억'; }
    if (v >= 10000) return Math.round(v / 10000).toLocaleString('en-US') + '만';
    return Math.round(v).toLocaleString('en-US');
  }
  function fmtMoney(v) { return state.lang === 'ko' ? fmtWonKo(v) : moneyIntEn(v); }
  function fmtShort(v) {
    if (state.lang === 'ko') return fmtShortKo(v);
    if (!(v > 0)) return '$0';
    return moneyCompactEn(v);
  }
  function fmtSlider(v) {
    if (state.lang === 'ko') {
      if (v >= 100000000) return (v / 100000000) + '억 원';
      if (v >= 10000) return (v / 10000) + '만 원';
      return v + '원';
    }
    return moneyIntEn(v);
  }
  function fmtPct(p) { return (Math.round(p * 10) / 10).toFixed(1) + '%'; }
  function fmtMonths(k) {
    var y = Math.floor(k / 12), m = k % 12;
    if (state.lang === 'ko') {
      if (y && m) return y + '년 ' + m + '개월';
      if (y) return y + '년';
      return m + '개월';
    }
    var parts = [];
    if (y) parts.push(y + (y === 1 ? ' year' : ' years'));
    if (m) parts.push(m + (m === 1 ? ' month' : ' months'));
    return parts.join(' ');
  }
  function fmtYears(y) { return state.lang === 'ko' ? (y + '년') : (y + (y === 1 ? ' year' : ' years')); }
  function fmtRate(r) { return state.lang === 'ko' ? ('연 ' + r.toFixed(1) + '%') : (r.toFixed(1) + '% / yr'); }
  function fill(tpl, vars) {
    return tpl.replace(/\{(\w+)\}/g, function (m, k) { return (vars && vars[k] !== undefined) ? String(vars[k]) : m; });
  }

  // --------------------------------------------------------------------- math
  function fvAt(P, M, r, n, withContrib) {
    var f = Math.pow(1 + r, n);
    var a = P * f;
    if (withContrib) a += r > 0 ? M * (f - 1) / r : M * n;
    return a;
  }
  function monthsToGoal(P, M, r, goal) {
    if (P >= goal) return 0;
    if (M <= 0 && r <= 0) return null;
    for (var k = 1; k <= MAX_MONTHS; k++) {
      if (fvAt(P, M, r, k, true) >= goal) return k;
    }
    return null;
  }

  function compute() {
    var P = state.initial, M = state.monthly, years = state.years, rate = state.rate, infl = state.inflation, inflOn = state.inflationOn;
    var n = years * 12, r = rate / 100 / 12;
    var fv = fvAt(P, M, r, n, true);
    var principal = P + M * n;
    var gain = fv - principal;
    var roi = principal > 0 ? (gain / principal) * 100 : 0;
    var inflationFactor = Math.pow(1 + infl / 100, years);
    var real = inflOn ? fv / inflationFactor : null;
    var hit = monthsToGoal(P, M, r, state.goal);

    var series = [];
    for (var y = 1; y <= years; y++) {
      var k = y * 12;
      var fvY = fvAt(P, M, r, k, true);
      var prY = P + M * k;
      series.push({ year: y, fv: fvY, principal: prY, gain: Math.max(0, fvY - prY), real: inflOn ? fvY / Math.pow(1 + infl / 100, y) : null });
    }
    return { fv: fv, principal: principal, gain: gain, roi: roi, real: real, hit: hit, series: series, n: n, rate: rate, years: years, infl: infl, inflOn: inflOn, goal: state.goal, monthly: M, initial: P };
  }

  // -------------------------------------------------------------------- chart
  function niceMax(v) {
    if (!(v > 0)) return 10000;
    var exp = Math.pow(10, Math.floor(Math.log10(v)));
    var f = v / exp;
    var steps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    var nf = 10;
    for (var i = 0; i < steps.length; i++) { if (steps[i] >= f) { nf = steps[i]; break; } }
    return nf * exp;
  }

  function renderChart(res) {
    var t = T();
    var W = 340, H = 214, L = 50, R = 8, Tp = 10, B = 28;
    var pw = W - L - R, ph = H - Tp - B;
    var s = res.series;
    var n = s.length;
    var yMax = niceMax(Math.max(res.fv, res.goal <= res.fv * 1.6 ? res.goal : 0) * 1.04);
    var svg = [];
    svg.push('<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + fill(t.chartAria, { years: fmtYears(res.years), amount: fmtMoney(res.fv) }).replace(/"/g, '&quot;') + '">');

    // grid + y labels
    var ticks = 4;
    for (var k = 0; k <= ticks; k++) {
      var val = yMax * k / ticks;
      var yy = Tp + ph - (val / yMax) * ph;
      svg.push('<line x1="' + L + '" y1="' + yy.toFixed(1) + '" x2="' + (W - R) + '" y2="' + yy.toFixed(1) + '" stroke="var(--gridline)" stroke-width="1"/>');
      svg.push('<text x="' + (L - 6) + '" y="' + (yy + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="var(--quiet)">' + (k === 0 ? '0' : fmtShort(val)) + '</text>');
    }

    // bars
    var slot = pw / n;
    var bw = Math.min(22, Math.max(2.5, slot * 0.62));
    for (var i = 0; i < n; i++) {
      var d = s[i];
      var cx = L + slot * (i + 0.5);
      var pH = (d.principal / yMax) * ph;
      var gH = (d.gain / yMax) * ph;
      var baseY = Tp + ph;
      svg.push('<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + (baseY - pH).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(0, pH).toFixed(1) + '" fill="var(--accent)" rx="' + Math.min(2, bw / 3).toFixed(1) + '"/>');
      if (gH > 0.4) svg.push('<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + (baseY - pH - gH).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + gH.toFixed(1) + '" fill="var(--gain)" rx="' + Math.min(2, bw / 3).toFixed(1) + '"/>');
    }

    // goal line
    if (res.goal > 0 && res.goal <= yMax) {
      var gy = Tp + ph - (res.goal / yMax) * ph;
      svg.push('<line x1="' + L + '" y1="' + gy.toFixed(1) + '" x2="' + (W - R) + '" y2="' + gy.toFixed(1) + '" stroke="var(--goal)" stroke-width="1.4" stroke-dasharray="5 4"/>');
      svg.push('<text x="' + (L + 4) + '" y="' + (gy - 4).toFixed(1) + '" text-anchor="start" font-size="10" font-weight="700" fill="var(--goal)">' + fill(t.goalLine, { goal: fmtShort(res.goal) }) + '</text>');
    }

    // real value line
    if (res.inflOn) {
      var pts = [];
      for (var j = 0; j < n; j++) {
        var rv = s[j].real;
        var rx = L + slot * (j + 0.5);
        var ry = Tp + ph - Math.min(1, rv / yMax) * ph;
        pts.push(rx.toFixed(1) + ',' + ry.toFixed(1));
      }
      svg.push('<polyline points="' + pts.join(' ') + '" fill="none" stroke="var(--real)" stroke-width="2" stroke-dasharray="4 3" stroke-linejoin="round" stroke-linecap="round"/>');
      if (n <= 24) {
        for (var k2 = 0; k2 < n; k2++) {
          var rx2 = L + slot * (k2 + 0.5);
          var ry2 = Tp + ph - Math.min(1, s[k2].real / yMax) * ph;
          svg.push('<circle cx="' + rx2.toFixed(1) + '" cy="' + ry2.toFixed(1) + '" r="2" fill="var(--card)" stroke="var(--real)" stroke-width="1.4"/>');
        }
      }
    }

    // x labels: first, middle, last (avoid crowding)
    var labelIdx = [];
    if (n <= 3) { for (var a = 0; a < n; a++) labelIdx.push(a); }
    else { labelIdx = [0, Math.floor((n - 1) / 2), n - 1]; }
    labelIdx.forEach(function (idx) {
      var lx = L + slot * (idx + 0.5);
      svg.push('<text x="' + lx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10.5" fill="var(--quiet)">' + fill(t.yearTick, { y: s[idx].year }) + '</text>');
    });
    // x axis baseline
    svg.push('<line x1="' + L + '" y1="' + (Tp + ph) + '" x2="' + (W - R) + '" y2="' + (Tp + ph) + '" stroke="var(--line)" stroke-width="1"/>');
    svg.push('</svg>');
    els.chart.innerHTML = svg.join('');
  }

  // ------------------------------------------------------------------- render
  function render(updateSliderValues) {
    var t = T();
    if (updateSliderValues) {
      els.initial.value = state.initial; els.monthly.value = state.monthly; els.years.value = state.years;
      els.rate.value = state.rate; els.inflation.value = state.inflation;
    }
    els.initialOut.textContent = fmtSlider(state.initial);
    els.monthlyOut.textContent = fmtSlider(state.monthly);
    els.yearsOut.textContent = fmtYears(state.years);
    els.rateOut.textContent = fmtRate(state.rate);
    els.inflState.textContent = state.inflationOn ? t.stateOn : t.stateOff;
    els.inflToggle.setAttribute('aria-checked', state.inflationOn ? 'true' : 'false');
    els.inflation.disabled = !state.inflationOn;
    els.inflCtrl.classList.toggle('dim', !state.inflationOn);
    els.legendReal.style.opacity = state.inflationOn ? '1' : '.4';

    var res = compute();
    lastResult = res;

    els.heroKicker.textContent = fill(t.kicker, { years: state.years });
    els.finalAmount.textContent = fmtMoney(res.fv);
    if (state.inflationOn) {
      els.realLine.textContent = fill(t.realOn, { rate: state.inflation.toFixed(1) + '%', value: fmtMoney(res.real) });
    } else {
      els.realLine.textContent = t.realOff;
    }
    els.totalPrincipal.textContent = fmtMoney(res.principal);
    els.totalGain.textContent = (res.gain >= 0 ? '+' : '') + fmtMoney(res.gain);
    els.totalRoi.textContent = (res.roi >= 0 ? '+' : '') + fmtPct(res.roi);

    // goal
    goalChipEls.forEach(function (c) { c.setAttribute('aria-pressed', Number(c.getAttribute('data-goal')) === state.goal ? 'true' : 'false'); });
    var fillPct = Math.max(0, Math.min(100, (res.fv / state.goal) * 100));
    els.goalFill.style.width = fillPct.toFixed(1) + '%';
    var goalLabel = fmtMoney(state.goal);
    var txt;
    if (res.hit === 0) {
      txt = fill(t.goalHit0, { goal: goalLabel });
    } else if (res.hit == null) {
      txt = fill(t.goalNever, { goal: goalLabel });
    } else if (res.hit <= res.n) {
      txt = fill(t.goalWithin, { goal: goalLabel, months: fmtMonths(res.hit) });
    } else {
      var extraY = Math.ceil(res.hit / 12) - state.years;
      var extra = extraY === 1 ? fill(t.extraMore, { n: extraY }) : fill(t.extraMorePl, { n: extraY });
      txt = fill(t.goalBeyond, { years: fmtYears(state.years), fv: fmtMoney(res.fv), goal: goalLabel, months: fmtMonths(res.hit), extra: extra });
    }
    els.goalText.innerHTML = txt;

    renderChart(res);
  }

  // ------------------------------------------------------------ static texts
  function setRangeBounds() {
    var cfg = curCfg();
    ['initial', 'monthly', 'years', 'rate', 'inflation'].forEach(function (f) {
      els[f].min = cfg[f].min; els[f].max = cfg[f].max; els[f].step = cfg[f].step;
    });
  }

  function applyStaticTexts() {
    var t = T();
    document.documentElement.lang = state.lang;
    document.title = t.docTitle;
    els.appTitle.textContent = t.appTitle;
    els.appSub.textContent = t.appSub;
    els.langBtn.textContent = t.langLabel;
    els.langBtn.setAttribute('aria-label', t.langAria);
    els.chipPrincipalLabel.textContent = t.chips.principal;
    els.chipGainLabel.textContent = t.chips.gain;
    els.chipRoiLabel.textContent = t.chips.roi;
    els.goalTitle.textContent = t.goalTitle;
    els.goalChips.setAttribute('aria-label', t.goalAria);
    els.chartTitle.textContent = t.chartTitle;
    els.legendPrincipal.textContent = t.legend.principal;
    els.legendGain.textContent = t.legend.gain;
    els.legendRealText.textContent = t.legend.real;
    els.chartNote.textContent = t.chartNote;
    els.controls.setAttribute('aria-label', t.controlsAria);
    els.labelInitial.textContent = t.labels.initial;
    els.labelMonthly.textContent = t.labels.monthly;
    els.labelYears.textContent = t.labels.years;
    els.labelRate.textContent = t.labels.rate;
    els.labelInflation.textContent = t.labels.inflation;
    els.inflation.setAttribute('aria-label', t.inflationAria);
    els.tickInitialMin.textContent = t.ticks.initial[0]; els.tickInitialMax.textContent = t.ticks.initial[1];
    els.tickMonthlyMin.textContent = t.ticks.monthly[0]; els.tickMonthlyMax.textContent = t.ticks.monthly[1];
    els.tickYearsMin.textContent = t.ticks.years[0]; els.tickYearsMax.textContent = t.ticks.years[1];
    els.tickRateMin.textContent = t.ticks.rate[0]; els.tickRateMax.textContent = t.ticks.rate[1];
    els.tickInflMin.textContent = t.ticks.inflation[0]; els.tickInflMax.textContent = t.ticks.inflation[1];
    els.presetTitle.textContent = t.presetTitle;
    els.presetStarterName.textContent = t.presets.starter[0]; els.presetStarterSub.textContent = t.presets.starter[1];
    els.presetSteadyName.textContent = t.presets.steady[0]; els.presetSteadySub.textContent = t.presets.steady[1];
    els.presetRetireName.textContent = t.presets.retire[0]; els.presetRetireSub.textContent = t.presets.retire[1];
    els.disclaimer.innerHTML = t.disclaimer;
    els.privacyLink.textContent = t.privacy;
    els.resetBtn.textContent = t.reset;
    els.shareBtn.textContent = t.share;
    setRangeBounds();
    renderGreeting();
  }

  function buildGoalChips() {
    var goals = curCfg().goals;
    var labels = T().goalLabels;
    els.goalChips.innerHTML = '';
    goalChipEls = [];
    goals.forEach(function (g, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'goal-chip'; b.setAttribute('data-goal', String(g));
      b.textContent = (labels && labels[i]) ? labels[i] : fmtShort(g);
      b.addEventListener('click', function () {
        state.goal = g; save('goal', g); render(false); haptic('select');
      });
      els.goalChips.appendChild(b);
      goalChipEls.push(b);
    });
  }

  // ---------------------------------------------------------------- telegram
  var tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
  var tgActive = false;
  var TG_VARS = ['--ground', '--card', '--text', '--quiet', '--faint', '--line', '--accent', '--accent-soft', '--on-accent'];

  function contrastText(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return '#ffffff';
    var n = parseInt(m[1], 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return lum > 0.62 ? '#111827' : '#ffffff';
  }

  function applyTgTheme() {
    if (!tg) return;
    var root = document.documentElement;
    TG_VARS.forEach(function (v) { root.style.removeProperty(v); });
    var scheme = tg.colorScheme;
    if (scheme === 'dark' || scheme === 'light') root.setAttribute('data-theme', scheme);
    else root.removeAttribute('data-theme');
    var tp = tg.themeParams || {};
    if (!tp || Object.keys(tp).length === 0) return;
    function setv(n, val) { if (val) root.style.setProperty(n, val); }
    if (tp.secondary_bg_color) {
      setv('--ground', tp.secondary_bg_color);
      if (tp.bg_color) setv('--card', tp.bg_color);
    } else if (tp.bg_color) {
      setv('--ground', tp.bg_color);
      if (tp.section_bg_color) setv('--card', tp.section_bg_color);
    }
    if (tp.text_color) setv('--text', tp.text_color);
    if (tp.subtitle_text_color || tp.hint_color) setv('--quiet', tp.subtitle_text_color || tp.hint_color);
    if (tp.hint_color) setv('--faint', tp.hint_color);
    if (tp.section_separator_color) setv('--line', tp.section_separator_color);
    if (tp.button_color) {
      setv('--accent', tp.button_color);
      setv('--on-accent', tp.button_text_color || contrastText(tp.button_color));
    }
    try {
      var bg = tp.secondary_bg_color || tp.bg_color || null;
      if (bg && tg.setHeaderColor) tg.setHeaderColor(bg);
      if (bg && tg.setBackgroundColor) tg.setBackgroundColor(bg);
      if (tp.bottom_bar_bg_color && tg.setBottomBarColor) tg.setBottomBarColor(tp.bottom_bar_bg_color);
    } catch (e) {}
  }

  function renderGreeting() {
    var t = T();
    var first = tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.first_name;
    if (first) { els.hello.textContent = fill(t.hello, { name: first }); els.hello.hidden = false; }
    else { els.hello.hidden = true; els.hello.textContent = ''; }
  }

  function haptic(kind) {
    if (!tg || !tg.HapticFeedback) return;
    try {
      if (tg.isVersionAtLeast && !tg.isVersionAtLeast('6.1')) return;
      if (kind === 'select') tg.HapticFeedback.selectionChanged();
      else tg.HapticFeedback.impactOccurred('light');
    } catch (e) {}
  }

  function initTelegram() {
    if (!tg) return;
    try {
      if ((tg.initData && tg.initData.length > 0) || (tg.initDataUnsafe && tg.initDataUnsafe.user)) tgActive = true;
      if (tg.ready) tg.ready();
      if (tg.expand) tg.expand();
      applyTgTheme();
      if (tg.onEvent) tg.onEvent('themeChanged', applyTgTheme);
      if (tg.isVersionAtLeast && tg.isVersionAtLeast('6.1') && tg.disableVerticalSwipes === undefined) { /* nothing */ }
      renderGreeting();
    } catch (e) {}
  }

  // -------------------------------------------------------------------- events
  function toast(msg) {
    els.toast.textContent = msg; els.toast.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { els.toast.classList.remove('show'); }, 1800);
  }

  function bindRange(el, field) {
    el.addEventListener('input', function () { state[field] = Number(el.value); save(field, state[field]); render(false); });
    el.addEventListener('change', function () { haptic('select'); });
  }
  bindRange(els.initial, 'initial');
  bindRange(els.monthly, 'monthly');
  bindRange(els.years, 'years');
  bindRange(els.rate, 'rate');
  bindRange(els.inflation, 'inflation');

  els.inflToggle.addEventListener('click', function () {
    state.inflationOn = !state.inflationOn; save('inflationOn', state.inflationOn ? 'on' : 'off'); render(false);
    toast(state.inflationOn ? T().toastOn : T().toastOff);
    haptic('select');
  });
  presetBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var p = curCfg().presets[b.getAttribute('data-preset')];
      state.initial = p.initial; state.monthly = p.monthly; state.years = p.years; state.rate = p.rate;
      save('initial', state.initial); save('monthly', state.monthly); save('years', state.years); save('rate', state.rate);
      render(true);
      haptic('impact');
    });
  });

  function setLang(lang) {
    if (lang !== 'en' && lang !== 'ko') return;
    if (lang === state.lang) return;
    state.lang = lang;
    writeStore(STORE_PREFIX + 'lang', lang);
    setRangeBounds();
    loadStateForLang();
    buildGoalChips();
    applyStaticTexts();
    render(true);
    haptic('impact');
  }
  els.langBtn.addEventListener('click', function () { setLang(state.lang === 'en' ? 'ko' : 'en'); });

  els.privacyLink.addEventListener('click', function (e) {
    if (tg && tgActive && tg.openLink) {
      e.preventDefault();
      try { tg.openLink(new URL(els.privacyLink.getAttribute('href'), location.href).href); return; } catch (err) {}
    }
  });

  els.resetBtn.addEventListener('click', function () {
    try {
      Object.keys(localStorage).forEach(function (k) {
        if (k.indexOf(STORE_PREFIX) === 0 && k !== STORE_PREFIX + 'lang') localStorage.removeItem(k);
      });
    } catch (e) {}
    loadStateForLang();
    render(true);
    toast(T().toastReset);
  });

  els.shareBtn.addEventListener('click', function () {
    var t = T();
    var url = location.href.split('#')[0];
    if (tg && tg.openTelegramLink) {
      try { tg.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(t.shareText)); return; } catch (e) {}
    }
    if (navigator.share) {
      navigator.share({ title: t.docTitle, text: t.shareText, url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () { toast(t.toastCopied); }, function () {});
    }
  });

  // ---------------------------------------------------------------------- init
  state.lang = loadLang();
  setRangeBounds();
  loadStateForLang();
  buildGoalChips();
  applyStaticTexts();
  render(true);
  initTelegram();

  window.__compound = {
    getState: function () { return JSON.parse(JSON.stringify(state)); },
    getResult: function () {
      if (!lastResult) return null;
      return { fv: lastResult.fv, real: lastResult.real, principal: lastResult.principal, gain: lastResult.gain, roi: lastResult.roi, hit: lastResult.hit,
        seriesLen: lastResult.series.length, inflOn: lastResult.inflOn, n: lastResult.n };
    },
    getConfig: function () { return curCfg(); },
    setLang: setLang,
    isTelegram: function () { return tgActive; },
    hasTelegramObject: function () { return !!tg; }
  };
})();
