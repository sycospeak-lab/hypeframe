// node render.js [fps] [workers]  -> ecrl.mp4 (boleh sambung kalau terhenti; frame di .frames/)
// node render.js shots 1,2,3 <folder> | node render.js plan
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const open=async gl=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error('ERR',e.message));await p.goto('file://'+__dirname+'/index.html');await p.evaluate(async gl=>{await Promise.all([document.fonts.load('20px L'),document.fonts.load('700 20px B')]);if(gl)boot()},gl);return p};
const [,,a,x,y]=process.argv;
if(a=='plan'){const p=await open(0);fs.writeFileSync(__dirname+'/plan.json',JSON.stringify(await p.evaluate(()=>plan())));await b.close();return}
if(a=='shots'){const p=await open(1);for(const t of x.split(',')){await p.evaluate(t=>render(t),+t);await p.screenshot({path:path.join(y,`s${t.padStart(6,'0')}.jpg`),type:'jpeg',quality:92})}await b.close();return}
const fps=+a||30,K=+x||3,dir=__dirname+'/.frames';fs.mkdirSync(dir,{recursive:true});
let p=await open(0);const {TOTAL}=await p.evaluate(()=>plan());await p.close();const N=Math.round(TOTAL*fps);let n=0,done=0;
await Promise.all([...Array(K)].map(async()=>{const p=await open(1);while(n<N){const i=n++,f=`${dir}/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(f))continue;await p.evaluate(t=>render(t),i/fps);await p.screenshot({path:f+'.tmp',type:'jpeg',quality:93});fs.renameSync(f+'.tmp',f);if(++done%100==0)console.log(done,'/',N)}}));
await b.close();
execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',fps,'-i',dir+'/%05d.jpg','-i',__dirname+'/audio.wav','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',__dirname+'/ecrl.mp4'],{stdio:'inherit'});
console.log('siap',N,'frame')})();
