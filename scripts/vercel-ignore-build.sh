#!/usr/bin/env bash
# Vercel's "Ignored Build Step" (vercel.json `ignoreCommand`): exit 0 skips the
# build, 1 builds. A preview is built only when a commit changes something the
# site renders: Blip UI's stories, docs, tests and baselines, the harness's
# docs, the evals, CI and scripts never reach a page. `main` always builds,
# and so does a push whose base can't be found (better a build too many).
# A branch's first push is compared with where it split off.
# Other branches build only when a commit asks with `[preview]`, see below.
set -u

[ "${VERCEL_GIT_COMMIT_REF:-}" = main ] && exit 1

# Previews only where they are looked at: `blip-harness` after a merge and
# Renovate's bumps, whose build is the check that they still build. Any
# other branch only when a commit asks for one with `[preview]`
case "${VERCEL_GIT_COMMIT_REF:-}" in
  blip-harness | renovate/*) ;;
  *)
    case "${VERCEL_GIT_COMMIT_MESSAGE:-}" in
      *"[preview]"*) exit 1 ;;
      *)
        echo "A feature branch: skipped (put [preview] in a commit's message for one)"
        exit 0
        ;;
    esac
    ;;
esac

head="${VERCEL_GIT_COMMIT_SHA:-HEAD}"

# The last commit Vercel deployed on this branch. One the clone can't reach:
# fetch more of the branch, and build if it's still missing
base="${VERCEL_GIT_PREVIOUS_SHA:-}"
if [ -n "$base" ] && ! git cat-file -e "$base^{commit}" 2>/dev/null; then
  git fetch -q --depth=100 origin "${VERCEL_GIT_COMMIT_REF:-HEAD}" 2>/dev/null
  git cat-file -e "$base^{commit}" 2>/dev/null || exit 1
fi

# None (a branch's first push, or after a force push): compare with where
# it split off `blip-harness` or `main`, whichever is later; neither: build
if [ -z "$base" ]; then
  git fetch -q --filter=blob:none --depth=100 origin "${VERCEL_GIT_COMMIT_REF:-HEAD}" 2>/dev/null
  for parent in main blip-harness; do
    # One fetch each, so a parent that is gone doesn't fail the other
    git fetch -q --filter=blob:none --depth=100 origin "+refs/heads/$parent:refs/ignore-build/$parent" 2>/dev/null
    fork=$(git merge-base "$head" "refs/ignore-build/$parent" 2>/dev/null) || continue
    if [ -z "$base" ] || git merge-base --is-ancestor "$base" "$fork"; then base=$fork; fi
  done
  [ -z "$base" ] && exit 1
fi

# This script decides for its own change too
git diff --quiet "$base" "$head" -- scripts/vercel-ignore-build.sh || exit 1

# Tailwind's `@source './'` in the packages also scans stories, examples and
# MDX, so a change there can add a rule to the site's CSS that no page uses
if git diff --quiet "$base" "$head" -- . \
  ':(exclude)docs' \
  ':(exclude)evals' \
  ':(exclude)tests' \
  ':(exclude).github' \
  ':(exclude).claude' \
  ':(exclude).changeset' \
  ':(exclude)scripts' \
  ':(exclude)*.md' \
  ':(exclude)**/__screenshots__/**' \
  ':(exclude)packages/*/tests/**' \
  ':(exclude)packages/*/research/**' \
  ':(exclude)packages/*/cli/**' \
  ':(exclude)packages/*/.storybook/**' \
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
