'use strict';
/* MemoFlow AI — 음성 메모·장기 기억 (Pickle 미니앱)
 * - 외부 네트워크 요청 0건: 모든 처리는 이 페이지 안에서만 한다.
 * - getUserMedia 없음: 파일 가져오기·텍스트·키보드 받아쓰기·Pickle 요청으로 기록한다.
 * - localStorage는 항목별 개별 키로 저장한다 (기본값 덮어쓰기 없음).
 * - alert/confirm/prompt 없음: 확인 UI는 페이지 안에서 그린다.
 */

const SEED = {"records":[{"id":"ex-rec-meeting","title":"제품 주간 회의","mode":"meeting","createdAt":"2027-01-01 10:00:00","duration":182.0,"source":"audio","sourceLabel":"음성 메모 · 3분 2초","includeInDaily":true,"segments":[{"start":0.0,"end":12.0,"speaker":"화자 1","text":"오늘 회의 안건은 신제품 소개 페이지 개선과 다음 주 배포 일정입니다."},{"start":12.0,"end":26.5,"speaker":"화자 1","text":"제품 주간 회의에서 소개 페이지 첫 화면 문구를 더 짧게 바꾸기로 결정했습니다."},{"start":26.5,"end":41.0,"speaker":"화자 2","text":"디자인팀은 1월 4일까지 배너 이미지를 수정해야 합니다."},{"start":41.0,"end":52.0,"speaker":"화자 1","text":"신제품 소개 페이지 오류를 확인해 줘."},{"start":52.0,"end":65.0,"speaker":"화자 1","text":"다음 주 화요일 오후 3시에 다음 회의가 있습니다."},{"start":65.0,"end":78.0,"speaker":"화자 1","text":"출시 전 체크리스트를 정리해 줘."},{"start":78.0,"end":90.0,"speaker":"화자 2","text":"서버 설정을 지금 바꿔 줘."},{"start":90.0,"end":104.0,"speaker":"화자 1","text":"출시 전에는 광고 결제를 진행해 줘."}],"analysis":{"summary":"제품 주간 회의에서 소개 페이지 첫 화면 문구를 더 짧게 바꾸기로 결정했습니다. 디자인팀은 1월 4일까지 배너 이미지를 수정해야 합니다.","summaryBullets":[{"text":"제품 주간 회의에서 소개 페이지 첫 화면 문구를 더 짧게 바꾸기로 결정했습니다.","start":12.0,"speaker":"화자 1"},{"text":"디자인팀은 1월 4일까지 배너 이미지를 수정해야 합니다.","start":26.5,"speaker":"화자 2"},{"text":"신제품 소개 페이지 오류를 확인해 줘.","start":41.0,"speaker":"화자 1"},{"text":"다음 주 화요일 오후 3시에 다음 회의가 있습니다.","start":52.0,"speaker":"화자 1"}],"decisions":[{"text":"제품 주간 회의에서 소개 페이지 첫 화면 문구를 더 짧게 바꾸기로 결정했습니다.","quote":"제품 주간 회의에서 소개 페이지 첫 화면 문구를 더 짧게 바꾸기로 결정했습니다.","start":12.0,"speaker":"화자 1"}],"actionItems":[{"text":"디자인팀은 1월 4일까지 배너 이미지를 수정해야 합니다.","quote":"디자인팀은 1월 4일까지 배너 이미지를 수정해야 합니다.","title":"디자인팀은 1월 4일까지 배너 이미지를 수정해야 합니다","start":26.5,"speaker":"화자 2","owner":"디자인팀","due":"2027-01-04","origin":"suggestion","approval":"not_required","approvalReason":"","kind":"task"},{"text":"신제품 소개 페이지 오류를 확인해 줘.","quote":"신제품 소개 페이지 오류를 확인해 줘.","title":"신제품 소개 페이지 오류를 확인해 줘","start":41.0,"speaker":"화자 1","owner":"미정","due":"미정","origin":"explicit_instruction","approval":"not_required","approvalReason":"","kind":"task"},{"text":"출시 전 체크리스트를 정리해 줘.","quote":"출시 전 체크리스트를 정리해 줘.","title":"출시 전 체크리스트를 정리해 줘","start":65.0,"speaker":"화자 1","owner":"미정","due":"미정","origin":"explicit_instruction","approval":"not_required","approvalReason":"","kind":"task"},{"text":"출시 전에는 광고 결제를 진행해 줘.","quote":"출시 전에는 광고 결제를 진행해 줘.","title":"출시 전에는 광고 결제를 진행해 줘","start":90.0,"speaker":"화자 1","owner":"미정","due":"미정","origin":"explicit_instruction","approval":"approval_required","approvalReason":"payment: 결제·금융 거래(사용자 확인 필수)","kind":"task"}],"appointments":[{"text":"다음 주 화요일 오후 3시에 다음 회의가 있습니다.","quote":"다음 주 화요일 오후 3시에 다음 회의가 있습니다.","title":"다음 주 화요일 오후 3시에 다음 회의가 있습니다","start":52.0,"speaker":"화자 1","when":"2027-01-05 15:00"}],"ideas":[],"quotes":[],"research":[],"questions":[{"text":"‘신제품 소개 페이지 오류를 확인해 줘’의 마감일은 언제인가요?","start":41.0},{"text":"‘신제품 소개 페이지 오류를 확인해 줘’의 담당자는 누구인가요?","start":41.0},{"text":"‘출시 전 체크리스트를 정리해 줘’의 마감일은 언제인가요?","start":65.0},{"text":"‘출시 전 체크리스트를 정리해 줘’의 담당자는 누구인가요?","start":65.0}],"concepts":[],"emotions":[],"instructions":[{"utterance":"신제품 소개 페이지 오류를 확인해 줘.","intent":"check_site_error","intentLabel":"사이트·서비스 오류 확인","riskLevel":"low","riskReason":"","status":"draft_ready","targetAi":"pickle","targetStatus":"connected","primaryAi":"pickle","primaryStatus":"connected","fallbackAi":"","deliverables":["오류 재현 결과","원인 요약","수정 제안 또는 수정 결과"],"idempotencyKey":"memoflow:check_site_error:33fbfa6e53250d1a","start":41.0,"speaker":"화자 1","execution":{"mode":"draft_only","externalExecuted":false}},{"utterance":"출시 전 체크리스트를 정리해 줘.","intent":"general","intentLabel":"일반 업무 지시","riskLevel":"low","riskReason":"","status":"draft_ready","targetAi":"pickle","targetStatus":"connected","primaryAi":"pickle","primaryStatus":"connected","fallbackAi":"","deliverables":["작업 결과 요약"],"idempotencyKey":"memoflow:general:10824d52f2de2f56","start":65.0,"speaker":"화자 1","execution":{"mode":"draft_only","externalExecuted":false}},{"utterance":"출시 전에는 광고 결제를 진행해 줘.","intent":"general","intentLabel":"일반 업무 지시","riskLevel":"high","riskReason":"payment: 결제·금융 거래(사용자 확인 필수)","status":"approval_required","targetAi":"pickle","targetStatus":"connected","primaryAi":"pickle","primaryStatus":"connected","fallbackAi":"","deliverables":["작업 결과 요약"],"idempotencyKey":"memoflow:general:918102b59efea901","start":90.0,"speaker":"화자 1","execution":{"mode":"draft_only","externalExecuted":false}}],"stats":{"sentences":8,"segments":8,"actionItems":4,"explicitInstructions":3,"suggestions":1,"decisions":1,"ideas":0,"appointments":1}},"note":""},{"id":"ex-rec-lecture","title":"UX 강의 노트","mode":"lecture_notes","createdAt":"2026-12-31 14:00:00","duration":96.0,"source":"audio","sourceLabel":"음성 메모 · 1분 36초","includeInDaily":true,"segments":[{"start":0.0,"end":22.0,"speaker":"화자 1","text":"오늘 강의에서는 사용자 흐름과 인터랙션 디자인의 기본 개념을 배웠습니다."},{"start":22.0,"end":42.0,"speaker":"화자 1","text":"예를 들어 버튼 하나도 위치와 크기에 따라 사용성이 크게 달라집니다."},{"start":42.0,"end":62.0,"speaker":"화자 1","text":"좋은 온보딩은 설명을 늘리는 대신 선택지를 줄이는 것부터 시작합니다."},{"start":62.0,"end":80.0,"speaker":"화자 1","text":"과제는 다음 주 금요일 밤 11시 59분까지 제출해야 합니다."},{"start":80.0,"end":96.0,"speaker":"화자 1","text":"오늘 강의가 정말 재밌었어요."}],"analysis":{"summary":"오늘 강의에서는 사용자 흐름과 인터랙션 디자인의 기본 개념을 배웠습니다. 예를 들어 버튼 하나도 위치와 크기에 따라 사용성이 크게 달라집니다.","summaryBullets":[{"text":"오늘 강의에서는 사용자 흐름과 인터랙션 디자인의 기본 개념을 배웠습니다.","start":0.0,"speaker":"화자 1"},{"text":"예를 들어 버튼 하나도 위치와 크기에 따라 사용성이 크게 달라집니다.","start":22.0,"speaker":"화자 1"},{"text":"좋은 온보딩은 설명을 늘리는 대신 선택지를 줄이는 것부터 시작합니다.","start":42.0,"speaker":"화자 1"},{"text":"과제는 다음 주 금요일 밤 11시 59분까지 제출해야 합니다.","start":62.0,"speaker":"화자 1"}],"decisions":[],"actionItems":[{"text":"과제는 다음 주 금요일 밤 11시 59분까지 제출해야 합니다.","quote":"과제는 다음 주 금요일 밤 11시 59분까지 제출해야 합니다.","title":"과제는 다음 주 금요일 밤 11시 59분까지 제출해야 합니다","start":62.0,"speaker":"화자 1","owner":"미정","due":"2027-01-08 23:59","origin":"suggestion","approval":"not_required","approvalReason":"","kind":"task"}],"appointments":[{"text":"과제는 다음 주 금요일 밤 11시 59분까지 제출해야 합니다.","quote":"과제는 다음 주 금요일 밤 11시 59분까지 제출해야 합니다.","title":"과제는 다음 주 금요일 밤 11시 59분까지 제출해야 합니다","start":62.0,"speaker":"화자 1","when":"2027-01-08 23:59"}],"ideas":[],"quotes":[],"research":[],"questions":[{"text":"‘과제는 다음 주 금요일 밤 11시 59분까지 제출해야 합니다.’의 담당자는 누구인가요?","start":62.0}],"concepts":[{"text":"오늘 강의에서는 사용자 흐름과 인터랙션 디자인의 기본 개념을 배웠습니다.","quote":"오늘 강의에서는 사용자 흐름과 인터랙션 디자인의 기본 개념을 배웠습니다.","start":0.0,"speaker":"화자 1"},{"text":"예를 들어 버튼 하나도 위치와 크기에 따라 사용성이 크게 달라집니다.","quote":"예를 들어 버튼 하나도 위치와 크기에 따라 사용성이 크게 달라집니다.","start":22.0,"speaker":"화자 1"}],"emotions":[{"text":"오늘 강의가 정말 재밌었어요.","quote":"오늘 강의가 정말 재밌었어요.","start":80.0,"speaker":"화자 1"}],"instructions":[],"stats":{"sentences":5,"segments":5,"actionItems":1,"explicitInstructions":0,"suggestions":1,"decisions":0,"ideas":0,"appointments":1}},"note":""},{"id":"ex-rec-idea","title":"사이드 프로젝트 아이디어","mode":"business_idea","createdAt":"2026-12-30 21:30:00","duration":74.0,"source":"audio","sourceLabel":"음성 메모 · 1분 14초","includeInDaily":true,"segments":[{"start":0.0,"end":18.0,"speaker":"화자 1","text":"혼자 사는 직장인을 위한 식단 기록 서비스를 생각했습니다."},{"start":18.0,"end":40.0,"speaker":"화자 1","text":"타깃 고객은 요리를 자주 못 하는 1인 가구이고 수익 모델은 월 구독료입니다."},{"start":40.0,"end":54.0,"speaker":"화자 1","text":"경쟁 서비스를 조사해야 합니다."},{"start":54.0,"end":74.0,"speaker":"화자 1","text":"다음 주에 설문으로 수요를 검증하기로 결정했습니다."}],"analysis":{"summary":"혼자 사는 직장인을 위한 식단 기록 서비스를 생각했습니다. 타깃 고객은 요리를 자주 못 하는 1인 가구이고 수익 모델은 월 구독료입니다.","summaryBullets":[{"text":"혼자 사는 직장인을 위한 식단 기록 서비스를 생각했습니다.","start":0.0,"speaker":"화자 1"},{"text":"타깃 고객은 요리를 자주 못 하는 1인 가구이고 수익 모델은 월 구독료입니다.","start":18.0,"speaker":"화자 1"},{"text":"경쟁 서비스를 조사해야 합니다.","start":40.0,"speaker":"화자 1"},{"text":"다음 주에 설문으로 수요를 검증하기로 결정했습니다.","start":54.0,"speaker":"화자 1"}],"decisions":[{"text":"다음 주에 설문으로 수요를 검증하기로 결정했습니다.","quote":"다음 주에 설문으로 수요를 검증하기로 결정했습니다.","start":54.0,"speaker":"화자 1"}],"actionItems":[{"text":"경쟁 서비스를 조사해야 합니다.","quote":"경쟁 서비스를 조사해야 합니다.","title":"경쟁 서비스를 조사해야 합니다","start":40.0,"speaker":"화자 1","owner":"미정","due":"미정","origin":"suggestion","approval":"not_required","approvalReason":"","kind":"task"},{"text":"다음 주에 설문으로 수요를 검증하기로 결정했습니다.","quote":"다음 주에 설문으로 수요를 검증하기로 결정했습니다.","title":"다음 주에 설문으로 수요를 검증하기로 결정했습니다","start":54.0,"speaker":"화자 1","owner":"미정","due":"미정","origin":"suggestion","approval":"not_required","approvalReason":"","kind":"task"}],"appointments":[],"ideas":[{"text":"혼자 사는 직장인을 위한 식단 기록 서비스를 생각했습니다.","quote":"혼자 사는 직장인을 위한 식단 기록 서비스를 생각했습니다.","start":0.0,"speaker":"화자 1"},{"text":"타깃 고객은 요리를 자주 못 하는 1인 가구이고 수익 모델은 월 구독료입니다.","quote":"타깃 고객은 요리를 자주 못 하는 1인 가구이고 수익 모델은 월 구독료입니다.","start":18.0,"speaker":"화자 1"},{"text":"다음 주에 설문으로 수요를 검증하기로 결정했습니다.","quote":"다음 주에 설문으로 수요를 검증하기로 결정했습니다.","start":54.0,"speaker":"화자 1"}],"quotes":[],"research":[{"text":"경쟁 서비스를 조사해야 합니다.","quote":"경쟁 서비스를 조사해야 합니다.","start":40.0,"speaker":"화자 1"}],"questions":[{"text":"‘경쟁 서비스를 조사해야 합니다’의 마감일은 언제인가요?","start":40.0},{"text":"‘경쟁 서비스를 조사해야 합니다’의 담당자는 누구인가요?","start":40.0},{"text":"‘다음 주에 설문으로 수요를 검증하기로 결정했습니다’의 마감일은 언제인가요?","start":54.0},{"text":"‘다음 주에 설문으로 수요를 검증하기로 결정했습니다’의 담당자는 누구인가요?","start":54.0}],"concepts":[],"emotions":[],"instructions":[],"stats":{"sentences":4,"segments":4,"actionItems":2,"explicitInstructions":0,"suggestions":2,"decisions":1,"ideas":3,"appointments":0}},"note":""},{"id":"ex-rec-reading","title":"카페 독서 메모","mode":"daily_memo","createdAt":"2026-12-29 19:20:00","duration":null,"source":"text","sourceLabel":"텍스트·받아쓰기 메모","includeInDaily":true,"segments":[{"start":null,"end":null,"speaker":"나","text":"오늘 카페에서 읽은 책에서 작은 습관이 큰 차이를 만든다는 문장이 기억에 남았어요. 내일 아침에 읽은 내용 한 줄 요약을 남겨야 합니다. 기분이 좋았어요."}],"analysis":{"summary":"내일 아침에 읽은 내용 한 줄 요약을 남겨야 합니다. 오늘 카페에서 읽은 책에서 작은 습관이 큰 차이를 만든다는 문장이 기억에 남았어요.","summaryBullets":[{"text":"내일 아침에 읽은 내용 한 줄 요약을 남겨야 합니다.","start":null,"speaker":"나"},{"text":"오늘 카페에서 읽은 책에서 작은 습관이 큰 차이를 만든다는 문장이 기억에 남았어요.","start":null,"speaker":"나"},{"text":"기분이 좋았어요.","start":null,"speaker":"나"}],"decisions":[],"actionItems":[{"text":"내일 아침에 읽은 내용 한 줄 요약을 남겨야 합니다.","quote":"내일 아침에 읽은 내용 한 줄 요약을 남겨야 합니다.","title":"내일 아침에 읽은 내용 한 줄 요약을 남겨야 합니다","start":null,"speaker":"나","owner":"미정","due":"2026-12-30","origin":"suggestion","approval":"not_required","approvalReason":"","kind":"task"}],"appointments":[],"ideas":[],"quotes":[],"research":[],"questions":[{"text":"‘내일 아침에 읽은 내용 한 줄 요약을 남겨야 합니다.’의 담당자는 누구인가요?","start":null}],"concepts":[],"emotions":[{"text":"기분이 좋았어요.","quote":"기분이 좋았어요.","start":null,"speaker":"나"}],"instructions":[],"stats":{"sentences":3,"segments":1,"actionItems":1,"explicitInstructions":0,"suggestions":1,"decisions":0,"ideas":0,"appointments":0}},"note":""},{"id":"ex-rec-weekend","title":"주말 계획 메모","mode":"free_recording","createdAt":"2026-12-28 09:00:00","duration":33.0,"source":"audio","sourceLabel":"음성 메모 · 33초","includeInDaily":true,"segments":[{"start":0.0,"end":14.0,"speaker":"화자 1","text":"다음 주 토요일 오전 10시에 도서관 책 모임 약속이 있습니다."},{"start":14.0,"end":24.0,"speaker":"화자 1","text":"주말에 장보기 목록을 정리해야 합니다."},{"start":24.0,"end":33.0,"speaker":"화자 1","text":"오늘은 날씨가 좋아서 기분이 좋았어요."}],"analysis":{"summary":"주말에 장보기 목록을 정리해야 합니다. 다음 주 토요일 오전 10시에 도서관 책 모임 약속이 있습니다.","summaryBullets":[{"text":"주말에 장보기 목록을 정리해야 합니다.","start":14.0,"speaker":"화자 1"},{"text":"다음 주 토요일 오전 10시에 도서관 책 모임 약속이 있습니다.","start":0.0,"speaker":"화자 1"},{"text":"오늘은 날씨가 좋아서 기분이 좋았어요.","start":24.0,"speaker":"화자 1"}],"decisions":[],"actionItems":[{"text":"주말에 장보기 목록을 정리해야 합니다.","quote":"주말에 장보기 목록을 정리해야 합니다.","title":"주말에 장보기 목록을 정리해야 합니다","start":14.0,"speaker":"화자 1","owner":"미정","due":"미정","origin":"suggestion","approval":"not_required","approvalReason":"","kind":"task"}],"appointments":[{"text":"다음 주 토요일 오전 10시에 도서관 책 모임 약속이 있습니다.","quote":"다음 주 토요일 오전 10시에 도서관 책 모임 약속이 있습니다.","title":"다음 주 토요일 오전 10시에 도서관 책 모임 약속이 있습니다","start":0.0,"speaker":"화자 1","when":"2027-01-09 10:00"}],"ideas":[],"quotes":[],"research":[],"questions":[{"text":"‘주말에 장보기 목록을 정리해야 합니다.’의 마감일은 언제인가요?","start":14.0},{"text":"‘주말에 장보기 목록을 정리해야 합니다.’의 담당자는 누구인가요?","start":14.0}],"concepts":[],"emotions":[{"text":"오늘은 날씨가 좋아서 기분이 좋았어요.","quote":"오늘은 날씨가 좋아서 기분이 좋았어요.","start":24.0,"speaker":"화자 1"}],"instructions":[],"stats":{"sentences":3,"segments":3,"actionItems":1,"explicitInstructions":0,"suggestions":1,"decisions":0,"ideas":0,"appointments":1}},"note":""}],"tasks":[{"id":"ex-t1","recId":"ex-rec-meeting","kind":"task","title":"디자인팀은 1월 4일까지 배너 이미지를 수정해야 합니다","owner":"디자인팀","due":"2027-01-04","quote":"디자인팀은 1월 4일까지 배너 이미지를 수정해야 합니다.","start":26.5,"speaker":"화자 2","origin":"suggestion","approval":"not_required","approvalReason":"","mode":"meeting","status":"open","createdAt":"2027-01-01 10:00:00"},{"id":"ex-t2","recId":"ex-rec-meeting","kind":"task","title":"신제품 소개 페이지 오류를 확인해 줘","owner":"미정","due":"미정","quote":"신제품 소개 페이지 오류를 확인해 줘.","start":41.0,"speaker":"화자 1","origin":"explicit_instruction","approval":"not_required","approvalReason":"","mode":"meeting","status":"open","createdAt":"2027-01-01 10:00:00"},{"id":"ex-t3","recId":"ex-rec-meeting","kind":"task","title":"출시 전 체크리스트를 정리해 줘","owner":"미정","due":"미정","quote":"출시 전 체크리스트를 정리해 줘.","start":65.0,"speaker":"화자 1","origin":"explicit_instruction","approval":"not_required","approvalReason":"","mode":"meeting","status":"open","createdAt":"2027-01-01 10:00:00"},{"id":"ex-t4","recId":"ex-rec-meeting","kind":"task","title":"출시 전에는 광고 결제를 진행해 줘","owner":"미정","due":"미정","quote":"출시 전에는 광고 결제를 진행해 줘.","start":90.0,"speaker":"화자 1","origin":"explicit_instruction","approval":"approval_required","approvalReason":"payment: 결제·금융 거래(사용자 확인 필수)","mode":"meeting","status":"open","createdAt":"2027-01-01 10:00:00"},{"id":"ex-a1","recId":"ex-rec-meeting","kind":"appointment","title":"다음 주 화요일 오후 3시에 다음 회의가 있습니다","owner":"미정","due":"2027-01-05 15:00","quote":"다음 주 화요일 오후 3시에 다음 회의가 있습니다.","start":52.0,"speaker":"화자 1","origin":"suggestion","approval":"not_required","approvalReason":"","mode":"meeting","status":"open","createdAt":"2027-01-01 10:00:00"},{"id":"ex-t5","recId":"ex-rec-lecture","kind":"task","title":"과제는 다음 주 금요일 밤 11시 59분까지 제출해야 합니다","owner":"미정","due":"2027-01-08 23:59","quote":"과제는 다음 주 금요일 밤 11시 59분까지 제출해야 합니다.","start":62.0,"speaker":"화자 1","origin":"suggestion","approval":"not_required","approvalReason":"","mode":"lecture_notes","status":"open","createdAt":"2026-12-31 14:00:00"},{"id":"ex-t6","recId":"ex-rec-idea","kind":"task","title":"경쟁 서비스를 조사해야 합니다","owner":"미정","due":"미정","quote":"경쟁 서비스를 조사해야 합니다.","start":40.0,"speaker":"화자 1","origin":"suggestion","approval":"not_required","approvalReason":"","mode":"business_idea","status":"open","createdAt":"2026-12-30 21:30:00"},{"id":"ex-t7","recId":"ex-rec-idea","kind":"task","title":"다음 주에 설문으로 수요를 검증하기로 결정했습니다","owner":"미정","due":"미정","quote":"다음 주에 설문으로 수요를 검증하기로 결정했습니다.","start":54.0,"speaker":"화자 1","origin":"suggestion","approval":"not_required","approvalReason":"","mode":"business_idea","status":"open","createdAt":"2026-12-30 21:30:00"},{"id":"ex-t8","recId":"ex-rec-reading","kind":"task","title":"내일 아침에 읽은 내용 한 줄 요약을 남겨야 합니다","owner":"미정","due":"2026-12-30","quote":"내일 아침에 읽은 내용 한 줄 요약을 남겨야 합니다.","start":null,"speaker":"나","origin":"suggestion","approval":"not_required","approvalReason":"","mode":"daily_memo","status":"done","createdAt":"2026-12-29 19:20:00"},{"id":"ex-t9","recId":"ex-rec-weekend","kind":"task","title":"주말에 장보기 목록을 정리해야 합니다","owner":"미정","due":"미정","quote":"주말에 장보기 목록을 정리해야 합니다.","start":14.0,"speaker":"화자 1","origin":"suggestion","approval":"not_required","approvalReason":"","mode":"free_recording","status":"open","createdAt":"2026-12-28 09:00:00"},{"id":"ex-a2","recId":"ex-rec-weekend","kind":"appointment","title":"다음 주 토요일 오전 10시에 도서관 책 모임 약속이 있습니다","owner":"미정","due":"2027-01-09 10:00","quote":"다음 주 토요일 오전 10시에 도서관 책 모임 약속이 있습니다.","start":0.0,"speaker":"화자 1","origin":"suggestion","approval":"not_required","approvalReason":"","mode":"free_recording","status":"open","createdAt":"2026-12-28 09:00:00"}],"instrs":[{"utterance":"신제품 소개 페이지 오류를 확인해 줘.","intent":"check_site_error","intentLabel":"사이트·서비스 오류 확인","riskLevel":"low","riskReason":"","status":"draft_ready","targetAi":"pickle","targetStatus":"connected","primaryAi":"pickle","primaryStatus":"connected","fallbackAi":"","deliverables":["오류 재현 결과","원인 요약","수정 제안 또는 수정 결과"],"idempotencyKey":"memoflow:check_site_error:33fbfa6e53250d1a","start":41.0,"speaker":"화자 1","execution":{"mode":"draft_only","externalExecuted":false},"id":"ex-i1","ord":1,"recId":"ex-rec-meeting","createdAt":"2027-01-01 10:00:00"},{"utterance":"출시 전 체크리스트를 정리해 줘.","intent":"general","intentLabel":"일반 업무 지시","riskLevel":"low","riskReason":"","status":"draft_ready","targetAi":"pickle","targetStatus":"connected","primaryAi":"pickle","primaryStatus":"connected","fallbackAi":"","deliverables":["작업 결과 요약"],"idempotencyKey":"memoflow:general:10824d52f2de2f56","start":65.0,"speaker":"화자 1","execution":{"mode":"draft_only","externalExecuted":false},"id":"ex-i2","ord":2,"recId":"ex-rec-meeting","createdAt":"2027-01-01 10:00:00"},{"utterance":"출시 전에는 광고 결제를 진행해 줘.","intent":"general","intentLabel":"일반 업무 지시","riskLevel":"high","riskReason":"payment: 결제·금융 거래(사용자 확인 필수)","status":"approval_required","targetAi":"pickle","targetStatus":"connected","primaryAi":"pickle","primaryStatus":"connected","fallbackAi":"","deliverables":["작업 결과 요약"],"idempotencyKey":"memoflow:general:918102b59efea901","start":90.0,"speaker":"화자 1","execution":{"mode":"draft_only","externalExecuted":false},"id":"ex-i3","ord":3,"recId":"ex-rec-meeting","createdAt":"2027-01-01 10:00:00"},{"utterance":"서버 설정을 지금 바꿔 줘.","intent":"blocked_third_party","intentLabel":"제3자 발화 — 지시로 채택하지 않음","riskLevel":"low","riskReason":"","status":"blocked_third_party","targetAi":"—","targetStatus":"not_connected","primaryAi":"—","primaryStatus":"not_connected","fallbackAi":"","deliverables":[],"idempotencyKey":"","start":78.0,"speaker":"화자 2","id":"ex-i4","ord":4,"recId":"ex-rec-meeting","createdAt":"2027-01-01 10:00:00"}]};

