// 명령 실행 전 훅 — 알파웍스 명령 중 뜻 있는 것만 사람에게 묻고 나머지는 자동 허락 (#1317)
// WHY: 사용자 설정 파일(~/.claude/settings.json)에 허용 줄을 더하지 않고, 플러그인이 켜져 있을 때만 허락함. 플러그인을 끄면 같이 꺼짐
// 허락하는 꼴은 셋: `alphaworks <허락 목록의 명령> [인자…]` 한 줄 · 내 PC 앱으로 가는 `curl` 한 줄 · 내 PC 화면 찍기 `alphaworks dev shot <주소>`(앞에 `cd <경로> && ` 하나까지). 셸 특수 문자(; & | < > $ ` \ ( ) { } * ? [ ] ! 줄바꿈)가 있으면 손대지 않음(curl은 작은따옴표 안의 JSON만 됨)
// 계속 묻는 것: push(올리면 배포) · request(등록) · redeploy · backups --now(지금 백업) · 복원(move link --action data_restore|data_revert|rollback) · feedback · dev run(아무 명령이나 회사 AI 키와) · move upload · move data(데이터 옮기기 — #1302) · rollback(되돌리기 확인 페이지 — #1301) · secrets import · remove(비밀값 — #1306) · logout · 그 밖 모르는 명령
// 2026-12-19 사용자 결정(#1317 댓글): logs · 백업 목록 · 보기는 자동 허락 — 백업 중 바꾸는 것(지금 백업 · 복원)만 허락 창. 보기/바꾸기는 하위 명령 · 인자로 가름
// 읽기(Read)는 이 플러그인 폴더 안 파일만 자동 허락 — 시작 지침 `skills/alphaworks/start.md`를 읽을 때 허락 창이 뜨던 것(#1326). 실제 자리(심볼릭 링크를 푼 곳)가 폴더 안일 때만
// 앱 폴더 안 일(#1326 B): 세션 폴더 아래 앱 폴더(`.catalog/module.yaml`) 안 파일 고치기 · `cd <앱> && <허락 목록 명령>` — 아래 "앱 폴더 안 일"
// NOTE: 허락이 아니면 아무것도 출력하지 않음 — Claude Code가 평소대로(설정 · 허락 창) 판단. 거부는 하지 않음
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

/** 자동 허락 — 저장소 · 운영 중인 앱을 바꾸지 않거나, 사람이 따로 확인하지 않아도 되는 명령 */
const ALLOW = new Set(['setup', 'self-update', 'whoami', 'login', 'init', 'diagnose', 'fix', 'ui', 'iso', 'apps', 'guide', 'status', 'result', 'check', 'docs', 'pull', 'explain', 'version', 'help', 'agents-md', 'logs', 'backups']);
/** 바꾸는 인자 — 있으면 묻게 둠: 지금 백업 · 복원 확인 페이지 */
const CHANGES = { backups: (a) => a.some((x) => x === '--now' || x.startsWith('--now=')), move: (a) => ['data_restore', 'data_revert', 'rollback'].includes(optionValue(a, '--action') ?? '') };

/** `--이름 값` · `--이름=값`의 값 — 여러 번 적었으면 바꾸는 값(복원)이 하나라도 있을 때 그 값(어느 것을 CLI가 쓰든 묻게) */
function optionValue(args, name) {
  const vals = [];
  args.forEach((x, i) => {
    if (x === name) vals.push(args[i + 1]);
    else if (x.startsWith(`${name}=`)) vals.push(x.slice(name.length + 1));
  });
  return vals.find((v) => ['data_restore', 'data_revert', 'rollback'].includes(v ?? '')) ?? vals[0];
}
/** 둘째 낱말까지 보는 명령 — 허락하는 것만 */
const SUB = { dev: new Set(['db', 'env', 'storage']), move: new Set(['scan', 'rls', 'openapi', 'status', 'link']) };
const UNSAFE = /[;&|<>$`\\(){}*?[\]!\n\r]/;
const PLAIN = /^[\p{L}\p{N}_./:=@,+%~-]+$/u;

/**
 * 낱말로 나눔 — 낱말 사이는 빈칸, 낱말 하나는 통째로 '…'(안은 글자 그대로) · "…"(안에 $ ` \ ! 없음) · 특수 문자 없는 글자 중 하나.
 * 붙여 쓴 따옴표(`a'b'`)는 못 나눔 — 셸이 한 낱말로 이어 붙여 검사와 실제가 달라지므로. 못 나누면 undefined
 */
