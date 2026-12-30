// Latar 3D: meja (buku) dan bandar (bendera). Deterministik: draw(id,u,k), u = saat dalam babak, k = 0..1
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(a,b,k)=>a+(b-a)*k,cl=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)};
const cv=(w,h,f,srgb=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const V=(...a)=>new T.Vector3(...a);
const SERIF='"DejaVu Serif","Liberation Serif",serif';
const wrap=(x,s,X,y,w,lh)=>{let l='';for(const q of s.split(' ')){if(x.measureText(l+q).width>w){x.fillText(l,X,y);y+=lh;l=''}l+=q+' '}x.fillText(l,X,y);return y+lh};
function wood(){const r=seeded(4);return cv(1024,1024,(x,W,H)=>{for(let p=0;p<4;p++){const X=p*256,b=70+r()*22;x.fillStyle=`rgb(${b},${b*.55|0},${b*.3|0})`;x.fillRect(X,0,256,H);
  for(let i=0;i<150;i++){const a=r()*.25,o=X+r()*256,am=r()*9,f=.003+r()*.006;x.strokeStyle=r()<.6?`rgba(25,10,4,${a})`:`rgba(190,120,70,${a*.5})`;x.lineWidth=.6+r()*2;x.beginPath();for(let y=0;y<=H;y+=16)x.lineTo(Math.max(X,Math.min(X+255,o+Math.sin(y*f+i)*am)),y);x.stroke()}
  x.fillStyle='rgba(0,0,0,.65)';x.fillRect(X,0,3,H)}})}
function cover(col,lines,gold='#e9c46a'){const r=seeded(col.length+lines[0].length);return cv(768,1024,(x,W,H)=>{x.fillStyle=col;x.fillRect(0,0,W,H);for(let i=0;i<26000;i++){x.fillStyle=r()<.5?'rgba(0,0,0,.09)':'rgba(255,255,255,.05)';x.fillRect(r()*W,r()*H,2,2)}
  x.strokeStyle=gold;x.lineWidth=7;x.strokeRect(50,50,W-100,H-100);x.lineWidth=2;x.strokeRect(68,68,W-136,H-136);x.fillStyle=gold;x.textAlign='center';lines.forEach(([s,z,y])=>{x.font=`bold ${z}px ${SERIF}`;x.fillText(s,W/2,y)})})}
function paper(x,W,H,seed=1){const r=seeded(seed);x.fillStyle='#efe6d0';x.fillRect(0,0,W,H);for(let i=0;i<9000;i++){x.fillStyle=`rgba(120,90,40,${r()*.07})`;x.fillRect(r()*W,r()*H,2,2)}x.fillStyle='#2a2119'}
const MY=cl2=>cv(1400,700,(x,W,H)=>{const n=cl2?11:14,h=H/n;for(let i=0;i<n;i++){x.fillStyle=i%2?'#fff':'#cc0001';x.fillRect(0,i*h,W,h+1)}
  const ch=h*(cl2?6:8);x.fillStyle='#010066';x.fillRect(0,0,W/2,ch);x.fillStyle='#ffcc00';const cx=W*.2,cy=ch/2,R=ch*.36;x.beginPath();x.arc(cx,cy,R,0,7);x.fill();x.fillStyle='#010066';x.beginPath();x.arc(cx+R*.34,cy,R*.87,0,7);x.fill();
  x.fillStyle='#ffcc00';const N=cl2?11:14,sx=W*.33,sr=ch*.27;x.beginPath();for(let i=0;i<N*2;i++){const a=i/N*Math.PI-Math.PI/2,q=i%2?sr*.55:sr;x.lineTo(sx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.fill()});

export function init(canvas,W,H){
  const R=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;
  const cam=new T.PerspectiveCamera(40,W/H,.05,1500),std=o=>new T.MeshStandardMaterial(o);
  const mesh=(S,g,m,x=0,y=0,z=0,c=1)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=!!c;q.receiveShadow=true;S.add(q);return q};
  const env=(top,hor)=>{const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(50,24,16),new T.ShaderMaterial({side:T.BackSide,uniforms:{a:{value:new T.Color(top)},b:{value:new T.Color(hor)}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,clamp(normalize(d).y,0.,1.)),1.);}'})));return new T.PMREMGenerator(R).fromScene(s,0,.1,100).texture};
  const grain=(()=>{const r=seeded(3);return cv(256,256,(x)=>{for(let i=0;i<256;i++)for(let j=0;j<256;j++){const v=110+r()*60|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i,j,1,1)}},0)})();

  // ================= MEJA =================
  const D=new T.Scene();D.background=new T.Color(0x0c0705);D.fog=new T.Fog(0x0c0705,9,20);D.environment=env(0x3a2a1c,0x120a06);D.environmentIntensity=1.7;
  const wt=wood();wt.repeat.set(2.4,2.4);mesh(D,new T.PlaneGeometry(26,26).rotateX(-Math.PI/2),std({map:wt,roughness:.42,bumpMap:wt,bumpScale:1.2}),0,0,0,0);
  const lamp=new T.SpotLight(0xffcf98,108,22,.62,.75,1.7);lamp.position.set(-3.2,5.6,1.2);lamp.target.position.set(.2,0,0);lamp.castShadow=true;lamp.shadow.mapSize.set(1536,1536);lamp.shadow.bias=-.0004;lamp.shadow.normalBias=.02;D.add(lamp,lamp.target);
  const rim=new T.PointLight(0x6c96d8,30,14);rim.position.set(4,3,-4);D.add(rim);
  const edge=cv(64,256,(x)=>{const r=seeded(8);for(let i=0;i<256;i++){const v=200+r()*45|0;x.fillStyle=`rgb(${v},${v*.93|0},${v*.78|0})`;x.fillRect(0,i,64,1)}});
  function book(w,h,d,col,lines){const G=new T.Group(),cm=std({map:cover(col,lines),roughness:.62,bumpMap:grain,bumpScale:.6}),pl=std({color:col,roughness:.65}),pm=std({map:edge,roughness:.9});
    const top=new T.Mesh(new T.BoxGeometry(w,.035,d),[pl,pl,cm,pl,pl,pl]);top.position.y=h-.018;const bot=new T.Mesh(new T.BoxGeometry(w,.035,d),pl);bot.position.y=.018;const pg=new T.Mesh(new T.BoxGeometry(w-.09,h-.07,d-.1),pm);pg.position.set(.02,h/2,0);
    const sp=new T.Mesh(new T.CylinderGeometry(h/2,h/2,d,16,1,false,Math.PI,Math.PI).rotateX(Math.PI/2).rotateZ(0).scale(.35,1,1),pl);sp.position.set(-w/2,h/2,0);G.add(top,bot,pg,sp);G.traverse(o=>{o.castShadow=o.receiveShadow=true});D.add(G);return G}
  // buku terbuka: dua muka surat melengkung
  function open(tl,tr){const G=new T.Group();for(const s of[-1,1]){const g=new T.PlaneGeometry(2.1,2.9,40,1).rotateX(-Math.PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++){const e=(p.getX(i)+1.05)/2.1,q=s>0?e:1-e;p.setX(i,s*q*2.1);p.setY(i,.12+.2*Math.sin(Math.pow(q,.55)*Math.PI)*(1-q*.35)+.03)}g.computeVertexNormals();
      const m=new T.Mesh(g,std({map:s<0?tl:tr,roughness:.85,side:T.DoubleSide}));G.add(m);const b=new T.Mesh(new T.BoxGeometry(2.06,.13,2.86),std({map:edge,roughness:.9}));b.position.set(s*1.05,.07,0);G.add(b)}
    const c=new T.Mesh(new T.BoxGeometry(4.4,.03,3.05),std({color:0x5b1220,roughness:.6}));c.position.y=.012;G.add(c);G.traverse(o=>{o.castShadow=o.receiveShadow=true});D.add(G);return G}
  const pg=(f,s)=>cv(1050,1450,(x,w,h)=>{paper(x,w,h,s);f(x,w,h)});
  const lawL=pg((x,w)=>{x.textAlign='center';x.font=`bold 64px ${SERIF}`;x.fillText('PERLEMBAGAAN',w/2,430);x.fillText('PERSEKUTUAN',w/2,520);x.fillRect(w/2-150,570,300,5);x.font=`italic 44px ${SERIF}`;x.fillText('Bahagian XII',w/2,680);x.fillText('Am dan Pelbagai',w/2,745)},2);
  const lawR=pg((x,w)=>{x.font=`bold 62px ${SERIF}`;x.fillText('Perkara 152',110,200);x.font=`italic 46px ${SERIF}`;x.fillText('Bahasa kebangsaan',110,275);x.font=`50px ${SERIF}`;let y=wrap(x,'(1) Bahasa kebangsaan ialah bahasa Melayu dan hendaklah dalam tulisan yang diperuntukkan melalui undang-undang oleh Parlimen:',110,390,830,76);y=wrap(x,'Dengan syarat bahawa—',110,y+20,830,76);x.font=`42px ${SERIF}`;wrap(x,'(a) tiada seorang pun boleh dilarang atau dihalang daripada menggunakan (selain bagi maksud rasmi), atau daripada mengajarkan atau belajar, apa-apa bahasa lain; dan',170,y+10,770,64)},3);
  const lawB=open(lawL,lawR);
  // kertas slogan 1952
  const slog=new T.Mesh(new T.PlaneGeometry(2.7,3.6,1,1).rotateX(-Math.PI/2),std({map:cv(1050,1400,(x,w,h)=>{paper(x,w,h,6);x.textAlign='center';x.font=`bold 150px "DejaVu Sans Mono","Liberation Mono",monospace`;['BAHASA','JIWA','BANGSA'].forEach((s,i)=>x.fillText(s,w/2,480+i*210));x.fillRect(w/2-220,1010,440,6)}),roughness:.9}));slog.position.y=.012;slog.receiveShadow=true;D.add(slog);
  const pen=new T.Group();{const a=new T.Mesh(new T.CylinderGeometry(.055,.045,1.7,20),std({color:0x101318,roughness:.18,metalness:.3})),b=new T.Mesh(new T.CylinderGeometry(.045,.008,.26,16),std({color:0xe0b04a,metalness:1,roughness:.25})),c=new T.Mesh(new T.CylinderGeometry(.06,.06,.05,20),std({color:0xe0b04a,metalness:1,roughness:.25}));b.position.y=-.98;c.position.y=.2;pen.add(a,b,c);pen.traverse(o=>o.castShadow=true);pen.rotation.set(0,.5,Math.PI/2-.03);pen.position.set(.9,.07,1.25);D.add(pen)}
  const bk=[book(2.5,.42,3.3,'#5a1a1a',[['KAMUS',120,480]]),book(2.35,.36,3.15,'#1d3a2a',[['PANTUN',110,480]]),book(2.3,.4,3.05,'#16315c',[['BALAI',130,420],['PUSTAKA',112,570],['1956',70,760]])];
  let y0=0;bk.forEach((b,i)=>{b.position.set([0,.06,-.03][i],y0,[0,.05,-.02][i]);b.rotation.y=[.16,-.1,.05][i];y0+=[.42,.36,.4][i]});
  const akta=book(2.6,.34,3.4,'#6b1420',[['AKTA',150,380],['BAHASA',120,530],['KEBANGSAAN',72,650],['1963/67',70,810]]);akta.rotation.y=.12;
  const cap=new T.Group();{const m=std({color:0x4a2412,roughness:.3}),h=new T.Mesh(new T.CylinderGeometry(.05,.07,1.8,16).rotateZ(Math.PI/2),m),hd=new T.Mesh(new T.CylinderGeometry(.27,.27,.75,32),m),g=std({color:0xd8a840,metalness:1,roughness:.3});hd.position.x=-.95;h.position.x=0;cap.add(h,hd);for(const y of[-.22,.22]){const r=new T.Mesh(new T.CylinderGeometry(.285,.285,.06,32),g);r.position.set(-.95,y,0);cap.add(r)}cap.traverse(o=>o.castShadow=true);cap.position.set(1.5,.42,1.9);cap.rotation.y=-.5;D.add(cap)}
  // habuk dalam cahaya
  const dr=seeded(12),N=260,dp=new Float32Array(N*3),d0=[...Array(N)].map(()=>[dr()*7-3.5,dr()*4,dr()*7-3.5,dr()*6]),dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));const dust=new T.Points(dg,new T.PointsMaterial({size:.018,color:0xffd9a0,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending}));dust.frustumCulled=false;D.add(dust);

  // ================= BANDAR =================
  const C=new T.Scene();const skyU={top:{value:new T.Color()},hor:{value:new T.Color()},sun:{value:new T.Color()}};
  C.add(new T.Mesh(new T.SphereGeometry(1200,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform vec3 top,hor,sun;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){vec3 q=normalize(d);float y=max(q.y,0.);vec3 c=mix(hor,top,pow(y,.5));float s=max(dot(q,normalize(vec3(-.25,.06,-1.))),0.);c+=sun*(pow(s,5.)*.35+pow(s,40.)*.6);vec2 p=q.xz/(y+.15)*1.5;float k=n(p)*.5+n(p*2.3)*.3+n(p*5.)*.2;c=mix(c,c*1.35+sun*.12,smoothstep(.45,.8,k)*smoothstep(.02,.2,y));gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`})));
  const eN=env(0x101c3c,0x2b3352),eD=env(0x5f7fb0,0xf0b98a);C.fog=new T.FogExp2(0xffffff,.0025);
  const key=new T.DirectionalLight(0xffffff,2);key.position.set(-30,40,40);key.castShadow=true;key.shadow.mapSize.set(1024,1024);Object.assign(key.shadow.camera,{left:-40,right:40,top:40,bottom:-10,near:1,far:160});key.shadow.bias=-.001;C.add(key);
  const win=(w,h,p,sd)=>{const r=seeded(sd);return cv(w*8,h*8,(x)=>{x.fillStyle='#000';x.fillRect(0,0,w*8,h*8);for(let i=0;i<w;i++)for(let j=0;j<h;j++)if(r()<p){const b=.45+r()*.55;x.fillStyle=r()<.75?`rgb(${255*b|0},${200*b|0},${125*b|0})`:`rgb(${190*b|0},${215*b|0},${255*b|0})`;x.fillRect(i*8+1,j*8+2,6,4)}})};
  const facade=cv(128,128,(x)=>{x.fillStyle='#59616c';x.fillRect(0,0,128,128);x.fillStyle='#20262f';for(let i=0;i<16;i++)for(let j=0;j<16;j++)x.fillRect(i*8+1,j*8+2,6,4)});
  const bM=[0,1,2,3].map(i=>std({map:facade,emissiveMap:win(16,16,.42,50+i),emissive:0xffffff,roughness:.45,metalness:.25})),rb=seeded(91),city=new T.Group();C.add(city);
  for(let i=0;i<230;i++){const z=-70-rb()*330,x=(rb()-.5)*(220+(-z)*1.1);if(Math.abs(x)<60&&z>-200)continue;const w=9+rb()*13,h=14+Math.pow(rb(),2.2)*85,g=new T.BoxGeometry(w,h,w*(.7+rb()*.6)),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*w/14+rb.length,uv.getY(k)*h/28);const m=new T.Mesh(g,bM[i%4]);m.position.set(x,h/2,z);city.add(m)}
  // menara berkembar (gaya umum)
  const twin=new T.Group(),tMat=std({color:0xaab4c0,metalness:.75,roughness:.28,emissiveMap:win(40,90,.6,7),emissive:0xffffff}),pr=[[9,0],[9,42],[8.6,42.2],[8.6,62],[7.4,62.3],[7.4,76],[6,76.3],[6,87],[4.4,87.3],[4.4,95],[2.6,95.4],[2.4,101],[.9,104],[.35,106],[.3,121],[0,122]].map(p=>new T.Vector2(...p));
  for(const s of[-1,1]){const m=new T.Mesh(new T.LatheGeometry(pr,48),tMat);m.position.x=s*13.5;twin.add(m);for(let y=4;y<95;y+=3.1){const r=y<42?9.15:y<62?8.75:y<76?7.55:y<87?6.15:4.55,q=new T.Mesh(new T.TorusGeometry(r,.17,6,48).rotateX(Math.PI/2),std({color:0xdfe6ee,metalness:.9,roughness:.2}));q.position.set(s*13.5,y,0);twin.add(q)}
   const b=new T.Mesh(new T.SphereGeometry(1.1,16,12),std({color:0xffffff,emissive:0xfff0d0,emissiveIntensity:3}));b.position.set(s*13.5,112,0);twin.add(b)}
  const br=new T.Mesh(new T.BoxGeometry(12,2.6,2.4),tMat);br.position.y=44;twin.add(br);for(const s of[-1,1]){const l=new T.Mesh(new T.CylinderGeometry(.35,.35,14,8).rotateZ(s*.5),std({color:0xc8d0d8,metalness:.8,roughness:.3}));l.position.set(s*3.4,37,0);twin.add(l)}twin.position.set(-2,0,-150);C.add(twin);
  // bangunan lama bermenara jam (gaya umum) untuk 1957
  const old=new T.Group(),br1=std({color:0xb5714a,roughness:.85}),wh=std({color:0xe8dcc4,roughness:.8}),cu=std({color:0x9a6b3c,metalness:.6,roughness:.4}),gl=std({color:0x181008,emissive:0xffb45a,emissiveIntensity:1.6});
  const om=(g,m,x,y,z)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;old.add(q)};om(new T.BoxGeometry(76,11,9),br1,0,5.5,0);for(const y of[.5,5.6,11])om(new T.BoxGeometry(77,.7,9.8),wh,0,y,0);
  for(let i=0;i<25;i++)for(const y of[2.6,7.9]){const s=new T.Shape();s.moveTo(-.85,-1.7);s.lineTo(.85,-1.7);s.lineTo(.85,.6);s.absarc(0,.6,.85,0,Math.PI);s.lineTo(-.85,-1.7);om(new T.ShapeGeometry(s,10),gl,-36+i*3,y,4.56);om(new T.BoxGeometry(.4,4.6,.4),wh,-37.5+i*3,y+.1,4.7)}
  om(new T.BoxGeometry(7,27,7),br1,0,13.5,2.5);for(const y of[12,20,27])om(new T.BoxGeometry(7.8,.7,7.8),wh,0,y,2.5);om(new T.CylinderGeometry(2,2,.2,32).rotateX(Math.PI/2),std({color:0xfff5dd,emissive:0xffe6b0,emissiveIntensity:1.2}),0,23.6,6.1);om(new T.BoxGeometry(.2,1.5,.1),std({color:0x111111}),0,24.2,6.25);om(new T.BoxGeometry(1.1,.2,.1),std({color:0x111111}),.5,23.6,6.25);
  om(new T.SphereGeometry(3.3,32,20).scale(1,1.25,1),cu,0,29.5,2.5);om(new T.CylinderGeometry(.05,.18,4,8),cu,0,35,2.5);for(const s of[-1,1]){om(new T.CylinderGeometry(2.6,2.6,19,24),br1,s*24,9.5,2.5);om(new T.SphereGeometry(2.8,32,20).scale(1,1.25,1),cu,s*24,20,2.5)}old.position.set(5,0,-52);C.add(old);const up=[-24,-8,0,8,24].map(x=>{const l=new T.PointLight(0xffa860,260,34,1.7);l.position.set(5+x,2.5,-39);C.add(l);return l});
  // lantai basah (pantulan) + padang
  const gr=new Reflector(new T.PlaneGeometry(700,700),{textureWidth:324,textureHeight:576,clipBias:.003,shader:{name:'lantai',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},base:{value:new T.Color(.05,.055,.065)},fogC:{value:new T.Color()},wet:{value:1}},
   vertexShader:'uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform sampler2D tDiffuse;uniform vec3 base,fogC;uniform float wet;varying vec4 u;varying vec3 w;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){vec2 p=w.xz;float pd=smoothstep(.42,.6,n(p*.23)*.6+n(p*.8)*.4);vec4 q=u;q.xy+=(vec2(n(p*5.),n(p*5.+9.))-.5)*mix(.05,.008,pd)*q.w;vec3 r=texture2DProj(tDiffuse,q).rgb;vec2 t=abs(fract(p/2.)-.5);float j=mix(.55,1.,1.-smoothstep(.47,.5,max(t.x,t.y)));
   vec3 b=mix(vec3(.03,.06,.02)*(.6+n(p*9.)*.9),base*(.7+.6*n(p*3.))*j,wet);vec3 v=normalize(cameraPosition-w);float F=.06+.94*pow(1.-max(v.y,0.),4.);vec3 c=mix(b,r,wet*mix(F*.45,F*.8+.12,pd)+(1.-wet)*F*.06);float d=length(cameraPosition-w);c=mix(c,fogC,1.-exp(-d*d*.0025*.0025*1.4));gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`}});gr.rotation.x=-Math.PI/2;C.add(gr);
  // bendera
  const FG=new T.PlaneGeometry(7.2,3.6,60,30),f0=FG.attributes.position.array.slice(),f57=MY(1),fNow=MY(0),fM=new T.MeshPhysicalMaterial({map:fNow,side:T.DoubleSide,roughness:.6,sheen:.5,sheenRoughness:.4}),flag=new T.Mesh(FG,fM);flag.castShadow=true;C.add(flag);
  const chrome=std({color:0xdfe4ea,metalness:.9,roughness:.22}),pole=mesh(C,new T.CylinderGeometry(.07,.12,17,20),chrome,-3.6,8.5,0);mesh(C,new T.SphereGeometry(.2,20,14),std({color:0xe8b84a,metalness:1,roughness:.2}),-3.6,17.1,0);mesh(C,new T.CylinderGeometry(1.1,1.3,.5,32),std({color:0x8a8f96,roughness:.7}),-3.6,.25,0);
  const wave=(t,amp,y)=>{const p=FG.attributes.position;for(let i=0;i<p.count;i++){const x=f0[i*3]+3.6,v=f0[i*3+1],q=x/7.2;p.setXYZ(i,x*(1-.05*amp),v-q*q*.5+Math.sin(x*1.1-t*3.1)*.09*q,(Math.sin(x*1.25-t*4.2+v*.35)*.42+Math.sin(x*2.6-t*6.1-v*.8)*.13)*Math.pow(q,.7)*amp)}p.needsUpdate=true;FG.computeVertexNormals();flag.position.set(-3.52,y,0)};
  const fl=new T.SpotLight(0xfff0d8,900,60,.35,.6,1.6);fl.position.set(3,1,14);fl.target.position.set(0,14.5,0);C.add(fl,fl.target);

  const cur={s:D};const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:2}),X=new EffectComposer(R,rt),rp=new RenderPass(D,cam);X.addPass(rp);const bloom=new UnrealBloomPass(new T.Vector2(W/2,H/2),.4,.6,1);X.addPass(bloom);X.addPass(new OutputPass());
  const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},s:{value:0},tint:{value:V(1,1,1)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D tDiffuse;uniform float s;uniform vec3 tint;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+s)*43758.5);}void main(){vec3 c=texture2D(tDiffuse,u).rgb*tint;c=mix(c,c*c*(3.-2.*c),.25);vec2 q=u-.5;c*=1.-dot(q,q)*.7;c+=(h(gl_FragCoord.xy)-.5)*.022;gl_FragColor=vec4(c,1.);}'});X.addPass(grade);

  const mood=n=>{const d=n=='subuh';C.environment=d?eD:eN;C.environmentIntensity=d?.9:.7;skyU.top.value.set(d?0x34568f:0x070d22);skyU.hor.value.set(d?0xf2a56b:0x24304f);skyU.sun.value.set(d?0xffa050:0x223050);C.fog.color.set(d?0xd99a72:0x18213a);C.fog.density=d?.0026:.004;gr.material.uniforms.fogC.value.set(d?0xd99a72:0x18213a);gr.material.uniforms.wet.value=d?1:0;key.color.set(d?0xffd0a0:0x8fa8e0);key.intensity=d?1.5:1.5;fl.intensity=d?60:300;bM.forEach(m=>m.emissiveIntensity=d?.7:1.2);tMat.emissiveIntensity=d?.55:1.1;city.visible=twin.visible=d;old.visible=!d;up.forEach(l=>l.visible=!d);fM.map=d?fNow:f57};
  const show=(...o)=>{for(const q of[slog,pen,lawB,akta,cap,...bk])q.visible=o.includes(q)};
  // [set, kamera, sasaran]
  const SH={
   h1952:(u,k)=>{show(slog,pen);return[D,[mix(1.5,.4,k),mix(4.2,5.3,k),mix(4.6,3.6,k)],[0,0,mix(.1,.05,k)]]},
   h1956:(u,k)=>{show(...bk);return[D,[mix(4,2.6,sm(k)),mix(3.4,5.4,sm(k)),mix(6,5,sm(k))],[0,.8,0]]},
   h1957:(u,k)=>{wave(u,1,mix(5,14.6,sm(u/3.2)));return[C,[mix(1.5,3.2,k),1.7,mix(23,21,k)],[mix(.8,.6,k),mix(9,10.6,sm(u/3.4)),0]]},
   h1967:(u,k)=>{show(akta,cap);const h=Math.max(0,Math.abs(Math.cos(u*3.2))*Math.exp(-u*.9));cap.rotation.z=h*.6;return[D,[mix(-2.8,-1.4,k),mix(4.4,5.8,k),mix(7,6.2,k)],[.25,.15,.35]]},
   p152:(u,k)=>{show(lawB);return[D,[mix(-.4,1.0,sm(k*1.3)),mix(6.2,4.0,sm(k*1.3)),mix(5.4,2.7,sm(k*1.3))],[mix(0,1.02,sm(k*1.3)),0,mix(.2,-.25,sm(k*1.3))]]},
   p152b:(u,k)=>{show(lawB);return[D,[mix(1.0,1.5,k),mix(4.0,3.7,k),mix(2.7,3.4,k)],[1.02,0,mix(-.25,-.75,sm(k*2))]]},
   p19:(u,k)=>{show(lawB,pen);return[D,[mix(-3.2,-2.0,k),mix(2.6,3.2,k),mix(5.4,5.0,k)],[.2,.1,0]]},
   bandar:(u,k)=>{wave(u,1,14.6);return[C,[mix(13,9,k),mix(1.4,2.2,k),mix(31,28,k)],[mix(2,1.5,k),mix(12,13,k),0]]},
   jiwa:(u,k)=>{wave(u+4.8,1,14.6);return[C,[mix(9,2.2,sm(k)),mix(2.2,9,sm(k)),mix(28,19,sm(k))],[mix(1.5,.4,sm(k)),mix(13,13.6,sm(k)),0]]}};
  return{draw(id,u,k){const n=id=='bandar'||id=='jiwa'?'subuh':'malam';const[s,c,a]=(mood(n),SH[id](u,k));cam.position.set(...c);cam.lookAt(...a);cam.setViewOffset(W,H,0,(s==D?.03:-.02)*H,W,H);
    if(s==D){d0.forEach((q,i)=>{dp[i*3]=q[0]+Math.sin(u*.3+q[3])*.3;dp[i*3+1]=(q[1]+u*.05)%4;dp[i*3+2]=q[2]+Math.cos(u*.25+q[3])*.3});dg.attributes.position.needsUpdate=true}
    fl.visible=true;rp.scene=s;grade.uniforms.s.value=(u*7.3)%10;grade.uniforms.tint.value.set(...(s==D?[1.03,1,.95]:n=='subuh'?[1.03,1,.97]:[.97,1,1.05]));X.render()}}}
window.Scene3D={init};