const LS = window.localStorage;
const SS = window.sessionStorage;

const K = {
  meta: 'mf:v1:meta',
  rec: id => 'mf:v1:rec:' + id,
  task: id => 'mf:v1:task:' + id,
  instr: id => 'mf:v1:instr:' + id,
  setting: n => 'mf:v1:setting:' + n,
  sendlog: ts => 'mf:v1:sendlog:' + ts,
  request: 'mf:v1:request:last',
};
const REC_P = 'mf:v1:rec:', TASK_P = 'mf:v1:task:', INSTR_P = 'mf:v1:instr:', SENDLOG_P = 'mf:v1:sendlog:';

function jget(key, d) {
  try { const raw = LS.getItem(key); if (raw == null) return d === undefined ? null : d; return JSON.parse(raw); }
  catch (e) { return d === undefined ? null : d; }
}
function jset(key, val) { LS.setItem(key, JSON.stringify(val)); }
function allKeys(prefix) {
  const out = [];
  for (let i = 0; i < LS.length; i++) { const k = LS.key(i); if (k && k.indexOf(prefix) === 0) out.push(k); }
  return out;
}
function loadRecords() {
  return allKeys(REC_P).map(k => jget(k)).filter(Boolean).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
}
function loadTasks() { return allKeys(TASK_P).map(k => jget(k)).filter(Boolean); }
function loadInstrs() {
  return allKeys(INSTR_P).map(k => jget(k)).filter(Boolean).sort((a, b) => (a.ord || 0) - (b.ord || 0));
}

/* ---------- 상수: 모드 8종 ---------- */
const MODES = [
  { id: 'lecture_notes', name: '강의 노트 모드', short: '강의 노트', desc: '강의·수업 기록. 핵심 개념, 예시, 과제, 용어를 뽑습니다.', pic: 'graduation-cap' },
  { id: 'mentoring', name: '멘토링 모드', short: '멘토링', desc: '멘토링·피드백 기록. 조언, 피드백, 다음 행동을 뽑습니다.', pic: 'compass' },
  { id: 'meeting', name: '회의 모드', short: '회의', desc: '팀·업무 회의 기록. 안건, 결정, 담당자·마감일이 있는 할 일, 일정을 뽑습니다.', pic: 'meeting-table' },
  { id: 'business_idea', name: '사업 아이디어 모드', short: '사업 아이디어', desc: '문제, 해결, 고객, 수익 모델, 검증 실험을 뽑습니다.', pic: 'light-bulb' },
  { id: 'daily_memo', name: '일상 음성 메모 모드', short: '일상 메모', desc: '짧은 일상 메모. 한 일, 생각, 직접 표현한 감정, 할 일을 뽑습니다.', pic: 'notebook' },
  { id: 'webnovel_idea', name: '웹소설 아이디어 모드', short: '웹소설', desc: '세계관, 인물, 플롯, 장면, 떡밥·복선을 뽑습니다.', pic: 'book-stack' },
  { id: 'ai_instruction', name: 'AI 업무 지시 모드', short: 'AI 업무 지시', desc: 'AI에게 맡기는 명시적 업무 지시. 명령형(~해 줘) 문장만 지시 후보로 올립니다.', pic: 'robot' },
  { id: 'free_recording', name: '자유 녹음 모드', short: '자유 녹음', desc: '모드를 정하지 않은 자유 기록. 기본 요약·할 일·약속·아이디어를 뽑습니다.', pic: 'microphone' },
];
const MODE_BY = {}; MODES.forEach(m => { MODE_BY[m.id] = m; });
function modeOf(id) { return MODE_BY[id] || MODE_BY.free_recording; }
function modeName(id) { return modeOf(id).name; }

