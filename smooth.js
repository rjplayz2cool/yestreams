/* Keeps taps and scrolling responsive during long jobs: `if(yeBusy())await yeBreath()` inside a loop hands the page back every few milliseconds. */
(()=>{let t=0;const ch=new MessageChannel(),q=[];ch.port1.onmessage=()=>{t=performance.now();q.shift()?.()};
window.yeBusy=()=>performance.now()-t>10;
window.yeBreath=()=>new Promise(r=>{q.push(r);ch.port2.postMessage(0)})})();
/* Daily stream history (6.8 MB) feeds the song charts and the calendar's reached milestones. It loads once the page is idle, or right away when a chart asks for it. */
window.yeHistory=()=>yeHistory.p||(yeHistory.p=new Promise(done=>{if(window.KWORB_HISTORY)return done();const x=document.createElement('script');x.src='data/history.js';x.onload=()=>{done();dispatchEvent(new Event('ye-history'))};x.onerror=()=>{yeHistory.failed=true;done()};document.head.appendChild(x)}));
addEventListener('load',()=>{const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:6000}):setTimeout(f,1500);setTimeout(()=>idle(()=>yeHistory()),2500);
addEventListener('ye-history',()=>idle(()=>{try{const c=window.CalCore;c&&c.year(c.today().year);const p=document.getElementById('pg-calendar');if(p&&!p.hidden)renderMilestoneCalendar(true)}catch(e){}}))});
