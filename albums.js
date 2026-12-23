/* Albums tab: every album Ye has worked on, with dates, alt names, tracklists, features, covers, tracker files and playable songs.
   Static details come from data/albums-meta.js (built by scripts/gen_albums_meta.py). Files, tracklists, art and audio are read
   live from data/ye-tracker-archive.txt and data/hosted-audio.json, so they stay in step with the hourly Ye Tracker sync. */
(()=>{
const pg=document.getElementById('pg-albums'),root=document.getElementById('alScreen');if(!pg||!root)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KIND={ongoing:['Ongoing','#7dffb2'],reworked:['Reworked','#ffd84d'],released:['Released','#b6ff39'],collab:['Collab','#6bd0ff'],unreleased:['Unreleased','#ff6a70'],produced:['Produced','#ffb86b'],pre:['Early work','#d4d4d4']};
const FILTERS=[['all','All'],['released','Released'],['unreleased','Unreleased'],['reworked','Reworked'],['ongoing','Ongoing'],['collab','Collabs'],['produced','Produced'],['pre','Early work']];
const SECS=['Unreleased','Recent','Best Of','Special','Worst Of','Grails/Wanted','Stems','Album Copies'];
const LISTEN=['Special','Best Of','Worst Of','Grails/Wanted','Unreleased','Recent'];
const keyOf=v=>String(v||'').replace(/\([^)]*\)/g,m=>/^\(\d{4}\)$/.test(m)?m:'').replace(/\s+/g,' ').trim().toLowerCase();
const tpl=document.createElement('template');
const txt=h=>{let t=String(h||'').replace(/<br\s*\/?>/gi,'\n');if(/[<&]/.test(t)){tpl.innerHTML=t;t=tpl.content.textContent||''}return t.replace(/[ \t]+\n/g,'\n').trim()};
const MONTHS={Jan:'Jan',Feb:'Feb',Mar:'Mar'};
const fmtDate=s=>{if(!s)return'';const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);if(!m)return s;return new Date(+m[1],+m[2]-1,+m[3]).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'})};
const num=n=>n==null?'':Number(n).toLocaleString('en-US');
const st=document.createElement('style');st.textContent=`
.alScreen{max-width:1280px;margin:0 auto;padding:84px 22px 100px;color:#fff}
.alScreen .eyebrow{color:var(--accent2);font-weight:800;letter-spacing:.18em;font-size:12px}
.alScreen h1.title{font-size:clamp(40px,6vw,76px);font-weight:900;letter-spacing:-.055em;margin:4px 0}
.alScreen .muted{color:#bbb}
.alSort{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;letter-spacing:.12em;color:#aaa}.alSort select{background:#ffffff0f;color:#fff;border:1px solid #ffffff22;border-radius:12px;padding:10px 12px;font:600 14px inherit;cursor:pointer}.alSort option{color:#000}
.alCard{position:relative}.alScore{position:absolute;top:10px;right:10px;z-index:3;min-width:38px;padding:5px 7px;border-radius:9px;font:900 15px/1 'Big Shoulders Display',Impact,sans-serif;text-align:center;color:#06170a;box-shadow:0 4px 14px #0008}
.alScore.hi,.alUSn.hi,.alPub.hi{background:#4fd16a;color:#06170a}.alScore.mid,.alUSn.mid,.alPub.mid{background:#f2c94c;color:#241a00}.alScore.lo,.alUSn.lo,.alPub.lo{background:#eb5757;color:#2a0505}
.alUserScore{display:flex;align-items:center;gap:12px;margin:10px 0 6px}.alUserScore small,.alRateCard small{display:block;color:#aaa;font-size:12px;margin-top:2px}.alUserScore b,.alRateCard>div b{font-size:11px;letter-spacing:.16em}
.alUSn{width:62px;height:62px;border-radius:14px;display:grid;place-items:center;font:900 28px 'Big Shoulders Display',Impact,sans-serif;background:#ffffff14;color:#ddd;flex:none}
.alRateTop{display:grid;grid-template-columns:1.3fr 1fr;gap:16px;margin-bottom:10px}@media(max-width:760px){.alRateTop{grid-template-columns:1fr}}
.alRateCard{background:#ffffff08;border:1px solid #ffffff14;border-radius:18px;padding:16px 18px}.alRateCard h3{margin:0 0 10px}
.alBig{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.alBig .alSIn input{width:86px;font-size:30px;height:58px}
.alRange{flex:1;min-width:160px;accent-color:#4fd16a}.alRange.unset{opacity:.4}
.alRateCard textarea{width:100%;min-height:76px;margin:12px 0 8px;background:#0006;border:1px solid #ffffff22;border-radius:12px;color:#fff;padding:10px 12px;font:14px/1.45 inherit;resize:vertical;box-sizing:border-box}
.alRateBtns{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.alRateBtns .alGo{margin:0}
.alSIn{display:inline-flex;align-items:baseline;gap:3px}.alSIn input{width:52px;height:34px;text-align:center;background:#0007;border:1px solid #ffffff2a;border-radius:9px;color:#fff;font:800 16px inherit;-moz-appearance:textfield;transition:border-color .2s,box-shadow .2s}.alSIn input::-webkit-inner-spin-button{-webkit-appearance:none}.alSIn i{font-style:normal;font-size:11px;color:#888}
.alSIn input.saving{border-color:#f2c94c}.alSIn input.ok{border-color:#4fd16a;box-shadow:0 0 0 3px #4fd16a33}.alSIn input.bad{border-color:#eb5757}
.alRateList{display:grid;gap:6px}.alRateRow{display:grid;grid-template-columns:28px 1fr auto auto;gap:12px;align-items:center;padding:9px 12px;border-radius:12px;background:#ffffff07;animation:alIn .35s both;animation-delay:calc(var(--n,0)*18ms)}.alRateRow:hover{background:#ffffff10}.alRateRow b{font-weight:650;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.alNum{color:#777;font-size:12px;text-align:right}
.alPub{min-width:38px;padding:6px 6px;border-radius:8px;text-align:center;font:900 15px/1 'Big Shoulders Display',Impact,sans-serif;background:#ffffff14;color:#aaa}
.alRevs{display:grid;gap:10px}.alRevC{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:#ffffff08}.alRevC p{margin:4px 0 0;color:#ccc;white-space:pre-wrap}
@keyframes alIn{from{opacity:0;transform:translateY(6px)}}
.alTools{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:18px 0 8px}
.alTools input{flex:1 1 260px;min-width:0;background:#ffffff0f url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='%23ffffff99' stroke-width='2.4' stroke-linecap='round'><circle cx='11' cy='11' r='7'/><path d='M20 20l-3.5-3.5'/></svg>") no-repeat 16px center;border:1px solid #ffffff2e;border-radius:14px;padding:13px 18px 13px 46px;color:#fff;font:500 15px system-ui,sans-serif;outline:none;transition:border-color .2s,box-shadow .2s,background-color .2s}
.alTools input:focus{border-color:#ffffffa0;box-shadow:0 0 0 4px #ffffff14;background-color:#ffffff14}
.alChips{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 18px}
.alChips button,.alTabs button,.alBtn{border:1px solid #ffffff40;background:#ffffff0d;color:#fff;border-radius:999px;padding:8px 16px;font:600 12px/1 system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}
.alChips button:hover,.alTabs button:hover,.alBtn:hover{background:#ffffff24}
.alChips button.on,.alTabs button.on{background:#fff;color:#000;border-color:#fff}
.alGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:18px}
.alCard{display:flex;flex-direction:column;gap:10px;text-align:left;background:none;border:0;color:#fff;cursor:pointer;padding:0;font:inherit}
.alCov{position:relative;aspect-ratio:1;border-radius:10px;overflow:hidden;background:#161616;border:1px solid #ffffff1c;transition:transform .2s,border-color .2s}
.alCard:hover .alCov,.alCard:focus-visible .alCov{transform:translateY(-3px);border-color:#ffffff66}
.alCov img{width:100%;height:100%;object-fit:cover;display:block}
.alFb{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:14px;text-align:center;font:900 clamp(18px,2.2vw,26px)/1.05 'Big Shoulders Display',Impact,Arial Narrow,sans-serif;letter-spacing:.01em;text-transform:uppercase;word-break:break-word}
.alBadges{position:absolute;left:8px;top:8px;right:8px;display:flex;flex-wrap:wrap;gap:4px;z-index:2;pointer-events:none}
.alBadges span{font:800 9px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;padding:5px 7px;border-radius:5px;background:#000c;color:var(--c)}
.alCard b{font-size:15px;line-height:1.2}
.alCard small{color:#ffffff99;font-size:12px;margin-top:-6px}
.alBack{margin-bottom:14px}
.alHero{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:28px;align-items:start}
.alHero .alCov{cursor:default}
.alHero h2{font-size:clamp(32px,5vw,60px);font-weight:900;letter-spacing:-.045em;line-height:1;margin:6px 0 10px}
.alAlt{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}
.alAlt span{background:#ffffff14;border:1px solid #ffffff26;border-radius:999px;padding:5px 11px;font-size:12px;color:#ffffffd0}
.alFacts{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:16px 0}
.alFacts div{background:linear-gradient(160deg,#ffffff12,#ffffff06);border:1px solid #ffffff1c;border-radius:12px;padding:13px 15px;min-width:0;min-height:76px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;transition:transform .25s,border-color .25s}
.alFacts div:hover{transform:translateY(-2px);border-color:#ffffff48}
.alFacts div.nil span{color:#ffffff55}
.alFacts small{display:block;color:#ffffff88;font:700 10px/1 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;margin-bottom:6px}
.alFacts span{font-size:15px;font-weight:650;line-height:1.3;overflow-wrap:anywhere}
.alFacts small{margin:0!important}
.alTabs{display:flex;gap:8px;flex-wrap:wrap;margin:24px 0 16px;position:sticky;top:64px;z-index:5;padding:8px 0;background:none}
.alPane h3{font-size:13px;letter-spacing:.16em;text-transform:uppercase;color:#ffffffa0;margin:22px 0 10px}
.alPane h3:first-child{margin-top:4px}
.alChipsRow{display:flex;flex-wrap:wrap;gap:7px}
.alChipsRow span{background:#ffffff12;border:1px solid #ffffff22;border-radius:999px;padding:6px 12px;font-size:13px}
.alChipsRow span i{font-style:normal;color:#ffffff80;margin-left:6px;font-size:11px}
.alTL{counter-reset:t;list-style:none;margin:0;padding:0;display:grid;gap:2px}
.alTL li{display:flex;gap:12px;align-items:baseline;padding:9px 12px;border-radius:8px;background:#ffffff08}
.alTL li:nth-child(even){background:#ffffff0e}
.alTL li:before{counter-increment:t;content:counter(t);min-width:24px;color:#ffffff70;font-variant-numeric:tabular-nums;font-size:13px}
.alTL li span{flex:1;min-width:0;overflow-wrap:anywhere}
.alTL li em{font-style:normal;color:#ffffff80;font-size:12px;white-space:nowrap}
.alTLcard{background:#ffffff0a;border:1px solid #ffffff1c;border-radius:12px;padding:14px;margin:0 0 12px}
.alTLcard header{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:baseline;margin-bottom:6px}
.alTLcard header b{font-size:16px}
.alTLcard header small{color:#ffffff88}
.alTLcard p{color:#ffffffb0;font-size:13px;line-height:1.45;margin:0 0 8px}
.alTLcard a{color:var(--accent2);font-size:12px}
.alList{display:grid;gap:6px}
.alRow{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;background:#ffffff0a;border:1px solid #ffffff16;border-radius:10px;padding:10px 12px}
.alRow.open{border-color:#ffffff55}
.alPlay{width:34px;height:34px;border-radius:50%;border:0;background:#fff;color:#000;font-size:13px;cursor:pointer;display:grid;place-items:center}
.alRow b{display:block;font-size:14px;line-height:1.25;overflow-wrap:anywhere}
.alRow small{display:block;color:#ffffff88;font-size:12px;margin-top:3px;overflow-wrap:anywhere}
.alRow .alMeta{font-size:12px;color:#ffffffa0;text-align:right;white-space:nowrap}
.alEmbed{grid-column:1/-1}
.alEmbed iframe{display:block;width:100%;height:190px;border:0;border-radius:8px;background:#111}
.alEmbed audio{width:100%}
.alEmbed a{color:var(--accent2);font-size:12px;display:inline-block;margin-top:6px}
.alStats{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px}
.alStats div{background:#ffffff0c;border:1px solid #ffffff1a;border-radius:10px;padding:10px 14px;min-width:96px}
.alStats b{display:block;font-size:20px}
.alStats small{color:#ffffff88;font-size:11px;letter-spacing:.1em;text-transform:uppercase}
.alGo{display:inline-flex;align-items:center;gap:8px;background:var(--accent2);color:#000;border:0;border-radius:999px;padding:12px 20px;font:800 13px/1 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;margin:6px 8px 12px 0}
.alGo.ghost{background:#ffffff14;color:#fff;border:1px solid #ffffff40}
.alNote{color:#ffffff99;font-size:13px;margin:6px 0 14px;line-height:1.5}
.alLoad{padding:30px 0;color:#ffffffa0}

@keyframes alUp{from{opacity:0;transform:translateY(18px) scale(.98)}to{opacity:1;transform:none}}
@keyframes alFade{from{opacity:0}to{opacity:1}}
@keyframes alSlide{from{opacity:0;transform:translateX(-14px)}to{opacity:1;transform:none}}
@keyframes alZoom{from{opacity:0;transform:scale(.92) rotate(-1.5deg)}to{opacity:1;transform:none}}
.alScreen .eyebrow,.alScreen h1.title,.alScreen>p.muted{animation:alUp .6s var(--ease,ease) backwards}
.alScreen h1.title{animation-delay:.05s}.alScreen>p.muted{animation-delay:.1s}
.alTools,.alChips{animation:alUp .55s var(--ease,ease) .15s backwards}
.alCard{animation:alUp .55s var(--ease,ease) backwards;animation-delay:calc(var(--i,0)*28ms + .2s)}
.alCard .alCov img{transition:transform .5s var(--ease,ease)}
.alCard:hover .alCov img{transform:scale(1.07)}
.alCard:hover .alCov{box-shadow:0 14px 34px #0009}
.alHero .alCov{animation:alZoom .65s var(--ease,ease) backwards}
.alHero h2{animation:alUp .55s var(--ease,ease) .08s backwards}
.alAlt span{animation:alUp .45s var(--ease,ease) backwards;animation-delay:calc(var(--i,0)*45ms + .2s)}
.alFacts div{animation:alUp .5s var(--ease,ease) backwards;animation-delay:calc(var(--i,0)*60ms + .2s)}
.alBack{animation:alSlide .4s var(--ease,ease) backwards}
.alGo{transition:transform .2s,box-shadow .2s}.alGo:hover{transform:translateY(-2px);box-shadow:0 8px 22px #0007}
.alChips button,.alTabs button{transition:background .2s,color .2s,transform .2s}.alChips button:active,.alTabs button:active{transform:scale(.95)}
.alPane>*{animation:alUp .45s var(--ease,ease) backwards}
.alPane .alList .alRow,.alPane .alTL li,.alPane .alTLcard{animation:alSlide .4s var(--ease,ease) backwards;animation-delay:calc(var(--n,0)*22ms)}
.alChipsRow span{animation:alUp .4s var(--ease,ease) backwards;animation-delay:calc(var(--n,0)*18ms)}
.alStats div{animation:alUp .45s var(--ease,ease) backwards;animation-delay:calc(var(--n,0)*50ms)}
.alRow{transition:border-color .2s,background .2s,transform .2s}.alRow:hover{background:#ffffff12;transform:translateX(3px)}
.alPlay{transition:transform .2s}.alPlay:hover{transform:scale(1.12)}
.alRow.open .alPlay{animation:alPulse 1.4s ease-in-out infinite}
@keyframes alPulse{0%,100%{box-shadow:0 0 0 0 #ffffff66}50%{box-shadow:0 0 0 9px #ffffff00}}
.alEmbed{animation:alFade .35s ease}

.alCovWrap{position:relative}
.alCovNav{position:absolute;left:0;right:0;bottom:10px;display:flex;align-items:center;justify-content:center;gap:8px;pointer-events:none}
.alCovNav button{pointer-events:auto;width:30px;height:30px;border-radius:50%;border:1px solid #ffffff55;background:#000b;color:#fff;font:700 16px/1 system-ui,sans-serif;cursor:pointer;display:grid;place-items:center;backdrop-filter:blur(6px);transition:transform .2s,background .2s}
.alCovNav button:hover{background:#000;transform:scale(1.12)}
.alCovNav span{pointer-events:none;background:#000b;border-radius:999px;padding:6px 10px;font:700 11px/1 system-ui,sans-serif;letter-spacing:.08em;backdrop-filter:blur(6px)}
.alCovCap{margin:8px 2px 0;font-size:12px;color:#ffffff99;min-height:16px;line-height:1.35}
.alCov img.swap{animation:alFade .35s ease}
#alCovBox.loading::after{content:"";position:absolute;right:12px;top:12px;width:18px;height:18px;border-radius:50%;border:2px solid #ffffff44;border-top-color:#fff;animation:alSpin .7s linear infinite;z-index:4}@keyframes alSpin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.alScreen *{animation:none!important;transition:none!important}}
@media(max-width:720px){.alScreen{padding:76px 16px 90px}.alHero{grid-template-columns:1fr}.alHero .alCov{max-width:260px}.alGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.alRow{grid-template-columns:auto minmax(0,1fr)}.alRow .alMeta{grid-column:2;text-align:left;white-space:normal}.alTabs{top:56px}}
`;document.head.appendChild(st);

/* ---------- data ---------- */
const META=()=>window.ALBUMS_META||[];
let archive=null,archiveP=null,hosted=null,idx=null,artLinks={},coverI=0;
async function loadArchive(){
  if(archive)return archive;if(archiveP)return archiveP;
  archiveP=(async()=>{
    if(typeof DecompressionStream==='undefined')throw new Error('This browser is too old to open the archive.');
    const r=await fetch('data/ye-tracker-archive.txt',{cache:'no-cache'});if(!r.ok)throw new Error('Tracker data could not load.');
    const bin=atob((await r.text()).trim()),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    const data=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
    let h={};try{const hr=await fetch('data/hosted-audio.json');if(hr.ok)h=(await hr.json()).files||{}}catch{}
    try{const ar=await fetch('data/art-links.json');if(ar.ok)artLinks=await ar.json()}catch{}
    hosted=h;await buildIndex(data);archive=data;return archive;
  })().catch(e=>{archiveP=null;throw e});return archiveP;
}
async function buildIndex(archive){
  const out={};let si=-1;
  for(const sec of archive){si++;const hd=sec.headers,col=n=>hd.indexOf(n);
    for(const r of sec.rows){if(yeBusy())await yeBreath();
      const k=({'pusha t - daytona':'daytona','teyana taylor - k.t.s.e.':'k.t.s.e.'})[keyOf(r.era)]||keyOf(r.era);if(!k)continue;
      const c=r.cells,get=n=>{const i=col(n);return i<0?'':txt(c[i]?.[0])};
      const nameRaw=txt((c[1]?.[0]||'').replace(/<span[^>]*>/g,'').replace(/<\/span>/g,''));
      const lines=nameRaw.split('\n').map(s=>s.trim()).filter(Boolean);
      const links=[...((c[c.length-1]?.[0]||'').matchAll(/href="([^"]+)"/g))].map(m=>m[1]);
      const rec={sec:sec.name,si,era:k,title:(lines[0]||'').replace(/^✨\s*/,''),sub:lines.slice(1).join(' '),notes:get('Notes'),len:get('Length')||get('Track Length')||get('Full Length')||get('Copy Length'),
        fileDate:get('File Date'),leak:get('Leak Date'),avail:get('Available Length')||get('Quality Length'),quality:get('Quality'),rel:get('Release Date'),type:get('Type'),links,
        star:/^✨/.test(lines[0]||''),raw:r,cells:c,hosted:links.map(l=>hosted[l]).find(Boolean)||null};
      const o=out[k]||(out[k]={});(o[sec.name]||(o[sec.name]=[])).push(rec);
    }}
  idx=out;
}
const erasOf=a=>(a.eras&&a.eras.length?a.eras:[a.era]).map(keyOf);
const rowsFor=(a,sec)=>idx?erasOf(a).flatMap(k=>(idx[k]&&idx[k][sec])||[]):[];
const countOf=a=>{if(!idx)return null;return rowsFor(a,'Unreleased').length+rowsFor(a,'Recent').length};
const tagsOf=a=>(a.tags&&a.tags.length?a.tags:[a.kind||'unreleased']);
const badges=a=>`<div class="alBadges">${tagsOf(a).map(t=>{const[l,c]=KIND[t]||KIND.unreleased;return `<span style="--c:${c}">${l}</span>`}).join('')}</div>`;
function official(a){
  if(!a.official||!window.KWORB_DB||!window.Catalog)return null;
  const al=(KWORB_DB.albums||[]).find(x=>x.name===a.official);return al||null;
}
const albumRelease=a=>{const al=official(a);const m=al&&window.ALBUM_META&&ALBUM_META[al.spotify];return m?.releaseDate||a.released||''};

/* ---------- state + list ---------- */
let filter='all',q='',cur=null,tab='overview',sortBy='default';
/* ---------- ratings (AOTY-style user scores, 0–100) ---------- */
const cli=()=>window.supa||null;
let SCORES=null,scoresBusy=false;
const scoreCls=n=>n==null?'':n>=70?'hi':n>=50?'mid':'lo';
const fmtS=n=>n==null?'NR':(Math.round(Number(n)*10)/10).toString().replace(/\.0$/,'');
function loadScores(force){if((SCORES&&!force)||scoresBusy||!cli())return;scoresBusy=true;cli().rpc('album_scores').then(({data})=>{SCORES={};(data||[]).forEach(r=>SCORES[r.album_id]={avg:+r.avg,n:+r.n});scoresBusy=false;if(!cur&&!pg.hidden)list()},()=>{scoresBusy=false})}
const yearOf=a=>{const r=albumRelease(a);const m=/(\d{4})/.exec(r||a.years||'');return m?+m[1]:0};
const SORTS=[['default','Timeline'],['newest','Newest first'],['oldest','Oldest first'],['rating','Highest rated'],['ratings','Most ratings'],['files','Most files'],['az','A–Z']];
const logo=(a)=>{const fb=`<div class="alFb">${esc(a.name)}</div>`;return a.cover?`<img src="${esc(a.cover)}" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'alFb',textContent:this.dataset.n}))" data-n="${esc(a.name)}">`:fb};
function list(){
  cur=null;
  const qq=q.trim().toLowerCase();
  loadScores();
  let items=META().filter(a=>(filter==='all'||tagsOf(a).includes(filter))&&(!qq||(a.name+' '+a.alt.join(' ')+' '+a.years).toLowerCase().includes(qq)));
  const sc=a=>(SCORES||{})[a.id],base=META();
  const cmp={newest:(x,y)=>yearOf(y)-yearOf(x),oldest:(x,y)=>(yearOf(x)||9999)-(yearOf(y)||9999),rating:(x,y)=>(sc(y)?.avg??-1)-(sc(x)?.avg??-1)||(sc(y)?.n||0)-(sc(x)?.n||0),ratings:(x,y)=>(sc(y)?.n||0)-(sc(x)?.n||0),files:(x,y)=>(countOf(y)||0)-(countOf(x)||0),az:(x,y)=>x.name.localeCompare(y.name)}[sortBy];
  if(cmp)items=items.slice().sort((x,y)=>cmp(x,y)||base.indexOf(x)-base.indexOf(y));
  root.innerHTML=`<div class="eyebrow">DISCOGRAPHY</div><h1 class="title">ALBUMS</h1><p class="muted">Every album Ye has worked on: released, scrapped, collabs and projects he produced. Pick one for dates, alt names, tracklists, files and songs you can play.</p>
  <div class="alTools"><input id="alQ" type="search" placeholder="Search albums or old titles…" value="${esc(q)}" aria-label="Search albums"><label class="alSort"><span>Sort</span><select id="alSort" aria-label="Sort albums">${SORTS.map(([k,l])=>`<option value="${k}"${k===sortBy?' selected':''}>${l}</option>`).join('')}</select></label></div>
  <div class="alChips">${FILTERS.map(([k,l])=>`<button type="button" data-f="${k}" class="${k===filter?'on':''}">${l}</button>`).join('')}</div>
  <div class="alGrid">${items.map((a,i)=>{const c=countOf(a);return `<button type="button" class="alCard" data-id="${esc(a.id)}" style="--i:${Math.min(i,24)}"><div class="alCov">${logo(a)}${badges(a)}</div>${sc(a)?`<span class="alScore ${scoreCls(sc(a).avg)}" title="User score from ${num(sc(a).n)} rating${sc(a).n===1?'':'s'}">${fmtS(sc(a).avg)}</span>`:''}<b>${esc(a.name)}</b><small>${esc(a.years||'')}${c?` · ${num(c)} files`:''}${sc(a)?` · ${num(sc(a).n)} rating${sc(a).n===1?'':'s'}`:''}</small></button>`}).join('')||'<p class="muted">No albums match.</p>'}</div>`;
  const qi=root.querySelector('#alQ');
  qi.oninput=()=>{q=qi.value;const pos=qi.selectionStart;list();const n=root.querySelector('#alQ');n.focus();n.setSelectionRange(pos,pos)};
  root.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{filter=b.dataset.f;list()});
  root.querySelector('#alSort').onchange=e=>{sortBy=e.target.value;list()};
  root.querySelectorAll('.alCard').forEach(b=>b.onclick=()=>open(b.dataset.id));
  if(!idx)loadArchive().then(()=>{if(!cur&&pg.hidden===false)list()}).catch(()=>{});
}

/* ---------- detail ---------- */
function open(id,t){
  const a=META().find(x=>x.id===id);if(!a)return;cur=a;coverI=0;tab=t||'overview';scrollTo({top:0});render();
  if(!idx)loadArchive().then(()=>{if(cur===a)render()}).catch(e=>{if(cur===a)root.querySelector('#alBody').innerHTML=`<p class="alLoad">${esc(e.message)}</p>`});
}
const IMG=/\.(jpe?g|png|webp|gif)(\?|$)|mzstatic\.com|genius\.com|i\.postimg\.cc|media\.giphy|i\.scdn\.co|i\.ibb\.co|upload\.wikimedia/i;
const imgFor=l=>artLinks[l]||(IMG.test(l)?l:'');
function coversOf(a){
  const out=[];const _push=out.push.bind(out);out.push=x=>{if(!badCov.has(x.src))_push(x)};if(a.cover)out.push({src:a.cover,label:'Main cover'});
  if(!idx)return out;const seen=new Set(out.map(x=>x.src));
  for(const r of rowsFor(a,'Art')){
    const kind=txt(r.cells[5]?.[0]),use=txt(r.cells[6]?.[0]);
    if(!/cover|single|art/i.test(kind+' '+r.title))continue;
    if(/^[^\[(]{2,60}?\s[-–]\s/.test(r.title)&&!/^(kanye|ye|kids see ghosts|¥\$)\b/i.test(r.title))continue; // another artist's release made in this era
    const src=r.links.map(imgFor).find(Boolean);if(!src||seen.has(src))continue;seen.add(src);
    out.push({src,label:[r.title,kind,use].filter(Boolean).join(' · ')});
  }
  return out;
}
const badCov=new Set();let covTok=0;
function showCover(covs,first,dir){
  dir=dir||1;const box=root.querySelector('#alCovBox');if(!box||!covs.length)return;
  coverI=((coverI%covs.length)+covs.length)%covs.length;const c=covs[coverI],tok=++covTok;
  const count=root.querySelector('#alCovCount'),cap=root.querySelector('#alCovCap');
  const paint=()=>{if(count)count.textContent=(coverI+1)+' / '+covs.length};
  box.classList.add('loading');paint();
  const pre=new Image();pre.decoding='async';
  pre.onload=()=>{if(tok!==covTok||!box.isConnected)return;box.classList.remove('loading');
    let img=box.querySelector('img.alCovImg')||box.querySelector(':scope>img');
    if(!img){box.querySelector('.alFb')?.remove();img=document.createElement('img');img.className='alCovImg';img.alt='';box.prepend(img)}
    img.classList.remove('swap');img.src=c.src;if(cap)cap.textContent=c.label||'';if(!first){void img.offsetWidth;img.classList.add('swap')}};
  pre.onerror=()=>{if(tok!==covTok)return;badCov.add(c.src);const k=covs.indexOf(c);if(k>=0)covs.splice(k,1);
    box.classList.remove('loading');
    if(covs.length<2){const nav=box.querySelector('.alCovNav');if(nav)nav.remove()}
    if(!covs.length)return;if(dir<0)coverI--;showCover(covs,first,dir)};
  pre.src=c.src;
}
function firstLast(a){
  const ys=[];for(const sec of ['Unreleased','Recent','Special','Best Of','Worst Of','Grails/Wanted'])for(const r of rowsFor(a,sec)){const m=/(\d{4})/.exec(r.leak);if(m)ys.push(r.leak)}
  return ys;
}
function render(){
  const a=cur,tg=tagsOf(a),rel=albumRelease(a),al=official(a);
  const covs=coversOf(a),ready=!!idx,files=ready?SECS.reduce((n,s)=>n+rowsFor(a,s).length,0):null;
  const facts=[['Years worked on',a.years||'—'],['Rumored release',a.rumored||'—'],['Announced',a.announced||'—'],['Actual release',rel?fmtDate(rel):(tg.includes('released')||tg.includes('produced')?'—':tg.includes('reworked')?'Reworked into a later version':tg.includes('ongoing')?'Not out yet':'Never released')]];
  if(al&&al.streams)facts.push(['Spotify streams',num(al.streams)]);
  const tabs=[['overview','Overview'],['ratings','Ratings'],['tracklist','Tracklist'],['listen','Listen'],['files','Files'],['art','Art']];
  root.innerHTML=`<button type="button" class="alBtn alBack" id="alBack">‹ All albums</button>
  <section class="alHero"><div class="alCovWrap"><div class="alCov" id="alCovBox">${logo(a)}${badges(a)}${covs.length>1?`<div class="alCovNav"><button type="button" id="alCovPrev" aria-label="Previous cover">‹</button><span id="alCovCount"></span><button type="button" id="alCovNext" aria-label="Next cover">›</button></div>`:''}</div><div class="alCovCap" id="alCovCap"></div></div>
  <div><div class="eyebrow">${esc(tg.map(t=>(KIND[t]||KIND.unreleased)[0]).join(' · ').toUpperCase())}</div><h2>${esc(a.name)}</h2><div class="alUserScore" id="alUS">${(SCORES||{})[a.id]?usBox((SCORES||{})[a.id]):usBox(null)}</div>
  ${a.alt.length?`<div class="alAlt">${a.alt.map((x,i)=>`<span style="--i:${i}">${esc(x)}</span>`).join('')}</div>`:''}
  ${a.blurb?`<p class="muted">${esc(a.blurb)}</p>`:''}
  <div class="alFacts">${facts.map(([k,v],i)=>`<div class="${v==='—'?'nil':''}" style="--i:${i}"><small>${esc(k)}</small><span>${v==='—'?'Not known yet':esc(v)}</span></div>`).join('')}</div>
  <button type="button" class="alGo" id="alTrk">Open all files in Ye Tracker ↗</button>${al?`<a class="alGo ghost" href="${esc(al.spotify)}" target="_blank" rel="noopener noreferrer">Open on Spotify ↗</a>`:''}</div></section>
  <nav class="alTabs" role="tablist">${tabs.map(([k,l])=>`<button type="button" role="tab" data-t="${k}" class="${k===tab?'on':''}">${l}</button>`).join('')}</nav>
  <div class="alPane" id="alBody"></div>`;
  root.querySelector('#alBack').onclick=list;
  if(covs.length>1){const go=n=>{coverI=(coverI+n+covs.length)%covs.length;showCover(covs,false,n)};root.querySelector('#alCovPrev').onclick=()=>go(-1);root.querySelector('#alCovNext').onclick=()=>go(1);showCover(covs,true,1)}
  root.querySelector('#alTrk').onclick=()=>toTracker(a);
  root.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;root.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x===b));pane()});
  pane();
}
function pane(){
  const el=root.querySelector('#alBody');if(!el||!cur)return;stopAudio();
  if(!idx){el.innerHTML='<p class="alLoad">Loading the Ye Tracker archive…</p>';return}
  ({overview,tracklist,listen,files,art,ratings}[tab]||overview)(el,cur);
  el.querySelectorAll('.alRow,.alTL li,.alTLcard,.alChipsRow span,.alStats div').forEach((n,i)=>n.style.setProperty('--n',Math.min(i,30)));
}
function usBox(x){return `<div class="alUSn ${scoreCls(x?.avg)}">${fmtS(x?.avg)}</div><div><b>USER SCORE</b><small>${x?`Based on ${num(x.n)} rating${x.n===1?'':'s'}`:'No ratings yet. Be the first.'}</small></div>`}
function rateTracks(a){
  const al=official(a);let songs=[];
  if(al&&window.Catalog){try{songs=(Catalog.songsForAlbum(al)||[]).map(x=>({key:'sp:'+String(x.spotify||'').split('/').pop(),name:x._displayTitle||x.name}))}catch{}}
  if(!songs.length&&idx){const seen=new Set();for(const sec of ['Released','Unreleased','Recent']){for(const r of rowsFor(a,sec)){const t=(r.title||'').trim(),k=t.toLowerCase();if(!t||seen.has(k)||/^\?+$/.test(t))continue;seen.add(k);songs.push({key:'t:'+k.slice(0,180),name:t})}if(songs.length>=80)break}}
  return songs.slice(0,80)}
