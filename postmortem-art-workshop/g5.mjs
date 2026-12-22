// guide canvases with finished sprites in place (P image px per art px), empty boxes beside them
import { sharp } from './lib.mjs';
const W=2720,H=1530;
const make=async(k,P,items)=>{const c=[];for(const i of items){if(i.n){const m=await sharp(`out/${i.n}.png`).metadata();c.push({input:await sharp(`out/${i.n}.png`).resize({width:m.width*P,kernel:'nearest'}).png().toBuffer(),left:Math.round(i.x-m.width*P/2),top:i.y-m.height*P})}else c.push({input:await sharp({create:{width:i.w*P,height:i.h*P,channels:4,background:'#a7acb8'}}).png().toBuffer(),left:Math.round(i.x-i.w*P/2),top:i.y-i.h*P})}
 await sharp({create:{width:W,height:H,channels:4,background:'#0000'}}).composite(c).png().toFile(`raw/guide-${k}.png`)};

await make('P',13,[{n:'p-boss',x:350,y:1080},{w:48,h:48,x:1024,y:1080},{w:48,h:48,x:1698,y:1080},{n:'p-bo',x:2372,y:1080}]);
const im=async(n,k)=>sharp(`out/${n}.png`).resize({width:(await sharp(`out/${n}.png`).metadata()).width*k,kernel:'nearest'}).png().toBuffer();
await sharp({create:{width:1000,height:700,channels:3,background:'#b9bbc6'}}).composite([{input:await im('it-eyes-b',11),left:30,top:40},{input:await im('leni1',14),left:530,top:100}]).jpeg({quality:95}).toFile('raw/ref-P.jpg');
