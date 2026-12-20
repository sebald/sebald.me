---
'@sebald/postmortem': patch
---

Look D: art drawn 1:1 is scaled by whole pixels without smoothing; art still painted at a higher density stays smooth. Each art pixel is a whole number of device pixels, also on a phone, where the tall stage's scale is a fraction, and the board and every portrait start on a whole device pixel. The ghost's face in its bubbles and the faces in the briefing move to the medium portrait frame.
