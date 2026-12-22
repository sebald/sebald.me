import { X0, Y0 } from './shell.mjs';
import { sharp } from './lib.mjs'; import { F, ADULT, total } from './scale.mjs'; import { CAST } from './cast.mjs'; import { mkdirSync, copyFileSync, writeFileSync, existsSync } from 'node:fs';
mkdirSync('page/img',{recursive:true});
const dim={};const put=async(src,as)=>{copyFileSync(src,`page/img/${as}`);const m=await sharp(src).metadata();dim[as]=[m.width,m.height]};
for(const k of ['cmp-old','cmp-a','cmp-c','cmp-empty','line-colour','line-black','line-deutan','line-protan','bw-old','bw-new','bo-land','nadia-land','leni-land','leni-n','leni-lie','it-s','inbox-n','meetingTable-n','meetingTable-upright-n','yog2','mk-ines','mk-nadia','mo-nadia'])await put(`out/${k}.png`,`${k}.png`);
for(const k of ['inbox','meetingTable','meetingTable-upright','it','leni1','m-ines','yoghurt'])await put(`out-v2/${k}.png`,`old-${k}.png`);
for(const k of ['nadia','bo','leni'])for(const p of ['pose','land'])await put(`landing/${k}-${p}.png`,`l-${k}-${p}.png`);
for(const k of ['jo','ines','theo','kim']){for(const p of['po','pp']){await sharp({create:{width:48,height:48,channels:3,background:'#0f1019'}}).composite([{input:`out/${p}-${k}.png`,gravity:'south'}]).png().toFile(`out/h-${p}-${k}.png`);await put(`out/h-${p}-${k}.png`,`h-${p}-${k}.png`)}}
const pieces=Object.keys(F);for(const n of ['nadia',...pieces]){if(!existsSync(`out/${n}.png`)){console.log('missing',n);continue}await put(`out/${n}.png`,`${n}.png`)}

for(const n of Object.keys(CAST))await put(`out/${n}.png`,`${n}.png`);
const img=(f,k,alt)=>`<img class="px" src="img/${f}" width="${dim[f][0]*k}" height="${dim[f][1]*k}" alt="${alt}">`;

