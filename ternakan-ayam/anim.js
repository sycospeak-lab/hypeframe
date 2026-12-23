// Animasi ternakan ayam pedaging. render(t) deterministik: t dalam saat.
// ---- PARAMETER: tukar angka di sini ----
const P={lebar:40,panjang:400,luas:'16,000',ekor:20000,hari:35,kg28:'1.50',kg35:'2.14',tan:40,fcr:'1.55',pusingan:'5–6'};
const HOOK=5; // saat hook pembuka
const START=[0,...[0,6,20,32,40,48,58,70,78,86].map(x=>x+HOOK)];let END=93+HOOK;
const TITLE=['','','Tapak & perimeter','Bina reban','Persediaan','Anak ayam sampai','Brooding','Membesar','Pemantauan','Harvest',''];
// [mula, tamat, teks]
const CAP=[
[0.6,5.7,`Semuanya bermula dengan tanah kosong macam ni.`],
[6.3,10.7,`Mula-mula, settle dulu kebenaran merancang.`],
[10.8,14.7,`Lepas tu, ukur tapak, pagar keliling.`],
[14.8,17.95,`Pintu masuk ni kena jaga. Penyakit boleh masuk ikut sini.`],
[17.95,19.8,`Jadi, kena setup biosekuriti.`],
[20.4,26,`Reban kita jenis tertutup, ${P.lebar} × ${P.panjang} kaki.`],
[26.1,31.7,`Dah cukup semua: pad penyejuk, kipas, air, makanan.`],
[32.4,35.3,`Sebelum ayam masuk, cuci bagi bersih.`],
[35.4,39.7,`Tabur sekam, susun tempat makan dan minum.`],
[40.5,43.4,`Dah sampai pun!`],
[43.6,47.7,`${num(P.ekor)} ekor anak ayam.`],
[48.2,52.8,`Minggu pertama ni, kena jaga betul-betul.`],
[52.9,57.7,`Haba, air, makanan. Semua kena cukup.`],
[58.5,64.8,`Hari ke hari, nampak dia membesar.`],
[65.1,69.8,`Masuk hari ke-${P.hari}, dah 2 kilo lebih seekor.`],
[70.3,73.8,`Jangan lepas tangan. Tengok ayam hari-hari.`],
[73.9,77.7,`Ada masalah kecil, selesaikan cepat-cepat.`],
[78.3,82,`Dah cukup umur. Jom tangkap, jual!`],
[82.1,85.7,`Satu pusingan, boleh dapat ${P.tan} tan lebih.`],
].map(([a,b,s])=>[a+HOOK,b+HOOK,s]);

const cv=document.getElementById('c'),g=cv.getContext('2d'),V=/v$/.test(location.hash),W=V?1080:1920,H=V?1920:1080; // #v = menegak 9:16
cv.width=W;cv.height=H;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,k)=>a+(b-a)*k;
const lin=(t,a,b)=>cl((t-a)/(b-a)),io=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const seg=(t,a,b)=>io(lin(t,a,b)),pop=(t,a,d=.6)=>{const k=lin(t,a,a+d);return k<=0?0:k>=1?1:1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2)};
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,k)=>{a=hex(a);b=hex(b);return`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],k)))})`};
const INK='#23352d',CREAM='#fff8e7',YEL='#ffc83d',RED='#d9503f',ROOF='#c65f41',GRN='#7fb069';
const R=(x,y,w,h,c,r=0)=>{if(w<=0||h<=0)return;g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));g.fill()};
const C=(x,y,r,c,ry=r,rot=0)=>{if(r<=0||ry<=0)return;g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,rot,0,7);g.fill()};
const L=(pts,c,w=4,dash=[])=>{g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash);g.lineCap='round';g.lineJoin='round';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke();g.setLineDash([])};
const Poly=(pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill()};
const T=(s,x,y,sz,c=INK,al='center',w=700)=>{g.font=`${w} ${sz}px "Inter Display",Inter,sans-serif`;g.textAlign=al;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)};
const at=(x,y,s,f,rot=0)=>{if(s<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);f();g.restore()};
const fade=(a,f)=>{if(a<=0)return;g.save();g.globalAlpha*=cl(a);f();g.restore()};
function num(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,',')}
const chip=(s,x,y,k,bg=INK,fg=CREAM,sz=36)=>at(x,y,k,()=>{g.font=`700 ${sz}px "Inter Display"`;const w=g.measureText(s).width+sz*1.4;R(-w/2,-sz*.9,w,sz*1.8,bg,sz*.9);T(s,0,2,sz,fg)});
const card=(x,y,k,big,small,w=360)=>at(x,y,k,()=>{R(-w/2+6,-84,w,184,'#0002',26);R(-w/2,-92,w,184,CREAM,26);T(big,0,-20,68,INK,'center',800);T(small,0,46,30,'#5c6d63','center',600)});

