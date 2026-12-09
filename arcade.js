/* Shared interaction layer for Ye Arcade pages */
(function(){
  var g=document.createElement('div');g.className='grain';document.body.appendChild(g);
  var w=document.createElement('div');w.className='wipe';document.body.appendChild(w);
  window.arcadeWipe=function(mid){w.classList.remove('go');void w.offsetWidth;w.classList.add('go');setTimeout(mid&&mid,430)};
  // spotlight follows pointer on cards
  document.addEventListener('pointermove',function(e){var t=e.target.closest&&e.target.closest('.diff,.tl');if(!t)return;var r=t.getBoundingClientRect();t.style.setProperty('--mx',(e.clientX-r.left)+'px');t.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
  // button ripple
  document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('.btn,.diff,.tl');if(!b)return;var r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)/3,d=document.createElement('span');d.className='rip';d.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';b.appendChild(d);setTimeout(function(){d.remove()},700)});
  // floating points
  window.arcadeFloat=function(txt,x,y){var f=document.createElement('div');f.className='fl';f.textContent=txt;f.style.left=(x||innerWidth/2)+'px';f.style.top=(y||innerHeight/2)+'px';document.body.appendChild(f);setTimeout(function(){f.remove()},1400)};
  // animated number
  window.arcadeCount=function(el,to,ms,fmt){var t0=performance.now();(function f(){var k=Math.min(1,(performance.now()-t0)/(ms||900));el.textContent=(fmt?fmt(Math.round(to*(1-Math.pow(1-k,3)))):Math.round(to*(1-Math.pow(1-k,3))));if(k<1)requestAnimationFrame(f)})()};
})();
