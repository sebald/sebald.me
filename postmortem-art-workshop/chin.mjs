import { load, save } from './px.mjs';
for(const n of process.argv.slice(2)){const t=await load(`out/k-${n}.png`);const h=14;await save({d:t.d.subarray(0,t.w*h*4),w:t.w,h},`out/k-${n}.png`)}
