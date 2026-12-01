#!/usr/bin/env bash
# PostToolUse hook for Edit/Write: formats the edited file with oxfmt when
# it handles that kind of file. Silent on success and on anything it skips,
# so an edit never waits on a formatting report.
f=$(node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).tool_input.file_path||"")}catch{}})')
case "$f" in
  *.ts|*.tsx|*.mts|*.cts|*.js|*.jsx|*.mjs|*.cjs|*.json|*.jsonc|*.md|*.mdx|*.css|*.yaml|*.yml) ;;
  *) exit 0 ;;
esac
[ -f "$f" ] || exit 0
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
pnpm exec oxfmt "$f" >/dev/null 2>&1
exit 0
