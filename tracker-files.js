/* Ye Tracker files: marks (Favorite, Grail, On Repeat, Underrated, Trash), tagged downloads, and the profile Files tab.
   The player in index.html calls YeFiles.wrap() for each card and YeFiles.download() for its Download button. */
(()=>{
'use strict';
const $=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MARKS=[['fav','⭐','Favorite','Favorites'],['grail','🏆','Grail','Grails'],['fire','🔥','On Repeat','On Repeat'],['gem','💎','Underrated','Underrated'],['trash','🗑️','Trash','Trash']];
const BY=Object.fromEntries(MARKS.map(m=>[m[0],m]));
const css=document.createElement('style');css.textContent=`
.yfWrap{min-width:245px;max-width:340px;margin-top:10px}.yfWrap .hostedSongCard{margin-top:0;min-width:0;max-width:none;border-radius:16px 16px 0 0;border-bottom:0}
.yfBar{display:flex;gap:4px;padding:5px;border:1px solid #343439;border-radius:0 0 16px 16px;background:#0d0d10}
.yfBar button{flex:1;min-width:0;height:36px;display:flex;align-items:center;justify-content:center;gap:3px;border:0;border-radius:11px;background:none;color:#ffffffb0;font:700 12px/1 'Hanken Grotesk',system-ui,sans-serif;cursor:pointer;padding:0;transition:background .15s,transform .15s;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.yfBar i{font-style:normal;font-size:16px;line-height:1;filter:grayscale(1);opacity:.55;transition:opacity .15s,filter .15s}
.yfBar button[aria-pressed=true]{background:#ffffff1f;color:#fff}.yfBar button[aria-pressed=true] i{filter:none;opacity:1}.yfBar button.pop i{animation:yfPop .4s cubic-bezier(.3,1.7,.5,1)}
.yfBar button:active{transform:scale(.92)}.yfBar button:focus-visible{outline:2px solid #fff;outline-offset:-2px}
@media(hover:hover){.yfBar button:hover{background:#ffffff14}.yfBar button:hover i{filter:none;opacity:1}}
.yfBar .yfDl{flex:0 0 40px;color:#fff;font-size:12px;border-left:1px solid #ffffff1a;border-radius:0 11px 11px 0}.yfBar .yfDl svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.yfBar .yfDl:disabled{cursor:progress}
@keyframes yfPop{0%{transform:scale(.5)}60%{transform:scale(1.35)}}
.yfToast{position:fixed;left:50%;bottom:calc(26px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9990;width:max-content;max-width:min(92vw,440px);background:#1d1d22;color:#fff;border:1px solid #ffffff26;border-radius:14px;padding:13px 18px;font:600 14px/1.4 'Hanken Grotesk',system-ui,sans-serif;box-shadow:0 14px 44px #000b}.yfToast a,.yfToast button{color:#fff;font:inherit;text-decoration:underline;background:none;border:0;padding:0;cursor:pointer}
.yfChips{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 16px}.yfChips button{min-height:42px;border:0;border-radius:99px;background:#ffffff12;color:#fff;font:700 14px 'Hanken Grotesk',system-ui,sans-serif;padding:0 16px;cursor:pointer}.yfChips button[aria-pressed=true]{background:var(--pa,#fff);color:#000}.yfChips small{opacity:.7;margin-left:5px;font:inherit}
.yfGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr));gap:16px}.yfGrid .yfWrap{max-width:none;min-width:0;margin:0}.yfGrid~p [hidden]{display:none!important}.yfItem p{margin:7px 4px 0;font:500 13px/1.4 'Hanken Grotesk',system-ui,sans-serif;color:#ffffff9c}
@media(prefers-reduced-motion:reduce){.yfBar button.pop i{animation:none}}`;document.head.appendChild(css);

/* ---------- reading a tracker row ---------- */
/* who a song belongs to when the tracker doesn't put a name in front of it */
const MAIN=[[/^daytona/i,'Pusha T'],[/^nasir/i,'Nas'],[/^k\.t\.s\.e/i,'Teyana Taylor'],[/^kids see ghosts/i,'KIDS SEE GHOSTS'],[/^watch the throne/i,'JAY-Z & Kanye West'],[/^(¥\$|vultures)/i,'¥$'],[/^war$/i,'Ye & James Blake'],[/^carti ye/i,'Playboi Carti & Ye'],[/^(bully|cuck|donda 2 \[v2\]|in a perfect world|ongoing|never stop)/i,'Ye']];
const mainOf=era=>(MAIN.find(m=>m[0].test(era))||[0,'Kanye West'])[1];
const LEAD=/^[^\p{L}\p{N}\s[("'“‘$¥?.#&¿¡+*<-]+\s*/u;
const cleanName=s=>s.replace(/JAŸ-Z/g,'JAY-Z').trim();
const credit=(t,k)=>{const m=new RegExp('\\((?:'+k+')\\.?\\s+((?:[^()]|\\([^()]*\\))*)\\)','i').exec(t);return m?cleanName(m[1].replace(/\s+/g,' ')):''};
/* {title,lead,ver,era,credits,section,year} is everything needed to build the tags; it is also what gets saved with a mark */
function fromRow(row,record){
  const lines=c=>{if(!c)return[];const d=c.cloneNode(true);d.querySelectorAll('.yfWrap,.hostedSongCard').forEach(x=>x.remove());d.querySelectorAll('br').forEach(b=>b.replaceWith('\n'));return(d.textContent||'').replace(/\ufe0f/g,'').split('\n').map(x=>x.trim()).filter(Boolean)};
  const L=lines(row.cells?.[1]),era=(lines(row.cells?.[0])[0]||record.era||'').trim(),heads=[...document.querySelectorAll('#yeTrackerHead th')].map(h=>h.textContent.trim());
  let year='';for(const h of ['Release Date','File Date']){const i=heads.indexOf(h),m=i>=0&&/\b(19|20)\d\d\b/.exec(row.cells?.[i]?.textContent||'');if(m){year=m[0];break}}
  return{name:(L[0]||record.title||'Untitled').replace(LEAD,''),credits:L.slice(1).join(' ').slice(0,500),era,section:document.querySelector('#yeTrackerTabs [aria-selected=true]')?.textContent.trim()||'',year}}
function build(info,withVer){
  let name=info.name,ver='';name=name.replace(/\s*\[(V[\d?.]+[^\]]*)\]/gi,(_,v)=>{ver=ver||v;return''}).trim();
  let credits=info.credits||'';name=name.replace(/\s*\((?:feat|ft|with|prod|ref)\.?\s+(?:[^()]|\([^()]*\))*\)/gi,m=>{credits=m.trim()+' '+credits;return''}).trim();
  const main=mainOf(info.era);let lead=main;const s=name.indexOf(' - ');
  if(s>0&&!/^(\w+ )?(version|mix|acapella|instrumental)$/i.test(name.slice(s+3).trim())){lead=cleanName(name.slice(0,s));name=name.slice(s+3).trim()}
  /* plain list: main artist first, then everyone credited. Names the tracker doesn't know (???) are left out. */
  const withA=credit(credits,'with'),feat=credit(credits,'feat|ft'),prod=credit(credits,'prod'),ref=credit(credits,'ref'),list=[];
  const add=s=>s.replace(/Tyler, The Creator/gi,'Tyler\u0001 The Creator').split(/\s*,\s*(?:(?:and|&)\s+)?|\s+&\s+/).forEach(x=>{x=x.replace(/\u0001/g,',').trim();if(x&&!/^\?+$/.test(x)&&!list.some(y=>y.toLowerCase()===x.toLowerCase()))list.push(x)});
  add(lead);if(!list.length)add(main);lead=list.join(', ');[withA,feat].forEach(add);const artist=list.join(', ');
  const title=name+(withVer&&ver?` [${ver}]`:'')+(info.section==='Stems'?' (Stems)':''),shown=name+(ver?` [${ver}]`:'');
  return{title,shown,ver,key:[info.era,name,list.slice().sort().join(','),info.section==='Stems'].join('|').toLowerCase(),artist,albumArtist:lead,lead,album:info.era.replace(/\s*\[V[\d.]+\]/gi,'').trim(),year:info.year||'',comment:[prod&&'Produced by '+prod,ref&&'Reference vocals by '+ref,info.section&&'Ye Tracker: '+info.section,'yestreams.com'].filter(Boolean).join('. ')}}

/* Versions you can download that would otherwise end up identical (same era, name and artists) keep their number: "PAID [V7]", "PAID [V8]". */
let twinP=null;
function twins(){return twinP||(twinP=(async()=>{
  const d=await window.yeTrackerData(),seen=new Map(),ta=document.createElement('textarea');
  const text=h=>{h=String(h||'').replace(/<br\s*\/?\s*>/gi,'\n').replace(/<[^>]+>/g,'');if(h.includes('&')){ta.innerHTML=h;h=ta.value}return h.replace(/\ufe0f/g,'').split('\n').map(x=>x.trim()).filter(Boolean)};
  for(const sec of d){if(/^(art|tracklists|album copies|groupbuys)$/i.test(sec.name))continue;
    for(const r of sec.rows){if(window.yeBusy&&yeBusy())await yeBreath();const c=r.cells;if(!/imgur\.gg\/f\//.test(c[c.length-1]?.[0]||''))continue;
      const L=text(c[1]?.[0]);if(!L.length)continue;
      const b=build({name:L[0].replace(LEAD,''),credits:L.slice(1).join(' ').slice(0,500),era:text(c[0]?.[0])[0]||'',section:sec.name});
      const s=seen.get(b.key);s?s.add(b.ver.toUpperCase()):seen.set(b.key,new Set([b.ver.toUpperCase()]))}}
  return seen})().catch(e=>{twinP=null;console.warn('Version check skipped:',e);return new Map()}))}
async function buildFile(info){const b=build(info);return b.ver&&((await twins()).get(b.key)?.size||0)>1?build(info,true):b}

/* ---------- writing tags ---------- */
const u8=s=>new TextEncoder().encode(s),cat=a=>{let n=0;for(const x of a)n+=x.length;const o=new Uint8Array(n);n=0;for(const x of a){o.set(x,n);n+=x.length}return o};
const be32=n=>Uint8Array.of(n>>>24,n>>>16&255,n>>>8&255,n&255),le32=n=>Uint8Array.of(n&255,n>>>8&255,n>>>16&255,n>>>24);
const at=(b,i,n)=>{let s='';for(let k=0;k<n;k++)s+=String.fromCharCode(b[i+k]);return s};
const rb=(b,i)=>((b[i]<<24)|(b[i+1]<<16)|(b[i+2]<<8)|b[i+3])>>>0,rl=(b,i)=>((b[i+3]<<24)|(b[i+2]<<16)|(b[i+1]<<8)|b[i])>>>0;
const utf16=s=>{const o=new Uint8Array(2+s.length*2);o[0]=255;o[1]=254;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);o[2+i*2]=c&255;o[3+i*2]=c>>8}return o};
function id3(t,pic){
  const fr=(id,d)=>cat([u8(id),be32(d.length),new Uint8Array(2),d]),tx=(id,v)=>v?fr(id,cat([Uint8Array.of(1),utf16(v)])):new Uint8Array(0);
  const f=[tx('TIT2',t.title),tx('TPE1',t.artist),tx('TPE2',t.albumArtist),tx('TALB',t.album),tx('TYER',t.year),fr('COMM',cat([Uint8Array.of(1),u8('eng'),utf16(''),Uint8Array.of(0,0),utf16(t.comment)]))];
  if(pic)f.push(fr('APIC',cat([Uint8Array.of(0),u8('image/jpeg'),Uint8Array.of(0,3,0),pic])));
  const body=cat(f),n=body.length;return cat([u8('ID3'),Uint8Array.of(3,0,0,n>>>21&127,n>>>14&127,n>>>7&127,n&127),body])}
function kind(b){const a=at(b,0,4),c=at(b,8,4);
  if(a==='fLaC')return'flac';if(a==='RIFF'&&c==='WAVE')return'wav';if(a==='FORM'&&/^AIF[FC]$/.test(c))return'aiff';if(a==='OggS')return'ogg';if(at(b,4,4)==='ftyp')return'm4a';
  if(at(b,0,3)==='ID3'){const n=10+((b[6]&127)<<21|(b[7]&127)<<14|(b[8]&127)<<7|b[9]&127);if(at(b,n,4)==='fLaC')return'flac-id3';return'mp3'}
  if(b[0]===255&&(b[1]&0xE0)===0xE0)return(b[1]&6)===0?'aac':'mp3';return''}
function tagMp3(b,t,p){let s=0,e=b.length;while(at(b,s,3)==='ID3'&&s+10<e){s+=10+((b[s+6]&127)<<21|(b[s+7]&127)<<14|(b[s+8]&127)<<7|b[s+9]&127)+(b[s+5]&16?10:0)}
  while(s<e&&b[s]===0)s++;if(e-s>128&&at(b,e-128,3)==='TAG')e-=128;return[id3(t,p),b.subarray(s,e)]}
function tagFlac(b,t,p,dim){let s=0;if(at(b,0,3)==='ID3')s=10+((b[6]&127)<<21|(b[7]&127)<<14|(b[8]&127)<<7|b[9]&127);let i=s+4,keep=[],last=false;
  while(!last){const h=b[i],n=b[i+1]<<16|b[i+2]<<8|b[i+3],ty=h&127;last=!!(h&128);if(i+4+n>b.length)throw Error('flac');if(ty!==4&&ty!==6&&ty!==1)keep.push([ty,b.subarray(i+4,i+4+n)]);i+=4+n}
  const v=[['TITLE',t.title],['ARTIST',t.artist],['ALBUMARTIST',t.albumArtist],['ALBUM',t.album],['DATE',t.year],['COMMENT',t.comment]].filter(x=>x[1]).map(x=>u8(x[0]+'='+x[1])),ven=u8('YE Streams');
  keep.push([4,cat([le32(ven.length),ven,le32(v.length),...v.flatMap(x=>[le32(x.length),x])])]);
  if(p)keep.push([6,cat([be32(3),be32(10),u8('image/jpeg'),be32(0),be32(dim),be32(dim),be32(24),be32(0),be32(p.length),p])]);
  return[u8('fLaC'),...keep.flatMap(([ty,d],k)=>[Uint8Array.of(ty|(k===keep.length-1?128:0),d.length>>>16,d.length>>>8&255,d.length&255),d]),b.subarray(i)]}
function tagRiff(b,t,p,big){ /* WAV and AIFF: drop old tag chunks, add an ID3 chunk (and INFO for WAV) */
  const rd=big?rb:rl,wr=big?be32:le32,out=[];let i=12;
  while(i+8<=b.length){const id=at(b,i,4);let n=rd(b,i+4);if(i+8+n>b.length||n===0xFFFFFFFF)n=b.length-i-8;const end=Math.min(b.length,i+8+n+(n&1));
    if(!/^id3 $/i.test(id)&&!(id==='LIST'&&at(b,i+8,4)==='INFO')){out.push(b.subarray(i,i+4),wr(n),b.subarray(i+8,end));if((n&1)&&end===i+8+n)out.push(new Uint8Array(1))}i=end}
  const ch=(id,d)=>[u8(id),wr(d.length),d,new Uint8Array(d.length&1)];
  if(!big){const inf=[['INAM',t.title],['IART',t.artist],['IPRD',t.album],['ICRD',t.year],['ICMT',t.comment]].filter(x=>x[1]).map(x=>cat(ch(x[0],cat([u8(x[1]),new Uint8Array(1)]))));out.push(...ch('LIST',cat([u8('INFO'),...inf])))}
  out.push(...ch(big?'ID3 ':'id3 ',id3(t,p)));let n=4;for(const x of out)n+=x.length;if(n>0xFFFFFFF0)throw Error('size');return[b.subarray(0,4),wr(n),b.subarray(8,12),...out]}
function tagM4a(b,t,p){
  const box=(ty,...d)=>{const c=cat(d);return cat([be32(c.length+8),typeof ty==='string'?Uint8Array.from(ty,x=>x.charCodeAt(0)):ty,c])};
  const kids=(s,e)=>{const r=[];while(s+8<=e){let n=rb(b,s),h=8;if(n===1){n=rb(b,s+8)*4294967296+rb(b,s+12);h=16}else if(n===0)n=e-s;if(n<h||s+n>e)throw Error('mp4');r.push({t:at(b,s+4,4),s,e:s+n,b:s+h});s+=n}return r};
  const top=kids(0,b.length),moov=top.find(x=>x.t==='moov'),mdat=top.find(x=>x.t==='mdat');if(!moov||!mdat||top.some(x=>x.t==='moof'))throw Error('mp4');
  const data=(ty,d)=>box('data',be32(ty),be32(0),d),tx=(k,v)=>v?box(k,data(1,u8(v))):new Uint8Array(0);
  const ilst=box('ilst',tx('\xa9nam',t.title),tx('\xa9ART',t.artist),tx('aART',t.albumArtist),tx('\xa9alb',t.album),tx('\xa9day',t.year),tx('\xa9cmt',t.comment),p?box('covr',data(13,p)):new Uint8Array(0));
  const udta=box('udta',box('meta',be32(0),box('hdlr',be32(0),be32(0),u8('mdirappl'),new Uint8Array(9)),ilst));
  const rest=kids(moov.b,moov.e).filter(x=>x.t!=='udta').map(x=>b.slice(x.s,x.e)),nm=box('moov',...rest,udta),delta=moov.s<mdat.s?nm.length-(moov.e-moov.s):0;
  if(delta){const v=new DataView(nm.buffer),walk=(s,e)=>{while(s+8<=e){const n=v.getUint32(s),ty=at(nm,s+4,4);if(n<8)throw Error('mp4');
      if(/^(trak|mdia|minf|stbl)$/.test(ty))walk(s+8,s+n);
      else if(ty==='stco'){const c=v.getUint32(s+12);for(let k=0;k<c;k++)v.setUint32(s+16+k*4,v.getUint32(s+16+k*4)+delta)}
      else if(ty==='co64'){const c=v.getUint32(s+12);for(let k=0;k<c;k++)v.setBigUint64(s+16+k*8,v.getBigUint64(s+16+k*8)+BigInt(delta))}s+=n}};walk(8,nm.length)}
  return top.map(x=>x===moov?nm:b.subarray(x.s,x.e))}
/* → {parts, ext, tagged}. If a file can't be tagged safely it is returned untouched. */
function tag(b,t,pic,dim){const k=kind(b),ext={mp3:'mp3',aac:'aac',flac:'flac','flac-id3':'flac',wav:'wav',aiff:'aiff',ogg:'ogg',m4a:'m4a'}[k]||'';
  try{const parts=k==='mp3'?tagMp3(b,t,pic):/^flac/.test(k)?tagFlac(b,t,pic,dim):k==='wav'?tagRiff(b,t,pic,false):k==='aiff'?tagRiff(b,t,pic,true):k==='m4a'?tagM4a(b,t,pic):null;if(parts)return{parts,ext,tagged:true}}catch(e){console.warn('Tagging skipped:',e.message)}
  return{parts:[b],ext,tagged:false}}

/* era cover as a square JPEG; if no picture can be read, a plain tile in the era's color */
const DIM=1000;
async function coverJpeg(P,row,record,album){
  const load=src=>new Promise((ok,no)=>{const i=new Image();if(/^https?:/.test(src)&&new URL(src).origin!==location.origin)i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=src});
  const cv=document.createElement('canvas');cv.width=cv.height=DIM;const x=cv.getContext('2d');
  const out=()=>new Promise((ok,no)=>cv.toBlob(b=>b?b.arrayBuffer().then(a=>ok(new Uint8Array(a)),no):no(Error('jpeg')),'image/jpeg',.9));
  for(const get of [()=>P.songArt&&P.songArt(row,record),()=>P.eraArt(P.eraSlug(album)),()=>P.coverFor(row,record)]){try{const src=await get();if(!src)continue;const i=await load(src),s=Math.min(i.naturalWidth,i.naturalHeight);if(!s)continue;
    x.fillStyle='#000';x.fillRect(0,0,DIM,DIM);x.drawImage(i,(i.naturalWidth-s)/2,(i.naturalHeight-s)/2,s,s,0,0,DIM,DIM);return await out()}catch(_){}}
  try{const td=row.cells?.[0],cs=td&&getComputedStyle(td);x.fillStyle=cs&&!/, 0\)$/.test(cs.backgroundColor)?cs.backgroundColor:'#1c1c22';x.fillRect(0,0,DIM,DIM);x.fillStyle=cs?cs.color:'#fff';x.textAlign='center';x.textBaseline='middle';let z=150;do x.font=`900 ${z-=6}px Impact,sans-serif`;while(z>30&&x.measureText(album).width>DIM*.86);x.fillText(album,DIM/2,DIM/2);return await out()}catch(_){return null}}

/* WAV → 320 kbps MP3. Sample rates MP3 can't hold (88.2k, 96k and up) come down to 44.1k or 48k. */
async function wavToMp3(b,onPc){
  let rate=44100;for(let i=12;i+16<b.length;){const n=rl(b,i+4);if(at(b,i,4)==='fmt '){rate=rl(b,i+12);break}i+=8+n+(n&1)}
  if(![22050,24000,32000,44100,48000].includes(rate))rate=rate%48000===0?48000:44100;
  const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext,buf=await new AC(2,1,rate).decodeAudioData(b.slice().buffer);
  const ch=[];for(let k=0;k<Math.min(2,buf.numberOfChannels);k++)ch.push(buf.getChannelData(k).slice());
  const w=new Worker('mp3-worker.js?v=1');try{return await new Promise((ok,no)=>{w.onmessage=({data:d})=>d.mp3?ok(d.mp3):d.error?no(Error(d.error)):onPc(d.pc);w.onerror=()=>no(Error('worker'));w.postMessage({ch,rate},ch.map(c=>c.buffer))})}finally{w.terminate()}}

let toastT;function toast(h,ms=4200){let t=document.querySelector('.yfToast');if(!t){t=document.createElement('div');t.className='yfToast';t.setAttribute('role','status');document.body.appendChild(t)}t.innerHTML=h;clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),ms);return t}
const infoOf=(row,record)=>record.info||fromRow(row,record);
async function download(row,record,btn){
  const P=window.YePlayer,id=fileId(record);if(btn.disabled)return;btn.disabled=true;const label=btn.innerHTML,put=s=>btn.textContent=(btn.classList.contains('yfDl')?'':'⤓ ')+s;put('…');
  try{const info=infoOf(row,record),t=await buildFile(info),pic=coverJpeg(P,row,record,info.era);
    let src=record.src,name=record.name||'';const f=id&&await P.resolveImgur(id);if(f){src=f.src;name=f.name}
    if(!src||/drive\.google\.com/.test(src))throw Error('source');
    if(f&&f.type&&!/^(audio|video|application\/octet)/.test(f.type)&&!/\.(mp3|m4a|aac|wav|flac|ogg|opus|aiff?|mp4)$/i.test(name))throw Error('not audio');
    const url=new URL(src,document.baseURI).href,r=await fetch(url);if(!r.ok||!r.body)throw Error('fetch');
    const total=+r.headers.get('content-length')||0,rd=r.body.getReader(),parts=[];let got=0;
    for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;put(total?Math.min(99,Math.round(got/total*100))+'%':(got/1048576).toFixed(0)+'M')}
    let bytes=cat(parts),conv=false;parts.length=0;if(kind(bytes)==='wav'){toast('This one is a WAV. Turning it into an MP3…',60000);put('0%');try{bytes=await wavToMp3(bytes,pc=>put(pc+'%'));conv=true}catch(e){console.warn('MP3 conversion skipped:',e.message)}}
    const o=tag(bytes,t,await pic,DIM),ext=o.ext||((name||url).match(/\.([a-z0-9]{2,5})(?:$|\?)/i)||[])[1]||'mp3';
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(o.parts,{type:'application/octet-stream'}));a.download=(t.lead+' - '+t.title).replace(/[\\/:*?"<>|]+/g,'').replace(/\s+/g,' ').trim().slice(0,140)+'.'+ext.toLowerCase();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);
    toast(o.tagged?`Saved <b>${esc(t.title)}</b> ${conv?'as an MP3 ':''}with its artist, album and cover.${kind(bytes)==='wav'?' It could not be converted, so it is still a WAV.':''}`:`Saved <b>${esc(t.title)}</b>. This file type can't hold tags, so it's the original file.`)}
  catch(e){const link=id?'https://imgur.gg/f/'+id:record.source||record.src;toast((e.message==='not audio'?'This link isn\'t an audio file.':'The download didn\'t start.')+` <a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Open the file page</a>`,7000)}
  finally{btn.innerHTML=label;btn.disabled=false}}

