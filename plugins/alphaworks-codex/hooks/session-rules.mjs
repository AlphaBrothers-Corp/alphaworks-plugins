// 세션 시작 훅 — 핵심 규칙을 세션마다(시작 · 이어 하기 · 비우기 · 줄이기 뒤) 맥락에 넣음 (#1317 댓글 결정 3)
// WHY: 흐름 시험 v3(2026-12-19)에서 스킬 안 문장을 일하는 도중 놓침 — 영어 혼잣말 17줄, 셸로 파일 읽기 약 8번, 화면 보려고 브라우저 스크립트 약 9번
// Claude Code · Codex 두 벌이 글자 그대로 같음(scripts/test/plugins.test.ts). 출력은 JSON hookSpecificOutput.additionalContext 한 줄 — 둘 다 받는 꼴
// NOTE: 규칙은 짧게 — 세부는 alphaworks guide(정본 packages/agent-kit/src/guide.ts "꼭 지킬 것")
export const RULES = [
  '알파웍스 플러그인 — 이 세션 내내 지킬 것:',
  '- 사람에게 보이는 말은 모두 한국어, 쉬운 "~해요"다. 작업 중 한 줄 알림 · 다음에 할 일을 밝히는 말도 한국어로 쓴다. 영어로 혼잣말하지 않는다.',
  '- 파일 만들기 · 고치기는 편집 도구로만 한다. `sed -i` · `cat >` · `python3 - <<EOF` · `node -e`로 파일을 쓰지 않는다.',
  '- 파일 읽기는 읽기 도구로 한다. `cat` · `for … cat` 같은 셸 묶음 읽기를 쓰지 않는다. 찾기는 `grep` 한 줄.',
  '- 내 PC에서 띄운 앱 화면은 `alphaworks dev shot <주소> [--click <글자>] --json`으로만 본다. 브라우저 스크립트를 짜지 않는다. 앱이 뜰 때까지 `dev shot`이 기다리니 `sleep`으로 기다리지 않는다. 확인이 끝나면 띄운 `pnpm dev`를 끈다.',
  '- 알파웍스 일은 `alphaworks guide --json`의 지침대로 한다.',
].join('\n');

if (process.argv[1]?.endsWith('session-rules.mjs')) {
  process.stdout.write(`${JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: RULES } })}\n`);
}
