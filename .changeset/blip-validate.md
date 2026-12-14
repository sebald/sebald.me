---
'@sebald/blip-ui': patch
---

`blip validate <files…>` checks a game's files against Blip's rules: one check for every rule that names one, each finding with its rule, where, what is wrong, the fix and `blip docs <rule>`. `--changed-since <ref>` keeps the findings on elements with a changed line, `--json` for tools, and `rules.off` in `blip.config.json` turns a rule off. The manifest now knows the SVG attributes `Stamp`, `BitmapText` and `Timer` pass on
