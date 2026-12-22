import { load, save } from './px.mjs';
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const near=(map,c)=>{let b=[1e9];for(const k in map){const h=hex(k),d=(h[0]-c[0])**2+(h[1]-c[1])**2+(h[2]-c[2])**2;if(d<b[0])b=[d,map[k]]}return hex(b[1])};
const T={'#ce8338':'#cfa06c','#c0702a':'#b98654','#a3562b':'#99623f','#b3612b':'#a76f48','#f0b05a':'#e8c492','#de9647':'#dcb27e','#733730':'#6e4536','#572a20':'#573529','#431b23':'#43282a'};
for(const n of ['meetingTable','meetingTable-upright']){const t=await load(`out-v1/${n}.png`);for(let i=0;i<t.d.length;i+=4)if(t.d[i+3]>127)t.d.set(near(T,[...t.d.subarray(i,i+3)]),i);await save(t,`out/${n}.png`)}
