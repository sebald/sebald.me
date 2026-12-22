import { load, save } from './px.mjs';
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const draw=async(n,P,G)=>{const w=G[0].length,t={w,h:G.length,d:Buffer.alloc(w*G.length*4)};G.forEach((r,y)=>{if(r.length!==w)throw n+' row '+y+' '+r.length;[...r].forEach((c,x)=>{if(c!=='.')t.d.set([...hex(P[c]),255],(y*w+x)*4)})});await save(t,`out/${n}.png`)};
await draw('inbox-n',{A:'#aa2c25',B:'#e5685b',D:'#86242d',E:'#848ca1',F:'#f1f3f7',G:'#c4c9d5',J:'#d64b41',S:'#cf3b36'},[
'...AAAAAAAAAAAAAAAA...',
'..ABBBBBBBBBBBBBBBBA..',
'..ABAAAAAAAAAAAAAABA..',
'..ABDEEEEEEEEEEEEDBA..',
'..ABDEFFFFFFFFFFEDBA..',
'.ABADEGFFFFFFFFGEDABA.',
'.ABAEFFGFFFFFFGFFEABA.',
'.ABAEFFFGFSSFGFFFEABA.',
'.ABAEFFFFGSSGFFFFEABA.',
'.ABAEFFFGFFFFGFFFEABA.',
'ABADEFFGFFFFFFGFFEDABA',
'ABADEFGFFFFFFFFGFEDABA',
'ABADEEEEEEEEEEEEEEDABA',
'ABAAAAEGGGGGGGGEAAAABA',
'DBBBBBAEEEEEEEEABBBBBD',
'DJJJJJBAAAAAAAABJJJJJD',
'DJJJJJJBBBBBBBBJJJJJJD',
'DJJJJJJJJJJJJJJJJJJJJD',
'DJJJJJJJJJJJJJJJJJJJJD',
'DAJJJJJJJJJJJJJJJJJJAD',
'.DDDDDDDDDDDDDDDDDDDD.']);
{const t=await load('out/tlay-n.png'),at=(x,y)=>(y*t.w+x)*4;for(let y=22;y<t.h;y++)for(let x=6;x<71;x++)if(y>=28)t.d.fill(0,at(x,y),at(x,y)+4);else if(x>28&&x<52)t.d.copy(t.d,at(x,y),at(26,y),at(26,y)+4);await save(t,'out/meetingTable-n.png')}
{const t=await load('out/tup-n.png'),H=76,n=H-t.h,d=Buffer.alloc(t.w*H*4),cut=30;for(let y=0;y<H;y++){const s=y<cut?y:y<cut+n?cut:y-n;t.d.copy(d,y*t.w*4,s*t.w*4,(s+1)*t.w*4)}await save({w:t.w,h:H,d},'out/meetingTable-upright-n.png')}
{const t=await load('out/it-s.png');for(const[x,y]of[[16,14],[8,16]])t.d.set([...hex('#1c1c21'),255],(y*t.w+x)*4);await save(t,'out/it-s.png')}
