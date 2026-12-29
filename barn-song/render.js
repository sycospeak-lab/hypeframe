// node render.js stills OUTDIR t1 t2 ...   |   node render.js video OUTFILE FPS WORKERS
const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn,execFileSync}=require('child_process');
const D=__dirname;fs.writeFileSync(D+'/song.js','const SONG='+fs.readFileSync(D+'/song.json')+';');const song=JSON.parse(fs.readFileSync(D+'/song.json'));
const[,,mode,out,...a]=process.argv;
async function page(b){const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto('file://'+path.join(D,'scene.html'));await p.waitForFunction('window.ready');return p}
const shot=async(p,t,q)=>Buffer.from((await p.evaluate(([t,q])=>{draw(t);return cv.toDataURL('image/jpeg',q)},[t,q])).split(',')[1],'base64');
(async()=>{
 if(mode=='stills'){const b=await chromium.launch(),p=await page(b);for(const t of a)fs.writeFileSync(`${out}/s_${String(t).padStart(6,'0')}.jpg`,await shot(p,+t,.85));await b.close();return}
 if(mode=='thumb'){const b=await chromium.launch(),p=await page(b);fs.writeFileSync(out,Buffer.from((await p.evaluate(()=>{thumb();return cv.toDataURL('image/jpeg',.92)})).split(',')[1],'base64'));await b.close();return}
 const fps=+a[0],n=+a[1],N=Math.round(song.duration*fps),parts=[];
 await Promise.all([...Array(n).keys()].map(async i=>{const f=`${out}.${i}.mp4`;parts[i]=f;const b=await chromium.launch(),p=await page(b);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709:out_range=tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-threads','1',f],{stdio:['pipe','inherit','inherit']});
  for(let k=Math.floor(N*i/n);k<Math.floor(N*(i+1)/n);k++)if(!ff.stdin.write(await shot(p,k/fps,.93)))await new Promise(r=>ff.stdin.once('drain',r));
  ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()}));
 fs.writeFileSync(out+'.txt',parts.map(f=>`file '${path.resolve(f)}'`).join('\n'));execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i',out+'.txt','-c','copy',out]);parts.forEach(f=>fs.unlinkSync(f));fs.unlinkSync(out+'.txt')
})();