function bird(x,y,s,a,ph,flip=1){ // a: 0 anak ayam .. 1 dewasa ; y = tapak kaki
 g.save();g.translate(x,y);g.scale(s*flip,s);
 const col=mix('#ffd54a','#fffdf6',cl(a*1.6)),sh=mix('#efb92b','#e4dfd0',cl(a*1.6)),bob=Math.abs(Math.sin(ph*2))*2;
 C(0,2,38,'#0002',7);
 L([[-8,-22],[-8+Math.sin(ph*3)*3,0],[2,0]],'#e98a2b',5);L([[10,-22],[10-Math.sin(ph*3)*3,0],[20,0]],'#e98a2b',5);
 g.translate(0,-bob);
 const peck=Math.pow(cl(Math.sin(ph)),4);
 Poly([[-28,-52],[-28-26*lerp(.5,1,a),-74-10*a],[-44,-38]],sh);
 C(0,-44,42,col,lerp(29,33,a));
 const hx=lerp(30,40,a)+peck*14,hy=lerp(-74,-98,a)+peck*50,hr=lerp(23,17,a);
 L([[22,-52],[hx-3,hy+4]],col,lerp(30,26,a));
 if(a>.25){const k=(a-.25)/.75;C(hx-9,hy-hr,8*k,RED,10*k);C(hx+1,hy-hr-3,8*k,RED,11*k);C(hx+10,hy-hr+2,6*k,RED,8*k);C(hx+13,hy+17,5*k,RED,9*k)}
 C(hx,hy,hr,col);Poly([[hx+hr-3,hy-5],[hx+hr+14,hy+2],[hx+hr-3,hy+8]],'#f08c2e');C(hx+7,hy-4,3.6,INK);
 C(-8,-44,23,sh,15,-.15);g.restore();
}
const cloud=(x,y,s)=>at(x,y,s,()=>{C(0,0,60,'#fffc',32);C(48,8,52,'#fffc',26);C(-50,10,46,'#fffc',22)});
function tree(x,y,s,sw=0){at(x,y,s,()=>{R(-9,-70,18,70,'#7a5638',4);C(sw,-110,52,'#4f8a55');C(-34+sw,-86,36,'#5b9a60');C(34+sw,-84,38,'#467d4d')})}
function sky(t,k=1){const q=g.createLinearGradient(0,0,0,800);q.addColorStop(0,mix('#e98f6b','#8fd0e0',k));q.addColorStop(1,mix('#ffd99a','#e7f6ee',k));g.fillStyle=q;g.fillRect(0,0,W,H);
 if(V){cloud(170+t*9,300,1.1);cloud(800+t*7,220,.8);cloud(560+t*8,765,.9);return}
 cloud(300+t*9,190,1.1);cloud(1050+t*7,130,.8);cloud(1600+t*8,250,1)}
function hills(){g.fillStyle='#9cc58b';g.beginPath();g.moveTo(0,730);for(let x=0;x<=W;x+=20)g.lineTo(x,690+Math.sin(x/240)*42+Math.sin(x/97)*12);g.lineTo(W,H);g.lineTo(0,H);g.fill();R(0,760,W,V?1200:320,GRN);}
function truck(x,y,s,t,load=0,col='#3b7d8c'){at(x,y,s,()=>{ // menghadap kanan, asal = tanah tengah
 C(0,2,260,'#0002',12);R(-250,-58,480,24,INK,6);
 for(let i=0;i<18;i++){if(i>=load)break;const cx=-242+(i%6)*52,cy=-94-Math.floor(i/6)*38;crate(cx,cy,48,34)}
 R(80,-190,140,140,col,18);R(150,-176,58,56,'#d8f0f4',8);R(206,-84,24,26,YEL,6);
 for(const wx of[-180,-100,160]){C(wx,-26,32,INK);C(wx,-26,14,'#cfd6d1');for(let j=0;j<3;j++){const a=x/32/s+j*2.09;L([[wx,-26],[wx+Math.cos(a)*12,-26+Math.sin(a)*12]],INK,3)}}})}
