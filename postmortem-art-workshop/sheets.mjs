// Guide canvases: 2 art px per stage px, P image px per art px. Boxes: light = top face, dark = front, mid = what stands on it.
import { writeFileSync } from 'node:fs';
import { sharp, A } from './lib.mjs';
import { F, total } from './scale.mjs';
import { CAST } from './cast.mjs';
const W=2720,H=1530;
export const SHEETS={
  f1:{P:13,rows:[['chair','officeChair','sofa','beanbag'],['desk','filingCabinet','printer','plant']]},
  f2:{P:12,rows:[['fridge','coffeeMachine','waterCooler','whiteboard'],['serverRack','copier']]},
  f3:{P:13,rows:[['meetingTable','meetingTable-upright']]},
  p1:{P:11,people:[['jo','boss','theo','sam'],['it','intern','piet']]},
  s1:{P:10.6,people:[['intern','bo','ines','piet'],['sam','boss','jo']],h:24},
  v1:{P:10.6,rows:[['leni1','leni2','leni3'],['inbox1','inbox2','inbox3']]},
  s2:{P:10.6,people:[['nadia','lena','theo'],['kim','coach']],h:28},
  o3:{P:14,rows:[['yoghurt','laptop','production'],['coffee-pot','roadmap','main-branch']]},
  q1:{P:13,rows:[['p-jo','p-piet','p-nadia','p-sam'],['p-lena','p-bo','p-ines']]},
  q2:{P:13,rows:[['p-theo','p-kim','p-boss'],['p-intern','p-coach','p-ghost']]},
  t1:{P:10.6,rows:[['t-boss','t-kim'],['t-coach','t-piet']]},
  m1:{P:14,rows:[['m-jo','m-piet','m-nadia','m-sam'],['m-lena','m-bo','m-ines','m-theo'],['m-kim','m-boss','m-intern','m-coach']],mid:1},
  o1:{P:20,rows:[['inbox']]},
  p2:{P:11,people:[['nadia','lena','bo','ines'],['kim','coach','leni']]},
};
export const layout=s=>{const u=s.P*2,out=[];const rows=s.rows??s.people;rows.forEach((row,j)=>{const base=s.mid?H*(j+.5)/rows.length+196:H*(j+1)/rows.length-(rows.length>1?40:300);row.forEach((n,i)=>{const cx=W*(i+.5)/row.length;const f=s.rows?(F[n]??{w:16,top:8,front:8,up:0}):{w:n==='leni'?20:18,h:s.h??CAST[n].h};out.push({n,cx,base,u,f,cell:[W*i/row.length,H*j/rows.length,W/row.length,H/rows.length]})})});return out};
if(process.argv[1].endsWith('sheets.mjs'))for(const[k,s]of Object.entries(SHEETS)){let o='';for(const{cx,base,u,f}of layout(s)){const R=(y,h,c,w=f.w)=>o+=`<rect x="${cx-w*u/2}" y="${base-y*u}" width="${w*u}" height="${h*u}" fill="${c}"/>`;
 if(s.rows){R(f.front,f.front,'#7d8290');R(f.front+f.top,f.top,'#d9dce4');if(f.up)R(total(f),f.up,'#a7acb8',f.w-2)}else{R(f.h,f.h,'#a7acb8');if(f.h>20)R(s.h?14.5:f.h*.66,1/2,'#33363f');if(s.h)R(9,1/2,'#33363f')}}
 await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${o}</svg>`)).png().toFile(`raw/guide-${k}.png`)}
