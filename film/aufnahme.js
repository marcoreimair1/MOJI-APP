/* node aufnahme.js <kapitel> — schneidet die echte App Bild fuer Bild mit (30 B/s, kuenstliche Uhr) */
const fs=require('fs');const kap=process.argv[2];const OUT='arbeit/schirm/'+kap;fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
const UHR=require('./uhr.js');
const mitte=s=>`(()=>{const e=${s};const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]})()`;
const Q=s=>`document.querySelector(${JSON.stringify(s)})`;
(async()=>{
 const urlaub={'2027-10-04':{t:'urlaub',s:'full'},'2027-10-05':{t:'urlaub',s:'full'}};
 const b=await require('./app.js').auf('light',{events:kap==='tippen'?urlaub:{...urlaub,'2027-10-14':{t:'urlaub',s:'full'}},vor:UHR});
 /* im Film spielt nur das 3D-MOJI: das flache aus der App bleibt weg */
 await b.js(`(()=>{const s=document.createElement('style');s.textContent='.exv-moji,.sig-moji,.exmoji{opacity:0!important;animation:none!important}.filmweg,.filmweg *{opacity:0!important;visibility:hidden!important}';document.head.appendChild(s)})()`);
 const marken={}; let f=0;
 const drueck=(s,an)=>b.js(`(()=>{const e=${s};if(!e)return;${an?`e.style.transition='scale .12s';e.style.scale='.93'`:`e.style.scale=''`}})()`);
 const tipp=s=>b.js(`${s}.click()`);
 const merk=async(n,s)=>{marken[n]={f,r:await b.js(mitte(s))}};
 let plan={},laenge=0,vorlauf=0;
 if(kap==='tippen'){ laenge=150;
   const zelle=Q('#cal-grid .cell[data-d="14"]'), wahl=`document.querySelectorAll('#sh-opts > *')[0]`, ok=Q('#sh-save');
   plan={0:()=>merk('zelle',zelle),24:()=>drueck(zelle,1),27:async()=>{await drueck(zelle,0);await tipp(zelle)},
     48:()=>merk('wahl',wahl),54:()=>drueck(wahl,1),57:async()=>{await drueck(wahl,0);await tipp(wahl)},
     76:()=>merk('ok',ok),82:()=>drueck(ok,1),85:async()=>{await drueck(ok,0);await tipp(ok)},148:async()=>{await merk('zelleEnde',zelle);const r=marken.zelleEnde.r;await b.shot('arbeit/schirm/zelle.png',{clip:{x:r[0]-r[2]/2,y:r[1]-r[3]/2,width:r[2],height:r[3],scale:4}})}};
 }
 if(kap==='unterschreiben'){ laenge=187;
   await b.js('EX.set.clear()');
   const reiter=Q('#tabbar .tab[data-go="v-export"]');
   const okt=Q('#ex-months [data-m="9"]'), go=Q('#ex-go'), ja=Q('#sig-ok');
   const zug=JSON.parse(fs.readFileSync('unterschrift.json','utf8'));   /* Punkte 0..1 */
   let pad;
   const ev=(t,p)=>b.js(`(()=>{const c=document.querySelector('#sig-canvas'),r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent('${t}',{clientX:${p[0]},clientY:${p[1]},pointerId:1,bubbles:true}))})()`);
   plan={0:()=>merk('reiter',reiter),16:()=>drueck(reiter,1),19:async()=>{await drueck(reiter,0);await tipp(reiter)},
     36:()=>merk('okt',okt),40:()=>drueck(okt,1),43:async()=>{await drueck(okt,0);await tipp(okt)},
     46:()=>merk('go',go),64:()=>drueck(go,1),67:async()=>{await drueck(go,0);await tipp(go)},
     88:async()=>{pad=await b.js(`(()=>{const r=document.querySelector('#sig-canvas').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()`);marken.pad={f,r:pad};
       marken.zug=zug.map(s=>s.map(p=>[pad[0]+p[0]*pad[2],pad[1]+p[1]*pad[3]]));},
     154:()=>merk('ja',ja),172:()=>drueck(ja,1),176:()=>drueck(ja,0)};
   const S0=96,S1=150; marken.zugF=[S0,S1];
   /* Zug gleichmaessig ueber die Bilder verteilen */
   plan.jedes=async()=>{ if(f<S0||f>S1||!marken.zug)return; const alle=[];marken.zug.forEach((s,i)=>s.forEach((p,j)=>alle.push({p,neu:j===0,ende:j===s.length-1})));
     const a=Math.floor((f-S0)/(S1-S0)*alle.length),e=Math.floor((f-S0+1)/(S1-S0)*alle.length);
     for(let i=a;i<Math.min(e,alle.length);i++){const x=alle[i]; await ev(x.neu?'pointerdown':'pointermove',x.p); if(x.ende) await ev('pointerup',x.p);} };
 }
 if(kap==='fertig'){ laenge=165;
   await b.js(`(()=>{EX.set.clear();EX.set.add('2027-9');document.querySelector('#tabbar .tab[data-go="v-export"]').click();SIG_BILD=window.__sig=${JSON.stringify('data:image/png;base64,'+(fs.existsSync('unterschrift.png')?fs.readFileSync('unterschrift.png').toString('base64'):''))}})()`);
   vorlauf=56;   /* die App schreibt das Blatt rund zweieinhalb Sekunden lang, der Film steigt mittendrin ein */
   plan={28:async()=>{await b.js(`__ov.finish('Dein Oktober ist fertig','')`);await merk('blatt',Q('.exblatt.vorn'))},62:()=>merk('blattEnde',Q('.exblatt.vorn')),65:()=>b.js(`(()=>{document.querySelector('.exstapel').classList.add('filmweg')})()`)};
 }
 await b.sleep(200); await b.ruhig(); await b.js('__an()');
 if(vorlauf) await b.js(`window.__ov=exOverlay(1);0`); for(let i=0;i<vorlauf;i++) await b.js('__tick(1000/30)');
 for(f=0;f<laenge;f++){ if(plan[f]) await plan[f](); if(plan.jedes) await plan.jedes(); await b.js('__tick(1000/30)');
   await b.shot(`${OUT}/${String(f+1).padStart(4,'0')}.jpg`); }
 if(kap==='unterschreiben') fs.writeFileSync('unterschrift.png',Buffer.from((await b.js('sigBild()')).split(',')[1],'base64'));
 fs.writeFileSync(`arbeit/schirm/${kap}.json`,JSON.stringify(marken)); console.log(kap,laenge,Object.keys(marken).join(' '),b.log.slice(0,4)); b.zu();
})().catch(e=>{console.error(kap,e);process.exit(1)});
