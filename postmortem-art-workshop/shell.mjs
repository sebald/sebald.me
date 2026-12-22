// The building: floors, walls, doors, windows, surround. Everything in art px (D per stage px), drawn straight onto the pixel grid.
import { readFileSync } from 'node:fs';
import { A } from './lib.mjs';
export const D=2, C=24*D, ML=10*D, MT=8*D, UP=20*D, INTO=12*D, SIDE=3*D, FACE=8*D, FRONT=7*D, MB=8*D;
export const I=JSON.parse(readFileSync(A+'/packages/postmortem/src/incidents/inc-003.json')).board;
export const W=6*C+2*ML, H=MT+UP+6*C+3*D+FRONT+MB, X0=ML, Y0=MT+UP;
export const oklch=(L,c,h)=>{h*=Math.PI/180;const a=c*Math.cos(h),b=c*Math.sin(h),l=(L+.3963*a+.2158*b)**3,m=(L-.1056*a-.0639*b)**3,s=(L-.0895*a-1.2915*b)**3;return[4.0767*l-3.3077*m+.231*s,-1.2685*l+2.6098*m-.3413*s,-.0042*l-.7034*m+1.7076*s].map(v=>Math.max(0,Math.min(255,Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055)))))};
export const canvas=(w,h)=>({w,h,d:Buffer.alloc(w*h*4)});
export const px=(s,x,y,c,a=1)=>{if(x<0||y<0||x>=s.w||y>=s.h)return;const i=(y*s.w+x)*4;if(a>=1||!s.d[i+3]){s.d[i]=c[0];s.d[i+1]=c[1];s.d[i+2]=c[2];s.d[i+3]=Math.max(s.d[i+3],Math.round(a*255));return}for(let k=0;k<3;k++)s.d[i+k]=Math.round(s.d[i+k]*(1-a)+c[k]*a)};
export const rect=(s,x,y,w,h,c,a)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(s,x+i,y+j,c,a)};
export const put=(s,t,x,y)=>{for(let j=0;j<t.h;j++)for(let i=0;i<t.w;i++){const k=(j*t.w+i)*4;if(t.d[k+3]>=128)px(s,x+i,y+j,[t.d[k],t.d[k+1],t.d[k+2]])}};
const rnd=n=>{let s=n;return()=>(s=(s*16807)%2147483647)/2147483647};
export const SH=[52,40,96]; // the one shadow colour, blue-violet
// base lightness, chroma, hue; wall plaster; skirting
export const ROOM={
  meetingRoom:{f:[.70,.055,255],p:[.80,.022,255],k:[.50,.05,258],kind:'carpet'},
  kitchen:{f:[.86,.018,95],p:[.82,.055,88],k:[.60,.075,62],kind:'tile'},
  openSpace:{f:[.78,.010,270],p:[.86,.010,260],k:[.58,.02,265],kind:'carpetTile'},
  phoneBooth:{f:[.72,.070,66],p:[.80,.045,165],k:[.52,.05,170],kind:'plank'},
  reception:{f:[.83,.035,82],p:[.88,.030,75],k:[.60,.075,55],kind:'stone'},
};
const roomAt=(y,c)=>I.rooms[y]?.[c]; const kindAt=(y,c)=>I.roomLegend[roomAt(y,c)].kind;
const is=(l,y,c)=>l.some(([a,b])=>a===y+1&&b===c+1);
const door=(y,c,Y,X)=>I.doors.some(([a,b])=>a[0]===y+1&&a[1]===c+1&&b[0]===Y+1&&b[1]===X+1);
const floorCell=(s,y,c)=>{const r=ROOM[kindAt(y,c)],[L,ch,h]=r.f,x=X0+c*C,t=Y0+y*C,ck=(y+c)%2?.010:-.010,o=(d,k=1)=>oklch(L+d,ch*k,h),R=rnd(97+y*31+c*7);
 rect(s,x,t,C,C,o(ck));
 if(r.kind==='carpet'||r.kind==='carpetTile'){for(let n=0;n<26;n++){const a=R()*C|0,b=R()*C|0,up=(y+c)%2;const v=o(ck+(R()<.5?.018:-.018));px(s,x+a,t+b,v);px(s,x+(up?a:Math.min(C-1,a+1)),t+(up?Math.min(C-1,b+1):b),v)}
  if(r.kind==='carpetTile'){rect(s,x,t,C,1,o(-.045));rect(s,x,t,1,C,o(-.045))}else{rect(s,x,t,C,1,o(-.03));rect(s,x,t,1,C,o(-.03))}}
 if(r.kind==='tile')for(let j=0;j<2;j++)for(let i=0;i<2;i++){const q=C/2,v=(i+j)%2?.008:-.008;rect(s,x+i*q,t+j*q,q,q,o(v));rect(s,x+i*q,t+j*q,q,1,o(-.06));rect(s,x+i*q,t+j*q,1,q,o(-.06));rect(s,x+i*q+1,t+j*q+1,q-2,1,o(v+.025));}
 if(r.kind==='stone'){rect(s,x,t,C,1,o(-.065));rect(s,x,t,1,C,o(-.065));rect(s,x+1,t+1,C-2,1,o(ck+.025));rect(s,x+1,t+1,1,C-2,o(ck+.025));for(let n=0;n<5;n++){const a=4+(R()*(C-12)|0),b=4+(R()*(C-8)|0);rect(s,x+a,t+b,3,1,o(ck-.025))}}
 if(r.kind==='plank')for(let i=0;i<4;i++){const q=C/4,v=[.008,-.012,.004,-.006][i];rect(s,x+i*q,t,q,C,o(v));rect(s,x+i*q,t,1,C,o(-.06));const e=[10,34,22,40][i];rect(s,x+i*q,t+e,q,1,o(-.06));rect(s,x+i*q+4,t+(e+9)%C,1,8,o(v-.025))}
};
const CAP=[244,240,230],CAPH=[255,253,246],CAPS=[203,196,190],LINE=[92,84,112],WOOD=[176,122,78],INK=[44,38,62];
// Wall surfaces, quiet (about 0.02 to 0.035 of lightness) and tied to absolute positions, so neighbouring cells join without a seam
const surface=(s,x,y,w,h,room)=>{const r=ROOM[room],o=(d,k=1)=>oklch(r.p[0]+d,r.p[1]*k,r.p[2]),low=h>30;
 const grain=(n,d)=>{const R=rnd(311+x*7+y*13);for(let i=0;i<n;i++){const a=R()*(w-3)|0,b=3+(R()*(h-5)|0);rect(s,x+a,y+b,2+(R()*2|0),1,o(R()<.5?d:-d))}};
 if(room==='openSpace'||room==='meetingRoom')grain(Math.round(w*h/60),.016);
 if(room==='openSpace'&&!low)for(let i=0;i<w;i++)if((x+i-X0)%24===0){rect(s,x+i,y+2,1,h-2,o(-.05));if(i+1<w)rect(s,x+i+1,y+2,1,h-2,o(.03))}
 if(room==='meetingRoom')for(let i=0;i<w;i++){const m=(x+i-X0)%12;if(m===0)rect(s,x+i,y+2,1,h-2,o(-.045));if(m===1)rect(s,x+i,y+2,1,h-2,o(.03))}
 if(room==='kitchen'){const from=low?h-26:2;if(low)grain(40,.014);for(let j=from;j<h;j++)for(let i=0;i<w;i++){const row=Math.floor((h-1-j)/6),jy=(h-1-j)%6===5,a=(x+i-X0+(row%2)*6)%12,jx=a===0;if(jy||jx)px(s,x+i,y+j,o(-.055));else{const v=((Math.floor((x+i-X0+(row%2)*6)/12)*7+row*5)%5-2)*.007;px(s,x+i,y+j,o(.035+v+((h-1-j)%6===4?.022:0),.6))}}if(low){rect(s,x,y+from-2,w,2,o(.07,.5));rect(s,x,y+from,w,1,o(-.09))}}
 if(room==='phoneBooth')for(let i=0;i<w;i++){const m=(x+i-X0)%4;if(m===0)rect(s,x+i,y+2,1,h-2,o(-.075));if(m===1)rect(s,x+i,y+2,1,h-2,o(.03))}
 if(room==='reception'){for(let j=2;j<h;j++)for(let i=0;i<w;i++){const row=Math.floor((h-1-j)/5),jy=(h-1-j)%5===4,jx=(x+i-X0+(row%2)*8)%16===0;if(jy||jx)px(s,x+i,y+j,o(-.05));else px(s,x+i,y+j,o(((Math.floor((x+i-X0+(row%2)*8)/16)*5+row*3)%4-1.5)*.010))}}
};
const wallFace=(s,x,y,w,h,room,skirt)=>{const r=ROOM[room],P=oklch(...r.p),Pd=oklch(r.p[0]-.045,r.p[1],r.p[2]),K=oklch(...r.k),Kl=oklch(r.k[0]+.12,r.k[1],r.k[2]);rect(s,x,y,w,h,P);surface(s,x,y,w,h-skirt,room);rect(s,x,y,w,D,Pd);rect(s,x,y+h-skirt,w,skirt,K);rect(s,x,y+h-skirt,w,1,Kl);rect(s,x,y+h-1,w,1,oklch(r.k[0]-.14,r.k[1],r.k[2]))};
// the wall's top edge: stone blocks, one joint every half cell
const joints=(s,x,y,w,h)=>{for(let i=0;i<w;i++)if((x+i-X0+240)%24===12){rect(s,x+i,y,1,h,[222,216,208])}};
const glass=(s,x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const g=(i+j)%14;px(s,x+i,y+j,g<3?[222,243,250]:g===5?[200,232,246]:[150,205,232])}};
const light=(s,x,y,w,h,skew)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)px(s,x+i+Math.round(j*skew),y+j,[255,250,214],.30)};
export const drawBack=(outline=true)=>{ // everything behind row 1's furniture
 const s=canvas(W,H);rect(s,0,0,W,H,[23,24,38]);
 // ground shadow of the building, then the slab
 rect(s,X0-SIDE+4*D,MT+4*D,6*C+2*SIDE,UP+6*C+3*D+FRONT,[13,13,24]);
 for(let y=0;y<6;y++)for(let c=0;c<6;c++)floorCell(s,y,c);
 // back wall
 for(let c=0;c<6;c++){const k=kindAt(0,c),x=X0+c*C;wallFace(s,x,MT,C,UP+INTO,k,4*D);const r=ROOM[k];
  rect(s,x,MT+UP+INTO,C,D*1.5,SH,.22);
  if(is(I.windows,0,c)){const wx=x+5*D,wy=MT+5*D,ww=14*D,wh=13*D;rect(s,wx-1,wy-1,ww+2,wh+2,LINE);rect(s,wx,wy,ww,wh,CAP);rect(s,wx,wy+wh-1,ww,1,CAPS);glass(s,wx+3,wy+3,ww-6,wh-6);rect(s,wx+3,wy+3,ww-6,1,[96,140,176]);rect(s,wx+3,wy+3,1,wh-6,[96,140,176]);rect(s,wx+ww/2-1,wy+3,2,wh-6,CAP);rect(s,wx+3,wy+wh/2-1,ww-6,2,CAP);rect(s,wx-3,wy+wh,ww+6,3,CAPH);rect(s,wx-3,wy+wh+3,ww+6,1,LINE);rect(s,wx-2,wy+wh+4,ww+6,2,SH,.22);light(s,x+3*D,MT+UP+INTO+2*D,13*D,9*D,.45)}}
 for(let y=0;y<6;y++)if(is(I.windows,y,0))light(s,X0,Y0+y*C+5*D,14*D,12*D,.35);
 for(let c=0;c<6;c++)if(is(I.windows,5,c))light(s,X0+c*C+5*D,Y0+6*C-8*D,13*D,8*D,0);
 if(!outline)return s;
 // building outline: back cap and side walls, outside the cells
 const top=MT-3*D,hh=3*D+UP+6*C;
 rect(s,X0-SIDE-1,top-1,6*C+2*SIDE+2,hh+3*D+1,LINE);
 for(let y=top;y<top+hh+3*D;y++){for(const x of [X0-SIDE,X0+6*C]){rect(s,x,y,SIDE,1,CAP);px(s,x,y,CAPH);px(s,x+SIDE-1,y,CAPS)}}
 rect(s,X0-SIDE,top,6*C+2*SIDE,3*D,CAP);rect(s,X0-SIDE,top,6*C+2*SIDE,1,CAPH);joints(s,X0,top+1,6*C,3*D-2);rect(s,X0,top+3*D-1,6*C,1,CAPS);
 rect(s,X0,MT,6*C,1,LINE);
 return s};
