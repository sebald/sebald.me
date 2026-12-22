import { sharp } from './lib.mjs'; import * as S from './shell.mjs';
const c=[];for(const[i,k]of['22','a'].entries())c.push({input:await sharp(`out/board-${k}.png`).resize({width:S.W*2,kernel:'nearest'}).png().toBuffer(),left:i*(S.W*2+10),top:0});
c.push({input:await sharp('out/board-m.png').extract({left:160,top:140,width:160,height:180}).resize({width:480,kernel:'nearest'}).png().toBuffer(),left:2*(S.W*2+10),top:0});
await sharp({create:{width:S.W*4+520,height:S.H*2,channels:3,background:'#fff'}}).composite(c).png().toFile('raw/view-size.png');
