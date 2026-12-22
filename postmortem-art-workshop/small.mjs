import { load, save } from './px.mjs'; import { sharp, SRC } from './lib.mjs';
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)); const set=(t,x,y,c)=>{if(x<0||y<0||x>=t.w||y>=t.h)return;t.d.set([...hex(c),255],(y*t.w+x)*4)}; const on=(t,x,y)=>x>=0&&y>=0&&x<t.w&&y<t.h&&t.d[(y*t.w+x)*4+3]>=128;
const src=n=>`out-v2/${n}.png`;
for(const[k,cs]of[['a',[12,20]],['b',[12,21]]]){const t=await load(src('it'));for(const x of cs)set(t,x,15,'#1c1c21');await save(t,`out/it-eyes-${k}.png`)}
// hair: the outermost dark pixels against nothing take a lighter tone of the hair
for(const[n,rim,below]of[['jo','#6e4c48',33],['ines','#84553f',99],['theo','#6d4a50',14],['kim','#4c5270',20]]){const s=await load(SRC+`portraits/${{jo:'pm-jo',ines:'designer-ines',theo:'designer-theo',kim:'designer-kim'}[n]}.png`),t={...s,d:Buffer.from(s.d)};for(let y=0;y<s.h&&y<below+48-(n==='jo'?43:n==='theo'?44:n==='kim'?44:41);y++)for(let x=0;x<s.w;x++){if(!on(s,x,y))continue;const i=(y*s.w+x)*4,L=.3*s.d[i]+.59*s.d[i+1]+.11*s.d[i+2];if(L>62)continue;if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>!on(s,x+a,y+b)&&x+a>=0&&x+a<s.w&&y+b<s.h))set(t,x,y,rim)}await save(t,`out/pp-${n}.png`);await save(s,`out/po-${n}.png`)}
const P={A:'#3a221b',H:'#8a563f',B:'#5c382b',D:'#e8a070',E:'#b8694a',F:'#16141e',W:'#ffffff',P:'#16141e',K:'#ff8fa6'};
const G=['...AAAAAAAA...','..AHHHAAHHHA..','.AHHBBAABBHHA.','.AHBBDDDDBBHA.','AHBBDDDDDDBBHA','AHFFFFDDFFFFHA','AHFWPFFFFPWFHA','AHFDDFDDFDDFHA','AHFFFFDDFFFFHA','AHBDDDDDDDDBHA','AHBDDDEEDDDBHA','AHB.EDDDDE.BHA','AHBKKEDDEKKBHA','AHBKKKEEKKKBHA'];
{const t={w:14,h:14,d:Buffer.alloc(14*14*4)};G.forEach((r,y)=>[...r].forEach((c,x)=>c!=='.'&&set(t,x,y,P[c])));await save(t,'out/mk-ines.png')}
// yoghurt: the lid as one round foil disc, folded back behind the pot, printed like the band
{const s=await load(SRC+'objects/yoghurt.png'),t={...s,d:Buffer.from(s.d)};const pink=(x,y)=>{const i=(y*s.w+x)*4;return s.d[i]-s.d[i+1]>50};
 for(let y=0;y<14;y++)for(let x=0;x<14;x++)if(!pink(x,y))t.d.fill(0,(y*s.w+x)*4,(y*s.w+x)*4+4);
 const cx=8,cy=6.8,rx=8,ry=6.8,inn=(x,y,k=0)=>((x-cx)/(rx-k))**2+((y-cy)/(ry-k))**2<=1.02;
 for(let y=0;y<14;y++)for(let x=0;x<17;x++){if(!inn(x,y)||pink(x,y)&&y>10||x>13&&on(t,x,y)&&y>8)continue;let c=inn(x,y,1)?((x+y)<9?'#eef4f7':(x+y)>19?'#9aa2b0':'#c5cdd4'):'#5f667c';if(inn(x,y,3.2))c=(x+y)<13?'#f7a6bd':'#ee6b97';set(t,x,y,c)}
 {const i=(12*s.w+13)*4;if(t.d[i]<130&&t.d[i+3])set(t,13,12,'#f7a6bd');const j=(11*s.w+13)*4;if(t.d[j]<130&&t.d[j+3])set(t,13,11,'#f7a6bd')}
 await save(t,'out/yog2.png')}

const grid=async(n,P,G)=>{const t={w:14,h:14,d:Buffer.alloc(784)};G.forEach((r,y)=>{if(r.length!==14)throw n+y;[...r].forEach((c,x)=>c!=='.'&&set(t,x,y,P[c]))});await save(t,`out/${n}.png`)};
await grid('mk-it',{A:'#15161b',H:'#3f4148',L:'#5a5d66',D:'#f3b692',S:'#d48a6a',B:'#5c2f1f',R:'#a3552f',Q:'#713a22',P:'#1c1c21',W:'#ffffff',N:'#fbd2b4'},
['.....AAAA.....','...AALLHHAA...','..ALLHHHHHHA..','.ALHHAAAAHHHA.','.ALHADDDDAHHA.','ALHADDDDDDAHHA','ALABBBDDBBBAHA','AHAWPDDDDWPAHA','AHASDDNNDDSAHA','AHARRSDDSRRAHA','AHAQRRRRRRQAHA','.AHAQRSSRQAHA.','.AAHAQQQQAHAA.','...AAAAAAAA...']);
await grid('mk-leni',{K:'#2b201f',M:'#463633',F:'#e3b57e',L:'#f6d6a4',S:'#b98553',W:'#ffffff',R:'#d7323a',G:'#ffce4a',P:'#15100f'},
['..............','.KK..SFFS..KK.','KMMKFLLLLFKMMK','KMKFLLFFLLFKMK','KMKFLFSSFLFKMK','KKFFFFFFFFFFKK','.SFPPFFFFPPFS.','.SFPWKKKKPWFS.','.SFPPKPPKPPFS.','..SFKKPPKKFS..','..SFKKKKKKFS..','...SFKKKKFS...','...RRRGGRRR...','....RRGGRR....']);
await grid('mk-nadia',{A:'#4c5163',G:'#c9ccd4',L:'#eceef3',S:'#9298a6',K:'#1c1f33',D:'#c47a4e',H:'#dc9468',E:'#9a5636',W:'#ffffff',P:'#1c1c21',V:'#8a4a9e'},
['...KKKKKKKK...','..KGGLLLLGGK..','.KGLLLLGGGGGK.','.KGLLLGGGGGGK.','KGLLLGHHGGGGGK','KGLGHHHHHHGGGK','KKGHHHHHHHHGKK','KKGPPHHHHPPGKK','KKGPPHHHHPPGKK','GSGHHHDDHHHGSG','GSGHHHHHHHHGSG','GSSDHHEEHHDSSG','.SSSDHHHHDSSS.','..VVVDDDDVVV..']);