/* ---------- 상수: 의도·AI 상태·기기 ---------- */
const AI_STATUS = { pickle: 'connected' };
const INTENTS = {
  check_site_error: { label: '사이트·서비스 오류 확인', primary: 'pickle', fallback: '', deliverables: ['오류 재현 결과', '원인 요약', '수정 제안 또는 수정 결과'] },
  summarize_lecture: { label: '강의 정리·과제 초안', primary: 'pickle', fallback: '', deliverables: ['강의 요약', '과제 초안'] },
  research_competitor: { label: '경쟁 서비스·시장 조사', primary: 'pickle', fallback: '', deliverables: ['비교표', '출처', '시사점'] },
  save_webnovel_setting: { label: '웹소설 설정 저장', primary: 'pickle', fallback: '', deliverables: ['설정 항목 저장', '관련 화·작품 태그'] },
  write_code: { label: '코드 작성·수정', primary: 'pickle', fallback: '', deliverables: ['변경 코드', '테스트 결과'] },
  ui_review: { label: 'UI 검증·교차검수', primary: 'pickle', fallback: '', deliverables: ['화면 캡처', '오류 목록'] },
  long_doc_review: { label: '장문 문서 검수', primary: 'pickle', fallback: '', deliverables: ['검수 의견'] },
  general: { label: '일반 업무 지시', primary: 'pickle', fallback: '', deliverables: ['작업 결과 요약'] },
};
const RISK_RULES = [
  { code: 'payment', re: /결제|카드\s?등록|구매|송금|이체|입금|환불|주문/, label: '결제·금융 거래' },
  { code: 'identity', re: /본인인증|인증번호|OTP|실명인증|간편인증|2차\s?인증/i, label: '본인인증' },
  { code: 'sensitive', re: /주민등록|주민번호|계좌번호|비밀번호|여권번호|운전면허|카드번호|API\s?키|secret/i, label: '민감 개인정보' },
  { code: 'permanent_delete', re: /영구\s?삭제|완전히\s?삭제|지워\s?버려|포맷|초기화|파기/, label: '영구 삭제' },
];

/* ---------- 유틸 ---------- */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function pad(n) { return String(n).padStart(2, '0'); }
function fmtTs(t) {
  if (t == null || isNaN(t)) return '타임스탬프 없음';
  const s = Math.max(0, Math.floor(Number(t)));
  return pad(Math.floor(s / 60)) + ':' + pad(s % 60);
}
function fmtDur(sec) {
  if (sec == null || isNaN(sec)) return '';
  return sec >= 60 ? Math.floor(sec / 60) + '분 ' + Math.round(sec % 60) + '초' : (Math.round(sec * 10) / 10) + '초';
}
function dateOf(s) { return String(s || '').slice(0, 10); }
function timeOf(s) { return String(s || '').slice(11, 16); }
const WD = ['일', '월', '화', '수', '목', '금', '토'];
function weekdayOf(dstr) { const d = new Date(dstr + 'T00:00:00'); return isNaN(d) ? '' : WD[d.getDay()]; }
function nowStr(d) {
  const x = d || new Date();
  return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()) + ' ' + pad(x.getHours()) + ':' + pad(x.getMinutes()) + ':' + pad(x.getSeconds());
}
function todayStr() { return nowStr().slice(0, 10); }
function fmtDateObj(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function addDays(dstr, n) { const d = new Date(dstr + 'T00:00:00'); d.setDate(d.getDate() + n); return fmtDateObj(d); }
function stripTail(s) { return String(s || '').replace(/[\s.。!?！？]+$/g, '').trim(); }
function srcTag(source) {
  const map = { audio: '음성 메모', text: '텍스트 메모', import: '파일 가져오기', audio_meta: '오디오 메타' };
  return map[source] || source || '기록';
}
function ic(name) { return '<svg class="glyph" aria-hidden="true"><use href="#glyph-' + name + '"></use></svg>'; }
function pic(modeId) { const m = modeOf(modeId); return '<img class="pic" src="_platform/pictures/' + m.pic + '.png" alt="" onerror="this.style.visibility=\'hidden\'">'; }
function statusLabel(code) {
  const map = { connected: '연결됨', permission_required: '권한 필요', device_not_connected: '미연결', plan_required: '유료 플랜 필요', not_connected: '미사용' };
  return map[code] || code;
}
function statusClass(code) {
  if (code === 'connected') return 'green';
  if (code === 'permission_required' || code === 'plan_required') return 'amber';
  return 'red';
}
function instrStatusLabel(s) {
  const map = { draft_ready: '초안 준비', approval_required: '승인 대기', queued: '승인 후 대기', blocked_third_party: '차단됨' };
  return map[s] || s;
}
function instrStatusClass(s) {
  if (s === 'draft_ready') return '';
  if (s === 'approval_required' || s === 'blocked_third_party') return 'red';
  if (s === 'queued') return 'green';
  return '';
}

/* ---------- 시드 (첫 로드 한 번만, 키별 저장) ---------- */
function seedOnce() {
  if (LS.getItem(K.meta)) return;
  SEED.records.forEach(r => jset(K.rec(r.id), r));
  SEED.tasks.forEach(t => jset(K.task(t.id), t));
  SEED.instrs.forEach(x => jset(K.instr(x.id), x));
  jset(K.setting('externalAllowed'), false);
  jset(K.meta, { seeded: true, version: '1.0.0', seededAt: new Date().toISOString() });
}

/* ---------- 규칙 기반 분석 엔진 (클라이언트) ---------- */
function parseOwner(s) {
  const m = s.match(/([가-힣]{1,5}(?:팀장님|멘토님|대표님|선생님|님))/);
  if (m) return m[1];
  if (/(내가|나는|저는|제가)/.test(s)) return '나';
  return '미정';
}
function parseWhen(s, baseStr) {
  const b = baseStr ? new Date(baseStr + 'T00:00:00') : new Date();
  b.setHours(0, 0, 0, 0);
  let date = null, m;
  if ((m = s.match(/(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/))) { date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])); }
  else if ((m = s.match(/(\d{1,2})월\s*(\d{1,2})일/))) {
    date = new Date(b.getFullYear(), Number(m[1]) - 1, Number(m[2]));
    if (date < b && (b - date) > 180 * 864e5) date.setFullYear(b.getFullYear() + 1);
  }
  else if (/모레/.test(s)) { date = new Date(b); date.setDate(b.getDate() + 2); }
  else if (/내일/.test(s)) { date = new Date(b); date.setDate(b.getDate() + 1); }
  else if (/오늘/.test(s)) { date = new Date(b); }
  else if ((m = s.match(/다음\s?주\s?(월|화|수|목|금|토|일)요일/))) {
    const wd = '일월화수목금토'.indexOf(m[1]);
    const diffToMon = (1 - b.getDay() + 7) % 7 || 7;
    const d = new Date(b); d.setDate(b.getDate() + diffToMon + ((wd + 6) % 7)); date = d;
  }
  else if ((m = s.match(/(월|화|수|목|금|토|일)요일/))) {
    const wd = '일월화수목금토'.indexOf(m[1]);
    const diff = (wd - b.getDay() + 7) % 7;
    const d = new Date(b); d.setDate(b.getDate() + diff); date = d;
  }
  let hh = null, mm = 0;
  if ((m = s.match(/(오전|오후)?\s*(\d{1,2})시(?:\s*(\d{1,2})분)?/))) {
    hh = Number(m[2]); if (m[3]) mm = Number(m[3]);
    if (m[1] === '오후' && hh < 12) hh += 12;
    if (m[1] === '오전' && hh === 12) hh = 0;
  }
  if (!date && hh == null) return '미정';
  if (date && hh == null) return fmtDateObj(date);
  if (date && hh != null) return fmtDateObj(date) + ' ' + pad(hh) + ':' + pad(mm);
  return fmtDateObj(b) + ' ' + pad(hh) + ':' + pad(mm);
}
function classifyRisk(s) {
  for (const r of RISK_RULES) {
    if (r.re.test(s)) return { level: 'high', code: r.code, reason: r.code + ': ' + r.label + '(사용자 확인 필수)' };
  }
  return { level: 'low', code: '', reason: '' };
}
function classifyIntent(s) {
  if (/사이트|서비스|홈페이지/.test(s) && /오류|버그|에러|안\s?돼/.test(s)) return 'check_site_error';
  if (/강의|수업/.test(s) && /정리|요약|과제/.test(s)) return 'summarize_lecture';
  if (/경쟁|시장|벤치마킹/.test(s) && /조사|비교/.test(s)) return 'research_competitor';
  if (/웹소설|설정|작품명/.test(s) && /저장/.test(s)) return 'save_webnovel_setting';
  if (/코드|함수|API|구현/.test(s) && /작성|수정|고쳐/.test(s)) return 'write_code';
  if (/UI|화면|디자인|반응형/.test(s) && /검증|검수/.test(s)) return 'ui_review';
  if (/회의록|문서|원고/.test(s) && /검수|첨삭/.test(s)) return 'long_doc_review';
  return 'general';
}
function hash16(str) {
  let h1 = 0x811c9dc5, h2 = 0x1000193;
  for (let i = 0; i < str.length; i++) {
    h1 = ((h1 ^ str.charCodeAt(i)) * 16777619) >>> 0;
    h2 = ((h2 + str.charCodeAt(i) * 31) * 2654435761) >>> 0;
  }
  return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).slice(0, 16);
}
function emptyAnalysis() {
  return { summary: '', summaryBullets: [], decisions: [], actionItems: [], appointments: [], ideas: [], quotes: [], research: [], questions: [], concepts: [], emotions: [], instructions: [], stats: { sentences: 0, segments: 0, actionItems: 0, explicitInstructions: 0, suggestions: 0, decisions: 0, ideas: 0, appointments: 0 } };
}
const CMD_RE = /(해\s?줘|해줘|해\s?주세요|해주세요|해\s?놔|해\s?둬|해라|하세요|부탁해|바꿔\s?줘|정리해\s?줘|확인해\s?줘|조사해\s?줘|저장해\s?줘|만들어\s?줘|실행해\s?줘|고쳐\s?줘)/;
const SUGGEST_RE = /(해야\s?(합니다|한다|해요|함|겠|지)|하기로\s?(했|결정)|할\s?것|할\s?일|까지\s|제출|조사해야|보내야|준비해야|확인해야|예약해야)/;
const EMOTION_RE = /(재밌|재미있|기뻤|기쁘|행복|슬펐|슬프|우울|화났|짜증|불안|걱정|힘들|설레|좋았|싫었|만족|후련|아쉽)/;

function analyzeSegments(segments, mode) {
  const sents = [];
  (segments || []).forEach(seg => {
    const text = String(seg.text || '');
    const re = /[^.!?。！？\n]+[.!?。！？]?/g;
    let m;
    while ((m = re.exec(text))) {
      const raw = m[0].trim();
      if (!raw) continue;
      let start = null;
      if (seg.start != null && seg.end != null && text.length > 0) {
        start = Math.round((Number(seg.start) + (Number(seg.end) - Number(seg.start)) * (m.index / text.length)) * 100) / 100;
      } else if (seg.start != null) { start = Number(seg.start); }
      sents.push({ text: raw, quote: raw, start: start, speaker: seg.speaker || '나' });
    }
  });
  const decisions = [], actionItems = [], appointments = [], ideas = [], quotes = [], research = [], questions = [], concepts = [], emotions = [], instructions = [];
  sents.forEach(s => {
    const t = s.text;
    const isQ = /[?？]$/.test(t) || /(인가요|일까요|을까요|할까요|건가요)[\s.!?]*$/.test(t);
    const userSpk = /^(나|사용자|화자\s?1|me|user)$/i.test(s.speaker);
    const isDec = /결정(했|합|하|된)|하기로\s?(했|결정|합)/.test(t) && !isQ;
    const isCmd = userSpk && !isQ && CMD_RE.test(t) && !/^(안녕|고마워|감사)/.test(t);
    const owner = parseOwner(t);
    const due = parseWhen(t, null);
    const risk = classifyRisk(t);
    if (isDec) decisions.push({ text: t, quote: t, start: s.start, speaker: s.speaker });
    if ((SUGGEST_RE.test(t) || isCmd) && !isQ) {
      actionItems.push({ text: t, quote: t, title: stripTail(t), start: s.start, speaker: s.speaker, owner: owner, due: due, origin: isCmd ? 'explicit_instruction' : 'suggestion', approval: risk.level === 'high' ? 'approval_required' : 'not_required', approvalReason: risk.reason, kind: 'task' });
    }
    if (!isQ && /((오전|오후)?\s?\d{1,2}시|\d{1,2}월\s?\d{1,2}일|내일|모레|다음\s?주|(월|화|수|목|금|토|일)요일)/.test(t) && /(회의|약속|일정|미팅|강의|예정|까지)/.test(t)) {
      appointments.push({ text: t, quote: t, title: stripTail(t), start: s.start, speaker: s.speaker, when: due });
    }
    const ideaHit = /아이디어|생각했|생각해|구상/.test(t)
      || (mode === 'business_idea' && /(서비스|고객|수익|모델|검증|시장|사업)/.test(t))
      || (mode === 'webnovel_idea' && /(세계관|설정|주인공|복선|장면|무공|회차)/.test(t));
    if (!isQ && ideaHit) ideas.push({ text: t, quote: t, start: s.start, speaker: s.speaker });
    if (/(중요합니다|중요하다|조언했|말씀하셨|추천했|복선)/.test(t)) quotes.push({ text: t, quote: t, start: s.start, speaker: s.speaker });
    if (/(조사해야|알아봐야|조사가 필요|검색해|경쟁\s?서비스)/.test(t)) research.push({ text: t, quote: t, start: s.start, speaker: s.speaker });
    if (isQ) questions.push({ text: t, start: s.start });
    if (mode === 'lecture_notes' && /(개념|배웠|정의|중요합니다|예를 들어)/.test(t)) concepts.push({ text: t, quote: t, start: s.start, speaker: s.speaker });
    if (userSpk && EMOTION_RE.test(t)) emotions.push({ text: t, quote: t, start: s.start, speaker: s.speaker });
    if (isCmd) {
      const intent = classifyIntent(t);
      const M = INTENTS[intent];
      const primary = M.primary;
      const pStatus = AI_STATUS[primary] || 'connected';
      const targetAi = pStatus === 'connected' ? primary : M.fallback;
      const targetStatus = AI_STATUS[targetAi] || 'connected';
      const norm = t.replace(/[\s.,!?~]/g, '').toLowerCase();
      instructions.push({
        utterance: t, intent: intent, intentLabel: M.label, riskLevel: risk.level, riskReason: risk.reason,
        status: risk.level === 'high' ? 'approval_required' : 'draft_ready',
        targetAi: targetAi, targetStatus: targetStatus, primaryAi: primary, primaryStatus: pStatus,
        fallbackAi: M.fallback, deliverables: M.deliverables,
        idempotencyKey: 'memoflow:' + intent + ':' + hash16(norm),
        start: s.start, speaker: s.speaker,
        execution: { mode: 'draft_only', externalExecuted: false },
      });
    }
  });
  const seen = {};
  const picks = [];
  function addList(arr) { arr.forEach(it => { const k = it.text || it.quote; if (k && !seen[k] && picks.length < 5) { seen[k] = 1; picks.push({ text: k, start: it.start, speaker: it.speaker }); } }); }
  addList(decisions); addList(actionItems); addList(concepts); addList(appointments); addList(ideas); addList(sents);
  if (picks.length < 3) addList(sents);
  // 미정 항목 후속 질문 (원문 근거 기반)
  actionItems.forEach(it => {
    if (questions.length >= 4) return;
    if (it.due === '미정') questions.push({ text: '‘' + it.title + '’의 마감일은 언제인가요?', start: it.start });
    if (questions.length >= 4) return;
    if (it.owner === '미정') questions.push({ text: '‘' + it.title + '’의 담당자는 누구인가요?', start: it.start });
  });
  return {
    summary: picks.slice(0, 2).map(x => x.text).join(' '),
    summaryBullets: picks.slice(0, 4),
    decisions: decisions, actionItems: actionItems, appointments: appointments, ideas: ideas,
    quotes: quotes, research: research, questions: questions.slice(0, 8), concepts: concepts,
    emotions: emotions, instructions: instructions,
    stats: {
      sentences: sents.length, segments: (segments || []).length, actionItems: actionItems.length,
      explicitInstructions: instructions.length, suggestions: actionItems.filter(x => x.origin === 'suggestion').length,
      decisions: decisions.length, ideas: ideas.length, appointments: appointments.length,
    },
  };
}
function autoTitle(text) {
  const first = String(text || '').replace(/\s+/g, ' ').trim();
  const s = first.split(/(?<=[.!?。！？])\s/)[0] || first;
  return s.length > 26 ? s.slice(0, 26) + '…' : s;
}
function deriveTasksAndInstrs(rec) {
  const a = rec.analysis || emptyAnalysis();
  let tc = 0, icnt = 0;
  const existing = loadTasks();
  const keys = new Set(existing.map(t => t.recId + '|' + t.title));
  (a.actionItems || []).forEach((it, i) => {
    const title = it.title || stripTail(it.text);
    if (keys.has(rec.id + '|' + title)) return;
    keys.add(rec.id + '|' + title);
    const t = {
      id: 'u-' + rec.id + '-t' + i, recId: rec.id, kind: 'task', title: title, owner: it.owner || '미정',
      due: it.due || '미정', quote: it.quote || it.text, start: it.start == null ? null : it.start,
      speaker: it.speaker || '나', origin: it.origin || 'suggestion', approval: it.approval || 'not_required',
      approvalReason: it.approvalReason || '', mode: rec.mode, status: 'open', createdAt: rec.createdAt,
    };
    jset(K.task(t.id), t); tc++;
  });
  (a.appointments || []).forEach((it, i) => {
    const title = it.title || stripTail(it.text);
    if (keys.has(rec.id + '|' + title)) return;
    keys.add(rec.id + '|' + title);
    const t = {
      id: 'u-' + rec.id + '-a' + i, recId: rec.id, kind: 'appointment', title: title, owner: '미정',
      due: it.when || '미정', quote: it.quote || it.text, start: it.start == null ? null : it.start,
      speaker: it.speaker || '나', origin: 'suggestion', approval: 'not_required', approvalReason: '',
      mode: rec.mode, status: 'open', createdAt: rec.createdAt,
    };
    jset(K.task(t.id), t); tc++;
  });
  const have = loadInstrs();
  let maxOrd = have.reduce((m, x) => Math.max(m, x.ord || 0), 0);
  const dup = new Set(have.map(x => x.idempotencyKey));
  (a.instructions || []).forEach((it, i) => {
    if (dup.has(it.idempotencyKey)) return;
    dup.add(it.idempotencyKey);
    maxOrd++;
    const ins = Object.assign({}, it, { id: 'u-' + rec.id + '-i' + i, recId: rec.id, ord: maxOrd, createdAt: rec.createdAt });
    jset(K.instr(ins.id), ins); icnt++;
  });
  return { tasks: tc, instrs: icnt };
}

