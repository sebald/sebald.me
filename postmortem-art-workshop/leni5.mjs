import { sharp } from './lib.mjs';
const R='/Users/sebastian/Projects/sebald.me/.claude/worktrees/postmortem-c-art/packages/postmortem/src/assets/sources/pixel/';
const c=[];let i=0;for(const f of ['figures/leni-standing','landing/leni-standing','landing/leni-sitting','figures/leni-sitting']){const m=await sharp(R+f+'.png').metadata();console.log(f,m.width,m.height);c.push({input:R+f+'.png',left:4+i*46+Math.floor((40-m.width)/2),top:68-m.height});i++}
const b=await sharp({create:{width:190,height:72,channels:3,background:'#cdbfa4'}}).composite(c).png().toBuffer();await sharp(b).resize({width:1140,kernel:'nearest'}).png().toFile('raw/leni5.png');
