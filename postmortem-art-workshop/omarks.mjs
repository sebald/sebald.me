import { sharp } from './lib.mjs';import { load, save, mergeLook, trim } from './px.mjs';
const src={laptop:'laptop',yoghurt:'yoghurt-f',production:'production',inbox:'inbox','coffee-pot':'coffee-pot',roadmap:'roadmap-f','main-branch':'branch-f'};
const c=[];let i=0;for(const [n,f] of Object.entries(src)){const b=await sharp(`out/${f}.png`).resize({width:14,height:14,fit:'inside',kernel:'lanczos3'}).sharpen({sigma:.6,m1:1,m2:2}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 let s={d:b.data,w:b.info.width,h:b.info.height};for(let p=0;p<s.d.length;p+=4)s.d[p+3]=s.d[p+3]>=110?255:0;s=mergeLook(s,.035);await save(s,`out/k-${n}.png`);
 const tile=k=>sharp({create:{width:16,height:16,channels:4,background:'#f5efe2'}}).composite([{input:`out/k-${n}.png`,left:1+((14-s.w)>>1),top:1+(14-s.h)}]).png().toBuffer().then(t=>sharp(t).resize({width:16*k,kernel:'nearest'}).png().toBuffer());
 c.push({input:await tile(9),left:10+i*154,top:10},{input:await tile(3),left:10+i*54,top:170},{input:await sharp(`out/${f}.png`).resize({width:(await sharp(`out/${f}.png`).metadata()).width*4,kernel:'nearest'}).png().toBuffer(),left:10+i*154,top:240});i++}
const k=await sharp('out/t-kim-raw.png').metadata();c.push({input:await sharp('out/t-kim-raw.png').resize({width:k.width*7,kernel:'nearest'}).png().toBuffer(),left:1100,top:5});
await sharp({create:{width:1460,height:640,channels:3,background:'#d0c6b0'}}).composite(c).png().toFile('raw/view-o.png');
