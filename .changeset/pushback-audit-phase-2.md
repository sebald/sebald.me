---
'@sebald/pushback': patch
---

Keep crisp arena and title canvases at 1x native backing, move the main arena canvas off software readback, memoize strike length dry-runs, skip idle repaints and redundant CSS writes, and pre-bake repeated pixel-art effects to reduce draw calls and frame stalls
