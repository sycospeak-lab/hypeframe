// node render.js bg 24 3  (latar 3D, sekali sahaja, boleh sambung) kemudian node render.js 24  -> ecrl.mp4
// node render.js shots 1,2,3 <folder> | node render.js plan
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const open=async gl=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>console.error('ERR',e.message));await p.goto('file://'+__dirname+'/index.html');await p.evaluate(async gl=>{await Promise.all([document.fonts.load('20px L'),document.fonts.load('700 20px B')]);if(gl)boot()},gl);return p};
const [,,a,x,y]=process.argv;
if(a=='plan'){const p=await open(0);fs.writeFileSync(__dirname+'/plan.json',JSON.stringify(await p.evaluate(()=>plan())));await b.close();return}
if(a=='shots'){const p=await open(1);for(const t of x.split(',')){await p.evaluate(t=>render(t),+t);await p.screenshot({path:path.join(y,`s${t.padStart(6,'0')}.jpg`),type:'jpeg',quality:92})}await b.close();return}
const {OFF,TOTAL}=await (async()=>{const p=await open(0);const q=await p.evaluate(()=>plan());await p.close();return q})();
if(a=='bg'){ // latar 3D sahaja (lambat, sekali sahaja) -> .bg/
  const fps=+x||24,K=+y||3,dir=__dirname+'/.bg',N=OFF*fps;fs.mkdirSync(dir,{recursive:true});let n=0,d=0;
  await Promise.all([...Array(K)].map(async()=>{const p=await open(1);while(n<N){const i=n++,f=`${dir}/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(f))continue;
    const u=await p.evaluate(t=>{S3.draw(t);return document.getElementById('c').toDataURL('image/jpeg',.95)},i/fps);fs.writeFileSync(f+'.tmp',Buffer.from(u.slice(23),'base64'));fs.renameSync(f+'.tmp',f);if(++d%200==0)console.log(d,'/',N)}}));await b.close();return}
// gabung latar + teks (cepat) -> ecrl.mp4
const fps=+a||24,K=+x||4,dir=__dirname+'/.frames';fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir);const N=Math.round(TOTAL*fps);let n=0;
await Promise.all([...Array(K)].map(async()=>{const p=await open(0);while(n<N){const i=n++,s=String(i).padStart(5,'0');await p.evaluate(async([t,bg])=>{if(bg)await useBg(bg);render(t)},[i/fps,i/fps<OFF?`file://${__dirname}/.bg/${s}.jpg`:null]);await p.screenshot({path:`${dir}/${s}.jpg`,type:'jpeg',quality:93})}}));
await b.close();
execFileSync('ffmpeg',['-y','-loglevel','error','-framerate',fps,'-i',dir+'/%05d.jpg','-i',__dirname+'/audio.wav','-c:v','libx264','-crf','20','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',__dirname+'/ecrl.mp4'],{stdio:'inherit'});
console.log('siap',N,'frame')})();