function crate(x,y,w,h){R(x,y,w,h,'#e4a72f',4);C(x+w*.32,y+h*.55,w*.15,'#fffdf6');C(x+w*.68,y+h*.55,w*.15,'#fffdf6');for(let i=1;i<4;i++)R(x+i*w/4-1.5,y+4,3,h-8,'#b37d16');R(x,y,w,5,'#c98f1f',2)}
function worker(x,y,s,t,o={}){at(x,y,s,()=>{const w=o.walk?Math.sin(t*7)*16:0;C(0,2,42,'#0002',8);
 L([[-9,-82],[-9+w,-8]],'#33566b',22);L([[9,-82],[9-w,-8]],'#33566b',22);R(-22+w,-20,32,22,o.boot||'#1f2b26',7);R(-2-w,-20,32,22,o.boot||'#1f2b26',7);
 R(-32,-178,64,108,'#f0f4ee',22);L([[-22,-160],[-34-w*.6,-104]],'#dfe6dc',18);
 L([[22,-160],[52,-126+(o.arm||0)]],'#dfe6dc',18);C(54,-124+(o.arm||0),10,'#b97a50');
 if(o.board){R(40,-160+(o.arm||0),46,60,'#8a5a34',5);R(45,-152+(o.arm||0),36,46,'#fff',3);for(let i=0;i<3;i++)R(50,-144+i*12+(o.arm||0),26,4,'#9db0a5')}
 C(0,-206,29,'#b97a50');R(-31,-234,62,24,'#2f7f68',12);R(4,-216,40,8,'#2f7f68',4);C(13,-204,3.5,INK);L([[7,-193],[13,-189],[20,-192]],INK,3)})}
const fan=(x,y,r,t,on=1)=>{C(x,y,r,'#46554d');C(x,y,r*.86,'#2b3832');for(let i=0;i<5;i++){g.save();g.translate(x,y);g.rotate(t*9*on+i*1.2566);C(r*.42,0,r*.4,'#c9d4cd',r*.15);g.restore()}C(x,y,r*.16,YEL)};

