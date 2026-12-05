/* stagger list rows as they render; cap delay so long lists don't lag */
(()=>{const SEL='.row,.rlCard,.pfRow,.bcRow,.tcRow';
 const tag=root=>{const els=root.matches&&root.matches(SEL)?[root]:[...(root.querySelectorAll?root.querySelectorAll(SEL):[])];
  els.forEach(el=>{if(el.classList.contains('mv'))return;const sib=el.parentElement?[...el.parentElement.children].indexOf(el):0;el.style.setProperty('--mi',Math.min(sib,14));el.classList.add('mv');setTimeout(()=>el.classList.remove('mv'),1400)})};
 const mo=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1)tag(n)});
 const start=()=>{mo.observe(document.body,{childList:true,subtree:true})};
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start()})();
