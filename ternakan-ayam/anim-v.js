// Susun atur menegak 9:16 (1080×1920). Buka index.html#v untuk pratonton.
if(V){
const PL=f=>{g.save();g.translate(85,1711);g.scale(.9,.9);g.rotate(-Math.PI/2);f();g.restore()}; // pelan dipusing 90°
const pt=(x,y)=>[85+y*.9,1711-x*.9];
const planV=(t,o)=>{PL(()=>plan(t,o));for(const[x,y,s]of[[60,1700,1.1],[300,1790,.9],[1000,1730,1.2],[760,1830,1],[40,1000,.9]]){C(x+8,y+10,56*s,'#0002');C(x,y,54*s,'#4f8a55');C(x-14*s,y-14*s,30*s,'#62a067')}
 if(o.extra)fade(lin(o.extra,.8,1),()=>{for(const[n,x,y,d]of[['Stor',520,590,120],['Tangki air',800,700,72],['Silo',1010,484,56],['Pejabat',1320,740,92]]){const[a,b]=pt(x,y);T(n,a+(n=='Tangki air'?18:0),b+d,32)}});
 if(o.dims)fade(o.dims,()=>chip(`${P.lebar} kaki`,290,1400,1,INK,CREAM,32))};
const GR=1180,OUTS=f=>{g.save();g.translate(-241,GR-790*.9);g.scale(.9,.9);f();g.restore()};
const ground=()=>{g.save();g.translate(0,GR-790);hills();g.restore();R(0,GR,W,H-GR,'#c9b27c');for(let i=0;i<50;i++)C(rnd(i)*W,GR+40+rnd(i+80)*650,4+rnd(i)*7,'#b79f69',3)};
const insideV=(t,o={})=>{R(0,0,W,H,mix('#aebcb3','#c9a878',o.warm||0));g.save();g.translate(0,360);inside(t,o);g.restore()};
const flockV=(t,n,a,s,o={})=>{const arr=[];for(let i=0;i<n;i++)arr.push([((i*.618)%1)*1040+20+Math.sin(t*.5+i)*18,1170+rnd(i+21)*690,i]);arr.sort((p,q)=>p[1]-q[1]);
 for(const[x,y,i]of arr){const k=o.pop?pop(o.pop,(i/n)*.7,.3):1;if(k>0)bird(x,y,s*k*lerp(1,1.65,(y-1170)/690),a,t*(1.2+rnd(i)*.9)+i*2.3,rnd(i+77)>.5?1:-1)}};
const K=(x,y,k,s,f)=>at(x,y,s,()=>f(k)); // besarkan kad
Object.assign(S,[
(t)=>{const k=seg(t,.9,2.1),q=seg(t,3.55,3.8);
 R(0,0,W,H,'#2f7288');g.save();g.translate(540,1000);g.rotate(t*.12);for(let i=0;i<14;i++){g.rotate(Math.PI/7);Poly([[0,0],[1600,-160],[1600,160]],'#3a8098')}g.restore();R(0,1330,W,590,'#dcb673');
 if(t>2.3)for(let r=0;r<7;r++)for(let i=0;i<8;i++){const j=r*8+i;bird(i*160+(r%2)*80-60,1180+r*118,pop(t,2.3+rnd(j)*.45,.3)*(1.25+r*.14),1,t*2+j,rnd(j)>.5?1:-1)}
 const sh=t<2.1&&t>.9?Math.sin(t*70)*7*k*(1-k)*4:0;bird(480+sh,1400,lerp(4.6,6.4,k)*(1+.08*Math.sin(Math.PI*lin(t,2.05,2.35))),k,t*1.6);
 if(t<2.3){T('Hari '+Math.floor(lerp(1,P.hari,k)+.01),540,360,220,CREAM,'center',800);if(t>1.95)chip(P.kg35+' kg',540,1560,pop(t,1.95,.3),RED,CREAM,96)}
 else at(540,360,pop(t,2.3,.35),()=>T('× '+num(P.ekor)+' ekor',0,0,142,YEL,'center',800));
 if(q>0){fade(q,()=>R(0,0,W,H,'rgba(35,53,45,.9)'));at(540,880,pop(t,3.6,.35),()=>{T('Macam mana nak',0,-70,112,CREAM,'center',800);T('sampai ke sini?',0,70,112,YEL,'center',800)})}},
(t)=>{const k=seg(t,.2,5);sky(t,k);const y=lerp(1200,860,k);C(770,y,120,'#fff0b8');C(770,y,96,YEL);ground();
 tree(120,1220,1.7,Math.sin(t)*4);tree(985,1215,1.5,Math.sin(t+1)*4);
 fade(lin(t,.7,1.5),()=>{const d=lerp(40,0,seg(t,.7,1.7));T('Dari tanah kosong',540,410+d,108,INK,'center',800);T('ke harvest',540,535+d,130,'#a5402a','center',800);T('Perjalanan satu pusingan ayam pedaging',540,650+d,44,INK,'center',600)})},
(t)=>{planV(t,{fence:seg(t,5,9.4),gate:pop(t,9.6)});
 if(t<5.2)at(540,800,1.4*pop(t,.8)*(1-seg(t,4.6,5.1)),()=>{R(-232,-292,480,600,'#0003',18);R(-240,-300,480,600,CREAM,18);T('KEBENARAN',0,-220,46);T('MERANCANG',0,-168,46);for(let i=0;i<5;i++)R(-170,-100+i*44,(i==4?200:340)*seg(t,1.2+i*.25,1.8+i*.25),14,'#c8d1c8',7);at(70,190,pop(t,3,.4),()=>{g.strokeStyle=RED;g.lineWidth=10;g.beginPath();g.roundRect(-140,-50,280,100,14);g.stroke();T('LULUS',0,3,62,RED,'center',800)},-.14)});
 if(t>9.6){const y=lerp(1250,650,seg(t,10.6,13));PL(()=>{R(1475,y-60,60,120,'#3b7d8c',10);R(1481,y-46,48,26,'#d8f0f4',5);if(y<960&&y>760)for(let i=0;i<14;i++)C(1505+(i%2?1:-1)*(62-((t*90+i*17)%50)),860+rnd(i)*60-30,5,'#8fd6ee')});
  chip('Pintu masuk',810,500,pop(t,10),RED,CREAM,42);chip('Sembur tayar',880,225,pop(t,11.4),'#2f7288',CREAM,36)}},
(t)=>{if(t<6)planV(t,{fence:1,gate:1,house:seg(t,.6,2.4),dims:seg(t,2.3,3.2),extra:lin(t,3.4,4.9)});
 else{const u=t-6;sky(t);ground();OUTS(()=>{shed(t,{post:lin(u,.1,1),wall:seg(u,.7,1.6),roof:seg(u,1.3,2.2),pad:pop(u,2.3),fans:lin(u,2.6,3.5),silo:pop(u,3.4)});
  if(u>2.6)for(let i=0;i<4;i++){const k=((u*.35+i/4)%1);fade(Math.sin(k*3.14)*.9,()=>{const x=lerp(605,790,k);L([[x,560],[x+40,560]],'#57a6c4',7);L([[x+27,547],[x+42,560],[x+27,573]],'#57a6c4',7)})}});
  chip('Pad penyejuk',215,1262,pop(u,2.6),'#2f7288',CREAM,40);chip('Kipas ekzos',640,1262,pop(u,3.1),'#2f7288',CREAM,40);
  K(540,480,pop(u,.8),1.5,k=>card(0,0,k,`${P.luas} ka²`,'keluasan lantai reban',480))}},
(t)=>{insideV(t,{lit:seg(t,3.4,5.2),eq:seg(t,5,6.4)});
 if(t<4){const x=lerp(-200,760,lin(t,.3,3.6));worker(x,1380,2.1,t,{walk:1,arm:Math.sin(t*5)*14});for(let i=0;i<50;i++){const k=(t*1.3+i/50)%1;fade(1-k,()=>C(x+118+k*380,1122+Math.sin(i*9)*k*170,7+k*15,'#c5edf7'))}}
 else worker(lerp(-200,520,lin(t,3.6,5.6)),1380,2.1,t,{walk:t<5.6,arm:10});
 chip('Basmi kuman',540,320,pop(t,.5)*(1-seg(t,3,3.4)),'#2f7288',CREAM,64);chip('Tabur sekam',540,320,pop(t,3.7)*(1-seg(t,5.2,5.5)),'#9a6a24',CREAM,64);chip('Siap untuk ayam masuk',540,320,pop(t,6),'#2f7f68',CREAM,64)},
(t)=>{if(t<3.4){sky(t);ground();OUTS(()=>shed(t));truck(lerp(-450,550,1-Math.pow(1-lin(t,.1,2.6),3)),1385,1.75,t,12,'#d98b2b')}
 else{insideV(t,{heat:1,warm:.7});flockV(t,60,0,.85,{pop:lin(t,3.6,5.8)})}
 K(540,860,pop(t,3.6),1.45,k=>card(0,0,k,num(P.ekor*seg(t,3.7,6.2))+' ekor','anak ayam masuk',520))},
(t)=>{insideV(t,{heat:1,warm:1});flockV(t,62,0,lerp(.85,1,t/10));
 K(260,345,pop(t,.8),1.15,k=>card(0,0,k,'Hari 1–7','minggu pertama',360));
 at(800,365,pop(t,1.4),()=>{R(-190,-150,400,330,CREAM,26);R(-142,-110,34,200,'#dfe5e0',17);C(-125,104,32,RED);const h=175*seg(t,1.8,3.4);R(-134,104-h,18,h,RED,9);T('32–34°C',50,-28,60,INK,'center',800);T('suhu awal',50,34,36,'#5c6d63','center',600)});
 if(t>5){chip('Haba',220,790,pop(t,5.1),'#c2541d',CREAM,48);chip('Air',520,980,pop(t,5.7),'#2f7288',CREAM,48);chip('Makanan',820,980,pop(t,6.3),RED,CREAM,48)}},
(t)=>{const k=lin(t,.6,8.6),day=lerp(7,P.hari,k),a=cl((day-7)/26);insideV(t,{warm:.6*(1-a)});flockV(t,44,a,lerp(1,1.3,a));
 card(540,310,pop(t,.3),'Hari '+Math.floor(day+.01),'umur ayam',340);
 at(540,665,1.05*pop(t,.6),()=>{R(-450,-225,900,450,CREAM,28);T('Berat purata (kg)',-400,-180,36,'#5c6d63','left',600);
  const w=[[0,.04],[7,.19],[14,.48],[21,.93],[28,1.501],[35,2.144]],X=d=>-390+d/35*620,Y=v=>140-v/2.144*240;L([[-390,142],[250,142]],'#b9c4bc',4);
  const p=[];for(let d=0;d<=day;d+=.5){let i=Math.min(4,Math.floor(d/7)),q=(d-w[i][0])/7;const m=j=>j<=0?.15:j>=5?.65:(w[j+1][1]-w[j-1][1])/2;p.push([X(d),Y((2*q**3-3*q*q+1)*w[i][1]+(q**3-2*q*q+q)*m(i)+(-2*q**3+3*q*q)*w[i+1][1]+(q**3-q*q)*m(i+1))])}
  Poly([...p,[p[p.length-1][0],140],[-390,140]],'#ffc83d55');L(p,'#d98b2b',10);C(...p[p.length-1],15,RED);for(const d of[7,14,21,28,35])T(d,X(d),180,34,'#5c6d63','center',600);
  if(day>=28)T(P.kg28,X(28)-50,Y(1.501)-40,50,INK,'center',800);if(day>=34.9)at(338,Y(2.144)+10,pop(t,8.5),()=>{T(P.kg35,0,0,76,'#a5402a','center',800);T('kg/ekor',0,58,34,'#5c6d63','center',600)})});
 chip(`FCR ±${P.fcr}: makanan (kg) bagi setiap kg berat`,540,985,pop(t,9),INK,CREAM,38)},
(t)=>{insideV(t,{});flockV(t,26,.85,1.25);const x=lerp(-200,270,1-Math.pow(1-lin(t,.2,2.6),2));worker(x,1410,2.3,t,{walk:t<2.4,board:1,arm:Math.sin(t*4)*4});
 at(540,520,1.12*pop(t,.8),()=>{R(-420,-240,840,510,CREAM,28);T('Rekod harian',-370,-180,50,INK,'left',800);['Suhu & pengudaraan','Makanan & air','Kesihatan & kematian','Celup kasut sebelum masuk'].forEach((s,i)=>{const y=-94+i*88;R(-370,y-28,56,56,'#dfe7df',12);T(s,-288,y,46,INK,'left',600);const k=seg(t,1.8+i*1.05,2.2+i*1.05);if(k>0){R(-370,y-28,56,56,'#2f7f68',12);L([[-355,y],[-345,y+12],[-345+18*k,y+12-24*k]],'#fff',7)}})})},
(t)=>{sky(t,1);ground();OUTS(()=>shed(t));const go=t>5.6?Math.pow(t-5.6,2.4)*330:0,n=Math.floor(lin(t,.8,4.8)*18),s=1.5,tx0=650,ty0=1385;
 truck(tx0+go,ty0,s,t,n);
 if(t<4.9)for(let i=0;i<18;i++){const k=lin(t,.45+i*.222,.8+i*.222);if(k>0&&k<1)crate(lerp(200,tx0+(-242+(i%6)*52)*s,k),lerp(1270,ty0+(-94-Math.floor(i/6)*38)*s,k)-Math.sin(k*3.14)*150,72,51)}
 worker(120,1395,1.6,t,{arm:t<5?Math.sin(t*14)*22:-46});if(t<4.6){crate(190,1344,72,51);crate(190,1291,72,51)}
 K(290,470,pop(t,.7),1.15,k=>card(0,0,k,`${P.kg35} kg`,'berat purata seekor',400));K(790,470,pop(t,3.8),1.15,k=>card(0,0,k,(t>5.35?'> ':'')+Math.round(P.tan*seg(t,3.9,5.4))+' tan','anggaran berat hidup',420))},
(t)=>{planV(t,{fence:1,gate:1,house:1,extra:1});R(0,0,W,H,`rgba(35,53,45,${.88*seg(t,.4,1.1)})`);
 fade(lin(t,.7,1.3),()=>{T('Satu pusingan selesai.',540,790,88,CREAM,'center',800);T('Pusingan baru bermula.',540,905,88,YEL,'center',800);T('Cuci, rehat reban, mula semula:',540,1045,48,CREAM,'center',600);T(`${P.pusingan} pusingan setahun`,540,1110,48,CREAM,'center',600)})}
])}
