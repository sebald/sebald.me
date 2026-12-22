import { render } from './board.mjs'; import { frontA, frontB, frontC } from './front.mjs'; import { CAST2 } from './cast2.mjs'; import { sharp } from './lib.mjs';
await render({cast:CAST2('leni'),file:'out/cmp-a.png',front:frontA});await render({cast:CAST2('leni'),file:'out/cmp-b.png',front:frontB});
await render({cast:CAST2('leni'),file:'out/cmp-c.png',front:frontC});
await render({cast:CAST2('leni').filter(p=>!['it','bo-s','leni','nadia','intern-s'].includes(p.n)),file:'out/cmp-empty.png',front:frontA});
const n=['cmp-a','cmp-c','cmp-b'];await sharp({create:{width:328*3+40,height:400,channels:3,background:'#000'}}).composite(n.map((f,i)=>({input:`out/${f}.png`,left:i*348,top:0}))).png().toBuffer().then(b=>sharp(b).resize({width:2048,kernel:'nearest'}).png().toFile('raw/view-cmp.png'));
