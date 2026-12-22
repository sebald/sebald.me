import { sharp, A } from './lib.mjs';
import { F, total } from './scale.mjs';
import { readFileSync } from 'node:fs';
const S=8, C=24, M=10, WALL=20, I=JSON.parse(readFileSync(A+'/packages/postmortem/src/incidents/inc-003.json')).board;
const code={B:'whiteboard',F:'fridge',K:'coffeeMachine',c:'chair',W:'waterCooler',d:'desk',o:'officeChair',s:'sofa',p:'plant'};
const col={M:'#9fb0c8',K:'#e9e2d2',O:'#b9bbc0',P:'#c8a988',R:'#dccdb0'};
const W=6*C+2*M,H=6*C+WALL+2*M; let o='';
const r=(x,y,w,h,f)=>o+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
r(0,0,W,H,'#1b1d2a');
const X=c=>M+c*C,Y=y=>M+WALL+y*C;
for(let y=0;y<6;y++)for(let c=0;c<6;c++)r(X(c),Y(y),C,C,col[I.rooms[y][c]]);
for(let c=0;c<6;c++){r(X(c),M,C,WALL+10,'#e8e4da');r(X(c),M,C,2,'#fff')}
r(X(5)+5,M+5,14,10,'#8fd0f5');
const door=(a,b)=>I.doors.some(d=>JSON.stringify(d)===JSON.stringify([a,b]));
// walls between rooms: cap over the line, face on the room in front
for(let y=0;y<5;y++)for(let c=0;c<6;c++)if(I.rooms[y][c]!==I.rooms[y+1][c]){const g=door([y+1,c+1],[y+2,c+1]);for(const [a,w] of g?[[0,5],[19,5]]:[[0,24]]){r(X(c)+a,Y(y+1)-2,w,3,'#fff');r(X(c)+a,Y(y+1)+1,w,6,'#cfc9bd')}}
for(let y=0;y<6;y++)for(let c=0;c<5;c++)if(I.rooms[y][c]!==I.rooms[y][c+1]&&!door([y+1,c+1],[y+1,c+2]))r(X(c+1)-1.5,Y(y)-(y?0:0),3,C,'#fff');
r(X(0)-3,M,3,WALL+6*C+3,'#fff');r(X(6),M,3,WALL+6*C+3,'#fff');r(X(0),Y(6),30,3,'#fff');r(X(1)+18,Y(6),6*C-42,3,'#fff');
for(let y=0;y<6;y++){for(let c=0;c<6;c++){const k=I.furniture[y][c];let t=code[k],cx=X(c)+C/2;if(k==='m'){if(I.furniture[y][c-1]==='m')continue;t='meetingTable';cx=X(c)+C}
 if(!t)continue;const f=F[t],b=Y(y)+C-2;const q=t==='chair'||t==='officeChair'?'#5b7fd0':t==='sofa'?'#3aa39a':t==='plant'?'#5fae5a':'#c99257';
 r(cx-f.w/2,b-f.front,f.w,f.front,q);o+=`<rect x="${cx-f.w/2}" y="${b-f.front-f.top}" width="${f.w}" height="${f.top}" fill="#fff" fill-opacity=".55"/><rect x="${cx-f.w/2}" y="${b-f.front-f.top}" width="${f.w}" height="${f.top}" fill="${q}" fill-opacity=".45"/>`;if(f.up)r(cx-f.w/2+1,b-total(f),f.w-2,f.up,q)}
 for(const [py,pc] of [[2,1],[4,1],[1,3],[3,3],[5,4]])if(py===y){const b=Y(y)+C-2,cx=X(pc)+C/2;r(cx-5,b-28,10,10,'#e58aa0');r(cx-7,b-18,14,18,'#d2486a')}}
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W*S}" height="${H*S}" shape-rendering="crispEdges">${o}</svg>`)).png().toFile('raw/blockout.png');
const a=await sharp('../pro/out/jo-2c.png').resize({height:900,kernel:'nearest'}).toBuffer(),b=await sharp('../pro/out/boss-2.png').resize({height:900,kernel:'nearest'}).toBuffer();
const am=await sharp(a).metadata(),bm=await sharp(b).metadata();
await sharp({create:{width:am.width+bm.width+120,height:980,channels:4,background:'#8d93a3'}}).composite([{input:a,left:40,top:40},{input:b,left:am.width+80,top:40}]).png().toFile('raw/ref-people.png');
