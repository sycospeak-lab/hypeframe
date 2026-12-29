// Bahagian sejarah: teks & angka di atas scene 3D. Sumber setiap fakta: lihat README.md
const OFF=96,TOTAL=OFF+DUR;
const HSAY=[ // pencerita: kepala tren kartun
 {a:.8,b:3.2,l:['Sebelum awak percaya','thread pelik-pelik…']},{a:3.4,b:5.9,l:['Dengar dulu','asal usul saya.']},
 {a:10.6,b:13.8,l:['Waktu ini saya','cuma lukisan.']},
 {a:18.6,b:21.8,l:['Yeay!','Saya jadi dibina!']},
 {a:23.0,b:25.4,l:['Eh eh eh…','BREEEK!']},{a:27.0,b:29.8,l:['Baru nak bermula,','dah kena berhenti.']},
 {a:37.6,b:40.8,l:['Mahal sangat ke','saya ni?']},
 {a:46.2,b:48.8,l:['Bayar, tapi tiada','kereta api?!']},
 {a:54.0,b:56.8,l:['Putus, lepas tu sambung.','Macam bekas kekasih.']},
 {a:62.0,b:64.8,l:['Pening kepala saya.','Yang mana satu ni?']},
 {a:73.0,b:75.8,l:['Jangan banding kos bina','dengan kos penuh, ya!']},
 {a:92.4,b:95.6,l:['Akhirnya…','SAYA BERJALAN!']}];
const HX=[0,6,14,22,30,41,49,57,65,76,90];
const pop=(t,a,d=.35)=>back(p(t,a,d));
const head=(t,a,yr,ttl,c='#ffd84d')=>g(540,215,pop(t,a+.1),0,big(0,0,yr,120,c,24))+g(540,335,pop(t,a+.3),0,big(0,0,ttl,Math.min(86,1760/ttl.length),'#fff',20));
// kad fakta: [masa, baris besar, baris kecil, warna jalur]
function cards(t,L,y0=430,gap=22){let y=y0;return L.map(([a,b,s,c='#ffd84d'])=>{const n=s?s.length:0,h=106+n*56,q=out(p(t,a,.4)),yy=y;y+=h+gap;if(!q)return'';
  return g(mix(-1100,0,q),yy,1,0,rect(70,0,940,h,26,'#fff','fill-opacity=".95"')+rect(70,0,20,h,10,c)+`<text x="120" y="70" font-size="58" fill="${INK}">${b}</text>`+(s||[]).map((q,i)=>`<text x="120" y="${126+i*56}" font-size="46" fill="#4b4560">${q}</text>`).join(''))}).join('')}
