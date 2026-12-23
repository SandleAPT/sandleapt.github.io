# BRAIN ARCADE v0.5.8

독립 정적 웹게임. 8종 미니게임, 기기 로컬 XP 및 레벨/4096 최고점. 초급 4x4 / 중급 9x9 / 고급 9x9(적은 단서) / 3D 여섯 독립 면, 테서랙트 투영 엔딩. 슬라이드 3레벨마다 크기 증가(최대 8x8), 레벨마다 숫자 범위 증가. 기억 4레벨마다 1자리 증가(최대 24자리), 같은 자릿수에서 매 레벨 125ms 감소, 새 자릿수에서 표시시간 보충. 컬러 최대 10개. 암산 14개 단계. 외부 서버 없음.

검증: `node brain-arcade/core.test.cjs`, `node --check brain-arcade/game.js`. Pages 및 모바일 실기기 확인 필요. 다른 서비스 및 루트는 수정하지 않음.

## v0.2.0
- 4096: 원본 타일 이동 후 합성/새 타일 팝, 애니메이션 중 중복 입력 방지, reduced-motion 대응.
- 슬라이드넘버: 빈칸 방향으로 직접 드래그, 손가락 추적, 잘못된 방향/짧은 이동 취소. 키보드 접근 유지.
- 설정: BGM 기본 OFF, 효과음 기본 ON, 다크/라이트/파스텔, 별도 로컬 키. Web Audio 자체 합성 음악/효과음, 화면 숨김 시 정지.
- 검증: `node brain-arcade/effects.test.cjs`; 브라우저 실기기 미검증.

## v0.2.1
- 숫자 기억왕 난이도 완화: 시작 3자리/4.5초, 5레벨마다 1자리 증가, 새 자릿수에서 시간 보충. 기존 레벨/XP 보존. `node brain-arcade/memory.test.cjs`.

## v0.2.2
- 패턴 마스터 쉬움/보통/어려움/극악 선택, 총 16가지 수열 유형. 기존 자동 레벨 및 XP 유지, 선택 난이도 기기 저장. `node brain-arcade/pattern.test.cjs`.

## v0.3.0
- 시크릿 박스: 상자 번호와 다이아 수의 관계 추리. 3개 단서, 1개 잠긴 상자, 4개 규칙 선택. 정답/오답 이후 결과 공개. 레벨 5/12에서 규칙 범위 확장, 기존 XP 저장 유지. `node brain-arcade/secret.test.cjs`.

## v0.3.1
- 시크릿 박스 개별 규칙: 3~6개 상자 각각 독립적 입력→다이아 규칙, 상자 선택, 3개 실험 단서 및 추가 입력 결과, 오답 재시도, 모든 상자 해결 시에만 XP 및 레벨 증가. `node brain-arcade/secret.test.cjs`.

## v0.3.2
- 시크릿 박스 오답 시 모든 상자 위치 및 규칙 변경, 단서 교체, 해결 상태 초기화, 섞인 횟수 표시, 이동 애니메이션. 상자 ID/위치 모두 이전 규칙과 다른 것을 보장. 기존 XP/레벨 유지. `node brain-arcade/secret-shuffle.test.cjs`.

## v0.3.3
- 시크릿 박스 완만한 난이도 상향: 5지선다, 결과가 가까운 오답 우선, 초반부터 2단계 연산 최소 1상자, Lv5 이상 최소 2상자 복합 규칙, Lv12 이상 홀짝 분기 및 기존 고급 규칙. 단서 3개, 상자 수, 셔플 및 보상 유지.

## v0.4.0
- 8종 전체 밸런스: 기억 3자리/4.2초, 4레벨마다 자릿수 상승 및 시간 보충; 패턴 5지선다 및 수열 범위 확장; 암산 5지선다, 복합 연산과 인수분해 오답 개선; 컬러 5개부터 및 긴 단어 30% 시작; 슬라이드 셔플 27회부터; 스도쿠 단서 목표 7/35/25/8; 4096 기본 챌린지(12번째 유효 이동마다 추가 타일, 일반 선택 가능, 기존 최고점 유지); 시크릿 박스는 직전 v0.3.3 강화 유지. 기존 저장·설정 유지.

