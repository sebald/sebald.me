import { existsSync } from 'node:fs';
import { sharp } from './lib.mjs';
import { load, save } from './px.mjs';
import * as S from './shell.mjs';
const code={B:'whiteboard',F:'fridge',K:'coffeeMachine',c:'chair',W:'waterCooler',d:'desk',o:'officeChair',s:'sofa',p:'plant'};
const flat=new Set(['plant','officeChair','waterCooler']);
const {D,C,X0,Y0}=S;
const INK=[18,20,31],CREAM=[246,243,232],BLUE=[143,214,255],YEL=[242,193,78];
const dim=(c,g,b)=>{const y=.2126*c[0]+.7152*c[1]+.0722*c[2];return c.map(v=>Math.round((v+(y-v)*g)*b))};
const dimSprite=(t,g,b)=>{const d=Buffer.from(t.d);for(let i=0;i<d.length;i+=4)if(d[i+3]>=128){const c=dim([d[i],d[i+1],d[i+2]],g,b);d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]}return{...t,d}};
const outline=(s,t,x,y,c)=>{const on=(i,j)=>i>=0&&j>=0&&i<t.w&&j<t.h&&t.d[(j*t.w+i)*4+3]>=128;const R=3;for(let j=-R;j<t.h+R;j++)for(let i=-R;i<t.w+R;i++){if(on(i,j))continue;let m=9;for(let b=-R;b<=R;b++)for(let a=-R;a<=R;a++)if(on(i+a,j+b))m=Math.min(m,Math.abs(a)+Math.abs(b));if(m<=3)S.px(s,x+i,y+j,m<=2?c:INK)}};
/** marks (Track D's set A): taken:{rows,cols}, x:[[r,c]], maybe:{'r,c':[names]}, lit:[[r,c]], selected:name, cursor:[r,c] */
export const render=async({cast=[],file,taken={rows:[],cols:[]},x=[],maybe={},lit=[],selected,cursor,furniture=true,front,mat})=>{
 let s=S.drawBack(),b=S.drawBack(false);const tk=(y,c)=>taken.rows.includes(y+1)||taken.cols.includes(c+1);
 for(let y=0;y<6;y++)for(let c=0;c<6;c++){const y0=Y0+y*C+(y?0:S.INTO);if(tk(y,c))for(let j=y0;j<Y0+(y+1)*C;j++)for(let i=X0+c*C;i<X0+(c+1)*C;i++){const k=(j*S.W+i)*4;const q=dim([b.d[k],b.d[k+1],b.d[k+2]],.55,.48);b.d[k]=q[0];b.d[k+1]=q[1];b.d[k+2]=q[2]}
  if(lit.some(l=>l[0]===y+1&&l[1]===c+1))S.rect(b,X0+c*C,y0,C,Y0+(y+1)*C-y0,BLUE,.42)}
 if(mat)mat(b);S.drawInside(s,b);
 for(let y=0;y<6;y++){S.drawRowWalls(s,y);const by=Y0+(y+1)*C-2*D;const items=[];
  if(furniture)for(let c=0;c<6;c++){let k=S.I.furniture[y][c],n=code[k],cx=X0+c*C+C/2,t=tk(y,c);if(k==='m'){if(S.I.furniture[y][c-1]==='m')continue;n='meetingTable';cx+=C/2;t=t&&tk(y,c+1)}if(n)items.push({n,cx,by,t})}
  for(const p of cast)if(p.at[0]===y+1)items.push({n:p.n,person:true,cx:X0+(p.at[1]-1)*C+C/2+(p.dx??0),by:by-(p.lift??0),sit:p.sit,mirror:p.mirror});
  for(const pass of[0,1])for(const it of items){if(!it.person===!!pass)continue;const f=`out/${it.n}.png`;if(!existsSync(f))continue;let t=await load(f);if(it.t)t=dimSprite(t,.45,.68);const x=Math.round(it.cx-t.w/2);
   if(!it.sit){if(it.person||flat.has(it.n))S.shadow(s,it.cx,it.by-1,Math.min(t.w,it.person?26:t.w*.8));else S.shadowBox(s,x+1,it.by-1,t.w-2)}
   if(it.person&&selected===it.n)outline(s,t,x,it.by-t.h,YEL);
   S.put(s,t,x,it.by-t.h)}
  for(let c=0;c<6;c++){const X=X0+c*C,Y=Y0+y*C,m=maybe[`${y+1},${c+1}`]??[];
   if(x.some(v=>v[0]===y+1&&v[1]===c+1)){const pts=[];for(let i=0;i<16;i++)pts.push([i,i],[15-i,i]);const ox=X+C/2-9,oy=Y+4*D+(m.length?12:0);for(const[a,q]of pts)S.rect(s,ox+a-1,oy+q-1,5,5,INK);for(const[a,q]of pts)S.rect(s,ox+a,oy+q,3,3,CREAM)}
   for(const[i,n]of m.entries()){const[hx,hy]=FACE[n],pad=await sharp(`out/${n}.png`).extend({left:8,right:8,top:4,bottom:4,background:{r:0,g:0,b:0,alpha:0}}).png().toBuffer(),z=await sharp(pad).extract({left:hx+8,top:hy+4,width:28,height:26}).resize(14,13,{kernel:'lanczos3'}).sharpen({sigma:.6}).ensureAlpha().raw().toBuffer();const fx=X+C/2-m.length*8+i*16+1,fy=Y+2;S.rect(s,fx-1,fy-1,16,15,INK);S.rect(s,fx,fy,14,13,CREAM);S.put(s,{d:z,w:14,h:13},fx,fy)}
   const cor=(o,l,th,col)=>{for(const[a,q]of[[0,0],[1,0],[0,1],[1,1]]){const ex=a?X+C-o-l:X+o,ey=q?Y+C-o-th:Y+o;S.rect(s,ex,ey,l,th,col);S.rect(s,a?X+C-o-th:X+o,q?Y+C-o-l:Y+o,th,l,col)}};
   if(lit.some(l=>l[0]===y+1&&l[1]===c+1)){cor(2,12,4,INK);cor(3,10,2,BLUE)}}
 }
 if(front)s=front(s);else S.drawFront(s);
 if(cursor){const X=X0+(cursor[1]-1)*C,Y=Y0+(cursor[0]-1)*C;for(const[o,t,c]of[[0,4,INK],[0,3,YEL]]){S.rect(s,X+o,Y+o,C,t,c);S.rect(s,X,Y+C-t,C,t,c);S.rect(s,X,Y,t,C,c);S.rect(s,X+C-t,Y,t,C,c)}}
 await save(s,file);return s};
export const FACE={jo:[8,3],boss:[4,0],theo:[-2,0],sam:[1,0],it:[4,1],intern:[1,0],piet:[-1,0],coach:[8,2],nadia:[1,0]};
