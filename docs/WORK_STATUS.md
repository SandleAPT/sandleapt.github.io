# 공동 작업 현황

### OPT-20261224-26 — 픽셀 지형 그래픽 / 청크 렌더 최적화

- GPT, done(자동검증/Canvas 렌더), 2026-12-24 21:27:23 KST. 시작 d9d920fa2d3d13ba6f36f90fdf83c4b30ea36f5c. 기존 지형·노드 유지하며 바다 해안 밝은 물결/얕은 물, 모래/눈/풀/수정/동굴 표면 장식, 정글 덩굴 나무 및 수정 나무 스프라이트 추가. 지형 렌더러 terrain.js 분리, 16×16타일 정적 288×288 캔버스 LRU32개(픽셀 버퍼 약 10 MiB), 시드/동굴/지도 변경 시 원본 타일 배열 변경에 따라 재생성. 동적 채집/재생/기타/꽃/잠수 금조각과 애니메이션 파도는 별도. ResizeObserver 기반 캔버스 크기 갱신. 이동·전투·저장 스키마 및 모든 아이템 기존 규칙 유지. 
- 변경 opt-camping/terrain.js, opt-camping/terrain.test.cjs, opt-camping/game.js, opt-camping/sprites.js, opt-camping/index.html, opt-camping/README.md, 이 기록. 전체 OPT 19개 테스트 통과. 390×720 모의 화면에서 캐시가 따뜻한 정지 프레임의 기본 지형 호출 1144 타일 → 6 청크 blit(실제 FPS 측정 아님), 기존 가시 자원 대조, 채집 제거/재생, 시드/동굴 및 잠수 조각, 캐시 한도 검증. 실제 Canvas 6 지형 및 새 나무 2종 시각 확인. 실기기 FPS/터치 검증 남음. 다음: Pages 완료 및 iPhone 화면/성능 확인. 재현 node --test opt-camping/*.test.cjs.

### OPT-20261224-25 — 기타 캠핑 아이템

- GPT, done(자동검증), 2026-12-24 21:24:05 KST. 시작 ce7a3a950adbf6d4e35b415e327bdf13e720a5e4. 기타 탭과 야생 약초/조개껍데기 채집, 응급 붕대(약초2+나무1), 랜턴(구리주괴1+나무2+석탄1), 조개 장식(조개3+나무1) 제작. 약초 HP10, 붕대 HP35, 랜턴 밤/동굴 조명 전환, 조개 장식은 기념품. 기존 빈 지상 타일만 별도 시드 해시로 생성하고 60초 후 재생, 원래 자원/꽃/텅빈섬/동굴 제외. 선택적 misc 저장 객체 레거시 0 초기화, 기존 저장 트랜잭션 및 퇴각 보존 유지. 
- 변경 opt-camping/misc.js, opt-camping/misc.test.cjs, opt-camping/game.js, opt-camping/inventory.js, opt-camping/sprites.js, opt-camping/index.html, opt-camping/style.css, opt-camping/inventory.test.cjs, opt-camping/jump.test.cjs, opt-camping/README.md, 이 기록. 전체 OPT 18개 테스트 통과(4시드 분포 및 기존 노드 제외, 채집 거리/재생, 제작 비용/근접/중복, 사용/HP 제한, 레거시와 직렬화, 기타 슬롯). 다음: 그래픽 및 렌더 최적화 별도 체크포인트. 실기기 미검증.

### OPT-20261224-24 — 인벤토리 슬롯 및 열림·닫힘 모션

- GPT, done(자동검증), 2026-12-24 20:28:17 KST. 시작 159857099178228213ef063ac73c3e853ffdfda1. 헤더 가방/I로 인벤토리, I/Escape/닫기 버튼으로 닫기. 전체·재료·장비·탐험 분류, 16종 재료 수량, 보유/장착된 검·곡괭이·배·잠수복, 보관/설치된 시설, 크리스탈·철철섬 지도·체스 수집품 표시. 슬롯 선택 시 설명 및 수량/상태, 열매 먹기·금/철 곡괭이 변경은 기존 저장 보호된 버튼을 호출. 240ms 열림/180ms 닫힘 및 배경 페이드, 닫힘 중에도 모달 유지 및 입력 차단, reduced-motion 지원, 제작대 전환/저장 오류 시 즉시 닫기. 기존 상태에서 읽기 전용으로 계산하여 신규 저장 키/필드·용량 제한·아이템 삭제 없음. 기존 제작, 전투, 점프, 패배 아이템 보존 유지.
- 변경 opt-camping/inventory.js, opt-camping/inventory.test.cjs, opt-camping/game.js, opt-camping/index.html, opt-camping/style.css, opt-camping/mobile-layout.test.cjs, opt-camping/jump.test.cjs, opt-camping/README.md, 이 기록. OPT 전체 17개 테스트 통과: 실제 아이템 필드/레거시 복원 상태, 누락/중복/수량, 필터·선택·사용·저장 게이트, 모달 타이머/중복 입력/강제 닫기·reduced motion 및 DOM 연결 모의 테스트. 실기기/브라우저 시각 검증 미실행. 다음: Pages 완료 후 아이폰 세로/가로에서 슬롯 스크롤 및 모션 확인. 재현 node --test opt-camping/*.test.cjs.

### OPT-20261224-23 — 점프 조작과 공중 모션

- GPT, done(자동검증/Canvas 렌더), 2026-12-24 19:53:39 KST. 시작 bfc45bf24811d24525b7f86ec71c63d7426ccf74. K 및 모바일 점프 버튼 단발 입력, 제자리/이동 점프, 0.66초 포물선·최고 24px·공중 다리 자세·지면 그림자·착지 먼지. 이중 점프 금지, 정상 이동 충돌 유지(바다/동굴 벽 통과 불가), 물 진입·모달·입력 초기화·패배 및 복원 시 점프 취소. 점프는 시각적 높이만 적용하며 스태미나 소모/무적/추가 저장 필드 없음. 검 제작/공격/수호자 난이도/저장 및 패배 아이템 유지.
- 변경 opt-camping/controls.js, opt-camping/game.js, opt-camping/sprites.js, opt-camping/index.html, opt-camping/style.css, opt-camping/combat-fx.test.cjs, opt-camping/mobile-layout.test.cjs, opt-camping/jump.test.cjs, opt-camping/README.md, 이 기록. OPT 전체 16개 테스트 통과; 30/60/120/240 FPS 점프 호·중복 방지·이동 충돌·몬스터 피해·상태 보존·조작과 렌더 연결 회귀 테스트. 실제 Canvas 네 장면 확인. 로컬 Chromium 실행 파일 누락으로 실제 브라우저 및 iPhone 터치 미검증. 다음: Pages 반영 및 실기기 점프/동시 이동 확인. 재현 node --test opt-camping/*.test.cjs.

### OPT-20261224-22 — 전투 모션 및 피드백 다양화

- GPT, done(자동검증/Canvas 렌더), 2026-12-24 15:37:01 KST. 시작 fd6ae64812190723deb29aa2594605309fe4403f. 검 베기/반대 베기/찌르기/내려치기 순환, 대상 방향에 맞춘 검/팔 모션, 잔상·방어 자세·피격 및 타격 수치·적 돌진/반동, 모래/서리/덩굴/수정 수호자 전용 시각 효과, 슬라임 압축/위습 부유 등 추가. 시각 효과만 담당하는 combat-fx.js 분리; 위치/HP/피해/공격 범위·650ms 쿨다운/검 레시피/보스 HP 및 공격력/세이브 포맷/퇴각 아이템 유지. 공격 이벤트는 시각 데이터로만 기록하고 저장하지 않음. 탈진 시 유효 방어가 false여서 방어 표시도 없음.
- 변경 opt-camping/combat.js, opt-camping/combat-fx.js, opt-camping/combat-fx.test.cjs, opt-camping/game.js, opt-camping/index.html, opt-camping/README.md, 이 기록. 전체 OPT *.test.cjs 통과, 4개 모션 순환/쿨다운/타겟 방향/유효 방어/위치 및 상태 불변/그리기 균형/기존 공격력·재료·보스 수치 단언. 실제 @napi-rs/canvas에서 4종 모션과 6종 적 FX 렌더·시각 확인, 스크립트 로드 순서/DOM ID 검증. iPhone 실기기 플레이 미검증. 다음: Pages 반영 확인 및 실제 플레이 확인. 재현 node opt-camping/combat.test.cjs; node opt-camping/combat-fx.test.cjs; 전체 OPT 테스트.

### OPT-20261224-21 — 스태미나 탈진 회귀 수정

- GPT, done(자동검증), 2026-12-24 15:34:18 KST. 시작 529561efd357225b538375e19d8b9a9e69e6881a. v0.0.20 모의 실행 60FPS 고갈 후 방어/달리기 66.6% 재활성화 재현. 프레임당 유효 방어/달리기는 순수 staminaStep으로 결정, 고갈 즉시 둘 다 잠금, 두 입력을 모두 놓아 25 회복 후 다시 입력해야 활성화, 모드 전환/조기 재입력 우회 방지. 초당 방어20·달리기24·회복38 및 이동속도 유지, 비활성 화면에서 정지. HUD 탈진/회복 표시. 탈진은 저장 필드 추가 없이 로드 시 기존 st에서 유도, 귀환 시 초기화. 검/보스 수치/피해 규칙/저장·패배 아이템 보존 유지.
- 수정 opt-camping/controls.js, opt-camping/game.js, opt-camping/index.html, opt-camping/style.css, opt-camping/combat.test.cjs, opt-camping/mobile-layout.test.cjs, 이 기록. 전체 OPT *.test.cjs 통과; 30/60/120/240 FPS 및 가변 dt, 버튼 교대·동시·조기 입력·회복·일시정지·실제 피해 경감 테스트 통과. 60FPS 고갈 후 600프레임 방어/달리기 0회 활성. 실제 iPhone 미검증. 다음: 시각 전투 모션 독립 기능. 재현 node opt-camping/combat.test.cjs.

### OPT-20261223-20 — 검 제작 및 네 크리스탈 섬 수호자

- GPT, done(코드/자동검증), 2026-12-23 16:48:16 KST. 시작 e3ae9a00525ee7e76cff25d2e25041cd21d0fe7d. 설치된 제작대의 나무/구리/철 검(나무 5 / 구리 주괴3+나무2 / 철 주괴3+나무2) 자동 장착. 버튼/J로 근접 적 공격. 밤 몬스터 접근/공격, 방어 피해 75% 경감, 외딴섬 텐트 안전 구역. 플릿/라이털/그레플리/유볼 네 수호자 도전은 첫 공격으로 시작, 각 HP 80/95/110/125. 패배 시 텐트 복귀 HP50·스태미나100, 인벤토리/시설/크리스탈 무손실. 기존 퍼즐과 획득 크리스탈 및 지형 유지, 검 단계/승리 기록만 선택적 저장 필드, 미완료 보스전은 재진입/재접속 시 초기화. 공격 중/피해/승리 및 장비 변경에 기존 저장 보호 적용. 동물은 공격 대상 아님.
- 변경 opt-camping/combat.js, opt-camping/combat.test.cjs, opt-camping/index.html, opt-camping/style.css, opt-camping/game.js, opt-camping/README.md, 이 기록. 전체 OPT *.test.cjs 통과. 4개 보스 x 4시드, 검 제작/차감/저장, 방어·쿨다운·피해/퇴각, 안전구역·동물 제외, DOM ID/스크립트 존재 및 JS 문법 검사 통과. 실제 iPhone 레이아웃·입력·IndexedDB 종료는 미검증. 다음: Pages 완료 및 실제 기기에서 저장 재접속/미완료 기록 확인. 재현: for t in opt-camping/*.test.cjs; do node "$t" || exit; done.

### OPT-20261223-19 — 섬별 야생동물과 낮/밤 순환

- GPT, done(코드/자동검증), 2026-12-23 16:44:41 KST. 시작 21793451331daf8a663cf75c4a7942acd5a49bb5. 새 월드/기존 월드 모두 시드별 섬에 토끼·사슴·새·도마뱀·여우가 배회하며 밤에는 슬라임/위습 추가. 원본 지형/자원/섬/저장 유지, 시계만 선택적 dayTime 필드(기존은 낮부터 시작), 활성 플레이 80초 낮/40초 밤. 지상 섬에만 생성, 물과 채집 노드 회피, 최대 한 섬 15개 오리지널 픽셀 개체, 밤 톤 및 HUD 표시. 이번 단계는 전투 없는 배회. 변경 opt-camping/wildlife.js, opt-camping/wildlife.test.cjs, opt-camping/index.html, opt-camping/game.js, opt-camping/mobile-layout.test.cjs, 이 기록. 전체 OPT 테스트 통과(4종 시드/전 섬 위치·밤 전환·동굴 제외·모의 그리기). 실제 기기 미검증. 다음: 검과 보스 전투, HP 저장 및 무손실 패배 처리.

### OPT-20261223-18 — 제작대·용광로 탭 정리

- GPT, done(코드/자동검증), 2026-12-23 16:41:57 KST. 시작 6637265d2ef132cbd7ef1d49de0dbbad65d17560. 한 화면에 섞인 시설/제작/제련을 제작대와 용광로 탭으로 구분하고 기존 모든 버튼 ID, 레시피 재료, 설치/회수 및 진행 상태 유지. 재료/시설 상태 접기, 상단 닫기, 스크롤 분리, 키보드 탭 전환, 밝은 테마 적용. 저장 로직/월드 변경 없음. 변경 opt-camping/index.html, opt-camping/style.css, opt-camping/game.js, opt-camping/forge-ui.test.cjs, 이 기록. 전체 OPT 테스트 통과. 실제 iPhone 화면 미검증. 다음: 야생동물·밤 몬스터, 이후 검/보스 추가.

### OPT-20261223-17 — 미완료 저장과 종료 시점 보호

- GPT, done(코드/자동검증), 2026-12-23 16:40:20 KST. 시작 520a8430b0c528b77c2ac01914b3ab472f8007bb. 복구 UI가 34px 상태줄에 잘리는 문제, 복구 확인 전에 제련 완료가 저장 순번을 바꿀 수 있는 초기화 순서, 저장 중 종료/숨김에서 최신 상태를 놓치는 문제 개선. 정확한 원본 또는 중간 기록과 일치할 때만 후속 저널 복구하고 충돌 시 별도 보관. 기존 IndexedDB 이름/키/시드/레거시/직전 확인본 유지. 기존 아이템·월드 데이터 자동 초기화/덮어쓰기 없음.
- 변경: opt-camping/save.js, opt-camping/game.js, opt-camping/style.css, opt-camping/index.html, opt-camping/save.test.cjs, opt-camping/mobile-layout.test.cjs, 이 기록. 전체 OPT *.test.cjs 통과, 신규 저널 복구 및 초기화 순서·UI 정적 검사 포함. 실제 Safari 저장/종료 및 실기기 복구 검증은 미수행. 사용자 보고의 정확한 증상은 요청 후 구체 답변 대기. 다음: 실제 데이터 백업 후 재접속/복구 확인. 재현: for t in opt-camping/*.test.cjs; do node "$t" || exit; done.

### OPT-20261223-16 — 캠핑이 힘듦 바로가기

- GPT, done(코드/자동검증), 2026-12-23 16:36:10 KST. 시작 기준 8b0f5f79bb55cf6688983cfcb69195e3889b3bbe. 사용자 요청으로 OPT Camping 헤더에 '캠핑이 힘듦' 링크 추가, Brain Arcade 기존 DEVIL’S PLAN: DEAD AGAIN 전용 페이지로 직접 이동. 캠핑 탭을 보존하는 새 탭 방식, 좁은 화면 헤더 줄바꿈 및 밝은 테마 대비, v0.0.16 표시/CSS 캐시 키 갱신. 저장, 지도, HP/스태미나, 조작, 이벤트 규칙 및 다른 게임 파일은 변경하지 않음.
- 변경: opt-camping/index.html, style.css, mobile-layout.test.cjs, 이 기록. 기존 모바일 레이아웃/저장 게이트 검증 및 새 링크의 실제 목적지 파일·새 탭·반응형 CSS 정적 회귀 검사 통과. 로컬 Chromium 실행 파일 누락으로 실제 렌더링/클릭은 미검증. 다음: Pages 배포 성공 확인 및 iPhone 상단/HP/조작/바로가기 확인. 재현: node opt-camping/mobile-layout.test.cjs.

### CHESS-20261222-MAY-TEACHERS.1 — 스승의 날 한정 테마 및 관리자 미리보기

- GPT, review, 2026-12-22 21:13:43 KST. 시작 기준 b6b4ff2e88cf67cd249fdc0e55a53d4892fda03b. 사용자 요청: 2027년 5월, 5월 전에 가입한 계정에게만 더 깔끔한 디자인, 관리자 미리보기. KST 2027-05-01 00:00 이상 ~ 2027-06-01 00:00 미만, 자동 경계 갱신 및 계정/탭/언어 전환 처리. 기존 admin 권한을 그대로 사용하여 헤더에 미리보기/종료 버튼, 세션 내 메모리만 사용하며 권한/계정 전환 즉시 종료. 아이보리·포레스트·카네이션 색상, 반응형 헤더/카드/대국 버튼/기본 체스판, 사용자 지정 보드·기물 스킨은 보존. CSS는 시즌/미리보기 속성으로만 적용, 기존 게임 로직·보상·이벤트 일정 변경 없음.
- 가입 조건: 기존 local-ID에 포함된 등록 시각 활용. GitHub ID에는 체스웹 가입 날짜가 없으므로 5월 전에 이 기기에서 확인된 회원만 별도 로컬 자격 플래그 기록(계정 원본 수정 없음, 생년월일 등 개인정보·서버 전송·백업 형식 변경 없음). 5월 이후 최초 확인한 가입 시각 불명 GitHub 계정은 추정으로 허용하지 않음; 다른 기기/브라우저에는 동기화되지 않으므로 정확한 전역 가입일 확인 불가. 기존 로컬 계정 저장 방식 및 권한 유지. 변경 chess/account.js, index.html, may-teachers-theme.js, may-teachers-theme.css, may-teachers-theme.test.cjs 및 이 기록.
- 검증: 신규 12건, CloudSave 13, RVC reset 11, March 30건 통과; 주요 글자 대비 5.14~12.7:1 계산 확인, JS 문법 검사 통과. 로컬 Chromium 실행 파일이 없어 시각 렌더링 및 실제 로그인/iPhone 미검증. 다음: Pages 성공 확인 후 관리자 미리보기 실제 화면 확인. 재현 node chess/may-teachers-theme.test.cjs; node chess/cloud-save.test.cjs; node chess/rvc-reset.test.cjs; node chess/march-event.test.cjs. 캐시 키와 관련 파일을 원자적으로 배포.

### CHESS-20261222-CLOUDSAVE.1 — 백업 누락 및 복원 안전성 자가 점검

- GPT, review, 2026-12-22 18:03:33 KST. 시작 기준 11262aad02e64070020ad7ed149abf7c00914530. 전체 CloudSave v1의 3월 승급/격파/새학년/스킨 진행 누락, 저장/프로필 실패 또는 불법 기보에 따른 기존 보드·리뷰·선택 상태 변경, 파일 비동기 읽기 중 계정/대국 전환 시 의도치 않은 복원 재현. 3월 진행 필드 검증 및 백업 추가(구버전 누락/빈 값은 현 기록 유지; 생년월일·나이/별자리 속성 제외), 합법수 검증과 실제 보드 적용 분리, 저장 성공 후에만 적용, 파일 읽기 전후 동일 계정 및 대국 상태 확인과 교체 확인. 기존 저장 키·v1 형식·이벤트 기간·규칙·보상 변경 없음. 관련 기능 묶음과 캐시 키를 원자적으로 배포.
- 변경: chess/cloud-save.js, chess/index.html, chess/cloud-save.test.cjs, docs/WORK_STATUS.md. 검증: 신규 13건 중 원본 8건 실패/수정 13건 통과, 기존 March 30건 및 RVC reset 11건 통과, JS 구문 통과. 기존 story-save-warning(모의 DOM after 미구현) 및 winter-depth-reward(구 캐시 키 단언) 테스트는 수정 전후 동일 실패, 이번 범위 외. 실제 iPhone/실계정 데이터는 조작하지 않음. 다음: Pages 배포 확인 및 실제 기기에서 백업 파일 교환 점검. 재현 node chess/cloud-save.test.cjs; node chess/march-event.test.cjs; node chess/rvc-reset.test.cjs.

### CHESS-20261220-MARCH-MATES.1 — 실시간 엔진 기반 품새 판정

- GPT, done, 2026-12-20 22:18:39 KST. 기존 4개 신고 메이트는 최신 main에서 이미 정답표로 통과함을 확인. 다만 표에 없는 정확한 메이트/새 위치는 등록 수순 확인이 실제 수 실행보다 앞서 거절될 수 있어, 정답표 의존을 제거. 합법 수를 실제 chess-lib.js로 실행하고 즉시 메이트를 확인, 계속되는 1~4수 메이트는 남은 수 이내 모든 합법 방어에 대해 강제 메이트 가능 여부를 직접 검색. KQK 7플라이 이하 빠른 합법수 검색과 메모화(50수·반복 조건 제한), 다른 포지션/엔진은 공개 API 탐색, 제출 보드 보존. 기존 포크·핀·퀸 희생 질식 메이트·Stockfish depth20 수순은 유지. 정답표는 회귀 검증의 참조 자료로만 유지. 기존 승급·보상·저장, 프로필, 2027-03-01 00:00 KST 시작 및 종료 변경 없음.
- 변경: chess/march-mate-solver.js, march-event.js, march-ui.js, march-event.test.cjs, index.html(캐시 키), docs/WORK_STATUS.md. 검증: node chess/march-event.test.cjs 30건(기존 27+표 밖 새 위치/흑 메이트·보드 보존·공개 API fallback), node chess/march-mate-table.cjs 125개 위치, node chess/dragon-arena.test.cjs 14건, JS 구문 검사 통과. 실제 iPhone 성능 및 미래 시점 실제 로그인 플레이는 아직 검증하지 않음. 다음: Pages 배포 확인. 기존 시즌 잠금 유지.

### CHESS-20261220-DRAGON-PAGE.5 — 정사각형 행마 표시와 기물 정보

- GPT, 2026-12-20 KST. 사용자 확인: 그림 중심 기준 상하좌우·네 모서리 정사각형 8방향 균등 배치. 이름 영역을 제외한 정사각형 오버레이로 통일하고 방향별 중심 좌표 대칭 검증. 신수·육상·룬·튜토리얼에서 기물 선택 시 고정 정보창에 행마법과 특수능력 별도 표시. 상대 은신 기물은 공개된 거북이만 표시, 시점/차례 전환 시 정보 제거. 커스텀 행마는 실제 벡터와 이동/포획 종류·점프 설정에서 계산. 기존 엔진·계정·보상·저장 변경 없음. 신수 20, 룬 14, March 27, 튜토리얼 9, 양쪽 UI 및 독립 페이지·화살표 회귀 통과.

### CHESS-20261220-DRAGON-PAGE.4 — 행마 화살표 표시 개선

- GPT, 2026-12-20 KST. 기존 회전 꺾쇠와 배경 대신 고정 배지에 CSS 도형 화살표를 정확한 행마 각도로 회전, 두 칸은 이중 화살표, 테두리 잘림 및 폰트 의존 제거. 모바일 크기 조정, 범례 일치, 캐시 갱신. 기존 규칙·저장 데이터 변경 없음. 앵무새/사자 및 8방향/2칸 각도 회귀 테스트와 기존 신수·룬 대전 UI/튜토리얼·신수 20개 규칙 테스트 통과.

### CHESS-20261220-DRAGON-PAGE.3 — 은신, 육상 대전, 실습 튜토리얼

- GPT, 완료(코드/자동검증), 2026-12-20 21:19:38 KST. 사용자 결정: 거북이와 겹친 아군은 상대에게 안 보이고 포획 면역, 공격 시 거북이만 잡히며 은신 기물이 남으므로 이동형 공격자는 출발 칸에 남고 차례 소모(호랑이/암살자 제자리 포획도 거북이만). 기존 동시 전체 포획 판정 대체. AI는 상대 은신 기물을 제외한 공개 보드에서 탐색하고 실제 합법 행동만 실행. 동일기기 2인은 현재 차례 시점, AI 대국은 사용자 시점. 상대 화면/기물수/접근성/도감 정보에 은신 기물 노출 방지. 육상 대전 3×4 전용, 사자 상하좌우 1칸·앵무새 대각선 1칸 모두 일반 이동/포획, 왕/거북이·진화·승패 규칙 유지. 오리지널 사자/앵무새 WebP 추가. 기존 대전과 별도 진행 상태 유지. 9단계 인터랙티브 튜토리얼: 왕·호랑이·앵무새·사자·은신/시점·은신 보호·진화·벽·승리, 실제 엔진 사용. 튜토리얼 진행은 세션 내 유지, 계정/토큰/저장 정의 원본 변경 없음.
- 변경: chess/beast-rules.js, beast-arena.js, beast-art.js, beast-tutorial.js, beast-rules.test.cjs, beast-arena.ui.test.cjs, beast-tutorial.test.cjs, beast-arena.css, dragon-arena.css, dragon-rune/{index.html,page.js,page.css,page.test.cjs,land-atlas.webp}, docs/WORK_STATUS.md. 검증 beast 20, tutorial 9 및 실습 모의 DOM, AI 은신 가시성, 이동 화살표, 두 UI, dragon 14, standalone, March 27 통과. 실제 iPhone/실계정 미검증; 공개 화면 점검 예정.

### CHESS-20261220-DRAGON-PAGE.2 — 사용자 정정: 호랑이 동시 포획 및 거북이 겹침

- GPT, 완료(코드/자동검증), 2026-12-20 17:55:38 KST. 사용자 명시 결정: 호랑이가 대각선 이동하면서 출발점 바로 앞 기물을 포획, 대각선 방향 왕 포획 금지; 거북이 칸을 아군 빈칸으로 취급하여 같은 칸에 실제로 겹침, 상대 공격 시 겹친 기물 모두 포획. 기존 꼬뿔소 면역 유지(꼬뿔소 포함 스택 포획 불가). 상하좌우/대각선 거리, 벽, 턴, 진화 유지. 이전 자동 추가 1칸 점프 제거. 스택의 윗 기물/밑 거북이 각각 독립 선택/이동, 거북이만 있는 칸에 보유 말 배치 허용, 다른 말이 이미 겹쳐 있으면 추가 일반 말 진입 금지. 여러 거북이끼리는 겹침 허용. 호랑이 포획 위치 미리 표시, 보드 기물수·반복 상태·AI 평가 스택 반영. 토큰/계정/커스텀 정의 저장 변경 없음.
- 변경: chess/beast-rules.js, beast-arena.js, beast-rules.test.cjs, beast-arena.ui.test.cjs, dragon-rune/{index.html,page.js,page.css}, docs/WORK_STATUS.md. 검증 beast 17 (호랑이 출발점/양팀, 왕, 스택 전체 포획·면역·분리·진화·배치·커스텀·AI), UI 통합 스택 선택 포함, dragon 14, movement arrows, 양 UI, standalone, March 27 통과. 실제 iPhone/실계정 미검증. 배포 후 공개 화면 점검.

### CHESS-20261220-DRAGON-PAGE.1 — 기물 행마법 표시

- GPT, 완료(코드/자동검증), 2026-12-20 17:46:02 KST. 사용자 요청: 드래곤 룬 전용 페이지의 기물 위에 이동 방향 화살표, 두 칸은 두 화살표. 엔진의 기존 정의에서 직접 생성하며 상대편 180° 회전, 이동만/이동·포획/특수 포획 구분, 정확히 2칸은 점선, 커스텀의 혼합 방향/거리 지원. 실제 가능한 행동 표시와 구분. 신수 대전/룬 대전 및 제작소 미리보기; 기존 그림, 룰·AI·계정·구매토큰·저장 데이터 변경 없음. 캐시 키 함께 변경.
- 변경: chess/movement-arrows.js, movement-arrows.test.cjs, beast-arena.js, dragon-arena.js, beast-arena.ui.test.cjs, dragon-arena.ui.test.cjs, dragon-arena.test.cjs, dragon-rune/{index.html,page.js,page.css}, docs/WORK_STATUS.md. 검증: movement-arrows (8종·양진영·특수·정확/최대 2칸·커스텀), beast 15, dragon 14, UI 2종, standalone, March 27 통과. 배포 후 공개 화면 확인. iPhone 실기기 및 실계정은 미검증.

### CHESS-20261220-DRAGON-PAGE — 드래곤 룬 전용 화면

- GPT, 완료(코드/자동검증), 2026-12-20 KST. 사용자 요청으로 체스웹 모달 중심 디자인 대신 /chess/dragon-rune/ 독립 페이지 추가. 신수 대전·룬 대전·기물 제작소 탭 전환 시 대국 유지, 체스웹에서 별도 탭으로 열기. 신수 기물 8종 오리지널 일러스트 WebP 아틀라스 및 반응형 보드/보유 기물/도감/진화 화면 디자인. 게스트 기본 대국 가능; 기존 계정 및 구매토큰 1개 해금/기물 데이터 유지. 기존 엔진·체스 Elo·보상·3월 이벤트 일정·저장 스키마 변경 없음.
- 자동검증: node chess/beast-rules.test.cjs (15), node chess/dragon-arena.test.cjs (14), node chess/march-event.test.cjs (27), node chess/beast-arena.ui.test.cjs, node chess/dragon-arena.ui.test.cjs, node chess/dragon-rune/page.test.cjs 및 모듈 구문 검사 통과. 실제 iPhone/실계정 토큰 차감은 미검증. 배포 및 공개 화면 확인 후 사용자 피드백.

### CHESS-20261220-BEAST — 사용자 설계 신수 대전

- GPT, 완료(코드/자동검증), 2026-12-20 16:53:31 KST. 드래곤 룬의 별도 기본 메뉴로 사용자 창작 기물 규칙 추가. 3×4 꼬뿔소·호랑이·왕·거북이, 4×4 건설자 추가. 꼬뿔소 포획 불가(모든 포획 종류), 상하좌우 1칸, 호랑이 대각선 1칸 이동만/정면 무료 포획(적·아군, 차례당 한 번), 왕 8방향 1칸 비포획/잡히면 패배/상대 끝줄 승리, 거북이 앞으로 1칸 포획 가능/아군 통과(1칸 기물도 한 마리 뛰어넘기, 겹침 불가), 적 끝줄에서 부엉이(대각선 최대2)·암살자(이동 불가, 자기 차례 시작에 각 암살자 인접 적 1개 포획 가능 시 선행 필수)·멧돼지(상하좌우 최대2) 선택. 포획 기물은 포획자 손으로, 빈칸 재배치가 차례 소모(거북이 적 끝줄 직접 배치 불가, 진화 기물 형태 유지, 왕 포획 시 즉시 승부). 자군 왕을 특수 포획 시 자기 패배. 건설자 상하좌우 1칸, 자신의 칸과 인접 칸 사이의 벽 설치가 차례 소모, 전 보드 합계 최대 4개(양 진영 공용), 양방향 이동/포획 차단 및 지속. 대각선은 두 L 경로 모두 차단되면 금지, 직선/대각선 2칸마다 경계 확인. 3회 반복 또는 160턴 무승부, 가능 행동 없음 패배. 이름 '신수 대전', 대칭 초기 배치와 미정 세부 규칙은 위 가정으로 구현.
- AI 3난이도 및 로컬 2인. 모달 내 기본 보드와 보유 기물, 진화 선택, 벽 시각 표시, 규칙 도감. 기존 드래곤 룬/제작소 별도 유지. 기존 tokenOwns 및 별도 계정별 저장 기물을 동일 토큰 해금으로 비왕 자리 양쪽 동일 편성 지원(추가 차감 없음), 대국에 편성 시 스냅샷. 비직선 커스텀 도약은 인접 벽 직접 횡단으로 간주하지 않음. 기존 토큰/계정/기물 저장·체스 Elo·보상·태권도 이벤트 변경 없음; 새 대국 진행은 페이지 새로고침 시 초기화.
- 변경: chess/index.html, dragon-arena.css(공용 모달 스코프 확장), beast-rules.js, beast-arena.js, beast-arena.css, beast-rules.test.cjs, beast-arena.ui.test.cjs, docs/WORK_STATUS.md. 15개 규칙 테스트 및 모의 DOM 통합 통과(두 크기, AI, 사용자 기물, 저장 보존, 진화 선택, 벽 합계4/양방향/재설치 금지); 기존 드래곤룬 14개+UI 및 March 27개 통과, JS/inline 모듈 문법 검사 통과. 실제 iPhone/로그인 공개 대국은 미검증. 재현 node chess/beast-rules.test.cjs; node chess/beast-arena.ui.test.cjs; node chess/dragon-arena.test.cjs; node chess/march-event.test.cjs. 다음: 공개 Pages 배포 및 실기기 대국 피드백.

### CHESS-20261220-DRAGON — 드래곤 룬 오리지널 보드게임 및 기물 제작소

- GPT, 완료(코드/자동검증), 2026-12-20 15:07:55 KST. 사용자 결정: 3×4/4×4 선택, AI 대국, 직접 이동 규칙 편집, 무료 업적 구매토큰 1개로 제작소 영구 해금 및 배포. 상용 작룡투와 원본 기물 복제 없이 독자적 이름·형상·기물·초기 배치·룬 에너지 승리 규칙 사용. 핵심석 점령/에너지 3개/이동 불가/무승부, AI 쉬움·보통·어려움 및 동일 기기 2인. 기존 체스의 별도 모달에 추가(기존 체스 게임/3월 시작 시각/보상 변경 없음). CSS·모듈은 독립, 필요할 때 로드.
- 제작소: 계정별 최대 24개, 이름·기호·색·5×5 상대방향 오프셋(이동 및 공격/이동 전용/공격 전용), 중간 기물 뛰어넘기, 양 진영 동일 편성. 현재 대국 스냅샷에는 저장 완료 후 편집 변경 미반영. 저장 키 jiho-dragon-designs-v1:<id>, rev 확인·손상/저장실패 시 기존 기물 유지; 기기간 자동 동기화/서버 인증 아님. 대국 진행 자체는 모달을 닫았다 열면 유지하나 페이지 재로드 시 초기화. 공식 체스 Elo/업적에는 미반영.
- 구매토큰 기존 무료 지갑에 dragon-studio 상품만 추가, 기존 상품·수량·키 유지. 알 수 없는 기존 entitlement 문자열 보존, 구버전 탭 필터로 신규 상품이 사라지는 경우 해당 사용 토큰이 남아 있을 때 복구하는 별도 영수증 jiho-dragon-studio-receipt-v1:<id>(보조 기록, 추가 토큰 지급 없음). 실제 결제·가격 변경·자동 차감 없음, 명시 확인 후 사용. 기존 로컬 지갑의 동시 탭 비원자적 저장 한계는 남음. 기존 index/scenario importmap에 지갑 캐시 키 추가.
- 변경: chess/index.html, scenario.html, purchase-tokens.js, dragon-rules.js, dragon-store.js, dragon-arena.js, dragon-arena.css, dragon-arena.test.cjs, dragon-arena.ui.test.cjs, docs/WORK_STATUS.md. 검증: 드래곤 룬 14건, 모의 DOM UI 통합(양 보드, AI, 토큰 1회, 커스텀 생성/편성, 계정 분리), 기존 March 27건, 모듈 문법 검사 통과. 기존 story-save-warning.test.cjs의 DOM fixture .after 미구현 실패는 이전 원본에서도 동일 확인(미수정). 로컬 Chromium 실행 파일 부재로 실제 모바일 렌더·실계정 토큰 사용 미검증. 재현: node chess/dragon-arena.test.cjs; node chess/dragon-arena.ui.test.cjs; node chess/march-event.test.cjs. 다음: Pages 배포 및 실제 공개 기본 대국 확인, 실사용 계정으로는 사용자 자신이 토큰 사용 여부를 결정.

### CHESS-20261220-MARCH-MATES — 태권도 품새 대체 메이트 판정

- GPT, 완료(코드/자동검증), 2026-12-20 14:40:51 KST. 파란띠 Qg7#/Qh2#, 빨간띠 Qc8#/Qd8#이 기존 등록 수순 비교로 거절되던 문제 수정. 흰띠 1수 메이트 동작 유지. 파란/빨간/검은띠는 각각 2/3/4수 이내 상대의 모든 합법 방어에 강제 체크메이트할 수 있는 수를 인정. 번들 chess-lib.js 엔진으로 생성한 125개 공격 차례 정답 테이블(약 6.6KB) 사용, 실제 수의 합법성/최종 체크메이트는 공개 엔진 API로 재확인. 기존 수순에서는 기존 방어를 유지, 대체 수순에서는 합법 방어를 선택. 노란띠 포크, 초록띠 절대 핀, 밤띠 퀸 희생 질식 메이트, 품띠 기존 depth20 훈련 수순 유지. 새 학년/격파, 기존 계정별 저장 키/스키마, 승급·토큰·스킨·Elo, 2027-03-01 00:00 KST 시작 및 04-01 종료 불변.
- 변경: chess/march-event.js, march-ui.js, march-mate-table.js(생성 데이터), march-mate-table.cjs(검증/재생성), march-event.test.cjs, index.html(캐시 키만), docs/WORK_STATUS.md. 27건 회귀 테스트 통과(기존 19 + 신규 8, 대체 정답·전체 도달 공격/방어·실패 수·승급/저장·모의 UI), 생성 테이블 125개 위치 검증 및 JS 문법 검사 통과. 실제 iPhone 로그인 및 3월 실시간 플레이 미검증. 테이블의 적용 범위는 현재 3개 KQK 문제이며 문제 변경 시 재생성 필요. 재현: node chess/march-event.test.cjs; node chess/march-mate-table.cjs (재생성 --write). 다음: Pages 배포 확인 후 기존 시작 조건 그대로 유지하고 3월 실제 플레이 확인.

### CHESS-20261219-MARCH — 태권도·새 학년 예약 이벤트 및 선택 이벤트 프로필

- GPT, 완료(코드/자동검증), 2026-12-19 10:04:00 KST. 2027-03-01 00:00~04-01 00:00 KST에만 이벤트 UI/대국/품새/격파 및 새 학년 참여 활성화(관리자 즉시 해금 우회 없음); 브라우저 시각 기반, 탭 복귀·1초 갱신. 8단계 흰/노란/초록/파란/밤/빨간/품/검은띠 및 기존 기획 Elo 250~3000, 기존 Stockfish 대국/권한 유지, 전술 품새·30초 격파·승급·이벤트 전용 토큰·띠 스킨·완료 배지. 2~4수 메이트·5수 훈련은 등록된 합법 수순, 5수 훈련은 Stockfish depth20 PV 기반. 새 학년은 자격자용 3개 체스 문제/배지. 이벤트 데이터는 별도 계정별 localStorage, 구매토큰/Elo/기존 이벤트/계정 형식 변경 없음.
- 사용자 선택: 생년월일 서버 수집 없이 기기에서만 계산. 기존 로그인 유지, 로그인 후 선택 입력(미입력 가능), 생년월일 원본은 즉시 입력 제거하고 저장·전송하지 않음. 2027-03-01 기준 만 18세 미만 boolean 및 일반적 서양 12별자리 이름만 계정별 로컬 보관, 삭제 기능. 5월 게임 콘텐츠 자체는 미정/미활성. 보안 인증이나 서버 시각은 아님. 기기 변경 시 로컬 프로필/3월 진행은 자동 동기화되지 않음.
- 변경: chess/index.html, battle.js, march-event.js, march-ui.js, march-event.test.cjs, docs/WORK_STATUS.md. 검증: 19건(밀리초 날짜 경계, UI 자동 오픈/잠금, 8단계 합법 수순·승급과 중복 방지, 실제 battle 함수 모의 Stockfish 연결·계정 변경, 나이 18세 경계·별자리·DOB 미저장 및 삭제, 저장실패), admin-live-rvc 17, coach-consistency 19, opening 496, rvc-reset 11, 모듈 문법·diff check 통과. 실제 로그인 아이폰 및 3월의 장시간 실제 대국 미검증. 재현 node chess/march-event.test.cjs. 다음: 공개판 현재 날짜에 3월 미표시 확인, 3월 실제 이벤트와 5월 별자리 기획 검증.

### CHESS-20261218-DEPTH20 — 깊이 20 완전 분석

- GPT, 완료(로컬 코드·자동 검증), 2026-12-18 16:58:00 KST. 사용자 요청으로 분석 깊이 20의 movetime 제한 제거(정확한 UCI `go depth 20`); 14~19 기존 850ms 상한, 낮은 깊이 기존 정책, 상대 봇/시나리오 엔진 별도 동작 보존. 진행 깊이 / 목표 깊이 표시, 미완료 점수 코치·RVC·캐시에 미반영, 예상치 못한 조기 종료 1회 재시도, 체크메이트·스테일메이트 등 종료 포지션 예외. 새 대국/먼 위치 이동 시 불필요한 장시간 검색 종료, 깊이 변경·이전 Worker 콜백 차단 유지. 데이터/계정/권한/이벤트 변경 없음.
- 변경: chess/index.html, chess/coach-consistency.test.cjs, docs/WORK_STATUS.md. 검증: coach-consistency 19건(신규 7), 기존 실제 Stockfish 19 Lite WASM 무제한 깊이 20 탐색 폭탄 오프닝 이후 6포지션 모두 실제 depth 20, 추천 5수 최선/참 좋은 수, opening 496, admin-live-rvc 17, scenario-terminal 24, rvc-reset 11, center-grunfeld 15, 문법·diff --check 통과. 실제 iPhone 장시간 검색·로그인 브라우저 미검증. 앱/브라우저 강제 종료 시 계속 분석할 수 없음. 다음: Pages 반영 후 실제 폰에서 깊이20 선택과 20/20 도달 확인. 재현 node chess/coach-consistency.test.cjs --engine.

### CHESS-20261218-COACH — 폭탄 오프닝 이후 코치/RVC 평가 일치

- GPT, 완료(코드·자동 검증), 2026-12-18 16:46:00 KST. 실제 배포 Stockfish 19 Lite WASM 로컬 CLI에서 Bomb Opening 16수 이후 기존 깊이 20/1100ms 검색이 깊이 15~19에서 종료되고, final bestmove와 마지막 exact PV가 불일치하며, 추천을 그대로 둔 Bd7이 60cp 손실로 불확실 판정되는 현상을 확인. 실수/블런더/강제메이트 오판 경로는 합법 포지션과 모의 평가로 재현. 완료된 exact PV의 추천·점수·깊이 일치 유지; exact 추천의 작은 독립 탐색 차이는 root 기준 0 손실, 큰 차이는 추천 일치·평가 보류(정확도 제외), 다른 나쁜 수의 평가 유지. 깊이20 시간 상한 3500ms, 실제/목표 깊이 및 시작/도착 칸 표시, 분기시 낡은 점수/작업 무효화. 기존 폭탄 아이템·획득·반칙패·계정·저장·권한 변경 없음.
- 변경: chess/index.html, analysis.js, rvc-coach.js, rvc-review.js, rvc-coach.test.cjs, winter-depth-reward.test.cjs, coach-consistency.test.cjs(신규). JS 캐시 키 함께 갱신.
- 검증: coach-consistency 신규 12건 + 실제 엔진 추천 5수 연속 최선/참 좋은 수(깊이 19~20), opening-regression 496, admin-live-rvc 17, scenario-terminal 24, rvc-reset 11, center-grunfeld 15, 문법 및 diff --check 통과. 기존 rvc-brilliant/coach/extra-grades의 설명 문자열, winter-depth-reward/eval-bar의 이전 버전 정적 기대값 불일치는 별도 기존 실패. 사용자의 실제 기보 및 로그인 UI 미확인. 다음: Pages 확인, 실제 사용자 기보에서 코치 추천 시작·도착칸과 RVC 결과 비교. 재현: node chess/coach-consistency.test.cjs --engine.

### CHESS-20261217-OPENINGS — 어스·센티니 표시 및 접근성

- GPT, 완료(코드/모의 UI 검증), 2026-12-17 22:14:30 KST. 기존 main의 정확한 합법 수순은 이미 인식(기존 444건 통과); 확인 전 사라고사/인디언 등의 확정명만 표시되던 상태와 시나리오 프리셋 누락, RVC의 오프닝 이름 미표시를 확인. 대국 북마크에 두 커스텀 오프닝의 일치하는 미완성 수순 후보와 남은 수를 5개 언어로 별도 표기, 확정명은 기존 규칙 유지. 후보 이탈/초기화 시 숨김. RVC 현재 기보 위치에 확정 오프닝 이름 표시. 시나리오 7개 프리셋(어스/드릴, 센티니/메인/코르츠/익스체인지/확장메인) 추가, 원본 정식/이벤트 오프닝 및 데이터·저장·과금 유지.
- 검증: opening-regression 496건(후보/5개 언어/정확 수순/전치/이탈/초기화 포함), admin-live-rvc 17건, scenario-terminal 24건(프리셋 실제 모의 UI 선택·불러오기 및 권한 유지), rvc-reset 11건, center-grunfeld 15건, 모듈 문법 통과. 사용자가 어느 화면/수순에서 미표시를 겪었는지는 확인되지 않았고 실제 로그인 브라우저 UI 및 Pages는 추가 확인 필요.
- 변경: chess/index.html, rvc-review.js, scenario-studio-core.js, scenario-studio.js, scenario-analysis.js, scenario.html 및 관련 테스트 3개. 다음: 배포 반영 후 어스 1.c3 e6 2.e3 d6, 센티니 1.d4 Nf6 2.e4 Nxe4로 실제 사용자 화면 확인. 재현 node chess/opening-regression.cjs; node chess/admin-live-rvc.test.cjs; node chess/scenario-terminal.test.cjs.

### NOVEL-20261216-03 — Writer’s Library 온라인 시험판

- GPT, 2026-12-16 15:28:14 KST. AppDeploy 온라인 앱 writer-s-library-pyuxqi 배포 ready, URL https://writer-s-library-pyuxqi.v2.appdeploy.ai/. 인증 및 서버 공개 글 목록/상세/작성자별 게시 조회/공개 취소 구현, 보호된 서버 라우트와 작성자 권한 검사, 공개 필명 및 개인정보 주의 안내. 로컬 초안은 공개 확인 전 서버 미전송. 기존 GitHub 개인 서재는 유지하며 새 온라인 서재 링크를 추가. 주소가 달라 기존 로컬 초안은 JSON 백업/가져오기 필요. 로그인 연결은 AppDeploy 계정 인증(신규 가입 포함), 자체 비밀번호 보관 없음. 이용약관/개인정보처리방침은 사용자 요청에 따라 시험판 먼저 배포, 정식 문서 아직 없음.
- AppDeploy 상태 ready, 초기 QA 스냅샷에서 프런트/네트워크/백엔드 오류 없음. 실제 계정 가입 및 서로 다른 두 계정으로 게시·읽기·취소 검증은 미수행. 기존 GitHub 루트 및 원고 변경 없음. 다음: 앱의 실제 로그인과 상호 독자 검증, 정식 법적 문서 및 신고/관리 절차 준비.

### CHESS-20261216-RVC — 새 대국 복습 버튼 초기화

- GPT, 완료(코드 및 자동검증), 2026-12-16 15:24:12 KST. 공개판 첫 접속은 hidden/disabled 정상 확인; 사용자 보고 영어 New game 경로의 정확한 브라우저 재현은 미확인. RVC 표시·클릭 동일 조건, 비활성 CSS 및 숨김 시 문구 제거, 새 대국/설정 초기화/봇전 시작에 이전 기보와 RVC 상태를 콜백보다 먼저 초기화. 종료 메타 등록 즉시 버튼 동기화, 다른 수순으로 분기 시 이전 결과와 예약 미리보기 무효화. 기존 관리자 진행 중 복습 권한, 체크메이트/기권/삼중 반복 및 저장 형식 유지.
- 변경: chess/index.html, chess/rvc-reset.test.cjs, chess/admin-live-rvc.test.cjs(기존 최신 미리보기 의존성 모의 fixture 보완), docs/WORK_STATUS.md. 신규 11건(5개 언어 포함), 관리자 17건, 오프닝 444건, 모듈 문법 검사 통과. 기존 rvc-brilliant/coach/extra-grades 테스트의 설명 문자열 기대값 불일치는 변경 전부터 존재하는 별도 이슈로 미수정. 브라우저 로그인/새 대국 실제 경로 및 Pages 반영은 별도 확인.
- 다음: Pages 새 버전 확인 후 영어 New game → 빈 기보에서 버튼 없음 → 실제 종료 후 복습 미리보기 → 다시 New game 확인. 재현: node chess/rvc-reset.test.cjs; node chess/admin-live-rvc.test.cjs; node chess/opening-regression.cjs.

### NOVEL-20261216-02 — 개인 집필 서재

- GPT, done(코드·저장 로직·main 반영), 2026-12-16 15:18:12 KST. 신규/수정 novels/index.html, library.css, seed.js, store.js, app.js, library.test.cjs. 개인 서재에 기존 1~3화 사본 및 귀신의 혼돈 빈 폴더, 폴더 생성·하위폴더·이름 변경·이동·빈 폴더 삭제, 글 작성/편집/자동저장·읽기·이동·삭제, 백업 JSON 다운로드·충돌 없는 별도 가져오기, 공개 원본 별도 읽기, 모바일/다크 대응.
- 저장: 기기/브라우저 localStorage, 공개 GitHub에는 새 개인 원고 미게시. 데이터 검증 후 기존 저장 유지, 손상 자료 덮어쓰기 금지, 오래된 편집 rev 거부 및 새 원고로 보존 경로, 저장 실패 표시. 동시 탭 완전한 트랜잭션이나 기기간 클라우드 동기화는 미지원. 브라우저 데이터 삭제 전 백업 권장.
- 검증: V8 실제 store 함수 저장/이동/중복/백업/오래된 rev/폴더 순환/불량 백업 검사 및 앱 파싱 통과. main 파일 6개 재조회 완전 일치, 기존 공개 원본 SHA 일치. Pages 실브라우저는 아직 구 디자인으로 표시(배포 반영 대기), UI 실제 집필 동작 미검증. 재현 node novels/library.test.cjs.
- 커밋: ad9ba22b0869e5b9743dc74865f3a164120fc7e9. 다음: Pages 새 제목 '작가의 서재' 확인 및 새 글 입력·저장·재열기 검증. 귀신의 혼돈 전문 확보 시 추가. 기존 포털 및 게임 변경 없음.

### NOVEL-20261216-01 — 소설 모음집

- GPT, 부분 완료(새 작품 게시, 기존 작품 원고 복원 대기), 2026-12-16 15:12:53 KST. 신규 novels/index.html, novels/style.css, novels/wheel/index.html. 죽음의 수레바퀴 1~3화 교정본 및 생년월일 2036-01-03 반영, 목차·화 이동·모바일 대응, 시스템/세계관 임의 추가 없음. 귀신의 혼돈 1~9화 집필 기록은 확인했으나 전문 미확보로 작품 카드만 표시(가짜 본문 없음).
- 검증: 세 파일 main에서 재조회하여 원본과 완전 일치, 각 화 목차 링크 및 문단 포함 검사, 날짜 확인. 실제 Pages 화면 미확인. 기존 루트 및 다른 게임 변경 없음.
- 커밋: b0f7e336e56c9bab6875633c833f4da172d9bf67. 다음: 귀신의 혼돈 교정본 전문 확보 시 novels/ghost/ 추가 및 목차 연결. 4화 이후는 novels/wheel/index.html에 화별 article 및 목차 링크 추가 후 재조회 검증.

### OPT-14 — 모바일 화면 및 조작 개선

- GPT, v0.0.14. 화면 고정/HP·ST·조이스틱·행동 오버레이, 가방 모달, 저장 중 이동 허용 및 아이템 변경 잠금 유지, 포인터 취소/캡처/회전 대응. 시드/저장 스키마/다른 게임 유지. controls.test.cjs, mobile-layout.test.cjs 추가 검사. 실제 기기 미검증.

### OPT-20261214-13 — 체스 콜라보 및 시드 세계

- GPT, v0.0.13, 2026-12-14 13:21 KST. 체스판 및 백/흑 기물 종류별 수집품 13종, 일반 채집으로 획득, 원자적 저장 유지. 기존 세계는 클래식 시드 0으로 보존, 꽃섬 추가. 신규 세계 시드별 섬 배치/자원 변화, 크리스탈 섬 10000블록 거리 유지, 철철섬 동굴 입구 연동, 약 30% 꽃섬. 지도에서 별도 IndexedDB 세계 열기. 100개 시드 504개 직접 검사 통과, 신규 seed.test.cjs 추가. 실제 브라우저 및 배포 별도 확인. 구버전 탭 닫고 업데이트. 다른 게임 변경 없음.

### OPT-20261213-12 — 저장 충돌 및 아이템 손실 보호

- GPT, v0.0.12, 2026-12-13 16:30:00 KST. IndexedDB 저장 트랜잭션에서 revision/원본 검사, 현재/직전 확인본 원자적 저장, 구버전 localStorage 1회 이관/원본 보존. 모든 인벤토리 변경 및 제련 완료 즉시 저장, 진행 중 입력·제련 잠금, 충돌/실패 시 마지막 확인본 복원·재로드 유도, 백업 내보내기. IndexedDB 미지원/손상 데이터는 초기화하지 않고 플레이 중단. 구버전 탭은 이관 전에 닫아야 함. 다른 게임 및 채굴/제련/월드 규칙 변경 없음. 재현 node opt-camping/save.test.cjs; 실제 브라우저 및 Pages는 별도 확인.

### OPT-20261212-11 — 금 곡괭이·동굴·자수정·다이아몬드

- GPT, v0.0.11, 2026-12-12 15:51:00 KST. 기존 미배포 v0.0.10 시설 회수 기능 포함. 금 곡괭이만 내구도 30, 교체/파손시 철 복귀, 일반 및 자수정 동굴 청크 계층/입출구/저장, 조각 채집과 완전한 자수정 채굴 구분, 작업대 5조각 합성/겉면 깨기, 복합용광로 제작·설치·회수·다이아몬드 제련. 동굴 광원, 수정 스프라이트, 지형 및 HUD 개선. 신규 56·수정 채굴 등급106 assertion 통과, 문법/DOM ID 검사, 실제 브라우저 미검증. 재현 node opt-camping/gem.test.cjs. 기존 저장 형식과 다른 게임 보존. 추가 회귀검사 및 Pages 상태는 후속 확인.

### OPT-20261211-09 — 철 채굴 등급 회귀 방지

- GPT, v0.0.9. v0.0.7의 철 채굴 제한 누락은 v0.0.8에서 수정됨을 최신 main에서 확인. 명시적 boolean 도구 등급 및 공통 실패 문구 함수로 정리, 쿨다운 전에 실패 안내 및 collect 내부 재검증. 구리 이상 철, 철 이상 금 유지. 실패 시 인벤토리·광석 고갈·제련·크리스탈 상태 변경 없음. 실제 JS 테스트 소스를 모의 require/assert 환경에서 실행하여 신규109+기존90=199 검사 통과. forge.js/world.js 및 저장키 변경 없음. 실제 브라우저/Pages 별도 확인. 재현 node opt-camping/mining-tier.test.cjs. 다른 게임 변경 없음.

### OPT-20261211-08 — 철·금 시대 및 설치 시설

- GPT, v0.0.8, 2026-12-11 17:18:00 KST. 철은 구리 이상, 금은 철 곡괭이만, 작업대 제작/설치→용광로 제작/설치, 주변 빈 육지 자동 배치·3.5블록 이용 범위, 가마솥/액체 금/바다 굳히기, 잠수복·수중 유한 금조각·2개 합성. 기존 휴대 용광로는 설치 전 아이템으로 이전, 진행 작업/좌표/기존 저장 유지. 32개 직접 로직 검사, 문법, DOM ID 연결, 5종 모의 Canvas 검사 통과. 실제 브라우저/Pages 별도 확인. 재현 node opt-camping/forge.test.cjs. 기존 다른 서비스 변경 없음. 다음: 실제 조작 및 시설 이동/회수 지원 검토.

### OPT-20261210-07 — 구리섬·텅빈섬·철철섬 발견 및 제련

- GPT, v0.0.7, 2026-12-10 KST. 신규 섬 좌표 (350,-1000), (700,-1000), (1050,-1000). 구리섬 구리/석탄만, 텅빈섬 무자원/주민 대화 및 지도 획득, 철철섬 생성/캐시 무효화/저장. 기존 라이털섬 철은 석탄으로 대체(보유 철 보존). 석탄1+구리2→주괴2, 철1+석탄1→철 주괴1, 나무 철 제련 금지, 이전 제련 작업 호환. 20개 순수 함수/연결 검사 통과, 실제 브라우저/Pages 별도 확인. 재현 node opt-camping/forge.test.cjs. 다른 서비스 변경 없음.

### OPT-20261210-06 — 석탄 채굴 및 선택 제련

- GPT, `done` (순수 함수/모의 Canvas/문법 검사), 2026-12-10 17:08:00 KST. v0.0.6. 기존 자원 위치 유지, 5개 섬 빈 칸에 석탄 추가, 곡괭이 필수/유한 자원/저장, 석탄 스프라이트, 나무 또는 석탄1+구리광석1→3초 제련. 공유 작업 1개, 기존 작업/저장 복원 유지. 21개 직접 검사 통과, 전 섬 기존 자원 위치 비교. 실제 브라우저 및 Pages 별도 확인. 재현 node opt-camping/forge.test.cjs. 다른 서비스 변경 없음.

### OPT-20261210-05 — 구리 제련 및 구리 곡괭이

- GPT, `done` (순수 함수/문법/연결 검사), 2026-12-10 15:49:00 KST. v0.0.5. 휴대용 용광로 돌8, 구리광석1+나무1→3초 후 구리주괴1, 진행 중 작업 저장/복원 및 중복 완료 방지, 구리주괴3+나무2→자동 장착 구리곡괭이. 광석 채굴 간격 돌850ms/구리350ms, 기존 광석 접근 제한 및 저장 유지. 32개 검사 통과. 실제 브라우저/Pages 별도 확인. 다음: node opt-camping/forge.test.cjs 및 실제 제련/재접속. 다른 서비스 변경 없음.

### OPT-20261210-04 — 4개 섬 바이옴·곡괭이·크리스탈 퍼즐

- GPT, `done` (순수 함수/모의 Canvas 및 문법 검사), 2026-12-10 15:49:00 KST. v0.0.4. 네 섬 지형 팔레트, 선인장/침엽수/광석/제단 그림, 곡괭이 나무3+돌2, 광석 영구 고갈/기존 자연자원 재생, 크리스탈 섬 임시 퍼즐 및 1회 보상. 기존 저장 키/좌표/항해 속도 보존. 45개 직접 검사 통과. 실제 브라우저 및 Pages 별도 확인. 코어 장착/메인캠프/전투 미구현. 재현 node opt-camping/mining.test.cjs 및 기존 world/controls/art 테스트. 다른 서비스 변경 없음.

### OPT-20261210-03 — 항해 속도·오리지널 스프라이트

- GPT, `done` (스프라이트 모의 Canvas 및 문법/연결 검증), 2026-12-10 15:49:00 KST. v0.0.3. 항해 속도 165→16블록/초, 직접 그린 캐시형 Canvas 이미지(4방향/걸음 애니메이션 플레이어, 텐트, 나무, 돌, 열매, 배), Y축 깊이 정렬. 기존 저장 키/좌표/청크/테마/조작 유지. 14개 검사 통과. 실제 브라우저 그림/모바일/Pages 반영 미확인. 다음: node opt-camping/art.test.cjs, 실제 플레이 확인. 기존 다른 서비스 변경 없음.

### OPT-20261210-02 — 시작 텐트·테마·원형 조이스틱

- GPT, `done` (핵심 로직 및 모의 포인터 이벤트 검증), 2026-12-10 14:48:00 KST. v0.0.2. 외딴섬 중앙 고정 텐트, 신규 시작은 텐트 앞, 기존 좌표/인벤토리 저장 유지. Dark/Light UI 테마 별도 저장, 원형 아날로그 조이스틱 및 키보드 병행, 멀티터치/취소/포커스 해제 처리. 20개 검사 통과. 실제 모바일 및 Pages 반영은 별도 확인. 변경 opt-camping/index.html, style.css, game.js, controls.js, controls.test.cjs, README.md. 재현 node opt-camping/controls.test.cjs 및 world.test.cjs. 다른 게임 및 메인 캠프/코어 변경 없음.

### OPT-20261210-01 — OPT Camping 청크 월드

- GPT, `done` (청크 엔진 직접 검증, 브라우저/Pages 확인 별도), 2026-12-10 14:48:00 KST. v0.0.1. 신규 opt-camping/에 HTML/CSS/world.js/game.js/world.test.cjs/README.md. 16×16 청크, 96 LRU, 고정 좌표 5섬과 원점 코어 임시 표시, 육지/항해 이동, 채집·배 제작·체력/스태미나·음식·지도·로컬 저장. 핵심 함수 21개 검사 통과; 실제 브라우저 및 모바일 미검증. 메인캠프/최종 코어 디자인/퍼즐/전투 피해/단검 회피/문명/희귀광석 미구현. 다음: node opt-camping/world.test.cjs 및 Pages /opt-camping/?v=001 실제 조작 확인. 기존 루트·다른 게임 변경 없음.

### ELEMENT-20261206-02 — 7~8장 완결

- GPT, 2026-12-06 12:00:14 KST. v1.1.0. 7~8장 17컷, 생성 WebP 9장, 두 원소 AND 목표 및 1초 그림자 구슬 방어 5회(재시도), 우주선/치료기/가상 빛의 봉인탄, 최종 봉인 및 엔딩 크레딧. 6장 완료 저장 이관, 기존 크레딧 유지, 완결 후 임시 승리 그림(사용자 최종 후보 선택 대기). 원소 1029종/조합 2160개 전체 도달성 검증. 방어 시간·상태 함수 직접 검사, 이미지 원본 체크섬 및 정적 연결 검사 통과. 실제 브라우저 및 Pages 미확인. 재현 node elements/chapter78.test.cjs. 최종 무기는 실제 제조가 아닌 마법 장비로, 자폭은 장치 붕괴 및 대피로 표현.

### ELEMENT-20261206-01 — CREL 1.0.0 정식판

- GPT, 2026-12-06 11:24:35 KST. v1.0.0. 기존 고정 조합 모두 유지 및 정확히 100개 추가(총 2,154개, 1,025종 도달성 검사), 비옥한 흙+비=식물, 비옥한 흙+안료=비료. 별도 science/ 모드(118 원소 주기율표, 기호/이름/번호 퀴즈, 12 화학식 조합 퍼즐, 학습 기록 별도 저장), 본편 링크 연결. 실제 함수 데이터/퀴즈/화학식 검사 통과. 과학 모드는 실험이 아닌 모형, 7장 미구현. 실기기/Pages 반영 미확인. 재현 node elements/science/science.test.cjs.

### ELEMENT-20261205-08 — 힌트 충전

- GPT, 2026-12-05 19:25:58 KST. v0.9.9. 최초 5개, 기기 현지 자정마다 2개 충전, 최대 5개. 힌트 버튼 및 Shift 공통 차감, 유효한 힌트 없으면 차감하지 않음. 별도 저장 키, Web Locks 지원 시 동시 차감 직렬화, 미지원 시 동기 read-before-write, 새로고침/게임 초기화/날짜 역행 대응. 순수 함수 및 모의 두 탭 동시 사용 테스트 통과. 실제 브라우저/Pages 미확인. 기존 조합/스토리 유지. 재현 node elements/hint-bank.test.cjs.

### ELEMENT-20261205-07 — 4장 도전 타이머 패치 배포

- GPT, 2026-12-05 19:17:33 KST. v0.9.8. 사용자 후속 배포 요청에 따라 이전 미배포 challenge-timer.patch를 main의 일치하는 원본 블록에 적용. 250ms 시계 갱신과 버튼 갱신 분리, 버튼 노드 유지, 시간 초과·재도전·타이머 epoch. 기존 로컬 Node 모의 fixture 12/12 재실행 통과, 원본 블록 일치 및 역패치 검사 통과. 수정 경로 elements/story-ui.js, index.html, README.md 및 작업현황. story-data.js/도감/저장 형식 변경 없음. 실제 모바일/Chromium 및 Pages 반영 미확인. 다음 확인: 두 도전에서 긴 터치·재도전·새로고침·5장 진입 실기기 검증.

### ELEMENT-20261205-06 — 다중 탭 저장 및 설정 포커스 수정

- GPT, 2026-12-05 12:50:39 KST. v0.9.7. 저장 델타 병합(도감/기록/시도/AI/설정), Web Locks 지원 시 직렬화, 미지원 시 read-before-write, storage/focus 동기화, 초기화 epoch. 설정 Tab/Shift+Tab 순환 및 포커스 복귀. 모의 stale-tab 및 focus 검증 통과, 실제 두 Chrome 탭 테스트/Pages 미확인. 별도 스토리 동시 진행은 동기화하지 않음. 재현 node elements/multitab.test.cjs.

### ELEMENT-20261205-05 — 6장 공유 문구

- GPT, 2026-12-05 12:30:33 KST. v0.9.6. 6장 마지막 컷 ‘여러분의 공유가 필요합니다!’, 공유 모달 및 자유 조합 복귀. 공유 선택 사항, 기기 공유/복사/주소 대체 경로. 기존 6장 완료 저장도 1회 안내, 닫기 기억. 공유 함수 모의 검사 및 연결 정적 검사 통과. 실제 브라우저/Pages 미확인. 7장 미구현, 그림/효과음/조합 유지. 재현 node elements/chapter6-share.test.cjs.

### ELEMENT-20261205-04 — 4~6장 그림체 통일

- GPT, 2026-12-05 12:14:52 KST. v0.9.5. 기존 크렐 꼬마 마법사·고글 모자·보라 망토·원소 친구들 그림체로 4장 6개, 5~6장 7개 WebP 적용. 총 25컷 및 4장 도전/엔딩 모달 이미지 교체. 원본 변환 후 체크섬 검증 및 이미지 경로 정적 검사 통과. 초기 장면, 도감·저장·29종 효과음 유지. 실제 Pages 반영/브라우저 미확인. 다음 확인: node elements/story-art.test.cjs 및 공개판 로딩.

### ELEMENT-20261205-03 — 5·6장 생성 이미지 실제 적용

- GPT, 2026-12-05 12:01:48 KST. v0.9.4. 앞서 생성한 7개 그림 WebP 변환 및 Git blob 업로드(길이/체크섬 일치), 5·6장 15컷 모두 연결. 4장 SVG 및 0~3장 WebP 유지. 이미지 경로 분기 테스트/정적 검증, 재현 node elements/story-art.test.cjs. 실제 Pages 반영/브라우저 로딩 미확인. 기존 29종 효과음 및 스토리·도감·저장 변경 없음.

### ELEMENT-20261205-02 — 스토리 효과음 확장

- GPT, 2026-12-05 11:43:55 KST. CREL v0.9.3. 52컷 중 50컷, 장면별 29종 효과음(바람/새/책/발걸음/금속/마법/기계/그레이더스 등), 실제 룬 선택 효과음 추가. 공통 컷 전환음 없음. 엔딩 안내 무음. 볼륨 완화, 음소거·중단 처리 유지, 수동 컷에서도 재생. 실제 함수 모의 Web Audio 검사 통과. 실제 스피커 청취 및 Pages 반영 미확인. 기존 저장·조합·그림 변경 없음. 검증 node elements/story-sound.test.cjs.

### ELEMENT-20261205-01 — 필수 제작법 UI 제거

- GPT, 2026-12-05 11:25:19 KST. v0.9.2. 사용자 정정 요청으로 필수 제작법 버튼·모달·스크립트 연결 및 전용 CSS 제거, 기존 스토리 목표 위치 복원. 87개 제작법은 채팅으로 안내. guide.js/test는 비활성 참조 데이터로 보존. HTML/JS 연결 제거 정적 검사 통과. 기존 도감·저장·스토리·이미지는 변경 없음. 실제 Pages 반영 및 브라우저 확인 전. 5~6장 생성 이미지 교체는 별도 작업.

### ELEMENT-20261204-16 — 필수 제작법 도감

- GPT, 2026-12-04 23:30:43 KST. v0.9.1. 연구소 내 필수 제작법 버튼, 87개 고정 조합 표, 86종 발견 현황, LEVEL 1~6 및 스토리 BONUS, 분류/미발견 필터. 실제 도감 데이터 일치·4원소부터 전 목표 도달성 검사 통과. 기존 저장 및 조합/스토리 보존. 실제 브라우저/Pages 확인 전. 5~6장 생성 이미지 교체는 별도 작업.

### ELEMENT-20261204-15 — 5·6장 등록

- GPT, 2026-12-04 23:16:55 KST. v0.9.0. 4장 이후 재건 설정, 5장 실종 및 왕의 명령, 의학 기술, 6장 네트워크 발견 및 가상 룬 연결, 그레이더스 정체, 마법 수호군 AND 타이타늄. 핵군사는 가상 수호군으로 변경. 신규 998종/2054개 전체 도달성 검사 통과. SVG 임시 장면 7개. 상태 전이 회귀 테스트 추가, 실제 브라우저/Pages 미확인. 기존 데이터 보존.

### ELEMENT-20261204-14 — 4장 플레이 등록

- GPT, 2026-12-04 23:06:30 KST. v0.8.0: 3장 완료 후 4장 자동 진입(기존 완료 저장 이관), 5~6분 원자력 발전 에너지 조합, 30초 가상 마법 봉인 퍼즐, 터치 작동, 왕국 멸망 엔딩·공유 및 5장 예고. 별도 재료와 재도전, 실제 시간 저장, 원자력 보상 도감 반영. 실제 무기 조합 대신 마법 봉인으로 변경. 4장 전용 임시 SVG 컷 5개. 상태 및 타이머 직접 검사 통과; 실제 브라우저/Pages 미확인. 기존 995종/2045개, 체스·포털 보존.

### ELEMENT-20261204-13 — 키보드 단축키

- GPT, 2026-12-04 22:39:23 KST. CREL v0.7.2. 1 비우기, 2 결과 재사용, 0 설정 열기, Shift 단독 키 해제 시 힌트. 검색/입력/IME 및 모달·키 조합·반복·비활성 버튼 차단. 기존 버튼 클릭 처리 재사용, 데스크톱 키 표시, 모바일 배치/저장/원소 변경 없음. 모의 이벤트 검사 통과. 실제 브라우저 및 Pages 반영은 미확인.

### ELEMENT-20261204-12 — 사건 중심 효과음 수정

- GPT, 2026-12-04 22:36:53 KST. CREL v0.7.1. 컷 전환 공통 멜로디 제거, 그레이더스 등장·예고에 저음 충격음 3회와 잔향, 침입/방어/플라즈마 사건에만 별도 소리. 카운터는 실제 터치에 발사음. 대화/일반 컷 무음. 정지·건너뛰기·음소거·백그라운드 소리 중단. 모의 Web Audio 테스트 통과, 실제 스피커/모바일 및 Pages 확인 전. 원소/스토리 저장 변경 없음.

### ELEMENT-20261204-11 — 1200+ 조합과 생성 품질

- GPT, `done` (데이터·합성 로직 검사; 실기기/Pages 미확인), 2026-12-04 22:22:23 KST. CREL v0.7.0. 995종 / 2045개 고정 조합, 기존 722개 유지, 회색+무지개 팔레트, 과학+에너지 원자력(게임 속 추상 발전 원소), 무한모드 의미 기반 창작 개선. 부자연스러운 조합 실패 허용, 새 생성 결과 이름/아이콘/분류 보존, 기존 AI 생성 ID 및 고정 조합 우선 복원. 데이터 전체 도달성·조합 충돌·기존 조합 보존 및 의미 생성/저장/복원/고정 우선 직접 검사 통과. 기존 스토리 0~3장 및 그림 유지, 4장 제한시간/엔딩 미구현. Pages 및 모바일 실기기 미확인. 기존 체스/포털 변경 없음.

### ELEMENT-20261204-10 — 실물 만화와 자동 재생

- GPT, 2026-12-04 21:44:44 KST. v0.6.1. 생성 이미지 19개 WebP (크레딧 1 + 만화 18컷) 실제 Git blob 전송, 원본 인코딩 길이/FNV 체크섬 검증. 컷별 4.2~6.5초, 장면별 Web Audio 효과음, 일시정지/재생/음소거/다음/건너뛰기, 목표에서 정지, 백그라운드 일시정지. 기존 스토리/도감 저장 유지. 모의 DOM 자동재생·목표 정지·재생·음소거·수동 전환 검증 통과. 실제 iPhone Safari/Pages/오디오 청취 미확인. 다른 서비스 변경 없음.

### ELEMENT-20261204-09 — 크렐 프롤로그~3장

- GPT, 2026-12-04 20:22:51 KST. v0.6.0 스토리 데이터·상태·UI 분리. 시작 크레딧, 만화형 컷, 인간→마법사→아이디어→전기→회로 모듈→레이저→표적 3회→혁명 AND 문명. 기존 발견 자동 인정, 별도 진행 저장 및 재생, 초기화 연동. 임시 이모지/CSS 그림 사용(선택 이미지 전송 제한 미해결). 원소 554종/조합 722개, 전체 도달성·스토리 상태 전이 직접 검사 통과. 실제 브라우저/Pages/터치 미확인. 기존 포털·체스 변경 없음.

### ELEMENT-20261204-08 — 기본 조합 확장

- GPT, 2026-12-04 17:08:38 KST. 사용자 지정 5개 조합(불+불, 에너지+불/식물/동물, 생명+동물) 반영. 기본 원소 549종, 고정 조합 712개. 충돌하지 않는 추가 조합 및 신규 원소 62종. 변경된 빛/인간 기록 및 기존 AI 원소 복원 처리. 전체 원소 도달성, ID/조합 충돌 및 필수 조합 정적 검사 통과. 엔진/합성 회귀 테스트 추가, 실제 Node 실행과 Pages/Safari 미확인. 캐시 v050, 기존 저장 키 유지. 크레딧 미적용 유지.

### ELEMENT-20261204-07 — 새 조합 선택 동선 수정

- GPT, 구현 완료, 2026-12-04 16:57:07 KST. 두 칸이 찬 상태에서 도감/즐겨찾기 탭하면 새 조합 시작. 빈 칸 채우기 및 명시적 드래그 대상 유지. 회귀 테스트 추가. CREL 제목 유지, v0.4.2 및 JS 캐시 v042. 사용자의 v0.4.0 크롬 확인: 늪·안개, 무료 모의 구매, 생성 원소 복원, 라이트 테마·즐겨찾기 유지 정상. 공개판 이전 제목 원인은 미확정. 신규 테스트 실행 및 Pages/Safari 확인은 별도 필요.

### ELEMENT-20261204-06 — CREL 공식 이름

- GPT, 상태: `done` (HTML 문구 검증, Pages 미확인), 2026-12-04 16:30:11 KST. 사용자 지정 이름 CREL (크렐): Craft Elementals World. 홈페이지 제목·상단·README 반영, v0.4.1. 기존 /elements/ 주소 및 저장 키, 게임 로직 유지.

### ELEMENT-20261204-05 — 무료 원소 생성 및 테마

- GPT, 상태: `done` (핵심 생성 로직 검증; 실제 브라우저 UI/Pages 미검증). 완료: 2026-12-04 16:25:41 KST.
- v0.4.0: Dark/Light, 설정 모달, 무료 모의 구매 및 무한 모드 토글. 외부 API/결제 없음. 규칙 기반 절차적 생성, 기존 조합 우선, 재귀 조합·저장 복원, 기본 도감 487종과 별도 AI 개수. 설정 유지, 초기화는 생성 기록 삭제. 브라우저 저장 용량 한계 있음.
- 변경: elements/index.html, style.css, game.js, synthesis.js, synthesis.test.cjs, README.md. 생성 로직 테스트 통과(기본 조합 우선, OFF, 잠긴 원소, 역순, 재귀, 저장 복원, 초기화). 기존 UI 회귀 및 실제 Safari 미실행. 커밋 577a74f6f90f8e78395c97690675bae5f70f7e2e. 다음: /elements/?v=040 접속·모의 구매·테마·저장 재접속 확인.

### ELEMENT-20261204-04 — 즐겨찾기와 모바일 조합 동선

- GPT, 상태: `done` (코드·모의 DOM·대표 Chromium 레이아웃 검증, 운영 Pages 및 iPhone Safari 미확인), 완료: 2026-12-04 16:14:29 KST.
- 사용자 요구: 세로 스크롤 왕복 제거. 조합 슬롯 바로 위 항상 표시하는 즐겨찾기(별도 열기 버튼 없음), 기본 불·물·흙·공기, 도감 ☆/★로 추가·해제, 직접 선택/드래그, 기본순/최근 발견순/이름순/즐겨찾기 먼저. 기존 저장 키에 즐겨찾기·정렬 함께 저장, 구버전 저장 이관, 잠긴 원소 등록 방지. 모바일 세로 화면(760px 이하·높이 500px 이상) 연구소 sticky, 선택시 카드 DOM 재구성하지 않음. 기존 원소 487종/조합 504개와 엔진 그대로.
- 검증: 실제 새 코드의 mock DOM 및 순수 환경에서 즐겨찾기 기본값·빈값·중복/잘못된값 필터·정렬·등록/해제·즐겨찾기 및 도감 선택·조합·저장/재접속·초기화 취소/확정 통과. Chromium 대표 fixture(동일한 주요 레이아웃 규칙, 40개 즐겨찾기/487개 카드)에서 320×568, 375×667, 390×844, 402×874, 430×932 세로 화면 2000px 스크롤 시 연구소와 조합 버튼 화면 내 유지, 문서 가로 넘침 없음. 실제 공개 페이지 직접 접속은 도구 접근 제한으로 확인 불가; 실제 iPhone 터치 검증 미실행.
- 변경: `elements/index.html`, `style.css`, `game.js`, `preferences.js`, `preferences.test.cjs`, `README.md`. 캐시 v030. main 커밋 `4a9601889c2dfa5f16f2adfe2aa30bef454dce60`. 다음: `/elements/?v=030`에서 Safari 세로·즐겨찾기 터치·도감 스크롤 확인. 재현 `node elements/preferences.test.cjs`. 기존 포털·체스 변경 없음.

### ELEMENT-20261204-03 — 아이폰 세로 화면 너비 보정

- GPT, 상태: `done` (CSS 구현·Chromium 모의 레이아웃 검증, 실제 iPhone Safari 및 Pages 미확인), 완료: 2026-12-04 16:01:28 KST.
- 모바일 너비 760px 이하 컨테이너 최소 너비·그리드·safe-area 보정, 세로 480px 이하 여백/카드/헤더 압축, 360~480px 원소 4열·359px 이하 3열, 검색창 16px 및 주요 버튼 44px 이상. PC 기존 CSS·게임 로직·487종 원소 및 저장 키 유지.
- 검증: 기존 CSS와 동일 DOM 구조의 로컬 fixture에 487개 샘플 카드·긴 이름·기록 12개를 표시한 Chromium Playwright 검사, 320/359/360/375/390/402/414/430/440/480/760/1024/1280px에서 문서 scrollWidth=viewport 및 검사한 요소 이탈 0. 실제 브라우저 게임 전체 상호작용 및 iPhone Safari는 미검증. 파일 URL이 차단되어 fixture HTML을 직접 로드해 검증함.
- 변경 `elements/style.css`, `elements/index.html` CSS 캐시 v021, 화면 버전 v0.2.1. 다음: 공개 `/elements/?v=021`에서 iPhone 세로·검색창·카드 선택 검증. 기존 포털·체스 변경 없음.

### ELEMENT-20261204-02 — 원소 도감 확장

- GPT, 상태: `done` (구현·핵심 로직 검증, Pages 실기기 미확인), 완료: 2026-12-04 13:12:58 KST.
- 사용자 지정 8개 조합 전부 적용. 원소 70→487종, 조합 75→504개, 분류 5→9개, 탐험가 등급 확장. 구름+물은 비로 변경; 얼음은 물+추위 및 눈+눈. 구버전 얼음 발견 및 기록 보존, 전체 기존 ID·저장 키 유지, 기록 한도 500.
- 변경: `elements/catalog.js` 신규(데이터 분리), `elements/elements.js`, `elements/game.js`, `elements/index.html`, `elements/engine.test.cjs`, `elements/README.md`. 캐시 v020. 기존 포털·체스 변경 없음.
- 검증: 실제 작성한 데이터/엔진 함수에서 중복 조합 충돌 검사, 사용자 8개 순서/역순 조합, 487종 전체 도달, 잠긴 원소·반복·실패, 저장 왕복 및 구버전 얼음 기록 보존 통과. main 커밋 `2e4269be972609c9c22fa10f759c196d2873e4f8`. 실제 브라우저/모바일 확인 미실행.
- 다음: 공개 `/elements/?v=020` 반영 및 모바일 확인. 재현 `node elements/engine.test.cjs`, `node --check elements/game.js`, `node --check elements/catalog.js`.

### ELEMENT-20261203-01 — 원소 조합 게임 MVP

- 담당: GPT, 상태: `done` (구현·핵심 로직 검증, Pages 및 모바일 실기기 미확인), 완료: 2026-12-03 21:40:55 KST.
- 사용자 요청: Doodle God 유형의 독립 웹 게임 GitHub Pages 공개. 임시 제목 ELEMENT ATLAS v0.1.0. 기본 4종 포함 원소 70종, 중복 없는 조합 75개, 힌트·도감·검색·분류·발견 기록·자동 로컬 저장. 게임 규칙과 과학 원리 구분 안내. 게임 전용 로컬 저장 키 `element-atlas:save:v1`.
- 변경: `elements/index.html`, `style.css`, `elements.js`, `game.js`, `engine.test.cjs`, `README.md` 및 이 인계 항목. 루트·체스·하자·아카이브의 기능 및 자료 변경 없음.
- 검증: 실제 작성한 핵심 데이터/엔진 함수 실행으로 4종 시작·조합 역순·같은 원소·미발견·기발견·실패·잠긴 원소 거부·70종 전체 도달·저장 왕복·잘못된 저장값 필터 통과. 브라우저 렌더링/터치/드래그/라이브 Pages 미확인. GitHub main 게임 커밋 `35a2fd73a163190a1628ea8b42577969d67124f5`.
- 다음: 공개 https://sandleapt.github.io/elements/ 접속 확인 및 모바일 화면·실제 조작 점검. 재현 `node elements/engine.test.cjs`, `node --check elements/game.js`, `python -m http.server 8000` 후 `/elements/`에서 조합·재접속 확인. Archive Roadmap 변경 없음.

### MINUTES-20261010-02 — 작성자 새 회의 등록
- 사용자 후속 결정: 주희님 작성자 키에 새 회의 등록 허용. 기존 회의 삭제·발행·설정/명단 수정은 관리자 전용 유지.
- Codex, 구현·자동검증 완료 / 운영 미적용, 2026-10-10 23:43:50 KST. 기준 회의의 기수/명단을 서버에서 이어받고 날짜·정기/임시·시간·장소를 입력해 새 미발행 회의를 생성. 등록도 별도 백업. 재시도 중복·기존 회의 덮어쓰기 방지. 안건 화면 등록 폼 및 상단 새 회의록 흐름, 양쪽 v462 예정 캐시.
- 검증: minutes 5종·포털 권한·JS/GAS/HTML 문법·diff 통과. 실제 회의 생성/수정/발행 없음. 배포·브라우저 왕복 미검증.
- 공개 업로드 자동 승인 거절 및 Apps Script 배포 연결 부재는 앞 단계와 같음. 재시도/우회/PR 없음. 다음: 게시 승인 후 서버 진본 대조·배포→합성 회의 왕복→양쪽 Pages v462 반영. 상세: minutes docs/WRITER_BACKUP.md 및 docs/WORK_STATUS.md.

### MINUTES-20261010-01 — 작성자 변경 자동 백업
- Codex, 구현·자동검증 완료 / 운영 배포·공개 업로드 대기. 체크포인트 2026-10-10 23:35:21 KST.
- 사용자 결정: 관리자 비밀번호 작업은 제외하고, 주희님 작성자 비밀번호로 안건 수정·추가·삭제를 저장할 때 별도 보관. 회의 자체 신규등록·삭제 권한은 확대하지 않는다.
- 구현은 로컬 작업 폴더 `sandle-minutes-writer-backup`: writer.gs의 저장 전 전체 원본·변경 예정 JSON 백업 및 재조회 검증, publication.gs의 관리자 전용 이력 조회, tests/publication.test.js 및 DATA/PLAN/WRITER_BACKUP/CHANGELOG/WORK_STATUS 문서.
- 검증: tests/*.test.js 5종, GAS 문법, diff 검사 통과. 수정·추가·삭제 백업, 관리자 제외, 백업 실패 시 원본 불변, 이력 비공개, 발행본 보존 fixture. 사용자 실제 회의 내용 변경 없음.
- 운영 제한: Apps Script 배포 가능한 연결 없음. GitHub 새 브랜치 생성 후 create_tree 자동 승인 검토가 공개 코드·운영정보 게시 승인이 불명확하다는 이유로 거절. PR 없음·원격 코드 변경 없음·우회 없음. 서버 적용 완료로 보고하지 말 것.
- 다음: 공개 게시 승인 후 검증된 변경안을 업로드하고, 기존 메인 GAS의 writer/publication 진본 대조→새 버전으로 기존 배포 갱신→관리자 이력 API 확인→합성 회의 왕복 검증. 세부 절차는 minutes docs/WRITER_BACKUP.md. 로컬 재현: `for f in tests/*.test.js; do node "$f" || exit 1; done`.

### MINUTES-20260930-06 — 안건 작성자 권한
- GPT, 구현·자동검증 완료 / 비밀번호 활성화 대기, 2026-09-30 07:59:08 KST. 일반 방문자 범위 + 안건·발언 입력만 허용하는 writer 역할. WRITER_KEY는 서버 속성에서 관리하며 공개 소스에 값 기록 금지.
- 변경 파일: minutes의 agenda-writer.js(신규), core.js/cloud.js/index.html, GAS writer.gs(신규)/main-backend.gs/publication.gs, 관련 tests·DATA/PLAN/CHANGELOG. 포털 index.html/portal/access.js 및 관리비 access.js/index.html/권한 tests. 공통 v460.
- 서버 전용 authorList/authorGet/saveAgendas, 안건 화면의 회의 선택·저장. 편집자가 만든 발행관리 대상 회의만 수정. 기존 회의설정·명단·발행·회의 삭제는 편집자 전용 유지. 서버 원본에 agendas만 병합하고 date/name/meeting/rosters/source 보존. revision 충돌 검사. 이전 즉시공개 자료는 작성자 수정에서 제외. 신규 회의는 편집자가 먼저 등록해야 한다.
- 검증: minutes tests/*.test.js 전부, 포털·관리비 권한행렬(writer 포함), JS 문법/diff 통과. 합성 자료로 작성자 저장·금지 API·날짜/원문 보존·발행본 불변·동시수정·권한 종료 응답 폐기 검증. 실제 회의 내용 변경/시험 발행 없음.
- minutes 원격 b909bd23385d946e1b13aa30c959b6a3f1e83874 Pages 성공. GAS 원본 검사 후 기존 2줄만 수정하고 writer.gs 추가, 기존 운영 URL을 버전9로 배포. 보조 활성 URL도 같은 버전9 배포 완료.
- 남은 단계: 브라우저 보안 규칙상 새 인증정보 입력/저장은 사용자 직접 조작 필요. 메인 프로젝트 설정→스크립트 속성에 WRITER_KEY 추가 후 지정 비밀번호 입력/저장. 비공개 저장소에는 추가하지 않는다. 키 등록 전 writer 로그인 불가이며, 실제 writer 로그인·저장 왕복은 아직 미검증. 기존 ADMIN_KEY/VIEW_KEY는 변경하지 말 것.
- 재현: minutes에서 `for f in tests/*.test.js; do node "$f"; done`; site에서 `node portal/tests/access.test.js` 및 `node fees/tests/access.test.js`. 다음: 두 GAS URL v9 확인, 포털 Pages 성공/공개 화면 확인, 사용자에게 비밀번호 등록 단계만 인계.
- v460 양쪽 Pages 성공 및 두 GAS 주소 v9 확인 완료. 공개 브라우저에서 권한 스크립트 캐시 혼재가 관찰되어 v461로 모든 관련 캐시 키 통일, 포털 작성자 메뉴 조건도 명시적으로 보강. 서버 차단에는 영향 없음. v461 배포 확인 후 WRITER_KEY 사용자 입력 단계 인계.
- v461 양쪽 Pages 성공: minutes a91157d5d1e13ef339d038018e16928fabacfb1c, 포털 4cc41a9aabe19edd24b0931563afb5fcf414c835. 실제 공개 포털 v461에서 안건·회의설정·명단 메뉴 숨김 확인. 메인 GAS 프로젝트 설정의 스크립트 속성 위치까지 준비, 비밀값은 조회하지 않음. 남은 작업은 사용자 WRITER_KEY 입력·저장 및 실제 작성자 로그인/저장 왕복 확인.

### MINUTES-20260930-05 — 발행 전 공개 차단

- GPT, done(구현·배포 및 서버 실자료 검사, 브라우저 발행 왕복은 미검증), 2026-09-30 05:56:33 KST. 사용자 승인: 이번 9월 정기회의부터 적용, 과거 공개 유지, 편집자는 전체 열람.
- 수정 범위: minutes GAS 백엔드/발행 모듈/cloud/core/정적 빌드/검증; 포털 캐시와 인계 문서.
- 실제 Apps Script 편집기 접근 복구. 프로젝트 ID (관리자 로컬 배포 기록 참조). 원래 Code.gs 9948자/254줄/검사합52826642 일치. 진입점 2곳만 변경하고 publication.gs 추가(5786자/117줄/검사합4853880 일치). 운영 URL 버전8 배포 완료(2026-09-30 05:48:09 KST 확인). 또 다른 활성 v1 주소도 v8로 갱신 중.
- 두 활성 URL 모두 GAS 버전8로 갱신 완료. 진본 Code.gs는 기존 사본과 진입점 이름 2개 외 일치(9960자/검사합52827836). 발행 대상 실제 자료는 수정·발행하지 않았다.
- 로컬 전체 tests/*.test.js 및 문법·diff 검사 통과. 과거 정적 사본에 9월 입대의 정기 작성본이 없는 것 확인. v458 공개 화면 로드 및 과거 회의록 정적 폴백 확인. v459에서 권한 종료 중 도착한 작성본 응답 폐기, 모바일 목록 줄바꿈 보강.
- 실제 서버 `publicationDiagnostics` 읽기 전용 실행 결과: 전체241/공개240(시스템 레코드 포함), 관리대상1/미발행1, unpublishedHidden=true, legacyUnchanged=true. 이번 9월 입대의 작성본임을 관리 화면에서 확인. 진단 함수는 편집기에만 추가했고 웹 배포 v8에는 포함하지 않음(업무 로직은 동일).
- 한계: 이 실행 환경의 Google 웹앱 응답 지연/브라우저 오류로 실제 HTTP 및 수정 비밀번호 로그인→발행→공개 열람 왕복은 미검증. 발행 성공/재시도/충돌/날짜 보존/공개 스냅샷 분리는 fixture로 검증. 다음: 연결 정상 환경에서 합성 테스트 자료로 브라우저 왕복 점검. 사용자 실자료를 시험 발행하지 말 것.
- 추가 확인: GitHub Actions refresh-data #36629080435 성공. 새 publicationVersion 검사를 통과해 운영 HTTP 공개 목록과 시스템 조회 성공 확인. 자동 백업 커밋 `2f0dbdc`의 system-backup.json을 보존해 후속 코드 배포에 포함. 남은 미검증은 이 브라우저에서의 수정 로그인·발행 클릭 왕복 및 모바일 실기기 동작.
- 재현: minutes에서 `for f in tests/*.test.js; do node "$f"; done`, `node --check assets/js/app/cloud.js`, `git diff --check`. 운영 서버에서는 publicationDiagnostics 실행(읽기 전용). 주요 커밋 `06ec03f` + 후속 발행 마무리 커밋. 포털·회의록 v459.
- 설계: 작성본과 발행본 분리. 공개 GET은 마지막 발행본만 반환, 수정 키 POST로 전체 작성본 조회. 발행 시 서버 updatedAt 일치 확인. 원본 날짜 보존. 실자료 대신 합성 fixture로 발행 테스트.

마지막 갱신: 2026-09-30 03:57:19 KST

### MINUTES-20260930-04 — 정기회의 표기

- GPT, done(구현·검증), 2026-09-30 04:52:35 KST. buildMeetingName이 정기/임시를 모두 표기. 표지·안건 머리말·출력에 동일 적용. 과거 클라우드 레코드 일괄 변경 없음.
- 변경: minutes core.js/index.html/CHANGELOG.md; 포털 index.html iframe 캐시 v457와 이 문서. 회의록 v450.
- 검증: 보고·의결 회귀, 정기/임시 및 입대의/임차 회의명 확인, JS 문법/diff 검사. 다음: 공개 배포 확인.

### MINUTES-20260930-03 — 의결사항·근거규정 출력 여백

- GPT, done(구현·자동검증), 2026-09-30 04:39:54 KST. 출력 상자의 의결사항 최소 높이 22mm, 근거규정 최소 높이 28mm 제거. 근거 상자에 basis-box 클래스 부여. 내용 높이와 기존 안쪽 여백만 사용.
- 변경: minutes core.js/app.css/index.html/CHANGELOG.md; 포털 index.html 캐시 v456와 이 문서. 회의록 v449. 저장 데이터 변경 없음.
- 검증: report-agenda 회귀, JS 문법/diff 검사. 실제 브라우저 인쇄는 미확인. 다음: 공개 배포 버전 및 실제 출력 확인.

### MINUTES-20260930-02 — 의결사항 근거규정 선택 입력

- 담당 GPT, 상태 `done` (구현·자동검증 완료), 2026-09-30 03:57:19 KST. 기존 `decision`·`votes` 구조를 유지하면서 `decisionBasis`를 별도 문자열로 저장. 빈 값은 출력에서 생략.
- 변경: minutes `core.js`, `index.html`, `docs/DATA.md`, `CHANGELOG.md`, `tests/report-agenda.test.js`; 포털 `index.html` iframe 캐시 v455, 이 현황 파일.
- 검증: 보고·기존 의결·선택 근거의 저장 왕복 및 세 출력 경로, 기존 tests/*.test.js, 문법·diff 통과. minutes 원격 커밋 `1a8516a`. 다음: 공개 v448/v455 및 실제 브라우저 인쇄를 확인. 검증 명령 `node tests/report-agenda.test.js`, `for f in tests/*.test.js; do node "$f"; done`, `node --check assets/js/app/core.js`.

### MINUTES-20260930-01 — 의결사항·보고사항 분리

- 담당 GPT, 상태 `done` (코드·자동검증 완료), 2026-09-30 03:47:07 KST.
- `SandleAPT/minutes`의 `agendaView` 저장 안건에 `type:decision|report`, 보고내용·관련근거를 추가. 기존 유형 누락은 의결사항. 인쇄/PDF·Word HTML·DOCX 모두 보고의 의결/표결 부분을 제외하고 표지의 유형을 구분. `SandleAPT/sandleapt.github.io` 포털 iframe 캐시 키를 v454로 갱신.
- 변경: minutes `core.js`, `app.css`, `index.html`, `docs/DATA.md`, `CHANGELOG.md`, `tests/report-agenda.test.js`; 포털 `index.html`, `docs/WORK_STATUS.md`.
- 검증: `node tests/report-agenda.test.js`, `for f in tests/*.test.js; do node "$f"; done`, `node --check assets/js/app/core.js`, `git diff --check` 통과. 실제 브라우저 인쇄/PDF와 클라우드 저장 실자료는 미확인.
- 다음 행동: 공개 v447/v454 반영 확인 및 실제 브라우저 인쇄 미리보기 확인. 재현 명령은 위와 같음. minutes 원격 커밋 `3b8f2c4`.

> GPT와 Claude가 번갈아 작업할 때 가장 먼저 확인하는 파일이다. 과거 상세 로그는 Git 커밋 이력에서 확인할 수 있다.

## 활성 작업

### PORTAL-20260921-22 — 이어지는 본문 회의명·안건 식별

- GPT, done(구현·검증), 2026-09-21 03:37:20 KST. v453/proposal iframe22/app23/CSS17/batch5.
- 사용자 PDF 3쪽에 회의명/구분선 누락, 어느 안건인지 식별 불가 확인. 본문을 문서별 table thead/tfoot 반복 구조로 변경. 매 쪽 회의명·상단선, 하단 의결/보고 번호·제목 표시. 현재 작성본 update와 저장자료 render 각각 반영; 첨부/표지 그대로.
- 변경: 두 index, app.js/CSS, batch-print.js/테스트, README. 저장 형식 변경 없음.
- 검증: batch-print DOM 테스트에서 서로 다른 안건의 footer 확인, reference-display 회귀, 문법/diff 통과. WeasyPrint로 실제 CSS·본문 구조의 3쪽 합성 PDF를 생성해 모든 쪽 머리말/안건명 텍스트 및 2쪽 이미지 확인. Chrome/Whale 실제 프린터는 미검증(렌더러 차이 가능).
- 다음: main 배포와 공개 v453 확인. 사용자 PDF 재출력으로 실제 브라우저 반복 머리말 확인. 재현: NODE_PATH=/tmp/proposal-dom-check/node_modules node agenda-proposal/tests/batch-print.test.js


### PORTAL-20260921-21 — 참고사항 제목과 내용 표시 분리

- GPT, done(구현·자동검증), 2026-09-21 03:28:19 KST. v452/proposal iframe21/app22/CSS16/reference2.
- 제목 표시와 내용 숨기기를 독립 체크로 분리. 제목을 끄면 본문이 빈 제목 열 없이 표시됨. 내용 숨기기는 해당 행 전체를 숨기되 입력 보존. 공유 모듈로 미리보기·일괄 인쇄 동일 적용. 중첩 label을 제거해 체크와 입력 분리.
- 기존 showBasis/showRefs 의미 유지. 신규 showBasisTitle/showRefsTitle 기본 true; 초안/저장/불러오기/새 문서 지원. README에 호환성 기록.
- 변경: 두 index, app.js/CSS, reference-display.js와 테스트, README/작업현황. 검증: reference-display 모든 제목·내용 조합, 저장 왕복/구버전, batch-print 회귀, 문법 및 diff 검사 통과. 실제 프린터는 미검증.
- 다음: main 배포 및 공개 v452 확인. 기존 저장 자료는 옵션 변경 후 수정으로 저장.


### PORTAL-20260921-20 — 참고사항 출력 옵션·긴 본문 연속 출력

- GPT, done(구현/자동검증), 2026-09-21 03:18:39 KST. 포털 v451/proposal iframe20/app21/CSS15/batch4/reference1.
- 근거규정·기타 각각 ‘출력에 표시’ 체크. data.showBasis/showRefs boolean을 기존 JSON/임시초안에 추가, 없으면 true(구버전 호환). 입력은 보존. 빈 항목 자동 숨김, 두 항목과 첨부 모두 없으면 참고사항 전체 숨김. 첨부만 있으면 참고사항 유지.
- 공유 reference-display 모듈로 현재 미리보기와 저장 자료 일괄 인쇄를 동일 처리. 본문 고정 높이/넘침 차단/10pt 축소 루프 제거, 화면은 내용 높이대로 확장, 인쇄는 블록 흐름으로 다음 쪽 연결. 표지/자료 간/첨부 구분 유지. 본문 하단 장식선 겹침 제거.
- 검증: proposal 기존 테스트 전부 및 reference-display 신규 DOM 테스트(빈 항목/숨김/원문 보존/재표시/첨부만/저장 왕복/구버전 기본값), 문법/diff 검사. 실제 브라우저 PDF 쪽수·프린터는 미검증.
- 다음: main 배포 및 v451 확인. 사용자는 저장 자료의 출력 옵션 변경 후 ‘수정’을 눌러야 일괄 인쇄에도 반영. 서버 데이터 마이그레이션 불필요.


### PORTAL-20260921-19 — 첨부 포함 선택을 즉시 표시

- GPT, done(구현·자동검증), 2026-09-21 02:13:39 KST. 포털 v450/proposal iframe19/app20/batch3.
- 기존 선택 시 파일 전체를 받던 loadChoices 제거. 모든 자료에 ‘첨부 포함 · PDF·이미지가 있으면 함께 출력’을 바로 표시. 체크·전체선택은 네트워크 요청 없이 즉시 동작. 인쇄 실행 때만 선택 문서와 첨부 로드. 첨부 포함 체크는 그 자료의 지원 첨부 전체에 적용. HWP 별도 인쇄 안내 유지.
- 목록은 이미 로드한 libraryDocs 재사용. 새 목록이 필요하면 기존 목록 새로고침 사용. 저장 데이터나 서버 API 변경 없음. 파일 자체 전송 속도 개선은 아니며 선택 단계의 대기 제거.
- 변경: batch-print.js, app.js, 두 index, README, batch-print 테스트. 검증: 즉시 옵션 노출/선택 때 조회 0회/닫기 가능/첨부 포함·미포함/초안 보존/실패 시 부분 인쇄 차단 테스트, JS 문법/diff 검사.
- 다음: main 배포 및 v450/batch3 공개 확인. 실제 인쇄는 사용자 프린터 미확인.


### PORTAL-20260921-18 — 느린 인증 응답 대기

- GPT, done, 2026-09-21 02:08:35 KST. v449, 공통 access3, proposal iframe18, fees iframe106.
- 사용자 권한 조회 실패 신고. 공개 인증 파일 두 개는 HTTP 200. 인증 서버 ping은 35.3초 후 정상 JSON 응답. 기존 verify 타임아웃 15초가 실제 관측 지연보다 짧아 공통 인증 대기를 45초로 확대.
- 권한 우회·실패 시 기존 권한 유지 없음. 서버 성공 응답으로만 권한 부여, 잘못된 키/만료/로그아웃 처리 그대로.
- 검증: portal 권한 회귀 테스트 및 JS 파싱. 사용자 실제 로그인 요청은 미관측이므로 원인 확정은 아니며 서버 지연 대응 보완. 서버 ping에는 인증키/개인자료 사용 없음.
- 다음: main 배포 후 v449 공개 반영 확인. 실제 관리자모드 로그인 재시도 시 응답 결과 확인. minutes 독립 페이지 캐시(v2)는 별도 변경하지 않음.


### PORTAL-20260921-17 — 자료별 첨부 선택 인쇄

- 담당 GPT, 상태 done(구현·검증), 완료 2026-09-21 02:02:12 KST. v448/proposal iframe17/CSS14/batch-print2.
- 자료를 체크할 때 첨부 조회, 파일별 인쇄 체크박스(기본 해제). 선택 문서의 표지·본문 바로 뒤에 선택 첨부를 순서대로 추가. PDF 모든 쪽·JPG/PNG 지원, 비율 유지. 기존 minutes PDF.js 번들을 필요할 때 로드하며 파일 데이터는 브라우저 안에서 처리.
- HWP는 기존 저장 기능을 유지하고 별도 인쇄 안내·다운로드 제공. HWP 변환기는 없어 통합 인쇄 미지원. 현재 작성본 버튼은 본문만 출력, 저장 자료의 첨부 선택과 분리.
- 변경: attachment-print.js 신규, batch-print.js/CSS/index, 포털 index, 테스트·README.
- 검증: 선택 인쇄 DOM 테스트(개별 PDF 선택/본문 뒤 삽입/HWP 체크 차단 포함), JS 문법, diff 검사. 실제 프린터 출력 미확인. 데이터 형식/서버 변경 없음.
- 다음: main 배포 및 공개 v448 확인. 선택한 PDF·이미지 실자료의 인쇄 미리보기 확인 가능.


### PORTAL-20260921-16 — 선택한 회의자료 연속 인쇄

- 담당: GPT
- 상태: `done` (구현·자동검증) — 2026-09-21 01:56:05 KST
- 범위: proposal batch-print.js 신규, app.js/CSS/index 및 포털 v447/iframe16/app19/CSS13, README, 선택인쇄 DOM 테스트.
- 구현: 우측 인쇄 버튼에서 최신 회의일순 체크박스 목록, 전체 선택/해제, 선택 건수, 표지·본문 연속 인쇄. 같은 날짜는 의결/보고별 기존 번호순. 저장 전 현재 작성본은 별도 버튼. 클라우드 조회 실패 시 부분 출력하지 않음. 초안·폼·저장 ID를 변경하지 않는 복제 렌더링. 첨부는 이름만 출력(HWP 포함).
- 빈 쪽 보완: 인쇄 페이지의 297mm 고정 높이·절대위치 하단선을 제거하고 @page 10mm 여백/가변 높이/흐름상 하단선으로 변경. 화면용 최소 높이도 인쇄 시 초기화. 현재 문서가 넘쳐도 선택 인쇄 창은 열리며 선택 문서는 각각 분량 검사.
- 이전 요청: 자동 연결이 확인되어 클라우드 설정 UI 진입을 제거하고 목록 새로고침으로 교체. 기존 연결 값 유지.
- 검증: proposal 기존 8개 테스트 및 신규 batch-print DOM 테스트 통과(정렬/선택 제외/보고 제목/원래 번호/첨부명/초안 보존/실패 시 출력 중단), JS 파싱·git diff 검사. 실제 프린터/Safari 페이지 수 미검증; 이 환경에 PDF 출력 엔진 없음. 사용자 비공개 데이터 미접근.
- 재현: `NODE_PATH=/tmp/proposal-dom-check/node_modules node agenda-proposal/tests/batch-print.test.js` (linkedom 필요). 기존 tests/*.test.js도 동일 NODE_PATH로 실행.
- 다음: GitHub main 반영 및 공개 v447/신규 인쇄 모듈 확인. 실제 인쇄 미리보기에서 선택 N건 → 표지·본문 2N쪽 확인. Archive Roadmap 변경 없음.


### PORTAL-20260921-15 — 수정 로그인으로 클라우드 자동 연결

- 담당: GPT
- 상태: `done` — 2026-09-21 01:34:22 KST
- 구현: main-backend verify가 edit 성공 때만 PRIVATE_STORE_URL을 반환. 미설정 시 기존 기기의 유효한 URL을 수정 인증 후 최초 등록(잠금·기존 값 우선). 프런트는 검증 성공·최신 요청일 때만 URL 저장, 작성 앱 연결 갱신. v446.
- 검증: minutes/tests/cloud-connection.test.js(무권한/열람/수정/잘못된 토큰·URL/기존 URL 보존/새 기기), portal/tests/access.test.js(권한·동기화·경쟁), JS 파싱.
- 실제 배포 완료: 2026-09-21 01:44:30 KST. Apps Script 기존 인증 배포를 버전 7로 갱신, UI에서 배포 업데이트 완료 확인. 편집 전 서버 코드가 저장소 변경 전 원본과 일치함을 확인. 기존 실행 계정·공개범위 유지.
- 다음: 기존 연결 기기에서 새로고침하여 서버 주소 최초 등록 후 다른 기기 수정 로그인으로 실사용 확인. 실제 사이트 수정 비밀번호·회의자료는 미접근. 서버 역할별 등록/차단은 자동 테스트 검증.

### PORTAL-20260921-14 — 기기 간 클라우드 설정 이동·작성화면 권한 일치

- 담당: GPT
- 상태: `done` — 2026-09-21 01:23:29 KST
- 범위: 포털 v445, proposal iframe v14/app v17, 신규 cloud-settings.js/access.js와 테스트, 회의자료 도구 문서.
- 구현: 클라우드 설정 대화창에 주소 복사와 연결 JSON 내보내기/가져오기. 파일에는 URL만 포함, 암호/회의자료 제외. 가져온 주소는 적용 버튼으로 확정, Apps Script URL 검증.
- 권한 수정: 작성 iframe은 같은 출처 부모 포털의 검증된 역할을 사용. 포커스마다 독립 네트워크 검증하던 코드를 제거해 중복 검증 실패로 혼자 잠기는 경로 제거. 직접 접속은 기존 공통 PortalAccess 검증. 로그아웃·만료·열람용은 계속 차단.
- 검증: portal/tests/access.test.js, proposal access/cloud-settings/form-contract 테스트, JS 문법·diff 검사. 실제 사용자 암호·클라우드 자료는 미접근.
- 다음: main 배포 및 v445 공개 파일 확인. 실제 사용자 환경에서 로그인 후 기기 간 설정 파일 이동 확인 가능.

### PORTAL-20260921-13 — 권한 메뉴 아이콘 구분

- 담당: GPT
- 상태: `done` — 2026-09-21 00:59:09 KST
- 범위: 포털 index, fees/index, minutes의 notices.js/index·기존 메뉴 테스트·CHANGELOG. v444/fees v104.
- 구현: 열람 이상 전용 🔒, 수정 전용 🔑를 좌측·상단·본문 탭에 표시. 툴팁과 접근성 이름, 관리자모드 아래 권한별 범례. 공개 메뉴는 아이콘 없음.
- 검증: 기존 portal/fees/minutes 역할 테스트 및 변경 JS 문법 검사. 실제 사용자 암호 미입력. 권한 정책·자료 변경 없음.
- 추가 요청: 회의자료 참고사항 첨부를 `※ 첨부1: 파일명` 형태로 표시. 기존 불릿 제거, 삭제 시 연속 번호 재계산. agenda-proposal app.js v16/CSS v12/포털 iframe v13. 미리보기와 인쇄 공통 DOM.
- 다음: 두 저장소 main 배포 및 공개 v444 확인.

### PORTAL-20260921-12 — 기준문서·관리비 권한 재분류

- 담당: GPT
- 상태: `done` — 2026-09-21 00:50:35 KST (구현·자동검증)
- 범위: 포털 index/README, fees/access.js·index·tests, minutes의 notices.js/notice-access.js/index·tests·문서. 두 앱 하위 메뉴까지 같은 기능이라 함께 배포. v443, fees v103.
- 구현: 절차 점검을 기준·문서로 이동. 계약·기준문서=view 이상, 공고·안내/절차점검=edit. 관리비 상세/흐름=공개, 점검후보=view 이상, 의결/감사=edit. 권한 없는 하위 메뉴와 빈 상위 메뉴 숨김(좌측·상단·모바일). 본문 기준문서 탭 선택도 포털 위치 동기화.
- 검증: fees/tests/access.test.js, portal/tests/access.test.js, minutes/tests/notice-access.test.js 및 JS 파싱. 실제 사용자 암호 미입력. 기존 정적 파일 공개 여부 변경 없음.
- 다음: 두 저장소 반영 후 v443 메뉴·본문 탭의 비인증 표시 확인.

### FEES-20260920-11 — 관리비 내부 탭 권한 분리

- 담당: GPT
- 상태: `done` — 2026-09-21 00:41:12 KST (구현·검증)
- 범위: fees/index.html, fees/access.js, fees/tests/access.test.js, 포털 캐시. v442/fees v102.
- 구현: 관리비 전체는 view/edit, 의결 대조·감사 사례·감사 대조는 edit만 표시·탭 이동·자료 로드 허용. 저장된 키 존재만으로 통과하던 기존 검사를 서버 역할 검증으로 교체. 만료·권한 변경 시 화면 재설정.
- 검증: fees/tests/access.test.js, portal/tests/access.test.js, inline JS 문법, diff 통과. 실제 사용자 비밀번호 미입력.
- 경계: 기존 공개 정적 JSON 파일 접근정책은 변경하지 않음. 메뉴/앱 권한 분리 작업.
- 다음: GitHub main 배포 후 fees v102 및 비인증 잠금 확인.

### PORTAL-20260920-10 — 하단 관리자모드 및 권한별 메뉴

- 담당: GPT
- 상태: `done` — 2026-09-21 00:34:45 KST (구현·자동검증, 배포 후 브라우저 확인 예정)
- 범위: index.html, portal/access.js, access.css, tests/access.test.js, README. 포털 v441.
- 구현: 왼쪽 하단 관리자모드와 비밀번호 dialog. 기존 GAS verify 역할(public/view/edit)에 따라 공개 메뉴/관리비 추적/회의관리·비공개자료 표시. 좌측·상단·해시 이동에 같은 정책 적용.
- 세션: 기존 24시간/기억하기 30일 유지, 5분 재검증, 1초 간격 만료 감지. 권한 전환 시 기존 iframe 폐기. storage·focus·visibility 동기화. 인증 15초 제한 및 늦은 응답 무효화.
- 검증: node portal/tests/access.test.js (역할 행렬·오입력·권한 하향·만료·회수·종료 후 늦은 응답), inline JS 문법, diff 검사.
- 경계: 하위 앱·서버의 기존 권한 검증 유지. 실제 열람/수정 비밀번호는 미입력. 공개 정적 파일의 비공개화 작업은 아님.
- 다음: GitHub main 반영 후 일반 메뉴·dialog·권한 없는 해시 이동을 브라우저에서 확인.

### PROP-20260920-09 — 등록·수정·삭제 구분 및 새로고침 문서 연결

- 담당: GPT
- 상태: `done` — 2026-09-21 00:05:28 KST (코드·자동검증)
- 범위: agenda-proposal/app.js, index.html, tests, 포털 및 설계 문서.
- 구현: 신규 `새로 등록`, 기존 `수정`·`삭제` 표시. 초안 ID/저장소 연결 유지 및 새로고침 후 기존 첨부 보존. 저장 중 문서 전환 차단. v440/proposal v12/app v15.
- 검증: save-document/load-document/form-contract, JS 문법 및 diff. 실제 비공개 데이터 쓰기는 하지 않음.
- 주의: ID 없는 구형 초안은 목록에서 불러오기 필요. 새로고침 후 첨부 삭제는 다시 불러온 뒤 가능.
- 다음: main 배포 및 라이브 app v15 확인.

### PROP-20260920-08 — 별지 HWP 첨부 지원

- 담당: GPT
- 상태: `done` — 2026-09-21 00:00:20 KST (구현·검증 완료)
- 범위: agenda-proposal/index.html, app.js, 포털 캐시, 관련 문서.
- 구현: 파일 선택 및 확장자 검사에 HWP 추가, 안내 문구 수정. 기존 바이너리 저장·복원 구조 유지. v439/proposal v11/app v14.
- 검증: HWP 대소문자·MIME 미지정 허용, 실행파일 이중 확장자 거부, HWP 바이너리 복원 확인. attachment-restore/form-contract, JS 문법, diff 검사 통과.
- 주의: 실제 사용자 클라우드 HWP 저장은 미검증. 문서 미리보기에는 첨부 이름만 표시.
- 다음: GitHub main 반영·Pages 배포 확인. 이전 불러오기/의결자료 누락 문제는 사용자 확인 대기.

### PROP-20260920-07 — 불러오기 단계 표시 및 첨부 복원 대기 제거

- 담당: GPT
- 상태: `done` — 2026-09-20 21:09:52 KST (코드·자동검증 완료, 실제 사용자 문서 미검증)
- 요청: 불러오는 중 문구에서 계속 멈춤.
- 범위: 작성기 첨부 복원, 읽기 재시도 상태, 캐시 및 검증.
- 확인: 본문 요청에는 시간제한이 있으나 dataURL 첨부 fetch에는 없음. 실제 사용자 요청 응답은 아직 미확인.
- 구현: dataURL을 fetch 대신 직접 바이트로 복원. 본문 응답 대기(1~3회/15초)와 첨부 복원 단계를 구분. v438/proposal v10/app v13/cloud-request v2.
- 검증: attachment-restore.test.js(바이너리·한글·메타데이터·잘못된 값·네트워크 호출 없음), cloud-request/load-document/form-contract/meeting-order 통과.
- 사용자 후속: 저장한 의결자료가 사라진 것 같다고 보고. 실제 데이터 미확인. 불러온 문서 유형을 변경해 저장하면 같은 ID로 덮어쓰는 기존 동작 확인. 삭제·초기화·실제 데이터 쓰기는 하지 않음.
- 다음: 배포 반영 후 단계별 상태로 실제 중단 위치 확인. 의결자료 누락은 저장 목록 및 사용자의 저장 순서 확인 필요.

### PROP-20260920-06 — 불러오기 지연 대응 및 향후 일정 제거

- 담당: GPT
- 상태: `done` — 2026-09-20 19:50:22 KST (구현·자동검증 완료)
- 범위: agenda-proposal, 포털 캐시, 관련 설계·검증
- 사용자 요청: 향후 일정 제거, 클라우드 불러오기 무반응 수정.
- 확인: get 응답 계약은 저장소 사본과 일치. 요청 시간제한·재시도 누락 및 목록 주변 진행 안내 부재 확인. 사용자 실데이터 요청은 미실행.
- 구현: 읽기 요청 15초 시간제한·최대 3회 시도, 버튼 진행 상태·목록 옆 오류 표시, 성공 후 제목으로 이동. 첨부 복원 실패 시 기존 입력 내용 유지. 향후 일정 입력·출력 제거(기존 값은 숨김 보존), 참고사항 5번. 포털 v437/proposal v9/app v12.
- 검증: cloud-request.test.js(네트워크·HTML·인증실패·시간초과·쓰기 재시도 금지), load-document.test.js(필드·번호 복원·포커스·첨부실패 보존·버튼복구), form-contract/meeting-order, JS 문법 및 diff 검사 통과.
- 한계: 사용자 실제 클라우드 요청·실제 브라우저 조작·인쇄 미검증. 저장소 데이터 쓰기 없음. 해당 증상의 단일 원인은 확정하지 않음.
- 다음: GitHub 앱으로 main 반영 후 배포 파일 확인. 실제 환경에서 실패 시 목록 옆 오류 문구로 추가 진단.

### PROP-20260920-05 — 의결·보고 양식 분리와 회의별 자동 순번

- 담당: GPT
- 상태: `done` — 2026-09-20 18:24:08 KST (배포 완료, 실제 브라우저 상호작용·인쇄 검증은 미실행)
- 사용자 지시: 안건 제안서 작성기를 의결안건/보고사항에 맞게 전환하고, 같은 회의일 자료는 작성 순서대로 자동 번호를 매기되 중간 순서를 바꿀 수 있게 수정.
- 구현:
  - 상단 `의결안건 / 보고사항` 선택에 따라 입력 라벨·안내·표지·본문을 전환
  - 보고사항에 `향후 일정·후속사항`을 추가하고 공사·재원용 절차 확인 카드는 숨김
  - 보고자료에 결정형 표현이 들어가면 의결안건 분리 여부 경고
  - 의결번호/보고번호를 같은 회의일·같은 유형별로 각각 자동 배정
  - 클라우드 목록을 회의일·유형별로 묶고 `↑`·`↓` 순서 변경, 삭제 시 연속 번호 자동 재계산
  - 화면 번호와 별개인 `orderKey`를 두어 순서 변경 때 이동 문서 한 건만 저장
  - 포털 메뉴를 `회의자료 작성`으로 변경, 포털 v436·proposal cache v8
- 호환 원칙: 기존 `agenda-proposal` v1 클라우드 문서와 로컬 초안을 그대로 불러오며, 유형이 없는 기존 문서는 의결안건으로 해석.
- 변경 파일: `agenda-proposal/index.html`, `app.css`, `app.js`, `procedure-check.js`, 새 `meeting-order.js`, 새 `tests/`, 포털 `index.html`, `README.md`, `docs/AGENDA_PROPOSAL_TOOL.md`.
- 검증 완료:
  - JS 문법 검사: app/procedure/order 모두 통과
  - `meeting-order.test.js`: 의결·보고 독립번호, 신규 순서, 위 이동, 삭제 후 번호 당김, 구형 의안번호 호환, 중복 정렬키 회복 통과
  - `form-contract.test.js`: 유형 선택·자동번호 필드·보고 후속사항·경고·순서 버튼 계약 통과
  - HTML ID 누락·중복 0, 포털/작성기 인라인 JS 파싱 통과, `git diff --check` 통과
- 커밋: `fe073aa` (기능·문서 체크포인트)
- 현재: 사용자가 후속 메시지 `배포해줘`로 운영 배포를 명시적으로 승인함. 원격 최신 상태 확인 결과 원격 추가 커밋 없음(로컬 3개 ahead). 그러나 `git push origin main`은 GitHub 인증이 구성되지 않아 `could not read Username for 'https://github.com'` 오류로 실패. 원격 반영되지 않음.
- 후속: 사용자 `어 연결 가자` 요청 후 연결된 GitHub 앱을 확인. SandleAPT 계정과 저장소 push/admin 권한 확인 완료. 터미널 인증과 앱 인증은 별개이며, 승인된 운영 배포를 GitHub 앱의 tree/commit/ref API로 진행한다.
- 배포 완료: `74c15178e4553376db45edfb016e655049e23c53`을 main에 non-force 반영. 실제 GitHub Pages 작성기 URL에서 `회의자료 작성`, `meeting-order.js?v=1`, `app.js?v=11` 응답 확인. GitHub 앱 연결은 기존에 존재했으며 추가 사용자 로그인 없이 배포됨.
- 다음: GitHub Pages의 v436·proposal v8 반영 확인. 브라우저 실행 파일 미설치로 실제 화면 상호작용·인쇄 검증은 아직 실행되지 않았으며, 앞서 기록된 검증은 문법·순번 단위·정적 계약 검증임.


### PROP-20260920-04 — 안건 제안서 클라우드 저장 전환

- 담당: GPT
- 상태: `done` — 2026-09-20 17:36:00 KST
- 사용자 지시: 제안서를 로컬 보관함이 아니라 클라우드에 저장하고, 다른 PC에서도 불러와 첨부파일까지 확인·출력할 수 있게 변경.
- 범위: 이번 묶음은 `안건 제안서`만. 회의 작성 `[안건/발언]` 첨부파일 클라우드화는 다음 묶음으로 분리.
- 구현:
  - 명시적 `문서 저장/불러오기/삭제`를 IndexedDB에서 기존 비공개 자료 Apps Script 저장소로 전환
  - `sandle_private_url` + 수정용 `sandle_admin_key` 재사용, 기기별 최초 1회 클라우드 연결
  - 제안서 본문 + PDF/JPG/PNG 첨부를 dataURL로 함께 저장하여 다른 PC에서 불러올 때 File/Blob으로 복원
  - 클라우드 목록은 `proposal_` ID만 필터링, 저장 제목은 `[안건제안서]` 접두어로 구분
  - 약 8MB JSON 안전 한도 적용, 초과 시 파일 분할 안내
  - 자동초안(localStorage)은 장애 복구용으로만 유지
  - 포털 v435, proposal cache `?v=7`
- 검증:
  - app.js V8 문법 파싱 성공
  - 과거 IndexedDB db* 참조 0
  - private-store list/get/save/delete 경로·dataURL 변환·8MB 가드 확인
  - 클라우드 UI/연결 버튼/상태 표시 확인
  - app.js/css cache v10, 포털 proposal cache 2곳 v7 확인
- 커밋: `b8410cc`, `5d8898d`, `d936d9a`, `8fd041e`, `2ac34f2`
- 주의: 다른 PC에서는 최초 1회 같은 비공개 저장소 URL을 연결해야 한다. 이후 같은 수정용 비밀번호로 제안서·첨부를 불러올 수 있다.
- 다음: `[안건/발언]`의 IndexedDB 첨부 원문을 같은 비공개 클라우드 저장소에 동기화하고, 다른 PC에서 인쇄 시 로컬에 없으면 자동으로 클라우드에서 받아오도록 구현.


### PROP-20260920-03 — 회의 표기 자동 생성·정기/임시 선택만 입력

- 담당: GPT
- 상태: `done` — 2026-09-20 17:25:58 KST
- 사용자 지시: 기수는 현재 입대의 기수로 알 수 있고, 연·월은 의결년월일에서 알 수 있으므로 자유입력 `회의 표기`를 없애고 `정기/임시`만 선택하도록 단순화.
- 구현:
  - 자유입력 `회의 표기` 제거
  - `회의 구분` 선택을 `정기 / 임시` 2개 값으로 추가
  - 현재 기수 `제6기` + 의결년월일의 `YYYY년MM월` + 회의 구분을 조합해 상단 회의명을 자동 생성
  - 회의 구분 미선택 시 기수·연월만 표시, 의결년월일 미입력 시 상단 표기 숨김
  - 기존 저장 문서의 `meetingHeader` 문자열에 `정기`/`임시`가 있으면 새 선택값으로 자동 호환
  - 포털 v434, proposal cache `?v=6`
- 검증:
  - app.js V8 문법 파싱 성공
  - 자유입력 `meetingHeader` HTML 필드 0건
  - 정기/임시 select 존재 확인
  - `CURRENT_TERM=6`, 자동 회의명 생성 함수 확인
  - 기존 `meetingHeader` 호환 로직 확인
  - 포털 proposal cache 2곳 모두 v6 확인
- 커밋: `5ec2008`, `d5818d8`, `5555ec4`, `3afcfc2`
- 다음: 실제 화면에서 의결년월일 + 정기/임시 선택 시 상단에 `제6기 YYYY년MM월 ... 입주자대표회의`가 의도대로 보이는지 확인.


### PROP-20260920-02 — 의안번호 숫자 선택·회의차수 입력 제거

- 담당: GPT
- 상태: `done` — 2026-09-20 17:20:59 KST
- 사용자 지시: 안건 제안서 편집 화면에서 의안번호는 숫자를 선택하는 방식으로 바꾸고, 사용자가 알기 어려운 회의차수 입력은 제거.
- 구현:
  - `의안번호`: 1~50호 선택형으로 변경, 미리보기는 자동으로 `제 N 호` 표기
  - `회의차수`: 편집 필드·저장 필드·미리보기의 `(제 ○회)` 표기 제거
  - `의결년월일`: 날짜만 출력
  - 기존 저장 문서의 `제 1 호` 같은 문자열은 숫자를 추출해 선택값으로 자동 호환
  - 포털 v433, proposal cache `?v=5`
- 검증:
  - app.js V8 문법 파싱 성공
  - HTML의 `meetingNo` 0건, JS의 `meetingNo` 0건
  - `agendaNo` select·1~50 옵션 초기화·기존값 정규화 로직 확인
  - 의결년월일 날짜-only 출력 확인
  - select 스타일/focus 규칙 확인
  - 포털 proposal cache 2곳 모두 v5 확인
- 커밋: `f39a773`, `8f2c9ff`, `5246a9c`, `9580baa`, `9f01363`
- 다음: GitHub Pages 반영 후 실제 편집 화면에서 저장된 기존 문서의 의안번호가 정상 선택되는지 확인.


### PROP-20260920-01 — 안건 제안서 2쪽 인쇄 서식 리디자인

- 담당: GPT
- 상태: `done` — 2026-09-20 03:34:07 KST
- 사용자 지시: 확정한 시안대로 안건 제안서 실제 사이트 디자인 적용. 기존 회의록과 결이 이어지는 muted gray-green 톤, 표지+본문 2쪽, 제목·소제목 앞 세로 초록선 제거, 별지 제7호 구조 유지, 수정용 권한 메뉴만 노출 유지.
- 구현:
  - `agenda-proposal/index.html`: 표지/본문 A4 2장 구조, 선택 입력 `회의 표기`, 표지 3열×2행 정보표(의결사항 2행 병합), 흰색 제목 영역, 제출자 표, 본문 5개 항목 구조
  - `agenda-proposal/app.css`: 기존 회의록 수준의 낮은 채도 녹회색, 얇은 이중선, 흰 제목 배경, 제목·본문 소제목 앞 세로색 막대 없음, A4 2장 인쇄
  - `agenda-proposal/app.js`: 2장 fit 검사, 회의 표기 동기화, 기존 저장문서와 호환되는 새 필드 추가
  - 포털 `index.html`: v432, proposal cache `?v=4`
  - `README.md`, `docs/AGENDA_PROPOSAL_TOOL.md`: 2장 출력·리디자인 설명 갱신
- 검증:
  - app.js V8 문법 파싱 성공
  - 미리보기 필수 ID 누락/중복 0
  - A4 paper 2개 확인, 과거 단일 `paper` 참조 0
  - print CSS에서 2쪽 page-break 규칙 확인
  - 포털 proposal cache 2곳 모두 v4, 포털 버전 v432 확인
  - 실제 GitHub Pages 시각 렌더는 배포 캐시 반영 후 사용자 브라우저에서 최종 확인 필요
- 커밋: `d60857f`, `917d967`, `97bf053`, `20004fa`, `0f1b2c4`, `476a11b`
- 다음: 배포 반영 후 `https://sandleapt.github.io/#proposalView` 새로고침 → 표지/본문 2장 배치, 제목 줄바꿈, 긴 본문 fit, 인쇄 PDF 2쪽을 실제 브라우저에서 확인. 필요하면 여백·폰트 크기만 미세조정.


### MIN-20260916-418 — 만장일치 표결도 참석자 이름 표시 복원 + 서명 빈칸 시안

- 담당: Claude
- 상태: v418 `done` — 2026-09-16 19:16:00 KST / v419 서명 빈칸 `done` — 2026-09-16 19:30:18 KST
- 사용자 지시: "만장일치를 만장일치로 표기하도록 바꿨었는데, 이전처럼 사람들 이름이 다 나오게 했으면 해. 거기에 직접 사인을 해야한대네." → 이어서 "이름 옆에 서명 빈칸도 넣으면 얼마나 사이즈가 커지는지 시안을 보여줘"
- 한 일(v418): `SandleAPT/minutes` `assets/js/app/core.js`에서 v415·v416의 만장일치 한 칸 표기를 되돌림 — 미리보기·인쇄·DOCX·Word HTML·Word XML 모두 항상 「찬성 N · 반대 N」 + 사람별 칸. v415 사진 배치·v417 인쇄 여백 수정은 유지. 캐시 키·제목·버전 표기 v418, CHANGELOG. 포털 `index.html` verNo·MINQ v418
- 커밋: minutes `fd94c22`, 포털 `bb765e1`
- 검증: 실제 회의(제5기 2026-09 임시) 만장일치 안건에서 `agendaPageHtml` = vote-tally + 사람별 칸·vote-consensus 없음, `wordDocumentHtml`에 이름 포함·「만장일치」 칸 없음, `docxDocumentXml`에 「찬성(N)」 행
- 서명 빈칸 시안(코드 변경 없음, 대화에서만 보여 줌): 같은 회의 완료 안건 6건(참석 6명)을 인쇄 서식으로 측정. 한 장 한계는 크롬 기본 여백 기준 약 277mm
  - 지금: 표결 칸 32.5mm, 한 장 넘는 안건 0건
  - 시안 1(한 줄 한 명: 이름│찬반│서명, 행 9mm): 63mm(+30.5), 4건이 두 장으로 넘침
  - 시안 2(한 줄 두 명: 이름·찬반│서명 ×2열, 행 11mm): 42mm(+9.5), 1건 넘침(281mm)·1건 경계(277mm)
  - 사용자 반응 "너무 길어지는데? 찬성 바로 옆에 빈칸 정도로는 힘든가" → 시안 3(지금 이름 상자 그대로, 「찬성」 뒤에 흰 칸 18×6.5mm): 6명은 두 줄 유지 34.6mm(+2.3, 넘침 0건), 8명은 한 줄 3명씩 세 줄 44.8mm(+12.5). 칸 폭 12~18mm는 줄 수 같음
- v419 구현(사용자 "응 최대 11명이될테지만.... 8명일때 정도로 해줘" → 시안 3 채택): minutes `votePeopleHtml`에 `.vote-sign`(18×6.5mm, app.css), DOCX 사람별 표에 서명 열(5360/1800/3000). `wordDocumentHtml`·`docxDocumentXml`은 호출처 없음(죽은 코드)이라 미수정. 캐시 키·CHANGELOG v419, 포털 verNo·MINQ v419
- 커밋: minutes `edc789f`
- 검증(로컬): 실제 회의 완료 안건 6건 — 6명 두 줄 34.7mm·최장 274.1mm(한 장 안); 참석자 늘린 모의(전원 찬성) 8명 세 줄 44.9mm(안건 4건 277mm 초과), 11명 65.3mm(「성명 미입력」 긴 자리표시 이름 때문에 다섯 줄, 실명이면 네 줄 예상); `buildDocxBlob` 생성 성공·표결 표 6개 모두 3열(첨부 원본이 이 브라우저에 없어 `renderPdfMaterialPages`를 빈 배열로 잠시 대체해 확인)
- 남은 위험: 긴 안건은 참석 8명 이상이면 한 장을 넘음 — `.vote-summary-list` break-inside:avoid 라 표결 상자가 통째로 다음 장으로 감. 사용자가 감수. 필요하면 요지 글자 크기·여백 축소로 대응
- 다음: 사용자가 실제 인쇄본 확인. 서명칸 크기 조정 요청 시 app.css `.vote-sign` 폭·높이와 DOCX 열 폭만 바꾸면 됨
- v420 글씨 0.5pt 축소 `done` — 2026-09-16 19:39:02 KST (사용자 "전체적인 폰트를 0.5pt 정도 작게 해보는건 어떠한가" → 측정 보고 → "응 0.5pt 줄여서 적용해줘")
  - app.css: 미리보기 `.paper` 안 요소에 걸리는 글씨 규칙 31개를 CSSOM으로 뽑아 -0.5pt(px는 -0.67px). 공용 `th,td` 등 화면 UI 규칙은 제외(문서 안 th/td는 전부 `.doc-table`/`.remark-table`이 잡음). 문서에 안 쓰이는 `.footer-note`·`.none-remark`·`.cover-meta-block`과 화면 전용 `.attachment-inline-tag`·`.draft-ribbon`은 그대로
  - DOCX `buildDocxBlob`: 글씨 size 반포인트 1씩(BODY 26→25 외 36곳), 테두리 size(4·5·10·18)·폭·쪽 크기 제외
  - 커밋: minutes `1a58b3d`
  - 검증: v420 실측이 사전 모의(계산 글씨 -0.67px)와 일치. 같은 내용 기준 v419→v420 — 7~8명 넘침 3→1건, 11명 3→3건. UI 제목 24px 그대로. DOCX 생성 성공·sz 값 전부 1 감소
  - 주의: 측정 중 9월 임시회의 데이터가 바뀌고 있었음(참석 6→7명, 제2안에 주요 발언 추가 → 295mm로 한 장 넘음). 누군가 작성 중이므로 수치는 시점마다 다를 수 있음
  - 다음: 11명 회의까지 한 장에 맞추려면 글씨가 아니라 서명칸 줄 수(한 줄 인원)나 여백 조정이 필요 — 사용자 요청 시
- v421 안건 「PDF 1쪽 미리보기」 고침 `done` — 2026-09-16 19:42:31 KST (사용자 "안건 pdf 미리보기가 안되네")
  - 원인: v415부터 `printSingleAgenda`가 `materialPrintImages`를 await — 사진 원본이 그 브라우저 IndexedDB에 없으면 던져 창이 닫힘. 사진 첨부가 있는 안건(9월 임시 3·4·5안)만 실패
  - 고침: `materialPrintImages(agenda,true,{skipMissing:true})` — 한 건 미리보기에서만 경고 후 사진 빼고 열기. 전체 인쇄·DOCX는 기존대로 중단+파일명 안내
  - 커밋: minutes `9b327ee`, 검증: 고치기 전 재현 3건 → 고친 뒤 6건 모두 열림, 원본 넣은 경우 사진 포함 열림, 전체 인쇄 중단 유지
  - 남은 것: 첨부 원본은 첨부한 기기 브라우저에만 있다(IndexedDB). 다른 기기에서는 사진이 빠진다 — 기기 간 공유가 필요하면 별도 작업
  - 사용자 확인: "잘 열리네"
- v422 서명칸 한 줄 4명 `done` — 2026-09-16 19:50:00 KST (사용자 "찬성/서명칸 거기만 폰트를 조금 더 작게해서 1줄에 4명분")
  - 글씨만으로는 불가(7.5pt에서도 상자 48mm > 43mm) → app.css만: 서명칸 있을 때 4칸 격자 고정, 이름 8pt·찬반 7pt 아래 줄, 서명칸 남는 폭(17.3×6.5mm, 최소 10mm), 640px 이하 화면 2칸
  - 커밋: minutes `7479aee`
  - 검증: 7명 4-3 / 8명 4-4 35.1mm / 11명 4-4-3 45.4mm, 글자 넘침 없음, 375px 2칸·가로 스크롤 없음
  - 주의: 이름이 지금보다 길면(예: 4글자 이름·긴 직책) 서명칸이 줄어듦 — 최소 10mm
- v423 안건 제목↔안건 요지 간격 `done` — 2026-09-16 20:03:13 KST (사용자 "안건요지부분이 제목이랑 너무 떨어져있는데 좀 붙여줘")
  - 원인: 인쇄 `.paper` 세로 flex(v417)라 여백 안 겹침 → 7mm+6mm=13mm(화면 7mm)
  - 고침(app.css): `.agenda-document-head` 아래 4mm, 바로 뒤 첫 칸 위 여백 0 → 인쇄·화면 4mm. 다른 칸 사이 6mm 유지
  - 커밋: minutes `cb85bd5` · 검증: 인쇄 13→4, 화면 7→4, 안건 제출자·기타안건 첫 칸도 4mm
- v424 표결 이름 글씨 키움 `done` — 2026-09-16 21:06:09 KST (사용자 "이름이 너무 작아지는데 ㅠㅠ 빈칸을 작게 할까?" → 실제 크기 시안 3개 → "시안2로 해줘")
  - app.css: 이름 10pt·찬반 8.5pt, 격자 gap 3px·padding 6px, 서명칸 약 12.8~13mm(최소 10mm), 한 줄 4명 유지
  - 커밋: minutes `fcee00b` · 검증: 7명 4-3 / 8명 4-4 / 11명 4-4-3, 넘침 없음, 쪽 높이 +1~2.2mm
  - 시안 파일은 대화에서만 보여 줌(저장소 밖): 시안1 9.3pt/빈칸 14.8, 시안2 10pt/13, 시안3 10.5pt/11.5
- v425 표결 서명 빈칸 없앰 `done` — 2026-09-16 21:21:27 KST (사용자 "서명 공란을 그냥 없애줘 그 위에 그냥 사인해달라고 하게")
  - 이름 칸 위에 직접 서명. `.vote-sign` 제거(JS·CSS), 4칸 격자·이름 10pt·찬반 8.5pt 배치는 `.vote-mixed-grid`/`.vote-person`에 바로 적용. DOCX 서명 열 제거(8160/2000)
  - 커밋: minutes `d0cb7f2` · 검증: 서명칸 0, 7명 4-3/8명 4-4/11명 4-4-3, 칸 44×9.6mm, 넘침 없음, DOCX 2열 표 6개
- v426 찬반을 이름 옆 같은 줄로 `done` — 2026-09-16 21:24:20 KST (사용자 "빈칸만 없애는게 아니라 아예 찬성이라는 글씨까지 올려야 해")
  - v425에서 빈칸만 빼고 찬반을 아래 줄에 남긴 것이 요청을 덜 읽은 것. `.vote-person` 가로 한 줄로, 한 줄 4명·10pt 유지
  - 커밋: minutes `faf78de` · 검증: 이름·찬반 같은 줄, 넘침 없음, 칸 7.1mm, 표결 칸 8명 28.8·11명 36.6mm
- v427 문서 글씨 0.5pt 더 작게 + 표결 이름 겹침 방지 `done` — 2026-09-16 21:32:32 KST (사용자 "전체 폰트가 0.5pt 작게 해야하겠다.. 보니까 글씨가 겹쳐버린다", 범위 질문에 "회의록 문서 전체")
  - app.css 문서 글씨 33곳 -0.5pt(본문 10pt), DOCX 반포인트 1씩(본문 12pt). `.vote-person` flex-wrap·이름 줄바꿈 허용
  - 추정 원인: 로컬 측정은 맥 글꼴 — 사용자 PC(맑은 고딕 등)는 더 넓어 이름+찬반이 칸을 넘어 옆 칸과 겹침. **로컬에서 사용자 글꼴로 재현은 못 함**
  - 커밋: minutes `7696bfe` · 검증: 넘침 없음, 7명 표결 28.2mm·11명 35.8mm, 억지로 넓힌 이름(letter-spacing 3·6px)도 칸 안 줄바꿈·겹침 0, DOCX sz 1 감소
  - 다음: 사용자 PC 인쇄본에서 겹침이 사라졌는지 확인 필요
- v428 Safari 인쇄 본문 줄 겹침 `done` — 2026-09-16 21:44:20 KST (사용자 PDF 첨부 "파일이 겹치게 나오는건 문제가 크다고 봐")
  - **v427의 원인 추정(표결 칸 글꼴 폭)은 틀렸음.** 겹친 곳은 본문(요지·주요 발언). 사용자 PDF는 맥 Safari(Quartz) 저장
  - 원인: `.formatted-text{display:grid}` — WebKit 인쇄에서 grid 행 높이가 줄바꿈 전 기준. 크롬은 정상이라 그동안 로컬 확인(크롬 기반 브라우저)에 안 걸림
  - 고침: `display:block` + 줄 사이 margin .12em
  - 커밋: minutes `e637913` · 검증: WKWebView 인쇄로 사용자 PDF와 같은 겹침 재현 → 수정 후 제1·3·5안 정상, 크롬 쪽 높이 동일
  - 재현 도구: minutes `scripts/print-check/` (README에 명령). **앞으로 인쇄 서식을 바꾸면 크롬만이 아니라 이 WebKit 인쇄로도 확인할 것**
  - 남은 grid(표지 명단·안건 목록 `.row`·표결 4칸)는 이번 WebKit 출력에서 정상 확인. 이름이 칸보다 길어 줄바꿈되는 경우는 WebKit에서 미확인
- v429 열람용 비밀번호 안내 `done` — 2026-09-18 15:39:29 KST (사용자 "열람비밀번호가 ~ 아니라고 뜨는데??")
  - 원인: 작성·수정 화면 잠금(AdminGate)은 role:edit 만 통과 — 열람용(role:view)도 틀린 비밀번호와 같은 「올바르지 않습니다」로 표시. 저장된 열람 키를 작성 화면 진입 시 지우기까지 함
  - 고침(core.js만, GAS 그대로): verify 가 edit/view/"" 반환, 열람용이면 「열람용 비밀번호입니다. 작성·수정 화면은 수정용 비밀번호가 필요합니다」, 저장 키가 열람용이면 유지
  - 커밋: minutes `dafad20` · 검증: GasNet.json 을 가짜 응답으로 바꿔 5가지 경우 확인(실제 비밀번호 미사용)
  - **확인 못 한 것:** 사용자가 어느 화면에서 넣었는지, 서버 VIEW_KEY 값이 실제로 그 비밀번호인지. 공고·점검 열람 잠금에서도 거절됐다면 서버 VIEW_KEY 가 바뀐 것 — 인증 기록 시트(logAuth_)의 verify fail 줄과 Script Properties 확인 필요
- 재현: `cd ~/Project && python3 -m http.server 8765` → `localhost:8765/minutes/` 콘솔에서 `agendaPageHtml({agenda:state.agendas[i],draft:false},2,13,{})`를 `printableDocumentHtml`로 iframe(폭 210mm)에 그려 `.paper`·`.vote-summary-list` 높이 측정

### FEES-20260911-63 — 2023년 12월분 적재 (2023년 12개월 완료)

- 담당: Claude
- 상태: `done` — 2026-09-11 11:50:00 KST
- 사용자 지시: "2023년부터 적재해줘"(완료)
- 원본: `2023년 12월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `3db93aa6…9e7fed9` · 게시 2024-01-24 16:35 · 쪽 순서 정상
- 수정 범위: `fees/data-2023.json`(27행), `fees/detail-2023.json`(19개 절, 부과범위 `foodWaste1146dec` 추가), `fees/data.json`(2023: 12개월·전 기간 원문 전체), `fees/reviews.json`(4건), `fees/README.md`, 포털·회의록 앱 v412(FEES v=101, fees CACHE_V 100), `docs/WORK_STATUS.md`
- 달라진 것: 난방 절정(세대난방 623.33MWh·95,000원/MWh, 공가세대 난방 첫 부과 87,400원, 급탕 6,749㎥·8,500원/㎥) — 당월관리비 307,607,960원(2023년 최대), 관리비차감 11/11회 종료(임대 6,596,232·분양 5,338,034원 잔액 정산이 2022년 결산액과 정확히 일치), 어린이집 임대료 2년분 22,455,600원 완납, 청소·경비 계약 마지막 달, 수선유지비 13,123,450원(승강기 안전검사 새 계약 6,087,400원 등 새 분납 7건), 예금 합계 2,080,552,118원(2023년 최대)
- **원문 오기·특이:** TV 수신료 「1109 세대」(2,722,500원 = 1,089세대), 난방 고지금액 124,906,750원 옆 「115,843,460 실고지금액」(단가 부과가 실제 고지보다 9,063,290원 많음 — 결산 정산 대상), 보험 총액 표기 여전히 옛 증권 — `2023-12-tv-license-units-misprint`, `2023-12-heating-billed-vs-actual-invoice`, `2023-12-fee-reduction-final-installment`
- 검증:
  - `check-fees.ps1 -Period 2023-12 -Prev 2023-11` → **ALL CHECKS PASSED, 경고 0건**. 2023-01·07·11 회귀 통과(11월 경고 2건은 기존 단가 표기 차이)
  - 스크립트 검산: 총괄표 27행 세 항등식·관리비차감 11회 완납 산식, 일반관리비 4개 소계·회계감사 6/6회 잔액, 수선유지비 25행 3열·잔액 6건·새 분납 9건, 난방(세대·공가 95,000원/MWh 정확 일치, 실고지 차액 9,063,290)·급탕 정확 일치, 전기 4개 소계·승강기 35행(kWh 14,134·2,718,090)·단가 192.30·가로등 보조금 구성(442,940+80,000), 수도(-319㎥), 음식물 1,146세대, 보험 6행, 입대의 940, 장충·분전, 주차, 관리외 수익·비용 행 합·전월 연결·부과차익 210원·하자 이자 원천징수·공동주택지원금 짝, 예금 15행·하자 이자·장충 월 예치 2회
  - K-apt 2023-12: 공용관리비 98,292/98,291,910, 장충 8,810, 잡수입 38,751/38,751,468, 입주자기여 22,708/22,708,006, 공동기여 16,043/16,043,462 — 일치. **K-apt 2023년 12개월 5개 값 모두 일치**
  - 화면: 2023-12 19개 절 렌더, 콘솔 오류 0건
- 자료 정리: 12월 원본 PDF를 `Downloads\관리비\`로 이동 — 2023년 원본 12건 모두 `Downloads\관리비\`
- 2023년 총괄: 원문 전체 12개월(1~5월 517·654 분리 부과, 6월분부터 940·231), 리뷰 40여 건(원문 오기·산식 확인), suppress 10종, 부과범위 10종. 남은 원본은 2018(5)·2022(6)
- 다음: 2023년 의결 대조(decisions.json 2023 블록 — 6.16 조기분양 전환·7.23 조경 입찰·8.21 승강기 보험·9.21 격려금·10.25 화재보험·전산용역, 11월 다함께 돌봄센터), README 원칙·범위 문구 정리, 메모리 갱신

### FEES-20260911-62 — 2023년 11월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-11 09:40:00 KST
- 사용자 지시: "2023년부터 적재해줘"(계속)
- 원본: `2023년 11월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `6ceb8f13…3afef59` · 게시 2023-12-21 11:35 · 쪽 순서 정상
- 수정 범위: `fees/data-2023.json`(27행), `fees/detail-2023.json`(19개 절, 부과범위 `foodWaste1148nov` 추가), `fees/data.json`, `fees/reviews.json`(4건 + 10월 1건 보정), `fees/README.md`, 포털·회의록 앱 v411(FEES v=100, fees CACHE_V 99), `docs/WORK_STATUS.md`
- 달라진 것: 화재보험 갱신 1/12회 2,013,500원(940세대 부과, 분전 재난배상 합산으로 13-1절 소멸, 임대 몫은 잡지출 4,324,900원), 난방 본격화(세대난방 375.17MWh, 급탕 6,066㎥·6,330원/㎥ — 당월관리비 253,692,470원 2023년 최대), 장충 정기예금·적금 만기 재예치 277,352,424원(설명행 산식 3건 검산 일치), 일반관리비 -2,277,210원(기전실 인력 교체·지급수수료 행 신설), 우편료 비고에 LH 관리이관·어린이집 임대차·경비·청소 계약 만료 통보
- **원문 오기:** 보험 내역 총액 표기 3건이 옛 증권 금액(주택화재 18,681,600 ≠ 1,415,460×12 등), 승강기배상 MG 351,430원(8.21 의결 438,100원과 다름) — `2023-11-insurance-total-labels-stale`. 10월분 비상발전기 배터리 「3/3회」는 2/3회 오기로 확인(11월 실제 3/3회 256,800원), 광대역증폭기 합계 807,400원으로 정정 인쇄
- 검증:
  - `check-fees.ps1 -Period 2023-11 -Prev 2023-10` → **ALL CHECKS PASSED**(경고 2건 — 수선유지비 인쇄 단가 95.86·51.25 vs 나눗셈 95.84·51.23, `2023-11-unit-rate-print-vs-division`). 2023-01·06·10 회귀 통과(06 경고 1건은 기존 단가 표기 차이)
  - 스크립트 검산: 총괄표 27행 세 항등식·관리비차감 공가 분리, 일반관리비 4개 소계, 수선유지비 24행 3열·잔액 4건·새 분납 7건, 난방(73,500원/MWh 2,255원 차이)·급탕 정확 일치, 전기 4개 소계·승강기 35행(kWh 12,505·2,407,930)·단가 192.56, 수도, 음식물 1,148세대, 보험 6행 곱셈, 입대의 940, 장충·분전, 주차, 관리외 수익·비용 행 합·전월 연결·부과차익 2,830원·이자 원천징수, 예금 15행·재예치 산식·인상분 916,820×5
  - K-apt 2023-11: 공용관리비 96,738/96,737,770, 장충 8,810, 잡수입 23,518/23,517,582, 입주자기여 11,395/11,394,996, 공동기여 12,123/12,122,586 — 일치
  - 화면: 2023-11 19개 절 렌더, 콘솔 오류 0건
- 자료 정리: 11월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2023년 12월분(2023년 마지막). 확인할 것 — 보험 총액 표기 정정 여부, 경비·청소 계약 만료(12.31)와 입찰(청소 12.1 유찰·취소), 관리비차감 11/11회 종료, 어린이집 임대 만료(11.30) 후 임대수입, 엘리베이터 TV 광고 3,000,000원(12.10~), 어린이집 전기·급탕·수도 복귀, 재활용 계약 만료(2024.1.10)

### FEES-20260911-61 — 2023년 10월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-11 09:05:00 KST
- 사용자 지시: "2023년부터 적재해줘"(계속)
- 원본: `2023년 10월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `27cd43a3…60ce5d` · 게시 2023-11-23 10:36 · 쪽 순서 정상
- 수정 범위: `fees/data-2023.json`(27행), `fees/detail-2023.json`(20개 절, 부과범위 `foodWaste1149oct` 추가), `fees/data.json`, `fees/reviews.json`(3건), `fees/README.md`, 포털·회의록 앱 v410(FEES v=99, fees CACHE_V 98), `docs/WORK_STATUS.md`
- 달라진 것: 난방 재개(세대난방 52.23MWh 3,394,950원, 급탕 5,484㎥ 27,854,170원·단가 5,079원), 화재보험 4종 12/12회 마지막 회차(승강기배상 9.27 만료분 잔액 부과·MG 새 증권 미반영), 수선유지비 회차 표기 정상화·새 분납 4건, 추석 격려금 2/2회 종료, 음식물 640,000원(면제 22세대·1,149세대), 어린이집 전기·급탕·수도 두 달째 0, 장충 정기적금 12회 납입 완료
- **원문 오기:** 광대역증폭기 A/S 「326,700+480,700=770,000원」(실제 807,400원, 월 269,130원 = 807,400÷3), 비상발전기 배터리 3/3회 200원 차이(`2023-10-repair-amplifier-total-misprint`)
- 검증:
  - `check-fees.ps1 -Period 2023-10 -Prev 2023-09` → **ALL CHECKS PASSED, 경고 0건**. 2023-01~09 회귀 통과
  - 스크립트 검산: 총괄표 27행 세 항등식, 일반관리비 4개 소계, 수선유지비 23행 3열·잔액 5건·새 분납 4건, 난방(세대 65,000원/MWh)·급탕 934원 차이, 전기 4개 소계·승강기 35행(kWh 15,217·2,844,340)·단가 186.88, 수도(-506㎥), 음식물 1,149세대, 보험 4종 잔액 산식·분전, 입대의 940, 장충·분전, 주차, 관리외 수익·비용 행 합·전월 연결·부과차익 314원, 예금 13행·적금 12회
  - K-apt 2023-10: 공용관리비 99,686/99,686,000, 장충 8,810, 잡수입 10,820/10,819,644, 입주자기여 0, 공동기여 10,820 — 일치
  - 화면: 2023-10 20개 절 렌더, 콘솔 오류 0건
- 자료 정리: 10월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2023년 11월분. 확인할 것 — 화재보험 갱신(10.25 의결 메리츠 26,707,600원, 11.09~), 승강기 책임보험 MG 438,100원 반영 여부, 어린이집 사용료 복귀, 전산용역 407,000 동결, 관리비차감 10/11회, 장충 적금 만기(11.26)·정기예금 215,650,858원 만기(11.30) 재예치, 어린이집 임대 2년분 만료(11.30)

### FEES-20260911-60 — 2023년 9월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-11 08:30:00 KST
- 사용자 지시: "2023년부터 적재해줘"(계속)
- 원본: `2023년 09월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `7c183c7a…04166cd` · 게시 2023-10-23 10:53 · 쪽 순서 정상
- 수정 범위: `fees/data-2023.json`(27행), `fees/detail-2023.json`(20개 절), `fees/data.json`, `fees/reviews.json`(2건), `fees/README.md`, 포털·회의록 앱 v409(FEES v=98, fees CACHE_V 97), `docs/WORK_STATUS.md`
- **조경 태인이앤지 새 계약 1/24회(85,800,000원, 월 3,575,000원 — 강한조경 대비 +20%)**, 추석 격려금 1/2회, 위탁관리 계약기간 갱신 표기(2023.07.01~2024.06.30), 급탕 1,790원/㎥, 8월 사용 전기료 81,302,440원(2023년 최대)
- **원문 오기:** 산출내역 분납 회차 표기 다수가 8월분과 같음(하자보수 대금·L3·방화벽은 잔액 정산 금액인데 「11/12」·「5/6」, 보험 5행도 8월 회차) — 잔액 산식으로 실제 회차 검산(`2023-09-installment-labels-stale`). 어린이집 전기·급탕·수도 0(검침 누락 의심)
- 검증:
  - `check-fees.ps1 -Period 2023-09 -Prev 2023-08` → **ALL CHECKS PASSED**(경고는 인쇄 단가 차이만). 2023-01~08 회귀 통과
  - 스크립트 검산: 총괄표 27행 세 항등식, 일반관리비 4개 소계, 수선유지비 25행 3열·잔액 4건·새 분납 3건, 난방·급탕 단가, 전기 4개 소계·승강기 35행(kWh 14,003·2,074,940)·단가 148.16, 수도(음수 공동), 음식물, 보험·분전, 입대의 940, 장충·분전, 주차, 관리외 수익·비용 행 합·전월 연결·이자 원천징수, 예금 13행·적금 11회·하자 이자
  - K-apt 2023-09: 공용관리비 100,037/100,037,356, 장충 8,810, 잡수입 10,900/10,899,917, 입주자기여 252/252,353, 공동기여 10,648/10,647,564 — 일치
  - 화면: 2023-09 20개 절 렌더, 콘솔 오류 0건
- 자료 정리: 9월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2023년 10월분. 확인할 것 — 승강기 책임보험 MG 438,100원 새 증권(9.27~), 추석 격려금 2/2회, 어린이집 사용료 복귀, 전산용역(10.25 의결 407,000 동결), 관리비차감 9/11회, 화재보험 마지막 회차(11.09 만료, 10.25 메리츠 26,707,600원 의결)

### FEES-20260911-59 — 2023년 8월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-11 07:55:00 KST
- 사용자 지시: "2023년부터 적재해줘"(계속)
- 원본: `2023년 8월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `be2ae26f…57e9f8f` · 게시 2023-09-22 15:32 · 쪽 순서 정상
- 수정 범위: `fees/data-2023.json`(27행), `fees/detail-2023.json`(20개 절), `fees/data.json`, `fees/reviews.json`(2건), `fees/README.md`, 포털·회의록 앱 v408(FEES v=97, fees CACHE_V 96), `docs/WORK_STATUS.md`
- 달라진 것: 조경(강한조경) 종료로 수선유지비 -3,880,390원(새 분납 3건은 분양 전액), 하계휴가비 2/2회 종료, 관리사무소 주민세 62,500원, 급탕 4,980원/㎥(+38%), 7월 사용 전기료 75,516,210원(2023년 최대), 예금 합계 20억 초과. 원문 내부 불일치는 일반관리비 인쇄 단가 330.25 vs 330.23 하나(`2023-08-unit-rate-print-vs-division`)
- 검증:
  - `check-fees.ps1 -Period 2023-08 -Prev 2023-07` → **ALL CHECKS PASSED, 경고 1건**(인쇄 단가). 2023-01~07 회귀 통과
  - 스크립트 검산: 총괄표 27행 세 항등식, 일반관리비 4개 소계, 승강기, 수선유지비 19행 3열·저수조 잔액·새 분납 3건, 난방·급탕 단가, 전기 4개 소계·승강기 35행(kWh 13,265·2,020,140)·단가 152.23, 수도, 음식물, 보험·분전, 입대의 940, 장충·분전, 주차, 관리외 수익·비용 행 합·전월 연결, 예금 13행·적금
  - K-apt 2023-08: 공용관리비 95,849/95,849,160, 장충 8,810, 잡수입 10,802/10,801,890, 입주자기여 0, 공동기여 10,802 — 일치
  - 화면: 2023-08 20개 절 렌더, 콘솔 오류 0건
- 자료 정리: 8월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2023년 9월분. 확인할 것 — 조경 태인이앤지 85,800,000원 1/24회 시작, 추석 격려금(9.21 의결 예산대로), 승강기 책임보험 MG 438,100원(9.27~), 위탁관리 재계약 반영, 관리비차감 8/11회

### FEES-20260911-58 — 2023년 7월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-11 07:20:00 KST
- 사용자 지시: "2023년부터 적재해줘"(계속, 한도 재설정 후 이어서)
- 원본: `2023년 7월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `077201f8…e0231f3b3` · 게시 2023-08-24 09:46 · 쪽 순서 정상
- 수정 범위: `fees/data-2023.json`(27행), `fees/detail-2023.json`(20개 절), `fees/data.json`, `fees/reviews.json`(3건), `fees/README.md`, 포털·회의록 앱 v407(FEES v=96, fees CACHE_V 95), `docs/WORK_STATUS.md`
- **장충 재예치(7.29 만기 신한 24,311,826 + 세후 이자 641,105 = 국민 24,952,931원, 2024.07.31 만기):** 설명행 산식·원천징수 산식 검산 일치. 2024년 7월의 213동 옥상방수 가지급금 19,800,000원 차감 재예치(5,927,690원)로 이어지는 예금
- 하계휴가비 1/2회(관리 1,500,000·미화 600,000·경비 500,000 = 2,600,000원, 7.23 의결 「예산대로」), 2023년도 외부회계감사수수료 1,243,000원 6분납 시작, 승강기 부품 교체 616,000원, 조경 강한조경 24/24회 종료, 소방 작동기능점검비 5,293,140원(6회)·지적사항 보수 3,234,000원(6회) 시작, 급탕 3,620원/㎥(정확히 일치)
- **원문 특이:** 난방·급탕 절 기간 표기 「06.01~06.30」 그대로(금액은 7월), 위탁관리 계약기간 만료 표기 유지(`2023-07-heading-period-stale`)
- 검증:
  - `check-fees.ps1 -Period 2023-07 -Prev 2023-06` → **ALL CHECKS PASSED**(경고는 인쇄 단가 차이만). 2023-01~06 회귀 통과
  - 스크립트 검산: 총괄표 27행 세 항등식(이번 달은 입주자분 합계도 일치), 일반관리비 4개 소계·감사비 6분납·모니터 12/12회, 승강기 2행, 수선유지비 24행 3열·종료 5건·새 분납 4건, 난방·급탕 단가, 전기 4개 소계·승강기 35행(kWh 14,640·2,787,080)·단가 190.38, 수도, 음식물, 보험 5행·분전, 입대의·선관위 940, 장충·분전 6행, 주차, 관리외 수익·비용 행 합·전월 연결·이자 원천징수, 예금 13행·재예치 산식·적금
  - K-apt 2023-07: 공용관리비 100,005/100,004,560, 장충 8,810/8,810,450, 잡수입 11,021/11,020,765, 입주자기여 758/757,795, 공동기여 10,263/10,262,970 — 일치
  - 화면: 2023-07 20개 절 렌더, 콘솔 오류 0건
- 자료 정리: 7월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2023년 8월분. 확인할 것 — 하계휴가비 2/2회, 위탁관리 재계약 반영(8.21 회의 뒤), 승강기 책임보험 MG 438,100원(9.27~) 반영 시점, 관리비차감 7/11회, 장충 적금에 4,873,260원 반영 여부

### FEES-20260911-57 — 2023년 6월분 적재(조기분양 전환 첫 달)

- 담당: Claude
- 상태: `done` — 2026-09-11 05:30:00 KST
- 사용자 지시: "2023년부터 적재해줘"(계속)
- 원본: `2023년 6월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `4fc6b2b8…67aed2bc` · 게시 2023-08-02 13:48 · 쪽 순서 정상
- 수정 범위: `fees/data-2023.json`(27행 + detailExtraction.note), `fees/detail-2023.json`(20개 절, allocationScopes `sale940`·`rental231` 추가), `fees/categories.json`(+`insurance-sale` 「보험료(분양전환)」, 31개), `fees/data.json`, `fees/reviews.json`(4건), `fees/tools/check-fees.ps1`(suppress `monthly-total` 신설), `fees/README.md`(suppress 10종), 포털·회의록 앱 v406(FEES v=95, fees CACHE_V 94), `docs/WORK_STATUS.md`
- **조기분양 전환(2023.6.16 의결) 첫 달 — 서식 변화(reviews `2023-06-early-sale-conversion`):** 「수선유지비(계량기교체)」 행 소멸·「보험료(분양전환)」 행 신설(28행 유지), 승강기유지비 1,171세대 한 표, 수선유지비·입대의·선관위 940/231세대, 장충금 70.02 → 86.25원/㎡(4,873,260원 — 2025년까지 이어지는 금액), 재난배상보험 새 계약 3분할(분양 424,620·분전 343,060·임대분 잡지출 189,320), 산출내역 20개 절(13-1 화재보험료[분전]), 관리비차감 연체료 항목 종료
- **원문 합계 오기:** 부과총괄 당월부과액 입주자분 210,552,306원 ≠ 27행 합 210,582,230원(= 당월부과금액 − LH 청구분, 29,924원 차이). check-fees에 `monthly-total`(field·gap) suppress를 추가해 WARN 처리(`2023-06-resident-total-misprint`)
- 그 밖: 경비원용역비 -930,640원(사유 없음), 선관위 운영비 1,380,000원(2023년 최대), 입대의 운영비 1,240,000원, 음식물 960,000원, 가로등 보조금 새 회차 590,100원 1/6회, 급탕 3,455원/㎥(1,915원 차이), 장충(분전) 51B 행 정상화(3,937,190원)
- 검증:
  - `check-fees.ps1 -Period 2023-06 -Prev 2023-05` → **ALL CHECKS PASSED**(경고: monthly-total 1건 + 인쇄 단가 차이). 2023-01~05 회귀 통과
  - 스크립트 검산: 총괄표 27행 세 항등식·관리비차감 5/11회, 일반관리비 4개 소계·새 분납 3건, 수선유지비 22행 3열·잔액 3건·새 분납 3건·940세대 면적비, 난방(세대 0)·급탕, 전기 4개 소계·승강기 35행(kWh 13,599·2,613,340)·단가 192.21, 수도, 음식물 1,148세대, 보험 5행·재난 새 계약·분전 12분납, 입대의·선관위 940세대, 장충 86.25, 장충(분전) 6행 곱셈, 주차, 관리외 수익·비용 행 합·전월 연결·이자 원천징수, 예금 13행·적금·하자 이자
  - K-apt 2023-06: 공용관리비 96,003/96,002,754, 장충 8,810/8,810,450, 잡수입 10,771/10,771,100, 입주자기여 252/252,300, 공동기여 10,519/10,518,800 — 일치
  - 화면: 2023-06 20개 절 렌더(13-1·940세대 표 포함), 콘솔 오류 0건
- 자료 정리: 6월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2023년 7월분. 확인할 것 — 위탁관리수수료 재계약(2023.07.01~, 6.16 의결 찬반투표), 조경 24/24회 종료·태인이앤지 신규(9월), 장충 적금에 4,873,260원 반영, 7.29 만기 신한 정기예금 재예치, 하계 휴가비(예산대로), 관리비차감 6/11회

### FEES-20260911-56 — 2023년 5월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-11 04:45:00 KST
- 사용자 지시: "2023년부터 적재해줘"(계속)
- 원본: `2023년 5월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `22dd7ab9…6cd362fb` · 게시 2023-06-26 10:00 · 쪽 순서 정상
- 수정 범위: `fees/data-2023.json`(27행), `fees/detail-2023.json`(19개 절, allocationScopes `foodWaste1148may`), `fees/data.json`, `fees/reviews.json`(4건), `fees/tools/check-fees.ps1`(suppress `alloc-row` 신설), `fees/README.md`(suppress 9종), 포털·회의록 앱 v405(FEES v=94, fees CACHE_V 93), `docs/WORK_STATUS.md`
- **원문 인쇄 오류:** 장기수선충당금(분전) 표가 5월분부터 타입별 단가(LH) 표로 바뀌었는데 51B 행이 44 × 9,160 = 403,040원 자리에 402,720원 → 절 합계·총괄표까지 3,936,870원(-360). check-fees에 `alloc-row`(section·type) suppress를 추가해 WARN 처리(`2023-05-longterm-sale-51b-row-misprint`)
- 그 밖: 급여·건강보험료 변동(관리직원 교체 추정), 동복·공기구 분납 종료, 재난배상보험 12/12회 종료, 가로등 보조금 5/5회 종료(누계 2,038,580원), 열요금 47,000원/MWh·급탕 3,710원(사용량×단가 정확히 일치), 난방 기간 표 사용량 568.40 또 반복, 음식물 1,148세대
- 검증:
  - `check-fees.ps1 -Period 2023-05 -Prev 2023-04` → **ALL CHECKS PASSED, 경고 3건**(alloc-row 1건 + 수선유지비 인쇄 단가 104.9/104.77·59.2/59.17 — reviews `2023-05-unit-rate-print-vs-division`). 2023-01~04 회귀 통과
  - 스크립트 검산: 총괄표 27행 세 항등식·관리비차감 4/11회, 일반관리비 4개 소계·동복 잔액, 승강기, 수선유지비 21행 3열·잔액 1건·새 분납 3건, 난방 3열·단가 2건, 급탕 단가 2건, 전기 4개 소계·승강기 35행(kWh 13,185·2,363,130)·단가 179.25·보조금 누계, 수도, 음식물 1,148세대, 보험 5행·재난 잔액, 장충(분전) 6행(51B 오류 320원 명시), 주차, 관리외 수익·비용 행 합·전월 연결, 예금 13행·적금 7회
  - K-apt 2023-05: 공용관리비 96,194/96,193,750, 장충 7,893/7,893,310, 잡수입 10,239/10,239,420, 입주자기여 0, 공동기여 10,239 — 일치
  - 화면: 2023-05 19개 절 렌더, 콘솔 오류 0건
- 자료 정리: 5월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2023년 6월분 — **조기분양 전환(2023.6.16 의결) 첫 달.** 장충 86.25원/㎡(4,873,260원)·분양 940/임대 231 분리로 서식이 바뀔 것. 재난배상보험 갱신(6.30), 위탁관리 계약 만료(6.30), 관리비차감 5/11회 확인

### FEES-20260911-55 — 2023년 4월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-11 04:10:00 KST
- 사용자 지시: "2023년부터 적재해줘"(계속)
- 원본: `2023년 4월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `a6a4ff3a…3790ac79` · 게시 2023-05-23 13:17 · 쪽 순서 정상
- 수정 범위: `fees/data-2023.json`(27행), `fees/detail-2023.json`(19개 절, allocationScopes `foodWaste1149apr`), `fees/data.json`, `fees/reviews.json`(4건), `fees/README.md`, 포털·회의록 앱 v404(FEES v=93, fees CACHE_V 92), `docs/WORK_STATUS.md`
- **2022년 결산 장충 예치 8,430,320원 확인:** 3.30 만기 국민은행 정기예금 65,562,508원이 75,069,161원(2024.04.03 만기)으로 재예치됐고 65,562,508 + 세후 이자 1,076,333 + 8,430,320 = 75,069,161원으로 정확히 맞음(원문 설명행 없음, 검산으로 확인 — `2023-04-longterm-redeposit-with-2022-settlement`). 이 예금이 2024년 4월 110,495,227원 재예치의 원금
- 중계기수입 19,000,000원(K-apt 입주자기여 20,272천원 = 중계기 + 장충이자 1,272,253원과 일치), 작은도서관 도서 지원금 340,140원/구입 327,450원, 승강기 분납 종료, 수선유지비 새 분납 5건(기계설비 성능점검 1,914,000원 등), 열요금 57,000원/MWh·급탕 4,900원(이번 달은 사용량×단가 정확히 일치)
- **원문 특이:** 난방 「가. 기간」 표 사용량 568.40이 3월 값 반복(`2023-04-heating-period-usage-stale`). 잡수입 통장 89백만원 감소·관리비 신한 84백만원 증가(설명 없음)
- 검증:
  - `check-fees.ps1 -Period 2023-04 -Prev 2023-03` → **ALL CHECKS PASSED, 경고 3건**(인쇄 단가 ≠ 나눗셈: 일반관리비 321.22/321.16·수선유지비 분양 89.8/89.77·관리비차감 임대 -93.76/-93.81 — reviews `2023-04-unit-rate-print-vs-division`). 2023-01~03 회귀 통과
  - 스크립트 검산: 총괄표 27행 세 항등식·관리비차감 3/11회, 일반관리비 4개 소계·염화칼슘 3/3회, 승강기 1행 분양+임대, 수선유지비 19행 3열·새 분납 5건 산식·스프링클러 잔액, 난방 3열·단가 3건, 급탕 단가, 전기 4개 소계·승강기 35행(kWh 14,441·2,615,020)·단가 181.00, 수도, 음식물 1,149세대, 보험 5행, 장충(분전), 주차, 관리외 수익·비용 행 합·전월 연결·이자 원천징수, 예금 13행 합계·적금 6회·재예치 산식
  - K-apt 2023-04: 공용관리비 95,985/95,984,810, 장충 7,894/7,893,670, 잡수입 31,017/31,016,993, 입주자기여 20,272/20,272,253, 공동기여 10,745/10,744,740 — 일치
  - 화면: 2023-04 19개 절 렌더, 콘솔 오류 0건
- 자료 정리: 4월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2023년 5월분. 확인할 것 — 관리비차감 4/11회, 조경 22/24회, 승강기 안전검사 6/12회, 재난배상보험 12/12회 종료(6월 갱신), 소장 교체 여부

### FEES-20260911-54 — 2023년 3월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-11 03:40:00 KST
- 사용자 지시: "2023년부터 적재해줘"(계속)
- 원본: `2023년 3월분 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `7ce624a7…89bfbf87` · 게시 2023-04-24 15:49 · 쪽 순서 정상
- 수정 범위: `fees/data-2023.json`(27행), `fees/detail-2023.json`(19개 절), `fees/data.json`, `fees/reviews.json`(2건), `fees/README.md`, 포털·회의록 앱 v403(FEES v=92, fees CACHE_V 91), `docs/WORK_STATUS.md`
- 달라진 것: 소독 ㈜그린피아한성 521,000원(2023.03~2024.02), 선관위 운영비 487,530원 첫 발생(관리외 임차인선관위 287,820원), 법인세 2,227,870원, 하자 예치금 이자 252,247원(세후 213,407원 = 예금 증가분), 열요금 70,000원/MWh(세대 난방 사용량×단가 정확히 일치), 승강기 메인보드 3/3회 종료, 관리비차감 2/11회
- **원문 특이:** 공동수도 사용량 -366㎥(2월 1,082㎥ 과다 계상의 되돌림으로 보임, 금액은 양수) — reviews `2023-03-common-water-negative`. 집기비품 「7/12회」 2개월 연속(오기 추정)
- 검증:
  - `check-fees.ps1 -Period 2023-03 -Prev 2023-02` → **ALL CHECKS PASSED, 경고 0건**. 2023-02·01 회귀 통과
  - 스크립트 검산: 총괄표 27행 세 항등식·관리비차감 산식, 일반관리비 4개 소계, 승강기 3/3회 잔액, 수선유지비 21행 3열·마지막 회차 3건, 난방 3열·단가, 급탕, 전기 4개 소계·승강기 35행(kWh 12,415·2,232,740)·단가 179.80, 수도(음수 사용량 포함 합계), 음식물 1,150세대, 보험 5행, 장충(분전) 423세대, 주차, 관리외 수익·비용 행 합·전월 연결, 이자 원천징수, 예금 13행 합계·적금 5회·하자 이자
  - K-apt 2023-03: 공용관리비 96,763/96,762,600, 장충 7,894/7,893,670, 잡수입 11,080/11,079,513, 입주자기여 252/252,247, 공동기여 10,827 — 일치
  - 화면: 2023-03 19개 절 렌더, 콘솔 오류 0건
- 자료 정리: 3월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2023년 4월분. 확인할 것 — 3.30 만기 장충 정기예금 65,562,508원 재예치(3.20.2024 의결과 대응하는 2023년 의결은 회의록 앱 2023-03 회의), 2022년 결산 장충 예치 8,430,320원의 예금 반영, 관리비차감 3/11회, 동절기 염화칼슘 3/3회

### FEES-20260911-53 — 2023년 2월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-11 03:05:00 KST
- 사용자 지시: "2023년부터 적재해줘"(1월분에 이어 계속)
- 원본: `2023년 2월분 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `229726b1…041134f1` · 게시 2023-03-22 14:21 · 쪽 순서 정상
- 수정 범위: `fees/data-2023.json`(27행), `fees/detail-2023.json`(19개 절, allocationScopes `foodWaste1150feb`), `fees/data.json`, `fees/reviews.json`(4건), `fees/tools/check-fees.ps1`(suppress `supp-total` 신설), `fees/README.md`(suppress 8종 문서화), 포털·회의록 앱 v402(FEES v=91, fees CACHE_V 90), `docs/WORK_STATUS.md`
- **2022년 결산 이익잉여금 관리비 차감 시작(11회):** 임대 72,558,132원 → 월 6,596,190원, 분양 58,718,134원 → 월 5,338,010원 + 임대동 1월 연체료 68,840원 = 관리비차감 -12,003,040원. 분양 비고에 「2022년 결산 장충금 예치 8,430,320원」(예치 시점 확인 대상)
- **원문 합계 오기 1건:** 관리외 수익 합계 행의 전월잔액 29,365,850원 ≠ 행 합 29,395,850원(기타수익 30,000원 누락). check-fees에 `supp-total`(sourceTable·field·gap) suppress를 추가해 WARN 처리(`2023-02-income-prev-total-misprint`)
- 그 밖: 경비원용역비 +2,123,080원(11.2%, 사유 없음), 산재·건강보험 요율 변경, 열요금 82,000원/MWh·급탕 7,300원(단가×사용량 차이 820원·43,300원), 공동수도 1,082㎥, 공가세대 전기 262kWh 첫 등장, 음식물 1,472,000원(면제 21세대)
- 검증:
  - `check-fees.ps1 -Period 2023-02 -Prev 2023-01` → **ALL CHECKS PASSED, 경고 1건**(supp-total). 2023-01 회귀 통과
  - 스크립트 검산: 총괄표 27행 세 항등식, 관리비차감 1/11회 산식 2건·연체료 짝, 일반관리비 4개 소계, 승강기 2행 분양+임대, 수선유지비 18행 3열·새 분납 3건, 난방 3열·소계, 급탕, 전기 4개 소계·승강기 35행(kWh 12,680·2,342,850)·단가 184.77, 수도, 음식물 1,150세대, 보험 5행, 장충(분전) 423세대, 주차, 관리외 수익·비용 행 합·전월 연결(1월 잔액과 일치), 예금 13행 합계·적금 4회
  - K-apt 2023-02: 공용관리비 97,311/97,310,960, 장충 7,894/7,893,670, 잡수입 10,508/10,507,853, 입주자기여 0/0, 공동기여 10,508 — 일치
  - 화면: 2023-02 19개 절 렌더, 콘솔 오류 0건
- 자료 정리: 2월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2023년 3월분. 확인할 것 — 소독 업체 교체(㈜그린피아한성 521,000원 예상), 관리비차감 2/11회, 관리규약 개정안 인쇄 3/3회, 장충 예치 8,430,320원의 예금 반영, 경비원용역비 수준

### FEES-20260911-52 — 2023년 1월분 적재(2023년 연도 파일 신설)

- 담당: Claude
- 상태: `done` — 2026-09-11 02:30:00 KST
- 사용자 지시: "2023년부터 적재해줘"
- 원본: `2023년 1월분 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `86ee9c14…9973b7da` · 게시 2023-02-23 17:49 · 쪽 순서 정상(인쇄 = 원문 + 2). Downloads에 2023년 1~12월 12개 모두 있음(각 18쪽)
- 수정 범위: **신설** `fees/data-2023.json`·`fees/detail-2023.json`(스크래치 `add-2023-01-summary.pl`의 `append_array`가 빈 배열을 처리, allocationScopes에 `rental654`·`foodWaste1151jan`), `fees/categories.json`(+`repair-meter-replacement` 「수선유지비(계량기교체)」, 30개), `fees/data.json`(2023 연도 항목), `fees/reviews.json`(3건), `fees/audit/kapt.json`(**K-apt 2023년 1~12월 월별 관리비 블록 추가**), `fees/README.md`, 포털·회의록 앱 v401(FEES v=90, fees CACHE_V 89), `docs/WORK_STATUS.md`
- **2023년 서식(2024년과 다른 점, reviews `2023-01-format-baseline`):** 부과총괄 28행(공용관리에 「수선유지비(계량기교체)」, 전기료 묶음에 TV수신료·경로당) · 산출내역 19개 절 · 조기분양 전환(6월분) 전이라 승강기유지비·수선유지비·관리비차감을 **분양 517세대(56,502.66㎡)·임대 654세대(70,841.36㎡)** 로 분리 부과 · 보험료·입대의·선관위 운영비는 분양 517세대만(임대분 LH부담) · 장충금 분양 70.02원/㎡(3,956,440원), 장충(분전)은 조기분양 423세대 동별(세대수) 표(composition) · 관리비차감은 이익잉여금이 아니라 임대동 연체료수입 차감(-195,850원, 관리외 비용 「관리비차감(연체료수입)」과 짝) · 청소 ㈜이오티앤디, 소독 ㈜에스앤산업 520,000원, 조경 강한조경(2021.08~2023.07)
- **원문 내부 불일치 3건(reviews):** ① 예금 설명행 「50,325,549 + 723,801 = 51,049,750」은 400원 안 맞음(400dpi 재확인, 잔액·합계는 일치) ② 세대 난방 691.40MWh × 84,500 = 58,423,300 vs 금액 58,363,840(59,460원 차이, 빈 「바우처할인」 행 의심) ③ 세대 급탕 6,891㎥ × 7,500 = 51,682,500 vs 51,641,830(40,670원 차이). 합계·소계는 모두 맞아 check-fees 통과
- 검증:
  - `check-fees.ps1 -Period 2023-01 -Prev ""` → **ALL CHECKS PASSED, 경고 0건**(19개 절, allocation 합 = lineItem billed). 회귀는 파일 신설이라 다른 해에 영향 없음
  - 스크립트 검산: 총괄표 27행 세 항등식·groupTotals 5개·관리비차감/과오입금 산식, 일반관리비 4개 소계, 승강기 3행 분양+임대·면적비, 수선유지비 19행 3열·분납 17건 산식, 난방 3열·소계, 승강기 35행(kWh 13,986·2,372,870), 전기 4개 소계, 수도, 음식물 1,151세대, 보험 5행 12분납, 장충(분전) 동별 423세대, 주차 집계, 관리외 수익 17행·비용 13행(회계연도 첫 달 전월잔액 0), 이자 원천징수 산식, 예금 13행 합계·적금 3회
  - K-apt 2023-01: 공용관리비 96,990/96,989,727, 장충 부과 7,894/7,893,670, 잡수입 29,396/29,395,850, 입주자기여 856/855,541, 공동기여 28,540/28,540,309 — 모두 일치
  - 화면: 월 선택에 2023-01 추가, 19개 절 렌더(임대 654세대 표 포함), 콘솔 오류 0건
- K-apt 추출은 홈 → `goMapView('/apiinfo/goApiInfoSearch.do')` → selectKapt 폼(bjd_code 4113310600·kapt_code A10027842·search_date 202301) 제출 → `fn_searchByMonth` 소스의 `[{"resultList"…` JSON을 괄호 균형으로 잘라 파싱(정규식은 중첩 때문에 실패). 2023년은 장충금 월사용액 12개월 모두 0
- **적재 도구 버그 수정(기존 자료 정정):** 산출내역 스크립트의 `split_t` 헬퍼가 `my (@r,$a,$sa,$re)=((),0,0,0)`로 배열 슬러프를 일으켜 분양·임대 분리표(승강기유지비·수선유지비)마다 맨 앞에 숫자 `0` 행 3개가 끼어 있었다(화면에 「0원 0원 —」 빈 행 3줄로 보임). `detail-2024.json` 63행·`detail-2025.json` 66행·`detail-2023.json` 6행을 제거하고(JSON 재파싱·split 행 전부 객체 확인), 헤드 템플릿(`add-2024-03-head.pl`·`add-2023-01-head.pl`)을 고침. check-fees는 이 행을 0으로 합산해 잡지 못했음 — 2026년 파일은 다른 스크립트라 무관
- 자료 정리: 1월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2023년 2월분부터 같은 절차. 2월분에서 확인할 것 — 설날 격려금 2/2회, 소독 계약 만료(2월까지), 관리비차감 연체료 방식 지속 여부, 재활용수입 1월 일시 계상 뒤 0 유지

### FEES-20260911-51 — 2024년 의결 대조(decisions.json)

- 담당: Claude
- 상태: `done` — 2026-09-11 02:05:00 KST
- 사용자 지시: "응 2024년 의결 대조 진행해줘"
- 수정 범위: `fees/decisions.json`(의결 사전 +50건 = 105건, 대조 결과 +39건 = 98건, purpose·updatedAt), 포털·회의록 앱 v400(FEES v=89, fees CACHE_V 88), `docs/WORK_STATUS.md`
- 방법: 회의록 앱 `data-2023.json`(2023-06 이후)·`data-2024.json` 24개 회의의 안건·의결문을 펼쳐(스크래치 `minutes-2024.txt`) 2024년 12개월 부과총괄·산출내역·관리외·예금 항목과 대조. 삽입은 스크래치 `update-decisions-2024.pl`(손 편집 형식 스플라이싱, 의결 참조·상태값 검증 포함)
- 2024년 39건 상태: 의결 확인 18 · 부분 확인 9 · 예산·관례 근거 5 · 확인 필요 5 · 의결 기록 없음 1 · 성격상 의결 불요 1
- **확인 필요 5건(계약서·증권·결산서 필요):** ① 승강기 보수비용 20,079,980원 12회(4월분~) — 의결은 2022년도분 14,691,600원(수선유지비 계정), 2023년도분 입찰 결과 없음 ② 청소비 — 회의록 「24년 월 계약금액 20,889,840원」 vs 부과 17,459,560~18,462,540원, 낙찰 의결 없음 ③ 경비비 — 「24,072,260원」 vs 부과 22,921,520~23,446,720원 ④ 화재보험 2024.11 갱신 — 의결 삼성화재 36,377,200원 vs 원문 「메리츠보험 외」 28,441,460원(940세대분) + 임대분 잡지출 ⑤ 어린이집임대수입 2024년 0원(2년 일시납 추정)
- **의결 기록 없음 1건:** 12월 석회 피해차량 보상 1,624,900원(3회) + 석회물 제거 169,900원
- **의결과 정확히 맞은 것:** 관리비차감(임대 27,415,126원 11회), 장충 예치 33,254,485원·재예치 108,323,646원(원리금 110,495,227), 분전 수수료 소급(5.55원/㎡·7월~), 승강기 재계약 3,168,000원, 저수조 880,000×2, 위탁관리 313,660원, 기계설비 3,300,000원, 회계감사 1,210,000원, 열교환기 세관 1,298,000원(= 1,180,000 × 1.1), 직무고시 330,000 × 4, 재활용수입 19,251,240원(= 1,370 × 1,171 × 12), 설 격려금 1,550,000원(소장 20만 + 9 × 15만), 전산 473,000원, 승강기 TV 첫 수입
- 부분 확인의 핵심: 7월 장충금 사용 19,800,000원(213동 옥상방수 가지급금 — 5.9 사용계획서·입찰 의결만, 낙찰·정산 없음), 10월 하자 예치금 중도해지·LH 반환 240,100,342원(9.11 상고 포기 의결, 로고스 성과보수 반환 35,601,669원은 회의록 없음), 11월 장충 재예치 4건(2024년 개별 의결 없음 → 2023.7 관례), 하계 휴가비(청소 550,000·경비 500,000 확인, 관리직원분 1,600,000원이 식대등 1,536,540원 행에 안 들어감), 승강기배상보험(의결 메리츠 403,300 vs 원문 「MG손해보험」 323,520)
- 검증: `check-fees.ps1 -Period 2024-12 -Prev 2024-11` decisions.json 파싱 포함 통과. 화면: 의결 대조 탭(잠금 해제 상태) 2024 대조 결과 39건 렌더, 배지 「의결 기록 없음 10건」, 의결 사전 105건, 콘솔 오류 0건
- 다음: 사용자 확인 대상은 위 확인 필요 5건 + 석회 보상. 2023년 4~6월 이전 의결(중계기 임대 등)은 2023년 관리비 적재 때 대조. 남은 원문 2018(5)·2022(6)·2023(12)

### FEES-20260910-50 — 2024년 12월분 적재(2024년 12개월 완료)

- 담당: Claude
- 상태: `done` — 2026-09-10 12:52:00 KST
- 사용자 지시: "응 이어서 해줘" → 한도 재설정 후 "중단했던 부분부터 계속 진행해 주세요"
- 원본: `2024년 12월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `ed047b27…6011e2603` · 게시 2025-02-12 16:58 · 쪽 순서 정상(인쇄 = 원문 + 2)
- 수정 범위: `fees/data-2024.json`(27행), `fees/detail-2024.json`(21개 절, allocationScopes `foodWaste1152`), `fees/data.json`(2024 → 12개월, fdp 2024-02~12), `fees/reviews.json`(7건), `fees/README.md`(2~12월), `fees/tools/check-fees.ps1`(회계연도 첫 달 규칙), 포털·회의록 앱 v399(FEES v=88, fees CACHE_V 87), `docs/WORK_STATUS.md`
- **관리비차감 11/11회 종료:** 잔액 정산 9,831,583·2,492,326원(합 12,323,909원)이 108,146,883 − 10 × 9,831,530, 27,415,126 − 10 × 2,492,280과 정확히 일치 — 2월분부터의 11회 차감 누계가 2023년 결산액과 맞음(`2024-12-fee-reduction-final-installment`)
- **위탁관리수수료(분전) 월 부과 시작:** 253,353원 = 소급액 1,266,765 ÷ 5, ㎡당 5.55원(분양세대와 같은 단가)
- 동절기 열요금 단가 100,000원/MWh·급탕 9,000원: 세대 난방 624.16MWh(62,416,000원), 급탕 6,592㎥. 11월분과 달리 사용량 칸이 금액 ÷ 단가와 정확히 맞음
- 2024 회계연도 마감: 관리외 수익 누계 202,076,169원·비용 50,940,738원, 예금 잔액 2,017,881,892원(장충 적금 2건 2회차, 하자보수 예치금 세후 이자 133,164원 증가 — 원천징수 산식 검산). 잡지출 80,500원(근조화환) 비고의 별세 대표 성명은 옮기지 않음
- 수선유지비 새 분납 9건 시작(승강기 안전검사 새 계약 6,087,400원 12회, 홈 네트워크 서버 6,150,250원 12회, CCTV POE HUB 4,697,000원 6회, 석회 피해차량 보상 1,624,900원 3회 등). 임대 단가 인쇄값 84.25 vs 84.22(경고 1건)
- **check-fees 규칙 추가:** 1월분(`-Period *-01`)은 관리외 표 전월 연결 대신 previousBalance = 0을 확인(회계연도 첫 달). 12월분이 생기면서 2025-01 → 2024-12 연결이 처음 실제 대조돼 26건 거짓 FAIL이 나던 것을 고침. 2024-01은 `-Prev ""`로 실행해야 함(기본값 2026-06이 끼면 거짓 FAIL)
- 검증:
  - `check-fees.ps1 -Period 2024-12 -Prev 2024-11` → **ALL CHECKS PASSED, 경고 1건**(임대 단가). 회귀: 2024-01(`-Prev ""`)·02~11·2025-01(→2024-12 총괄표 전월부과금액 27행 연결 일치)·2026-01·2025-12·2026-07 모두 통과(경고 수 변화 없음)
  - 스크립트 검산: 총괄표 27행 세 항등식, 관리비차감 잔액 정산 2건, 일반관리비 4개 소계·집기 12분할, 수선유지비 25행 3열·마지막 회차 3건·새 분납 9건, 분전 단가, 난방 사용기간 3열·발생내역 사용량×단가, 급탕 단가 3건, 전기 4개 소계·승강기 35행(kWh 14,261·금액 2,745,130)·단가 192.43, 수도 합계, TV 1,068 × 2,500, 음식물 1,152세대, 화재보험 5행, 면적별 부과표 18개, 주차수입 집계, 관리외 수익 17행·비용 13행 잔액식·합계, 예금 15행 합계·적금 2회차·하자보수 이자
  - K-apt 2024-12: 공용관리비 102,983/102,982,573, 장충금 8,810/8,810,450·사용 0, 잡수입 14,084/14,084,297, 입주자기여 157/157,394, 공동기여 13,927 — 모두 일치
  - 화면: 월 선택 31개월, 2024-12 상세 21개 절(7-1 분전·16 선관위 0원·20 관리비차감 11/11회) 정상 렌더, 콘솔 오류 0건(스크린샷은 창 렌더 타임아웃으로 생략, 본문 텍스트로 확인)
- 자료 정리: 12월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: **2024년 의결 대조 묶음**(장충금 19,800,000원 사용(7월, 213동 옥상방수 가지급금)·4월 장충 예치 33,254,485원·10월 하자보수 예치금 중도해지(LH 판결 반환금 240,100,342·로고스 성과보수 반환 35,601,669)·10월 의결 분전 수수료 소급·9월 입대의 운영비 2,043,600·승강기 보수 20,079,980·12월 석회 피해 보상). 1월분 원문 12·13쪽은 사용자가 완전한 PDF를 구하면 보강. 남은 원문: 2018(5)·2022(6)·2023(12).

### FEES-20260910-49 — 2024년 11월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-10 08:26:58 KST
- 사용자 지시: "응 이어서 해줘"(10월분에 이어 계속)
- 원본: `2024년 11월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽, 4.2MB 고해상 스캔) · SHA-256 `fc77662f…876561a1` · 게시 2024-12-24 10:35 · 쪽 순서 정상(인쇄 = 원문 + 2)
- 수정 범위: `fees/data-2024.json`(27행 + detailExtraction.note), `fees/detail-2024.json`(21개 절, allocationScopes `foodWaste1148nov`), `fees/data.json`, `fees/reviews.json`(7건), `fees/README.md`, 포털·회의록 앱 v398(FEES v=87, fees CACHE_V 86), `docs/WORK_STATUS.md`
- **「위탁관리수수료(분전)」 첫 등장(총괄표 27행, 산출내역 7-1절):** 원문 「2024년 10월 입주자대표회의 의결. 조기분양세대 2024년 7월분부터 11월분까지 소급 부과」. 1,266,765원 = 253,353원 × 5개월(2025년 월 부과액과 같은 단가). **10월 의결 내용은 의결 대조 대상**(`2024-11-commission-extra-retroactive`)
- **장충 예금·적금 4건 만기 재예치(2024.11.30):** 분양동 345,845,606원·조기분양 126,386,057원 정기예금(2025.11.29 만기), 적금 2건은 11월 부과액으로 신규. 원문 설명행 산식 6건을 `die`로 검산했고, **세후 이자 합(10,014,062·3,135,577)이 관리외 비용 전입액과 정확히 일치**, 세전 이자(11,836,892·3,706,327)는 K-apt 입주자기여 15,543천원과 일치
- 관리외 표가 2025년 서식으로(수익 17행·비용 13행, 「(분전)」 행·「장기수선충당예치금이자전입액」 이름). 화재보험 갱신(2024.11.09~2025.11.09, 월 2,023,360 → 2,471,030원). 소방 작동점검비가 「6/12회」 표기로 882,138원이 되어 종료 — 6월분부터의 회차 표기 의심 해소(실제 6회 분납)
- **원문 오류:** 난방 발생내역의 세대 난방 사용량 32.75MWh는 10월 값 반복(금액 13,179,990 ÷ 90,700 = 145.31MWh). 소계도 그 값 기준이라 check-fees는 통과, reviews.json에 기록(`2024-11-heating-usage-stale`)
- 검증:
  - `check-fees.ps1 -Period 2024-11 -Prev 2024-10` → **ALL CHECKS PASSED, 경고 0건**. 회귀: 2024-01~10·2025-01·12·2026-07 모두 통과(경고 수 변화 없음)
  - 스크립트 검산: 총괄표 27행 세 항등식, groupTotals 5개, 당월관리비 산식, 일반관리비 4개 소계·마지막 회차·절사, 청소·경비 산출내역, 승강기 4행 분양+임대·메인보드 6분할, 수선유지비 26행 3열·마지막 회차 5건·새 분납 4건, 분전 5개월 소급 산식, 난방(인쇄값 기준 소계·단가 불일치 정량)·급탕·전기(시설 소계)·수도 합계, TV 1,069 × 2,500, 승강기 35행(kWh 13,645·금액 2,626,720), 면적별 부과표 18개, 화재보험 새 계약 12분납 4건, 주차수입 집계, 관리비차감, 예금 합계 1,952,131,555원·재예치 산식 6건·새 적금 첫 회
  - K-apt 2024-11: 공용관리비 106,967/106,966,813, 장충금 8,810/8,810,450, 잡수입 26,427/26,427,326, 입주자기여 15,543/15,543,219, 공동기여 10,884/10,884,107 — 모두 일치
  - 화면: 2024-11 상세내역 21개 절 정상 렌더(분전 소급·재예치 설명행·사용량 반복 안내), 총괄 27행, 월 선택 30개월. 콘솔 404 3건은 포털 홈 초기 로드분(변화 없음)
- 자료 정리: 11월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2024년 12월분(마지막). 관리비차감 11/11회 종료, 위탁관리수수료(분전) 월 253,353원, 청소용역(㈜대한주택) 계약만료·2025년 ㈜라포르 전환 예고를 확인할 것. 12월분까지 끝나면 2024년 의결 대조(장충금 19,800,000원 사용·LH 판결 반환·분전 수수료 소급·입대의 운영비 9월 급증)를 별도 묶음으로.

### FEES-20260910-48 — 2024년 10월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-10 08:13:14 KST
- 사용자 지시: "응 이어서 해줘"(9월분에 이어 계속)
- 원본: `2024년 10월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `fa8483f5…a0baed64` · 게시 2024-11-22 16:57 · 쪽 순서 정상(인쇄 = 원문 + 2)
- 수정 범위: `fees/data-2024.json`(26행), `fees/detail-2024.json`(20개 절, allocationScopes `foodWaste1147`), `fees/data.json`, `fees/reviews.json`(6건), `fees/README.md`, 포털·회의록 앱 v397(FEES v=86, fees CACHE_V 85), `docs/WORK_STATUS.md`
- **하자보수충당예치금 정기예금(10억 1,299만원) 중도해지:** 해지액 1,013,640,167원(원금 + 세후 이자 643,341) − **LH 판결 반환금 240,100,342원** + **로고스 반환금(성과보수) 35,601,669원** = 809,141,494원을 자유예금으로. 세 단계 산식과 이자 원천징수(760,441 → 643,341)를 스크립트 `die`로 검산. 예금 합계 21.26억 → 19.60억. **LH 판결 반환·로고스 성과보수 반환의 근거 의결·판결은 의결 대조 대상, haja.json(하자판결금 수령 현황)과 대조할 것**(`2024-10-defect-deposit-early-termination`)
- 난방 시즌 시작(세대 난방 32.75MWh), 급탕비 1,300만 → 2,859만원. 난방 절 돌봄센터 행(사용량 1.00, 금액 빈칸, 소계에서 제외)은 9월분과 같은 유형 → `usage-total` suppress
- 화재보험 2023.11.09 계약 4건 12/12회 종료(마지막 회차 20~50원 차이, 합계 2,023,360원), 보험사 표기 「에리츠」→「메리츠」로 원문이 바로잡힘. 수선유지비 마지막 회차 5건·새 분납 3건으로 발생액 1원 단위(14,231,755원). 공동수도료 사용량 -651㎥(음수). **「위탁관리수수료(분전)」 절은 10월분에도 없음** → 11·12월분 확인
- 검증:
  - `check-fees.ps1 -Period 2024-10 -Prev 2024-09` → **ALL CHECKS PASSED, 경고 1건**(난방 돌봄센터 사용량). 회귀: 2024-01~09·2025-01·12·2026-07 모두 통과(경고 수 변화 없음)
  - 스크립트 검산: 총괄표 26행 세 항등식, groupTotals 5개, 당월관리비 산식, 일반관리비 4개 소계·공기구 5건 절사, 청소·경비 산출내역, 승강기 3행 분양+임대, 수선유지비 23행 3열·마지막 회차 5건·절사 3건, 난방(돌봄센터 제외 소계)·급탕·전기(시설 소계)·수도 합계, TV 1,071 × 2,500, 승강기 35행(kWh 13,714·금액 2,430,240), 면적별 부과표 17개, 주차수입 집계, 관리비차감, 예금 합계 1,959,785,598원·적금 증가액·하자보수 전환 산식 3단
  - K-apt 2024-10: 공용관리비 101,717/101,717,275, 장충금 8,810/8,810,450, 잡수입 12,055/12,054,968, 입주자기여 760/760,441, 공동기여 11,295/11,294,527 — 모두 일치
  - 화면: 2024-10 상세내역 20개 절 정상 렌더(LH 판결 반환금 설명행·메리츠 표기), 총괄 26행, 월 선택 29개월. 콘솔 404 3건은 9월분과 같은 포털 홈 초기 로드분(fees 자원 전부 200)
- 자료 정리: 10월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2024년 11~12월(2개월). 11월분에서 화재보험 갱신 계약, 위탁관리수수료(분전) 소급 부과, 하자보수 예치금 후속 처리를 확인할 것.

### FEES-20260910-47 — 2024년 9월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-10 07:59:48 KST
- 사용자 지시: "응 이어서 해줘"(8월분에 이어 계속)
- 원본: `2024년 09월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `1fd600f0…d08b594a` · 게시 2024-10-23 15:16 · 쪽 순서 정상(인쇄 = 원문 + 2)
- 수정 범위: `fees/data-2024.json`(26행), `fees/detail-2024.json`(20개 절, allocationScopes `foodWaste1145`), `fees/data.json`, `fees/reviews.json`(5건), `fees/README.md`, 포털·회의록 앱 v396(FEES v=85, fees CACHE_V 84), `docs/WORK_STATUS.md`
- **다함께돌봄센터 세대사용료가 난방·급탕·수도 절에도 등장**(8월분은 전기만). 난방 절의 돌봄센터 행은 사용량 1.00에 금액 빈칸, 소계 사용량 0.00으로 행 합과 어긋남 → 원문 그대로 두고 `usage-total` suppress(`2024-09-heating-carecenter-row`)
- **입주자대표회의운영비 2,043,600원** — 2024년 월별 100만원대에서 유일하게 두 배. 지출 내역 없음, 의결·지출결의서 대조 대상(`2024-09-owner-council-doubled`)
- 회계감사비 403,300원(2023년도 외부회계감사수수료 1,210,000원 1/3회) 첫 회차, 일반관리비 제세공과금 묶음에 「제세공과금등」 빈 행 신설(8월분 62,500원 공백 자리로 보임), 청소·경비 추석 격려금, 전기료 2024년 최고(8월 사용분, 세대전기료 77,507,040원·승강기 단가 229.45원), 수선유지비 신규 분납 4건·종료 3건
- 검증:
  - `check-fees.ps1 -Period 2024-09 -Prev 2024-08` → **ALL CHECKS PASSED, 경고 1건**(난방 돌봄센터 사용량). 회귀: 2024-01~08·2025-01·12·2026-07 모두 통과(경고 수 변화 없음)
  - 스크립트 검산: 총괄표 26행 세 항등식, groupTotals 5개, 당월관리비 산식, 일반관리비 4개 소계·회계감사 절사, 청소·경비 산출내역, 승강기 3행 분양+임대, 수선유지비 23행 3열·마지막 회차 2건·절사 4건, 난방·급탕(돌봄센터 포함)·전기(시설 소계)·수도(돌봄센터 포함) 합계, TV 1,080 × 2,500, 승강기 35행(kWh 14,509·금액 3,329,030), 면적별 부과표 17개, 주차수입 집계, 관리비차감, 예금 합계 2,125,875,918원·적금 증가액
  - K-apt 2024-09: 공용관리비 105,501/105,500,650, 장충금 8,810/8,810,450, 잡수입 11,078/11,077,573, 입주자기여 0/0 — 모두 일치
  - 화면: 2024-09 상세내역 20개 절 정상 렌더, 총괄 26행, 월 선택 28개월. 콘솔에 404 3건이 있으나 기록된 78개 요청은 모두 200(fees 자원 전부 정상) — 포털 홈 초기 로드 단계의 것으로 fees 변경과 무관
- 자료 정리: 9월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2024년 10~12월(3개월). 10월분에서 위탁관리수수료(분전) 소급 부과(2024.10 의결, 7월분부터)와 화재보험 갱신(2024.11.09 만기) 형태를 확인할 것.

### FEES-20260910-46 — 2024년 8월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-10 07:47:22 KST
- 사용자 지시: "응 이어서 해줘"(7월분에 이어 계속)
- 원본: `2024년 8월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽, 파일명에 0 없음) · SHA-256 `4708b9da…2b4b804e` · 게시 2024-09-24 08:57 · 쪽 순서 정상(인쇄 = 원문 + 2)
- 수정 범위: `fees/data-2024.json`(26행 + detailExtraction.note), `fees/detail-2024.json`(20개 절, allocationScopes `foodWaste1148`), `fees/data.json`, `fees/reviews.json`(7건), `fees/tools/check-fees.ps1`(**`breakdown-sum` suppress 신설**), `fees/README.md`, 포털·회의록 앱 v395(FEES v=84, fees CACHE_V 83), `docs/WORK_STATUS.md`
- **원문 내부 불일치(새 유형):** 일반관리비 산출내역의 제세공과금 소계 329,080원 ≠ 행 합 266,580원(우편료 「-」). 62,500원이 빈 행으로 보이며, 네 소계 합 40,556,000원은 총괄표와 정확히 맞음. 400dpi 확대로 인쇄값 확인. 원문 그대로 두고 check-fees에 `breakdown-sum` suppress(period·section·gap 일치 시 WARN)를 추가해 처리(`2024-08-general-subtotal-gap`) — suppress 종류 8개째
- **8월분부터 총괄표에 「다함께돌봄센터」 행(12,810원)이 생겨 2025년 서식과 완전히 같은 26행**(carecenter-electricity 코드 재사용). 전기료 절 시설 묶음에도 같은 행
- 승강기유지비에 「멀티빔 포토센서」 행(211동 2호기 교체비 1,938,200원 1/6회 = 323,000원) 추가 → 부과액 4,839,980 → 5,162,860원. 수선유지비 분양 940세대는 부과차액 0(단가 104.7원 정확히 나눠떨어짐)
- 검증:
  - `check-fees.ps1 -Period 2024-08 -Prev 2024-07` → **ALL CHECKS PASSED, 경고 3건**(breakdown-sum 2건 + 일반관리비 단가 318.50 vs 318.48). 회귀: 2024-01~07·2025-01·12·2026-07 모두 통과(경고 수 변화 없음)
  - 스크립트 검산: 총괄표 26행 세 항등식, groupTotals 5개, 당월관리비 산식, 일반관리비 소계 3개 + 62,500 차이 정량 확인, 청소·경비 산출내역, 승강기 3행 분양+임대·포토센서 6분할, 수선유지비 20행 3열·마지막 회차·절사 3건, 난방·급탕·전기(시설 소계 포함)·수도 합계, TV 1,082 × 2,500, 승강기 35행(kWh 14,492·금액 2,231,470), 면적별 부과표 17개, 주차수입 집계, 관리비차감, 예금 합계 2,137,175,988원·적금 증가액
  - K-apt 2024-08: 공용관리비 99,627/99,626,760, 장충금 8,810/8,810,450, 잡수입 11,214/11,213,842, 입주자기여 0/0 — 모두 일치
  - 화면: 2024-08 상세내역 20개 절 정상 렌더(돌봄센터·포토센서·62,500원 안내 표시), 총괄 26행, 월 선택 27개월, 콘솔 오류 없음
- 자료 정리: 8월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2024년 9~12월(4개월). 위탁관리수수료(분전) 소급 부과(2024.10 의결)가 10·11월분에 어떻게 나타나는지 확인할 것.

### FEES-20260910-45 — 2024년 7월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-10 03:56:01 KST
- 사용자 지시: "응 이어서 해줘"(6월분에 이어 계속)
- 원본: `2024년 07월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `aa302e4e…4a8de15b` · 게시 2024-08-23 15:10 · 쪽 순서 정상(인쇄 = 원문 + 2)
- 수정 범위: `fees/data-2024.json`(25행 + detailExtraction.note 갱신), `fees/detail-2024.json`(20개 절, allocationScopes `foodWaste1149`), `fees/data.json`, `fees/reviews.json`(6건), `fees/README.md`, 포털·회의록 앱 v394(FEES v=83, fees CACHE_V 82), `docs/WORK_STATUS.md`
- **K-apt 2024년 7월 장충금 월사용액 19,800천원의 실체 확인:** 원문 15쪽 예금 설명행 — 국민은행 장충금 정기예금(24,952,931원) 만기해지액 25,727,690원에서 「213동 옥상방수 대금 가지급금 처리 건 19,800,000원」 차감 후 5,927,690원 재예치(1년 2.70%). 2024년 유일한 장충금 집행. **옥상방수 공사·장충금 사용의 근거 의결은 의결 대조 대상**(`2024-07-longterm-repair-use-19800000`)
- **7월분부터 총괄표 서식이 2025년과 같아짐:** TV수신료가 전기료 묶음 밖 독립 행(groupCode other-charges), 「경로당」 행 소멸 → 25행. 산출내역도 12.TV수신료(KBS 방송국) 절 신설로 20개 절, 13~20절 번호 이동. categoryCode 체계는 그대로(`2024-07-summary-format-change`). data-2024.json detailExtraction.note를 1~6월/7월~ 구분으로 고쳐 씀
- 위탁관리 계약 갱신(㈜신대한관리 2024.07.01 ~ 2025.06.30, 월 313,660원 유지). 청소·경비 하계 휴가비 550,000·500,000원, 회계감사비 83,250원 첫 발생, 선관위 운영비 250,000원
- 원문 특이(모두 기록): 승강기 kWh 단가 190.01(분배표) vs 190.02(동별표), 소방 작동점검비 「2/12회」인데 1/6 금액(6월분 연속), LCD 모니터 「858,8000원」 오타, 난방 기간표 사용량 163.00 6월 값 반복
- 관리외 표 전월잔액은 이번 달 모두 이어짐(6월분 불연속 2건은 일회성). 이자 원천징수 산식(915,779 − 소득세 14%·지방세 1.4%, 각 10원 절사 = 774,759)을 스크립트 `die`로 검산
- 검증:
  - `check-fees.ps1 -Period 2024-07 -Prev 2024-06` → **ALL CHECKS PASSED, 경고 0건**. 회귀: 2024-01~06·2025-01·12·2026-07 모두 통과(경고 수 변화 없음)
  - 스크립트 검산: 총괄표 25행 세 항등식, groupTotals 5개(전기 전월 = 6월 소계 − TV 검산), 당월관리비 산식, 일반관리비 4개 소계·공기구 3건 10원 절사, 청소·경비 산출내역, 승강기 분양+임대, 수선유지비 25행 3열·마지막 회차 2건·절사 2건, 난방·급탕·전기·수도 합계, TV 1,080 × 2,500, 승강기 35행(kWh 13,317·금액 2,529,860), 면적별 부과표 17개, 주차수입 집계, 관리비차감, 예금 합계 2,142,537,045원·적금 증가액·재예치 산식(19,800,000원 차감)
  - K-apt 2024-07: 공용관리비 103,404/103,403,610, 장충금 부과 8,810/8,810,450, **장충금 사용 19,800/19,800,000**, 잡수입 12,929/12,929,323, 입주자기여 916/915,779, 공동기여 12,014/12,013,544 — 모두 일치
  - 화면: 2024-07 상세내역 20개 절 정상 렌더(TV수신료 절 포함), 총괄 25행, 월 선택 26개월, 콘솔 오류 없음
- 자료 정리: 7월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2024년 8~12월(5개월). 8월분 파일명은 「2024년 8월 …」(0 없음). 위탁관리수수료(분전) 절이 2024.10 의결로 7월분부터 소급 부과된다고 알려져 있으나 7월분 원문에는 없음 — 10·11월분에서 소급 부과 형태를 확인할 것.

### FEES-20260910-44 — 2024년 6월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-10 03:42:25 KST
- 사용자 지시: "응 이어서 해줘"(5월분에 이어 계속)
- 원본: `2024년 06월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `8a69d9c4…2e38817` · 게시 2024-07-23 09:21(카페 제목이 「2424년 06월」로 연도 오타) · 쪽 순서 정상(인쇄 = 원문 + 2)
- 수정 범위: `fees/data-2024.json`, `fees/detail-2024.json`(19개 절), `fees/data.json`, `fees/reviews.json`(6건), `fees/README.md`, 포털·회의록 앱 v393(FEES v=82, fees CACHE_V 81), `docs/WORK_STATUS.md`
- **관리외 표 전월잔액 불연속 2건(원문 그대로, `supp-prev-link` suppress):**
  - 수익 주차수입 전월잔액 49,046,610원 = 5월 당월잔액 49,064,030원 − 17,420원(합계도 같은 금액만큼 어긋남). 3월분 60,000원 초과에 이어 관리외 주차수입 장부가 총괄표와 어긋나는 두 번째 사례(`2024-06-income-carryover-gap`)
  - 비용 공동주택지원금비용 전월잔액 430,970원 = 5월 당월잔액 350,970원 + 80,000원. 5월 냉방시설보조금 80,000원을 비용 쪽에 소급 반영한 것으로 보임(`2024-06-expense-carryover-gap`)
- 가로등 전기료 보조금 3,508,700원(성남시청)이 관리외 수익·비용 양쪽에 같은 금액으로 잡히고, 공동전기요금에서 1/7회 -501,000원 차감 시작 — 2025년 자료의 공동주택지원금수익/비용 쌍과 같은 처리(`2024-06-streetlight-subsidy-link`)
- 재난배상책임보험이 DB손해보험 새 증권(연 887,440원, 12분납 73,950원) 한 건으로 바뀌어 「(분전)」 행 소멸, 임대 231세대 몫 218,860원은 관리외 잡지출로. 수선유지비 「소방시설 작동 점검비」 882,200원은 비고 「1/12회」인데 금액은 총액 5,293,138원의 1/6 — 회차 표기 의심, 7월분에서 확인(`2024-06-fire-inspection-installment`)
- 기타: 세대 난방 0(난방비 발생 없음), 급탕 단가 3,730원, 음식물처리비 640,000원, 위탁관리 계약(2023.07.01~2024.06.30) 마지막 달 → 7월분에서 갱신 여부 확인
- 검증:
  - `check-fees.ps1 -Period 2024-06 -Prev 2024-05` → **ALL CHECKS PASSED, 경고 2건**(위 전월잔액 불연속). 회귀: 2024-01~05·2025-01·12·2026-07 모두 통과(경고 수 변화 없음)
  - 스크립트 검산: 총괄표 26행 세 항등식, groupTotals 5개, 당월관리비 산식, 일반관리비 4개 소계, 청소·경비 산출내역, 승강기 분양+임대, 수선유지비 22행 3열, 마지막 회차 4건·100원 절사 3건(하복·볼라드·소방 작동점검 1/6), 난방·급탕·전기·수도 합계, 승강기 35행(kWh 14,976·금액 2,899,000), 면적별 부과표 17개, 주차수입 집계, 관리비차감, 예금 합계 2,130,711,517원·적금 증가액, 전월잔액 불연속 2건 정량 확인(17,420·80,000)
  - K-apt 2024-06: 공용관리비 101,064/101,064,030, 장충금 8,810/8,810,450, 잡수입 14,954/14,954,140, 입주자기여 0/0, 공동기여 14,954/14,954,140 — 모두 일치(5월의 0.15% 차이는 5월 한 달만)
  - 화면: 2024-06 상세내역 19개 절 정상 렌더, 월 선택 25개월, 콘솔 오류 없음
- 자료 정리: 6월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2024년 7~12월(6개월). 7월분은 K-apt에 장충금 월사용액 19,800천원이 잡힌 달 — 원문 어디에 나타나는지(예금 잔액·관리외·별도 절) 확인할 것. 위탁관리수수료 계약 갱신, 소방 작동점검비 회차 표기도 확인.

### FEES-20260910-43 — 2024년 5월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-10 03:30:15 KST
- 사용자 지시: "응 이어서 해줘"(4월분에 이어 계속)
- 원본: `2024년 05월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `b9865c3a…12b4c6a` · 게시 2024-06-24 10:34 · 쪽 순서 정상(인쇄 = 원문 + 2)
- 수정 범위: `fees/data-2024.json`, `fees/detail-2024.json`(19개 절, allocationScopes `foodWaste1150`), `fees/data.json`, `fees/reviews.json`(6건), `fees/README.md`, 포털·회의록 앱 v392(FEES v=81, fees CACHE_V 80), `docs/WORK_STATUS.md`
- 총괄표 전기료 행 순서는 4월분과 같이 승강기가 앞이지만 **이번 달은 전월부과금액이 행 이름과 맞게 연결됨**(4월분만 뒤바뀐 것). prev-link 경고 없음
- **K-apt 잡수입이 처음으로 어긋남:** K-apt 11,618천원 vs 원문 관리외 수익 합계 11,635,591원(17,591원, 0.15%). 원문 표의 행 합은 합계와 정확히 맞고 1~4월은 0.005% 이내로 일치했으므로 전사 오류는 아님. 공용관리비·장충금은 일치(`2024-05-kapt-misc-income-gap`)
- 승강기 유지관리 계약 갱신(㈜현대개발공사 2024.04.26 ~ 2026.04.25, 월 3,168,000원 유지). 선거관리위원회운영비 504,100원 발생(2024년 첫 발생). 음식물처리비 1,280,000 → 960,000원(면제 21세대). 화재보험 재난배상 두 건 12/12회 종료(합계 2,013,420원). 하자보수충당예치금 10억 1,299만원이 자유예금 → 1년 정기예금(3.6%)
- 원문 특이: 난방비 「기간」 표 사용량 334.60이 4월분 값 그대로 인쇄됨(고지금액은 다름) — 원문 그대로 두고 기록. 수선유지비 분양 단가 111.05 vs 계산 111.02(WARN, 3·4월과 같은 유형)
- 대조점 확인: 냉방시설보조금 -80,000원(공동전기요금 차감) = 관리외 수익 공동주택지원금수익 80,000원; 하자보수 재예치 이자 169,030원 = 비용 전입액(세후) = 수익 199,790원 × 84.6%; 부과차익 3,481원 = 4월 당월관리비 부과차액; 장충 적금 증가액 = 부과액. 마지막 회차 금액 7건(피복비·재난배상 2건·수선유지비 5건 = 총액 − 앞 회차 합)을 스크립트 `die`로 검산
- 검증:
  - `check-fees.ps1 -Period 2024-05 -Prev 2024-04` → **ALL CHECKS PASSED, 경고 1건**(수선유지비 단가). 회귀: 2024-01~04·2025-01·12·2026-07 모두 통과(경고 수 변화 없음)
  - 스크립트 검산: 총괄표 26행 세 항등식, groupTotals 5개, 당월관리비 산식, 일반관리비 4개 소계, 청소·경비 산출내역, 승강기 분양+임대, 수선유지비 22행 3열, 난방·급탕·전기·수도 합계, 승강기 35행(kWh 14,530·금액 2,784,430), 면적별 부과표 17개, 주차수입 집계, 관리비차감, 예금 합계 2,163,651,869원
  - K-apt 2024-05: 공용관리비 100,710/100,710,086 ✓, 장충금 8,810/8,810,450 ✓, 잡수입 11,618/11,635,591(0.15% 차이, 위 기록)
  - 화면: 2024-05 상세내역 19개 절 정상 렌더, 월 선택 24개월, 콘솔 오류 없음
- 자료 정리: 5월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2024년 6~12월(7개월). 6월분에서 K-apt 잡수입 차이가 이어지는지, 위탁관리수수료 계약(2024.06.30 만료) 갱신 여부를 볼 것.

### FEES-20260910-42 — 2024년 4월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-10 03:17:27 KST
- 사용자 지시: "응 이어서 해줘"(3월분에 이어 계속)
- 원본: `2024년 04월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `2ab829d8…2167940` · 게시 2024-05-24 10:05 · 쪽 순서 정상(인쇄 = 원문 + 2)
- 수정 범위: `fees/data-2024.json`, `fees/detail-2024.json`(19개 절), `fees/data.json`, `fees/reviews.json`(7건), `fees/README.md`, 포털·회의록 앱 v391(FEES v=80, fees CACHE_V 79), `docs/WORK_STATUS.md`
- **총괄표 전기료 묶음의 행 순서가 바뀌면서 전월부과금액이 자리 기준으로 뒤바뀜.** 승강기전기료 행이 공동전기료 행보다 앞에 오고, 전월 칸에 승강기 행 = 3월 공동전기료 17,670,260원, 공동 행 = 3월 승강기 2,787,050원이 찍혀 증감도 그 값으로 계산돼 있다. 당월 금액은 행 이름과 맞음(원문 10쪽 산식으로 확인). 원문 그대로 옮기고 두 행에 `prev-link` suppress(`2024-04-electricity-row-swap`)
- **승강기유지비가 4월분부터 분양·임대 분리 부과로 바뀜**(2025년 서식과 같음). 유지관리 3,168,000원(분양 2,541,280·임대 626,720) + 「승강기 보수비용」 1,673,300원(2022년도 지적사항 보수 20,079,980원의 1/12회, 분양 전액). 부과액 3,164,470 → 4,839,980원. **20,079,980원 보수작업의 근거 의결은 의결 대조 대상**(`2024-04-elevator-maintenance-format`)
- **이자 세전·세후 관계 확인:** 관리외 수익 장충이자 2,566,871원 × 84.6% = 2,171,573 ≈ 비용 예치금이자전입액 2,171,581원(이자소득세 15.4%). 3월분 하자보수 이자(252,459 / 213,589)도 같은 관계. 재예치 산식 75,069,161 + 2,171,581 + 33,254,485 = 110,495,227원을 스크립트 `die`로 검산. **2023년 이월이익잉여금 33,254,485원의 장충금 예치가 이 달 실제로 이뤄졌다**(관리비차감 절 비고와 같은 금액)
- 3월분 주차수입 60,000원 불일치의 후속: 4월 관리외 수익 주차수입 전월잔액은 29,554,700원 = 3월 관리외 표 기준(9,965,800원 반영). 60,000원은 장부에 남아 이어진다
- 기타 원문 특이: 총괄표 머리 수도료 기간 「03월 18일 ~ 03월 17일」 오타(절에는 03.18~04.17), 수선유지비 분양·임대 배분 비율이 행마다 다름(213동 1503호 방수 503,150 : 6,450), 산재·고용보험료 급증(273,650 → 498,070·308,080 → 710,020, 사유 없음), 중계기수입 19,000,000원·경로당 야유회·어버이날 지원금 1,400,000원 첫 등장 — 모두 reviews.json
- 검증:
  - `check-fees.ps1 -Period 2024-04 -Prev 2024-03` → **ALL CHECKS PASSED, 경고 3건**(행 뒤바뀜 2건 + 수선유지비 단가 98.55 vs 98.57 1건, 모두 reviews.json). 회귀: 2024-01·02·03·2025-01·12·2026-07 모두 통과(경고 수 변화 없음)
  - 스크립트 검산: 총괄표 26행 세 항등식, groupTotals 5개, 당월관리비 산식, 일반관리비 4개 소계, 청소·경비 산출내역, 승강기 분양+임대·12분할, 수선유지비 21행 3열, 난방·급탕·전기·수도 합계, 승강기 35행(kWh 13,004·금액 2,547,750), 면적별 부과표 17개, 주차수입 집계, 관리비차감, 예금 합계 2,181,027,136원·적금 증가액·재예치 산식, 관리외 부과차익 1,229원 = 3월 당월관리비 부과차액
  - K-apt 2024-04: 공용관리비 97,957/97,956,670, 장충금 8,810/8,810,450, 잡수입 33,666/33,665,870, 입주자기여 21,567/21,566,871(중계기 19,000,000 + 장충이자 2,566,871), 공동기여 12,099/12,098,999 — 모두 일치
  - 화면: 2024-04 상세내역 19개 절 정상 렌더, 월 선택 23개월, 콘솔 오류 없음
- 자료 정리: 4월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2024년 5~12월(8개월). 5월분에서 승강기유지비 계약(2024.04.25 만료)이 갱신됐는지, 전기료 행 순서가 되돌아왔는지 볼 것.

### FEES-20260910-41 — 2024년 3월분 적재

- 담당: Claude
- 상태: `done` — 2026-09-10 03:04:01 KST
- 사용자 지시: "응 이어서 해줘"
- 원본: `2024년 03월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `0633ddf7…b690fe5` · 게시 2024-04-23 17:42 · 쪽 순서 정상(인쇄 = 원문 + 2)
- 수정 범위: `fees/data-2024.json`, `fees/detail-2024.json`(3월분 19개 절 + 1월분 소독 주석 수정), `fees/data.json`, `fees/reviews.json`(6건), `fees/tools/check-fees.ps1`(usage-total suppress를 사용량 합 검사에도 적용), `fees/README.md`, 포털·회의록 앱 v390(FEES v=79, fees CACHE_V 78), `docs/WORK_STATUS.md`
- **원문 불일치 3종(모두 원문 그대로 옮기고 reviews.json에 기록):**
  - 관리외 수익 표의 주차수입 당월발생액 9,965,800원이 부과총괄표·18절의 9,905,800원보다 **60,000원 많다.** 두 표 모두 자기 합계는 맞고, K-apt 잡수입(11,236천원)은 관리외 표 쪽과 일치. 4월분 전월잔액 연결에서 어느 쪽이 이어지는지 볼 것(`2024-03-parking-income-mismatch`)
  - 9.급탕비 소계 사용량 6,812 ≠ 행 합 6,816(금액은 정확). `usage-total` suppress로 WARN 처리 — 이 suppress가 금액 합에만 걸려 있어 사용량 합 검사에도 같은 suppress를 타도록 check-fees.ps1을 보완(`2024-03-hotwater-quantity-subtotal`)
  - 인쇄된 ㎡단가가 발생금액÷면적과 다른 곳 3건: 일반관리비 317.28(계산 317.26), 수선유지비 분양 100.25(100.21)·임대 83.10(82.94). 면적별 부과액은 인쇄 단가로 계산돼 있어 수선유지비 부과차액이 +1,640·+3,500원으로 큼. check-fees가 WARN으로 잡음(`2024-03-unit-rate-differences`)
- **잘못 적은 것 바로잡음:** 1월분 적재 때 「소독 업체 2025년 3월분부터 ㈜에스앤산업」이라고 했으나 **2024년 3월분부터**가 맞다(계약 2024.03.01~2025.02.28, 521,000 → 440,000원). detail-2024.json 1월분 주석을 고쳤고, 위 FEES-20260909-39 항목의 해당 문장은 이 기록으로 정정한다
- 2월분 대비 서식 변화: 전기료 공동전기요금에 「카드할인」 행(-311,119원) 신설, 급탕비에 「공가세대 급탕」 행 신설, 열요금 89,500 → 86,000원/MWh·급탕 7,980 → 7,700원, 공동수도료 사용량 -223㎥(음수), 관리외 비용에 2023년 법인세 3,016,170원·경로당 1분기 지원금·제5기 임차인 선관위 운영비 첫 등장
- 예금 대조점 2가지 유지: 장충 정기적금 증가액 = 당월 부과액(+3,937,190·+4,873,260), 하자보수충당예치금 증가액 213,589원 = 하자보수충당부채이자전입액. 스크립트 `die`로 검산
- K-apt 대조(2024-03): 공용관리비 97,882천원/97,882,200원, 장충금 부과 8,810/8,810,450, 잡수입 11,236/11,236,192, 입주자기여 252/252,459, 공동기여 10,984/10,983,733 — 모두 반올림 오차 이내
- 검증:
  - `check-fees.ps1 -Period 2024-03 -Prev 2024-02` → **ALL CHECKS PASSED, 경고 4건**(단가 3건 + 급탕 사용량 1건, 모두 위 reviews.json 항목). 회귀: 2024-01·2024-02·2025-01·2025-12·2026-07 모두 ALL CHECKS PASSED(경고 수 변화 없음)
  - 스크립트 자체 검산: 총괄표 26행 세 항등식, groupTotals 5개, 당월관리비 산식, 일반관리비 4개 소계, 청소·경비 산출내역, 수선유지비 27행 3열, 마지막 회차 금액 2건(영업배상 358,350·지상파 515,150 = 총액 − 앞 5회), 난방·급탕·전기·수도 합계, 승강기 35행(kWh 14,209·세대 1,171·금액 2,787,050), 면적별 부과표 15개, 주차수입 집계, 관리비차감, 예금 합계 2,166,393,174원
  - 화면: 2024-03 상세내역 19개 절 정상 렌더, 월 선택 22개월, 콘솔 오류 없음
- 자료 정리: 3월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2024년 4~12월(9개월). 4월분에서 관리외 수익 주차수입 전월잔액이 29,554,700원(9,965,800 기준)인지 29,494,700원(9,905,800 기준)인지 확인할 것.

### FEES-20260909-40 — 2024년 2월분 적재 + K-apt 2024년 자료 대조

- 담당: Claude
- 상태: `done` — 2026-09-09 01:23:53 KST
- 사용자 지시: "2024년 것도 적재해줘" / "응 계속 진행해줘"
- 원본: `2024년 02월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `d8505422…a61d164` · 게시 2024-03-25 13:30
- 수정 범위: `fees/data-2024.json`, `fees/detail-2024.json`, `fees/data.json`, `fees/reviews.json`(5건), `fees/audit/kapt.json`(**2024년 월별 관리비 추가**), `fees/README.md`, 포털·회의록 앱 v389(FEES v=78, fees CACHE_V 77), `docs/WORK_STATUS.md`
- **2월분은 쪽 순서가 정상이다.** 인쇄 3~17쪽 = 원문 1~15쪽(인쇄 = 원문 + 2), 결락 없음. 1월분에서 못 옮긴 13.화재보험료 면적별 부과내역과 14~19절을 모두 옮겨 **19개 절 전체**를 넣었다. 다만 2024년 원본은 달마다 쪽 순서를 확인해야 한다(1월분은 뒤섞여 있었다)
- **K-apt에서 2024년 1~12월 자료를 받아 `audit/kapt.json`에 넣었다.** 추출 경로: 홈 → `goMapView('/apiinfo/goApiInfoSearch.do')` → `knew_fn_getKaptListByBjd('BJD','BJD_kapt_name','ALL')` → 산들마을아파트(여수동 602) → `popUpSearchForm`에 `searchDate=202412`·`kaptCode=A10027842` 제출 → `fn_searchByMonth` 안의 인라인 JSON 파싱. 값은 원/㎡이라 주거전용면적 61,993.99㎡를 곱해 천원으로 환산
- **K-apt 대조 결과(모두 반올림 오차 이내):**
  - 2024-01 — 공용관리비 96,823천원/96,823,050원, 장충금 부과 8,810/8,810,450, 장충금 사용 0/0, 잡수입 31,917/31,916,897, 입주자기여 1,658/1,657,941, 공동기여 30,259/30,258,956
  - 2024-02 — 공용관리비 98,084/98,084,490, 장충금 부과 8,810/8,810,450, 잡수입 10,898/10,897,570, 입주자기여 0/0, 공동기여 10,898/10,897,570
  - **2024년 7월 장기수선충당금 월사용액 19,800천원** — 2024년 유일한 장충금 집행. 나중에 의결 대조 대상
- 1월분과 달라진 서식(reviews.json `2024-02-format-changes-from-january`): 일반관리비 「지급수수료」 행 없음, 청소·경비 산출내역에 설날 격려금 행 추가, 관리외 수익 연체료수입이 한 행으로 합쳐짐, 관리외 비용 「관리비차감(연체료수입)」 행 없음
- **19.관리비차감이 2월분에서 처음 발생한다.** 2023년 이익잉여금 결산분 분양 108,146,883원·임대 27,415,126원의 11회 분납 첫 회차(-12,323,810원)
- 검산 도구가 잡아낸 것 2건(모두 내 모델링 실수, 원문 오류 아님): ① 난방비 「가.」 표에 사용기간 3열(공동열요금·급탕비·난방비)을 같은 usage 행으로 넣어 합계가 두 배가 됨 → 별도 composition 표로 분리 ② 「나. 발생내역」 공동 난방비·난방 지원금 행에 group 누락 → `공동난방` 부여
- 원문 스캔이 흐려 「지수조청소」로 보였으나, 1월분 원문이 선명하게 「저수조청소」로 찍혀 있고 같은 공사의 2/3회차라 기존 표기를 유지했다
- 검증:
  - `check-fees.ps1 -Period 2024-02 -Prev 2024-01` → **ALL CHECKS PASSED, 0 warning**. 회귀: 2024-01·2025-01·2025-12·2026-07 모두 ALL CHECKS PASSED(경고 수 변화 없음)
  - 스크립트 자체 검산: 총괄표 26행 세 항등식(발생=행합, 입주자+공가=부과, 부과-발생=차액, 부과-전월=증감), groupTotals 5개, 당월관리비 산식, 일반관리비 4개 소계·합계, 청소·경비 산출내역, 수선유지비 24행 3열 합계, 난방·급탕·전기·수도 합계, 승강기 동별 35행(kWh 13,471·세대 1,171·금액 2,665,590), 면적별 부과표 15개(세대수×단가=금액), 주차수입 집계, 관리비차감 분양·임대 합, 예금 합계 2,196,980,253원
  - **예금 잔액 ↔ 장충금 부과액 대조점 발견:** 장기수선충당예치금 정기적금 두 계좌의 월 증가액이 당월 부과액과 정확히 일치한다(조기분양 +3,937,190 = 장충금(분양전환), 분양동 +4,873,260 = 장충금). 스크립트에 `die`로 넣었고 reviews.json `2024-02-deposit-longterm-repair-link`에 적었다
  - 화면: 2024-02 상세내역 19개 절 정상 렌더, 월 선택 21개월, 콘솔 오류 없음. 2024-01 결락 쪽 안내도 그대로 표시
- 자료 정리: 2월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2024년 3~12월(모두 18쪽). 매달 쪽 순서를 먼저 확인하고, K-apt 2024년 값은 이미 넣어 두었으므로 적재 직후 바로 대조할 것.

### FEES-20260909-39 — 2024년 적재 시작(연도 파일 신설 + 2024년 1월)

- 담당: Claude
- 상태: `done` — 2026-09-09 00:32:10 KST (2024년 1월분까지)
- 사용자 지시: "2024년 것도 적재해줘"
- 원본: `2024년 01월 관리비부과내역서 _ 네이버 카페.pdf`(17쪽) · SHA-256 `672411f7…37c8dc` · 게시 2024-02-23 11:14
- 수정 범위: **`fees/data-2024.json`·`fees/detail-2024.json` 신설**, `fees/data.json`(2024년 등록), `fees/categories.json`(`seniorcenter-electricity` 추가), `fees/reviews.json`(3건), `fees/tools/check-fees.ps1`(section-sum suppress), `fees/index.html`(결락 쪽 안내 `missingPagesNote`), 포털·회의록 앱 v388(FEES v=77, fees CACHE_V 76), `docs/WORK_STATUS.md`
- **2024년 PDF는 쪽 순서가 뒤섞여 있다.** 1월분 기준: 인쇄 1=카페 헤더, 2=표지, 3=원문 15, 4=원문 14, **5~12=원문 11~4(내림차순)**, 13~15=원문 3~1(공지), 16=원문 15 중복, 17=카페 댓글. 2025년의 「인쇄 = 원문 + 2」 규칙이 통하지 않으므로 매달 쪽을 확인하며 읽어야 한다
- **1월분은 원문 12·13쪽이 빠져 있다**(원문 15쪽이 두 번 들어간 대신). 그래서 13.화재보험료의 면적별 부과내역과 14.입주자대표회의운영비~18.주차수입 절을 옮기지 못했다. 절 합계 309,008,080원과 당월부과액 328,769,500원의 차이 19,761,420원이 그 다섯 항목 발생금액의 합과 정확히 일치함을 스크립트로 검산했다. **총괄표·관리외 수익/비용·예금 잔액은 온전하다**
- 나머지 11개월(2~12월)은 모두 18쪽이라 1월분만 결락으로 보인다
- **2024년 서식이 2025년과 다른 곳(reviews.json 2024-01-format-differences에 정리):**
  - TV수신료가 별도 절이 아니라 전기료 「나. 사용량분배」 표 안에 있다
  - 부과총괄 전기료 묶음에 「경로당」 행이 있고 「다함께돌봄센터」는 없다 → `categories.json`에 `seniorcenter-electricity` 추가
  - 승강기유지비를 전체 1,171세대에 한 표로 부과한다(2025년은 분양 940·임대 231 분리)
  - 「위탁관리수수료(분전)」 절이 없다(2024.10 의결로 7월분부터 소급 부과 시작 — 7월분 이후 확인 대상)
  - 난방비에 「바우처할인」·「난방 지원금」, 수도료에 「미입주세대 수도」, 화재보험에 「재난배상책임보험(분전)」 행이 있다
  - 기본난방비·공동난방비가 다./라.로 매겨진다
  - 관리외 수익의 연체료수입이 분양·임대 두 행, 관리외 비용에 「예치금이자전입액」·「관리비차감(연체료수입)」 행
  - 업체가 다르다: 청소 ㈜대한주택(2025년 ㈜라포르), 소독 ㈜그린피아한성(2025년 3월분부터 ㈜에스앤산업)
- 검산 도구 보완: 원문 쪽이 결락돼 절 합계가 모자라는 달은 reviews.json `suppress`(`check: "section-sum"`, `gap` 금액 일치할 때만)로 WARN 처리. 화면에도 `missingPages`를 읽어 표지 아래에 안내를 띄우도록 함
- 검증:
  - `check-fees.ps1 -Period 2024-01 -Prev 2023-12` → **ALL CHECKS PASSED**(경고 2건: 전월 파일 없음, 절 합계 결락). 회귀: 2025-01·2025-12·2026-07 모두 ALL CHECKS PASSED
  - 스크립트 자체 검산: 부과총괄 26행 세 항등식, 일반관리비 4개 소계·합계, 청소·경비 내역, 수선유지비 28행 3열 합계, 난방·급탕·전기·수도 합계, 승강기 동별 kWh 14,444·세대 1,171·금액 2,836,440, 면적별 부과표 세대수×단가=금액, 예금 합계 2,165,052,843원과 신한 재예치 산식
  - K-apt 대조는 `audit/kapt.json`에 2024년 월별 관리비가 없어 아직 못 함 — 2월분 작업 때 K-apt에서 2024년 월별 자료를 받아 넣고 1~12월을 한꺼번에 대조할 것
  - 화면: 2024-01 상세내역 13개 절 정상 렌더, 결락 쪽 안내 표시, 월 선택 20개월, 콘솔 오류 없음
- 자료 정리: 1월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2024년 2~12월. 2월분부터는 18쪽이라 결락이 없을 것으로 보이나 쪽 순서는 매달 확인할 것.

### FEES-20260909-38 — 2025년 1~12월 의결 대조 갱신

- 담당: Claude
- 상태: `done` — 2026-09-09 00:12:40 KST
- 사용자 지시: "의결 대조 갱신해줘"
- 수정 범위: `fees/decisions.json`(의결 사전 21→55건, 대조 결과 33→59건, statusLegend에 「확인 필요」 추가), `fees/index.html`(「확인 필요」 상태의 색·정렬 반영), `fees/reviews.json`(조경 업체명 표기 차이 1건), `fees/detail-2025.json`(조경 업체명 정정), 포털·회의록 앱 v387(FEES v=76, fees CACHE_V 75), `docs/WORK_STATUS.md`
- 근거: 회의록 앱 `data-2025.json`의 2025년 회의 31건(입대의 정기·임시 + 임차인대표회의)을 스크래치 스크립트로 안건·의결문까지 펼쳐 대조
- **2025년 대조 결과 26건** — 의결 확인 8 · 부분 확인 9 · 의결 기록 없음 8 · 확인 필요 1
- **의결 확인(금액까지 정확히 맞은 것)**:
  - 5월 중계기수입 19,000,000원 = 3.26 의결(SKT 650만·LGU+ 650만·KT 600만)
  - 7월 위탁관리수수료 313,660 + 253,353 = **567,013원** = 4.23 의결 금액 그대로
  - 7월 하계휴가·9월 추석 격려금 각 3,450,000원 = 6.25·9.24 의결의 항목별 내역과 일치
  - 8~10월 회계감사비 1,155,000원 3회분납 = 6.25 회계법인 청 선정 의결
  - 2월 관리비차감 = 2.26 이익잉여금 처분 의결(11회 분납, 12월 11/11회로 총액 정확히 맞음)
  - 3월 소독비 490,000원 = 1.22 재계약 의결 / 7월 커뮤니티 전기공사 2,640,000원 = 6.25 대광전력 수의계약 의결
- **의결 기록 없음 8건 중 무거운 것**:
  - **8월 장기수선충당금 예금 만기금 6,065,138원의 관리비 계좌 대체** — K-apt에도 8월 장충금 사용액으로 신고되어 있으나 회의록에 의결이 없음
  - **11월 가지급금 27,263,582원** — 4.23 의결 가지급금은 13,827,850원, 12.10 의결은 100만원이라 금액이 맞지 않음. K-apt 11월 장충금 사용액 27,264천원과 일치
  - **12월 K-apt 장충금 사용액 26,384천원에 대응하는 항목이 부과명세서에 없음**
  - 6월 승강기 도어모터 교체 976,800원 — 6.25에 장충금 2,292,400원으로 쓰기로 의결한 공사가 관리비(승강기유지비)로도 부과된 것으로 읽힘
  - 11월 승강기 법정 안전검사 2025년 계약 6,863,450원(+12.8%), 12월 2기계실 난방 밸브 4,950,000원·소방 자체점검 지적사항 2,200,000원, 7~9월 단합 식대 1,568,000원
- **부분 확인 9건 중 무거운 것**:
  - **커뮤니티(헬스장) 누적 127,072,960원** — 6.25·8.25·9.10·12.23 의결은 있으나 **계약금액이 공개 회의록 어디에도 없음**. 7.30 인테리어 입찰이 2곳 참여로 유찰된 뒤 재공고 없이 그 참여 업체(한주IDC)와 수의계약한 절차도 확인 대상
  - **11월 옥상방수 장충금 87,945,000원** — 11.5 공개경쟁입찰 의결의 예상 견적 83,270,000원(VAT포함)보다 4,675,000원 많고 낙찰 결과 의결이 없음
  - **11월 화재보험 재계약** — 10.23 의결은 삼성화재 총 37,365,800원인데 부과명세서 3건 합계는 35,062,000원(2,303,800원 차이)이고 보험사 표기도 「메리츠보험 외」로 다름. 임대분이 잡지출로 빠지는 구조로 보이나 항목별 비율이 일정하지 않음(영업배상·어린이놀이시설 80.22%, 주택화재 77.24%)
  - **9월 조경 재계약** — 6.25 입찰 의결은 있으나 낙찰 결과 의결이 없고 7.30 기타안건 공유만 있음. 월 4,754,200원으로 직전 대비 +33%
  - 11월 어린이집 임대수입 10,105,020원(10.23 재계약 의결은 있으나 산정 근거 없음), 10월 근속기념 감사패(9.24 의결에 금액 없음), 12월 수광선 비대위 1,880,100원(12.23 의결은 공동체활성화비용 계정인데 잡지출로 계상)
- 전사 정정: **조경 업체명 「대신월엔씨건설」 → 「대신웰엔씨건설」**(600dpi 재확인). 회의록은 「대신엘앤씨건설」이라 표기가 서로 달라 reviews.json에 기록
- 화면 보완: findings에 새 상태 「확인 필요」를 쓸 수 있도록 decisions.json statusLegend와 index.html의 색 클래스·정렬 순서를 함께 갱신(상태 7종)
- 검증:
  - 스크립트 자체 검산: decisionRefs가 모두 의결 사전에 있는지 대조(처음 실행에서 누락 1건 잡아 보강), JSON 재파싱 통과
  - `check-fees.ps1` 회귀: 2025-09·2025-12·2026-07 모두 ALL CHECKS PASSED
  - 화면: 의결 대조 탭에 2025년 26건 정상 렌더, 상태 7종 모두 표시·정렬, undefined/NaN 없음, 콘솔 오류 없음
- 다음: 남은 원본(2018년 5개월·2022년 6개월·2023년 12개월·2024년 12개월) 적재. 위 「의결 기록 없음」·「부분 확인」 건은 계약서·지출결의서·장기수선충당금 사용내역서 등 비공개 자료가 있어야 더 좁혀지므로 사용자 확인이 필요함

### FEES-20260908-37 — 2025년 12월 관리비 적재 · **2025년 한 해 12개월 완료**

- 담당: Claude
- 상태: `done` — 2026-09-08 06:10:30 KST
- 사용자 지시: "응 진행해줘"(11월에 이어 12월, 2025년 마지막 달)
- 원본: `2025년 12월분 관리비부과명세서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `784e73ad…c525fa`
- 수정 범위: `fees/data-2025.json`(2025-12 lineItems 27·groupTotals 5·monthlyTotals·관리외 수익/비용·예금 잔액·sources), `fees/detail-2025.json`(2025-12 문서 21개 절, `allocationScopes`에 `foodWaste1152dec` 추가), `fees/data.json`(2025년 monthCount 12), `fees/reviews.json`(원문 표기 차이 7건), `fees/tools/check-fees.ps1`(elevator-row suppress), 포털·회의록 앱 v386(FEES v=75, fees CACHE_V 74), `docs/WORK_STATUS.md`
- **의결 대조 확인 대상 — 커뮤니티 지출이 폭증**:
  - **커뮤니티비용 당월발생 80,139,960원**(커뮤니티 헬스장 설치 물품 잔금 + 설치 물품 추가분). 잔액 46,933,000 → **127,072,960원**
  - 2025년 커뮤니티(헬스장) 누적: 6~7월 전기공사 2,640,000 + 9월 인테리어 계약금 16,506,600 + 10월 헬스 기구 계약금 2,991,000 + 11월 인테리어 잔금·도어록 24,795,400 + 12월 설치 물품 잔금·추가분 80,139,960 = **127,072,960원**
  - **K-apt는 2025년 12월 장기수선충당금 사용액 26,384천원을 신고**하고 있으나 부과명세서에는 대응 항목이 보이지 않는다(11월 27,264천원은 가지급금과 일치했음). 11월 옥상방수 87,945,000원과 함께 확인 필요
  - 잡지출에 **「잡지출(수/광선 비상대책비용)」 행 신설** 1,880,100원(비고 「수광선 관련 비용처리」)
- 12월분 그 밖의 특이사항:
  - **당월관리비 317,287,340원으로 2025년 최고**(+48,757,110원). 세대난방비 19,403,050 → 53,875,990원(사용량 213.14 → 581.63MWh, 1MWh 90,700 → 92,500원), 세대급탕비 46,319,240 → 60,569,000원(단가 7,960 → 9,250원)
  - **2024년 이익잉여금 결산 관리비 차감이 11/11회로 종료**. 마지막 달만 금액이 달라 -12,354,079원(1~11월 -12,354,010원). 11회 합계가 분양 112,007,443원·임대 23,886,736원으로 원문 비고 총액과 정확히 맞음
  - 청소비(㈜라포르)·경비비(삼우안전관리(유)) 2025년 계약(2025.01.01~12.31)의 마지막 달
  - 가로등 보조금(성남시청) 차감 7/7회 종료. 공동주택지원금 수익·비용에 가로등 전기료 보조금 1,930,200원(25년 06월~10월분)
  - 수선유지비에 「소방시설 자체 점검 지적사항 공사」 2,200,000원 1/6회, 「2기계실 난방 온도 제어 밸브 교체」 4,950,000원 1/6회 신규
  - 일반관리비 피복비 270,200원(동절기 동복 1,621,400원 1/6회) 재개, 10월분에 생겼던 지급수수료 행은 없음
- **원문 안에서 어긋난 곳**:
  - **승강기 전기료 211동 1호기 행의 곱셈이 300원 맞지 않음**(30세대 × 2,100원 = 63,000인데 부과금액 62,700원 인쇄). 합계 2,475,610원은 인쇄된 부과금액을 더한 값이고 총괄표와도 맞음
  - **관리외 수익 기타수익 전월잔액이 11월분 당월잔액보다 200원 많음**(1,603,606 vs 1,603,406). 2025-09에 같은 행에서 200원이 빠졌던 것이 12월분에서 되돌아온 것으로 보임(10~11월은 200원 적은 상태로 이어짐)
  - 승강기배상책임보험 회차가 11월 1/12회 → 12월 7/12회로 여섯 칸 건너뜀(월 납입액은 동일)
  - 수선유지비 총액 표기 둘: 207-404 외벽방수 총액이 10~11월 1,180,000 → 12월 1,188,000(세 회차 합은 1,188,000이 맞음), 206동 1402호 스프링클러는 1/3회 300,600원인데 총액이 770,000원으로 인쇄
  - 일반관리비 ㎡단가 350.77(실제 350.78)
- 검산 도구 보완: 승강기 동별 표의 행 곱셈 불일치도 reviews.json `suppress`(`check: "elevator-row"`, `section`·`building`·`line` 지정)가 있으면 WARN으로 낮추도록 고침. 회귀: 2025-09·11, 2026-07 모두 ALL CHECKS PASSED
- 검증:
  - `check-fees.ps1 -Period 2025-12 -Prev 2025-11` → **ALL CHECKS PASSED**(경고 2건 모두 위 원문 오류, reviews.json에 기록)
  - K-apt 공개값 대조: 공용관리비 106,701,143원(0.0001%) · 장충금 부과 8,810,450원(0.005%) · 잡수입 16,790,664원(0.002%) · 공동기여수익 16,784,741원(0.0015%) · 입주자기여수익 5,923원(K-apt는 천원 단위 6천원)
  - 절별 자체 검산: 부과총괄 27행 세 항등식, 일반관리비 4개 소계와 전체 합계, 청소·경비 내역, 승강기·수선유지비 분양+임대=금액과 3열 합계 15행, 난방·급탕·전기·수도 합계, 승강기 동별 kWh 13,046·세대 1,171·금액 2,475,610, 면적별 부과표의 세대수×단가=금액
  - 화면: 2025-12 상세내역 정상 렌더, 월 선택 19개월(2025년 12개월 + 2026년 7개월), 콘솔 오류 없음
- 자료 정리: 12월 원본 PDF를 `Downloads\관리비\`로 이동. **Downloads의 2025년 관리비 PDF는 모두 정리 완료**
- 남은 원본: Downloads에 아직 **2018년 5개월(06~09, 12) · 2022년 6개월(07~12) · 2023년 12개월 · 2024년 12개월** 관리비 PDF가 있다. 2025년처럼 적재하려면 같은 절차를 반복하면 된다
- **2025년 12개월 적재 완료.** 이제 `fees/`에는 2025년 1~12월 + 2026년 1~7월, 모두 19개월이 원문 4~15쪽 전체로 들어 있다
- 다음: **「의결 대조 갱신」이 밀려 있다.** 2025년 5~12월에서 확인 대상으로 쌓인 목록:
  1. 커뮤니티(헬스장) 누적 127,072,960원 — 6~7월 전기공사, 9월 인테리어 계약금, 10월 기구 계약금, 11월 인테리어 잔금, 12월 설치 물품 잔금·추가분
  2. 11월 옥상방수 장기수선충당금 87,945,000원 + 가지급금 27,263,582원, 12월 K-apt 장충금 사용액 26,384천원
  3. 9월 조경유지관리 재계약(대신웰엔씨건설 월 4,754,200원, 직전 대비 +33%)
  4. 11월 화재보험 4건 재계약(연간 28,764,980 → 35,347,100원, +22.9%)
  5. 8월 장충금 예금 만기금 6,065,138원 관리비 계좌 대체
  6. 5월 중계기수입 19,000,000원, 11월 산들어린이집 임대수입 10,105,020원
  7. 10월 관리직원 10주년 근속기념 감사패(금한돈) 949,400원
  8. 11월 승강기 법정 안전검사 재계약(+12.8%), 7월 하계휴가 격려금·단합 식대, 9월 추석 격려금, 8월 회계감사비, 12월 수/광선 비상대책비용 1,880,100원(Downloads의 「[수광선] 산들마을 구간 최종 합의」 게시물로 보아 수서~광주 철도 노선 대응 비용으로 보임)

### FEES-20260908-36 — 2025년 11월 관리비 적재(원문 4~15쪽 전체)

- 담당: Claude
- 상태: `done` — 2026-09-08 05:55:10 KST
- 사용자 지시: "응 진행해줘"(10월에 이어 11월)
- 원본: `2025년 11월 관리비부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `1ee60d52…c271aa` — PDF에 게시 일시가 없어 sources.published를 비워 둠
- 수정 범위: `fees/data-2025.json`(2025-11 lineItems 27·groupTotals 5·monthlyTotals·관리외 수익/비용·예금 잔액·sources), `fees/detail-2025.json`(2025-11 문서 21개 절, `allocationScopes`에 `foodWaste1151` 추가), `fees/data.json`, `fees/reviews.json`(원문 표기 차이 5건), 포털·회의록 앱 v385(FEES v=74, fees CACHE_V 73), `docs/WORK_STATUS.md`
- **의결 대조 확인 대상 — 큰 건이 셋**:
  - **옥상방수 장기수선충당금 87,945,000원.** 2025.11.28 장기수선충당금 정기예금·정기적금 만기해지·재예치 과정에서 빠져나갔다. 분양동은 355,299,414원(원금 345,845,606 + 이자 9,453,808)과 59,098,439원(58,479,120 + 619,319)을 합친 뒤 **가지급금 27,263,582원**과 옥상방수 87,945,000원을 빼 299,189,271원으로 재예치. K-apt 11월 장기수선충당금 사용액 27,264천원은 가지급금과 일치하고 옥상방수 87,945,000원은 잡혀 있지 않다
  - **커뮤니티(헬스장) 인테리어 공사 잔금 24,795,400원**(+도어록 교체). 커뮤니티비용 잔액 22,137,600 → **46,933,000원**. 6~7월 전기공사 2,640,000원 + 9월 계약금 16,506,600원 + 10월 헬스 기구 계약금 2,991,000원에 이어지는 건
  - **화재보험 4건 재계약**(2025.11.09~2026.11.09). 연간 총액 28,764,980 → **35,347,100원(+22.9%)**. 주택화재 +24.2%, 영업배상 +21.3%, 어린이놀이시설 +28.9%, 승강기배상은 −11.9%(보험사도 MG손해보험 → 메리츠보험). 월 부과액 2,495,350 → 3,043,840원
- 11월분 수입 쪽 큰 변화:
  - **산들어린이집 임대수입 10,105,020원이 처음 잡힘**(입주자기여수익)
  - 장기수선충당금 만기해지 이자 수입 11,906,737원 + 분전 4,675,114원(대응 비용 10,073,127 + 3,955,174원)
  - 잡수입에 임대 퇴거세대 관리비 중간정산 잔액 157,020원, 잡지출에 세무주치의 수수료 660,000원
- 11월분 부과 쪽:
  - **세대난방비 3,089,450 → 19,403,050원**. 1MWh 단가가 65,000 → 90,700원으로 올랐고 사용량도 46.93 → 213.14MWh. 세대급탕비도 24,208,660 → 46,319,240원(단가 4,790 → 7,960원). 당월관리비 268,530,230원으로 +33,651,460원
  - 승강기 법정 안전검사가 2024년 계약 12/12회로 끝나고 **2025년 계약(6,863,450원 1/12회)** 시작 — 월 507,100 → 571,900원(+64,800원). 「시설물의 정밀안전점검(보조금 신청용)」 4,950,000원 1/6회도 신규
  - 홈 네트워크 서버 교체(12/12회)·소방시설 작동점검 지적사항 보수공사(6/6회) 종료
  - 음식물 면제세대 20세대(면제 12, 공가 08), 부과 1,151세대 → 새 scope `foodWaste1151`
  - 선거관리위원회운영비 다시 0원
- 검증:
  - `check-fees.ps1 -Period 2025-11 -Prev 2025-10` → **ALL CHECKS PASSED**(경고 2건은 관리비차감 단가 반올림, reviews.json에 기록)
  - K-apt 공개값 대조: 공용관리비 107,179,913원(0.0001%) · 장충금 부과 8,810,450원(0.005%) · **장충금 사용 27,263,582원(0.002%)** · 잡수입 38,971,899원(0.0003%) · 입주자기여수익 26,686,871원(0.0005%) · 공동기여수익 12,285,028원(0.0002%)
  - 절별 자체 검산: 부과총괄 27행 세 항등식, 일반관리비 4개 소계와 전체 합계, 청소·경비 내역, 승강기·수선유지비 분양+임대=금액과 3열 합계 20행, 난방·급탕·전기·수도 합계, 승강기 동별 kWh 15,853·세대 1,171·금액 2,994,190, 면적별 부과표의 세대수×단가=금액, **예금표 재예치 산식 6개(원금+이자, 합계−가지급금−옥상방수)**
  - 총괄표 당월부과액 발생금액을 처음에 281,065,253으로 읽었으나 600dpi로 확대해 281,085,253임을 확인(행 합계·당월관리비 항등식과도 일치)
  - 화면: 2025-11 상세내역 정상 렌더(헬스장 잔금·옥상방수·어린이집 임대수입·보험 재계약·난방 90,700원·2025년 승강기 검사 모두 표시), 월 선택 18개월, 콘솔 오류 없음
- 자료 정리: 11월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: **2025년 12월분(마지막 달)**. 「의결 대조 갱신」 확인 대상: **11월 옥상방수 장기수선충당금 87,945,000원과 가지급금 27,263,582원**, **커뮤니티 헬스장 누적 46,933,000원**, **11월 화재보험 재계약 +22.9%**, 9월 조경 재계약 월 4,754,200원(+33%), 10월 근속기념 감사패(금한돈) 949,400원, 8월 장충금 예금 만기금 6,065,138원 관리비 계좌 대체, 5월 중계기수입 19,000,000원, 11월 어린이집 임대수입 10,105,020원, 11월 승강기 안전검사 재계약(+12.8%).

### FEES-20260908-35 — 2025년 10월 관리비 적재(원문 4~15쪽 전체)

- 담당: Claude
- 상태: `done` — 2026-09-08 04:30:20 KST
- 사용자 지시: "응 진행해줘"(9월에 이어 10월)
- 원본: `2025년 10월분 관리비부과명세서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `190af304…d55911` — PDF에 게시 일시가 없어 sources.published를 비워 둠
- 수정 범위: `fees/data-2025.json`(2025-10 lineItems 27·groupTotals 5·monthlyTotals·관리외 수익/비용·예금 잔액·sources), `fees/detail-2025.json`(2025-10 문서 21개 절), `fees/data.json`, `fees/reviews.json`(원문 표기 차이 5건), 포털·회의록 앱 v384(FEES v=73, fees CACHE_V 72), `docs/WORK_STATUS.md`
- **의결 대조 확인 대상 — 커뮤니티 지출이 이어짐**:
  - 커뮤니티비용 당월발생 **2,991,000원**(커뮤니티 헬스장 헬스 기구 계약금, 커뮤니티 에어컨 모터 보드 교체, 커뮤니티 누수발생 코킹 작업 비용). 잔액 19,146,600 → 22,137,600원. 9월 인테리어 계약금 16,506,600원에 이어지는 건
  - 잡지출 **949,400원 — 관리직원 10주년 근속기념 감사패(금한돈) 증정**. 지출 근거·의결 확인 필요
- 10월분 특이사항:
  - **세대난방비가 넉 달 만에 재개** — 46.93MWh / 3,050,450원(1MWh당 65,000원), 어린이집 0.60MWh / 39,000원. 세대급탕비도 16,472,450 → 24,208,660원
  - 세대전기료는 70,040,860 → 47,489,980원으로 −22,550,880원(냉방 성수기 종료)
  - **선거관리위원회운영비 18,320원**(9월 751,680원). ㎡단가도 0.18원으로 인쇄
  - 화재보험 네 건(주택화재·영업배상·어린이놀이시설·승강기배상)이 **12/12회 마지막 회차**. 11월분부터 새 계약이 어떻게 잡히는지 볼 대목
  - 일반관리비에 **「지급수수료」 행 신설**(공인인증서 갱신 발급수수료 8,400원), 회계감사비 3/3회로 종료
  - 소방시설종합정밀점검비 6/6회(974,318원)로 종료, 조경유지관리비는 새 계약 2/24회
  - 수선유지비에 207-404 세대 외벽방수 1,180,000원, 214동 하수 횡주관 긴급 세정 1,650,000원, 209동 401호 스프링클러 누수 880,000원 등 1/3회 첫 회차
- **원문 안에서 어긋난 곳**:
  - 승강기 kWh단가가 9쪽 181.51 · 10쪽 181.52로 다름(실제 181.52) — 2025-08과 같은 성격
  - 수도료 나. 표의 공동수도료 사용량이 **−45㎥**(2025-03의 −43㎥와 같은 성격). 네 행 합은 가. 고지와 일치
  - 승강기배상책임보험의 인쇄된 보험기간(2024.09.27~2025.09.27)이 이미 지난 상태로 12회차가 부과됨
  - 급탕비 표 머리글 「TN」, 「공가세대 급탕」 행 없음(8월분부터 이어짐)
- 검증:
  - `check-fees.ps1 -Period 2025-10 -Prev 2025-09` → **ALL CHECKS PASSED, 경고 0건**(원문 단가가 모두 실제 나눗셈 값과 맞음)
  - K-apt 공개값 대조: 공용관리비 110,030,171원(0.000%) · 장충금 부과 8,810,450원(0.005%) · 장충금 사용 0원(일치) · 잡수입 11,277,387원(0.003%) · 입주자기여수익 0원(일치) · 공동기여수익 11,277,387원(0.003%)
  - 절별 자체 검산: 부과총괄 27행 세 항등식, 일반관리비 4개 소계와 전체 합계, 청소·경비 내역, 승강기·수선유지비 분양+임대=금액과 3열 합계 24행, 난방·급탕·전기·수도 합계, 승강기 동별 kWh 13,748·세대 1,171·금액 2,496,680, 면적별 부과표의 세대수×단가=금액
  - 총괄표 전기 소계를 처음에 62,924,206으로 읽었으나 400dpi로 다시 보니 62,924,208이었고, 세대사용료 합계·당월부과액과도 그 값이 맞았다(전사 확정 전에 확인)
  - 화면: 2025-10 상세내역 정상 렌더(지급수수료·헬스 기구 계약금·금한돈 감사패·공동수도 −45㎥·세대난방 46.93MWh·승강기 단가 주석 모두 표시), 월 선택 17개월, 콘솔 오류 없음
- 자료 정리: 10월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2025년 11월분(마지막 두 달). 11~12월 원본은 Downloads에 있음. 「의결 대조 갱신」 확인 대상: 9월 커뮤니티 헬스장 인테리어 16,506,600원 + 10월 헬스 기구 계약금 2,991,000원, 9월 조경 재계약 월 4,754,200원(+33%), 10월 근속기념 감사패(금한돈) 949,400원, 8월 장충금 예금 만기금 6,065,138원 관리비 계좌 대체, 5월 중계기수입 19,000,000원, 6~7월 커뮤니티 헬스장 전기공사 2,640,000원, 6·8월 입대의운영비 증가, 7월 하계휴가 격려금·단합 식대, 9월 추석 격려금, 8월 회계감사비.

### FEES-20260908-34 — 2025년 9월 관리비 적재(원문 4~15쪽 전체)

- 담당: Claude
- 상태: `done` — 2026-09-08 03:16:40 KST
- 사용자 지시: "응 진행해줘"(8월에 이어 9월)
- 원본: `2025년 09월분 관리비부과명세서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `47cc36ec…78a491` — PDF에 게시 일시가 없어 sources.published를 비워 둠
- 수정 범위: `fees/data-2025.json`(2025-09 lineItems 27·groupTotals 5·monthlyTotals·관리외 수익/비용·예금 잔액·sources), `fees/detail-2025.json`(2025-09 문서 21개 절, `allocationScopes`에 `foodWaste1146` 추가), `fees/data.json`, `fees/reviews.json`(원문 표기 차이 6건), `fees/tools/check-fees.ps1`(supp-prev-link suppress), 포털·회의록 앱 v383(FEES v=72, fees CACHE_V 71), `docs/WORK_STATUS.md`
- **큰 지출 둘 — 다음 「의결 대조 갱신」 확인 대상**:
  - **커뮤니티 헬스장 인테리어 공사 계약금 16,506,600원**(관리외 비용 커뮤니티비용 당월발생, 커뮤니티 KEY박스 구입 포함). 커뮤니티비용 잔액이 2,640,000 → 19,146,600원. 같은 달 일반관리비 우편료 비고에 「커뮤니티(헬스장)인테리어 공사 계약서 등기우편」이 있어 9월에 계약이 체결된 것으로 보인다
  - **조경유지관리 용역이 새 업체·새 계약으로 교체** — 대신웰엔씨건설, 2025.09.01~2027.08.31, 총 114,100,800원 24회분납으로 **월 4,754,200원**. 직전 계약(태인이앤지, 85,800,000원 24회, 2023.09.01~2025.08.31)의 월 3,575,000원보다 1,179,200원(33%) 많다. 입찰·의결 근거 확인 필요
- 9월분 그 밖의 특이사항:
  - 추석 명절 격려금이 세 곳에 — 일반관리비 식대등 복리후생비 4,298,520원(관리직원 추석명절 격려금 포함), 청소비 1,100,000원, 경비비 800,000원
  - 선거관리위원회운영비 751,680원 재개(7~8월 0원), 입주자대표회의운영비 1,611,000원
  - 임차인대표회의운영비·임차인선관위운영비 비고에 **10년 만기 분양전환 감정평가법인 주민 설명회 및 선정, 하자 점검업체 선정** 건이 나온다
  - 기타수익에 폐자전거 처리 수익금(와이지트레이딩컴퍼니) 1,205,300원
  - 수선유지비에 209동 재활용 분리수거장 포장공사 1,430,000원, 208동 도장공사 1,089,000원, 209동 하수 횡주관 고압세척 1,100,000원 등 1/3회 첫 회차 다수
  - 8월에 있던 전기료 「경비실 보조금」 행과 만기 해지된 장충금 예치 계좌 행은 9월분에서 빠짐
  - 음식물 부과세대 1,146세대(면제 11, 공가 14) → 새 scope `foodWaste1146`
- **원문 안에서 어긋난 곳**:
  - **관리외 수익 기타수익의 전월잔액이 8월분 당월잔액보다 200원 적다**(396,406 vs 396,606). 소계·합계도 그만큼 어긋나 8월 141,947,817원 → 9월 전월잔액 141,947,617원. 양쪽 달 모두 원문대로 옮기고 reviews에 기록
  - 일반관리비 ㎡단가 363.55(실제 363.60) — 다른 달의 반올림 차이보다 크다
  - 급탕비 표 머리글 첫 칸이 「TN」(8월분은 「수도료」), 「공가세대 급탕」 행 없음
  - 음식물 나눗셈 분모가 소수 없이 「124,599.」
  - 공동수도료 사용량 59㎥(8월 463㎥)인데 금액은 200,150원으로 8월과 비슷
- 검산 도구 보완: 관리외 수익·비용 표의 전월잔액 연결이 어긋날 때도 reviews.json `suppress`(`check: "supp-prev-link"`, `sourceTable`·`row` 지정)가 있으면 WARN으로 낮추도록 고침. 회귀: 2025-06·08, 2026-07 모두 ALL CHECKS PASSED
- 검증:
  - `check-fees.ps1 -Period 2025-09 -Prev 2025-08` → **ALL CHECKS PASSED**(경고 4건 모두 reviews.json에 기록)
  - K-apt 공개값 대조: 공용관리비 115,359,483원(0.000%) · 장충금 부과 8,810,450원(0.005%) · 장충금 사용 0원(일치) · 잡수입 13,384,424원(0.003%) · 공동기여수익 13,378,086원(0.001%) · 입주자기여수익 6,338원(K-apt는 천원 단위로 6천원이라 반올림 차이만 남음)
  - 절별 자체 검산: 부과총괄 27행 세 항등식, 일반관리비 4개 소계와 전체 합계, 청소·경비 내역(추석 격려금 포함), 승강기·수선유지비 분양+임대=금액과 3열 합계 26행, 난방·급탕·전기·수도 합계, 승강기 동별 kWh 13,778·세대 1,171·금액 1,922,550, 면적별 부과표의 세대수×단가=금액
  - 전사 중 205동 집하장 세정대 배관 누수공사 행을 293,300/235,280/58,020으로 잘못 읽어 세 열이 각각 100·80·20원 어긋났고, 스크립트 검산이 잡아내 293,400/235,360/58,040으로 바로잡음(3회 분납 합 880,000원과도 일치)
  - 화면: 2025-09 상세내역 정상 렌더(대신웰엔씨건설·헬스장 계약금·추석 격려금·선관위 재개·TN 머리글·공동수도 59㎥ 주석 모두 표시), 월 선택 16개월, 콘솔 오류 없음
- 자료 정리: 9월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2025년 10월분. 10~12월 원본은 Downloads에 있음. 「의결 대조 갱신」 확인 대상: **9월 커뮤니티 헬스장 인테리어 16,506,600원**, **9월 조경 재계약 월 4,754,200원(+33%)**, 8월 장충금 예금 만기금 6,065,138원 관리비 계좌 대체, 5월 중계기수입 19,000,000원, 6~7월 커뮤니티 헬스장 전기공사 2,640,000원, 6·8월 입대의운영비 증가, 7월 하계휴가 격려금·단합 식대, 9월 추석 격려금, 8월 회계감사비.

### FEES-20260908-33 — 2025년 8월 관리비 적재(원문 4~15쪽 전체)

- 담당: Claude
- 상태: `done` — 2026-09-08 01:24:30 KST
- 사용자 지시: "응 진행해줘"(7월에 이어 8월)
- 원본: `2025년 08월분 관리비부과명세서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `990c556b…b4c401` — PDF에 게시 일시가 없어 sources.published를 비워 둠
- 수정 범위: `fees/data-2025.json`(2025-08 lineItems 27·groupTotals 5·monthlyTotals·관리외 수익/비용·예금 잔액·sources), `fees/detail-2025.json`(2025-08 문서 21개 절), `fees/data.json`, `fees/reviews.json`(원문 표기 차이 6건), 포털·회의록 앱 v382(FEES v=71, fees CACHE_V 70), `docs/WORK_STATUS.md`
- **확인할 것 — 장기수선충당금 예금 만기금이 관리비 계좌로 대체됨**:
  - 원문 예금표 설명행: 「국민은행 장충금 정기예금 584115-22-42898 만기 해지 25.08.11 (5,927,690 + 137,448(이자) = 6,065,138). 국민은행(관리비) 584101-01-205220 계좌로 6,065,138원 25.08.11 예금 대체함.」
  - K-apt에도 2025년 8월 **장기수선충당금 월사용액 6,065천원**으로 신고되어 있어 우리 전사와 맞는다(0.002%). 장충금 잔액도 740,487 → 743,370천원으로 부과 8,810 + 이자 138 − 사용 6,065로 이어진다
  - 장기수선충당금은 장기수선계획에 따른 공사에만 쓸 수 있으므로 대체 사유·의결 근거 확인이 필요하다. 다음 「의결 대조 갱신」 1순위
- 8월분 특이사항:
  - **세대전기료 70,205,080원**(전월 46,829,210원, +23,375,870원). 냉방 성수기로 당월관리비도 243,411,220원까지 올라감
  - **새 행 셋**: 일반관리비 제세공과금의 「제세공과금 등」 62,500원(주민세), 그 밖의 부대비용의 「회계감사비」 468,250원(2024년도 외부회계감사수수료 1,155,000원 1/3회 등), 전기료 공동전기요금의 「경비실 보조금」 −80,000원(성남시청). 경비실 보조금은 관리외 비용 공동주택지원금비용 당월발생 80,000원과 같은 금액
  - **위탁관리수수료 계약기간이 2025.07.01 ~ 2027.06.30(2년)으로 갱신 표기**. 7월분까지 만료된 기간이 실려 있던 것이 8월분에서 정정됨. 월 수수료 313,660원은 그대로
  - 조경유지관리비(태인이앤지)가 24/24회로 계약 마지막 회차(2023.09.01~2025.08.31)
  - 수선유지비에 새 건 다수: 집하장 음식물 수거함 850,000원, 210동 지하1층 온수배관 660,000원, 201동·206동 스프링클러 누수 각 770,000원(분양만 부담), 216동 피로티 우수관 979,000원, 당 아파트 에어컨(19대) 청소 1,850,000원 — 모두 1/3회 첫 회차
  - 입주자대표회의운영비 1,747,000원(7월 1,311,000원), 선거관리위원회운영비는 두 달째 0원
  - 관리외 비용: 경로당 도어록 교체 121,000원, 커뮤니티비용은 당월 발생 없이 잔액 2,640,000원 유지
  - 원문 표기 어긋남 셋: 난방비 절 기간이 2025.07.01~07.31(표지·급탕비 절은 8월), 승강기 kWh단가가 9쪽 139.78·10쪽 139.79로 다름, 급탕비 표 머리글 첫 칸이 「수도료」이고 「공가세대 급탕」 행이 없음 → 모두 reviews 기록
- 검증:
  - `check-fees.ps1 -Period 2025-08 -Prev 2025-07` → **ALL CHECKS PASSED**(경고 2건은 관리비차감 단가 반올림, reviews.json에 기록)
  - K-apt 공개값 대조: 공용관리비 109,653,613원(0.000%) · 장충금 부과 8,810,450원(0.005%) · **장충금 사용 6,065,138원(0.002%)** · 잡수입 11,647,126원(0.001%) · 입주자기여수익 162,458원(0.283%) · 공동기여수익 11,484,668원(0.003%)
  - 절별 자체 검산: 부과총괄 27행 세 항등식, 일반관리비 4개 소계와 전체 합계, 청소·경비 내역, 승강기·수선유지비 분양+임대=금액과 3열 합계 24행, 난방·급탕·전기·수도 합계, 승강기 동별 kWh 14,585·세대 1,171·금액 2,039,200, 면적별 부과표의 세대수×단가=금액
  - 화면: 2025-08 상세내역 정상 렌더(주민세·회계감사비·경비실 보조금·위수탁 2027 계약·만기해지 설명·난방 기간 주석 모두 표시), 월 선택 15개월, 콘솔 오류 없음
- 자료 정리: 8월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2025년 9월분. 9~12월 원본은 Downloads에 있음. 「의결 대조 갱신」 확인 대상: **8월 장충금 예금 만기금 6,065,138원 관리비 계좌 대체(1순위)**, 5월 중계기수입 19,000,000원, 6~7월 커뮤니티 헬스장 전기공사 2,640,000원, 6·8월 입대의운영비 증가, 7월 하계휴가 격려금·단합 식대, 7~8월 수선유지비 신규 건, 8월 회계감사비.

### FEES-20260908-32 — 2025년 7월 관리비 적재(원문 4~15쪽 전체)

- 담당: Claude
- 상태: `done` — 2026-09-08 00:26:40 KST
- 사용자 지시: "응 진행해줘"(6월에 이어 7월)
- 원본: `2025년 07월분 관리비부과 명세서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `3c883ca9…58fac3` — PDF에 게시 일시가 없어 sources.published를 비워 둠
- 수정 범위: `fees/data-2025.json`(2025-07 lineItems 27·groupTotals 5·monthlyTotals·관리외 수익/비용·예금 잔액·sources), `fees/detail-2025.json`(2025-07 문서 21개 절, `allocationScopes`에 `foodWaste1147` 추가), `fees/data.json`, `fees/reviews.json`(원문 표기 차이 5건), 포털·회의록 앱 v381(FEES v=70, fees CACHE_V 69), `docs/WORK_STATUS.md`
- 7월분 특이사항:
  - **하계 인건비가 여러 항목에 한꺼번에 붙음** — 일반관리비 식대등 복리후생비 4,231,910원(관리직원 하계 휴가비 + 입주자·임차인대표·관리직원·경비원·미화원 단합 식대 1,568,000원 1/3회), 청소비 하계휴가 격려금 1,100,000원, 경비비 하계휴가 격려금 800,000원
  - **수선유지비 14,400,630원**으로 전월 대비 +3,408,210원. 새로 시작한 건이 많음(203동 지하주차장 배수관 1,705,000원, 212동 하수 횡주관 긴급 통수 1,650,000원, 저항성 누전 전류계 1,584,000원, 기계설비 성능점검 하반기 1,540,000원, 205동 집하장 배관 880,000원, 206동 온수 메인 배관 715,000원 등 모두 1/3~1/6회 첫 회차)
  - **선거관리위원회운영비 0원**(6월 724,780원), 입주자대표회의운영비 1,311,000원(6월 2,104,000원)
  - **세대난방비 0원** 두 달째, 세대급탕비도 16,446,240원으로 계속 감소
  - 커뮤니티 헬스장 전기공사 잔금 1,320,000원 지출(6월 선수금 1,320,000원과 합쳐 2,640,000원 완료)
  - 공동주택지원금 수익·비용이 6월 가로등 보조금에서 7월 작은도서관 도서구입 지원금 140,110원으로 성격이 바뀜
  - 원문 표기 오류로 보이는 곳 둘: 잡비 내역의 「209동, 2016동 보도블럭 식대」(216동 오기로 보임), 시설유지비의 「직우고시 정기점검(4차)」(이전 달까지 「우정전 직무고시 정기점검(반기)」)
  - **위탁관리수수료 절의 계약기간이 2024.07.01~2025.06.30**으로 이미 끝난 기간인데 그대로 인쇄됨. 같은 달 우편료 비고에 「위.수탁 계약서 등기우편」이 있어 재계약 진행 중으로 보이나 새 기간은 원문에 없음 → reviews 기록
  - 음식물 면제세대 24세대(면제 11, 공가 13), 부과 1,147세대 → 새 scope `foodWaste1147`
- 검증:
  - `check-fees.ps1 -Period 2025-07 -Prev 2025-06` → **ALL CHECKS PASSED, 경고 0건**
  - K-apt 공개값 대조: 공용관리비 114,194,283원(0.000%) · 장충금 8,810,450원(0.005%) · 잡수입 11,576,548원(0.004%) · 입주자기여수익 0원(일치) · 공동기여수익 11,576,548원(0.004%)
  - 절별 자체 검산(스크립트 내장): 부과총괄 27행의 세 항등식, 일반관리비 4개 소계와 전체 합계, 청소·경비 내역(하계휴가 격려금 포함), 승강기·수선유지비 분양+임대=금액과 3열 합계 25행, 난방·급탕·전기·수도 합계, 승강기 동별 kWh 13,469·세대 1,171·금액 2,521,220, 면적별 부과표의 세대수×단가=금액
  - 화면: 2025-07 상세내역 정상 렌더(하계휴가 격려금·2016동 표기·직우고시·선관위 0원 주석·면제 11/공가 13·예금 합계 모두 표시), 월 선택 14개월, 콘솔 오류 없음
- 자료 정리: 7월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2025년 8월분. 8~12월 원본은 Downloads에 있음. 다음 「의결 대조 갱신」 확인 대상: 5월 중계기수입 19,000,000원, 6~7월 커뮤니티 헬스장 전기공사 2,640,000원, 6월 입대의운영비 급증, 7월 하계휴가 격려금·단합 식대, 7월 수선유지비 신규 6건.

### FEES-20260907-31 — 2025년 6월 관리비 적재(원문 4~15쪽 전체)

- 담당: Claude
- 상태: `done` — 2026-09-07 15:40:12 KST
- 사용자 지시: "응 진행해줘"(5월에 이어 6월)
- 원본: `2025년 06월분 관리비부과명세서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `f4ec2737…5db274` — PDF에 게시 일시가 없어 sources.published를 비워 둠
- 수정 범위: `fees/data-2025.json`(2025-06 lineItems 27·groupTotals 5·monthlyTotals·관리외 수익/비용·예금 잔액·sources), `fees/detail-2025.json`(2025-06 문서 21개 절, `allocationScopes`에 `foodWaste1148` 추가), `fees/data.json`, `fees/reviews.json`(원문 표기 차이 6건), 포털·회의록 앱 v380(FEES v=69, fees CACHE_V 68), `docs/WORK_STATUS.md`
- 6월분에서 원문 서식이 여러 군데 바뀜:
  - **관리외 수익 표에 입주자기여수익·공동기여수익 세로 묶음과 소계가 생김** → 2026년 표와 같은 `group`·`subtotals` 구조로 옮김(소계 24,912,437 / 78,797,447 검산 통과)
  - **관리외 비용의 「작은도서관운영비」·「경로당지원금」이 모두 「공동체활성화비용」으로 바뀌고 용도는 비고로만 구분**. 전월잔액은 각각 이어짐. 화면은 기존 규칙대로 비고의 작은도서관·경로당을 독립 계열로 표시
  - **관리외 비용에 「커뮤니티비용」 신설** — 커뮤니티 헬스장 전기공사 2,640,000원 중 50% 선수금 1,320,000원
  - **일반관리비 표에서 피복비·교육훈련비가 「그 밖의 부대비용」 밖으로 나와 소계 없이 한 줄씩 인쇄**. 그래서 네 소계의 합이 합계보다 피복비 281,600원만큼 적음(원문대로 옮기고 reviews에 기록)
  - **예금표의 하자보수충당예치금이 전유분·공용분 두 계좌로 분리**(공용분 750,319,196원은 정기예금 2026.06.09 만기). 원문 자체가 계좌번호를 가려 인쇄하기 시작함
  - **음식물 면제세대를 면제 11·공가 12로 나누어 표기**, 부과세대 1,148세대 → 새 scope `foodWaste1148`
- 6월 금액 쪽 특이사항:
  - **세대난방비 0원** — 세대·공가·어린이집·돌봄센터 난방 사용량이 모두 0.00MWh. 난방비는 기본요금 + 공동난방비만
  - **입주자대표회의운영비 2,104,000원**(전월 1,062,000원, +1,044,390원)
  - 승강기 부품(도어모터) 교체 976,800원으로 승강기유지비 +977,410원
  - **기타수익 390,600원 = 2025.06.03 제21대 대통령 선거 투표장소 임차료**
  - 공동주택지원금 수익·비용 각 3,425,030원(가로등 전기료 보조금 24년 11월~25년 05월)
  - 재난배상책임보험 신규 계약(총 1,179,030원 1/12회). 원문 보험기간이 2025.06.29~2026.11.09로 12회 분납과 맞지 않음 → reviews 기록
  - 과오입금 −885,910원(5월은 0원)
  - 주차수입 표의 「계」 줄은 6월분에서는 총부과금액과 일치(5월의 9,320원 불일치는 그 달만의 문제)
- 검증:
  - `check-fees.ps1 -Period 2025-06 -Prev 2025-05` → **ALL CHECKS PASSED**(경고 2건은 수선유지비 원문 단가 반올림, reviews.json에 기록)
  - K-apt 공개값 대조: 공용관리비 108,116,473원(0.000%) · 장충금 8,810,450원(0.005%) · 잡수입 15,014,259원(0.002%) · 입주자기여수익 187,125원(0.067%) · 공동기여수익 14,827,134원(0.001%)
  - 절별 자체 검산(스크립트 내장): 부과총괄 27행의 입주자+LH=부과·부과−발생=차액·부과−전월=증감을 행마다 대조, 일반관리비 4개 소계와 전체 합계, 청소·경비 내역, 승강기·수선유지비 분양+임대=금액과 3열 합계, 난방·급탕·전기·수도 합계, 승강기 동별 kWh 14,223·세대 1,171·금액 2,738,450, 면적별 부과표의 세대수×단가=금액
  - 화면: 2025-06 상세내역 정상 렌더(피복비 별도 줄·도어모터·커뮤니티비용·난방 0·면제 11/공가 12·하자보수 전유분 모두 표시, 관리외 수익 기여별 소계 표시), 월 선택 13개월, 콘솔 오류 없음
- 자료 정리: 6월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2025년 7월분. 7~12월 원본은 Downloads에 있음. 다음 「의결 대조 갱신」 확인 대상: 5월 중계기수입 19,000,000원, 6월 커뮤니티 헬스장 전기공사 2,640,000원, 6월 입주자대표회의운영비 급증.

### FEES-20260907-30 — 2025년 5월 관리비 적재(원문 4~15쪽 전체)

- 담당: Claude
- 상태: `done` — 2026-09-07 15:12:40 KST
- 사용자 지시: 4월에 이어 2025년 월별 적재 계속
- 원본: `2025년 05월분 관리비부과내역서 _ 네이버 카페.pdf`(18쪽) · SHA-256 `3df75502…6919c3` — PDF에 게시 일시가 남아 있지 않아 sources.published를 비워 둠
- 수정 범위: `fees/data-2025.json`(2025-05 lineItems 27·groupTotals 5·monthlyTotals·관리외 수익/비용·예금 잔액·sources), `fees/detail-2025.json`(2025-05 문서 21개 절, `allocationScopes`에 `foodWaste1150may` 추가), `fees/data.json`, `fees/reviews.json`(원문 표기 차이 6건), `fees/tools/check-fees.ps1`(parking-sum suppress), 포털·회의록 앱 v379(FEES v=68, fees CACHE_V 67), `docs/WORK_STATUS.md`
- 5월에만 있는 것:
  - **잡수입에 중계기수입 19,000,000원 신규**(SK, LG, KT 중계기 임대수입) — 5월 잡수입 발생액 30,651,258원의 62%. 계약·의결 근거 확인이 필요해 보임
  - **수선유지비에 마이너스 행** −115,120원(승강기 UPS 정류기 교체 비용 환불, 임대분 LH 입금 25.5.30)
  - **선거관리위원회운영비 750,000원 재개**(3·4월 0원)
  - **주차수입 표의 「계」 줄이 총부과금액과 9,320원 어긋남** — 2차량 계 8,982,590 + 3차량 계 450,000 = 9,432,590인데 총부과금액은 9,423,270. 총부과금액 열(9,210,000 + 213,270)은 총괄표와 일치. 차이는 일수부과 계 222,590과 총부과 213,270의 차이와 같음
  - **화재보험 회차가 두 칸씩 건너뜀**(4월 5/12·재난 10/12 → 5월 7/12·재난 12/12). 월 납입액은 동일해 회차 표기만 어긋난 것으로 읽힘
  - **음식물 부과세대는 4월과 같은 1,150인데 면적이 124,918.94 → 125,024.78로 바뀜** → 새 scope `foodWaste1150may`
  - 일반관리비 잡비에 '장기수선계획조정 찬반 방문투표 저녁식대'
  - 급탕비 기간이 표지와 일치(4월은 어긋났음), 어린이집 난방도 금액이 정상 기재(0.21MWh / 15,020원)
  - 예금 정기적금 두 건이 4월 대비 각각 +3,937,190 / +4,873,260원 = 당월 장충금 부과액만큼 증가
- 검산 도구 보완: 주차수입 표의 원문 내부 불일치를 FAIL로 잡던 것을 reviews.json의 `suppress` 항목(`check: "parking-sum"`)이 있으면 WARN으로 낮추도록 고침(기존 usage-total·prev-link과 같은 방식). 회귀: 2025-02·03·04, 2026-01·07 모두 ALL CHECKS PASSED
- 검증:
  - `check-fees.ps1 -Period 2025-05 -Prev 2025-04` → **ALL CHECKS PASSED**(경고 4건 모두 reviews.json에 기록). 27개 항목 전월부과가 4월 당월부과와 전부 일치, 관리외 수익·비용 잔액도 이어짐
  - K-apt 공개값 대조: 공용관리비 106,340,823원(0.000%) · 장충금 8,810,450원(0.005%) · 잡수입 30,651,258원(0.001%) · 입주자기여수익 19,000,000원(0.000%) · 공동기여수익 11,651,258원(0.002%)
  - 절별 자체 검산(스크립트 내장): 이번 달부터 면적별 부과표의 **세대수×단가=금액 곱셈까지** 행마다 대조하도록 강화. 일반관리비 4개 소계·합계, 청소·경비 내역, 승강기·수선유지비 분양+임대=금액과 3열 합계, 난방·급탕·전기·수도 합계, 승강기 동별 kWh 14,602·세대 1,171·금액 2,813,430
  - 화면: 2025-05 상세내역 정상 렌더(환불 행·음식물 면적·선관위 재개·보험 회차·주차 주석 모두 표시), 월 선택 12개월, 콘솔 오류 없음
- 자료 정리: 5월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2025년 6월분. 6~12월 원본은 Downloads에 있음. 5월 중계기수입 19,000,000원은 다음 「의결 대조 갱신」 때 확인 대상.

### FEES-20260907-29 — 2025년 4월 관리비 적재(원문 4~15쪽 전체)

- 담당: Claude
- 상태: `done` — 2026-09-07 15:02:11 KST
- 사용자 지시: "응 이어서 해줘"(3월에 이어 4월)
- 원본: `2025년 04월 관리비납부내역서 _ 네이버 카페.pdf`(18쪽, 게시 2025-05-23 14:42) · SHA-256 `a203de91…46a647` — 제목만 '납부내역서'이고 안의 문서는 1~3월과 같은 「관리비 부과내역서」 형식
- 수정 범위: `fees/data-2025.json`(2025-04 lineItems 27·groupTotals 5·monthlyTotals·관리외 수익/비용·예금 잔액·sources), `fees/detail-2025.json`(2025-04 문서 21개 절, `allocationScopes`에 `foodWaste1150` 추가), `fees/data.json`, `fees/reviews.json`(원문 표기 차이 7건), 포털·회의록 앱 v378(FEES v=67, fees CACHE_V 66), `docs/WORK_STATUS.md`
- 4월에만 있는 것:
  - **급탕비 절의 기간이 2025.03.01~03.31로 인쇄** — 같은 문서의 표지와 난방비 절은 4월이라 원문 안에서 어긋난다. 원문대로 옮기고 절 주석과 reviews에 남김
  - **어린이집 난방이 사용량 0.58MWh인데 금액 칸은 「-」** — 난방 소계(89.61MWh / 7,139,970원)는 사용량만 포함하고 금액은 0으로 계산되어 원문 합계와는 맞는다
  - **음식물처리 부과세대 1,150세대(면제 21세대)**로 3월(1,149)보다 한 세대 늘었으나 인쇄된 부과면적은 3월과 같은 124,918.94㎡ — 새 scope `foodWaste1150`
  - 선거관리위원회운영비가 3월에 이어 **0원**(전 행 「-」)
  - 청소비 내역에 **지하주차장 대청소 식대 98,500원** 행이 추가됨
  - 승강기유지비에 **2023년도 승강기 지적사항 보수작업 1,637,600원**(19,650,790원 1/12회) 첫 회차, 202동 2호기 메인보드 교체 311,500원(6/6회)
  - 예금표 설명행에 국민은행 장충금 예금 만기해지·재예치(113,759,367 + 이입 15,241,252 = 129,000,619, 이율 2.59%)
  - 관리비차감 ㎡단가는 2월처럼 반올림 인쇄(-100 / -86)
- 검증:
  - `check-fees.ps1 -Period 2025-04 -Prev 2025-03` → **ALL CHECKS PASSED**(경고 3건은 원문 단가 반올림, reviews.json에 기록). 27개 항목 전월부과가 3월 당월부과와 전부 일치, 관리외 수익·비용 잔액도 이어짐
  - K-apt 공개값 대조: 공용관리비 111,488,873원(111,489천원, 0.00%) · 장충금 8,810,450원(0.01%) · 잡수입 15,945,212원(0.00%) · 입주자기여수익 3,858,310원(0.01%) · 공동기여수익 12,086,902원(0.00%)
  - 절별 자체 검산(스크립트 내장): 일반관리비 4개 소계·합계, 청소·경비 내역, 승강기·수선유지비 분양+임대=금액과 3열 합계, 난방·급탕·전기·수도 합계, 승강기 동별 kWh 13,243·세대 1,171·금액 2,596,290, 면적별 부과표 세대수·합계·부과차액
  - 화면: 2025-04 상세내역 정상 렌더(급탕 기간·어린이집 난방·음식물 1,150세대·선관위 0원 주석 모두 표시), 월 선택 11개월, 콘솔 오류 없음
- 자료 정리: 4월 원본 PDF를 `Downloads관리비`로 이동
- 다음: 2025년 5월분. 5~12월 원본은 Downloads에 있음.

### FEES-20260907-28 — 2025년 3월 관리비 적재(원문 4~15쪽 전체)

- 담당: Claude
- 상태: `done` — 2026-09-07 12:11:23 KST
- 사용자 지시: "응 진행해줘"(2월에 이어 3월)
- 원본: `2025년 03월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽, 게시 2025-04-24 16:39) · SHA-256 `79c6f098…e4e4f`
- 수정 범위: `fees/data-2025.json`(2025-03 lineItems 27·groupTotals 5·monthlyTotals·관리외 수익/비용·예금 잔액·sources), `fees/detail-2025.json`(2025-03 문서 21개 절, `allocationScopes`에 `foodWaste1149` 추가), `fees/data.json`, `fees/reviews.json`(원문 단가 표기 차이 3건), 포털·회의록 앱 v377(FEES v=66, fees CACHE_V 65), `docs/WORK_STATUS.md`
- 3월에만 있는 것:
  - **선거관리위원회운영비가 0원** — 원문의 모든 칸이 「-」. lineItem은 전월부과 20,030원만 남기고 0으로 넣었고, 절 16의 부과표도 0으로 두되 사유를 절 주석에 적음
  - **음식물처리 면제세대가 22세대**(2월 16세대)로 바뀌어 새 scope `foodWaste1149`(124,918.94㎡) 추가
  - **수도료 나. 표의 공동수도료 사용량이 -43㎥**로 인쇄 — 원문 그대로 옮기고 절 주석에 적음(네 행 합 15,271㎥는 가. 고지와 일치)
  - 관리비차감 ㎡단가를 3월은 소수까지 인쇄(-99.68 / -86.20). 2월은 반올림(-100 / -86)이라 2월에만 reviews 기록이 있음
  - 소독비 재계약(2025.03.01~2026.02.28, 월 49만원)으로 44만→49만원
- 검증:
  - `check-fees.ps1 -Period 2025-03 -Prev 2025-02` → **ALL CHECKS PASSED**(경고 3건은 원문 단가 반올림, reviews.json에 기록). 27개 항목 전월부과가 2월 당월부과와 전부 일치, 관리외 수익·비용 잔액도 이어짐
  - K-apt 공개값 대조: 공용관리비 109,164,483원(109,164천원, 0.00%) · 장충금 8,810,450원(0.01%) · 잡수입 12,476,101원(0.00%) · 입주자기여수익 186,097원(0.05%)
  - 절별 자체 검산(스크립트 내장): 일반관리비 4개 소계·합계, 청소·경비 내역, 승강기·수선유지비 분양+임대=금액과 3열 합계, 난방·급탕·전기·수도 합계, 승강기 동별 kWh 13,094·세대 1,171·금액 2,583,260, 면적별 부과표 세대수·합계·부과차액
  - 화면: 2025-03 상세내역 32블록 렌더, 월 선택 10개월, 콘솔 오류 없음
- 자료 정리: 3월 원본 PDF를 `Downloads\관리비\`로 이동
- 다음: 2025년 4월분(`2025년 04월 관리비납부내역서 _ 네이버 카페.pdf` — 제목이 '납부내역서'로 다름, 구성 확인 필요). 4~12월 원본은 Downloads에 있음.

### FEES-20260907-27 — 2025년 2월 관리비 적재 2단계(항목별 산출내역 20개 절) — 2월분 완료

- 담당: Claude
- 상태: `done` — 2026-09-07 02:15:38 KST
- 수정 범위: `fees/detail-2025.json`(2025-02 문서 추가 — 절 21개(1~20, 7-1 포함), 표 34개; `allocationScopes`에 `foodWaste1155`(1,155세대·125,558.14㎡) 추가; **1월 청소비·경비비의 '설날 격려금' 행 이름에 빠져 있던 분납 회차를 원문대로 보완**), `fees/data-2025.json`·`fees/data.json`(2월도 원문 전체 적재로 표시), `fees/reviews.json`(원문 단가 표기 차이 3건), `fees/tools/check-fees.ps1`, 포털·회의록 앱 v376(FEES v=65, fees CACHE_V 64), `docs/WORK_STATUS.md`
- 검산 도구 보완: 절 합계 검사가 `monthlyTotals.assessed`와만 비교해 2월에서 **관리비차감(-12,354,010원)만큼 어긋나 FAIL**이 났다. 절 합계에는 관리비차감 절이 들어가므로 `feeReductionAssessed`를 더해 비교하도록 고침(1월·2026년은 그 값이 없어 종전과 동일하게 동작 — 회귀 확인함).
- 검증:
  - `check-fees.ps1 -Period 2025-02 -Prev 2025-01` → **ALL CHECKS PASSED**(경고 3건은 모두 원문 단가 반올림 표기 차이로 reviews.json에 기록). 회귀: 2025-01·2026-07 모두 ALL CHECKS PASSED
  - 절별 자체 검산: 일반관리비 4개 소계와 합계, 청소·경비 내역 합계, 승강기·수선유지비의 분양+임대=금액과 3열 합계, 난방·급탕·전기·수도 사용량과 금액 합계, 승강기 동별 kWh 13,910·세대 1,171·금액 2,774,240, 면적별 부과표 26개의 세대수·합계·부과차액 — 스크립트가 전부 대조하며 하나라도 어긋나면 중단하도록 함
  - 화면: 2025-02 상세내역 32블록(표지·부과총괄 7·산출내역 20·관리외 2·예금 1) 정상 렌더, 콘솔 오류 없음
- 자료 정리: 1·2월 원본 PDF를 `Downloads\관리비\` 폴더로 이동(1월분은 Codex 기록과 달리 아직 Downloads에 있었음)
- 다음: 2025년 3월분(`2025년 03월 관리비 부과내역서 _ 네이버 카페.pdf`). 3~12월 원본은 Downloads에 그대로 있음.

### FEES-20260907-26 — 2025년 2월 관리비 적재 1단계(부과총괄·관리외 수익/비용·예금 잔액)

- 담당: Claude (Codex가 `in-progress`로 잡아 둔 FEES-20260906-22를 사용자 지시로 이어받음 — 마지막 갱신이 17시간 전이었고 2월 자료는 아직 한 줄도 들어가 있지 않았음)
- 상태: `done` — 2026-09-07 02:07:44 KST
- 사용자 지시: "관리비 관련해서 요청한 업무 이어서 진행해줘"
- 원본: `2025년 02월 관리비 부과내역서 _ 네이버 카페.pdf`(18쪽, 게시 2025-03-24 14:13) · SHA-256 `0e3bf840…3604c`
- 수정 범위: `fees/data-2025.json`(2025-02 lineItems 27·groupTotals 5·monthlyTotals 1·supplementalTables 3·sources 1, periods·detailExtraction 갱신), `fees/data.json`(2025년 to 2025-02, monthCount 2), 포털·회의록 앱 v375(FEES v=64, fees CACHE_V 63), `docs/WORK_STATUS.md`
- 2월에만 있는 것: 1월에 없던 **관리비차감 -12,354,010원** 행(2024년 이익잉여금 결산분 1/11회). 부과총괄의 항목 행이 아니라 당월부과액 아래의 차감 행이므로 lineItem으로 넣지 않고 `monthlyTotals`에 `feeReductionAssessed/ResidentShare/LhShare/Billed`를 두었다. 항등식: 당월관리비 = 당월부과액 + 관리비차감 + 과오입금(검산 통과).
- 검증:
  - `check-fees.ps1 -Period 2025-02 -Prev 2025-01` → **ALL CHECKS PASSED, 경고 0건**. 27개 항목의 전월부과금액이 1월 당월부과금액과 전부 일치(prev-month link), 관리외 수익·비용도 전월 잔액이 이어짐.
  - K-apt 공개값 대조: 공용관리비 114,796,446원(K-apt 114,796천원, 0.00%) · 장기수선충당금 8,810,450원(8,810천원, 0.01%) · **잡수입 12,868,022원(12,868천원, 0.00%)** · 입주자기여수익 1,868,030원(1,868천원, 0.00%)
  - 화면: 월 선택에 2025-02 표시, 부과총괄 6블록·합계표·관리외 수익/비용·예금 잔액 렌더, 콘솔 오류 없음
- 옮기지 않은 것: 납부 계좌번호, 예금 계좌번호, 인쇄본 마지막 쪽의 카페 닉네임·동호수
- 다음: 2단계 — 원문 5~13쪽 항목별 산출내역 20개 절을 `detail-2025.json`에 넣기(판독은 끝나 스크래치 `feb2025-notes.md`에 정리해 둠). 그 뒤 3월분.

### FEES-20260906-25 — 관리비 추적 앱 전체를 관리자 비밀번호 뒤로

- 담당: Claude
- 상태: `done` — 2026-09-06 22:52:44 KST
- 사용자 지시: "관리비 추적도 일단 잠궈줘"
- 수정 범위: `fees/index.html`(본문을 `#appMain`으로 감싸고 그 앞에 잠금 화면 `#appGate` 추가, `appBoot()`·`appShowGate()`·`appUnlock()`; 부팅 시 `decLocked()`면 잠금 화면만 그리고 **데이터 요청을 아예 하지 않음**; CACHE_V 62), 포털 `index.html`(메뉴 라벨 `관리비 추적 🔒`), `fees/README.md`(열람 제한 절), `docs/WORK_STATUS.md`
- 비밀번호: 회의록 앱·의결 대조·감사 대조와 같은 키(`localStorage sandle_admin_key`, 24시간, 기기 기억 시 30일). 앱을 한 번 열면 안쪽 잠금 탭 2개도 함께 열린다.
- 주의(함정 하나): 부팅 호출 `if(decLocked())appShowGate();else appBoot();`은 **스크립트 맨 끝**에 있어야 한다. 원래 `loadData()`가 있던 자리(위쪽)에 두면 `let decUnlocked` 선언 전이라 TDZ ReferenceError로 화면 전체가 죽는다 — 처음에 그렇게 넣었다가 잡음.
- 한계(사용자에게 보고함): 화면 차원의 제한이다. `fees/*.json`은 공개 저장소에 그대로 있어 파일 주소를 아는 사람은 직접 받을 수 있다. 진짜 비공개 자료는 여기 넣지 않는다.
- 검증: 키를 지우고 새로 열면 비밀번호 화면만(본문 숨김, `DATA` 미로드, 자료 요청 0건), 해제 후 8개월·31블록 정상 렌더, 포털 v374·라벨 🔒 확인, 콘솔 오류 없음
- 배포: 포털·회의록 앱 v374, FEES v=63, fees CACHE_V 62
- 남은 일: 없음(다시 공개하려면 `appShowGate` 호출부만 되돌리면 됨)

### FEES-20260906-24 — 검산 도구를 연도별로 동작하게 고치고, 그 도구가 잡아낸 2025년 1월 전기료 오기 수정

- 담당: Claude
- 상태: `done` — 2026-09-06 20:58:18 KST
- 계기: 2025년 자료를 검산하려는데 `tools/check-fees.ps1`이 `data-2026.json`·`detail-2026.json`을 하드코딩하고 있어 2025년은 "0 rows"로 읽히고 엉뚱한 `FAIL managementFeeChange`만 났다.
- 수정 범위:
  - `fees/tools/check-fees.ps1`: `-Period`에서 연도를 뽑아 `data-<연도>.json`·`detail-<연도>.json`을 읽는다. `-Prev`가 다른 해면 그 해 파일도 읽어 전월 연결을 검사하고, 파일이 없으면 FAIL이 아니라 WARN으로 건너뛴다(2025-01처럼 전월 자료가 없는 첫 달). 해당 기간 자료가 아예 없으면 원인을 알려 주고 즉시 끝낸다(예전엔 빈 값으로 계속 돌며 가짜 FAIL을 냈다).
  - `fees/detail-2025.json`: 전기료 '가. 사용량분배'의 **공동 발생금액 18,330,320 → 18,330,230**(원문 9쪽 확인, 두 자리 뒤바뀐 오기). 이 90원 때문에 rows 합(68,065,895)이 합계(68,065,805)와, 공동소계(19,535,415)가 원문(19,535,325)과 어긋나 있었다.
- 검증: `check-fees.ps1 -Period 2025-01 -Prev 2024-12` → ALL CHECKS PASSED(경고 2: 전월 자료 없음, 수선유지비 원문 단가 차이 — 후자는 Codex가 이미 reviews.json에 기록). `-Period 2026-07 -Prev 2026-06` 회귀 확인 → ALL CHECKS PASSED
- 배포: 포털·회의록 앱 v373, FEES v=62, fees CACHE_V 61
- Codex 인계: 2월 적재 뒤 `powershell -File D:\Main\fees\tools\check-fees.ps1 -Period 2025-02 -Prev 2025-01`로 검산할 것(이제 연도 자동). 첫 달이 아니므로 전월 연결 검사도 실제로 돈다.
- 남은 일: 없음

### FEES-20260906-23 — 2025년 1월 상세내역이 2026년 7월 표를 보여주던 오류 수정, 버전 표기 재통일

- 담당: Claude
- 상태: `done` — 2026-09-06 20:55:52 KST
- 발견 경위: Codex 작업(FEES-20260906-20~21)을 이어받아 점검하던 중 확인. **전체 상세내역에서 '2025년 1월'을 고르면 화면이 갱신되지 않고 직전에 보던 달(2026년 7월)의 표가 그대로 남았다.** 월 이름만 바뀌고 숫자는 다른 달 것이어서 잘못 읽힐 수 있는 상태로 공개돼 있었다.
- 원인: `detail-2025.json`의 `noticePages`가 `[1,2,3]`(배열)인데 `detail-2026.json`과 화면은 `{"sourcePages":[1,2,3],"transcribed":false}`(객체)를 기대한다. `renderSectionsBlocks`가 `noticePages.sourcePages.join()`에서 예외를 던지고 `renderDetail`이 중단돼 `detailBody`가 갱신되지 않았다.
- 수정 범위:
  - `fees/detail-2025.json`: `noticePages`를 2026년과 같은 객체 형식으로. 청소업체 표기 `㈜리포르` → `㈜라포르`(원문 8쪽 확인, 계약서 게시본과도 일치)
  - `fees/index.html`: `noticePagesNote(doc)` 헬퍼 추가 — 배열·객체 두 형식을 모두 받고 형식이 어긋나도 문구만 빠지게. `renderDetail`을 `try/catch`로 감싸 예외 시 **직전 달 표가 남지 않고** 안내 문구로 대체(같은 유형의 오류가 다시 나도 다른 달 숫자로 오해되지 않게). CACHE_V 60
  - 버전 재통일: 포털 verNo·MINQ·archive-v1 키 2곳·회의록 앱 title/appVersionInfo를 **v372**로 맞춤(FEES v=61). 직전 상태는 verNo 371 / MINQ 370 / archive 369 / 회의록 369로 어긋나 있었음
- 검증: 2025-01·2026-01·2026-07을 오가며 각 달 고유 숫자 렌더 확인(2025-01 청소비 23,442,810원 [㈜라포르], 32블록), 페이지 자체 오류 없음, JSON 파싱 통과
- 2025년 1월 데이터 교차검증(K-apt 공개값 대비): 공용관리비 113,620,223원(K-apt 113,620천원, 0.00%), 장기수선충당금 8,810,450원(8,810천원, 0.01%) — Codex 적재값 정확. 원문 8쪽의 청소비·경비비·소독비 금액과 산출내역도 일치
- Codex에게 인계할 사항(2월 적재 시 참고):
  1. `noticePages`는 반드시 객체 형식 `{"sourcePages":[...], "transcribed":false}`으로 넣을 것(배열이면 화면이 멈춤 — 지금은 방어 코드가 있어 멈추진 않으나 형식은 맞출 것)
  2. 격려금 행 이름에 분납 정보를 넣는 2026년 관례와 다름 — 2025-01은 `설날 격려금`, 2026년은 `미화원 하기 휴가비 (1,100,000원 1/2회)` 꼴. 원문에는 `설날 격려금(1,100,000 1/2회)`로 적혀 있어 분납 회차가 빠져 있음
  3. `tools/check-fees.ps1`이 `data-2026.json`·`detail-2026.json`을 하드코딩하고 있어 2025년 검산이 되지 않음(별도 항목으로 손볼 예정)
  4. WORK_STATUS에 적힌 `2025년 01월 ... PDF를 관리비 폴더로 이동`이 실제로는 안 됨 — 아직 `Downloads`에 있음
- 남은 일: 없음(위 인계사항은 Codex 몫)

### FEES-20260906-22 — 2025년 관리비 원문 월별 적재(2월)

- 담당: Codex
- 상태: `in-progress` — 원문 4~15쪽 표 판독·대조 중
- 수정 예정 범위: `fees/data-2025.json`, `fees/detail-2025.json`, `fees/data.json`, `fees/index.html`, 포털 `index.html`, `fees/README.md`, `fees/reviews.json`, `docs/WORK_STATUS.md`
- 사용자 지시: 완료된 월부터 계속 사이트에 반영하고, 완료 PDF는 `관리비` 폴더로 정리
- 현재 묶음: 2025년 2월 PDF(18쪽)
- 마지막 업데이트: 2026-09-06 03:25:00 KST
- 지금까지 한 일: 표지 게시일과 원문 4~15쪽 시각 확인, 부과총괄·산출내역·관리외 수익/비용·예금잔액 표 판독 시작
- 남은 일: 2월 전체 데이터 입력·검산·공개 배포·배포 확인·PDF 이동

### FEES-20260906-21 — 2025년 관리비 원문 월별 적재(1월)

- 담당: Codex
- 상태: `done` — 2026-09-06 03:22:00 KST
- 수정 예정 범위: `fees/data-2025.json`, `fees/detail-2025.json`, `fees/data.json`, `fees/index.html`, 포털 `index.html`, `fees/README.md`, `fees/reviews.json`, `docs/WORK_STATUS.md`
- 사용자 지시: 2025년 1~12월 관리비 자료를 한 달씩 사이트에 반영하고, 완료 자료는 `관리비` 폴더로 정리
- 현재 묶음: 2025년 1월 PDF(18쪽) 원문 4~15쪽 전체 적재 및 공개 반영
- 마지막 업데이트: 2026-09-06 03:01:21 KST
- 지금까지 한 일: 12개 PDF 수신·쪽 수 확인, 1월 PDF 표지와 원문 4~15쪽 전체 시각 확인, SHA-256 확인, 부과총괄 27개 항목·산출내역 21개 섹션·관리외 수익 17행·관리외 비용 13행·예금잔액 15행 입력, 다년도 상세 범위 병합 처리
- 검증: JSON 전체 파싱, JavaScript 문법, 부과총괄 행·그룹·월 합계, 관리외 수익/비용 연속식·합계, 예금 잔액 합계, 산출내역 표별 합계·부과총괄 대조, 개인정보(계좌번호·카페 닉네임) 미포함, `git diff --check` 통과
- 배포: GitHub PR #2 병합 커밋 `1d3985a`; 공개 `fees/data-2025.json`·`fees/detail-2025.json` 응답 확인
- 자료 정리: `2025년 01월 관리비 부과내역서 _ 네이버 카페.pdf`를 `관리비` 폴더로 이동
- 남은 일: 없음

### FEES-20260906-20 — 상세내역을 원문 쪽순으로 정렬하고 공동체활성화비용 흐름 분리

- 담당: Codex
- 상태: `done` — 2026-09-06 02:22:35 KST
- 수정 범위: `fees/index.html`(전체 상세내역의 표 블록을 원문 쪽 번호 오름차순으로 정렬, 표지 1쪽·부과총괄 4쪽·산출내역 5~13쪽·관리외 수익/비용 14쪽·예금잔액 15쪽 순; 월별 흐름의 `공동체활성화비용`을 비고의 `작은도서관`·`경로당` 계열로 분리; 비고 없는 0원 행은 임의 분류하지 않음; CACHE_V 58), `fees/README.md`, 포털 v370(FEES v=59), `docs/WORK_STATUS.md`
- 사용자 지시: "전체 상세 내역 정렬이 페이지 순서대로", "공동체활성화비용이라도 비고의 경로당과 작은도서관 운영비는 분리"
- 검증: JavaScript 문법·JSON 전체 파싱, 1~7월 공동체활성화비용 분류와 각 계열 금액 확인, 상세 블록 쪽순 정렬 확인
- 남은 일: 없음

### FEES-20260906-19 — 감사 대조에 '중요 표시' 단추, 표시 항목은 맨 위 묶음으로 먼저

- 담당: Claude
- 상태: `done` — 2026-09-06 01:21:14 KST
- 수정 범위: `fees/index.html`(항목 오른쪽 「☆ 중요」 단추 → 맨 위 「★ 중요 표시」 묶음(분류 앞, 펼침 상태는 개별 항목 접힘)으로 이동, localStorage `sandle_audit_flagged`·checks.json `flagged:true` 초기값, 넘김과 상호 배타(한쪽을 누르면 다른 표시 해제), 분류 바로가기 맨 앞 「★ 중요 표시 N」, 배지 「· 중요 N」, 필터는 중요 묶음에도 적용; CACHE_V 57), `fees/audit/README.md`, 포털·회의록 앱 v369(FEES v=58), `docs/WORK_STATUS.md`
- 사용자 지시: "넘김 체크 박스가 있듯이.. 내가 특별히 체크해야한다고 느끼는걸 체크할 박스도 필요해. 이건 상단에 따로 먼저 보여줘야 해"
- 검증: 로컬 화면에서 ☆ 중요 클릭 → 맨 위 묶음 1건(분류 목록 첫 자리, 항목은 접힘), 분류에서는 사라짐, 배지 「31건 · 중요 1」, 같은 항목 넘김 클릭 시 중요 해제·넘긴 묶음으로 이동, 넘긴 묶음에서 중요 클릭 시 반대로 이동, 해제 시 원위치, localStorage 두 키 정상, 콘솔 오류 없음
- 남은 일: 없음

### FEES-20260906-18 — 1~7월 의결 대조 갱신(7월 신규 대조 + 1~6월 보강, reviewedThrough 2026-07)

- 담당: Claude
- 상태: `done` — 2026-09-06 01:18:06 KST
- 수정 범위: `fees/decisions.json`(findings 16→33건, decisions 14→21건, reviewedThrough 2026-07, updatedAt 2026-09-06 — 손 편집 형식 유지), `fees/audit/checks.json`(vendor-selection: 승강기 계약 단가≠낙찰 단가 사실 추가, 이행 확인→해당 가능), 포털·회의록 앱 v368(FEES v=57, fees CACHE_V 56), `docs/WORK_STATUS.md`
- 사용자 지시: "1~7월 의결 대조 갱신해줘"
- 7월 신규(11건): 수선유지비 +347만(건별 15건, 예산·관례) / 승강기유지비 파워서플라이 교체 378만(부분 확인 — 사전 의결 없음, 8.26 심의 보고) / 일반관리비·청소비·경비비 하기 휴가비(의결 확인, 6.24 총 400만원과 일치) / 장충금(분전2) 소급 마무리(의결 확인) / 입대의 운영비(예산·관례) / 커뮤니티비용 에어컨 수리 — 누계가 2월 처분액 초과(부분 확인) / 경로당 3분기(예산·관례, 한도 초과는 감사 대조) / 도서구입 지원금(의결 확인)
- 1~6월 보강(6건 신규·6건 수정): **2026-05 승강기유지비 '의결 기록 없음' 신설 — 계약 단가 70,000원/대 vs K-apt 낙찰 61,250원/대(2년 756만원 차이)**; 3월 수선유지비는 산출내역으로 건별 구성이 확인돼 '예산·관례 근거'로; 1월 청소·경비·일반관리비(재계약·예산 의결 확인), 재활용품비용(관례), 3월 장충예치금 이자 전입·법인세(성격상 불요); 5월 자문료·수광선 잡지출에 8.18 잡수입 사용동의 투표(사후) 반영; 임차 운영비에 8.26 형사 책임 의결 반영
- 새 의결 사전: d-2510-guard, d-2511-clean, d-2512-budget, d-2606-vacation, d-2607-misc, d-2608-vote(선관위 공고), d-2608-review(7월분 심의)
- 도구: `scratchpad/update-decisions.pl` — findings/decisions 블록을 같은 형식으로 다시 써서 끼워 넣음(재파싱 검증 포함)
- 검증: JSON 파싱 통과, 로컬 화면 의결 대조 탭 33건 렌더, 카드(기록 없음 2·부분 6·범위 2026-07·사전 21), '대조 전' 안내 사라짐, 콘솔 오류 없음
- 남은 일: 8월분 적재 후 "의결 대조 갱신"; 승강기 계약 단가 차이는 관리사무소에 경위 확인 필요

### FEES-20260906-17 — 감사 대조 항목에 '넘김' 표시 단추, 넘긴 항목은 맨 아래 접힌 묶음으로

- 담당: Claude
- 상태: `done` — 2026-09-06 00:52:31 KST
- 수정 범위: `fees/index.html`(항목 오른쪽 「☐ 넘김」 단추 → 누르면 맨 아래 「넘긴 항목」 details(닫힘)로 이동, 안의 항목도 접힌 채; 표시는 localStorage `sandle_audit_passed`(id 배열)에 저장, checks.json `passed:true`는 처음 값; 상태 단추·집계·분류 바로가기는 남은 항목 기준, 배지에 「· 넘김 N」; 모두 펼치기/접기는 넘긴 묶음을 건드리지 않음(auditToggleAll); 넘긴 묶음 안에 id 목록 표시; CACHE_V 55), `fees/audit/README.md`(넘김·passed 설명), 포털·회의록 앱 v367(FEES v=56), `docs/WORK_STATUS.md`
- 사용자 지시: "옆에 체크 표시하게 둬서.. 패싱해도 되는거는 내가 수동으로 클릭해놓으면 아래에 따라 모아주고 펼치지 않게 모아줘"
- 검증: 로컬 화면에서 넘김 클릭 → 본문 31→30건, 맨 아래 묶음 1건(닫힘, 안 항목 닫힘), localStorage 저장, 배지 「30건 · 넘김 1」, 모두 펼치기 후에도 넘긴 항목은 닫힘 유지, 되돌리기 클릭 시 원위치·localStorage 빈 배열, 콘솔 오류 없음
- 남은 일: 사용자가 여러 기기에서 같은 표시를 원하면 id 목록을 받아 checks.json에 `passed:true`로 굽기

### FEES-20260906-16 — 감사 대조 탭을 분류별로 묶고 항목마다 한 줄 요지 추가

- 담당: Claude
- 상태: `done` — 2026-09-06 00:43:11 KST
- 수정 범위: `fees/audit/checks.json`(항목 31건에 `summary` 한 줄 요지, 상단 `categories` 9개 순서·설명), `fees/index.html`(renderAuditChecks 재작성: 상태 단추(뜻·건수, 누르면 그 상태만 표시) → 분류 바로가기 → 분류 머리글(설명·상태별 건수) 아래 항목, 항목 제목 밑에 요지 한 줄, 본문은 ①지적 유형 ②기준 ③확인된 것 ④판단 ⑤다음 할 일 순서, 상태별 왼쪽 색띠; `.ac-*` 스타일 추가; CACHE_V 54), 포털·회의록 앱 v366(FEES v=55), `docs/WORK_STATUS.md`
- 사용자 지시: "감사 대조에서, 카테고리별로 나눠주고.. 좀 더 이해하기 쉽게 정리 좀 해줘"
- 검증: 로컬 화면에서 31건·분류 9개 머리글·상태 단추 5개 렌더, '위반 확인' 필터 시 2건·2개 분류만 표시, 항목 펼침 본문 ①~⑤ 표시, 콘솔 오류 없음
- 남은 일: 없음(요지 문구는 checks.json `summary`에서 고치면 됨)

### FEES-20260906-15 — 감사 대조 '확인 필요' 14건을 K-apt 공개 자료로 대조

- 담당: Claude
- 상태: `done` — 2026-09-06 00:34:01 KST
- 수정 범위: `fees/audit/checks.json`(14건 facts 보강, 상태 5건 변경: 이행 확인 +2·해당 가능 +3, updatedAt 2026-09-06, sources에 K-apt 추가), 새 파일 `fees/audit/kapt.json`(K-apt에서 옮긴 공개 자료 — 관리비 공개 현황·회계감사 11개년·입찰공고 116건·낙찰 결과 6건·수의계약 135건·유지관리이력 25건·월별 관리비/장충금/잡수입), `fees/audit/README.md`(checks·kapt 절), `fees/index.html`(CACHE_V 53), 포털·회의록 앱 v365(FEES v=54), `docs/WORK_STATUS.md`
- 사용자 지시: "확인 필요 14건 중에 카페에서 확인할 수 있는 건 네가 직접 확인해줘"
- 제약: 네이버 카페(naver.com·cafe.naver.com)는 앱 브라우저·Chrome 확장 모두 정책상 차단되어 열 수 없음. 카페 게시물은 회의록 앱 선거·계약 탭에 이미 옮겨진 범위(2026-08-18 잡수입 사용동의 투표 집계 등)로만 대조. 공동주택관리정보시스템(K-apt, 단지코드 A10027842)은 열려서 이쪽을 주로 썼음.
- 결과: 이행 확인 — 외부 회계감사(2015~2025 모두 적정, 2025년도 2026-08-14 K-apt 공개), 관리비·사업자 선정·계약 공개(관리비 2024.1~2026.7 전부 공개, 입찰·수의계약 결과 공개). 해당 가능 — 잡수입 동의(동의는 8-18 가결이나 자문료·비상대책비는 그 전 집행), 유지관리이력(2021년 이후 등록 끊김, 옥상방수·승강기·커뮤니티센터 공사 미등록), 엘리베이터TV(의결 21,078,000원 ≠ 계약서 20,424,000원 확인). 나머지 9건은 K-apt 범위 밖이라 '확인 필요' 유지하되 확인 불가 사유를 facts에 기록.
- 검증: checks.json·kapt.json JSON 파싱 통과, 로컬 화면에서 31건 렌더·집계(위반 2·해당 13·확인 9·이행 7)·K-apt 출처 문구·엘리베이터TV 항목 새 facts 표시 확인
- 남은 일: 카페 원문 확인이 필요한 9건은 사용자가 카페 게시물(2026-40호 투표 공고문의 사용 항목·금액, 8~9월 결과공고의 감사 보고 안건, 3월 장충금 공개 게시물)을 인쇄본으로 넣어 주면 이어서 대조 가능. 응찰업체 개인정보는 옮기지 않았음.

### FEES-20260906-14 — '감사 대조'를 별도 탭으로 분리하고 열람 비밀번호 잠금

- 담당: Claude
- 상태: `done` — 2026-09-06 00:07:12 KST
- 수정 범위: `fees/index.html`(6번째 탭 '감사 대조 🔒', 탭 안 비밀번호 입력 화면(auditUnlock, 의결 대조와 같은 서버 검증·24시간 기억), 사례 바로가기가 감사 사례 탭으로 이동, CACHE_V 52), 포털 `index.html`·회의록 앱 `index.html`(v364 통일, FEES v=53), `docs/WORK_STATUS.md`
- 사용자 지시: "감사 사례 대조도 옆에 탭 따로 만들고 열람 비번 걸어줘"
- 도구: `scratchpad/bump-version.pl NEW_V FEES_KEY FEES_CACHE_V` — 포털 verNo·MINQ·archive 키·회의록 title/appVersionInfo(실제 시각)·FEES 키·fees CACHE_V를 한 번에 올림
- 검증: 문법 통과, 탭 6개 표시, 잠금 화면(입력창) 표시 → 해제 후 31건 렌더, 사례 바로가기로 감사 사례 탭 전환·검색 확인
- 남은 일: '확인 필요' 14건 중 카페에서 확인 가능한 항목 직접 확인(진행 중)

### PORTAL-20260905-13 — 모든 페이지에 '네이버 카페 공개 자료 기준' 문구, 버전 v363으로 통일

- 담당: Claude
- 상태: `done` — 2026-09-06 00:00:00 KST
- 수정 범위: 포털 `index.html`(사이드바 아래 문구, verNo v363·MINQ v=363·archive-v1 키 2곳 v=363·FEES v=52), `fees/index.html`(머리글 문구, CACHE_V 51), `archive-v1/index.html`(제목 아래 문구), 회의록 앱 `D:\minutes\index.html`(title·appVersionInfo v363, 버전 줄 아래 문구)·`CHANGELOG.md`, `docs/WORK_STATUS.md`
- 사용자 지시: "모든 페이지마다 네이버 카페에 공개된 데이터를 기준으로 모아놨다고 적어놔야" — 네 페이지 모두 '원문은 카페에서 확인하세요'로 끝나는 한 줄을 넣음
- 버전: 관리비 작업(v358~v362)으로 포털 번호만 앞서 있던 것을 이번에 회의록 앱과 같은 v363으로 맞춤(appVersionInfo 시각은 실제 저장 시각 2026.09.05 23:58:13)
- 검증: 로컬에서 포털 사이드바·회의록 앱 버전 줄·Archive 제목 아래·관리비 머리글에 문구 표시, 회의록·관리비 스크립트 문법 통과
- 남은 일: 없음(회의록 저장소도 함께 푸시)

### FEES-20260905-12 — '감사 사례 대조'(우리 단지 점검 항목 31건) 추가

- 담당: Claude
- 상태: `done` — 2026-09-05 23:56:28 KST
- 수정 범위: `fees/audit/checks.json`(신설), `fees/index.html`(감사 사례 탭 상단 '우리 단지 대조' 블록, 관리자 비밀번호 게이트, 사례 바로가기, CACHE_V 50), 포털 `index.html`(v362, FEES v=51), `docs/WORK_STATUS.md`
- 사용자 지시: "의결 대조처럼 감사 사례도 우리 사례를 비추어봤을 때 문제 될만한거 체크". 사례집에서 자주 지적되는 유형 31개를 골라 공개 자료(관리비 명세서 1~7월, 결과공고, 계약서 게시본, 선거 자료, 관리규약)로 대조. 상태: 위반 확인 2(임차 운영경비·임차 선관위 위촉 — LH 확인), 해당 가능 10(이익잉여금 예비비 적립, 잡수입 연 한도(경로당 105만>100만), 장기수선 항목의 수선유지비 집행, 예산안 12월 승인, 입대의·선관위 운영경비 명세서 미기재, 장충금 과소 적립(감사 지적), 긴급 선공사 사후 의결, 선거구 세대수 규약 불일치, 주차 부과금 미시행), 확인 필요 14, 이행 확인 5(결산 시한, 사업자 선정 절차, 회의록 표결 기록, 사용료 잉여금 없음, 부가세 신고)
- 게이트: PLAN 원칙(판단은 비밀번호 뒤)에 따라 의결 대조와 같은 관리자 키(decLocked)로 잠금. 잠긴 상태에서는 건수와 안내만 보임
- 검증: JSON 파싱·항목 필드 검사, 문법 통과, 로컬 화면에서 잠금 안내 → 해제 후 31건 렌더·상태 태그·사례 바로가기(2025-31 → 검색 2건) 확인
- 남은 일: 각 '확인 필요' 항목의 자료 확보(K-apt 조회, 결산서·예산서·장기수선계획서), 사용자 지시 '모든 페이지에 네이버 카페 공개 자료 기준 표기'

### FEES-20260905-11 — 의결 대조 '4월 경비비 스파이크' 항목 해소 처리

- 담당: Claude
- 상태: `done` — 2026-09-05 23:39:13 KST
- 수정 범위: `fees/decisions.json`(상태 '해소' 추가, 4월 경비비 항목 갱신), `fees/index.html`(해소 상태 태그·정렬, CACHE_V 49), 포털 `index.html`(v361, FEES v=50), `docs/WORK_STATUS.md`
- 근거: 사용자가 4월분 고지문 산출내역(24,466,210원, 59B 23,670원)을 확인하고 "문제없는 것 같다"고 결론. 2026-08 적재 사본의 26,466,210원은 게시 뒤 정정된 옛 숫자로 판단(5월 고지문 '전월부과' 칸만 옛 숫자). 이력은 항목의 note와 reviews.reconciliations에 보존
- 남은 일: 1~7월 의결 대조 갱신(나머지 항목), 감사 사례와 우리 관리비 데이터 자동 대조

### FEES-20260904-10 — 경기도 감사 사례집(2018~2025) 적재와 '감사 사례' 탭

- 담당: Claude
- 상태: `done` — 2026-09-05 23:30:00 KST
- 수정 범위: `fees/audit/`(신설: index.json, cases-2018~2025.json, README.md), `fees/index.html`(5번째 탭 '감사 사례', CACHE_V 48), 포털 `index.html`(v360, FEES v=49), `docs/WORK_STATUS.md`
- 사용자 지시: "경기도 감사 사례집은 다른 탭에 추가를 하면 될거 같아서 따로 병행 부탁해". 원본 8권(1,495쪽)은 `Downloads`에 있음. 한글이 텍스트로 추출되지 않아 pdftoppm 150dpi → Windows 내장 OCR(ko)로 전 쪽을 읽고(11분), 규칙 기반으로 사례를 분리(감사기관 줄 → 앞 줄이 제목, 목차와 대조 보정). 스크립트는 스크래치 `winocr-dir.ps1`·`audit-run.sh`·`audit-parse.pl`·`audit-build.pl` (fees/audit/README.md에 절차 기록)
- 결과: 765건(목차 기준 789건의 97%). 지적 내용 미분리 23건은 화면에서 원문 전체를 보도록 안내. 표준 분류 10개, 관리비 항목 태그 11개(잡수입·장기수선충당금·수선유지·입찰·운영경비·예산결산·정보공개·공동체·보험직인·관리규약선거·관리비 부과)
- 화면: 탭을 열 때만 자료를 읽음(2.2MB). 연도·분류·태그 선택과 검색(제목·지적 내용·법규), 150건씩 더 보기, 사례마다 인용 법규·관련 규정·PDF 쪽·OCR 원문 전체
- 검증: 문법 통과, 로컬 화면에서 탭 열림·765건·필터·검색 확인
- 한계·남은 일: OCR 오타(특히 2021), 놓친 24건, 질의회신·판례 장 미적재. 우리 관리비 데이터와의 자동 대조(예: 잡수입 처리 방식과 사례 비교)는 다음 묶음

### FEES-20260904-09 — 관리비 2026년 1월분 원문 전체 재적재 (1~7월 재적재 완료)

- 담당: Claude
- 상태: `done` — 2026-09-04 20:23:13 KST
- 수정 범위: `fees/detail-2026.json`, `fees/data-2026.json`, `fees/data.json`, `fees/reviews.json`, `fees/README.md`, `fees/tools/check-fees.ps1`(0원 섹션·usage-total suppress 처리), `docs/WORK_STATUS.md`
- 변경: 1월분 원문 5~15쪽을 옮김(섹션 19개, 선관위운영비 0원 포함). 게시일 2026-02-25, 납부기한 02-28. 이로써 2026년 1~7월 전 달의 항목별 산출내역·관리외 수익·예금 잔액이 detail-2026.json / data-2026.json에 들어감
- 1월 원문 불일치: 난방비 발생내역의 공동 소계(4,595,700)가 공동 난방비 4,129,250에 바우처할인 466,450을 더한 값(2~4월은 뺀 값) — reviews.reconciliations `2026-01-heating-voucher-sign`(usage-total suppress). 특이 표기 4건은 `2026-01-source-oddities`
- 검증: check-fees 1~7월 전부 통과(경고는 모두 reviews.json에 사유 있는 원문 불일치). 로컬 화면에서 1~7월 모두 산출내역 블록 표시, 월별 흐름 '관리외 수익 · 주차수입' 7개월 연속
- 남은 일: (1) 1~7월 의결 대조 갱신(decisions.json, 4월 경비비 사본 차이 재검토 포함) (2) 경기도 감사 사례집 2018~2025 정리(Downloads에 8권) (3) 인계문서의 자잘한 정리 항목

### FEES-20260904-08 — 관리비 2026년 2월분 원문 전체 재적재

- 담당: Claude
- 상태: `done` — 2026-09-04 16:13:38 KST
- 수정 범위: `fees/detail-2026.json`, `fees/data-2026.json`, `fees/data.json`, `fees/reviews.json`, `fees/README.md`, `docs/WORK_STATUS.md`
- 변경: 2월분 원문 5~15쪽을 옮김(섹션 19개 — 분전2 계열 없음). 게시일 2026-03-24, 납부기한 03-31. 소독비는 구 계약(2025.03.01~2026.02.28, 490,000원) 마지막 달. 관리외 수익 2월은 입주자기여수익 전부 0, 이익잉여금 처분(커뮤니티 4,808,320·잡수입 9,283,741)이 2월 발생으로 잡힘
- 원문 특이 표기 4건은 reviews.reconciliations `2026-02-source-oddities`
- 검증: check-fees 1월·2월·3월 통과(2월 경고 1건은 일반관리비 인쇄 단가, 3월 관리외 수익 전월잔액이 2월 당월잔액과 연결)
- 남은 일: 1월 재적재 → 2~7월 의결 대조(4월 경비비 사본 차이 재검토 포함) → 감사 사례집

### FEES-20260904-07 — 관리비 2026년 3월분 원문 전체 재적재

- 담당: Claude
- 상태: `done` — 2026-09-04 16:07:09 KST
- 수정 범위: `fees/detail-2026.json`, `fees/data-2026.json`, `fees/data.json`, `fees/reviews.json`, `fees/README.md`, `docs/WORK_STATUS.md`
- 변경: 3월분 원문 5~15쪽을 옮김(섹션 21개 — 3월에만 있는 7-2 위탁관리수수료(분전2) 8개월 소급 150,336원 포함). 게시일 2026-04-24, 납부기한 04-30. 조기분양 423세대 면적 45,649.04㎡·31세대 3,385.95㎡를 allocationScopes에 채움
- 3월 특이: 승강기유지비 4,805,190원(유지관리 3,168,000 + 2023년 지적사항 보수 12/12회 1,637,190 분양 전액), 장충금(분전2) 7세대만 2024.08~2025.03 소급 281,300원, 관리외 수익 표는 3월이 첫 달(전월잔액 대부분 0 — 회계연도 시작), 예금 15쪽에 신한 장충금 정기예금 만기해지→하나은행 예치 안내문(계좌번호 제외하고 memo에 보존). 원문 특이 표기 5건은 reviews.reconciliations `2026-03-source-oddities`
- 검증: check-fees 2월·3월·4월 통과(3월 경고 없음, 4월 관리외 수익 전월잔액이 3월 당월잔액과 연결)
- 남은 일: 2→1월 재적재 → 3~7월 의결 대조(4월 경비비 사본 차이 재검토 포함) → 감사 사례집

### FEES-20260904-06 — 관리비 2026년 4월분 원문 전체 재적재 + 4월 부과총괄 정정(경비비 사본 차이)

- 담당: Claude
- 상태: `done` — 2026-09-04 15:57:17 KST
- 수정 범위: `fees/detail-2026.json`, `fees/data-2026.json`(4월 산출내역·관리외 수익·예금 + 부과총괄 정정), `fees/data.json`, `fees/reviews.json`, `fees/README.md`, `fees/tools/check-fees.ps1`(reconciliations의 suppress로 전월 연결 경고 처리), `docs/WORK_STATUS.md`
- **발견(중요)**: 4월 경비비가 사본에 따라 다름. 2026-08 적재 사본(sha bbe28e)은 26,466,210원, 2026-09-04 내려받은 현재 사본(sha b6875f)은 24,466,210원 — 정확히 200만 원 차이. 현재 사본은 산출내역·합계까지 내부 일치. 그런데 5월 원문의 '전월부과'는 26,464,190원(8월 사본과 같음). 4월 고지문이 게시 뒤 정정된 것으로 보이며 실제 부과액은 원문만으로 확정 불가. 데이터는 각 달 원문대로(4월=현재 사본, 5월 전월=5월 원문), 사유는 reviews.reconciliations `2026-04-security-2m-copy-difference`. **decisions.json의 '4월 경비비 +200만 스파이크' 항목은 의결 대조 묶음에서 다시 봐야 함**
- 4월 원문에 있는 위탁관리수수료(분전2) 0원 행(전월 150,340) 추가 → 기존 reconciliation `2026-04-previous-billed-gap`는 해소로 갱신. 4월 월합계·공용관리 합계도 현재 사본 원문값으로 정정, 출처 항목에 이전 사본 정보(previousSourceFile) 보존
- 4월 특이: 승강기유지비 업체가 ㈜현대개발공사(계약 2024.04.26~2026.04.25, 3,168,000원) — 5월부터 ㈜한성엘리베이터. 청소·경비비에 설날 격려금 3/3회 포함. 수선유지비 28건
- 검증: check-fees 3월·4월·5월 통과(경고는 원문 단가 불일치와 위 경비비 연결 1건). 로컬 화면 4월 블록 확인
- 남은 일: 3→2→1월 재적재 → 4~7월 의결 대조(경비비 항목 재검토 포함) → 감사 사례집

### FEES-20260904-05 — 관리비 2026년 5월분 원문 전체 재적재

- 담당: Claude
- 상태: `done` — 2026-09-04 15:46:24 KST
- 수정 범위: `fees/detail-2026.json`, `fees/data-2026.json`, `fees/data.json`, `fees/reviews.json`, `fees/README.md`, `docs/WORK_STATUS.md`
- 변경: 5월분 원문 5~15쪽을 6·7월과 같은 구조로 옮김(20개 섹션, 관리외 수익 18행, 예금 14계좌). 게시일 2026-06-23, 납부기한 06-30. 5월은 세대난방 사용이 있어 발생내역에 세대·어린이집 난방 사용량이 있고, 화재보험에 재난배상책임보험(DB손해보험, 12/12회) 행이 하나 더 있음
- 원문 내부 불일치: 일반관리비 350.84 vs 350.81, 수선유지비 112.63/92.80 vs 112.59/92.65 — reviews.reconciliations
- 검증: check-fees 5월(전월 4월)·6월(전월 5월) 통과, 6월 관리외 수익 전월잔액이 5월 당월잔액과 연결됨을 확인. 로컬 화면 5월 블록 확인
- 도구: 월 단위 끼워넣기를 `scratchpad/splice-month.pl MM NEXT SHA접두` 로 통일(세션 스크래치. 저장소에는 두지 않음 — 조각 파일이 스크래치에만 있음)
- 남은 일: 4→3→2→1월 재적재 → 5~7월 의결 대조 → 감사 사례집

### FEES-20260904-04 — 관리비 2026년 6월분 원문 전체 재적재

- 담당: Claude
- 상태: `done` — 2026-09-04 15:38:26 KST
- 수정 범위: `fees/detail-2026.json`(6월 20개 섹션 추가, 음식물 1,142세대 범위 추가), `fees/data-2026.json`(6월 관리외 수익·예금 잔액 표 추가, 6월 출처 상태 full-document-verified), `fees/data.json`, `fees/reviews.json`(원문 단가 불일치 2건), `fees/README.md`, `fees/tools/check-fees.ps1`(관리비 증감 항등식 수정, 산출내역 없는 달 처리), `docs/WORK_STATUS.md`
- 변경: 6월분 원문 5~15쪽을 7월과 같은 구조로 옮김. 기존 6월 부과총괄·관리외 비용은 원문과 대조해 그대로 둠. 6월 게시일 2026-07-24, 납부기한 07-31
- 원문 내부 불일치: 일반관리비 단가 350.55 vs 350.50, 수선유지비 98.9/76.75 vs 98.86/76.63 — reviews.reconciliations 기록
- 검증: check-fees 6월(전월 5월)·7월(전월 6월) 전부 통과. 7월 관리외 수익 전월잔액이 6월 당월잔액과 연결됨을 스크립트가 확인. 로컬 화면에서 6월 블록 표시·월별 흐름 "관리외 수익 · 주차수입" 6→7월 비교 확인
- 남은 일: 5월부터 거꾸로 1~5월 재적재 → 6·7월 의결 대조 → 감사 사례집

### FEES-20260904-03 — 월별 흐름 항목에 관리외 수익 추가

- 담당: Claude
- 상태: `done` — 2026-09-04 15:28:22 KST
- 수정 범위: `fees/index.html`(CACHE_V 47), 포털 `index.html`(v359, FEES v=48), `docs/WORK_STATUS.md`
- 사용자 지적: "관리외비용 · 소주제 식 표시가 알아보기 쉬운데 관리외수입은 그 표시가 없어 불편" — 월별 흐름 탭 항목 선택에 관리외 비용만 있었음
- 변경: 항목 선택에 "관리외 수익 · 항목" 18개 추가(코드 `inc:이름`), 월별 값은 당월발생액, 원문 비고 표시. 검증: 문법 통과, 옵션 63개 중 수익 18개, "관리외 수익 · 주차수입" 선택 시 2026-07 8,791,450원과 비고 표시
- 남은 일: 1~6월은 관리외 수익 표가 아직 없어 전월 비교가 "자료 없음" — 재적재하면 채워짐

### FEES-20260904-02 — 관리비 화면에 원문 5~15쪽 표 표시(관리외 수익·예금 잔액·항목별 산출내역)

- 담당: Claude
- 상태: `done` — 2026-09-04 02:30:18 KST
- 수정 범위: `fees/index.html`(CACHE_V 45→46), 포털 `index.html`(verNo v357→v358, FEES 캐시 키 v=46→47; MINQ·archive-v1 키는 회의록·Archive 변경이 없어 357 유지), `docs/WORK_STATUS.md`
- 사용자 지적: "관리외수익은 없어" — 데이터에는 넣었지만 화면에 없던 것. 이번 묶음에서 표시
- 변경: 전체 상세내역 탭에 (1) 원문 14쪽 관리외 수익(묶음별 소계·합계) (2) 15쪽 예금 잔액 현황(계좌번호 제외) (3) 표지의 산출기간·납부기한 (4) 5~13쪽 항목별 산출내역 20개 섹션을 접이식 블록으로 추가. 표 종류(allocation·breakdown·split·composition·usage·elevatorByBuilding·insurance·parking)별 렌더러. detail-YYYY.json은 data.json의 detailFile로 읽고, 없는 달은 "아직 옮기지 않음" 안내 블록만 표시. 검색창이 새 블록의 항목명·비고·내역까지 걸러냄
- 실수·교훈: loadData 한 줄짜리 코드 중간에 `//` 주석을 넣어 뒤쪽이 통째로 주석 처리돼 SyntaxError — 한 줄 코드에는 `/* */`만 쓸 것. 브라우저에서 `new Function(스크립트 전체)`로 문법 재확인
- 검증: 로컬 서버(scratchpad serve-site.ps1, 8931)에서 7월 열어 콘솔 오류 없음, 블록 31개 제목 확인, 수선유지비 블록 표 3개(내역 34행·부과 7행×2), 검색 "스프링클러"로 해당 블록만 열림, 6월 선택 시 안내 블록 표시
- 남은 일: 7월 의결 대조 → 1~6월 재적재(6월부터) → 감사 사례집

### FEES-20260904-01 — 관리비 2026년 7월분 원문 전체 적재(항목별 산출내역 포함)

- 담당: Claude
- 상태: `done` — 2026-09-04 02:18:51 KST
- 수정 범위: `fees/data-2026.json`, `fees/detail-2026.json`(신설), `fees/data.json`, `fees/reviews.json`, `fees/README.md`, `fees/tools/check-fees.ps1`(신설), `docs/WORK_STATUS.md`
- 사용자 지시: "관리비내역서는 실제 내용이 엄청 많은데, 축약되거나 누락된거 다시 꼼꼼하게 적재 및 보기 편하게 정리." 원본 PDF(2026년 1~7월, 네이버카페 인쇄본)는 `Downloads`에 있음
- 변경: 7월분 원문 4~15쪽 전체를 옮김. 부과총괄 28행·그룹합계 5행은 data-2026.json, 항목별 산출내역 20개 섹션(계약업체·계약기간·산출근거·면적별 부과·수선 건별 31행·동별 승강기 전기료 37행 등)은 새 파일 detail-2026.json, 관리외 수익(신규 표)·관리외 비용·예금 잔액(신규 표)은 supplementalTables. 6월 출처에 PDF 파일명·SHA-256 보강
- 원문 내부 불일치 2건은 reviews.json reconciliations에 기록(수선유지비 인쇄 단가 127.65/97.95 vs 나눗셈 127.62/97.85, 음식물 면제세대 29 vs 12+16=28)
- 검증: 6개 JSON 파싱, 부과총괄 행합계=당월부과액·그룹합계·행별 항등식·6월 연결, 관리외 수익/비용 잔액 연속성·6월 연결, 예금 합계, 산출내역 20섹션의 표별 합계·세대수×단가·부과차액·부과총괄 대조, 섹션 금액 합=당월부과액 — `fees/tools/check-fees.ps1` 전부 통과(경고 2건은 위 원문 불일치)
- 화면: index.html은 아직 손대지 않음(새 표 종류는 무시되고 7월 부과총괄·관리외 비용만 표시됨). 다음 묶음에서 산출내역·관리외 수익·예금잔액 표시와 CACHE_V 갱신
- 남은 일: (1) 7월 의결 대조(decisions.json reviewedThrough 2026-06→07) (2) 화면에 산출내역 표시 (3) 1~6월 산출내역·관리외 수익·예금잔액을 6월부터 거꾸로 월 단위 적재 (4) 경기도 감사 사례집 2018~2025 정리(파일은 Downloads에 있음)

### MINUTES-20260903-12 — 계약·기준문서 열람 비밀번호 잠금

- 담당: GPT
- 상태: `done` — 2026-09-03 17:23:59 KST 잠금 해제
- 수정 범위: minutes `assets/js/app/notices.js`, `index.html`, `CHANGELOG.md`; portal `index.html`, `docs/WORK_STATUS.md`
- 사용자 결정: 계약·기준문서도 기존 열람용 비밀번호로 잠금
- 변경: 계약 탭과 포털 메뉴에 🔒 표시, 열람용 또는 수정용 비밀번호의 서버 검증을 통과하기 전에는 계약 화면과 `contracts.json`을 앱에서 불러오지 않음
- 보존: 관리규약·선거/선관위 공개 유지, 계약 데이터·검색·카드 UI·기존 해시 유지
- 보안 한계: `contracts.json`은 공개 GitHub Pages의 정적 파일이므로 직접 주소 접근까지 막는 보안 저장은 아님. 완전 비공개가 필요하면 별도 비공개 저장소로 이전 필요
- 검증: notices.js 및 전체 인라인 스크립트 문법, 잠금 분기 순서, 잠금 전 loadContracts 미호출, 전체 캐시 키 v340, 포털 iframe v340·포털 v345, `git diff --check` 확인
- 배포: 이 기록과 함께 minutes v340·portal v345로 반영
- 남은 일: 없음

### PORTAL-20260903-11 — 네비게이션 선택 색상 통일

- 담당: GPT
- 상태: `done` — 2026-09-03 11:24:35 KST 잠금 해제
- 수정 범위: 포털 `index.html`, `docs/WORK_STATUS.md`만
- 사용자 결정: 대분류별 초록·파랑 의미색을 없애고 모든 메뉴를 같은 중립색으로 표시하며, 현재 선택된 항목만 포털 기본 노란색으로 강조
- 변경: PC 왼쪽 메뉴·전 화면 상단 대/중/소분류·모바일 하단 메뉴의 선택 색상 규칙을 하나로 통일
- 보존: 메뉴 구조·이동 동작·본문·데이터·기존 해시를 변경하지 않음
- 검증: 인라인 스크립트 문법, 초록·파랑 전용 클래스 및 변수 제거, 포털 v344 표기, `git diff --check` 확인
- 배포: 이 기록과 함께 포털 v344로 반영
- 남은 일: 없음

### PORTAL-20260903-10 — 전 화면 계층 탐색 및 모바일 대분류 바로가기

- 담당: GPT
- 상태: `done` — 2026-09-03 11:12:54 KST 잠금 해제
- 수정 범위: 포털 `index.html`, `README.md`, `docs/WORK_STATUS.md`만
- 변경: 모바일 하단의 5개 대분류를 누르면 서랍을 여는 대신 해당 분류의 첫 번째 실제 화면으로 바로 이동
- 상단 탐색: 모든 화면에 대분류 선택 줄과 현재 대분류의 중분류 선택 줄을 표시하고, `회의 관리` 화면에서만 안건·발언 / 회의 설정 / 동대표 명단 소분류 줄을 추가 표시
- 현재 위치: 선택된 대·중·소분류 버튼에 활성 상태와 `aria-current`를 적용
- 보존: 기존 본문·데이터·본문 내부 탭·검색·Archive 데이터·기존 메뉴 ID와 해시를 변경하지 않음
- 검증: 인라인 스크립트 문법, 대분류별 첫 화면 매핑, 회의 관리 3단계 생성, 기존 해시 목록, `git diff --check` 확인
- 배포: 이 기록과 함께 포털 v343으로 반영
- 남은 일: 없음

### PORTAL-20260903-09 — 모바일 대분류 네비게이션 통일

- 담당: GPT
- 상태: `done` — 2026-09-03 11:05:35 KST 잠금 해제
- 사용자 확인: v341은 서랍 안만 재분류되고 모바일 하단 바로가기와 상단 표시가 이전 구조 그대로여서 개편 결과가 보이지 않았음
- 수정 범위: 포털 `index.html`, `README.md`, `docs/WORK_STATUS.md`만
- 변경: 모바일 하단을 회의 / 검색·아카이브 / 기준·문서 / 점검·관리 / 소식·정보로 교체하고, 누르면 해당 대분류 위치로 서랍을 열도록 연결
- 상단 표시: 현재 메뉴명만 표시하던 것을 `대분류 › 현재 메뉴` 경로로 변경
- 보존: 본문 화면·데이터·내부 탭·검색·Archive·기존 해시를 변경하지 않음
- 검증: 공개 v342에서 하단 5개 대분류 문구, 상단 `기준 · 문서 › 선거 · 선관위`, PC 좌측 5개 대분류를 확인; 인라인 스크립트 문법과 `git diff --check` 통과
- 배포 커밋: `9f7911a103a277425fbd4538f449534fe19f35f1`
- 남은 일: 없음

### PORTAL-20260903-08 — 회의·검색 영역 네비게이션 분리

- 담당: GPT
- 상태: `done` — 2026-09-03 10:40:39 KST 잠금 해제
- 수정 범위: 포털 `index.html`, `README.md`, `docs/WORK_STATUS.md`만
- 변경: 회의에서 Archive 시험판·주제별 보기를 빼 `검색 · 아카이브`로 이동하고, 회의 관리 3개 메뉴는 중간 제목과 들여쓰기로 계층만 표시
- 준비 자리: `통합검색 (준비 중)`을 비활성 메뉴로 표시하며 새 화면·검색 기능·해시는 만들지 않음
- 보존: 기존 본문·데이터·내부 탭 UI·검색 기능·Archive 데이터·기존 메뉴 ID와 해시를 변경하지 않음
- 검증 완료: 인라인 스크립트 문법, 5개 대분류 순서, 기존 해시 ID, 준비 항목 비활성화, `git diff --check`
- 공개 확인: v341, 5개 대분류 순서, 회의 관리 계층, 비활성 통합검색 자리 모두 배포본에서 확인
- 배포 커밋: 포털 `52925de149719426ba28f052465d9915787e5cd7`, README `5dcbcef5dad17ad563d9816065e43f7b36481d57`
- 남은 일: 없음. 통합검색 기능과 모바일 신규 UI는 이번 작업 범위 밖으로 유지

### PORTAL-20260903-07 — 좌측 메뉴 목적별 재분류

- 담당: GPT
- 상태: `done` — 2026-09-03 10:18:43 KST 잠금 해제
- 수정 범위: 포털 `index.html`, `README.md`, `docs/WORK_STATUS.md`만
- 변경: 회의 / 기준 · 문서 / 점검 · 관리 / 소식 · 정보의 4그룹으로 좌측 메뉴를 재분류
- 연결: 기존 `noticeView`를 그대로 재사용하면서 관리규약·계약·선거·공고·절차 점검의 기존 내부 탭을 직접 선택
- 보존: 기존 본문·데이터·카드·탭 UI·회의 세부 메뉴·기존 해시 ID는 변경하지 않음
- 검증 완료: 인라인 스크립트 문법, 필수 메뉴·하위 탭 매핑, 기존 해시 ID, `git diff --check`; 공개 v340 데스크톱에서 5개 메뉴를 차례로 클릭해 왼쪽 활성 항목·본문 내부 탭·해시가 일치함을 확인
- 모바일 확인: 기존 860px 반응형 서랍·세로 스크롤·클릭 후 닫기 로직은 변경하지 않았고, 새 메뉴명은 기존 최장 항목보다 짧아 폭 조건에 영향 없음
- 배포 커밋: 포털 `2fa77c07cbc145d64aa4e2baa3656992a495d47b`, README `1d16592abe10a56628a31f31c393a25ab525c112`
- 남은 일: 없음. 회의록 세부 메뉴 접기·재구성은 사용자 지시대로 별도 작업으로 보류

### MINUTES-20260903-06 — 절차 점검 14건 자동 복구

- 담당: GPT
- 상태: `done` — 2026-09-03 01:43:21 KST 잠금 해제
- 증상: 절차 점검이 14건에서 5건으로 줄고 ② 묶음이 표시되지 않음
- 원인: 클라우드 `checks_v1` 응답 실패로 정적 `investigations.json` 5건만 렌더링됨
- 조치: 클라우드 우선, 실패·4초 지연 시 `system-backup.json`의 `checks_v1` 9건을 자동 사용
- 표시 결과: ① 7건 · ② 5건 · ③ 2건, 전체 14건 복구
- 버전: minutes·portal 통합 v339

### PORTAL-20260903-05 — 포털 빈 화면 긴급 복구

- 담당: GPT
- 상태: `done` — 2026-09-03 01:33:04 KST 잠금 해제
- 원인: 포털 배포 시 `index.html`의 앞 260줄만 전송되어, 메뉴와 첫 화면을 만드는 마지막 스크립트가 누락됨
- 조치: 393줄 전체 파일을 다시 배포하고 포털 버전을 v338로 갱신
- 보존 범위: minutes v136 절차 점검 구조와 데이터는 변경하지 않음
- 검증: 전체 HTML 닫힘 태그·인라인 스크립트 문법·공개 화면의 메뉴 및 iframe 생성 여부 확인

### MINUTES-20260903-04 — 계약·기준문서형 절차 점검 재구성

- 담당: GPT
- 상태: `done` — 2026-09-03 01:21:52 KST 잠금 해제
- 사용자 방향: 계약·기준문서처럼 닫힌 목록에서도 핵심이 보이고, 1차로 펼치면 요약, 더 펼치면 사실·규약·자료가 종류별로 나뉘는 계층 사용
- 작업 범위: v135의 전체 펼침 사건 보드를 계약·기준문서와 같은 점진적 공개 구조로 교체
- 보존 범위: 점검 데이터·상태·문제 묶음·관련 기록·잠금 방식은 변경하지 않음
- 표시 결과: 닫힌 카드에 상태·제목·핵심 한 줄, 1차 펼침에 요약·확인할 것·다음 조치, 2차 펼침에 확인된 사실·적용 기준·확인자료·관련 기록을 각각 배치. 위반·미충족 확인 항목은 맨 위 「★ 먼저 볼 점검」에 별도 집계
- 검증: `notices.js` 문법 검사, 실제 조사 5건+규약대조 9건 모의 로드로 닫힌 카드 14개·핵심 줄 14개·분류별 상세·중임 카드 노출 확인, 캐시 키 대조, `git diff --check` 통과
- minutes 커밋: `90bbd41791d391bf10f93c33ce3f9240f76926c9`

### MINUTES-20260903-03 — 절차 점검 읽기 화면 리뉴얼

- 담당: GPT
- 상태: `done` — 2026-09-03 01:10:07 KST 잠금 해제
- 작업 범위: 절차 점검의 3중 접기 구조를 1단계로 줄이고, 상태·핵심 판단·확인할 것·다음 조치를 먼저 읽을 수 있는 사건 보드형 화면으로 개편
- 보존 범위: 점검 데이터·상태·근거·관련 기록·비밀번호 잠금은 변경하지 않음
- 표시 결과: 문제 묶음과 카드 본문은 항상 표시, 문제 흐름은 번호 단계, 긴 사실·규약·증빙·관련 기록만 「근거 자료 펼쳐보기」로 접음. 모바일은 흐름 세로화·상태 필터 가로 스크롤
- 검증: `notices.js` 문법 검사, 실제 조사 5건+규약대조 9건을 모의 로드하여 묶음 3개·카드 14개·근거 접기 14개·핵심 구역 렌더 확인, 캐시 키 대조, `git diff --check` 통과
- minutes 커밋: `80a2f335ee31241568fd8bd6078fb01c0fa9e9e1`

### MINUTES-20260903-02 — 임차 6기 중임 점검을 잠금 화면으로 이동

- 담당: GPT
- 상태: `done` — 2026-09-03 00:53:00 KST 잠금 해제
- 작업 범위: 공개 `선거·선관위`의 중임 제한 대상 표시를 제거하고, 비밀번호가 필요한 `절차 점검`의 기존 `c_term_limit` 항목으로 통합
- 주의: 공개 임대세대 분포 자체는 유지하되 대상자·참고 최소 찬성표는 공개 데이터에서 제거
- 표시 결과: `절차 점검 🔒`의 「기수를 가로지르는 반복 패턴」 안에 「임차 6기 중임 제한 대상 — 반드시 확인할 것」 카드로 표시
- 검증: `notices.js` 문법 검사, `elections.json` 파싱, 공개 렌더러·공개 JSON에서 점검 블록 제거, 버전·캐시 키 대조, `git diff --check` 통과
- minutes 커밋: `9ed9b52024c8331d60905346429b13da1d4ef838`

### MINUTES-20260903-01 — 임차 6기 중임 예외 찬성요건 점검 표시

- 담당: GPT
- 상태: `done` — 2026-09-03 00:38:21 KST 잠금 해제
- 작업 범위: `SandleAPT/minutes`의 선거·선관위 화면에서 임대세대 분포와 임차 6기 중임 제한 대상자의 찬성요건을 연결해 표시
- 변경 파일: minutes `elections.json`, `assets/js/app/notices.js`, `index.html`, `docs/DATA.md`, `CHANGELOG.md`; 포털 `index.html`, `docs/WORK_STATUS.md`
- 기준: 임대주택 관리규약(2020.04.18) 제16조제4항. 2회 공고 무후보·비중임 후보 부재를 전제로 해당 선거구 전체 임차인 2분의 1 이상 찬성 필요
- 주의: 2026.08.19 임대세대 분포는 2025.12.24 선거 뒤 자료이므로 최소 찬성표는 참고값으로만 표시하고, 확정 판단은 선거 당시 선거인명부와 찬성표로 대조
- 표시 결과: 진세택(제2선거구·203동) 현재 분포 참고 16표 이상, 원영해(제5선거구·210동) 14표 이상, 강명순(제9선거구·216동) 14표 이상. 모두 `선거 당시 수치 확인 필요`로 표시
- 검증: `notices.js` 문법 검사, `elections.json` 파싱·대상 3명·참고 최소 찬성표 계산, `git diff --check` 통과
- minutes 커밋: `d4f6d1373b180582064f6d347a2519d048451489`
- 남은 일: 관리주체 또는 선관위에서 2025.12.24 선거 당시 선거인명부와 대상자별 찬성표를 받으면 실제 충족 여부 갱신
- 다음 작업자가 할 일: 당시 원본 수치를 확보하기 전에는 참고 최소 찬성표를 확정 수치로 바꾸거나 당선 무효·규약 위반으로 단정하지 않는다.

### MINUTES-20260901-01 — 입대의 데이터 대기 9건 — `done` (잠금 해제)

- 담당: Claude
- 상태: `done` — 2026-09-01 16:50 KST 잠금 해제
- 결과: 입대의 게시판 1~9페이지 전수 이관 완료. 회의록 클라우드 236건(2016.05~2026.08), 공고 보관함 56건.
- 함께 처리: 주제 흐름 요약 38종 전면 갱신(stale 0), 동대표 임기 회차 계산 버그 수정(minutes v99~v101), 입대의 1~3기 좌석 확정.
- 원본 저장소 `SandleAPT/minutes`에서만 작업했고 이 저장소(포털·Archive)에는 iframe 캐시 키 외 변경 없음.
- **다른 작업자는 이제 입대의 데이터를 참조·분류해도 된다.** Archive 3단계 live-data 검증이 쓰는 `/minutes/data-YYYY.json`이 이 작업으로 2016~2019 샤드까지 늘어났다(아래 위험 항목 참조).

### ARCHIVE-20260901-01 — Sandle Archive v1

- 담당: **Claude** (2026-09-01 17:06 KST 사용자 지시로 GPT → Claude 이관)
- 상태: `in_progress` — 4.1·4.2·4.3a(GPT), 4.3b·4.3d·4.3e·4.3g(Claude) 완료. 남은 것: 4.3c·4.3f·4.4·4.5·4.6
- 마스터 계획: `docs/archive-v1/ROADMAP_V1.md`
- 1단계: `done` — 임시 확정
- 2단계: `review` — 직접 테스트 가능, 실사용 중 보완
- 3단계: `done` — 검증·인계 체크포인트 배포 완료
- 완료: `4.1 저장소 역할 분리`, `4.2 SourceReference v1`, `4.3a 공개 발행 경계`
- 현재: `4.3b 실제 입주민·관리자 인증 결정 대기`
- 마지막 검증 완료: 실제 회의 213건 / 안건 1,125건 전체 변환
- 다음: 공개된 4단계 정책 화면 검토 후 인증 방식은 사용자와 결정
- 공개 미리보기: `https://sandleapt.github.io/archive-v1/`
- 3단계 직접 보기: `https://sandleapt.github.io/archive-v1/admin/#meetingImport`
- 4단계 직접 보기: `https://sandleapt.github.io/archive-v1/admin/#storagePolicy`
- 운영 루트 `index.html` 변경: 없음
- `SandleAPT/minutes` 원본 코드/데이터 변경: 없음
- 검색 A/B 최종 선택: **B안 확정**(2026-09-02 사용자 결정 — 주제 이름을 눌러도 같은 화면)
- 현재 진행: `4.3d 브라우저 검증 러너` — 아래 '검증 환경 제약' 참조

#### 검증 환경 제약 (2026-09-01 17:06 KST, Claude 확인)

인계된 검증 명령이 이 작업 환경에서는 **실행 불가**하다.

- 사용자 PC(Windows)에 **Node.js가 설치돼 있지 않다.** `node -v` 실패.
- `archive-v1/tests/*.test.js`는 `require('node:assert/strict')`, `fs`, `path`, `vm`을 쓰는 CommonJS라 브라우저에서 그대로 못 돌린다.
- 따라서 담당이 Claude인 동안에는 기존 명령으로 `done` 판정을 할 수 없다. VALIDATION_POLICY 3항(자동 검증)을 충족하려면 node 없이도 같은 단언을 돌릴 경로가 필요하다.

임시 확인은 마쳤다. 브라우저 콘솔에서 `stage4-visibility` 단언 7개를 수동 재현해 전부 통과(2026-09-01 17:09 KST, `/archive-v1/admin/#storagePolicy`).
다만 수동 재현은 재현성이 없어 검증 기록으로 삼지 않는다.

**대응 방침(4.3d):** 기존 node 테스트 파일은 **수정하지 않는다**(node 없는 환경에서 회귀를 확인할 수 없으므로 건드리는 것 자체가 위험). 대신 케이스를 UMD spec 모듈로 새로 분리하고 브라우저 러너를 추가한다. node가 있는 환경(GPT)에서 기존 테스트를 같은 spec 기반으로 통합하는 것은 별도 소번호로 남긴다.

#### 외부 저장소 (2026-09-01 21:10 KST 확정)

`resident`/`private` 원본 파일은 **사용자 개인 구글 계정의 드라이브**에 둔다. 공개 정적 번들에는 절대 넣지 않는다(`AUTH_V1.md` 5절).

- 용량 제약 없음(5TB 중 약 156GB 사용, 직접 확인).
- 이 계정에서 회의록 GAS와 ⑨ 비공개 자료 GAS가 이미 돌고 있어 관리 지점이 늘지 않는다.
- **계정 주소와 폴더 id는 이 저장소에 적지 않는다.** 이 저장소는 공개돼 있어 검색에 노출된다. 실제 값은 사용자 PC의 비공개 메모(`산들마을-비공개\Archive 외부 저장소 계정.md`)에 있다.

**AI는 로컬 파일을 드라이브에 업로드할 수 없다.** 도구 정책으로 차단된다(2026-09-01 확인). 폴더 생성·구조 확인까지는 되지만 파일 전송은 사용자가 직접 해야 한다. 다음 작업자는 업로드를 대신하겠다고 약속하지 말 것.

아직 미착수: Drive에 파일로 두고 `file_id`만 참조하는 방식(현재 ⑨ 기능은 시트 셀에 dataURL로 넣어 큰 파일에 부적합), 폴더 규칙, Apps Script의 비밀번호 확인 후 전달 경로. 링크 공개 전환은 인증 체계를 무력화하므로 **사용자 승인 없이 하지 않는다.**

### 아직 사용자에게 물어봐야 하는 것

- (없음 — 저장 위치는 2026-09-02 02:10 결정됨. 「사용자 결정 기록」 참조)

### 나중에 할 일 — 회의 레코드를 안건 단위로 쪼개기

사용자 제안(2026-09-02). **지금 하지 않는다.** 설계 근거·제약은 `SandleAPT/minutes` `docs/SCALING.md` §5에 적어 뒀다.

요지: 지금은 안건 태그 하나를 바꾸려 해도 회의 전체(8~12K자)를 다시 저장한다. 이 구조가 2026-09-01 날짜 유실 64건과 2026-09-02 저장 전 형식 차이 확인의 공통 원인이다. 쪼개면 안건 단위 수정이 그 안건만 건드리고 Archive의 Fragment 개념과도 맞는다.

다만 레코드가 224 → 1,400건 이상으로 늘어 GAS 순차 조회가 더 느려지므로 **증분 조회(`action=list&since=`)가 먼저** 필요하고, 회의록 앱·정적 사본·백업·Stage 3 변환이 모두 “회의 하나 = 레코드 하나”를 전제하고 있어 되돌리기 어렵다. 그래서 별도 설계 단계로 다룬다.

## 사용자 결정 기록

되돌리기 어려운 항목은 AI가 임의로 정하지 않고 사용자에게 물어본다(`VALIDATION_POLICY.md` "사용자 확인이 필요한 예외"). **물어봐서 받은 답은 여기에 시간순으로 남긴다.** 대화창에만 있으면 다음 작업자가 같은 것을 다시 묻거나, 근거 없이 다르게 구현하게 된다.

| 시각(KST) | 항목 | 결정 | 반영 위치 |
|---|---|---|---|
| 2026-09-01 19:45 | **4.3b 입주민·관리자 인증 방식** | 별도 회원제를 만들지 않고 **회의록 앱의 열람용/수정용 비밀번호를 그대로 재사용**한다. `resident` = 열람용 이상, `private` = 수정용만. | `docs/archive-v1/AUTH_V1.md` |
| 2026-09-01 16:30 | 입대의 1~3기 명단 보강 범위 | 동호수가 확인되는 사람만 좌석에 넣고, 근거 없는 인물은 추정하지 않는다("추정 가능한 사람만"). 이후 관리사무소 구성현황 문서로 대부분 확정됨. | `SandleAPT/minutes` `scripts/import/roster_fix_2026-09-01.js` |
| 2026-09-01 17:06 | ARCHIVE 담당 이관 | Archive v1 작업 담당을 GPT → Claude로 옮긴다. | 이 문서 활성 작업 |
| 2026-09-02 09:10 | **검색 화면 A/B 최종 선택** | **B안으로 확정.** 근거(사용자): “검색해서 들어가서 보이는 화면이 더 마음에 들어.” 첫 화면에서 주제 이름을 눌러도 같은 화면이 나오게 통일. A안과 주제 상세 화면은 코드에 남겨 둔다(전환 버튼으로 볼 수 있고, `search-b.js`가 빠져도 화면이 비지 않는다). **샘플로는 판단이 어려웠고 실제 자료를 붙인 뒤에야 정할 수 있었다.** | `ROADMAP_V1.md` 1.10, `archive-v1/search-b.js` |
| 2026-09-02 02:10 | **주제 훑어보기에서 고친 값의 저장 위치** | **회의록 앱의 안건 태그(`a.tags`)에 직접 쓴다.** 근거(사용자): “태그는 결국 양쪽 다 쓰는 것”. Archive가 별도 분류 저장소를 두지 않고 회의록 태그를 단일 출처로 삼는다. → 「원본 덮어쓰기」에 해당하지만 사용자가 명시적으로 결정함. **쓰기 구현 전에 안전장치 필요**(아래 인계 참조). | `admin/views/topic-review.js` |
| 2026-09-16 19:10 | **회의록 만장일치 표결 표기** | v415·v416의 「만장일치」 한 칸 표기를 **철회**하고 만장일치여도 참석자 이름을 모두 낸다. 근거(사용자): 출력물에 "직접 사인을 해야한대네". 서명 빈칸 추가 여부는 시안 비교 후 결정 예정. | `SandleAPT/minutes` v418 `assets/js/app/core.js`, CHANGELOG |
| 2026-09-16 19:40 | **표결 서명 빈칸 모양** | 세 시안(1인 1줄 표·2열 표·찬반 옆 빈칸) 중 **찬반 바로 옆 흰 칸**으로. 근거(사용자): 표 시안은 "너무 길어지는데?", "최대 11명이 될테지만 8명일 때 정도로" — 8명 이상일 때 긴 안건이 한 장을 넘는 것은 감수. | `SandleAPT/minutes` v419 `assets/js/app/core.js`·`assets/css/app.css` |
| 2026-09-16 19:50 | **회의록 문서 글씨 크기** | 미리보기·인쇄·DOCX 문서 글씨를 전부 **0.5pt 작게**(본문 11→10.5pt). 근거(사용자): 서명칸으로 길어진 안건을 한 장에 맞추려고, 측정표(8명 넘침 3→0건 예상, 11명은 부족) 보고 결정. | `SandleAPT/minutes` v420 `assets/css/app.css`·`assets/js/app/core.js` |
| 2026-09-16 20:05 | **표결 서명칸 배치·이름 크기** | 한 줄 4명 고정(v422). 이름이 너무 작다는 지적 후 실제 크기 시안 3개 중 **시안 2(이름 10pt · 서명칸 약 13mm)** 선택. | `SandleAPT/minutes` v424 `assets/css/app.css` |
| 2026-09-16 20:15 | **표결 서명 빈칸 제거** | 서명 빈칸을 없애고 **이름 칸 위에 직접 서명**하게 한다. 한 줄 4명·이름 10pt 배치는 유지. v419~v424 서명 빈칸 결정을 대체. | `SandleAPT/minutes` v425 `assets/css/app.css`·`assets/js/app/core.js` |
| 2026-09-16 20:30 | **회의록 문서 글씨 크기(2차)** | 문서 전체를 **0.5pt 더** 작게(본문 11→10.5→10pt). 범위를 물었을 때 "표결 칸만"이 아니라 "회의록 문서 전체"로 답함. | `SandleAPT/minutes` v427 |
| 2026-09-01 23:20 | **`2.4` 분류·관계를 자동 판정으로** | 하나씩 승인받지 말고 **자동으로 정하고, 사용자가 이상하다고 느낀 것만 수동으로 고친다.** 회의 224건·안건 1,125건을 일일이 승인하는 것은 불가능하다. 자동 확정된 항목은 목록에서 꺼내 되돌릴 수 있어야 한다. | `shared/auto-assign.js`, 분류 검토 화면 |
| 2026-09-01 23:20 | **`4.3` 공개 등급 3단계와 연결 노출** | 등급은 **공개 / 내부공개 / 비공개**. 비로그인은 공개만, 열람용은 내부공개까지, 수정용은 전부. **볼 수 없는 등급의 기록과의 연결은 아예 보이지 않아야 한다**(가리기만 하면 제목이 샌다). 발행 자체는 수동으로 막지 않는다 — 통제는 등급으로 한다. | `shared/access-control.js` `filterRelations`/`projectRecord` |
| 2026-09-01 21:10 | **`4.1` resident/private 원본 외부 저장소** | 새 서비스를 만들지 않고 **사용자 개인 구글 계정의 드라이브**를 쓴다. 저장 위치는 `산들마을 보안문서` 아래 하위 폴더. 계정 주소·폴더 id는 개인정보라 **공개 저장소에 적지 않는다**(사용자 로컬 비공개 메모에 기록). | 이 표 + 아래 「외부 저장소」 |

### 아직 사용자에게 물어봐야 하는 것

- resident/private **원본 파일을 어디에 두고 어떻게 내려줄지**(외부 저장소 계정·비용과 연결) — `4.1`·`4.3b` 7절
- 공개 범위를 넓히는 변경 일반
- 운영 루트(`sandleapt.github.io`) 전환 시점 — `7.6`

## 작업 원칙

- 담당 AI가 각 단계의 기능·데이터·호환성을 직접 검증하고 보완한 뒤 사용자 중간 컨펌 없이 다음 단계로 진행한다.
- `done`은 코드가 생긴 시점이 아니라 자동 검증·실제 데이터 검증·인계 기록까지 끝난 뒤 사용한다.
- 사용자가 실제로 눌러볼 수 없는 상태를 `구현 완료`라고 과장하지 않는다.
- 사용자 피드백은 담당 AI가 관련 Roadmap 단계와 영향 범위를 판단해 새 소번호로 반영한다.
- 보안·권한·데이터 모델 변경, 원본 훼손 가능성처럼 되돌리기 어려운 결정만 중간 확인한다.
- 소단계 또는 검증 가능한 기능 묶음마다 `WORK_STATUS`·설계·검증 기록을 갱신하고 체크포인트 커밋을 남긴다.
- 다른 AI에게 이어달라고 할 때는 `docs/CONTINUE_ARCHIVE_PROMPT.md`의 프롬프트를 사용한다.
- 전체 10년치 일괄 변환 금지, 본 이관은 작은 배치로 진행한다.
- 입력은 한 번, 노출은 여러 곳.
- UI 구성과 데이터 구조를 분리한다.

## 현재 체크포인트 — 4.3a 공개 발행 경계

- 공개 포털, minutes, 외부 원본 저장소의 역할을 분리함.
- SourceReference v1과 public projection을 구현함.
- 공개등급 화면, 저장·권한 화면, 발행 대기 화면이 같은 정책 모듈을 사용함.
- resident/private는 화면과 `store.publish()` 양쪽에서 공개 발행을 차단함.
- 정책 모듈이 없을 때도 발행을 막는 fail-closed 방식임.
- 캐시 버전: `20260901-152900`
- 검증 문서: `docs/archive-v1/STAGE4_VALIDATION.md`

## 다음 AI가 바로 할 일

1. 최신 main에서 `AGENTS.md`, `docs/AI_WORKFLOW.md`, 이 문서, Roadmap과 Stage 4 검증 문서를 읽는다.
2. 검증을 다시 실행한다. **환경에 따라 경로가 다르다.**
   - node 있음: 기존 `node archive-v1/tests/*.test.js`
   - node 없음: 브라우저로 `/archive-v1/tests/browser/` 접속 → `전체 검증 실행` (**spec 7종 전부**, 실제 데이터 포함)
3. `4.3b` 인증 방식은 **결정·구현 완료**(비밀번호 재사용). 남은 인증 과제는 `4.3c`(시도 제한·감사 로그)와 resident/private 원본 전달 서버(저장소 결정 필요 — 사용자 확인 항목).
4. 안전한 범위의 다음 후보: `4.4` 로그인 UI·등급별 화면 연결, `4.6a` 데이터 신선도 표시, `4.3f` node 테스트 spec 통합.
5. `MINUTES-20260901-01`은 `done`으로 해제됨 — 입대의 데이터를 참조·분류해도 된다.

```bash
# node가 있는 환경
node archive-v1/tests/stage3-source.test.js
node archive-v1/tests/stage3-adapter.test.js
SANDLE_MINUTES_ROOT=/path/to/minutes node archive-v1/tests/stage3-live-data.test.js
for test in archive-v1/tests/stage4-*.test.js; do node "$test" || exit 1; done
```

```text
# node가 없는 환경 (Stage 4)
https://sandleapt.github.io/archive-v1/tests/browser/  →  [전체 검증 실행]
결과: window.__sandleTestResult = {at, rows, failed}
```

### 주의 — Archive가 보는 데이터는 클라우드보다 뒤처진다 (2026-09-01 실측)

Archive Stage 3은 `/minutes/data-YYYY.json` **정적 샤드**를 읽는다. 이 파일은 minutes 봇이 주기적으로 클라우드에서 다시 만들기 때문에 항상 한 주기 뒤처질 수 있다.

- 2026-09-01 19:20 KST 실측: 클라우드 회의록 **224건** / 정적 샤드 **213건**
- 샤드 생성 시각 `2026-09-01 07:18 KST`, 차이 11건은 그 이후 적재된 입대의 1기(`m_2016_*`·`m_2017_02·04·05·05s`·`m_2018_04`)
- **데이터 손실이 아니라 재발행 지연이다.** 다음 재발행 후 `stage3-live-data`가 224건으로 늘어난 채 통과하는 것이 정상이며, 건수 변화를 회귀로 오판하지 말 것.
- 후속 검토는 `4.6 Archive 데이터 신선도`로 등록됨.

## 이전 체크포인트 참고 — 3.7 검증 보완·인계

사용자 목표는 **현재 만들어진 회의록을 다시 작성하는 것이 아니라 더 보기 편하게 정리하는 것**으로 잡았다.

사용자는 단계마다 직접 확인하는 방식 대신 담당 AI가 스스로 검증·보완하며 진행하고, 나중에 결과를 본 뒤 수정 요청을 하면 관련 단계를 찾아 반영하는 방식으로 변경했다. 긴 작업이 중간에 끊겨도 다른 AI가 이어갈 수 있도록 기능 묶음마다 체크포인트를 먼저 남긴다.

### 이번 체크포인트에서 검증된 것

- fixture source 로드와 연도 캐시
- 회의 → Document / 안건 → Fragment 변환
- 표결, 의결, 후속조치, 분류 검토 Draft 생성
- 실제 공개 회의 213건 / 안건 1,125건 전체 변환
- JSON 파싱 오류 0건
- Fragment ID 중복 0건
- 기존 minutes 원본 변경 없음

### 검증 중 발견해 보완한 것

- 과거 분류명 `미화` → `청소·미화`
- 과거 분류명 `소송` → `하자·소송`
- `저수조·청소`, `기타`는 최신 taxonomy 키워드로 다시 후보 생성
- 자동 보완된 주제는 확정 저장 태그가 아닌 `inferred`로 표시

### 3단계에서 직접 테스트 가능한 것

`관리 도구 → 3. 회의록 → Archive`

- 실제 `/minutes/data-index.json` 및 `/minutes/data-YYYY.json` 읽기
- 연도 선택
- 입주자대표회의 / 임차인대표회의 필터
- 회의명 검색
- 실제 저장된 회의 선택
- 기존 회의 안건과 Archive 변환 결과 비교
- 회의 1건 → `Document`
- 안건별 → `Fragment`
- 논의 내용 / 의결사항 / 후속조치 분리
- 표결 찬성/반대/기권 요약
- 기존 저장 태그 우선 사용
- 태그가 없거나 `기타`인 경우 현재 minutes taxonomy로 주제 후보 표시
- 자동 주제는 확정 사실이 아니라 후보로 표시
- 안건 Fragment를 2.4 분류 검토함으로 전송
- 같은 안건 반복 전송 시 중복 방지

### 원본 보존 원칙

- 기존 minutes 회의 작성 UI 변경 없음
- 기존 cloud 저장 구조 변경 없음
- 기존 회의록 미리보기 / PDF / 1페이지 출력 변경 없음
- Archive는 기존 회의록을 읽기만 하고 검색·주제·타임라인에 맞게 재배치하는 역할
- 회의 작성 화면에 Archive용 필드를 추가해 이중 입력시키지 않음

### 2단계와 연결

- 일반 자료와 회의 안건이 같은 분류 검토함을 사용
- 회의록에서 가져온 항목은 `회의록 변환`으로 표시
- minutes의 현재 Topic taxonomy를 분류 선택지에 함께 사용
- 현재 검토/발행 상태는 브라우저 메모리 프로토타입이며 실제 공개/저장은 하지 않음

### 의도적으로 아직 하지 않은 것

- 실제 Archive 저장소 쓰기
- 회의 저장 직후 서버 측 자동 변환/발행
- 실제 관리자 인증
- resident 인증
- private 자료 전달
- 실제 검색 인덱스에 변환 결과 반영

이 항목들은 4단계 저장소·권한 구조와 연결해서 결정한다.

## 변경 파일

새 파일:
- `archive-v1/admin/stage3/meeting-source.js`
- `archive-v1/admin/stage3/meeting-adapter.js`
- `archive-v1/admin/views/meeting-import.js`
- `archive-v1/assets/admin-stage3.css`
- `archive-v1/progress-3-6.js`
- `docs/archive-v1/MEETING_ADAPTER_V1.md`
- `archive-v1/tests/fixtures/stage3-meetings.json`
- `archive-v1/tests/stage3-source.test.js`
- `archive-v1/tests/stage3-adapter.test.js`
- `archive-v1/tests/stage3-live-data.test.js`
- `archive-v1/progress-3-7.js`
- `docs/archive-v1/VALIDATION_POLICY.md`
- `docs/archive-v1/STAGE3_VALIDATION.md`
- `docs/CONTINUE_ARCHIVE_PROMPT.md`

수정:
- `archive-v1/admin/index.html`
- `archive-v1/admin/app.js`
- `archive-v1/admin/store.js`
- `archive-v1/admin/views/dashboard.js`
- `archive-v1/admin/views/classification.js`
- `archive-v1/admin/views/meeting.js`
- `archive-v1/index.html`
- `docs/archive-v1/ROADMAP_V1.md`
- `AGENTS.md`
- `docs/AI_WORKFLOW.md`

## 3단계 당시 다음 작업 기록 — 완료됨

1. 최신 main에서 이 문서와 `docs/CONTINUE_ARCHIVE_PROMPT.md`를 읽는다.
2. 아래 검증을 다시 실행해 3단계 체크포인트가 유지되는지 확인한다.
3. 3.7 상태가 `done`인지 확인하고, 완료돼 있으면 4.1 저장소 역할 분리 설계부터 시작한다.
4. `MINUTES-20260901-01` 예약 9건은 담당 해제 전까지 수정하지 않는다.

```bash
node archive-v1/tests/stage3-source.test.js
node archive-v1/tests/stage3-adapter.test.js
SANDLE_MINUTES_ROOT=/path/to/minutes node archive-v1/tests/stage3-live-data.test.js
```

## 최근 인계

### 2026-09-02 12:00:00 KST — Claude — 사용자 지정 ①②③ 완료

사용자가 자는 동안 순서대로 진행하라고 지정한 세 가지. 셋 다 끝났고 배포본에서 확인했다.

**① 안건 → 회의록 원문 연결** (`5fb13e0`, minutes `4ffb08c`)
- Archive의 안건 항목에서 「회의록 원문 열기 →」로 실제 회의를 연다. `/minutes/?open=<회의id>`.
- Archive는 회의록을 **복제하지 않고 찾아가게** 한다. 원문은 언제나 회의록 앱이 보여준다.
- 회의 id가 없으면 링크를 만들지 않는다 — 아무 데도 안 가는 링크는 없느니만 못하다.
- 왕복 확인: 주차장 운영규정 검토 → `m_mstb8o7gji6wa` → 제5기 2026년08월 임시 입주자대표회의가 열리고 주소에서 `?open`이 지워진다.

**② 공개 화면 로그인 자리** (`58fbcb9` → `26f7cc1` → `c1c13e9`, 로드맵 4.4a)
- 권한 규칙과 세션 판정은 만들어 놨는데 **비밀번호를 넣을 자리가 없었다.** 그 자리를 만들었다.
- **지금 로그인해도 보이는 자료는 늘지 않는다.** 내부공개·비공개를 내려주는 경로가 아직 없다(4.1). 그 사실을 화면에 그대로 적었다.
- **여기서 사고 2건을 냈다. 둘 다 배포본에 일부러 틀린 비밀번호를 넣어보다가 잡혔다.**
  1. `signIn`은 `{ok, role}`을 돌려주는데 그 값을 참/거짓으로 봤다. 객체는 언제나 참이라 **틀린 비밀번호에도 로그인된 것처럼 그려졌다.** 권한 화면이 실패를 성공처럼 보이는 쪽으로 틀린 것이라 제일 나쁜 종류다. `SandleLogin.역할()`로 떼어내고 `stage4-login` 검사를 붙였다.
  2. 고쳐서 배포했는데 같은 버그가 계속 보였다. `index.html`의 `?v=`를 안 올려 브라우저가 옛 파일을 쓰고 있었다.
- 지침 `docs/AI_WORKFLOW.md` **15절**에 확인 방법을 박아 뒀다. 성공 경로만 보면 이런 결함은 절대 안 잡힌다.

**③ 데이터 기준 시각 표시** (`c13dbb6`, 로드맵 4.6a)
- 화면 위에 "2026년 9월 1일(어제) 저장분까지 반영돼 있어. 오늘 저장한 건 내일 보여."
- 기준은 **사본을 만든 시각이 아니라 마지막으로 저장된 회의록의 `updatedAt` 최댓값**. 사본 만들기는 매일 돌지만 바뀐 게 없으면 파일을 새로 쓰지 않아, `generatedAt`은 "언제 확인했는지"를 말해주지 못한다. 마지막 저장 시각을 쓰면 사본 만들기가 며칠 멈춰도 숫자가 자라지 않아 그 자체로 티가 난다. 3일 넘으면 빨갛게 경고.

**함께 한 것** — 사용자 요청 「제목 옆에 다른 카테고리를 다 붙이거나 선택된 것만 크게」(`bb26b0e`): 주제 39개를 가나다순으로 다 늘어놓고 지금 보는 것만 크게·굵게 표시. 눌러서 바로 갈아탄다. 첫 화면으로 돌아갈 필요 없다.

**검증**: 배포본 브라우저 러너 **16/16 통과**(`stage4-login` 추가).

**다음 사람에게**: 남은 것은 4.3c · 4.3f(node가 없어 막힘) · 4.5 · 4.6b, 그리고 **내부공개·비공개 원본 전달**(사용자가 Drive에 올려야 시작 가능 — AI는 도구 정책상 로컬 파일을 Drive에 올릴 수 없다).

### 2026-09-02 06:40:00 KST — Claude — 「본문으로 짐작」 66건 분류 완료

주제 훑어보기 화면으로 **사용자와 함께** 미분류 안건을 정리했다. 자동 판정이 못 하거나 틀린 것만 골라 사람이 판단한 구간.

- **처리량 66건** — 기타 안건 38건(2026년 8 · 2024~25년 17 · 2016~21년 13) + 제목 있는 안건 28건(명백 17 + 본문 확인 11)
- 화면의 「못 찾음」이 **0**이 되었다.
- **사용자가 정한 기준**: “회의할 때 나눠서 했어야 했는데 하나에 몰아넣은 적이 많다” → **논의된 것은 다 붙인다.** 다만 「나온 것」은 *논의된 것*이지 *키워드가 걸린 것*이 아니다. 그 판별은 자동이 못 하므로 사람이 본문을 읽고 한다. 실제로 한 안건에 태그 8개가 붙은 것도 있다(2026-04-22 찬반투표 9건 목록).
- **왜 이 기준인가**: 목록이 깔끔한 것보다 **나중에 찾을 수 있는 것**이 중요하다. 주차 차단기 교체를 실제로 의결했는데 「주차」로 검색해 안 나오면 그게 더 나쁘다. 못 찾는 것 > 좀 많이 나오는 것.
- **자동이 크게 빗나간 예**(사람이 아니었으면 그대로 굳었을 것): 「208동 철쭉 고사목」→인사·노무, 「주민운동시설 철봉 설치」→주차, 「화해권고 결정문 이의신청」→LH·관리이관, 「종무식 실시」→경비·보안, 「청소용역 재계약 미흡」→도서관.
- **저장 전 두 가지를 코드로 막았다**: ① 분류표에 없는 이름(오타로 유령 태그가 생김) ② 계획 건수와 대상 건수 불일치(**한 칸씩 밀려 엉뚱한 안건에 붙는다** — 눈으로는 못 잡는다)

**겪은 것 — Apps Script 과부하**: 17건 저장이 231초 걸리고 2건이 실패했다(`<!DOCTYPE ...` HTML 오류 페이지 반환). 잠시 쉬었다 다시 누르니 7초에 끝났다. **실패한 것만 지역 저장에 남는 설계 덕분에 재시도가 그대로 됐다.** 진행 표시가 한동안 갱신되지 않아 멈춘 것처럼 보이는 문제는 남아 있다(실제로는 진행 중).

### 2026-09-02 05:20:00 KST — Claude — 관계 대상 찾기 + 관계 자동화 보류 결정

사용자 질문("관계 검토는 어려우니 자동으로 맡기고 싶은데 나중에 문제 생길까")에서 시작. 배포본 **14/14 통과**.

- **왜 관계는 태그와 다른가**: 태그가 틀리면 항목이 엉뚱한 주제에 있는 정도지만, **관계는 사실 주장**이다. “A는 B의 후속”이 틀리면 없던 인과를 만들어낸다. 화면에 그려져 있으면 그럴듯해 보여 알아채기도 어렵다. 이 기록은 절차 점검·민원에 쓰이므로 **틀린 연결을 근거로 뭔가를 주장하게 되는 것**이 진짜 위험이다.
- **`shared/reference-resolver.js` 신설.** 관계의 대상이 「공고 제2022-128호」라는 **글자**였다(실제 기록이 아님). 원칙은 찾는 것이 아니라 **모르면 만들지 않는 것**: 확정(딱 하나) / 후보(여럿 — 사람이 고름) / 없음(만들지 않음). 공고 번호는 발행 주체를 떼고 연도-번호로 대조, 연·월 의결은 같은 회의체로 좁히되 그 달에 정기·임시가 다 있으면 후보로만, 차수는 기수를 모르면 확정 안 함, 자기 자신은 가리키지 않음.
- **실측(안건 1,212건): 자동으로 이어지는 것 0건.**
  - 원문이 무언가를 가리키는 안건 **4건**뿐 (0.3%)
  - 그 4건이 가리키는 「공고 제2022-128호」가 **보관함에 없음**(보관함 56건은 대부분 선거·선관위 공고)
  - **재료가 없어서 자동화할 대상이 없는 것**이지 규칙이 부실한 것이 아니다. 이 모듈이 없었으면 닿지 않는 링크 4개가 생겼을 것이다.
- **결론(사용자와 합의)**: 관계 자동화는 **보류**. 대신 하자소송 8년 연쇄처럼 **사용자가 이미 아는 중요한 흐름 몇 개를 손으로 잇는다.** 1,212건을 다 잇는 것은 목표가 아니다. 관리사무소 일반 공고가 보관함에 쌓이면 재개한다.
- 커밋: `2293b56`

**다음**: 사용자가 「본문으로 짐작」 61건 분류 검토 중.

### 2026-09-02 04:40:00 KST — Claude — setTags 부분 수정 도입 체크포인트

사용자와 상의해 **레코드 분리 대신 서버 쪽 부분 수정**을 택했다. 배포본 **13/13 통과**, 실제 저장 확인.

- **GAS 백엔드 v3** — `setTags` 추가, 웹앱 **배포 버전 5**(배포 ID·URL 그대로). 사본 `SandleAPT/minutes` `scripts/gas/main-backend.gs` 동시 갱신.
- 서버가 시트의 **json 열과 updatedAt만** 쓰고 `date`·`name`은 읽지도 쓰지도 않는다. **2026-09-01의 날짜 유실(64건)이 구조적으로 불가능해졌다.**
- 왕복 3회(읽기·저장·재조회) → **1회**. 실측: 회의 3건·안건 4건 저장에 **13초**(회의당 약 4.3초). 종전 방식은 회의당 약 8초.
- 클라이언트는 `setTags`가 있으면 그 길, 없으면 **옛 길(레코드 전체 저장)로 되돌아간다.** 서버 배포가 되돌려져도 화면이 계속 동작한다. spec에 두 경로를 모두 넣었다.
- 실측 검증: 틀린 키·키 없음 → `admin_required`, 없는 회의 → `not found`, 정상 저장 후 **날짜·이름 그대로·태그 외 내용 완전 동일**, 되돌리면 json이 문자 단위로 원래와 일치.
- 화면 확인: 저장 후 「이미 정해둠」 250 → 254로 즉시 반영.
- 커밋: `8a8ba6c`(GAS v3·사본), `38cfb24`(클라이언트 전환)

**함정 기록**: 배포 직후 1분쯤은 옛 버전이 응답한다(첫 시험에서 `unauthorized`가 나와 갸웃했으나 전파 지연이었다). 그리고 배포는 반드시 **「배포 관리 → 연필 → 새 버전」** — 「새 배포」를 누르면 새 URL이 생겨 앱이 옛 서버를 계속 본다.

### 2026-09-02 03:50:00 KST — Claude — 2.4g 회의록에 태그 저장 체크포인트

사용자 요청("2.4g 저장 버튼 붙여줘"). 배포본 **13/13 통과**, 실제 클라우드 저장까지 확인.

- `shared/tag-writer.js` 신설. 2026-09-02 03:10에 3건으로 직접 확인한 절차를 그대로 코드로 옮겼다. **네트워크를 주입받게** 만들어 실제 저장 없이 흐름 전체를 검증한다.
- 모듈에 박아 둔 규칙: ① `date`를 반드시 실어 보내고 없으면 **저장하지 않는다**(9/1에 이 자리에서 회의 64건의 date가 지워졌다) ② 재조회 검증은 문자열이 아니라 **파싱한 내용**으로 대조(원본은 콜론 뒤 공백이 있어 문자열 비교하면 멀쩡한 저장도 실패로 잡힌다) ③ 태그 말고 달라진 곳이 있으면 저장 전에 멈춘다 ④ 빈 태그로 덮어쓰지 않는다 ⑤ 회의 하나가 실패해도 나머지는 계속하고 **성공한 것만** 지역 저장에서 지운다.
- 실제 확인: 「전체세대 주민등록등본 취합 검토」(헬스장 → **선거·임원**) 저장 성공. 클라우드에서 태그·날짜·안건 수 12건 모두 정상.
- **눌러 보고 고친 것 둘** — 이 둘은 spec으로는 안 잡히는 종류였다.
  1. 저장 뒤 화면을 다시 읽으니 **옛 값이 돌아왔다.** 이 화면은 `/minutes/data-YYYY.json` 정적 사본을 읽는데 그 파일은 하루 한 번 다시 만들어진다(`4.6` 신선도). 저장한 값을 화면 자료에 그대로 반영하도록 바꿨다. 사본은 다음 재발행 때 따라온다.
  2. 저장이 멈춘 줄 알고 파고들었더니 Apps Script 읽기 한 번이 24초 걸리고 있었다. **다만 이 24초는 평상시 값이 아니다** — 그날 종일 GAS를 두들긴 직후의 값이었고, 잠잠할 때 다시 재니 **평균 2.3초**(1.8~2.7초, 5회)였다. 회의당 왕복 세 번이므로 **평상시 약 8초/회의**로 본다. 진행 표시에 경과 시간을 넣었다.
- 커밋: `03ed5c0`(모듈·버튼·spec), `b8a8684`(저장 후 반영·진행 표시)

**후속**: 여기서 지적한 「레코드 전체를 다시 쓰는 구조」는 2026-09-02 04:40 체크포인트에서 `setTags` 부분 수정으로 해결했다.

### 2026-09-02 02:20:00 KST — Claude — 주제 훑어보기: 회의록 태그 반영 체크포인트

사용자 결정(“회의록에 직접 쓰고 그걸 활용해서 쓰는 게 맞지 않아? 결국 태그는 양쪽 다 쓰는 거니”)에 따라 **회의록 태그를 단일 출처로 삼기로** 했다. 쓰기를 붙이기 전에 읽기 쪽 결함 세 가지를 먼저 잡았다. 배포본 **12/12 통과**.

- **① 이미 붙은 수동 태그 250건을 무시하고 있었다.** 사람이 정해둔 값을 화면이 자동 판정으로 덮어 보여줬다. 그 상태로 저장을 붙였다면 250건이 자동 판정으로 되돌아갔을 것이다. 우선순위를 회의록 앱과 맞췄다: 방금 고침 > 회의록 수동 태그 > 자동 판정.
- **② 태그는 여러 개인데 화면은 하나만 고르게 돼 있었다.** 실제로 「관리규약·잡수입·예산·전기·설비」처럼 셋이 붙은 안건이 있다. 저장했다면 나머지를 지웠을 것이다. 칩으로 빼고 드롭다운으로 더하는 방식으로 바꿨고, 모두 없앨 수는 없게 막았다.
- **③ 옛 태그 이름이 그대로 떴다**(`소송`·`미화`). v98에서 `하자·소송`·`청소·미화`로 통합한 것들이다. 회의록 앱의 `TopicTaxonomy.resolveStored`를 그대로 써서 푼다 — 이름 변환 + `기타`·`저수조·청소` 같은 포괄 태그의 자동 보강까지 같은 규칙이 된다.
- 화면 확인: 칩 합계가 1,212와 정확히 맞고(못 찾음 1 · 본문으로 짐작 65 · 여러 주제 325 · 안건명 판정 571 · 이미 정해둠 250), 옛 이름은 0건.
- 커밋: `036916c`(수동 태그·다중 태그), `ee55819`(칩 누락), `a22128d`(resolveStored)

**다음: 회의록에 실제로 쓰기.** 아직 안 붙였다. 붙이기 전에 갖춰야 할 것 —
1. **수정용 비밀번호**가 필요하다(회의록 클라우드 저장).
2. **저장 단위는 회의 레코드 하나**다. 안건 태그만 바꾸려면 그 회의의 json 전체를 다시 저장해야 하므로, 읽은 뒤 다른 필드를 건드리지 않았는지 대조해야 한다.
3. **`date`를 반드시 실어 보낼 것** — 2026-09-01 사고와 같은 자리다(`minutes/docs/DATA.md`).
4. 재조회 검증에 `json`과 `date`를 함께 대조한다.
5. 한 번에 다 쓰지 말고 몇 건 먼저 쓰고 회의록 앱에서 눈으로 확인한 뒤 나머지를 진행한다.

### 2026-09-02 01:40:10 KST — Claude — 2.4 주제 훑어보기 화면 체크포인트

사용자 요청("그 검토 화면 만들어줘"). 배포본 **12/12 통과**, 실제 화면에서 동작 확인.

- **승인 게이트가 아니다.** 분류는 기록당 한 번만 하면 되는 일이라, 한 건씩 막고 승인받는 대신 실제 안건 **1,212건을 전부 펼쳐 놓고** 이상한 것만 고치는 화면으로 만들었다.
- **확인이 급한 것부터 위로**: 못 찾음(16) → 본문으로 짐작(80) → 여러 주제(402) → 안건명으로 판정(714). 사람이 고친 것은 맨 위로 온다.
- 상태·주제·검색으로 거르고, 주제를 바로 바꾼다. 200건씩 끊어 보여주고 「더 보기」로 늘린다.
- **화면을 열자마자 오분류가 드러났다**: 「전체세대 주민등록등본 취합 검토」→ 헬스장, 「입주민 찬반투표 진행 건」→ 주차. 전부 ‘본문으로 짐작’ 묶음에 있다. 이 묶음을 맨 위로 올린 판단이 맞았다.
- 새 파일: `shared/topic-review-model.js`(줄 만들기·정렬·거르기 — spec 대상), `admin/views/topic-review.js`(화면), `assets/admin-topic-review.css`, `tests/specs/stage4-topic-review.spec.js`
- 자료는 `/minutes/data-YYYY.json` 정적 사본에서 읽는다(같은 origin, 읽기 전용).
- 커밋: `994c50b`

**미결(사용자 확인 필요)**: 고친 주제를 **어디에 저장할 것인가.** 지금은 이 브라우저의 `localStorage`에만 남는다. 회의록 앱은 안건별 수동 태그(`a.tags`)를 이미 지원하므로 그쪽에 쓰는 것이 자연스럽지만, **Archive에서 회의록 원본에 쓰는 것은 「원본 덮어쓰기」에 해당**해 사용자 결정 없이 하지 않는다.

### 2026-09-02 01:05:20 KST — Claude — 자동 판정 실측·보정 체크포인트

앞 체크포인트의 남은 과제(“실제 1,125건에 돌려 애매 비율 확인”)를 실행했다. 배포본 **11/11 통과**.

- **실측(실제 안건 1,212건)**: 제목과 본문을 함께 채점하는 방식은 **61.2%(742건)가 사람에게** 넘어와 자동화가 무의미했다. 원인은 본문에 논의 내용이 통째로 들어 있어 제목을 덮은 것. 실제로 「잡수입 보고의 건」이 경비·보안으로, 「주차장 운영규정(안)」이 장기수선으로 분류됐다.
- **회의록 앱의 규칙을 그대로 채택**: `archive-topics.js`의 `autoTags`는 **제목을 먼저 보고 걸리면 본문을 아예 보지 않는다.** 사용자가 v98에서 1,125건을 검토한 결과가 그 규칙 위에 쌓여 있으므로 Archive가 다른 규칙을 쓰면 두 앱이 같은 안건에 다른 주제를 붙인다. 대표 주제 선택 순서(분류표 순서)까지 맞췄고 spec으로 고정했다.
- **결과**: 제목 판정 **92.1%**(1,116건, 그중 402건은 여러 주제에 해당 — 정상), 본문만 6.6%(80건), 못 찾음 1.3%(16건). **사람이 볼 것 7.9%(96건).**
- **사용자 지적 “제목이랑 내용이 안 맞는 경우도 있다”**: 자동 대조를 두 방식으로 시도했으나 **키워드 대조로는 잡히지 않는다**고 판단했다. ‘본문이 제목에 없는 주제를 언급’은 41.7%, ‘제목 주제가 본문에 안 나옴’은 44.4%가 걸리는데 표본을 보면 대부분 오탐이다(예산 안건 본문에 주차·경비가 나오는 것은 정상, 의결문이 짧으면 제목 단어가 본문에 다시 안 나오는 것도 정상). **불일치 탐지는 자동화하지 않는다.**
- 검증이 잡은 것 2건: ① `relate()`가 삭제된 `textOf`를 부르고 있었다 ② **러너의 비격리 경로에 캐시 무효화가 없어** 배포된 새 모듈을 두고 캐시된 옛 파일로 검증하고 있었다(이미 고친 오류가 계속 실패로 나옴). 검증이 옛 파일을 보면 통과도 실패도 믿을 수 없으므로 러너를 고쳤다.
- 커밋: `45c3dd0`(제목 우선), `d4d9f60`(textOf 수정), `242de2b`(러너 캐시)

**다음**: 분류는 기록당 한 번만 하면 되는 일이라(사용자 지적) 정확도를 택할 여지가 있다. 승인 게이트 대신 **제목·본문·붙은 주제를 한눈에 훑어보고 고치는 검토 화면**이 다음 후보다.

### 2026-09-01 23:35:40 KST — Claude — 2.4 자동 판정 + 연결 유출 차단 체크포인트

사용자 검토(`4.4`)가 시작되어 나온 피드백을 반영한 묶음이다. 배포본에서 **11/11 통과**.

- **관계 문구**: “관계종류가 이해 안 된다 — 영어라서가 아니라 무슨 역할인지 몰라서”. 번역이 아니라 화면의 목적을 설명하는 문제였다. 하자소송 8년 연쇄를 예시로 넣고, 고른 값의 뜻과 저장 결과를 미리 보여준다. `shared/relation-labels.js`
- **`verified`/`inferred` 구분**을 ‘확인 작업을 실제로 했는가’로 명문화. “아마 맞을 것 같다”는 inferred다. inferred는 화면에서 붉게 표시한다.
- **자동 판정**(`shared/auto-assign.js`): 회의록 앱의 38종 분류표를 재사용한다. 첫 일치로 끝내지 않고 모든 주제를 채점해, **1·2등이 맞붙으면 사람에게 넘긴다.** 자동으로 넘어간 것은 아무도 다시 보지 않으므로 이 선별이 핵심이다.
- **관계 자동 생성 결함 수정**: 이전 구현은 문서 종류만 보고 `target`에 ‘근거 회의·결정 확인 필요’ 같은 안내문을 넣은 관계를 만들었다. 공고가 들어올 때마다 가리키는 대상 없는 항목이 쌓이고 매번 ‘연결 없이 진행’을 눌러야 했다. 할 일 메모를 관계인 척 저장한 셈이라 폐지하고, **원문이 실제로 가리킬 때만** 만든다.
- **연결 유출 차단**: `filterRelations`/`projectRecord` 신설. 볼 수 없는 상대와의 연결은 흔적 없이 없앤다. 등급만 가리면 무엇이 감춰져 있는지가 제목째 새어 나간다.
- 검증이 잡은 것: 이번엔 **spec의 기대값이 틀렸다**(조회 함수 누락 시 관리자는 비공개를 볼 수 있으므로 그대로 보이는 게 맞다). 코드가 아니라 단언을 고쳤다.
- 커밋: `7ab26c3`(관계 문구), `5000bce`(배지·미리보기), `486d26b`(자동 판정·유출 차단), `b9028b0`(spec 정정)

남은 것: 자동 판정을 **실제 회의록 1,125건에 돌려** 애매 판정 비율이 실제로 쓸 만한지 확인해야 한다. 지금은 표본으로만 검증했다.

### 2026-09-01 20:48:15 KST — Claude — 4.3b 인증·접근 판정 체크포인트

- 사용자가 인증 방식을 결정함(회의록 비밀번호 재사용). 결정 내용은 「사용자 결정 기록」 표와 `docs/archive-v1/AUTH_V1.md`에 남김.
- 세션 모듈(`shared/auth-session.js`)과 판정 모듈(`shared/access-control.js`)을 분리해 구현. 판정 규칙은 한 곳에만 둠.
- 검증 spec 2종 추가, 배포본에서 **9/9 통과**(Stage 3 3종 + Stage 4 6종, 실제 데이터 213회의/1,125안건).
- **검증이 결함을 잡음**: `currentRole()`이 캐시된 role을 무기한 믿어, 비밀번호를 회수해도 그 브라우저가 24시간 통과하는 상태였음. 재확인 주기 5분을 도입해 회수 반영을 최대 5분으로 줄임.
- `stage4-auth-session`은 인증 키를 조작하므로(같은 origin이라 회의록 로그인까지 영향) 원래 값을 백업·복구하도록 만들고, 실행 후 상태가 보존되는 것을 확인함.
- 새 파일: `archive-v1/shared/auth-session.js`, `access-control.js`, `tests/specs/stage4-access-control.spec.js`, `stage4-auth-session.spec.js`, `docs/archive-v1/AUTH_V1.md`
- 수정: `archive-v1/tests/browser/index.html`, `docs/AI_WORKFLOW.md`(13절 결정 기록 규칙), `ROADMAP_V1.md`, `STAGE4_VALIDATION.md`, 이 문서
- 운영 루트·minutes 원본·공개 범위 변경 없음. 정적 번들에는 여전히 `public`만 들어간다.
- 커밋: `70a1deb`(설계·결정 기록), `cf78d5d`(구현·spec), `b9ddf42`(캐시 결함 수정)

### 2026-09-01 19:20:05 KST — Claude — 4.3g 실제 데이터 전량 검증 체크포인트

- `stage3-live-data` spec을 브라우저로 이식해 **7/7 통과**(회의 213건 · Fragment 1,125건 · 안건수 불일치 0 · ID 중복 0).
- 건수를 고정하지 않고 구조 불변조건만 검사하도록 바꿈. 회의록이 계속 늘어나기 때문.
- **발견: Archive가 읽는 정적 샤드가 클라우드보다 뒤처진다.** 클라우드 224건 / 정적 샤드 213건이며 차이 11건은 전부 07:18 KST 이후 적재된 입대의 1기 회의록이다. 손실이 아니라 봇 재발행 지연 — 다음 재발행 후 224건으로 늘어난 채 통과하는 것이 정상이다. 후속 검토를 `4.6`으로 등록함.
- 러너 보완 2건: 격리 iframe의 경로 해석(`ctx.origin` 제공), 격리 로드 캐시 무효화(옛 spec 재사용으로 수정이 반영되지 않던 문제).
- 새 파일: `archive-v1/tests/specs/stage3-live-data.spec.js`
- 수정: `archive-v1/tests/browser/runner.js`, `index.html`, `docs/archive-v1/ROADMAP_V1.md`, `STAGE4_VALIDATION.md`, `docs/WORK_STATUS.md`
- 운영 루트·minutes 원본·기존 node 테스트 변경 없음. 공개 범위 변경 없음.
- 커밋: `94b26d4`(spec), `096c18a`(경로 해석), `9a06ea2`(캐시 무효화), 문서는 이 인계와 함께 반영.

### 2026-09-01 18:22:40 KST — Claude — 4.3e Stage 3 spec 이식 체크포인트

- `stage3-source`, `stage3-adapter` spec을 추가해 브라우저 러너에서 **6/6 통과**(실패 0).
- 러너에 **iframe 격리 실행**과 **setup 단계**를 추가함. spec이 fetch 스텁·모듈 내부 캐시·전역 스텁을 건드려도 서로 오염되지 않는다.
- 격리 필요성을 실증함: 격리를 끄고 같은 spec을 두 번 돌리면 2회차가 `r.text is not a function`으로 실패한다.
- **사고 있었음** — 러너 페이지 캐시 버전을 PowerShell로 바꾸다 한글이 전부 깨진 채 커밋·푸시됨(`4badffe`). `git checkout`으로 복구 후 편집 도구로 다시 수정해 `459240f`로 정상화함. 재발 방지 규칙을 `docs/AI_WORKFLOW.md` 12절에 추가함.
- 새 파일: `archive-v1/tests/specs/stage3-source.spec.js`, `stage3-adapter.spec.js`
- 수정: `archive-v1/tests/browser/runner.js`, `archive-v1/tests/browser/index.html`, `docs/AI_WORKFLOW.md`, `docs/archive-v1/ROADMAP_V1.md`, `docs/archive-v1/STAGE4_VALIDATION.md`
- 운영 루트·minutes 원본·기존 node 테스트 변경 없음. 공개 범위 변경 없음.
- 남은 위험: `stage3-live-data` 미이식(4.3g), 케이스 이중 관리(4.3f).
- 커밋: `4badffe`(spec 추가, 인코딩 손상), `459240f`(복구·등록), 문서는 이 인계와 함께 반영.

### 2026-09-01 17:34:20 KST — Claude — 4.3d 브라우저 검증 러너 체크포인트

- 사용자 지시로 ARCHIVE-20260901-01 담당이 GPT → Claude로 넘어옴. `MINUTES-20260901-01` 예약 9건은 완료 처리하고 잠금 해제함.
- **인계된 검증 명령이 이 환경에서 실행 불가**임을 확인함: 사용자 PC에 Node.js 없음. 이 상태로는 자동 검증 없이 `done` 판정을 할 수 없어 먼저 검증 경로를 만듦.
- 케이스를 UMD spec 모듈로 분리하고 브라우저 러너를 추가함. 기능·스타일·테스트·문서를 각각 다른 파일로 나눔.
- **기존 node 테스트 파일은 수정하지 않음.** node로 회귀 확인이 불가능한 환경에서 건드리면 위험하다고 판단함.
- 검증: 실제 배포본 `/archive-v1/tests/browser/`에서 Stage 4 spec 4종 전부 통과(4/4, 실패 0).
- 러너 신뢰성도 별도 확인함 — 정책을 일부러 되돌려 회귀를 만들었을 때 실패로 잡히고, 원복 후 다시 통과함.
- 새 파일: `archive-v1/tests/specs/assert.js`, `stage4-source-reference.spec.js`, `stage4-visibility.spec.js`, `stage4-publish-guard.spec.js`, `stage4-admin-integration.spec.js`, `archive-v1/tests/browser/runner.js`, `archive-v1/tests/browser/index.html`, `archive-v1/assets/test-runner.css`
- 수정: `docs/archive-v1/ROADMAP_V1.md`, `docs/archive-v1/STAGE4_VALIDATION.md`, `docs/WORK_STATUS.md`
- 운영 루트·minutes 원본·기존 node 테스트 변경 없음. 공개 범위 변경 없음.
- 남은 위험: Stage 3 spec 미이식(4.3e), 케이스가 spec과 node 테스트 두 곳에 존재(4.3f).
- 체크포인트 커밋: `6374951`(러너), 문서 커밋은 이 인계와 함께 반영.

### 2026-09-01 15:32:08 KST — GPT — 4.3a 공개 projection·발행 차단 체크포인트

- 별도 `stage4/` 정책 모듈과 별도 Stage 4 화면·스타일·테스트 파일로 나눠 구현함.
- 공개 포털·minutes·외부 원본 저장소의 역할을 관리 화면에서 확인할 수 있게 함.
- public 자료는 허용 필드 projection을 만들고 resident/private는 공개 발행을 차단함.
- 발행 화면뿐 아니라 store에서도 같은 정책을 강제하고 모듈 누락 시 fail-closed 처리함.
- 공개 Archive 진행판을 4.3으로 갱신하고 캐시 버전을 `20260901-152900`으로 올림.
- 자동 검증: Stage 3 회귀 213회의/1,125안건, Stage 4 테스트 4개, 전체 JS 문법, diff 검사 통과.
- 헤드리스 Chromium 부재로 브라우저 클릭 자동화는 실행하지 못했으며 이 제한을 `STAGE4_VALIDATION.md`에 기록함.
- 기존 운영 루트, minutes 원본, Claude 예약 9건 변경 없음.
- 실제 resident/admin 인증은 사용자 결정이 필요하므로 4.3b로 남김.
- 구현·원격 반영 커밋: `6bb6e633900e8d6217fcc4a20bd0b8a86b7aa223`
- 원격 반영 완료: `2026-09-01 15:32:08 KST`

### 2026-09-01 15:20:28 KST — GPT — 4.1~4.2 저장소·원본 참조 체크포인트

- 운영 루트 변경 없이 Archive 전용 저장·권한 구조 작업을 시작함.
- GitHub 포털, minutes 원본, 외부 원본 저장소의 역할을 분리해 문서화함.
- provider에 종속되지 않는 `SourceReference v1`을 구현함.
- 공개 번들은 허용 필드만 새로 만드는 projection 방식으로 구현함.
- resident/private 자료와 외부 `file_id`가 공개 번들에 들어가지 않도록 기본 정책을 구현함.
- visibility 누락·오류는 public이 아닌 `private`로 처리함.
- 자동검증: `stage4-source-reference`, `stage4-visibility` 통과.
- 새 파일: `archive-v1/admin/stage4/source-reference.js`, `visibility-policy.js`, Stage 4 테스트 2개, `STORAGE_AND_ACCESS_V1.md`.
- 기존 운영 루트, minutes 원본, Claude 예약 9건 변경 없음.
- 다음: 4.3 정책을 관리자 공개등급·발행 흐름에 연결.

### 2026-09-01 14:37:11 KST — GPT — 3단계 자율 검증 체크포인트

- 단계별 사용자 승인 대기 대신 담당 AI 자율 검증·보완 후 진행하는 규칙으로 전환함.
- 긴 작업 중단에 대비해 기능 묶음마다 중간 체크포인트를 남기는 규칙을 추가함.
- 다른 AI용 이어하기 프롬프트를 `docs/CONTINUE_ARCHIVE_PROMPT.md`에 추가함.
- 실제 회의 213건, 안건 1,125건 전체 변환을 검증함.
- 과거 분류명과 `기타` 정규화 문제를 보완함.
- 자동 검증 fixture와 3개 검증 스크립트를 별도 파일로 추가함.
- 기존 minutes 원본, 운영 루트, Claude 예약 9건은 수정하지 않음.
- 코드·규칙 체크포인트 커밋: `bba7a5d40f53eab88833184cbf0b9d0f6e2f66d6`
- UI·진행상태 체크포인트는 이 인계 직후 main에 반영함.
- 3단계 완료 시각: `2026-09-01 15:15:51 KST`
- 다음: 4.1 저장소 역할 분리 설계.

### 2026-09-01 14:22:30 KST — GPT — 3.1~3.5 프로토타입 구현 / 3.6 사용자 검토 대기

- 사용자가 3단계 전체 진행을 승인함.
- 기존 minutes를 수정하지 않고 read-only adapter 방식으로 연결함.
- 실제 연도별 회의 데이터를 선택해서 Document/Fragment 변환 결과를 볼 수 있게 함.
- 기존 태그와 자동 주제 후보를 구분하고, 의결·후속조치·표결을 구조화함.
- 변환된 안건을 기존 관리자 분류 검토 흐름으로 보낼 수 있게 연결함.
- 기존 1페이지 회의록 출력은 minutes에 그대로 남김.
- 공개 Archive의 진행상황도 3.6 검토로 변경함.
- Claude 예약 9건과 운영 루트는 수정하지 않음.
- 관련 커밋: `0ef9e97ef93393a37183b2a67b16a283e2c63fc5`, `0becb5e588f44acc359df93a3e4a289b644b442f`, `b2497833d1862840f3de670e4d9324b25b9af1bf`, `cb5e7df13c9079fe874006738bb0c10ab058fec4`, `f09752dd729a3e336def4555f38e30e731b043f4`, `909eaea85b947d2544d5825a4f17943e88ebad53`, `552de47e850c75fa52ec410b8a03207c020a4fda`, `ec509bbac713d3af56b3a7506cb855d9f2cde628`, `cffb298ef32d83da9f0bb6b2399f926ee1385a90`, `96d1f387ae38a0f0ed9da068b9fdc6b45606472f`, `863c6f240401844404df0164cfc0495817e4bdc0`, `e34b096fdd90816d9d3526033406e4c7666ac9ef`, `d7b34327b99474f6f4cd6b80ca0a16c633fcfa40`, `e8e574590c11837aafc3ef82a460db25d80552e5`, `ab59c804c4ab2591748465217f8b60ef10cbe8c6`.

### 2026-09-01 14:02:45 KST — GPT — 2단계 테스트 가능 상태 보강

- 2.2 / 2.3 / 2.4를 번호별로 직접 테스트할 수 있게 보강함.
- 2단계는 실제 사용 중 추가 수정할 수 있도록 `review` 상태로 유지함.

## 기록 규칙

작업 종료 시 현재 번호, 완료 번호, 다음 번호, 변경 파일, 주의사항, 완료 시각 `YYYY-MM-DD HH:mm:ss KST`, 관련 커밋을 남긴다.

## 공개 업로드 준비 — 2026-10-11 00:33:19 KST

- 사용자 승인: 운영 프로젝트 정보를 제외한 새 회의 등록·자동 백업 코드와 문서를 두 공개 GitHub 저장소의 작업 브랜치에 업로드.
- 공개 문서의 운영 Apps Script 프로젝트 식별자는 제거하고 배포 정보는 저장소 밖 로컬 전용 파일에 보관한다. 이전 로컬 커밋을 공개 업로드의 부모로 사용하지 않는다.
- 검증된 구현은 유지한다. 운영 서버를 배포하기 전에는 main 병합·Pages 반영을 하지 않는다.
- 서버 접근 확인: Safari에서 프로젝트를 열었지만 Apple Events JavaScript 허용이 꺼져 자동 편집·배포는 미실행. 서버 원본 및 배포 버전 변경 없음.
- 다음: 작업 브랜치 업로드 확인, 서버 접근 연결 후 writer/publication 진본 대조·배포, 합성 회의 검증, main/Pages 반영.

- 공개 업로드 완료: 2026-10-11 00:34:44 KST. 정리된 작업 브랜치 codex/writer-backup-public, 구현 커밋 6f22b28, 초안 PR https://github.com/SandleAPT/sandleapt.github.io/pull/3. main 병합·서버 배포·실회의 변경 없음. 다음: Safari의 Apple Events JavaScript 허용 후 운영 GAS 원본 대조·적용·배포·합성 회의 검증.

## Server deployment verified - 2026-10-11 00:50:13 KST

- Main and secondary existing web apps now use version 10. Original server files matched the baseline; only writer.gs and publication.gs changed. URLs, Code.gs, credentials and Script Properties were preserved.
- Live server sheet smoke test passed: create, idempotent retry, agenda add/edit/remove, four administrator-readable snapshots, writer history access denied, unpublished meeting hidden, template unchanged, and Korea calendar dates preserved. The synthetic meeting was removed; test snapshots remain.
- The first diagnostic compared a Sheets Date with a date string and failed; comparing the same Korea calendar day passed. Product code was unchanged. The editor-only diagnostic was restored and never deployed.
- Deployed HTTP authorCreate without credentials returns writer_required, confirming the new route. Browser create/save click round-trip is still unverified.
- The reported basic-information prompt comes from the previous new-meeting screen. The v462 writer form collects date/type/time/place before registration. Publish both corresponding PRs, verify live v462, and assess any further settings access from that flow.

## Deployment complete - 2026-10-11 00:53:21 KST

- Portal PR #3 merged at 6082b4fc4ca15c0e4627f6936541cdc54bd394fb, Pages run 38065259153 succeeded. Minutes PR #1 merged at 89fb02ab89023dfd57660fb9a59a9290fe124d3d, Pages run 38065270469 succeeded. Both public pages serve v462. Main and secondary GAS version10 remain deployed.
- Live writer Safari session confirmed the header new-meeting button opens date/type/time/place registration controls, addressing the old basic-information prompt. Server-sheet create/add/edit/remove and four backup snapshots passed; synthetic meeting cleaned up. Full browser register/save click round-trip remains untested.
- Editor-only smoke code was restored, no credentials or operational project IDs added to this record. Deployment complete.

## v463 시간 입력 수정 — 2026-10-11 00:56:40 KST

- 사용자 요청: 새 회의 등록의 오전·오후 표시가 오류가 되어, 오전·오후 없이 입력하도록 변경.
- writerCreateTime을 24시간 텍스트 입력으로 교체하고 예시·범위 검증·한 자리 시 보정 추가. 서버 형식과 백업은 유지. 회의록·포털 캐시를 함께 v463으로 갱신.
- 검증: JS 문법, 기존 작성자 기능 테스트, 포털 권한 테스트, diff 검사 통과. 실제 Safari에서 19:00·09:00·9:00·23:59 허용, 24:00·19:60·오후 문자열 거절, 빈 시간 허용 확인. 배포 후 공개 v463 확인 예정.

- v463 배포 완료: 2026-10-11 00:59:28 KST. 회의록 커밋 e296078 / Pages 38065714667 성공, 포털 커밋 a1fbfb2 / Pages 38065717736 성공. 공개 두 페이지의 v463 및 agenda-writer.js 텍스트 시간 입력 반영 확인. 서버 배포는 필요하지 않음.

## v464 작성자 작업 범위 변경 — 2026-10-11 01:29:43 KST

- 사용자 요청: 주희님 안건·발언 숨김, 회의자료 작성·회의설정 허용. 주희님은 신규 작성·본인 자료 수정, 유네님은 양쪽 수정. 회색 예시 기본값도 빈 입력 때 적용.
- 상태: 구현·로컬 검증 완료, 운영 서버 임시회의 검증과 배포 진행 중. 서버·프론트 권한이 맞아야 하므로 함께 적용한다.
- 변경: 포털 메뉴/access, 회의자료 workspace 라우팅·역할별 초안·작성자 표시, minutes writer 소유권/설정/defaults, writer-proposals 별도 리비전 저장. 기존 관리자 자료 이동 없음.
- 검증: `node --test tests/*.test.js` (minutes 5개), `NODE_PATH=/private/tmp/sandle-test-deps/node_modules node --test portal/tests/*.test.js agenda-proposal/tests/*.test.js` (portal 13개), GAS/JS 문법. 운영 프로젝트 ID·비밀번호는 로컬 비공개 배포정보만 사용.
- 다음: 운영 임시회의 검사 로그 확인 → 진단 원본 복원 → 두 기존 GAS 웹앱 새 버전 → main 업로드/Pages → 실제 writer 메뉴와 저장 round-trip 확인.

## v465 메뉴 선택 정정·회의별 권한 확정 — 2026-10-11 01:40:34 KST

- 사용자 정정: 회의자료 작성이 아니라 안건·발언. 후속 질문에서 회의별 제한(본인이 신규 등록한 회의만 편집)을 명시 선택했다.
- 최종 메뉴: writer 안건·발언 + 회의설정, 회의자료 작성은 기존 관리자 전용. 신규 회의 시간·장소 빈 입력 기본값 적용은 유지.
- v464 메인 GAS 버전11과 두 Pages는 반영되었고 운영 임시회의 검증은 통과했다. 보조 GAS는 버전10인 채 편집 중이며 최신 v465로 바로 맞출 예정이다. v464 별도 회의자료 모듈은 제거하고 회의자료 앱을 기존 동작으로 복원한다. 사용자 자료 이전·복제 없음.
- 주희님 신규 회의는 별도 m_writer_ 레코드로 저장하며 기존 관리자 회의 수정 거절. 안건/설정 동시 저장과 변경 전후 백업, 관리자 양쪽 편집 및 작성자 표식 보존 검증 추가. 관리자 회의 목록에 작성자 표시.
- 현재 구현/테스트 완료. 다음: GAS writer/publication 적용·진단 원본 상태 확인 → 기존 두 웹앱 새 버전 → 두 main/Pages v465 → 실제 메뉴/기본값/안건 저장 확인.

## v465 운영 반영 기록 — 2026-10-11 14:37:10 KST

- 구현: minutes bc792dc, portal dd5918a. Pages 38068932270/38068937578 성공. 실제 writer Safari에서 v465, 안건·발언/회의설정 표시, 회의자료 숨김, 날짜/시간 19:00/기본 장소 실제 입력값 확인. 브라우저 등록·저장 전체 round-trip은 창 종료로 미확인.
- 운영 임시회의 검증 통과: 신규 등록/중복 방지, 안건 추가·수정·삭제, 설정+안건 동시 저장, 타인 회의 조회/저장 차단, 관리자 양쪽 편집 및 작성자 보존, 날짜·미발행 보호·기준 원본 보존, 변경 전후 백업5건. 임시회의 삭제 확인. 진단 원본 복원, 네 서버 파일이 저장소와 정확히 일치함 확인.
- 메인 웹앱 버전12 업데이트 완료 UI 확인. 보조 웹앱도 버전12 선택·업데이트 요청; 업데이트 중 확인 창이 닫혀 최종 완료 메시지는 미확인. 무인증 메인 authorTemplates 응답 writer_required 확인. 보조 HTTP 검증은 리디렉션/404로 미확정. writer 저장은 메인 주소를 직접 사용한다.
- 공간 부족 재발로 이 작업의 임시 npm 의존성/다운로드 캐시, Codex/Steam 웹 Cache 및 Code Cache, 2025년 SiriTTS BNNSModels 캐시를 정리. 사용자 문서·대화·로그인/게임 저장·실행 중 Sparkle 업데이트 파일은 보존. 마지막 df 여유 약560MiB이며 장기 공간 부족은 미해결.
- 다음 확인: Safari가 안정적인 때 보조 배포가 버전12인지 확인하고 임시회의로 브라우저 등록·저장 round-trip 후 정리. 실제 회의를 검증에 사용하지 않는다. 테스트: minutes tests/publication.test.js 및 tests/agenda-writer.test.js, portal/tests/access.test.js.
# JIHO CHESS LAB GitHub OAuth 인계 — 2026-11-30 16:17:25 KST

- 담당: Codex. 상태: `blocked` (Cloudflare 계정 로그인 및 GitHub OAuth App 등록 필요). 범위: `chess/oauth-worker/`, `chess/github-auth-config.js`; 기존 루트와 게임 기능 파일은 변경하지 않음.
- 확인: Worker의 `/auth/start` → GitHub 승인 → `/auth/callback` → `/chess/` 복귀 → `/auth/me` 흐름, 브라우저 세션 저장 및 로그아웃 구현을 읽음. 현재 `chess/github-auth-config.js`의 `API_BASE`가 빈 문자열이어서 운영 로그인은 비활성 상태.
- 검증: `node --test chess/oauth-worker/auth.test.mjs` 2건 통과. 이는 모의 GitHub 응답으로 서버의 콜백, 계정 확인, Origin 거절, 설정 누락, 위조 state를 검증한 것이며 운영 계정의 실제 로그인 테스트는 아님.
- 수정: `chess/oauth-worker/auth.test.mjs` 추가. 서버 비밀이나 실제 GitHub 토큰은 저장소에 없음.
- 다음: Cloudflare에 로그인하여 `chess/oauth-worker/src/index.js` Worker 배포 후 실제 `https://<worker>.<account>.workers.dev/auth/callback`을 GitHub OAuth App의 Authorization callback URL로 등록. GitHub Client ID, Client Secret, 무작위 SESSION_SECRET을 Worker의 암호화된 Secrets로 등록. 그 뒤 확인된 Worker 공개 URL만 `chess/github-auth-config.js`의 `API_BASE`에 넣고 게임의 실제 로그인/로그아웃/재방문 검증. 배포 URL과 GitHub 앱 설정값을 추측해 넣지 말 것.
- 재현: `node --test chess/oauth-worker/auth.test.mjs`; `git diff --check`; 브라우저에서 `/chess/` 접속 후 GitHub 인증 승인과 복귀, 로그아웃, 재로그인 확인.

## JIHO CHESS LAB OAuth 배포 준비 — 2026-11-30 17:11:06 KST

- 담당: Codex. 상태: `blocked` (작업 브라우저의 Cloudflare 로그인 API 403; 사용자의 개인 브라우저 로그인은 성공). 현재 번호: OAuth 배포 준비 / 완료 번호: Worker Git 연결 설정 / 다음 번호: Worker 실배포·OAuth 앱 등록.
- 변경: `chess/oauth-worker/wrangler.jsonc`에 Worker 이름·진입점·호환성 날짜·workers.dev 라우트를 설정. `chess/oauth-worker/README.md`에 Cloudflare Git 저장소 연결 시 `main`과 Root directory `chess/oauth-worker`, Build command 공란, Deploy command `npx wrangler deploy`를 명시. 루트 홈페이지와 게임 실행 코드는 변경하지 않음.
- 검증: `node --test chess/oauth-worker/auth.test.mjs` 2건 통과, `git diff --check` 통과. 실제 Cloudflare Worker 주소·GitHub OAuth App·런타임 Secrets·로그인/로그아웃 왕복은 아직 확인하지 못함.
- 다음 행동: 사용자가 자신의 Cloudflare 대시보드에서 이 저장소를 Workers Builds로 연결해 실배포한 뒤 표시된 실제 `workers.dev` 공개 URL만 전달. GitHub OAuth App callback을 정확히 `<그 URL>/auth/callback`으로 등록하고 Client ID/Secret 및 SESSION_SECRET은 Cloudflare Worker 런타임 Secret 타입으로만 저장. 이후 `chess/github-auth-config.js`에 URL만 연결하고 운영 브라우저로 로그인·로그아웃·계정 복귀 확인. 인증정보를 채팅·저장소·빌드 변수에 기록하지 말 것.
- 재현: `node --test chess/oauth-worker/auth.test.mjs`; `git diff --check`.

## HAJA-20261202-01 — 호별 상세 수령 시기 추정

- 담당: GPT. 상태: `in_progress`. 시작: 2026-12-02 19:18:22 KST.
- 사용자 결정: 호수 클릭 상세에서만 미수령 명단에 마지막으로 있던 공고와 이후 빠진 공고를 비교해 수령 시기를 추정해 표시한다. 전체 목록의 수령/미수령 표기, 연녹색/빨간색, 동별 기본 펼침은 유지한다.
- 수정 예정: minutes `assets/js/app/haja.js`, `index.html`, 관련 DATA/PLAN/CHANGELOG 및 검증; portal `haja/index.html`, `index.html`의 배포 버전/캐시, 이 문서. 공통 v468 예정. 기존 7차 자료와 회의 데이터는 변경하지 않는다.
- 확인: 현재 7차 명단 내부 합계 370 = 수령 226 + 미수령 144, 미수령 7차⊂6차⊂5차⊂4차. 3차는 참여 명단이므로 4차 전 수령의 하한을 만들지 않는다. 6차 공고일과 명단 기준일은 하루 차이로 공고 비교 추정임을 밝힌다.
- 다음: 상세 안내 구현 및 구간별/자료누락 검증 → 두 저장소 배포 → 공개 `/haja/`에서 실제 클릭/색상/펼침/데이터 확인 → 완료 인계.
- Archive Roadmap: 해당 없음. 기존 chess OAuth blocked 범위와 회의 작성/서버 권한 기능은 작업 대상이 아니다.

### HAJA-20261202-01 구현 확인 — 2026-12-02 19:22:48 KST

- 상태: `review` (구현·로컬 검증 완료, 공개 배포 확인 대기). 상세에 공고 차수·공고일·추정 이유를 표시하고 목록은 수령/미수령만 유지했다. 최초 미수령 자료 이전·자료 누락·재등장 모순을 구분한다.
- minutes 구현 커밋: `4b692f8d041bcb556f71177b333e45ed448b399f`. 변경: `assets/js/app/haja.js`, `index.html`, `tests/haja-detail.test.cjs`, `docs/DATA.md`, `docs/PLAN.md`, `CHANGELOG.md`.
- portal 변경: `haja/index.html`의 공통 JS/CSS 캐시, 루트 `index.html`의 표시 버전·iframe·공통 접근 스크립트 캐시를 v468로 맞춤. 화면 구조와 권한은 유지했다. 두 저장소 캐시 연결이 필요해 같은 배포 묶음으로 처리한다.
- 검증: `node --check assets/js/app/haja.js` 및 `node --test tests/haja-detail.test.cjs` 5건 통과. 실자료 구간별 대표 201-102(4차 이전), 204-101(4→5), 204-103(5→6), 201-201(6→7), 201-101(7차 미수령). 목록 370칸·수령226/미수령144·8개 동 open 유지 확인. 데이터 원본 파일 변경 없음.
- 다음: minutes Pages run `46860382901` 성공 후 portal main 반영 → 두 공개 화면 v468와 호수 클릭 상세 확인 → 완료 결과 기록. 브라우저 검증 전에는 완료로 보고하지 않는다.

### HAJA-20261202-01 완료 — 2026-12-02 19:24:24 KST

- 상태: `done` (구현·배포·실제 공개 화면 검증 완료). 현재/완료: 호별 상세의 공고 비교 수령 시기 추정 v468. 다음: 이 요청의 미완료 작업 없음. Archive Roadmap 해당 없음.
- 배포: minutes `4b692f8d041bcb556f71177b333e45ed448b399f`, Pages [46860382901](https://github.com/SandleAPT/minutes/actions/runs/46860382901) 성공. portal `2e723c416f1d8dba347d6dd019ea0f34a1c7f1c1`, Pages [46860587901](https://github.com/SandleAPT/sandleapt.github.io/actions/runs/46860587901) 성공.
- 공개 `https://sandleapt.github.io/haja/`를 Chrome에서 열어 201-201 호수 칸을 실제 클릭하여 6차(2026.03.13)→7차(2026.12.02) 추정 안내를 확인했다. 선택 상자로 201-102(4차 이전), 204-101(4→5), 204-103(5→6), 201-101(7차 미수령 서류 안내)을 각각 확인했다.
- 새로고침 후 로드된 script src가 `/minutes/assets/js/app/haja.js?v=468`임을 확인했다. DOM에서 8개 동 open, 수령226칸·미수령144칸, 목록에는 추정 문구 없음, 불필요한 회의 불러오기 성공 메시지 없음 확인. 화면 이미지로 연녹색 수령·연빨간색 미수령과 상세 문구 배치 확인. 미수령 제출 서류와 7차 데이터는 기존대로 유지했다.
- 검증 재현: minutes에서 `node --check assets/js/app/haja.js` 및 `node --test tests/haja-detail.test.cjs`(5건). 공개 `/haja/`에서 위 5개 대표 세대를 클릭/선택하고 상세 문구·목록·펼침을 확인한다. 로컬 검사 1회는 totals의 금액 필드를 제외하지 않은 검사식 때문에 실패했으며, 세대 수 3개 필드를 지정해 다시 검사하여 통과했다(제품 데이터 수정 없음).
- 범위/주의: 수령 시기는 지급 원장이 아닌 공고별 미수령 명단의 비교에 따른 추정이다. 3차 참여명단을 과거 미수령 근거로 쓰지 않는다. 이번 변경은 기존 7차 명단·금액·회의·서버 자료를 수정하지 않았다. 모바일 실기기 별도 확인은 하지 않았다.
- 다음 작업자가 새 차수를 반영할 때: 과거 명단을 유지하고 `docs/DATA.md`의 새 차수 절차와 현재 상태 판정·캐시 키를 함께 갱신한다. `periods`의 오래된 고정 설명을 다시 노출하지 않는다.

### BRAIN-20261206-01 — BRAIN ARCADE 독립 게임

- GPT, `done` (핵심 로직 검사; 실제 브라우저/Pages 확인 별도), 2026-12-06 14:38:00 KST. 신규 `brain-arcade/` v0.1.0, 7종 게임 및 난이도, 4096, 3D 스도쿠 여섯 독립면 및 테서랙트 투영, 로컬 XP/레벨/최고점. 핵심 함수 274건 직접 검사 통과. main 852cfb926e56c5ae26b3f57784f2cee67c95bb5f. 변경: brain-arcade/index.html, style.css, core.js, game.js, core.test.cjs, README.md. 기존 루트/CREL/체스 유지. 다음: 실제 Pages 및 iPhone/PC 조작 확인. 재현: node brain-arcade/core.test.cjs; node --check brain-arcade/game.js.

### BRAIN-20261206-02 — 이동 모션, 드래그, 설정

- GPT, `done` (핵심 함수 직접 검사, 실기기 미검증), 2026-12-06 14:45:00 KST. v0.2.0. 4096 타일 이동/합성/생성 모션 및 중복 입력 방지, 슬라이드넘버 실제 포인터 드래그 및 취소/키보드, BGM/SFX 독립 설정, 다크/라이트/파스텔, 별도 로컬 저장. 기존 XP/레벨/최고점 키 유지. 순수 이동 경로/합계/드래그 1206건 통과, Node 재현 테스트 추가(실제 Node 실행 미실시). 변경 brain-arcade/index.html, style.css, game.js, effects.js, effects.test.cjs, README.md. main 394a81afbab855f43630686c7df26dace2426b05. 다음: 공개 Pages 및 iPhone/PC 터치·음향 테스트, node brain-arcade/effects.test.cjs. 기존 크렐/체스/루트 변경 없음.

### BRAIN-20261206-03 — 숫자 기억왕 밸런스

- GPT, done (순수 함수 검증, 브라우저 미확인), 2026-12-06 KST. v0.2.1. 기존 첫 레벨 4자리→3자리, 5레벨마다 1자리 증가, 동일 자릿수 레벨 간 125ms 감소, 자릿수 증가 시 900ms 보충. 표시값/타이머 동일 q.ms, 레벨/XP 저장 유지. 검증 404개 직접 검사, 재현 node brain-arcade/memory.test.cjs. 변경 brain-arcade/core.js, game.js, index.html, README.md, memory.test.cjs. 다른 미니게임과 설정 유지. 다음: Pages 및 실제 타이머 검증.

### BRAIN-20261206-04 — 패턴 마스터 난이도 선택

- GPT, done (순수 생성 로직 검사, 브라우저 미확인), 2026-12-06 KST. v0.2.2. 쉬움/보통/어려움/극악, 16개 수열 유형, 기존 레벨/XP 유지 및 선택 난이도 별도 로컬 저장. 4806건 직접 검사, 재현 node brain-arcade/pattern.test.cjs. 변경 brain-arcade/core.js, game.js, index.html, README.md, pattern.test.cjs. 다음: Pages/실기기 선택 확인. 다른 게임 유지.

### BRAIN-20261206-05 — 시크릿 박스 신규 게임

- GPT, done (순수 생성 검사, 브라우저 미검증), 2026-12-06 KST. v0.3.0. 8번째 게임: 번호가 있는 상자 3개 단서, 미개봉 상자 1개, 규칙 선택 4개, 공개 애니메이션 및 기존 레벨/XP 연동. 15000건 직접 검사, 보기 중 단서와 일치하는 규칙 1개 검증. 재현 node brain-arcade/secret.test.cjs. 기존 7종 유지. 다음: Pages 및 모바일 확인.

### BRAIN-20261206-06 — 시크릿 박스 독립 규칙 수정

- GPT, done (생성/상태 함수 직접 검사, 브라우저 미검증), 2026-12-06 KST. v0.3.1. 사용자 정정: 상자별 다른 규칙을 모두 풀어야 완료. 3~6개 상자, 상자별 입력→출력 실험 3개, 4지선다, 오답 재도전, 모두 해결 시 XP 1회, 중복 차감/보상 방지. 64600건 직접 검사. 재현 node brain-arcade/secret.test.cjs. 기존 저장/다른 게임 유지. 다음: Pages 및 모바일 확인.

### BRAIN-20261206-07 — 시크릿 박스 오답 셔플

- GPT, done (순수 로직 직접 검사, 브라우저 미검증), 2026-12-06 KST. v0.3.2. 오답 시 모든 상자 위치 및 규칙/단서 변경, 해결 상태 초기화, 셔플 횟수 및 이동 애니메이션, 중복 입력 차단. 유한 재생성 및 순환 fallback, 기존 XP/레벨 및 다른 게임 유지. 44000건 직접 검사, 재현 node brain-arcade/secret-shuffle.test.cjs. 다음: Pages 및 실제 애니메이션 확인.

### BRAIN-20261206-08 — 시크릿 박스 난이도 상향

- GPT, done (생성/셔플 직접 검사, 브라우저 미검증), 2026-12-06 KST. v0.3.3. 5지선다, 단서 결과가 가까운 오답, 초반 복합 연산 최소 1상자/Lv5 이상 최소 2상자, Lv12 홀짝 분기 확장. 단서 3개, 상자 수, 오답 셔플, XP/저장 및 다른 게임 유지. 94900건 직접 검사, 기존 테스트 5지선다 갱신, 재현 node brain-arcade/secret-balance.test.cjs. 다음: Pages/실기기 확인.

### BRAIN-20261206-09 — 전 게임 밸런스 상향

- GPT, done (코드 반영, 실제 수정 코어 3536건 검사 및 게임 스크립트 문법 통과, 모바일/Pages 별도), 2026-12-06 15:37:00 KST. v0.4.0. 기억·패턴·암산·컬러·슬라이드·4096·스도쿠 상향, 시크릿 박스 직전 상향 유지. 4096 일반 모드 선택 제공, 기존 저장 및 설정 유지. 재현 node brain-arcade/balance.test.cjs; node brain-arcade/memory.test.cjs; node brain-arcade/core.test.cjs. 다음 Pages/실기기 검증. 기존 다른 서비스 미변경.

### BRAIN-20261206-10 — 컬러 트릭 제한시간

- GPT, done (수정 코어 504건 직접 검사 및 JS 문법 통과, 브라우저/Pages 별도), 2026-12-06 18:36:00 KST. v0.4.1. 문제별 6초→레벨당 0.2초 감소→최소 1.5초, 카운트다운/진행바, 시간초과 정답 공개 및 레벨 유지, 늦은 클릭 차단, 홈/재시작 타이머 정리. 기존 저장 및 다른 게임 유지. 재현 node brain-arcade/color-timer.test.cjs; node --check brain-arcade/game.js. 다음: Pages/실기기 조작 확인.

### BRAIN-20261207-01 — DEAD AGAIN 12월 이벤트

- GPT, review (초기 구현 및 핵심 함수 검사 1275건, UI 문법 검사; 실기기/Pages 미검증), 2026-12-07 KST. v0.5.0. 10종 방송 소재 각색 퀴즈, 5개 창작 게임 1인용 초기 버전, 피스 5개, 감옥/유배지/24시간 제한 로컬 저장. 택배 유배지 전용, 감옥 4개, 유배지 3개 중 직전 게임 제외. 복잡 수식 범위 제한, 택배/오뚝이 AI 모델, 초거대 미로 201~399. 다음: 실제 UI 및 Pages 확인, 사용자 피드백으로 세부 규칙 확장. 재현 node brain-arcade/dead-again/event.test.cjs. 기존 게임 코드/저장 유지.

### BRAIN-20261207-02 — DEAD AGAIN 안정화

- GPT, review, 2026-12-07 KST. v0.5.1. 새로고침 동일 게임 유형 유지, 미로 포인터 캡처 유지 및 캔버스 재설정 최소화, 전개도 기준 앞면/원래 정답 참조, 이벤트 종료 후 결과 차단. 실제 수정 코어 408건 검사(399² 미로 및 모의 DOM 메인 퀴즈 흐름 포함), 문법 통과. 실기기 및 Pages 별도. 초기 커밋 9e42a7ea5816f667da47a13bbcb87068351ebb7e.

### BRAIN-20261207-03 — 네모 세기 숫자판 시각화

- GPT, review (수정 코드 직접 검사 1520건 및 모의 DOM 정답 보상 확인, 실기기 미검증), 2026-12-07 KST. v0.5.2. 네모 세기 기존 3×3 숫자판을 SVG 격자로 표시, 목표 합 강조, 기존 직사각형 계산과 같은 데이터 사용. 다른 게임/피스/저장 유지. 재현 node brain-arcade/dead-again/rectangle.test.cjs. 다음 Pages 확인.

### BRAIN-20261207-04 — 숫자 전개도 대형 정육면체

- GPT, review (실제 코어/모의 UI 10503건 검사, 브라우저 미검증), 2026-12-07 KST. v0.5.3. 3×3×3→4×4×4→5×5×5, 6면 각각 숫자 격자, 1~6 반복/정반대 칸 합7, 실제 3D 좌표 회전, 초기/회전 단서, 4% 불확실 문제, 5라운드와 피스 보상 유지. 재현 node brain-arcade/dead-again/cube-net.test.cjs; node brain-arcade/dead-again/event.test.cjs. 다음: Pages/실기기 검증.

### BRAIN-20261207-05 — 입구 찾기 가독성/난이도 완화

- GPT, review (수정 코어 및 모의 캔버스 187451건 검사, 브라우저 미검증), 2026-12-07 16:07:00 KST. v0.5.4. 감옥 15~33, 유배 21~39, 10라운드 유지. 밝은 길/진한 벽, 시작점/입구 확대, 여백 포함 전체 보기, 확대/드래그 유지. 재현 node brain-arcade/dead-again/maze-balance.test.cjs. 다른 게임/피스 저장 유지. 다음 Pages 및 실기기 확인.

### BRAIN-20261207-06 — 임시 무제한 재참가 및 비밀 문

- GPT, review (수정 코어/모의 UI 6008건 검사, 실기기 미검증), 2026-12-07 KST. v0.5.5. freeReplay 임시 ON: 탈락/탈출 후 즉시 0피스 새 도전, 12월 일정 유지. 감옥 패배→빨강/파랑 비밀 문→직전 게임 제외한 서로 다른 유배 게임, 문 매핑 저장/새로고침 유지, 선택 전 유배지 UI 비공개. 기존 승리 복귀 및 피스/일반 게임 유지. 재현 node brain-arcade/dead-again/doors.test.cjs. 다음: Pages/실기기 검증, 정식 제한 복구는 freeReplay=false.

### BRAIN-20261207-07 — 문 확정 및 AI 수식 제거

- GPT, review, 2026-12-07 KST. v0.5.6. 빨강 +1 피스(5개 승리, 미만 탈락), 파랑 유배지, 이전 게임 제외. 수식 AI 제거, 온라인 미확인 시 추첨 제외. 실제 코어 4500건 및 문법 검사 통과. 상대 초대 서버 별도 필요. 기존 테스트 모드 및 기록 유지.

### BRAIN-20261207-08 — 마법육면체

- GPT, review (실제 코어/모의 UI 10108건 검사, 실기기 미검증), 2026-12-07 KST. v0.5.7. 수식 찾기 대신 마법육면체, 6면 16개 숫자씩, 면별 회전, 옆면 4개 직립 유일 바닥면, 한 번 제출/봉인 애니메이션/패배 전이, 기존 formula ID 이관 및 직전 매치 제외 유지. 재현 node brain-arcade/dead-again/magic.test.cjs. 다음 Pages/실기기 검증.

### BRAIN-20261207-09 — 양쪽 게임 시각화 및 오뚝이 토끼 변신

- GPT, review (실제 코어/모의 DOM 2715건 검사, 실기기 미검증), 2026-12-07 KST. v0.5.8. 공통 visuals.js SVG, 일반 홈 8종 아이콘/기억 카드/수열 카드, 이벤트 9종 추가 문제 그림과 택배 이미지, 오뚝이 정답 토끼/오답 오뚝이 및 계속 버튼으로 확인 후 다음 단계, 기존 5왕복/5발견/점수 유지. 재현 node brain-arcade/visuals.test.cjs. 다음 Pages/실기기 검증.

### BRAIN-20261207-10 — 오뚝이 비밀 섞기

- GPT, review (실제 UI 모의 검사 19건 및 문법 통과, 실기기 미검증), 2026-12-07 KST. v0.5.9. 양측 위치 텍스트 삭제, 명중 후 750ms 공개→650ms 은폐 섞기→같은 공격자 재도전, 실패 시 차례 전환, 5왕복/최초 배치/5발견 유지. 다른 게임/저장 유지. 재현 node brain-arcade/dead-again/roly-shuffle.test.cjs. 다음 Pages/실기기 확인.

### BRAIN-20261207-11 — 오뚝이 섞기 대상 정정

- GPT, review (모의 UI 20건 및 문법 검사 통과, 실기기 미검증), 2026-12-07 17:12 KST. v0.6.0. 명중한 상대 토끼 공개 유지/공격자 판만 은폐 섞기, 오답은 양측 판 은폐 섞기 후 차례 전환. AI 대칭 적용, 양쪽 판 표시, 공개 말 재선택 차단, 최초 배치/5왕복/5발견 유지. 재현 node brain-arcade/dead-again/roly-shuffle.test.cjs. 다른 게임과 저장 유지.

### BRAIN-20261207-12 — 오뚝이 방어 선택 정정

- GPT, review (모의 UI 33건 및 문법 검사, 실기기 미검증), 2026-12-07 KST. v0.6.1. AI 명중 시 위치 비공개/내 말 5개 직접 선택 대기, 방어 정답은 내 판만 섞기/오답은 양쪽 섞기, 이후 다음 왕복. 기존 공격 규칙/5왕복/최초 배치/5발견 및 저장 유지. 재현 node brain-arcade/dead-again/roly-shuffle.test.cjs.

### BRAIN-20261207-13 — 오뚝이 공격/방어 및 기회 정정

- GPT, review (모의 UI 28건 및 문법 검사, 실기기 미검증), 2026-12-07 19:56 KST. v0.6.2. 공격 중 섞기 없음, 공격 오답은 그대로 기회 종료, 명중 시 방어자(봇/플레이어) 위치 비공개 자기 말 선택, 방어 정답 방어자 덱만/오답 양쪽 섞기, 총 5회 교대 기회, 최초 배치 및 5발견 유지. 재현 node brain-arcade/dead-again/roly-shuffle.test.cjs.

### BRAIN-20261207-14 — 오뚝이 오답만 기회 차감

- GPT, review, 2026-12-07 KST. v0.6.3. 공격/방어 오답만 기회 차감, 정답 유지, 공격 순서 독립 관리. 실제 코드 모의 UI 30건 및 문법 통과. 기존 섞기/최초 배치/5발견 유지. 실기기 미검증. 재현 node brain-arcade/dead-again/roly-shuffle.test.cjs.

### BRAIN-20261207-15 — 오뚝이 결과 대기 시간

- GPT, review, 2026-12-07 KST. v0.6.4. 사람 공격/방어 결과 5초, 봇 정답 3초/오답 5초, AI 토끼 위치 비공개 및 방어 선택 지연, 대기 진행바, 중복 클릭 차단. 기존 기회/섞기/최초 배치 유지. 실제 코드 모의 UI 58건(시간값 포함) 및 문법 검사 통과, 실기기 미검증. 재현 node brain-arcade/dead-again/roly-shuffle.test.cjs.

### BRAIN-20261207-16 — 실제 연결형 3D 스도쿠

- GPT, review, 2026-12-07 KST. v0.6.5. 기존 6개 독립 4×4 면은 별도 모드로 유지, 실제 4×4×4 연결 스도쿠 추가. 96개 그룹 제약, 3축 4단면 동기화, 중복 표시, 유일해. 일반 스도쿠 포함 코어 2105건 및 JS 문법 검사 통과. 실제 UI/기기 별도 확인. 재현 node brain-arcade/cube-sudoku.test.cjs. 이벤트 변경 없음.

### BRAIN-20261207-17 — 오뚝이 정답만 기회 차감

- GPT, review, 2026-12-07 KST. v0.6.6. 정답 공격/방어만 공유 기회 차감, 오답 유지, 0에서 현재 방어 완료 후 최초 배치 복귀. 시간 및 섞기 규칙과 연결형 스도쿠 유지. 실제 코드 모의 UI 56건 및 문법 검사 통과, 실기기 미검증. 재현 node brain-arcade/dead-again/roly-shuffle.test.cjs.

### BRAIN-20261208-01 — 오뚝이 AI 선택 위치 표시

- GPT, review, 2026-12-08 KST. v0.6.7. AI 선택 번호와 중립 점선 강조, 내 말 그림은 그대로 유지, 토끼 발견 여부 별도 표시. 방어 선택까지 번호 유지하고 선택 후 해제. 기존 기회/대기/섞기 유지. 실제 코드 모의 UI 60건 및 문법 검사 통과. 실기기 미검증. 재현 node brain-arcade/dead-again/roly-shuffle.test.cjs.

### BRAIN-20261208-02 — 오뚝이 0회 마지막 방어 표시 수정

- GPT, review, 2026-12-08 KST. v0.6.8. f019ffaaa4a1ee88a5407f21ab62920a10f496d8 및 최신 main에서 오류 재현. rolySpend 실제 차감 0/1 반환, 양측 방어 결과에 저장하여 0회 정답 추가 차감 없음 표시. 규칙, 타이머, 저장 스키마/키 유지. 기존 60건 + 신규 175건 가상 시계/모의 DOM 검사 및 문법 통과. 실기기 미검증. 재현 node brain-arcade/dead-again/roly-zero-defense.test.cjs; node brain-arcade/dead-again/roly-shuffle.test.cjs.

### BRAIN-20261208-03 — 오뚝이 AI 명중 위치 비공개

- GPT, review, 2026-12-08 KST. v0.6.9. AI 토끼 명중 시 선택 번호/점선/로그 위치 비공개, 발견 사실만 표시. 오답 번호 유지. 방어/기회/대기/저장 유지. 변경 전 실패 재현, 변경 후 모의 DOM 61건 및 0회 회귀 175건 통과, JS 문법 검사 통과. 실기기 미검증.

### BRAIN-20261208-04 — 오뚝이 기록 덱 기억 대결 개편

- GPT, review, 2026-12-08 KST. v0.7.0. 공격 무차감/무섞기, 자기 덱 명중만 양측 차감 직전 위치 기록 및 기회 −1/양측 섞기, 오답은 자기 덱만/기회 유지. 5세트 이후 플레이어 1,2,3,4,5 / 봇 1,3,2,4,5 순서, 오답 같은 덱 재도전, 선착 5개 승리. AI 기억 정답 15%, 기존 대기/저장 유지. 모의 UI 225건 및 문법 검사 통과, 실기기 미검증.

### BRAIN-20261209-01 — 오뚝이 기회 오답만 차감

- GPT, review, 2026-12-09 KST. v0.7.1. 자기 덱 방어 오답만 기회 차감 및 차감 직전 양쪽 위치 기록. 정답 기회 유지. 공격 및 섞기/기억 대결 순서/대기/저장 유지. 이전 버전 실패 재현 및 새 규칙 모의 DOM 223건/문법 검사 통과. 실기기 미검증.

### BRAIN-20261209-02 — HIT, STAY 카드 대결 개편

- GPT, review, 2026-12-09 KST. v0.7.2. 방송 규칙 참고(https://www.puzzlthink.com/ko/hit-stay), 베팅 없는 한 라운드 이벤트판. 35장/5~12/초기 3장 1장 공개/AI 4인/HIT 반복/STAY/−1 복귀/초과·동점 판정. 기존 퀴즈 API 호환, 이벤트 피스 및 저장 유지. 신규 검사 3020건, 오뚝이 회귀 223건 및 문법 검사 통과, 실기기 미검증. 재현 node brain-arcade/dead-again/hit-stay.test.cjs.

### BRAIN-20261209-03 — 승리의 징표 및 메인 매치 난도 개선

- GPT, review, 2026-12-09 KST. v0.7.3. 탈출 징표 보관(이전 탈출 이관, 재도전 유지), 네모 직접 입력/불규칙 5~6판, 수식 신호등 9칸, 그라데이션 7회, 다른 6종 이벤트용 심화 문제. 코어 2707건, 오뚝이 223건, HIT/STAY 3019건 및 문법 통과. 실기기/새 UI 미검증. 다음 이벤트 효과 미정.

### BRAIN-20261209-04 — 수식의 탑·포인트 오목 전략 게임 개편

- GPT, review, 2026-12-09 KST. v0.7.4. BFS 최소 4회 인증 12문제, 5회 제한/3라운드; 포인트 오목 빈 11×11/비밀 입찰/이월/정확 5목. 검사 491건(코어+모의 UI), 오뚝이 223건, HIT/STAY 3018건, 기존 심화 2707건 및 문법 통과. 실기기 미검증. 저장 및 징표 유지.

### BRAIN-20261209-05 — 크리에이션 추가

- GPT, review, 2026-12-09 KST. v0.7.5. 9번째 홈 게임, AI/실험적 WebRTC 친구 코드 대전, 20초/350ms 패스 제한/CREATE 3초 연속 보유 위험/1라운드 쿨타임. 기회 및 타이머 코어 21건/문법 검사 통과. 실제 모바일/온라인 연결 미검증, STUN만 사용하여 일부 네트워크 연결 실패 가능. 기존 저장 및 이벤트 유지.

- v0.7.5 후속: 시간 갱신 시 상태 변화 없으면 숫자와 진행바만 업데이트하여 터치 버튼 DOM 유지. 모의 UI로 메뉴/타이머/CREATE 위험/중복 정산/쿨타임/해제 검사 통과.

### BRAIN-20261210-01 — 크리에이션 온라인 지연/정산 보완

- GPT, review, 2026-12-10 08:40:00 KST. v0.7.6. 방장 수신 시각 오류 2건 재현, 양측 250ms 판정 버퍼/시계 동기화/행동 seq·공 소유 세대/상태 버전/3초 응답 중단/미완료 무효/단조 보상. 코어 35건, 기존 21건, 모의 채널 19건 통과. 실제 두 기기 WebRTC 미검증. 재현 node brain-arcade/creation-online.test.cjs; node brain-arcade/creation.test.cjs. 다음 실제 기기 연결/지연 검증. 변경 creation.js, creation-online.test.cjs, index.html, README.md, WORK_STATUS.md.

### BRAIN-20261210-02 — 시크릿 박스 10라운드 개편

- GPT, review, 2026-12-10 17:04:00 KST. v0.7.7. 상자별 누적 열기/부호 있는 다이아 규칙/4회 실험 후 선택/오답 시 현재 라운드 섞기/수호자 1.8초 자동 전환/10라운드 배지 및 기존 XP 보상·저장 유지. 코어 20313건, 모의 UI 90건 및 문법 검사 통과. 실기기 미검증. 재현 node brain-arcade/secret-campaign.test.cjs. 변경 game.js, index.html, style.css, secret-campaign.js, secret-campaign.test.cjs, README 및 상태 기록.

### BRAIN-20261210-03 — 게임별 배지 컬렉션

- GPT, review, 2026-12-10 KST. v0.7.8. 레벨형 5종 Lv30, 슬라이드 Lv10, 4096 타일, 독립 6면 Cube “Sudoku”, 연결형 64칸 3D “Sudoku”, 기존 시크릿 10라운드. 암산 진행 레벨 별도 추가, 기존 레벨 소급, 특수 완료 기록 없는 구버전은 소급 불가. 코어 43건, 실제 game.js 모의 UI 13건, 문법 검사 통과. 실기기 미검증. 기존 XP/기록 및 이벤트 유지. 재현 node brain-arcade/badges.test.cjs.

### BRAIN-20261210-04 — 연한 테마 2종 추가

- GPT, review, 2026-12-10 KST. v0.7.9. 버터 옐로우·세이지 민트, 기존 다크/라이트/파스텔 유지. 설정 저장/복원, 주요 색상 대비 4.5:1 이상 검사, 배지·진행 보존. 모의 DOM/대비 34건, 배지 기존 56건, 문법 통과. 실제 브라우저 색상 렌더링 미검증. 재현 node brain-arcade/themes.test.cjs.

### BRAIN-20261211-01 — 골리엣 리듬게임 추가

- GPT, review, 2026-12-11 19:56:00 KST. v0.8.0. 4레인/자체 합성곡/80% 클리어/20연속 완료 실패 시 고유 배지 golietFailure20 영구 저장, 성공 리셋, 중도 종료 제외. 코어 6374건, 배지 회귀 56건, 문법 통과. 실기기 오디오/터치 미검증. 기존 배지, 저장, 이벤트 보존. 재현 node brain-arcade/goliet.test.cjs; node brain-arcade/badges.test.cjs.

- GPT, review, 2026-12-13 17:25:00 KST. Brain Arcade v0.8.1: three secret reward medals, persistent box-rule failure count, 600s foreground idle, nonogram, Ballerina, 60s Goliet practice. Existing save key/medals and unrelated games retained. New test hidden-games.test.cjs; verify with node brain-arcade/hidden-games.test.cjs; node brain-arcade/badges.test.cjs; node brain-arcade/goliet.test.cjs; node brain-arcade/secret-campaign.test.cjs. Actual browser/Pages not verified. Atomic cache/version and code update.

- GPT, review, 2026-12-13 17:25:00 KST (approx). Brain Arcade v0.8.2: Nonogram pointer capture/continuous paint or erase and X marks, skipped-cell interpolation, no redraw during stroke, keyboard click preserved. Existing data unchanged. Mock UI and pure logic checks; real browser/touch pending. Reproduce node brain-arcade/nonogram-drag.test.cjs. Changed hidden-games.js, index.html, README.md, regression test, status.

- GPT, review, 2026-12-14 12:39:00 KST. Brain Arcade v0.8.3. Reproduced v0.8.2 gap hit -> first/last only. Keep stroke.last on internal gaps based on playable cell bounds, reset on true exit; grid touch-action none. Added nonogram-gap.test.cjs covering color/erase, X mark/unmark, touch, cancellation, clue and outer boundaries, secondary pointer, blur; existing drag and hidden medal tests also run in JS sandbox. No save/badge changes. Browser/Pages verification pending. Reproduce node brain-arcade/nonogram-gap.test.cjs; node brain-arcade/nonogram-drag.test.cjs; node brain-arcade/hidden-games.test.cjs.

- GPT, review, 2026-12-14 KST. Brain Arcade v0.8.4: 31s stalled RAF win reproduced on v0.8.3; accumulated simulated foreground time, >250ms gaps excluded, <=20ms physics steps, lifecycle pause/resume and stale RAF protection, same 30s rule and patience medal/save data. JS sandbox mock regression and existing nonogram/secret medal tests passed. Real browser lock/Pages pending. Reproduce node brain-arcade/ballerina-time.test.cjs; node brain-arcade/nonogram-drag.test.cjs; node brain-arcade/nonogram-gap.test.cjs; node brain-arcade/hidden-games.test.cjs.

### BRAIN-20261222-01 — 슬라이드넘버 점프권

- GPT, review, 2026-12-22 17:57:18 KST. Brain Arcade v0.8.5. 사용자 그림의 두 칸 건너뛰기(빈칸까지 맨해튼 거리 3), 로컬 5초 테스트 광고(외부 광고망/추적/결제 없음) 한 번당 현재 퍼즐 점프 1회. 탭 또는 드래그, 취소/백그라운드/새 퍼즐/홈/완료 보호 및 정렬 가능성 보존, 기존 +20 XP·Lv10 배지·저장 정보 유지. 변경 brain-arcade/core.js, game.js, index.html, style.css, README.md, slide-jump.test.cjs 및 이 기록. Node 검증 신규 10099건, 기존 core/badges/goliet/hidden-games/nonogram-drag/nonogram-gap/ballerina-time/secret-campaign/themes 테스트 모두 통과, 문법 검사 통과. 실제 iPhone 터치와 Pages 배포는 미확인. 다음: 배포된 v0.8.5에서 점프권 UI 실제 기기 검증. 재현: node brain-arcade/slide-jump.test.cjs. 캐시 키와 기능을 원자적 커밋으로 동시 반영. 시작 기준 e4370a7cf6f58ab5cb58914547d4165f22885808.

### BRAIN-20261223-01 — 자체 보상 광고 4종

- GPT, review, 2026-12-23 14:38:41 KST. Brain Arcade v0.8.6. 슬라이드넘버 5초 보상형 광고를 체스웹·CREL·드래곤 룬·INFINITY PASS 출시 예고 4종으로 교체. 세 게임의 실제 저장소 경로 확인 및 새 탭 바로가기(보상 후에도 점프권 사용 전까지 유지), 로컬 랜덤 시작+순환, 외부 광고망/추적/결제/패스 권한 변경 없음. 기존 점프권/취소/저장/XP 규칙 유지. 변경 brain-arcade/house-ads.js, house-ads.test.cjs, game.js, style.css, index.html, slide-jump.test.cjs, README.md 및 이 기록. 신규 광고 31건, 슬라이드 회귀 10132건, 나머지 brain-arcade 최상위 테스트 전부 Node 통과. 실기기/Pages 반영 미확인. 다음: 배포된 v0.8.6 모바일 카드 및 링크 확인. 재현: node brain-arcade/house-ads.test.cjs; node brain-arcade/slide-jump.test.cjs. 시작 기준 8c002356b7c3054e60d0e483e85229530704df8a. 캐시 키와 기능을 한 커밋에 반영.

### BRAIN-20261223-02 — 인피니티 패스 혜택 안내

- GPT, review, 2026-12-23 14:51:36 KST. Brain Arcade v0.8.7 및 /infinity-pass/ 출시 예고. 체스웹 혜택은 사용자가 지정한 프로필 사진·테마·봇·체스판·기물·♾️ 표시 6개만, CREL 행성 디자인 변경 제외(힌트/조합 이펙트/미발견 실마리/도감 테마), Brain Arcade 직전 기획(점프권 5개/XP 1.5배/전용 미니게임/골리엣 음악 및 배경/테마) 유지. 패스 발급 및 실제 해금 조건은 미확정이며 결제·계정 권한·게임 저장 변경 없음. 광고는 출시 예고로 유지하고 소개 페이지 링크 추가. 변경 infinity-pass/index.html, pass.css, README.md, preview.test.cjs, brain-arcade/index.html, house-ads.js, house-ads.test.cjs, slide-jump.test.cjs, README.md 및 이 기록. Node 신규 14건, 광고 32건, 점프 10132건과 배지/테마/발레리나 회귀 통과. 실제 모바일 화면 및 Pages 반영 미검증. 다음: 패스 획득 정책 결정 후 별도 혜택 구현. 재현 node infinity-pass/preview.test.cjs; node brain-arcade/house-ads.test.cjs; node brain-arcade/slide-jump.test.cjs. 시작 기준 0ddb2b5c5b29dada8278b9622cb08f0a61d0e51e.