// ---- Pelan dari atas. Skala reban 2.6px = 1 kaki (tapak ialah ilustrasi) ----
function plan(t,o){
 const{fence=0,gate=0,house=0,dims=0,extra=0,road=1}=o;
 R(-600,-400,3000,2200,'#86b56e');for(let i=0;i<90;i++)C(rnd(i)*1920,rnd(i+500)*1080,10+rnd(i+9)*22,'#7bab64',5+rnd(i+9)*8);
 R(230,150,1460,710,'#c9b27c',16);for(let i=0;i<60;i++)C(260+rnd(i+40)*1400,180+rnd(i+80)*650,3+rnd(i)*5,'#b79f69');
 for(const[x,y,s]of[[90,240,1.1],[130,560,1],[80,880,1.2],[1800,220,1.1],[1840,560,.95],[1780,860,1.1],[420,95,.8],[900,85,.9],[1400,95,.8]]){C(x+8,y+10,56*s,'#0002');C(x,y,54*s,'#4f8a55');C(x-14*s,y-14*s,30*s,'#62a067')}
 if(road){R(1440,860,130,V?500:220,'#8d918c');for(let y=880;y<(V?1300:1080);y+=56)R(1501,y,8,30,CREAM)}
 if(gate>0){fade(gate,()=>{R(1440,530,130,330,'#a5a89f');R(700,530,760,90,'#a5a89f')})}
 if(house>0){const w=1040*house;R(412,342,w,104,'#0003',6);R(400,330,w,104,'#dfe5e0',6);R(400,330,w,50,'#c9d2cc',6);R(400,378,w,6,'#9aa8a0');for(let x=440;x<400+w;x+=40)R(x,332,2,100,'#b4c0b9')
  if(house>=1){R(386,336,16,92,'#57a6c4',4);for(let i=0;i<4;i++)fan(1450,345+i*25,11,t)}}
 if(extra>0){at(520,590,pop(extra,0,.3),()=>{R(-86,-52,190,120,'#0002',6);R(-95,-60,190,120,ROOF,6);R(-95,-4,190,6,'#8f3f29')});at(700,640,0,()=>{});
  at(800,700,pop(extra,.25,.3),()=>{C(6,8,46,'#0002');C(0,0,44,'#4b93b3');C(0,0,30,'#6fb4d0')});at(1010,484,pop(extra,.45,.3),()=>{C(6,8,36,'#0002');C(0,0,34,'#e7ebe6');C(0,0,12,'#aab5ae')});
  at(1320,740,pop(extra,.65,.3),()=>{R(-60,-38,130,86,'#0002',6);R(-65,-44,130,86,'#3b7d8c',6);R(-65,-4,130,5,'#285d69')});
  fade(V?0:lin(extra,.8,1),()=>{T('Stor',520,680,28);T('Tangki air',800,770,28);T('Silo',1062,486,28,INK,'left');T('Pejabat',1320,812,28)})}
 if(fence>0){const pts=[[1440,860],[230,860],[230,150],[1690,150],[1690,860],[1570,860]],len=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])),tot=len.reduce((a,b)=>a+b);let d=tot*fence,run=[pts[0]];
  for(let i=0;i<len.length&&d>0;i++){const k=Math.min(1,d/len[i]);run.push([lerp(pts[i][0],pts[i+1][0],k),lerp(pts[i][1],pts[i+1][1],k)]);d-=len[i]}
  L(run.map(p=>[p[0]+6,p[1]+7]),'#0003',8);L(run,CREAM,9);let s=0,dd=tot*fence;for(let i=0;i<len.length;i++){for(let q=0;q<len[i];q+=60){if(s+q>dd)break;const k=q/len[i];R(lerp(pts[i][0],pts[i+1][0],k)-7,lerp(pts[i][1],pts[i+1][1],k)-7,14,14,INK,3)}s+=len[i]}
  if(fence<1){const e=run[run.length-1];C(...e,20,YEL);C(...e,9,INK)}}
 if(gate>0){at(1440,860,gate,()=>R(0,-8,62,16,RED,4));at(1570,860,gate,()=>R(-62,-8,62,16,RED,4))}
 if(dims>0)fade(dims,()=>{const x2=400+1040*dims;L([[400,290],[x2,290]],INK,4);L([[400,276],[400,304]],INK,4);L([[x2,276],[x2,304]],INK,4);chip(`${P.panjang} kaki`,920,290,1);L([[345,330],[345,434]],INK,4);L([[331,330],[359,330]],INK,4);L([[331,434],[359,434]],INK,4);if(!V)chip(`${P.lebar} kaki`,345,476,1,INK,CREAM,28)})
}
function litter(k){R(0,760,W,V?800:320,'#b9aa94');if(k>0){g.save();g.beginPath();g.rect(0,0,W*k,H);g.clip();R(0,750,W,V?810:330,'#dcb673');for(let i=0;i<(V?620:420);i++)C(rnd(i)*W,758+rnd(i+700)*(V?790:310),7,rnd(i+3)>.5?'#c99f58':'#ecca8b',2.4,rnd(i+5)*3);g.restore()}}
function inside(t,o={}){const{lit=1,eq=1,heat=0,warm=0}=o;
 R(0,0,W,H,mix('#dfe8e2','#f7dfb8',warm));Poly([[0,0],[W,0],[W,120],[W/2,40],[0,120]],mix('#aebcb3','#c9a878',warm));
 for(let x=60;x<W;x+=300){R(x,80,18,680,mix('#c2cec6','#ddbd8d',warm))}
 R(0,520,W,240,mix('#cbd7cf','#e8c998',warm));R(0,516,W,8,'#94a59b');
 for(let i=0;i<(V?3:4);i++)fan((V?730:1430)+i*130,300,54,t);
 for(let i=0;i<10;i++)R(40+i*44,240,36,140,i%2?'#63b0cb':'#57a2bd',4);R(30,228,456,14,'#4a6f7c',4);
 litter(lit);
 if(eq>0){const dy=lerp(-500,0,eq);g.save();g.translate(0,dy);R(0,690,W,10,'#7f8f87');for(let x=90;x<W;x+=150){R(x-2,700,4,26,'#7f8f87');C(x,730,6,RED)}
  R(0,836,W,12,'#8d9992',5);for(let x=165;x<W;x+=190){R(x-4,846,8,24,'#8d9992');Poly([[x-22,866],[x+22,866],[x+40,888],[x-40,888]],RED);R(x-42,886,84,14,'#b33c2e',6)}g.restore()}
 if(heat>0)for(const x of V?[220,540,860]:[600,960,1320]){const y=lerp(-200,250,cl(heat));fade(heat*(.75+.06*Math.sin(t*3+x)),()=>{const q=g.createRadialGradient(x,y+60,20,x,y+330,470);q.addColorStop(0,'#ffb02ecc');q.addColorStop(1,'#ffb02e00');g.fillStyle=q;g.fillRect(x-500,y-150,1000,990)});L([[x,V?-400:0],[x,y]],INK,5);Poly([[x-34,y],[x+34,y],[x+88,y+52],[x-88,y+52]],'#54645b');R(x-78,y+52,156,12,'#ff7a2e',6)}
}
function flock(t,n,a,s,o={}){const arr=[];for(let i=0;i<n;i++){const u=(i+.5)/n;arr.push([((i*.618)%1)*1840+40+Math.sin(t*.5+i)*18,800+rnd(i+21)*215,i])}arr.sort((p,q)=>p[1]-q[1]);
 for(const[x,y,i]of arr){const k=o.pop?pop(o.pop,(i/n)*.7,.3):1;if(k>0)bird(x,y,s*k*lerp(.82,1.15,(y-800)/215),a,t*(1.2+rnd(i)*.9)+i*2.3,rnd(i+77)>.5?1:-1)}}
