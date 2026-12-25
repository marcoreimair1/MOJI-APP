/* Kuenstliche Uhr: Zeitgeber, rAF, performance.now und CSS-Bewegungen laufen nur, wenn __tick(ms) es sagt. */
module.exports = `(()=>{
 const eT=window.setTimeout.bind(window);
 let an=false,t=0,n=1e6,q=new Map(),raf=new Map(),st=new WeakMap();
 const oST=window.setTimeout,oCT=window.clearTimeout,oSI=window.setInterval,oCI=window.clearInterval,oR=window.requestAnimationFrame,oCR=window.cancelAnimationFrame,oP=performance.now.bind(performance);
 let p0=0,D=window.Date,d0=0;
 window.setTimeout=(f,ms=0,...a)=>{if(!an)return oST(f,ms,...a);const i=++n;q.set(i,{at:t+Math.max(0,+ms||0),f,a});return i};
 window.clearTimeout=i=>{q.delete(i);oCT(i)};
 window.setInterval=(f,ms=0,...a)=>{if(!an)return oSI(f,ms,...a);const i=++n;q.set(i,{at:t+Math.max(4,+ms||0),f,a,iv:Math.max(4,+ms||0)});return i};
 window.clearInterval=i=>{q.delete(i);oCI(i)};
 window.requestAnimationFrame=f=>{if(!an)return oR(f);const i=++n;raf.set(i,f);return i};
 window.cancelAnimationFrame=i=>{raf.delete(i);oCR(i)};
 performance.now=()=>an?p0+t:oP();
 const anims=()=>{for(const a of document.getAnimations()){ if(a.__ende) continue; if(!st.has(a)){ st.set(a,{s:t,c:+a.currentTime||0}); try{a.pause()}catch(e){} } }};
 window.__an=()=>{p0=oP();t=0;an=true;anims()};
 window.__tick=dt=>{ const ziel=t+dt; anims();
   for(let g=0;g<2000;g++){ let b=null,bi=0; for(const[i,x]of q) if(x.at<=ziel&&(!b||x.at<b.at)){b=x;bi=i} if(!b)break; t=Math.max(t,b.at); if(b.iv)b.at=t+b.iv; else q.delete(bi); try{b.f(...b.a)}catch(e){console.error(e)} anims(); }
   t=ziel; const r=[...raf.values()]; raf.clear(); for(const f of r){try{f(p0+t)}catch(e){console.error(e)}} anims();
   for(const a of document.getAnimations()){ const z=st.get(a); if(!z||a.__ende)continue; const e=a.effect&&a.effect.getComputedTiming().endTime; const c=z.c+(t-z.s); if(e!==Infinity&&c>=e){a.__ende=1;try{a.finish()}catch(x){}} else a.currentTime=c; }
 };
})()`;
