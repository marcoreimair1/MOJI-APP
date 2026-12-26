/* node karten-aufnahme.js <karte> — Standbilder der echten App fuer die sechs Karten unter dem Film,
   dazu die Stellen (Mitte x, y, Breite, Hoehe), an denen in 3D etwas aufsteigt. Bewegt wird in karten.py. */
const fs=require('fs');const karte=process.argv[2];const OUT='arbeit/karten/'+karte;fs.mkdirSync(OUT,{recursive:true});
/* nur die eigenen Aufnahmen ersetzen: in roh/, quer/ und hoch/ liegen die gerechneten Bilder */
for(const d of fs.readdirSync(OUT,{withFileTypes:true})) if(d.isFile()) fs.rmSync(OUT+'/'+d.name);
const tag=(t,x)=>({t,s:'full',...x});
const EV={'2027-10-04':tag('urlaub'),'2027-10-05':tag('urlaub'),'2027-10-14':{t:'zeit',za:1.5},'2027-10-20':tag('krank')};
(async()=>{
 const uhr=setTimeout(()=>{console.log(karte,'Zeit um');process.exit(1)},45000);
 const b=await require('./app.js').auf(karte==='sicher'?'dark':'light',{events:karte==='plan'?{}:EV});
 const M={}; const s=n=>b.shot(`${OUT}/${n}.png`), q=b.js;
 const ort=x=>q(`(()=>{const e=${x};const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]})()`);
 const Q=x=>`document.querySelector(${JSON.stringify(x)})`;
 const tippe=async(x,w=700)=>{await q(`${x}.click()`);await b.sleep(w)};
 const zellen=()=>q(`Object.fromEntries([...document.querySelectorAll('#cal-grid .cell[data-d]')].map(e=>{const r=e.getBoundingClientRect();return [e.dataset.d,[r.left+r.width/2,r.top+r.height/2,r.width,r.height]]}))`);
 if(karte==='sicher'){ await q(`CLOUD_ON=true;PASSKEY=true;loginScreen();0`);await b.sleep(3200);
   /* MOJI kommt in 3D dazu, das gezeichnete tritt so lange weg */
   await q(`document.querySelectorAll('#ms-logo,#v-login a[href*=website]').forEach(e=>e.style.visibility='hidden');0`);
   M.knopf=await ort(Q('#ein-pk')); await b.sleep(150); await s('a'); }
 if(karte==='plan'){ M.zellen=await zellen(); await s('b');
   await q(`(()=>{const w=document.createTreeWalker(document.querySelector('#cal-grid'),NodeFilter.SHOW_TEXT);const l=[];while(w.nextNode())if(/^\\d+,\\d\\d$/.test(w.currentNode.textContent.trim()))l.push(w.currentNode.parentElement);l.forEach(e=>e.style.visibility='hidden')})()`);
   await b.sleep(120); await s('a');
   await q(`ME.events=${JSON.stringify(EV)};renderCal();0`); await b.sleep(2600); await s('c'); }
 if(karte==='urlaub'){ await tippe(Q('#qopen'),500); await tippe(`document.querySelectorAll('#zrk-opts .zo')[0]`,300);
   await q(`CAL.y=2027;CAL.m=11;renderCal();0`); await b.sleep(1800); M.zellen=await zellen(); await s('a');
   await tippe(Q('#cal-grid .cell[data-d="6"]'),1200); await s('b'); await tippe(Q('#cal-grid .cell[data-d="18"]'),1900); await s('c');
   console.log(await q(`document.querySelector('#zr-ok').textContent.trim()`)); }
 if(karte==='buero'){ const bild='data:image/png;base64,'+fs.readFileSync('unterschrift.png').toString('base64');
   await q(`CLOUD_ON=true;UID='u';save=()=>{};BUERO='Ada';sb={rpc:async()=>({data:null}),functions:{invoke:async()=>{await new Promise(r=>setTimeout(r,2600));return {error:null}}}};EX.set.clear();EX.set.add('2027-9');SIG_BILD=${JSON.stringify(bild)};buildPdf(exList());0`);
   await b.bis(`/ist fertig/.test((document.querySelector('#ex-ov-t')||{}).textContent||'')`,14000); await b.sleep(1100); await q('EX_FRIST=700;0'); await tippe(Q('#ex-senden'),100);
   await b.bis(`/^Geht an/.test((document.querySelector('#ex-ov-t')||{}).textContent||'')`,12000); await b.sleep(900);
   /* Umschlag und MOJI kommen in 3D dazu */
   const weg=`document.querySelector('.exstapel').style.setProperty('visibility','hidden','important');document.querySelectorAll('.exstapel *').forEach(e=>e.style.setProperty('visibility','hidden','important'));0`;
   await q(weg); await b.sleep(100); await s('a');
   await b.bis(`/hat Post/.test(document.querySelector('#ex-ov-t').textContent)`,9000); await b.sleep(1700); await q(weg); await b.sleep(100); await s('b'); }
 if(karte==='team'){
   await q(`(()=>{const j=h=>new Date(Date.now()-h*36e5).toISOString();const w=(id,n,k,a,s,h)=>({user_id:id,vorname:n,kuerzel:k,avatar:a,filiale:'Graben',stufe:s,zuletzt:j(h)});
    const m=[w('u','Mia','S',26,3,0),w('a','Ben','L',18,5,0),w('b','Yuki','T',88,7,2.2),w('c','Leo','H',80,2,0),w('d','Ada','K',14,9,0),w('e','Nora','P',98,4,3.2),w('f','Emil','R',82,6,0),w('g','Zoe','W',95,3,26),w('h','Paul','M',78,8,0)];
    const t=[{a:'b',b:'u',punkte:24,letzt_a:null,letzt_b:'2027-10-28'},{a:'c',b:'u',punkte:14,letzt_a:null,letzt_b:null},{a:'d',b:'u',punkte:36,letzt_a:null,letzt_b:'2027-10-28'},{a:'f',b:'u',punkte:7,letzt_a:null,letzt_b:null}];
    sb={rpc:async()=>({data:null}),from:x=>({select:async()=>({data:x==='tee'?t:m}),upsert:async()=>({error:null})})};CLOUD_ON=true;UID='u';save=()=>{};})()`);
   await tippe(Q('#tabbar .tab[data-go="v-firma"]'),2400);
   /* kein Firmenlogo eines Kunden auf der Website */
   await q(`[...document.querySelectorAll('#v-firma img')].filter(i=>/miller/.test(i.src)).forEach(i=>i.style.visibility='hidden');window.scrollTo(0,205);0`); await b.sleep(900);
   M.bilder=await q(`Object.fromEntries([...document.querySelectorAll('#fi-team .tm')].map(e=>{const r=e.querySelector('.tm-bild').getBoundingClientRect();return [e.dataset.mit,[r.left+r.width/2,r.top+r.height/2,r.width,r.height]]}))`);
   await s('b');
   await q(`['d','a','f','c','e'].forEach(i=>{const e=document.querySelector('#fi-team .tm[data-mit="'+i+'"] .tm-bild');e.style.visibility='hidden'});0`); await b.sleep(100); await s('a'); }
 fs.writeFileSync(OUT+'/orte.json',JSON.stringify(M)); clearTimeout(uhr); console.log(karte,'fertig',b.log.filter(x=>!/beforeinstall/.test(x)).slice(0,3)); b.zu(); setTimeout(()=>process.exit(0),700);
})().catch(e=>{console.error(karte,e.message.slice(0,300));process.exit(1)});
