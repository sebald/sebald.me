import {sharp} from './lib.mjs';
const [out,k,cols,...n]=process.argv.slice(2);const K=+k,C=+cols;const im=[];for(const x of n){const b=await sharp(`out/${x}.png`).metadata();im.push([x,b.width*K,b.height*K])}
let y=10,W=0;const comp=[];for(let i=0;i<im.length;i+=C){const r=im.slice(i,i+C),h=Math.max(...r.map(v=>v[2]));let x=10;for(const[a,w,hh]of r){comp.push({input:await sharp(`out/${a}.png`).resize({width:w,kernel:'nearest'}).png().toBuffer(),left:x,top:y+h-hh});x+=w+14}W=Math.max(W,x);y+=h+14}
await sharp({create:{width:W,height:y,channels:4,background:'#b9bbc6'}}).composite(comp).png().toFile(out);
