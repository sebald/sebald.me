#!/usr/bin/env bash
# Whether a visual suite may skip a pull request's head commit because the
# "Update Visual Baselines" workflow already verified it. Prints `skip=true`
# or `skip=false` (for $GITHUB_OUTPUT). Usage: baseline-gate.sh <suite>
# (site, blip-ui or game), with GH_TOKEN, REPO and SHA (the head commit) set.
#
# Skips only when all of these hold, so nothing but a verified bot commit
# goes untested:
# - the commit is the bot's (author and subject) and changes only
#   screenshot baselines, fewer than the 300 files the API lists
# - an update run on its parent, the commit the workflow was started on
#   (only someone who can write to the repo can start it), regenerated
#   this suite ("all" or its name in the run's title) and succeeded. That
#   run pushes only after verifying what it wrote, so a failed check of the
#   new baselines never reaches the branch
#
# Any error or doubt runs the suite: never skip on a guess
set -uo pipefail

SUITE="$1"
skip=false

decide() {
  [ -n "${SHA:-}" ] || return 1
  local commit author subject files others parent
  commit=$(gh api "repos/$REPO/commits/$SHA") || return 1
  author=$(jq -r '.commit.author.name // ""' <<<"$commit")
  subject=$(jq -r '.commit.message // "" | split("\n")[0]' <<<"$commit")
  files=$(jq '.files // [] | length' <<<"$commit")
  others=$(jq '[.files // [] | .[].filename | select(contains("/__screenshots__/") | not)] | length' <<<"$commit")
  parent=$(jq -r '.parents[0].sha // ""' <<<"$commit")
  [ "$author" = "github-actions[bot]" ] || return 1
  [ "$subject" = "test: update VRT baselines" ] || return 1
  [ "$files" -gt 0 ] && [ "$files" -lt 300 ] && [ "$others" -eq 0 ] || return 1
  [ -n "$parent" ] || return 1

  # The run pushes as its last step, so it may still be finishing: wait
  # for it, a few minutes at most
  local run status conclusion title
  for _ in $(seq 1 30); do
    run=$(gh api "repos/$REPO/actions/workflows/visual-update.yml/runs?head_sha=$parent&event=workflow_dispatch&per_page=1" \
      --jq '.workflow_runs[0] // empty') || return 1
    [ -n "$run" ] || return 1
    status=$(jq -r '.status' <<<"$run")
    [ "$status" = completed ] && break
    sleep 10
  done
  conclusion=$(jq -r '.conclusion // ""' <<<"$run")
  title=$(jq -r '.display_title // ""' <<<"$run")
  [ "$conclusion" = success ] || return 1
  # The title is "Update Visual Baselines (<suites>)"
  case "$title" in
    *"("*all*")"* | *"("*"$SUITE"*")"*) return 0 ;;
    *) return 1 ;;
  esac
}

if decide; then skip=true; fi
echo "skip=$skip"