function shed(t,o={}){const{post=1,wall=1,roof=1,pad=1,fans=1,silo=1}=o,x=330,w=V?900:1240,y=470,b=790,door=V?290:560;
 R(x-20,b,w+40,16,'#b8bdb6',4);for(let i=0;i<=8;i++){const k=pop(post*1.6,i*.07,.6);R(x+i*w/8-7,b-(b-y)*k,14,(b-y)*k,'#6e7d75')}
 R(x,y+20,w*wall,b-y-20,'#e6ece7');for(let q=x+30;q<x+w*wall;q+=30)R(q,y+20,2,b-y-20,'#d2dbd4');if(wall>=1){R(x+door,y+130,120,b-y-130,'#3b7d8c',6);C(x+door+100,y+230,6,YEL)}
 if(roof>0){g.save();g.translate(0,-(1-roof)*500);g.globalAlpha=cl(roof*2);Poly([[x-46,y+26],[x+60,y-86],[x+w-60,y-86],[x+w+46,y+26]],ROOF);for(let i=1;i<20;i++)L([[x+60+i*(w-120)/20,y-82],[x-46+i*(w+92)/20,y+22]],'#a94c32',3);R(x-50,y+20,w+100,14,'#8f3f29',5);g.restore()}
 if(pad>0){at(x+150,y+170,pad,()=>{R(-110,-70,220,150,'#3f6c7b',6);for(let i=0;i<8;i++)R(-102+i*26,-62,21,134,i%2?'#63b0cb':'#7cc4dc',3)});}
 for(let i=0;i<3;i++){const k=pop(fans,i*.15,.6);at(x+w-(V?375:330)+i*116,y+170,k,()=>fan(0,0,50,t))}
 if(silo>0)at(V?1375:1740,b,silo,()=>{for(const q of[-56,56])L([[q,-150],[q*1.1,0]],'#6e7d75',9);R(-72,-400,144,210,'#f1f3ee',10);Poly([[-72,-196],[72,-196],[16,-110],[-16,-110]],'#d5dcd5');Poly([[-72,-396],[0,-450],[72,-396]],'#c9d2cb');T('MAKANAN',0,-300,25)})
}

