# 알파웍스 플러그인 (Claude Code · Codex)

알파웍스에 앱을 만들고 옮기고 배포할 때 쓰는 플러그인이에요. 플러그인은 얇은 층이고, 일은 `alphaworks` CLI가 해요. AI가 앱을 만들 때는 CLI 하나예요.

| 플러그인 | 도구 | 하는 일 |
| --- | --- | --- |
| `alphaworks` | Claude Code (터미널 · Desktop Code 탭) | CLI가 없으면 npm으로 설치(Node가 있을 때), 하루 한 번 `alphaworks self-update`, "시작해줘" 온보딩(`alphaworks login`)과 지침 스킬 |
| `alphaworks-codex` | Codex CLI · ChatGPT Desktop Codex 모드 | 같은 일 (윈도우는 세션 시작 훅을 건너뛰고 스킬이 PowerShell 설치를 안내) |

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

설치한 뒤 플러그인을 다시 불러와요. Claude Code(터미널)는 입력창에 `/reload-plugins`, Claude Desktop은 앱을 완전히 닫았다가 다시 열어요(데스크톱의 `/reload-plugins`는 플러그인의 MCP 연결을 붙이지 않아요). Codex는 다시 열어요. 그다음 **"시작해줘"** 라고 하면 차례로 해요. 내 손이 필요한 곳(브라우저 승인 · 동의)에서만 멈춰요.

| # | 에이전트가 하는 것 | 내가 할 일 |
| --- | --- | --- |
| 1 | GitHub 도구(`gh`)가 없으면 설치, 로그인 명령 띄우기 | 설치 동의, 브라우저에서 **승인**(회사 조직 계정) |
| 2 | `alphaworks` CLI 설치, PC 점검 | 없음 |
| 3 | 이 컴퓨터를 알파웍스에 연결(`alphaworks login`) | 터미널에 나온 코드를 브라우저에 직접 넣고, 회사 로그인 · 2단계 인증 · **허용** |
| 4 | 명령 허용 목록(사용자 설정)에 앱을 바꾸지 않는 명령만 넣기(로그 · 다시 배포 · 백업은 매번 물음) | 넣을 줄을 보고 동의 |
| 5 | 사용법 문서 알려 주기 | 다음은 알파웍스의 `/docs`(알파웍스 로그인 뒤)에서 「말로 첫 앱 만들기」부터 |

### 플러그인 없이 손으로

플러그인을 못 쓰는 환경이면 같은 일을 두 줄로 해요. CLI 설치(Node 22.18 이상이 먼저 — 윈도우는 `winget install OpenJS.NodeJS.LTS`, 맥 · 리눅스는 https://nodejs.org 의 LTS. 맥 · 리눅스 · 윈도우 같은 줄):

```
npm install -g @alphabro/alphaworks-cli
```

이 컴퓨터를 알파웍스에 연결(나온 코드를 브라우저에 직접 넣어요):

```
alphaworks login
```

예전에 붙인 알파웍스 MCP(`claude mcp add … alphaworks https://mcp.corp.ai-team.kr/mcp` · `codex mcp add alphaworks --url https://mcp.corp.ai-team.kr/mcp`)는 1월 31일까지 그대로 돌지만 앱 만들기에는 이제 쓰지 않아요. claude.ai · ChatGPT에서 앱 기능을 쓰는 연결은 알파웍스 설정 > AI 도구 연결이에요.

다음은 알파웍스의 사용법 문서 `https://portal.corp.ai-team.kr/docs`(직원 로그인 뒤)예요. 「준비하기」 · 「말로 첫 앱 만들기」 순서로 보면 돼요.

- 공개 마켓플레이스라 Claude Code의 자동 업데이트는 기본 꺼짐이에요 — `/plugin`에서 이 마켓플레이스의 자동 업데이트를 켜 주세요. 플러그인은 버전을 고정하지 않아서 저장소가 바뀌면 새 판이 가요
- Codex는 처음 세션에서 플러그인 훅을 믿을지 물어요. 믿지 않으면 하루 한 번 업데이트만 꺼지고, 스킬은 그대로 돼요. 플러그인 업데이트는 Codex를 다시 열어야 반영돼요
- 회사 관리형 설정(Claude Team Owner)이 있는 조직은 `extraKnownMarketplaces`(`AlphaBrothers-Corp/alphaworks-plugins`) · `enabledPlugins`(`alphaworks@alphaworks`) · `permissions.allow`(명령 단위 줄 — 스킬 4단계)로 한 번에 넣을 수 있어요
- 예전 온보딩이 넣은 허용 줄 `Bash(alphaworks:*)` · `Bash(corp-platform:*)`는 로그 · 다시 배포까지 통째로 열어요 — 지우고 "시작해줘"의 명령 단위 줄로 바꾸길 권해요
- CLI 명령은 `alphaworks`예요. 예전 이름 `corp-platform`도 같은 명령이라 그대로 돼요. CLI는 공개 npm `@alphabro/alphaworks-cli`로 받아요(2026-11-19 — 윈도우 스마트 앱 컨트롤이 서명 없는 실행 파일을 막아서). 예전에 실행 파일로 깐 PC(`~/.alphaworks/bin` · `~/.corp-platform/bin`)는 훅이 npm 판을 깐 뒤 옛 폴더를 지우라고 알려요 — 지우는 것은 사람이 정해요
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
| `plugins/alphaworks/` | Claude Code용 — `.claude-plugin/plugin.json` · `.mcp.json` · `hooks/` · `skills/alphaworks/SKILL.md` |
| `plugins/alphaworks-codex/` | Codex용 — `.codex-plugin/plugin.json`(스킬 · MCP · 훅 자리를 적음) · 같은 모양 |

같이 고칠 것 — 플랫폼 저장소의 시험 `scripts/test/plugins.test.ts`가 봄:

- 설치 한 줄 · MCP 주소는 `packages/agent-kit/src/install.ts` `INSTALL_COMMAND`(훅의 `PACKAGE`는 `CLI_NPM_PACKAGE`), 회사 도메인(`mcp.{도메인}/mcp`)과 같은 글자
- 세션 시작 훅 `hooks/session-start.sh`는 두 벌이 글자 그대로 같음
- `plugin.json`에 `version`을 적지 않음(적으면 그 글자를 바꾸기 전까지 업데이트가 안 감)
- 비밀값 · 토큰 · 내부 주소를 넣지 않음 — 공개 저장소
- 제품 이름은 알파웍스, CLI 명령은 `alphaworks`(옛 이름 `corp-platform`은 별칭, #609 — 허용 목록은 #1267부터 `alphaworks` 명령 단위만, 옛 이름 통째 줄은 넣지 않음). MCP 서버 이름도 `alphaworks`(#631 — 예전에 손으로 붙인 `corp-platform`은 그대로 돎). CLI는 공개 npm(npm 전역 폴더), 옛 실행 파일 자리 `~/.alphaworks/bin` · `~/.corp-platform/bin`은 훅이 알아보고 지우라고 알림만(#690). 패키지 범위 · 환경변수 `CORP_PLATFORM_*`은 그대로
