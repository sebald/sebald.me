---
name: plan
description: Use before building or changing a game screen, window, menu or HUD with Blip UI (@sebald/blip-ui): finds the pattern, the components and the closest example with the blip CLI before any code is written.
---

# Plan a screen with Blip UI

Blip UI's pages, patterns, rules and examples ship inside the package and are read through its
CLI, `blip`. Run it through the package manager: `pnpm exec blip …`. Look things up before you
write a `.tsx` file, in this order, then code.

1. **Search** for what the screen is, in the game's words: `blip search shop buy sell`. It ranks
   pages, patterns, examples and exports, each with the command that opens it.
2. **Pattern.** When a pattern comes up, read it first: `blip docs <pattern>`. It says which
   components the screen is built from and how they fit together.
3. **Components.** Read each component the pattern names or the search found:
   `blip docs <component>`. `--section props` or `--section usage` prints one part.
4. **Example.** List the closest page's examples, `blip examples <page>`, print the closest one,
   `blip examples <id>`, and start from it.
5. **Code.** Build the screen from those parts. Where Blip has nothing that fits, use the
   closest fit and say what was missing.
6. **Check** each file you wrote: `blip validate <file>`. Fix what it finds; `blip docs <rule-id>`
   explains a finding.

## The commands

```
blip search <words…> [--limit <n>]                        find pages, rules, examples, exports
blip docs <page | export | rule-id> [--section <name>]    print a page, one section or a rule
blip examples [<page> | <id>]                             list examples, or print one
blip rules [<page>] [--kind C|P|A|T|F|X] [--open]         list the rules
blip validate <files | folders…> [--changed-since <rev>]  check files against the rules
```

`blip` alone lists every page. `blip <command> --help` prints a command's flags and an example.
Exit code 2 is a usage error or no such page; the message names the closest one.
