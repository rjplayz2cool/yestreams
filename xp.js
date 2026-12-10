/* YE Streams XP + levels. Shared by the main site and the game pages.
   Server does all the maths (xp_game / xp_status / arcade rewards); this file only shows it. */
(()=>{
'use strict';
if(window.yeXP)return;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const num=n=>Number(n||0).toLocaleString();
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RC={Common:'#8d8d98',Uncommon:'#2fb36d',Rare:'#2f55d4',Epic:'#a855f7',Legendary:'#ffc61a',Mythic:'#ffd86b'};
let cli=null,own=null,last=null,showing=false,queue=[];

const css=document.createElement('style');css.textContent=`
.xpCard{display:inline-flex;align-items:center;gap:9px;padding:4px 14px 4px 4px;border-radius:99px;border:1px solid #ffffff2a;background:#0d0c12dd;backdrop-filter:blur(8px);margin:6px 0 10px;color:#fff;position:relative;cursor:pointer;z-index:5;max-width:100%;box-shadow:0 6px 22px #0006;transition:border-color .2s,transform .2s;font-family:'Hanken Grotesk',system-ui,sans-serif}
.xpCard:hover{border-color:#b6ff3988;transform:translateY(-1px)}
.xpCard.corner{position:absolute;top:8px;right:20px;margin:0}
.xpWrapR{display:flex;justify-content:flex-end}
.xpLv{flex:0 0 auto;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(#b6ff39 calc(var(--xpp,0)*1%),#ffffff24 0);position:relative}
.xpLv:after{content:"";position:absolute;inset:3px;border-radius:50%;background:#0d0c12}
.xpLv b{position:relative;z-index:1;font:900 14px/1 'Hanken Grotesk',system-ui,sans-serif;letter-spacing:-.04em}
.xpLv small{display:none}
.xpMid{min-width:92px}
.xpRow{display:flex;justify-content:space-between;gap:10px;font:800 11px 'Hanken Grotesk',system-ui,sans-serif;line-height:1}
.xpRow span{color:#a8a3b3;font-weight:600}
.xpBar{height:5px;border-radius:99px;background:#ffffff22;overflow:hidden;margin:5px 0 0}
.xpBar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#8b5cf6,#b6ff39);transition:width .9s cubic-bezier(.2,.8,.2,1)}
.xpNext{position:absolute;right:0;top:calc(100% + 8px);width:230px;padding:11px 14px;border-radius:14px;background:#0d0c12f4;border:1px solid #ffffff2a;font:600 12px/1.45 'Hanken Grotesk',system-ui,sans-serif;color:#a8a3b3;opacity:0;transform:translateY(-6px);pointer-events:none;transition:opacity .2s,transform .2s;box-shadow:0 14px 40px #000a}
.xpNext b{color:#fff}
.xpCard:hover .xpNext,.xpCard.open .xpNext{opacity:1;transform:none}
.xpCard.pulse{animation:xpPulse .9s}
@keyframes xpPulse{0%,100%{box-shadow:0 6px 22px #0006}40%{box-shadow:0 0 0 3px #b6ff3999,0 0 26px #b6ff3966}}
.xpMini{display:inline-flex;align-items:center;gap:7px;padding:5px 12px 5px 6px;border-radius:99px;border:1px solid #ffffff2a;background:#ffffff10;font:800 12px 'Hanken Grotesk',system-ui,sans-serif;color:#fff;cursor:pointer}
.xpMini i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#8b5cf6,#b6ff39);color:#000;font-style:normal;font-weight:900;font-size:11px}
.xpToast{position:fixed;right:18px;top:78px;z-index:99998;padding:12px 18px;border-radius:16px;background:#0d0c12ee;border:1px solid #b6ff3977;color:#fff;font:800 15px 'Hanken Grotesk',system-ui,sans-serif;box-shadow:0 14px 40px #000a,0 0 30px #b6ff3933;transform:translateX(130%);transition:transform .45s cubic-bezier(.2,1.2,.3,1);display:flex;gap:10px;align-items:center;pointer-events:none}
.xpToast.on{transform:none}
.xpToast em{font-style:normal;color:#b6ff39;font-size:19px}
.xpToast small{display:block;font:600 11px 'Hanken Grotesk',system-ui,sans-serif;color:#a8a3b3}
.xpOv{position:fixed;inset:0;z-index:99999;background:#050408e8;display:grid;place-items:center;padding:20px;opacity:0;transition:opacity .35s;backdrop-filter:blur(6px);overflow:auto}
.xpOv.on{opacity:1}
.xpBox{width:min(440px,100%);border-radius:28px;border:1px solid #ffffff2a;background:radial-gradient(120% 80% at 50% 0,#8b5cf633,#0f0d16 60%);padding:30px 24px 24px;text-align:center;color:#fff;transform:scale(.8) translateY(30px);transition:transform .55s cubic-bezier(.2,1.3,.3,1);position:relative;overflow:hidden;font-family:'Hanken Grotesk',system-ui,sans-serif}
.xpOv.on .xpBox{transform:none}
.xpBox h2{font:800 12px 'JetBrains Mono',monospace;letter-spacing:.3em;color:#b6ff39;text-transform:uppercase}
.xpBig{font:900 120px/1 'Hanken Grotesk',system-ui,sans-serif;letter-spacing:-.07em;background:linear-gradient(180deg,#fff,#b6ff39);-webkit-background-clip:text;background-clip:text;color:transparent;margin:6px 0 2px;filter:drop-shadow(0 0 30px #b6ff3955)}
.xpBig.pop{animation:xpPop .6s cubic-bezier(.2,1.5,.3,1)}
@keyframes xpPop{0%{transform:scale(.5);opacity:0}100%{transform:none;opacity:1}}
.xpSub{color:#b9b4c6;font-weight:600;font-size:14px}
.xpRew{display:grid;gap:9px;margin:20px 0 6px;text-align:left}
.xpR{display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:16px;background:#ffffff0f;border:1px solid #ffffff1c;opacity:0;transform:translateX(-24px);animation:xpIn .5s cubic-bezier(.2,1,.3,1) forwards}
@keyframes xpIn{to{opacity:1;transform:none}}
.xpR .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:21px;background:#ffffff14;flex:0 0 auto;overflow:hidden}
.xpR .ic img{width:100%;height:100%;object-fit:cover}
.xpR b{display:block;font-size:15px}.xpR small{color:#a8a3b3;font-size:12px;font-weight:600}
.xpBtn{margin-top:18px;width:100%;border:0;border-radius:16px;padding:15px;font:900 16px 'Hanken Grotesk',system-ui,sans-serif;color:#000;background:linear-gradient(135deg,#8b5cf6,#b6ff39);cursor:pointer;transition:transform .2s}
.xpBtn:hover{transform:translateY(-2px)}
.xpCv{position:fixed;inset:0;pointer-events:none;z-index:100000}
@media(prefers-reduced-motion:reduce){.xpCard.pulse{animation:none}.xpBar i,.xpBox,.xpToast{transition:none}.xpR{animation:none;opacity:1;transform:none}.xpBig.pop{animation:none}}
`;
document.head.appendChild(css);

function client(){
 if(cli)return cli;
 if(window.supa)return cli=window.supa;
 if(own)return own;
 const cfg=window.YE_SUPABASE;
 if(window.supabase&&cfg&&cfg.url&&!String(cfg.url).includes('YOUR_'))own=window.supabase.createClient(cfg.url,cfg.anonKey);
 return own;
}
function loadLib(){
 return new Promise(res=>{
  if(client())return res(client());
  const need=[];
  if(!window.supabase)need.push('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
  if(!window.YE_SUPABASE)need.push(location.pathname.replace(/[^/]*$/,'').replace(/(\/(draw|guess|lyrics|krillion|snake|arcade))+\/$/,'/')+'supabase-config.js');
  let n=need.length;if(!n)return res(client());
  need.forEach(src=>{const s=document.createElement('script');s.src=src;s.onload=s.onerror=()=>{if(--n===0)res(client())};document.head.appendChild(s)})
 });
}
async function signedIn(){const c=await loadLib();if(!c)return null;try{const {data}=await c.auth.getSession();return data.session?c:null}catch(e){return null}}

/* ---------- confetti ---------- */
function confetti(){
 if(reduce)return;
 const cv=document.createElement('canvas');cv.className='xpCv';cv.width=innerWidth;cv.height=innerHeight;document.body.appendChild(cv);
 const x=cv.getContext('2d'),cols=['#b6ff39','#8b5cf6','#ffd86b','#ffffff','#ff5a1f'];
 const ps=Array.from({length:130},()=>({x:innerWidth/2,y:innerHeight*.42,vx:(Math.random()-.5)*16,vy:-Math.random()*15-4,s:5+Math.random()*7,c:cols[Math.random()*5|0],r:Math.random()*6,vr:(Math.random()-.5)*.4}));
 let t=0;(function f(){x.clearRect(0,0,cv.width,cv.height);t++;for(const p of ps){p.vy+=.38;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.r+=p.vr;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);x.restore()}
  if(t<150)requestAnimationFrame(f);else cv.remove()})();
}

/* ---------- XP cards ---------- */
const cards=new Set();
function paintCard(el,s,animate){
 if(!el.firstChild){
  el.className=(el.className+' xpCard'+(el.dataset.xpPos==='corner'?' corner':'')).trim();
  el.innerHTML='<div class="xpLv"><b>1</b></div><div class="xpMid"><div class="xpRow"><b class="xpT">Lv 1</b><span class="xpN">0/100</span></div><div class="xpBar"><i></i></div></div><div class="xpNext"></div>';
  el.addEventListener('click',()=>el.classList.toggle('open'));
 }
 const pct=Math.max(0,Math.min(100,s.into/s.need*100));
 const lv=el.querySelector('.xpLv');lv.querySelector('b').textContent=s.level;lv.style.setProperty('--xpp',pct);
 el.querySelector('.xpT').textContent='Lv '+s.level;el.querySelector('.xpN').textContent=num(s.into)+'/'+num(s.need);
 const bar=el.querySelector('.xpBar i');requestAnimationFrame(()=>requestAnimationFrame(()=>{bar.style.width=pct+'%'}));
 const n=s.next||{},bits=['<b>'+num(n.yzymny)+' YZYMNY</b>'];if(n.pack)bits.push('<b>'+n.pack+' Pack</b>');if(n.fantasy)bits.push('<b>Fantasy Pack</b>');if(n.song)bits.push('<b>'+n.song+' song</b>');
 el.querySelector('.xpNext').innerHTML=s.level>=100?'Max level reached':'<b>Level '+(s.level+1)+'</b> rewards: '+bits.join(' · ')+'<br>'+num(s.need-s.into)+' XP to go';
 if(animate){el.classList.remove('pulse');void el.offsetWidth;el.classList.add('pulse')}
}
function mount(el){if(!el)return;if(el.dataset.xpPos==='corner'){const p=el.parentElement;if(p&&getComputedStyle(p).position==='static')p.style.position='relative';}cards.add(el);if(last)paintCard(el,last,false);else refresh(true)}
function paintAll(s,animate){last=s;cards.forEach(el=>{if(el.isConnected)paintCard(el,s,animate);else cards.delete(el)});
 document.querySelectorAll('[data-xp-lv]').forEach(e=>{e.textContent='Lv '+s.level})}

/* ---------- toast + level-up ---------- */
let toastEl,toastT;
function toast(n,label){
 if(!toastEl){toastEl=document.createElement('div');toastEl.className='xpToast';document.body.appendChild(toastEl)}
 toastEl.innerHTML='<em>+'+num(n)+'</em><span>XP'+(label?'<small>'+esc(label)+'</small>':'')+'</span>';
 toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),2600);
}
function levelUp(notes){
 if(!notes||!notes.length)return;
 queue.push(notes);if(showing)return;showing=true;
 const all=queue.flat();queue=[];
 const from=all[0].level-1,to=all[all.length-1].level;
 let y=0;const packs=[],songs=[];let fan=0;
 all.forEach(n=>{y+=Number(n.yzymny)||0;if(n.pack)packs.push(n.pack);if(n.fantasy)fan++;if(n.song)songs.push(n.song)});
 const rows=[];
 rows.push(['💰','+'+num(y)+' YZYMNY','Added to your balance']);
 packs.forEach(p=>rows.push(['📦',p+' Pack','Open it in Daily Roll → Shop → Your Packs']));
 for(let i=0;i<fan;i++)rows.push(['🃏','Fantasy Pack','Pick your songs in Your Packs']);
 songs.forEach(s=>rows.push([s.cover?'<img src="'+esc(String(s.cover).startsWith('http')?s.cover:(location.pathname.replace(/(\/(draw|guess|lyrics|krillion|snake|arcade))+\/?[^/]*$/,'/')+s.cover))+'" alt="" onerror="this.remove()">':'🎵',s.title,s.rarity+' song added to your collection']));
 const ov=document.createElement('div');ov.className='xpOv';
 ov.innerHTML='<div class="xpBox"><h2>Level up</h2><div class="xpBig">'+from+'</div><div class="xpSub">'+(all.length>1?'You jumped '+all.length+' levels':'Keep playing to reach Level '+(to+1))+'</div><div class="xpRew">'+rows.map((r,i)=>'<div class="xpR" style="animation-delay:'+(.9+i*.14)+'s"><span class="ic">'+r[0]+'</span><span><b>'+esc(r[1])+'</b><small>'+esc(r[2])+'</small></span></div>').join('')+'</div><button class="xpBtn" type="button">Nice</button></div>';
 document.body.appendChild(ov);requestAnimationFrame(()=>ov.classList.add('on'));
 const big=ov.querySelector('.xpBig');
 setTimeout(()=>{big.textContent=to;big.classList.remove('pop');void big.offsetWidth;big.classList.add('pop');confetti()},reduce?0:500);
 const close=async()=>{ov.classList.remove('on');setTimeout(()=>{ov.remove();showing=false;if(queue.length){const q=queue.flat();queue=[];levelUp(q)}},350);
  const c=client();if(c)try{await c.rpc('xp_ack')}catch(e){}};
 ov.querySelector('.xpBtn').onclick=close;
}

