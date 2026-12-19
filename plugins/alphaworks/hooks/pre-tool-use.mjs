// 명령 실행 전 훅 — 알파웍스 명령 중 뜻 있는 것만 사람에게 묻고 나머지는 자동 허락 (#1317)
// WHY: 사용자 설정 파일(~/.claude/settings.json)에 허용 줄을 더하지 않고, 플러그인이 켜져 있을 때만 허락함. 플러그인을 끄면 같이 꺼짐
// 허락하는 꼴은 셋: `alphaworks <허락 목록의 명령> [인자…]` 한 줄 · 내 PC 앱으로 가는 `curl` 한 줄 · 내 PC 화면 찍기 `alphaworks dev shot <주소>`(앞에 `cd <경로> && ` 하나까지). 셸 특수 문자(; & | < > $ ` \ ( ) { } * ? [ ] ! 줄바꿈)가 있으면 손대지 않음(curl은 작은따옴표 안의 JSON만 됨)
// 계속 묻는 것: push(올리면 배포) · request(등록) · redeploy · backups --now(지금 백업) · 복원(move link --action data_restore|data_revert|rollback) · feedback · dev run(아무 명령이나 회사 AI 키와) · move upload · move data(데이터 옮기기 — #1302) · rollback(되돌리기 확인 페이지 — #1301) · secrets import · remove(비밀값 — #1306) · logout · 그 밖 모르는 명령
// 2026-12-19 사용자 결정(#1317 댓글): logs · 백업 목록 · 보기는 자동 허락 — 백업 중 바꾸는 것(지금 백업 · 복원)만 허락 창. 보기/바꾸기는 하위 명령 · 인자로 가름
// NOTE: 허락이 아니면 아무것도 출력하지 않음 — Claude Code가 평소대로(설정 · 허락 창) 판단. 거부는 하지 않음
import { readFileSync } from 'node:fs';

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

function main() {
  let input;
  try {
    input = JSON.parse(readFileSync(0, 'utf8'));
  } catch {
    return;
  }
  if (input?.tool_name !== 'Bash' || !allowed(input?.tool_input?.command)) return;
  process.stdout.write(`${JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'allow', permissionDecisionReason: '알파웍스 플러그인 — 운영 중인 앱을 바꾸지 않는 alphaworks 명령 · 내 PC 앱 curl' } })}\n`);
}

// 시험은 allowed · words만 가져다 씀 — 훅으로 실행될 때만 stdin을 읽음
if (process.argv[1]?.endsWith('pre-tool-use.mjs')) main();
