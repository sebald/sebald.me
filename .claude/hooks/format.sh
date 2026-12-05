#!/usr/bin/env bash
# PostToolUse hook for Edit/Write: formats the edited file with oxfmt when
# it handles that kind of file and it lies inside the project. Silent on
# success and on anything it skips, so an edit never waits on a report.
f=$(node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{console.log(JSON.parse(s).tool_input.file_path||"")}catch{}})')
case "$f" in
  *.ts|*.tsx|*.mts|*.cts|*.js|*.jsx|*.mjs|*.cjs|*.json|*.jsonc|*.md|*.mdx|*.css|*.yaml|*.yml) ;;
  *) exit 0 ;;
esac
[ -f "$f" ] || exit 0
root="${CLAUDE_PROJECT_DIR:-$PWD}"
root=$(cd "$root" 2>/dev/null && pwd -P) || exit 0
dir=$(cd "$(dirname "$f")" 2>/dev/null && pwd -P) || exit 0
case "$dir/" in
  "$root"/*) ;;
  *) exit 0 ;;
esac
cd "$root" || exit 0
pnpm exec oxfmt "$f" >/dev/null 2>&1
exit 0