export function words(command) {
  const out = [];
  const re = /(?:^\s*|\s+)(?:'([^']*)'|"([^"$`\\!]*)"|([\p{L}\p{N}_./:=@,+%~-]+))(?=\s|$)/uy;
  let m;
  let at = 0;
  while (at < command.length && (m = re.exec(command))) {
    at = re.lastIndex;
    out.push(m[1] ?? m[2] ?? m[3]);
  }
  if (command.slice(at).trim()) return undefined;
  return out;
}

/** 내 PC 앱 주소 — localhost · 127.0.0.1 · [::1]만, 사용자 정보(`@`) · 조각(`#`) · 묶음(`{}` · `[]` 글롭) 없이 */
const LOCAL_URL = /^(?:https?:\/\/)?(?:localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?(?:\/[\p{L}\p{N}_.~\/%=&?:,+-]*)?$/u;
/** 값을 받는 curl 옵션 — 값이 `@`로 시작하면(파일 읽기) 허락하지 않음 */
const CURL_VALUE = new Set(['-X', '--request', '-H', '--header', '-d', '--data', '--data-raw', '--json', '-m', '--max-time', '-w', '--write-out']);
/** 값 없는 curl 옵션 — 조용히 · 오류 보이기 · 머리 보이기 · 실패 코드 */
const CURL_FLAG = /^-[sSifv]+$|^--(?:silent|show-error|include|fail|verbose)$/;

/**
 * `curl` — 내 PC에서 띄운 앱만(#1317 댓글 2, 화면 확인 · API 시험). 주소는 모두 내 PC여야 하고 옵션은 위 목록만:
 * 파일 쓰기(-o · -O · -D · --output) · 파일 읽기(-T · -K · `@파일`) · 다른 곳으로 따라가기(-L) · 프록시는 허락하지 않음
 */
function curlAllowed(args) {
  let urls = 0;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (CURL_FLAG.test(a)) continue;
    if (CURL_VALUE.has(a)) {
      const v = args[++i];
      if (v === undefined || v.startsWith('@')) return false;
      continue;
    }
    if (a.startsWith('-') || !LOCAL_URL.test(a)) return false;
    urls++;
  }
  return urls > 0;
}

/**
 * `alphaworks dev shot <내 PC 주소> [--click <글자>]… [--json]`(#1317 댓글 결정 3) — 화면 찍기. 주소에 `?` · `&`가 있어 셸 특수 문자 검사 대신
 * 낱말 나누기(따옴표 안만)와 주소 검사로 가름. CLI도 내 PC 주소만 받음
 */
function shotAllowed(args) {
  let urls = 0;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--json') continue;
    if (a === '--click') {
      if (args[++i] === undefined) return false;
      continue;
    }
    if (a.startsWith('-') || !LOCAL_URL.test(a)) return false;
    urls++;
  }
  return urls === 1;
}

/** 이 명령을 자동 허락하는가 */
export function allowed(command) {
  if (typeof command !== 'string' || command.length > 2000) return false;
  let rest = command.trim();
  // 앞의 `cd <경로> && ` 하나 — &&를 떼고 나머지만 검사
  const cd = /^cd\s+('[^']*'|"[^"]*"|[^\s'"]+)\s*&&\s*/.exec(rest);
  if (cd) {
    if (UNSAFE.test(cd[1]) || !words(cd[1])) return false;
    rest = rest.slice(cd[0].length);
  }
  const w = words(rest);
  if (w?.[0] === 'curl') return curlAllowed(w.slice(1));
  if ((w?.[0] === 'alphaworks' || w?.[0] === 'alphaworks.cmd') && w[1] === 'dev' && w[2] === 'shot') return shotAllowed(w.slice(3));
  if (UNSAFE.test(rest)) return false;
  if (!w || w.length === 0 || (w[0] !== 'alphaworks' && w[0] !== 'alphaworks.cmd')) return false;
  const args = w.slice(1);
  // 명령은 첫 낱말 · 하위 명령은 바로 다음 낱말만 — 옵션 값(`--app push` 등)이 명령처럼 보이는 꼴을 허락하지 않음
  if (args.length === 0 || args[0].startsWith('-')) return args.length > 0 && args.every((a) => ['--version', '-v', '--help', '-h'].includes(a));
  const [cmd, sub] = args;
  if (Object.hasOwn(CHANGES, cmd) && CHANGES[cmd](args)) return false;
  if (Object.hasOwn(SUB, cmd)) return sub !== undefined && SUB[cmd].has(sub);
  return ALLOW.has(cmd);
}

