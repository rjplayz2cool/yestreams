/* Grail Flip saves. Signed in: the save belongs to the YE Streams account and follows it to any device. Signed out: it stays in this browser.
   Runs before game.js, picks the right save, then starts the game. */
(async()=>{
const me=document.currentScript,GUEST='grailflip1',CFG=window.YE_SUPABASE||{};
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v))}catch{}},del=k=>{try{localStorage.removeItem(k)}catch{}};
const box=document.createElement('div');box.className='gfc';box.setAttribute('role','status');box.innerHTML='<div><p>Loading your save</p></div>';
const show=(h,p,btns)=>new Promise(r=>{box.innerHTML=`<div role="alertdialog" aria-label="${h}"><h2>${h}</h2><p>${p}</p><span>${btns.map((b,i)=>`<button data-i="${i}">${b}</button>`).join('')}</span></div>`;document.body.append(box);box.querySelector('button')?.focus();box.onclick=e=>{const b=e.target.closest('[data-i]');if(b)r(+b.dataset.i)}});
const start=()=>{box.remove();const s=document.createElement('script');s.src=me.dataset.game;document.body.append(s)};
const played=s=>s&&s.ppl&&(s.sales||s.spent),sum=s=>`${(s.sales||0).toLocaleString('en-US')} ${s.sales===1?'sale':'sales'}, $${Math.round(s.cash||0).toLocaleString('en-US')} in cash, ${(s.files||[]).length} files`;
const F=window.FLIP={key:GUEST,user:null,state:'guest',push(){},stop:false};
const slow=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(Error('timeout')),ms))]);
const sb=window.supabase&&CFG.url?window.supabase.createClient(CFG.url,CFG.anonKey):null;
if(sb)F.rpc=(f,a)=>slow(sb.rpc(f,a),12000);
let uid=null;const tm=setTimeout(()=>document.body.append(box),350);
try{if(sb)uid=(await slow(sb.auth.getSession(),8000)).data.session?.user?.id||null;else throw 0}
catch{try{uid=get(`sb-${new URL(CFG.url).hostname.split('.')[0]}-auth-token`)?.user?.id||null}catch{}}
clearTimeout(tm);
if(!uid){start();watch();nudge();return}
const K=F.key=GUEST+':'+uid,M=K+':m';F.user=uid;F.state='saved';
let row,ok=false;
while(!ok){
  try{const r=await slow(sb.from('flip_saves').select('data,rev').eq('user_id',uid).maybeSingle(),12000);if(r.error)throw r.error;row=r.data;ok=true}
  catch{if(get(K)?.ppl){const m=get(M)||{rev:0};put(M,{rev:m.rev,dirty:1});F.state='offline';break}
    await show('Your save didn\'t load','Check your connection and try again. Nothing has been lost.',['Try again']);box.innerHTML='<div><p>Loading your save</p></div>'}
}
const G=get(GUEST);
if(ok){
  const L=get(K),m=get(M);
  if(row){
    let use=L;if(!(L?.ppl&&m&&m.rev===row.rev)){use=row.data;put(K,row.data);put(M,{rev:row.rev,dirty:0})}F.data=use;
    if(played(G)){const c=await show('You have two saves',`Your account has ${sum(use)}. This device has ${sum(G)}. Which one do you want to keep playing?`,['Use my account\'s save','Use this device\'s save']);
      if(c===1){put(GUEST+':old',use);put(K,G);F.data=G;put(M,{rev:row.rev,dirty:1})}else put(GUEST+':old',G);del(GUEST)}
  }else{if(!L?.ppl){if(played(G)){put(K,G);F.data=G;del(GUEST)}else del(K)}put(M,{rev:0,dirty:1})}
}
const ID=Math.random().toString(36).slice(2);let state=null,rev=(get(M)||{rev:0}).rev,busy=false,again=false,timer=0,fails=0,last=0;
/* wait longer after every failure, so a slow server gets room to recover */
const wait=()=>fails?Math.min(600000,45000*2**(fails-1))*(1+Math.random()*.5):90000;
/* only the newest messages go to the account; the whole history stays on this device */
const slim=d=>{const p={};for(const n in d.ppl){const x=d.ppl[n];p[n]=x?.log?.length>8?{...x,log:x.log.slice(-8)}:x}return{...d,ppl:p}};
async function flush(){
  clearTimeout(timer);timer=0;if(!state||F.stop||!sb)return;if(busy){again=true;return}busy=true;last=Date.now();const all=state(),sent={...slim(all),_d:ID};put(K,all);let bad=false;
  try{const r=await slow(sb.rpc('flip_save',{p_data:sent,p_rev:rev,p_v:2}),25000);if(r.error)throw r.error;
    if(r.data.ok){rev=r.data.rev;put(M,{rev,dirty:again||timer?1:0});F.state='saved';fails=0}
    else if(r.data.bad){F.stop=true;await show('That save doesn\'t add up','Your money or files went up faster than the game allows, so it wasn\'t saved. You\'re going back to your last good save.',['OK']);del(K);put(M,{rev:0,dirty:0});location.reload();return}
    else{
      /* our own last save can land without us hearing back; that isn't another device */
      const n=(await slow(sb.from('flip_saves').select('rev,d:data->>_d').eq('user_id',uid).maybeSingle(),12000)).data;
      if(!n||n.d===ID){rev=n?n.rev:0;busy=false;again=false;return flush()}
      F.stop=true;await show('This game is open somewhere else','Your newest save was made in another tab or on another device. Continue here to pick it up from there.',['Play here']);put(M,{rev:0,dirty:0});location.reload();return}}
  catch{F.state='offline';bad=true;fails++}
  busy=false;if(again||bad){again=false;timer=setTimeout(flush,wait())}
}
F.push=f=>{state=f;if(F.stop)return;if(!get(M)?.dirty)put(M,{rev,dirty:1});if(busy)again=true;else if(!timer)timer=setTimeout(flush,wait())};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer&&!fails&&Date.now()-last>30000)flush()});addEventListener('pagehide',()=>{if(timer&&!fails)flush()});addEventListener('online',()=>{if(state)flush()});
/* opening the game claims the save, so the device you just opened wins over one you left running */
F.data=F.data||get(K);if(F.data?.ppl){state=()=>F.data;timer=setTimeout(flush,300)}
/* what the characters say back. Null means the game uses its own lines instead. */
let quiet=0;F.ai=async b=>{if(!sb||Date.now()<quiet)return null;try{const t=(await sb.auth.getSession()).data.session?.access_token;if(!t)return null;
  const r=await slow(fetch(CFG.url+'/functions/v1/flip-chat',{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.anonKey,Authorization:'Bearer '+t},body:JSON.stringify(b)}),12500);
  if(r.status===429)quiet=Date.now()+20000;if(!r.ok)return null;const l=(await r.json()).reply;return Array.isArray(l)&&l.length?l:null}catch{return null}};
