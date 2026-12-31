---
'@sebald/blip-ui': patch
'@sebald/pushback': patch
---

Reuse a single hidden 100svh probe in useScale, eliminate duplicate useScale subscriptions across Pushback screens, pass the triggering Event from useAnyKey instead of reading window.event, skip Web Audio synthesis for muted layers and paused music, share a single ConvolverNode and per-track hi-hat filter, and disconnect finished effect GainNodes
