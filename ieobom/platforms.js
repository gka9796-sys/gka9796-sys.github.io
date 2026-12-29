/*
 * 이어봄(IEOBOM) — 플랫폼 레지스트리
 * ------------------------------------------------------------
 * 지원 플랫폼 12곳의 URL 패턴·공식 ID 추출·제목 슬러그 힌트·
 * 공식 상세/회차 링크 템플릿·지원 기능 플래그를 한 곳에 모은 확장형 설정 배열.
 *
 * 새 플랫폼을 추가하려면 PLATFORMS 배열에 객체 하나만 추가하면 된다.
 *   - hosts           : 이 플랫폼으로 인식할 호스트 목록(서브도메인 포함 매칭)
 *   - patterns        : [{ name, hosts?, path(RegExp, named groups), query?, type?, ignoreSlugValues? }]
 *                       path 는 URL.pathname 에, query 는 searchParams(대소문자 무시)에 매핑
 *                       named groups: workId, slug, kind, ep, episodeId
 *   - detailTemplate  : 공식 작품 상세 페이지 URL 템플릿 ({workId} {slug} {kind})
 *   - episodeTemplate : 회차 번호만으로 만들 수 있는 "안전한" 공식 회차 URL 템플릿(없으면 null → 상세 링크로 이동)
 *   - capabilities    : { episodeLink, autoMeta, freePreview }
 *
 * 주의: 브라우저 보안(CORS) 정책상 외부 플랫폼 페이지의 메타데이터를 직접 읽어오지 않는다.
 *       여기서 자동으로 해내는 것은 "URL 분석"뿐이며(autoMeta: false), 제목·작가·회차는 사용자가 입력한다.
 */
