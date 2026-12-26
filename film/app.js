/* oeffnet die Kopie der App mit einem erfundenen Profil und stehender Uhr */
const C=require('./cdp.js');
const JETZT=new Date(2027,9,29,10,30).getTime();
exports.auf=async function(theme='light',o={}){
  const b=await C.start({w:390,h:o.h||797,dpr:o.dpr||3});
  const prof={id:'pmaaaaaaa1234',vorname:'Mia',nachname:'Sommer',dob:'1999-04-12',avatar:o.av||26,seit:Date.UTC(2027,0,4),mailOk:false,mailStand:2,
    events:o.events||{'2027-10-04':{t:'urlaub',s:'full'},'2027-10-05':{t:'urlaub',s:'full'}},exp:{},months:[]};
  await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{const D=Date,d0=${JETZT}-D.now();class F extends D{constructor(...a){a.length?super(...a):super(D.now()+d0)}static now(){return D.now()+d0}}window.Date=F;
   try{localStorage.setItem('moji.erscheinung','${theme}');if(!localStorage.getItem('simply.v1'))localStorage.setItem('simply.v1',JSON.stringify({profiles:[${JSON.stringify(prof)}],activeId:'${prof.id}'}));}catch(e){}})()`});
  if(o.vor) await b.send('Page.addScriptToEvaluateOnNewDocument',{source:o.vor});
  await b.send('Page.navigate',{url:`http://127.0.0.1:${process.env.PORT||8791}/?desktop=1&weihnacht=0`});
  /* warten, bis die Ansicht wirklich steht, statt fester Pause */
  b.bis=async(x,ms=15000)=>{const t0=Date.now();for(;;){let v=false;try{v=await b.js(x)}catch(e){} if(v)return v;if(Date.now()-t0>ms)throw new Error('Zeit um: '+x);await b.sleep(60);}};
  b.ruhig=()=>b.bis(`document.getAnimations().filter(a=>a.playState==='running'&&a.effect&&a.effect.getComputedTiming().iterations!==Infinity).length===0`,6000).catch(()=>{});
  await b.bis(`!!document.querySelector('.view.on')&&(!window.__introLaeuft)`);
  await b.ruhig();
  return b;
};
