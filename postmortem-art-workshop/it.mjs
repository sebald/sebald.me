import { load, save } from './px.mjs';
const hex=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));
const SK={d28555:'f3b692',ad5b3e:'d48a6a','562b25':'8c4a3c',ba6b4b:'e39f7e','482223':'8c4a3c',e89e6b:'fbd2b4',a36746:'cf8a68','764938':'a8644a','803d2e':'b06a50'};
const t=await load('out-v1/it.png');
for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){const i=(y*t.w+x)*4;if(t.d[i+3]<128)continue;const k=t.d.subarray(i,i+3).toString('hex');let c=y<48?SK[k]:undefined;const B={18:[9,23],19:[9,23],20:[9,23],21:[10,23],22:[11,22],23:[12,20],24:[14,19]}[y];
 if(B&&x>=B[0]&&x<=B[1]){if(k==='262428')c='96522f';if(k==='1c1c21')c='713a22';if(k==='121217'&&y===20&&x===10)c='713a22'}
 if((y===11||y===12)&&x>=10&&x<=22&&k==='121217')c='5c2f1f';
 if(c)t.d.set(hex(c),i)}
await save(t,'out/it.png');
