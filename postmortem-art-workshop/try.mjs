import { sharp } from './lib.mjs'; import { render } from './board.mjs'; import * as S from './shell.mjs';
export const SOL=[{n:'coach',at:[1,6]},{n:'ines-s',at:[2,2],sit:1,lift:2},{n:'nadia',at:[3,4]},{n:'bo-s',at:[4,3],sit:1,lift:0},{n:'intern-s',at:[5,1],sit:1,lift:0},{n:'inbox',at:[6,5]}];
export const TWIN=[{n:'theo',at:[1,6]},{n:'boss-s',at:[2,2],sit:1,lift:2},{n:'jo',at:[3,4]},{n:'sam-s',at:[4,3],sit:1},{n:'piet-s',at:[5,1],sit:1},{n:'it',at:[6,5]}];
if(process.argv[1].endsWith('try.mjs')){
await render({cast:SOL,file:'out/board-a.png'});await render({cast:TWIN,file:'out/board-b.png'});
const MID=SOL.filter(p=>['ines-s','bo-s','intern-s'].includes(p.n));
await render({cast:MID,taken:{rows:[2,4,5],cols:[1,2,3]},x:[[6,4],[3,6]],maybe:{'3,4':['nadia','coach'],'6,5':['nadia']},lit:[[1,6],[6,6]],selected:'bo-s',cursor:[3,5],file:'out/board-m.png'});
for(const k of 'abm')await sharp(`out/board-${k}.png`).resize({width:S.W*3,kernel:'nearest'}).png().toFile(`raw/view-${k}.png`)}
if(process.argv[1].endsWith('try.mjs')){await render({cast:[{n:'coach',at:[1,6]},{n:'boss-s',at:[2,2],sit:1,lift:2},{n:'it',at:[3,4]},{n:'leni1',at:[4,2]},{n:'leni3',at:[4,4]},{n:'bo-s',at:[4,3],sit:1},{n:'leni2',at:[5,2]},{n:'piet-s',at:[5,1],sit:1},{n:'inbox',at:[6,5]}],file:'out/board-l.png'});await sharp('out/board-l.png').resize({width:S.W*3,kernel:'nearest'}).png().toFile('raw/view-l.png')}
