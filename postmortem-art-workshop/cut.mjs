// node cut.mjs <sheet> [merge]: finds each piece by its guide cell, snaps it on its own flexible grid, writes out/<name>.png and a report
import { sharp } from './lib.mjs';
import { load, save, findPitch, grid, sampleGrid, trim, mergeLook } from './px.mjs';
import { SHEETS, layout } from './sheets.mjs';
const [k, M='.03', file=k, suffix='']=process.argv.slice(2); const s=SHEETS[k]; const im=await load(`raw/${file}.png`);
const sx=im.w/2720, sy=im.h/1530;
// loose alpha check
let clear=0;for(let i=3;i<im.d.length;i+=4)if(im.d[i]<128)clear++;console.log(k,im.w+'x'+im.h,'transparent',(clear/(im.w*im.h)*100|0)+'%');
// connected blobs on a coarse mask, each given to the nearest guide box
const G=8,w=Math.ceil(im.w/G),h=Math.ceil(im.h/G),m=new Uint8Array(w*h);for(let y=0;y<im.h;y+=2)for(let x=0;x<im.w;x+=2)if(im.d[(y*im.w+x)*4+3]>=128)m[(y/G|0)*w+(x/G|0)]=1;
const id=new Int32Array(w*h).fill(-1),B=[];for(let p=0;p<w*h;p++){if(!m[p]||id[p]>=0)continue;const q=[p];id[p]=B.length;let a=w,b=h,c=0,d=0;for(let i=0;i<q.length;i++){const x=q[i]%w,y=q[i]/w|0;a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy,r=Y*w+X;if(X<0||Y<0||X>=w||Y>=h||!m[r]||id[r]>=0)continue;id[r]=B.length;q.push(r)}}B.push({n:q.length,a,b,c,d,i:B.length})}
const L=layout(s),own=new Map();for(const b of B){if(b.n<4)continue;const cx=(b.a+b.c+1)/2*G/sx,cy=(b.b+b.d+1)/2*G/sy;let best=[1e9];for(const l of L){const hh=(l.f.h??(l.f.top+l.f.front+l.f.up))*l.u;const d=Math.hypot(cx-l.cx,cy-(l.base-hh/2));if(d<best[0])best=[d,l.n]}own.set(b.i,best[1])}
await Promise.all(L.map(async l=>{const mine=B.filter(b=>own.get(b.i)===l.n);if(!mine.length)return console.log(l.n,'MISSING');
 const x0=Math.max(0,Math.min(...mine.map(b=>b.a))*G-16),y0=Math.max(0,Math.min(...mine.map(b=>b.b))*G-16),x1=Math.min(im.w,(Math.max(...mine.map(b=>b.c))+1)*G+16),y1=Math.min(im.h,(Math.max(...mine.map(b=>b.d))+1)*G+16);
 const W=x1-x0,H=y1-y0,d=Buffer.alloc(W*H*4),set=new Set(mine.map(b=>b.i));for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=x+x0,Y=y+y0,o=id[(Y/G|0)*w+(X/G|0)];if(!set.has(o))continue;im.d.copy(d,(y*W+x)*4,(Y*im.w+X)*4,(Y*im.w+X)*4+4)}
 const c={d,w:W,h:H},p=findPitch(c),K=Number(process.env.K)||Math.min(p[0][0],p[1][0]),g=grid(c,K),r=mergeLook(trim(sampleGrid(c,g.X,g.Y)),Number(M));
 await save(r,`out/${l.n}${suffix}.png`);const want=l.f.h?[l.f.w*2,l.f.h*2]:[l.f.w*2,(l.f.top+l.f.front+l.f.up)*2];
 console.log(l.n.padEnd(20),'pitch',g.pitch.map(v=>v.toFixed(1)).join('x'),'guess',p.map(v=>v[0].toFixed(1)).join('/'),'size',r.w+'x'+r.h,'want',want.join('x'),'colours',r.end)}));
