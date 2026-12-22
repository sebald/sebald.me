// Two ways to draw the front wall, and the taller back window
import * as S from './shell.mjs';
const {D,C,X0,Y0,SIDE,W,DOOR,I,oklch,px,rect}=S;
const CAP=[244,240,230],CAPH=[255,253,246],CAPS=[203,196,190],LINE=[92,84,112],INK=[44,38,62],JO=[222,216,208];
const BR=[86,92,124],BRL=[98,104,138],BRD=[72,77,108],BASE=[58,60,90],WOOD=[150,98,66],WOODL=[182,126,84],WOODD=[104,66,56],FRAME=[232,228,220];
const is=(l,y,c)=>l.some(([a,b])=>a===y+1&&b===c+1),kind=(y,c)=>I.roomLegend[I.rooms[y][c]].kind;
const T=Y0+6*C,CP=3*D;
const cap=(s,x,y,w)=>{rect(s,x,y,w,CP,CAP);rect(s,x,y,w,1,LINE);rect(s,x,y+1,w,1,CAPH);for(let i=0;i<w;i++)if((x+i-X0+240)%24===12)rect(s,x+i,y+2,1,CP-3,JO);rect(s,x,y+CP-1,w,1,CAPS)};
const brick=(s,x,y,w,h,base)=>{rect(s,x,y,w,h,BR);for(let j=0;j<h-base;j++)for(let i=0;i<w;i++){const r=Math.floor(j/5),a=(x+i-X0+240+(r%2)*6)%12;if(j%5===4||a===0)px(s,x+i,y+j,BRD);else if(j%5===0&&((x+i-X0+240+(r%2)*6)/12|0)%3===r%3)px(s,x+i,y+j,BRL)}rect(s,x,y,w,1,LINE);rect(s,x,y+1,w,2,BRD);rect(s,x,y+h-base,w,base,BASE);rect(s,x,y+h-base,w,1,BRD);rect(s,x,y+h-1,w,1,INK)};
const grow=(s,h)=>{const n=S.canvas(W,h);s.d.copy(n.d,0,0,Math.min(s.d.length,n.d.length));for(let y=s.h;y<h;y++)rect(n,0,y,W,1,[23,24,38]);return n};
const clear=(s)=>rect(s,0,T,W,s.h-T,[23,24,38]);
const ground=(s,F)=>{rect(s,X0-SIDE+4*D,T+CP+F,6*C+2*SIDE,4*D,[13,13,24]);rect(s,X0+6*C+SIDE,T-20,4*D,F+CP+20+4*D,[13,13,24])};
// A: the wall is cut low. A window is a gap in its top edge with the pane standing in it, the entrance a gap you walk through
export const frontA=s=>{const F=7*D;clear(s);ground(s,F);const x=X0-SIDE,w=6*C+2*SIDE,e=I.entrance[1]-1,gx=X0+e*C+(C-DOOR)/2;cap(s,x,T,w);brick(s,x-1,T+CP,w+2,F,3);
 for(let c=0;c<6;c++)if(is(I.windows,5,c)){const ww=32,a=X0+c*C+(C-ww)/2;
  rect(s,a-1,T,ww+2,CP+3,LINE);rect(s,a,T+1,ww,CP+1,FRAME);              // the opening, full depth of the wall
  rect(s,a+2,T+1,ww-4,4,[126,170,200]);for(let i=0;i<ww-4;i++){const g=(i)%13;for(let j=0;j<4;j++)px(s,a+2+i,T+1+j,(g+j)%13<3?[226,244,250]:[158,210,234])}rect(s,a+2,T+1,ww-4,1,[104,146,180]);
  rect(s,a+ww/2-1,T+1,2,4,FRAME);
  rect(s,a-2,T+CP,ww+4,2,CAPH);rect(s,a-2,T+CP+2,ww+4,1,CAPS);rect(s,a-1,T+CP+3,ww+3,2,BASE)}  // sill outside, its shadow on the brick
 const f=oklch;const r=S.ROOM[kind(5,e)].f;for(let j=0;j<CP+F;j++)for(let i=0;i<DOOR;i++)px(s,gx+i,T+j,j<CP?f(...r):f(r[0]-.05-(j-CP)*.004,r[1],r[2]));
 rect(s,gx,T+CP,DOOR,1,f(r[0]-.12,r[1],r[2]));
 for(const[a,sx]of[[gx-4,0],[gx+DOOR,1]]){rect(s,a,T-1,4,CP+F,WOOD);rect(s,a,T-1,4,CP,WOODL);rect(s,a,T-1,4,1,WOODD);rect(s,a,T-1,1,CP+F,WOODD);rect(s,a+3,T-1,1,CP+F,WOODD);rect(s,a,T+CP+F-2,4,1,INK)}
 rect(s,gx,T,2,CP+F-1,S.SH,.22);
 const m=gx+4,mw=DOOR-8;rect(s,m,T+CP+3,mw,F-4,[112,62,66]);rect(s,m+1,T+CP+4,mw-2,F-6,[176,92,84]);for(let i=2;i<mw-2;i+=3)rect(s,m+i,T+CP+6,1,F-10,[146,74,74]);rect(s,gx,T+CP+F-1,DOOR,1,INK);return s};
