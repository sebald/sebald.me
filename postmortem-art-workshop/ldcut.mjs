// cuts the landing sprites out of a render, snaps them to their pose's palette and lines the head up with it
import { readFileSync, existsSync } from 'node:fs';
import { load, save, grid, sampleGrid, trim, mergeLook, crop, lab } from './px.mjs';
const R='/Users/sebastian/Projects/sebald.me/.claude/worktrees/postmortem-c-art/packages/postmortem/src/assets/sources/pixel/figures/';
const ID={jo:'pm-jo',piet:'pm-piet',sam:'dev-sam',lena:'dev-lena',ines:'designer-ines',theo:'designer-theo',kim:'designer-kim',boss:'boss',intern:'intern',coach:'agile-coach',it:'it'};
const g=Object.fromEntries(readFileSync('raw/ld-guides.txt','utf8').trim().split('\n').map(l=>{const[k,p,...r]=l.split(' ');return[k,[+p,JSON.parse(r.join(' '))]]}));
const HEAD={theo:30,kim:32};
for(const k of process.argv.slice(2)){if(!existsSync(`raw/ld-${k}.png`))continue;const im=await load(`raw/ld-${k}.png`),[P,b]=g[k];const names=k==='nb'?['pm-nadia-sitting','dev-bo-standing']:[ID[k]+'-standing',ID[k]+'-sitting'];
 for(const[i,n]of names.entries()){
  // the sprite is what stands around the box's middle: take the alpha columns there and widen until a gap
  const [x0,x1]=b[i*3];const col=x=>{let c=0;for(let y=0;y<im.h;y+=3)if(im.d[(y*im.w+x)*4+3]>128)c++;return c};let m=Math.round((x0+x1)/2*im.w),l=m,r=m;while(l>0&&(col(l)||col(l-1)||col(l-2)||col(l-3)))l--;while(r<im.w-1&&(col(r)||col(r+1)||col(r+2)||col(r+3)))r++;
  const c=crop(im,l-6,0,r-l+12,im.h),q=grid(c,P);let t=trim(sampleGrid(c,q.X,q.Y));
  const a=await load(R+n+'.png');const pal=[...new Set(Array.from({length:a.w*a.h},(_,j)=>a.d[j*4+3]>=128?[a.d[j*4],a.d[j*4+1],a.d[j*4+2]].join():null).filter(Boolean))].map(s=>s.split(',').map(Number)).map(c=>({c,l:lab(c)}));let far=0,cnt=0;
  for(let j=0;j<t.d.length;j+=4){if(t.d[j+3]<128){t.d.fill(0,j,j+4);continue}const v=lab([t.d[j],t.d[j+1],t.d[j+2]]);let best=[9];for(const p of pal){const d=Math.hypot(v[0]-p.l[0],v[1]-p.l[1],v[2]-p.l[2]);if(d<best[0])best=[d,p.c]}cnt++;if(best[0]>.06)far++;t.d.set([...best[1],255],j)}
  // pose in its padded box
  let ax0=99,ay0=99;const A=Buffer.alloc(40*64*4),ox=Math.floor((40-a.w)/2),oy=64-a.h;for(let y=0;y<a.h;y++)for(let x=0;x<a.w;x++){const j=(y*a.w+x)*4;if(a.d[j+3]>=128){a.d.copy(A,((y+oy)*40+x+ox)*4,j,j+4);ay0=Math.min(ay0,y+oy)}}
  const H=HEAD[k]??24;let best=[1e18];for(let dx=-6;dx<=Math.max(8,46-t.w);dx++)for(let dy=-3;dy<=3;dy++){let s=0;for(let y=0;y<H;y++)for(let x=0;x<40;x++){const p=((y+ay0)*40+x)*4,bx=x-dx,by=y+dy,qq=bx>=0&&bx<t.w&&by>=0&&by<t.h?(by*t.w+bx)*4:-1;const pa=A[p+3]>0,qa=qq>=0&&t.d[qq+3]>0;s+=pa!==qa?300:pa?Math.abs(A[p]-t.d[qq])+Math.abs(A[p+1]-t.d[qq+1])+Math.abs(A[p+2]-t.d[qq+2]):0}if(s<best[0])best=[s,dx,dy]}
  const want=best[1],at=t.w>40?Math.round((40-t.w)/2):Math.max(0,Math.min(40-t.w,want));const o={w:40,h:64,d:Buffer.alloc(40*64*4)};let lost=0;for(let y=0;y<t.h;y++)for(let x=0;x<t.w;x++){const j=(y*t.w+x)*4;if(!t.d[j+3])continue;const X=x+at,Y=y+64-t.h;if(X<0||X>39||Y<0){lost++;continue}t.d.copy(o.d,(Y*40+X)*4,j,j+4)}
  await save(o,`landing2/${n}.png`);await save({w:40,h:64,d:A},`landing2/${n}.pose.png`);console.log(n,'pitch',q.pitch.map(v=>v.toFixed(1)).join('x'),'want',P,`${t.w}x${t.h} of ${b[i*3+2]}`,'pose',b[i*3+1],'x',want,at,'lost',lost,'off-palette',far+'/'+cnt)}}
