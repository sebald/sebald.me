import { sharp } from './lib.mjs';
export const load=async f=>{const{data,info}=await sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});return{d:data,w:info.width,h:info.height}};
export const save=(s,f)=>sharp(s.d,{raw:{width:s.w,height:s.h,channels:4}}).png().toFile(f);
const profiles=im=>{const n=im.w*im.h,G=new Float32Array(n*3);for(let i=0;i<n;i++){const a=im.d[i*4+3]/255;for(let c=0;c<3;c++)G[i*3+c]=im.d[i*4+c]*a+128*(1-a)}
 const px=new Float64Array(im.w),py=new Float64Array(im.h);for(let y=1;y<im.h;y++)for(let x=1;x<im.w;x++){const i=(y*im.w+x)*3;for(let c=0;c<3;c++){px[x]+=Math.abs(G[i+c]-G[i-3+c]);py[y]+=Math.abs(G[i+c]-G[i-im.w*3+c])}}return[px,py]};
const dp=(e0,n,K,lam=2,base=.2)=>{const e=new Float64Array(n),m=Math.max(...e0);for(let i=1;i<n-1;i++)e[i]=(e0[i-1]*.5+e0[i]+e0[i+1]*.5)/(2*m);
 const lo=Math.round(K*.6),hi=Math.round(K*1.45),best=new Float64Array(n).fill(-1e9),from=new Int32Array(n).fill(-1);
 for(let i=0;i<n;i++){if(i<hi)best[i]=e[i];for(let d=lo;d<=hi&&d<=i;d++){const v=best[i-d]+e[i]-lam*((d-K)/K)**2-base;if(v>best[i]){best[i]=v;from[i]=i-d}}}
 let end=n-1;for(let i=n-hi;i<n;i++)if(best[i]>best[end])end=i;const L=[];for(let i=end;i>=0;i=from[i])L.unshift(i);return L};
const med=L=>{const d=L.slice(1).map((v,i)=>v-L[i]).sort((a,b)=>a-b);return d.reduce((a,b)=>a+b)/d.length};
// Refine the pitch guess once from what the first pass found
export const grid=(im,K)=>{const[px,py]=profiles(im);let X=dp(px,im.w,K),Y=dp(py,im.h,K);return{X,Y,pitch:[med(X),med(Y)],px,py}};
export const sampleGrid=(im,X,Y)=>{const W=X.length-1,H=Y.length-1,o=Buffer.alloc(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const B=new Map();let solid=0,t=0;const ix=Math.min(4,(X[x+1]-X[x])*.2),iy=Math.min(4,(Y[y+1]-Y[y])*.2);
 for(let yy=Math.ceil(Y[y]+iy);yy<Y[y+1]-iy;yy++)for(let xx=Math.ceil(X[x]+ix);xx<X[x+1]-ix;xx++){const i=(yy*im.w+xx)*4;t++;if(im.d[i+3]<128)continue;solid++;const k=(im.d[i]>>4)<<8|(im.d[i+1]>>4)<<4|im.d[i+2]>>4,b=B.get(k)??[0,0,0,0];b[0]++;for(let c=0;c<3;c++)b[c+1]+=im.d[i+c];B.set(k,b)}
 if(solid*2<=t)continue;let b=[0];for(const v of B.values())if(v[0]>b[0])b=v;o.set([b[1]/b[0],b[2]/b[0],b[3]/b[0],255],(y*W+x)*4)}return{d:o,w:W,h:H}};
export const lab=c=>{const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,[r,g,b]=c.map(f);const l=Math.cbrt(.4122*r+.5363*g+.0515*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.2817*g+.63*b);return[.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]};
export const mergeLook=(s,N)=>{const M=new Map();for(let i=0;i<s.d.length;i+=4)if(s.d[i+3]>=128){const k=[s.d[i],s.d[i+1],s.d[i+2]].join();(M.get(k)??M.set(k,{n:0,c:k.split(',').map(Number),k:[k]}).get(k)).n++}
 const P=[...M.values()].map(p=>({...p,l:lab(p.c)})),start=P.length;
 while(P.length>1){let b=[9];for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const a=P[i].l,c=P[j].l,d=Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]);if(d<b[0])b=[d,i,j]}if(b[0]>N)break;const[,i,j]=b,[h,l]=P[i].n>=P[j].n?[P[i],P[j]]:[P[j],P[i]];h.n+=l.n;h.k.push(...l.k);P.splice(P.indexOf(l),1)}
 const to=new Map(P.flatMap(p=>p.k.map(k=>[k,p.c]))),d=Buffer.from(s.d);for(let i=0;i<d.length;i+=4)if(d[i+3]>=128){d.set(to.get([d[i],d[i+1],d[i+2]].join()),i);d[i+3]=255}else d.fill(0,i,i+4);return{...s,d,start,end:P.length,pal:P.map(p=>p.c)}};
export const crop=(s,x0,y0,w,h)=>{const d=Buffer.alloc(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x+x0,Y=y+y0;if(X<0||Y<0||X>=s.w||Y>=s.h)continue;s.d.copy(d,(y*w+x)*4,(Y*s.w+X)*4,(Y*s.w+X)*4+4)}return{d,w,h}};
// Keeps the largest connected shape plus anything of 3+ pixels, drops loose dust, trims
export const trim=s=>{const seen=new Int32Array(s.w*s.h).fill(-1),C=[];for(let p=0;p<s.w*s.h;p++){if(seen[p]>=0||!s.d[p*4+3])continue;const q=[p];seen[p]=C.length;for(let k=0;k<q.length;k++){const x=q[k]%s.w,y=q[k]/s.w|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy,r=Y*s.w+X;if(X<0||Y<0||X>=s.w||Y>=s.h||seen[r]>=0||!s.d[r*4+3])continue;seen[r]=C.length;q.push(r)}}C.push(q)}
 const big=Math.max(...C.map(c=>c.length));let a=1e9,b=1e9,c=0,e=0;const d=Buffer.from(s.d);for(const q of C)for(const p of q){if(q.length<Math.min(3,big)||q.length<big*.01){d.fill(0,p*4,p*4+4);continue}const x=p%s.w,y=p/s.w|0;a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);e=Math.max(e,y)}return crop({...s,d},a,b,c-a+1,e-b+1)};
// Block size from the picture itself: the smallest pitch whose lines catch nearly as much edge energy as the best (multiples score alike)
export const findPitch=im=>{const[px,py]=profiles(im);const at=e=>{const m=e.reduce((a,b)=>a+b)/e.length,R=[];for(let K=9;K<=40;K+=.05){let b=0;for(let ph=0;ph<K;ph+=.5){let s=0,k=0;for(let x=ph;x<e.length;x+=K,k++){const r=Math.round(x);s+=Math.max(e[r]??0,e[r+1]??0)}b=Math.max(b,s/k/m)}R.push([K,b])}
 const top=Math.max(...R.map(r=>r[1])),i=R.findIndex(r=>r[1]>top*.75);let b=R[i];for(let j=i;j<i+12&&j<R.length;j++)if(R[j][1]>b[1])b=R[j];return b};return[at(px),at(py)]};
