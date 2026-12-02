/* YE Streams redesign skin: scroll reveal + small motion helpers (preview). */
(()=>{
  /* calendar: show at most 4 events per day, "+N more" for the rest (tap the day to see all) */
  const cap=day=>{if(day.__cap)return;const ev=[...day.querySelectorAll('.calendarEvent')];if(ev.length<=4){day.__cap=1;return}
    day.__cap=1;ev.slice(4).forEach(e=>e.style.display='none');const m=document.createElement('div');m.className='calendarMore';m.textContent='+'+(ev.length-4)+' more';(day.querySelector('.calendarEventsMove')||day).appendChild(m)};
  new MutationObserver(()=>document.querySelectorAll('.calendarDay:not(.outside)').forEach(cap)).observe(document.body,{childList:true,subtree:true});
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(reduce)return;
  const io=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;const el=e.target;io.unobserve(el);
    el.style.transitionDelay=Math.min(+el.dataset.skI||0,8)*35+'ms';el.classList.remove('sk-pre');el.classList.add('sk-in')}},{rootMargin:'0px 0px -6% 0px',threshold:.02});
  let n=0;
  const watch=el=>{if(el.__sk)return;el.__sk=1;const r=el.getBoundingClientRect();
    if(r.top<innerHeight&&r.bottom>0&&n++<14){el.dataset.skI=n;el.classList.add('sk-pre');requestAnimationFrame(()=>io.observe(el));return}
    el.classList.add('sk-pre');io.observe(el)};
  const scan=root=>root.querySelectorAll&&root.querySelectorAll('.row:not([data-sk]),.calendarDay.hasEv').forEach(el=>{el.dataset.sk=1;watch(el)});
  const mo=new MutationObserver(m=>{for(const r of m)for(const a of r.addedNodes)if(a.nodeType===1){if(a.matches&&a.matches('.row'))watch(a);else scan(a)}});
  mo.observe(document.body,{childList:true,subtree:true});
  addEventListener('load',()=>{n=0;scan(document)});
})();
/* pointer spotlight on cards */
(()=>{let raf=0,t=null,px=0,py=0;
  addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;t=e.target.closest&&e.target.closest('.row,.calendarDay');if(!t||raf)return;raf=requestAnimationFrame(()=>{raf=0;const r=t.getBoundingClientRect();t.style.setProperty('--mx',(px-r.left)+'px');t.style.setProperty('--my',(py-r.top)+'px')})},{passive:true});
})();
