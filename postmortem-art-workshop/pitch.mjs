// spectral pitch over a whole sheet: which block size explains the edges on every piece at once
import { load } from './px.mjs';
for(const f of process.argv.slice(2)){const im=await load(`raw/${f}.png`);const R=[];for(const ax of[0,1]){const n=ax?im.h:im.w,e=new Float64Array(n);for(let y=1;y<im.h;y+=1)for(let x=1;x<im.w;x+=1){const i=(y*im.w+x)*4,j=ax?i-im.w*4:i-4;if(im.d[i+3]<128||im.d[j+3]<128)continue;const s=Math.abs(im.d[i]-im.d[j])+Math.abs(im.d[i+1]-im.d[j+1])+Math.abs(im.d[i+2]-im.d[j+2]);if(s>50)e[ax?y:x]+=s}
 const t=e.reduce((a,b)=>a+b),r=[];for(let K=5;K<=30;K+=.02){let a=0,b=0;for(let i=0;i<n;i++){const q=2*Math.PI*i/K;a+=e[i]*Math.cos(q);b+=e[i]*Math.sin(q)}r.push([K,Math.hypot(a,b)/t])}
 const pk=r.filter((v,i)=>i&&i<r.length-1&&v[1]>r[i-1][1]&&v[1]>r[i+1][1]).sort((a,b)=>b[1]-a[1]).slice(0,4);R.push(pk.map(v=>v[0].toFixed(2)+':'+v[1].toFixed(2)).join(' '))}
 console.log(f,'x',R[0],'| y',R[1])}