// redraw what the building outline covered
export const drawInside=(s,back)=>{for(let y=MT+1;y<Y0+6*C;y++)for(let x=X0;x<X0+6*C;x++){const i=(y*W+x)*4;back.d.copy(s.d,i,i,i+4)}
 for(let y=MT;y<Y0+6*C;y++){px(s,X0,y,LINE,.55);px(s,X0+6*C-1,y,LINE,.55)}
 for(let y=MT+UP;y<Y0+6*C;y++)rect(s,X0+1,y,D,1,SH,.16);
 for(let y=0;y<6;y++)if(is(I.windows,y,0)){const t=Y0+y*C+4*D;rect(s,X0-SIDE,t-2,SIDE,1,LINE);rect(s,X0-SIDE,t,SIDE,16*D,CAP);rect(s,X0-SIDE+1,t,SIDE-2,16*D,LINE);glass(s,X0-SIDE+2,t+1,SIDE-4,16*D-2);rect(s,X0-SIDE,t-1,SIDE,1,CAPH);rect(s,X0-SIDE,t+16*D,SIDE,1,LINE);rect(s,X0-SIDE,t+8*D,SIDE,1,CAP)}
};
export const DOOR=14*D;
// walls that belong to row y: the one along its top, and the dividers in it
export const drawRowWalls=(s,y)=>{const t=Y0+y*C;
 const J=(C-DOOR)/2;
 if(y>0)for(let c=0;c<6;c++){if(roomAt(y-1,c)===roomAt(y,c))continue;const x=X0+c*C,k=kindAt(y,c);
  const parts=door(y-1,c,y,c)?[[0,J,1],[C-J,J,2]]:[[0,C,0]];
  for(const[a,w,e]of parts){const cap=3*D,ct=t-2*D;rect(s,x+a,ct+cap,w,FACE,[0,0,0]);wallFace(s,x+a,ct+cap,w,FACE,k,3*D);rect(s,x+a,ct+cap+FACE,w,D+1,SH,.22);rect(s,x+a,ct,w,cap,CAP);rect(s,x+a,ct,w,1,LINE);rect(s,x+a,ct+1,w,1,CAPH);joints(s,x+a,ct+2,w,cap-3);rect(s,x+a,ct+cap-1,w,1,CAPS);rect(s,x+a,ct+cap,w,1,LINE,.6);
   if(e===1){rect(s,x+a+w-1,ct,1,cap+FACE,LINE)}if(e===2){rect(s,x+a,ct,1,cap+FACE,LINE)}}
  if(parts.length>1)rect(s,x+J,t-1,DOOR,2,oklch(.60,.05,60));}
 const V=3*D;for(let c=1;c<6;c++){if(roomAt(y,c-1)===roomAt(y,c))continue;const x=X0+c*C-V/2;let a=y===0?-(UP+3*D)+3*D:-2*D,b=y<5?C+D:C;const seg=door(y,c-1,y,c)?[[a,FACE+2*D],[(C+DOOR)/2,b]]:[[a,b]];
  for(const[p,q]of seg){rect(s,x,t+p,V,q-p,CAP);rect(s,x,t+p,1,q-p,LINE);rect(s,x+V-1,t+p,1,q-p,LINE);rect(s,x+1,t+p,1,q-p,CAPH);rect(s,x+V-2,t+p,1,q-p,CAPS);rect(s,x+V,t+p,D,q-p,SH,.16);if(q!==b){rect(s,x,t+q-1,V,1,LINE)}if(seg.length>1&&p!==a)rect(s,x,t+p,V,1,LINE)}
  // close the end where no wall goes on below
  if(y<5)rect(s,x,t+b,V,1,LINE);}
};
export const drawFront=s=>{const t=Y0+6*C,x=X0-SIDE,w=6*C+2*SIDE,e=I.entrance[1]-1,gx=X0+e*C+(C-DOOR)/2;
 rect(s,x,t,w,3*D,CAP);rect(s,x+SIDE,t,6*C,1,LINE);rect(s,x+SIDE,t+1,6*C,1,CAPH);joints(s,x+SIDE,t+2,6*C,3*D-3);rect(s,x,t+3*D-1,w,1,CAPS);
 rect(s,x-1,t+3*D,w+2,FRONT,[86,92,124]);rect(s,x-1,t+3*D,w+2,1,LINE);rect(s,x-1,t+3*D+1,w+2,2,[70,74,106]);rect(s,x-1,t+3*D+FRONT-3,w+2,3,[58,60,90]);rect(s,x-1,t+3*D+FRONT-1,w+2,1,INK);
 const fy=t+3*D;for(let j=3;j<FRONT-3;j++)for(let i=0;i<w;i++){const row=Math.floor((j-3)/4);if((j-3)%4===3||(i+(row%2)*6)%12===0)px(s,x+i,fy+j,[76,81,112])}
 for(let c=0;c<6;c++)if(is(I.windows,5,c)){const ww=15*D,a=X0+c*C+(C-ww)/2;
  rect(s,a-2,fy+1,ww+4,FRONT-4,[58,60,90]); // the recess in the wall
  rect(s,a,fy+2,ww,FRONT-6,CAP);rect(s,a,fy+2,ww,1,CAPS); // frame, its top in the shade of the wall
  for(let p=0;p<3;p++){const pw=(ww-4)/3|0,q=a+1+p*(pw+1);for(let j=0;j<FRONT-8;j++)for(let i=0;i<pw;i++)px(s,q+i,fy+3+j,j===0?[74,104,140]:(i+j)%9<2?[170,206,226]:[112,156,192])}
  rect(s,a-3,fy+FRONT-4,ww+6,2,CAPH);rect(s,a-3,fy+FRONT-3,ww+6,1,CAPS);rect(s,a-2,fy+FRONT-2,ww+6,1,INK)}
 // entrance: the floor runs out through the gap onto a doormat step
 for(let j=0;j<3*D+FRONT;j++)for(let i=0;i<DOOR;i++){const r=ROOM[kindAt(5,e)].f;px(s,gx+i,t+j,j<3*D?oklch(...r):oklch(r[0]-.10,r[1],r[2]))}
 rect(s,gx+3*D,t+D,DOOR-6*D,3*D+2,[112,74,74]);rect(s,gx+3*D+1,t+D+1,DOOR-6*D-2,3*D,[142,94,86]);
 rect(s,gx-1,t,1,3*D+FRONT,LINE);rect(s,gx+DOOR,t,1,3*D+FRONT,LINE);rect(s,gx,t+3*D+FRONT-1,DOOR,1,INK);rect(s,gx,t+3*D+2,DOOR,1,oklch(.62,.03,80));
};
export const shadow=(s,cx,by,w)=>{const h=Math.max(3,Math.min(5,Math.round(w/9)))*1;const R=w/2+1;for(let j=-h;j<=h;j++)for(let i=-Math.ceil(R);i<=Math.ceil(R);i++)if((i/R)**2+(j/h)**2<=1)px(s,Math.round(cx+D+i),by+j,SH,.26)};
export const shadowBox=(s,x,by,w,d=4)=>{for(let j=-d;j<3;j++)for(let i=0;i<w+D+1;i++)if(j<2||(i>1&&i<w+D))px(s,x+i,by+j,SH,.26)};