/** 이 플러그인 폴더(hooks/의 한 칸 위) — 훅 파일 자리에서 셈(환경변수에 기대지 않음) */
const PLUGIN_ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

/** 이 Read를 자동 허락하는가 — 절대 경로이고, 실제 자리가 플러그인 폴더 안 */
export function readAllowed(filePath, root = PLUGIN_ROOT) {
  if (typeof filePath !== 'string' || !isAbsolute(filePath)) return false;
  let real;
  let base;
  try {
    real = realpathSync(filePath);
    base = realpathSync(root);
  } catch {
    return false;
  }
  const rel = relative(base, real);
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel) && !rel.split(sep).includes('..');
}

/*
 * 앱 폴더 안 일(#1326 B) — 직원은 빈 폴더에서 세션을 열고 `alphaworks init`이 그 아래에 앱 폴더를 만듦. Claude Code는 세션을 연 폴더의
 * `.claude/settings.json`만 읽어 앱 폴더의 허락 목록 · acceptEdits가 첫 세션에 먹지 않음 → 훅이 같은 범위를 허락함.
 * 앱 폴더 = 세션 폴더 자체이거나 그 아래이며 `.catalog/module.yaml`이 있는 폴더. 실제 자리(심볼릭 링크를 푼 곳)로 판정
 * 그대로 묻는 것: 앱 폴더 밖 · `.env*`(값이 든 설정) · `.git/` 안 · `.claude/` 안(허락 설정을 스스로 넓히지 않게)
 */

/** 앱 폴더 허락 목록 — 정본 agent-kit `AGENT_ALLOW`와 같음(scripts/test/plugins.test.ts가 견줌). 플러그인은 따로 배포돼 가져오지 않음 */
export const APP_ALLOW = ['pnpm install', 'pnpm typecheck', 'pnpm test', 'pnpm dev', 'pnpm openapi', 'pnpm example:remove', 'pnpm db:migrate', 'git add', 'git commit', 'git status', 'git diff', 'git log', 'git show', 'git rev-parse', 'sed -n', 'grep', 'head', 'tail', 'wc', 'ls'];
/** 앞붙임으로 허락하는 환경변수 — 포트 숫자만 */
const PORT_ENV = /^(?:WEB_PORT|API_PORT|PORT)=\d{1,5}$/;
/** 앱 명령 · alphaworks 명령 뒤 파이프로 받는 읽기만 하는 거르개 */
const FILTERS = new Set(['grep', 'head', 'tail', 'wc']);
/** 앱 폴더 안이어도 묻는 자리 — 경로 낱말 하나라도 */
const GUARDED = (part) => part === '.git' || part === '.claude' || part.startsWith('.env');

/** 실제 자리 — 아직 없는 파일(새 파일)은 있는 가장 가까운 윗폴더를 풀고 남은 이름을 붙임. 못 풀면 undefined */
function realPath(p) {
  const rest = [];
  let at = p;
  for (;;) {
    try {
      return [realpathSync(at), ...rest.reverse()].join(sep);
    } catch {
      const up = dirname(at);
      if (up === at) return undefined;
      rest.push(at.slice(up.length).replace(/^[\\/]+/, ''));
      at = up;
    }
  }
}

/** 세션 폴더(`cwd`) 아래 상대 경로 — 밖이면 undefined */
function inside(real, base) {
  const rel = relative(base, real);
  if (rel === '') return '';
  if (rel.startsWith('..') || isAbsolute(rel) || rel.split(sep).includes('..')) return undefined;
  return rel;
}

/**
 * 이 자리를 품은 앱 폴더 — 자리에서 위로 올라가며 `.catalog/module.yaml`을 찾음. 앱 폴더가 세션 폴더 안이거나, 세션 폴더가 앱 폴더 안일 때만
 * (`cwd`는 셸이 `cd`로 옮긴 지금 폴더라 앱 안 하위 폴더일 수 있음). 자리에서 앱 폴더까지의 상대 경로를 줌
 */