const stamp=(t,a,s,c,y,x=540)=>{const k=p(t,a,.16);return k?g(x,y,mix(3,1,out(k)),-8,rect(-s.length*37-40,-78,s.length*74+80,156,20,'#fff',`stroke="${c}" stroke-width="14" fill-opacity=".95"`)+txt(0,44,s,122,c,'class="d"')):''};
const note=(t,a,s,y)=>t>a?`<text x="540" y="${y}" font-size="40" fill="#fff" text-anchor="middle" stroke="${INK}" stroke-width="10" paint-order="stroke" stroke-linejoin="round" opacity="${p(t,a,.4)}">${s}</text>`:'';
const HF=[
 t=>g(540,430,pop(t,.05,.3),-3,big(0,0,'ASAL USUL',150,'#fff',30)+big(0,190,'ECRL',250,'#ffd84d',36))+g(540,760,pop(t,.7),0,rect(-400,-52,800,96,24,'#e2343f',st(8))+txt(0,16,'Siapa cadang? Siapa henti? Siapa sambung?',40)),
 t=>head(t,6,'2005 – 2007','Idea')+cards(t,[[6.8,'2005: Rancangan Fizikal Negara',['Sudah sebut rel sambung timur–barat']],[8.4,'2007: ECERDC cadangkan ECRL',['Majlis pembangunan Pantai Timur,','zaman PM Abdullah Badawi']]]),
 t=>head(t,14,'2016 – 2017','Diluluskan')+cards(t,[[14.7,'Okt 2016: PM Najib umum',['Dalam Bajet 2017: RM55 bilion']],[15.9,'Nov 2016: kontrak dengan CCCC',['Syarikat China. Pinjaman juga dari China']],[17.1,'Ogos 2017: kerja bermula']])+stamp(t,18.2,'LULUS','#1f8a5b',1010,740),
 t=>head(t,22,'Julai 2018','Dihentikan!','#ff6b5e')+cards(t,[[23.4,'Kerajaan bertukar',['PM baharu: Mahathir Mohamad']],[25.0,'3 Julai: arahan berhenti kerja',['Menteri Kewangan Lim Guan Eng:','kos sebenar boleh cecah RM81 bilion']]]),
 t=>head(t,30,'Apa sebabnya?','3 alasan kerajaan waktu itu')+cards(t,[[31.0,'1. Kos terlalu tinggi',['Azmin Ali, Jan 2019: negara tak','mampu menanggungnya buat masa ini'],'#ff6b5e'],[33.0,'2. Faedah ± RM500 juta setahun',['Jika diteruskan seperti asal'],'#ff6b5e'],[35.0,'3. Kontrak lama kurang jelas',['Harga sekali gus, butiran teknikal kabur'],'#ff6b5e']]),
 t=>head(t,41,'Januari 2019','Dibatalkan?','#ff6b5e')+cards(t,[[41.9,'Azmin umum: projek dibatalkan',['Menteri Kewangan sendiri terkejut']],[43.9,'Tapi batal pun perlu bayar:']])+(t>44.7?g(540,850,pop(t,44.7),-2,big(0,0,'± RM21.78 bilion',118,'#ff6b5e',26)+big(0,105,'dan dapat 0 km rel',72,'#fff',18)):''),
 t=>head(t,49,'April 2019','Disambung semula','#7dffa0')+cards(t,[[49.8,'Oleh kerajaan yang SAMA',['PM Mahathir. Perunding: Daim Zainuddin'],'#27a36d'],[51.3,'Kos bina: RM65.5b → RM44b',['Laluan ditukar ke selatan,','terowong Genting digugurkan'],'#27a36d'],[52.8,'Julai 2019: kerja sambung',null,'#27a36d']]),
 t=>head(t,57,'2021 – 2022','Laluan tukar balik')+cards(t,[[57.8,'2021: Menteri Wee Ka Siong',['Balik ke laluan utara (Gombak).','Kos bina naik ke RM50.27b']],[60.0,'2022: PM Anwar teruskan',['Kekal laluan utara. Kos penuh RM74.96b']]]),
 t=>{const B=[['Asal (BN)',85.97,'#ff6b5e'],['2019 (PH)',66.02,'#27a36d'],['2022 (akhir)',74.96,'#ffd84d']],y0=1040;
  return head(t,65,'Kos penuh','termasuk faedah, tanah, dll.')+rect(70,400,940,740,30,'#fff','fill-opacity=".95"')+path(`M120 ${y0}H960`,'none',st(6))+B.map(([n,v,c],i)=>{const q=out(p(t,65.9+i*.9,.7)),h=v*5.4*q,x=240+i*300;return rect(x-95,y0-h,190,h,8,c,st(7))+(q>.02?txt(x,y0-h-22,'RM'+(v*q).toFixed(2)+'b',52,INK):'')+txt(x,y0+60,n,46,INK)}).join('')
   +(t>69.4?g(540,1215,pop(t,69.4),-2,big(0,0,'Jimat RM11.01 bilion',98,'#7dffa0',24)):'')+note(t,70.4,'berbanding kos asal (≈13%)',1290)},
 t=>head(t,76,'Berbaloi?','')+cards(t,[[76.6,'✅ Jimat RM11b (angka rasmi)',['Dan kos penamatan RM21.78b dielak'],'#27a36d'],[78.6,'✅ Syarat kontrak lebih baik',['Kerja sivil syarikat tempatan 30% → 40%'],'#27a36d'],[80.6,'❌ Lewat 2½ tahun',['Sasaran siap: Jun 2024 → Dis 2026'],'#ff6b5e'],[82.6,'❌ Jimat asalnya ± RM20 bilion',['Susut selepas laluan ditukar balik'],'#ff6b5e'],[84.4,'⚖️ Masih dipertikai',['Najib: murah sebab skop dipotong','MRL: tanpa terowong pun, masih RM55.5b'],'#8a7fd0']],310,16)+(t>86.6?capt(1330,'Jimat di kertas, rugi masa. Anda nilai!',pop(t,86.6),42):''),
 t=>head(t,90,'12 Dis 2026','ECRL beroperasi!','#7dffa0')+cards(t,[[90.7,'Gombak – Kota Bharu: 523 km',['Ekspres lebih kurang 4 jam'],'#27a36d']])+(t>95?rect(0,0,W,H,0,'#0b0820',`opacity="${p(t,95,1)}"`):''),
];
function hist(t){let i=HX.length-1;while(HX[i]>t)i--;const c=HSAY.find(s=>t>=s.a&&t<s.b);let s=HF[i](t);
  if(c){const up=out(p(t,c.a-.0,.25))*(1-p(t,c.b-.15,.15)),m=cl(Math.abs(Math.sin(t*19)));SAY.push({a:c.a,b:t<Math.min(c.b,c.a+plain(c.l.join('')).length*.06+.2)?c.b:c.a,w:'tren',l:['']});
    s+=train(200,mix(2150,1690,up),.56,t,{lx:.5,ly:-.4,angry:i==3||i==5});SAY.pop();
    const FS=Math.min(60,(660-80)/.52/Math.max(...c.l.map(q=>q.length))),w=Math.max(...c.l.map(q=>q.length))*FS*.52+80,k=pop(t,c.a+.08,.25)*(1-p(t,c.b-.12,.12));
    s+=g(380,1610,k,0,path('M10 -20L-62 30L10 60Z','#fff',st(9))+rect(0,-100,w,200,46,'#fff',st(9))+path('M4 -14h12v68h-12Z','#fff')+c.l.map((q,j)=>`<text x="${w/2}" y="${-14+j*70}" font-size="${FS}" fill="${INK}" text-anchor="middle">${q}</text>`).join(''))}
  return s}
let S3=null;
let BG=null;async function useBg(src){if(!BG){BG=document.createElement('img');BG.style.cssText='position:absolute;left:0;top:0;width:1080px;height:1920px';document.body.insertBefore(BG,document.getElementById('v'))}BG.src=src;await BG.decode()}
function boot(w=648){S3=Scene3D.init(document.getElementById('c'),w,w*16/9,{refl:288,sh:1024})}
function render(t){const c=document.getElementById('c'),h=t<OFF;c.style.display=h&&S3?'block':'none';if(BG)BG.style.display=h?'block':'none';if(h&&S3)S3.draw(t);document.getElementById('v').innerHTML=h?hist(t):cartoon(t-OFF)}
const plan=()=>({OFF,TOTAL,HX,hist:HSAY.map(s=>({a:s.a,b:s.b,w:'tren',n:s.l.join(' ').length})),story:SAY.map(s=>({a:s.a+OFF,b:s.b+OFF,w:s.w,n:plain(s.l.join(' ')).length}))});
