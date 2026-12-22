// landing guides: pose, empty box, pose, empty box; P image px per art px
import { sharp } from './lib.mjs';
const R='/Users/sebastian/Projects/sebald.me/.claude/worktrees/postmortem-c-art/packages/postmortem/src/assets/sources/pixel/figures/',W=2720,H=1530;
export const JOBS={jo:'pm-jo',piet:'pm-piet',sam:'dev-sam',lena:'dev-lena',ines:'designer-ines',theo:'designer-theo',kim:'designer-kim',boss:'boss',intern:'intern',coach:'agile-coach',it:'it',nb:['pm-nadia-sitting','dev-bo-standing']};
const one=async n=>sharp(R+n+'.png').trim().png().toBuffer({resolveWithObject:true});
for(const[k,v]of Object.entries(JOBS)){const names=Array.isArray(v)?v:[v+'-standing',v+'-sitting'];const s=await Promise.all(names.map(one));const wid=s.flatMap(q=>[q.info.width,Math.min(40,q.info.width+3)]);const sum=wid.reduce((a,b)=>a+b);const P=Math.min(22,Math.floor(W/(sum+10)));const gap=(W-sum*P)/5;let x=gap;const c=[];const Y=H-60;const out=[];
 for(const[i,q]of s.entries()){c.push({input:await sharp(q.data).resize({width:q.info.width*P,kernel:'nearest'}).png().toBuffer(),left:Math.round(x),top:Y-q.info.height*P});x+=q.info.width*P+gap;const bw=wid[i*2+1],bh=q.info.height-7;c.push({input:await sharp({create:{width:bw*P,height:bh*P,channels:4,background:'#a7acb8'}}).png().toBuffer(),left:Math.round(x),top:Y-bh*P});out.push([(x-gap/2)/W,(x+bw*P+gap/2)/W].map(n=>+n.toFixed(3)),q.info.height,bh);x+=bw*P+gap}
 await sharp({create:{width:W,height:H,channels:4,background:'#0000'}}).composite(c).png().toFile('raw/guide-ld-'+k+'.png');console.log(k,P,JSON.stringify(out))}
