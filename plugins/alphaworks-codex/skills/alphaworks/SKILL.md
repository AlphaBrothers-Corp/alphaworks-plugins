---
name: alphaworks
description: 알파웍스(AlphaWorks)에 앱을 새로 만들거나, 있는 앱을 옮기거나, 배포 · 배포 결과 · 등록 요청을 할 때. "시작해줘", "알파웍스 준비해줘", "앱 만들어줘", "이 앱 알파웍스로 옮겨줘", "배포해줘", "배포 결과 봐줘", "알파웍스 로그인해 줘"라고 하면 쓴다. 예전 이름 "회사 플랫폼"으로 말해도 이것이다.
---

# 알파웍스 (AlphaWorks) — Codex

이 플러그인은 얇은 층이다. 판단과 일은 `alphaworks` CLI가 한다(사람은 알파웍스 화면, AI가 앱을 만들 때는 CLI 하나). 너는 CLI가 준 `say`를 사람에게 그대로 전하고, `ask`를 묻고, `next`를 순서대로 한다.

## 시작해줘 (처음 한 번 — 온보딩)

순서대로 하고, 끝난 단계는 건너뛴다. 단계마다 무엇을 하는지 한 줄로 먼저 말한다. 사람 손이 필요한 곳(브라우저 승인 · 비밀번호 창 · 동의)에서는 멈추고 기다린다.

1. **Node와 git** — `node --version`(22.18 이상) · `git --version`. 없으면 설치해도 되는지 묻고, 동의하면 설치한다:
   - 맥: `brew`가 있으면 `brew install node`. 없으면 사람에게 https://nodejs.org 에서 LTS 설치 파일을 받아 열게 한다(PC 비밀번호 창은 사람이 넣음). `git`이 없어 "개발자 도구 설치" 창이 뜨면 사람이 **설치**를 누르게 한다
   - 윈도우: `winget install OpenJS.NodeJS.LTS` · git은 `winget install --id Git.Git -e` (관리자 확인 창은 사람이 누름. 깐 뒤 새 창에서 `node --version`)
   - 리눅스: 배포판 패키지 관리자(`sudo`는 사람에게 묻고). Node는 https://nodejs.org 의 LTS(배포판 기본 패키지는 낮을 수 있음 — 22.18 이상인지 확인)
   GitHub 계정 · 회사 GitHub 초대 · GitHub 도구(`gh`)는 필요 없다 — 저장소 만들기 · 올리기 · 받기는 알파웍스가 한다(`alphaworks init --create-repo` · `alphaworks push` · `alphaworks pull`). 사람에게 GitHub 로그인을 부탁하지 않는다. GitHub를 직접 쓰는 개발자라면 `gh`는 그 사람이 고르는 것이다.
