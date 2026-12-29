// draw(t) paints the whole frame for time t (seconds): deterministic, so frames can render in parallel.
const W=1920,H=1080,cv=document.getElementById('c');let g=cv.getContext('2d');
const TAU=Math.PI*2,B=60/SONG.bpm,S=SONG.sections;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
const rnd=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const beat=t=>Math.abs(Math.sin(Math.PI*t/B/1));           // one hop per beat
const INK='#4a2c2a';
const COL={cow:'#ff7a59',sheep:'#b57bee',duck:'#2f9be8',pig:'#ff6fa5'};
const SOUND={cow:'MOO!',sheep:'BAA!',duck:'QUACK!',pig:'OINK!'},KINDS=['cow','sheep','duck','pig'];
function el(x,y,rx,ry,f,s,lw=7,rot=0){g.beginPath();g.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot,0,TAU);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}}
function path(p,f,s,lw=7){const q=new Path2D(p);if(f){g.fillStyle=f;g.fill(q)}if(s){g.strokeStyle=s;g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.stroke(q)}}
function rr(x,y,w,h,r,f,s,lw=7){g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}}
function at(x,y,sx,sy,rot,fn){g.save();g.translate(x,y);g.rotate(rot||0);g.scale(sx,sy??sx);fn();g.restore()}
function txt(s,x,y,size,fill,stroke='#fff',lw=.22,align='center'){g.font=`700 ${size}px Fredoka`;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';if(stroke){g.strokeStyle=stroke;g.lineWidth=size*lw;g.strokeText(s,x,y)}g.fillStyle=fill;g.fillText(s,x,y)}

// ---------- characters (origin = feet, ~420 units tall) ----------
function eyes(dx,y,r,t,o){const b=(t*1.0+o.id*1.37)%3.6<.13&&!o.wide;
 for(const s of[-1,1]){if(b||o.laugh){g.beginPath();g.arc(s*dx,y+(o.laugh?r*.4:0),r*.8,o.laugh?Math.PI*1.1:.15*Math.PI,o.laugh?Math.PI*1.9:.85*Math.PI);g.strokeStyle=INK;g.lineWidth=7;g.lineCap='round';g.stroke();continue}
 el(s*dx,y,r,r*1.15,'#fff',INK,5);el(s*dx+(o.look||0)*r*.35,y+r*.1,r*.62,r*.75,'#2b1a1a');el(s*dx+(o.look||0)*r*.35+r*.2,y-r*.25,r*.24,r*.24,'#fff');el(s*dx-r*.2,y+r*.4,r*.1,r*.1,'#fff')}}
function mouth(y,w,m){if(m<.12){g.beginPath();g.arc(0,y-w*.5,w*.8,.2*Math.PI,.8*Math.PI);g.strokeStyle=INK;g.lineWidth=7;g.lineCap='round';g.stroke();return}
 g.save();g.beginPath();g.ellipse(0,y,w*(.75+.15*m),w*.95*m,0,0,TAU);g.fillStyle='#7c1f35';g.fill();g.clip();el(0,y+w*.75*m,w*.6,w*.5*m,'#ff7f93');g.restore();el(0,y,w*(.75+.15*m),w*.95*m,null,INK,6)}
function limb(x,y,a,len,w,f,tip){at(x,y,1,1,a,()=>{rr(-w/2,-w/2,w,len,w/2,f,INK,7);if(tip){rr(-w/2,len-w*1.05,w,w*.55,w*.25,tip,INK,6)}})}
function animal(k,x,y,s,t,o={}){o={id:KINDS.indexOf(k)+1,m:0,arm:0,hop:0,tilt:0,...o};
 const sq=1+.05*Math.sin(TAU*t/B),h=o.hop*55;el(x,y,150*s*(1-o.hop*.25),22*s,'rgba(40,60,20,.22)');
 at(x,y-h*s,s*(2-sq)*(o.flip||1),s*sq,o.tilt,()=>{
 const [body,tip,belly]={cow:['#fffaf2','#6b4a3f','#ffd9d2'],sheep:['#fffdf8','#5a4750','#fff'],duck:['#fffdf5','#ffe08a','#fff'],pig:['#ffb3c7','#e8789a','#ffd3df'],pip:['#ffd23f','#ffb703','#ffe88f']}[k];
 const sw=.12*Math.sin(TAU*t/B/2),aL=o.arm?2.5+.35*Math.sin(TAU*t/B):.55+sw,aR=o.arm>1?-(2.5-.35*Math.sin(TAU*t/B)):-.55+sw;
 const c=o.clap?Math.abs(Math.sin(Math.PI*t/B/1)):null;
 if(k=='cow'||k=='pig'||k=='sheep'){ // tail + legs
  if(k=='cow'){path(`M95 -90 Q185 -110 ${175+20*Math.sin(t*6)} -190`,null,INK,18);path(`M95 -90 Q185 -110 ${175+20*Math.sin(t*6)} -190`,null,'#fffaf2',8);el(175+20*Math.sin(t*6),-200,17,24,tip,INK,6)}
  if(k=='pig')path('M100 -100 q45 -10 30 -38 q-22 -18 -26 8 q8 30 46 6',null,INK,16),path('M100 -100 q45 -10 30 -38 q-22 -18 -26 8 q8 30 46 6',null,body,6);
  limb(-48,-55,0,58,50,k=='sheep'?'#5a4750':body,tip);limb(48,-55,0,58,50,k=='sheep'?'#5a4750':body,tip)}
 else for(const q of[-1,1]){path(`M${q*38} -40 V-6`,null,INK,20);path(`M${q*38} -40 V-6`,null,'#ff9326',9);el(q*46,-4,36,14,'#ff9326',INK,6)}
 const armc=k=='sheep'?'#5a4750':body;
 const arms=()=>{const len=k=='pip'?85:112,w=k=='duck'||k=='pip'?50:44,ax=k=='pip'?92:96;if(c!=null){limb(-ax,-165,-.95-.45*c,len+15,w,armc,k=='duck'||k=='pip'?null:tip);limb(ax,-165,.95+.45*c,len+15,w,armc,k=='duck'||k=='pip'?null:tip)}
  else{limb(-ax,-165,aL,len,w,armc,k=='duck'||k=='pip'?null:tip);limb(ax,-165,aR,len,w,armc,k=='duck'||k=='pip'?null:tip)}};
 if(c==null)arms();
 // body
 if(k=='sheep'){for(let i=0;i<12;i++){const a=i/12*TAU;el(Math.cos(a)*92,-125+Math.sin(a)*78,42,42,body,INK,7)}el(0,-125,102,88,body)}
 else{el(0,-120,k=='pip'?112:118,k=='pip'?105:100,body,INK,8);el(0,-95,72,66,belly)}
 if(k=='cow'){el(-82,-145,24,32,tip,null,0,.3)}
 if(c!=null)arms();
 // head
 at(0,-285,1,1,(o.nod||0)+.06*Math.sin(TAU*t/B/2),()=>{
 if(k=='cow'){for(const q of[-1,1]){path(`M${q*62} -88 q${q*12} -52 ${q*44} -52 q${q*-4} 40 ${q*-14} 66 z`,'#f3dcae',INK,7);el(q*142,-28,46,25,q<0?tip:body,INK,7,q*.35);el(q*142,-26,26,12,'#ffb9b9',null,0,q*.35)}
  el(0,0,122,112,body,INK,8);g.save();g.beginPath();g.ellipse(0,0,118,108,0,0,TAU);g.clip();el(-72,-45,58,70,tip,null,0,.35);g.restore();el(0,60,88,54,'#ffc4c0',INK,7);el(-34,42,9,12,'#b5606a');el(34,42,9,12,'#b5606a');eyes(48,-22,29,t,o);mouth(80,42,o.m);
  g.beginPath();path('M-26 -104 q8 -34 26 -8 q22 -28 30 8 z',tip,INK,6)}
 if(k=='sheep'){for(const q of[-1,1])el(q*128,8,44,23,'#7a626c',INK,7,q*.5);
  for(let i=0;i<11;i++){const a=Math.PI*(1.0+i/10);el(Math.cos(a)*96,-12+Math.sin(a)*82,42,42,body,INK,7)}el(0,-38,98,76,body);
  el(0,16,92,86,'#7a626c',INK,8);for(let i=-2;i<3;i++)el(i*36,-62+Math.abs(i)*6,28,26,body);eyes(40,2,27,t,o);el(0,44,14,9,'#ffb3c7');mouth(70,36,o.m);
  at(74,-92,1,1,.3,()=>{path('M0 0 l-40 -26 v52 z M0 0 l40 -26 v52 z','#ff6fa5',INK,6);el(0,0,13,13,'#ff9dc2',INK,5)})}
 if(k=='duck'){path('M-8 -104 q-20 -50 14 -56 q-8 24 6 28 q14 -22 30 -14 q-22 14 -18 42 z',body,INK,7);el(0,0,112,108,body,INK,8);eyes(44,-22,30,t,o);
  if(o.m>.12){el(0,48+22*o.m,46,18+20*o.m,'#e87a12',INK,6);el(0,50+18*o.m,30,8+12*o.m,'#7c1f35')}el(0,38,66,22,'#ff9f2e',INK,7);el(-14,32,5,4,'#b5600a');el(14,32,5,4,'#b5600a')}
 if(k=='pig'){for(const q of[-1,1])path(`M${q*48} -92 Q${q*82} -160 ${q*122} -126 Q${q*122} -74 ${q*94} -52 z`,tip,INK,7);el(0,0,122,110,body,INK,8);eyes(52,-24,28,t,o);el(0,26,50,35,'#ff8fae',INK,7);el(-18,26,9,14,'#b84a6b');el(18,26,9,14,'#b84a6b');mouth(80,36,o.m);
  path('M-70 -96 Q0 -128 70 -96 L46 -108 Q38 -176 0 -176 Q-38 -176 -46 -108 z','#44b678',INK,7);path('M-46 -112 Q0 -132 46 -112','#fff','#fff',10)}
 if(k=='pip'){path('M-14 -98 q-18 -44 8 -50 q0 18 8 20 q8 -24 26 -14 q-14 14 -10 42 z','#ffb703',INK,7);el(0,0,108,102,body,INK,8);eyes(42,-14,30,t,o);
  if(o.m>.12)path(`M-30 34 Q0 ${54+50*o.m} 30 34 z`,'#e0701a',INK,6);path('M-34 32 Q0 8 34 32 Q0 48 -34 32 z','#ff9326',INK,6)}
 if(k!='duck'||1)for(const q of[-1,1]){g.globalAlpha=.55;el(q*(k=='sheep'?66:82),k=='cow'?22:28,18,12,'#ff8a9a');g.globalAlpha=1}});
 // accessories
 if(k=='cow'){path('M-78 -192 Q0 -150 78 -192',null,INK,22);path('M-78 -192 Q0 -150 78 -192',null,'#e8483f',11);el(0,-150,24,24,'#ffc93c',INK,6);el(0,-142,6,6,INK)}
 if(k=='duck'){path('M-76 -190 Q0 -150 76 -190 Q0 -168 -76 -190 M-50 -178 L0 -112 L50 -178 Q0 -158 -50 -178 z','#2f9be8',INK,6)}
 if(k=='pip'){path('M-78 -196 Q0 -152 78 -196',null,INK,28);path('M-78 -196 Q0 -152 78 -196',null,'#e8483f',16);path('M40 -172 l26 62 l-34 4 l-12 -56 z','#e8483f',INK,6)}
 });}

// ---------- world ----------
function sky(t,dusk){const G=g.createLinearGradient(0,0,0,800);const mix=(a,b)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],dusk)))})`;
 G.addColorStop(0,mix([74,186,245],[122,92,190]));G.addColorStop(1,mix([203,241,255],[255,190,140]));g.fillStyle=G;g.fillRect(-400,-400,W+800,H+800);
 at(250,lerp(190,330,dusk),1,1,0,()=>{for(let i=0;i<12;i++)at(0,0,1,1,i/12*TAU+t*.15,()=>rr(-11,-168-6*Math.sin(TAU*t/B/2),22,42,11,'#ffd84d'));el(0,0,105,105,'#ffd84d','#ffb52e',8);
  for(const q of[-1,1]){g.beginPath();g.arc(q*34,-8,13,Math.PI*1.1,Math.PI*1.9);g.strokeStyle='#a8620e';g.lineWidth=7;g.lineCap='round';g.stroke();el(q*58,20,14,10,'#ff9d5c')}g.beginPath();g.arc(0,12,30,.15*Math.PI,.85*Math.PI);g.stroke()});
 g.globalAlpha=.95;[[600,130,1,12],[1350,210,.8,9],[1750,100,1.1,14],[60,330,.6,7]].forEach(([x,y,s,v])=>at((x+t*v+300)%2500-300,y,s,s,0,()=>{for(const[a,b,r]of[[-85,14,48],[-28,-18,66],[45,-6,58],[100,18,42]])el(a,b,r,r,'#fff');rr(-125,10,265,54,27,'#fff')}));g.globalAlpha=1;
 const hill=(c,y,a,f,p)=>{g.beginPath();g.moveTo(-400,H+400);for(let x=-400;x<=W+400;x+=40)g.lineTo(x,y+a*Math.sin(x*f+p));g.lineTo(W+400,H+400);g.fillStyle=c;g.fill()};
 hill(mix([150,217,122],[150,160,120]),650,60,.0032,1);
 for(const[x,y,s]of[[120,690,1],[330,640,.75],[1600,650,.85],[1800,700,1.1]])at(x,y,s,s,.02*Math.sin(t*1.5+x),()=>{rr(-15,-60,30,90,10,'#9a6540',INK,6);el(0,-125,80,88,mix([75,176,92],[84,130,92]),INK,7);for(const[a,b]of[[-30,-150],[28,-120],[-12,-95],[36,-165]])el(a,b,11,11,'#ff5a4f')});
 hill(mix([116,199,91],[120,150,96]),770,28,.0041,2.6);
 g.strokeStyle='#fff';for(const X of[-300,1420])for(let i=0;i<9;i++)rr(X+i*95,735,24,110,8,'#fff','#d8c7b0',4);for(const X of[-320,1400])for(const y of[762,806])rr(X,y,860,20,8,'#fff','#d8c7b0',4);
 hill(mix([92,184,78],[98,140,86]),862,12,.005,0);
 g.beginPath();g.moveTo(800,840);g.lineTo(1120,840);g.quadraticCurveTo(1230,960,1420,1500);g.lineTo(500,1500);g.quadraticCurveTo(690,960,800,840);g.fillStyle=mix([244,214,150],[222,170,130]);g.fill();
 for(let i=0;i<26;i++){const x=rnd(i)*2100-90,y=890+rnd(i+50)*170;if(Math.abs(x-960)<330)continue;at(x,y,.8+rnd(i+9)*.5,undefined,.12*Math.sin(t*2+i),()=>{path('M0 0 V34',null,'#3f9142',6);for(let a=0;a<5;a++)el(Math.cos(a/5*TAU)*13,Math.sin(a/5*TAU)*13,10,10,['#fff','#ff8fb8','#ffd84d','#b79cff'][i%4]);el(0,0,8,8,'#ff9f2e')})}}
function barn(t,open,o={}){at(960+(o.shake||0),850,1,1+(o.pulse||0),0,()=>{
 path('M-400 0 V-370 L-290 -560 L0 -680 L290 -560 L400 -370 V0 z','#e04b41',INK,10);g.save();g.clip(new Path2D('M-396 0 V-368 L-288 -556 L0 -674 L288 -556 L396 -368 V0 z'));g.strokeStyle='rgba(120,20,20,.22)';g.lineWidth=5;for(let x=-360;x<400;x+=60){g.beginPath();g.moveTo(x,0);g.lineTo(x,-700);g.stroke()}g.restore();
 path('M-425 -362 L-305 -572 L0 -700 L305 -572 L425 -362',null,INK,50);path('M-425 -362 L-305 -572 L0 -700 L305 -572 L425 -362',null,'#fff4e0',32);
 el(0,-520,72,72,'#5a2a24','#fff4e0',22);el(0,-520,83,83,null,INK,6);g.save();g.beginPath();g.arc(0,-520,61,0,TAU);g.clip();for(let i=0;i<14;i++)at(-65+i*10,-458,1,1,(rnd(i)-.5)*1.1,()=>rr(-5,-52,10,60,5,i%2?'#ffd86b':'#f2b93b'));if(o.loft)o.loft();g.restore();
 rr(-200,-430,400,432,14,'#3a1c22','#fff4e0',26);rr(-214,-444,428,446,18,null,INK,6);
 g.save();g.beginPath();g.rect(-187,-417,374,417);g.clip();if(open>.02){const G=g.createRadialGradient(0,-180,40,0,-180,300);G.addColorStop(0,`rgba(255,214,110,${.9*(o.glow??1)})`);G.addColorStop(1,'rgba(120,50,30,.2)');g.fillStyle=G;g.fillRect(-190,-420,380,420)}if(o.inside)o.inside();g.restore();
 for(const q of[-1,1]){g.save();g.translate(q*187,0);g.scale(-q*Math.max(.02,Math.cos(open*2.0)),1);g.transform(1,-Math.sin(open*2)*.10,0,1,0,0);const d=187;rr(0,-417,d,417,6,'#c93a35',INK,7);for(const[a,b,w,h]of[[0,-417,d,30],[0,-30,d,30],[0,-417,28,417],[d-28,-417,28,417],[0,-224,d,28]])rr(a,b,w,h,4,'#fff4e0');path(`M28 -30 L${d-28} -196 M28 -224 L${d-28} -387`,null,'#fff4e0',22);el(d-14,-232,11,11,'#ffc93c',INK,5);g.restore()}
 })}
function burst(t,c1,c2,a){g.save();g.globalAlpha=a;for(let i=0;i<20;i++){g.beginPath();g.moveTo(960,520);const p=i/20*TAU+t*.12;g.arc(960,520,1500,p,p+TAU/20);g.closePath();g.fillStyle=i%2?c1:c2;g.fill()}g.restore()}
function confetti(t,dt,seed){if(dt<0||dt>5)return;for(let i=0;i<70;i++){const a=-Math.PI*rnd(i+seed),v=500+rnd(i+seed+99)*900,k=1-Math.exp(-dt*1.6);const x=960+Math.cos(a)*v*k,y=560+Math.sin(a)*v*.75*k+130*dt*dt;g.globalAlpha=1-ss(3.5,5,dt);at(x,y,1,Math.cos(dt*5+i),i+dt*2,()=>rr(-12,-9,24,18,5,['#ff5a5f','#ffd23f','#3bceac','#4aa8ff','#c77dff'][i%5]))}g.globalAlpha=1}
function notesFx(t,x,y,a){for(let i=0;i<4;i++){const p=((t*.45+i/4)%1);g.globalAlpha=a*Math.sin(Math.PI*p);txt(i%2?'♪':'♫',x+(i-1.5)*95+30*Math.sin(p*6+i),y-240*p,74,['#ff5a5f','#ffb703','#2f9be8','#b57bee'][i],'#fff',.2)}g.globalAlpha=1}

// ---------- lyrics ----------
function sung(sec,t){for(const l of sec.lines)for(const w of l.words)if(t>=w.t&&t<w.t+w.d){const p=(t-w.t)/w.d;return cl(Math.sin(Math.PI*Math.min(1,p*1.12+.08))*1.15,0,1)}return 0}
function lyrics(sec,t,color){const L=sec.lines.find(l=>t>=l.t-.12&&t<l.end-.12)||(t<sec.start+.2?sec.lines[0]:null);if(!L)return;
 const ws=[];for(const w of L.words){const h=/-$/.test(w.w);ws.push({s:w.w.replace(/-$/,''),t:w.t,d:w.d,sp:!h})}
 g.font='700 84px Fredoka';const sp=26;let tot=0;ws.forEach((w,i)=>{w.wd=g.measureText(w.s).width;tot+=w.wd+(w.sp&&i<ws.length-1?sp:0)});
 const k=Math.min(1,1640/tot),y=985,pop=back((t-L.t+.12)/.25);at(960,y,.9+.1*pop,undefined,0,()=>{rr(-tot*k/2-60,-66,tot*k+120,132,66,'rgba(255,255,255,.96)',color,9)});
 let x=960-tot*k/2,ball=null;ws.forEach((w,i)=>{const on=t>=w.t,act=on&&t<w.t+w.d,p=cl((t-w.t)/.18),j=act?Math.sin(Math.PI*p)*14:0;txt(w.s,0,0,0,'#0000',null);at(x+w.wd*k/2,y-j+4,k*(act?1.08:1),undefined,0,()=>txt(w.s,0,0,84,on?color:'#5b4a55',null));
  if(act){const n=ws[i+1],nx=n?x+w.wd*k+(w.sp?sp*k:0)+n.wd*k/2:x+w.wd*k/2,q=(t-w.t)/w.d;ball=[lerp(x+w.wd*k/2,nx,q),y-92-Math.sin(Math.PI*q)*34]}x+=(w.wd+(w.sp?sp:0))*k});
 if(ball){el(ball[0],ball[1],20,20,'#ffd23f',INK,6);el(ball[0]-6,ball[1]-7,5,5,'#fff')}}
function bubble(s,x,y,k,color,size=150,rot=-.06){if(k<=0)return;at(x,y,back(k),undefined,rot,()=>txt(s,0,0,size,color,'#fff',.26))}

const PLACE={cow:[330,.72],sheep:[1590,.72],duck:[110,.62],pig:[1810,.62]};
function friends(t,n,o={}){KINDS.slice(0,n).map((k,i)=>[k,i]).sort((a,b)=>PLACE[a[0]][1]-PLACE[b[0]][1]).forEach(([k,i])=>{const[x,s]=PLACE[k];animal(k,x,s>.7?925:880,s,t+i*.13,{hop:beat(t+i*B/4)*.5,look:x<960?1:-1,...o})})}
const cam=(z,cx,cy,fn)=>{g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cx,-cy);fn();g.restore()};
const loftEyes=(t,k)=>()=>{};
function silhouette(k,t,s,o){const main=g,off=silhouette.c||(silhouette.c=new OffscreenCanvas(700,800));g=off.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,700,800);animal(k,350,740,s,t,{...o,wide:1});g.globalCompositeOperation='source-in';g.fillStyle='#2a1226';g.fillRect(0,0,700,800);g=main;g.drawImage(off,-350,-740)}
function peep(x,y,r,t,id){if((t+id*.7)%2.6<.14)return;for(const q of[-1,1]){el(x+q*r*1.25,y,r,r*1.15,'#fff');el(x+q*r*1.25+Math.sin(t*2+id)*r*.3,y+2,r*.55,r*.65,'#2b1a1a')}}

function hook(t){const kn=[.35,.85,1.35],hit=kn.reduce((m,k)=>Math.max(m,t>=k&&t<k+.3?1-(t-k)/.3:0),0);
 const z=t<4?lerp(1.75,1.95,ss(0,4,t)):lerp(1.95,1,back((t-4)/.7)*1),cy=t<4?640:lerp(640,540,cl((t-4)/.5));
 cam(Math.max(z,1),960,cy,()=>{sky(t,0);const cr=ss(1.9,2.4,t)*(1-ss(3.8,4,t))*.42;
  barn(t,cr+(t>=4?ss(4,4.3,t)*.0:0),{shake:hit*10*Math.sin(t*70),glow:.15,inside(){for(const[x,y,r,i]of[[0,-330,15,1],[-6,-240,19,2],[6,-150,16,3],[0,-70,13,4]])peep(x,y,r,t,i)}});
  const kk=t<4?1:0;if(t<4){animal('pip',735,915,.62,t,{arm:0,look:1,m:t>1.95&&t<3.7?.3+.5*Math.abs(Math.sin(t*11)):0,hop:hit*.4,wide:1})}});
 kn.forEach((k,i)=>{if(t>k&&t<1.95)bubble('KNOCK!',[1360,1480,1330][i],[230,430,640][i],(t-k)/.2,['#ff5a5f','#ffb703','#2f9be8'][i],130,[-.1,.08,-.05][i])});
 if(t>1.95&&t<4){bubble("Who's hiding?",1530,300,(t-1.95)/.3,'#e8483f',120);bubble('?',1500,540,(t-2.4)/.3,'#ffb703',260,.12*Math.sin(t*6))}
 if(t>=4){const e=t-4;friends(t,4,{arm:2,m:.0});title(t,e);animal('pip',960,935,.62,t,{arm:2,hop:beat(t)*.6,m:0})}}
function title(t,e){const a="WHO'S IN",b='THE BARN?',C=['#ff5a5f','#ffb703','#2fae66','#2f9be8','#b05be8'];for(const pass of[0,1]){let n=0;for(const[s,y,z]of[[a,190,190],[b,400,215]]){g.font=`700 ${z}px Fredoka`;const w=[...s].map(c=>g.measureText(c).width+20),T=w.reduce((p,q)=>p+q);let x=960-T/2;[...s].forEach((c,i)=>{const k=back((e-.05*n)/.35);if(e>.05*n&&c!=' '){const wx=x+w[i]/2,wy=y+10*Math.sin(t*5+n*.6);if(pass)at(wx,wy,k,undefined,0,()=>txt(c,0,0,z,C[n%5],'#fff',.16));else at(wx,wy,k,undefined,0,()=>txt(c,0,7,z,INK,INK,.27))}x+=w[i];n++})}}}

function draw(t){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.clearRect(0,0,W,H);
 if(t<SONG.hook){hook(t);return}
 const i=Math.max(0,S.findIndex(s=>t<s.end)),s=S[i]||S[S.length-1],e=t-s.start,u=e/(s.end-s.start);
 const idx=s.animal?KINDS.indexOf(s.animal):s.kind=='q'?KINDS.indexOf(S[i+1].animal):4,k=KINDS[idx],m=sung(s,t);
 if(s.kind=='q'){const kn=Math.floor(e/B)%4<3&&e<16?Math.max(0,1-(e%B)/.18):0;
  const bump=Math.floor(e/(4*B))%2==1?kn:0;
  cam(1.02+.10*ss(0,1,u),960,555,()=>{sky(t,0);barn(t,.06*bump,{shake:bump*7*Math.sin(t*60),glow:.15,inside(){peep(0,-250,19,t,idx)},loft(){const p=ss(6,7,e)*(1-ss(9.4,10,e))+ss(12,12.6,e);at(0,-395+(1-p)*150,.42,undefined,0,()=>{g.save();animal(k,0,120,.95,t,{look:Math.sin(t*2)});g.restore()})}});
   friends(t,idx,{m:0});
   animal('pip',720,935,.66,t,{m,arm:e>12?1:0,hop:beat(t)*.45,look:1,tilt:.04*Math.sin(TAU*t/B/2)})});
  if(e>12.2)for(let j=0;j<3;j++)bubble('?',[560,1330,1420][j],[330,300,520][j],(e-12.2-j*.4)/.3,['#ffb703','#2f9be8','#ff5a5f'][j],200,.15*Math.sin(t*5+j));
  lyrics(s,t,'#e8483f')}
 else if(s.kind=='guess'){const w=e>3.6?(e-3.6)*30:0;
  cam(lerp(1.12,1.75,ss(0,.8,e)),960,lerp(555,650,ss(0,.8,e)),()=>{sky(t,0);barn(t,.62*ss(.1,.6,e),{shake:w*Math.sin(t*60)*.6,glow:.75,inside(){const c=e<2?e:e-2,mm=c<.8?Math.sin(Math.PI*c/.8):0;at(0,8,1,1,0,()=>{silhouette(k,t,.80,{m:mm,hop:0});});at(0,8,1,1,0,()=>{const hy=-285*.80;for(const q of[-1,1]){el(q*42,hy-16,22,26,'#fff');el(q*42+5*Math.sin(t*3),hy-16,12,15,'#2b1a1a')}})}})});
  for(const[a,x,y,r]of[[.1,430,330,-.12],[2.1,1490,330,.1]]){const c=e-a;if(c>0&&c<1.75)bubble(SOUND[k],x,y+8*Math.sin(t*9),c/.22,COL[k],170,r)}
  for(let j=0;j<4;j++)el(840+j*80,985,24,24,e>=j?'#ffd23f':'rgba(255,255,255,.85)',INK,7)}
 else if(s.kind=='a'){const o=back(e/.45),last=e>12;const c1=COL[k];
  sky(t,0);burst(t,'#fff',c1,.22*ss(0,.6,e));cam(1.05,960,555,()=>{barn(t,1.0*cl(o,0,1.05),{glow:1});});
  friends(t,idx,{m:last?m:0,arm:last?2:0});
  animal('pip',PLACE.sheep[0]-250,945,.5,t+.2,{hop:beat(t)*.5,look:-1,arm:last?2:0,m:last?m:0});
  const z=lerp(.55,1.28,back(e/.6)),yy=lerp(850,915,back(e/.6)),big={cow:{arm:last?1:0,tilt:last?.12*Math.sin(Math.PI*(e-12)/2):.04*Math.sin(TAU*t/B/2)},sheep:{laugh:last,arm:last?2:0},duck:{clap:last||null},pig:{arm:last?2:1,tilt:last?.2*Math.sin(TAU*t/B/2):.04*Math.sin(TAU*t/B/2)}}[k];
  if(k!='duck'||!last)delete big.clap;
  animal(k,960+(k=='pig'&&last?70*Math.sin(TAU*t/B/4):0),yy,z,t,{m,hop:beat(t)*(last?.8:.4),...big});
  notesFx(t,960,480,.9*ss(2,3,e));confetti(t,e,idx*200);
  // the sound word pops whenever it is sung
  const said=s.lines.flatMap(l=>l.words).filter(w=>/moo|baa|quack|oink/.test(w.w)&&t>=w.t&&t<w.t+.9);const w=said[said.length-1];if(w&&e<12){const q=w.t*2%4<2?-1:1;bubble(SOUND[k],q<0?480:1440,300,(t-w.t)/.18,c1,150,q*.1)}
  lyrics(s,t,c1)}
 else{const d=s.kind=='f1'?0:s.kind=='f2'?ss(0,14,e)*.95:.95;sky(t,d);if(s.kind=='f1')burst(t,'#fff','#ffd23f',.18);cam(1,960,540,()=>barn(t,s.kind=='f1'?1:s.kind=='f2'?1-ss(12,14,e):0,{glow:1}));
  const out=s.kind=='outro',f2=s.kind=='f2';
  const X=[260,610,1310,1660],solo=s.kind=='f1'&&e>=12?(e<13?0:e<14?1:e<14.5?2:3):-1;
  KINDS.forEach((q,j)=>{const on=solo==j;animal(q,X[j],915,solo>=0?(on?1.02:.86):.92,t+j*.1,{m:solo>=0?(on?m:0):m,hop:beat(t+j*B/4)*(on?1:.5),arm:f2||out?1:on?2:0,flip:j>1?-1:1})});
  animal('pip',960,945,.68,t,{m:solo>=0?0:m,hop:beat(t)*.6,arm:f2||out?1:2});
  if(solo>=0)bubble(SOUND[KINDS[solo]],X[solo],330,(e-[12,13,14,14.5][solo])/.18,COL[KINDS[solo]],150);
  if(s.kind=='f1'){confetti(t,e,900);confetti(t,e-12,1300)}
  if(out){bubble('Sing it again!',960,250,e/.35,'#ff5a5f',190,-.03);notesFx(t,960,560,.9)}
  else lyrics(s,t,f2?'#8a4fd0':'#2f9be8');
  if(out){g.fillStyle=`rgba(30,15,40,${ss(5.2,6,e)})`;g.fillRect(0,0,W,H)}}
}
document.fonts.load('700 80px Fredoka').then(()=>{window.ready=1});
// YouTube thumbnail: peeking silhouette + big question, readable at phone size.
function thumb(){g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;const t=1.1;cam(1.5,1010,640,()=>{sky(t,0);burst(t,'#fff','#ffd23f',.25);barn(t,.9,{glow:1.2,inside(){silhouette('cow',t,.86,{m:0});const y=-285*.86-15;for(const q of[-1,1]){el(q*43,y,27,32,'#fff');el(q*43-7,y+3,15,19,'#2b1a1a')}}})});
 animal('pip',330,1050,1.35,t,{arm:2,m:.95,look:1,wide:1});txt("WHO'S",400,150,230,INK,INK,.32);txt("WHO'S",400,140,230,'#ffd23f','#fff',.16);txt('IN THERE',1220,955,220,INK,INK,.32);txt('IN THERE',1220,945,220,'#ff5a5f','#fff',.16);at(1600,330,1,1,.12,()=>{txt('?',0,10,520,INK,INK,.2);txt('?',0,0,520,'#2fae66','#fff',.1)})}
