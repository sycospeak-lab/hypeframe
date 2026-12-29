// Semua gambar ialah fungsi tulen render(t): mudah diubah, output sentiasa sama.
const W=1080,H=1920,DUR=58.5,INK='#1d1530';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const p=(t,a,d=.4)=>cl((t-a)/d);
const out=x=>1-Math.pow(1-x,3);
const io=x=>x*x*(3-2*x);
const back=x=>x<=0?0:x>=1?1:1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);
const mix=(a,b,x)=>a+(b-a)*x;
const rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const g=(x,y,s,r,c)=>`<g transform="translate(${x} ${y}) rotate(${r||0}) scale(${s})">${c}</g>`;
const st=(w=9)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const rect=(x,y,w,h,r,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const circ=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const path=(d,f='none',e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const txt=(x,y,s,size,f='#fff',e='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${f}" text-anchor="middle" ${e}>${s}</text>`;
const big=(x,y,s,size,f='#fff',sw=22)=>txt(x,y,s,size,f,`class="d" stroke="${INK}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round"`);

// ---------- dialog (audio.py guna senarai yang sama) ----------
const SAY=[
 {a:6.0,b:7.5,w:'mat',l:['E.C. bunyi macam…','<tspan fill="#d6303f">IS!</tspan>'],x:640,y:1190,tx:-230},
 {a:7.7,b:9.1,w:'mat',l:['R tu…','<tspan fill="#d6303f">RA!</tspan>'],x:560,y:1190,tx:-90},
 {a:9.3,b:10.7,w:'mat',l:['L tu…','<tspan fill="#d6303f">EL!</tspan>'],x:560,y:1190,tx:-90},
 {a:15.7,b:17.2,w:'tren',l:['HOI! Apa awak','merepek ni?!'],x:540,y:330},
 {a:17.4,b:19.4,w:'tren',l:['Saya ni cuma','KERETA API!'],x:540,y:330},
 {a:26.9,b:29.4,w:'mat',l:['Itulah yang MEREKA','nak awak percaya…'],x:560,y:1130,tx:-250},
 {a:29.7,b:31.6,w:'tren',l:['Oh, begitu. Mari','guna logik awak.'],x:540,y:420},
 {a:44.0,b:45.4,w:'mat',l:['Err… tapi…','tapi…'],x:330,y:870,tx:0},
 {a:45.6,b:47.0,w:'tren',l:['Nama awak','siapa?'],x:700,y:480,tx:60},
 {a:47.2,b:48.4,w:'mat',l:['M… Mat.'],x:330,y:890,tx:0},
 {a:48.6,b:49.8,w:'tren',l:['Tambah “TA”.'],x:690,y:500,tx:70},
 {a:54.6,b:56.2,w:'mat',l:['Eh… Patin ni sedap.','P… T… N…'],x:540,y:800,tx:0},
 {a:56.3,b:58.4,w:'mat',l:['PUTIN?!'],x:540,y:830,tx:0},
];
const plain=s=>s.replace(/<[^>]+>/g,'');
const talk=(t,w)=>{const s=SAY.find(s=>s.w==w&&t>=s.a&&t<Math.min(s.b,s.a+plain(s.l.join('')).length*.06+.2));return s?Math.abs(Math.sin(t*19)):0};
function bubbles(t){return SAY.filter(s=>t>=s.a&&t<s.b).map(s=>{
  const fs=72,lh=82,n=s.l.length,w=Math.max(...s.l.map(q=>plain(q).length))*39+110,h=n*lh+64,tx=s.tx??0;
  const k=back(p(t,s.a,.25))*(1-p(t,s.b-.1,.1));
  return g(s.x,s.y,k,Math.sin(t*3)*.6,
   path(`M${tx-34} ${h/2-12} L${tx+(s.w=='mat'?-22:0)} ${h/2+70} L${tx+38} ${h/2-12}Z`,'#fff',st(10))+
   rect(-w/2,-h/2,w,h,54,'#fff',st(10))+path(`M${tx-28} ${h/2-10}h60v-14h-60Z`,'#fff')+
   s.l.map((q,i)=>txt(0,-h/2+94+i*lh,q,fs,INK)).join(''));
}).join('')}

// ---------- watak ----------
// Mat: asal koordinat di dagu
function mat(x,y,s,t,o={}){
  const m=talk(t,'mat'),bl=((t+1)%3.1)<.12?.1:1,lx=(o.lx||0)*9,ly=(o.ly||0)*8,sc=o.scared;
  const arm=(sx,hx,hy)=>path(`M${sx*92} 62 Q${sx*160} ${(62+hy)/2+30} ${hx} ${hy}`,'none',`stroke="${INK}" stroke-width="56" stroke-linecap="round"`)+
    path(`M${sx*92} 62 Q${sx*160} ${(62+hy)/2+30} ${hx} ${hy}`,'none',`stroke="#c98a5b" stroke-width="38" stroke-linecap="round"`)+circ(hx,hy,29,'#c98a5b',st(8));
  const eye=ex=>circ(ex,-128,45,'#fff',st(8))+g(ex+lx,-128+ly,1,0,`<ellipse rx="${sc?9:15}" ry="${(sc?9:15)*bl}" fill="${INK}"/>`);
  let h=path('M-108 30 Q0 -6 108 30 L128 330 H-128Z','#f0f0e6',st())
   +path('M-128 300 H128 L146 560 H-146Z','#7a3b8f',st())+[0,1,2,3].map(i=>path(`M${-92+i*62} 304V556`,'none','stroke="#e9b94a" stroke-width="7"')).join('')+path('M-138 420H138','none','stroke="#e9b94a" stroke-width="7"')
   +txt(0,190,'KAJI',50,INK,'class="d"')+txt(0,240,'SENDIRI',50,INK,'class="d"');
  if(!o.noArm)h+=arm(-1,...(o.L||[-150,230]))+arm(1,...(o.R||[150,230]));
  h+=circ(-134,-100,26,'#c98a5b',st(8))+circ(134,-100,26,'#c98a5b',st(8))
   +rect(-134,-232,268,240,112,'#d99a68',st())
   +path('M-130 -168 Q-110 -240 0 -240 Q110 -240 130 -168 Q70 -196 0 -192 Q-70 -196 -130 -168Z',INK)
   +eye(-54)+eye(54)+path('M-10 -130H10','none',st(8))
   +path(sc?'M-98 -192L-28 -204M98 -192L28 -204':'M-100 -200L-26 -184M100 -200L26 -184','none',st(12))
   +path('M-8 -92Q0 -78 10 -92','none',st(7))
   +(m>.05||o.open?`<ellipse cx="0" cy="-40" rx="${o.open?44:32}" ry="${o.open?30:8+m*22}" fill="#6b1626" ${st(8)}/>`:path(sc?'M-34 -38q17 -16 34 0t34 0':'M-32 -46Q0 -22 32 -46','none',st(9)));
  // topi aluminium
  h+=path('M-142 -196 L-84 -262 L-40 -330 L6 -424 L44 -334 L92 -258 L142 -196 Q0 -238 -142 -196Z','#c9d3dd',st())
   +path('M-84 -262L-30 -232L-40 -330M6 -424L10 -236M44 -334L58 -232L92 -258','none','stroke="#8896a6" stroke-width="7" stroke-linejoin="round"')
   +path('M-20 -340L4 -392L6 -330Z','#fff');
  if(sc)for(let i=0;i<4;i++){const q=(t*1.1+i*.25)%1;h+=g((i%2?1:-1)*(150+i*9),-190+q*170,1,0,path('M0 -20Q18 6 0 14Q-18 6 0 -20Z','#7fd4f5',st(5)))}
  return g(x,y+Math.sin(t*5)*4,s,o.r||0,h);
}
// Tren pandangan depan: asal di tengah
function train(x,y,s,t,o={}){
  const m=talk(t,'tren'),bl=(t%2.7)<.12?.08:1,lx=(o.lx||0)*20,ly=(o.ly||0)*14,flat=o.flat;
  const eye=ex=>g(ex,-95,1,0,`<ellipse rx="76" ry="${(flat?46:82)*bl}" fill="#fff" ${st(10)}/>`+(bl>.5?circ(lx,ly,32,INK)+circ(lx+11,ly-12,10,'#fff'):''));
  return g(x,y+Math.sin(t*9)*3,s,o.r||0,
   path('M-60 -330L0 -380L60 -330M-90 -380H90','none',st(14))
   +path('M-270 300 L-280 -120 Q-270 -320 0 -330 Q270 -320 280 -120 L270 300 Q0 340 -270 300Z','#f7f8fb',st(12))
   +path('M-272 180 L-278 20 Q0 90 278 20 L272 180 Q0 240 -272 180Z','#14509e',st(8))
   +path('M-272 212 Q0 272 272 212 L270 246 Q0 306 -270 246Z','#e2343f')
   +path('M-232 -60 Q-236 -262 0 -270 Q236 -262 232 -60 Q200 10 0 14 Q-200 10 -232 -60Z','#26375c',st(10))
   +eye(-98)+eye(98)
   +path(flat?'M-176 -168H-34M34 -168H176':o.angry?'M-190 -212L-30 -160M190 -212L30 -160':'M-170 -204Q-98 -236 -36 -204M36 -204Q98 -236 170 -204','none',st(20))
   +circ(-214,104,30,'#ffe27a',st(8))+circ(214,104,30,'#ffe27a',st(8))
   +(m>.05||o.open?`<ellipse cx="0" cy="118" rx="${o.open?96:74}" ry="${o.open?56:12+m*42}" fill="#6b1626" ${st(10)}/>`+g(0,o.open?146:128+m*18,1,0,`<ellipse rx="42" ry="${o.open?20:5+m*14}" fill="#f07a86"/>`):path(flat?'M-62 112H62':'M-70 100Q0 150 70 100','none',`stroke="#fff" stroke-width="13" stroke-linecap="round"`))
   +txt(0,290,'ECRL',58,'#fff','class="d" stroke="#1d1530" stroke-width="12" paint-order="stroke"')
   +path('M-190 316L-220 384M190 316L220 384','none',st(18)));
}
const rays=(cx,cy,a,b,t,n=14)=>{let s=rect(0,0,W,H,0,a);for(let i=0;i<n;i++){const q=(i/n)*6.283+t*.12,w=3.1416/n;s+=path(`M${cx} ${cy}L${cx+2400*Math.cos(q)} ${cy+2400*Math.sin(q)}L${cx+2400*Math.cos(q+w)} ${cy+2400*Math.sin(q+w)}Z`,b)}return s};
const capt=(y,s,k,size=64,f='#ffd84d')=>{const w=plain(s).length*size*.52+90;return g(540,y,k,-1.5,rect(-w/2,-size*.85,w,size*1.7,24,f,st(9))+txt(0,size*.33,s,size,INK))};
const shake=(t,a,d,m)=>{const q=1-p(t,a,d);return t<a||q<=0?[0,0]:[Math.sin(t*91)*m*q,Math.cos(t*77)*m*q]};

// ---------- babak ----------
function s1(t){ // bilik pukul 3 pagi
  let s=rect(0,0,W,H,0,'#231a4d')+rect(90,1010,260,330,14,'#0f1238',st(12))+circ(255,1110,48,'#fff3b8')+circ(278,1096,42,'#0f1238')+path('M220 1010V1340M90 1175H350','none',st(10))
   +rect(720,1040,290,130,20,'#0b0b18',st(10))+txt(865,1132,(t%1<.5)?'3:07':'3 07',96,'#ff4d5e','class="d"')
   +`<radialGradient id="gl"><stop offset="0" stop-color="#8fe3ff" stop-opacity=".55"/><stop offset="1" stop-color="#8fe3ff" stop-opacity="0"/></radialGradient>`+circ(540,1480,560,'url(#gl)');
  s+=mat(540,1540,1.1,t,{L:[-52,200],R:[52,200],ly:1,open:t>4.1});
  s+=g(540,1770,1.1,0,rect(-70,-120,140,210,20,'#111',st(8))+circ(0,-88,8,'#555'));
  const full='GUYS. Saya dah jumpa.|ECRL tu sebenarnya|ISRAEL!! 😱|Buka mata. 🧵 1/97',n=Math.floor(cl((t+.9)/3.9)*full.length);
  const ln=full.slice(0,n).split('|');
  s+=g(540,560,1,0,rect(-450,-260,900,590,44,'#fff',st(12))+circ(-360,-170,50,'#c9d3dd',st(8))+path('M-392 -152L-360 -212L-328 -152Z','#8896a6')
   +`<text x="-285" y="-152" font-size="52" fill="${INK}">mat_kaji_sendiri</text>`
   +ln.map((q,i)=>`<text x="-405" y="${-46+i*88}" font-size="72" fill="${i==2?'#d6303f':INK}">${q}${i==ln.length-1&&t<3.2&&t%.5<.3?'▏':''}</text>`).join('')
   +(t>3.7?g(0,292,back(p(t,3.7,.3)),0,txt(0,0,'❤ 3 like (2 dari akaun sendiri)',48,'#7a7590')):''));
  return s+capt(195,'Pukul 3 pagi. Budak thread dapat ilham.',1,44);
}
function s2(t){ // papan konspirasi
  const [dx,dy]=shake(t,11,.8,22),zo=1;
  let s=rect(0,0,W,H,0,'#3a2a3f')+rect(50,150,980,1130,20,'#c8935a',st(16));
  for(let i=0;i<60;i++)s+=circ(80+rnd(i)*920,180+rnd(i+99)*1070,5,'#a97640');
  const pin=(x,y)=>circ(x,y,17,'#e2343f',st(6));
  const card=(x,y,w,c,r,f='#fff',col=INK)=>g(x,y,1,r,rect(-w/2,-120,w,240,10,f,st(9))+txt(0,68,c,190,col,'class="d"'));
  [['E',190,-4],['C',410,3],['R',640,-2],['L',870,4]].forEach(([c,x,r])=>s+=card(x,360,190,c,r));
  [[6.7,300,'IS',250,[190,410]],[8.4,640,'RA',250,[640]],[10,880,'EL',240,[870]]].forEach(([a,x,c,w,from])=>{
    const k=back(p(t,a,.3));if(!k)return;const q=out(p(t,a-.25,.35));
    s+=g(x,830,k,(x%7)-3,rect(-w/2,-120,w,240,10,'#ffe27a',st(9))+txt(0,64,c,170,'#d6303f','class="d"'));
    from.forEach(f=>{s+=path(`M${f} 262L${mix(f,x,q)} ${mix(262,730,q)}`,'none','stroke="#e2343f" stroke-width="9"')+pin(f,262)});s+=pin(x,730)});
  if(t>12){s+=g(300,590,back(p(t,12,.3)),-5,rect(-215,-70,430,140,8,'#ffb3c7',st(8))+txt(0,-8,'E jadi I? C jadi S?',46,INK)+txt(0,46,'Tak apa, janji kena.',46,INK))}
  if(t>12.7){const k=mix(3,1,out(p(t,12.7,.18)));s+=g(735,600,k*.88,-7,rect(-270,-66,540,132,14,'#fff','stroke="#d6303f" stroke-width="12"')+txt(0,-4,'SUMBER:',42,'#d6303f','class="d"')+txt(0,50,'TRUST ME BRO',62,'#d6303f','class="d"'))}
  const wow=t>11;
  s+=mat(wow?540:230,1530,wow?1.0:.92,t,wow?{L:[-215,-150],R:[215,-150],open:t<13.4,lx:0,scared:t>14}:{L:[-140,230],R:[190,-130],lx:.8,ly:-.9});
  if(wow&&t<12.7)s+=g(540,1100,back(p(t,11,.25)),-3,big(0,0,'TERBONGKAR!!!',132,'#ffd84d'));
  if(t>14)s+=g(540,1240,back(p(t,14,.2)),2,big(0,0,'gegar… gegar…',90,'#fff'));
  const j=t>13.9?10:0;
  return g(dx+Math.sin(t*70)*j,dy+Math.cos(t*63)*j,zo,0,s);
}
function s3(t){ // tren pecah masuk
  const [dx,dy]=shake(t,15,.9,40),k=mix(.25,1.42,back(p(t,15,.4)));
  let s=rays(540,1000,'#ff8a3d','#ffb347',t),h='';
  for(let i=0;i<22;i++){const a=i/22*6.283,r=i%2?620:500;h+=(i?'L':'M')+(540+r*Math.cos(a)).toFixed()+' '+(1000+r*1.12*Math.sin(a)).toFixed()}
  s+=`<path fill-rule="evenodd" d="M-60 -60H1140V1980H-60Z ${h}Z" fill="#c8935a" ${st(14)}/>`;
  s+=train(540,1040,k,t,{angry:1,open:t<15.6});
  for(let i=0;i<26;i++){const q=(t-15)*1.3,a=rnd(i)*6.283,v=500+rnd(i+7)*900;s+=g(540+Math.cos(a)*v*q,1000+Math.sin(a)*v*q+900*q*q,1,q*400*(rnd(i+3)-.5),i%5?path('M-40 -30L30 -40L44 24L-20 38Z',i%2?'#a97640':'#c8935a',st(7)):rect(-45,-55,90,110,6,'#fff',st(7))+txt(0,36,'ECRL'[i%4],100,INK,'class="d"'))}
  const q=t-15.1;if(q<1.3)s+=mat(540+q*900,1500-q*1500+q*q*700,.7,t,{open:1,scared:1,r:q*500,L:[-215,-150],R:[215,-150]});
  if(t<15.6)s+=g(540,420,back(p(t,15,.2)),-6,big(0,0,'KRAKKK!',220,'#ffd84d',30));
  return g(dx,dy,1,0,s);
}
const skyDay=t=>rect(0,0,W,H,0,'#8fdcf0')+circ(890,250,95,'#ffe27a')+[0,1,2].map(i=>{const x=((i*460+t*28)%1500)-200,y=[190,430,300][i];return g(x,y,1,0,`<g fill="#fff"><circle r="50"/><circle cx="60" cy="-22" r="62"/><circle cx="125" r="48"/><rect x="0" y="0" width="125" height="48"/></g>`)}).join('');
function s4(t){ // maksud sebenar
  let s=skyDay(t)+rect(0,1330,W,600,0,'#1aa3b5')+rect(0,1420,W,500,0,'#f3d9a0');
  [['E','ast'],['C','oast'],['R','ail'],['L','ink']].forEach(([a,b],i)=>{
    const t0=19.9+i*.75,k=back(p(t,t0,.3));if(!k)return;const q=out(p(t,t0+.22,.35)),y=300+i*158;
    s+=g(265,y,k,0,rect(-75,-72,150,144,22,'#e2343f',st(10))+txt(0,50,a,140,'#fff','class="d"'));
    s+=`<clipPath id="c${i}"><rect x="352" y="${y-90}" width="${560*q}" height="190"/></clipPath><g clip-path="url(#c${i})"><text class="d" x="366" y="${y+50}" font-size="140" fill="#fff" stroke="${INK}" stroke-width="20" paint-order="stroke" stroke-linejoin="round">${b}</text></g>`});
  if(t>23)s+=capt(940,'Laluan Rel Pantai Timur',back(p(t,23,.3)),62);
  if(t>24&&t<26.9){const q=io(p(t,24.1,1.9));
    s+=g(0,0,1,0,path('M130 1140H950','none',st(22))+path(`M130 1140H${mix(130,950,q)}`,'none','stroke="#ffd84d" stroke-width="11" stroke-linecap="round"')
    +[['Kota Bharu',130],['K. Terengganu',335],['Kuantan',540],['Gombak',745],['Port Klang*',950]].map(([n,x],i)=>q>=i/4-.02?circ(x,1140,22,i>3?'#c9d3dd':'#fff',st(9))+txt(x,i%2?1072:1212,n,46,INK,'stroke="#fff" stroke-width="10" paint-order="stroke"'):'').join('')+(q>.97?txt(890,1262,'*fasa 2, belum siap',36,INK):''))}
  s+=train(770,1580,.72,t,{lx:t>26.8?-.9:-.3,ly:t>26.8?.1:-.8,flat:t>27});
  s+=mat(270,1530,.8,t,{lx:t>26.9?0:.5,ly:t>26.9?0:-1,L:[-150,230],R:t>26.9?[70,-15]:[150,230],scared:t<26.5});
  return s;
}
function s5a(t){return rays(540,1100,'#5b3fc4','#6d50d8',t)+train(540,1130,1.35,t,{lx:.1,flat:t<30.2})}
function word(t,t0,parts,y,size=250){ // huruf asal putih, vokal tambahan kuning
  const cw=size*.62,n=parts.length,q=out(p(t,t0+.95,.3));let pos=[],full=(n-1)/2;const orig=parts.filter(c=>c[1]);
  let oi=0;return parts.map((c,i)=>{const xf=540+(i-full)*cw;
    if(c[1]){const xo=540+(oi-(orig.length-1)/2)*cw*1.25;const k=back(p(t,t0+.1+oi*.12,.25));oi++;return g(mix(xo,xf,q),y,k,0,big(0,0,c[0],size,'#fff',28))}
    return g(xf,y,back(p(t,t0+1.05+i*.05,.3)),0,big(0,0,c[0],size,'#ffd84d',28))}).join('')}
const patut=(t,a,s)=>t>a?capt(1530,s,back(p(t,a,.3)),66):'';
function crab(x,y,s,t){const leg=(sx,i)=>path(`M${sx*150} ${20+i*34}L${sx*(235+i*6)} ${10+i*30+Math.sin(t*14+i*2)*12}L${sx*(262)} ${92+i*30}`,'none',st(20));
  const claw=sx=>g(sx*250,-130+Math.sin(t*6+sx)*18,1,sx*20,path('M-52 30Q-80 -60 -10 -90L0 -25L22 -88Q82 -50 48 32Z','#e2343f',st(10)))+path(`M${sx*150} 0L${sx*245} -90`,'none',st(26));
  return g(x,y,s,Math.sin(t*7)*3,[0,1,2].map(i=>leg(1,i)+leg(-1,i)).join('')+claw(1)+claw(-1)+path('M-70 -90V-160M70 -90V-160','none',st(16))+circ(-70,-175,42,'#fff',st(9))+circ(70,-175,42,'#fff',st(9))+circ(-58,-172,16,INK)+circ(82,-172,16,INK)
   +`<ellipse rx="215" ry="125" fill="#ff5a4d" ${st(12)}/>`+rect(-205,-18,410,46,10,'#ffd84d',st(7))+txt(0,20,'KTM',44,INK,'class="d"')+path('M-40 62Q0 92 40 62','none',st(11)))}
function k1(t,o){let s=rays(540,1050,'#1a9e9a','#23b3ac',t)+rect(0,1290,W,40,0,'#5a4632',st(8));for(let i=0;i<9;i++)s+=rect(i*130,1330,60,60,6,'#8a6a45',st(7));
  if(t>o+.95)s+=crab(mix(300,760,p(t,o+.95,3.2)),1120,1.05,t);
  return s+word(t,o,[['K',1],['E'],['T',1],['A'],['M',1]],520)+patut(t,o+1.8,'Patutlah jalan perlahan.')}
function mertua(x,y,s,t){return g(x,y+Math.sin(t*3)*4,s,0,
   path('M-150 420L-120 40Q0 -20 120 40L150 420Z','#1f8a5b',st())+[0,1,2,3,4,5].map(i=>circ(-80+(i%3)*80,240+(i>2?100:0),17,'#ffd84d')).join('')
   +circ(0,-235,62,'#4a4358',st())+circ(0,-105,128,'#4a4358',st())+`<ellipse cx="0" cy="-80" rx="104" ry="112" fill="#d99a68" ${st()}/>`
   +path('M-104 -110Q-60 -190 0 -176Q60 -190 104 -110Q40 -150 0 -146Q-40 -150 -104 -110Z','#4a4358')
   +path('M-80 -124L-18 -100M80 -124L18 -100','none',st(13))+circ(-44,-76,14,INK)+circ(44,-76,14,INK)+path('M-34 -6Q0 -32 34 -6','none',st(11))
   +path('M-130 80Q-150 190 40 170M130 80Q150 200 -40 190','none',`stroke="${INK}" stroke-width="58" stroke-linecap="round"`)+path('M-130 80Q-150 190 40 170M130 80Q150 200 -40 190','none',`stroke="#27a36d" stroke-width="40" stroke-linecap="round"`))}
function k2(t,o){let s=rays(540,1050,'#e8518a','#f0659a',t)+rect(0,1290,W,640,0,'#8d8796',st(10))+rect(0,1305,W,34,0,'#ffd84d');
  if(t>o+.95){const k=back(p(t,o+.95,.35));s+=mertua(790,1020,.85*k,t)+mat(mix(420,215,io(p(t,o+1.6,1))),1090,.6,t,{scared:1,lx:1,L:[-110,200],R:[90,40]})}
  if(t>o+2.4){const q=out(p(t,o+2.4,.4));s+=path(`M${460-90*q} 1235H${460+100*q}`,'none',st(12))+path(`M${400-30*q} 1210l-28 25l28 25M${530+30*q} 1210l28 25l-28 25`,'none',st(12))}
  return s+word(t,o,[['M',1],['E'],['R',1],['T',1],['U'],['A']],520,225)+patut(t,o+1.8,'Patutlah “Mind the Gap”.')}
function k3(t,o){let s=rect(0,0,W,H,0,'#140f38');for(let i=0;i<70;i++){const v=300+rnd(i)*900,x=((rnd(i+5)*1300-t*v)%1300+1300)%1300-60;s+=rect(x,rnd(i+40)*H,60+v*.08,6,3,'#7d74c9')}
  if(t>o+.95){const k=back(p(t,o+.95,.4));s+=g(540,1060+Math.sin(t*5)*22,k,Math.sin(t*4)*4,
    path('M-190 -30Q-190 -250 0 -250Q190 -250 190 -30Z','#bdf0ff',st(11)+' opacity=".95"')
    +`<ellipse cx="0" cy="-85" rx="88" ry="105" fill="#8be36b" ${st(10)}/><ellipse cx="-36" cy="-96" rx="26" ry="38" fill="${INK}" transform="rotate(18 -36 -96)"/><ellipse cx="36" cy="-96" rx="26" ry="38" fill="${INK}" transform="rotate(-18 36 -96)"/>`+circ(-30,-110,8,'#fff')+circ(42,-110,8,'#fff')+path('M-24 -26Q0 -8 24 -26','none',st(8))
    +path('M-74 -168Q0 -208 74 -168L74 -146Q0 -178 -74 -146Z','#14509e',st(8))
    +path('M-400 40Q-380 -40 0 -46Q380 -40 400 40Q300 130 0 130Q-300 130 -400 40Z','#f7f8fb',st(12))+path('M-394 50Q0 100 394 50Q330 100 0 108Q-330 100 -394 50Z','#e2343f')+txt(0,38,'ETS',80,'#14509e','class="d"')
    +[-260,-170,170,260].map((x,i)=>circ(x,16,22,(Math.floor(t*6)+i)%2?'#ffd84d':'#ff8a3d',st(6))).join(''))}
  const a=back(p(t,o+1.05,.3));
  ['E','T','S'].forEach((c,i)=>{const q=out(p(t,o+.95,.3));s+=g(540+(i-1)*mix(195,235,q),520,back(p(t,o+.1+i*.12,.25)),0,big(0,0,c,250,'#fff',28))});
  s+=g(415,520,a,0,big(0,0,'.',250,'#ffd84d',28))+g(655,520,a,0,big(0,0,'.’',250,'#ffd84d',28));
  return s+patut(t,o+1.8,'Patutlah laju. Alien bawa.')}
function s6(t){ // TAMAT
  const hit=49.95;
  if(t<hit-.1)return rays(540,1000,'#5b3fc4','#6d50d8',t)+rect(0,1560,W,400,0,'#3b2787',st(10))+train(745,1010,.85,t,{lx:-.8,ly:.6,flat:t>47.1&&t<48.5})+mat(320,1400,.86,t,{scared:1,lx:.8,ly:-.7,L:[-95,190],R:[60,120]});
  const [dx,dy]=shake(t,hit+.25,.7,36),q=Math.pow(p(t,hit-.05,.3),3);
  let s=rays(540,800,'#d6303f','#e8485a',t);
  s+=big(mix(540,705,q),800,'MAT',290,'#fff',34)+big(mix(-300,248,q),800,'TA',290,'#ffd84d',34);
  if(t>51)s+=capt(985,'(hujah dia, maksudnya)',back(p(t,51,.3)),60);
  s+=mat(540,1500,.95,t,{scared:1,ly:-1,L:[-120,-60],R:[120,-60],open:1});
  return g(dx,dy,1,0,s);
}
function s7(t){ // jalan-jalan pantai timur
  const u=t-53;let s=rect(0,0,W,H,0,'#ffc58a')+circ(540,1010,250,'#ff7d5c')+rect(0,1080,W,300,0,'#1a8fa5');
  for(let i=0;i<12;i++)s+=rect(((i*173+t*30)%1200)-80,1110+(i%5)*42,110,9,5,'#5cc3cf');
  s+=rect(0,1330,W,600,0,'#f3d9a0');
  for(let i=0;i<4;i++){const x=1300-((u*330+i*400)%1600);s+=g(x,1340,1,0,path('M0 0Q20 -170 -20 -320','none',`stroke="${INK}" stroke-width="42" stroke-linecap="round"`)+path('M0 0Q20 -170 -20 -320','none',`stroke="#a9713f" stroke-width="24" stroke-linecap="round"`)+[-160,-110,-60,-10,40].map(a=>g(-20,-320,1,a,path('M0 0Q80 -60 170 10Q80 -10 0 0Z','#2f9e57',st(8)))).join(''))}
  s+=rect(-20,1590,1120,26,0,'#6d6675',st(8));for(let i=0;i<10;i++)s+=rect(1160-((u*700+i*130)%1300),1616,60,34,4,'#8a6a45',st(6));
  const x0=mix(-1200,0,out(p(t,53,.9))),b=Math.sin(t*16)*4;
  s+=g(x0,1310+b,1,0,path('M-100 -210H760Q930 -200 1030 60Q1050 190 960 250H-100Z','#f7f8fb',st(12))+path('M-100 110H1034Q1042 160 1010 200H-100Z','#14509e')+rect(-100,206,1080,18,0,'#e2343f')
   +path('M800 -160Q900 -130 960 40H800Z','#26375c',st(10))+circ(872,-40,30,'#fff',st(7))+circ(880,-38,12,INK)
   +`<clipPath id="w"><rect x="290" y="-170" width="460" height="260" rx="34"/></clipPath>`+rect(290,-170,460,260,34,'#ffe9b8')+`<g clip-path="url(#w)">${mat(520,96,.62,t,{noArm:1,open:t>56.3,ly:t<56?.8:0})}</g>`+rect(290,-170,460,260,34,'none',st(12))
   +rect(-40,-150,260,220,34,'#bdf0ff',st(12))
   +g(660,72,.8,0,path('M52 -46L104 -84L98 -24Z','#8fa3b0',st(7))+path('M-70 -20Q-50 -78 0 -74Q50 -70 72 -34L70 -20Z','#8fa3b0',st(7))+circ(-42,-44,6,INK)+path('M-80 -20Q-40 -44 0 -26Q40 -44 80 -20Z','#f2b632',st(6))+path('M-95 -20H95L60 26H-60Z','#fff',st(8)))
   +txt(180,176,'ECRL',66,'#fff','class="d"')+[60,240,640,820].map(x=>circ(x,262,38,'#4a4358',st(9))).join(''));
  const k=back(p(t,53.4,.35));
  s+=g(540,330,k,0,big(0,0,'ECRL =',150,'#ffd84d',26)+big(0,140,'East Coast Rail Link',100,'#fff',24)+(t>54?g(0,235,back(p(t,54,.3)),0,txt(0,0,'Itu saja. Sekian.',64,INK)):''));
  return s;
}
const SC=[[0,s1],[5.5,s2],[15,s3],[19.6,s4],[29.5,s5a],[31.8,t=>k1(t,31.8)],[35.8,t=>k2(t,35.8)],[39.8,t=>k3(t,39.8)],[43.8,s6],[53,s7]];
function cartoon(t){let i=SC.length-1;while(SC[i][0]>t)i--;return SC[i][1](t)+bubbles(t)}
