# Blip UI

A design system for small pixel-art games: a stage that scales in whole
pixels, windows, buttons, pickers, meters and bitmap text, themed through CSS
variables.

## Requirements

- React 19 (`react` and `react-dom` at the version in `peerDependencies`)
- A bundler (Vite, Next.js, …): the modules import each other without file
  extensions
- Tailwind CSS v4: the components are styled with Tailwind classes, and Blip's
  stylesheet is Tailwind source that your build compiles

## Use

Import Blip's stylesheet in your Tailwind entry, after Tailwind:

```css
@import 'tailwindcss';
@import '@sebald/blip-ui/styles.css';
```

Then put the game on a `Stage` and build its screens from the components:

```tsx
import { Button, Stage, Window } from '@sebald/blip-ui';

export const App = () => (
  <Stage label="My game">
    <Window>
      <Button>Start</Button>
    </Window>
  </Stage>
);
```

## Theming

Every colour is a `--bui-*` variable with a default. Set your own values for
the same names on the stage:

```css
[data-stage] {
  --bui-primary: #f4b860;
}
```

## Docs

The package ships its docs for agents and humans alike: `pnpm exec blip` lists
the pages, `pnpm exec blip search <words>` finds one and
`pnpm exec blip docs <page>` prints it as markdown (`--section props` prints only its
props table: every prop's type, values, default and whether it is required).

`pnpm exec blip --help` lists the commands and their exit codes,
`pnpm exec blip <command> --help` a command's flags and an example. Every
command takes `--json`. The exit codes are the same for every command:

| Code | Means                                  |
| ---- | -------------------------------------- |
| 0    | Done, a search without hits too        |
| 1    | `blip validate` found an error         |
| 2    | A usage error, or no such page or file |
| 3    | `blip` itself failed                   |

`pnpm exec blip validate <files> --compiler` also runs the project's own `tsc`: a value that comes
from a variable, a missing required prop or a wrong callback becomes a finding with what is
allowed, and any other type error is passed on as it is. It needs `typescript` in the project,
and exits 2 when `tsc` could not check the files.

## Coding agents

`pnpm exec blip init` sets a game's project up for Claude Code: the plan skill as
`.claude/skills/blip-plan/SKILL.md` (search, pattern, components, example, then code), the
two lines naming `blip` in `CLAUDE.md`, `blip.config.json` and `.blip/` (the event log) in
`.gitignore`. It writes only what is missing or out of date: run it again after updating Blip
UI to bring the skill up to date. It replaces the skill whole, so an edit to the project's copy
is lost: change the plan in Blip UI's plugin instead.

`blip init --hook` also adds three hooks to `.claude/settings.json`, beside the hooks the
project has, all `blip validate --hook`, so the agent doesn't have to remember to check:
after each `Edit` or `Write`, the edited file; and when the agent ends its turn (`Stop`), the
lines changed in that turn in every source, which catches files an agent writes through the
shell (many do, and never edit). Your own uncommitted work is left out: when you send a message
(`UserPromptSubmit`), the sources changed by then are copied to the system's temp folder, and
`Stop` compares with those. What you edit while the agent works counts as the turn's. The
findings go to the agent; on `Stop` it goes on working, and the next `Stop` ends the turn
(`stop_hook_active`), and what it was told after an edit isn't repeated, so it is told once.
`Stop` needs a git repository, and skips a turn with more than 200 changed sources. A file
outside the project's folder, one that isn't a source or doesn't parse yet, and a clean one
cost the agent nothing. The hooks are Claude Code's; other agents have hooks of their own,
which can run the same command (it reads the hook's JSON on stdin: `tool_input.file_path`, or
`hook_event_name` and `session_id`; findings come back on stderr with exit 2).

The skill's source is the plugin in `plugin/`, which also works as it is:
`claude --plugin-dir node_modules/@sebald/blip-ui/plugin`. A project's settings can't enable
a plugin inside `node_modules`, so `blip init` copies the skill instead.