/* ---------- marks ---------- */
const fileId=r=>r.lazyId||(/imgur\.gg\/f\/([A-Za-z0-9]{5,12})/.exec(r.source||'')||[])[1]||'';
const mine=new Map(); /* mark:file */let who=null,mineP=null,counts={},countP=null;
const uid=()=>window.currentUser?.id||null;
function client(){return window.supabaseClient||null}
function loadCounts(){return countP||(countP=(async()=>{const sb=client();if(!sb)return;const{data}=await sb.rpc('file_mark_counts');if(data)counts=data})().catch(()=>{countP=null}))}
function loadMine(){const u=uid();if(who!==u){who=u;mine.clear();mineP=null}if(!u||!client())return Promise.resolve();
  return mineP||(mineP=client().rpc('user_file_marks',{}).then(({data,error})=>{if(error)throw error;if(who!==u)return;(data||[]).forEach(x=>mine.set(x.m+':'+x.f,x))}).catch(()=>{mineP=null}))}
function paint(bar){const f=bar.dataset.yf;bar.querySelectorAll('[data-m]').forEach(b=>{const m=b.dataset.m,on=mine.has(m+':'+f),n=counts[f]?.[m]||0;b.setAttribute('aria-pressed',on);b.lastElementChild.textContent=n||'';b.title=BY[m][2]+(n?`: ${n} ${n===1?'person':'people'}`:'');b.setAttribute('aria-label',BY[m][2]+(n?`, ${n} so far`:''))})}
const paintAll=f=>document.querySelectorAll(f?`.yfBar[data-yf="${f}"]`:'.yfBar').forEach(paint);
let pq=0;const refresh=()=>{if(pq)return;pq=1;Promise.all([loadCounts(),loadMine()]).then(()=>{pq=0;paintAll()})};
async function toggle(row,record,btn){
  const f=fileId(record),m=btn.dataset.m;
  if(!uid()||!client()){const t=toast(`<button type="button">Sign in</button> to save this to your profile.`,6000);t.querySelector('button').onclick=()=>{t.remove();window.Acct?.toggle()};return}
  await loadMine();const k=m+':'+f,on=!mine.has(k),i=infoOf(row,record),had=mine.get(k),old=counts[f]?.[m]||0;
  if(btn.dataset.busy)return;btn.dataset.busy=1;
  const set=(v,n)=>{v?mine.set(k,v):mine.delete(k);(counts[f]||(counts[f]={}))[m]=n;paintAll(f)};
  set(on?{f,m,title:i.name,artist:build(i).artist,era:i.era,credits:i.credits,section:i.section,year:i.year,at:new Date().toISOString()}:null,Math.max(0,old+(on?1:-1)));
  if(on){btn.classList.remove('pop');void btn.offsetWidth;btn.classList.add('pop')}
  const{data,error}=await client().rpc('set_file_mark',{p_file:f,p_mark:m,p_on:on,p_info:on?{title:i.name,artist:build(i).artist,era:i.era,credits:i.credits,section:i.section,year:i.year}:{}}).then(r=>r,e=>({error:e}));
  delete btn.dataset.busy;if(error){set(had||null,old);toast(esc(error.message||'That did not save. Try again.'));return}
  set(mine.get(k)||null,data);if(on)toast(`Added to ${BY[m][3]} on your profile.`,2200)}