// second half: the rest of the art, straight from the repo's sources
const SRC='/Users/sebastian/Projects/sebald.me/.claude/worktrees/postmortem-c-art/packages/postmortem/src/assets/sources/pixel/';
const strip=async(files,as,{gap=8,pad=6,bg='#b6bac4',tiles}={})=>{const M=await Promise.all(files.map(f=>sharp(SRC+f+'.png').metadata()));const H=Math.max(...M.map(m=>m.height))+pad*2;let x=pad;const c=[];M.forEach((m,i)=>{if(tiles?.[i])c.push({input:{create:{width:16,height:16,channels:3,background:tiles[i]}},left:x-1,top:H-pad-15});c.push({input:SRC+files[i]+'.png',left:x+(tiles?((14-m.width)>>1):0),top:H-pad-m.height});x+=(tiles?14:m.width)+gap});await sharp({create:{width:x-gap+pad,height:H,channels:3,background:bg}}).composite(c).png().toFile('page/img/'+as);dim[as]=[x-gap+pad,H]};
const ALL=0;const IDS=['pm-jo','pm-piet','pm-nadia','dev-sam','dev-lena','dev-bo','designer-ines','designer-theo','designer-kim','boss','intern','agile-coach','it','leni'],OBJ=['laptop','yoghurt','production','inbox','coffee-pot','roadmap','main-branch'];
await strip(IDS.map(i=>`figures/${i}-sitting`),'sitting.png');await strip(['boss','designer-kim','agile-coach','pm-piet'].map(i=>`figures/${i}-target`),'targets.png',{gap:14});
{const A=[...IDS,'ghost'];await strip(A.slice(0,8).map(i=>`portraits/${i}`),'portraits-1.png',{bg:'#0f1019'});await strip(A.slice(8).map(i=>`portraits/${i}`),'portraits-2.png',{bg:'#0f1019'})}await strip(OBJ.map(i=>`objects/${i}`),'objects.png',{gap:12});
const CL=['#3f8f8b','#8fc63f','#8a4a9e','#2f6fd6','#2f6650','#949798','#e87f9a','#8a2a3c','#e9e7ee','#40424b','#7a8450','#f0682a','#5d6270','#c98f5f'];
await strip(IDS.map(i=>`marks/${i}`),'marks-1.png',{gap:7,tiles:CL,bg:'#d0c6b0'});await strip(OBJ.map(i=>`marks/${i}`),'marks-2.png',{gap:7,tiles:OBJ.map(()=>'#f5efe2'),bg:'#d0c6b0'});
await strip([...IDS,...OBJ].map(i=>`marks/${i}`),'marks.png',{gap:7,tiles:[...CL,...OBJ.map(()=>'#f5efe2')],bg:'#d0c6b0'});
const ROOMS=[['meetingRoom','Meeting room','desk'],['openSpace','Open space','officeChair'],['kitchen','Kitchen','fridge'],['reception','Reception','plant'],['phoneBooth','Phone booth','chair'],['lounge','Lounge (new)','beanbag'],['bossOffice','Boss office (new)','desk'],['designStudio','Design studio (new)','whiteboard'],['hallway','Hallway (new)','waterCooler'],['itCorner','IT corner (new)','printer'],['serverRoom','Server room (new)','serverRack']];
for(const[r,,f]of ROOMS){const m=await sharp(SRC+`furniture/${f}.png`).metadata(),c=[];for(const x of[0,48,96]){for(const y of[40,88])c.push({input:SRC+`floors/${r}.png`,left:x,top:y});c.push({input:SRC+`walls/back-${r}.png`,left:x,top:0})}c.push({input:SRC+'walls/back-window.png',left:0,top:0},{input:SRC+`furniture/${f}.png`,left:96+((48-m.width)>>1),top:84-m.height});c.push({input:SRC+'figures/pm-nadia-standing.png',left:58,top:132-56});await sharp({create:{width:144,height:136,channels:3,background:'#161825'}}).composite(c).png().toFile(`page/img/room-${r}.png`);dim[`room-${r}.png`]=[144,136]}
const wide=(f,k,alt)=>`<div class="scroll">${img(f,k,alt)}</div>`;
const name={chair:'Chair',officeChair:'Office chair',sofa:'Sofa',beanbag:'Beanbag',desk:'Desk',meetingTable:'Meeting table','meetingTable-upright':'Table, upright',plant:'Plant',printer:'Printer',copier:'Copier',fridge:'Fridge',coffeeMachine:'Coffee machine',waterCooler:'Water cooler',whiteboard:'Whiteboard',serverRack:'Server rack',filingCabinet:'Filing cabinet',inbox:'Inbox (target)'};
const was={it:'brown skin, black beard',theo:'teal scarf',sam:'headphones round the neck',kim:'sky-blue top',coach:'shirt with mustard notes'};
const scale=['nadia',...pieces].filter(n=>dim[n+'.png']).map(n=>`<figure>${img(n+'.png',2,'')}<figcaption><b>${name[n]??'Adult'}</b><br>${n==='nadia'?`${ADULT.h} high, hip ${ADULT.hip}`:`${F[n].w} wide, ${total(F[n])} high`}</figcaption></figure>`).join('');
const people=Object.entries(CAST).map(([k,c])=>`<tr><td>${img((k==='leni'?'leni-n':k)+'.png',1,'')}</td><td><b>${c.name[0].toUpperCase()+c.name.slice(1)}</b></td><td>${c.shape}</td><td>${c.colour}${was[k]?` <i>(was: ${was[k]})</i>`:''}</td><td>${c.pose}</td></tr>`).join('');
const fig=(f,k,c)=>`<figure>${img(f,k,'')}<figcaption>${c}</figcaption></figure>`;
writeFileSync('page/index.html',`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Postmortem proof board</title>
<meta name="claude:search" content="Proof of a new pixel-art look for a puzzle game board, incident INC-003. Third round: the board before and after, two variants of the front wall to pick from, a moving landing test, smaller changes side by side, and the rest of the art. Dark page.">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;800&display=swap">
<style>
:root{color-scheme:dark}*{box-sizing:border-box;min-width:0}body{margin:0;background:#161825;color:#eceaf2;font:16px/1.55 Figtree,system-ui,sans-serif;overflow-x:clip}
section,header{padding:clamp(28px,4vw,56px) max(4vw,16px)}section:nth-of-type(even){background:#232741}.in{max-width:1180px;margin:auto}
h1{font-size:clamp(32px,5vw,48px);line-height:1.05;margin:0 0 12px;font-weight:800}h2{font-size:26px;line-height:1.15;margin:0 0 10px}p,li{max-width:68ch}p{margin:0 0 14px}h3{font-size:19px;margin:32px 0 6px}
.row{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start;margin-top:20px}figure{margin:0}figcaption{margin-top:8px;max-width:492px;font-size:14px;color:#c3c1d4}
img{display:block}.px{image-rendering:pixelated}.fit{max-width:100%;height:auto}.scroll{overflow-x:auto;padding-bottom:8px}
.scale{display:flex;flex-wrap:wrap;gap:24px 26px;align-items:flex-end;margin-top:20px}.scale figure{min-width:96px}
.floor{background:#b6bac4;padding:12px;width:max-content}.lines{display:grid;gap:14px}
table{border-collapse:collapse;width:100%;font-size:15px}td,th{text-align:left;padding:8px 14px 8px 0;border-bottom:1px solid #454a6b;vertical-align:middle}i{color:#ffb59e}
.tbl{min-width:760px}a{color:#8fd6ff}
button{font:inherit;color:#eceaf2;background:#2d3252;border:1px solid #5b6190;border-radius:8px;padding:8px 14px;margin:0 6px 8px 0;cursor:pointer}button[aria-pressed=true]{background:#eceaf2;color:#161825}button:focus-visible{outline:3px solid #8fd6ff;outline-offset:2px}canvas{display:block}
</style></head><body>
<header><div class="in"><h1>INC-003, third round</h1>
<p>Same people, same cells: last round on the left, now on the right. Leni is half as tall as a person, the table and the inbox are smaller, IT has pupils, and the windows and the entrance are redrawn.</p>
<div class="row"><figure><img class="px fit" src="img/cmp-old.png" width="492" height="570" alt="Board of the second round"><figcaption>Before</figcaption></figure><figure><img class="px fit" src="img/cmp-a.png" width="492" height="570" alt="Board now, front wall variant A"><figcaption>Now, with front wall A</figcaption></figure></div></div></header>
<section><div class="in"><h2>Pick a front wall</h2><p>Games with this camera show the front wall in one of two ways. Ours mixed them, which is why it looked off.</p>
<div class="row"><figure><img class="px fit" src="img/cmp-a.png" width="492" height="570" alt="Front wall variant A"><figcaption><b>A: cut low.</b> Windows are gaps in the wall\u2019s top edge with the glass standing in them. The entrance is an open doorway with a mat. Fits today\u2019s layout.</figcaption></figure>
<figure><img class="px fit" src="img/cmp-c.png" width="492" height="573" alt="Front wall variant B"><figcaption><b>B: glass down through the brick.</b> The same low wall, but you see the panes from outside too, and the entrance has two glass doors. 1 game pixel taller.</figcaption></figure></div>
<p style="margin-top:20px"><b>I would take B.</b> Windows and door are recognised at once, and it still fits today\u2019s layout. (An earlier B with a full-height wall is gone: it ran into the button bar.)</p>
<p>At phone size:</p><div class="row"><figure><img class="px fit" src="img/cmp-a.png" width="328" height="380" alt="A at phone size"><figcaption>A</figcaption></figure><figure><img class="px fit" src="img/cmp-c.png" width="328" height="382" alt="B at phone size"><figcaption>B</figcaption></figure></div>
<h3>Back window</h3><p>Taller, lower and just as wide. We look down on it, so the sill now shows its top.</p><div class="scale">${fig('bw-old.png',4,'Before')}${fig('bw-new.png',4,'Now')}</div></div></section>
<section><div class="in"><h2>Landing, a first test</h2><p>Nadia lands on her feet, Bo drops onto a chair, Leni hops down. Each has one extra drawing for the moment of touching down; face and head stay the same. In the game, reduced motion skips the drop.</p>
<div class="row"><figure><canvas id="big" class="px fit" width="196" height="166" style="width:588px" role="img" aria-label="Nadia, Bo and Leni landing on the board, one after the other"></canvas><figcaption>Large</figcaption></figure><figure><canvas id="small" class="px" width="196" height="166" style="width:294px" role="img" aria-label="The same at desktop game size"></canvas><figcaption>Desktop game size</figcaption></figure></div>
<p style="margin-top:16px"><button type="button" data-t="quick" aria-pressed="true">Quick, 0.25 s</button> <button type="button" data-t="calm" aria-pressed="false">Calm, 0.375 s</button> <button type="button" data-t="slow" aria-pressed="false">Slowed down, to look at the frames</button> <button type="button" id="play">Play again</button></p>
<div class="scale">${fig('l-nadia-pose.png',3,'Nadia')}${fig('l-nadia-land.png',3,'touching down')}${fig('l-bo-pose.png',3,'Bo')}${fig('l-bo-land.png',3,'touching down')}${fig('l-leni-pose.png',3,'Leni')}${fig('l-leni-land.png',3,'touching down')}</div></div></section>
<section><div class="in"><h2>The other changes</h2>
<h3>Leni</h3><p>14 game pixels high next to 28 or so for a person, drawn new at that size.</p><div class="scale">${fig('old-leni1.png',4,'Before')}${fig('leni-n.png',4,'Now')}${fig('leni-lie.png',4,'On a chair or sofa')}${fig('nadia.png',4,'Nadia, for scale')}</div>
<h3>IT</h3><p>Dark pupils, and his sitting pose.</p><div class="scale">${fig('old-it.png',4,'Before')}${fig('it.png',4,'Now')}${fig('it-s.png',4,'Sitting, new')}</div>
<h3>Table and inbox</h3><p>The table is 7% smaller, the inbox 20%.</p><div class="scale">${fig('old-meetingTable.png',2,'Before')}${fig('meetingTable-n.png',2,'Now')}${fig('old-meetingTable-upright.png',2,'Before')}${fig('meetingTable-upright-n.png',2,'Now')}${fig('old-inbox.png',3,'Before')}${fig('inbox-n.png',3,'Now')}</div>
<h3>Dark hair on dark portraits</h3><p>The hair of Jo, Ines, Theo and Kim has a lighter edge. Before on top, now below.</p><div class="scale">${['jo','ines','theo','kim'].map(k=>`<figure>${img(`h-po-${k}.png`,2.5,'')}<div style="height:8px"></div>${img(`h-pp-${k}.png`,2.5,'')}</figure>`).join('')}</div>
<h3>Yoghurt, and the small faces of Ines and Nadia</h3><div class="scale">${fig('old-yoghurt.png',4,'Before')}${fig('yog2.png',4,'Now, one round lid')}${fig('old-m-ines.png',4,'Before')}${fig('mk-ines.png',4,'Now')}${fig('mo-nadia.png',4,'Before')}${fig('mk-nadia.png',4,'Now')}</div></div></section>
<section><div class="in"><h2>The rest of the art</h2><p>You haven\u2019t commented on these yet. IT and Leni are now in every set.</p>
<h3>Sitting</h3><p>Everyone sits in their own way. Chairs are drawn separately.</p>${wide('sitting.png',2,'Fourteen characters sitting')}
<h3>The four people who are the target</h3><p>The Boss dozing, Kim behind a stack of paper, the Agile Coach asleep under sticky notes, Piet lost in his phone.</p>${wide('targets.png',3,'Four target poses')}
<h3>Portraits</h3>${wide('portraits-1.png',2,'Jo, Piet, Nadia, Sam, Lena, Bo, Ines and Theo')}${wide('portraits-2.png',2,'Kim, the Boss, the Intern, the Agile Coach, IT, Leni and the ghost')}
<h3>Things that go missing</h3><p>Laptop, yoghurt, production, inbox, coffee pot, roadmap, main branch.</p>${wide('objects.png',3,'Seven target objects')}
<h3>Small faces for notes on the board</h3><p>For marking who might be in a cell. The tile has the colour of the person's clothes. Shown large, then at phone size.</p>${wide('marks-1.png',3,'Fourteen faces, large')}${wide('marks-2.png',3,'Seven objects, large')}${wide('marks.png',1.25,'Twenty-one marks at phone size')}
<h3>All 11 rooms</h3><p>Six are new. Floors and walls repeat without a visible seam.</p><div class="scale">${ROOMS.map(([r,l])=>`<figure>${img(`room-${r}.png`,2,l)}<figcaption>${l}</figcaption></figure>`).join('')}</div></div></section>
<section><div class="in"><h2>What I need from you</h2><ol><li><b>Front wall:</b> A or B?</li><li><b>Landing:</b> do you like it, and quick or calm? If yes, everyone gets one for standing and one for sitting.</li><li><b>Is Leni right at this size?</b></li><li><b>Does anything in the rest of the art need a change?</b></li></ol></div></section>
<script>
(()=>{const T={quick:[90,90,70],calm:[125,125,125],slow:[500,700,500]};let mode='quick',run=0;const S=[['nadia',3,4,0],['bo',4,3,1],['leni',4,4,0]],im={};
const load=n=>new Promise(r=>{const i=new Image;i.onload=()=>r(im[n]=i);i.src='img/'+n+'.png'});
const X0=${X0},Y0=${Y0},OX=X0+48*1.5,OY=Y0+48*2-26,cs=['big','small'].map(i=>document.getElementById(i).getContext('2d'));
const draw=st=>{for(const g of cs){g.imageSmoothingEnabled=false;g.clearRect(0,0,196,166);g.drawImage(im['cmp-empty'],OX,OY,196,166,0,0,196,166);S.forEach(([n,r,c,seat],i)=>{const s=st[i];if(!s)return;const cx=X0+(c-1)*48+24-OX,by=Y0+r*48-4-OY;if(!seat&&!s.up){g.fillStyle='rgba(52,40,96,.26)';const R=n==='leni'?11:14;for(let y=-3;y<=3;y++){const w=Math.round(R*Math.sqrt(1-(y/3.4)**2));g.fillRect(cx+2-w,by-1+y,w*2,1)}}g.drawImage(im['l-'+n+(s.land?'-land':'-pose')],cx-20,by-64-(s.up||0))})}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const play=async loop=>{const me=++run;do{const st=[];draw(st);await wait(500);for(let i=0;i<3;i++){const t=T[mode];for(const f of[{up:20},{land:1},{up:2},{}]){if(me!==run)return;st[i]=f;draw(st);await wait([t[0],t[1],t[2],450][[{up:20},{land:1},{up:2},{}].findIndex(q=>JSON.stringify(q)===JSON.stringify(f))])}}await wait(1600)}while(loop&&me===run)};
Promise.all(['cmp-empty',...S.flatMap(([n])=>['l-'+n+'-pose','l-'+n+'-land'])].map(load)).then(()=>{const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(calm)draw(S.map(()=>({})));else play(true);
document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{mode=b.dataset.t;document.querySelectorAll('[data-t]').forEach(o=>o.setAttribute('aria-pressed',o===b));play(!calm)});document.getElementById('play').onclick=()=>play(!calm)})})();
</script>
</body></html>`);
