#!/bin/sh
# Is the server on this port worth driving? Reads only.
# Usage: .claude/skills/verify-postmortem/scripts/doctor.sh <port>
port="${1:?usage: doctor.sh <port>}"
root="$(git rev-parse --show-toplevel)" || exit 1
bad=0
fail() { echo "FAIL  $1"; bad=1; }

pid="$(lsof -nP -iTCP:"$port" -sTCP:LISTEN -t 2>/dev/null | head -1)"
if [ -z "$pid" ]; then
  fail "nothing listens on $port: start it with pnpm dev --port $port"
else
  cwd="$(lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | sed -n 's/^n//p')"
  if [ "$cwd" = "$root" ]; then
    echo "ok    port $port is this checkout's (pid $pid)"
  else
    fail "port $port belongs to $cwd, not to $root: take another port"
  fi
  # The first request compiles the page, so it may take a while
  code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 90 "http://localhost:$port/lab/postmortem")"
  if [ "$code" = 200 ]; then
    echo "ok    /lab/postmortem answers 200"
  else
    fail "/lab/postmortem answers $code: read the server's log"
  fi
fi

if [ "$(uname)" = Darwin ] && [ ! -d "/Applications/Google Chrome.app" ]; then
  fail "Google Chrome is not installed, and the flows run in it on a Mac"
fi
echo "      $(git branch --show-current) at $(git rev-parse --short HEAD), $(git status --porcelain | wc -l | tr -d ' ') files changed"
exit $bad
