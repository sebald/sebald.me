import { X0, Y0 } from './shell.mjs';
import { sharp } from './lib.mjs'; import { F, ADULT, total } from './scale.mjs'; import { CAST } from './cast.mjs'; import { mkdirSync, copyFileSync, writeFileSync, existsSync } from 'node:fs';
mkdirSync('page/img',{recursive:true});
const dim={};const put=async(src,as)=>{copyFileSync(src,`page/img/${as}`);const m=await sharp(src).metadata();dim[as]=[m.width,m.height]};
for(const k of ['cmp-c','c4-glass','c5','yog3','line-colour','line-black','line-deutan','line-protan','bw-old','bw-new','bo-land','nadia-land','leni-land','leni-n','leni-lie','it-s','inbox-n','meetingTable-n','meetingTable-upright-n','yog2','mk-ines','mk-nadia','mo-nadia'])await put(`out/${k}.png`,`${k}.png`);
for(const k of ['inbox','meetingTable','meetingTable-upright','it','leni1','m-ines','yoghurt'])await put(`out-v2/${k}.png`,`old-${k}.png`);
for(const k of ['nadia','bo','leni'])for(const p of ['pose','land'])await put(`landing/${k}-${p}.png`,`l-${k}-${p}.png`);
for(const k of ['jo','ines','theo','kim']){for(const p of['po','pp']){await sharp({create:{width:48,height:48,channels:3,background:'#0f1019'}}).composite([{input:`out/${p}-${k}.png`,gravity:'south'}]).png().toFile(`out/h-${p}-${k}.png`);await put(`out/h-${p}-${k}.png`,`h-${p}-${k}.png`)}}
{const c=[];let i=0;for(const id of ['pm-jo','pm-piet','pm-nadia','dev-sam','dev-lena','dev-bo','designer-ines','designer-theo','designer-kim','boss','intern','agile-coach','it','leni'])for(const p of ['standing','sitting']){const b='/Users/sebastian/Projects/sebald.me/.claude/worktrees/postmortem-c-art/packages/postmortem/src/assets/sources/pixel/',f=`${b}figures/${id}-${p}.png`,m=await sharp(f).metadata();c.push({input:f,left:i*40+((40-m.width)>>1),top:64-m.height},{input:`${b}landing/${id}-${p}.png`,left:i*40,top:64});if(id==='leni')c.push({input:`${b}landing/leni-${p}-2.png`,left:i*40,top:128},{input:`out/leni-r4-${p}.png`,left:i*40,top:192});i++}await sharp({create:{width:1120,height:256,channels:4,background:'#0000'}}).composite(c).png().toFile('page/img/landing.png')}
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
<meta name="claude:search" content="Proof of a new pixel-art look for a puzzle game board, incident INC-003. Fifth round: the board without the mat in its entrance, Leni\u2019s new landings and those of all 14 characters as moving previews, and the rest of the art. Dark page.">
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
.land{display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:20px;margin-top:16px}.land canvas{width:176px;height:176px}.big{grid-template-columns:repeat(auto-fill,minmax(264px,1fr))}.land.big canvas{width:264px;height:264px}.tbl{min-width:760px}a{color:#8fd6ff}
button{font:inherit;color:#eceaf2;background:#2d3252;border:1px solid #5b6190;border-radius:8px;padding:8px 14px;margin:0 6px 8px 0;cursor:pointer}button[aria-pressed=true]{background:#eceaf2;color:#161825}button:focus-visible{outline:3px solid #8fd6ff;outline-offset:2px}canvas{display:block}
</style></head><body>
<header><div class="in"><h1>INC-003, fifth round</h1>
<p>The mat is gone from the entrance, and Leni has landings of her own.</p>
<div class="row"><figure><img class="px fit" src="img/c4-glass.png" width="492" height="573" alt="Board of the last round, with the mat"><figcaption>Last round</figcaption></figure><figure><img class="px fit" src="img/c5.png" width="492" height="573" alt="Board now, no mat"><figcaption>Now</figcaption></figure></div></div></header>
<section><div class="in"><h2>Leni lands where she stays</h2><p>Her head is the same as in the pose. Only the body gives, and the ears fly up and settle. She has two pictures per landing now and takes as long as everyone else. Left on the floor, right on a seat.</p>
<p><button type="button" data-play>Play again</button> <button type="button" data-slow aria-pressed="false">Slow motion</button></p>
<div class="land big"><figure><canvas class="px" data-i="13" data-old width="88" height="88" role="img" aria-label="Leni landing, last round"></canvas><figcaption>Last round</figcaption></figure><figure><canvas class="px" data-i="13" width="88" height="88" role="img" aria-label="Leni landing, now"></canvas><figcaption>Now</figcaption></figure></div></div></section>
<section><div class="in"><h2>Landing, for everyone</h2><p>Calm, 0.125 s per step. Left standing, right sitting; seats are left out here.</p>
<p><button type="button" data-play>Play again</button> <button type="button" data-slow aria-pressed="false">Slow motion</button></p>
<div class="land">${['Jo','Piet','Nadia','Sam','Lena','Bo','Ines','Theo','Kim','The Boss','The Intern','Agile Coach','IT','Leni'].map((n,i)=>`<figure><canvas class="px" data-i="${i}" width="88" height="88" role="img" aria-label="${n} landing, standing and sitting"></canvas><figcaption>${n}</figcaption></figure>`).join('')}</div></div></section>
<section><div class="in"><h2>Yoghurt</h2><p>Now 13 game pixels high, just under Leni\u2019s 14, drawn new at that size. Smaller than this, the lid and the spoon would blur into one shape on a phone.</p><div class="scale">${fig('old-yoghurt.png',4,'Two rounds ago')}${fig('yog2.png',4,'Last round')}${fig('yog3.png',4,'Now')}${fig('leni-n.png',4,'Leni, for scale')}</div></div></section>
<section><div class="in"><h2>Changed last round</h2>
<h3>Leni</h3><p>14 game pixels high next to 28 or so for a person, drawn new at that size.</p><div class="scale">${fig('old-leni1.png',4,'Before')}${fig('leni-n.png',4,'Now')}${fig('leni-lie.png',4,'On a chair or sofa')}${fig('nadia.png',4,'Nadia, for scale')}</div>
<h3>IT</h3><p>Dark pupils, and his sitting pose.</p><div class="scale">${fig('old-it.png',4,'Before')}${fig('it.png',4,'Now')}${fig('it-s.png',4,'Sitting, new')}</div>
<h3>Table and inbox</h3><p>The table is 7% smaller, the inbox 20%.</p><div class="scale">${fig('old-meetingTable.png',2,'Before')}${fig('meetingTable-n.png',2,'Now')}${fig('old-meetingTable-upright.png',2,'Before')}${fig('meetingTable-upright-n.png',2,'Now')}${fig('old-inbox.png',3,'Before')}${fig('inbox-n.png',3,'Now')}</div>
<h3>Dark hair on dark portraits</h3><p>The hair of Jo, Ines, Theo and Kim has a lighter edge. Before on top, now below.</p><div class="scale">${['jo','ines','theo','kim'].map(k=>`<figure>${img(`h-po-${k}.png`,2.5,'')}<div style="height:8px"></div>${img(`h-pp-${k}.png`,2.5,'')}</figure>`).join('')}</div>
<h3>The small faces of Ines and Nadia</h3><div class="scale">${fig('old-m-ines.png',4,'Before')}${fig('mk-ines.png',4,'Now')}${fig('mo-nadia.png',4,'Before')}${fig('mk-nadia.png',4,'Now')}</div></div></section>
<section><div class="in"><h2>The rest of the art</h2><p>For reference. Tell me if anything here needs a change.</p>
<h3>Sitting</h3><p>Everyone sits in their own way. Chairs are drawn separately.</p>${wide('sitting.png',2,'Fourteen characters sitting')}
<h3>The four people who are the target</h3><p>The Boss dozing, Kim behind a stack of paper, the Agile Coach asleep under sticky notes, Piet lost in his phone.</p>${wide('targets.png',3,'Four target poses')}
<h3>Portraits</h3>${wide('portraits-1.png',2,'Jo, Piet, Nadia, Sam, Lena, Bo, Ines and Theo')}${wide('portraits-2.png',2,'Kim, the Boss, the Intern, the Agile Coach, IT, Leni and the ghost')}
<h3>Things that go missing</h3><p>Laptop, yoghurt, production, inbox, coffee pot, roadmap, main branch.</p>${wide('objects.png',3,'Seven target objects')}
<h3>Small faces for notes on the board</h3><p>For marking who might be in a cell. The tile has the colour of the person's clothes. Shown large, then at phone size.</p>${wide('marks-1.png',3,'Fourteen faces, large')}${wide('marks-2.png',3,'Seven objects, large')}${wide('marks.png',1.25,'Twenty-one marks at phone size')}
<h3>All 11 rooms</h3><p>Six are new. Floors and walls repeat without a visible seam.</p><div class="scale">${ROOMS.map(([r,l])=>`<figure>${img(`room-${r}.png`,2,l)}<figcaption>${l}</figcaption></figure>`).join('')}</div></div></section>
<script>
(()=>{const im=new Image,cs=[...document.querySelectorAll('.land canvas')];let run=0,k=1;const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const F=[{up:20},{land:1},{up:2},{}];
const draw=(f)=>cs.forEach(c=>{const g=c.getContext('2d'),i=+c.dataset.i;g.imageSmoothingEnabled=false;g.fillStyle='#b6bac4';g.fillRect(0,0,88,88);for(const p of[0,1]){const x=2+p*44;const own=i===13&&c.dataset.old===undefined,up=own&&f.up===2?0:(f.up||0),row=f.land?(i===13&&!own?3:1):own&&f.up===2?2:0;if(!up){g.fillStyle='rgba(52,40,96,.22)';g.fillRect(x+9,82,24,3)}g.drawImage(im,(i*2+p)*40,row*64,40,64,x,20-up,40,64)}});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const play=async()=>{const me=++run;do{for(const f of F){if(me!==run)return;draw(f);await wait(f===F[3]?1500:125*k)}}while(me===run)};
im.onload=()=>{draw({});if(!calm)play()};im.src='img/landing.png';
document.querySelectorAll('[data-play]').forEach(b=>b.onclick=play);const sl=document.querySelectorAll('[data-slow]');sl.forEach(b=>b.onclick=()=>{k=k===1?5:1;sl.forEach(q=>q.setAttribute('aria-pressed',k===5));play()})})();
</script>
</body></html>`);