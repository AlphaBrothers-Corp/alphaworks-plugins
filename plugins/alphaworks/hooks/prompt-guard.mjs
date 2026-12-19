// 보내기 전 확인 (UserPromptSubmit) — 직원 말에 키 모양 글이 있으면 보내지 않고 막음. 키는 복사만 하고 「복사했어」라고 하면
// AI가 `alphaworks secrets import --clipboard <이름>`으로 클립보드에서 알파웍스로 바로 넣음(AI는 값을 보지 않음)
// 읽는 것: 표준 입력 JSON의 prompt 하나. 막을 때만 표준 출력에 {"decision":"block","reason":…}. 무엇을 찾았는지(종류)만 말하고 글은 되풀이하지 않음
// 못 읽거나 오류면 그냥 보냄(막지 않음) — 이 훅이 대화를 멈추게 하지 않게
// 정본 규칙: 알파웍스 저장소 docs/design/mcp.md §93 "21. 비밀값 한 번에 넣기"(#1306)

/** 잘 알려진 키 모양 — 종류 이름만 씀 */
export const KEY_SHAPES = [
  ['Anthropic 키', /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ['OpenAI 키', /\bsk-(?!ant-)(?:proj-|svcacct-)?[A-Za-z0-9_-]{20,}/],
  ['Stripe 키', /\b[sr]k_(?:live|test)_[A-Za-z0-9]{16,}/],
  ['Slack 토큰', /\bxox[abposr]-[A-Za-z0-9-]{10,}/],
  ['Slack 앱 토큰', /\bxapp-[A-Za-z0-9-]{10,}/],
  ['GitHub 토큰', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/],
  ['GitLab 토큰', /\bglpat-[A-Za-z0-9_-]{20,}/],
  ['AWS 키', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['Google API 키', /\bAIza[0-9A-Za-z_-]{35}/],
  ['Google 접근 토큰', /\bya29\.[0-9A-Za-z_-]{20,}/],
  ['npm 토큰', /\bnpm_[A-Za-z0-9]{36}\b/],
  ['알파웍스 연결 토큰', /\bawl_[A-Za-z0-9_-]{40,}/],
  ['인증서 · 개인 키', /-----BEGIN [A-Z]/],
  ['JWT', /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]*/],
];

/** 글자마다 평균 정보량(비트) */
function entropy(s) {
  const counts = new Map();
  for (const ch of s) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  let bits = 0;
  for (const n of counts.values()) {
    const p = n / s.length;
    bits -= p * Math.log2(p);
  }
  return bits;
}

/** 긴 무작위 글자 — 32자 이상, 대문자 · 소문자 · 숫자가 섞이고 고르게 흩어짐. 주소 · data: 덩이 안은 보지 않음(문서 ID 등) */
export function randomRun(text) {
  const stripped = text.replace(/\b(?:https?|ftp|file|data):\S+/gi, ' ');
  for (const [run] of stripped.matchAll(/[A-Za-z0-9_-]{32,}/g)) {
    const upper = (run.match(/[A-Z]/g) ?? []).length;
    const lower = (run.match(/[a-z]/g) ?? []).length;
    const digit = (run.match(/[0-9]/g) ?? []).length;
    if (upper >= 2 && lower >= 2 && digit >= 3 && entropy(run) >= 4) return true;
  }
  return false;
}

/** 찾은 종류 — 없으면 빈 목록 */
export function findKeys(text) {
  const kinds = KEY_SHAPES.filter(([, re]) => re.test(text)).map(([kind]) => kind);
  if (kinds.length === 0 && randomRun(text)) kinds.push('키처럼 보이는 긴 글자');
  return [...new Set(kinds)];
}

export function blockReason(kinds) {
  return [
    `키처럼 보이는 글(${kinds.join(', ')})이 있어서 보내지 않았어요.`,
    '키는 대화창에 붙여 넣지 말고 복사만 해 둔 뒤 「복사했어」라고 말해 주세요. 알파웍스가 클립보드에서 바로 넣고 지워요. AI는 값을 보지 않아요.',
    '키가 여러 개면 파일로 저장해 두고 그 파일 이름을 말해 주세요. 키가 아니면 그 부분을 빼고 다시 보내 주세요.',
  ].join('\n');
}

async function main() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  let prompt;
  try {
    prompt = JSON.parse(raw).prompt;
  } catch {
    return;
  }
  if (typeof prompt !== 'string' || prompt === '') return;
  const kinds = findKeys(prompt);
  if (kinds.length > 0) process.stdout.write(JSON.stringify({ decision: 'block', reason: blockReason(kinds) }));
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('prompt-guard.mjs')) {
  main().catch(() => {
    // 막지 않음
  });
}
