/* YE Streams badges: catalog, SVG logos, tooltips, pin-5 picker helpers */
(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const G={ // 24x24 stroke glyphs
disc:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.6"/><path d="M12 3a9 9 0 0 1 9 9"/>',
stack:'<path d="M3 8l9-4 9 4-9 4z"/><path d="M3 12l9 4 9-4"/><path d="M3 16l9 4 9-4"/>',
star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
crown:'<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z"/>',
gem:'<path d="M6 4h12l4 6-10 11L2 10z"/><path d="M2 10h20M9 4l3 6 3-6M12 10v11"/>',
flame:'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
ghost:'<path d="M5 20v-9a7 7 0 0 1 14 0v9l-3-2-2 2-2-2-2 2-2-2z"/><circle cx="9.5" cy="11" r="1"/><circle cx="14.5" cy="11" r="1"/>',
skull:'<path d="M12 3a8 8 0 0 0-5 14v3h10v-3a8 8 0 0 0-5-14z"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><path d="M10 20v-2M14 20v-2"/>',
prism:'<path d="M12 3l9 16H3z"/><path d="M12 9l4 7H8z"/><path d="M3 19l-1 2M21 19l1 2"/>',
snake:'<path d="M5 19h4a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8a3 3 0 0 1 3 3"/><circle cx="19.2" cy="10" r=".9"/>',
bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
pac:'<path d="M12 12l7.5-4.5a8.5 8.5 0 1 0 0 9z"/><circle cx="12.5" cy="7.5" r=".9"/>',
mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
up:'<path d="M6 11l6-6 6 6M6 18l6-6 6 6"/>',
gift:'<rect x="4" y="10" width="16" height="10" rx="1"/><path d="M12 10v10M3 7h18v3H3zM12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"/>',
cards:'<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M9 8h6M9 12h6"/>',
merge:'<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
swap:'<path d="M4 8h15l-3.5-3.5M20 16H5l3.5 3.5"/>',
users:'<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.3"/><path d="M17 14a5 5 0 0 1 4 6"/>',
coin:'<circle cx="12" cy="12" r="9"/><path d="M9 9h5a2 2 0 0 1 0 4H9m0 0h5.5a2 2 0 0 1 0 4H9M12 6v2M12 17v2"/>',
wave:'<path d="M3 12h2l2-6 3 12 3-9 2 6 2-3h4"/>',
shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
flag:'<path d="M5 21V4M5 4h13l-3 4 3 4H5"/>',
trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 20h8"/>',
year:'<path d="M12 3v5M12 16v5M3 12h5M16 12h5M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M18.4 5.6l-3.2 3.2M8.8 15.2l-3.2 3.2"/><circle cx="12" cy="12" r="1.2"/>',
note:'<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'};
const T={bronze:['#f0b27a','#8a4f22','Bronze'],silver:['#e6ecf5','#6f7b8c','Silver'],gold:['#ffe27a','#b8800f','Gold'],diamond:['#9aeaff','#2c86b5','Diamond'],mythic:['#ff8de3','#7b2cff','Mythic']};
const D=[]; const add=(id,g,name,desc,tier,icon,tag,prog)=>D.push({id,group:g,name,desc,tier,icon,tag,prog});
[[1,'First Song','Own your first song.','bronze',''],[10,'10 Songs Owned','Own 10 songs.','bronze','10'],[25,'25 Songs Owned','Own 25 songs.','silver','25'],[50,'50 Songs Owned','Own 50 songs.','silver','50'],[100,'100 Songs Owned','Own 100 songs.','gold','100'],[250,'250 Songs Owned','Own 250 songs. A real vault.','diamond','250'],[500,'500 Songs Owned','Own 500 songs. Museum level.','mythic','500']]
 .forEach(([n,a,b,t,tg])=>add('own_'+n,'Songs',a,b,t,n===1?'note':'disc',tg,s=>[s.songs,n]));
add('has_legendary','Rarity','Legendary Owner','Own a Legendary song.','gold','crown','',0);
add('has_mythic','Rarity','Mythic Owner','Own a Mythic song.','mythic','flame','',0);
add('has_unreleased','Rarity','Unreleased Hunter','Pull or own an Unreleased song.','diamond','ghost','',0);
add('has_ebk','Rarity','EBK Collector','Own an EBK song. Almost nobody does.','mythic','skull','',0);
add('full_spectrum','Rarity','Full Spectrum','Own at least one song of every rarity from Common to Mythic.','diamond','prism','',0);
add('rank_snake','Games','#1 Snake Player','Hold the top Snake score on the leaderboard.','mythic','snake','#1',0);
add('rank_runner','Games','#1 Runner','Hold the top Ye Runner score on the leaderboard.','mythic','bolt','#1',0);
add('rank_pacman','Games','#1 Pac-Man Player','Hold the top Pac-Man score on the leaderboard.','mythic','pac','#1',0);
add('kril_1','Games','Krillion Rookie','Play your first Ye Krillion round.','bronze','mic','',s=>[s.krillion,1]);
add('kril_10','Games','Krillion Regular','Play 10 Ye Krillion rounds.','silver','mic','10',s=>[s.krillion,10]);
add('kril_ace','Games','Krillion Ace','Score 80% or more in a Krillion round.','gold','target','',0);
[5,10,25,50].forEach((n,i)=>add('lvl_'+n,'Levels','Level '+n,'Reach level '+n+'.',['bronze','silver','gold','mythic'][i],'up',''+n,s=>[s.level,n]));
add('adv_1','Daily Roll','First Door','Open a door on the Advent calendar.','bronze','gift','',s=>[s.advent,1]);
add('adv_10','Daily Roll','10 Doors','Open 10 Advent doors.','silver','gift','10',s=>[s.advent,10]);
add('adv_25','Daily Roll','Advent Complete','Open all 25 Advent doors.','mythic','gift','25',s=>[s.advent,25]);
add('pack_1','Daily Roll','Pack Opener','Open your first pack.','bronze','cards','',s=>[s.packs,1]);
add('pack_10','Daily Roll','10 Packs Opened','Open 10 packs.','silver','cards','10',s=>[s.packs,10]);
add('pack_25','Daily Roll','25 Packs Opened','Open 25 packs.','gold','cards','25',s=>[s.packs,25]);
add('pack_opp','Daily Roll','Opportunity Knocks','Open an Opportunity pack.','gold','gem','',0);
add('pack_flea','Daily Roll','Flea Flicker','Open a Flea Flicker pack.','gold','flame','',0);
add('set_1','Daily Roll','First Set','Combine songs into a higher rarity.','silver','merge','',s=>[s.sets,1]);
add('set_10','Daily Roll','Set Master','Combine songs 10 times.','gold','merge','10',s=>[s.sets,10]);
add('market_1','Trading','Open for Business','List a song on the Market.','bronze','tag','',0);
add('trade_1','Trading','Dealmaker','Complete a trade with another player.','silver','swap','',0);
add('friend_1','Social','First Friend','Add a friend.','bronze','users','',s=>[s.friends,1]);
add('friend_5','Social','Squad','Have 5 friends.','silver','users','5',s=>[s.friends,5]);
add('lastfm','Social','Scrobbler','Link your Last.fm account.','silver','wave','',0);
add('og','Social','OG Member','Be on YE Streams for 90+ days.','gold','shield','',0);
add('founder','Social','Founding Member','Joined during the first year of YE Streams.','mythic','flag','',0);
/* given once to every account made before Jan 1, 2027 (ET). Nobody can earn it now, so only the people who have it see it. */
add('y2026','Social','2026','Had a YE Streams account in 2026.','diamond','year','2026',0);
add('bal_100k','Wealth','100K YZYMNY','Hold 100,000 YZYMNY.','silver','coin','100K',s=>[s.balance,1e5]);
add('bal_1m','Wealth','Millionaire','Hold 1,000,000 YZYMNY.','mythic','coin','1M',s=>[s.balance,1e6]);
const COV={'3WFTGIO6E3Xh4paEOBY9OU':'808s.jpg','5poA9SAx0Xiz1cf17fWBLS':'bully.jpg','3hwveWhYFxGDLy6K6xlwFh':'bully-deluxe.jpg','cruel-summer':'cruel-summer.jpg','5CnpZV3q5BcESefcB3WJmz':'donda.jpg','2Wiyo7LzdeBCsVZiRA6vVZ':'donda-deluxe.jpg','1ZkGNUz1un0b3Z7EsJl3ci':'donda-2.jpg','4SZko61aMnmgvNhfhgTuD3':'graduation.jpg','0FgZKfoU2Br5sHOfvZKTI9':'jesus-is-king.jpg','0Ds6i3h0F9RcYIKAD5Olum':'late-registration.jpg','20r762YmB5HeofjMCiPMLv':'mbdtf.jpg','4Uv86qWpGTxf7fU7lG5X6F':'college-dropout.jpg','7gsWAHLeT0w7es6FofOXk1':'tlop.jpg','special-unreleased-ebk':'unreleased-yeezus-2.jpg','30zwjSQEodaUXCn11nmiVF':'vultures-1.png','2LaSVrn1EJc9ouFyp69g4e':'vultures-2.jpg','0OcMap99vLEeGkBCfCwRwS':'watch-the-throne.jpg','1YwzJz7CrV9fd9Qeb6oo1d':'watch-the-throne.jpg','2Ek1q2haOnxVqhvVKqMvJe':'ye.jpg','7D2NdGvBHIavgLhmcwhluK':'yeezus.jpg'};
const ORDER=['Collections','Songs','Rarity','Games','Levels','Daily Roll','Trading','Social','Wealth'];

function build(st){
  st=st||{};const earned=st.earned||{},stats=st.stats||{},out=[];
  (st.albums||[]).forEach(a=>{const id='alb:'+a.key,at=earned[id];
    out.push({id,group:'Collections',name:a.title+' Collection Completed',short:a.title,desc:'Own every track on '+a.title+(at?'.':'. Then claim it in Daily Roll > Collections.'),tier:'gold',album:true,cover:COV[a.key]?'covers/'+COV[a.key]:(a.cover||''),earned:!!at,at,prog:[Number(a.have)||0,Number(a.total)||0]})});
  D.forEach(d=>{const at=earned[d.id];if((d.id.startsWith('adv_')||d.id==='y2026')&&!at)return;/* Advent 2026 is over: only people who earned these still see them */out.push({...d,earned:!!at,at,prog:typeof d.prog==='function'?d.prog(stats).map(Number):null})});
  return out}
const fmtN=n=>Number(n).toLocaleString();
const dstr=t=>{try{return new Date(t).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'})}catch(e){return''}};
let UID=0;
function logo(b){
  const [c1,c2]=T[b.tier]||T.bronze,u='g'+(++UID);
  if(b.album){return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><clipPath id="${u}c"><polygon points="50,6 90,28 90,72 50,94 10,72 10,28"/></clipPath></defs>
   <polygon points="50,1 95,25.5 95,74.5 50,99 5,74.5 5,25.5" fill="url(#${u})"/>
   <g clip-path="url(#${u}c)"><rect x="0" y="0" width="100" height="100" fill="#14141a"/>${b.cover?`<image href="${esc(b.cover)}" x="2" y="2" width="96" height="96" preserveAspectRatio="xMidYMid slice"/>`:''}</g>
   <polygon points="50,6 90,28 90,72 50,94 10,72 10,28" fill="none" stroke="#0008" stroke-width="1.5"/>
   <circle cx="78" cy="78" r="13" fill="#0b0b0f" stroke="url(#${u})" stroke-width="3"/><path d="M71.5 78l4.8 4.8 8.4-9.6" fill="none" stroke="${c1}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><radialGradient id="${u}b" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="${c2}" stop-opacity=".55"/><stop offset="1" stop-color="#0d0d12"/></radialGradient></defs>
   <polygon points="50,2 94,26 94,74 50,98 6,74 6,26" fill="url(#${u})"/>
   <polygon points="50,8 88,29 88,71 50,92 12,71 12,29" fill="url(#${u}b)"/>
   <polygon points="50,8 88,29 88,71 50,92 12,71 12,29" fill="none" stroke="#fff3" stroke-width="1"/>
   <svg x="${b.tag?27:27}" y="${b.tag?20:25}" width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="${c1}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${G[b.icon]||G.star}</svg>
   ${b.tag?`<text x="50" y="${b.tag.length>3?81:82}" text-anchor="middle" font-family="Big Shoulders Display,Impact,sans-serif" font-weight="900" font-size="${b.tag.length>3?15:19}" fill="${c1}" letter-spacing="1">${esc(b.tag)}</text>`:''}</svg>`}
function html(b,o){o=o||{};const cls=['bdg','t-'+b.tier,b.earned?'on':'off',o.pick&&b.earned?'pick':'',o.sel?'sel':'',o.cls||''].filter(Boolean).join(' ');
  return `<button type="button" class="${cls}" data-bdg="${esc(b.id)}" ${o.attrs||''} aria-label="${esc(b.name)}">${logo(b)}</button>`}
function css(){if(document.getElementById('bdgCss'))return;const s=document.createElement('style');s.id='bdgCss';s.textContent=`
.bdg{--s:64px;width:var(--s);height:var(--s);padding:0;border:0;background:none;cursor:pointer;position:relative;flex:none;transition:transform .22s cubic-bezier(.3,1.5,.5,1),filter .22s;filter:drop-shadow(0 3px 6px #0009)}
.bdg svg{width:100%;height:100%;display:block;overflow:visible}
.bdg.off{filter:grayscale(1) brightness(.5) contrast(.9);opacity:.75}
.bdg.on:hover,.bdg.on:focus-visible,.bdg.on.lit{transform:translateY(-3px) scale(1.14);filter:drop-shadow(0 0 10px var(--g)) drop-shadow(0 0 22px var(--g)) brightness(1.15);z-index:3;outline:0}
.bdg.off:hover,.bdg.off:focus-visible{filter:grayscale(.6) brightness(.8);opacity:1;transform:scale(1.06);outline:0}
.bdg.t-bronze{--g:#f0a05a}.bdg.t-silver{--g:#dbe6ff}.bdg.t-gold{--g:#ffd24a}.bdg.t-diamond{--g:#62dcff}.bdg.t-mythic{--g:#ff5fd6}
.bdg.on::after{content:"";position:absolute;inset:0;clip-path:polygon(50% 2%,94% 26%,94% 74%,50% 98%,6% 74%,6% 26%);background:linear-gradient(115deg,transparent 35%,#fff7 50%,transparent 65%);background-size:260% 100%;background-position:130% 0;pointer-events:none;opacity:0}
.bdg.on:hover::after{opacity:1;animation:bdgShine .9s ease}@keyframes bdgShine{to{background-position:-30% 0}}
.bdg.sm{--s:34px}.bdg.md{--s:46px}.bdg.lg{--s:76px}
.bdg.sel{transform:scale(1.04)}.bdg.sel::before{content:"";position:absolute;inset:-5px;border-radius:50%;border:2px dashed var(--g);animation:bdgSpin 8s linear infinite;opacity:.9}@keyframes bdgSpin{to{transform:rotate(360deg)}}
#bdgTip{position:fixed;z-index:99999;max-width:260px;padding:12px 14px;border-radius:14px;background:#0c0c11f2;border:1px solid var(--g,#fff3);box-shadow:0 12px 40px #000c,0 0 24px -6px var(--g,#fff);pointer-events:none;opacity:0;transform:translateY(6px) scale(.97);transition:opacity .15s,transform .15s;font:500 13px/1.4 'Hanken Grotesk',system-ui,sans-serif;color:#fff}
#bdgTip.on{opacity:1;transform:none}#bdgTip b{display:block;font:800 15px 'Hanken Grotesk',system-ui;margin-bottom:2px}
#bdgTip small{display:block;text-transform:uppercase;letter-spacing:.12em;font-size:10px;color:var(--g);margin-bottom:6px;font-weight:800}
#bdgTip p{margin:0;opacity:.8}#bdgTip .tp{height:6px;border-radius:9px;background:#ffffff1f;margin-top:9px;overflow:hidden}#bdgTip .tp i{display:block;height:100%;background:var(--g);border-radius:9px}
#bdgTip em{display:block;font-style:normal;margin-top:7px;font-size:11px;opacity:.65}
.bdgFeat{display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap;vertical-align:middle}
.bdgSlots{display:flex;gap:12px;flex-wrap:wrap;margin:6px 0 4px}
.bdgSlot{width:74px;height:74px;display:grid;place-items:center;border-radius:20px;border:1.5px dashed #ffffff30;background:#ffffff08;position:relative;color:#ffffff55;font:700 11px 'Hanken Grotesk';letter-spacing:.06em}
.bdgSlot.full{border:0;background:none}.bdgSlot .bdg{--s:72px}.bdgSlot .rm{position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:50%;border:0;background:#000d;color:#fff;font:800 13px/20px sans-serif;cursor:pointer;opacity:0;transition:opacity .15s;z-index:4;padding:0}
.bdgSlot:hover .rm,.bdgSlot:focus-within .rm{opacity:1}
.bdgGrp{margin:18px 0 8px;display:flex;align-items:baseline;gap:10px}.bdgGrp h4{margin:0;font:800 12px 'Hanken Grotesk';letter-spacing:.14em;text-transform:uppercase;opacity:.75}.bdgGrp span{font-size:12px;opacity:.45}
.bdgGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:14px 8px;justify-items:center}
.bdgGrid .bdg.on,.bdgSlot.full .bdg{cursor:grab;touch-action:manipulation;-webkit-user-select:none;user-select:none}.bdgSlot.full .bdg{touch-action:none}
.bdgSrc{opacity:.25!important;transform:scale(.9)!important;filter:grayscale(.6)!important}
.bdgGhost{filter:drop-shadow(0 18px 18px #000a) drop-shadow(0 0 16px var(--g))!important;opacity:1!important;cursor:grabbing;will-change:transform}
.bdgDragging .bdgSlot{border-color:#ffffff66;animation:bdgWig 1.1s ease-in-out infinite}.bdgDragging .bdgSlot.full{animation:none}
.bdgSlot.hot{border-style:solid;border-color:#fff;background:#ffffff1c;transform:scale(1.14);box-shadow:0 0 22px #ffffff55;animation:none!important;transition:transform .15s}
.bdgSlot{transition:transform .15s,background .15s,border-color .15s}
.bdgOut .bdgSlot.full .bdgSrc{opacity:.1!important}.bdgOut .bdgGhost{filter:grayscale(.8) drop-shadow(0 0 12px #f55)!important}
@keyframes bdgWig{0%,100%{transform:rotate(-1.2deg)}50%{transform:rotate(1.2deg)}}
.bdg.landed{animation:bdgLand .55s cubic-bezier(.2,1.6,.4,1)}.bdg.landed::before{content:"";position:absolute;inset:-4px;border-radius:50%;border:3px solid var(--g);animation:bdgRing .6s ease-out forwards}
@keyframes bdgLand{0%{transform:scale(1.5)}60%{transform:scale(.92)}100%{transform:none}}@keyframes bdgRing{from{transform:scale(.7);opacity:1}to{transform:scale(1.7);opacity:0}}
@media(prefers-reduced-motion:reduce){.bdg.landed,.bdgDragging .bdgSlot{animation:none}}
@media(max-width:600px){.bdgSlot{width:58px;height:58px}.bdgSlot .bdg{--s:56px}.bdgSlots{gap:8px}}
@media(hover:none){.bdg.on:hover{transform:none}}
`;document.head.appendChild(s)}
let tipEl,tipFor;
function tipHTML(b){const [c1]=T[b.tier]||T.bronze,tn=(T[b.tier]||[])[2]||'';
  let p='';if(b.prog&&b.prog[1]&&!b.earned){const pc=Math.max(0,Math.min(100,b.prog[0]/b.prog[1]*100));p=`<div class="tp"><i style="width:${pc}%"></i></div><em>${fmtN(Math.min(b.prog[0],b.prog[1]))} / ${fmtN(b.prog[1])}</em>`}
  const st=b.earned?`<em>Earned ${esc(dstr(b.at))}</em>`:(p?'':'<em>Locked</em>');
  return `<small>${tn} badge${b.earned?'':' · locked'}</small><b>${esc(b.name)}</b><p>${esc(b.desc)}</p>${b.earned?st:p||st}`}
function showTip(el,b){if(!tipEl){tipEl=document.createElement('div');tipEl.id='bdgTip';tipEl.setAttribute('role','tooltip');document.body.appendChild(tipEl)}
  tipEl.innerHTML=tipHTML(b);tipEl.style.setProperty('--g',getComputedStyle(el).getPropertyValue('--g')||'#fff');tipFor=el;
  const r=el.getBoundingClientRect(),w=tipEl.offsetWidth,h=tipEl.offsetHeight;let x=r.left+r.width/2-w/2;x=Math.max(8,Math.min(innerWidth-w-8,x));let y=r.top-h-10;if(y<8)y=r.bottom+10;
  tipEl.style.left=x+'px';tipEl.style.top=y+'px';tipEl.classList.add('on')}
function hideTip(){if(tipEl)tipEl.classList.remove('on');tipFor=null}
function bind(root,get){ // get(id)->badge
  if(root._bdgB)return;root._bdgB=1;
  const f=(e,show)=>{const el=e.target.closest&&e.target.closest('[data-bdg]');if(!el||!root.contains(el))return;if(show){const b=get(el.dataset.bdg);if(b)showTip(el,b)}else if(tipFor===el)hideTip()};
  root.addEventListener('mouseover',e=>f(e,1));root.addEventListener('mouseout',e=>f(e,0));
  root.addEventListener('focusin',e=>f(e,1));root.addEventListener('focusout',e=>f(e,0));
  root.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-bdg]');if(el){const b=get(el.dataset.bdg);if(b)showTip(el,b)}});
  document.addEventListener('scroll',hideTip,{passive:true,capture:true})}
async function fetchStatus(client,uid){const r=await client.rpc('badges_status',uid?{p_user:uid}:{});if(r.error)throw r.error;return r.data}
css();
window.YeBadges={build,html,bind,fetchStatus,order:ORDER,tiers:T,css,hideTip,setFeatured:async(client,ids)=>{const r=await client.rpc('badges_set_featured',{p_ids:ids});if(r.error)throw r.error;return r.data}};
})();