(function (global) {
  'use strict';

  var REGISTRY_VERSION = '1.0.0';

  var PLATFORMS = [
    {
      id: 'naver-webtoon',
      name: '네이버웹툰',
      shortName: '네이버웹툰',
      hostLabel: 'comic.naver.com',
      homeUrl: 'https://comic.naver.com/',
      brand: '#00C73C',
      onBrand: '#06230f',
      hosts: ['comic.naver.com', 'm.comic.naver.com'],
      types: ['webtoon'],
      defaultType: 'webtoon',
      capabilities: { episodeLink: true, autoMeta: false, freePreview: true },
      note: 'titleId와 회차 번호(no)로 회차 링크까지 바로 열 수 있어요.',
      patterns: [
        { name: 'webtoon detail/list', path: /^\/webtoon\/(?:detail|list)(?:\.nhn)?\/?$/i, query: { workId: 'titleId', ep: 'no' } }
      ],
      notWorkPatterns: [],
      detailTemplate: 'https://comic.naver.com/webtoon/list?titleId={workId}',
      episodeTemplate: 'https://comic.naver.com/webtoon/detail?titleId={workId}&no={ep}'
    },
    {
      id: 'naver-series',
      name: '네이버 시리즈',
      shortName: '네이버 시리즈',
      hostLabel: 'series.naver.com',
      homeUrl: 'https://series.naver.com/',
      brand: '#0B7C77',
      onBrand: '#ffffff',
      hosts: ['series.naver.com', 'm.series.naver.com'],
      types: ['webtoon', 'novel'],
      defaultType: 'novel',
      kindToType: { comic: 'webtoon', novel: 'novel' },
      kindByType: { webtoon: 'comic', novel: 'novel' },
      capabilities: { episodeLink: false, autoMeta: false, freePreview: true },
      note: '회차 보기는 자바스크립트로 열려 회차 번호만으로 주소를 만들 수 없어요. 작품 페이지로 이동합니다.',
      patterns: [
        { name: 'detail.series (productNo)', path: /^\/(?<kind>comic|novel)\/detail(?:\.series|\.nhn)?\/?$/i, query: { workId: 'productNo' } },
        { name: 'detail path', path: /^\/(?<kind>comic|novel)\/detail\/(?<workId>\d+)\/?$/i }
      ],
      notWorkPatterns: [
        { path: /^\/(?:comic|novel)\/viewer(?:\.series|\.nhn)?\/?$/i, message: '네이버 시리즈 회차 보기 주소예요. 작품 페이지(detail.series?productNo=…) 주소를 붙여넣어 주세요.' }
      ],
      detailTemplate: 'https://series.naver.com/{kind}/detail.series?productNo={workId}',
      episodeTemplate: null
    },
    {
      id: 'kakao-page',
      name: '카카오페이지',
      shortName: '카카오페이지',
      hostLabel: 'page.kakao.com',
      homeUrl: 'https://page.kakao.com/',
      brand: '#FFCC00',
      onBrand: '#221a00',
      hosts: ['page.kakao.com'],
      types: ['webtoon', 'novel'],
      defaultType: 'webtoon',
      capabilities: { episodeLink: false, autoMeta: false, freePreview: true },
      note: '작품 고유번호(content)로 작품 페이지를 엽니다. 회차 주소는 별도 고유번호라 작품 페이지로 이동해요.',
      patterns: [
        { name: 'content id', path: /^\/content\/(?<workId>\d+)\/?$/i }
      ],
      notWorkPatterns: [],
      detailTemplate: 'https://page.kakao.com/content/{workId}',
      episodeTemplate: null
    },
    {
      id: 'kakao-webtoon',
      name: '카카오웹툰',
      shortName: '카카오웹툰',
      hostLabel: 'webtoon.kakao.com',
      homeUrl: 'https://webtoon.kakao.com/',
      brand: '#FF5C3C',
      onBrand: '#2a0a02',
      hosts: ['webtoon.kakao.com'],
      types: ['webtoon'],
      defaultType: 'webtoon',
      capabilities: { episodeLink: false, autoMeta: false, freePreview: true },
      note: '주소에 작품명 슬러그와 고유번호가 함께 들어 있어요. 2026년 11월 카카오페이지 통합으로 이 주소는 page.kakao.com으로 연결(301)되며, 이어봄에서는 카카오웹툰 작품으로 기록합니다.',
      patterns: [
        { name: 'content slug + id', path: /^\/content\/(?<slug>[^/]+)\/(?<workId>\d+)\/?$/i, ignoreSlugValues: ['text'] },
        { name: 'content text id', path: /^\/content\/text\/(?<workId>\d+)\/?$/i }
      ],
      notWorkPatterns: [],
      detailTemplate: 'https://webtoon.kakao.com/content/{slug}/{workId}',
      episodeTemplate: null
    },
    {
      id: 'munpia',
      name: '문피아',
      shortName: '문피아',
      hostLabel: 'munpia.com',
      homeUrl: 'https://www.munpia.com/',
      brand: '#34509B',
      onBrand: '#ffffff',
      hosts: ['munpia.com', 'www.munpia.com', 'novel.munpia.com', 'm.munpia.com'],
      types: ['novel'],
      defaultType: 'novel',
      capabilities: { episodeLink: false, autoMeta: false, freePreview: true },
      note: '작품 번호로 작품 상세 페이지를 엽니다.',
      patterns: [
        { name: 'novel detail', path: /^\/novel\/detail\/(?<workId>\d+)\/?$/i },
        { name: 'novel viewer', path: /^\/novel\/viewer\/(?<workId>\d+)(?:\/(?<episodeId>\d+))?\/?$/i },
        { name: 'legacy novel.munpia.com/{id}', hosts: ['novel.munpia.com'], path: /^\/(?<workId>\d+)\/?$/i }
      ],
      notWorkPatterns: [],
      detailTemplate: 'https://www.munpia.com/novel/detail/{workId}',
      episodeTemplate: null
    },
    {
      id: 'novelpia',
      name: '노벨피아',
      shortName: '노벨피아',
      hostLabel: 'novelpia.com',
      homeUrl: 'https://novelpia.com/',
      brand: '#C93A82',
      onBrand: '#ffffff',
      hosts: ['novelpia.com', 'www.novelpia.com'],
      types: ['novel'],
      defaultType: 'novel',
      capabilities: { episodeLink: false, autoMeta: false, freePreview: true },
      note: '소설 번호(/novel/숫자)로 작품 페이지를 엽니다.',
      patterns: [
        { name: 'novel id', path: /^\/novel\/(?<workId>\d+)\/?$/i }
      ],
      notWorkPatterns: [
        { path: /^\/viewer\/(?:\d+|i\/\d+)\/?$/i, message: '노벨피아 회차 뷰어 주소에는 작품 번호가 없어요. 작품 페이지(/novel/숫자) 주소를 붙여넣어 주세요.' }
      ],
      detailTemplate: 'https://novelpia.com/novel/{workId}',
      episodeTemplate: null
    },
    {
      id: 'ridi',
      name: '리디',
      shortName: '리디',
      hostLabel: 'ridibooks.com',
      homeUrl: 'https://ridibooks.com/',
      brand: '#3B5BDB',
      onBrand: '#ffffff',
      hosts: ['ridibooks.com', 'www.ridibooks.com', 'm.ridibooks.com'],
      types: ['webtoon', 'novel'],
      defaultType: 'novel',
      capabilities: { episodeLink: false, autoMeta: false, freePreview: true },
      note: '도서 번호(books/숫자)로 작품 페이지를 엽니다.',
      patterns: [
        { name: 'books id', path: /^\/books\/(?<workId>\d+)\/?$/i },
        { name: 'v2 Detail b_id', path: /^\/v2\/Detail\/?$/i, query: { workId: 'b_id' } }
      ],
      notWorkPatterns: [],
      detailTemplate: 'https://ridibooks.com/books/{workId}',
      episodeTemplate: null
    },
    {
      id: 'joara',
      name: '조아라',
      shortName: '조아라',
      hostLabel: 'joara.com',
      homeUrl: 'https://www.joara.com/',
      brand: '#B85C00',
      onBrand: '#ffffff',
      hosts: ['joara.com', 'www.joara.com'],
      types: ['novel'],
      defaultType: 'novel',
      capabilities: { episodeLink: false, autoMeta: false, freePreview: true },
      note: '작품 번호(book/숫자)로 작품 페이지를 엽니다.',
      patterns: [
        { name: 'book id', path: /^\/book\/(?<workId>\d+)\/?$/i }
      ],
      notWorkPatterns: [],
      detailTemplate: 'https://www.joara.com/book/{workId}',
      episodeTemplate: null
    },
    {
      id: 'lezhin',
      name: '레진코믹스',
      shortName: '레진',
      hostLabel: 'lezhin.com',
      homeUrl: 'https://www.lezhin.com/ko',
      brand: '#D92B2B',
      onBrand: '#ffffff',
      hosts: ['lezhin.com', 'www.lezhin.com', 'm.lezhin.com'],
      types: ['webtoon'],
      defaultType: 'webtoon',
      capabilities: { episodeLink: true, autoMeta: false, freePreview: true },
      note: '작품 슬러그와 회차 번호로 회차 링크까지 바로 열 수 있어요.',
      patterns: [
        { name: 'comic slug (+ep)', path: /^\/(?:ko\/)?comic\/(?<slug>[A-Za-z0-9_\-]+)(?:\/(?<ep>\d+))?\/?$/i }
      ],
      notWorkPatterns: [],
      detailTemplate: 'https://www.lezhin.com/ko/comic/{slug}',
      episodeTemplate: 'https://www.lezhin.com/ko/comic/{slug}/{ep}'
    },
    {
      id: 'toomics',
      name: '투믹스',
      shortName: '투믹스',
      hostLabel: 'toomics.com',
      homeUrl: 'https://www.toomics.com/',
      brand: '#0E7C7E',
      onBrand: '#ffffff',
      hosts: ['toomics.com', 'www.toomics.com', 'toomics.kr', 'www.toomics.kr'],
      types: ['webtoon'],
      defaultType: 'webtoon',
      capabilities: { episodeLink: false, autoMeta: false, freePreview: true },
      note: '작품 페이지(/webtoon/episode/toon/숫자)와 회차 주소(/webtoon/detail/code/…/ep/…/toon/숫자), 브리지 주소에서 작품 번호(toon id)를 추출해요.',
      patterns: [
        { name: 'toon id', path: /^\/webtoon\/episode\/toon\/(?<workId>\d+)\/?$/i },
        { name: 'episode code + toon id', path: /^\/webtoon\/detail\/code\/(?<episodeId>\d+)\/ep\/(?<ep>\d+)\/toon\/(?<workId>\d+)\/?$/i },
        { name: 'bridge toon id', path: /^\/webtoon\/bridge\/type\/\d+\/toon\/(?<workId>\d+)(?:\/.*)?$/i }
      ],
      notWorkPatterns: [],
      detailTemplate: 'https://www.toomics.com/webtoon/episode/toon/{workId}',
      episodeTemplate: null
    },
    {
      id: 'toptoon',
      name: '탑툰',
      shortName: '탑툰',
      hostLabel: 'toptoon.com',
      homeUrl: 'https://toptoon.com/',
      brand: '#A8156F',
      onBrand: '#ffffff',
      hosts: ['toptoon.com', 'www.toptoon.com'],
      types: ['webtoon'],
      defaultType: 'webtoon',
      capabilities: { episodeLink: false, autoMeta: false, freePreview: true },
      note: '작품 슬러그(ep_list) 또는 회차 보기(ep_view) 주소를 인식합니다.',
      patterns: [
        { name: 'ep_list slug', path: /^\/comic\/ep_list\/(?<slug>[A-Za-z0-9_\-]+)\/?$/i },
        { name: 'ep_view comicId + episodeId', path: /^\/comic\/ep_view\/(?<workId>\d+)\/(?<episodeId>\d+)\/?$/i }
      ],
      notWorkPatterns: [],
      detailTemplate: 'https://toptoon.com/comic/ep_list/{slug}',
      episodeTemplate: null
    },
    {
      id: 'royalroad',
      name: 'Royal Road',
      shortName: 'Royal Road',
      hostLabel: 'royalroad.com',
      homeUrl: 'https://www.royalroad.com/',
      brand: '#4C5FD5',
      onBrand: '#ffffff',
      hosts: ['royalroad.com', 'www.royalroad.com'],
      types: ['novel'],
      defaultType: 'novel',
      capabilities: { episodeLink: false, autoMeta: false, freePreview: true },
      note: 'fiction 번호와 슬러그로 작품 페이지를 엽니다. 챕터 주소는 별도 고유번호라 작품 페이지로 이동해요.',
      patterns: [
        { name: 'fiction id (+slug/chapter)', path: /^\/fiction\/(?<workId>\d+)(?:\/(?<slug>[^/?#]+))?(?:\/chapter\/(?<episodeId>\d+)(?:\/[^/?#]+)?)?\/?$/i }
      ],
      notWorkPatterns: [],
      detailTemplate: 'https://www.royalroad.com/fiction/{workId}/{slug}',
      episodeTemplate: null
    }
  ];

  var BY_ID = {};
  PLATFORMS.forEach(function (p) { BY_ID[p.id] = p; });

  function get(id) { return BY_ID[id] || null; }

  function safeDecode(s) {
    if (s === null || s === undefined) return '';
    try { return decodeURIComponent(String(s)); } catch (e) { return String(s); }
  }

  function isHttpUrl(raw) {
    if (typeof raw !== 'string') return false;
    var s = raw.trim();
    if (!s) return false;
    try {
      var u = new URL(s);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch (e) { return false; }
  }

  /** URL 슬러그 → 사람이 읽을 수 있는 제목 힌트 */
  function slugToTitleHint(slug) {
    if (!slug) return '';
    if (/^\d+$/.test(slug)) return '';
    var s = safeDecode(slug).replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    if (/^[\x20-\x7E]+$/.test(s)) {
      s = s.replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
    }
    return s;
  }

  function matchHost(host, hosts) {
    if (!host || !hosts) return false;
    host = host.toLowerCase();
    for (var i = 0; i < hosts.length; i++) {
      var h = String(hosts[i]).toLowerCase();
      if (host === h) return true;
      if (host.length > h.length + 1 && host.slice(-(h.length + 1)) === '.' + h) return true;
    }
    return false;
  }

  /** 템플릿 자리표시자({workId} {slug} {kind} {ep} {episodeId}) 채우기. 빈 자리표시자가 있으면 '' */
  function fillTemplate(tpl, vars) {
    if (!tpl) return '';
    var missing = false;
    var out = tpl.replace(/\{(\w+)\}/g, function (_, key) {
      var v = vars ? vars[key] : undefined;
      if (v === undefined || v === null || v === '') { missing = true; return ''; }
      return encodeURIComponent(String(v));
    });
    return missing ? '' : out;
  }

  function templateVars(work, platform) {
    var p = platform || get(work && work.platformId) || {};
    var kind = '';
    if (p.kindByType && work && work.type && p.kindByType[work.type]) kind = p.kindByType[work.type];
    else if (work && work.kind) kind = work.kind;
    return {
      workId: work && work.workId ? String(work.workId) : '',
      slug: work && work.slug ? String(work.slug) : '',
      kind: kind,
      type: work && work.type ? String(work.type) : '',
      episodeId: work && work.episodeId ? String(work.episodeId) : ''
    };
  }

  /** 공식 작품 상세 페이지 URL 생성(템플릿에 필요한 값이 없으면 '') */
  function buildDetailUrl(work) {
    if (!work) return '';
    var p = get(work.platformId);
    if (!p) return '';
    return fillTemplate(p.detailTemplate, templateVars(work, p));
  }

  /** 회차 번호만으로 안전하게 만들 수 있는 공식 회차 URL(플랫폼이 지원할 때만) */
  function buildEpisodeUrl(work, ep) {
    if (!work) return '';
    var p = get(work.platformId);
    if (!p || !p.episodeTemplate) return '';
    var n = parseInt(ep, 10);
    if (!isFinite(n) || n < 1) return '';
    var vars = templateVars(work, p);
    vars.ep = String(n);
    return fillTemplate(p.episodeTemplate, vars);
  }

  /**
   * 이어보기 대상 계산.
   * - 플랫폼이 회차 링크를 지원하고 "다음 회차(읽은 회차+1) ≤ 최신 공개 회차"면 회차 URL로 직접 이동
   * - 그 밖에는 작품 상세 페이지 URL로 이동
   */
  function getContinueInfo(work) {
    var p = work ? get(work.platformId) : null;
    var latest = Math.max(0, parseInt(work && work.latestEp, 10) || 0);
    var read = Math.max(0, parseInt(work && work.readEp, 10) || 0);
    if (read > latest) read = latest;
    var next = read + 1;
    var url = '';
    var target = 'detail';
    if (p && p.episodeTemplate && latest > 0 && next <= latest) {
      var epUrl = buildEpisodeUrl(work, next);
      if (epUrl) { url = epUrl; target = 'episode'; }
    }
    if (!url) {
      url = buildDetailUrl(work);
      if (!url && work && isHttpUrl(work.url)) url = work.url.trim();
    }
    return {
      url: url,
      target: target,
      nextEpisode: target === 'episode' ? next : null,
      atLatest: latest > 0 && read >= latest,
      hasLatestInfo: latest > 0,
      platformId: work ? work.platformId : '',
      platformName: p ? p.name : ''
    };
  }

  function buildContinueUrl(work) { return getContinueInfo(work).url; }

  /**
   * 붙여넣은 URL 분석.
   * 성공: { ok:true, platformId, platformName, brand, onBrand, workId, slug, type, kind, epHint,
   *         episodeId, titleHint, canonicalUrl, sourceUrl, patternName }
   * 실패: { ok:false, reason, message, host?, platformId?, platformName? }
   */
  function parseUrl(raw) {
    if (typeof raw !== 'string' || !raw.trim()) {
      return { ok: false, reason: 'EMPTY', message: '주소를 입력해 주세요.' };
    }
    var input = raw.trim().replace(/^[\s"'<]+|[\s"'>]+$/g, '').trim();
    if (/^[\w-]+(\.[\w-]+)+([\/?#]|$)/.test(input) && !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(input)) {
      input = 'https://' + input;
    }
    var url;
    try { url = new URL(input); } catch (e) {
      return { ok: false, reason: 'INVALID_URL', message: '주소 형식을 확인해 주세요. 예: https://comic.naver.com/webtoon/list?titleId=123456' };
    }
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return { ok: false, reason: 'INVALID_SCHEME', message: 'http 또는 https 주소만 사용할 수 있어요.' };
    }
    var host = url.hostname.toLowerCase();
    var path = url.pathname || '/';

    var platform = null;
    var pattern = null;
    var groups = null;
    for (var i = 0; i < PLATFORMS.length && !pattern; i++) {
      var cand = PLATFORMS[i];
      if (!matchHost(host, cand.hosts)) continue;
      platform = cand;
      for (var j = 0; j < cand.patterns.length; j++) {
        var pat = cand.patterns[j];
        if (pat.hosts && !matchHost(host, pat.hosts)) continue;
        var m = pat.path.exec(path);
        if (m) { pattern = pat; groups = m.groups || {}; break; }
      }
    }
    if (!platform) {
      return { ok: false, reason: 'UNSUPPORTED_HOST', host: host, message: '아직 지원하지 않는 플랫폼 주소예요. (호스트: ' + host + ') 아래에서 플랫폼을 직접 골라 수동으로 등록할 수 있어요.' };
    }
    if (!pattern) {
      var nws = platform.notWorkPatterns || [];
      for (var k = 0; k < nws.length; k++) {
        if (nws[k].path.test(path)) {
          return { ok: false, reason: 'NOT_WORK_URL', platformId: platform.id, platformName: platform.name, message: nws[k].message };
        }
      }
      return { ok: false, reason: 'UNSUPPORTED_PATH', platformId: platform.id, platformName: platform.name, message: platform.name + ' 주소로 감지됐지만 작품 페이지 주소 형식이 아니에요. 작품 상세 페이지 주소를 붙여넣어 주세요.' };
    }

    function getParam(name) {
      if (!name) return null;
      var lower = String(name).toLowerCase();
      var found = null;
      url.searchParams.forEach(function (value, key) {
        if (found === null && String(key).toLowerCase() === lower) found = value;
      });
      return found;
    }

    var q = pattern.query || {};
    var workId = groups.workId || (q.workId ? getParam(q.workId) : null);
    workId = workId ? String(workId).trim() : null;
    var epRaw = groups.ep || (q.ep ? getParam(q.ep) : null);
    var epHint = (epRaw !== null && epRaw !== undefined && /^\d+$/.test(String(epRaw))) ? parseInt(epRaw, 10) : null;

    var slug = groups.slug ? safeDecode(groups.slug) : null;
    if (slug && pattern.ignoreSlugValues && pattern.ignoreSlugValues.indexOf(slug.toLowerCase()) !== -1) slug = null;
    if (slug && /^\d+$/.test(slug)) slug = null;

    var kind = groups.kind ? String(groups.kind).toLowerCase() : null;
    var type = null;
    if (pattern.type) type = pattern.type;
    else if (kind && platform.kindToType) type = platform.kindToType[kind] || null;
    if (!type && platform.types && platform.types.length === 1) type = platform.types[0];
    if (!type && platform.defaultType) type = platform.defaultType;

    if (!workId && !slug) {
      return { ok: false, reason: 'NO_ID', platformId: platform.id, platformName: platform.name, message: platform.name + ' 주소에서 작품 번호를 찾지 못했어요. 작품 상세 페이지 주소를 확인해 주세요.' };
    }

    var result = {
      ok: true,
      platformId: platform.id,
      platformName: platform.name,
      brand: platform.brand,
      onBrand: platform.onBrand,
      workId: workId || null,
      slug: slug || null,
      kind: kind || null,
      type: type || null,
      epHint: epHint,
      episodeId: groups.episodeId ? String(groups.episodeId) : null,
      titleHint: slugToTitleHint(slug),
      sourceUrl: url.href,
      canonicalUrl: '',
      patternName: pattern.name || ''
    };
    result.canonicalUrl = buildDetailUrl(result) || url.href;
    if (result.canonicalUrl !== url.href && !isHttpUrl(result.canonicalUrl)) result.canonicalUrl = url.href;
    return result;
  }

  function hostsSummary() {
    return PLATFORMS.map(function (p) { return p.name + ' (' + p.hostLabel + ')'; }).join(', ');
  }

  function listIds() { return PLATFORMS.map(function (p) { return p.id; }); }

  var api = {
    version: REGISTRY_VERSION,
    list: PLATFORMS,
    get: get,
    byId: get,
    listIds: listIds,
    hostsSummary: hostsSummary,
    parseUrl: parseUrl,
    isHttpUrl: isHttpUrl,
    slugToTitleHint: slugToTitleHint,
    buildDetailUrl: buildDetailUrl,
    buildEpisodeUrl: buildEpisodeUrl,
    buildContinueUrl: buildContinueUrl,
    getContinueInfo: getContinueInfo,
    fillTemplate: fillTemplate,
    templateVarsP: templateVars
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.IEOBOM_PLATFORMS = api;
})(typeof window !== 'undefined' ? window : globalThis);