// B: the wall stands at full height, seen from outside: brick, real windows, a glazed double door; a mat inside marks the way out
export const FB=16*D;
export const frontB=(s0)=>{const s=grow(s0,s0.h+FB-7*D),F=FB;clear(s);ground(s,F);const x=X0-SIDE,w=6*C+2*SIDE,e=I.entrance[1]-1,gx=X0+e*C+(C-30)/2,Y=T+CP;cap(s,x,T,w);brick(s,x-1,Y,w+2,F,5);
 const pane=(a,y,pw,ph)=>{for(let j=0;j<ph;j++)for(let i=0;i<pw;i++){const g=(i+j+a)%22;px(s,a+i,y+j,j<2?[62,88,124]:g<4?[166,206,226]:g===6?[142,186,212]:[104,150,186])}};
 for(let c=0;c<6;c++)if(is(I.windows,5,c)){const ww=30,h=19,a=X0+c*C+(C-ww)/2,y=Y+5;rect(s,a-1,y-1,ww+2,h+1,INK);rect(s,a,y,ww,h,FRAME);rect(s,a,y,ww,1,CAPS);pane(a+2,y+2,12,h-3);pane(a+16,y+2,12,h-3);rect(s,a-2,y+h-1,ww+4,2,CAPH);rect(s,a-2,y+h+1,ww+4,1,CAPS);rect(s,a-1,y+h+2,ww+4,2,BASE)}
 {const y=Y+3,h=F-3;rect(s,gx-3,y-1,36,h+1,INK);rect(s,gx-2,y,34,h,WOOD);rect(s,gx-2,y,34,1,WOODL);rect(s,gx-2,y,1,h,WOODL);rect(s,gx,y+3,30,h-3,WOODD);
  for(const q of[0,15]){rect(s,gx+q,y+3,15,h-3,WOOD);rect(s,gx+q,y+3,1,h-3,WOODD);rect(s,gx+q+14,y+3,1,h-3,WOODD);pane(gx+q+3,y+5,9,h-13);rect(s,gx+q+3,y+h-7,9,4,WOODD);rect(s,gx+q+4,y+h-6,8,3,WOODL)}
  for(const q of[12,17])rect(s,gx+q,y+13,1,5,[250,214,140]);
  rect(s,gx-4,Y+F-2,38,3,CAP);rect(s,gx-4,Y+F-2,38,1,CAPH);rect(s,gx-4,Y+F+1,38,1,INK)}
 return s};
export const matInside=s=>{const e=I.entrance[1]-1,m=X0+e*C+11,y=T-15;rect(s,m,y,26,11,[112,62,66]);rect(s,m+1,y+1,24,9,[176,92,84]);for(let i=3;i<23;i+=3)rect(s,m+i,y+3,1,5,[146,74,74])};
// C: within 8 stage px. Cut low like A, but the glazing runs from the cut down through the brick, and the entrance has two glass doors
export const FC=8*D;
export const frontC=s0=>{const s=grow(s0,s0.h+FC-7*D),F=FC;clear(s);ground(s,F);const x=X0-SIDE,w=6*C+2*SIDE,e=I.entrance[1]-1,Y=T+CP;cap(s,x,T,w);brick(s,x-1,Y,w+2,F,3);
 const pane=(a,y,pw,ph,k=0)=>{for(let j=0;j<ph;j++)for(let i=0;i<pw;i++){const g=(i+j+k)%17;px(s,a+i,y+j,g<3?[190,222,236]:g===5?[158,200,222]:[116,164,198])}};
 const top=(a,ww)=>{rect(s,a,T,ww,1,LINE);rect(s,a,T+1,ww,CP-1,FRAME);rect(s,a+2,T+2,ww-4,3,[176,220,240]);rect(s,a+2,T+2,ww-4,1,[104,146,180])};
 for(let c=0;c<6;c++)if(is(I.windows,5,c)){const ww=34,a=X0+c*C+(C-ww)/2,h=F-4;rect(s,a-1,T,ww+2,CP+h+1,LINE);top(a,ww);rect(s,a,Y,ww,h,FRAME);rect(s,a,Y,ww,1,CAPS);pane(a+2,Y+2,14,h-3,2);pane(a+18,Y+2,14,h-3,9);rect(s,a+16,T+2,2,3,FRAME);rect(s,a-2,Y+h-1,ww+4,2,CAPH);rect(s,a-2,Y+h+1,ww+4,1,CAPS);rect(s,a-1,Y+h+2,ww+3,1,INK)}
 {const ww=34,a=X0+e*C+(C-ww)/2;rect(s,a-1,T,ww+2,CP+F,WOODD);rect(s,a,T+1,ww,CP-1,WOODL);rect(s,a+3,T+2,ww-6,3,[176,220,240]);rect(s,a+3,T+2,ww-6,1,[104,146,180]);rect(s,a+16,T+2,2,3,WOODL);
  for(const q of[0,17]){rect(s,a+q,Y,17,F-1,WOOD);rect(s,a+q,Y,17,1,WOODL);pane(a+q+3,Y+2,11,F-6,q)}rect(s,a+16,Y,1,F-1,WOODD);
  for(const q of[14,18])rect(s,a+q,Y+4,1,6,[250,214,140]);rect(s,a-3,Y+F-2,ww+6,2,CAPS);rect(s,a-3,Y+F-2,ww+6,1,CAPH);rect(s,a-3,Y+F-1,ww+6,1,INK)}
 return s};
