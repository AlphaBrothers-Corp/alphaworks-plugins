# 알파웍스 플러그인 (Claude Code · Codex)

알파웍스에 앱을 만들고 옮기고 배포할 때 쓰는 플러그인이에요. 플러그인은 얇은 층이고, 일은 `alphaworks` CLI가 해요. AI가 앱을 만들 때는 CLI 하나예요.

| 플러그인 | 도구 | 하는 일 |
| --- | --- | --- |
| `alphaworks` | Claude Code (터미널 · Desktop Code 탭) | CLI가 없으면 npm으로 설치(Node가 있을 때), 하루 한 번 `alphaworks self-update`, "시작해줘" 온보딩(`alphaworks login`)과 지침 스킬, 보내기 전에 키 모양 글을 막음(키는 복사만 하고 「복사했어」) |
| `alphaworks-codex` | Codex CLI · ChatGPT Desktop Codex 모드 | 같은 일 (윈도우는 세션 시작 훅을 건너뛰고 스킬이 PowerShell 설치를 안내, 키 모양 글을 막는 훅은 없고 스킬이 "복사만"을 먼저 안내) |

비밀값은 없어요. CLI는 공개 npm에서 받고, 로그인(`alphaworks login`)은 각 사람이 브라우저에서 회사 계정으로 해요. 연결 정보는 그 컴퓨터의 키체인 · 자격 증명 관리자에만 있어요.

## 설치

Claude Code — 입력창에 두 줄:

```
/plugin marketplace add AlphaBrothers-Corp/alphaworks-plugins
/plugin install alphaworks@alphaworks
```

Codex — 터미널에 두 줄:

```
codex plugin marketplace add https://github.com/AlphaBrothers-Corp/alphaworks-plugins
codex plugin add alphaworks-codex@alphaworks
```

설치한 뒤 플러그인을 다시 불러와요. Claude Code(터미널)는 입력창에 `/reload-plugins`, Claude Desktop은 앱을 완전히 닫았다가 다시 열어요. Codex는 다시 열어요. 그다음 **"시작해줘"** 라고 하면 차례로 해요. 내 손이 필요한 곳(브라우저 승인 · 동의)에서만 멈춰요.

| # | 에이전트가 하는 것 | 내가 할 일 |
| --- | --- | --- |
| 1 | Node · git이 있는지 보고, 없으면 설치 | 설치 동의 · 설치 창 |
| 2 | `alphaworks` CLI 설치, PC 점검, 옛 실행 파일 폴더 정리 | 없음 |
| 3 | 이 컴퓨터를 알파웍스에 연결(`alphaworks login`) | 터미널에 나온 코드를 브라우저에 직접 넣고, 회사 로그인 · 2단계 인증 · **허용** |
| 4 | "준비 끝났어요. 무엇을 만들까요?" | 만들 것을 말하기 |

Claude Code에서는 플러그인이 `alphaworks` 명령을 알아서 허락해요. 매번 묻는 것은 올리기 · 등록 요청 · 다시 배포 · 지금 백업 · 복원 · 의견 보내기 · `dev run` · 데이터 올리기뿐이에요. 로그와 백업 목록은 묻지 않아요(로그의 개인정보 · 비밀값 모양은 가려서 와요). 내 컴퓨터에서 띄운 앱의 화면 찍기와 주소 확인도 묻지 않아요. 내 설정 파일은 고치지 않아요. Codex는 Codex의 승인 설정대로 물어요.

### 플러그인 없이 손으로