## v0.4.1
- 컬러 트릭 문제별 제한시간 6초 시작, 레벨당 0.2초 감소, 최소 1.5초. 숫자 카운트다운/진행바/1.5초 이하 경고. 시간 초과 시 정답 공개, 같은 레벨 재도전; XP 및 레벨 유지. 단조 시간 기준으로 늦은 입력 차단, 홈/다음 문제에서 타이머 정리. 다른 게임 유지.

## v0.5.0
- 12월 DEAD AGAIN 이벤트 전용 페이지 `dead-again/`. 10종 팬 퀴즈, 5종 창작 게임의 1인용 초기 구현, 피스/매치/24시간 제한 로컬 저장. 상세 제한 및 미정 규칙은 dead-again/README.md. 기존 8종 코드 및 저장 유지.

## v0.5.2
- 네모 세기 숫자판 SVG 격자 표시 수정.

## v0.5.3
- 숫자 전개도 3×3×3 이상 정육면체, 면 내부 칸 회전 및 단서 검증.

## v0.5.4
- 입구 찾기 크기 완화 및 미로 가독성 개선.

## v0.5.5
- DEAD AGAIN 임시 무제한 재참가 및 비밀 문 선택.

## v0.5.6
- 빨간 문 +1 피스/탈락 또는 5피스 탈출, 파란 문 유배지. 수식 찾기 AI 제거 및 상대 미접속 시 추첨 제외.

## v0.5.7
- 마법육면체 추가, 수식 찾기 대신 감옥/유배지 매치 편입.

## v0.5.8
- 홈 8종 SVG 그림, 기억 숫자 카드, 수열 카드 및 이벤트 그림 보강.

## v0.5.9
- 오뚝이 양쪽 토끼 위치 비공개, 자동 비밀 섞기 및 같은 공격자 재도전.

## v0.6.0
- 오뚝이 정답 시 공격자 말만, 오답 시 양쪽 말 섞기. 두 판 표시 및 토끼 뒤집힘 유지.

## v0.6.1
- 오뚝이 AI 명중 시 내 말 직접 선택 단계 추가.

## v0.6.2
- 오뚝이 공격/방어 분리 및 양쪽 합산 기회 5회, 공격에서는 섞지 않음.

## v0.6.5
- 연결형 3D 스도쿠: 4×4×4, 가로·세로·깊이 직선 및 세 방향 2×2 구역, 64칸 동기화, 유일해 생성, 단면 전환, 충돌 표시. 이전 독립 6면 모드 별도 유지.

## v0.7.0
- 오뚝이 5개 기록 덱 기억력 대결로 개편.

## v0.7.5
- CREATION (크리에이션): AI and experimental direct WebRTC friend mode (manual offer/answer codes; STUN only, no TURN). 20s rounds, 350ms minimum pass interval. Holder loses at timeout unless CREATE active; active holder loses at 3s of continuous possession after activation/receipt, ties prioritize 3s risk. Each player's CREATE available again round+2. Scores per session; normal win reward. Host authoritative online. Real peer connectivity not verified. Existing games/event/save key unchanged.

## v0.7.6
- Creation online protocol 2: shared 250ms authoritative reorder window, guest ping/pong clock estimate, timestamps bounded by receipt, pass ownership generation, action sequence/ack and monotonic snapshots, 3s heartbeat timeout, disconnect invalidates unfinished rounds without reward. Clock projected between snapshots; final result remains host-authoritative. Fixed window limits compensation; trusted peers, no anti-cheat or distributed atomic reward guarantee. Both browsers must update. AI rules and saves unchanged. Tests: `node brain-arcade/creation-online.test.cjs` (virtual time and mocked RTC, not real network).

## v0.7.7
- Secret Box campaign: tap each box to open; each has its own opening count and signed diamond rule. Initial 30 diamonds, signed balance (no loss lockout), minimum four experiments per box, five candidate rules. Wrong guess reshuffles current round's rules and resets opening counts while preserving balance. All rules solved triggers friendly monster and automatic next round after 1.8s. Ten rounds award persistent secret badge; existing +20 XP per cleared round. Campaign and badge saved in existing Brain Arcade save object, replay retains badge. Old core API retained for compatibility.

## v0.7.8
- Persistent badge collection: memory, pattern, math, color, creation reach Lv30; slide reaches Lv10. Math now tracks progression level separately from difficulty. 4096 tile earns 4096 badge; independent six-face Sudoku earns Cube “Sudoku”; connected 64-cell Sudoku earns 3D “Sudoku”; Secret Box keeps 10-round hidden badge. Existing level records migrate automatically; older Sudoku/4096 completions cannot be inferred from old saves. One-time badge acquisition, home gallery and notification, existing XP and game saves retained. Test: node brain-arcade/badges.test.cjs.

