/* Turns decoded audio into a 320 kbps MP3 away from the page, so nothing stutters. Encoder: vendor/lame-1.2.7.js (LGPL-3.0, see vendor/lame-LICENSE.txt). */
importScripts('vendor/lame-1.2.7.js');
onmessage=({data:{ch,rate}})=>{try{
  const enc=new lamejs.Mp3Encoder(ch.length,rate,rate<32000?160:320),n=ch[0].length,B=1152,out=[],pcm=ch.map(()=>new Int16Array(B));let last=0;
  for(let i=0;i<n;i+=B){const m=Math.min(B,n-i);ch.forEach((c,k)=>{const p=pcm[k];for(let j=0;j<m;j++){const v=c[i+j];p[j]=v>=1?32767:v<=-1?-32768:Math.round(v*32767)}});
    const o=enc.encodeBuffer(...pcm.map(p=>m===B?p:p.subarray(0,m)));if(o.length)out.push(new Uint8Array(o));
    const pc=Math.floor(i/n*100);if(pc!==last){last=pc;postMessage({pc})}}
  const f=enc.flush();if(f.length)out.push(new Uint8Array(f));let t=0;for(const x of out)t+=x.length;const r=new Uint8Array(t);t=0;for(const x of out){r.set(x,t);t+=x.length}
  if(!r.length)throw Error('empty');postMessage({mp3:r},[r.buffer])}catch(e){postMessage({error:String(e&&e.message||e)})}};
