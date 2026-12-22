// Floors and walls as seamless cell-wide sprites, 2 art px per stage px. Every pattern repeats within the 48 px cell.
import { sharp } from './lib.mjs'; import { save } from './px.mjs'; import { oklch, canvas, px, rect, SH } from './shell.mjs';
const C=48,D=2; const rnd=n=>{let s=n;return()=>(s=(s*16807)%2147483647)/2147483647};
const CAP=[244,240,230],CAPH=[255,253,246],CAPS=[203,196,190],LINE=[92,84,112],INK=[44,38,62];
// f floor, p wall, k skirting (OKLCH); floor and wall name their pattern
export const ROOMS={
 meetingRoom:{f:[.70,.055,255],p:[.80,.022,255],k:[.50,.05,258],floor:'carpet',wall:'panels'},
 openSpace:{f:[.78,.010,270],p:[.86,.010,260],k:[.58,.02,265],floor:'carpetTile',wall:'boards'},
 lounge:{f:[.74,.060,45],p:[.86,.035,60],k:[.52,.07,40],floor:'carpet',wall:'dots'},
 kitchen:{f:[.86,.018,95],p:[.82,.055,88],k:[.60,.075,62],floor:'tile',wall:'tiles'},
 reception:{f:[.83,.035,82],p:[.88,.030,75],k:[.60,.075,55],floor:'stone',wall:'stone'},
 bossOffice:{f:[.66,.065,48],p:[.70,.055,60],k:[.42,.06,45],floor:'plank',wall:'wood'},
 designStudio:{f:[.84,.050,80],p:[.88,.030,350],k:[.60,.07,350],floor:'plank',wall:'grain'},
 phoneBooth:{f:[.72,.070,66],p:[.80,.045,165],k:[.52,.05,170],floor:'plank',wall:'slats'},
 hallway:{f:[.80,.008,100],p:[.87,.022,110],k:[.60,.02,110],floor:'concrete',wall:'grain'},
 itCorner:{f:[.67,.018,230],p:[.74,.035,225],k:[.45,.04,230],floor:'concrete',wall:'blocks'},
 serverRoom:{f:[.70,.022,210],p:[.72,.020,250],k:[.42,.03,250],floor:'grid',wall:'metal'},
};
const floor=(r,seed)=>{const s=canvas(C,C),[L,c,h]=r.f,o=(d,k=1)=>oklch(L+d,c*k,h),R=rnd(97+seed*31);rect(s,0,0,C,C,o(0));
 const specks=(n,d)=>{for(let i=0;i<n;i++){const a=1+(R()*(C-3)|0),b=1+(R()*(C-2)|0),v=o(R()<.5?d:-d);px(s,a,b,v);px(s,a+1,b,v)}};const seam=d=>{rect(s,0,0,C,1,o(d));rect(s,0,0,1,C,o(d))};
 if(r.floor==='carpet'){specks(30,.018);seam(-.03)}
 if(r.floor==='carpetTile'){specks(26,.018);seam(-.045)}
 if(r.floor==='concrete'){specks(12,.014);for(let i=0;i<3;i++){const a=6+(R()*28|0),b=6+(R()*34|0);rect(s,a,b,5,1,o(-.018));rect(s,a+3,b+1,4,1,o(-.018))}seam(-.05);rect(s,1,1,C-1,1,o(.018))}
 if(r.floor==='tile')for(let j=0;j<2;j++)for(let i=0;i<2;i++){const v=(i+j)%2?.008:-.008;rect(s,i*24,j*24,24,24,o(v));rect(s,i*24,j*24,24,1,o(-.06));rect(s,i*24,j*24,1,24,o(-.06));rect(s,i*24+1,j*24+1,22,1,o(v+.025))}
 if(r.floor==='stone'){seam(-.065);rect(s,1,1,C-2,1,o(.025));rect(s,1,1,1,C-2,o(.025));for(let n=0;n<5;n++)rect(s,4+(R()*36|0),4+(R()*40|0),3,1,o(-.025))}
 if(r.floor==='grid'){for(let j=0;j<2;j++)for(let i=0;i<2;i++){const x=i*24,y=j*24;rect(s,x,y,24,1,o(-.065));rect(s,x,y,1,24,o(-.065));rect(s,x+1,y+1,22,1,o(.025));for(let b=0;b<4;b++)for(let a=0;a<4;a++)rect(s,x+5+a*4,y+5+b*4,2,2,o(-.03))}}
 if(r.floor==='plank')for(let i=0;i<4;i++){const v=[.008,-.012,.004,-.006][i],e=[10,34,22,42][i];rect(s,i*12,0,12,C,o(v));rect(s,i*12,0,1,C,o(-.06));rect(s,i*12,e,12,1,o(-.06));rect(s,i*12+4,(e+9)%(C-8),1,8,o(v-.025));if(i===0)rect(s,0,0,C,1,o(-.022))}
 return s};