function appFolder(real, base) {
  let dir = real;
  for (;;) {
    if (existsSync(join(dir, '.catalog', 'module.yaml'))) {
      if (inside(dir, base) === undefined && inside(base, dir) === undefined) return undefined;
      return { dir, rel: relative(dir, real) };
    }
    const up = dirname(dir);
    if (up === dir) return undefined;
    dir = up;
  }
}

/** 이 고치기(Edit · Write · MultiEdit)를 자동 허락하는가 — 절대 경로이고, 세션 폴더 아래 앱 폴더 안이며 묻는 자리가 아님 */
export function editAllowed(filePath, cwd) {
  if (typeof filePath !== 'string' || !isAbsolute(filePath) || typeof cwd !== 'string' || !isAbsolute(cwd)) return false;
  if (filePath.split(/[\\/]/).includes('..')) return false;
  const base = realPath(cwd);
  const real = realPath(filePath);
  if (!base || !real) return false;
  const app = appFolder(real, base);
  if (!app || app.rel === '') return false;
  return !app.rel.split(sep).some(GUARDED);
}

/**
 * 이 명령을 앱 폴더 허락 목록으로 자동 허락하는가 — `cd <앱 폴더(안)> && <허락 목록 명령>` 꼴, 또는 세션 폴더가 앱 폴더일 때 `cd` 없이.
 * 낱말 나누기가 되어야 함(따옴표 밖 셸 특수 문자 없음). 인자에 절대 경로 · `~` · `..` · 묻는 자리(`.env*` 등)가 있으면 묻게 둠 — 앱 폴더 밖을 읽지 않게
 */
export function appCommandAllowed(command, cwd) {
  if (typeof command !== 'string' || command.length > 2000 || typeof cwd !== 'string' || !isAbsolute(cwd)) return false;
  const base = realPath(cwd);
  if (!base) return false;
  let rest = command.trim();
  let dir = base;
  const cd = /^cd\s+('[^']*'|"[^"]*"|[^\s'"]+)\s*&&\s*/.exec(rest);
  if (cd) {
    const target = words(cd[1]);
    if (!target || target.length !== 1 || UNSAFE.test(target[0]) || target[0].startsWith('~')) return false;
    const resolved = realPath(isAbsolute(target[0]) ? target[0] : join(base, target[0]));
    if (!resolved) return false;
    dir = resolved;
    rest = rest.slice(cd[0].length);
  }
  const app = appFolder(dir, base);
  if (!app || app.rel.split(sep).some(GUARDED)) return false;
  const w = words(rest);
  // 앞붙임 환경변수는 포트만(`WEB_PORT=5183 API_PORT=8093 pnpm dev` — 다른 앱이 포트를 쓰고 있을 때)
  while (w && w.length > 1 && PORT_ENV.test(w[0])) w.shift();
  if (!w || w.length === 0) return false;
  const line = w.join(' ');
  const rule = APP_ALLOW.find((r) => line === r || line.startsWith(`${r} `));
  if (!rule) return false;
  return w.slice(rule.split(' ').length).every(safeArg);
}

/** 인자가 앱 폴더 밖 · 묻는 자리를 가리키지 않는가 */
const safeArg = (a) => !isAbsolute(a) && !a.startsWith('~') && !a.split(/[\\/=]/).some((p) => p === '..' || GUARDED(p));

/**
 * 따옴표 밖의 `&&` · `||` · `;`(목록)와 `|`(파이프)로 나누고 `2>&1`은 뗌 — [[단계, …], …]. 닫히지 않은 따옴표 · 빈 단계면 undefined.
 * 그 밖의 셸 특수 문자는 단계에 남아 낱말 나누기가 거부함
 */
export function split(command) {
  const lists = [];
  let pipe = [];
  let cur = '';
  let quote;
  const end = (list) => {
    pipe.push(cur.trim());
    cur = '';
    if (list) {
      lists.push(pipe);
      pipe = [];
    }
  };
  for (let i = 0; i < command.length; i++) {
    const c = command[i];
    if (quote) {
      cur += c;
      if (c === quote) quote = undefined;
    } else if (c === "'" || c === '"') {
      quote = c;
      cur += c;
    } else if ((c === '&' && command[i + 1] === '&') || (c === '|' && command[i + 1] === '|')) {
      end(true);
      i++;
    } else if (c === ';') end(true);
    else if (c === '|') end(false);
    else if (command.startsWith('2>&1', i) && (i === 0 || /\s/.test(command[i - 1])) && (i + 4 === command.length || /[\s;|&]/.test(command[i + 4]))) i += 3;
    else cur += c;
  }
  if (quote) return undefined;
  end(true);
  return lists.some((p) => p.some((x) => !x)) ? undefined : lists;
}

