import { load, save } from './px.mjs';
for (const n of ['intern','bo','ines','piet','sam','boss','jo']) { const t = await load(`out/${n}-sit.png`); const N=4, y0=t.h-12, W=t.w, H=t.h-N; const d=Buffer.concat([t.d.subarray(0,y0*W*4), t.d.subarray((y0+N)*W*4)]); await save({d,w:W,h:H},`out/${n}-s.png`); console.log(n,W+'x'+H) }