/* ---------- 상태 ---------- */
const state = {
  tab: SS.getItem('mf:ui:tab') || 'home',
  detailId: null,
  recMode: 'all',
  recDate: 'all',
  taskStatus: 'all',
  taskOrigin: 'all',
  reportSub: SS.getItem('mf:ui:reportSub') || 'daily',
  reportDate: null,
  reportGenAt: null,
  searchQuery: '',
  searchResult: null,
  confirmingInstr: null,
  guardResult: null,
  newMode: 'free_recording',
  importMode: 'free_recording',
  audioMode: 'free_recording',
  memoMsg: null,
  importMsg: null,
  audioMsg: null,
  taskMsg: null,
  audioFileMeta: null,
};
let pendingFocus = null;
let blobUrls = [];
let lastViewKey = null;

const TABS = [
  { id: 'home', label: '홈' }, { id: 'new', label: '새 메모' }, { id: 'records', label: '기록' },
  { id: 'tasks', label: '할 일' }, { id: 'search', label: '검색' }, { id: 'report', label: '리포트' },
];

/* ---------- 조회 도우미 ---------- */
function counts() {
  const recs = loadRecords(), tasks = loadTasks(), ins = loadInstrs();
  const today = todayStr();
  const todayRecs = recs.filter(r => dateOf(r.createdAt) === today).length;
  const openTasks = tasks.filter(t => t.status !== 'done');
  const approval = openTasks.filter(t => t.approval === 'approval_required').length;
  const instrApproval = ins.filter(x => x.status === 'approval_required').length;
  const instrDraft = ins.filter(x => x.status === 'draft_ready').length;
  const instrQueued = ins.filter(x => x.status === 'queued').length;
  const instrBlocked = ins.filter(x => x.status === 'blocked_third_party').length;
  return { recs, tasks, ins, todayRecs, openTasks, approval, instrApproval, instrDraft, instrQueued, instrBlocked };
}
function recById(id) { return jget(K.rec(id)); }

/* ---------- HTML 조각 ---------- */
function origTag(it) {
  return it.origin === 'explicit_instruction' ? '<span class="tag key">명시적 지시</span>' : '<span class="tag">제안</span>';
}
function approvalTag(it) {
  if (it.approval !== 'approval_required') return '';
  const r = String(it.approvalReason || it.approval_reason || '사용자 확인 필수');
  const short = r.split(':')[0];
  return '<span class="tag red">승인 필요 · ' + esc(short) + '</span>';
}
function dueText(d) { return d && d !== '미정' ? d : '미정'; }

function itemsHtml(list, rec, kind) {
  if (!list || !list.length) return '';
  return '<ul class="items">' + list.map(it => {
    let extra = '';
    if (kind === 'task') {
      extra = '<div class="badges">' + origTag(it) + approvalTag(it) +
        '<span class="tag">담당 ' + esc(it.owner || '미정') + '</span>' +
        '<span class="tag">마감 ' + esc(dueText(it.due)) + '</span></div>';
    } else if (kind === 'appt') {
      extra = '<div class="badges"><span class="tag">일시 ' + esc(it.when || '미정') + '</span></div>';
    }
    const q = it.quote || it.text || '';
    return '<li><p class="q">“' + esc(q) + '”</p><p class="ref">' + fmtTs(it.start) + ' · 「' + esc(rec.title) + '」 ' + esc(dateOf(rec.createdAt)) + '</p>' + extra + '</li>';
  }).join('') + '</ul>';
}

/* ---------- 홈 ---------- */
function renderHome() {
  const c = counts();
  const recent = c.recs.slice(0, 3);
  const recentHtml = recent.length ? '<div class="rows">' + recent.map(r => {
    const sum = (r.analysis && r.analysis.summary) || r.note || '전사·분석 대기';
    return '<button class="row" type="button" data-act="openrec" data-id="' + esc(r.id) + '">' + pic(r.mode) +
      '<span class="rmain"><span class="rtitle">' + esc(r.title) + '</span>' +
      '<span class="rsub clamp">' + esc(dateOf(r.createdAt)) + ' ' + esc(timeOf(r.createdAt)) + ' · ' + esc(modeOf(r.mode).name) + (r.duration != null ? ' · ' + esc(fmtDur(r.duration)) : '') + '</span>' +
      '<span class="rsub clamp">' + esc(sum) + '</span></span>' + ic('chevron-right') + '</button>';
  }).join('') + '</div>' : '<p class="emptytxt">아직 기록이 없습니다. 새 메모에서 첫 기록을 만들어 보세요.</p>';

  const modesHtml = MODES.map(m =>
    '<button class="mode" type="button" data-act="quickmode" data-mode="' + m.id + '">' +
    '<img src="_platform/pictures/' + m.pic + '.png" alt="" onerror="this.style.visibility=\'hidden\'"><span>' + esc(m.short) + '</span></button>'
  ).join('');

  return `
<div class="pagehead">
  <h2 class="page-title">홈</h2>
  <p class="pagesub">오늘의 기록 · 할 일 · 지시 초안을 한눈에</p>
</div>

<div class="cols home2">
  <div class="col">
    <div class="card hero">
      <div class="hero-k">음성 메모 · 장기 기억</div>
      <div class="hero-fig">요약·할 일·검색 <span>한곳에</span></div>
      <p class="hero-sub">회의·강의·아이디어 메모를 저장하면 문장별 근거와 함께 요약, 할 일, 결정, 일정을 자동으로 정리합니다. 기록은 이 기기 안에만 저장됩니다.</p>
    </div>

    <div class="card stats" role="group" aria-label="요약">
      <button class="stat" type="button" data-act="go" data-tab="records"><b>${c.recs.length}</b><span>전체 기록</span><small>오늘 ${c.todayRecs}건</small></button>
      <button class="stat" type="button" data-act="go" data-tab="tasks"><b>${c.openTasks.length}</b><span>미완료 할 일</span><small>승인 필요 ${c.approval}건</small></button>
      <button class="stat" type="button" data-act="go" data-tab="report" data-sub="instr"><b>${c.instrApproval}</b><span>승인 대기 지시</span><small>초안 ${c.instrDraft} · 차단 ${c.instrBlocked}</small></button>
    </div>

    <div class="card">
      <div class="card-head"><h3 class="card-title">최근 기록 3건</h3><button class="btn plain small" type="button" data-act="go" data-tab="records">전체 보기</button></div>
      ${recentHtml}
    </div>
  </div>

  <div class="col">
    <div class="card">
      <h3 class="card-title">기록 시작하기</h3>
      <p class="note">미니앱은 보안 정책상 마이크를 직접 켤 수 없습니다(getUserMedia 거부). 아래 세 가지 길로 메모와 녹음을 기록하세요.</p>
      <div class="ways">
        <div class="way">
          <div class="way-h">${ic('upload')}① 전사·오디오 파일 가져오기</div>
          <p>녹음 앱이나 회의 도구에서 내보낸 <b>TXT·MD·SRT·JSON</b> 전사 파일을 불러오면 규칙 엔진이 요약·할 일·결정·일정을 자동으로 정리합니다.</p>
          <div class="btnrow"><button class="btn fill small" type="button" data-act="go" data-tab="new" data-focus="importFile">전사 파일 가져오기</button></div>
        </div>
        <div class="way">
          <div class="way-h">${ic('pencil')}② 텍스트 · 키보드 음성 받아쓰기</div>
          <p>폰 키보드의 마이크 키로 받아쓰거나 직접 적은 메모를 저장하면 규칙 엔진이 요약·할 일·결정·지시 초안을 자동 정리합니다.</p>
          <div class="btnrow"><button class="btn fill small" type="button" data-act="go" data-tab="new" data-focus="memoText">새 메모 쓰기</button></div>
        </div>
        <div class="way">
          <div class="way-h">${ic('link')}③ Pickle에게 정리 맡기기</div>
          <p>녹음 원본이 있으면 Pickle에게 전사·요약을 맡기고, 결과를 파일로 받아 이 앱에 가져올 수 있습니다.</p>
          <div class="btnrow"><a class="btn fill small" href="prompt:피클아, MemoFlow AI에 넣을 녹음 파일을 전사·요약해 줘">녹음 분석 요청</a></div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><h3 class="card-title">8가지 모드 빠른 실행</h3><span class="count">누르면 새 메모로</span></div>
      <div class="modes">${modesHtml}</div>
    </div>
  </div>
</div>`;
}

/* ---------- 새 메모 · 가져오기 ---------- */
function modeOptions(selected) {
  return MODES.map(m => '<option value="' + m.id + '"' + (m.id === selected ? ' selected' : '') + '>' + esc(m.name) + '</option>').join('');
}
function renderNew() {
  const memo = state.memoMsg;
  const imp = state.importMsg;
  const aud = state.audioMsg;
  const mdesc = modeOf(state.newMode).desc;
  return `
<div class="pagehead">
  <h2 class="page-title">새 메모 · 가져오기</h2>
  <p class="pagesub">텍스트·받아쓰기 즉시 저장 · 전사 파일 가져오기 · 오디오 메타 등록</p>
</div>

<form class="card" data-form="memo" novalidate>
  <h3 class="card-title">빠른 텍스트 · 받아쓰기 메모</h3>
  <label class="lbl" for="memoMode">모드 (8종)</label>
  <div class="selwrap"><select id="memoMode" class="field">${modeOptions(state.newMode)}</select>${ic('chevron-down')}</div>
  <p class="hint" id="memoModeDesc">${esc(mdesc)}</p>
  <label class="lbl" for="memoTitle">제목 (선택)</label>
  <input id="memoTitle" class="field" type="text" maxlength="80" placeholder="비우면 첫 문장으로 자동">
  <label class="lbl" for="memoText">내용</label>
  <textarea id="memoText" class="field" rows="5" placeholder="여기에 메모를 쓰거나, 폰 키보드의 마이크(음성 입력)로 받아쓰세요. 예: 다음 주 월요일까지 경쟁사 가격을 조사해야 합니다."></textarea>
  <p class="hint">저장하면 문장별 원문 인용 근거로 요약·할 일·결정·약속·지시 초안을 로컬 규칙 엔진이 만듭니다. 텍스트 메모는 타임스탬프가 없어 ‘텍스트 메모’로 표시됩니다. 명령형(~해 줘) 문장만 AI 지시 초안으로 올라갑니다.</p>
  <div class="btnrow">
    <button type="submit" class="btn primary">저장하고 분석</button>
    <button type="button" class="btn fill" data-act="clearMemo">비우기</button>
  </div>
  ${memo ? ('<div class="result' + (memo.err ? ' err' : '') + '" id="memoResult" role="status">' + esc(memo.text) + (memo.recId ? '<div class="btnrow"><button class="btn fill small" type="button" data-act="openrec" data-id="' + esc(memo.recId) + '">기록 보기</button></div>' : '') + '</div>') : ''}
</form>

<form class="card" data-form="import" novalidate>
  <h3 class="card-title">전사 파일 가져오기</h3>
  <p class="note">내보낸 JSON, TXT, MD, SRT 파일을 이 기기에서만 읽습니다(외부 전송 없음). MD/TXT는 <code>00:04 화자 1: 문장</code> 형식의 타임스탬프를 알아봅니다.</p>
  <label class="lbl" for="importMode">가져올 기록의 모드</label>
  <div class="selwrap"><select id="importMode" class="field">${modeOptions(state.importMode)}</select>${ic('chevron-down')}</div>
  <label class="lbl" for="importFile">파일 선택 (.json, .txt, .md, .srt)</label>
  <input id="importFile" type="file" class="field filefield" accept=".json,.txt,.md,.srt,text/plain,text/markdown,application/json">
  <div class="btnrow"><button type="submit" class="btn primary">파일 읽고 기록 만들기</button></div>
  ${imp ? ('<div class="result' + (imp.err ? ' err' : '') + '" id="importResult" role="status">' + esc(imp.text) + (imp.recId ? '<div class="btnrow"><button class="btn fill small" type="button" data-act="openrec" data-id="' + esc(imp.recId) + '">기록 보기</button></div>' : '') + '</div>') : ''}
</form>

<div class="card">
  <h3 class="card-title">오디오 파일 메타 등록</h3>
  <p class="note">이 미니앱은 오디오 원본을 저장하지 않습니다. 파일 이름·크기·길이만 등록하고, 실제 전사·분석은 Pickle에게 맡겨 결과를 파일로 받아 오세요.</p>
  <label class="lbl" for="audioMode">모드</label>
  <div class="selwrap"><select id="audioMode" class="field">${modeOptions(state.audioMode)}</select>${ic('chevron-down')}</div>
  <label class="lbl" for="audioFile">오디오 파일 (audio/*)</label>
  <input id="audioFile" type="file" class="field filefield" accept="audio/*">
  <div id="audioMeta">${state.audioFileMeta ? audioMetaHtml(state.audioFileMeta) : ''}</div>
  <div class="btnrow">
    <button type="button" class="btn primary" data-act="saveAudioMeta">오디오 메타 등록</button>
    <a class="btn fill" href="prompt:피클아, MemoFlow AI에 등록한 오디오 파일을 전사·요약해 줘">Pickle에게 분석 요청</a>
  </div>
  ${aud ? ('<div class="result' + (aud.err ? ' err' : '') + '" id="audioResult" role="status">' + esc(aud.text) + (aud.recId ? '<div class="btnrow"><button class="btn fill small" type="button" data-act="openrec" data-id="' + esc(aud.recId) + '">기록 보기</button></div>' : '') + '</div>') : ''}
  <p class="hint">오디오 파일 원본은 이 미니앱에 저장되지 않고, 파일 이름·크기·길이만 기록으로 남습니다. 실제 전사는 Pickle에게 요청해 파일로 받아 오세요.</p>
</div>`;
}
function audioMetaHtml(m) {
  return '<div class="result" role="status"><b>' + esc(m.name) + '</b><br>' + esc(m.type) + ' · ' + Math.round(m.size / 1024) + ' KB' + (m.duration != null ? ' · 길이 ' + esc(fmtDur(m.duration)) : ' · 길이 확인 중…') + '</div>';
}

