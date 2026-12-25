/* Kleiner CDP-Helfer: eigenes, unsichtbares Chrome mit eigenem Profil. */
const { spawn } = require('child_process'); const fs = require('fs'); const os = require('os'); const path = require('path');
exports.start = async function({ w=390, h=844, dpr=3, mobile=true }={}){
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'moji-chrome-'));
  const p = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ['--headless=new','--remote-debugging-port=0','--user-data-dir='+prof,'--no-first-run','--hide-scrollbars','--mute-audio','about:blank'],{stdio:['ignore','ignore','pipe']});
  const url = await new Promise((ok,no)=>{ let s=''; p.stderr.on('data',d=>{ s+=d; const m=s.match(/ws:\/\/[^\s]+/); if(m) ok(m[0]); }); setTimeout(()=>no(new Error('Chrome startet nicht: '+s)),20000); });
  const port = url.match(/:(\d+)\//)[1];
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const ws = new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
  await new Promise(r=>ws.onopen=r);
  let id=0; const wait=new Map(); const log=[];
  ws.onmessage=e=>{ const m=JSON.parse(e.data); if(m.id){ const f=wait.get(m.id); wait.delete(m.id); m.error?f[1](new Error(JSON.stringify(m.error))):f[0](m.result); }
    else if(m.method==='Runtime.exceptionThrown') log.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text));
    else if(m.method==='Log.entryAdded') log.push(m.params.entry.level+' '+m.params.entry.text+' '+(m.params.entry.url||''));
    else if(m.method==='Runtime.consoleAPICalled' && ['error','warning'].includes(m.params.type)) log.push(m.params.type+' '+m.params.args.map(a=>a.value||a.description||'').join(' ')); };
  const send=(method,params={})=>new Promise((ok,no)=>{ const i=++id; wait.set(i,[ok,no]); ws.send(JSON.stringify({id:i,method,params})); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');
  const size=(w,h,dpr,mobile)=>send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:dpr,mobile});
  await size(w,h,dpr,mobile);
  const js=async x=>{ const r=await send('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true}); if(r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text); return r.result.value; };
  const shot=async (f,o={})=>{ const r=await send('Page.captureScreenshot',{format:f.endsWith('.png')?'png':'jpeg',...(f.endsWith('.png')?{}:{quality:90}),...o}); fs.writeFileSync(f,Buffer.from(r.data,'base64')); };
  const zu=()=>{ try{ws.close()}catch{} p.kill(); setTimeout(()=>{ try{fs.rmSync(prof,{recursive:true,force:true})}catch{} },500); };
  return { send, js, shot, size, log, zu, sleep:ms=>new Promise(r=>setTimeout(r,ms)), pid:p.pid };
};
