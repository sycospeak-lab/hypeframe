// Semua gambar ialah fungsi tulen render(t). Masa setiap babak datang dari masa.js (dijana oleh vo.py).
const W=1080,H=1920,INK='#1d1530',TOTAL=SC[SC.length-1].b;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),p=(t,a,d=.4)=>cl((t-a)/d),out=x=>1-Math.pow(1-x,3),io=x=>x*x*(3-2*x),back=x=>x<=0?0:x>=1?1:1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2),mix=(a,b,x)=>a+(b-a)*x;
const rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)},pop=(t,a,d=.3)=>back(p(t,a,d));
const g=(x,y,s,r,c)=>s?`<g transform="translate(${x} ${y}) rotate(${r||0}) scale(${s})">${c}</g>`:'';
const st=(w=9)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const rect=(x,y,w,h,r,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`,circ=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`,ell=(x,y,a,b,f,e='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`,path=(d,f='none',e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
const txt=(x,y,s,z,f='#fff',e='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" text-anchor="middle" ${e}>${s}</text>`,ltx=(x,y,s,z,f=INK,e='')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" ${e}>${s}</text>`;
const big=(x,y,s,z,f='#fff',w=22)=>txt(x,y,s,z,f,`class="d" stroke="${INK}" stroke-width="${w}" paint-order="stroke" stroke-linejoin="round"`);
const rays=(cx,cy,a,b,t,n=14)=>{let s=rect(0,0,W,H,0,a);for(let i=0;i<n;i++){const q=(i/n)*6.283+t*.12,w=3.1416/n;s+=path(`M${cx} ${cy}L${cx+2400*Math.cos(q)} ${cy+2400*Math.sin(q)}L${cx+2400*Math.cos(q+w)} ${cy+2400*Math.sin(q+w)}Z`,b)}return s};
const shake=(t,a,d,m)=>{const q=1-p(t,a,d);return t<a||q<=0?[0,0]:[Math.sin(t*91)*m*q,Math.cos(t*77)*m*q]};
const capt=(y,s,k,z=60,f='#ffd84d')=>{const w=s.length*z*.52+90;return g(540,y,k,-1.5,rect(-w/2,-z*.85,w,z*1.7,24,f,st(9))+txt(0,z*.33,s,z,INK))};
let cur;const L=i=>cur.L[i],talk=(t,w)=>{const s=cur.L.find(s=>s.w==w&&t>=s.a&&t<s.b);return s?Math.abs(Math.sin(t*17)):0};
// sari kata pencerita
function subs(t){const s=cur.L.find((s,i)=>s.w=='n'&&s.l[0]&&t>=s.a-.05&&t<(cur.L[i+1]?.a??cur.b)-.1);if(!s)return'';const ls=[];let l='';for(const w of s.l[0].split(' ')){if((l+w).length>30){ls.push(l.trim());l=''}l+=w+' '}ls.push(l.trim());
  const w=Math.max(...ls.map(q=>q.length))*30+90,h=ls.length*70+44;return g(540,1610,pop(t,s.a-.05,.2),0,rect(-w/2,-h/2,w,h,28,'#fff',st(8))+ls.map((q,i)=>txt(0,-h/2+72+i*70,q,56,INK)).join(''))}
// belon dialog: x,y = tengah, tx = hala ekor
function say(t,i,x,y,tx=0,z=72,up=0){const s=L(i),e=(cur.L[i+1]?.a??cur.b)-.08;if(t<s.a||t>e)return'';const n=s.l.length,lh=z*1.14,w=Math.max(...s.l.map(q=>q.length))*z*.54+100,h=n*lh+56,d=up?-1:1;
  return g(x,y,pop(t,s.a,.22),Math.sin(t*3)*.6,path(`M${tx-34} ${d*(h/2-12)} L${tx*1.25} ${d*(h/2+80)} L${tx+38} ${d*(h/2-12)}Z`,'#fff',st(10))+rect(-w/2,-h/2,w,h,50,'#fff',st(10))+path(`M${tx-28} ${d*(h/2-9)}h60v${-14*d}h-60Z`,'#fff')+s.l.map((q,j)=>txt(0,-h/2+28+lh*(j+.76),q,z,INK)).join(''))}
// ---------- watak: Jo & Abang Laju (kedua-duanya rekaan) ----------
function org(x,y,s,t,o={}){const jo=o.w!='z',c=jo?'#e0a878':'#8a5a3c',m=talk(t,jo?'j':'z'),bl=((t+(jo?1:0))%3.1)<.12?.1:1,sc=o.scared,lx=(o.lx||0)*10,ly=(o.ly||0)*9,sh=o.shirt||(jo?'#ff7a59':'#2b2b36');
  const arm=(sx,hx,hy)=>{const d=`M${sx*92} 62 Q${sx*165} ${(62+hy)/2+30} ${hx} ${hy}`;return path(d,'none',`stroke="${INK}" stroke-width="60" stroke-linecap="round"`)+path(d,'none',`stroke="${sh}" stroke-width="42" stroke-linecap="round"`)+circ(hx,hy,30,c,st(8))};
  const eye=ex=>circ(ex,-128,45,'#fff',st(8))+g(ex+lx,-128+ly,1,0,ell(0,0,sc?9:16,(sc?9:16)*bl,INK));
  let h=path('M-108 30 Q0 -6 108 30 L128 330 H-128Z',sh,st())+path('M-128 300 H128 L140 560 H22L0 400L-22 560H-140Z',jo?'#3f5fa8':'#c9ccd6',st());
  h+=jo?txt(0,175,'ENGLISH',48,'#fff','class="d"')+txt(0,235,'ONLY',62,'#fff','class="d"'):path('M18 90L-46 200H-4L-22 290L52 165H8L34 90Z','#ffd84d',st(8));
  h+=arm(-1,...(o.L||[-150,230]))+arm(1,...(o.R||[150,230]));
  h+=circ(-134,-100,26,c,st(8))+circ(134,-100,26,c,st(8))+rect(-134,-232,268,240,112,c,st());
  h+=jo?path('M-138 -150Q-170 -300 -60 -290Q-20 -350 50 -300Q170 -310 138 -150Q110 -200 60 -196Q20 -230 -20 -196Q-90 -210 -138 -150Z','#5b3a8c',st())+path('M-142 -110Q-160 -330 0 -330Q160 -330 142 -110','none',`stroke="${INK}" stroke-width="34"`)+path('M-142 -110Q-160 -330 0 -330Q160 -330 142 -110','none','stroke="#37d0b8" stroke-width="18"')+rect(-172,-150,46,92,22,'#37d0b8',st(8))+rect(126,-150,46,92,22,'#37d0b8',st(8))
    :path('M-140 -170Q-140 -330 0 -330Q140 -330 140 -170Q0 -215 -140 -170Z','#ffd84d',st())+path('M-140 -172Q0 -220 140 -172L190 -150Q60 -190 -140 -160Z','#e8b820',st())+path('M12 -318L-26 -262H2L-12 -218L36 -280H8L22 -318Z',INK);
  h+=eye(-54)+eye(54)+path(sc?'M-98 -192L-28 -204M98 -192L28 -204':o.mad?'M-98 -206L-26 -178M98 -206L26 -178':'M-96 -190L-30 -194M96 -190L30 -194','none',st(12))+path('M-8 -92Q0 -78 10 -92','none',st(7));
  h+=m>.05||o.open?ell(0,-40,o.open?48:32,o.open?34:8+m*22,'#6b1626',st(8)):path(sc?'M-34 -38q17 -16 34 0t34 0':o.flat?'M-30 -40H30':'M-32 -46Q0 -20 32 -46','none',st(9));
  if(sc)for(let i=0;i<4;i++){const q=(t*1.1+i*.25)%1;h+=g((i%2?1:-1)*(185+i*9),-190+q*170,1,0,path('M0 -20Q18 6 0 14Q-18 6 0 -20Z','#7fd4f5',st(5)))}
  return g(x,y+Math.sin(t*5)*4,s,o.r||0,h+(o.ex||''))}
const stick=t=>path('M150 60L215 -190','none',`stroke="${INK}" stroke-width="24" stroke-linecap="round"`)+path('M150 60L215 -190','none','stroke="#aeb6c4" stroke-width="10"')+g(220,-250,1,8,rect(-48,-80,96,160,16,'#111',st(8))+rect(-38,-68,76,136,8,'#79c7ff')+circ(24,-54,8,t%1<.5?'#ff3b4e':'#7a1a24'));
function kl(t){let s=rect(0,0,W,H,0,'#2a1b5e')+circ(860,300,80,'#fff3b8');for(let i=0;i<40;i++)s+=circ(rnd(i)*W,rnd(i+50)*800,3,'#fff');
  const tw=x=>path(`M${x-65} 1300V700L${x-50} 690V560L${x-34} 550V460L${x-14} 440L${x} 300L${x+14} 440L${x+34} 460V550L${x+50} 560V690L${x+65} 700V1300Z`,'#5d6bb0',st(9))+[...Array(14)].map((_,i)=>path(`M${x-(i<3?26:i<7?42:56)} ${490+i*56}h${2*(i<3?26:i<7?42:56)}`,'none','stroke="#ffe27a" stroke-width="9" stroke-dasharray="16 10"')).join('');
  for(const[x,w,h,c]of[[0,170,560,'#3b2a7d'],[150,140,420,'#46338f'],[800,160,500,'#3b2a7d'],[940,180,640,'#46338f']]){s+=rect(x,1300-h,w,h,8,c,st(8));for(let i=0;i<h/70-1;i++)for(let j=0;j<3;j++)if(rnd(x+i*3+j)>.4)s+=rect(x+24+j*46,1330-h+i*70,26,34,4,'#ffd98a')}
  return s+rect(430,840,220,34,4,'#8f9ad0',st(8))+tw(400)+tw(680)+rect(0,1290,W,640,0,'#5a4a78',st(10))+rect(0,1400,W,18,0,'#6f5e90')+rect(0,1700,W,18,0,'#6f5e90')}
const live=t=>g(150,130,1,0,rect(-90,-44,180,88,18,'#ff3b4e',st(7))+circ(-52,0,14,t%1<.5?'#fff':'#ff9aa5')+txt(22,20,'LIVE',56,'#fff','class="d"'))+g(930,130,1,0,rect(-120,-44,240,88,18,'#0008')+txt(0,20,'👁 '+(1.2+t*.013).toFixed(2)+'M',50));
const chat=(t,a,Q,y=520)=>Q.map((q,i)=>{const n=Q.length,k=out(p(t,a+i*.35,.25));return k?`<g opacity="${k*.95}">`+rect(40,y+i*78,q.length*25+60,66,33,'#0009')+ltx(68,y+46+i*78,q,44,'#fff')+'</g>':''}).join('');
const glass=(x,y,s,t,o)=>g(x,y,s,o||0,path('M-70 -110H70L56 110H-56Z','#fff8',st(9))+path('M-64 -50H64L54 104H-54Z','#d08a4a')+path('M-66 -62Q0 -92 66 -62L64 -36H-64Z','#fff3dc',st(6))+path('M70 -60Q130 -50 118 10Q108 50 62 50','none',st(14)));
// ---------- babak ----------
const F={
jalan(t){const q=t-L(4).a,fr=t>L(4).b+.15;let s=kl(t);const lk=t>L(1).a?.8:0;
  s+=org(790,1500,.95,t,{lx:-lk,scared:t>L(1).a,open:0})+org(270,1500,1,t,{w:'z',lx:lk,R:[150,60],ex:stick(t),flat:t>L(2).b&&t<L(3).a});
  s+=live(t)+say(t,1,470,860,-120)+say(t,2,610,880,130)+say(t,3,470,860,-120)+say(t,4,640,900,120);
  if(t>L(2).b)s+=chat(t,L(2).b,['HAH???','bro is from where 💀','makcik saya pengsan'],260);
  if(fr)s+=rect(0,0,W,H,0,'#0b1440','opacity=".35"')+g(540,1140,1,Math.sin(t*2)*3,txt(0,0,'🦗',150))+txt(540,1260,'krik… krik…',72,'#fff',`stroke="${INK}" stroke-width="14" paint-order="stroke"`);
  return s+(t<L(1).a?subs(t):'')},
sedak(t){const a=cur.a+.35,[dx,dy]=shake(t,a+.5,1.2,14);let s=rays(540,900,'#ff9a3d','#ffb35c',t);for(let i=0;i<12;i++){const x=190+(i%3)*350,y=420+(i/3|0)*330,h=a+.35+rnd(i)*.5,on=t>h,c=['#e0a878','#c98a5b','#8a5a3c','#f0c8a0'][i*7%4];
   s+=g(x,y,1,on?Math.sin(t*30+i)*4:0,circ(0,0,92,c,st(9))+(['', path('M-98 6Q-110 -112 0 -112Q110 -112 98 6Q60 -60 0 -60Q-60 -60 -98 6Z','#27a36d',st(8)),path('M-90 -30Q-80 -108 0 -108Q80 -108 90 -30Q0 -66 -90 -30Z',INK),path('M-78 -50L-66 -118H66L78 -50Z','#1b1b28',st(8))][i%4])+circ(-32,-10,on?24:14,'#fff',st(6))+circ(32,-10,on?24:14,'#fff',st(6))+circ(-32,-10,7,INK)+circ(32,-10,7,INK)+(on?ell(0,42,24,20,'#6b1626',st(6)):path('M-18 40H18','none',st(7))));
   s+=on?[0,1,2,3,4,5].map(j=>{const q=((t-h)*1.7+j/6)%1;return circ(x+(j-2.5)*46*q,y+50-130*q+260*q*q,15*(1-q*.4),'#d08a4a',st(4))}).join(''):glass(x+70,y+66,.55,t,-12)}
  return g(dx,dy,1,0,s)+g(540,210,pop(t,a+.5),-4,big(0,0,'PFFFTTT!!!',170,'#fff',30))+subs(t)},
tajuk(t){const a=cur.a;return rays(540,850,'#d6303f','#e8485a',t)+g(540,560,pop(t,a+.1),-3,big(0,0,'LUPA',330,'#fff',36))+g(540,850,pop(t,a+.3),2,big(0,0,'BAHASA?',215,'#ffd84d',34))+org(540,1390,.85,t,{scared:1,L:[-90,-20],R:[90,-20]})+capt(1010,'Satira. Semua watak rekaan.',pop(t,a+.8),46,'#fff')+subs(t)},
uji(t){const a=cur.a,k=out(p(t,a,.5));return rays(540,1000,'#1a9e9a','#23b3ac',t)+g(540,mix(-500,470,k),1,-2,rect(-420,-240,840,480,30,'#fff',st(12))+rect(-420,-240,840,110,30,'#14509e',st(12))+txt(0,-164,'BORANG UJIAN BM',72,'#fff','class="d"')+ltx(-370,-50,'Nama: Jo',62)+ltx(-370,40,'Dakwaan: “I don’t speak Malay”',52,'#d6303f')+ltx(-370,130,'☐ Mamak  ☐ Tunda  ☐ Sakit',56))+org(540,1330,.95,t,{scared:1,lx:Math.sin(t*3),L:[-170,190],R:[170,190]})+subs(t)},
mamak(t){const on=t>L(1).a,q=t-L(1).a;let s=rect(0,0,W,H,0,'#ffe2a8')+rect(0,0,W,300,0,'#c0392b',st(10));for(let i=0;i<9;i++)s+=path(`M${i*120} 300h120v50q-60 50 -120 0Z`,i%2?'#fff':'#e74c3c',st(8));
  s+=txt(540,205,'RESTORAN 24 JAM',104,'#ffe27a',`class="d" stroke="${INK}" stroke-width="16" paint-order="stroke"`)+rect(0,1330,W,600,0,'#b9c4cc',st(10));for(let i=0;i<7;i++)s+=path(`M${i*200-60} 1330L${i*280-300} 1930`,'none','stroke="#a3b0ba" stroke-width="8"');
  s+=org(on?430:540,1290,1,t,on?{R:[260,-200],L:[-170,140],open:t>L(1).a&&t<L(1).b&&Math.sin(t*17)>0,lx:.6}:{flat:1,ly:.6});
  s+=rect(120,1370,840,54,20,'#e8edf0',st(10))+rect(200,1424,40,330,0,'#8996a0',st(10))+rect(840,1424,40,330,0,'#8996a0',st(10));
  if(on){[[.9,'🍵'],[1.9,'🫓'],[2.7,'🍛']].forEach(([d,e],i)=>s+=g(290+i*250,1330,pop(t,L(1).a+d)*1,0,i?ell(0,24,100,26,'#fff',st(8))+txt(0,18,e,130):glass(0,-50,.85,t)))}
  if(t>L(2).a)s+=g(800,720,pop(t,L(2).a,.2),-12,rect(-190,-90,380,180,20,'#fff','stroke="#27a36d" stroke-width="16"')+txt(0,45,'FASIH ✓',104,'#1f8a5b','class="d"'));
  return s+say(t,1,540,560,-60,55)+subs(t)},
tunda(t){const go=t>L(1).a,x=mix(0,130,io(p(t,L(1).a+.2,2.4)))+(t>L(2).a?mix(0,900,Math.pow(p(t,L(2).a,2.6),2)):0),run=go?Math.sin(t*16)*12:0;let s=rect(0,0,W,H,0,'#8fdcf0')+circ(900,230,80,'#ffe27a');for(let i=0;i<4;i++)s+=rect(i*280-20,620-(i%2)*90,270,900,8,['#f7a072','#f2d06b','#9bd18b','#f28fa8'][i],st(9))+rect(i*280+20,1000,190,120,8,'#fff',st(8))+txt(i*280+115,1085,['KOPI','GUNTING','DOBI','MAJU'][i],50,INK,'class="d"');
  s+=rect(0,1290,W,640,0,'#6d6675',st(10));for(let i=0;i<6;i++)s+=rect(i*220,1520,120,18,4,'#fff');
  s+=g(700+x,1180,1,0,g(-90,0,1,-9,path('M-240 90L-220 0Q-150 -20 -120 -90H70Q120 -20 210 0L230 90Z','#e2343f',st(12))+path('M-92 -66L-120 -6H-10V-66ZM14 -66V-6H110L66 -66Z','#bdf0ff',st(8))+[-140,140].map(c=>circ(c,95,46,INK)+circ(c,95,18,'#c9ccd6')).join(''))+path('M120 20L230 -160','none',st(26))+path('M230 120V-120H330Q400 -110 410 -10V120Z','#ffb52e',st(12))+path('M300 -90H340Q380 -80 386 -10H300Z','#bdf0ff',st(8))+circ(330,130,50,INK)+circ(330,130,20,'#c9ccd6')+rect(290,-160,60,36,10,t%.4<.2?'#ff3b4e':'#ffd0d4',st(7)));
  s+=org(250+x*.35,1420+run,.88,t,go?{open:t<L(1).b,R:[250,-90+run*3],L:[-120,-90-run*3],scared:1,lx:1}:{lx:.7});
  s+=g(145,1010,1,-3,path('M0 0V340','none',st(16))+rect(-105,-80,210,130,10,'#fff',st(9))+txt(0,-25,'DILARANG',42,'#d6303f','class="d"')+txt(0,25,'LETAK KERETA',30,'#d6303f','class="d"'));
  if(t>L(2).a)s+=g(400,560,pop(t,L(2).a),0,txt(0,0,'🏆',230)+txt(0,110,'Johan Pidato',62,'#fff',`stroke="${INK}" stroke-width="14" paint-order="stroke"`));
  return s+say(t,1,540,470,-190,60)+subs(t)},
pijak(t){const h=L(1).a,on=t>h,q=Math.max(0,t-h),[dx,dy]=shake(t,h,.7,34),j=on?Math.abs(Math.sin(q*7))*90*Math.exp(-q*.5):0;let s=on?rays(540,1050,'#d6303f','#ff6b5e',t):rect(0,0,W,1330,0,'#33408c')+rect(700,430,250,330,10,'#0f1238',st(10))+circ(830,540,44,'#fff3b8');s+=rect(0,1560,W,400,0,on?'#7a1a24':'#8a5f3c',st(10));
  s+=org(on?540:mix(180,500,p(t,cur.a,h-cur.a)),1190-j+(on?0:Math.abs(Math.sin(t*5))*-14),1,t,on?{open:q<1.1,scared:1,L:[-230,-190],R:[230,-190]}:{flat:1,shirt:'#7fa6e8'});
  [['#ffd84d',600,1700],['#27a36d',420,1745],['#2f7de0',700,1755]].forEach(([c,x,y])=>s+=g(x,y-210,.8,0,rect(-60,-36,120,72,8,c,st(9))+rect(-42,-58,32,24,5,c,st(8))+rect(10,-58,32,24,5,c,st(8))));
  if(on)s+=g(540,480,pop(t,h,.16),-5,big(0,0,'ADOI!',300,'#ffd84d',36)+(q>.35?big(0,210,'MAK!!!',220,'#fff',32):''));
  return g(dx,dy,1,0,s)+subs(t)},
kamus(t){let s=rays(540,1100,'#5b3fc4','#6d50d8',t);const i0=t>L(2).a,W5=[['ORANGUTAN','orang hutan','🦧'],['AMOK','amuk','😡'],['SARONG','sarung','🧵'],['RATTAN','rotan','🪑'],['PANGOLIN','pengguling','🐾']];
  s+=org(830,1480,.78,t,{lx:-.8,scared:i0,mad:t<L(1).a,R:i0?[90,-10]:[150,230],L:i0?[-90,-10]:[-150,230],r:t>L(7).b?Math.sin(t*20)*2:0})+org(250,1480,.8,t,{w:'z',lx:.8,R:i0?[190,-60]:[150,230]});
  s+=say(t,0,660,900,140)+say(t,1,340,920,-60);
  if(i0){s+=g(540,170,pop(t,L(2).a-.1),-1,rect(-470,-62,940,124,24,'#ffd84d',st(9))+txt(0,24,'Perkataan Inggeris yang dipinjam:',58,INK));
   W5.forEach(([e,m,k],i)=>{const a=L(2+i).a,q=out(p(t,a,.25));if(q)s+=g(mix(-900,540,q),310+i*138,1,0,rect(-470,-58,940,116,22,'#fff',st(9))+txt(-405,24,k,72)+ltx(-350,22,e,58,'#14509e','class="d"')+txt(60,18,'←',60)+ltx(110,20,m,62,'#d6303f'))})}
  if(t>L(7).a&&t<L(8).a-.05)s+=capt(1080,'Semua daripada bahasa Melayu!',pop(t,L(7).a),62,'#7dffa0');
  return s+say(t,8,790,1090,30)+(t>L(8).b+.1?g(540,1680,pop(t,L(8).b+.1),-2,txt(0,0,'(“Alamak” pun bahasa Melayu)',64,'#ffd84d',`stroke="${INK}" stroke-width="14" paint-order="stroke"`)):'')},
netizen(t){let s=rect(0,0,W,H,0,'#12122a')+circ(540,900,800,'#26265a');s+=g(540,820,1,Math.sin(t*2)*.5,rect(-430,-720,860,1400,70,'#0a0a12',st(14))+rect(-400,-690,800,1340,50,'#fff')+txt(0,-600,'Benang',76,INK,'class="d"')+path('M-400 -560H400','none','stroke="#ddd" stroke-width="5"')
   +[['pejuang_bahasa_1','Shame on you bro!!! 😤'],['cikgu_tatabahasa','Learn your own language lah'],['jiwa_bangsa_xx','So embarrassing, I can’t even'],['melayu_sejati99','Speak Malay or go home!!'],['anak_merdeka','Literally shaking rn 😭']].map(([u,c],i)=>{const k=out(p(t,L(0).a+.3+i*.62,.3));return k?`<g opacity="${k}">`+g(0,-470+i*220+(1-k)*60,1,0,circ(-330,20,44,['#ff7a59','#27a36d','#2f7de0','#a45bd6','#ffb52e'][i],st(7))+txt(-330,38,'😡',50)+ltx(-265,0,u,44,'#777')+ltx(-265,62,c,49,INK)+ltx(-265,118,'❤ '+(9.7-i*1.3).toFixed(1)+'K',38,'#d6303f'))+'</g>':''}).join(''));
  if(t>L(2).a)s+=g(540,700,mix(2.6,1,out(p(t,L(2).a,.18))),-9,rect(-440,-120,880,240,24,'#fff','stroke="#d6303f" stroke-width="18"')+txt(0,-14,'DALAM BAHASA',92,'#d6303f','class="d"')+txt(0,86,'INGGERIS 🤦',98,'#d6303f','class="d"'));
  return s+subs(t)},
gugup(t){return kl(t)+org(780,1500,.95,t,{lx:-.8,ly:.5,scared:t<L(1).b,L:[-60,190],R:[60,190]})+org(280,1500,1,t,{w:'z',lx:.9,R:t>L(1).a?[330,60]:[150,230]})+say(t,0,700,900,60)+say(t,1,430,880,-120)},
nota(t){const a=cur.a;return rect(0,0,W,H,0,'#14503f')+circ(540,900,760,'#1b6650')+g(540,790,pop(t,a+.05,.35),-1,rect(-460,-520,920,1040,40,'#fffaf0',st(12))+rect(-190,-570,380,110,24,'#ffd84d',st(9))+txt(0,-493,'NOTA IKHLAS',62,INK,'class="d"')+['Lelaki dalam klip sebenar kata:'].map(q=>txt(0,-360,q,54,'#4b4560')).join('')
   +['😰  Dia gugup','🗣️  Dia boleh cakap BM','🙏  Dia sudah minta maaf'].map((q,i)=>{const k=pop(t,L(0).a+[2.4,3.6,5.0][i]);return k?g(0,-230+i*140,k,0,rect(-400,-56,800,112,22,'#e4f4ea')+txt(0,22,q,60,INK)):''}).join('')
   +(t>L(1).a?g(0,290,pop(t,L(1).a),0,txt(0,0,'Gelak boleh.',90,'#1f8a5b','class="d"')+(t>L(1).a+.8?txt(0,110,'Serang jangan.',98,'#d6303f','class="d"'):'')):''))+txt(540,1450,'Sumber: World of Buzz, WeirdKaya (30 Dis 2026)',38,'#cfe8dc')},
tamat(t){const q=t-L(1).a;let s=rays(540,1000,'#14509e','#1d62ba',t);for(let i=0;i<40;i++){const v=200+rnd(i)*300,y=((rnd(i+9)*H+(t-cur.a)*v)%2000)-40;s+=g(rnd(i+3)*W,y,1,t*200*(rnd(i)-.5),rect(-12,-20,24,40,4,['#ffd84d','#e2343f','#fff','#7dffa0'][i%4]))}
  s+=org(270,1450,1,t,{w:'z',lx:.8,R:[190,-40]})+org(800,1450,.97,t,{lx:-.8,shirt:'#27a36d',L:[-190,-40],open:q>0&&Math.sin(t*17)>.3&&t<L(1).b}).replace('>ENGLISH<','>BOLEH<').replace('>ONLY<','>CAKAP<');
  s+=g(540,300,pop(t,cur.a+.2),-2,big(0,0,'Tegur dengan budi,',96,'#fff',22)+big(0,120,'dalam bahasa kita.',96,'#ffd84d',22));
  return s+say(t,0,450,850,-110)+say(t,1,650,850,120)}
};
// ---------- teks atas 3D ----------
const head=(t,a,y,s,c='#ffd84d')=>g(540,225,pop(t,a+.1),0,big(0,0,y,150,c,26))+(s?g(540,340,pop(t,a+.35),0,big(0,0,s,Math.min(80,1750/s.length),'#fff',20)):'');
const law=(t,a,y,ttl,ls,src)=>{const h=190+ls.length*78+(src?56:0);return g(mix(-1100,0,out(p(t,a,.45))),y,1,0,rect(70,0,940,h,30,'#fffaf0',st(9)+' fill-opacity=".97"')+rect(70,0,24,h,10,'#d6303f')+ltx(130,96,ttl,76,'#d6303f','class="d"')+ls.map((q,i)=>ltx(130,186+i*78,q,58)).join('')+(src?ltx(130,h-34,src,36,'#7a7060'):''))};
const T3={
h1952:t=>head(t,cur.a,'1952','Kuala Kangsar, Perak'),h1956:t=>head(t,cur.a,'1956',t<L(1).a?'Johor Bahru':'DBP'),h1957:t=>head(t,cur.a,'1957','Persekutuan Tanah Melayu'),h1967:t=>head(t,cur.a,'1967','Urusan rasmi = bahasa Melayu'),
p152:t=>head(t,cur.a,'PERKARA 152','Perlembagaan Persekutuan')+(t>L(0).a+2.6?law(t,L(0).a+2.6,1240,'Fasal (1)',['“Bahasa kebangsaan ialah','bahasa Melayu…”']):''),
p152b:t=>head(t,cur.a,'PERKARA 152','Bahasa lain pun dilindungi')+law(t,cur.a+.5,1180,'Fasal (1)(a)',['Tiada siapa boleh dilarang guna*,','ajar atau belajar bahasa lain.'],'*selain bagi maksud rasmi'),
p19:t=>head(t,cur.a,'PERKARA 19','Syarat naturalisasi')+law(t,cur.a+.6,1010,'Nak jadi warganegara?',[[.6,'✓ Tempoh bermastautin cukup'],[1.8,'✓ Berniat menetap di sini'],[3,'✓ Berkelakuan baik'],[5.2,'✓ Pengetahuan bahasa Melayu'],[5.6,'\u00a0\u00a0\u00a0\u00a0\u00a0yang mencukupi']].map(([d,q])=>t>cur.a+d?q:''),'Untuk pemohon warga asing, umur 21 ke atas'),
bandar:t=>'',
jiwa:t=>{const a=L(0).a;return g(540,1130,pop(t,a),-2,big(0,0,'BAHASA',210,'#fff',32))+g(540,1320,pop(t,a+.4),1,big(0,0,'JIWA',210,'#ffd84d',32))+g(540,1510,pop(t,a+.8),-1,big(0,0,'BANGSA',210,'#fff',32))}};
let S3=null;function render(t){cur=SC.find(s=>t<s.b)||SC[SC.length-1];document.getElementById('c').style.display=cur.d3&&S3?'block':'none';document.getElementById('b').style.display=cur.d3&&!S3?'block':'none';if(cur.d3&&S3)bg(t);
  let s=cur.d3?T3[cur.id](t)+subs(t):F[cur.id](t);const f=1-p(t,cur.a,.12);if(f&&cur.a)s+=rect(0,0,W,H,0,'#fff',`opacity="${f*.6}"`);document.getElementById('v').innerHTML=s}
function bg(t){const s=SC.find(s=>t<s.b);S3.draw(s.id,t-s.a,(t-s.a)/(s.b-s.a))}
const boot=(w=720)=>{S3=Scene3D.init(document.getElementById('c'),w,w*16/9)};