// Fourth round: B's low wall, A's open entrance, and two windows: glass that stops higher, or a U cut out of the wall
export const front4=u=>s0=>{const s=grow(s0,s0.h+FC-7*D),F=FC;frontA(s);const Y=T+CP;
 const x=X0-SIDE,w=6*C+2*SIDE,e=I.entrance[1]-1,gx=X0+e*C+(C-DOOR)/2;
 // redo the wall one stage px taller, but keep A's entrance: draw it on a copy
 const keep=S.canvas(W,s.h);s.d.copy(keep.d);clear(s);ground(s,F);cap(s,x,T,w);brick(s,x-1,Y,w+2,F,3);
 for(let y=T-1;y<Y+7*D;y++)for(let i=gx-4;i<gx+DOOR+4;i++){const yy=y>=Y+7*D-4?y+2:y;const k=(y*W+i)*4;px(s,i,yy,[keep.d[k],keep.d[k+1],keep.d[k+2]]);if(yy!==y&&y<Y+7*D-2)px(s,i,y,[keep.d[k],keep.d[k+1],keep.d[k+2]])}
 const pane=(a,y,pw,ph,k=0)=>{for(let j=0;j<ph;j++)for(let i=0;i<pw;i++){const g=(i+j+k)%17;px(s,a+i,y+j,g<3?[190,222,236]:g===5?[158,200,222]:[116,164,198])}};
 for(let c=0;c<6;c++)if(is(I.windows,5,c)){const ww=34,a=X0+c*C+(C-ww)/2;
  if(!u){const h=8;rect(s,a-1,T,ww+2,CP+h,LINE);rect(s,a,T+1,ww,CP-1,FRAME);rect(s,a+2,T+2,ww-4,3,[176,220,240]);rect(s,a+2,T+2,ww-4,1,[104,146,180]);rect(s,a+16,T+2,2,3,FRAME);
   rect(s,a,Y,ww,h,FRAME);rect(s,a,Y,ww,1,CAPS);pane(a+2,Y+1,14,h-2,2);pane(a+18,Y+1,14,h-2,9);rect(s,a-2,Y+h-1,ww+4,2,CAPH);rect(s,a-2,Y+h+1,ww+4,1,CAPS);rect(s,a-1,Y+h+2,ww+3,1,BRD)}
  else{const r=S.ROOM[kind(5,c)].f,dp=8;for(let j=0;j<dp;j++)for(let i=0;i<ww;i++)px(s,a+i,T+j,oklch(r[0]-(j<2?.05:0),r[1],r[2]));
   rect(s,a-1,T,1,dp+CP,LINE);rect(s,a+ww,T,1,dp+CP,LINE);for(const q of[a-3,a+ww+1])rect(s,q,T+1,2,CP+dp-1,CAPH);
   rect(s,a,T+dp,ww,CP,CAP);rect(s,a,T+dp,ww,1,LINE);rect(s,a,T+dp+1,ww,1,CAPH);rect(s,a,T+dp+CP-1,ww,1,CAPS);rect(s,a,T+dp+CP,ww,1,BRD);
   }}
 return s};
