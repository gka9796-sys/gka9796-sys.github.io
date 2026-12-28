/* Fixed Cost Cut — bilingual (EN default / KO) subscription savings tracker,
   built as a pure static Telegram Mini App. No backend, no analytics, no payments. */
(function () {
  'use strict';

  var STORE_PREFIX = 'fixedcost.v1.';
  var CAT_IDS = ['streaming', 'apps', 'shopping', 'life', 'other'];
  var MAX_USD = 9999.99;
  var MAX_KRW = 99999999;

  // ------------------------------------------------------------------ config
  var CONFIG = {
    en: {
      currency: 'USD',
      rate: { min: 0, max: 15, step: 0.5, def: 6 },
      years: { min: 1, max: 40, step: 1, def: 10 },
      presets: [
        { id: 'netflix', name: 'Netflix Standard', amount: 17.99, cat: 'streaming' },
        { id: 'spotify', name: 'Spotify Premium', amount: 11.99, cat: 'streaming' },
        { id: 'youtube', name: 'YouTube Premium', amount: 13.99, cat: 'streaming' },
        { id: 'icloud', name: 'iCloud+ 200GB', amount: 2.99, cat: 'apps' },
        { id: 'chatgpt', name: 'ChatGPT Plus', amount: 20, cat: 'apps' },
        { id: 'prime', name: 'Amazon Prime', amount: 14.99, cat: 'shopping' }
      ]
    },
    ko: {
      currency: 'KRW',
      rate: { min: 0, max: 15, step: 0.5, def: 6 },
      years: { min: 1, max: 40, step: 1, def: 10 },
      presets: [
        { id: 'netflix', name: '넷플릭스 스탠다드', amount: 13500, cat: 'streaming' },
        { id: 'youtube', name: '유튜브 프리미엄', amount: 14900, cat: 'streaming' },
        { id: 'spotify', name: '스포티파이 프리미엄', amount: 10900, cat: 'streaming' },
        { id: 'icloud', name: 'iCloud+ 200GB', amount: 3300, cat: 'apps' },
        { id: 'chatgpt', name: 'ChatGPT Plus', amount: 29000, cat: 'apps' },
        { id: 'coupang', name: '쿠팡 와우 멤버십', amount: 7890, cat: 'shopping' }
      ]
    }
  };

  // ------------------------------------------------------------------- texts
  var STR = {
    en: {
      docTitle: 'Fixed Cost Cut — Subscription Savings Calculator',
      appTitle: 'Fixed Cost Cut',
      appSub: 'Add the subscriptions you pay for, tick the ones you could live without, and see what you save — every month, every year, and over 10 years if invested.',
      hello: 'Hi, {name} 👋',
      langLabel: '한국어',
      langAria: 'Switch to Korean',
      heroKicker: 'Cancelled so far · per year',
      heroSub: 'Monthly {monthly} · {n} cancelled',
      chipActiveMonth: 'Still paying / month',
      chipActiveYear: 'Still paying / year',
      growTitle: 'Put the savings to work',
      growFigureLabel: 'After {years} at {rate}',
      growSubOn: 'Based on the {monthly} a month you marked as cut.',
      growSubOff: 'Tick Cut on a subscription to see what the savings could grow to.',
      chipContrib: 'Your savings',
      chipGrowth: 'Growth',
      labelRate: 'Annual return',
      labelYears: 'Time invested',
      ticksRate: ['0%', '15%'],
      ticksYears: ['1 yr', '40 yrs'],
      growNote: '<b>For illustration only.</b> Assumes the monthly saving is invested at the end of each month at a constant annual return, before taxes and fees. Not investment advice.',
      listTitle: 'Your subscriptions',
      filtersAria: 'Filter subscriptions',
      fAll: 'All',
      fPay: 'Paying',
      fCut: 'Cut',
      listAria: 'Subscriptions',
      itemMeta: '{amount} / mo · {cat}',
      checkAria: '{name}: assume cancelled',
      editAria: 'Edit {name}',
      tagPay: 'Paying',
      tagCut: 'Cut',
      toastCut: 'Cut! That saves {year} a year.',
      toastUncut: 'Back to paying.',
      toastAdded: 'Added {name}.',
      toastSaved: 'Saved.',
      toastDeleted: 'Deleted “{name}”.',
      toastReset: 'Saved data cleared.',
      toastCopied: 'Link copied.',
      emptyAll: 'No subscriptions yet. Add one below or tap a quick-add example.',
      emptyPay: 'Nothing is being paid right now — everything is marked cut.',
      emptyCut: "Nothing marked as cut yet. Tick a subscription to assume it's cancelled.",
      addBtn: '＋ Add a subscription',
      presetTitle: 'Quick add',
      presetSub: 'Example monthly prices — tap to add, then edit to match your bill.',
      presetPrice: '{amount} / mo',
      presetAdded: 'Added ✓',
      sheetAddTitle: 'Add a subscription',
      sheetEditTitle: 'Edit subscription',
      nameLabel: 'Name',
      namePh: 'e.g. Video streaming',
      amountLabel: 'Monthly cost (USD)',
      amountPh: '17.99',
      catLabel: 'Category',
      cutLabel: 'Assume cancelled',
      cutOn: 'Cut',
      cutOff: 'Paying',
      errName: 'Please enter a name.',
      errAmount: 'Enter the monthly cost as a number.',
      errBig: "That's too large — keep it under $10,000.",
      cancel: 'Cancel',
      add: 'Add',
      save: 'Save',
      delete: 'Delete this subscription',
      deleteArmed: 'Tap again to delete',
      resetArmed: 'Tap again to reset',
      privacy: 'Privacy Policy',
      reset: 'Reset saved data',
      share: 'Share',
      shareText: 'Fixed Cost Cut — see what your cancelled subscriptions add up to',
      disclaimer: '<b>Saved only in this browser on your device.</b> Example prices are not billing quotes — check the real amount with your card issuer or the app. For illustration only, not financial advice.',
      cats: { streaming: 'Streaming', apps: 'Apps & AI', shopping: 'Shopping & delivery', life: 'Life & fitness', other: 'Other' }
    },
    ko: {
      docTitle: '고정비 컷 — 해지할수록 쌓이는 돈',
      appTitle: '고정비 컷',
      appSub: '매달 나가는 구독을 넣고, 해지할 수 있는 것에 체크하면 1년에 아끼는 돈과 10년 뒤 굴렸을 때의 금액을 바로 보여 줘요.',
      hello: '안녕하세요, {name}님 👋',
      langLabel: 'English',
      langAria: 'Switch to English',
      heroKicker: '해지로 아낀 돈 · 1년 기준',
      heroSub: '매달 {monthly} · 해지 {n}개',
      chipActiveMonth: '아직 나가는 중 / 달',
      chipActiveYear: '아직 나가는 중 / 년',
      growTitle: '아낀 돈을 굴린다면',
      growFigureLabel: '{years} 뒤 · 연 {rate}',
      growSubOn: '해지로 표시한 매달 {monthly}을 넣는다고 가정했어요.',
      growSubOff: '구독 옆 체크박스를 눌러 해지하면, 아낀 돈이 얼마나 불어나는지 보여 줘요.',
      chipContrib: '아낀 돈 합계',
      chipGrowth: '불어난 돈',
      labelRate: '연 수익률',
      labelYears: '굴리는 기간',
      ticksRate: ['0%', '15%'],
      ticksYears: ['1년', '40년'],
      growNote: '<b>참고용 모의 계산이에요.</b> 매달 말에 아낀 돈을 같은 수익률로 넣는다고 가정했고 세금·수수료는 빼고 계산했어요. 투자 조언이 아니에요.',
      listTitle: '구독 목록',
      filtersAria: '구독 목록 거르기',
      fAll: '전체',
      fPay: '나가는 중',
      fCut: '해지',
      listAria: '구독 목록',
      itemMeta: '매달 {amount} · {cat}',
      checkAria: '{name}: 해지 가정',
      editAria: '{name} 수정',
      tagPay: '유지',
      tagCut: '해지',
      toastCut: '해지! 1년에 {year} 아껴요.',
      toastUncut: '다시 나가는 중으로 바꿨어요.',
      toastAdded: '{name} 추가했어요.',
      toastSaved: '저장했어요.',
      toastDeleted: '{name} 지웠어요.',
      toastReset: '저장된 데이터를 초기화했어요.',
      toastCopied: '링크를 복사했어요.',
      emptyAll: '아직 등록한 구독이 없어요. 아래에서 추가하거나 빠른 추가를 눌러 보세요.',
      emptyPay: '지금 나가는 구독이 없어요. 모두 해지로 표시돼 있어요.',
      emptyCut: '아직 해지로 표시한 구독이 없어요. 체크박스를 눌러 해지해 보세요.',
      addBtn: '＋ 고정비 추가',
      presetTitle: '빠른 추가',
      presetSub: '예시 금액이에요. 눌러서 추가한 뒤 실제 청구액으로 고쳐 보세요.',
      presetPrice: '월 {amount}',
      presetAdded: '추가됨 ✓',
      sheetAddTitle: '고정비 추가',
      sheetEditTitle: '고정비 수정',
      nameLabel: '이름',
      namePh: '예: 영상 구독',
      amountLabel: '매달 금액 (원)',
      amountPh: '13900',
      catLabel: '분류',
      cutLabel: '해지 가정',
      cutOn: '해지',
      cutOff: '유지',
      errName: '이름을 적어 주세요.',
      errAmount: '매달 금액을 숫자로 적어 주세요.',
      errBig: '금액이 너무 커요. 1억 원 아래로 적어 주세요.',
      cancel: '취소',
      add: '추가하기',
      save: '저장하기',
      delete: '이 고정비 지우기',
      deleteArmed: '한 번 더 누르면 지워요',
      resetArmed: '한 번 더 누르면 초기화',
      privacy: '개인정보 처리방침',
      reset: '데이터 초기화',
      share: '공유',
      shareText: '고정비 컷 — 해지할수록 쌓이는 돈',
      disclaimer: '<b>입력한 내용은 이 기기 브라우저에만 저장돼요.</b> 예시 금액은 실제 청구액과 다를 수 있으니 카드사나 앱에서 꼭 확인하세요. 참고용 계산이며 금융·투자 조언이 아니에요.',
      cats: { streaming: '영상·음악', apps: '앱·AI', shopping: '쇼핑·배달', life: '생활·운동', other: '기타' }
    }
  };

  // ------------------------------------------------------------------ element
  function $(id) { return document.getElementById(id); }
  var els = {
    hello: $('hello'), appTitle: $('appTitle'), langBtn: $('langBtn'), appSub: $('appSub'),
    heroKicker: $('heroKicker'), savedYear: $('savedYear'), savedMonth: $('savedMonth'),
    chipActiveMonthLabel: $('chipActiveMonthLabel'), chipActiveYearLabel: $('chipActiveYearLabel'),
    activeMonth: $('activeMonth'), activeYear: $('activeYear'),
    growTitle: $('growTitle'), growFigureLabel: $('growFigureLabel'), growFv: $('growFv'), growSub: $('growSub'),
    chipContribLabel: $('chipContribLabel'), chipGrowthLabel: $('chipGrowthLabel'),
    growContrib: $('growContrib'), growGain: $('growGain'),
    labelRate: $('labelRate'), rateOut: $('rateOut'), rate: $('rate'),
    labelYears: $('labelYears'), yearsOut: $('yearsOut'), years: $('years'),
    tickRateMin: $('tickRateMin'), tickRateMax: $('tickRateMax'),
    tickYearsMin: $('tickYearsMin'), tickYearsMax: $('tickYearsMax'),
    growNote: $('growNote'),
    listTitle: $('listTitle'), filters: $('filters'), fAll: $('fAll'), fPay: $('fPay'), fCut: $('fCut'),
    cntAll: $('cntAll'), cntPay: $('cntPay'), cntCut: $('cntCut'),
    list: $('list'), empty: $('empty'), addBtn: $('addBtn'),
    presetTitle: $('presetTitle'), presetSub: $('presetSub'), presetGrid: $('presetGrid'),
    disclaimer: $('disclaimer'), privacyLink: $('privacyLink'), resetBtn: $('resetBtn'), shareBtn: $('shareBtn'),
    backdrop: $('backdrop'), sheetTitle: $('sheetTitle'), itemForm: $('itemForm'),
    labelName: $('labelName'), fName: $('fName'), labelAmount: $('labelAmount'), fAmount: $('fAmount'),
    catLabel: $('catLabel'), cats: $('cats'),
    cutRow: $('cutRow'), cutLabel: $('cutLabel'), cutToggle: $('cutToggle'), cutState: $('cutState'),
    formErr: $('formErr'), sheetCancel: $('sheetCancel'), sheetSave: $('sheetSave'), sheetDelete: $('sheetDelete'),
    toast: $('toast')
  };

  // -------------------------------------------------------------------- state
  var state = { lang: 'en', items: [], rate: 6, years: 10, filter: 'all' };
  var lastSummary = null;
  var editingId = null;
  var editCat = 'streaming';
  var sheetCut = false;
  var deleteArmed = false;
  var resetArmed = false;
  var toastTimer = null;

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

  // ------------------------------------------------------------------ helpers
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fill(tpl, vars) {
    return tpl.replace(/\{(\w+)\}/g, function (m, k) { return (vars && vars[k] !== undefined) ? String(vars[k]) : m; });
  }
  function roundMoney(v) {
    return curCfg().currency === 'USD' ? Math.round(v * 100) / 100 : Math.round(v);
  }
  function newId() { return 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function findItem(id) {
    for (var i = 0; i < state.items.length; i++) { if (state.items[i].id === id) return state.items[i]; }
    return null;
  }

  // --------------------------------------------------------------- persistence
  function loadItems() {
    var raw = null;
    try { raw = localStorage.getItem(storeKey('items')); } catch (e) {}
    var arr = [];
    if (raw) { try { var parsed = JSON.parse(raw); if (Array.isArray(parsed)) arr = parsed; } catch (e) {} }
    var cur = curCfg().currency;
    var out = [];
    arr.forEach(function (o) {
      if (!o || typeof o !== 'object') return;
      var name = String(o.name == null ? '' : o.name).trim().slice(0, 30);
      var amount = Number(o.amount);
      if (!name || !isFinite(amount) || amount <= 0) return;
      amount = cur === 'USD' ? Math.min(MAX_USD, Math.round(amount * 100) / 100) : Math.min(MAX_KRW, Math.round(amount));
      out.push({
        id: String(o.id || newId()),
        name: name,
        amount: amount,
        cat: CAT_IDS.indexOf(o.cat) >= 0 ? o.cat : 'other',
        cut: !!o.cut,
        preset: o.preset ? String(o.preset) : ''
      });
    });
    state.items = out;
  }
  function saveItems() {
    try {
      localStorage.setItem(storeKey('items'), JSON.stringify(state.items.map(function (it) {
        return { id: it.id, name: it.name, amount: it.amount, cat: it.cat, cut: it.cut, preset: it.preset || '' };
      })));
    } catch (e) { /* storage may be unavailable — the screen still works */ }
  }
  function loadLangState() {
    var cfg = curCfg();
    var rate = readNum(storeKey('rate'), cfg.rate.def);
    state.rate = clamp(Math.round(rate * 2) / 2, cfg.rate.min, cfg.rate.max);
    var years = Math.round(readNum(storeKey('years'), cfg.years.def));
    state.years = clamp(years, cfg.years.min, cfg.years.max);
    loadItems();
    els.rate.value = state.rate;
    els.years.value = state.years;
  }

  // --------------------------------------------------------------- formatting
  var nfUsd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0, minimumFractionDigits: 0 });
  var nfUsd2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  var nfInt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

  function fmtKrw(v) { return nfInt.format(Math.max(0, Math.round(v))) + '원'; }
  function fmtAmount(v) {
    if (state.lang === 'ko') return fmtKrw(v);
    var r = Math.round(v * 100) / 100;
    return Math.abs(r - Math.round(r)) < 0.005 ? nfUsd0.format(Math.round(r)) : nfUsd2.format(r);
  }
  function fmtWhole(v) {
    if (state.lang === 'ko') return fmtKrw(v);
    return nfUsd0.format(Math.round(v));
  }
  function fmtPct(r) { return (Math.round(r * 10) / 10).toFixed(1) + '%'; }
  function fmtRate(r) {
    return state.lang === 'ko' ? ('연 ' + r.toFixed(1) + '%') : (r.toFixed(1) + '% / yr');
  }
  function fmtYears(y) {
    if (state.lang === 'ko') return y + '년';
    return y + (y === 1 ? ' year' : ' years');
  }

  // --------------------------------------------------------------------- math
  function computeSummary() {
    var cutMonthly = 0, activeMonthly = 0, cutCount = 0, payCount = 0;
    state.items.forEach(function (it) {
      if (it.cut) { cutMonthly += it.amount; cutCount++; }
      else { activeMonthly += it.amount; payCount++; }
    });
    cutMonthly = roundMoney(cutMonthly);
    activeMonthly = roundMoney(activeMonthly);
    var cutYearly = roundMoney(cutMonthly * 12);
    var activeYearly = roundMoney(activeMonthly * 12);

    var n = state.years * 12;
    var r = state.rate / 100 / 12;
    var f = Math.pow(1 + r, n);
    var fv = r > 0 ? cutMonthly * (f - 1) / r : cutMonthly * n;
    var contrib = cutMonthly * n;
    var growth = fv - contrib;

    return {
      cutMonthly: cutMonthly, cutYearly: cutYearly,
      activeMonthly: activeMonthly, activeYearly: activeYearly,
      fv: fv, contrib: contrib, growth: growth,
      n: n, rate: state.rate, years: state.years,
      cutCount: cutCount, payCount: payCount, total: state.items.length
    };
  }

  // ------------------------------------------------------------------- render
  function renderSummary() {
    var t = T();
    var s = computeSummary();
    lastSummary = s;

    els.savedYear.textContent = fmtAmount(s.cutYearly);
    els.savedMonth.textContent = fill(t.heroSub, { monthly: fmtAmount(s.cutMonthly), n: s.cutCount });
    els.savedMonth.className = 'subline' + (s.cutMonthly > 0 ? ' gain' : '');
    els.activeMonth.textContent = fmtAmount(s.activeMonthly);
    els.activeYear.textContent = fmtAmount(s.activeYearly);

    els.cntAll.textContent = s.total;
    els.cntPay.textContent = s.payCount;
    els.cntCut.textContent = s.cutCount;

    els.growFigureLabel.textContent = fill(t.growFigureLabel, { years: fmtYears(state.years), rate: fmtPct(state.rate) });
    els.growFv.textContent = fmtWhole(s.fv);
    els.growSub.textContent = s.cutMonthly > 0 ? fill(t.growSubOn, { monthly: fmtAmount(s.cutMonthly) }) : t.growSubOff;
    els.growContrib.textContent = fmtWhole(s.contrib);
    els.growGain.textContent = (s.growth >= 0.005 ? '+' : '') + fmtWhole(s.growth);

    els.rateOut.textContent = fmtRate(state.rate);
    els.yearsOut.textContent = fmtYears(state.years);
  }

  function filteredItems() {
    var arr = state.items.slice();
    arr = arr.filter(function (it) {
      if (state.filter === 'pay') return !it.cut;
      if (state.filter === 'cut') return it.cut;
      return true;
    });
    arr.sort(function (a, b) {
      if (a.cut !== b.cut) return a.cut ? 1 : -1;
      if (b.amount !== a.amount) return b.amount - a.amount;
      return a.name.localeCompare(b.name, state.lang === 'ko' ? 'ko' : 'en');
    });
    return arr;
  }

  var CHECK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function renderList() {
    var t = T();
    var arr = filteredItems();
    els.list.setAttribute('aria-label', t.listAria);
    els.list.innerHTML = '';
    if (!arr.length) {
      els.empty.hidden = false;
      if (state.filter === 'pay') els.empty.textContent = t.emptyPay;
      else if (state.filter === 'cut') els.empty.textContent = t.emptyCut;
      else els.empty.textContent = t.emptyAll;
      return;
    }
    els.empty.hidden = true;
    els.list.innerHTML = arr.map(function (it) {
      var meta = fill(t.itemMeta, { amount: fmtAmount(it.amount), cat: t.cats[it.cat] });
      return '<li class="item ' + (it.cut ? 'cut' : '') + '" data-id="' + esc(it.id) + '">' +
        '<button type="button" class="check" role="checkbox" aria-checked="' + (it.cut ? 'true' : 'false') + '" data-act="toggle" aria-label="' + esc(fill(t.checkAria, { name: it.name })) + '">' +
          '<span class="box">' + CHECK_SVG + '</span>' +
        '</button>' +
        '<button type="button" class="row-main" data-act="edit" aria-label="' + esc(fill(t.editAria, { name: it.name })) + '">' +
          '<span class="row-name">' + esc(it.name) + '</span>' +
          '<span class="row-meta">' + esc(meta) + '</span>' +
        '</button>' +
        '<span class="tag ' + (it.cut ? 'cut' : 'pay') + '">' + esc(it.cut ? t.tagCut : t.tagPay) + '</span>' +
      '</li>';
    }).join('');
  }

  function renderPresets() {
    var t = T(), cfg = curCfg();
    els.presetTitle.textContent = t.presetTitle;
    els.presetSub.textContent = t.presetSub;
    els.presetGrid.setAttribute('aria-label', t.presetTitle);
    els.presetGrid.innerHTML = '';
    cfg.presets.forEach(function (p) {
      var added = state.items.some(function (it) { return it.preset === p.id; });
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'preset' + (added ? ' added' : '');
      b.setAttribute('data-preset', p.id);
      if (added) b.disabled = true;
      b.innerHTML = '<b>' + esc(p.name) + '</b><small>' + esc(added ? t.presetAdded : fill(t.presetPrice, { amount: fmtAmount(p.amount) })) + '</small>';
      els.presetGrid.appendChild(b);
    });
  }

  function updateFiltersUI() {
    els.fAll.setAttribute('aria-pressed', state.filter === 'all' ? 'true' : 'false');
    els.fPay.setAttribute('aria-pressed', state.filter === 'pay' ? 'true' : 'false');
    els.fCut.setAttribute('aria-pressed', state.filter === 'cut' ? 'true' : 'false');
  }

  function renderAll() {
    renderSummary();
    renderList();
    renderPresets();
    updateFiltersUI();
  }

  // ------------------------------------------------------------ static texts
  function applyStaticTexts() {
    var t = T(), cfg = curCfg();
    document.documentElement.lang = state.lang;
    document.title = t.docTitle;
    els.appTitle.textContent = t.appTitle;
    els.appSub.textContent = t.appSub;
    els.langBtn.textContent = t.langLabel;
    els.langBtn.setAttribute('aria-label', t.langAria);

    els.heroKicker.textContent = t.heroKicker;
    els.chipActiveMonthLabel.textContent = t.chipActiveMonth;
    els.chipActiveYearLabel.textContent = t.chipActiveYear;

    els.growTitle.textContent = t.growTitle;
    els.chipContribLabel.textContent = t.chipContrib;
    els.chipGrowthLabel.textContent = t.chipGrowth;
    els.labelRate.textContent = t.labelRate;
    els.labelYears.textContent = t.labelYears;
    els.tickRateMin.textContent = t.ticksRate[0];
    els.tickRateMax.textContent = t.ticksRate[1];
    els.tickYearsMin.textContent = t.ticksYears[0];
    els.tickYearsMax.textContent = t.ticksYears[1];
    els.growNote.innerHTML = t.growNote;

    els.rate.min = cfg.rate.min; els.rate.max = cfg.rate.max; els.rate.step = cfg.rate.step;
    els.years.min = cfg.years.min; els.years.max = cfg.years.max; els.years.step = cfg.years.step;

    els.listTitle.textContent = t.listTitle;
    els.filters.setAttribute('aria-label', t.filtersAria);
    els.fAll.firstChild.nodeValue = t.fAll + ' ';
    els.fPay.firstChild.nodeValue = t.fPay + ' ';
    els.fCut.firstChild.nodeValue = t.fCut + ' ';
    els.addBtn.textContent = t.addBtn;
    els.disclaimer.innerHTML = t.disclaimer;
    els.privacyLink.textContent = t.privacy;
    if (!resetArmed) els.resetBtn.textContent = t.reset; else els.resetBtn.textContent = t.resetArmed;
    els.shareBtn.textContent = t.share;

    // sheet labels
    els.labelName.textContent = t.nameLabel;
    els.fName.placeholder = t.namePh;
    els.labelAmount.textContent = t.amountLabel;
    els.fAmount.placeholder = t.amountPh;
    els.fAmount.setAttribute('inputmode', cfg.currency === 'USD' ? 'decimal' : 'numeric');
    els.catLabel.textContent = t.catLabel;
    els.cats.setAttribute('aria-label', t.catLabel);
    els.cutLabel.textContent = t.cutLabel;
    els.sheetCancel.textContent = t.cancel;
    els.sheetDelete.textContent = deleteArmed ? t.deleteArmed : t.delete;
    if (editingId) { els.sheetTitle.textContent = t.sheetEditTitle; els.sheetSave.textContent = t.save; }
    else { els.sheetTitle.textContent = t.sheetAddTitle; els.sheetSave.textContent = t.add; }

    renderCats();
    renderCutSwitch();
    renderGreeting();
  }

  // -------------------------------------------------------------------- sheet
  function renderCats() {
    var t = T();
    els.cats.innerHTML = CAT_IDS.map(function (c) {
      return '<button type="button" class="cat" data-cat="' + c + '" aria-pressed="' + (c === editCat ? 'true' : 'false') + '">' + esc(t.cats[c]) + '</button>';
    }).join('');
  }
  function renderCutSwitch() {
    var t = T();
    els.cutToggle.setAttribute('aria-checked', sheetCut ? 'true' : 'false');
    els.cutState.textContent = sheetCut ? t.cutOn : t.cutOff;
  }
  function resetDelete() {
    deleteArmed = false;
    els.sheetDelete.textContent = T().delete;
  }
  function openSheet(id) {
    editingId = null;
    els.formErr.textContent = '';
    resetDelete();
    if (id && findItem(id)) {
      var it = findItem(id);
      editingId = id;
      els.sheetTitle.textContent = T().sheetEditTitle;
      els.fName.value = it.name;
      els.fAmount.value = curCfg().currency === 'USD' ? String(it.amount) : nfInt.format(it.amount);
      editCat = it.cat;
      sheetCut = !!it.cut;
      els.cutRow.hidden = false;
      els.sheetSave.textContent = T().save;
      els.sheetDelete.hidden = false;
      els.sheetDelete.textContent = T().delete;
    } else {
      els.sheetTitle.textContent = T().sheetAddTitle;
      els.fName.value = '';
      els.fAmount.value = '';
      editCat = 'streaming';
      sheetCut = false;
      els.cutRow.hidden = true;
      els.sheetSave.textContent = T().add;
      els.sheetDelete.hidden = true;
    }
    renderCats();
    renderCutSwitch();
    els.backdrop.hidden = false;
    setTimeout(function () { try { els.fName.focus(); } catch (e) {} }, 30);
  }
  function closeSheet() {
    els.backdrop.hidden = true;
    editingId = null;
    sheetCut = false;
    els.formErr.textContent = '';
    resetDelete();
  }

  function parseAmountInput() {
    var cur = curCfg().currency;
    var raw = els.fAmount.value.trim();
    if (!raw) return NaN;
    if (cur === 'USD') {
      var c = raw.replace(/[^0-9.]/g, '');
      var parts = c.split('.');
      if (parts.length > 1) c = parts[0] + '.' + parts.slice(1).join('').slice(0, 2);
      if (c === '' || c === '.') return NaN;
      return Number(c);
    }
    var d = raw.replace(/[^0-9]/g, '');
    return d ? Number(d) : NaN;
  }

  function submitForm(e) {
    if (e && e.preventDefault) e.preventDefault();
    var t = T(), cfg = curCfg();
    var name = els.fName.value.trim();
    var amount = parseAmountInput();
    if (!name) { els.formErr.textContent = t.errName; try { els.fName.focus(); } catch (err) {} return; }
    if (!isFinite(amount) || amount <= 0) { els.formErr.textContent = t.errAmount; try { els.fAmount.focus(); } catch (err) {} return; }
    if (cfg.currency === 'USD' && amount > MAX_USD) { els.formErr.textContent = t.errBig; try { els.fAmount.focus(); } catch (err) {} return; }
    if (cfg.currency === 'KRW' && amount > MAX_KRW) { els.formErr.textContent = t.errBig; try { els.fAmount.focus(); } catch (err) {} return; }
    amount = roundMoney(amount);
    name = name.slice(0, 30);

    if (editingId && findItem(editingId)) {
      var it = findItem(editingId);
      it.name = name; it.amount = amount; it.cat = editCat; it.cut = sheetCut;
      saveItems();
      closeSheet();
      renderAll();
      toast(t.toastSaved);
      haptic('impact');
    } else {
      var fresh = { id: newId(), name: name, amount: amount, cat: editCat, cut: false, preset: '' };
      state.items.push(fresh);
      saveItems();
      closeSheet();
      if (state.filter === 'cut') state.filter = 'all';
      renderAll();
      toast(fill(t.toastAdded, { name: name }));
      haptic('impact');
    }
  }

  function toggleCut(id) {
    var it = findItem(id);
    if (!it) return;
    it.cut = !it.cut;
    saveItems();
    renderAll();
    if (it.cut) toast(fill(T().toastCut, { year: fmtAmount(roundMoney(it.amount * 12)) }));
    else toast(T().toastUncut);
    haptic('select');
  }

  function addPreset(presetId) {
    var cfg = curCfg(), t = T();
    var p = null;
    for (var i = 0; i < cfg.presets.length; i++) { if (cfg.presets[i].id === presetId) { p = cfg.presets[i]; break; } }
    if (!p) return;
    if (state.items.some(function (it) { return it.preset === p.id; })) return;
    state.items.push({ id: newId(), name: p.name, amount: p.amount, cat: p.cat, cut: false, preset: p.id });
    saveItems();
    if (state.filter === 'cut') state.filter = 'all';
    renderAll();
    toast(fill(t.toastAdded, { name: p.name }));
    haptic('impact');
  }

  function tryDelete() {
    if (!editingId) return;
    if (!deleteArmed) {
      deleteArmed = true;
      els.sheetDelete.textContent = T().deleteArmed;
      haptic('select');
      return;
    }
    var it = findItem(editingId);
    if (!it) { closeSheet(); return; }
    var name = it.name;
    state.items = state.items.filter(function (x) { return x.id !== editingId; });
    saveItems();
    closeSheet();
    renderAll();
    toast(fill(T().toastDeleted, { name: name }));
    haptic('impact');
  }

  // -------------------------------------------------------------------- toast
  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.remove('show'); }, 2200);
  }

  // ---------------------------------------------------------------- telegram
  var tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
  var tgActive = false;
  var TG_VARS = ['--ground', '--card', '--text', '--quiet', '--faint', '--line', '--accent', '--accent-soft', '--on-accent'];

  function hexToRgb(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return null;
    var n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixHex(c1, c2, t) {
    var a = hexToRgb(c1), b = hexToRgb(c2);
    if (!a || !b) return null;
    var out = '#';
    for (var i = 0; i < 3; i++) {
      var v = Math.round(a[i] * (1 - t) + b[i] * t);
      out += (v < 16 ? '0' : '') + v.toString(16);
    }
    return out;
  }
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
      var cardBg = tp.bg_color || tp.secondary_bg_color;
      if (cardBg) {
        var soft = mixHex(tp.button_color, cardBg, 0.86);
        if (soft) setv('--accent-soft', soft);
      }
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
      renderGreeting();
    } catch (e) {}
  }

  // ------------------------------------------------------------------- events
  function bindRange(el, field) {
    el.addEventListener('input', function () {
      state[field] = Number(el.value);
      save(field, state[field]);
      renderSummary();
    });
    el.addEventListener('change', function () { haptic('select'); });
  }
  bindRange(els.rate, 'rate');
  bindRange(els.years, 'years');

  function setFilter(f) {
    state.filter = f;
    updateFiltersUI();
    renderList();
    haptic('select');
  }
  els.fAll.addEventListener('click', function () { setFilter('all'); });
  els.fPay.addEventListener('click', function () { setFilter('pay'); });
  els.fCut.addEventListener('click', function () { setFilter('cut'); });

  els.list.addEventListener('click', function (e) {
    var tgt = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!tgt) return;
    var li = tgt.closest ? tgt.closest('.item') : null;
    if (!li) return;
    var id = li.getAttribute('data-id');
    if (tgt.getAttribute('data-act') === 'toggle') toggleCut(id);
    else openSheet(id);
  });

  els.presetGrid.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-preset]') : null;
    if (!b || b.disabled) return;
    addPreset(b.getAttribute('data-preset'));
  });

  els.addBtn.addEventListener('click', function () { openSheet(null); haptic('impact'); });
  els.sheetCancel.addEventListener('click', closeSheet);
  els.backdrop.addEventListener('click', function (e) { if (e.target === els.backdrop) closeSheet(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !els.backdrop.hidden) closeSheet(); });
  els.itemForm.addEventListener('submit', submitForm);

  els.cats.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-cat]') : null;
    if (!b) return;
    editCat = b.getAttribute('data-cat');
    renderCats();
    haptic('select');
  });
  els.cutToggle.addEventListener('click', function () {
    sheetCut = !sheetCut;
    renderCutSwitch();
    haptic('select');
  });
  els.sheetDelete.addEventListener('click', tryDelete);

  function clearFormErr() { if (els.formErr.textContent) els.formErr.textContent = ''; }
  els.fName.addEventListener('input', clearFormErr);
  els.fAmount.addEventListener('input', clearFormErr);

  els.fAmount.addEventListener('input', function () {
    var cur = curCfg().currency;
    var v = els.fAmount.value;
    var formatted = v;
    if (cur === 'KRW') {
      var digits = v.replace(/[^0-9]/g, '').slice(0, 8);
      formatted = digits ? nfInt.format(Number(digits)) : '';
    } else {
      var cleaned = v.replace(/[^0-9.]/g, '');
      var dot = cleaned.indexOf('.');
      if (dot >= 0) cleaned = cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, '').slice(0, 2);
      var segs = cleaned.split('.');
      var intPart = segs[0].replace(/^0+(?=\d)/, '').slice(0, 4);
      formatted = intPart ? nfInt.format(Number(intPart)) : (segs.length > 1 ? '0' : '');
      if (segs.length > 1) formatted += '.' + segs[1];
    }
    if (v !== formatted) els.fAmount.value = formatted;
  });

  function setLang(lang) {
    if (lang !== 'en' && lang !== 'ko') return;
    if (lang === state.lang) return;
    disarmReset();
    clearTimeout(toastTimer);
    els.toast.classList.remove('show');
    state.lang = lang;
    writeStore(STORE_PREFIX + 'lang', lang);
    state.filter = 'all';
    loadLangState();
    applyStaticTexts();
    renderAll();
    haptic('impact');
  }
  els.langBtn.addEventListener('click', function () { setLang(state.lang === 'en' ? 'ko' : 'en'); });

  els.privacyLink.addEventListener('click', function (e) {
    if (tg && tgActive && tg.openLink) {
      e.preventDefault();
      try { tg.openLink(new URL(els.privacyLink.getAttribute('href'), location.href).href); return; } catch (err) {}
    }
  });

  function disarmReset() {
    resetArmed = false;
    els.resetBtn.classList.remove('armed');
    els.resetBtn.textContent = T().reset;
  }
  els.resetBtn.addEventListener('click', function () {
    if (!resetArmed) {
      resetArmed = true;
      els.resetBtn.classList.add('armed');
      els.resetBtn.textContent = T().resetArmed;
      haptic('select');
      return;
    }
    try {
      var rm = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf(STORE_PREFIX) === 0 && k !== STORE_PREFIX + 'lang') rm.push(k);
      }
      rm.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
    disarmReset();
    state.filter = 'all';
    loadLangState();
    renderAll();
    toast(T().toastReset);
    haptic('impact');
  });
  document.addEventListener('click', function (e) {
    if (!resetArmed) return;
    var tgt = e.target;
    if (tgt === els.resetBtn || (els.resetBtn.contains && els.resetBtn.contains(tgt))) return;
    disarmReset();
  }, true);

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
  loadLangState();
  applyStaticTexts();
  renderAll();
  initTelegram();

  window.__fixedcost = {
    getState: function () {
      return { lang: state.lang, filter: state.filter, rate: state.rate, years: state.years, itemCount: state.items.length, items: JSON.parse(JSON.stringify(state.items)) };
    },
    getSummary: function () {
      var s = lastSummary || computeSummary();
      return {
        cutMonthly: s.cutMonthly, cutYearly: s.cutYearly,
        activeMonthly: s.activeMonthly, activeYearly: s.activeYearly,
        fv: s.fv, contrib: s.contrib, growth: s.growth,
        n: s.n, rate: s.rate, years: s.years,
        cutCount: s.cutCount, payCount: s.payCount, total: s.total
      };
    },
    getConfig: function () { return curCfg(); },
    setLang: setLang,
    isTelegram: function () { return tgActive; },
    hasTelegramObject: function () { return !!tg; }
  };
})();
