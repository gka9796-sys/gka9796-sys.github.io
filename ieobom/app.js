/*
 * 이어봄(IEOBOM) — 웹툰·웹소설 통합 감상 관리
 * 비공개 MVP · 순수 Vanilla JS · 외부 요청 없음 · localStorage 저장
 * ------------------------------------------------------------
 * 구조
 *  1) 상수·유틸리티
 *  2) 상태(스키마 v1) 로드/저장/정규화
 *  3) 샘플(테스트용 가상 데이터)
 *  4) 필터·정렬·계산 로직
 *  5) 렌더링(대시보드 / 서재 / 백업·설정)
 *  6) 작품 등록·수정 모달 (URL 자동 감지 포함)
 *  7) 감상 관리(+1화/-1화/최신화까지/삭제·실행취소)
 *  8) 백업·복구(JSON/CSV/빠른 백업/샘플/전체 초기화)
 *  9) 모달·토스트·테마·이벤트·초기화
 */
(function () {
  'use strict';

  var PLATFORMS = window.IEOBOM_PLATFORMS;

  var APP_VERSION = '1.0.0';
  var SCHEMA_VERSION = 1;
  var STORAGE_KEY = 'ieobom.state.v1';
  var SNAPSHOT_KEY = 'ieobom.snapshot.v1';

  var STATUSES = [
    { id: 'reading', label: '감상 중' },
    { id: 'completed', label: '완독' },
    { id: 'paused', label: '보류' },
    { id: 'dropped', label: '하차' },
    { id: 'interested', label: '관심 작품' }
  ];
  var SERIALS = [
    { id: 'ongoing', label: '연재 중' },
    { id: 'hiatus', label: '휴재' },
    { id: 'completed', label: '완결' }
  ];
  var TYPES = [
    { id: 'webtoon', label: '웹툰' },
    { id: 'novel', label: '웹소설' }
  ];
  var SORTS = [
    { id: 'unread', label: '신규 회차 많은 순' },
    { id: 'recent', label: '최근 감상 순' },
    { id: 'updated', label: '업데이트 순' },
    { id: 'title', label: '제목 순' },
    { id: 'progress', label: '진도율 순' }
  ];
  var GENRES = ['판타지', '로맨스', '로판', '무협', '현대', '미스터리', '스릴러', '드라마', '액션', '일상', '기타'];

  var STATUS_MAP = {};
  STATUSES.forEach(function (s) { STATUS_MAP[s.id] = s.label; });
  var STATUS_LABEL_TO_ID = {};
  STATUSES.forEach(function (s) { STATUS_LABEL_TO_ID[normKey(s.label)] = s.id; });
  var SERIAL_MAP = {};
  SERIALS.forEach(function (s) { SERIAL_MAP[s.id] = s.label; });
  var SERIAL_LABEL_TO_ID = {};
  SERIALS.forEach(function (s) { SERIAL_LABEL_TO_ID[normKey(s.label)] = s.id; });
  var TYPE_MAP = {};
  TYPES.forEach(function (t) { TYPE_MAP[t.id] = t.label; });

  var CSV_HEADERS = [
    '제목', '작가', '플랫폼', '유형', '감상 상태', '연재 상태',
    '감상 회차', '최신 회차', '무료 공개 회차', '유료 미리보기 회차',
    '진행률 (%)', '마지막 감상일', '공식 페이지 URL', '메모', '연결 작품', '샘플 여부'
  ];

  /* ============================================================
   * 1) 유틸리티
   * ============================================================ */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function uid(prefix) {
    return (prefix || 'w') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function nowISO() { return new Date().toISOString(); }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function stampForFilename() {
    var d = new Date();
    return '' + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) + '-' + pad2(d.getHours()) + pad2(d.getMinutes());
  }

  function parseDateSafe(v) {
    if (!v) return null;
    var t = Date.parse(String(v));
    return isNaN(t) ? null : t;
  }

  function formatDate(v) {
    if (!v) return '—';
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(v));
    if (m) return m[1] + '.' + m[2] + '.' + m[3];
    var d = new Date(v);
    if (isNaN(d.getTime())) return '—';
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());
  }

  function formatDateTime(v) {
    if (!v) return '없음';
    var d = new Date(v);
    if (isNaN(d.getTime())) return '없음';
    return d.getFullYear() + '. ' + pad2(d.getMonth() + 1) + '. ' + pad2(d.getDate()) + '. ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function clampInt(v, min, max) {
    var n = parseInt(v, 10);
    if (!isFinite(n)) n = min || 0;
    if (n < min) n = min;
    if (max !== undefined && max !== null && n > max) n = max;
    return n;
  }

  function normKey(s) {
    return String(s === null || s === undefined ? '' : s).normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function normText(s) {
    return String(s === null || s === undefined ? '' : s).normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  }

  /** 제목 정규화: 공백·문장부호·괄호 부가어([독점], (웹툰) 등)를 제거해 중복 판정에 사용 */
  function normalizeTitle(s) {
    return String(s === null || s === undefined ? '' : s)
      .normalize('NFKC')
      .toLowerCase()
      .replace(/\[[^\]]*\]|\([^)]*\)|<[^>]*>|【[^】]*】|「[^」]*」|『[^』]*』/g, '')
      .replace(/[\s·•\-_:：'"“”‘’`~!?.,，。\/\\|]/g, '')
      .trim();
  }

  function normalizeUrlKey(raw) {
    try {
      var u = new URL(String(raw).trim());
      var host = u.hostname.toLowerCase().replace(/^www\./, '');
      var path = u.pathname.replace(/\/+$/, '');
      return (host + path + u.search).toLowerCase();
    } catch (e) {
      return String(raw || '').trim().toLowerCase();
    }
  }

  function typeLabel(id) { return TYPE_MAP[id] || id || ''; }
  function statusLabel(id) { return STATUS_MAP[id] || id || ''; }
  function serialLabel(id) { return SERIAL_MAP[id] || id || ''; }

  function findWork(id) {
    if (!id) return null;
    for (var i = 0; i < state.works.length; i++) {
      if (state.works[i].id === id) return state.works[i];
    }
    return null;
  }

  /* ============================================================
   * 2) 상태 (스키마 v1)
   * ============================================================ */
  var state = null;

  var ui = {
    view: 'dashboard',
    filters: { search: '', platform: 'all', type: 'all', status: 'all', unreadOnly: false },
    sort: 'recent',
    highlightId: null,
    editingId: null,
    lastDetected: null,
    lastAutoTitle: '',
    modal: null,
    lastFocusEl: null,
    pendingConfirm: null,
    pendingImport: null,
    lastDeleted: null,
    toastTimer: null,
    urlDebounce: null
  };

  function normalizeWork(raw) {
    raw = raw && typeof raw === 'object' ? raw : {};
    var platformId = String(raw.platformId || '');
    var p = PLATFORMS.get(platformId);
    if (!p && raw.platformName) {
      for (var i = 0; i < PLATFORMS.list.length; i++) {
        var cand = PLATFORMS.list[i];
        if (cand.name === raw.platformName || cand.shortName === raw.platformName || cand.id === String(raw.platformName).toLowerCase()) {
          p = cand; platformId = cand.id; break;
        }
      }
    }
    var type = raw.type === 'novel' ? 'novel' : 'webtoon';
    if (p && p.types && p.types.length === 1) type = p.types[0];
    else if (p && p.types && p.types.indexOf(type) === -1) type = p.defaultType || p.types[0];

    var status = STATUS_MAP[raw.status] ? raw.status : 'reading';
    var serial = SERIAL_MAP[raw.serialStatus] ? raw.serialStatus : 'ongoing';

    var latestEp = clampInt(raw.latestEp, 0);
    var readEp = clampInt(raw.readEp, 0, latestEp);
    var freeEp = clampInt(raw.freeEp, 0, latestEp);
    var paidPreviewEp = clampInt(raw.paidPreviewEp, 0, Math.max(0, latestEp - freeEp));

    var title = String(raw.title === null || raw.title === undefined ? '' : raw.title).trim().slice(0, 120) || '제목 없음';
    var author = String(raw.author === null || raw.author === undefined ? '' : raw.author).trim().slice(0, 80);
    var genre = String(raw.genre === null || raw.genre === undefined ? '' : raw.genre).trim().slice(0, 30);
    var memo = String(raw.memo === null || raw.memo === undefined ? '' : raw.memo).slice(0, 2000);

    var work = {
      id: raw.id ? String(raw.id) : uid('w'),
      title: title,
      author: author,
      genre: genre,
      memo: memo,
      platformId: platformId,
      type: type,
      status: status,
      serialStatus: serial,
      workId: raw.workId !== null && raw.workId !== undefined && String(raw.workId) !== '' ? String(raw.workId) : null,
      slug: raw.slug !== null && raw.slug !== undefined && String(raw.slug) !== '' ? String(raw.slug) : null,
      kind: raw.kind ? String(raw.kind) : null,
      episodeId: raw.episodeId ? String(raw.episodeId) : null,
      url: PLATFORMS.isHttpUrl(raw.url) ? String(raw.url).trim() : '',
      sourceUrl: PLATFORMS.isHttpUrl(raw.sourceUrl) ? String(raw.sourceUrl).trim() : '',
      readEp: readEp,
      latestEp: latestEp,
      freeEp: freeEp,
      paidPreviewEp: paidPreviewEp,
      lastReadAt: (typeof raw.lastReadAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastReadAt)) ? raw.lastReadAt : null,
      createdAt: (typeof raw.createdAt === 'string' && raw.createdAt) ? raw.createdAt : nowISO(),
      updatedAt: (typeof raw.updatedAt === 'string' && raw.updatedAt) ? raw.updatedAt : nowISO(),
      isSample: !!raw.isSample,
      linkedWorkId: raw.linkedWorkId ? String(raw.linkedWorkId) : null
    };

    if (!work.url && p) {
      work.url = PLATFORMS.buildDetailUrl(work) || p.homeUrl || '';
      if (work.url && !PLATFORMS.isHttpUrl(work.url)) work.url = '';
    }
    return work;
  }

  /** 끊어진 연결 정리 + 한쪽만 연결된 경우 양방향으로 보정 */
  function repairLinks(works) {
    var byId = {};
    works.forEach(function (w) { byId[w.id] = w; });
    works.forEach(function (w) {
      if (w.linkedWorkId && (w.linkedWorkId === w.id || !byId[w.linkedWorkId])) w.linkedWorkId = null;
    });
    works.forEach(function (w) {
      if (w.linkedWorkId) {
        var partner = byId[w.linkedWorkId];
        if (partner && partner.linkedWorkId !== w.id) partner.linkedWorkId = w.id;
      }
    });
    return works;
  }

  function migrateState(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var version = parseInt(raw.schemaVersion, 10) || 1;
    if (version > SCHEMA_VERSION) {
      // 미래 스키마도 읽을 수 있는 범위에서 최선으로 변환한다.
      version = SCHEMA_VERSION;
    }
    var works = [];
    var seenIds = {};
    if (Array.isArray(raw.works)) {
      raw.works.forEach(function (item) {
        if (!item || typeof item !== 'object') return;
        var w = normalizeWork(item);
        if (seenIds[w.id]) w.id = uid('w');
        seenIds[w.id] = true;
        if (!PLATFORMS.get(w.platformId)) return; // 지원하지 않는 플랫폼 항목은 건너뜀
        works.push(w);
      });
    }
    repairLinks(works);

    var settings = (raw.settings && typeof raw.settings === 'object') ? raw.settings : {};
    var theme = (settings.theme === 'dark' || settings.theme === 'light') ? settings.theme : null;
    if (!theme) {
      var pref = document.documentElement.getAttribute('data-theme');
      theme = pref === 'dark' ? 'dark' : 'light';
    }
    var viewMode = settings.viewMode === 'list' ? 'list' : 'card';
    var sort = 'recent';
    SORTS.forEach(function (s) { if (s.id === settings.sort) sort = s.id; });

    var meta = (raw.meta && typeof raw.meta === 'object') ? raw.meta : {};
    return {
      schemaVersion: SCHEMA_VERSION,
      works: works,
      settings: { theme: theme, viewMode: viewMode, sort: sort },
      meta: {
        lastBackupAt: meta.lastBackupAt || null,
        lastImportAt: meta.lastImportAt || null,
        lastSnapshotAt: meta.lastSnapshotAt || null,
        lastRestoreAt: meta.lastRestoreAt || null,
        createdAt: meta.createdAt || nowISO(),
        updatedAt: meta.updatedAt || nowISO()
      }
    };
  }

  function initialTheme() {
    var pref = document.documentElement.getAttribute('data-theme');
    if (pref === 'dark' || pref === 'light') return pref;
    try {
      return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
    } catch (e) { return 'light'; }
  }

  function createInitialState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      works: buildSampleWorks().map(normalizeWork),
      settings: { theme: initialTheme(), viewMode: 'card', sort: 'recent' },
      meta: {
        lastBackupAt: null, lastImportAt: null, lastSnapshotAt: null, lastRestoreAt: null,
        createdAt: nowISO(), updatedAt: nowISO()
      }
    };
  }

  function loadStateOrInit() {
    var raw = null;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        var parsed = JSON.parse(raw);
        var migrated = migrateState(parsed);
        if (migrated) { migrated._fresh = false; return migrated; }
      } catch (e) { /* 손상된 저장값 → 새로 시작 */ }
    }
    var fresh = createInitialState();
    fresh._fresh = true;
    return fresh;
  }

  function saveState() {
    try {
      state.meta.updatedAt = nowISO();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      showToast('저장에 실패했어요. 브라우저 저장 공간을 확인해 주세요.');
      return false;
    }
  }

  /* ============================================================
   * 3) 샘플 데이터 — "샘플(테스트용 가상 데이터)"
   *    제목·작가·링크는 모두 가상이며 실제 작품과 무관합니다.
   * ============================================================ */
  function buildSampleWorks() {
    function s(o) {
      // 샘플 공통 기본값
      var base = {
        author: '샘플 작가', genre: '판타지', memo: '', status: 'reading', serialStatus: 'ongoing',
        readEp: 0, latestEp: 0, freeEp: 0, paidPreviewEp: 0, lastReadAt: null,
        isSample: true, linkedWorkId: null,
        createdAt: '2026-12-01T09:00:00.000Z', updatedAt: '2026-12-01T09:00:00.000Z'
      };
      var out = {};
      Object.keys(base).forEach(function (k) { out[k] = base[k]; });
      Object.keys(o).forEach(function (k) { out[k] = o[k]; });
      return out;
    }
    var kakaoSlug = '천공의-도서관';
    var works = [
      s({
        id: 'sample-naver-webtoon', title: '달빛 아래 회계 장부', author: '샘플 작가 하나', genre: '판타지',
        memo: '샘플 메모: 월·목 연재. 8화부터 이어서 보기.', platformId: 'naver-webtoon', type: 'webtoon',
        status: 'reading', serialStatus: 'ongoing', workId: '900101',
        url: 'https://comic.naver.com/webtoon/list?titleId=900101',
        readEp: 7, latestEp: 12, freeEp: 10, paidPreviewEp: 0, lastReadAt: '2026-12-27',
        linkedWorkId: 'sample-naver-series',
        createdAt: '2026-12-01T09:00:00.000Z', updatedAt: '2026-12-27T10:00:00.000Z'
      }),
      s({
        id: 'sample-naver-series', title: '달빛 아래 회계 장부 (원작 소설)', author: '샘플 작가 하나', genre: '판타지',
        memo: '샘플 메모: 웹툰의 원작 웹소설.', platformId: 'naver-series', type: 'novel',
        status: 'reading', serialStatus: 'ongoing', workId: '900102', kind: 'novel',
        url: 'https://series.naver.com/novel/detail.series?productNo=900102',
        readEp: 40, latestEp: 61, freeEp: 30, paidPreviewEp: 15, lastReadAt: '2026-12-26',
        linkedWorkId: 'sample-naver-webtoon',
        createdAt: '2026-12-01T09:10:00.000Z', updatedAt: '2026-12-26T21:00:00.000Z'
      }),
      s({
        id: 'sample-kakao-page', title: '붉은 검의 기록', author: '샘플 작가 둘', genre: '무협',
        memo: '샘플 메모: 완독한 작품.', platformId: 'kakao-page', type: 'webtoon',
        status: 'completed', serialStatus: 'completed', workId: '900201',
        url: 'https://page.kakao.com/content/900201',
        readEp: 82, latestEp: 82, freeEp: 82, paidPreviewEp: 0, lastReadAt: '2026-12-10',
        createdAt: '2026-11-20T09:00:00.000Z', updatedAt: '2026-12-10T09:00:00.000Z'
      }),
      s({
        id: 'sample-kakao-webtoon', title: '천공의 도서관', author: '샘플 작가 셋', genre: '판타지',
        memo: '샘플 메모: 관심 작품 — 아직 1화도 보지 않았어요.', platformId: 'kakao-webtoon', type: 'webtoon',
        status: 'interested', serialStatus: 'ongoing', workId: '900301', slug: kakaoSlug,
        url: 'https://webtoon.kakao.com/content/' + encodeURIComponent(kakaoSlug) + '/900301',
        readEp: 0, latestEp: 9, freeEp: 3, paidPreviewEp: 6, lastReadAt: null,
        createdAt: '2026-12-18T09:00:00.000Z', updatedAt: '2026-12-25T08:30:00.000Z'
      }),
      s({
        id: 'sample-munpia', title: '한밤의 편의점', author: '샘플 작가 넷', genre: '현대',
        memo: '샘플 메모: 보류 중 — 50화까지 읽음.', platformId: 'munpia', type: 'novel',
        status: 'paused', serialStatus: 'ongoing', workId: '900401',
        url: 'https://www.munpia.com/novel/detail/900401',
        readEp: 50, latestEp: 80, freeEp: 20, paidPreviewEp: 40, lastReadAt: '2026-11-30',
        createdAt: '2026-11-01T09:00:00.000Z', updatedAt: '2026-11-30T12:00:00.000Z'
      }),
      s({
        id: 'sample-novelpia', title: '별을 삼킨 소녀', author: '샘플 작가 다섯', genre: '로맨스',
        memo: '샘플 메모: 매일 연재.', platformId: 'novelpia', type: 'novel',
        status: 'reading', serialStatus: 'ongoing', workId: '900501',
        url: 'https://novelpia.com/novel/900501',
        readEp: 19, latestEp: 34, freeEp: 15, paidPreviewEp: 19, lastReadAt: '2026-12-27',
        createdAt: '2026-11-15T09:00:00.000Z', updatedAt: '2026-12-27T18:00:00.000Z'
      }),
      s({
        id: 'sample-ridi', title: '왕관 없는 기사', author: '샘플 작가 여섯', genre: '판타지',
        memo: '샘플 메모: 휴재 중.', platformId: 'ridi', type: 'novel',
        status: 'reading', serialStatus: 'hiatus', workId: '900601',
        url: 'https://ridibooks.com/books/900601',
        readEp: 24, latestEp: 30, freeEp: 10, paidPreviewEp: 15, lastReadAt: '2026-12-20',
        createdAt: '2026-11-10T09:00:00.000Z', updatedAt: '2026-12-20T07:00:00.000Z'
      }),
      s({
        id: 'sample-joara', title: '잊힌 이름의 서', author: '샘플 작가 일곱', genre: '미스터리',
        memo: '샘플 메모: 보류 중.', platformId: 'joara', type: 'novel',
        status: 'paused', serialStatus: 'ongoing', workId: '900701',
        url: 'https://www.joara.com/book/900701',
        readEp: 5, latestEp: 22, freeEp: 5, paidPreviewEp: 10, lastReadAt: '2026-12-05',
        createdAt: '2026-11-05T09:00:00.000Z', updatedAt: '2026-12-05T14:00:00.000Z'
      }),
      s({
        id: 'sample-lezhin', title: '유리 정원', author: '샘플 작가 여덟', genre: '드라마',
        memo: '샘플 메모: 하차한 작품.', platformId: 'lezhin', type: 'webtoon',
        status: 'dropped', serialStatus: 'completed', slug: 'glass-garden',
        url: 'https://www.lezhin.com/ko/comic/glass-garden',
        readEp: 3, latestEp: 15, freeEp: 5, paidPreviewEp: 0, lastReadAt: '2026-11-12',
        createdAt: '2026-11-02T09:00:00.000Z', updatedAt: '2026-11-12T11:00:00.000Z'
      }),
      s({
        id: 'sample-toomics', title: '겨울 숲의 주인', author: '샘플 작가 아홉', genre: '판타지',
        memo: '샘플 메모: 관심 작품.', platformId: 'toomics', type: 'webtoon',
        status: 'interested', serialStatus: 'ongoing', workId: '900901',
        url: 'https://www.toomics.com/webtoon/episode/toon/900901',
        readEp: 0, latestEp: 6, freeEp: 6, paidPreviewEp: 0, lastReadAt: null,
        createdAt: '2026-12-20T09:00:00.000Z', updatedAt: '2026-12-24T09:00:00.000Z'
      }),
      s({
        id: 'sample-toptoon', title: '작은 마법사의 가게', author: '샘플 작가 열', genre: '일상',
        memo: '샘플 메모: 완독!', platformId: 'toptoon', type: 'webtoon',
        status: 'completed', serialStatus: 'completed', slug: 'little-mage-shop',
        url: 'https://toptoon.com/comic/ep_list/little-mage-shop',
        readEp: 45, latestEp: 45, freeEp: 30, paidPreviewEp: 0, lastReadAt: '2026-12-02',
        createdAt: '2026-11-08T09:00:00.000Z', updatedAt: '2026-12-02T10:00:00.000Z'
      }),
      s({
        id: 'sample-royalroad', title: 'The Lantern Keeper', author: 'Sample Author', genre: '판타지',
        memo: '샘플 메모: English original serial.', platformId: 'royalroad', type: 'novel',
        status: 'reading', serialStatus: 'ongoing', workId: '900111', slug: 'the-lantern-keeper',
        url: 'https://www.royalroad.com/fiction/900111/the-lantern-keeper',
        readEp: 10, latestEp: 18, freeEp: 5, paidPreviewEp: 8, lastReadAt: '2026-12-22',
        createdAt: '2026-11-18T09:00:00.000Z', updatedAt: '2026-12-22T16:00:00.000Z'
      })
    ];
    return works;
  }

  /* ============================================================
   * 4) 계산·필터·정렬
   * ============================================================ */
  function calcUnread(w) {
    var latest = parseInt(w.latestEp, 10) || 0;
    var read = parseInt(w.readEp, 10) || 0;
    return Math.max(0, latest - read);
  }

  function calcProgress(w) {
    var latest = parseInt(w.latestEp, 10) || 0;
    var read = parseInt(w.readEp, 10) || 0;
    if (latest <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((read / latest) * 100)));
  }

  /** 다음에 읽을 회차 정보 — 무료 공개 회차 vs 유료 회차(미리보기) 구분 */
  function getNextEpisodeInfo(w) {
    var latest = Math.max(0, parseInt(w.latestEp, 10) || 0);
    var read = Math.min(latest, Math.max(0, parseInt(w.readEp, 10) || 0));
    var free = Math.max(0, parseInt(w.freeEp, 10) || 0);
    var paid = Math.max(0, parseInt(w.paidPreviewEp, 10) || 0);
    var next = read + 1;
    if (latest <= 0) {
      return { next: null, kind: 'none', label: '최신 회차 정보 없음', note: '최신 공개 회차를 입력하면 다음 회차를 안내해요.' };
    }
    if (read >= latest) {
      return { next: null, kind: 'done', label: '최신화까지 읽음', note: '새 회차가 올라오면 다시 표시돼요.' };
    }
    if (next <= free) {
      return { next: next, kind: 'free', label: '무료 공개 회차', note: '무료 공개 구간이에요. 공식 플랫폼에서 열람하세요.' };
    }
    return {
      next: next, kind: 'paid',
      label: paid > 0 ? '유료 회차 · 미리보기 구간' : '유료 회차',
      note: '무료 공개 이후 회차예요. 결제·열람은 공식 플랫폼에서 진행돼요.'
    };
  }

  function parseCountInput(raw) {
    var s = String(raw === null || raw === undefined ? '' : raw).trim();
    if (s === '') return { ok: true, value: 0 };
    if (!/^\d+$/.test(s)) return { ok: false, value: 0 };
    return { ok: true, value: Math.min(999999, parseInt(s, 10)) };
  }

  function validateCounts(readEp, latestEp, freeEp, paidPreviewEp) {
    var errs = [];
    if (readEp > latestEp) errs.push('감상 회차는 최신 공개 회차보다 클 수 없어요.');
    if (freeEp > latestEp) errs.push('무료 공개 회차는 최신 공개 회차보다 클 수 없어요.');
    if (freeEp + paidPreviewEp > latestEp) errs.push('무료 공개 회차 + 유료 미리보기 회차가 최신 공개 회차를 넘을 수 없어요.');
    return errs;
  }

  function getComparator(sortId) {
    var collator = null;
    try { collator = new Intl.Collator('ko'); } catch (e) { collator = null; }
    function cmpTitle(a, b) {
      return collator ? collator.compare(a.title, b.title) : (a.title < b.title ? -1 : (a.title > b.title ? 1 : 0));
    }
    function upd(w) { return parseDateSafe(w.updatedAt) || 0; }
    function readT(w) { return parseDateSafe(w.lastReadAt) || 0; }
    switch (sortId) {
      case 'unread':
        return function (a, b) { return (calcUnread(b) - calcUnread(a)) || cmpTitle(a, b); };
      case 'recent':
        return function (a, b) { return (readT(b) - readT(a)) || (upd(b) - upd(a)) || cmpTitle(a, b); };
      case 'updated':
        return function (a, b) { return (upd(b) - upd(a)) || cmpTitle(a, b); };
      case 'title':
        return cmpTitle;
      case 'progress':
        return function (a, b) { return (calcProgress(b) - calcProgress(a)) || cmpTitle(a, b); };
      default:
        return function (a, b) { return (upd(b) - upd(a)) || cmpTitle(a, b); };
    }
  }

  function getFilteredSortedWorks() {
    var f = ui.filters;
    var q = normText(f.search);
    var list = state.works.filter(function (w) {
      if (f.platform !== 'all' && w.platformId !== f.platform) return false;
      if (f.type !== 'all' && w.type !== f.type) return false;
      if (f.status !== 'all' && w.status !== f.status) return false;
      if (f.unreadOnly && calcUnread(w) <= 0) return false;
      if (q) {
        var hay = normText(w.title + ' ' + w.author + ' ' + w.memo);
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    list.sort(getComparator(ui.sort));
    return list;
  }

  /* ============================================================
   * 5) 렌더링
   * ============================================================ */
  function platformBadge(p) {
    if (!p) return '<span class="badge badge-type">알 수 없는 플랫폼</span>';
    return '<span class="badge badge-platform" style="--brand:' + esc(p.brand) + ';--on-brand:' + esc(p.onBrand) + '">' + esc(p.name) + '</span>';
  }

  function coverHTML(w, small) {
    var p = PLATFORMS.get(w.platformId);
    var style = '--brand:' + esc(p ? p.brand : '#80858f') + ';--on-brand:' + esc(p ? p.onBrand : '#ffffff');
    var iconId = w.type === 'novel' ? 'i-book' : 'i-panel';
    var shortTitle = w.title.length > 16 ? w.title.slice(0, 16) + '…' : w.title;
    return '<div class="cover' + (small ? ' cover-sm' : '') + '" style="' + style + '" aria-hidden="true">' +
      '<svg class="icon"><use href="#' + iconId + '"></use></svg>' +
      '<span class="cover-title">' + esc(shortTitle) + '</span>' +
      '</div>';
  }

  function badgesHTML(w) {
    var p = PLATFORMS.get(w.platformId);
    var parts = [
      platformBadge(p),
      '<span class="badge badge-type">' + esc(typeLabel(w.type)) + '</span>',
      '<span class="badge badge-serial-' + esc(w.serialStatus) + '">' + esc(serialLabel(w.serialStatus)) + '</span>',
      '<span class="badge badge-status-' + esc(w.status) + '">' + esc(statusLabel(w.status)) + '</span>'
    ];
    if (w.isSample) parts.push('<span class="badge badge-sample" title="테스트용 가상 데이터">샘플(테스트용 가상 데이터)</span>');
    return '<div class="badge-row">' + parts.join('') + '</div>';
  }

  function progressHTML(w, unread, progress) {
    var latest = parseInt(w.latestEp, 10) || 0;
    var read = parseInt(w.readEp, 10) || 0;
    var unreadBadge = unread > 0
      ? '<span class="badge badge-unread">' + unread + '화 남음</span>'
      : (latest > 0 ? '<span class="badge badge-free">밀린 회차 없음</span>' : '<span class="badge badge-type">회차 미입력</span>');
    return '<div class="progress-block">' +
      '<div class="progress-top"><span>읽은 <b>' + read + '</b>화 · 최신 <b>' + latest + '</b>화</span>' + unreadBadge + '</div>' +
      '<div class="progress" role="progressbar" aria-label="' + esc(w.title) + ' 진행률" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progress + '" aria-valuetext="' + read + '화 / ' + latest + '화 (' + progress + '%)">' +
        '<div class="progress-fill" style="width:' + progress + '%"></div>' +
      '</div>' +
      '<div class="progress-meta">진행률 ' + progress + '% · 마지막 감상 ' + formatDate(w.lastReadAt) + '</div>' +
      '</div>';
  }

  function chipsHTML(w, nextInfo) {
    var chips = [];
    if (w.freeEp > 0) chips.push('<span class="chip chip-free">무료 공개 ' + w.freeEp + '화</span>');
    if (w.paidPreviewEp > 0) chips.push('<span class="chip chip-paid">유료 미리보기 ' + w.paidPreviewEp + '화</span>');
    if (nextInfo.kind === 'free') chips.push('<span class="chip chip-next">다음 ' + nextInfo.next + '화 · 무료 공개</span>');
    else if (nextInfo.kind === 'paid') chips.push('<span class="chip chip-paid">다음 ' + nextInfo.next + '화 · 유료 회차</span>');
    else if (nextInfo.kind === 'done') chips.push('<span class="chip chip-free">최신화까지 읽음</span>');
    else chips.push('<span class="chip chip-next">최신 회차 정보 없음</span>');
    return '<div class="ep-meta">' + chips.join('') + '</div>';
  }

  function nextBadgeHTML(w) {
    var info = getNextEpisodeInfo(w);
    if (info.kind === 'free') return '<span class="badge badge-free">다음 ' + info.next + '화 · 무료 공개</span>';
    if (info.kind === 'paid') return '<span class="badge badge-paid">다음 ' + info.next + '화 · 유료 회차</span>';
    if (info.kind === 'done') return '<span class="badge badge-free">최신화까지 읽음</span>';
    return '<span class="badge badge-type">최신 회차 정보 없음</span>';
  }

  function linkedButtonHTML(linked) {
    var label = (linked.type === 'novel' ? '원작 웹소설' : '웹툰') + ' · ' + linked.title;
    return '<button type="button" class="link-work-btn" data-action="focus-work" data-id="' + esc(linked.id) + '" aria-label="연결된 작품 ' + esc(linked.title) + ' 보기">' +
      '<svg class="icon" aria-hidden="true"><use href="#i-link"></use></svg>' +
      '<span class="link-work-label">' + esc(label) + '</span></button>';
  }

  function continueButtonHTML(w, cont) {
    var p = PLATFORMS.get(w.platformId);
    if (!PLATFORMS.isHttpUrl(cont.url)) {
      return '<span class="btn btn-sm btn-primary" aria-disabled="true">이어보기</span>';
    }
    var aria = cont.target === 'episode'
      ? '이어보기: ' + (p ? p.name : '') + ' ' + cont.nextEpisode + '화 공식 페이지 새 탭에서 열기'
      : '이어보기: ' + (p ? p.name : '') + ' 작품 페이지 새 탭에서 열기';
    return '<a class="btn btn-sm btn-primary" href="' + esc(cont.url) + '" target="_blank" rel="noopener noreferrer" data-continue-id="' + esc(w.id) + '" data-continue-target="' + cont.target + '" aria-label="' + esc(aria) + '">' +
      '<svg class="icon" aria-hidden="true"><use href="#i-play"></use></svg>이어보기</a>';
  }

  function actionsRowHTML(w, cont) {
    return '<div class="card-actions">' +
      '<button type="button" class="btn btn-sm" data-action="dec" data-id="' + esc(w.id) + '" aria-label="' + esc(w.title) + ' 감상 회차 1화 줄이기">−1화</button>' +
      '<button type="button" class="btn btn-sm" data-action="inc" data-id="' + esc(w.id) + '" aria-label="' + esc(w.title) + ' 감상 회차 1화 늘리기">+1화</button>' +
      '<button type="button" class="btn btn-sm btn-soft" data-action="mark-all" data-id="' + esc(w.id) + '" aria-label="' + esc(w.title) + ' 최신화까지 읽음으로 표시">최신화까지</button>' +
      continueButtonHTML(w, cont) +
      '<span class="spacer"></span>' +
      '<button type="button" class="icon-btn" data-action="edit" data-id="' + esc(w.id) + '" aria-label="' + esc(w.title) + ' 수정" title="수정">' +
        '<svg class="icon" aria-hidden="true"><use href="#i-edit"></use></svg></button>' +
      '<button type="button" class="icon-btn icon-btn-danger" data-action="delete" data-id="' + esc(w.id) + '" aria-label="' + esc(w.title) + ' 삭제" title="삭제">' +
        '<svg class="icon" aria-hidden="true"><use href="#i-trash"></use></svg></button>' +
      '</div>';
  }

  function officialLinkHTML(w) {
    if (!PLATFORMS.isHttpUrl(w.url)) return '<span>공식 페이지 링크 없음</span>';
    return '<a class="text-link" href="' + esc(w.url) + '" target="_blank" rel="noopener noreferrer" data-official-id="' + esc(w.id) + '">공식 페이지 ' +
      '<svg class="icon" aria-hidden="true"><use href="#i-external"></use></svg></a>';
  }

  function workCardHTML(w) {
    var unread = calcUnread(w);
    var progress = calcProgress(w);
    var nextInfo = getNextEpisodeInfo(w);
    var cont = PLATFORMS.getContinueInfo(w);
    var linked = w.linkedWorkId ? findWork(w.linkedWorkId) : null;
    var sub = (w.author || '작가 미입력') + (w.genre ? ' · ' + w.genre : '');
    return '<article class="work-card" data-work-id="' + esc(w.id) + '" data-sample="' + (w.isSample ? '1' : '0') + '">' +
      '<div class="work-top">' + coverHTML(w) +
        '<div class="work-info">' + badgesHTML(w) +
          '<h3 class="work-title">' + esc(w.title) + '</h3>' +
          '<p class="work-sub">' + esc(sub) + '</p>' +
        '</div>' +
      '</div>' +
      progressHTML(w, unread, progress) +
      chipsHTML(w, nextInfo) +
      (w.memo ? '<p class="memo">' + esc(w.memo) + '</p>' : '') +
      (linked ? '<div class="link-row">' + linkedButtonHTML(linked) + '</div>' : '') +
      actionsRowHTML(w, cont) +
      '<div class="official-row"><span>공식 페이지</span>' + officialLinkHTML(w) + '</div>' +
      '</article>';
  }

  function workRowHTML(w) {
    var unread = calcUnread(w);
    var progress = calcProgress(w);
    var nextInfo = getNextEpisodeInfo(w);
    var cont = PLATFORMS.getContinueInfo(w);
    var linked = w.linkedWorkId ? findWork(w.linkedWorkId) : null;
    var sub = (w.author || '작가 미입력') + (w.genre ? ' · ' + w.genre : '');
    return '<article class="work-row" data-work-id="' + esc(w.id) + '" data-sample="' + (w.isSample ? '1' : '0') + '">' +
      '<div class="work-top">' + coverHTML(w, true) +
        '<div class="work-info">' + badgesHTML(w) +
          '<h3 class="work-title">' + esc(w.title) + '</h3>' +
          '<p class="work-sub">' + esc(sub) + '</p>' +
        '</div>' +
      '</div>' +
      progressHTML(w, unread, progress) +
      chipsHTML(w, nextInfo) +
      (w.memo ? '<p class="memo">' + esc(w.memo) + '</p>' : '') +
      (linked ? '<div class="link-row">' + linkedButtonHTML(linked) + '</div>' : '') +
      actionsRowHTML(w, cont) +
      '<div class="official-row"><span>공식 페이지</span>' + officialLinkHTML(w) + '</div>' +
      '</article>';
  }

  function emptyStateHTML(title, text, actionsHTML) {
    return '<div class="empty">' +
      '<svg class="mascot empty-mascot" viewBox="0 0 64 64" role="img" aria-label="이어봄 책갈피 마스코트"><use href="#mascot-bookmark"></use></svg>' +
      '<h3>' + esc(title) + '</h3>' +
      '<p>' + esc(text) + '</p>' +
      '<div class="empty-actions">' + (actionsHTML || '') + '</div>' +
      '</div>';
  }

  /* ---------- 대시보드 ---------- */
  function renderDashboard() {
    var works = state.works;
    var readingCount = works.filter(function (w) { return w.status === 'reading'; }).length;
    var completedCount = works.filter(function (w) { return w.status === 'completed'; }).length;
    var unreadTotal = works.reduce(function (sum, w) { return sum + calcUnread(w); }, 0);

    var counts = {};
    PLATFORMS.list.forEach(function (p) { counts[p.id] = 0; });
    works.forEach(function (w) { if (counts[w.platformId] !== undefined) counts[w.platformId] += 1; });
    var platformsWithWorks = PLATFORMS.list.filter(function (p) { return counts[p.id] > 0; });

    var recent = works.slice().sort(function (a, b) {
      var d = (parseDateSafe(b.updatedAt) || 0) - (parseDateSafe(a.updatedAt) || 0);
      if (d) return d;
      return a.title < b.title ? -1 : (a.title > b.title ? 1 : 0);
    }).slice(0, 5);

    var todayList = works.filter(function (w) { return w.serialStatus !== 'completed' && calcUnread(w) > 0; })
      .sort(function (a, b) { return (calcUnread(b) - calcUnread(a)) || ((parseDateSafe(b.updatedAt) || 0) - (parseDateSafe(a.updatedAt) || 0)); })
      .slice(0, 8);

    var heroText;
    if (!works.length) heroText = '아직 서재가 비어 있어요. 첫 작품을 등록하거나 샘플 데이터를 불러와 보세요.';
    else if (unreadTotal > 0) heroText = '오늘은 ' + unreadTotal + '화가 기다리고 있어요. 한 화씩 가볍게 이어가요.';
    else heroText = '밀린 회차가 없어요. 여유롭게 다음 작품을 둘러볼까요?';

    var html = '<div class="view-head"><h2 class="view-title">대시보드</h2><p class="view-desc">읽는 중인 작품과 밀린 회차를 한눈에 확인해요.</p></div>';

    html += '<section class="hero" aria-label="오늘의 감상 안내">' +
      '<svg class="mascot hero-mascot" viewBox="0 0 64 64" role="img" aria-label="이어봄 책갈피 마스코트"><use href="#mascot-bookmark"></use></svg>' +
      '<div><p class="hero-title">이어봄이 챙겨드릴게요</p><p class="hero-text">' + esc(heroText) + '</p></div>' +
      '</section>';

    html += '<div class="stats-grid" role="group" aria-label="서재 요약">' +
      '<button type="button" class="stat-card" data-action="stat-filter" data-filter="reading" aria-label="감상 중인 작품 ' + readingCount + '개, 서재에서 보기">' +
        '<span class="stat-value" id="stat-reading">' + readingCount + '</span>' +
        '<span class="stat-label">감상 중인 작품</span><span class="stat-hint">상태가 ‘감상 중’인 작품</span></button>' +
      '<button type="button" class="stat-card" data-action="stat-filter" data-filter="unread" aria-label="읽지 않은 신규 회차 ' + unreadTotal + '화, 서재에서 보기">' +
        '<span class="stat-value stat-value-accent" id="stat-unread">' + unreadTotal + '</span>' +
        '<span class="stat-label">읽지 않은 신규 회차</span><span class="stat-hint">서재 전체 합계</span></button>' +
      '<button type="button" class="stat-card" data-action="stat-filter" data-filter="completed" aria-label="완독 작품 ' + completedCount + '개, 서재에서 보기">' +
        '<span class="stat-value" id="stat-completed">' + completedCount + '</span>' +
        '<span class="stat-label">완독 작품</span><span class="stat-hint">상태가 ‘완독’인 작품</span></button>' +
      '</div>';

    if (!works.length) {
      html += emptyStateHTML('아직 등록된 작품이 없어요', '작품 URL을 붙여넣어 등록하거나, 기능을 먼저 둘러볼 수 있게 샘플 데이터를 불러와 보세요.',
        '<button type="button" class="btn btn-primary" data-action="open-add"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg>작품 등록</button>' +
        '<button type="button" class="btn" data-action="sample-reload">샘플 다시 불러오기</button>');
      return html;
    }

    // 플랫폼 분포
    html += '<section class="card" style="margin-bottom:14px" aria-labelledby="sec-platforms">' +
      '<h3 class="section-title" id="sec-platforms">플랫폼별 작품 수 <span class="muted-count">' + platformsWithWorks.length + '개 플랫폼</span></h3>';
    if (platformsWithWorks.length) {
      html += '<div class="platform-chips">' + platformsWithWorks.map(function (p) {
        return '<button type="button" class="platform-chip" data-action="platform-filter" data-platform="' + esc(p.id) + '" style="--brand:' + esc(p.brand) + '" aria-label="' + esc(p.name) + ' ' + counts[p.id] + '개 작품, 서재에서 보기">' +
          '<span class="dot" aria-hidden="true"></span>' + esc(p.name) + '<span class="count">' + counts[p.id] + '</span></button>';
      }).join('') + '</div><p class="chips-hint">플랫폼 이름을 누르면 내 서재가 해당 플랫폼으로 필터돼요.</p>';
    } else {
      html += '<p class="chips-hint">등록된 작품이 없어요.</p>';
    }
    html += '</section>';

    html += '<div class="dash-grid">';

    // 오늘 읽을 수 있는 작품
    html += '<section class="card" aria-labelledby="sec-today">' +
      '<h3 class="section-title" id="sec-today">오늘 읽을 수 있는 작품 <span class="muted-count">연재 중·미감상 회차 있음 · ' + todayList.length + '개</span></h3>';
    if (todayList.length) {
      html += '<div class="stack-list">' + todayList.map(function (w) {
        var cont = PLATFORMS.getContinueInfo(w);
        var p = PLATFORMS.get(w.platformId);
        return '<div class="list-row">' +
          '<button type="button" class="row-open" data-action="focus-work" data-id="' + esc(w.id) + '">' +
            '<span class="row-title">' + esc(w.title) + '</span>' +
            '<span class="row-meta">' + platformBadge(p) + ' ' + nextBadgeHTML(w) + ' <span>' + calcUnread(w) + '화 남음</span></span>' +
          '</button>' +
          '<div class="row-actions">' +
            '<button type="button" class="btn btn-sm" data-action="inc" data-id="' + esc(w.id) + '" aria-label="' + esc(w.title) + ' +1화">+1화</button>' +
            continueButtonHTML(w, cont) +
          '</div>' +
        '</div>';
      }).join('') + '</div>';
    } else {
      html += '<p class="section-desc" style="margin:0">오늘 바로 이어 볼 작품이 없어요. 새 회차가 올라오거나 관심 작품을 추가하면 여기에 표시돼요.</p>';
    }
    html += '</section>';

    // 최근 업데이트
    html += '<section class="card" aria-labelledby="sec-recent">' +
      '<h3 class="section-title" id="sec-recent">최근 업데이트된 작품 <span class="muted-count">최근 5개</span></h3>' +
      '<div class="stack-list">' + recent.map(function (w) {
        var p = PLATFORMS.get(w.platformId);
        var unread = calcUnread(w);
        return '<div class="list-row">' +
          '<button type="button" class="row-open" data-action="focus-work" data-id="' + esc(w.id) + '">' +
            '<span class="row-title">' + esc(w.title) + '</span>' +
            '<span class="row-meta">' + platformBadge(p) + ' <span>' + esc(typeLabel(w.type)) + ' · 최신 ' + (parseInt(w.latestEp, 10) || 0) + '화 · ' + formatDate(w.updatedAt) + '</span></span>' +
          '</button>' +
          (unread > 0 ? '<div class="row-actions"><span class="badge badge-unread">' + unread + '화 남음</span></div>' : '') +
        '</div>';
      }).join('') + '</div>' +
      '</section>';

    html += '</div>';
    return html;
  }

  /* ---------- 서재 ---------- */
  function renderLibrary() {
    var f = ui.filters;
    var platformOpts = '<option value="all"' + (f.platform === 'all' ? ' selected' : '') + '>전체 플랫폼</option>' +
      PLATFORMS.list.map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (f.platform === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>';
      }).join('');
    var statusOpts = '<option value="all"' + (f.status === 'all' ? ' selected' : '') + '>전체 상태</option>' +
      STATUSES.map(function (s) {
        return '<option value="' + s.id + '"' + (f.status === s.id ? ' selected' : '') + '>' + esc(s.label) + '</option>';
      }).join('');
    var sortOpts = SORTS.map(function (s) {
      return '<option value="' + s.id + '"' + (ui.sort === s.id ? ' selected' : '') + '>' + esc(s.label) + '</option>';
    }).join('');

    var html = '<div class="view-head"><h2 class="view-title">내 서재</h2><p class="view-desc">작품별 진행 상황을 기록하고, 다음에 이어 볼 작품을 찾아보세요.</p></div>';

    html += '<div class="toolbar" role="search">' +
      '<div class="control control-full">' +
        '<label class="control-label" for="search-input">검색 (작품명 · 작가 · 메모)</label>' +
        '<div class="search-wrap">' +
          '<svg class="icon" aria-hidden="true"><use href="#i-search"></use></svg>' +
          '<input class="input" id="search-input" type="search" placeholder="작품명, 작가, 메모로 실시간 검색" autocomplete="off" value="' + esc(f.search) + '">' +
        '</div>' +
      '</div>' +
      '<div class="control">' +
        '<span class="control-label" id="type-filter-label">유형</span>' +
        '<div class="seg" role="group" aria-labelledby="type-filter-label">' +
          '<button type="button" data-action="filter-type" data-type="all" aria-pressed="' + (f.type === 'all' ? 'true' : 'false') + '">전체</button>' +
          '<button type="button" data-action="filter-type" data-type="webtoon" aria-pressed="' + (f.type === 'webtoon' ? 'true' : 'false') + '">웹툰</button>' +
          '<button type="button" data-action="filter-type" data-type="novel" aria-pressed="' + (f.type === 'novel' ? 'true' : 'false') + '">웹소설</button>' +
        '</div>' +
      '</div>' +
      '<div class="control">' +
        '<label class="control-label" for="filter-status">감상 상태</label>' +
        '<select class="select" id="filter-status">' + statusOpts + '</select>' +
      '</div>' +
      '<div class="control">' +
        '<label class="control-label" for="filter-platform">플랫폼</label>' +
        '<select class="select" id="filter-platform">' + platformOpts + '</select>' +
      '</div>' +
      '<div class="control">' +
        '<label class="control-label" for="sort-select">정렬</label>' +
        '<select class="select" id="sort-select">' + sortOpts + '</select>' +
      '</div>' +
      '<div class="control">' +
        '<span class="control-label" id="view-mode-label">보기 방식</span>' +
        '<div class="seg" role="group" aria-labelledby="view-mode-label">' +
          '<button type="button" data-action="view-mode" data-mode="card" aria-pressed="' + (state.settings.viewMode !== 'list' ? 'true' : 'false') + '">카드</button>' +
          '<button type="button" data-action="view-mode" data-mode="list" aria-pressed="' + (state.settings.viewMode === 'list' ? 'true' : 'false') + '">리스트</button>' +
        '</div>' +
      '</div>' +
      '<div class="control control-full" style="flex-direction:row;align-items:center;flex-wrap:wrap;gap:10px">' +
        '<label class="switch" for="filter-unread"><input type="checkbox" id="filter-unread"' + (f.unreadOnly ? ' checked' : '') + '>' +
          '<span class="switch-track" aria-hidden="true"></span><span>미감상 회차만 보기</span></label>' +
        '<button type="button" class="btn btn-sm btn-ghost" data-action="reset-filters" id="reset-filters-btn">필터 초기화</button>' +
      '</div>' +
    '</div>';

    html += '<div class="toolbar-foot">' +
      '<p class="result-count" id="result-count"></p>' +
      '<div class="active-filters" id="active-filters"></div>' +
    '</div>';

    html += '<div id="library-results" class="library ' + (state.settings.viewMode === 'list' ? 'list' : 'grid') + '"></div>';
    return html;
  }

  function renderActiveFiltersText() {
    var f = ui.filters;
    var parts = [];
    if (f.search.trim()) parts.push('검색 “' + esc(f.search.trim()) + '”');
    if (f.platform !== 'all') {
      var p = PLATFORMS.get(f.platform);
      parts.push('플랫폼 ' + esc(p ? p.name : f.platform));
    }
    if (f.type !== 'all') parts.push('유형 ' + esc(typeLabel(f.type)));
    if (f.status !== 'all') parts.push('상태 ' + esc(statusLabel(f.status)));
    if (f.unreadOnly) parts.push('미감상 회차만');
    return parts.length ? '적용된 필터: ' + parts.join(' · ') : '';
  }

  function renderLibraryEmpty() {
    if (!state.works.length) {
      return emptyStateHTML('서재가 비어 있어요', '작품 URL을 붙여넣어 첫 작품을 등록하거나, 샘플 데이터를 불러와 기능을 먼저 확인해 보세요.',
        '<button type="button" class="btn btn-primary" data-action="open-add"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg>작품 등록</button>' +
        '<button type="button" class="btn" data-action="sample-reload">샘플 다시 불러오기</button>');
    }
    return emptyStateHTML('조건에 맞는 작품이 없어요', '검색어나 필터를 바꿔 보거나, 필터를 초기화해 보세요.',
      '<button type="button" class="btn" data-action="reset-filters">필터 초기화</button>' +
      '<button type="button" class="btn btn-soft" data-action="open-add"><svg class="icon" aria-hidden="true"><use href="#i-plus"></use></svg>작품 등록</button>');
  }

  function updateLibraryResults() {
    var container = document.getElementById('library-results');
    if (!container) return;
    var list = getFilteredSortedWorks();
    container.className = 'library ' + (state.settings.viewMode === 'list' ? 'list' : 'grid');
    container.innerHTML = list.length
      ? list.map(function (w) { return state.settings.viewMode === 'list' ? workRowHTML(w) : workCardHTML(w); }).join('')
      : renderLibraryEmpty();
    var rc = document.getElementById('result-count');
    if (rc) rc.innerHTML = '총 <b>' + list.length + '</b>개 작품 (전체 ' + state.works.length + '개)';
    var af = document.getElementById('active-filters');
    if (af) af.innerHTML = renderActiveFiltersText();
    var resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) {
      var f = ui.filters;
      var hasFilter = !!(f.search.trim() || f.platform !== 'all' || f.type !== 'all' || f.status !== 'all' || f.unreadOnly);
      resetBtn.disabled = !hasFilter;
    }
    var tabs = document.getElementById('tab-library-count');
    if (tabs) tabs.textContent = String(state.works.length);
  }

  /* ---------- 백업·설정 ---------- */
  function renderData() {
    var meta = state.meta || {};
    var samples = state.works.filter(function (w) { return w.isSample; }).length;
    var real = state.works.length - samples;
    var snapText = '없음';
    var hasSnap = false;
    try {
      var rawSnap = localStorage.getItem(SNAPSHOT_KEY);
      if (rawSnap) {
        var sn = JSON.parse(rawSnap);
        if (sn && sn.savedAt) {
          snapText = formatDateTime(sn.savedAt) + ' · 작품 ' + (Array.isArray(sn.works) ? sn.works.length : 0) + '개';
          hasSnap = true;
        }
      }
    } catch (e) { /* 무시 */ }

    var html = '<div class="view-head"><h2 class="view-title">백업·설정</h2><p class="view-desc">기록은 이 브라우저(localStorage)에만 저장돼요. 파일로 백업해 두면 다른 기기에서도 복구할 수 있어요.</p></div>';

    html += '<div class="data-grid">' +
      '<section class="card span-all" aria-labelledby="sec-backup">' +
        '<h3 class="section-title" id="sec-backup">백업·복구</h3>' +
        '<p class="section-desc">JSON은 모든 정보(연결·메모 포함)를 그대로, CSV는 엑셀에서 읽기 좋은 표 형식(UTF-8 BOM)으로 내보내요.</p>' +
        '<div class="btn-grid">' +
          '<button type="button" class="btn btn-primary" id="btn-export-json" data-action="export-json"><svg class="icon" aria-hidden="true"><use href="#i-download"></use></svg>JSON 내보내기</button>' +
          '<button type="button" class="btn" id="btn-import-json" data-action="import-json"><svg class="icon" aria-hidden="true"><use href="#i-upload"></use></svg>JSON 가져오기</button>' +
          '<button type="button" class="btn" id="btn-export-csv" data-action="export-csv"><svg class="icon" aria-hidden="true"><use href="#i-download"></use></svg>CSV 내보내기</button>' +
          '<button type="button" class="btn" id="btn-import-csv" data-action="import-csv"><svg class="icon" aria-hidden="true"><use href="#i-upload"></use></svg>CSV 가져오기</button>' +
          '<button type="button" class="btn btn-soft" id="btn-quick-backup" data-action="quick-backup"><svg class="icon" aria-hidden="true"><use href="#i-refresh"></use></svg>빠른 백업(원클릭)</button>' +
          '<button type="button" class="btn btn-soft" id="btn-quick-restore" data-action="quick-restore"' + (hasSnap ? '' : ' disabled') + '><svg class="icon" aria-hidden="true"><use href="#i-undo"></use></svg>빠른 복구</button>' +
        '</div>' +
        '<dl class="kv" style="margin-top:14px">' +
          '<dt>마지막 JSON 백업</dt><dd id="meta-last-backup">' + esc(formatDateTime(meta.lastBackupAt)) + '</dd>' +
          '<dt>마지막 CSV 백업</dt><dd id="meta-last-csv-backup">' + esc(formatDateTime(meta.lastCsvBackupAt)) + '</dd>' +
          '<dt>마지막 가져오기</dt><dd id="meta-last-import">' + esc(formatDateTime(meta.lastImportAt)) + '</dd>' +
          '<dt>마지막 빠른 백업</dt><dd id="meta-last-snapshot">' + esc(snapText) + '</dd>' +
          '<dt>마지막 빠른 복구</dt><dd id="meta-last-restore">' + esc(formatDateTime(meta.lastRestoreAt)) + '</dd>' +
        '</dl>' +
      '</section>' +

      '<section class="card" aria-labelledby="sec-storage">' +
        '<h3 class="section-title" id="sec-storage">저장 정보</h3>' +
        '<dl class="kv">' +
          '<dt>저장 위치</dt><dd><code>' + STORAGE_KEY + '</code> (localStorage)</dd>' +
          '<dt>스키마 버전</dt><dd>v' + SCHEMA_VERSION + '</dd>' +
          '<dt>전체 작품</dt><dd id="meta-total-count">' + state.works.length + '개</dd>' +
          '<dt>실제 등록</dt><dd id="meta-real-count">' + real + '개</dd>' +
          '<dt>샘플 데이터</dt><dd id="meta-sample-count">' + samples + '개</dd>' +
        '</dl>' +
      '</section>' +

      '<section class="card" aria-labelledby="sec-sample">' +
        '<h3 class="section-title" id="sec-sample">샘플 데이터</h3>' +
        '<p class="section-desc">샘플은 화면과 기능을 확인하기 위한 <strong>테스트용 가상 데이터</strong>예요. 실제 작품·작가와 무관하며, 샘플 배지가 붙은 작품은 여기서 한 번에 정리할 수 있어요.</p>' +
        '<div class="btn-grid">' +
          '<button type="button" class="btn" id="btn-sample-reset" data-action="sample-reset"' + (samples === 0 ? ' disabled' : '') + '>샘플 데이터 초기화</button>' +
          '<button type="button" class="btn btn-soft" id="btn-sample-reload" data-action="sample-reload">샘플 다시 불러오기</button>' +
        '</div>' +
      '</section>' +

      '<section class="card danger-zone" aria-labelledby="sec-danger">' +
        '<h3 class="section-title" id="sec-danger">전체 초기화</h3>' +
        '<p class="section-desc">모든 작품 기록(실제·샘플 포함)을 지워요. 필요하면 먼저 JSON으로 백업해 주세요.</p>' +
        '<button type="button" class="btn btn-outline-danger" id="btn-clear-all" data-action="clear-all">모든 데이터 초기화</button>' +
      '</section>' +

      '<section class="card span-all" aria-labelledby="sec-notes">' +
        '<h3 class="section-title" id="sec-notes">알아두세요</h3>' +
        '<ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:13.5px;color:var(--text-muted)">' +
          '<li>실제 결제·열람은 기존 공식 플랫폼에서 진행돼요. 이어봄은 감상 기록만 관리하며 로그인 정보·비밀번호·쿠키·결제 정보를 수집하거나 저장하지 않아요.</li>' +
          '<li>브라우저 보안(CORS) 정책상 외부 플랫폼 페이지를 직접 읽어오지 않아요. URL 분석으로 <strong>플랫폼·작품 ID·제목 힌트</strong>만 자동 입력되고, 제목·작가·회차는 직접 입력해요.</li>' +
          '<li>모든 데이터는 이 기기의 브라우저 localStorage에만 저장되며 서버로 전송되지 않아요.</li>' +
        '</ul>' +
      '</section>' +
      '</div>';
    return html;
  }

  function render() {
    if (!state) return;
    ['dashboard', 'library', 'data'].forEach(function (v) {
      var tab = document.getElementById('tab-' + v);
      if (!tab) return;
      var active = v === ui.view;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    var countEl = document.getElementById('tab-library-count');
    if (countEl) countEl.textContent = String(state.works.length);

    var appView = document.getElementById('app-view');
    if (!appView) return;
    appView.setAttribute('aria-labelledby', 'tab-' + ui.view);

    if (ui.view === 'dashboard') {
      appView.innerHTML = renderDashboard();
    } else if (ui.view === 'library') {
      appView.innerHTML = renderLibrary();
      updateLibraryResults();
    } else {
      appView.innerHTML = renderData();
    }
    updateThemeButton();
  }

  function refreshAfterWorkChange() {
    if (ui.view === 'library') {
      var appView = document.getElementById('app-view');
      // 툴바 컨트롤 상태(필터 요약·결과 수)는 updateLibraryResults 가 갱신
      if (appView && !document.getElementById('library-results')) render(); else updateLibraryResults();
    } else {
      render();
    }
  }

  /* ============================================================
   * 6) 작품 등록·수정 모달
   * ============================================================ */
  function openModal(html, opts) {
    opts = opts || {};
    var root = document.getElementById('modal-root');
    ui.lastFocusEl = document.activeElement;
    root.innerHTML = html;
    ui.modal = opts.kind || 'modal';
    document.body.style.overflow = 'hidden';
    var modal = root.querySelector('.modal');
    if (modal) {
      var target = modal.querySelector('[data-autofocus]') ||
        modal.querySelector('button:not([disabled]), [href], input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])');
      if (target) { try { target.focus(); } catch (e) { /* 무시 */ } }
    }
  }

  function closeModal() {
    var root = document.getElementById('modal-root');
    if (root) root.innerHTML = '';
    ui.modal = null;
    ui.pendingConfirm = null;
    ui.pendingImport = null;
    ui.editingId = null;
    ui.lastDetected = null;
    ui.lastAutoTitle = '';
    document.body.style.overflow = '';
    if (ui.lastFocusEl && document.body.contains(ui.lastFocusEl)) {
      try { ui.lastFocusEl.focus(); } catch (e) { /* 무시 */ }
    }
    ui.lastFocusEl = null;
  }

  function openConfirm(opts) {
    ui.pendingConfirm = opts.onConfirm || null;
    var msg = esc(opts.message || '').replace(/\n/g, '<br>');
    openModal(
      '<div class="modal-backdrop" data-action="modal-backdrop">' +
        '<div class="modal modal-sm" role="dialog" aria-modal="true" aria-labelledby="confirm-title">' +
          '<div class="modal-head">' +
            '<h2 class="modal-title" id="confirm-title">' + esc(opts.title || '확인') + '</h2>' +
            '<button type="button" class="icon-btn" data-action="close-modal" aria-label="닫기"><svg class="icon" aria-hidden="true"><use href="#i-x"></use></svg></button>' +
          '</div>' +
          '<div class="modal-body"><p class="modal-message">' + msg + '</p></div>' +
          '<div class="modal-foot">' +
            '<button type="button" class="btn" data-action="close-modal" data-autofocus>취소</button>' +
            '<button type="button" class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-action="confirm-yes" id="confirm-yes">' + esc(opts.confirmLabel || '확인') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>',
      { kind: 'confirm' }
    );
  }

  function openNoticeModal(title, message) {
    openModal(
      '<div class="modal-backdrop" data-action="modal-backdrop">' +
        '<div class="modal modal-sm" role="alertdialog" aria-modal="true" aria-labelledby="notice-title">' +
          '<div class="modal-head">' +
            '<h2 class="modal-title" id="notice-title">' + esc(title) + '</h2>' +
            '<button type="button" class="icon-btn" data-action="close-modal" aria-label="닫기"><svg class="icon" aria-hidden="true"><use href="#i-x"></use></svg></button>' +
          '</div>' +
          '<div class="modal-body"><p class="modal-message" id="notice-message">' + esc(message) + '</p></div>' +
          '<div class="modal-foot"><button type="button" class="btn btn-primary" data-action="close-modal" data-autofocus>확인</button></div>' +
        '</div>' +
      '</div>',
      { kind: 'notice' }
    );
  }

  function showExistingDetection(w) {
    var box = document.getElementById('url-detect-result');
    if (!box) return;
    var p = PLATFORMS.get(w.platformId);
    var bits = [];
    if (!p) {
      box.className = 'detect-box is-warn';
      box.innerHTML = '<span>플랫폼을 먼저 선택해 주세요.</span>';
      return;
    }
    bits.push('<span class="detect-line">' + platformBadge(p) + '<strong>등록된 작품</strong></span>');
    var info = [];
    if (w.workId) info.push('작품 ID <code>' + esc(w.workId) + '</code>');
    if (w.slug) info.push('슬러그 <code>' + esc(w.slug) + '</code>');
    info.push('유형 ' + esc(typeLabel(w.type)));
    bits.push('<span>' + info.join(' · ') + '</span>');
    bits.push('<span>주소를 바꾸면 플랫폼과 작품 ID를 다시 분석해요.</span>');
    box.className = 'detect-box';
    box.innerHTML = bits.join('');
  }

  function openWorkModal(workId) {
    var editing = workId ? findWork(workId) : null;
    var w = editing || {
      platformId: '', type: 'webtoon', status: 'reading', serialStatus: 'ongoing',
      title: '', author: '', genre: '', memo: '', readEp: 0, latestEp: 0, freeEp: 0, paidPreviewEp: 0,
      workId: null, slug: null, url: '', sourceUrl: '', linkedWorkId: null
    };
    ui.editingId = editing ? editing.id : null;
    ui.lastDetected = null;
    ui.lastAutoTitle = '';

    var platformOpts = '<option value="">플랫폼 선택</option>' + PLATFORMS.list.map(function (p) {
      return '<option value="' + esc(p.id) + '"' + (w.platformId === p.id ? ' selected' : '') + '>' + esc(p.name) + ' — ' + esc(p.hostLabel) + '</option>';
    }).join('');
    var typeOpts = TYPES.map(function (t) {
      return '<option value="' + t.id + '"' + (w.type === t.id ? ' selected' : '') + '>' + esc(t.label) + '</option>';
    }).join('');
    var statusOpts = STATUSES.map(function (s) {
      return '<option value="' + s.id + '"' + (w.status === s.id ? ' selected' : '') + '>' + esc(s.label) + '</option>';
    }).join('');
    var serialOpts = SERIALS.map(function (s) {
      return '<option value="' + s.id + '"' + (w.serialStatus === s.id ? ' selected' : '') + '>' + esc(s.label) + '</option>';
    }).join('');
    var linkOpts = '<option value="">연결 없음</option>' + state.works.filter(function (x) {
      return !editing || x.id !== editing.id;
    }).map(function (x) {
      var p = PLATFORMS.get(x.platformId);
      return '<option value="' + esc(x.id) + '"' + (w.linkedWorkId === x.id ? ' selected' : '') + '>' +
        esc(x.title) + ' (' + esc(p ? p.name : x.platformId) + ' · ' + esc(typeLabel(x.type)) + ')</option>';
    }).join('');

    var html =
      '<div class="modal-backdrop" data-action="modal-backdrop">' +
        '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="work-modal-title">' +
          '<div class="modal-head">' +
            '<h2 class="modal-title" id="work-modal-title">' + (editing ? '작품 수정' : '작품 등록') + '</h2>' +
            '<button type="button" class="icon-btn" data-action="close-modal" aria-label="닫기"><svg class="icon" aria-hidden="true"><use href="#i-x"></use></svg></button>' +
          '</div>' +
          '<form id="work-form" novalidate>' +
            '<div class="modal-body">' +
              '<div class="form-error" id="work-form-error" role="alert" hidden></div>' +
              '<div class="field">' +
                '<label class="field-label" for="work-url">작품 URL 검색 <span class="field-hint">(붙여넣으면 12개 플랫폼 중 어디인지 자동으로 감지해요)</span></label>' +
                '<div class="url-row">' +
                  '<input class="input" id="work-url" type="url" inputmode="url" autocomplete="off" placeholder="예: https://comic.naver.com/webtoon/list?titleId=123456" value="' + esc(editing ? (editing.sourceUrl || editing.url || '') : '') + '"' + (editing ? '' : ' data-autofocus') + '>' +
                  '<button type="button" class="btn" data-action="url-analyze" id="url-analyze-btn">분석</button>' +
                '</div>' +
                '<div class="detect-box" id="url-detect-result"><span>주소를 붙여넣으면 플랫폼·작품 ID·제목 힌트를 자동으로 분석해요. (URL 없이 수동 등록도 가능해요)</span></div>' +
              '</div>' +
              '<div class="notice notice-info">' +
                '<svg class="icon" aria-hidden="true"><use href="#i-shield"></use></svg>' +
                '<span><strong>공개 메타데이터 자동 인식: 미지원</strong> — 브라우저 보안(CORS) 정책상 외부 플랫폼 페이지를 직접 읽어올 수 없어요. 자동 입력은 URL 패턴으로 확인한 <strong>플랫폼·작품 ID·제목 힌트</strong>까지이며, 작품명·작가·회차는 아래에 직접 입력해 주세요.</span>' +
              '</div>' +
              '<div class="form-grid">' +
                '<div class="field"><label class="field-label" for="work-platform">플랫폼 <span class="req">*</span></label><select class="select" id="work-platform">' + platformOpts + '</select></div>' +
                '<div class="field"><label class="field-label" for="work-type">유형</label><select class="select" id="work-type">' + typeOpts + '</select></div>' +
                '<div class="field span-2"><label class="field-label" for="work-title">작품명 <span class="req">*</span></label><input class="input" id="work-title" type="text" maxlength="120" autocomplete="off" placeholder="예: 달빛 아래 회계 장부" value="' + esc(w.title) + '"' + (editing ? ' data-autofocus' : '') + '></div>' +
                '<div class="field"><label class="field-label" for="work-author">작가</label><input class="input" id="work-author" type="text" maxlength="80" autocomplete="off" placeholder="작가 이름" value="' + esc(w.author) + '"></div>' +
                '<div class="field"><label class="field-label" for="work-genre">장르 <span class="field-hint">(선택)</span></label><input class="input" id="work-genre" type="text" list="genre-list" maxlength="30" autocomplete="off" placeholder="예: 판타지" value="' + esc(w.genre) + '"><datalist id="genre-list">' + GENRES.map(function (g) { return '<option value="' + esc(g) + '"></option>'; }).join('') + '</datalist></div>' +
                '<div class="field"><label class="field-label" for="work-status">감상 상태</label><select class="select" id="work-status">' + statusOpts + '</select></div>' +
                '<div class="field"><label class="field-label" for="work-serial">연재 상태</label><select class="select" id="work-serial">' + serialOpts + '</select></div>' +
                '<div class="field"><label class="field-label" for="work-read-ep">감상 회차 (마지막으로 읽은 화)</label><input class="input" id="work-read-ep" type="number" min="0" step="1" inputmode="numeric" value="' + (parseInt(w.readEp, 10) || 0) + '"></div>' +
                '<div class="field"><label class="field-label" for="work-latest-ep">최신 공개 회차</label><input class="input" id="work-latest-ep" type="number" min="0" step="1" inputmode="numeric" value="' + (parseInt(w.latestEp, 10) || 0) + '"></div>' +
                '<div class="field"><label class="field-label" for="work-free-ep">무료 공개 회차 수</label><input class="input" id="work-free-ep" type="number" min="0" step="1" inputmode="numeric" value="' + (parseInt(w.freeEp, 10) || 0) + '"></div>' +
                '<div class="field"><label class="field-label" for="work-paid-ep">유료 미리보기 회차 수</label><input class="input" id="work-paid-ep" type="number" min="0" step="1" inputmode="numeric" value="' + (parseInt(w.paidPreviewEp, 10) || 0) + '"></div>' +
                '<div class="field span-2"><label class="field-label" for="work-page-url">공식 작품 페이지 URL</label><input class="input" id="work-page-url" type="url" inputmode="url" autocomplete="off" placeholder="URL을 분석하면 자동으로 채워요" value="' + esc(w.url) + '"><span class="field-hint">비워 두면 플랫폼 기본 페이지로 연결돼요.</span></div>' +
                '<div class="field span-2"><label class="field-label" for="work-link">연결 작품 (웹툰 ↔ 원작 웹소설)</label><select class="select" id="work-link">' + linkOpts + '</select><span class="field-hint">연결하면 두 작품 카드에서 서로 오갈 수 있어요.</span></div>' +
                '<div class="field span-2"><label class="field-label" for="work-memo">메모</label><textarea class="textarea" id="work-memo" maxlength="2000" placeholder="예: 월·목 연재, 8화부터 이어보기">' + esc(w.memo) + '</textarea></div>' +
              '</div>' +
              '<p class="field-hint" style="margin:0">실제 결제·열람은 각 공식 플랫폼에서 진행돼요. 이어봄은 감상 기록만 저장합니다.</p>' +
            '</div>' +
            '<div class="modal-foot">' +
              '<button type="button" class="btn" data-action="close-modal">취소</button>' +
              '<button type="submit" class="btn btn-primary" id="work-submit">' + (editing ? '저장' : '등록하기') + '</button>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</div>';

    openModal(html, { kind: 'work' });
    if (editing) showExistingDetection(editing);
  }

  function scheduleUrlAnalyze() {
    if (ui.urlDebounce) clearTimeout(ui.urlDebounce);
    ui.urlDebounce = setTimeout(function () {
      ui.urlDebounce = null;
      runUrlAnalyze();
    }, 250);
  }

  function runUrlAnalyze() {
    var input = document.getElementById('work-url');
    var box = document.getElementById('url-detect-result');
    if (!input || !box) return;
    var raw = input.value.trim();
    if (!raw) {
      box.className = 'detect-box';
      box.innerHTML = '<span>주소를 붙여넣으면 플랫폼·작품 ID·제목 힌트를 자동으로 분석해요. (URL 없이 수동 등록도 가능해요)</span>';
      ui.lastDetected = null;
      return;
    }
    var d = PLATFORMS.parseUrl(raw);
    var platformEl = document.getElementById('work-platform');
    var typeEl = document.getElementById('work-type');
    var titleEl = document.getElementById('work-title');
    var pageEl = document.getElementById('work-page-url');

    if (d.ok) {
      ui.lastDetected = d;
      if (platformEl) platformEl.value = d.platformId;
      if (typeEl && d.type) {
        var p = PLATFORMS.get(d.platformId);
        if (p && p.types.indexOf(d.type) !== -1) typeEl.value = d.type;
      }
      if (titleEl) {
        var cur = titleEl.value.trim();
        if (d.titleHint && (!cur || cur === ui.lastAutoTitle)) {
          titleEl.value = d.titleHint;
          ui.lastAutoTitle = d.titleHint;
        }
      }
      if (pageEl && d.canonicalUrl) pageEl.value = d.canonicalUrl;
      var plat = PLATFORMS.get(d.platformId);
      var parts = [];
      parts.push('<span class="detect-line">' + platformBadge(plat) + '<strong>자동 감지됨</strong>' + (d.patternName ? ' · ' + esc(d.patternName) : '') + '</span>');
      var info = [];
      if (d.workId) info.push('작품 ID <code>' + esc(d.workId) + '</code>');
      if (d.slug) info.push('슬러그 <code>' + esc(d.slug) + '</code>');
      if (d.type) info.push('유형 ' + esc(typeLabel(d.type)));
      if (d.epHint) info.push('회차 번호 힌트 ' + d.epHint + '화');
      if (info.length) parts.push('<span>' + info.join(' · ') + '</span>');
      if (d.titleHint) {
        var applied = titleEl && titleEl.value.trim() === d.titleHint;
        parts.push('<span>제목 힌트: “' + esc(d.titleHint) + '”' + (applied ? ' → 작품명에 자동 입력했어요.' : '') + '</span>');
      }
      if (d.canonicalUrl) {
        parts.push('<span>공식 페이지: <a class="text-link" href="' + esc(d.canonicalUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(d.canonicalUrl) + '</a></span>');
      }
      parts.push('<span>제목·작가·회차는 공개 메타데이터 자동 인식 미지원(CORS)으로 직접 입력해요.</span>');
      box.className = 'detect-box is-ok';
      box.innerHTML = parts.join('');
    } else {
      ui.lastDetected = null;
      if (d.platformId && platformEl && !platformEl.value) platformEl.value = d.platformId;
      var warnReasons = ['UNSUPPORTED_HOST', 'UNSUPPORTED_PATH', 'NOT_WORK_URL'];
      box.className = 'detect-box ' + (warnReasons.indexOf(d.reason) !== -1 ? 'is-warn' : 'is-error');
      box.innerHTML = '<span><strong>자동 감지 실패</strong> · ' + esc(d.message) + '</span>' +
        '<span>아래에서 플랫폼을 직접 고르고 작품명·회차를 입력해 수동으로 등록할 수 있어요.</span>';
    }
  }

  function onPlatformSelectChange() {
    var platformEl = document.getElementById('work-platform');
    var typeEl = document.getElementById('work-type');
    if (!platformEl || !typeEl) return;
    var p = PLATFORMS.get(platformEl.value);
    if (!p) return;
    if (p.types.indexOf(typeEl.value) === -1) typeEl.value = p.defaultType || p.types[0];
    if (ui.lastDetected && ui.lastDetected.platformId !== p.id) {
      // URL 자동 감지와 다른 플랫폼을 수동 선택한 경우 → 감지 정보 폐기
      ui.lastDetected = null;
      var box = document.getElementById('url-detect-result');
      if (box) {
        box.className = 'detect-box';
        box.innerHTML = '<span>' + esc(p.name) + ' 선택됨 — 주소를 분석하면 다시 자동으로 채워요.</span>';
      }
    }
  }

  function showFormError(errors) {
    var box = document.getElementById('work-form-error');
    if (!box) return;
    if (!errors || !errors.length) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    box.hidden = false;
    box.innerHTML = errors.length === 1
      ? esc(errors[0])
      : '<ul>' + errors.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>';
    try { box.scrollIntoView({ block: 'nearest' }); } catch (e) { /* 무시 */ }
  }

  function submitWorkForm() {
    var errors = [];
    var platformEl = document.getElementById('work-platform');
    var typeEl = document.getElementById('work-type');
    var titleEl = document.getElementById('work-title');
    var authorEl = document.getElementById('work-author');
    var genreEl = document.getElementById('work-genre');
    var memoEl = document.getElementById('work-memo');
    var statusEl = document.getElementById('work-status');
    var serialEl = document.getElementById('work-serial');
    var urlEl = document.getElementById('work-url');
    var pageEl = document.getElementById('work-page-url');
    var linkEl = document.getElementById('work-link');

    var platformId = platformEl ? platformEl.value : '';
    var p = PLATFORMS.get(platformId);
    var type = typeEl ? typeEl.value : 'webtoon';
    var title = titleEl ? titleEl.value.trim() : '';
    var author = authorEl ? authorEl.value.trim() : '';
    var genre = genreEl ? genreEl.value.trim() : '';
    var memo = memoEl ? memoEl.value.trim() : '';
    var status = statusEl ? statusEl.value : 'reading';
    var serialStatus = serialEl ? serialEl.value : 'ongoing';
    var urlInput = urlEl ? urlEl.value.trim() : '';
    var pageUrl = pageEl ? pageEl.value.trim() : '';
    var linkedId = (linkEl ? linkEl.value : '') || null;

    if (!p) errors.push('플랫폼을 선택해 주세요. 작품 URL을 분석하면 자동으로 선택돼요.');
    if (!title) errors.push('작품명을 입력해 주세요.');
    if (p && p.types.indexOf(type) === -1) errors.push(p.name + '은(는) ' + typeLabel(type) + '을(를) 지원하지 않아요. 유형을 확인해 주세요.');
    if (urlInput && !PLATFORMS.isHttpUrl(urlInput)) errors.push('작품 URL은 http 또는 https 주소여야 해요.');
    if (pageUrl && !PLATFORMS.isHttpUrl(pageUrl)) errors.push('공식 작품 페이지 URL은 http 또는 https 주소여야 해요.');

    var readParsed = parseCountInput(document.getElementById('work-read-ep') ? document.getElementById('work-read-ep').value : '');
    var latestParsed = parseCountInput(document.getElementById('work-latest-ep') ? document.getElementById('work-latest-ep').value : '');
    var freeParsed = parseCountInput(document.getElementById('work-free-ep') ? document.getElementById('work-free-ep').value : '');
    var paidParsed = parseCountInput(document.getElementById('work-paid-ep') ? document.getElementById('work-paid-ep').value : '');
    if (!readParsed.ok) errors.push('감상 회차는 0 이상의 정수로 입력해 주세요.');
    if (!latestParsed.ok) errors.push('최신 공개 회차는 0 이상의 정수로 입력해 주세요.');
    if (!freeParsed.ok) errors.push('무료 공개 회차 수는 0 이상의 정수로 입력해 주세요.');
    if (!paidParsed.ok) errors.push('유료 미리보기 회차 수는 0 이상의 정수로 입력해 주세요.');
    var readEp = readParsed.value;
    var latestEp = latestParsed.value;
    var freeEp = freeParsed.value;
    var paidPreviewEp = paidParsed.value;
    if (readParsed.ok && latestParsed.ok && freeParsed.ok && paidParsed.ok) {
      validateCounts(readEp, latestEp, freeEp, paidPreviewEp).forEach(function (m) { errors.push(m); });
    }

    var det = (ui.lastDetected && ui.lastDetected.platformId === platformId) ? ui.lastDetected : null;
    var existing = ui.editingId ? findWork(ui.editingId) : null;
    var workId = null, slug = null, kind = null, episodeId = null;
    if (det) {
      workId = det.workId; slug = det.slug; kind = det.kind; episodeId = det.episodeId;
    } else if (existing && existing.platformId === platformId) {
      workId = existing.workId; slug = existing.slug; kind = existing.kind; episodeId = existing.episodeId;
    }
    var finalUrl = pageUrl || (det && det.canonicalUrl) || '';
    if (!finalUrl && existing && existing.platformId === platformId) finalUrl = existing.url || '';
    if (!finalUrl && p) {
      finalUrl = PLATFORMS.buildDetailUrl({ platformId: platformId, workId: workId, slug: slug, type: type, kind: kind }) || p.homeUrl || '';
    }

    var crossPlatformSame = false;
    if (p && title) {
      var nt = normalizeTitle(title);
      var nu = finalUrl ? normalizeUrlKey(finalUrl) : '';
      for (var i = 0; i < state.works.length; i++) {
        var other = state.works[i];
        if (existing && other.id === existing.id) continue;
        if (other.platformId !== platformId) {
          if (nt && nt === normalizeTitle(other.title)) crossPlatformSame = true;
          continue;
        }
        var dupReason = '';
        if (workId && other.workId && String(other.workId) === String(workId)) dupReason = '같은 작품 ID';
        else if (!workId && slug && other.slug && other.slug === slug && !other.workId) dupReason = '같은 작품 슬러그';
        else if (nu && other.url && normalizeUrlKey(other.url) === nu) dupReason = '같은 작품 URL';
        else if (nt && nt === normalizeTitle(other.title)) dupReason = '같은 제목';
        if (dupReason) {
          errors.push('이미 등록된 작품이에요: 「' + other.title + '」 (' + p.name + ', ' + dupReason + ') — 같은 작품을 중복 등록할 수 없어요.');
          break;
        }
      }
    }

    if (linkedId && !findWork(linkedId)) {
      errors.push('연결할 작품을 찾을 수 없어요.');
    }
    if (existing && linkedId === existing.id) linkedId = null;

    if (errors.length) {
      showFormError(errors);
      return;
    }
    showFormError(null);

    var now = nowISO();
    var prevRead = existing ? existing.readEp : 0;
    var prevLastRead = existing ? existing.lastReadAt : null;
    var lastReadAt = (readEp > 0 && (!existing || readEp !== prevRead)) ? todayISO() : prevLastRead;

    var work = normalizeWork(Object.assign({}, existing || {}, {
      id: existing ? existing.id : uid('w'),
      title: title, author: author, genre: genre, memo: memo,
      platformId: platformId, type: type, status: status, serialStatus: serialStatus,
      readEp: readEp, latestEp: latestEp, freeEp: freeEp, paidPreviewEp: paidPreviewEp,
      workId: workId, slug: slug, kind: kind, episodeId: episodeId,
      url: finalUrl,
      sourceUrl: urlInput || (existing ? existing.sourceUrl : ''),
      linkedWorkId: linkedId || null,
      isSample: existing ? existing.isSample : false,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now,
      lastReadAt: lastReadAt
    }));

    if (existing && existing.linkedWorkId && existing.linkedWorkId !== work.linkedWorkId) {
      var oldPartner = findWork(existing.linkedWorkId);
      if (oldPartner && oldPartner.linkedWorkId === existing.id) oldPartner.linkedWorkId = null;
    }
    if (existing) {
      for (var j = 0; j < state.works.length; j++) {
        if (state.works[j].id === existing.id) { state.works[j] = work; break; }
      }
    } else {
      state.works.push(work);
    }
    if (work.linkedWorkId) {
      var target = findWork(work.linkedWorkId);
      if (target) {
        if (target.linkedWorkId && target.linkedWorkId !== work.id) {
          var prevPartner = findWork(target.linkedWorkId);
          if (prevPartner && prevPartner.linkedWorkId === target.id) prevPartner.linkedWorkId = null;
        }
        target.linkedWorkId = work.id;
      }
    }
    repairLinks(state.works);
    saveState();
    closeModal();
    render();

    var msg = existing ? '「' + title + '」을(를) 수정했어요.' : '「' + title + '」을(를) 등록했어요.';
    if (crossPlatformSame) msg += ' 다른 플랫폼에 같은 제목 작품이 있어요 — 플랫폼별 회차를 따로 관리할 수 있어요.';
    showToast(msg);
  }

  /* ============================================================
   * 7) 감상 관리
   * ============================================================ */
  function changeRead(id, delta) {
    var w = findWork(id);
    if (!w) return;
    var latest = parseInt(w.latestEp, 10) || 0;
    if (delta > 0) {
      if (latest <= 0) {
        showToast('최신 공개 회차를 먼저 입력해 주세요. (작품 수정에서 입력할 수 있어요)');
        return;
      }
      if (w.readEp >= latest) {
        showToast('이미 최신화까지 읽었어요.');
        return;
      }
      w.readEp = Math.min(latest, w.readEp + delta);
    } else {
      if (w.readEp <= 0) {
        showToast('감상 회차가 이미 0화예요.');
        return;
      }
      w.readEp = Math.max(0, w.readEp + delta);
    }
    w.lastReadAt = todayISO();
    w.updatedAt = nowISO();
    saveState();
    refreshAfterWorkChange();
  }

  function markAllRead(id) {
    var w = findWork(id);
    if (!w) return;
    if (w.readEp === w.latestEp) {
      showToast('이미 최신화까지 읽었어요.');
      return;
    }
    w.readEp = w.latestEp;
    w.lastReadAt = todayISO();
    w.updatedAt = nowISO();
    saveState();
    refreshAfterWorkChange();
    showToast('「' + w.title + '」 최신화까지 읽음으로 표시했어요.');
  }

  function askDelete(id) {
    var w = findWork(id);
    if (!w) return;
    openConfirm({
      title: '작품 삭제',
      message: '「' + w.title + '」을(를) 삭제할까요?\n삭제 후 잠깐 동안 ‘실행 취소’로 되돌릴 수 있어요.',
      confirmLabel: '삭제',
      danger: true,
      onConfirm: function () { performDelete(id); }
    });
  }

  function performDelete(id) {
    var idx = -1;
    for (var i = 0; i < state.works.length; i++) if (state.works[i].id === id) { idx = i; break; }
    if (idx === -1) return;
    var w = state.works[idx];
    var partner = w.linkedWorkId ? findWork(w.linkedWorkId) : null;
    var partnerId = (partner && partner.linkedWorkId === w.id) ? partner.id : null;
    if (partner && partner.linkedWorkId === w.id) partner.linkedWorkId = null;
    state.works.splice(idx, 1);
    saveState();
    ui.lastDeleted = { work: JSON.parse(JSON.stringify(w)), index: idx, partnerId: partnerId };
    closeModal();
    refreshAfterWorkChange();
    showToast('「' + w.title + '」을(를) 삭제했어요.', {
      actionLabel: '실행 취소',
      onAction: undoDelete,
      duration: 8000
    });
  }

  function undoDelete() {
    var d = ui.lastDeleted;
    if (!d) return;
    ui.lastDeleted = null;
    if (findWork(d.work.id)) { hideToast(); return; }
    var at = Math.min(d.index, state.works.length);
    state.works.splice(at, 0, d.work);
    if (d.partnerId) {
      var partner = findWork(d.partnerId);
      if (partner && !partner.linkedWorkId) partner.linkedWorkId = d.work.id;
    }
    repairLinks(state.works);
    saveState();
    hideToast();
    refreshAfterWorkChange();
    showToast('삭제를 취소했어요. 「' + d.work.title + '」을(를) 복구했어요.');
  }

  function focusWork(id) {
    var w = findWork(id);
    if (!w) return;
    ui.filters = { search: w.title, platform: 'all', type: 'all', status: 'all', unreadOnly: false };
    ui.view = 'library';
    ui.highlightId = id;
    render();
    var el = document.querySelector('[data-work-id="' + id.replace(/"/g, '') + '"]');
    if (el) {
      try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* 무시 */ }
      el.classList.add('is-highlight');
      setTimeout(function () { el.classList.remove('is-highlight'); }, 1900);
    }
  }

  /* ============================================================
   * 8) 백업·복구 (JSON / CSV / 빠른 백업 / 샘플 / 전체 초기화)
   * ============================================================ */
  function downloadText(filename, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { URL.revokeObjectURL(url); } catch (e) { /* 무시 */ }
      if (a.parentNode) a.parentNode.removeChild(a);
    }, 1500);
  }

  function buildBackupObject() {
    return {
      app: 'ieobom',
      schemaVersion: SCHEMA_VERSION,
      appVersion: APP_VERSION,
      exportedAt: nowISO(),
      works: state.works,
      settings: { theme: state.settings.theme, viewMode: state.settings.viewMode, sort: state.settings.sort }
    };
  }

  function exportJSON() {
    var obj = buildBackupObject();
    downloadText('ieobom-backup-' + stampForFilename() + '.json', JSON.stringify(obj, null, 2), 'application/json;charset=utf-8');
    state.meta.lastBackupAt = nowISO();
    saveState();
    if (ui.view === 'data') render();
    showToast('JSON 백업 파일을 내려받았어요. (작품 ' + state.works.length + '개)');
  }

  function csvCell(v) {
    var s = (v === null || v === undefined) ? '' : String(v);
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function toCSV(works) {
    var rows = [CSV_HEADERS.slice()];
    works.forEach(function (w) {
      var p = PLATFORMS.get(w.platformId);
      var linked = null;
      for (var i = 0; i < works.length; i++) if (works[i].id === w.linkedWorkId) { linked = works[i]; break; }
      rows.push([
        w.title, w.author, p ? p.name : w.platformId, typeLabel(w.type),
        statusLabel(w.status), serialLabel(w.serialStatus),
        w.readEp, w.latestEp, w.freeEp, w.paidPreviewEp, calcProgress(w),
        w.lastReadAt || '', w.url, w.memo, linked ? linked.title : '', w.isSample ? 'Y' : 'N'
      ]);
    });
    return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  function parseCSV(text) {
    if (typeof text !== 'string') return [];
    if (text.charCodeAt(0) === 0xFEFF) text = text.slice(1);
    var rows = [], row = [], cell = '', inQuotes = false, i = 0, len = text.length;
    while (i < len) {
      var ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') { cell += '"'; i += 2; continue; }
          inQuotes = false; i++; continue;
        }
        cell += ch; i++; continue;
      }
      if (ch === '"') { inQuotes = true; i++; continue; }
      if (ch === ',') { row.push(cell); cell = ''; i++; continue; }
      if (ch === '\r') {
        if (text[i + 1] === '\n') i++;
        row.push(cell); cell = ''; rows.push(row); row = []; i++; continue;
      }
      if (ch === '\n') {
        row.push(cell); cell = ''; rows.push(row); row = []; i++; continue;
      }
      cell += ch; i++;
    }
    if (cell !== '' || row.length > 0) { row.push(cell); rows.push(row); }
    return rows.filter(function (r) {
      return r.some(function (c) { return String(c).trim() !== ''; });
    });
  }

  function exportCSV() {
    var csv = toCSV(state.works);
    downloadText('ieobom-library-' + stampForFilename() + '.csv', '\ufeff' + csv, 'text/csv;charset=utf-8');
    state.meta.lastBackupAt = nowISO();
    state.meta.lastCsvBackupAt = nowISO();
    saveState();
    if (ui.view === 'data') render();
    showToast('CSV 파일을 내려받았어요. 엑셀에서 바로 열 수 있어요. (작품 ' + state.works.length + '개)');
  }

  function parseBackupJSON(text) {
    if (typeof text !== 'string' || !text.trim()) return { ok: false, error: '파일이 비어 있어요.' };
    var clean = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
    var data;
    try { data = JSON.parse(clean); } catch (e) {
      return { ok: false, error: 'JSON 문법이 올바르지 않아요. 파일이 손상되지 않았는지 확인해 주세요.' };
    }
    var arr = null;
    if (Array.isArray(data)) arr = data;
    else if (data && typeof data === 'object' && Array.isArray(data.works)) arr = data.works;
    else return { ok: false, error: '이어봄 백업 파일 형식이 아니에요. (works 배열이 없습니다)' };
    if (!arr.length) return { ok: false, error: '가져올 작품이 없어요. (작품 0개)' };

    var works = [], invalid = 0;
    arr.forEach(function (raw) {
      if (!raw || typeof raw !== 'object') { invalid++; return; }
      var titleOk = typeof raw.title === 'string' && raw.title.trim().length > 0;
      var platformOk = typeof raw.platformId === 'string' && !!PLATFORMS.get(raw.platformId);
      if (!titleOk || !platformOk) { invalid++; return; }
      works.push(normalizeWork(raw));
    });
    if (!works.length) return { ok: false, error: '가져올 수 있는 유효한 작품이 없어요. (건너뛴 항목 ' + invalid + '개)' };
    return { ok: true, works: works, invalidCount: invalid };
  }

  function resolvePlatformCell(v) {
    var s = String(v === null || v === undefined ? '' : v).trim();
    if (!s) return null;
    for (var i = 0; i < PLATFORMS.list.length; i++) {
      var p = PLATFORMS.list[i];
      if (p.id === s.toLowerCase() || p.name === s || p.shortName === s || p.hostLabel === s) return p;
    }
    return null;
  }

  function numFromCell(v) {
    var s = String(v === null || v === undefined ? '' : v).replace(/[,\s%]/g, '');
    if (/^-?\d+$/.test(s)) return parseInt(s, 10);
    return 0;
  }

  function parseCSVWorks(rows, existingWorks) {
    if (!Array.isArray(rows) || rows.length < 2) {
      return { ok: false, error: 'CSV에 데이터가 없어요. 첫 줄은 머리글이고 다음 줄부터 작품이어야 해요.' };
    }
    var header = rows[0].map(function (h) { return String(h).trim(); });
    function idxOf(names) {
      for (var i = 0; i < header.length; i++) {
        for (var j = 0; j < names.length; j++) {
          if (header[i].toLowerCase() === String(names[j]).toLowerCase()) return i;
        }
      }
      return -1;
    }
    var col = {
      title: idxOf(['제목', 'title']),
      author: idxOf(['작가', 'author']),
      platform: idxOf(['플랫폼', 'platform', 'platformId']),
      type: idxOf(['유형', 'type']),
      status: idxOf(['감상 상태', 'status', '감상상태']),
      serial: idxOf(['연재 상태', 'serialStatus', '연재상태']),
      read: idxOf(['감상 회차', 'readEp', '감상회차']),
      latest: idxOf(['최신 회차', 'latestEp', '최신회차']),
      free: idxOf(['무료 공개 회차', 'freeEp', '무료공개회차']),
      paid: idxOf(['유료 미리보기 회차', 'paidPreviewEp', '유료미리보기회차']),
      lastRead: idxOf(['마지막 감상일', 'lastReadAt', '마지막감상일']),
      url: idxOf(['공식 페이지 URL', 'url', '공식페이지URL']),
      memo: idxOf(['메모', 'memo']),
      link: idxOf(['연결 작품', 'linkedTitle', '연결작품']),
      sample: idxOf(['샘플 여부', 'isSample', '샘플여부'])
    };
    if (col.title === -1 || col.platform === -1) {
      return { ok: false, error: "CSV 첫 줄에 '제목'과 '플랫폼' 열이 있어야 해요. 이어봄에서 내보낸 CSV를 사용하는 것이 가장 정확해요." };
    }
    function cell(row, i) { return (i === -1 || i >= row.length) ? '' : String(row[i]).trim(); }

    var works = [], invalid = 0, linkPairs = [];
    for (var r = 1; r < rows.length; r++) {
      var row = rows[r];
      var title = cell(row, col.title);
      var p = resolvePlatformCell(cell(row, col.platform));
      if (!title || !p) { invalid++; continue; }
      var typeRaw = cell(row, col.type).toLowerCase();
      var type = (typeRaw === '웹소설' || typeRaw === 'novel' || typeRaw === '소설') ? 'novel'
        : (typeRaw === '웹툰' || typeRaw === 'webtoon') ? 'webtoon' : p.defaultType;
      var statusRaw = cell(row, col.status).toLowerCase();
      var status = STATUS_MAP[statusRaw] ? statusRaw : (STATUS_LABEL_TO_ID[normKey(statusRaw)] || 'reading');
      var serialRaw = cell(row, col.serial).toLowerCase();
      var serial = SERIAL_MAP[serialRaw] ? serialRaw : (SERIAL_LABEL_TO_ID[normKey(serialRaw)] || 'ongoing');
      var lastReadRaw = cell(row, col.lastRead);
      var sampleRaw = cell(row, col.sample).toLowerCase();
      var isSample = sampleRaw === 'y' || sampleRaw === 'true' || sampleRaw === '1' || sampleRaw === '예';
      var w = normalizeWork({
        title: title,
        author: cell(row, col.author),
        platformId: p.id,
        type: type,
        status: status,
        serialStatus: serial,
        readEp: numFromCell(cell(row, col.read)),
        latestEp: numFromCell(cell(row, col.latest)),
        freeEp: numFromCell(cell(row, col.free)),
        paidPreviewEp: numFromCell(cell(row, col.paid)),
        lastReadAt: /^\d{4}-\d{2}-\d{2}$/.test(lastReadRaw) ? lastReadRaw : null,
        url: PLATFORMS.isHttpUrl(cell(row, col.url)) ? cell(row, col.url) : '',
        memo: cell(row, col.memo),
        isSample: isSample
      });
      works.push(w);
      var linkTitle = cell(row, col.link);
      if (linkTitle) linkPairs.push({ work: w, title: linkTitle });
    }
    if (!works.length) {
      return { ok: false, error: '가져올 수 있는 유효한 행이 없어요. (건너뛴 행 ' + invalid + '개)' };
    }
    linkPairs.forEach(function (pair) {
      var nt = normalizeTitle(pair.title);
      if (!nt) return;
      var target = null;
      for (var i = 0; i < works.length; i++) {
        if (works[i].id !== pair.work.id && normalizeTitle(works[i].title) === nt) { target = works[i]; break; }
      }
      if (!target && Array.isArray(existingWorks)) {
        for (var j = 0; j < existingWorks.length; j++) {
          if (normalizeTitle(existingWorks[j].title) === nt) { target = existingWorks[j]; break; }
        }
      }
      if (target) pair.work.linkedWorkId = target.id;
    });
    return { ok: true, works: works, invalidCount: invalid };
  }

  function mergeWorks(existing, incoming) {
    var result = existing.slice();
    var added = 0, updated = 0, kept = 0;
    incoming.forEach(function (inc) {
      var matchIdx = -1;
      for (var i = 0; i < result.length; i++) {
        var cur = result[i];
        if (cur.id === inc.id) { matchIdx = i; break; }
        if (cur.platformId !== inc.platformId) continue;
        if (inc.workId && cur.workId && String(inc.workId) === String(cur.workId)) { matchIdx = i; break; }
        if (!inc.workId && inc.slug && cur.slug && cur.slug === inc.slug) { matchIdx = i; break; }
        var nt = normalizeTitle(inc.title);
        if (nt && nt === normalizeTitle(cur.title)) { matchIdx = i; break; }
      }
      if (matchIdx === -1) {
        result.push(inc);
        added++;
      } else {
        var mine = result[matchIdx];
        var tCur = parseDateSafe(mine.updatedAt) || 0;
        var tInc = parseDateSafe(inc.updatedAt) || 0;
        if (tInc > tCur) { result[matchIdx] = inc; updated++; }
        else { kept++; }
      }
    });
    repairLinks(result);
    return { works: result, added: added, updated: updated, kept: kept };
  }

  function handleFilePicked(input, kind) {
    var file = input.files && input.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result || '');
      try { input.value = ''; } catch (e) { /* 무시 */ }
      if (kind === 'json') {
        var res = parseBackupJSON(text);
        if (!res.ok) { openNoticeModal('JSON 가져오기 오류', res.error); return; }
        openImportModal('json', res);
      } else {
        var rows = parseCSV(text);
        var res2 = parseCSVWorks(rows, state.works);
        if (!res2.ok) { openNoticeModal('CSV 가져오기 오류', res2.error); return; }
        openImportModal('csv', res2);
      }
    };
    reader.onerror = function () {
      try { input.value = ''; } catch (e) { /* 무시 */ }
      openNoticeModal('파일 읽기 오류', '파일을 읽지 못했어요. 다시 시도해 주세요.');
    };
    reader.readAsText(file, 'utf-8');
  }

  function openImportModal(kind, res) {
    ui.pendingImport = { kind: kind, works: res.works };
    var label = kind === 'json' ? 'JSON' : 'CSV';
    var html =
      '<div class="modal-backdrop" data-action="modal-backdrop">' +
        '<div class="modal modal-sm" role="dialog" aria-modal="true" aria-labelledby="import-title">' +
          '<div class="modal-head">' +
            '<h2 class="modal-title" id="import-title">' + label + ' 가져오기</h2>' +
            '<button type="button" class="icon-btn" data-action="close-modal" aria-label="닫기"><svg class="icon" aria-hidden="true"><use href="#i-x"></use></svg></button>' +
          '</div>' +
          '<div class="modal-body">' +
            '<div class="import-summary" id="import-summary">' +
              '<span>가져올 작품: <b>' + res.works.length + '</b>개</span>' +
              '<span>지금 서재: <b>' + state.works.length + '</b>개</span>' +
              (res.invalidCount > 0 ? '<span>형식이 맞지 않아 건너뛸 항목: <b>' + res.invalidCount + '</b>개</span>' : '') +
            '</div>' +
            '<p class="modal-message"><strong>병합</strong>은 기존 작품을 그대로 두고 새 작품만 추가해요. 같은 작품은 더 최신 기록으로 갱신돼요.<br><strong>덮어쓰기</strong>는 지금 서재를 모두 지우고 가져온 작품으로 바꿔요.</p>' +
          '</div>' +
          '<div class="modal-foot">' +
            '<button type="button" class="btn" data-action="close-modal" data-autofocus>취소</button>' +
            '<button type="button" class="btn" data-action="import-merge" id="import-merge">병합해서 가져오기</button>' +
            '<button type="button" class="btn btn-danger" data-action="import-overwrite" id="import-overwrite">덮어쓰기</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    openModal(html, { kind: 'import' });
  }

  function applyImport(mode) {
    var pend = ui.pendingImport;
    if (!pend) return;
    var incoming = pend.works;
    ui.pendingImport = null;
    if (mode === 'overwrite') {
      var r0 = mergeWorks([], incoming);
      state.works = r0.works;
    } else {
      var r = mergeWorks(state.works, incoming);
      state.works = r.works;
      ui.lastImportSummary = r;
    }
    state.meta.lastImportAt = nowISO();
    saveState();
    closeModal();
    render();
    if (mode === 'overwrite') {
      showToast('가져온 작품 ' + state.works.length + '개로 서재를 교체했어요.');
    } else {
      var s = ui.lastImportSummary || { added: incoming.length, updated: 0, kept: 0 };
      showToast('병합 완료: 새로 추가 ' + s.added + '개 · 갱신 ' + s.updated + '개 · 중복 유지 ' + s.kept + '개');
    }
  }

  function quickBackup() {
    var snap = { savedAt: nowISO(), schemaVersion: SCHEMA_VERSION, works: state.works };
    try {
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snap));
    } catch (e) {
      showToast('빠른 백업 저장에 실패했어요.');
      return;
    }
    state.meta.lastSnapshotAt = snap.savedAt;
    saveState();
    if (ui.view === 'data') render();
    showToast('빠른 백업을 저장했어요. (작품 ' + state.works.length + '개)');
  }

  function quickRestore() {
    var snap = null;
    try {
      var raw = localStorage.getItem(SNAPSHOT_KEY);
      if (raw) snap = JSON.parse(raw);
    } catch (e) { snap = null; }
    if (!snap || !Array.isArray(snap.works)) {
      showToast('복구할 빠른 백업이 없어요. 먼저 빠른 백업을 저장해 주세요.');
      return;
    }
    openConfirm({
      title: '빠른 복구',
      message: '빠른 백업(' + formatDateTime(snap.savedAt) + ', 작품 ' + snap.works.length + '개)으로 되돌릴까요?\n지금 서재의 작품 기록은 이 백업으로 덮어써져요.',
      confirmLabel: '복구하기',
      onConfirm: function () {
        state.works = snap.works.map(normalizeWork);
        repairLinks(state.works);
        state.meta.lastRestoreAt = nowISO();
        saveState();
        render();
        showToast('빠른 백업으로 복구했어요. (작품 ' + state.works.length + '개)');
      }
    });
  }

  function clearAllData() {
    openConfirm({
      title: '모든 데이터 초기화',
      message: '모든 작품 기록(실제·샘플 포함)을 지울까요?\n되돌리려면 백업 파일이 필요해요. 샘플 데이터는 자동으로 다시 생기지 않아요.',
      confirmLabel: '모두 지우기',
      danger: true,
      onConfirm: function () {
        state.works = [];
        saveState();
        if (ui.view !== 'data') ui.view = 'data';
        render();
        showToast('서재를 비웠어요. 샘플 데이터는 자동으로 다시 생기지 않아요.');
      }
    });
  }

  function sampleReset() {
    var before = state.works.length;
    state.works = state.works.filter(function (w) { return !w.isSample; });
    var removed = before - state.works.length;
    if (removed <= 0) {
      showToast('정리할 샘플 데이터가 없어요.');
      return;
    }
    repairLinks(state.works);
    saveState();
    render();
    showToast('샘플 데이터 ' + removed + '개를 정리했어요. 내가 등록한 작품은 그대로예요.');
  }

  function sampleReload() {
    var samples = buildSampleWorks().map(normalizeWork);
    var real = state.works.filter(function (w) { return !w.isSample; });
    // 같은 URL·플랫폼+제목의 실제 등록 작품이 있으면 샘플이 중복되지 않도록 샘플에서 제외
    var filteredSamples = samples.filter(function (s) {
      var nt = normalizeTitle(s.title);
      return !real.some(function (r) {
        return r.platformId === s.platformId && (normalizeTitle(r.title) === nt || (r.workId && s.workId && String(r.workId) === String(s.workId)));
      });
    });
    state.works = real.concat(filteredSamples);
    repairLinks(state.works);
    saveState();
    render();
    showToast('샘플 데이터 ' + filteredSamples.length + '개를 다시 불러왔어요.');
  }

  /* ============================================================
   * 9) 토스트·테마·이벤트·초기화
   * ============================================================ */
  function hideToast() {
    var root = document.getElementById('toast-root');
    if (root) root.innerHTML = '';
    if (ui.toastTimer) { clearTimeout(ui.toastTimer); ui.toastTimer = null; }
  }

  function showToast(message, opts) {
    opts = opts || {};
    var root = document.getElementById('toast-root');
    if (!root) return;
    root.innerHTML = '';
    var toast = document.createElement('div');
    toast.className = 'toast';
    var text = document.createElement('span');
    text.className = 'toast-text';
    text.textContent = message;
    toast.appendChild(text);
    if (opts.actionLabel) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action';
      btn.textContent = opts.actionLabel;
      btn.addEventListener('click', function () {
        if (opts.onAction) opts.onAction();
      });
      toast.appendChild(btn);
    }
    root.appendChild(toast);
    if (ui.toastTimer) { clearTimeout(ui.toastTimer); ui.toastTimer = null; }
    if (opts.duration !== 0) {
      ui.toastTimer = setTimeout(function () {
        ui.toastTimer = null;
        hideToast();
      }, opts.duration || 4500);
    }
  }

  function updateThemeButton() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    btn.setAttribute('aria-label', dark ? '라이트 모드로 전환' : '다크 모드로 전환');
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    btn.title = dark ? '라이트 모드로 전환' : '다크 모드로 전환';
  }

  function applyTheme(theme, persist) {
    var t = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#14151a' : '#faf7f2');
    if (persist && state) {
      state.settings.theme = t;
      saveState();
    }
    updateThemeButton();
  }

  function toggleTheme() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    applyTheme(dark ? 'light' : 'dark', true);
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
    try {
      navigator.serviceWorker.register('./sw.js').catch(function () { /* 오프라인 캐시는 선택 기능 */ });
    } catch (e) { /* 무시 */ }
  }

  function getFocusable(modal) {
    return $$('button:not([disabled]), [href], input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', modal)
      .filter(function (el) { return el.getClientRects().length > 0; });
  }

  function handleKeydown(e) {
    if (!ui.modal) return;
    var root = document.getElementById('modal-root');
    var modal = root ? root.querySelector('.modal') : null;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === 'Tab' && modal) {
      var f = getFocusable(modal);
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !modal.contains(document.activeElement)) {
          e.preventDefault(); last.focus();
        }
      } else if (document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    }
  }

  function handleClick(e) {
    var target = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
    if (!target) return;
    var action = target.getAttribute('data-action');

    if (action === 'modal-backdrop') {
      if (e.target === target) closeModal();
      return;
    }

    switch (action) {
      case 'nav': {
        var v = target.getAttribute('data-view');
        if (v === 'dashboard' || v === 'library' || v === 'data') {
          ui.view = v;
          render();
          try { window.scrollTo(0, 0); } catch (err) { /* 무시 */ }
          var main = document.getElementById('main');
          if (main) main.focus({ preventScroll: true });
        }
        break;
      }
      case 'toggle-theme':
        toggleTheme();
        break;
      case 'open-add':
        openWorkModal(null);
        break;
      case 'edit':
        openWorkModal(target.getAttribute('data-id'));
        break;
      case 'delete':
        askDelete(target.getAttribute('data-id'));
        break;
      case 'inc':
        changeRead(target.getAttribute('data-id'), 1);
        haptic('select');
        break;
      case 'dec':
        changeRead(target.getAttribute('data-id'), -1);
        haptic('select');
        break;
      case 'mark-all':
        markAllRead(target.getAttribute('data-id'));
        haptic('select');
        break;
      case 'toggle-intro':
        toggleIntro();
        haptic('select');
        break;
      case 'intro-close':
        closeIntro();
        haptic('select');
        break;
      case 'focus-work':
        focusWork(target.getAttribute('data-id'));
        break;
      case 'platform-filter': {
        var pid = target.getAttribute('data-platform');
        ui.filters = { search: '', platform: pid || 'all', type: 'all', status: 'all', unreadOnly: false };
        ui.view = 'library';
        render();
        break;
      }
      case 'stat-filter': {
        var flt = target.getAttribute('data-filter');
        ui.filters = { search: '', platform: 'all', type: 'all', status: 'all', unreadOnly: false };
        if (flt === 'reading') ui.filters.status = 'reading';
        else if (flt === 'completed') ui.filters.status = 'completed';
        else if (flt === 'unread') ui.filters.unreadOnly = true;
        ui.view = 'library';
        render();
        break;
      }
      case 'filter-type': {
        var t = target.getAttribute('data-type');
        ui.filters.type = (t === 'webtoon' || t === 'novel') ? t : 'all';
        $$('[data-action="filter-type"]').forEach(function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-type') === ui.filters.type ? 'true' : 'false');
        });
        updateLibraryResults();
        break;
      }
      case 'view-mode': {
        var mode = target.getAttribute('data-mode') === 'list' ? 'list' : 'card';
        state.settings.viewMode = mode;
        saveState();
        $$('[data-action="view-mode"]').forEach(function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-mode') === mode ? 'true' : 'false');
        });
        updateLibraryResults();
        break;
      }
      case 'reset-filters': {
        ui.filters = { search: '', platform: 'all', type: 'all', status: 'all', unreadOnly: false };
        if (ui.view === 'library') render(); else { ui.view = 'library'; render(); }
        break;
      }
      case 'export-json':
        exportJSON();
        break;
      case 'import-json': {
        var fj = document.getElementById('file-json');
        if (fj) { fj.value = ''; fj.click(); }
        break;
      }
      case 'export-csv':
        exportCSV();
        break;
      case 'import-csv': {
        var fc = document.getElementById('file-csv');
        if (fc) { fc.value = ''; fc.click(); }
        break;
      }
      case 'quick-backup':
        quickBackup();
        break;
      case 'quick-restore':
        quickRestore();
        break;
      case 'sample-reset':
        sampleReset();
        break;
      case 'sample-reload':
        sampleReload();
        break;
      case 'clear-all':
        clearAllData();
        break;
      case 'close-modal':
        closeModal();
        break;
      case 'confirm-yes': {
        var fn = ui.pendingConfirm;
        ui.pendingConfirm = null;
        closeModal();
        if (typeof fn === 'function') fn();
        break;
      }
      case 'import-merge':
        applyImport('merge');
        break;
      case 'import-overwrite':
        applyImport('overwrite');
        break;
      case 'url-analyze':
        runUrlAnalyze();
        break;
      default:
        break;
    }
  }

  function handleInput(e) {
    var t = e.target;
    if (!t) return;
    if (t.id === 'search-input') {
      ui.filters.search = t.value;
      updateLibraryResults();
    } else if (t.id === 'work-url') {
      scheduleUrlAnalyze();
    }
  }

  function handleChange(e) {
    var t = e.target;
    if (!t) return;
    if (t.id === 'filter-status') {
      ui.filters.status = t.value;
      updateLibraryResults();
    } else if (t.id === 'filter-platform') {
      ui.filters.platform = t.value;
      updateLibraryResults();
    } else if (t.id === 'sort-select') {
      ui.sort = t.value;
      state.settings.sort = t.value;
      saveState();
      updateLibraryResults();
    } else if (t.id === 'filter-unread') {
      ui.filters.unreadOnly = !!t.checked;
      updateLibraryResults();
    } else if (t.id === 'file-json') {
      handleFilePicked(t, 'json');
    } else if (t.id === 'file-csv') {
      handleFilePicked(t, 'csv');
    } else if (t.id === 'work-platform') {
      onPlatformSelectChange();
    }
  }

  function handleSubmit(e) {
    if (e.target && e.target.id === 'work-form') {
      e.preventDefault();
      submitWorkForm();
    }
  }

  function handleKeydownExtra(e) {
    if (e.target && e.target.id === 'work-url' && e.key === 'Enter') {
      e.preventDefault();
      runUrlAnalyze();
      return;
    }
    handleKeydown(e);
  }

  function init() {
    state = loadStateOrInit();
    var wasFresh = !!state._fresh;
    delete state._fresh;
    ui.sort = state.settings.sort || 'recent';

    // 초기 테마 반영(저장된 설정이 있으면 그 값)
    applyTheme(state.settings.theme, false);
    if (wasFresh) saveState(); // 첫 실행 샘플 시드 저장

    document.addEventListener('click', handleClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', handleChange);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('keydown', handleKeydownExtra);

    render();
    // 텔레그램 미니앱 빌드: 서비스 워커(sw.js)는 사용하지 않음(웹뷰 캐시 최신 유지).
    initTelegram();
    updateIntroButton();

    // 테스트·디버그용 공개 API (읽기 전용 상태 조회 + 순수 로직)
    window.IEOBOM = {
      appVersion: APP_VERSION,
      schemaVersion: SCHEMA_VERSION,
      storageKey: STORAGE_KEY,
      snapshotKey: SNAPSHOT_KEY,
      platforms: PLATFORMS,
      isTelegram: function () { return tgActive; },
      hasTelegramObject: function () { return !!tg; },
      getState: function () { return JSON.parse(JSON.stringify(state)); },
      helpers: {
        normalizeTitle: normalizeTitle,
        normalizeUrlKey: normalizeUrlKey,
        calcUnread: calcUnread,
        calcProgress: calcProgress,
        getNextEpisodeInfo: getNextEpisodeInfo,
        parseCountInput: parseCountInput,
        validateCounts: validateCounts,
        toCSV: toCSV,
        parseCSV: parseCSV,
        parseBackupJSON: parseBackupJSON,
        parseCSVWorks: parseCSVWorks,
        mergeWorks: mergeWorks,
        formatDate: formatDate,
        formatDateTime: formatDateTime
      }
    };
  }

  /* ============================================================
   * 10) 텔레그램 미니앱(Telegram Mini App) 연동
   *   - 공식 telegram-web-app.js SDK (index.html에서 로드, 실패 시 vendor/ 폴백)
   *   - colorScheme(다크/라이트) 자동 연동 + themeChanged 실시간 반영
   *   - themeParams → CSS 변수 매핑(배경·표면·글자·테두리·강조색), 나머지 토큰은 앱 팔레트 유지
   *   - ready/expand, setHeaderColor/setBackgroundColor/setBottomBarColor
   *   - 외부 링크(공식 페이지·이어보기)는 tg.openLink로 열기, +1/−1 등에 가벼운 햅틱
   *   - 영문 소개(English guide) 토글: 텔레그램 언어가 한국어가 아니면 첫 방문 시 자동 열림
   * ============================================================ */
  var tg = (window.Telegram && window.Telegram.WebApp) ? window.Telegram.WebApp : null;
  var tgActive = false;
  var INTRO_KEY = 'ieobom.intro.v1';
  var TG_VARS = [
    '--bg', '--surface', '--surface-2', '--surface-3', '--text', '--text-muted',
    '--border', '--border-strong', '--accent', '--accent-hover', '--on-accent',
    '--accent-soft', '--accent-text'
  ];

  function tgHexToRgb(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return null;
    var n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function tgMix(c1, c2, t) {
    var a = tgHexToRgb(c1), b = tgHexToRgb(c2);
    if (!a || !b) return null;
    var out = '#';
    for (var i = 0; i < 3; i++) {
      var v = Math.round(a[i] * (1 - t) + b[i] * t);
      out += (v < 16 ? '0' : '') + v.toString(16);
    }
    return out;
  }

  function tgContrastText(hex) {
    var rgb = tgHexToRgb(hex);
    if (!rgb) return '#ffffff';
    var lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    return lum > 0.62 ? '#111827' : '#ffffff';
  }

  function tgLum(hex) {
    var rgb = tgHexToRgb(hex);
    if (!rgb) return 0;
    function f(c) { c = c / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
  }

  function tgContrast(a, b) {
    var la = tgLum(a), lb = tgLum(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  /* 대비 4.5:1을 보장하도록 fg를 toward 색 쪽으로 조금씩 섞는다. */
  function tgEnsureContrast(fg, bgs, toward, minRatio) {
    var cur = fg;
    for (var i = 0; i <= 25; i++) {
      var ok = true;
      for (var j = 0; j < bgs.length; j++) {
        if (bgs[j] && tgContrast(cur, bgs[j]) < minRatio) { ok = false; break; }
      }
      if (ok) return cur;
      cur = tgMix(fg, toward, Math.min(1, (i + 1) * 0.04));
    }
    return cur;
  }

  function tgSetChrome(tp, scheme) {
    if (!tg) return;
    try {
      var bg = (tp && (tp.secondary_bg_color || tp.bg_color)) || (scheme === 'dark' ? '#14151a' : '#faf7f2');
      if (bg && tg.setHeaderColor) tg.setHeaderColor(bg);
      if (bg && tg.setBackgroundColor) tg.setBackgroundColor(bg);
      if (tp && tp.bottom_bar_bg_color && tg.setBottomBarColor) tg.setBottomBarColor(tp.bottom_bar_bg_color);
    } catch (e) { /* 구버전 클라이언트는 무시 */ }
  }

  function applyTgTheme() {
    if (!tg) return;
    var root = document.documentElement;
    var scheme = tg.colorScheme === 'dark' ? 'dark' : 'light';
    TG_VARS.forEach(function (v) { root.style.removeProperty(v); });
    applyTheme(scheme, false);
    if (state && state.settings) state.settings.theme = scheme;

    var tp = tg.themeParams || {};
    if (!Object.keys(tp).length) { tgSetChrome(tp, scheme); return; }
    function setv(name, val) { if (val) root.style.setProperty(name, val); }

    var bg = tp.secondary_bg_color || tp.bg_color || null;
    var surface = tp.bg_color || tp.section_bg_color || null;
    var text = tp.text_color || null;
    var accent = tp.button_color || null;
    if (bg) setv('--bg', bg);
    if (surface) setv('--surface', surface);
    if (surface && bg) setv('--surface-2', tgMix(surface, bg, 0.5));
    if (surface && text) setv('--surface-3', tgMix(surface, text, scheme === 'dark' ? 0.16 : 0.12));
    if (text) setv('--text', text);
    if (surface && text) {
      setv('--border', tgMix(surface, text, scheme === 'dark' ? 0.16 : 0.12));
      setv('--border-strong', tgMix(surface, text, scheme === 'dark' ? 0.30 : 0.26));
    }
    var muted = tp.subtitle_text_color || tp.hint_color || null;
    if (muted && text && surface && bg) {
      setv('--text-muted', tgEnsureContrast(muted, [surface, bg], text, 4.5));
    } else if (muted) {
      setv('--text-muted', muted);
    }
    if (accent) {
      // 버튼 글자색과의 대비가 4.5:1 이상이 되도록 강조색을 살짝 조정한다(흰 글자면 더 진하게).
      var onAccent = tp.button_text_color || tgContrastText(accent);
      if (tgContrast(accent, onAccent) < 4.5) {
        var dir = tgLum(onAccent) > 0.5 ? '#000000' : '#ffffff';
        var fixed = null;
        for (var i = 1; i <= 14; i++) {
          var cand = tgMix(accent, dir, i * 0.05);
          if (cand && tgContrast(cand, onAccent) >= 4.5) { fixed = cand; break; }
        }
        if (fixed) accent = fixed;
        else onAccent = tgContrast('#000000', accent) >= tgContrast('#ffffff', accent) ? '#000000' : '#ffffff';
      }
      var hover = tgMix(accent, '#000000', 0.1);
      var soft = surface ? tgMix(accent, surface, scheme === 'dark' ? 0.82 : 0.86) : null;
      var atext = text ? tgMix(accent, text, 0.3) : accent;
      if (soft && text) atext = tgEnsureContrast(atext, [soft], text, 4.5);
      setv('--accent', accent);
      setv('--on-accent', onAccent);
      if (hover) setv('--accent-hover', hover);
      if (soft) setv('--accent-soft', soft);
      setv('--accent-text', atext);
    }
    tgSetChrome(tp, scheme);
  }

  function haptic(kind) {
    if (!tg || !tgActive || !tg.HapticFeedback) return;
    try {
      if (tg.isVersionAtLeast && !tg.isVersionAtLeast('6.1')) return;
      if (kind === 'select') tg.HapticFeedback.selectionChanged();
      else tg.HapticFeedback.impactOccurred('light');
    } catch (e) { /* 무시 */ }
  }

  function onTgLinkClick(e) {
    if (!tgActive) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!/^https?:\/\//i.test(href)) return;
    var url = null;
    try { url = new URL(href, location.href); } catch (err) { return; }
    if (url.origin === location.origin) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      if (tg.openLink) tg.openLink(url.href);
      else window.open(url.href, '_blank', 'noopener');
    } catch (err) {
      try { window.open(url.href, '_blank', 'noopener'); } catch (e2) { /* 무시 */ }
    }
  }

  /* ---------- 영문 소개(English guide) ---------- */
  function introDismissed() {
    try { return localStorage.getItem(INTRO_KEY) === 'dismissed'; } catch (e) { return false; }
  }

  function updateIntroButton() {
    var btn = document.getElementById('intro-toggle');
    var box = document.getElementById('en-guide');
    if (!btn || !box) return;
    var open = !box.hidden;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close English guide — 영문 소개 닫기' : 'English guide — 영문 소개 열기');
    btn.title = open ? 'Close English guide' : 'English guide';
  }

  function openIntro(scrollToIt) {
    var box = document.getElementById('en-guide');
    if (!box) return;
    box.hidden = false;
    updateIntroButton();
    if (scrollToIt !== false) {
      try {
        var r = box.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (e) { /* 무시 */ }
    }
  }

  function closeIntro() {
    var box = document.getElementById('en-guide');
    if (!box) return;
    box.hidden = true;
    try { localStorage.setItem(INTRO_KEY, 'dismissed'); } catch (e) { /* 무시 */ }
    updateIntroButton();
  }

  function toggleIntro() {
    var box = document.getElementById('en-guide');
    if (!box) return;
    if (box.hidden) openIntro(true); else closeIntro();
  }

  function initTelegram() {
    if (!tg) return;
    try {
      tgActive = !!((tg.initData && tg.initData.length > 0) || (tg.initDataUnsafe && tg.initDataUnsafe.user));
      if (!tgActive) return;
      document.documentElement.setAttribute('data-tg', '1');
      if (tg.ready) tg.ready();
      if (tg.expand) tg.expand();
      applyTgTheme();
      if (tg.onEvent) tg.onEvent('themeChanged', applyTgTheme);

      // 텔레그램 안에서는 테마를 텔레그램 설정에 자동 연동 → 테마 토글 숨기고 EN 버튼 표시
      var themeBtn = document.getElementById('theme-toggle');
      if (themeBtn) themeBtn.hidden = true;
      var introBtn = document.getElementById('intro-toggle');
      if (introBtn) introBtn.hidden = false;

      // 외부 공식 페이지 링크는 텔레그램 openLink로 열기
      document.addEventListener('click', onTgLinkClick, true);

      // 인사 이름 + 비한국어 사용자에게 영문 소개 자동 표시(첫 방문 1회)
      var user = (tg.initDataUnsafe && tg.initDataUnsafe.user) || null;
      var nameEl = document.getElementById('en-guide-name');
      if (nameEl && user && user.first_name) nameEl.textContent = ', ' + String(user.first_name).slice(0, 40);
      var lang = (user && user.language_code ? String(user.language_code) : '').toLowerCase();
      if (lang && lang.indexOf('ko') !== 0 && !introDismissed()) openIntro(false);
    } catch (e) {
      tgActive = false;
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
