---
'@sebald/blip-ui': patch
---

`blip validate --changed-since` reports a fault in a class, a style or a prop only when its own lines changed, not for an edit beside it in the same element; a fault in the element as a whole still counts for an edit anywhere inside it. Each finding says which (`scope`).
