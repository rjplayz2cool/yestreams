/* Keeps taps and scrolling responsive during long jobs: `if(yeBusy())await yeBreath()` inside a loop hands the page back every few milliseconds. */
(()=>{let t=0;const ch=new MessageChannel(),q=[];ch.port1.onmessage=()=>{t=performance.now();q.shift()?.()};
window.yeBusy=()=>performance.now()-t>10;
window.yeBreath=()=>new Promise(r=>{q.push(r);ch.port2.postMessage(0)})})();
