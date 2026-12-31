// node render.js stills 2,6 | node render.js video <from> <to> <out.mp4>
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
(async()=>{const cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'config.json')));
const mime={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'};
const urls=cfg.months.map(m=>m.items.map(f=>`data:${mime[path.extname(f).toLowerCase()]};base64,`+fs.readFileSync(path.join(__dirname,'media',f)).toString('base64')));
const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+path.join(__dirname,'reel.html'));await p.evaluate(([c,u])=>init(c,u),[cfg,urls]);
const shot=async t=>Buffer.from((await p.evaluate(t=>{render(t);return c.toDataURL('image/jpeg',.93)},t)).split(',')[1],'base64');
fs.mkdirSync(path.join(__dirname,'out'),{recursive:true});const [,,mode,a,z,o]=process.argv;
if(mode==='stills'){for(const t of a.split(','))fs.writeFileSync(path.join(__dirname,'out',`s${t}.jpg`),await shot(+t))}
else{const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',o],{stdio:['pipe','inherit','inherit']});
for(let i=Math.round(a*30);i<Math.round(z*30);i++)if(!ff.stdin.write(await shot(i/30)))await new Promise(r=>ff.stdin.once('drain',r));
ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));if(code)process.exitCode=code}
await b.close()})();
