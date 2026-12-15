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

## Coding agents

`pnpm exec blip init` sets a game's project up for Claude Code: the plan skill as
`.claude/skills/blip-plan/SKILL.md` (search, pattern, components, example, then code), the
two lines naming `blip` in `CLAUDE.md`, `blip.config.json` and `.blip/` (the event log) in
`.gitignore`. It writes only what is missing or out of date: run it again after updating Blip
UI to bring the skill up to date. It replaces the skill whole, so an edit to the project's copy
is lost: change the plan in Blip UI's plugin instead.

`blip init --hook` also adds a hook to `.claude/settings.json`, beside the hooks the project
has: after each `Edit` or `Write`, Claude Code runs `blip validate --hook` on the edited file
and hands its findings to the agent, so it doesn't have to remember to check. A file outside
the project's folder, one that isn't a source or doesn't parse yet, and a clean one cost the
agent nothing. The hook is Claude Code's; other agents have hooks of their own, which can run
the same command (it reads the tool call's JSON, `tool_input.file_path`, on stdin; findings
come back on stderr with exit 2).

The skill's source is the plugin in `plugin/`, which also works as it is:
`claude --plugin-dir node_modules/@sebald/blip-ui/plugin`. A project's settings can't enable
a plugin inside `node_modules`, so `blip init` copies the skill instead.
