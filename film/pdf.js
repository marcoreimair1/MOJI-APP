const fs=require('fs');(async()=>{const u={t:'urlaub',s:'full'};
 const b=await require('./app.js').auf('light',{events:process.env.TAGE?JSON.parse(process.env.TAGE):{'2027-10-04':u,'2027-10-05':u,'2027-10-14':u}});
 await b.js(`(()=>{window.__b=[];const o=URL.createObjectURL.bind(URL);URL.createObjectURL=x=>{__b.push(x);return o(x)};
  const F=window.File;window.File=function(p,n,x){const f=new F(p,n,x);__b.push(f);return f};window.File.prototype=F.prototype;
  EX.set.clear();EX.set.add('2027-9');SIG_BILD=${JSON.stringify('data:image/png;base64,'+fs.readFileSync('unterschrift.png').toString('base64'))};buildPdf(exList());})()`);
 await b.bis(`__b.some(x=>x&&/pdf/.test(x.type)&&x.size>5000)`,25000);
 const d=await b.js(`(async()=>{const x=__b.find(x=>x&&/pdf/.test(x.type)&&x.size>5000);const a=new Uint8Array(await x.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)})()`);
 fs.writeFileSync(process.env.PDF||'arbeit/blatt.pdf',Buffer.from(d,'base64'));console.log('pdf',d.length);b.zu();})().catch(e=>{console.error(e);process.exit(1)});
