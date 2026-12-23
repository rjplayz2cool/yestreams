/* stagger list rows as they render; cap delay so long lists don't lag */
(()=>{const SEL='.row,.rlCard,.pfRow,.bcRow,.tcRow';
 const tag=root=>{const els=root.matches&&root.matches(SEL)?[root]:[...(root.querySelectorAll?root.querySelectorAll(SEL):[])];
  els.forEach(el=>{if(el.classList.contains('mv'))return;let sib=0;for(let p=el.previousElementSibling;p&&sib<14;p=p.previousElementSibling)sib++;el.style.setProperty('--mi',sib);el.classList.add('mv');setTimeout(()=>el.classList.remove('mv'),700)})};
 const mo=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)tag(n)});
 const start=()=>{mo.observe(document.body,{childList:true,subtree:true})};
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start()})();

/* Collection album open/close: animated height + staggered tracks */
window.rlToggle=alb=>{
  if(alb._anim){alb._anim.cancel&&alb._anim.cancel()}
  const body=alb.querySelector('.rlAlbB'),opening=!alb.classList.contains('open');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(opening){alb.classList.add('open');if(reduce)return;
    const h=body.scrollHeight;
    alb._anim=body.animate([{height:'0px',opacity:0,paddingTop:'0px',paddingBottom:'0px'},{height:h+'px',opacity:1}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)'});
    alb._anim.onfinish=()=>{alb._anim=null};
    body.querySelectorAll('.rlT').forEach((t,i)=>t.animate([{opacity:0,transform:'translateY(14px) scale(.97)'},{opacity:1,transform:'none'}],{duration:520,delay:Math.min(i,16)*24+60,easing:'cubic-bezier(.34,1.56,.64,1)',fill:'backwards'}));
  }else{
    if(reduce){alb.classList.remove('open');return}
    const h=body.offsetHeight;
    alb._anim=body.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0,paddingTop:'0px',paddingBottom:'0px'}],{duration:340,easing:'cubic-bezier(.4,0,.2,1)'});
    alb._anim.onfinish=()=>{alb.classList.remove('open');alb._anim=null};
  }};

/* Confetti for Legendary or better pulls */
(()=>{const GOLD={Legendary:['#ffc61a','#fff3b0','#ff9d00','#ffffff'],Mythic:['#ffd86b','#ffffff','#ff7ad9','#7ad7ff','#ffc61a'],Unreleased:['#ff5a1f','#ffd86b','#ffffff','#ff2e63'],EBK:['#ff1f3d','#ffffff','#ffd86b','#ff5a1f']};
 const N={Legendary:150,Mythic:220,Unreleased:300,EBK:420};
 let cv,cx,P=[],raf=0,D=1;
 function ensure(){if(cv)return;cv=document.createElement('canvas');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:9999;pointer-events:none';document.body.appendChild(cv);cx=cv.getContext('2d');D=Math.min(devicePixelRatio||1,2);const sz=()=>{cv.width=innerWidth*D;cv.height=innerHeight*D};sz();addEventListener('resize',sz)}
 function tick(){cx.clearRect(0,0,cv.width,cv.height);P=P.filter(p=>p.l>0&&p.y<cv.height+40);
  for(const p of P){p.x+=p.vx;p.y+=p.vy;p.vy+=.22*D;p.vx*=.991;p.rot+=p.vr;p.l-=.0058;cx.save();cx.globalAlpha=Math.max(0,Math.min(1,p.l*1.6));cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillStyle=p.c;
   if(p.s)cx.fillRect(-p.w/2,-p.h/2,p.w,p.h);else{cx.beginPath();cx.arc(0,0,p.w/2,0,7);cx.fill()}cx.restore()}
  raf=P.length?requestAnimationFrame(tick):0;if(!raf)cx.clearRect(0,0,cv.width,cv.height)}
 window.rlConfetti=rarity=>{const cols=GOLD[rarity];if(!cols||matchMedia('(prefers-reduced-motion:reduce)').matches)return;ensure();
  const n=N[rarity],W=cv.width,H=cv.height;
  const add=(x,y,ang,spread,spd)=>{for(let i=0;i<n/2;i++){const a=ang+(Math.random()-.5)*spread,s=(.55+Math.random()*.75)*spd*D;P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,w:(5+Math.random()*7)*D,h:(8+Math.random()*10)*D,c:cols[i%cols.length],s:Math.random()<.7,rot:Math.random()*6,vr:(Math.random()-.5)*.35,l:1})}};
  add(W*.12,H*.85,-Math.PI/3,.9,Math.min(26,H/D/32));add(W*.88,H*.85,-Math.PI*2/3,.9,Math.min(26,H/D/32));
  setTimeout(()=>{add(W*.5,H*.38,-Math.PI/2,Math.PI*2,13)},260);
  if(!raf)raf=requestAnimationFrame(tick)}})();
