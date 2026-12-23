/* Calendar: month grid of cover tiles beside the selected day's events. Tap an event to read more about it.
   Event data comes from CalCore in index.html (annual events, tour dates, stream milestones, produced songs). */
(()=>{
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const KINDS={release:'Release',live:'Live',leak:'Leak or file',fashion:'Fashion',family:'Family',milestone:'Stream milestone',news:'News'};
const kindOf=e=>e.target?'milestone':e.bd?'family':/\b(Leak|Leaked|Snippet|Snippets|Demo|OG File|Files?)\b/i.test(e.title)?'leak':/\b(Tour|Live|Performs?|Performance|Headlines?|Festival|Concert|Listening|Sunday Service|Show|Opens?)\b/i.test(e.title)?'live':/\b(Release|Releases|Released|Drops?|Album|Single|Peaks|Certified|Debuts?)\b/i.test(e.title)?'release':/\b(Yeezy|Adidas|Gap|Collection|Season|Sneaker|Balenciaga)\b/i.test(e.title)?'fashion':'news';
const trackerQ=e=>{const t=String(e.title||'');const m=t.match(/["\u201c]([^"\u201d]+)["\u201d]/);let q=m?m[1]:t.replace(/\b(Leaks?|Leaked|Snippets?|Previewed|Demo|OG File|Files?|Created)\b/gi,'');return q.replace(/\s+V\d+.*$/i,'').replace(/\s+/g,' ').trim()};
const st=document.createElement('style');st.textContent=`
.calendarScreen{--clR:18px;--clC:#ffffff14;max-width:1240px}
.cl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(28px,4vw,56px);align-items:start}
.clL{position:sticky;top:84px}
.clH{display:flex;align-items:end;justify-content:space-between;gap:16px;margin-bottom:16px}
.clH h1,.clR h2,.clS h2{font-family:'Big Shoulders Display',Impact,sans-serif;font-weight:900;line-height:.92;letter-spacing:0;margin:0;text-wrap:balance}
.clH h1{font-size:clamp(42px,6vw,72px);min-width:0}
.clNav{display:flex;gap:8px;flex:none}
.clNav button{min-width:46px;height:46px;border:0;border-radius:99px;background:var(--clC);color:#fff;font:700 15px 'Hanken Grotesk',system-ui,sans-serif;padding:0;display:grid;place-items:center;cursor:pointer;transition:transform .2s var(--mv-ease,ease),background .2s;-webkit-tap-highlight-color:transparent}
.clNav #calToday{padding:0 16px}.clNav [hidden]{display:none}.clNav svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.clG{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.clG>span{text-align:center;font-size:14px;color:#ffffffa8;padding:4px 0}
.clG button{aspect-ratio:1;min-width:0;border:0;padding:0;border-radius:11px;background:var(--clC);color:#fff;font:600 16px 'Hanken Grotesk',system-ui,sans-serif;position:relative;overflow:hidden;cursor:pointer;transition:transform .2s var(--mv-ease,ease);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.clG button img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.42}
.clG button em{position:relative;font-style:normal;text-shadow:0 1px 5px #000a}
.clG .none{background:none;color:#ffffffa8}
.clG .now{box-shadow:inset 0 0 0 3px var(--accent2)}.clG .now img{z-index:-1}
.clG button[aria-pressed=true]{background:var(--accent2);color:#0a0a0a}.clG button[aria-pressed=true] img{opacity:0}.clG button[aria-pressed=true] em{text-shadow:none}
.clG button:active,.clNav button:active,.clE:active{transform:scale(.94)}.clE:active{transform:scale(.985)}
.clG button:focus-visible,.clNav button:focus-visible,.clE:focus-visible,.clS button:focus-visible{outline:3px solid #fff;outline-offset:2px}
@media(hover:hover){.clG button:hover img{opacity:.7}.clG button[aria-pressed=true]:hover img{opacity:0}.clNav button:hover,.clE:hover{background:#ffffff26}}
.clR h2{font-size:clamp(28px,3.4vw,42px);margin:12px 0 18px}
.clR h3{font:800 17px 'Hanken Grotesk',system-ui,sans-serif;margin:18px 0 0}
.clD{display:grid;gap:10px}
.clE{display:flex;gap:14px;align-items:center;width:100%;text-align:left;border:0;border-radius:var(--clR);background:var(--clC);color:#fff;font:400 16px/1.35 'Hanken Grotesk',system-ui,sans-serif;padding:12px;cursor:pointer;transition:background .2s,transform .2s;-webkit-tap-highlight-color:transparent}
.clE .im{width:72px;height:72px;flex:none;border-radius:10px;background:#ffffff1c;overflow:hidden}.clE .im img{width:100%;height:100%;object-fit:cover;display:block}
.clE b{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;line-height:1.25;overflow-wrap:anywhere}.clE small{display:block;font-size:14px;color:#ffffffa8;margin-top:3px}
.clE.hit{box-shadow:inset 0 0 0 2px var(--accent2)}
@keyframes clUp{from{opacity:0;transform:translateY(12px)}}
@keyframes clMo{from{opacity:0;transform:translateX(var(--mx,0))}}
.clD>*{animation:clUp .34s var(--mv-ease,ease) backwards;animation-delay:calc(min(var(--i,0),8)*28ms)}
.clG.mv{animation:clMo .3s var(--mv-ease,ease)}
.clS{margin:auto;border:0;padding:0;color:#fff;background:#17171b;border-radius:26px;width:min(560px,calc(100vw - 32px));max-height:min(88dvh,860px);overflow:auto;overscroll-behavior:contain;box-shadow:0 30px 90px #000c}
.clS::backdrop{background:#000a}.clS[open]{animation:clUp .32s var(--mv-ease,ease)}
.clSi{padding:22px;display:grid;gap:16px}.clSi>img{width:100%;max-height:46dvh;object-fit:cover;border-radius:16px;background:#ffffff12}
.clS h2{font-size:clamp(30px,6vw,42px);overflow-wrap:anywhere}.clS p{margin:0;color:#ffffffc4}
.clF{display:flex;gap:10px;flex-wrap:wrap}.clF button{min-height:46px;border:0;border-radius:99px;padding:0 18px;background:#ffffff1f;color:#fff;font:700 15px 'Hanken Grotesk',system-ui,sans-serif;cursor:pointer}.clF button.main{background:var(--accent2);color:#0a0a0a}
@media(max-width:860px){#calendarScreen{padding-top:26px}.clNav{gap:6px}.clNav #calToday{padding:0 13px}.cl{grid-template-columns:minmax(0,1fr);gap:26px}.clL{position:static}
 .clS{width:100%;max-width:none;margin:auto 0 0;border-radius:26px 26px 0 0}.clSi{padding:20px 20px calc(24px + env(safe-area-inset-bottom))}}
@media(prefers-reduced-motion:reduce){.clD>*,.clG.mv,.clS[open]{animation:none}}
`;document.head.appendChild(st);

const C=()=>window.CalCore,pad=n=>String(n).padStart(2,'0'),keyOf=(y,m,d)=>`${y}-${pad(m)}-${pad(d)}`;
const shortN=n=>n>=1e9?(n/1e9)+'B':n>=1e6?(n/1e6)+'M':Number(n).toLocaleString('en-US');
const POS={'Ye Returns to X, 2024 Hat':'50% 100%','Ye Wins "Best Live Performer" At BET Hip Hop Awards':'50% 15%'};
const img=(e,lazy)=>`<img ${lazy?'loading="lazy" ':''}decoding="async" referrerpolicy="no-referrer" alt="" src="${esc(e.cover)}"${POS[e.title]?` style="object-position:${POS[e.title]}"`:''} onerror="this.remove()">`;
const sub=e=>{if(!e.fixed)return shortN(e.target)+' streams, '+(e.achieved?'reached':'projected');if(e.bd||e.ry==null)return e.subtitle||'';const n=e.yr-e.ry;return n>0?`${n} year${n===1?'':'s'} ago`:n<0?`In ${e.ry}`:/^Ye Live In/.test(e.title)?'Live show':'This year'};
let y=0,m=0,d=0,shown='',items=[];
const evs=(yy,mm,dd)=>C().year(yy)[keyOf(yy,mm,dd)]||[];
const face=a=>a.find(e=>e.fixed&&!e.prod&&e.cover)||a.find(e=>e.cover);

function grid(dir){
  const t=C().today(),n=new Date(y,m,0).getDate(),g=$('clGrid');shown=y+'-'+m;
  $('calMonth').textContent=`${MON[m-1]} ${y}`;
  let h='SMTWTFS'.split('').map(x=>`<span aria-hidden="true">${x}</span>`).join('')+'<i></i>'.repeat(new Date(y,m-1,1).getDay());
  for(let i=1;i<=n;i++){const a=evs(y,m,i),f=face(a),now=t.year===y&&t.month===m&&t.day===i;
    h+=`<button type="button" data-d="${i}" aria-pressed="${i===d}" class="${a.length?'':'none'}${now?' now':''}" aria-label="${MON[m-1]} ${i}, ${a.length} event${a.length===1?'':'s'}${now?', today':''}">${f?img(f):''}<em>${i}</em></button>`}
  g.innerHTML=h;
  if(dir){g.classList.remove('mv');g.style.setProperty('--mx',dir*28+'px');void g.offsetWidth;g.classList.add('mv')}
}
function day(){
  const t=C().today();$('calToday').hidden=t.year===y&&t.month===m&&t.day===d;
  $('calDayT').textContent=new Date(y,m-1,d).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
  const a=evs(y,m,d),G=[['',a.filter(e=>e.fixed&&!e.prod)],['Reached this day',a.filter(e=>e.achieved)],['Projected to land this day',a.filter(e=>e.target&&!e.achieved)],['Songs Ye produced',a.filter(e=>e.fixed&&e.prod)]];
  items=[];let i=0,h='';
  for(const[t,l]of G){if(!l.length)continue;if(t)h+=`<h3 style="--i:${i}">${t}</h3>`;
    for(const e of l){h+=`<button type="button" class="clE${e.achieved?' hit':''}" data-e="${items.length}" style="--i:${i++}"><span class="im">${e.cover?img(e,i>6):''}</span><span><b>${esc(e.title)}</b><small>${esc(sub(e))}</small></span></button>`;items.push(e)}}
  $('calDayL').innerHTML=h||'<p class="muted">Nothing logged on this day yet.</p>';
}
function pick(n){d=n;$('clGrid').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.d===n));day()}
function to(yy,mm,dd,dir){y=yy;m=mm;d=dd;grid(dir);day()}
function move(n){const x=new Date(y,m-1+n,1),t=C().today(),Y=x.getFullYear(),M=x.getMonth()+1;to(Y,M,Y===t.year&&M===t.month?t.day:1,n)}
function render(quiet){if(!C()||!$('clGrid'))return;if(quiet===true&&y){const n=evs(y,m,d).length;if(n===items.length)return}if(!y){const t=C().today();y=t.year;m=t.month;d=t.day}grid();day()}

function findAlbum(title){if(!window.ALBUMS_META)return null;const t=title.toLowerCase();return ALBUMS_META.filter(a=>a.name.length>3).sort((x,y)=>y.name.length-x.name.length).find(a=>t.includes(a.name.toLowerCase().replace(/\s*\[v\d\]/,'')))||null}
let S;
function detail(e){
  if(!S){S=document.createElement('dialog');S.className='clS';document.body.appendChild(S);S.addEventListener('click',x=>{if(x.target===S)S.close()})}
  const k=kindOf(e),yr=e.ry||e.by||null,al=findAlbum(e.title),q=k==='leak'?trackerQ(e):'';
  const on=new Date(y,m-1,d).toLocaleDateString('en-US',{month:'long',day:'numeric'})+', '+(e.target?y:yr||y);
  S.setAttribute('aria-label',e.title);
  S.innerHTML=`<div class="clSi">${e.cover?img({...e,cover:String(e.cover).replace('ab67616d00001e02','ab67616d0000b273')}):''}<h2>${esc(e.title)}</h2><p>${esc(on)}<br>${esc(KINDS[k])}${sub(e)?', '+esc(e.target?sub(e):sub(e).charAt(0).toLowerCase()+sub(e).slice(1)):''}</p><div class="clF">${q?'<button type="button" class="main" data-a="tracker">View In YeTracker</button>':''}${yr&&window.Eras?`<button type="button" data-a="era">See ${yr} in Eras</button>`:''}${al?`<button type="button" data-a="album">View ${esc(al.name)}</button>`:''}${e.target?'<button type="button" data-a="streams">Go to Streams</button>':''}<button type="button" data-a="x">Close</button></div></div>`;
  S.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const a=b.dataset.a;S.close();
    if(a==='era'){go('eras');setTimeout(()=>{try{Eras.open(yr)}catch{}},120)}
    else if(a==='album'){go('albums');setTimeout(()=>{try{Albums.open(al.id)}catch{}},120)}
    else if(a==='tracker'){try{window.yeTrackerSearch&&yeTrackerSearch(q)}catch{}go('tracker')}
    else if(a==='streams')go('streams')});
  S.showModal();S.scrollTop=0;
}
$('clGrid').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pick(+b.dataset.d)});
$('clGrid').addEventListener('keydown',e=>{const n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!n)return;e.preventDefault();const x=new Date(y,m-1,d+n),M=x.getMonth()+1;if(M===m)pick(x.getDate());else to(x.getFullYear(),M,x.getDate(),Math.sign(n));$('clGrid').querySelector(`[data-d="${d}"]`)?.focus()});
$('calDayL').addEventListener('click',e=>{const b=e.target.closest('.clE');if(b)detail(items[+b.dataset.e])});
$('calPrev').onclick=()=>move(-1);$('calNext').onclick=()=>move(1);
$('calToday').onclick=()=>{const t=C().today(),a=t.year*12+t.month,b=y*12+m;a===b?pick(t.day):to(t.year,t.month,t.day,a>b?1:-1)};
/* swipe the month on phones */
{let x0=null,y0=0;const g=$('clGrid');g.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});g.addEventListener('touchend',e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*2)move(dx<0?1:-1)},{passive:true})}
window.renderMilestoneCalendar=render;
window.CalendarDay={open:k=>{const[a,b,c]=k.split('-').map(Number);y=a;m=b;d=c;go('calendar');render()},close:()=>S&&S.close(),kindOf,trackerQ};
if(!$('pg-calendar').hidden)render();
})();
