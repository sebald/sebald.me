import { sharp } from './lib.mjs';
const P=22,W=2720,H=1530,base=1420,c=[];
const put=async(n,cx)=>{const m=await sharp(`out/${n}.png`).metadata();c.push({input:await sharp(`out/${n}.png`).resize({width:m.width*P,kernel:'nearest'}).png().toBuffer(),left:Math.round(cx-m.width*P/2),top:base-m.height*P})};
await put('kim-s',430);await put('t-boss',2240);
c.push({input:await sharp({create:{width:38*P,height:56*P,channels:4,background:'#a7acb8'}}).png().toBuffer(),left:1330-19*P,top:base-56*P});
await sharp({create:{width:W,height:H,channels:4,background:'#0000'}}).composite(c).png().toFile('raw/guide-t3.png');
await sharp('raw/t2.png').flatten({background:'#b9bbc6'}).resize({width:1000}).jpeg({quality:92}).toFile('raw/ref-t3.jpg');