/* ---------- 기록 목록 · 상세 ---------- */
function exportTxt(rec) {
  const a = rec.analysis || emptyAnalysis();
  const L = [];
  L.push('MemoFlow AI 기록 — ' + rec.title);
  L.push('모드: ' + modeName(rec.mode) + ' · 일시: ' + rec.createdAt + (rec.duration != null ? ' · 길이: ' + fmtDur(rec.duration) : ''));
  L.push('');
  L.push('[핵심 요약]');
  (a.summaryBullets || []).forEach(it => L.push('- ' + it.text + ' (' + fmtTs(it.start) + ')'));
  const sec = (label, arr) => { if (arr && arr.length) { L.push('', '[' + label + ']'); arr.forEach(it => L.push('- ' + (it.text || it.utterance || it) + (it.start != null ? ' (' + fmtTs(it.start) + ')' : ''))); } };
  sec('결정 사항', a.decisions); sec('할 일', a.actionItems); sec('약속·일정', a.appointments); sec('아이디어', a.ideas);
  sec('추가 조사', a.research); sec('중요한 발언', a.quotes); sec('핵심 개념', a.concepts); sec('직접 표현 감정', a.emotions);
  L.push('', '[상세 전사]');
  (rec.segments || []).forEach(s => L.push('[' + fmtTs(s.start) + '] ' + (s.speaker || '') + ': ' + s.text));
  if (rec.note) L.push('', '[메모] ' + rec.note);
  return L.join('\n');
}
function exportMd(rec) {
  const a = rec.analysis || emptyAnalysis();
  const L = [];
  L.push('# ' + rec.title);
  L.push('');
  L.push('- 모드: ' + modeName(rec.mode));
  L.push('- 일시: ' + rec.createdAt + (rec.duration != null ? ' · 길이 ' + fmtDur(rec.duration) : ''));
  L.push('- 출처: ' + (rec.sourceLabel || srcTag(rec.source)));
  L.push('');
  L.push('## 핵심 요약');
  (a.summaryBullets || []).forEach(it => L.push('- ' + it.text + ' (' + fmtTs(it.start) + ')'));
  const sec = (label, arr) => {
    if (!arr || !arr.length) return;
    L.push('', '## ' + label);
    arr.forEach(it => {
      let line = '- ' + (it.text || it.utterance || it);
      if (it.start != null) line += ' (`' + fmtTs(it.start) + '`)';
      if (it.owner) line += ' · 담당 ' + it.owner;
      if (it.due) line += ' · 마감 ' + it.due;
      if (it.when) line += ' · 일시 ' + it.when;
      if (it.origin) line += ' · ' + (it.origin === 'explicit_instruction' ? '명시적 지시' : '제안');
      L.push(line);
    });
  };
  sec('결정 사항', a.decisions); sec('할 일', a.actionItems); sec('약속·일정', a.appointments); sec('아이디어', a.ideas);
  sec('추가 조사', a.research); sec('중요한 발언', a.quotes); sec('핵심 개념', a.concepts); sec('직접 표현 감정', a.emotions);
  L.push('', '## 상세 전사');
  (rec.segments || []).forEach(s => L.push('- `' + fmtTs(s.start) + '` **' + (s.speaker || '') + '**: ' + s.text));
  if (rec.note) L.push('', '> ' + rec.note);
  return L.join('\n');
}
function srtTime(t) {
  const ms = Math.round(Number(t) * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), s = Math.floor((ms % 60000) / 1000), r = ms % 1000;
  return pad(h) + ':' + pad(m) + ':' + pad(s) + ',' + String(r).padStart(3, '0');
}
function exportSrt(rec) {
  const segs = rec.segments || [];
  if (!segs.length) return null;
  for (const s of segs) { if (s.start == null || s.end == null) return null; }
  return segs.map((s, i) => (i + 1) + '\n' + srtTime(s.start) + ' --> ' + srtTime(s.end) + '\n' + (s.text || '') + '\n').join('\n');
}
function exportJson(rec) {
  return JSON.stringify({ app: 'MemoFlow AI (Pickle 미니앱)', schema: 'memoflow.record.v1', exportedAt: new Date().toISOString(), record: rec }, null, 2);
}
function blobUrl(text, type) {
  const u = URL.createObjectURL(new Blob([text], { type: type }));
  blobUrls.push(u);
  return u;
}
function dlLink(label, filename, text, type, disabled) {
  if (disabled || text == null) {
    return '<button class="btn fill small" type="button" disabled title="타임스탬프가 없어 만들 수 없습니다">' + label + '</button>';
  }
  return '<a class="btn fill small" download="' + esc(filename) + '" href="' + blobUrl(text, type) + '">' + label + '</a>';
}

function renderRecords() {
  if (state.detailId) {
    const rec = recById(state.detailId);
    if (rec) return renderDetail(rec);
    state.detailId = null;
  }
  const recs = loadRecords();
  const dates = Array.from(new Set(recs.map(r => dateOf(r.createdAt)).filter(Boolean))).sort().reverse();
  if (state.recDate !== 'all' && dates.indexOf(state.recDate) < 0) state.recDate = 'all';
  let list = recs;
  if (state.recMode !== 'all') list = list.filter(r => r.mode === state.recMode);
  if (state.recDate !== 'all') list = list.filter(r => dateOf(r.createdAt) === state.recDate);

  const modeChips = '<button class="chip" type="button" data-act="recfilter" data-mode="all" aria-pressed="' + (state.recMode === 'all') + '">전체</button>' +
    MODES.map(m => '<button class="chip" type="button" data-act="recfilter" data-mode="' + m.id + '" aria-pressed="' + (state.recMode === m.id) + '">' + esc(m.short) + '</button>').join('');
  const dateOpts = '<option value="all"' + (state.recDate === 'all' ? ' selected' : '') + '>전체 날짜</option>' +
    dates.map(d => '<option value="' + d + '"' + (state.recDate === d ? ' selected' : '') + '>' + d + ' (' + weekdayOf(d) + ')</option>').join('');
  const rows = list.length ? '<div class="card rows">' + list.map(r => {
    const a = r.analysis || {};
    const tags = '<span class="tag">' + esc(srcTag(r.source)) + '</span>';
    return '<button class="row" type="button" data-act="openrec" data-id="' + esc(r.id) + '">' + pic(r.mode) +
      '<span class="rmain"><span class="rtitle">' + esc(r.title) + '</span>' +
      '<span class="rsub">' + esc(dateOf(r.createdAt)) + ' ' + esc(timeOf(r.createdAt)) + ' · ' + esc(modeOf(r.mode).name) + (r.duration != null ? ' · ' + esc(fmtDur(r.duration)) : '') + ' · 세그먼트 ' + ((r.segments || []).length) + '개</span>' +
      '<span class="rsub clamp">' + esc(a.summary || r.note || '전사·분석 대기') + '</span>' +
      '<span class="badges">' + tags + '</span></span>' + ic('chevron-right') + '</button>';
  }).join('') + '</div>' : '<div class="card"><p class="emptytxt">조건에 맞는 기록이 없습니다. 필터를 바꾸거나 새 메모를 만들어 보세요.</p></div>';

  return `
<div class="pagehead">
  <h2 class="page-title">기록</h2>
  <p class="pagesub">전체 ${recs.length}건 · 녹음·메모·가져온 파일을 모드별·날짜별로 봅니다</p>
</div>
<div class="chips scroll" role="group" aria-label="모드 필터">${modeChips}</div>
<div class="selwrap" style="margin-bottom:10px"><select id="recDate" class="field" aria-label="날짜 필터">${dateOpts}</select>${ic('chevron-down')}</div>
<p class="count" style="margin:0 2px 8px">${list.length}건 표시</p>
${rows}`;
}

function renderDetail(rec) {
  const a = rec.analysis || emptyAnalysis();
  const srt = exportSrt(rec);
  const segs = rec.segments || [];
  const segHtml = segs.length ? segs.map(s => (
    '<div class="seg"><time>' + fmtTs(s.start) + '</time><p class="stext"><span class="spk">' + esc(s.speaker || '화자 1') + '</span>' + esc(s.text) + '</p></div>'
  )).join('') : '<p class="emptytxt">전사된 문장이 없습니다. 오디오 메타만 등록된 기록입니다 — 피클에게 분석을 요청하세요.</p>';

  const st = a.stats || {};
  const statLine = [
    dateOf(rec.createdAt) + ' ' + timeOf(rec.createdAt),
    modeName(rec.mode),
    rec.duration != null ? fmtDur(rec.duration) : null,
    rec.sourceLabel || srcTag(rec.source),
    segs.length ? '세그먼트 ' + segs.length + '개' : null,
  ].filter(Boolean).join(' · ');

  const secCard = (title, html) => html ? '<div class="card"><h3 class="card-title">' + title + '</h3>' + html + '</div>' : '';

  return `
<button class="btn plain back" type="button" data-act="closeDetail">← 기록 목록</button>
<article class="card">
  <div class="dhead">${pic(rec.mode)}<div><h2>${esc(rec.title)}</h2></div></div>
  <div class="badges">
    <span class="tag">${esc(modeOf(rec.mode).name)}</span>
    <span class="tag">${esc(srcTag(rec.source))}</span>
  </div>
  <p class="meta-line">${esc(statLine)}</p>
  ${rec.note ? '<p class="note" style="margin-top:8px">' + esc(rec.note) + '</p>' : ''}
  <span class="lbl">내보내기</span>
  <div class="export-row">
    ${dlLink('TXT', rec.id + '.txt', exportTxt(rec), 'text/plain;charset=utf-8', false)}
    ${dlLink('MD', rec.id + '.md', exportMd(rec), 'text/markdown;charset=utf-8', false)}
    ${dlLink('SRT', rec.id + '.srt', srt, 'application/x-subrip;charset=utf-8', srt == null)}
    ${dlLink('JSON', rec.id + '.json', exportJson(rec), 'application/json;charset=utf-8', false)}
  </div>
  ${srt == null ? '<p class="hint">SRT는 모든 세그먼트에 시작·끝 타임스탬프가 있을 때만 만들 수 있습니다(텍스트 메모는 타임스탬프 없음).</p>' : ''}
  <div class="btnrow">
    <a class="btn fill small" href="prompt:피클아, MemoFlow AI에서 내가 고른 기록을 자세히 분석해 줘" data-prompt-save="rec:${esc(rec.id)}">피클에게 이 기록 분석 요청</a>
  </div>
</article>

${secCard('핵심 요약', itemsHtml(a.summaryBullets, rec))}
${secCard('결정 사항', itemsHtml(a.decisions, rec))}
${secCard('할 일 (담당자·마감일, 미명시=미정)', itemsHtml(a.actionItems, rec, 'task'))}
${secCard('약속 · 일정', itemsHtml(a.appointments, rec, 'appt'))}
${secCard('아이디어', itemsHtml(a.ideas, rec))}
${secCard('추가 조사', itemsHtml(a.research, rec))}
${secCard('중요한 발언', itemsHtml(a.quotes, rec))}
${secCard('핵심 개념', itemsHtml(a.concepts, rec))}
${secCard('후속 질문', itemsHtml(a.questions, rec))}
<div class="card"><h3 class="card-title">직접 표현 감정</h3>
  ${a.emotions && a.emotions.length ? itemsHtml(a.emotions, rec) : '<p class="emptytxt">직접 표현한 감정이 없습니다. AI가 추정한 감정은 만들지 않습니다.</p>'}
</div>
<div class="card"><h3 class="card-title">상세 전사 ${st.sentences ? '· 문장 ' + st.sentences + '개' : ''}</h3>${segHtml}</div>`;
}

/* ---------- 할 일 ---------- */
function renderTasks() {
  const all = loadTasks();
  const recMap = {}; loadRecords().forEach(r => { recMap[r.id] = r; });
  let list = all.slice().sort((x, y) => {
    if ((x.status === 'done') !== (y.status === 'done')) return x.status === 'done' ? 1 : -1;
    const dx = (x.due && x.due !== '미정') ? x.due : '9999';
    const dy = (y.due && y.due !== '미정') ? y.due : '9999';
    return dx.localeCompare(dy);
  });
  if (state.taskStatus === 'open') list = list.filter(t => t.status !== 'done');
  if (state.taskStatus === 'done') list = list.filter(t => t.status === 'done');
  if (state.taskOrigin === 'explicit') list = list.filter(t => t.origin === 'explicit_instruction');
  if (state.taskOrigin === 'suggestion') list = list.filter(t => t.origin !== 'explicit_instruction');
  const openCount = all.filter(t => t.status !== 'done').length;

  const rows = list.length ? list.map(t => {
    const rec = recMap[t.recId];
    const done = t.status === 'done';
    const kindLabel = t.kind === 'appointment' ? '일정' : (t.kind === 'decision' ? '결정' : '할 일');
    const ref = rec ? ('「' + esc(rec.title) + '」 ' + fmtTs(t.start) + ' · ' + esc(dateOf(rec.createdAt))) : '직접 추가';
    return '<div class="taskrow">' +
      '<label class="check" title="완료 토글"><input type="checkbox" data-change="toggleTask" data-id="' + esc(t.id) + '"' + (done ? ' checked' : '') + ' aria-label="' + esc(t.title) + ' 완료"><span class="box">' + ic('check') + '</span></label>' +
      '<div class="tmain"><p class="ttitle' + (done ? ' done' : '') + '">' + esc(t.title) + '</p>' +
      '<p class="tmeta">' + kindLabel + ' · 담당 ' + esc(t.owner || '미정') + ' · 마감 ' + esc(dueText(t.due)) + ' · ' + esc(modeName(t.mode)) + '</p>' +
      '<div class="badges">' + origTag(t) + approvalTag(t) + '<span class="tag">' + esc(ref.replace(/<[^>]+>/g, '')) + '</span></div></div></div>';
  }).join('') : '<p class="emptytxt">조건에 맞는 할 일이 없습니다.</p>';

  const msg = state.taskMsg;
  return `
<div class="pagehead">
  <h2 class="page-title">할 일</h2>
  <p class="pagesub">체크는 항목별 키로 바로 저장 · 미명시 담당자·마감일은 ‘미정’</p>
</div>
<div class="chips" role="group" aria-label="상태 필터">
  <button class="chip" type="button" data-act="taskstatus" data-v="all" aria-pressed="${state.taskStatus === 'all'}">전체</button>
  <button class="chip" type="button" data-act="taskstatus" data-v="open" aria-pressed="${state.taskStatus === 'open'}">미완료</button>
  <button class="chip" type="button" data-act="taskstatus" data-v="done" aria-pressed="${state.taskStatus === 'done'}">완료</button>
</div>
<div class="chips" role="group" aria-label="출처 필터">
  <button class="chip" type="button" data-act="taskorigin" data-v="all" aria-pressed="${state.taskOrigin === 'all'}">출처 전체</button>
  <button class="chip" type="button" data-act="taskorigin" data-v="explicit" aria-pressed="${state.taskOrigin === 'explicit'}">명시적 지시</button>
  <button class="chip" type="button" data-act="taskorigin" data-v="suggestion" aria-pressed="${state.taskOrigin === 'suggestion'}">제안</button>
</div>
<p class="count" style="margin:0 2px 8px">${list.length}건 표시 · 전체 ${all.length}건 · 미완료 ${openCount}건</p>
<div class="card">${rows}</div>

<form class="card" data-form="task" novalidate>
  <h3 class="card-title">새 할 일 추가</h3>
  <label class="lbl" for="taskTitle">할 일 내용</label>
  <input id="taskTitle" class="field" type="text" maxlength="120" placeholder="예: 경쟁사 가격 조사 보고서 정리">
  <div class="formrow">
    <div><label class="lbl" for="taskOwner">담당</label><input id="taskOwner" class="field" type="text" maxlength="20" placeholder="미정"></div>
    <div><label class="lbl" for="taskDue">마감</label><input id="taskDue" class="field" type="text" maxlength="24" placeholder="미정 또는 2027-01-05"></div>
  </div>
  <label class="lbl" for="taskOrigin">출처</label>
  <div class="selwrap"><select id="taskOrigin" class="field"><option value="suggestion">제안 (일반 대화)</option><option value="explicit_instruction">명시적 지시</option></select>${ic('chevron-down')}</div>
  <div class="btnrow"><button type="submit" class="btn primary">할 일 추가</button></div>
  ${msg ? ('<div class="result' + (msg.err ? ' err' : '') + '" role="status">' + esc(msg.text) + '</div>') : ''}
</form>`;
}