const scoreInput=(id,val,label)=>`<span class="alSIn"><input type="number" inputmode="numeric" min="0" max="100" step="1" placeholder="–" value="${val??''}" data-s="${esc(id)}" aria-label="${esc(label)}"><i>/100</i></span>`;
function ratings(el,a){
  const songs=rateTracks(a),signed=!!window.currentUser,c=cli();
  el.innerHTML=`<p class="alLoad">Loading ratings…</p>`;
  if(!c){el.innerHTML='<p class="alNote">Ratings need the live site.</p>';return}
  c.rpc('album_detail_ratings',{p_album:a.id}).then(({data,error})=>{
    if(cur!==a||tab!=='ratings')return;if(error){el.innerHTML=`<p class="alNote">${esc(error.message)}</p>`;return}
    const d=data||{},mine=d.mine||{},mt=mine.tracks||{},pt=d.tracks||{};
    const us=root.querySelector('#alUS');if(us)us.innerHTML=usBox(d.album&&d.album.n?d.album:null);
    el.innerHTML=`<div class="alRateTop">
     <div class="alRateCard"><h3>Your album score</h3>${signed?`<div class="alBig">${scoreInput('album',mine.score,'Your score for '+a.name)}<input type="range" min="0" max="100" value="${mine.score??50}" id="alRange" class="alRange${mine.score==null?' unset':''}" aria-label="Score slider"></div>
       <p class="alNote" id="alCalc">${Object.keys(mt).length?`Calculated from your ${Object.keys(mt).length} song score${Object.keys(mt).length===1?'':'s'}. It updates every time you score a song.`:'Score songs below and your album score is calculated for you, or set it yourself.'}</p>
       <textarea id="alRev" maxlength="2000" placeholder="Write a short review (optional)">${esc(mine.review||'')}</textarea>
       <div class="alRateBtns"><button type="button" class="alGo" id="alSave">Save rating</button>${mine.score!=null?'<button type="button" class="alGo ghost" id="alDel">Remove</button>':''}<span class="alNote" id="alMsg"></span></div>`
       :'<p class="alNote">Sign in (Profile) to rate this album and its songs. Everyone can see the public scores.</p>'}</div>
     <div class="alRateCard"><h3>Public score</h3><div class="alUserScore">${usBox(d.album&&d.album.n?d.album:null)}</div><p class="alNote">The public score is the average of every user's album score. Song scores below are averaged the same way.</p></div></div>
    <h3>Songs${songs.length?` (${songs.length})`:''}</h3>${songs.length?`<div class="alRateList">${songs.map((t,i)=>{const p=pt[t.key];return `<div class="alRateRow" style="--n:${Math.min(i,30)}"><span class="alNum">${i+1}</span><b>${esc(t.name)}</b><span class="alPub ${scoreCls(p?.avg)}" title="${p?`${num(p.n)} rating${p.n===1?'':'s'}`:'No ratings yet'}">${p?fmtS(p.avg):'NR'}</span>${signed?scoreInput(t.key,mt[t.key],'Your score for '+t.name):''}</div>`}).join('')}</div>`:'<p class="alNote">No song list is available for this album yet, so only the album score can be rated.</p>'}
    ${(d.reviews||[]).length?`<h3>Reviews</h3><div class="alRevs">${d.reviews.map(r=>`<div class="alRevC"><span class="alPub ${scoreCls(r.score)}">${r.score}</span><div><b>${esc(r.user||'User')}</b><p>${esc(r.review)}</p></div></div>`).join('')}</div>`:''}`;
    if(!signed)return;
    const msg=t=>{const m=el.querySelector('#alMsg');if(m)m.textContent=t};
    const ain=el.querySelector('[data-s="album"]'),rng=el.querySelector('#alRange');
    const clamp=v=>v===''?null:Math.max(0,Math.min(100,Math.round(+v)));
    ain.oninput=()=>{const v=clamp(ain.value);if(v!=null){rng.value=v;rng.classList.remove('unset')}};
    rng.oninput=()=>{ain.value=rng.value;rng.classList.remove('unset')};
    el.querySelector('#alSave').onclick=async()=>{const v=clamp(ain.value);if(v==null){msg('Pick a score from 0 to 100 first.');return}
      msg('Saving…');const {error}=await c.rpc('rate_album',{p_album:a.id,p_name:a.name,p_score:v,p_review:el.querySelector('#alRev').value});
      if(error){msg(error.message);return}msg('Saved. It now counts toward the public score.');loadScores(true);if(tab==='ratings'&&cur===a)setTimeout(()=>ratings(el,a),700)};
    /* song scores roll up into your album score (server does the math), shown live */
    const calcNote=el.querySelector('#alCalc');
    function applyCalc(res,row){if(!res)return;
      if(res.albumScore!=null){ain.value=res.albumScore;rng.value=res.albumScore;rng.classList.remove('unset');ain.classList.add('ok');setTimeout(()=>ain.classList.remove('ok'),900)}
      if(calcNote)calcNote.textContent=res.songs?`Calculated from your ${res.songs} song score${res.songs===1?'':'s'} (average ${fmtS(res.songAvg)}). It updates every time you score a song.`:'Score songs below and your album score is calculated for you.';
      const pub=res.public&&res.public.n?res.public:null;el.querySelectorAll('.alUserScore').forEach(b=>b.innerHTML=usBox(pub));const us=root.querySelector('#alUS');if(us)us.innerHTML=usBox(pub);
      if(row&&res.track){const p=row.querySelector('.alPub');if(p){const t=res.track.n?res.track:null;p.textContent=t?fmtS(t.avg):'NR';p.className='alPub '+scoreCls(t?.avg);p.title=t?`${num(t.n)} rating${t.n===1?'':'s'}`:'No ratings yet'}}
      loadScores(true)}
    const del=el.querySelector('#alDel');if(del)del.onclick=async()=>{await c.rpc('rate_album',{p_album:a.id,p_name:a.name,p_score:null});loadScores(true);ratings(el,a)};
    el.querySelectorAll('.alRateRow [data-s]').forEach(inp=>{let t,last=inp.value===''?null:+inp.value;const save=async()=>{const v=clamp(inp.value);if(v===last)return;last=v;const row=inp.closest('.alRateRow'),name=row.querySelector('b').textContent;inp.classList.add('saving');
      const {data:res,error}=await c.rpc('rate_track',{p_album:a.id,p_track:inp.dataset.s,p_name:name,p_score:v,p_album_name:a.name});inp.classList.remove('saving');inp.classList.toggle('bad',!!error);if(!error){inp.classList.add('ok');setTimeout(()=>inp.classList.remove('ok'),900);applyCalc(res,row)}};
      inp.oninput=()=>{clearTimeout(t);t=setTimeout(save,650)};inp.onchange=()=>{clearTimeout(t);save()}});
  });
}
function top(map,n){return Object.entries(map).sort((x,y)=>y[1]-x[1]).slice(0,n)}
function splitNames(s){return s.split(/\s*(?:,|&|\band\b|\+|;)\s*/i).map(x=>x.replace(/^(feat\.?|ft\.?|with)\s+/i,'').trim()).filter(x=>x&&x.length<40&&!/^\d/.test(x))}
function overview(el,a){
  const feats={},prods={};
  for(const sec of ['Unreleased','Recent','Special','Best Of','Released','Grails/Wanted'])for(const r of rowsFor(a,sec)){
    const t=r.title+' '+r.sub;
    for(const m of t.matchAll(/\((?:feat|ft)\.?\s+([^)]*)\)/gi))splitNames(m[1]).forEach(n=>{if(!/^(kanye west|ye|\?+)$/i.test(n))feats[n]=(feats[n]||0)+1});
    for(const m of t.matchAll(/\(prod\.?\s+([^)]*)\)/gi))splitNames(m[1]).forEach(n=>{prods[n]=(prods[n]||0)+1});
  }
  const counts=SECS.map(s=>[s,rowsFor(a,s).length]).filter(x=>x[1]);
  const ls=firstLast(a),listenN=LISTEN.reduce((n,s)=>n+rowsFor(a,s).filter(r=>r.hosted).length,0);
  el.innerHTML=`<div class="alStats">${counts.map(([s,n])=>`<div><b>${num(n)}</b><small>${esc(s)}</small></div>`).join('')}${listenN?`<div><b>${num(listenN)}</b><small>Playable here</small></div>`:''}</div>
  <h3>Top features</h3>${Object.keys(feats).length?`<div class="alChipsRow">${top(feats,30).map(([n,c])=>`<span>${esc(n)}<i>${c}</i></span>`).join('')}</div>`:'<p class="alNote">No features are listed for this era yet.</p>'}
  <h3>Producers</h3>${Object.keys(prods).length?`<div class="alChipsRow">${top(prods,30).map(([n,c])=>`<span>${esc(n)}<i>${c}</i></span>`).join('')}</div>`:'<p class="alNote">No producer credits are listed for this era yet.</p>'}
  <h3>Timeline</h3><p class="alNote">${a.years?`Worked on ${esc(a.years)}.`:''}${ls.length?` Leaks in the Tracker run from ${esc(ls[0])} to ${esc(ls[ls.length-1])}.`:''}</p>`;
}
function tlLines(cell){
  const t=txt(cell).replace(/#/g,'\n').split('\n').map(s=>s.trim()).filter(Boolean);return t;
}
function tracklist(el,a){
  let out='';const al=official(a);
  if(al&&window.Catalog){
    let songs=[];try{songs=Catalog.songsForAlbum(al)||[]}catch{}
    if(songs.length)out+=`<h3>Official tracklist</h3><ol class="alTL">${songs.map(s=>{const nm=s._displayTitle||s.name,ad=(a.added||[]).some(x=>nm.toLowerCase().startsWith(x.toLowerCase()));return `<li><span>${esc(nm)}${ad?' <b style="font-size:10px;letter-spacing:.12em;color:#b6ff39;margin-left:6px">ADDED IN DELUXE</b>':''}</span><em>${s.streams?num(s.streams)+' streams':''}</em></li>`}).join('')}</ol>`;
  }else if(tagsOf(a).includes('produced')||tagsOf(a).includes('collab')){
    const rs=rowsFor(a,'Released').filter(r=>r.type==='Album Track'||true).slice(0,60);
    if(rs.length)out+=`<h3>Released tracks</h3><ol class="alTL">${rs.map(r=>`<li><span>${esc(r.title)}</span><em>${esc(r.rel)}</em></li>`).join('')}</ol>`;
  }
  const tl=rowsFor(a,'Tracklists');
  if(tl.length){out+=`<h3>${al?'Alternate and leaked tracklists':'Tracklists'} (${tl.length})</h3>`+tl.map(r=>{
    const c=r.cells,desc=tlLines(c[2]?.[0]),head=desc.shift()||'';const nums=desc.filter(x=>/^\d+\??\.?/.test(x)||/^\?/.test(x)||true);
    const src=c[c.length-1]?.[0]||'',href=(/href="([^"]+)"/.exec(src)||[])[1];
    return `<div class="alTLcard"><header><b>${esc(r.title||'Tracklist')}</b><small>${esc(txt(c[4]?.[0]))}${txt(c[5]?.[0])?' · '+esc(txt(c[5][0])):''}${txt(c[6]?.[0])?' · '+esc(txt(c[6][0])):''}</small></header>${head?`<p>${esc(head)}</p>`:''}${desc.length?`<ol class="alTL">${desc.map(x=>`<li><span>${esc(x.replace(/^\d+\??\.\s*/,''))}</span></li>`).join('')}</ol>`:''}${href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">Image source ↗</a>`:''}</div>`}).join('')}
  if(!out)out='<p class="alNote">No tracklist is recorded for this era yet. Open the Files tab to browse everything in the Tracker.</p>';
  el.innerHTML=out;
}

/* ---------- listen ---------- */
let audio=null,openRow=null;
function stopAudio(){if(audio){audio.pause();audio.removeAttribute('src');audio.load();audio=null}if(openRow){openRow.classList.remove('open');const e=openRow.querySelector('.alEmbed');if(e)e.remove();const b=openRow.querySelector('.alPlay');if(b)b.textContent='▶';openRow=null}}
function playRow(row,rec){
  if(openRow===row){stopAudio();return}
  stopAudio();const h=rec.hosted;row.classList.add('open');row.querySelector('.alPlay').textContent='■';openRow=row;
  const e=document.createElement('div');e.className='alEmbed';
  if(h.drivePreview){e.innerHTML=`<iframe src="${esc(h.drivePreview)}" title="Play ${esc(rec.title)}" allow="autoplay"></iframe><a href="${esc(String(h.drivePreview).replace(/\/preview.*$/,'/view'))}" target="_blank" rel="noopener noreferrer">Open in Google Drive ↗</a>`}
  else{const au=document.createElement('audio');au.controls=true;au.autoplay=true;au.src=new URL(h.playbackSrc||h.src,document.baseURI).href;e.append(au);audio=au;au.onended=()=>stopAudio()}
  row.append(e);
  if(typeof stopSpecialSnippet==='function')try{stopSpecialSnippet()}catch{}
}
function songRow(r,i,showEra){
  const meta=[r.len,r.quality,r.leak&&('Leaked '+r.leak)].filter(Boolean).join(' · ');
  return `<div class="alRow" data-r="${i}"><button class="alPlay" type="button" aria-label="Play ${esc(r.title)}">▶</button><div><b>${esc(r.title)}</b><small>${esc((r.sub||r.notes||'').slice(0,160))}</small></div><div class="alMeta">${esc(meta)}</div></div>`;
}
function listen(el,a){
  const groups=LISTEN.map(s=>[s,rowsFor(a,s).filter(r=>r.hosted)]).filter(g=>g[1].length);
  if(!groups.length){el.innerHTML='<p class="alNote">None of this album\'s files are hosted for playback yet. Open the Files tab to see every file and where to get it.</p>';return}
  const flat=[];
  el.innerHTML=`<p class="alNote">Songs hosted on YE Streams. Tap ▶ to play. The big sections (Special, Best Of, Worst Of and Grails) are listed first.</p>`+groups.map(([s,rs],gi)=>{
    const lim=gi<4?rs.length:Math.min(rs.length,40);
    return `<h3>${esc(s==='Special'?'Special':s)} (${rs.length})</h3><div class="alList">${rs.slice(0,lim).map(r=>{flat.push(r);return songRow(r,flat.length-1)}).join('')}</div>${lim<rs.length?`<p class="alNote">Showing ${lim} of ${rs.length}. The rest are in the Tracker.</p>`:''}`}).join('');
  el.querySelectorAll('.alRow').forEach(row=>{row.querySelector('.alPlay').onclick=()=>playRow(row,flat[+row.dataset.r])});
}

/* ---------- files ---------- */
let fsec='Unreleased',flim=60;
function files(el,a){
  const avail=SECS.filter(s=>rowsFor(a,s).length);if(!avail.length){el.innerHTML='<p class="alNote">No files are listed for this era yet.</p>';return}
  if(!avail.includes(fsec))fsec=avail[0];
  const rs=rowsFor(a,fsec);
  el.innerHTML=`<p class="alNote">A preview of every file under this album in the Ye Tracker. Open the Tracker to see links, notes and full details.</p>
  <button type="button" class="alGo" id="alTrk2">Open ${esc(a.name)} in Ye Tracker ↗</button>
  <div class="alChips">${avail.map(s=>`<button type="button" data-s="${esc(s)}" class="${s===fsec?'on':''}">${esc(s)} (${rowsFor(a,s).length})</button>`).join('')}</div>
  <div class="alList">${rs.slice(0,flim).map((r,i)=>`<div class="alRow" data-r="${i}">${r.hosted?'<button class="alPlay" type="button" aria-label="Play">▶</button>':'<span></span>'}<div><b>${esc(r.title)}</b><small>${esc((r.sub||r.notes||'').slice(0,200))}</small></div><div class="alMeta">${esc([r.len,r.quality,r.leak].filter(Boolean).join(' · '))}</div></div>`).join('')}</div>
  ${rs.length>flim?`<button type="button" class="alBtn" id="alMore" style="margin-top:12px">Show more (${rs.length-flim} left)</button>`:''}`;
  el.querySelector('#alTrk2').onclick=()=>toTracker(a,fsec);
  el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{fsec=b.dataset.s;flim=60;files(el,a)});
  const m=el.querySelector('#alMore');if(m)m.onclick=()=>{flim+=120;files(el,a)};
  el.querySelectorAll('.alRow').forEach(row=>{const p=row.querySelector('.alPlay');if(p)p.onclick=()=>playRow(row,rs[+row.dataset.r])});
}
function art(el,a){
  const rs=rowsFor(a,'Art');if(!rs.length){el.innerHTML='<p class="alNote">No artwork is listed for this era yet.</p>';return}
  el.innerHTML=`<p class="alNote">Covers, alternate covers and other art listed in the Tracker for this era.</p><div class="alList">${rs.map(r=>{const href=r.links[0];const c=r.cells;const info=[txt(c[4]?.[0]),txt(c[5]?.[0]),txt(c[6]?.[0])].filter(Boolean).join(' · ');
    const im=r.links.map(imgFor).find(Boolean);
    return `<div class="alRow">${im?`<img src="${esc(im)}" alt="" loading="lazy" style="width:44px;height:44px;border-radius:8px;object-fit:cover" onerror="this.replaceWith(document.createElement('span'))">`:'<span></span>'}<div><b>${esc(r.title)}</b><small>${esc((r.notes||'').slice(0,220))}${info?' — '+esc(info):''}</small></div><div class="alMeta">${href?`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent2)">View ↗</a>`:''}</div></div>`}).join('')}</div>`;
}

/* ---------- jump into the Ye Tracker ---------- */
function toTracker(a,sec){
  const si=Math.max(0,['Unreleased','Released','Recent','Best Of','Special','Worst Of','Grails/Wanted','Stems','Art','Tracklists','Album Copies','Groupbuys'].indexOf(sec||'Unreleased'));
  window.go('tracker');
  let n=0;const t=setInterval(()=>{
    n++;const tab=document.querySelector('[data-ye-section="'+si+'"]'),table=document.getElementById('yeTrackerTableWrap');
    if(tab&&table&&!table.hidden){clearInterval(t);tab.click();setTimeout(()=>{const btn=document.getElementById('yeTrackerEraBtn');if(!btn)return;btn.click();setTimeout(()=>{const item=[...document.querySelectorAll('[data-tracker-era]')].find(b=>keyOf(b.dataset.trackerEra)===keyOf(a.era));if(item)item.click();else btn.click()},120)},250)}
    else if(tab&&n===3&&table&&table.hidden)tab.click();
    if(n>80)clearInterval(t);
  },150);
}

window.Albums={open,list,get data(){return META()}};
window.PH=window.PH||{};
PH.albums={show(){root.classList.add('activeScreen');if(cur)render();else list()},hide(){stopAudio();root.classList.remove('activeScreen')}};
})();
