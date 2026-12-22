import { sharp } from './lib.mjs';
import { load, lab } from './px.mjs';
// pitch by run lengths of flat colour: autocorrelation of edge positions along one axis
const im=await load('raw/concept-2.png');
const edge=(x0,x1,y0,y1)=>{const e=new Float64Array(x1-x0);for(let y=y0;y<y1;y++)for(let x=x0+1;x<x1;x++){const i=(y*im.w+x)*4;let s=0;for(let c=0;c<3;c++)s+=Math.abs(im.d[i+c]-im.d[i-4+c]);if(s>60)e[x-x0]+=s}return e};
const pitch=e=>{const r=[];for(let K=3;K<=14;K+=.02){let re=0,im=0,t=0;for(let i=0;i<e.length;i++){const a=2*Math.PI*i/K;re+=e[i]*Math.cos(a);im+=e[i]*Math.sin(a);t+=e[i]}r.push([K,Math.hypot(re,im)/t])}return r.sort((a,b)=>b[1]-a[1]).slice(0,4).map(v=>v[0].toFixed(2)+':'+v[1].toFixed(2)).join(' ')};
const k=im.w/1200;for(const [n,b] of Object.entries({jo:[275,410,535,735],boss:[805,925,1060,1255],lena:[630,740,700,905],desk:[430,595,560,725],fridge:[635,740,165,375]}))console.log(n,pitch(edge(...b.map(v=>Math.round(v*k)))),'height px',(b[3]-b[2])*k|0);
console.log('stage px =',(im.w/164).toFixed(2),'image px');
const reg={meeting:[80,120,400,430],kitchen:[770,800,470,490],open:[390,430,760,800],booth:[1070,1100,760,890],reception:[430,580,1200,1260]};
for(const[n,b]of Object.entries(reg)){const[x0,x1,y0,y1]=b.map(v=>Math.round(v*k));const L=[];for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){const i=(y*im.w+x)*4;L.push(lab([im.d[i],im.d[i+1],im.d[i+2]])[0])}L.sort((a,b)=>a-b);console.log('floor',n,'L',L[L.length*.05|0].toFixed(2),L[L.length>>1].toFixed(2),L[L.length*.95|0].toFixed(2))}
