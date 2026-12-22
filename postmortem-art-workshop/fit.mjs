// takes out the rows/columns that differ least from their neighbour, so a sprite fits its box without being resampled
import { load, save } from './px.mjs';
const [n,mw,mh,out,lo='0',hi='1']=process.argv.slice(2);let t=await load(`out/${n}.png`);
const at=(t,x,y)=>t.d.subarray((y*t.w+x)*4,(y*t.w+x)*4+4);const diff=(a,b)=>a[3]<128&&b[3]<128?0:(a[3]<128)!==(b[3]<128)?260:Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]);
const drop=(t,axis,i)=>{const w=axis?t.w:t.w-1,h=axis?t.h-1:t.h,d=Buffer.alloc(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++)at(t,axis?x:x+(x>=i),axis?y+(y>=i):y).copy(d,(y*w+x)*4);return{d,w,h}};
let last=-9;for(const axis of[0,1])while((axis?t.h:t.w)>(axis?+mh:+mw)){let b=[1e9];const N=axis?t.h:t.w;for(let i=2;i<N-2;i++){if(axis&&(i/N<+lo||i/N>+hi))continue;let s=0;for(let j=0;j<(axis?t.w:t.h);j++)s+=axis?diff(at(t,j,i),at(t,j,i-1)):diff(at(t,i,j),at(t,i-1,j));if(Math.abs(i-last)<3)s*=1.6;if(s<b[0])b=[s,i]}last=b[1];t=drop(t,axis,b[1])}
await save(t,`out/${out}.png`);console.log(n,t.w,t.h);