const face=(r,h,skirt,seed)=>{const s=canvas(C,h),[L,c,u]=r.p,o=(d,k=1)=>oklch(L+d,c*k,u),B=h-skirt,big=h>30,R=rnd(311+seed*7);rect(s,0,0,C,h,o(0));
 const grain=(n,d)=>{for(let i=0;i<n;i++)rect(s,1+(R()*(C-4)|0),3+(R()*Math.max(1,B-5)|0),2+(R()*2|0),1,o(R()<.5?d:-d))};
 const vert=(step,d,l)=>{for(let x=0;x<C;x+=step){rect(s,x,0,1,B,o(d));rect(s,x+1,0,1,B,o(l))}};
 const bond=(w,q,d,from,add,k,amt,mod)=>{const n=C/w;for(let j=from;j<B;j++)for(let x=0;x<C;x++){const row=Math.floor((B-1-j)/q),a=(x+(row%2)*w/2)%C,col=Math.floor(a/w);if((B-1-j)%q===q-1||a%w===0)px(s,x,j,o(d));else px(s,x,j,o(add+(((col*7+row*5+(col*row)%3)%mod)-(mod-1)/2)*amt,k))}};
 if(r.wall==='grain')grain(big?46:12,.016);
 if(r.wall==='panels'){grain(big?40:8,.014);vert(12,-.045,.03)}
 if(r.wall==='boards'){grain(big?40:8,.014);vert(24,-.05,.03)}
 if(r.wall==='slats')vert(4,-.075,.03);
 if(r.wall==='wood'){vert(12,-.06,.03);for(let i=0;i<(big?12:4);i++){const x=(R()*4|0)*12+4+(R()*5|0),y=3+(R()*(B-10)|0);rect(s,x,y,1,Math.min(6,B-y-1),o(-.03))}}
 if(r.wall==='dots')for(let y=big?5:4;y<B-1;y+=6)for(let x=0;x<C;x+=8){const a=(x+((y/6|0)%2)*4+2)%C;rect(s,a,y,2,1,o(.04));px(s,a,y+1,o(-.03));px(s,a+1,y+1,o(-.03))}
 if(r.wall==='tiles'){const from=big?h-8-26:2;if(big)grain(34,.014);bond(12,6,-.055,from,.035,.6,.007,5);if(big){rect(s,0,from-2,C,2,o(.07,.5));rect(s,0,from,C,1,o(-.09))}}
 if(r.wall==='stone')bond(16,5,-.05,2,0,1,.010,4);
 if(r.wall==='blocks')bond(24,8,-.05,2,0,1,.010,4);
 if(r.wall==='metal'){vert(24,-.07,.04);for(let y=6;y<B;y+=12)for(let x=0;x<C;x+=24){px(s,x+4,y,o(-.10));px(s,x+20,y,o(-.10))}}
 const K=d=>oklch(r.k[0]+d,r.k[1],r.k[2]);rect(s,0,0,C,D,o(-.045));rect(s,0,B,C,skirt,K(0));rect(s,0,B,C,1,K(.12));rect(s,0,h-1,C,1,K(-.14));return s};
