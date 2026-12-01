#!/usr/bin/env bash
# Vercel's "Ignored Build Step" (vercel.json `ignoreCommand`): exit 0 skips the
# build, 1 builds. A preview is built only when a commit changes something the
# site renders: Blip UI's stories, docs, tests and baselines, the harness's
# docs, the evals, CI and scripts never reach a page. `main` always builds,
# and so does any commit whose base can't be found (better a build too many).
set -u

[ "${VERCEL_GIT_COMMIT_REF:-}" = main ] && exit 1

# The last commit Vercel deployed on this branch, else the parent
base="${VERCEL_GIT_PREVIOUS_SHA:-}"
if [ -z "$base" ] || ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  git fetch -q --depth=50 origin "${VERCEL_GIT_COMMIT_REF:-HEAD}" 2>/dev/null
  if [ -n "$base" ] && git cat-file -e "$base^{commit}" 2>/dev/null; then :
  elif git cat-file -e HEAD^ 2>/dev/null; then base=HEAD^
  else exit 1
  fi
fi

if git diff --quiet "$base" "${VERCEL_GIT_COMMIT_SHA:-HEAD}" -- . \
  ':(exclude)docs' \
  ':(exclude)evals' \
  ':(exclude)tests' \
  ':(exclude).github' \
  ':(exclude).claude' \
  ':(exclude).changeset' \
  ':(exclude)scripts' \
  ':(exclude)*.md' \
  ':(exclude)**/__screenshots__/**' \
  ':(exclude)packages/*/tests' \
  ':(exclude)packages/*/research' \
  ':(exclude)packages/*/cli' \
  ':(exclude)packages/*/.storybook' \
  ':(exclude)packages/*/playwright.config.ts' \
  ':(exclude)packages/**/*.stories.tsx' \
  ':(exclude)packages/**/*.mdx' \
  ':(exclude)packages/**/*.test.ts' \
  ':(exclude)packages/**/*.test.tsx' \
  ':(exclude)packages/**/*.blip-rules.yaml' \
  ':(exclude)packages/**/examples/**'; then
  echo "Nothing the site renders changed since ${base:0:8}: skipped"
  exit 0
fi
echo "The site changed since ${base:0:8}: building"
exit 1
