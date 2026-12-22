// node pick.mjs <raw> <minBlob> name@x0,x1[,y0,y1] ... : cuts one piece out of a render by fractions of the picture, on its own grid
import { load, save, findPitch, grid, sampleGrid, trim, mergeLook, crop } from './px.mjs';
const [f,...a]=process.argv.slice(2);const im=await load(`raw/${f}.png`);
await Promise.all(a.map(async s=>{const[n,r]=s.split('@'),[x0,x1,y0=0,y1=1]=r.split(',').map(Number);const c=crop(im,Math.round(im.w*x0),Math.round(im.h*y0),Math.round(im.w*(x1-x0)),Math.round(im.h*(y1-y0)));const p=findPitch(c),K=Number(process.env.K)||p[0][0],g=grid(c,K),t=mergeLook(trim(sampleGrid(c,g.X,g.Y)),.03);await save(t,`out/${n}.png`);console.log(n,'guess',p.map(v=>v[0].toFixed(1)).join('/'),'pitch',g.pitch.map(v=>v.toFixed(1)).join('x'),t.w+'x'+t.h,t.end)}));
