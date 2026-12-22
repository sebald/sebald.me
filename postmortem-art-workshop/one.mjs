import { load, save, findPitch, grid, sampleGrid, trim, mergeLook, crop } from './px.mjs';
const im=await load('raw/t3.png');const x0=Math.round(im.w*.36),c=crop(im,x0,0,Math.round(im.w*.27),im.h);const K=findPitch(c)[0][0],g=grid(c,K);const r=mergeLook(trim(sampleGrid(c,g.X,g.Y)),.03);console.log(K,r.w,r.h,g.pitch);await save(r,'out/t-kim.png');