const S=[
(t)=>{ // HOOK
 const k=seg(t,.9,2.1),q=seg(t,3.55,3.8);
 R(0,0,W,H,'#2f7288');g.save();g.translate(960,640);g.rotate(t*.12);for(let i=0;i<14;i++){g.rotate(Math.PI/7);Poly([[0,0],[1500,-150],[1500,150]],'#3a8098')}g.restore();
 R(0,880,W,200,'#dcb673');
 if(t>2.3)for(let r=0;r<4;r++)for(let i=0;i<13;i++){const j=r*13+i;bird(i*158+(r%2)*79-20,800+r*88,pop(t,2.3+rnd(j)*.45,.3)*(1.15+r*.16),1,t*2+j,rnd(j)>.5?1:-1)}
 const sh=t<2.1&&t>.9?Math.sin(t*70)*5*k*(1-k)*4:0;
 bird(960+sh,930,lerp(3.1,4.5,k)*(1+.1*Math.sin(Math.PI*lin(t,2.05,2.35))),k,t*1.6);
 const big=(s,p,c=CREAM)=>at(960,170,p,()=>T(s,0,0,190,c,'center',800));
 if(t<2.3){big('Hari '+Math.floor(lerp(1,P.hari,k)+.01),1);if(t>1.95)chip(P.kg35+' kg',1480,560,pop(t,1.95,.3),RED,CREAM,72)}
 else big('× '+num(P.ekor)+' ekor',pop(t,2.3,.35),YEL);
 if(q>0){fade(q,()=>R(0,0,W,H,'rgba(35,53,45,.9)'));at(960,540,pop(t,3.6,.35),()=>{T('Macam mana nak',0,-80,140,CREAM,'center',800);T('sampai ke sini?',0,80,140,YEL,'center',800)})}},
(t)=>{const k=seg(t,.2,5);sky(t,k);C(1330,lerp(840,330,k),96,'#fff0b8');C(1330,lerp(840,330,k),76,YEL);hills();R(0,830,W,250,'#c9b27c');for(let i=0;i<70;i++)C(rnd(i)*W,850+rnd(i+80)*200,4+rnd(i)*8,'#b79f69',3);
 tree(170,800,1.4,Math.sin(t)*4);tree(1780,800,1.6,Math.sin(t+1)*4);tree(1610,785,1,Math.sin(t+2)*3);
 fade(lin(t,.7,1.5),()=>{const y=lerp(40,0,seg(t,.7,1.7));T('Dari tanah kosong',140,330+y,112,INK,'left',800);T('ke harvest',140,452+y,112,'#a5402a','left',800);T('Perjalanan satu pusingan ayam pedaging',146,556+y,40,INK,'left',600)})},
(t)=>{plan(t,{fence:seg(t,5,9.4),gate:pop(t,9.6)});
 if(t<5.2)at(960,500,pop(t,.8)*(1-seg(t,4.6,5.1)),()=>{R(-232,-292,480,600,'#0003',18);R(-240,-300,480,600,CREAM,18);T('KEBENARAN',0,-220,46);T('MERANCANG',0,-168,46);for(let i=0;i<5;i++)R(-170,-100+i*44,(i==4?200:340)*seg(t,1.2+i*.25,1.8+i*.25),14,'#c8d1c8',7);at(70,190,pop(t,3,.4),()=>{g.strokeStyle=RED;g.lineWidth=10;g.beginPath();g.roundRect(-140,-50,280,100,14);g.stroke();T('LULUS',0,3,62,RED,'center',800)},-.14)});
 if(t>9.6){chip('Pintu masuk',1300,800,pop(t,10),RED);const x=1505,y=lerp(1150,650,seg(t,10.6,13));R(x-30,y-60,60,120,'#3b7d8c',10);R(x-24,y-46,48,26,'#d8f0f4',5);
  if(y<960&&y>760)for(let i=0;i<14;i++)C(x+(i%2?1:-1)*(62-((t*90+i*17)%50)),860+rnd(i)*60-30,5,'#8fd6ee');chip('Sembur tayar',1705,935,pop(t,11.4),'#2f7288',CREAM,28)}},
(t)=>{if(t<6)plan(t,{fence:1,gate:1,house:seg(t,.6,2.4),dims:seg(t,2.3,3.2),extra:lin(t,3.4,4.9)}),0;
 else{const u=t-6;sky(t);hills();R(0,790,W,290,'#c9b27c');shed(t,{post:lin(u,.1,1),wall:seg(u,.7,1.6),roof:seg(u,1.3,2.2),pad:pop(u,2.3),fans:lin(u,2.6,3.5),silo:pop(u,3.4)});
  chip('Pad penyejuk',480,855,pop(u,2.6),'#2f7288',CREAM,32);chip('Kipas ekzos',1355,855,pop(u,3.1),'#2f7288',CREAM,32);
  if(u>2.6)for(let i=0;i<5;i++){const k=((u*.35+i/5)%1);fade(Math.sin(k*3.14)*.9,()=>{const x=lerp(600,1080,k);L([[x,560],[x+46,560]],'#57a6c4',7);L([[x+32,547],[x+48,560],[x+32,573]],'#57a6c4',7)})}
  card(960,240,pop(u,.8),`${P.luas} ka²`,'keluasan lantai reban',480)}},
(t)=>{inside(t,{lit:seg(t,3.4,5.2),eq:seg(t,5,6.4)});
 const x=lerp(-150,1500,lin(t,.3,3.6));if(t<4){worker(x,955,1.6,t,{walk:1,arm:Math.sin(t*5)*14});for(let i=0;i<46;i++){const k=(t*1.3+i/46)%1;fade(1-k,()=>C(x+90+k*330,760+Math.sin(i*9)*k*130-20,5+k*12,'#c5edf7'))}}
 else{worker(lerp(-150,1180,lin(t,3.6,5.6)),955,1.6,t,{walk:t<5.6,arm:10})}
 chip('Basmi kuman',960,200,pop(t,.5)*(1-seg(t,3,3.4)),'#2f7288',CREAM,44);chip('Tabur sekam',960,200,pop(t,3.7)*(1-seg(t,5.2,5.5)),'#9a6a24',CREAM,44);chip('Siap untuk ayam masuk',960,200,pop(t,6),'#2f7f68',CREAM,44)},
(t)=>{if(t<3.4){sky(t);hills();R(0,790,W,290,'#c9b27c');shed(t);truck(lerp(-400,900,1-Math.pow(1-lin(t,.1,2.6),3)),925,1.35,t,12,'#d98b2b')}
 else{const u=t-3.4;inside(t,{heat:1,warm:.7});flock(t,44,0,.72,{pop:lin(u,.2,2.4)});}
 card(960,470,pop(t,3.6),num(P.ekor*seg(t,3.7,6.2))+' ekor','anak ayam masuk',520)},
(t)=>{inside(t,{heat:1,warm:1});flock(t,46,0,lerp(.72,.86,t/10));
 card(230,215,pop(t,.8),'Hari 1–7','minggu pertama',360);
 at(1690,250,pop(t,1.4),()=>{R(-170,-150,340,330,CREAM,26);R(-122,-110,34,200,'#dfe5e0',17);C(-105,104,32,RED);const h=175*seg(t,1.8,3.4);R(-114,104-h,18,h,RED,9);T('32–34°C',45,-28,50,INK,'center',800);T('suhu awal',45,28,30,'#5c6d63','center',600)});
 if(t>5){chip('Haba',600,440,pop(t,5.1),'#c2541d',CREAM,36);chip('Air',960,640,pop(t,5.7),'#2f7288',CREAM,36);chip('Makanan',1440,640,pop(t,6.3),RED,CREAM,36)}},
(t)=>{const k=lin(t,.6,8.6),day=lerp(7,P.hari,k),a=cl((day-7)/26);inside(t,{warm:.6*(1-a)});flock(t,Math.round(lerp(46,32,0)),a,lerp(.86,1.3,a));
 card(250,215,pop(t,.3),'Hari '+Math.floor(day+.01),'umur ayam',340);
 at(1400,280,pop(t,.6),()=>{R(-450,-225,900,450,CREAM,28);T('Berat purata (kg)',-400,-180,30,'#5c6d63','left',600);
  const w=[[0,.04],[7,.19],[14,.48],[21,.93],[28,1.501],[35,2.144]],X=d=>-390+d/35*640,Y=v=>150-v/2.144*250;L([[-390,152],[270,152]],'#b9c4bc',4);
  const pt=[];for(let d=0;d<=day;d+=.5){let i=Math.min(4,Math.floor(d/7)),q=(d-w[i][0])/7;const m=j=>j<=0?.15:j>=5?.65:(w[j+1][1]-w[j-1][1])/2,p0=w[i][1],p1=w[i+1][1];const v=(2*q**3-3*q*q+1)*p0+(q**3-2*q*q+q)*m(i)+(-2*q**3+3*q*q)*p1+(q**3-q*q)*m(i+1);pt.push([X(d),Y(v)])}
  Poly([...pt,[pt[pt.length-1][0],150],[-390,150]],'#ffc83d55');L(pt,'#d98b2b',9);C(...pt[pt.length-1],14,RED);
  for(const d of[7,14,21,28,35])T(d,X(d),182,26,'#5c6d63','center',600);
  if(day>=28)at(X(28)-20,Y(1.501)-38,pop((day-28)*.4,0),()=>T(P.kg28,-24,0,42,INK,'center',800));if(day>=34.9)at(340,Y(2.144)+10,pop(t,8.5),()=>{T(P.kg35,-2,0,68,'#a5402a','center',800);T('kg/ekor',0,50,28,'#5c6d63','center',600)})});
 chip(`FCR ±${P.fcr}: makanan (kg) bagi setiap kg berat`,960,590,pop(t,9),INK,CREAM,34)},
(t)=>{inside(t,{});flock(t,22,.85,1.15);const x=lerp(-160,560,1-Math.pow(1-lin(t,.2,2.6),2));worker(x,962,1.8,t,{walk:t<2.4,board:1,arm:Math.sin(t*4)*4});
 at(1330,300,pop(t,.8),()=>{R(-420,-240,840,510,CREAM,28);T('Rekod harian',-370,-185,42,INK,'left',800);['Suhu & pengudaraan','Makanan & air','Kesihatan & kematian','Celup kasut sebelum masuk'].forEach((s,i)=>{const y=-100+i*86;R(-370,y-26,52,52,'#dfe7df',12);T(s,-290,y,38,INK,'left',600);const k=seg(t,1.8+i*1.05,2.2+i*1.05);if(k>0){R(-370,y-26,52,52,'#2f7f68',12);L([[-357,y],[-347,y+12],[-347+18*k,y+12-24*k]],'#fff',7)}})})},
(t)=>{sky(t,1);hills();R(0,790,W,290,'#c9b27c');shed(t);const go=t>5.6?Math.pow(t-5.6,2.4)*330:0,n=Math.floor(lin(t,.8,4.8)*18);
 truck(1050+go,930,1.4,t,n);
 if(t<4.9)for(let i=0;i<18;i++){const k=lin(t,.45+i*.222,.8+i*.222);if(k>0&&k<1){const tx=1050+(-242+(i%6)*52)*1.4,ty=930+(-94-Math.floor(i/6)*38)*1.4;crate(lerp(480,tx,k),lerp(825,ty,k)-Math.sin(k*3.14)*130,67,48)}}
 worker(420,945,1.45,t,{arm:t<5?Math.sin(t*14)*22:-46});if(t<4.6){crate(500,895,67,48);crate(500,845,67,48)}
 card(560,215,pop(t,.7),`${P.kg35} kg`,'berat purata seekor',400);card(1030,215,pop(t,3.8),(t>5.35?'> ':'')+Math.round(P.tan*seg(t,3.9,5.4))+' tan','anggaran berat hidup',440)},
(t)=>{plan(t,{fence:1,gate:1,house:1,extra:1});R(0,0,W,H,`rgba(35,53,45,${.86*seg(t,.4,1.1)})`);
 fade(lin(t,.7,1.3),()=>{T('Satu pusingan selesai.',960,410,104,CREAM,'center',800);T('Pusingan baru bermula.',960,540,104,YEL,'center',800);T(`Cuci, rehat reban, mula semula: ${P.pusingan} pusingan setahun`,960,680,42,CREAM,'center',600)})}
];
function hudV(t,i){if(TITLE[i])fade(seg(t-START[i],.4,.9),()=>{const s=`${i-1}  ${TITLE[i]}`;g.font='700 38px "Inter Display"';const w=g.measureText(s).width+60;R(60,112,w,72,INK,36);T(s,90,149,38,CREAM,'left')});
 for(const[a,b,s]of CAP)if(t>=a&&t<b)fade(Math.min(lin(t,a,a+.25),1-lin(t,b-.2,b)),()=>{g.font='700 54px "Inter Display"';const mw=x=>g.measureText(x).width;let ls=[s];
  if(mw(s)>800){const w=s.split(' ');let best=1e9;for(let k=1;k<w.length;k++){const p=[w.slice(0,k).join(' '),w.slice(k).join(' ')],m=Math.max(...p.map(mw));if(m<best){best=m;ls=p}}}
  const w=Math.max(...ls.map(mw))+90,h=ls.length*66+36;R(540-w/2,1510-h/2,w,h,'rgba(35,53,45,.93)',42);ls.forEach((l,k)=>T(l,540,1513+(k-(ls.length-1)/2)*66,54,'#fff'))});
 R(0,H-12,W,12,'#0003');R(0,H-12,W*t/END,12,YEL)}