let busy=false;
async function refresh(quiet){
 if(busy)return last;busy=true;
 try{
  const c=await signedIn();if(!c)return null;
  const {data,error}=await c.rpc('xp_status');if(error||!data)return null;
  const gained=last&&data.xp>last.xp?data.xp-last.xp:0;
  paintAll(data,!!gained);
  if(gained&&!quiet)toast(gained);
  if(data.pending&&data.pending.length)levelUp(data.pending);
  return data;
 }catch(e){return null}finally{busy=false}
}
async function award(game,key,score){
 const c=await signedIn();if(!c)return null;
 try{
  const {data,error}=await c.rpc('xp_game',{p_game:game,p_key:key,p_score:Math.round(score||0)});
  if(error||!data)return null;
  if(data.xp>0)toast(data.xp,'Daily game complete');
  const s=(await c.rpc('xp_status')).data;
  if(s){paintAll(s,true);if(s.pending&&s.pending.length)setTimeout(()=>levelUp(s.pending),1800)}
  return data;
 }catch(e){return null}
}
/* main-site arcade runs report their XP in the reward response */
let gSum=0,gT;
function gained(n){if(!(n>0))return;gSum+=n;clearTimeout(gT);gT=setTimeout(()=>{toast(gSum,'Arcade run');gSum=0;refresh(true)},2200)}

window.yeXP={mount,refresh,award,gained,toast,levelUp,client};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cards.size)refresh(true)});
loadLib().then(c=>{if(!c)return;try{c.auth.onAuthStateChange((ev)=>{if(ev==='SIGNED_IN'||ev==='INITIAL_SESSION'){setTimeout(()=>refresh(true),400)}})}catch(e){}});
})();
