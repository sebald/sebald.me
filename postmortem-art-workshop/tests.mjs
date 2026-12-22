import { sharp } from './lib.mjs';
import { load, save } from './px.mjs';
const N=['jo','boss','theo','sam','it','intern','piet','nadia','lena','bo','ines','kim','coach','leni1'];
const S=await Promise.all(N.map(n=>load(`out/${n}.png`)));
const cw=48,W=N.length*cw,H=70,row=(bg,f)=>{const d=Buffer.alloc(W*H*4);for(let i=0;i<W*H;i++)d.set([...bg,255],i*4);S.forEach((t,k)=>{const x0=k*cw+((cw-t.w)>>1),y0=H-4-t.h;for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){const i=(y*t.w+x)*4;if(t.d[i+3]<128||x0+x<0||x0+x>=W)continue;d.set([...f([t.d[i],t.d[i+1],t.d[i+2]]),255],((y0+y)*W+x0+x)*4)}});return{d,w:W,h:H}};
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,un=v=>Math.max(0,Math.min(255,Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055))));
const M={deutan:[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.011820,.042940,.968881]],protan:[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]]};
const cvd=m=>c=>{const l=c.map(lin);return m.map(r=>un(r[0]*l[0]+r[1]*l[1]+r[2]*l[2]))};
await save(row([184,187,198],c=>c),'out/line-colour.png');await save(row([240,238,232],()=>[24,24,34]),'out/line-black.png');
for(const k in M)await save(row([184,187,198].map((v,i,a)=>cvd(M[k])(a)[i]),cvd(M[k])),`out/line-${k}.png`);
// silhouette overlap, best over small shifts: 1 = same shape
const iou=(a,b)=>{let best=0;for(let dx=-4;dx<=4;dx++){let i=0,u=0;const w=60,h=66;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=(t,s)=>{const X=x-((w-t.w)>>1)-s,Y=y-(h-t.h);return X>=0&&Y>=0&&X<t.w&&Y<t.h&&t.d[(Y*t.w+X)*4+3]>=128};const A=p(a,0),B=p(b,dx);i+=A&&B;u+=A||B}best=Math.max(best,i/u)}return best};
const R=[];for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++)R.push([iou(S[i],S[j]),N[i]+' / '+N[j]]);R.sort((a,b)=>b[0]-a[0]);console.log('closest silhouettes',R.slice(0,8).map(r=>r[1]+' '+r[0].toFixed(2)).join(' | '));