/* for ScamHub: a direct line to the database, and "make sure my save is up there before we trade" */
F.sync=async()=>{for(let i=0;i<40;i++){if(F.stop)return false;if(!busy){await flush();if(!busy&&F.state==='offline')return false;if(!busy&&!timer&&F.state==='saved')return true}await new Promise(r=>setTimeout(r,200))}return F.state==='saved'};
start();watch();
/* playing without an account: once there's something to lose, say where the save lives and how to keep it. Closing it hides it for a day. */
function nudge(){
  if(!sb||Date.now()-(get('grailflip:nudge')||0)<864e5)return;const t0=Date.now();
  const iv=setInterval(()=>{const s=get(GUEST);if(F.stop||!s?.ppl||!(s.sales>0||s.spent>0||Date.now()-t0>120000))return;clearInterval(iv);
    const d=document.createElement('div');d.className='gsu';d.setAttribute('role','region');d.setAttribute('aria-label','Keep your save');
    d.innerHTML='<p><b>Your game only saves in this browser</b>Sign up free to keep your progress on any device.</p><a href="../?signup=flipsave">Sign up</a><button type="button" aria-label="Close">×</button>';
    const fit=()=>document.body.style.setProperty('--sg',d.offsetHeight+'px');document.body.append(d);document.body.classList.add('gs1');fit();addEventListener('resize',fit);
    d.querySelector('button').onclick=()=>{put('grailflip:nudge',Date.now());removeEventListener('resize',fit);document.body.classList.remove('gs1');d.remove()}},3000)}
/* signing in or out in another tab switches to that account's save */
function watch(){if(sb)sb.auth.onAuthStateChange((ev,s)=>{const n=s?.user?.id||null;if(ev!=='INITIAL_SESSION'&&ev!=='TOKEN_REFRESHED'&&n!==uid){F.stop=true;setTimeout(()=>location.reload(),50)}})}
})();