플러그인을 못 쓰는 환경이면 같은 일을 두 줄로 해요. CLI 설치(Node 22.18 이상이 먼저 — 윈도우는 `winget install OpenJS.NodeJS.LTS`, 맥 · 리눅스는 https://nodejs.org 의 LTS. 맥 · 리눅스 · 윈도우 같은 줄):

```
npm install -g @alphabro/alphaworks-cli
```

이 컴퓨터를 알파웍스에 연결(나온 코드를 브라우저에 직접 넣어요):

```
alphaworks login
```

예전 플러그인이나 손으로 붙인 알파웍스 MCP에는 이제 앱 만들기 도구가 없어요. 이 플러그인을 새로 받으면 돼요. claude.ai · ChatGPT에서 앱 기능을 쓰는 연결은 알파웍스 설정 > AI 도구 연결이에요.

다음은 알파웍스의 사용법 문서 `https://portal.corp.ai-team.kr/docs`(직원 로그인 뒤)예요. 「준비하기」 · 「말로 첫 앱 만들기」 순서로 보면 돼요.

- 공개 마켓플레이스라 Claude Code의 자동 업데이트는 기본 꺼짐이에요 — `/plugin`에서 이 마켓플레이스의 자동 업데이트를 켜 주세요. 플러그인은 버전을 고정하지 않아서 저장소가 바뀌면 새 판이 가요
- Codex는 처음 세션에서 플러그인 훅을 믿을지 물어요. 믿지 않으면 하루 한 번 업데이트만 꺼지고, 스킬은 그대로 돼요. 플러그인 업데이트는 Codex를 다시 열어야 반영돼요
- 회사 관리형 설정(Claude Team Owner)이 있는 조직은 `extraKnownMarketplaces`(`AlphaBrothers-Corp/alphaworks-plugins`) · `enabledPlugins`(`alphaworks@alphaworks`)로 한 번에 넣을 수 있어요. 명령 허락은 플러그인 훅이 해서 허용 줄이 필요 없어요
- 예전 온보딩이 넣은 허용 줄(`Bash(alphaworks …:*)` · `Bash(alphaworks:*)` · `Bash(corp-platform:*)`)은 두어도 돼요. 다만 `Bash(alphaworks:*)`처럼 통째로 여는 줄은 로그 · 다시 배포까지 묻지 않게 하니 지우길 권해요
- CLI 명령은 `alphaworks`예요. 예전 이름 `corp-platform`도 같은 명령이라 그대로 돼요. CLI는 공개 npm `@alphabro/alphaworks-cli`로 받아요(2026-11-19 — 윈도우 스마트 앱 컨트롤이 서명 없는 실행 파일을 막아서). 예전에 실행 파일로 깐 PC(`~/.alphaworks/bin` · `~/.corp-platform/bin`)는 훅이 npm 판이 도는 것을 본 뒤 옛 폴더를 지워요(#1317)
- 하루 한 번 업데이트를 끄려면 `CORP_PLATFORM_NO_AUTO_UPDATE=1` 또는 `~/.alphaworks/no-auto-update` 파일(예전 자리 `~/.corp-platform/no-auto-update`도 돼요). 기록은 `~/.alphaworks/cache/plugin-update.log`

## 원본 · 동기화 (운영자)

원본은 비공개 플랫폼 저장소 `AlphaBrothers-Corp/corp-platform`의 `plugins/marketplace/`이고, 이 공개 저장소 `AlphaBrothers-Corp/alphaworks-plugins`는 그 사본이에요. **이 저장소에서 직접 고치지 않아요** — 원본을 고친 PR이 main에 병합된 뒤 운영자가 맞춰요.

1. 플랫폼 저장소의 main 머리를 받은 깨끗한 worktree에서
2. `gh repo clone AlphaBrothers-Corp/alphaworks-plugins <클론 폴더>`(처음 한 번, 이미 있으면 `git -C <클론 폴더> pull`)
3. `bash scripts/plugins-sync-local.sh <클론 폴더>` — 원본 시험을 돌린 뒤 `.git`만 남기고 원본으로 맞춤(지운 파일도 지움), 바뀐 파일을 보여 줌. 커밋 · push는 하지 않음
4. 클론 폴더에서 `git diff`를 보고 `git add -A && git commit -m "corp-platform@<짧은 해시>에서 맞춤" && git push`

| 자리 | 무엇 |
| --- | --- |
| `.claude-plugin/marketplace.json` | Claude Code 마켓플레이스 `alphaworks` — 플러그인 `alphaworks` |
| `.agents/plugins/marketplace.json` | Codex 마켓플레이스 `alphaworks` — 플러그인 `alphaworks-codex` |
| `plugins/alphaworks/` | Claude Code용 — `.claude-plugin/plugin.json` · `hooks/`(세션 시작 · 세션마다 핵심 규칙 `session-rules.mjs` · 명령 실행 전 자동 허락 `pre-tool-use.mjs` — `alphaworks` · 내 PC `curl` · `dev shot`, 플러그인 폴더 안 읽기, 세션 폴더 아래 앱 폴더 안 고치기 · 허락 목록 명령(읽기만 하는 파이프 · 포트 앞붙임까지), dev shot 그림 읽기) · `skills/alphaworks/SKILL.md`(약 500자 입구) · `start.md`("시작해줘" 때만) |
| `plugins/alphaworks-codex/` | Codex용 — `.codex-plugin/plugin.json`(스킬 · 훅 자리를 적음) · 같은 모양 |

같이 고칠 것 — 플랫폼 저장소의 시험 `scripts/test/plugins.test.ts`가 봄:

- 설치 한 줄은 `packages/agent-kit/src/install.ts` `INSTALL_COMMAND`(훅의 `PACKAGE`는 `CLI_NPM_PACKAGE`)와 같은 글자. MCP 서버는 붙이지 않음(`.mcp.json` 없음 — 2026-12-31 #1299, 앱 만들기는 `alphaworks` 명령)
- 세션 시작 훅 `hooks/session-start.sh` · 세션 규칙 훅 `hooks/session-rules.mjs`는 두 벌이 글자 그대로 같음. 규칙 훅은 세션마다(시작 · 이어 하기 · 비우기 · 줄이기 뒤) 한국어 · 셸 편집 금지 · 읽기 도구 · 화면은 `dev shot`을 맥락에 넣음(#1317 댓글 결정 3 — 스킬 안 문장은 일하는 도중 놓침)
- `plugin.json`에 `version`을 적지 않음(적으면 그 글자를 바꾸기 전까지 업데이트가 안 감)
- 비밀값 · 토큰 · 내부 주소를 넣지 않음 — 공개 저장소
- 제품 이름은 알파웍스, CLI 명령은 `alphaworks`(옛 이름 `corp-platform`은 별칭, #609 — 사용자 설정 파일의 허용 목록은 #1317부터 고치지 않음 — 명령 실행 전 훅이 허락). CLI는 공개 npm(npm 전역 폴더), 옛 실행 파일 자리 `~/.alphaworks/bin` · `~/.corp-platform/bin`은 npm 판이 돌면 훅이 지움(#1317). 패키지 범위 · 환경변수 `CORP_PLATFORM_*`은 그대로
