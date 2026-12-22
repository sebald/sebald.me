import { render } from './board.mjs'; import { front4 } from './front.mjs'; import { CAST2 } from './cast2.mjs'; import { sharp } from './lib.mjs';
await render({cast:CAST2('leni'),file:'out/c4-glass.png',front:front4(false)});await render({cast:CAST2('leni'),file:'out/c4-u.png',front:front4(true)});
const c=[];let i=0;for(const f of['c4-glass','c4-u'])c.push({input:await sharp(`out/${f}.png`).extract({left:0,top:270,width:328,height:112}).resize({width:1312,kernel:'nearest'}).png().toBuffer(),left:0,top:460*i++});
c.push({input:await sharp('out/c4-glass.png').extract({left:0,top:0,width:328,height:110}).resize({width:1312,kernel:'nearest'}).png().toBuffer(),left:0,top:920});
await sharp({create:{width:1312,height:1370,channels:3,background:'#000'}}).composite(c).png().toFile('raw/v4.png');
