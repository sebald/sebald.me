// guide canvases with finished sprites in place (P image px per art px), empty boxes beside them
import { sharp } from './lib.mjs';
const W=2720,H=1530;
const make=async(k,P,items)=>{const c=[];for(const i of items){if(i.n){const m=await sharp(`out/${i.n}.png`).metadata();c.push({input:await sharp(`out/${i.n}.png`).resize({width:m.width*P,kernel:'nearest'}).png().toBuffer(),left:Math.round(i.x-m.width*P/2),top:i.y-m.height*P})}else c.push({input:await sharp({create:{width:i.w*P,height:i.h*P,channels:4,background:'#a7acb8'}}).png().toBuffer(),left:Math.round(i.x-i.w*P/2),top:i.y-i.h*P})}
 await sharp({create:{width:W,height:H,channels:4,background:'#0000'}}).composite(c).png().toFile(`raw/guide-${k}.png`)};

await make('L2',20,[{n:'nadia',x:350,y:1400},{w:22,h:28,x:960,y:1400},{n:'leni-land',x:1590,y:1400},{w:30,h:18,x:2310,y:1400}]);