## v0.7.9
- Added two soft themes: Butter Yellow and Sage Mint; retained dark/light/pastel. Theme choices persist via existing settings key. New theme overrides cover controls, panels, puzzle boards, Secret Box, Creation and badge gallery; colored gameplay cues stay distinct. No badge or progress changes. Test: node brain-arcade/themes.test.cjs.

## v0.8.0
- GOLIET (골리엣), tenth game: four-lane rhythm chart, original synthesized melody/metronome, keyboard D/F/J/K and touch, PERFECT ±65ms/GOOD ±135ms, 80% note clear, level progression. Twenty consecutive completed failed rounds grant permanent hidden `golietFailure20` badge “실패는 성공의 어머니이다.”; clear resets streak, leaving a round does not count, streak saved. Existing 10 badges retained. Rhythm audio is independent of menu BGM, which pauses during Goliet. Tests: node brain-arcade/goliet.test.cjs; node brain-arcade/badges.test.cjs. Real device audio/touch timing not verified.

## v0.8.1
- Three additional hidden reward medals: sudokuOne (one solved grid/face or connected puzzle), grandpaHelp (50 consecutive incorrect individual box-rule guesses, any correct guess resets; saved), patience (600 seconds focused visible page with no input; leaving or moving resets). Unlocks Nonogram 5×5, Goliet 60s practice (no ordinary level/streak change), Ballerina original 30s dodging mini-game. Existing medals and save key retained. Test: node brain-arcade/hidden-games.test.cjs. Browser/device checks pending.

## v0.8.2
- Nonogram continuous mouse/touch/pen strokes: first cell selects paint/erase or mark/unmark for whole stroke, intervening cells interpolated, repeated cells not toggled, pointer capture, cancellation and keyboard click support. Existing unlocks, XP, puzzles unchanged. Regression: node brain-arcade/nonogram-drag.test.cjs. Real device not verified.

## v0.8.3
- Fix nonogram drag skipping after crossing internal 3px gaps. Preserve the previous cell inside the playable 5×5 bounds, break interpolation outside (including clue headers). Touch-action disabled on the puzzle grid as well as cells. No changes to badges, unlock requirements or save schema. Tests: node brain-arcade/nonogram-gap.test.cjs; node brain-arcade/nonogram-drag.test.cjs; node brain-arcade/hidden-games.test.cjs. Mock pointer checks, real device not verified.

## v0.8.4
- Ballerina: all simulation, survival, spawn and invulnerability timing use accumulated foreground frame intervals; 30s required. Frame gaps >250ms discarded; <=250ms simulated in <=20ms substeps. Visibility/focus/page lifecycle suspends and resets the frame baseline, cancels stale callbacks and held keys. Loss precedes victory, reward only once, no unlock or save changes. Test: node brain-arcade/ballerina-time.test.cjs. Mock RAF/lifecycle verification only, device lock testing pending.

## v0.8.5
- Slide Number: optional five-second local demo promotion (no external ad, account, tracking or payment) grants a single jump per viewing for the current puzzle; eligible tiles are exactly Manhattan distance 3 from the blank (two intermediate squares), preserving solvability on odd/even boards. Tap or drag highlighted tiles, ordinary moves remain available and do not consume the jump. The jump counts as one move, with unchanged completion XP and Lv10 badge. Close/background/restart/home invalidate incomplete viewing, and an unused jump expires on puzzle change. Test: node brain-arcade/slide-jump.test.cjs.

## v0.8.6
- Replaced the local test promotion with four first-party, static ads (JIHO CHESS LAB, CREL, Dragon Rune, Infinity Pass launch teaser). Random session starting creative, then round-robin; game links open a new tab and remain available after reward until the jump is spent. Infinity Pass is a teaser only; no purchase, account change, tracking, actual benefit or subscription implemented. Existing five-second foreground viewing, jump, cancellation and save rules unchanged. Tests: node brain-arcade/house-ads.test.cjs; node brain-arcade/slide-jump.test.cjs.

## v0.8.7
- Infinity Pass teaser now links to /infinity-pass/, a public preview of the planned game benefits; no live entitlement, payment, membership or save changes. Existing reward duration and ad rotation unchanged.