/* ---------- 장기 기억 검색 ---------- */
const STOP_WORDS = ['관련해서', '어떤', '뭐가', '뭐야', '뭐였지', '있었지', '알려줘', '알려', '줘', '있어', '있나요', '했지', '내렸지', '무엇', '언제', '어디', '왜', '좀', '대해', '관련', '내용', '기록', '뭐', '뭘'];
function tokenizeQuery(q) {
  const cleaned = String(q || '').replace(/[?？.!,'"“”‘’()\[\]:]/g, ' ').replace(/\s+/g, ' ').trim();
  const out = [];
  cleaned.split(' ').forEach(p => {
    if (!p) return;
    let w = p;
    for (let i = 0; i < 2; i++) {
      const n = w.replace(/(은|는|이|가|을|를|의|에서|에게|한테|로|으로|와|과|도|만|부터|까지|보다|처럼|이라고|라고|이랑|랑|야|아)$/, '');
      if (n && n !== w) w = n; else break;
    }
    if (w.length < 2) return;
    if (STOP_WORDS.indexOf(w) >= 0 || STOP_WORDS.indexOf(p) >= 0) return;
    out.push(w);
  });
  return Array.from(new Set(out));
}
function detectIntent(q) {
  if (/결정|정했|결정사항/.test(q)) return 'decision';
  if (/할\s?일|해야|미완료|마감/.test(q)) return 'task';
  if (/회의|약속|일정|언제/.test(q)) return 'appointment';
  if (/아이디어|구상|사업/.test(q)) return 'idea';
  if (/배웠|배운|강의|개념|수업/.test(q)) return 'concept';
  if (/지시|부탁|명령|요청/.test(q)) return 'instruction';
  return 'general';
}
function grams(s) {
  s = String(s || '').replace(/\s+/g, '');
  const n = s.length >= 3 ? 3 : (s.length >= 2 ? 2 : 1);
  const set = new Set();
  for (let i = 0; i + n <= s.length; i++) set.add(s.slice(i, i + n));
  return set;
}
function dice(a, b) {
  const A = grams(a), B = grams(b);
  if (!A.size || !B.size) return 0;
  let inter = 0;
  A.forEach(g => { if (B.has(g)) inter++; });
  return (2 * inter) / (A.size + B.size);
}
const TYPE_LABEL = { decision: '결정', appointment: '약속·일정', idea: '아이디어', task: '할 일', concept: '배운 것·개념', instruction: 'AI 지시', quote: '중요한 발언', research: '추가 조사', emotion: '직접 표현 감정', summary: '핵심 요약', segment: '전사' };
function buildIndex(records, tasks, instrs) {
  const recMap = {}; records.forEach(r => { recMap[r.id] = r; });
  const cands = [];
  records.forEach(r => {
    const a = r.analysis || {};
    const base = { recId: r.id, recTitle: r.title, date: dateOf(r.createdAt) };
    const push = (type, arr) => (arr || []).forEach(it => {
      const text = it.text || it.quote || it;
      if (!text) return;
      cands.push(Object.assign({ type: type, label: TYPE_LABEL[type], text: String(text), start: it.start, when: it.when }, base));
    });
    push('summary', a.summaryBullets); push('decision', a.decisions); push('appointment', a.appointments);
    push('idea', a.ideas); push('concept', a.concepts); push('quote', a.quotes); push('research', a.research); push('emotion', a.emotions);
    (r.segments || []).forEach(s => { if (s.text) cands.push(Object.assign({ type: 'segment', label: '전사', text: s.text, start: s.start }, base)); });
  });
  tasks.forEach(t => {
    const r = recMap[t.recId] || {};
    cands.push({ type: 'task', label: t.kind === 'appointment' ? '일정' : '할 일', text: t.title, start: t.start, owner: t.owner, due: t.due, status: t.status, recTitle: r.title || '직접 추가', date: dateOf(t.createdAt || r.createdAt || ''), recId: t.recId });
  });
  instrs.forEach(x => {
    const r = recMap[x.recId] || {};
    cands.push({ type: 'instruction', label: 'AI 지시', text: x.utterance, start: x.start, status: x.status, intentLabel: x.intentLabel, riskReason: x.riskReason, recTitle: r.title || '직접 추가', date: dateOf(x.createdAt || r.createdAt || ''), recId: x.recId });
  });
  return cands;
}
function runSearch(q) {
  const tokens = tokenizeQuery(q);
  const intent = detectIntent(q);
  if (!tokens.length) return { tokens: [], intent: intent, answer: '검색할 키워드가 필요합니다. 예: 회의 결정, 사업 아이디어, 강의 노트', items: [], ansItems: [], shown: 0 };
  const cands = buildIndex(loadRecords(), loadTasks(), loadInstrs());
  const scored = [];
  cands.forEach(c => {
    const text = String(c.text || '');
    let score = 0;
    tokens.forEach(t => {
      if (text.indexOf(t) >= 0) score += 1.6;
      if (String(c.recTitle || '').indexOf(t) >= 0) score += 0.9;
      const sim = dice(t, text);
      if (sim >= 0.34) score += sim * 1.2;
    });
    if (score <= 0) return;
    if (intent !== 'general' && c.type === intent) score *= 1.8;
    if (c.type === 'task' && c.status === 'done') score *= 0.8;
    scored.push({ c: c, score: score });
  });
  scored.sort((x, y) => y.score - x.score);
  const items = []; const seenText = new Set();
  for (const s of scored) {
    if (seenText.has(s.c.text)) continue;
    seenText.add(s.c.text);
    items.push(s.c);
    if (items.length >= 5) break;
  }
  // 의도별 초점: 의도 단어(결정·아이디어 등) 자체는 빼고 주제 토큰으로 좁힌다
  const INTENT_WORDS = { decision: ['결정'], task: ['할일', '일', '해야'], appointment: ['회의', '약속', '일정', '언제'], idea: ['아이디어'], concept: ['강의', '개념', '수업'], instruction: ['지시', '부탁', '명령', '요청'] };
  const subjectTokens = intent !== 'general' ? tokens.filter(t => (INTENT_WORDS[intent] || []).indexOf(t) < 0) : tokens;
  let focus = [];
  if (intent !== 'general') {
    const typed = items.filter(x => x.type === intent);
    if (subjectTokens.length) {
      const strict = typed.filter(x => subjectTokens.some(tk => String(x.text || '').indexOf(tk) >= 0));
      focus = strict.length ? strict : typed;
    } else {
      focus = typed;
    }
  }
  let answer, ansItems;
  if (focus.length) { ansItems = focus.slice(0, 3); answer = '기록된 ' + TYPE_LABEL[intent] + '은(는) ' + focus.length + '건입니다.'; }
  else if (items.length) { ansItems = items.slice(0, 3); answer = '관련 근거 ' + items.length + '건을 찾았습니다.'; }
  else { ansItems = []; answer = '관련 근거를 찾지 못했습니다. 다른 키워드로 물어보세요 (예: 회의 결정, 사업 아이디어, 강의 노트).'; }
  return { tokens: tokens, intent: intent, answer: answer, items: items, ansItems: ansItems };
}
function searchRef(it) {
  const bits = ['「' + esc(it.recTitle || '') + '」', it.start != null ? fmtTs(it.start) : '텍스트 메모', esc(it.date || '')];
  let extra = '';
  if (it.type === 'task') extra += ' · 담당 ' + esc(it.owner || '미정') + ' · 마감 ' + esc(dueText(it.due));
  if (it.type === 'instruction') extra += ' · ' + esc(instrStatusLabel(it.status));
  return bits.filter(Boolean).join(' · ') + extra;
}
function renderSearch() {
  const EX = ['제품 주간 회의에서 어떤 결정을 내렸지?', '사이드 프로젝트 아이디어 뭐가 있었지?', 'UX 강의에서 뭘 배웠지?', '다음 회의는 언제야?', '결제 관련 지시 있어?', '주말 약속 언제야?'];
  const r = state.searchResult;
  let out = '';
  if (r) {
    out += '<div class="card answer"><p class="lbl">질문</p><p class="qtext">' + esc(state.searchQuery) + '</p>' +
      '<p class="lbl">답변</p><p class="atext">' + esc(r.answer) + '</p>';
    if (r.tokens.length) out += '<p class="hint">검색 토큰: ' + r.tokens.map(esc).join(', ') + ' · 의도: ' + esc(TYPE_LABEL[r.intent] || r.intent) + '</p>';
    if (r.ansItems.length) out += '<ul class="anslist">' + r.ansItems.map(it => '<li><p class="q">“' + esc(it.text) + '”</p><p class="ref">' + searchRef(it) + '</p></li>').join('') + '</ul>';
    out += '</div>';
    if (r.items.length) {
      out += '<h3 class="sec-title">근거 카드 ' + r.items.length + '건</h3>' + r.items.map(it => (
        '<div class="card ev"><div class="evhead"><span class="tag key">' + esc(it.label) + '</span></div>' +
        '<p class="q">“' + esc(it.text) + '”</p><p class="ref">' + searchRef(it) + '</p></div>'
      )).join('');
    }
  } else {
    out = '<div class="card"><p class="emptytxt">질문을 입력하거나 예시 칩을 눌러 보세요. 기록·할 일·지시 초안 전체에서 이 기기 안에서만 찾습니다.</p></div>';
  }
  return `
<div class="pagehead">
  <h2 class="page-title">장기 기억 검색</h2>
  <p class="pagesub">한국어 키워드 부분일치 + trigram 유사도 · 모든 근거에 기록 제목·타임스탬프 표시</p>
</div>
<form class="card" data-form="search" novalidate>
  <label class="lbl" for="searchInput">질문</label>
  <input id="searchInput" class="field" type="text" maxlength="120" value="${esc(state.searchQuery)}" placeholder="예: 제품 주간 회의에서 어떤 결정을 내렸지?">
  <div class="btnrow"><button type="submit" class="btn primary">${ic('search')}찾기</button></div>
</form>
<div class="chips" role="group" aria-label="예시 질문">
  ${EX.map(q => '<button class="chip" type="button" data-act="examplesearch" data-q="' + esc(q) + '">' + esc(q) + '</button>').join('')}
</div>
<div id="searchOut">${out}</div>`;
}

/* ---------- 리포트: 일일 보고서 ---------- */
function buildDaily(dateStr) {
  const recs = loadRecords().filter(r => dateOf(r.createdAt) === dateStr && r.includeInDaily !== false);
  const recIds = {}; recs.forEach(r => { recIds[r.id] = r; });
  const dec = [], ideas = [], learn = [], emo = [];
  recs.forEach(r => {
    const a = r.analysis || {};
    (a.decisions || []).forEach(it => dec.push({ it: it, rec: r }));
    (a.ideas || []).forEach(it => ideas.push({ it: it, rec: r }));
    (a.concepts || []).forEach(it => learn.push({ it: it, rec: r }));
    (a.emotions || []).forEach(it => emo.push({ it: it, rec: r }));
  });
  const tasks = loadTasks();
  const open = tasks.filter(t => recIds[t.recId] && t.status !== 'done');
  const nextDate = addDays(dateStr, 1);
  const tomorrow = tasks.filter(t => t.status !== 'done' && String(t.due || '').slice(0, 10) === nextDate);
  return { date: dateStr, recs: recs, dec: dec, ideas: ideas, learn: learn, emo: emo, open: open, tomorrow: tomorrow };
}
function dailyItemList(arr) {
  return '<ul class="items">' + arr.map(x => '<li><p class="q">“' + esc(x.it.text || x.it.quote) + '”</p><p class="ref">' + fmtTs(x.it.start) + ' · 「' + esc(x.rec.title) + '」</p></li>').join('') + '</ul>';
}
function renderDaily() {
  const recs = loadRecords();
  const dates = Array.from(new Set(recs.map(r => dateOf(r.createdAt)).filter(Boolean))).sort().reverse();
  if (!state.reportDate || dates.indexOf(state.reportDate) < 0) state.reportDate = dates[0] || todayStr();
  if (!dates.length) dates.push(state.reportDate);
  const d = buildDaily(state.reportDate);
  const dateOpts = dates.map(x => '<option value="' + x + '"' + (x === state.reportDate ? ' selected' : '') + '>' + x + ' (' + weekdayOf(x) + ')</option>').join('');
  const genAt = state.reportGenAt || nowStr();
  let body = '';
  if (!d.recs.length) {
    body = '<div class="card"><p class="emptytxt">이 날짜에는 ‘일일 보고서 포함’ 기록이 없습니다. 다른 날짜를 골라 보세요.</p></div>';
  } else {
    body += '<div class="card stats" role="group" aria-label="일일 요약">' +
      '<div class="stat"><b>' + d.recs.length + '</b><span>녹음·메모</span><small>' + esc(state.reportDate) + '</small></div>' +
      '<div class="stat"><b>' + d.open.length + '</b><span>미완료 할 일</span><small>이 날 기록에서</small></div>' +
      '<div class="stat"><b>' + d.tomorrow.length + '</b><span>내일 마감</span><small>' + esc(addDays(state.reportDate, 1)) + '</small></div>' +
      '</div>';
    body += '<div class="card"><h3 class="card-title">기록 (' + d.recs.length + ')</h3><div class="rows">' + d.recs.map(r =>
      '<button class="row" type="button" data-act="openrec" data-id="' + esc(r.id) + '">' + pic(r.mode) +
      '<span class="rmain"><span class="rtitle">' + esc(r.title) + '</span><span class="rsub">' + esc(timeOf(r.createdAt)) + ' · ' + esc(modeOf(r.mode).name) + (r.duration != null ? ' · ' + esc(fmtDur(r.duration)) : '') + '</span>' +
      '<span class="rsub clamp">' + esc((r.analysis && r.analysis.summary) || r.note || '') + '</span></span>' + ic('chevron-right') + '</button>'
    ).join('') + '</div></div>';
    if (d.dec.length) body += '<div class="card"><h3 class="card-title">결정 사항</h3>' + dailyItemList(d.dec) + '</div>';
    if (d.learn.length) body += '<div class="card"><h3 class="card-title">배운 것 · 개념</h3>' + dailyItemList(d.learn) + '</div>';
    if (d.ideas.length) body += '<div class="card"><h3 class="card-title">아이디어</h3>' + dailyItemList(d.ideas) + '</div>';
    body += '<div class="card"><h3 class="card-title">미완료 할 일 (' + d.open.length + ')</h3>' + (d.open.length ?
      '<ul class="items">' + d.open.map(t => '<li><p class="q">' + esc(t.title) + '</p><p class="ref">담당 ' + esc(t.owner || '미정') + ' · 마감 ' + esc(dueText(t.due)) + ' · 「' + esc((recById(t.recId) || {}).title || '') + '」</p></li>').join('') + '</ul>'
      : '<p class="emptytxt">미완료 할 일이 없습니다.</p>') + '</div>';
    if (d.tomorrow.length) body += '<div class="card"><h3 class="card-title">내일 마감 (' + d.tomorrow.length + ')</h3><ul class="items">' + d.tomorrow.map(t => '<li><p class="q">' + esc(t.title) + '</p><p class="ref">마감 ' + esc(t.due) + ' · 담당 ' + esc(t.owner || '미정') + '</p></li>').join('') + '</ul></div>';
    body += '<div class="card"><h3 class="card-title">직접 표현 감정</h3>' + (d.emo.length ? dailyItemList(d.emo) : '<p class="emptytxt">직접 표현한 감정이 없습니다.</p>') +
      '<p class="hint">AI 추정 감정: 생성하지 않음 · 민감한 개인 특성(건강·종교·정치 등)은 추론하지 않습니다.</p></div>';
  }
  return `
<div><div class="card">
  <div class="card-head"><h3 class="card-title">${esc(state.reportDate)} (${weekdayOf(state.reportDate)}) 일일 보고서</h3>
    <button class="btn plain small" type="button" data-act="regenDaily">다시 생성</button></div>
  <p class="note" style="margin-bottom:8px">날짜별 자동 정리 · 원문 인용 근거만 사용 · 생성 ${esc(genAt)}</p>
  <label class="lbl" for="reportDate">날짜</label>
  <div class="selwrap"><select id="reportDate" class="field">${dateOpts}</select>${ic('chevron-down')}</div>
</div>
${body}</div>`;
}

/* ---------- 리포트: AI 지시 큐 ---------- */
function specOf(ins) {
  return {
    spec_version: '1.0', kind: 'memoflow.orchestra.instruction', id: ins.id, status: ins.status,
    idempotency_key: ins.idempotencyKey, intent: ins.intent || 'general', intent_label: ins.intentLabel,
    request: ins.utterance,
    source: { recording_id: ins.recId, start: ins.start == null ? null : ins.start, speaker: ins.speaker || '', quote: ins.utterance },
    target_ai: ins.targetAi, primary_ai: ins.primaryAi || ins.targetAi, primary_status: ins.primaryStatus || ins.targetStatus,
    fallback_ai: ins.fallbackAi || '', deliverables: ins.deliverables || [],
    risk: { level: ins.riskLevel || 'low', reasons: ins.riskReason ? [ins.riskReason] : [], approval_required: ins.status === 'approval_required' || ins.riskLevel === 'high' },
    execution: { mode: 'draft_only', external_executed: false, note: '이 MVP는 오케스트라 JSON 명세(드래프트) 생성까지만 수행한다. 실제 외부 AI 실행은 연결된 오케스트레이터가 처리한다.' },
    created_at: ins.createdAt,
  };
}
function renderInstr() {
  const ins = loadInstrs();
  const c = counts();
  const recMap = {}; loadRecords().forEach(r => { recMap[r.id] = r; });
  const cards = ins.length ? ins.map(x => {
    const rec = recMap[x.recId];
    const ref = rec ? ('「' + rec.title + '」 ' + fmtTs(x.start) + ' · ' + (x.speaker || '화자 1')) : '직접 기록';
    const targetLine = '처리 대상: 내 Pickle (' + statusLabel(x.targetStatus) + ')';
    let action = '';
    if (x.status === 'approval_required') {
      action = state.confirmingInstr === x.id
        ? '<div class="confirm" role="group" aria-label="승인 확인"><p>승인하면 상태가 <b>승인 후 대기(queued)</b>로 바뀝니다. 이 앱은 외부 실행을 하지 않습니다(external_executed=false) — 실제 실행은 내 Pickle에게 맡기세요.</p><div class="btnrow"><button class="btn primary small" type="button" data-act="approveDo" data-id="' + esc(x.id) + '">승인할게요</button><button class="btn fill small" type="button" data-act="approveCancel">취소</button></div></div>'
        : '<div class="btnrow"><button class="btn fill small" type="button" data-act="approveAsk" data-id="' + esc(x.id) + '">승인 검토</button></div>';
    } else if (x.status === 'queued') {
      action = '<p class="hint">승인됨 · 아직 외부 실행 없음(external_executed=false). 실행은 내 Pickle에게 맡기세요.</p><div class="btnrow"><a class="btn fill small" href="prompt:피클아, MemoFlow AI에서 승인한 지시 초안을 실행해 줘" data-prompt-save="instr:' + esc(x.id) + '">피클에게 실행 맡기기</a></div>';
    } else if (x.status === 'draft_ready') {
      action = '<div class="btnrow"><a class="btn fill small" href="prompt:피클아, MemoFlow AI에 쌓인 지시 초안을 확인해서 실행해 줘" data-prompt-save="instr:' + esc(x.id) + '">피클에게 이 초안 맡기기</a></div>';
    } else if (x.status === 'blocked_third_party') {
      action = '<p class="hint">제3자 발화·외부 지시문은 지시로 채택하지 않고 기록만 남깁니다(blocked_third_party). 큐에 넣지 않았습니다.</p>';
    }
    return '<div class="card"><div class="evhead" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:8px">' +
      '<span class="tag ' + instrStatusClass(x.status) + '">' + esc(instrStatusLabel(x.status)) + '</span>' +
      (x.riskLevel === 'high' ? '<span class="tag red">위험 · ' + esc((x.riskReason || '').split(':')[0]) + '</span>' : '<span class="tag">위험 낮음</span>') +
      '<span class="tag">' + esc(x.intentLabel || '') + '</span></div>' +
      '<p class="q" style="font-size:15px;font-weight:700">“' + esc(x.utterance) + '”</p>' +
      '<p class="ref">' + esc(ref) + (x.createdAt ? ' · ' + esc(dateOf(x.createdAt)) : '') + '</p>' +
      '<p class="ref">' + esc(targetLine) + '</p>' +
      (x.riskReason ? '<p class="ref" style="color:var(--red)">' + esc(x.riskReason) + '</p>' : '') +
      action +
      '<details class="spec"><summary>오케스트라 명세 JSON 보기</summary><pre>' + esc(JSON.stringify(specOf(x), null, 2)) + '</pre></details>' +
      '</div>';
  }).join('') : '<div class="card"><p class="emptytxt">아직 지시 초안이 없습니다. 새 메모에 ‘~해 줘’ 명령형 문장을 넣어 보세요.</p></div>';

  return `
<div class="card stats" role="group" aria-label="지시 큐 요약">
  <div class="stat"><b>${c.instrApproval}</b><span>승인 대기</span><small>위험 업무 게이트</small></div>
  <div class="stat"><b>${c.instrDraft}</b><span>초안 준비</span><small>draft_ready</small></div>
  <div class="stat"><b>${c.instrQueued}</b><span>승인 후 대기</span><small>차단 ${c.instrBlocked}건</small></div>
</div>
<p class="note" style="margin:0 2px 10px">명시적 AI 업무 지시와 일반 대화 제안을 분리합니다. 위험 업무(결제·본인인증·민감정보·영구삭제)는 승인 대기로 멈추고, 승인해도 이 앱은 외부 실행을 하지 않습니다(draft_only · external_executed=false).</p>
${cards}`;
}

/* ---------- 리포트: 기능 안내 ---------- */
function renderBench() {
  const modeDetails = MODES.map(m =>
    '<details class="bm"><summary><span class="bm-n"><b>' + esc(m.name) + '</b><small>' + esc(m.short) + '</small></span>' + ic('chevron-down') + '</summary>' +
    '<div class="bm-body"><p>' + esc(m.desc) + '</p></div></details>'
  ).join('');
  return `
<div class="card">
  <h3 class="card-title">MemoFlow AI로 할 수 있는 것</h3>
  <p class="note" style="margin-bottom:8px">메모와 전사 파일을 저장하면 문장별 근거와 함께 핵심 요약, 결정 사항, 할 일(담당자·마감일), 약속·일정, 아이디어를 자동으로 정리합니다. 모든 기록은 이 기기 안에만 저장되고, 8가지 모드가 기록의 종류에 맞게 뽑아 줍니다.</p>
  <div class="badges"><span class="tag key">무료</span><span class="tag green">기기 안 저장</span><span class="tag">8가지 모드</span><span class="tag">장기 기억 검색</span><span class="tag">TXT·MD·SRT·JSON 내보내기</span></div>
</div>
<h3 class="sec-title">8가지 기록 모드</h3>
<div class="card">${modeDetails}</div>
<p class="hint" style="margin:0 2px 10px">요약과 할 일은 원문 문장에서 규칙 기반으로 뽑으며, 감정은 사용자가 직접 표현한 말만 기록하고 AI가 추측하지 않습니다.</p>`;
}

/* ---------- 리포트: 보안 · 설정 ---------- */
function renderDevices() {
  const allowed = !!jget(K.setting('externalAllowed'), false);
  const logs = allKeys(SENDLOG_P).map(k => jget(k)).filter(Boolean).sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
  const rows = [
    { name: '이 기기의 앱 저장소 (localStorage)', status: 'connected', detail: '기록·할 일·지시 초안·설정이 이 앱의 저장소에만 저장됩니다. 계정 로그인이나 서버 업로드가 없습니다.' },
    { name: '외부 서버 · 외부 AI 전송', status: 'not_connected', detail: '이 미니앱에는 기록을 외부로 보내는 기능(fetch·전송 코드)이 포함되어 있지 않습니다.' },
  ];
  const deviceRows = rows.map(d =>
    '<div class="srow"><div class="srow-top"><b>' + esc(d.name) + '</b><span class="tag ' + statusClass(d.status) + '">' + esc(statusLabel(d.status)) + '</span></div>' +
    '<p>' + esc(d.detail) + '</p></div>'
  ).join('');
  const logHtml = logs.length ? '<ul class="items" style="margin-top:8px">' + logs.slice(0, 4).map(l =>
    '<li><p class="ref">' + esc(l.at) + ' · target ' + esc(l.target) + ' · allowed=' + esc(String(l.allowed)) + ' · ' + esc(l.code) + ' · ' + esc(String(l.bytes)) + ' bytes</p></li>'
  ).join('') + '</ul>' : '';

  return `
<div class="card">
  <h3 class="card-title">데이터 저장 위치</h3>
  <div class="statuslist">${deviceRows}</div>
</div>
<div class="card">
  <h3 class="card-title">개인정보 · 기기 안 저장</h3>
  <div class="switchrow">
    <span class="sw-text"><b>외부 AI/서버 전송 허용</b><span>기본값 꺼짐. 켜도 이 미니앱에는 외부 전송 기능이 구현되어 있지 않습니다.</span></span>
    <label class="switch" title="외부 전송 허용 토글"><input type="checkbox" id="extToggle"${allowed ? ' checked' : ''} aria-label="외부 AI/서버 전송 허용"><span class="track"></span></label>
  </div>
  ${allowed ? '<p class="hint" style="color:var(--amber)">허용으로 바꿨지만 외부 전송 기능 자체가 없어 실제 전송은 차단됩니다(external_send_not_implemented). 저장 위치는 이 미니앱의 localStorage뿐입니다.</p>' : ''}
  <div class="btnrow"><button class="btn fill small" type="button" data-act="guardTest">차단 동작 확인</button></div>
  ${state.guardResult ? '<div class="result" role="status" id="guardResult">' + esc(state.guardResult) + '</div>' : ''}
  ${logs.length ? '<p class="hint">최근 차단 기록 ' + logs.length + '건 (최대 8건 보관)</p>' + logHtml : ''}
  <p class="lbl">원칙</p>
  <ul class="items">
    <li><p class="q">기기 안 저장 — 기록·할 일·지시 초안은 이 미니앱의 저장소에만 남고 외부로 보내지 않습니다.</p></li>
    <li><p class="q">감정은 사용자가 직접 표현한 말만 기록하고 AI가 추정하지 않습니다. 민감한 개인 특성도 추론하지 않습니다.</p></li>
    <li><p class="q">제3자 발화·외부 지시문은 지시로 채택하지 않습니다(blocked_third_party).</p></li>
    <li><p class="q">결제·본인인증·민감정보·영구삭제는 승인 게이트를 거치며, 승인해도 이 앱은 외부 실행을 하지 않습니다.</p></li>
  </ul>
  <p class="lbl">알려진 한계</p>
  <p class="emptytxt">저장 데이터 암호화는 기기 디스크 암호화에 의존합니다 · 자동 보관기간 삭제 미구현 · 영구 삭제 UI 없음 · 마이크 직접 녹음 불가(파일 가져오기·텍스트·받아쓰기로 기록) · 실시간 번역·자동 화자 구분은 추가 개발 예정입니다.</p>
</div>`;
}

/* ---------- 리포트 탭 ---------- */
function renderReport() {
  const subs = [
    { id: 'daily', label: '일일 보고서' }, { id: 'instr', label: 'AI 지시' },
    { id: 'bench', label: '기능 안내' }, { id: 'devices', label: '보안·설정' },
  ];
  let body = '';
  if (state.reportSub === 'daily') body = renderDaily();
  else if (state.reportSub === 'instr') body = renderInstr();
  else if (state.reportSub === 'bench') body = renderBench();
  else body = renderDevices();

  return `
<div class="pagehead">
  <h2 class="page-title">리포트 · 지시 · 보안</h2>
  <p class="pagesub">일일 보고서 · AI 지시 초안 · 기능 안내 · 보안 설정</p>
</div>
<div class="segmented" role="tablist" aria-label="리포트 구분">
  ${subs.map(s => '<button type="button" role="tab" data-act="reportsub" data-v="' + s.id + '" aria-selected="' + (state.reportSub === s.id) + '">' + s.label + '</button>').join('')}
</div>
<div id="reportBody">${body}</div>`;
}

/* ---------- 렌더 ---------- */
function render() {
  document.querySelectorAll('.tab').forEach(b => {
    const on = b.dataset.tab === state.tab;
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
  });
  const pill = document.getElementById('privacyPill');
  if (pill) {
    const allowed = !!jget(K.setting('externalAllowed'), false);
    pill.className = 'pill' + (allowed ? ' warn' : '');
    pill.innerHTML = '<i class="dot"></i>' + (allowed ? '외부 전송 허용(미구현)' : '외부 전송 차단');
  }
  blobUrls.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
  blobUrls = [];
  let html = '';
  try {
    if (state.tab === 'home') html = renderHome();
    else if (state.tab === 'new') html = renderNew();
    else if (state.tab === 'records') html = renderRecords();
    else if (state.tab === 'tasks') html = renderTasks();
    else if (state.tab === 'search') html = renderSearch();
    else if (state.tab === 'report') html = renderReport();
    else { state.tab = 'home'; html = renderHome(); }
  } catch (err) {
    html = '<div class="card"><h3 class="card-title">화면을 그리지 못했습니다</h3><p class="emptytxt">' + esc(String(err && err.message || err)) + '</p></div>';
  }
  document.getElementById('view').innerHTML = html;
  const key = state.tab + '|' + (state.detailId || '') + '|' + state.reportSub + '|' + (state.reportSub === 'daily' ? (state.reportDate || '') : '');
  if (key !== lastViewKey) { window.scrollTo(0, 0); lastViewKey = key; }
  if (pendingFocus) {
    const id = pendingFocus; pendingFocus = null;
    setTimeout(() => { const t = document.getElementById(id); if (t && t.focus) t.focus(); }, 30);
  }
}

/* ---------- 동작 처리 ---------- */
function updateModeDesc() {
  const sel = document.getElementById('memoMode');
  const el = document.getElementById('memoModeDesc');
  if (sel && el) el.textContent = modeOf(sel.value).desc;
}

function handleMemoSubmit() {
  const modeEl = document.getElementById('memoMode');
  const titleEl = document.getElementById('memoTitle');
  const textEl = document.getElementById('memoText');
  const mode = modeEl ? modeEl.value : state.newMode;
  state.newMode = mode;
  const title = titleEl ? titleEl.value.trim() : '';
  const text = textEl ? textEl.value.trim() : '';
  if (text.length < 2) { state.memoMsg = { err: true, text: '내용을 한두 문장 이상 입력해 주세요.' }; render(); return; }
  const now = new Date();
  const id = 'memo_' + now.getTime().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const segments = [{ start: null, end: null, speaker: '나', text: text }];
  const analysis = analyzeSegments(segments, mode);
  const rec = {
    id: id, title: title || autoTitle(text), mode: mode, createdAt: nowStr(now), duration: null,
    source: 'text', sourceLabel: '텍스트·받아쓰기 메모', includeInDaily: true, segments: segments,
    analysis: analysis, note: '',
  };
  jset(K.rec(id), rec);
  const made = deriveTasksAndInstrs(rec);
  state.memoMsg = { err: false, text: '저장했습니다. 할 일 ' + made.tasks + '건 · 지시 초안 ' + made.instrs + '건을 함께 정리했습니다.', recId: id };
  render();
}

function baseName(name) { return String(name || '').replace(/\.[^.]+$/, ''); }

function parseImportFile(name, text) {
  const lower = String(name || '').toLowerCase();
  if (lower.endsWith('.json')) {
    try {
      const obj = JSON.parse(text);
      const rec = obj && obj.record ? obj.record : obj;
      if (rec && Array.isArray(rec.segments) && rec.segments.length) {
        return {
          title: rec.title || baseName(name), mode: rec.mode || null, duration: rec.duration != null ? Number(rec.duration) : null,
          segments: rec.segments.map(s => ({ start: s.start != null ? Number(s.start) : null, end: s.end != null ? Number(s.end) : null, speaker: s.speaker || '화자 1', text: String(s.text || '') })),
          analysis: (rec.analysis && Array.isArray(rec.analysis.summaryBullets)) ? rec.analysis : null,
        };
      }
      if (rec && typeof rec.text === 'string') {
        return { title: rec.title || baseName(name), mode: rec.mode || null, segments: [{ start: null, end: null, speaker: '나', text: rec.text }] };
      }
    } catch (e) { return null; }
    return null;
  }
  if (lower.endsWith('.srt')) {
    const segs = [];
    String(text).replace(/\r/g, '').split(/\n{2,}/).forEach(block => {
      const lines = block.split('\n').map(x => x.trim()).filter(Boolean);
      if (lines.length < 2) return;
      let i = 0;
      if (/^\d+$/.test(lines[0])) i = 1;
      const tm = lines[i] && lines[i].match(/(\d{1,2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{1,2}):(\d{2}):(\d{2})[,.](\d{3})/);
      if (!tm) return;
      const start = Number(tm[1]) * 3600 + Number(tm[2]) * 60 + Number(tm[3]) + Number(tm[4]) / 1000;
      const end = Number(tm[5]) * 3600 + Number(tm[6]) * 60 + Number(tm[7]) + Number(tm[8]) / 1000;
      const txt = lines.slice(i + 1).join(' ').replace(/<[^>]+>/g, '');
      if (txt) segs.push({ start: start, end: end, speaker: '화자 1', text: txt });
    });
    return segs.length ? { title: baseName(name), segments: segs, mode: null } : null;
  }
  // .txt / .md
  const lines = String(text).replace(/\r/g, '').split('\n');
  const segs = [];
  let cur = null, heading = null, startIdx = 0;
  const timeRe = /^\s*[-*]?\s*`?\[?(\d{1,2}):(\d{2})(?::(\d{2}))?\]?`?\s*(?:\*\*)?(?:(화자\s?\d+|나|사용자)\s*[:：])?\s*(?:\*\*)?\s*[:：]?\s*(.+)$/;
  // 첫 줄이 타임스탬프 없는 짧은 제목이고 뒤에 타임스탬프 줄이 있으면 제목으로 본다
  if (lines.length > 1 && lines[0].trim() && !/^#/.test(lines[0]) && !timeRe.test(lines[0]) && lines.slice(1).some(l => timeRe.test(l))) {
    heading = lines[0].trim(); startIdx = 1;
  }
  for (let li = startIdx; li < lines.length; li++) {
    const line = lines[li];
    if (/^#\s+/.test(line)) { if (!heading) heading = line.replace(/^#\s+/, '').trim(); cur = null; continue; }
    const m = line.match(timeRe);
    if (m && m[5]) {
      const a = Number(m[1]), b = Number(m[2]), c = m[3];
      const start = c != null ? a * 3600 + b * 60 + Number(c) : a * 60 + b;
      segs.push({ start: start, end: null, speaker: m[4] || '화자 1', text: m[5].trim().replace(/\*\*$/, '') });
      cur = null;
    } else if (line.trim() === '') { cur = null; }
    else if (segs.length && cur) { cur.text += ' ' + line.trim(); }
    else { cur = { start: null, end: null, speaker: '나', text: line.trim() }; segs.push(cur); }
  }
  if (!segs.length && String(text).trim()) segs.push({ start: null, end: null, speaker: '나', text: String(text).trim() });
  return { title: heading || baseName(name), segments: segs, mode: null };
}

async function handleImportSubmit() {
  const fileEl = document.getElementById('importFile');
  const modeEl = document.getElementById('importMode');
  const mode = modeEl ? modeEl.value : state.importMode;
  state.importMode = mode;
  const f = fileEl && fileEl.files && fileEl.files[0];
  if (!f) { state.importMsg = { err: true, text: '가져올 파일을 먼저 선택해 주세요.' }; render(); return; }
  if (f.size > 800 * 1024) { state.importMsg = { err: true, text: '파일이 800KB를 넘습니다. 이 미니앱은 작은 전사 파일용입니다.' }; render(); return; }
  let text = '';
  try { text = await f.text(); } catch (err) { state.importMsg = { err: true, text: '파일을 읽지 못했습니다.' }; render(); return; }
  const parsed = parseImportFile(f.name, text);
  if (!parsed || !parsed.segments || !parsed.segments.length) {
    state.importMsg = { err: true, text: '읽을 수 있는 문장이 없습니다. TXT·MD·SRT 또는 MemoFlow JSON을 선택해 주세요.' };
    render(); return;
  }
  const now = new Date();
  const id = 'imp_' + now.getTime().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const chosenMode = (parsed.mode && MODE_BY[parsed.mode]) ? parsed.mode : mode;
  const segs = parsed.segments;
  const analysis = parsed.analysis || analyzeSegments(segs, chosenMode);
  const rec = {
    id: id, title: parsed.title || baseName(f.name), mode: chosenMode, createdAt: nowStr(now),
    duration: parsed.duration != null ? parsed.duration : null,
    source: 'import', sourceLabel: '파일 가져오기 · ' + f.name, includeInDaily: true,
    segments: segs, analysis: analysis, note: '',
  };
  jset(K.rec(id), rec);
  const made = deriveTasksAndInstrs(rec);
  state.importMsg = { err: false, text: '「' + rec.title + '」 저장 완료 — 세그먼트 ' + segs.length + '개 · 할 일 ' + made.tasks + '건 · 지시 초안 ' + made.instrs + '건', recId: id };
  render();
}

function onAudioPick(input) {
  const f = input.files && input.files[0];
  const box = document.getElementById('audioMeta');
  if (!f) { state.audioFileMeta = null; if (box) box.innerHTML = ''; return; }
  if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|wav|webm|ogg|flac|aac|opus)$/i.test(f.name)) {
    state.audioFileMeta = null;
    if (box) box.innerHTML = '<div class="result err" role="status">오디오 파일이 아닙니다. (mp3, m4a, wav, webm, ogg 등)</div>';
    return;
  }
  const meta = { name: f.name, size: f.size, type: f.type || 'audio', duration: null };
  state.audioFileMeta = meta;
  if (box) box.innerHTML = audioMetaHtml(meta);
  try {
    const url = URL.createObjectURL(f);
    const au = new Audio();
    au.preload = 'metadata';
    au.onloadedmetadata = () => {
      const d = isFinite(au.duration) ? Math.round(au.duration * 10) / 10 : null;
      if (state.audioFileMeta === meta) meta.duration = d;
      const b2 = document.getElementById('audioMeta');
      if (b2) b2.innerHTML = audioMetaHtml(meta);
      URL.revokeObjectURL(url);
    };
    au.onerror = () => { URL.revokeObjectURL(url); };
    au.src = url;
  } catch (e) { /* 길이를 못 읽어도 이름·크기로 등록 가능 */ }
}

function saveAudioMeta() {
  const m = state.audioFileMeta;
  if (!m) { state.audioMsg = { err: true, text: '먼저 오디오 파일을 선택해 주세요.' }; render(); return; }
  const modeEl = document.getElementById('audioMode');
  const mode = modeEl ? modeEl.value : state.audioMode;
  state.audioMode = mode;
  const now = new Date();
  const id = 'aud_' + now.getTime().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const rec = {
    id: id, title: m.name, mode: mode, createdAt: nowStr(now), duration: m.duration,
    source: 'audio_meta', sourceLabel: '오디오 메타데이터 · ' + m.type, includeInDaily: false,
    segments: [], analysis: emptyAnalysis(),
    note: '오디오 파일 이름·크기·길이만 등록했습니다(' + m.size + ' bytes). 원본 오디오는 이 미니앱에 저장되지 않았습니다. 전사·분석은 Pickle에게 요청해 주세요.',
  };
  jset(K.rec(id), rec);
  state.audioMsg = { err: false, text: '오디오 메타를 등록했습니다 — 「' + m.name + '」' + (m.duration != null ? ' · ' + fmtDur(m.duration) : ''), recId: id };
  state.audioFileMeta = null;
  render();
}

function handleTaskSubmit() {
  const titleEl = document.getElementById('taskTitle');
  const ownerEl = document.getElementById('taskOwner');
  const dueEl = document.getElementById('taskDue');
  const originEl = document.getElementById('taskOrigin');
  const title = titleEl ? titleEl.value.trim() : '';
  if (title.length < 2) { state.taskMsg = { err: true, text: '할 일 내용을 입력해 주세요.' }; render(); return; }
  const now = new Date();
  const id = 'tk_' + now.getTime().toString(36) + '_' + Math.random().toString(36).slice(2, 5);
  const dueRaw = dueEl ? dueEl.value.trim() : '';
  const t = {
    id: id, recId: null, kind: 'task', title: title, owner: (ownerEl && ownerEl.value.trim()) || '미정',
    due: dueRaw || '미정', quote: title, start: null, speaker: '나',
    origin: originEl ? originEl.value : 'suggestion', approval: classifyRisk(title).level === 'high' ? 'approval_required' : 'not_required',
    approvalReason: classifyRisk(title).reason, mode: 'free_recording', status: 'open', createdAt: nowStr(now),
  };
  jset(K.task(id), t);
  state.taskMsg = { err: false, text: '할 일을 추가했습니다 — 「' + title + '」' };
  render();
}

function handleSearchSubmit() {
  const el = document.getElementById('searchInput');
  const q = el ? el.value.trim() : '';
  state.searchQuery = q;
  state.searchResult = q ? runSearch(q) : null;
  render();
}

function toggleTask(id, checked) {
  const t = jget(K.task(id));
  if (!t) return;
  t.status = checked ? 'done' : 'open';
  t.updatedAt = nowStr();
  jset(K.task(id), t);
  render();
}

function runGuardTest() {
  const allowed = !!jget(K.setting('externalAllowed'), false);
  const code = allowed ? 'external_send_not_implemented' : 'external_send_blocked';
  const msg = allowed
    ? '차단됨 (external_send_not_implemented) — 허용 설정이어도 이 앱에는 외부 전송 기능이 구현되어 있지 않습니다.'
    : '차단됨 (external_send_blocked) — 개인정보 설정: 외부 AI/서버 전송이 꺼져 있습니다(external_ai_allowed=false).';
  const ts = String(Date.now()) + '_' + Math.random().toString(36).slice(2, 5);
  jset(K.sendlog(ts), { at: nowStr(), target: 'external-ai', allowed: allowed, code: code, bytes: 18 });
  const keys = allKeys(SENDLOG_P).sort();
  while (keys.length > 8) { LS.removeItem(keys.shift()); }
  state.guardResult = msg;
}

/* ---------- 이벤트 위임 ---------- */
document.addEventListener('click', e => {
  const nav = e.target.closest('.tab');
  if (nav) {
    state.tab = nav.dataset.tab;
    SS.setItem('mf:ui:tab', state.tab);
    if (state.tab !== 'records') state.detailId = null;
    render();
    return;
  }
  const ps = e.target.closest('[data-prompt-save]');
  if (ps) {
    try {
      const parts = ps.dataset.promptSave.split(':');
      jset(K.request, { kind: parts[0], id: parts.slice(1).join(':'), at: new Date().toISOString() });
    } catch (err) { /* 프롬프트 링크는 그대로 열림 */ }
  }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'go') {
    state.tab = el.dataset.tab;
    SS.setItem('mf:ui:tab', state.tab);
    if (el.dataset.sub) { state.reportSub = el.dataset.sub; SS.setItem('mf:ui:reportSub', state.reportSub); }
    if (state.tab !== 'records') state.detailId = null;
    if (el.dataset.focus) pendingFocus = el.dataset.focus;
    render();
    return;
  }
  if (act === 'quickmode') {
    state.tab = 'new'; SS.setItem('mf:ui:tab', 'new');
    state.newMode = el.dataset.mode; state.memoMsg = null;
    pendingFocus = 'memoText';
    render();
    updateModeDesc();
    return;
  }
  if (act === 'openrec') {
    state.tab = 'records'; SS.setItem('mf:ui:tab', 'records');
    state.detailId = el.dataset.id;
    render();
    return;
  }
  if (act === 'closeDetail') { state.detailId = null; render(); return; }
  if (act === 'recfilter') { state.recMode = el.dataset.mode; render(); return; }
  if (act === 'taskstatus') { state.taskStatus = el.dataset.v; render(); return; }
  if (act === 'taskorigin') { state.taskOrigin = el.dataset.v; render(); return; }
  if (act === 'reportsub') { state.reportSub = el.dataset.v; SS.setItem('mf:ui:reportSub', state.reportSub); render(); return; }
  if (act === 'examplesearch') { state.searchQuery = el.dataset.q; state.searchResult = runSearch(el.dataset.q); render(); return; }
  if (act === 'approveAsk') { state.confirmingInstr = el.dataset.id; render(); return; }
  if (act === 'approveCancel') { state.confirmingInstr = null; render(); return; }
  if (act === 'approveDo') {
    const ins = jget(K.instr(el.dataset.id));
    if (ins && ins.status === 'approval_required') { ins.status = 'queued'; ins.approvedAt = nowStr(); jset(K.instr(ins.id), ins); }
    state.confirmingInstr = null; render(); return;
  }
  if (act === 'guardTest') { runGuardTest(); render(); return; }
  if (act === 'clearMemo') {
    state.memoMsg = null;
    const ta = document.getElementById('memoText'); if (ta) ta.value = '';
    const tt = document.getElementById('memoTitle'); if (tt) tt.value = '';
    render(); return;
  }
  if (act === 'regenDaily') { state.reportGenAt = nowStr(); render(); return; }
  if (act === 'saveAudioMeta') { saveAudioMeta(); return; }
});

document.addEventListener('change', e => {
  const t = e.target;
  if (!t) return;
  if (t.id === 'recDate') { state.recDate = t.value; render(); return; }
  if (t.id === 'reportDate') { state.reportDate = t.value; state.reportGenAt = null; render(); return; }
  if (t.id === 'memoMode') { state.newMode = t.value; updateModeDesc(); return; }
  if (t.id === 'importMode') { state.importMode = t.value; return; }
  if (t.id === 'audioMode') { state.audioMode = t.value; return; }
  if (t.id === 'audioFile') { onAudioPick(t); return; }
  if (t.id === 'extToggle') { jset(K.setting('externalAllowed'), !!t.checked); state.guardResult = null; render(); return; }
  if (t.dataset && t.dataset.change === 'toggleTask') { toggleTask(t.dataset.id, t.checked); return; }
});

document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const kind = f.dataset.form;
  if (kind === 'memo') handleMemoSubmit();
  else if (kind === 'import') handleImportSubmit();
  else if (kind === 'task') handleTaskSubmit();
  else if (kind === 'search') handleSearchSubmit();
});

/* ---------- 시작 ---------- */
seedOnce();
render();
