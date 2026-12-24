// node render.js FRAMES_DIR [t1,t2,...]  — tanpa senarai masa: jana semua bingkai (30fps, 4 halaman selari)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const [,,O,list]=process.argv;
(async()=>{fs.mkdirSync(O,{recursive:true});const b=await chromium.launch(),tm=fs.readFileSync(__dirname+'/timing.json','utf8');
const mk=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.route('http://v/**',r=>r.fulfill({path:path.join(__dirname,new URL(r.request().url()).pathname)}));await p.addInitScript('window.TIMING='+tm);await p.goto('http://v/scene.html');await p.evaluate('ready');return p};
const p0=await mk(),dur=await p0.evaluate('dur');const ts=list?list.split(',').map(Number):Array.from({length:Math.round(dur*30)},(_,i)=>i/30);let n=0;
const w=async p=>{for(;;){const i=n++;if(i>=ts.length)return;const d=await p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.95)},ts[i]);fs.writeFileSync(`${O}/${String(i).padStart(5,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64'))}};
await Promise.all([p0,await mk(),await mk(),await mk()].map(w));console.log(ts.length,'bingkai',dur);await b.close()})();
