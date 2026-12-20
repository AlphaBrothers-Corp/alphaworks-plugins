# 시작해줘 — 처음 한 번 (Claude Code)

순서대로 하고, 끝난 단계는 건너뛴다. 단계가 끝날 때만 한 줄로 알린다(예: "준비하는 중이에요 (2/3 — CLI)"). 사람 손이 필요한 곳(설치 창 · 브라우저 승인 · 비밀번호 창)에서는 멈추고 기다린다. 묻는 것은 설치처럼 사람 PC를 크게 바꾸는 일만이다.

1. **PC 점검 — `alphaworks setup --json`부터** — Node · git · pnpm · Docker · CLI 판을 이 명령 하나가 본다. 버전 확인(`node --version` · `git --version` · `alphaworks --version`)을 따로 먼저 하지 않는다. `alphaworks`를 못 찾을 때(명령 없음)나 setup이 Node · git이 없거나 낮다고 할 때만 아래대로 준비한다.
   **Node와 git** — Node는 22.18 이상이어야 한다(`node --version` · `git --version`으로 확인). 없으면 설치해도 되는지 묻고, 동의하면 설치한다:
   - 맥: `brew`가 있으면 `brew install node`. 없으면 사람에게 https://nodejs.org 에서 LTS 설치 파일을 받아 열게 한다(PC 비밀번호 창은 사람이 넣음). `git`이 없어 "개발자 도구 설치" 창이 뜨면 사람이 **설치**를 누르게 한다
   - 윈도우: `winget install OpenJS.NodeJS.LTS` · git은 `winget install --id Git.Git -e` (관리자 확인 창은 사람이 누름. 깐 뒤 새 창에서 `node --version`)
   - 리눅스: 배포판 패키지 관리자(`sudo`는 사람에게 묻고). Node는 https://nodejs.org 의 LTS(22.18 이상인지 확인)
   GitHub 계정 · 회사 GitHub 초대 · `gh`는 필요 없다 — 저장소 만들기 · 올리기 · 받기는 알파웍스가 한다. 사람에게 GitHub 로그인을 부탁하지 않는다.
2. **CLI** — `alphaworks`가 없으면 네가 직접 설치한다(공개 npm이라 로그인 · 토큰 없음): `npm install -g @alphabro/alphaworks-cli`
   `EACCES`(권한)면 sudo를 쓰지 말고 사람에게 묻고 `npm config set prefix ~/.npm-global` 뒤 `~/.npm-global/bin`을 PATH에 넣고 다시 한다. `ETIMEDOUT` · `ECONNRESET` · `SELF_SIGNED_CERT_IN_CHAIN`이면 회사망이 막은 것이라 우회하지 않고 그 줄을 사람에게 전하고 멈춘다. 이 세션에서 `alphaworks`를 못 찾으면 `npm prefix -g` 폴더의 `bin/alphaworks`(윈도우는 `alphaworks.cmd`)로 부른다.
   깔았으면 `alphaworks setup --json`을 다시 본다. setup 결과에서: 옛 실행 파일 폴더(`old_binary`)는 묻지 않고 그 지우는 줄로 지운다(npm 판이 돈 뒤에만). **pnpm**이 없으면(`next`의 `enable_pnpm`) `corepack enable`을 네가 실행한다(안 되면 `npm install -g pnpm`). 내 PC에서 앱을 띄워 보려면 Docker Desktop도 필요하다 — 없으면 설치를 권한다(사람이 설치 · 첫 실행).
   **윈도우 실행 정책** — `next`에 `powershell_policy`가 있으면 사람이 PowerShell 창에 `alphaworks`를 치면 막힌다. 알리고, 원하면 그 `command`(`Set-ExecutionPolicy -Scope CurrentUser RemoteSigned -Force`)를 `powershell.exe -NoProfile -Command "<command>"`로 실행한다(동의 없이 하지 않음). `command`가 없으면 회사 정책이라 바꿀 수 없다 — 명령 프롬프트나 Git Bash에서 쓰라고 전한다.
3. **알파웍스 연결 — `alphaworks login`** — 이 컴퓨터를 알파웍스에 한 번 연결한다(올리기 · 받기 · 배포 결과 · 로그 · 회사 AI 키).
   연결 확인부터 한다: `alphaworks whoami --json`을 실행한다. `connected`가 true면 로그인을 부탁하지 않고 4번으로 간다. "알 수 없는 명령"이면 `alphaworks self-update --json` 뒤 다시 본다.
   로그인: 사람에게 입력창에 `! alphaworks login`을 치게 한다 — 터미널에 주소와 코드가 나오고 브라우저가 열린다. `!`를 못 쓰는 화면(Claude Desktop 등)이면 네가 `alphaworks login`을 백그라운드로 실행하고, 나온 주소와 코드 두 줄을 사람에게 그대로 전한다.
   사람이 브라우저에서 회사 로그인 · 2단계 인증을 하고, **코드를 직접 넣고**, 컴퓨터 이름이 맞는지 보고 **허용**한다. "다른 곳에서 요청했어요" 경고가 뜨면 이 컴퓨터에서 방금 친 코드가 맞는지 사람이 확인한다.
   로그인은 사람이 혼자 끝낸다. 너는 코드를 브라우저에 대신 넣지 않고, 남에게 받은 코드를 넣으라고 하지 않는다. 비밀번호 · 인증 코드는 묻지 않는다. 끝나면 `alphaworks whoami --json`을 다시 본다. 연결이 안 되면 이 단계를 건너뛰지 않는다.
4. **끝** — "준비 끝났어요. 무엇을 만들까요?"라고 말한다. 사용법 문서(https://portal.corp.ai-team.kr/docs/build/make/)는 사람이 물을 때만 알려 준다. 허용 목록을 더하자고 묻지 않는다 — 이 플러그인이 알아서 허락한다.

준비가 끝나면 `alphaworks guide --json`을 읽고 그 지침대로 일한다. 올리기는 커밋한 뒤 `alphaworks push --json`이다(`git push`가 아님 — 사람은 GitHub 계정이 없다). 앱 등록은 이 대화에서 한다 — 앱 제목과 2단계 인증 필수 여부를 물은 뒤 `alphaworks request --title "<앱 제목>" [--mfa] --json`. 사람의 확인은 AI 도구의 허락 창이다(네가 대신 허용하지 않는다).
