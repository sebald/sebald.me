// pads each landing frame to its pose's box (40x64) and lines the head up with the pose, so only what moves changes
import { load, save } from './px.mjs';
const pad=(t,x,y)=>{const o={w:40,h:64,d:Buffer.alloc(40*64*4)};let lost=0;for(let j=0;j<t.h;j++)for(let i=0;i<t.w;i++){const k=(j*t.w+i)*4;if(!t.d[k+3])continue;const X=x+i,Y=y+j;if(X<0||X>39||Y<0||Y>63){lost++;continue}t.d.copy(o.d,(Y*40+X)*4,k,k+4)}return[o,lost]};
for(const[id,pose,land,head]of[['nadia','nadia','nadia-land',24],['bo','bo-s','bo-land',30],['leni','leni-n','leni-land',0]]){
 const a=await load(`out/${pose}.png`),b=await load(`out/${land}.png`);const ax=Math.round((40-a.w)/2),[A]=pad(a,ax,64-a.h);let best=[1e18];
 if(head)for(let dx=-6;dx<=8;dx++)for(let dy=-3;dy<=3;dy++){let s=0;for(let j=0;j<head;j++)for(let i=0;i<40;i++){const p=((j+64-a.h)*40+i)*4,bx=i-dx,by=j+dy,q=bx>=0&&bx<b.w&&by>=0?(by*b.w+bx)*4:-1;const pa=A.d[p+3]>0,qa=q>=0&&b.d[q+3]>0;s+=pa!==qa?300:pa?Math.abs(A.d[p]-b.d[q])+Math.abs(A.d[p+1]-b.d[q+1])+Math.abs(A.d[p+2]-b.d[q+2]):0}if(s<best[0])best=[s,dx,dy]}else best=[0,Math.round((40-b.w)/2)];
 let bx=best[1];const fit=Math.max(0,Math.min(40-b.w,bx));const[B,lost]=pad(b,fit,64-b.h);await save(A,`landing/${id}-pose.png`);await save(B,`landing/${id}-land.png`);console.log(id,'wanted x',bx,'got',fit,'lost',lost,'heights',a.h,b.h)}
