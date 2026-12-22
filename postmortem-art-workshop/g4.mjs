// guide canvases with finished sprites in place (P image px per art px), empty boxes beside them
import { sharp } from './lib.mjs';
const W=2720,H=1530;
const make=async(k,P,items)=>{const c=[];for(const i of items){if(i.n){const m=await sharp(`out/${i.n}.png`).metadata();c.push({input:await sharp(`out/${i.n}.png`).resize({width:m.width*P,kernel:'nearest'}).png().toBuffer(),left:Math.round(i.x-m.width*P/2),top:i.y-m.height*P})}else c.push({input:await sharp({create:{width:i.w*P,height:i.h*P,channels:4,background:'#a7acb8'}}).png().toBuffer(),left:Math.round(i.x-i.w*P/2),top:i.y-i.h*P})}
 await sharp({create:{width:W,height:H,channels:4,background:'#0000'}}).composite(c).png().toFile(`raw/guide-${k}.png`)};
// Leni: sitting, lying, landing, 28 high at most
await make('L',22,[{n:'nadia',x:420,y:1430},{w:24,h:28,x:1080,y:760},{w:32,h:20,x:1900,y:760},{w:30,h:22,x:1080,y:1430},{n:'bo-sit',x:2250,y:1430}]);
// landings: Nadia, Bo, and IT sitting
await make('N',22,[{n:'nadia',x:380,y:1450},{w:36,h:50,x:1330,y:1450},{n:'it',x:2300,y:1450}]);
await make('B',22,[{n:'bo-sit',x:480,y:1450},{w:42,h:52,x:1360,y:1450},{n:'bo',x:2260,y:1450}]);
await make('I',22,[{n:'it',x:420,y:1450},{w:38,h:54,x:1330,y:1450},{n:'sam-s',x:2260,y:1450}]);
// small furniture
await make('F',20,[{w:78,h:39,x:1000,y:900},{w:37,h:76,x:2280,y:1500},{w:22,h:21,x:380,y:1470},{n:'desk',x:1050,y:1480}]);
await sharp('out/leni1.png').resize({width:29*20,kernel:'nearest'}).flatten({background:'#b9bbc6'}).jpeg({quality:95}).toFile('raw/ref-L.jpg');
await sharp({create:{width:1500,height:900,channels:3,background:'#b9bbc6'}}).composite([{input:await sharp('out/meetingTable.png').resize({width:83*9,kernel:'nearest'}).png().toBuffer(),left:30,top:400},{input:await sharp('out/meetingTable-upright.png').resize({width:40*9,kernel:'nearest'}).png().toBuffer(),left:830,top:80},{input:await sharp('out/inbox.png').resize({width:28*9,kernel:'nearest'}).png().toBuffer(),left:1220,top:560}]).jpeg({quality:95}).toFile('raw/ref-F.jpg');