2. **CLI** — `alphaworks --version`. 안 되면 직접 설치한다(사람에게 부탁하지 않음 — 공개 npm이라 로그인 · 토큰 없음, 맥 · 리눅스 · 윈도우 같은 줄):
   `npm install -g @alphabro/alphaworks-cli`
   `npm`이 없으면 1번의 Node부터. 설치가 `EACCES`(권한)로 끝나면 sudo를 쓰지 말고 사람에게 묻고 `npm config set prefix ~/.npm-global` 뒤 `~/.npm-global/bin`을 PATH에 넣고 다시 한다. `ETIMEDOUT` · `ECONNRESET` · `SELF_SIGNED_CERT_IN_CHAIN`이면 회사망 · 보안 프로그램이 `registry.npmjs.org`를 막은 것이라 우회하지 않고 그 줄을 사람에게 전하고 멈춘다. 설치 뒤 이 세션에서 `alphaworks`를 못 찾으면 `npm prefix -g`가 알려 준 폴더의 `bin/alphaworks`(윈도우는 그 폴더의 `alphaworks.cmd`)로 부른다.
   예전에 실행 파일로 깐 PC(`~/.alphaworks/bin` · `~/.corp-platform/bin`에 `alphaworks` · `corp-platform`이 있음)는 위 한 줄로 깐 뒤 옛 폴더를 지워도 되는지 묻고, 동의하면 지운다(셸 시작 파일의 그 PATH 줄도) — `alphaworks setup`의 `old_binary`가 지울 줄을 알려 준다.
   그다음 `alphaworks setup --json`으로 PC를 점검하고 `say`를 전한다. **pnpm**이 없으면(`next`의 `enable_pnpm`) 그 `command`(`corepack enable`)를 네가 직접 실행한다 — 안 되면 `npm install -g pnpm`(권한 오류면 위 `EACCES`와 같이). 앱 설치 · 내 PC에서 띄워 보기(`pnpm install` · `pnpm dev`)에 필요하다. 내 PC에서 앱을 띄워 볼 때는 Docker Desktop도 필요하다 — 없으면 설치를 권한다(윈도우 `winget install Docker.DockerDesktop`, 맥은 https://www.docker.com/products/docker-desktop/ — 사람이 설치 · 첫 실행).
   **윈도우 실행 정책** — Codex는 윈도우에서 명령을 PowerShell로 돌린다. 윈도우 기본값이면 PowerShell이 npm의 `alphaworks.ps1`을 막아 `alphaworks`가 "스크립트를 실행할 수 없으므로" 오류로 끝난다 — 그때는 `alphaworks.cmd`로 부른다(같은 CLI, 실행 정책을 타지 않음). `setup`의 `next`에 `powershell_policy`가 있으면 사람에게 바꾸는 것(내 계정에서만 스크립트를 허용 · 관리자 권한 필요 없음)을 말하고 동의를 받은 뒤 그 `command`(`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned -Force`)를 실행한다. 동의 없이 실행하지 않는다 — 동의하지 않으면 이 세션 내내 `alphaworks.cmd`로 부른다. `command`가 없으면 회사 정책이 정해 둔 값이라 바꿀 수 없다 — 너는 `alphaworks.cmd`로 부르고, 사람에게는 명령 프롬프트나 Git Bash에서 쓰라고 전한다.
3. **알파웍스 연결 — `alphaworks login`** — 이 컴퓨터를 알파웍스에 한 번 연결한다. 연결하면 앱 저장소를 만들고 · 올리고(`alphaworks push`) · 받을(`alphaworks pull`) 수 있고, 네가 맡은 앱의 지침 · 배포 결과 · 로그를 보고 다시 배포 · 백업할 수 있고, 이 컴퓨터에서 띄운 앱(`pnpm dev`)이 회사 AI 키를 받는다. 비밀값 · 설정 · 등록 · 회사 밖 공개는 여전히 알파웍스 화면에서 사람이 한다.
   연결 확인부터 한다: `alphaworks whoami --json`을 실행한다. `connected`가 true면 로그인을 부탁하지 않고 4번으로 간다. 명령이 없거나 "알 수 없는 명령"이면 2번의 CLI가 오래된 것이니 `alphaworks self-update --json` 뒤 다시 본다.
   로그인: 사람에게 터미널에서 `alphaworks login`을 치게 한다 — 주소와 코드가 나오고 브라우저가 열린다. 네가 실행해야 하면 오래 기다리는 명령이니 나온 주소와 코드 두 줄을 사람에게 먼저 그대로 전한다.
   사람이 브라우저에서 회사 로그인 · 2단계 인증을 하고, **코드를 직접 넣고**, 컴퓨터 이름이 맞는지 보고 **허용**한다. "다른 곳에서 요청했어요" 경고가 뜨면 이 컴퓨터에서 방금 친 코드가 맞는지 사람이 확인한다.
   로그인은 사람이 혼자 끝낸다. 너는 코드를 브라우저에 대신 넣지 않고, 남에게 받은 코드를 넣으라고 하지 않는다. 비밀번호 · 인증 코드는 묻지 않는다. 끝나면 `alphaworks whoami --json`을 다시 본다. "브라우저에서 거부했어요" · "코드 시간이 지났어요"면 처음부터 다시 한다. 연결이 안 되면 이 단계를 건너뛰지 않는다(이게 없으면 배포 결과 · 로그를 못 읽는다).
4. **허용 목록** — 매번 승인을 묻지 않게, 사람에게 무엇을 넣는지 보여 주고 동의를 받은 뒤 `~/.codex/rules/default.rules`에 아래 줄을 더한다(파일이 없으면 만들고, 다른 줄은 건드리지 않음). 저장소 · 앱을 바꾸지 않는 알파웍스 명령이다:
   `prefix_rule(pattern=["alphaworks", "setup"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "self-update"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "whoami"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "login"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "init"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "diagnose"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "fix"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "request"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "dev", "db"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "dev", "env"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "dev", "storage"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "ui"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "iso"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "move", "scan"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "move", "rls"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "move", "openapi"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "move", "status"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "move", "link"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "apps"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "guide"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "status"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "result"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "check"], decision="allow")`
   `prefix_rule(pattern=["alphaworks", "docs"], decision="allow")`
   `alphaworks logs` · `redeploy` · `backups` · `feedback` · `push` · `pull` · `dev run` · `move upload`는 넣지 않는다 — 매번 묻게 한다(로그는 바깥 모델로 가고, 다시 배포 · 백업은 운영 중인 앱을 건드리고, 올리기는 바로 배포가 되고 받기는 내 폴더를 바꾸고, 의견은 사람이 보고 보내야 하고, `dev run`은 아무 명령이나 회사 AI 키와 함께 실행한다). `prefix_rule(pattern=["alphaworks"], …)`처럼 통째로 여는 줄은 넣지 않는다. 예전 온보딩이 넣은 `prefix_rule(pattern=["alphaworks"], decision="allow")` · `prefix_rule(pattern=["corp-platform"], decision="allow")`가 있으면 위 까닭을 말하고 지워도 되는지 묻는다(지우는 것은 사람이 정함).
5. **끝** — 준비됐다고 말하고, 사용법 문서는 알파웍스의 `https://portal.corp.ai-team.kr/docs`(알파웍스 로그인 뒤)라고 알린다. 처음이면 「말로 앱 만들기」(`https://portal.corp.ai-team.kr/docs/build/make/`)를 권한다. 그 문서는 `alphaworks docs search "<찾을 말>" --json` · `alphaworks docs read <쪽 경로> --json`으로 네가 직접 읽을 수 있다. 그리고 무엇을 할지(새 앱 · 있는 앱 옮기기 · 배포 결과 보기) 묻는다.

## 일할 때

- 지침을 먼저 읽는다 — `alphaworks guide --json`(연결했고 맡은 앱이면 그 앱에 맞춘 지침, 아니면 공통 지침). 그 지침의 "배포 흐름"을 따른다. 이 스킬과 다르면 지침이 우선한다.
- 알파웍스 일은 `alphaworks` 명령 하나로 한다 — 올리기 `push`(main → 배포), 받기 `pull`, 맡은 앱 `apps`, 상태 `status`, 배포 결과 `result --wait`, 앱 로그 `logs`, 서버 진단 `check`, 다시 배포 `redeploy`, 백업 `backups`. 예전에 붙인 알파웍스 MCP에는 앱 만들기 도구가 없다 — 그 도구를 찾지 말고 이 명령을 쓴다.
- CLI 명령은 늘 `--json`으로 부른다(응답 계약 — `say` · `ask` · `next`). `next`의 `command`는 그대로 실행해도 되는 다음 명령이다.
- `alphaworks setup` · `diagnose`가 새 CLI를 알리면(`next`의 `update_cli`) 그 `command`(보통 `alphaworks self-update --json`)를 먼저 실행하고 같은 명령을 다시 한다. 이 플러그인도 하루 한 번 세션을 열 때 뒤에서 올린다(맥 · 리눅스 — 윈도우는 그때그때 `self-update`). `self-update`는 npm으로 다시 받는다.
- "로그인한 지 12시간 안에만 돼요"(다시 배포 · 지금 백업)나 "연결되지 않았어요" · "연결이 끊겼어요"가 나오면 사람에게 `alphaworks login`을 다시 하게 한다. 같은 컴퓨터면 연결을 이어 쓴다.
- 앱 등록은 사람이 한다 — `alphaworks request --json`이 준 `registerUrl`(알파웍스 "앱 등록" 화면)을 전하고, 사람이 열어 **등록 요청**을 누르게 한다. 서버가 진단해 문제가 없으면 바로 등록하고 첫 배포까지 한다. 그다음 `alphaworks result --wait --json`으로 결과를 본다.
- 로그 내용은 바깥(다른 서비스 · 이슈 · 채팅방)에 붙이지 않는다. 앱의 환경변수와 `.env.local`은 출력하지 않는다 — 회사 AI 키가 들어 있다.
- 코드를 올릴 때는 커밋한 뒤 `alphaworks push --json`(`git push`가 아님 — 사람은 GitHub 계정이 없다). "다른 변경이 먼저 올라가 있어요"면 `alphaworks pull --json` → `git merge origin/main`(겹치면 두 변경을 다 살려 고침) → 다시 `push`. 강제로 덮어쓰지 않는다. 커밋 이름은 init · pull이 맞춰 둔 조직도 이름 · 회사 이메일 그대로 둔다.
- 사람만 할 수 있는 것(브라우저 승인 · `alphaworks login`의 코드 넣기 · 비밀값 넣기 · 알파웍스 등록 요청)은 대신하지 않는다. 비밀값 값은 받지 않는다 — 알파웍스 앱 관리 > 설정 > 비밀값에 사람이 넣는다.
