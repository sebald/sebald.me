import { render } from './board.mjs'; import { frontA, frontB, matInside } from './front.mjs'; import { sharp } from './lib.mjs';
const cast=[{n:'ines-s',at:[2,2],sit:1,lift:2},{n:'nadia',at:[3,4]},{n:'coach',at:[1,6]},{n:'bo-s',at:[3,3],sit:1},{n:'intern-s',at:[5,1],sit:1}];
await render({cast,file:'out/board-fa.png',front:frontA});await render({cast,file:'out/board-fb.png',front:frontB});
const a=await sharp('out/board-fa.png').metadata(),b=await sharp('out/board-fb.png').metadata();
await sharp({create:{width:a.width*2+20,height:b.height,channels:3,background:'#000'}}).composite([{input:'out/board-fa.png',left:0,top:0},{input:'out/board-fb.png',left:a.width+20,top:0}]).png().toBuffer().then(x=>sharp(x).resize({width:(a.width*2+20)*2,kernel:'nearest'}).png().toFile('raw/view-fb.png'));
