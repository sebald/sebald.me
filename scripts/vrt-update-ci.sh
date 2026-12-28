#!/usr/bin/env sh
# Regenerate the screenshot baselines in CI instead of local Docker. Starts
# the "Update Visual Baselines" workflow for the current branch, pulls the
# commit it pushes and approves the pull request checks for that commit
# (GitHub holds runs triggered by GITHUB_TOKEN pushes for approval).
#
#   scripts/vrt-update-ci.sh [--suite <all|site|blip-ui|game>[,...]]
#
# Without --suite the suites are picked from what the branch changed (see
# `suites_for`). Needs a clean tree and the branch pushed as it is: the
# workflow commits on top of origin/<branch>. If the branch moves while the
# run is going, the run is cancelled instead of failing at its push.
set -eu

SUITE=""
while [ $# -gt 0 ]; do
  case "$1" in
    --suite)
      SUITE="${2:-}"
      shift 2
      ;;
    *)
      echo "Usage: $0 [--suite all|site|blip-ui|game[,...]]" >&2
      exit 2
      ;;
  esac
done

BRANCH=$(git branch --show-current)

if [ "$BRANCH" = "main" ]; then
  echo "Baselines change through pull requests, switch to a branch first." >&2
  exit 1
fi

if [ -n "$(git status --porcelain)" ]; then
  echo "The working tree is not clean. Commit or set aside your changes first: the workflow updates the pushed commit, and the pull afterwards needs a clean tree." >&2
  exit 1
fi

git fetch --quiet origin "$BRANCH"
if [ "$(git rev-parse HEAD)" != "$(git rev-parse "origin/$BRANCH")" ]; then
  echo "HEAD is not origin/$BRANCH. Push '$BRANCH' (or pull it) first, CI updates the baselines of the pushed commit." >&2
  exit 1
fi

# The suites a branch's changes can move pixels in. The site's, Blip UI's
# (its stories) and the game's screens; the game's paths are .github/workflows/game.yml's,
# with Blip UI narrowed to its src (stories, tests and docs don't draw the
# screens). Baselines themselves never count.
suites_for() {
  site=0 blip=0 game=0
  while IFS= read -r file; do
    case "$file" in
      */__screenshots__/* | "") continue ;;
      pnpm-lock.yaml | .github/workflows/visual-update.yml | .github/workflows/visual.yml)
        site=1 blip=1 game=1
        ;;
      .github/workflows/blip-ui-visual.yml) blip=1 ;;
      .github/workflows/game.yml | playwright.game.config.ts | tests/game/* | packages/pushback/* | packages/postmortem/*)
        game=1
        ;;
      packages/blip-ui/src/*.mdx | packages/blip-ui/src/*.test.* | packages/blip-ui/src/*.stories.* | packages/blip-ui/src/*/examples/*)
        blip=1
        ;;
      packages/blip-ui/src/*)
        blip=1 game=1
        ;;
      packages/blip-ui/*) blip=1 ;;
      packages/* | docs/* | .changeset/* | scripts/* | evals/* | .claude/* | *.md) ;;
      *) site=1 ;;
    esac
  done
  if [ $site = 1 ] && [ $blip = 1 ] && [ $game = 1 ]; then
    echo all
    return
  fi
  out=""
  [ $site = 1 ] && out="site"
  [ $blip = 1 ] && out="${out:+$out,}blip-ui"
  [ $game = 1 ] && out="${out:+$out,}game"
  echo "$out"
}

if [ -z "$SUITE" ]; then
  BASE=$(gh pr view --json baseRefName --jq .baseRefName 2>/dev/null || echo main)
  git fetch --quiet origin "$BASE"
  SUITE=$(git diff --name-only "origin/$BASE...HEAD" | suites_for)
  if [ -z "$SUITE" ]; then
    echo "No change against origin/$BASE touches a baseline. Name the suites with --suite to force one."
    exit 0
  fi
fi

BEFORE=$(git rev-parse HEAD)

URL=$(gh workflow run visual-update.yml --ref "$BRANCH" -f "suite=$SUITE" 2>&1 |
  grep -o 'https://[^ ]*/actions/runs/[0-9]*')
RUN="${URL##*/}"
echo "Updating baselines ($SUITE): $URL"

# The workflow's own commit moves origin/<branch> too: a single commit of
# the bot on top of BEFORE, with its subject. Anything else is somebody else's push.
BOT=""
FAILED=""
# Watch by polling, so a branch that moves under the run is noticed: the
# workflow's push would be rejected, and its work is for a stale commit
# A dropped connection is no reason to stop watching: try again, but give
# up after about 5 minutes of failures in a row (a deleted branch, an
# expired login)
MISSES=0
miss() {
  MISSES=$((MISSES + 1))
  if [ "$MISSES" -ge 30 ]; then
    echo "Lost track of the run (GitHub or the branch could not be reached for 5 minutes). See $URL" >&2
    exit 1
  fi
}
while :; do
  sleep 10
  git fetch --quiet origin "$BRANCH" || { miss; continue; }
  TIP=$(git rev-parse "origin/$BRANCH")
  if [ "$TIP" != "$BEFORE" ] && [ "$TIP" != "$BOT" ]; then
    if [ "$(git rev-parse "$TIP^" 2>/dev/null)" = "$BEFORE" ] &&
      [ "$(git log -1 --format=%an "$TIP")" = "github-actions[bot]" ] &&
      [ "$(git log -1 --format=%s "$TIP")" = "test: update VRT baselines" ]; then
      BOT="$TIP"
    else
      gh run cancel "$RUN" >/dev/null 2>&1 || true
      echo "origin/$BRANCH moved while the baselines were updating, so the run was cancelled. Pull, then run this again." >&2
      exit 1
    fi
  fi
  STATE=$(gh run view "$RUN" --json status,conclusion --jq '.status + " " + .conclusion') || { miss; continue; }
  MISSES=0
  case "$STATE" in
    "completed success") break ;;
    completed*)
      # The run pushes only after verifying, so a failed check of the new
      # baselines never reaches the branch. Ended badly after the push
      # (cancelled or timed out in its last moments): that commit's checks
      # still need approving, so pull and approve, then say what happened
      if [ -n "$BOT" ]; then
        FAILED="${STATE#completed }"
        break
      fi
      echo "The update run did not succeed (${STATE#completed }), nothing was pushed. Its report says why: $URL" >&2
      exit 1
      ;;
  esac
done

git pull --ff-only --quiet
SHA=$(git rev-parse HEAD)

approve() {
  # The held runs show up a few seconds after the push
  RUNS=""
  for _ in 1 2 3 4 5 6 7 8 9 10 11 12; do
    RUNS=$(gh run list --commit "$SHA" --status action_required \
      --json databaseId --jq '.[].databaseId')
    [ -n "$RUNS" ] && break
    sleep 5
  done

  if [ -z "$RUNS" ]; then
    echo "No checks waiting for approval, nothing left to do."
    return 0
  fi

  # Give the remaining workflows a moment to register as well
  sleep 5
  for ID in $(gh run list --commit "$SHA" --status action_required \
    --json databaseId --jq '.[].databaseId'); do
    gh api --silent -X POST "repos/{owner}/{repo}/actions/runs/$ID/approve"
    echo "Approved run $ID"
  done
}

if [ "$SHA" = "$BEFORE" ]; then
  echo "Baselines are up to date."
  exit 0
fi

git log --oneline -1
approve

if [ -n "$FAILED" ]; then
  echo "The run ended $FAILED after pushing the verified baselines; they are pulled and the checks approved. See $URL" >&2
  exit 1
fi
