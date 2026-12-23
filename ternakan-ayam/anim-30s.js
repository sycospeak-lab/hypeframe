// Versi 30 saat: guna babak sedia ada, dipotong dan dilajukan. Pratonton: index.html#short atau #short-v
if(/short/.test(location.hash)){
END=30;TITLE.fill('');
// [mula, tamat, babak, saat babak mula, saat babak tamat]
const CUT=[[0,5.4,0,0,5.4],[5.4,7.9,2,5,10.6],[7.9,10.6,3,6.05,11],[10.6,12.4,5,.5,3.35],[12.4,14.3,5,3.45,6.6],[14.3,18,6,4.6,8.6],[18,20.6,7,.5,9],[20.6,22,7,9,10.4],[22,27.6,9,.6,6.5],[27.6,30,-1,0,2.4]];
CAP.splice(0,CAP.length,[5.5,7.8,'Ukur tapak, pagar keliling.'],[8,10.5,`Reban jenis tertutup, ${P.lebar} × ${P.panjang} kaki.`],[10.7,12.35,'Dah sampai pun!'],[12.5,14.25,`${num(P.ekor)} ekor anak ayam.`],
[14.4,17.95,'Haba, air, makanan. Semua kena cukup.'],[18.1,21.95,`Masuk hari ke-${P.hari}, dah 2 kilo lebih seekor.`],[22.05,25.1,'Dah cukup umur. Jom tangkap, jual!'],[25.2,27.5,`Satu pusingan, boleh dapat ${P.tan} tan lebih.`]);
const tutup=t=>{R(0,0,W,H,INK);g.save();g.translate(W/2,H*.62);g.rotate(t*.1);for(let i=0;i<14;i++){g.rotate(Math.PI/7);Poly([[0,0],[1700,-170],[1700,170]],'#2a4036')}g.restore();
 const y=V?600:250,z=V?100:120;at(W/2,y,pop(t,.15,.4),()=>{T('Dari tanah kosong',0,0,z,CREAM,'center',800);T('ke harvest',0,z*1.15,z*1.15,YEL,'center',800)});
 T(`${P.hari} hari. ${num(P.ekor)} ekor.`,W/2,y+z*2.5,V?60:56,CREAM,'center',700);
 const n=V?5:8;for(let i=0;i<n;i++)bird((i+.5)*W/n,V?1330:960,pop(t,.35+i*.05,.35)*(V?1.9:2),1,t*3+i*1.7,i%2?-1:1)};
const run=(c,t)=>{g.save();const u=lerp(c[3],c[4],(t-c[0])/(c[1]-c[0]));c[2]<0?tutup(u):S[c[2]](u);g.restore()};
window.render=t=>{t=cl(t%30,0,29.999);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;let i=CUT.length-1;while(CUT[i][0]>t)i--;const c=CUT[i],k=(t-c[0])/.35;
 if(i&&k<1&&c[2]!==CUT[i-1][2]){run(CUT[i-1],t);g.save();g.beginPath();g.arc(W/2,H/2,1110*io(k),0,7);g.clip();run(c,t);g.restore()}else run(c,t);hud(t,0)};
}
