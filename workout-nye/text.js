// Renders each text card in text.json to a transparent 1080x1920 PNG.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
(async()=>{const out=process.argv[2],T=JSON.parse(fs.readFileSync(path.join(__dirname,process.argv[3]||'text.json')));
const f=n=>fs.readFileSync(path.join(__dirname,'fonts',n)).toString('base64');
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
for(const L of['ms','en'])for(const[i,c]of T.entries()){
 const k=c.kind||'label',lines=c[L].map((l,j)=>`<div class="${c.hi===j?'hi':''} l${j}">${k!='stats'?l:l.replace(/(\d+) (min\w*|kcal|bpm)/,'$1 <small>$2</small>')}</div>`).join('');
 await p.setContent(`<style>@font-face{font-family:B;src:url(data:font/woff2;base64,${f('barlow-condensed-latin-800-italic.woff2')})}
 @font-face{font-family:N;src:url(data:font/woff2;base64,${f('barlow-condensed-latin-800-normal.woff2')})}
 *{margin:0}body{width:1080px;height:1920px;position:relative;font-family:B;color:#fff;letter-spacing:-.01em}
 .c{position:absolute;left:70px;right:150px;bottom:440px;line-height:.92;font-size:${(L=='en'&&c.sizeEn)||c.size||120}px;filter:drop-shadow(0 4px 22px rgba(0,0,0,.65))}
 .c>div{white-space:nowrap}.hi{color:#D8FF3C}
 .clock .l0{font-size:190px;color:#D8FF3C}.clock .l1{font-size:78px;margin-top:10px}
 .ex .l0{font-size:76px;color:#D8FF3C;margin-bottom:8px}.ex .l1{font-size:140px}
 .count{left:0;right:0;text-align:center;font-family:N;font-size:240px;font-variant-numeric:tabular-nums}
 .stats{bottom:auto;top:200px;font-size:140px}.stats small{font-size:72px;color:#D8FF3C;letter-spacing:0}
 </style><div class="c ${k}">${lines}</div>`);
 await p.evaluate(()=>document.fonts.ready);
 const w=await p.evaluate(()=>Math.max(...[...document.querySelectorAll('.c>div')].map(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().right})));
 if(w>1000)console.log('WIDE',L,i,w);
 await p.screenshot({path:`${out}/${L}_${String(i).padStart(2,'0')}.png`,omitBackground:true});}
await p.setContent('<style>*{margin:0}body{height:1920px;background:linear-gradient(transparent 42%,rgba(0,0,0,.42) 68%,rgba(0,0,0,.42))}</style>');
await p.screenshot({path:`${out}/grad.png`,omitBackground:true});
await b.close()})();
