// Leni's landings, built from her two poses: same head, the body gives, the ears follow
import { sharp } from './lib.mjs';import { load, save } from './px.mjs';
const R='/Users/sebastian/Projects/sebald.me/.claude/worktrees/postmortem-c-art/packages/postmortem/src/assets/sources/pixel/';
const L='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const read=async n=>{const t=await load(R+`figures/${n}.png`),P={},M=new Map();const g=[];for(let y=0;y<t.h;y++){let r='';for(let x=0;x<t.w;x++){const i=(y*t.w+x)*4;if(t.d[i+3]<128){r+='.';continue}const k=[...t.d.subarray(i,i+3)].join();if(!M.has(k)){M.set(k,L[M.size]);P[L[M.size-1]]=k.split(',').map(Number)}r+=M.get(k)}g.push(r)}return{g,P,w:t.w,h:t.h}};
const box=()=>Array.from({length:64},()=>Array(40).fill('.'));
const put=(b,rows,x,y,map={},clear='')=>rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c==='.')return;const X=x+i,Y=y+j;if(X<0||X>39||Y<0||Y>63)throw Error('out');b[Y][X]=c===clear?'.':map[c]??c}));
const out=async(b,P,n)=>{const d=Buffer.alloc(40*64*4);b.forEach((r,y)=>r.forEach((c,x)=>{if(c!=='.'){if(!P[c])throw Error(c);d.set([...P[c],255],(y*40+x)*4)}}));await save({w:40,h:64,d},`landing2/${n}.png`)};
const chk=(rows,w)=>rows.forEach((r,i)=>{if(r.length!==w)throw Error(`row ${i} ${r.length} not ${w}: ${r}`)});
const LU=['.AAA...','.ACCA..','.ACCCA.','.ACICCA','..ACCCA','...ACCA','....AA.'],RU=['...AAA','..ACCA','.ACCCA','.ACCCA','ACICA.','ACCA..','AAA...'];
const LM=['.AAAA...','ACCCCAA.','ACCICCCA','.AACCCCA','...AAAA.'],RM=['....AAA.','.AACCCCA','ACCCICCA','ACCCCAA.','.AAAA...'];
{ const s=await read('leni-standing');
 const head=['......................','............BBBBB.....','.........BBBDDEEEB....','.......BBDEEEEEEFEB...','......BDDEEEEEEEEFEB..','.....BEEEEEEEFEEEEFB..',...s.g.slice(6,13).map((r,i)=>'.....B'+r.slice(6)),...s.g.slice(13,16)];head[6]='.....BFEEFEEEECCCFEB..';chk(head,22);
 const low=['........BLKKMMMMNMMKLB....','.BB...BEEEELLNMNLLEEEEB...','BEEB.BEFFEEEEENOPEEEEFEB..','BEBBBEEEBFEEEENPPEELFEBFB.','BFFBEEEEEBEEEBLLLBEEEEBFB.','.BFBFEEEFBFEEBLLLBEEFEBBB.','..BBFFFEFBEEFEBBBEEFFEFEB.','....BBBBBBBBBBB..BBBBBBBB.'];chk(low,26);
 let b=box(),top=64-8-16;put(b,low,7,56);put(b,head,9,top);put(b,LU,11,top);put(b,RU,23,top-4);await out(b,s.P,'leni-standing');
 b=box();const body=s.g.slice(16).filter((_,i)=>i!==7);top=64-11-16;put(b,body,9,53);put(b,head,9,top);put(b,LM,8,top+4);put(b,RM,24,top);await out(b,s.P,'leni-standing-2');}
{ const s=await read('leni-sitting'),m={A:'E',C:'F',I:'K'};
 const head=[...s.g.slice(0,5),'.....ABBCCCBBCACCCCCCCCAA.....','....ACCDCDCCCCCACCCCCCCCA.....','...ACCCCDCCCCCCACCCCCCCCCA....','...ACFCCCDCFCCCADCCCCCCCCDA...','...GEEFCDCFEEHCADCCCCCCCCCA...','..AIJEFDDDIJEEFCADCCCCDCCCAA..','..AIEJEFEEDEEJICDACCCCACCCDDA.',...s.g.slice(12)];chk(head,30);
 const x0=5,y0=46;
 let g=head.map(r=>[...r]);for(let x=16;x<30;x++)for(let y=11;y>=0;y--)g[y][x]=y>=2?head[y-2][x]:'.';
 let b=box();put(b,g.map(r=>r.join('')),x0,y0);put(b,['.AACCK','ACDCCC','AAAAAA'],x0-2,y0+14);put(b,LU,x0,y0,m);put(b,RU,x0+12,y0-1,m);await out(b,s.P,'leni-sitting');
 b=box();put(b,head,x0,y0);
 // the head comes up a pixel, the paws stay
 for(let y=3;y<=16;y++)for(let x=0;x<=15;x++){const paw=(y>=14&&x<4)||(y>=15&&x>=13);if(paw)continue;const src=head[y+1]?.[x]??'.';const srcPaw=(y+1>=14&&x<4)||(y+1>=15&&x>=13);if(y===16)b[y0+y][x0+x]='.';else if(!srcPaw)b[y0+y][x0+x]=src}
 put(b,LM,x0-2,y0+3,m);put(b,RM,x0+13,y0+2,m);await out(b,s.P,'leni-sitting-2');}
const c=[];for(const[j,p]of['standing','sitting'].entries())for(const[i,f]of[`landing2/leni-${p}.png`,`landing2/leni-${p}-2.png`,R+`figures/leni-${p}.png`].entries()){const q=await sharp(f).metadata();c.push({input:f,left:2+i*44+Math.floor((40-q.width)/2),top:j*46+44-q.height+(q.height===64?20:0)})}
const cc=await Promise.all(c.map(async k=>k.top<0||(await sharp(k.input).metadata()).height===64?{input:await sharp(k.input).extract({left:0,top:22,width:40,height:42}).toBuffer(),left:k.left,top:k.top-20+22}:k));
const v=await sharp({create:{width:134,height:94,channels:3,background:'#cdbfa4'}}).composite(cc).png().toBuffer();await sharp(v).resize({width:1072,kernel:'nearest'}).png().toFile('raw/lenild.png');