const glass=(s,x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const g=(i+j)%14;px(s,x+i,y+j,g<3?[222,243,250]:g===5?[200,232,246]:[150,205,232])}};
const out={};
Object.entries(ROOMS).forEach(([n,r],i)=>{out[`floor/${n}`]=floor(r,i);out[`wall/back/${n}`]=face(r,64,8,i);out[`wall/inside/${n}`]=face(r,16,6,i)});
{const s=canvas(C,64),x=10,y=10,w=28,h=26;rect(s,x-1,y-1,w+2,h+2,LINE);rect(s,x,y,w,h,CAP);rect(s,x,y+h-1,w,1,CAPS);glass(s,x+3,y+3,w-6,h-6);rect(s,x+3,y+3,w-6,1,[96,140,176]);rect(s,x+3,y+3,1,h-6,[96,140,176]);rect(s,x+w/2-1,y+3,2,h-6,CAP);rect(s,x+3,y+h/2-1,w-6,2,CAP);rect(s,x-3,y+h,w+6,3,CAPH);rect(s,x-3,y+h+3,w+6,1,LINE);rect(s,x-2,y+h+4,w+6,2,SH,.22);out['wall/back-window']=s}
const top=(s,y=0)=>{rect(s,0,y,C,6,CAP);rect(s,0,y,C,1,LINE);rect(s,0,y+1,C,1,CAPH);for(const x of[12,36])rect(s,x,y+2,1,3,[222,216,208]);rect(s,0,y+5,C,1,CAPS)};
{const s=canvas(C,6);top(s);out['wall/top']=s}
const side=()=>{const s=canvas(6,C);rect(s,0,0,6,C,CAP);rect(s,0,0,1,C,LINE);rect(s,5,0,1,C,LINE);rect(s,1,0,1,C,CAPH);rect(s,4,0,1,C,CAPS);return s};
out['wall/side']=side();{const s=side();rect(s,0,7,6,34,LINE);rect(s,1,8,4,32,CAP);glass(s,2,9,2,30);rect(s,1,23,4,1,CAP);out['wall/side-window']=s}
const front=()=>{const s=canvas(C,20);top(s);rect(s,0,6,C,14,[86,92,124]);rect(s,0,6,C,1,LINE);rect(s,0,7,C,2,[70,74,106]);for(let j=3;j<11;j++)for(let i=0;i<C;i++){const row=Math.floor((j-3)/4);if((j-3)%4===3||(i+(row%2)*6)%12===0)px(s,i,6+j,[76,81,112])}rect(s,0,17,C,3,[58,60,90]);rect(s,0,19,C,1,INK);return s};
out['wall/front']=front();{const s=front(),ww=30,a=9,y=6;rect(s,a-2,y+1,ww+4,10,[58,60,90]);rect(s,a,y+2,ww,8,CAP);rect(s,a,y+2,ww,1,CAPS);for(let p=0;p<3;p++){const pw=8,q=a+2+p*9;for(let j=0;j<6;j++)for(let i=0;i<pw;i++)px(s,q+i,y+3+j,j===0?[74,104,140]:(i+j)%9<2?[170,206,226]:[112,156,192])}rect(s,a-3,y+10,ww+6,1,CAPH);rect(s,a-3,y+11,ww+6,1,CAPS);rect(s,a-2,y+12,ww+6,1,INK);out['wall/front-window']=s}
{const s=front();for(let j=0;j<20;j++)for(let i=10;i<38;i++)s.d[(j*C+i)*4+3]=0;rect(s,9,0,1,20,LINE);rect(s,38,0,1,20,LINE);rect(s,16,2,16,8,[112,74,74]);rect(s,17,3,14,6,[142,94,86]);rect(s,10,19,28,1,INK);out['wall/front-entrance']=s}
for(const[k,s]of Object.entries(out))await save(s,`tiles/${k.replaceAll('/','_')}.png`);
// preview: every room 2 cells wide, back wall over floor, then an inside wall over floor
const names=Object.keys(ROOMS),cols=6,cw=C*2+10,ch=64+C+22+C+10,comp=[];const T=k=>`tiles/${k.replaceAll('/','_')}.png`;
names.forEach((n,i)=>{const x=(i%cols)*cw+5,y=(i/cols|0)*ch+5;for(const a of[0,1]){const X=x+a*C;comp.push({input:T(`floor/${n}`),left:X,top:y+64-24},{input:T(`floor/${n}`),left:X,top:y+64+24},{input:T(`floor/${n}`),left:X,top:y+64+C+20-22},{input:T(`wall/back/${n}`),left:X,top:y},{input:T('wall/top'),left:X,top:y+64+C-8},{input:T(`wall/inside/${n}`),left:X,top:y+64+C-2})}comp.push({input:T('wall/back-window'),left:x+C,top:y})});
let X=5*cw+5,Y=ch+5;['wall/front','wall/front-window','wall/front-entrance'].forEach((k,i)=>comp.push({input:T(k),left:X+(i%2)*C,top:Y+(i/2|0)*30}));comp.push({input:T('wall/side'),left:X,top:Y+70},{input:T('wall/side-window'),left:X+20,top:Y+70});
const im=await sharp({create:{width:cols*cw,height:ch*2,channels:3,background:'#161825'}}).composite(comp).png().toBuffer();await sharp(im).resize({width:cols*cw*3,kernel:'nearest'}).png().toFile('raw/view-tiles.png');
