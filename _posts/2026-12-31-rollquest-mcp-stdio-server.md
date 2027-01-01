---
layout: post
title: "OP.GG MCP를 분석해 RollQuest MCP를 만든 기록: stdio 도구 6개, vitest 66/66"
categories: ["롤퀘스트 창업 도전기"]
excerpt: "OP.GG MCP의 설계를 분석해 로컬 stdio 읽기 전용 RollQuest MCP 서버를 만들고, 도구 6개·vitest 66/66·stdio JSON-RPC 9회 실측으로 확인한 뒤 GitHub에 공개한 과정입니다."
---

## 왜 MCP였나

롤퀘스트 기준은 목표 48레벨, 레벨당 500 BXP, 한 판 평균 45.5 BXP, 마감 2027-01-06 16:59(KST)입니다. 이 계산을 AI 에이전트가 호출하면 "오늘 몇 판 해야 하지?"에 도구가 직접 답합니다. 그래서 2026년 12월 31일, 기존 사이트는 그대로 두고 `rollquest-mcp`를 따로 만들었습니다.

## 먼저 OP.GG MCP를 읽었다

[OP.GG MCP 공식 소개](https://op.gg/ko/open-source/opgg-mcp)와 [opgginc/opgg-mcp 저장소](https://github.com/opgginc/opgg-mcp)에서 확인한 구조입니다. MIT TypeScript 프로젝트로, 원격 Streamable HTTP(`https://mcp-api.op.gg/mcp`)에서 약 27개 도구(LoL 15·TFT 6·Valorant 6)를 제공합니다. 응답은 `desired_output_fields`로 줄이며, npm에는 404(미게시)라 Smithery CLI로 설치합니다.

가져온 것은 도구 접두어(`rollquest_*`), 한 줄 설명, TypeScript + `@modelcontextprotocol/sdk` 스택입니다. 원격 HTTP·키 의존·실시간 전적 조회는 따라 하지 않았습니다.

## 만든 것: 로컬 stdio, 도구 6개

스택은 TypeScript + Node.js(ESM) + `@modelcontextprotocol/sdk@1.32.3` + `zod@4.6.7`입니다. stdio로만 통신하고 실행 중 네트워크 요청이나 Riot API 호출이 없으며, 로그인·API 키·쿠키도 필요 없습니다.

| 도구 | 하는 일 |
|---|---|
| `rollquest_bxp_calculator` | 남은 BXP·필요 판 수·하루 목표, 마감 전 달성 가능 여부 |
| `rollquest_pass_deadline` | D-Day, 남은 초, 긴급도(여유·주의·임박·지남) |
| `rollquest_mission_summary` | 미션 배열·스냅샷 요약, 마감 순 우선순위 |
| `rollquest_daily_plan` | 가용 시간/판수 기준 추천 미션과 페이스 점검 |
| `rollquest_links_status` | 기준일이 찍힌 링크·Riot 심사 상태 |
| `rollquest_share_link` | 계산기 `#s=…` 상태 인코딩·복원(왕복 일치) |

응답은 `schemaVersion`, `source`, `asOf`, `estimated`, `warnings`, `data` 공통 봉투로 감쌌고, 모든 도구에 `readOnlyHint: true` 등 읽기 전용 표시를 붙였습니다. 스냅샷은 `~/.rollquest-mcp/snapshots` 안의 2MiB 이하 `.json`만 읽고, 폴더 밖 경로나 심볼릭 링크는 거부합니다.

## 만드는 과정: 검토와 코드 생성

1. **설계 검토** — ChatGPT 웹에서 OP.GG MCP와 비교한 의견(7.1KB)을 받았습니다. "축소판이 아니라 게임 플레이 목표·마감 일정을 관리하는 독립 MCP로 포지셔닝하라"는 조언과 보강안(`remainingSeconds`, `expired`, 스냅샷 신선도, `now` 주입, TFT `not_collected`)을 `SPEC.md`에 반영했습니다.
2. **구현** — Codex CLI(0.172.0)가 명세를 읽고 26개 파일을 만들었습니다. 약 6분 30초에 걸쳐 스스로 빌드·테스트를 돌려 1차 실패 2건을 자체 수정하고 66건 통과로 끝냈습니다.
3. **재검증** — AI의 "통과" 보고를 믿지 않고 별도 stdio 하네스로 `initialize` → `tools/list` → `tools/call` 9회를 직접 실행해 응답 원문(`verification_stdio.json`)을 남겼습니다.

## 실측 결과

| 항목 | 결과 |
|---|---|
| 단위 테스트(vitest) | 8파일 **66건 통과**·실패 0 (bxp 6·deadline 6·share 12·plan 7·missions 10·snapshot 10·links 3·server 12) |
| 타입 검사 | `npm run typecheck` 통과 |
| stdio JSON-RPC | 도구 6개 확인, 호출 9회 정상, 누락 입력은 `isError: true`, stderr 비어 있음 |
| 개인정보 스캔 | 코드·fixture·README·lockfile 0건 |

숫자로도 확인했습니다. 47→48레벨·판당 45.5 BXP·하루 5판이면 필요 BXP 500, 필요 판수 11, `inTime: false`("지금 페이스로는 마감을 넘깁니다")가 나옵니다. 마감 조회는 `D-0`·6시간 59분·`urgency: "임박"`, 하루 계획은 90분·판당 30분에 가능 판수 3, 플레이 BXP 136.5와 미션 보상 BXP 50을 분리했습니다.

## 공개와 등록

- **GitHub**: [gka9796-sys/rollquest-mcp](https://github.com/gka9796-sys/rollquest-mcp) — public, MIT, `main` 커밋 `bd76b0e`, 27파일. 비로그인 `curl` 200 확인.
- **Codex CLI·Antigravity**: 각 설정 파일을 백업한 뒤 `rollquest`를 추가 → `codex mcp list`에 `rollquest enabled`, `agy mcp list`에 `rollquest stdio enabled`.
- **npm**: 이름이 빈 것(404)만 확인하고 게시는 하지 않았습니다. README에는 "npm 게시 후 `npx -y rollquest-mcp` 사용 가능"이라고 적었습니다.

## 한계와 다음

- 기본 스냅샷 폴더는 비어 있고 LCU 갱신도 멈춰 있어 지금은 예시 fixture로만 확인할 수 있습니다. TFT 데이터는 아직 없어 `not_collected`로 반환합니다.
- Antigravity는 CLI 목록 등록까지만 확인했고 앱 화면의 호출은 보지 못했습니다.
- Riot Production(932862) 심사 대기 중이므로 실시간 Riot API 조회 도구는 넣지 않았습니다.
- 참고: [Model Context Protocol 공식 문서](https://modelcontextprotocol.io/) · [한국어 README](https://github.com/gka9796-sys/rollquest-mcp/blob/main/README.ko.md)
