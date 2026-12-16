---
'@sebald/blip-ui': minor
---

`blip validate --hook` also runs when the agent ends its turn (Stop): the lines changed in that turn in every source, for agents that write files through the shell. A hook on the user's message (UserPromptSubmit) records where the turn starts, so uncommitted work from before is left out. `blip init --hook` adds all three hooks.
