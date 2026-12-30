# 📡 매장 블루투스 원탭 체험 (BT TAP) — Clickable MVP + 키오스크 (시연용)

전자기기 매장 진열대에서 블루투스 제품을 체험할 때, 폰의 블루투스 목록 수십 개 중에서 헤매지 않고
**"지금 눈앞의 이 제품 1개"**만 큰 카드로 띄우는 웹 프로토타입입니다.

- `index.html` — 고객 체험 화면 · 매장주 대시보드 · NFC/QR 라벨 생성기 (단일 HTML, 외부 요청 0건)
- `kiosk.html` — **매장 거치 태블릿용 A/B/C 비교 청음 키오스크**: 원탭 기기 전환(합성음+EQ 시뮬레이션) · 60초 타이머 · 1탭 투표 → 할인 쿠폰 QR · 매장주 집계(JSON/CSV) · Google Sheets 무료 템플릿(`gas_collector.gs`)
- `one-pager.html` / `B2B_ONE_PAGER.md` — 매장 대상 2주 무료 파일럿 1장 제안서
- `pilot-offer.html` — 2주 무료 파일럿 B2B 제안서(랜딩 · 인쇄/PDF 가능)
- 시연 링크: https://gka9796-sys.github.io/bt-tap-demo/
  - 기본 제품: https://gka9796-sys.github.io/bt-tap-demo/?p=wh1000xm5-a2
  - 대시보드: `#/dashboard` · 라벨 생성기: `#/labels`
  - 태블릿 키오스크: https://gka9796-sys.github.io/bt-tap-demo/kiosk.html
  - 파일럿 제안서: https://gka9796-sys.github.io/bt-tap-demo/pilot-offer.html

## 꼭 알아두세요 (정직한 한계)
- 이 페이지는 **시연용 시뮬레이터**입니다. OS 정책상 브라우저만으로 실제 블루투스 **오디오 페어링**을 완료할 수 없습니다.
  - NFC URL 태그는 페이지를 열 뿐, 페어링하지 않습니다.
  - iPhone Safari는 Web Bluetooth 미지원이며, 타사 오디오 자동 페어링도 OS가 해 주지 않습니다.
  - Android Chrome은 HTTPS + 사용자 탭 후 `namePrefix` 필터로 BLE 기기 목록을 좁힐 수는 있으나 A2DP 오디오 페어링은 아닙니다.
- 대시보드의 수치 중 **"샘플 데이터"** 배지는 실측이 아닌 화면 예시입니다. 이 브라우저에서 실제로 남긴 기록은 localStorage에만 저장되며 서버로 전송되지 않습니다.
- **키오스크(`kiosk.html`)는 시뮬레이션 데모**입니다. 진열대의 실제 헤드폰·스피커를 전환하지 않고, 기기별 음색 차이를 흉내 낸 합성음(Web Audio)과 EQ 프로파일로 체험 흐름을 보여줍니다. 매장주 집계는 이 태블릿의 localStorage에만 저장되며, 기본값은 서버 전송 꺼짐입니다(원하면 `gas_collector.gs`를 Google Apps Script로 배포해 Sheets로 전송 가능).

(2026-12-30 · 0원 파일럿 데모 · 문의 gka9796@gmail.com)
