const cv=document.getElementById('c'),g=cv.getContext('2d'),W=1080,H=1920;
const C={cream:'#FFF1D6',ink:'#2B1510',curry:'#C4501B',curry2:'#8E2F12',gold:'#F2A81D',leaf:'#2F7D4F',leaf2:'#1D5A3A',sea:'#1F6F78',sea2:'#134E58',sky:'#F7C978',teal:'#0E3B43',skin:'#8A5232',skin2:'#6E3E25',steel:'#C9CDCB',steel2:'#8F9896',red:'#A8261C',white:'#FFFDF7',wood:'#7A4524'};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ez=x=>1-Math.pow(1-cl(x),3),
back=x=>{x=cl(x);const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},lerp=(a,b,t)=>a+(b-a)*t,sin=Math.sin,PI=Math.PI;
const at=(x,y,s,f,r=0)=>{g.save();g.translate(x,y);g.rotate(r);Array.isArray(s)?g.scale(...s):g.scale(s,s);f();g.restore()};
const R=(x,y,w,h,c,r=0)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const E=(x,y,a,b,c,s=0,e=2*PI)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,s,e);g.fill()};
const P=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fill()};
const L=(c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.stroke()};
const T=(s,x,y,z,c,f='Sign',al='center',max=960)=>{g.font=(f=='Sign'?'':f+' ')+z+'px '+(f=='Sign'?'Sign':'Txt');g.textAlign=al;const w=g.measureText(s).width;if(w>max){z*=max/w;g.font=(f=='Sign'?'':f+' ')+z+'px '+(f=='Sign'?'Sign':'Txt')}g.fillStyle=c;g.fillText(s,x,y);return Math.min(w,max)};
const rnd=i=>{const v=sin(i*127.1+3)*43758.5;return v-Math.floor(v)};
const pop=(x,y,k,f)=>{if(k>0)at(x,y,back(k),f)};
const title=(k,a,b,c1=C.cream,c2=C.gold)=>{g.globalAlpha=cl(k*3);const d=(1-ez(k))*50;if(a)T(a,540,235+d,54,c2,'800');T(b,540,345+d,104,c1);g.globalAlpha=1};
const tag=(s,x,y,k,bg=C.cream,fg=C.ink,z=46)=>pop(x,y,k,()=>{g.font='800 '+z+'px Txt';const w=g.measureText(s).width+z*1.3;R(-w/2,-z*.85,w,z*1.7,bg,z*.4);T(s,0,z*.35,z,fg,'800')});
function steam(x,y,t,n=3,c='rgba(255,255,255,.4)'){for(let i=0;i<n;i++){const X=x+(i-(n-1)/2)*48;const p=[];for(let j=0;j<=12;j++)p.push([X+sin(j*.6+t*2.6+i)*13,y-j*11]);L(c,9,...p)}}
function pot(x,y,s,c=C.curry,t=0,lvl=1){at(x,y,s,()=>{P(C.steel,[-90,-60],[90,-60],[76,50],[-76,50]);R(-78,34,156,26,C.steel2,13);P(C.white,[-70,-50],[-50,-50],[-44,36],[-60,36]);E(0,-60,94,24,C.steel2);E(0,-58,82,18,'#5d6664');if(lvl>0)E(0,-58+(1-lvl)*8,82*Math.sqrt(lvl),18*Math.sqrt(lvl),c);L(C.steel2,9,[-92,-30],[-112,-24],[-104,2],[-86,2]);L(C.steel2,9,[92,-30],[112,-24],[104,2],[86,2])})}
function basket(x,y,s,rice,t){at(x,y,s,()=>{L(C.wood,6,[0,-250],[-88,-40]);L(C.wood,6,[0,-250],[88,-40]);if(rice){E(0,-46,80,54,C.white);for(let i=0;i<16;i++)E(-60+rnd(i)*120,-80+rnd(i+40)*34,6,3,'#E6DAC0')}else{pot(0,-30,.82,C.curry,t);steam(0,-90,t,2)}
P('#C98A3F',[-100,-40],[100,-40],[78,60],[-78,60]);R(-106,-50,212,20,'#A96C2B',10);for(let i=0;i<5;i++)L('#A96C2B',5,[-84+i*4,-14+i*17],[84-i*4,-14+i*17])})}
// orang: ph=fasa langkah
function man(x,y,s,o={}){const {ph=0,shirt=C.white,sar=C.sea,walk=1,cap=C.white,arm=0,skin=C.skin,flip=1,apron,moust,old}=o;
at(x,y,[s*flip,s],()=>{const st=sin(ph)*34*walk;
L(skin,26,[-14,-120],[-14-st,-14]);L(skin,26,[14,-120],[14+st,-14]);R(-30-st,-20,52,18,C.ink,9);R(-2+st,-20,52,18,C.ink,9);
P(sar,[-52,-260],[52,-260],[50+Math.abs(st)*.5,-70],[-50-Math.abs(st)*.5,-70]);
g.globalAlpha=.3;for(let i=0;i<3;i++)L(C.cream,5,[-50,-215+i*50],[50,-215+i*50]);for(let i=0;i<3;i++)L(C.cream,5,[-28+i*28,-255],[-28+i*28,-75]);g.globalAlpha=1;
R(-60,-420,120,175,shirt,34);if(apron)R(-42,-370,84,180,apron,12);
R(-16,-450,32,44,skin,10);E(0,-490,44,50,skin);E(43,-486,9,13,skin);
E(18,-492,5,6,C.ink);E(-12,-492,5,6,C.ink);L(C.ink,4,[-6,-464],[4,-459],[15,-464]);
if(moust)L(old?'#ddd':C.ink,9,[-12,-474],[4,-478],[20,-474]);
R(-45,-544,90,42,cap,[24,24,4,4]);
if(arm==1){L(shirt,34,[46,-395],[82,-350]);L(skin,24,[82,-350],[60,-432])}
else if(arm==2){L(shirt,34,[46,-395],[88,-350]);L(skin,24,[88,-350],[150,-350])}
else{L(shirt,32,[-48,-392],[-66-st*.4,-330]);L(skin,24,[-66-st*.4,-330],[-60-st*.7,-262]);L(shirt,32,[48,-392],[66+st*.4,-330]);L(skin,24,[66+st*.4,-330],[60+st*.7,-262])}
})}
function vendor(x,y,s,t,o={}){const ph=t*6,b=Math.abs(sin(ph))*9;at(x,y-b*s,s,()=>{const sw=sin(ph)*.05;at(-285,-430,1,()=>basket(0,250,1,true,t),sw);at(285,-430,1,()=>basket(0,250,1,false,t),-sw);man(0,0,1,{ph,walk:o.walk??1,arm:1,sar:C.sea,moust:1});
g.strokeStyle='#9A5B2B';g.lineWidth=20;g.lineCap='round';g.beginPath();g.moveTo(-310,-428);g.quadraticCurveTo(40,-452-b,310,-428);g.stroke();L(C.skin,24,[80,-352],[66,-432])})}
function shophouse(x,y,s,c,sign,lit){at(x,y,s,()=>{R(-150,-560,300,560,c);P(C.curry2,[-170,-560],[170,-560],[130,-640],[-130,-640]);for(let i=0;i<8;i++)L('#6b2410',5,[-150+i*43,-560],[-118+i*34,-638]);
for(let i=0;i<3;i++){const X=-118+i*84;R(X,-510,68,140,lit?C.gold:C.leaf2,[34,34,0,0]);for(let j=0;j<5;j++)L('rgba(0,0,0,.22)',4,[X+8,-460+j*18],[X+60,-460+j*18])}
R(-150,-346,300,70,C.red);if(sign)T(sign,0,-298,38,C.cream,'Sign','center',270);R(-150,-276,300,276,'#3a1c12');R(-120,-250,240,250,lit?'#FFD98A':'#5a2e1c');R(-150,-276,24,276,c);R(126,-276,24,276,c);if(lit){R(-100,-80,200,16,C.wood);R(-90,-64,12,64,C.wood);R(78,-64,12,64,C.wood);pot(-50,-108,.42);pot(48,-108,.42,C.gold)}})}
function ground(y,c,c2){R(0,y,W,H-y,c);if(c2)R(0,y,W,14,c2)}
function sun(x,y,r,c){for(let i=3;i>0;i--){g.globalAlpha=.16;E(x,y,r+i*50,r+i*50,c)}g.globalAlpha=1;E(x,y,r,r,c)}
function plate(x,y,s,t,k=9){at(x,y,s,()=>{E(8,26,392,392,'rgba(0,0,0,.22)');E(0,0,390,390,C.white);E(0,0,330,330,'#EFE3CB');
const it=[()=>{E(0,0,215,200,C.white);for(let i=0;i<70;i++){const a=rnd(i)*6.3,r=Math.sqrt(rnd(i+90))*185;at(Math.cos(a)*r,sin(a)*r,1,()=>E(0,0,11,4,'#E3D5B6'),a*3)}},
()=>{g.globalAlpha=.93;blob(20,30,205,C.curry,t);g.globalAlpha=1;blob(-30,60,120,C.gold,t+2);blob(80,-20,85,C.curry2,t+4)},
()=>at(-165,-165,1,()=>{E(0,0,84,58,'#A5481A');E(-14,-8,54,34,'#C9672A');L(C.cream,20,[62,34],[112,66]);E(118,60,15,15,C.cream);E(108,76,15,15,C.cream)},.2),
()=>at(190,-150,1,()=>{for(let i=0;i<4;i++)at(i*30-50,i*8,1,()=>{R(-14,-64,28,120,'#5C9A3D',14);L('#3F7429',4,[0,-54],[0,46])},.35)}),
()=>at(205,120,1,()=>{E(0,0,66,52,C.white);E(4,2,30,27,C.gold)}),
()=>at(-205,110,1,()=>{for(let i=0;i<3;i++){g.strokeStyle='#E8703A';g.lineWidth=26;g.beginPath();g.arc(i*42-40,i*20-20,30,.6,4.6);g.stroke()}})];
it.forEach((f,i)=>{const q=k-i;if(q>0)at(0,0,i<2?ez(q):lerp(1.5,1,ez(q)),()=>{g.globalAlpha=cl(q*4);f();g.globalAlpha=1})})})}
function blob(x,y,r,c,t){g.fillStyle=c;g.beginPath();for(let i=0;i<=60;i++){const a=i/60*2*PI,q=r*(1+.09*sin(a*3+t*.8)+.06*sin(a*5-t*.6));g.lineTo(x+Math.cos(a)*q,y+sin(a)*q)}g.fill()}
function tree(x,y,s,t){at(x,y,s,()=>{P(C.wood,[-60,0],[60,0],[34,-420],[-34,-420]);L(C.wood,44,[0,-330],[-190,-520]);L(C.wood,44,[0,-330],[190,-520]);[[-250,-560,190],[250,-560,190],[-110,-700,210],[130,-700,210],[0,-560,220]].forEach(([a,b,r],i)=>E(a+sin(t+i)*6,b,r,r*.78,i%2?C.leaf:C.leaf2));for(let i=0;i<26;i++)E(-370+rnd(i)*740,-800+rnd(i+30)*330,20,9,'#58A268')})}
const stripes=(c1,c2,a=0)=>{R(0,0,W,H,c1);g.fillStyle=c2;for(let i=0;i<18;i++){g.beginPath();g.moveTo(540,900);const q=a+i/18*2*PI;g.arc(540,900,1500,q,q+PI/18);g.fill()}};
// ---- babak: (t=saat dalam babak, l=masa mula setiap baris, d=tempoh)
const S={
hook(t,l,d){R(0,0,W,H,'#F08A2C');R(0,0,W,700,'#F5A63C');sun(540,800,250,'#FFE09A');
for(let i=0;i<7;i++)shophouse(((i*230-t*38)%1610+1610)%1610-200,1330,.72,i%2?'#B5532A':'#9C4424');ground(1330,C.curry2,C.red);vendor(lerp(430,620,cl(t/d)),1450,1.12,t);
title(t/.6+.6,'ASAL USUL','NASI KANDAR',C.cream,C.ink)},
port(t,l,d){R(0,0,W,H,C.sky);sun(800,600,110,'#FFF0C0');P('#7FA59A',[0,900],[180,740],[420,820],[640,690],[900,800],[1080,730],[1080,960],[0,960]);R(0,920,W,460,C.sea);
for(let j=0;j<7;j++)for(let i=0;i<7;i++)L('rgba(255,255,255,.22)',6,[((i*190+j*77+t*24*(1+j*.2))%1240)-80,960+j*42],[((i*190+j*77+t*24*(1+j*.2))%1240)-20,960+j*42]);
at(lerp(760,600,ez(t/d)),1010+sin(t*1.4)*7,1.05,()=>{for(let i=0;i<6;i++){g.globalAlpha=.55-i*.08;E(50+i*46+t*6%46,-400-i*34,34+i*13,28+i*10,'#6b5b52')}g.globalAlpha=1;R(-120,-190,340,100,C.white,8);for(let i=0;i<6;i++)E(-86+i*54,-140,14,14,C.sea2);R(0,-370,76,190,C.red);R(0,-340,76,28,C.ink);L(C.ink,10,[-230,-90],[-230,-370]);L(C.ink,4,[-230,-370],[0,-190]);P(C.ink,[-370,-100],[370,-100],[300,60],[-310,60]);R(-330,28,630,32,C.red)});
ground(1240,'#A87444',C.wood);for(let i=0;i<9;i++)L('#8a5a30',6,[i*140-40,1254],[i*160-120,1920]);
for(let i=0;i<4;i++){const X=((t*95+i*330)%1400)-160;man(X,1420+i%2*36,.72,{ph:t*7+i,sar:[C.curry,C.leaf,C.red,C.sea2][i],shirt:['#E9D9B8','#D98B4A','#F2E5C9','#B9C9BE'][i],cap:'#D9B36A',skin:i%2?C.skin:C.skin2});at(X,1420+i%2*36-400-Math.abs(sin(t*7+i))*4,1,()=>{R(-78,-68,156,72,'#D2A867',30);L('#A67F43',5,[-50,-34],[50,-34])})}
title(t/.6,'AWAL 1900-AN','WELD QUAY',C.ink,C.red)},
pole(t,l,d){R(0,0,W,H,C.leaf2);E(540,960,500,500,C.leaf);ground(1370,'#163f2a');vendor(540,1400,1.28,t,{walk:.7});
const a=t-l[0],b=t-l[1],c=t-l[2],n=t-l[3];tag('NASI PUTIH',205,1470,b*3,C.white);tag('KARI',872,1470,c*3,C.gold);
if(n<0)title(t/.6,'DIPIKUL DI BAHU','KAYU KANDAR');else title(n/.6,'DARI SITULAH NAMANYA','NASI KANDAR');},
tree(t,l,d){R(0,0,W,H,'#F6D79B');sun(180,620,80,'#FFF3CC');for(let i=0;i<4;i++)shophouse(i*320+60,1260,.62,['#D98B62','#88A896','#D9B25F','#A9767B'][i]);ground(1260,'#B9884A','#8f6330');tree(600,1360,1.02,t);
man(330,1420,.82,{walk:0,ph:0,sar:C.curry,arm:2,moust:1});R(410,1230,420,26,C.wood,8);R(430,1250,20,170,C.wood);R(790,1250,20,170,C.wood);pot(500,1180,.78,C.curry);pot(640,1180,.78,C.gold);pot(765,1180,.62,C.curry2);steam(570,1100,t,4);
man(930,1430,.76,{walk:0,sar:C.leaf,cap:'#D9B36A',shirt:'#E9D9B8',flip:-1,skin:C.skin2});
const n=t-l[3];title(t/.6,'LEBUH CAMPBELL','1907',C.ink,C.red);
if(n>0){pop(540,800,n*2,()=>{g.rotate(-.05);R(-430,-120,860,240,C.red,26);g.strokeStyle=C.gold;g.lineWidth=8;g.beginPath();g.roundRect(-412,-102,824,204,18);g.stroke();T('RESTORAN TERTUA',0,10,78,C.cream);T('Malaysia Book of Records',0,68,42,C.gold,'800')})}},
shop(t,l,d){R(0,0,W,H,C.teal);const k=[t+.2,t-l[1]-.5,t-l[2]];[['BAHU','Awal 1900-an'],['GERAI','Selepas perang'],['RESTORAN','1970-an']].forEach(([a,b],i)=>{const y=590+i*330;const q=k[i]*2.2;if(q<=0)return;const x=(1-ez(q))*(i%2?500:-500);g.save();g.globalAlpha=cl(q*2);g.translate(x,0);R(70,y-140,940,290,[C.curry,C.leaf,C.red][i],34);T(a,480,y+4,84,C.cream,'Sign','left',490);T(b,482,y+68,48,'#FFE2A6','800','left');g.beginPath();g.roundRect(70,y-140,380,290,34);g.clip();R(70,y-140,380,290,'rgba(0,0,0,.18)');
if(i==0)vendor(258,y+140,.44,t);if(i==1){R(130,y+30,260,18,C.wood);R(140,y+40,12,110,C.wood);R(368,y+40,12,110,C.wood);for(let j=0;j<6;j++)P(j%2?C.cream:C.gold,[120+j*47,y-110],[167+j*47,y-110],[167+j*47,y-64],[143+j*47,y-50],[120+j*47,y-64]);man(258,y+190,.42,{walk:0,moust:1});R(130,y+30,260,18,C.wood);pot(190,y+4,.44);pot(325,y+4,.44,C.gold)}if(i==2)shophouse(258,y+148,.42,'#E0B25A','NASI KANDAR',1);g.restore()});
title(t/.6,'DARI JALANAN KE KEDAI','BERUBAH TEMPAT')},
fame(t,l,d){const n=t-l[4];if(n<-.1){stripes('#E9951C','#F2A81D',t*.05);plate(540,900,.98,t,(t+.1)*2.4);const y=[l[1],l[2],l[3]];tag('CEPAT',220,480,(t-y[0])*3,C.red,C.cream,54);tag('BANYAK LAUK',800,560,(t-y[1])*3,C.leaf2,C.cream,54);tag('SEMUA KAUM SEMEJA',540,1360,(t-y[2])*3,C.ink,C.cream,54);title(t/.6,'KENAPA TERUS','TERKENAL?',C.ink,C.red)}
else{R(0,0,W,H,C.sea2);for(let i=0;i<4;i++){g.strokeStyle='rgba(255,255,255,'+(.25*(1-((n*.5+i/4)%1)))+')';g.lineWidth=8;g.beginPath();g.arc(540,900,150+((n*.5+i/4)%1)*620,0,7);g.stroke()}
[[200,640],[870,620],[190,1130],[880,1140],[540,1310]].forEach(([x,y],i)=>{const k=cl(n*1.6-i*.3);if(k>0){g.setLineDash([4,26]);L(C.gold,10,[540,900],[lerp(540,x,k),lerp(900,y,k)]);g.setLineDash([]);pop(x,y+95,(k-.6)*2.5,()=>shophouse(0,0,.32,['#D98B62','#88A896','#D9B25F','#C77F85','#9DB56B'][i],'KANDAR',1))}});E(540,900,150,150,C.red);T('PENANG',540,918,52,C.cream);title(n/.5+.3,'DARI PULAU PINANG','KE NEGERI LAIN')}},
heritage(t,l,d){stripes('#7d1b14',C.red,t*.06);const k=cl((t-.3)*2.6);pop(540,900,k,()=>{g.rotate(-.06*(1-k));for(let i=0;i<24;i++)at(0,0,1,()=>E(0,-370,56,56,C.gold),i/24*2*PI+t*.1);E(0,0,372,372,C.gold);E(0,0,325,325,C.cream);T('WARISAN',0,-70,104,C.red,'Sign','center',560);T('NEGERI',0,40,104,C.red);T('PULAU PINANG',0,118,56,C.ink,'800');T('2026',0,205,74,C.leaf2)});title(t/.6,'DIWARTAKAN','RASMI')},
why(t,l,d){const n=t-l[2],m=t-l[1];stripes('#143f29',C.leaf2,-t*.05);if(n<0){pop(540,890,t*2+.5,()=>{g.rotate(sin(t*2.2)*.05);T('?',0,250,760,C.gold)});tag('TIADA KAJIAN SAINTIFIK',540,1330,m*3,C.cream,C.red,54);title(t/.6+.3,'KENAPA DI PENANG','LEBIH SEDAP?')}else{pop(540,1010,n*2.4,()=>{T('4',0,130,620,C.gold);T('SEBAB',0,310,150,C.cream)});title(n/.6,'KATA PENGUSAHA & PEMINAT','')}},
r1(t,l,d){R(0,0,W,H,'#E9A33A');P('#D98C22',[0,1180],[1080,1080],[1080,1920],[0,1920]);title(t/.6,'SEBAB 1','REMPAH',C.ink,C.red);
const a=t-l[2],b=t-l[3];[['Jintan manis','#A9B25A',270,850,a],['Jintan putih','#9A6B35',800,850,a-1],['Lada putih','#EFE2C2',215,1200,b],['Badam','#B5652E',540,1290,b-.8],['Gajus','#F0D29A',865,1200,b-1.4]].forEach(([n,c,x,y,k],i)=>pop(x,y,k*2.4,()=>{E(0,26,150,56,'rgba(0,0,0,.18)');E(0,0,150,92,C.wood);E(0,-14,132,72,'#4d2814');for(let j=0;j<80;j++){const q=rnd(j+i*99)*6.3,r=Math.sqrt(rnd(j+i*50))*.88;at(Math.cos(q)*124*r,-14+sin(q)*64*r-6*(1-r)*4,1,()=>i==2?E(0,0,11,11,j%3?c:'#D4C39A'):i>2?E(0,0,24,13,j%3?c:'#D09A5C'):E(0,0,13,4.5,j%3?c:'#C9C98A'),q*4)}tag(n,0,122,1,C.cream,C.ink,42)}));
if(a<0)at(540,980,1.2,()=>{E(0,190,330,60,'rgba(0,0,0,.18)');P('#7d827f',[-300,60],[300,60],[260,190],[-260,190]);E(0,60,300,70,'#A3A9A5');E(0,58,225,44,C.curry);const x=sin(t*4.5)*95;at(x,20,1,()=>{R(-215,-52,430,104,'#8C928F',52);R(-215,-52,430,34,'#B3B9B6',[52,52,0,0]);R(-275,-22,70,44,C.wood,20);R(205,-22,70,44,C.wood,20)});for(let i=0;i<16;i++)E(-200+rnd(i)*400,62+rnd(i+9)*30,7,5,C.gold)})},
r2(t,l,d){R(0,0,W,H,C.curry2);E(540,1050,560,560,'#A63E17');const n=t-l[2];
at(540,1210,1.15,()=>{E(0,60,400,110,'rgba(0,0,0,.25)');E(0,20,400,120,C.white);E(0,10,330,90,'#EADDC2');const f=ez((n+.4)/2.4);if(f>0){E(0,14,320*f,84*f,C.curry);E(-50,26,200*f,48*f,C.gold)}g.fillStyle=C.white;g.beginPath();g.moveTo(-205,14);g.bezierCurveTo(-190,-230,190,-230,205,14);g.fill();for(let i=0;i<44;i++){const a=rnd(i)*PI,r=rnd(i+5)*.9;at(-Math.cos(a)*180*r,-sin(a)*150*r,1,()=>E(0,0,11,4,'#E2D4B5'),i)}
if(f>0){g.save();g.beginPath();g.moveTo(-205,14);g.bezierCurveTo(-190,-230,190,-230,205,14);g.clip();[[C.curry,0,0],[C.gold,-120,.35],['#6E1F0C',110,.6]].forEach(([c,x,q])=>{const k=ez((n+.3-q)/2);g.fillStyle=c;g.beginPath();g.moveTo(x-95,-240);g.lineTo(x+95,-240);const b=-200+k*230;for(let i=0;i<=20;i++)g.lineTo(x+95-i*9.5,b+sin(i*1.1+x)*20*k-(i%7==0?26:0));g.fill()});g.restore()}});
const ph=t*1.8,x=540+sin(ph)*70,y=770+Math.cos(ph*1.3)*16;const c=[C.curry,C.gold,'#6E1F0C'][Math.floor(cl(n/1.2,0,2))];if(n>-.3){g.fillStyle=c;g.beginPath();g.moveTo(x-34,y+30);g.lineTo(x+34,y+30);g.lineTo(x+16,1040);g.lineTo(x-16,1040);g.fill()}
at(x,y,1.1,()=>{L(C.steel,20,[60,-10],[330,-230]);L(C.skin,58,[300,-205],[470,-330]);L(C.white,96,[470,-330],[640,-450]);E(300,-206,38,34,C.skin);P(C.steel2,[-86,-20],[86,-20],[52,46],[-52,46]);E(0,-20,88,22,C.steel);E(0,-18,74,15,c)});
title(t/.6,'SEBAB 2','JOKI KUAH');tag('KUAH BANJIR!',540,1420,(n-1)*3,C.gold,C.ink,60)},
r3(t,l,d){const n=cl((t-l[1])/(d-l[1]-.5));R(0,0,W,H,'#9BD0C4');sun(lerp(140,940,cl(t/d)),620-sin(cl(t/d)*PI)*110,80,'#FFE79A');shophouse(540,1330,1.0,'#E6C27A','');R(0,1130,W,34,C.wood);R(0,1164,W,240,'#96562C');for(let i=0;i<8;i++)L('#7A4524',5,[i*150,1170],[i*150,1400]);[C.curry,C.gold,C.curry2,'#A5481A'].forEach((c,i)=>{const lv=cl(1.15-Math.max(0,(t-l[2])/(1.5))*(1+i*.12));pot(150+i*260,1070,1.12,c,t,lv);if(lv>.3)steam(150+i*260,980,t+i,3,'rgba(255,255,255,.7)')});ground(1400,'#5a2e1c');title(t/.6,'SEBAB 3','SEGAR',C.ink,C.red);tag('HABIS DIJUAL',540,860,(t-l[2]-1.1)*3,C.red,C.cream,72)},
r4(t,l,d){R(0,0,W,H,'#F2C98B');E(540,1000,520,520,'#EDB866');ground(1390,'#A5602E',C.wood);[[210,.92,{sar:'#6E5A7E',old:1,moust:1,cap:C.ink,shirt:'#E8DFCB'}],[540,.98,{sar:C.sea,moust:1}],[870,.9,{sar:C.curry,cap:C.leaf2,shirt:'#F7F0DF',apron:C.red}]].forEach(([x,s,o],i)=>{const k=(t-(i?l[1]+(i-1)*.8:-.4))*2;if(k>0){g.globalAlpha=cl(k);man(x,1430+(1-ez(k))*70,s*1.12,{walk:0,...o});g.globalAlpha=1;tag(['DATUK','AYAH','ANAK'][i],x,1470,k-.4,C.cream,C.ink,42)}});
const q=cl((t-l[1])/2.2),x=lerp(210,870,q);at(x,800-Math.abs(sin(q*PI*2))*110,1,()=>{R(-85,-105,170,190,C.cream,14);R(-85,-105,30,190,C.red,[14,0,0,14]);for(let i=0;i<4;i++)L('#C9A86E',7,[-36,-60+i*36],[60,-60+i*36])},sin(t*3)*.08);title(t/.6,'SEBAB 4','RESIPI KELUARGA',C.ink,C.red)},
end(t,l,d){const n=t-l[4];stripes('#0f4230',C.leaf2,t*.05);plate(540,880,lerp(.85,1,ez(t/2)),t,9);steam(540,640,t,4,'rgba(255,255,255,.45)');if(n<0)title(t/.6,'LEBIH 100 TAHUN SEJARAH','SATU PINGGAN');else{title(n/.6+.2,'KEDAI MANA','PILIHAN ANDA?');tag('KOMEN DI BAWAH',540,1330,(n-.5)*3,C.gold,C.ink,60)}
}};
let TL;const D=()=>TL[TL.length-1].end;
function wipe(p){// kuah banjir: p -1..1
const y=p<0?lerp(-260,H+260,1+p):lerp(-260,H+260,p);const e=i=>sin(i*.1+p*5)*38+sin(i*.23+1)*16+110*Math.pow(Math.max(0,sin(i*.29+.6)),8)*(.5+.5*sin(i*.07+2));g.fillStyle=C.curry;g.beginPath();
if(p<0){g.moveTo(0,-400);for(let i=0;i<=108;i++)g.lineTo(i*10,y+e(i));g.lineTo(W,-400)}else{g.moveTo(0,H+400);for(let i=0;i<=108;i++)g.lineTo(i*10,y+e(i));g.lineTo(W,H+400)}g.fill()}
function draw(t){let i=TL.findIndex(s=>t<s.end);if(i<0)i=TL.length-1;const s=TL[i];g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
S[s.id](t-s.start,s.lines.map(l=>l[1]-s.start),s.end-s.start);
const w=.36;for(const q of TL.slice(1)){const p=(t-q.start)/w;if(p>-1&&p<1)wipe(p)}
let ln=null;for(const l of s.lines)if(t>=l[1]-.05)ln=l;const nx=TL[i].end-t;
if(ln&&nx>.2){g.font='800 58px Txt';const wd=ln[0].split(' ');let rows=[ln[0]];if(g.measureText(ln[0]).width>820){let m=1e9;for(let k=1;k<wd.length;k++){const r=[wd.slice(0,k).join(' '),wd.slice(k).join(' ')],q=Math.max(...r.map(x=>g.measureText(x).width));if(q<m){m=q;rows=r}}}
const h=rows.length*74+44,mw=Math.max(...rows.map(r=>g.measureText(r).width))+80,y=1620-h/2;R(540-mw/2,y,mw,h,'rgba(28,12,8,.9)',28);rows.forEach((r,j)=>T(r,540,y+78+j*74,58,C.white,'800'))}
if(t>D()-.5){g.fillStyle='rgba(15,8,5,'+cl((t-D()+.5)/.5)+')';g.fillRect(0,0,W,H)}}
window.ready=(async()=>{TL=window.TIMING||await(await fetch('timing.json')).json();await Promise.all(['40px Sign','600 40px Txt','800 40px Txt'].map(f=>document.fonts.load(f)));window.dur=D();window.draw=draw;draw(0);
if(!navigator.webdriver){const a=new Audio('../out/audio.m4a');cv.onclick=()=>{a.play();(function f(){draw(a.currentTime);requestAnimationFrame(f)})()}}})();
