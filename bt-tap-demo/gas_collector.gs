/**
 * BT TAP KIOSK — Google Sheets 실집계 수신 템플릿 (Google Apps Script, 무료)
 * ---------------------------------------------------------------------------
 * kiosk.html의 매장주 메뉴에서 “새 기록을 시트로 전송”을 켰을 때, 고객 체험 1건이
 * 이 스크립트로 POST되어 Google 스프레드시트에 1행씩 쌓입니다.
 *
 * ※ 기본 상태(kiosk.html 배포본)에서는 전송이 꺼져 있고, 브라우저에만 저장됩니다.
 * ※ 이 파일은 템플릿입니다. 아래 3단계로 본인 Google 계정에서 직접 배포해야 동작합니다.
 *
 * ── 설치 (약 3분, 0원) ──────────────────────────────────────────────
 * 1) https://sheets.new 로 새 스프레드시트를 만든 뒤
 *    [확장 프로그램] → [Apps Script] 를 열고 이 파일 전체를 붙여넣고 저장(Ctrl+S).
 * 2) 오른쪽 위 [배포] → [새 배포] → 유형 “웹 앱”
 *      · 실행 계정: 나
 *      · 액세스 권한: 모든 사용자   ← 고객 태블릿이 로그인 없이 보내므로 필요
 *    → [배포] → 승인 → 웹 앱 URL(https://script.google.com/macros/s/…/exec) 복사.
 * 3) kiosk.html → 매장주(PIN 0000) → “Google Sheets 자동 집계”에 URL을 붙여넣고
 *    [✓ 새 기록을 시트로 전송] → [저장].
 *
 * ── 확인 ────────────────────────────────────────────────────────────
 * · 브라우저에서 위 URL을 직접 열면(doGet) {"ok":true,...,"rows":n} JSON이 보입니다.
 * · kiosk.html에서 투표 1건을 마치면 시트에 1행이 생깁니다(브라우저는 no-cors로 보내
 *   응답을 읽지 않으므로, 실제 도착 여부는 시트에서 확인하세요).
 * · URL을 아는 사람은 누구나 POST할 수 있으니 URL은 매장 밖에 공유하지 마세요.
 *
 * ── 주의 ────────────────────────────────────────────────────────────
 * · 수집 내용은 체험 시간·투표·쿠폰 코드 등 익명 체험 기록뿐입니다(이름·전화·이메일 없음).
 * · kiosk.html의 CSP는 script.google.com / script.googleusercontent.com 으로만 전송을 허용합니다.
 */

/** 시트 이름과 매장 표기(원하는 매장명으로 바꾸세요) */
var SHEET_NAME = 'kiosk_sessions';
var SHOP_NAME = '매장 A';

var HEADERS = [
  '수신시각', '매장', '체험ID', '시작시각', '종료시각', '비교시간(초)',
  '투표', '투표까지(초)', '쿠폰코드', '트랙전환',
  'A탭', 'B탭', 'C탭', '들은트랙', '사용기기', '보낸시각'
];

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#e8f0fe');
    sh.setFrozenRows(1);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** 브라우저에서 URL을 직접 열면 상태 확인용 JSON을 돌려줍니다. */
function doGet() {
  var sh = getSheet_();
  return json_({ ok: true, service: 'bt-tap-kiosk-collector', sheet: SHEET_NAME, rows: Math.max(0, sh.getLastRow() - 1) });
}

/** kiosk.html이 text/plain 본문으로 보낸 JSON 1건을 시트에 1행 추가합니다. */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var b = JSON.parse(raw);
    if (b.type !== 'kiosk_session' || !b.id) {
      return json_({ ok: false, error: 'unexpected payload (type!=kiosk_session)' });
    }
    var sh = getSheet_();
    var taps = b.deviceTaps || {};
    sh.appendRow([
      new Date(),
      SHOP_NAME,
      String(b.id),
      b.startedAt ? new Date(b.startedAt) : '',
      b.endedAt ? new Date(b.endedAt) : '',
      Number(b.durationSec || 0),
      b.vote || '',
      (b.voteAtSec === null || b.voteAtSec === undefined) ? '' : Number(b.voteAtSec),
      b.coupon || '',
      Number(b.trackSwitches || 0),
      Number(taps.A || 0), Number(taps.B || 0), Number(taps.C || 0),
      (b.tracksUsed || []).join('|'),
      (b.devicesUsed || []).join('|'),
      b.sentAt || ''
    ]);
    return json_({ ok: true, row: sh.getLastRow() });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}