function hud(t,i){if(V)return hudV(t,i);if(TITLE[i]){const u=t-START[i],k=seg(u,.4,.9);fade(k,()=>{const s=`${i-1}  ${TITLE[i]}`;g.font='700 30px "Inter Display"';const w=g.measureText(s).width+48;R(40,34,w,56,INK,28);T(s,64,63,30,CREAM,'left')})}
 for(const[a,b,s]of CAP)if(t>=a&&t<b)fade(Math.min(lin(t,a,a+.25),1-lin(t,b-.2,b)),()=>{g.font='700 46px "Inter Display"';const w=g.measureText(s).width+88;R(960-w/2,978,w,76,'rgba(35,53,45,.93)',38);T(s,960,1018,46,'#fff')});
 R(0,1070,W,10,'#0003');R(0,1070,W*t/END,10,YEL)}
function render(t){t=cl(t,0,END-.001);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;let i=START.length-1;while(START[i]>t)i--;const u=t-START[i],D=.55;
 if(i&&u<D){g.save();S[i-1](t-START[i-1]);g.restore();g.save();g.beginPath();g.arc(W/2,H/2,1110*io(u/D),0,7);g.clip();S[i](u);g.restore()}else{g.save();S[i](u);g.restore()}
 hud(t,i);if(t>END-.6)fade(lin(t,END-.6,END),()=>R(0,0,W,H,INK))}
if(!location.hash.includes('render')){const t0=performance.now();(function f(){render(((performance.now()-t0)/1000)%END);requestAnimationFrame(f)})()}
