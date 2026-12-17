#!/usr/bin/env python3
"""A `full` run's `src` as it was when the reviewer started, rebuilt from its transcript.

    python3 rebuild.py <out> <run> [<run> ...]      e.g. /tmp/rebuild brewing-1

Repeats the run's own file changes in <out>/<run>, from the run's first commit, and copies
the state at the first `Agent` call (the reviewer) to <out>/<run>.pre. Repeated to the end, the
result has to equal the run's saved `src`; each line says whether it does. The shell commands
are the agent's: they run in the copy, with `pnpm` and `npx` replaced by commands that do
nothing.
"""

import json
import os
import re
import shutil
import subprocess
import sys

RUNS = os.path.expanduser("~/.cache/blip-eval/sweep/full/")
WRITES = re.compile(r">|sed -i|python|node|perl|tee|mv |rm |cp ")


def diff(a, b):
    done = subprocess.run(["diff", "-rq", a, b], capture_output=True, text=True)
    return done.stdout.strip()


def tool_calls(transcript):
    with open(transcript) as lines:
        for line in lines:
            try:
                event = json.loads(line)
            except ValueError:
                continue
            if event.get("type") != "assistant":
                continue
            for block in event["message"]["content"]:
                if block["type"] == "tool_use":
                    yield block["name"], block["input"]


def repeat(name, call, saved, copy, env):
    """One tool call again, in the copy instead of the run's folder"""
    if name == "Write":
        path = call["file_path"].replace(saved, copy)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w") as file:
            file.write(call["content"])
    elif name == "Edit":
        path = call["file_path"].replace(saved, copy)
        with open(path) as file:
            text = file.read()
        count = -1 if call.get("replace_all") else 1
        with open(path, "w") as file:
            file.write(text.replace(call["old_string"], call["new_string"], count))
    elif name == "Bash":
        command = call.get("command", "")
        if "src" in command and WRITES.search(command):
            subprocess.run(
                ["/bin/zsh", "-f", "-c", command.replace(saved, copy)],
                cwd=copy,
                env=env,
                capture_output=True,
                timeout=60,
            )


def main(out, runs):
    out = os.path.abspath(out)
    os.makedirs(f"{out}/bin", exist_ok=True)
    for name in ("pnpm", "npx"):
        with open(f"{out}/bin/{name}", "w") as stub:
            stub.write("#!/bin/sh\nexit 0\n")
        os.chmod(f"{out}/bin/{name}", 0o755)
    env = {"PATH": f"{out}/bin:/usr/bin:/bin", "HOME": out, "BLIP_EVENTS": "off"}

    for run in runs:
        saved, copy = RUNS + run, f"{out}/{run}"
        before = f"{copy}.pre"
        for folder in (copy, before):
            shutil.rmtree(folder, ignore_errors=True)
        os.makedirs(copy)
        subprocess.run(
            f"git -C '{saved}' archive HEAD | tar x -C '{copy}'", shell=True, check=True
        )
        for name, call in tool_calls(f"{saved}/transcript.jsonl"):
            if name == "Agent" and not os.path.exists(before):
                shutil.copytree(f"{copy}/src", before)
            repeat(name, call, saved, copy, env)
        wrong = diff(f"{copy}/src", f"{saved}/src")
        changed = diff(before, f"{copy}/src")
        print(
            run,
            f"END DIFFERS {wrong}" if wrong else "END MATCHES",
            "| reviewer changed" if changed else "| reviewer changed nothing",
        )


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
