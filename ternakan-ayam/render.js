// node render.js            -> video.mp4 (perlu muzik.wav: python3 muzik.py)
// VERT=1 node render.js     -> video-9x16.mp4 (menegak)
// SHORT=1 [VERT=1] node render.js -> versi 30 saat
// PART=0 node render.js     -> render semula satu bahagian sahaja (0-3, setiap satu ~24s)
// node render.js still 3 9  -> gambar pada saat 3 dan 9 ke folder $OUT
const{chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const FPS=30,SH=!!process.env.SHORT,N=(SH?30:98)*FPS,J=4,out=process.env.OUT||path.join(__dirname,'out');fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch(),open=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto('file://'+__dirname+'/index.html#render'+(SH?'-short':'')+(process.env.VERT?'-v':''));return p};
const shot=(p,t)=>p.evaluate(t=>{render(t);return document.getElementById('c').toDataURL('image/jpeg',.94).split(',')[1]},t).then(s=>Buffer.from(s,'base64'));
if(process.argv[2]=='still'){const p=await open();for(const t of process.argv.slice(3))fs.writeFileSync(`${out}/s${t.padStart(5,'0')}.jpg`,await shot(p,+t));return b.close()}
await Promise.all([...Array(J).keys()].filter(j=>!process.env.PART||j==process.env.PART).map(async j=>{const p=await open(),f=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-crf','19','-preset','medium',`${out}/p${j}.mp4`],{stdio:['pipe','inherit','inherit']});
for(let i=Math.round(N/J*j);i<Math.round(N/J*(j+1));i++){const d=await shot(p,i/FPS);if(!f.stdin.write(d))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await new Promise(r=>f.on('close',r))}));
await b.close();fs.writeFileSync(`${out}/l.txt`,[...Array(J).keys()].map(j=>`file p${j}.mp4`).join('\n'));
execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-i',`${out}/l.txt`,'-i',`${__dirname}/muzik.wav`,'-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',`${__dirname}/video${SH?'-30s':''}${process.env.VERT?'-9x16':''}.mp4`],{stdio:'inherit'})})();