/** 포트를 쓰는 프로그램 보기 — `lsof -nP -iTCP:<포트> -sTCP:LISTEN` 꼴만(읽기만). 프로세스 · 파일을 보는 옵션(-p · -d · 경로)은 안 됨 */
const LSOF_ARG = /^(?:-[nPt]+|-[nPt]*iTCP(?::\d{1,5})?|-[nPt]*i:\d{1,5}|-sTCP:LISTEN)$/;
const portCheck = (w) => w[0] === 'lsof' && w.length > 1 && w.slice(1).every((a) => LSOF_ARG.test(a));

/**
 * 여러 명령 — `cd <폴더>`(맨 앞 하나) 다음 `&&` · `||` · `;`로 이은 줄마다, 머리는 위의 허락(alphaworks · 내 PC curl · 앱 허락 목록) · `echo` · 포트 보기 `lsof`,
 * 파이프 뒤는 읽기만 하는 거르개(grep · head · tail · wc — 인자가 앱 밖 · 묻는 자리가 아님)만. `2>&1`은 됨, 그 밖의 넘기기(`>` 등)는 안 됨
 */
export function bashAllowed(command, cwd) {
  if (typeof command !== 'string' || command.length > 2000) return false;
  if (allowed(command) || appCommandAllowed(command, cwd)) return true;
  const lists = split(command);
  if (!lists) return false;
  let prefix = '';
  const first = lists[0].length === 1 ? words(lists[0][0]) : undefined;
  if (first?.[0] === 'cd') {
    if (first.length !== 2 || lists.length < 2) return false;
    prefix = `${lists[0][0]} && `;
    lists.shift();
  }
  return lists.every(([head, ...filters]) => {
    const w = words(head);
    if (!w || w.length === 0 || w[0] === 'cd') return false;
    const headOk = w[0] === 'echo' ? w.slice(1).every((a) => PLAIN.test(a)) : portCheck(w) || allowed(prefix + head) || appCommandAllowed(prefix + head, cwd);
    return headOk && filters.every((f) => {
      const fw = words(f);
      return !!fw && FILTERS.has(fw[0]) && fw.slice(1).every(safeArg);
    });
  });
}

/** dev shot이 그림을 두는 폴더 — CLI `packages/cli/src/dev/shot.ts`와 같은 자리(임시 폴더 아래 alphaworks-shot) */
const SHOT_DIR = join(tmpdir(), 'alphaworks-shot');

/** 이 Read를 자동 허락하는가 — 플러그인 폴더 안, 또는 dev shot 그림(그 폴더 바로 아래 .png) */
export function readAllowedAny(filePath, shotDir = SHOT_DIR) {
  if (readAllowed(filePath)) return true;
  if (typeof filePath !== 'string' || !isAbsolute(filePath) || !filePath.endsWith('.png')) return false;
  try {
    return dirname(realpathSync(filePath)) === realpathSync(shotDir);
  } catch {
    return false;
  }
}

const allow = (reason) => process.stdout.write(`${JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'allow', permissionDecisionReason: `알파웍스 플러그인 — ${reason}` } })}\n`);

function main() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return;
  }
  const tool = input?.tool_name;
  if (tool === 'Read') {
    if (readAllowedAny(input?.tool_input?.file_path)) allow('플러그인 폴더 안 지침 · dev shot 그림 읽기');
    return;
  }
  if (tool === 'Edit' || tool === 'Write' || tool === 'MultiEdit') {
    if (editAllowed(input?.tool_input?.file_path, input?.cwd)) allow('세션 폴더 아래 앱 폴더 안 파일 고치기');
    return;
  }
  if (tool !== 'Bash') return;
  const command = input?.tool_input?.command;
  if (bashAllowed(command, input?.cwd)) allow('운영 중인 앱을 바꾸지 않는 alphaworks 명령 · 내 PC 앱 curl · 앱 폴더 허락 목록 명령');
}

// 시험은 allowed · words · readAllowed만 가져다 씀 — 훅으로 실행될 때만 stdin을 읽음
if (process.argv[1]?.endsWith('pre-tool-use.mjs')) main();
