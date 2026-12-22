import { sharp } from './lib.mjs';
const W=2720,H=1530;
const guide=async(k,rects)=>sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${rects.map(([x,y,w,h,c])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`).join('')}</svg>`)).png().toFile(`raw/guide-${k}.png`);
const row=(n,i,cols)=>W*(i+.5)/cols;
{const u=21.2,r=[];[[3,0],[2,1]].forEach(([n,j])=>{for(let i=0;i<n;i++){const cx=row(n,i,n),b=H*(j+1)/2-50;r.push([cx-9*u,b-28*u,18*u,28*u,'#a7acb8'],[cx-9*u,b-14.5*u,18*u,10,'#33363f'],[cx-9*u,b-9*u,18*u,10,'#33363f'])}});await guide('s2',r)}
{const u=28,r=[];for(let j=0;j<2;j++)for(let i=0;i<3;i++){const cx=row(3,i,3),b=H*(j+1)/2-130;r.push([cx-7*u,b-7*u,14*u,7*u,'#7d8290'],[cx-7*u,b-14*u,14*u,7*u,'#d9dce4'])}await guide('o3',r)}
{const s=48*13,r=[];[[4,0],[3,1]].forEach(([n,j])=>{for(let i=0;i<n;i++){const cx=row(n,i,n),b=H*(j+1)/2-60;r.push([cx-s/2,b-s,s,s,'#a7acb8']);}});await guide('q1',r)}
const ref=async(file,names,P,cols)=>{const c=[];let y=40,X=0;for(let i=0;i<names.length;i+=cols){let x=40,h=0;const ms=await Promise.all(names.slice(i,i+cols).map(async n=>{const m=await sharp(`out/${n}.png`).metadata();return[n,Math.round(m.width*P),Math.round(m.height*P)]}));h=Math.max(...ms.map(m=>m[2]));for(const[n,w,hh]of ms){c.push({input:await sharp(`out/${n}.png`).resize({width:w,height:hh,kernel:'nearest'}).png().toBuffer(),left:x,top:y+h-hh});x+=w+50}X=Math.max(X,x);y+=h+50}await sharp({create:{width:X,height:y,channels:3,background:'#b9bbc6'}}).composite(c).jpeg({quality:94}).toFile(file)};
await ref('raw/ref-s2a.jpg',['nadia','lena','theo','kim','coach'],10.6,5);
await ref('raw/ref-s2b.jpg',['bo-s','ines-s','sam-s','boss-s','jo-s'],10.6,5);
await ref('raw/ref-o3.jpg',['inbox','desk','coffeeMachine','fridge','plant','serverRack'],14,6);
await ref('raw/ref-q1.jpg',['jo','piet','nadia','sam','lena','bo','ines'],13,4);
