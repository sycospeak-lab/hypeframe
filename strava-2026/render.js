// LANG_REEL=en untuk versi English
// node render.js out.mp4 | node render.js --stills dir t1 t2 ...
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path');
(async()=>{const b=await chromium.launch(),a=process.argv.slice(2);
const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+path.join(__dirname,'index.html')+'#r'+(process.env.LANG_REEL||''));return p};
if(a[0]=='--stills'){const p=await mk();for(const t of a.slice(2)){await p.evaluate(t=>draw(t),+t);await p.screenshot({path:`${a[1]}/s${t.padStart(5,'0')}.png`})}return b.close()}
const N=1020,W=4,ps=await Promise.all(Array.from({length:W},mk));
const f=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-c:v','mjpeg','-r','30','-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-crf','17','-preset','medium','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',a[0]],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<N;i+=W){const r=await Promise.all(ps.map(async(p,k)=>{if(i+k>=N)return;await p.evaluate(t=>draw(t),(i+k)/30);return p.screenshot({type:'jpeg',quality:95})}));for(const x of r)if(x&&!f.stdin.write(x))await new Promise(z=>f.stdin.once('drain',z))}
f.stdin.end();await new Promise(z=>f.on('close',z));await b.close()})()
