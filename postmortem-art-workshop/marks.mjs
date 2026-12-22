import { sharp } from './lib.mjs';
// what covers most of the person; no yellow
export const CLOTH={jo:'#3f8f8b',piet:'#8fc63f',nadia:'#8a4a9e',sam:'#2f6fd6',lena:'#2f6650',bo:'#949798',ines:'#e87f9a',theo:'#8a2a3c',kim:'#e9e7ee',boss:'#40424b',intern:'#7a8450',coach:'#f0682a'};
const N=Object.keys(CLOTH),K=9,c=[];const tile=async(n,k)=>{const m=await sharp(`out/k-${n}.png`).metadata();const b=await sharp({create:{width:16,height:16,channels:4,background:CLOTH[n]}}).composite([{input:`out/k-${n}.png`,left:1+((14-m.width)>>1),top:1+14-m.height}]).png().toBuffer();return sharp(b).resize({width:16*k,kernel:'nearest'}).png().toBuffer()};
await Promise.all(N.map(async(n,i)=>{c.push({input:await tile(n,K),left:10+(i%6)*(16*K+10),top:10+(i/6|0)*(16*K+10)});c.push({input:await tile(n,3),left:10+i*52,top:330});c.push({input:await tile(n,1),left:660+i*18,top:340})}));
await sharp({create:{width:940,height:390,channels:3,background:'#d0c6b0'}}).composite(c).png().toFile('raw/view-k.png');