const DL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>';
function wrap(card,row,record){
  const id=fileId(record),w=document.createElement('div');w.className='yfWrap';w.append(card);if(!id)return card;
  const bar=document.createElement('div');bar.className='yfBar';bar.dataset.yf=id;
  bar.innerHTML=MARKS.map(m=>`<button type="button" data-m="${m[0]}" aria-pressed="false"><i aria-hidden="true">${m[1]}</i><span></span></button>`).join('')+`<button type="button" class="yfDl" title="Download with tags" aria-label="Download with tags">${DL}</button>`;
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();b.dataset.m?toggle(row,record,b):download(row,record,b)});
  w.append(bar);paint(bar);refresh();return w}

addEventListener('ye-user',refresh);

/* ---------- profile: Files tab (your own, or a friend's) ---------- */
async function profile(box,user,own){
  if(!client()||!uid()){box.innerHTML='<p class="pfHint">Sign in to save files from the Ye Tracker here.</p>';return}
  const{data,error}=await client().rpc('user_file_marks',user?{p_user:user}:{});if(!box.isConnected)return;
  if(error){box.innerHTML='<p class="pfHint">'+esc(error.message)+'</p>';return}
  const list=data||[];let sel=(MARKS.find(m=>list.some(x=>x.m===m[0]))||MARKS[0])[0],n=24;
  if(!list.length){box.innerHTML=own?'<div class="pfBlock"><h3>Files</h3><p class="pfHint">Nothing saved yet. In the Ye Tracker, tap ⭐ under a file to favorite it, or 🏆 to mark it as a grail.</p><button class="acctGo" type="button">Go to Ye Tracker</button></div>':'<p class="pfHint">No saved files yet.</p>';const b=box.querySelector('button');if(b)b.onclick=()=>go('tracker');return}
  box.innerHTML=`<div class="pfBlock"><h3>Files</h3><div class="yfChips">${MARKS.map(m=>`<button type="button" data-c="${m[0]}">${m[1]} ${m[3]}<small>${list.filter(x=>x.m===m[0]).length}</small></button>`).join('')}</div><div class="yfGrid"></div><p style="text-align:center;margin-top:18px"><button class="acctGo ghost" type="button" data-more hidden>Show more</button></p></div>`;
  const grid=box.querySelector('.yfGrid'),more=box.querySelector('[data-more]');let turn=0;
  const draw=async()=>{const me=++turn;box.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===sel));const a=list.filter(x=>x.m===sel),els=[];
    for(const x of a.slice(0,n)){const info={name:x.title,credits:x.credits,era:x.era,section:x.section,year:x.year},t=build(info),d=document.createElement('div');d.className='yfItem';d.append(await YePlayer.card({id:x.f,title:t.shown,era:x.era,info}));const p=document.createElement('p');p.textContent=t.artist+' • '+x.era;d.append(p);els.push(d)}
    if(me!==turn)return;grid.replaceChildren(...els);if(!els.length)grid.innerHTML=`<p class="pfHint">Nothing in ${BY[sel][3]} yet.</p>`;more.hidden=a.length<=n};
  box.querySelector('.yfChips').onclick=e=>{const b=e.target.closest('[data-c]');if(b){sel=b.dataset.c;n=24;draw()}};more.onclick=()=>{n+=24;draw()};draw()}
window.YeFiles={wrap,download,profile,build,buildFile,twins,tag,marks:MARKS};
})();
