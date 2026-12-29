// node render.js [fps] -> video.mp4 senyap | node render.js shots 1,2,3 <dir>
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');
const {DUR}=require('./story.js');
(async()=>{const b=await chromium.launch();
const open=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+__dirname+'/index.html');await p.evaluate(()=>Promise.all([document.fonts.load('20px L'),document.fonts.load('700 20px B')]));return p};
if(process.argv[2]=='shots'){const p=await open();for(const t of process.argv[3].split(',')){await p.evaluate(t=>render(t),+t);await p.screenshot({path:path.join(process.argv[4],`s${t.padStart(5,'0')}.png`)})}await b.close();return}
const fps=+process.argv[2]||30,N=Math.round(DUR*fps),K=Math.min(8,os.cpus().length),dir=fs.mkdtempSync(path.join(os.tmpdir(),'ecrl-'));let n=0;
await Promise.all([...Array(K)].map(async()=>{const p=await open();while(n<N){const i=n++;await p.evaluate(t=>render(t),i/fps);await p.screenshot({path:`${dir}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:94})}}));
await b.close();
execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',fps,'-i',dir+'/%05d.jpg','-i',__dirname+'/audio.wav','-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',__dirname+'/ecrl.mp4'],{stdio:'inherit'});
fs.rmSync(dir,{recursive:true});console.log(N,'frames')})();
