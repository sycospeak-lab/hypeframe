// Scene kereta api 3D (latar bahagian sejarah). Deterministik: draw(t) bergantung pada t sahaja.
import * as T from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};

// ---------- 2. PBR: satu corak ketinggian -> warna + normal + roughness ----------
function tileNoise(seed){const r=seeded(seed),P=[...Array(4096)].map(r);
  return(x,y,p)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
    const g=(a,b)=>P[(((a%p)+p)%p*57+((b%p)+p)%p*131+p*7)&4095];
    return mix(mix(g(xi,yi),g(xi+1,yi),u),mix(g(xi,yi+1),g(xi+1,yi+1),u),v)}}
const fbm=(n,x,y,p,o=5)=>{let a=.5,s=0,w=0;for(let i=0;i<o;i++){s+=a*n(x*p,y*p,p);w+=a;a*=.5;p*=2}return s/w};
function pbr(w,h,strength,fn,opt={}){
  const H=new Float32Array(w*h),C=new Uint8ClampedArray(w*h*4),R=new Uint8ClampedArray(w*h*4),N=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,o=fn(x/w,y/h);H[i]=o.h;C.set([o.c[0]*255,o.c[1]*255,o.c[2]*255,255],i*4);R.set([255,o.r*255,(o.m||0)*255,255],i*4)}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,dx=(H[y*w+(x+1)%w]-H[y*w+(x+w-1)%w])*strength,dy=(H[((y+1)%h)*w+x]-H[((y+h-1)%h)*w+x])*strength,l=1/Math.hypot(dx,dy,1);N.set([(-dx*l*.5+.5)*255,(dy*l*.5+.5)*255,(l*.5+.5)*255,255],i*4)}
  const mk=(d,srgb)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(d,w,h),0,0);if(srgb&&opt.paint)opt.paint(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
  return{map:mk(C,true),normalMap:mk(N),roughnessMap:mk(R)}}
const rep=(m,x,y)=>{for(const k of['map','normalMap','roughnessMap'])m[k].repeat.set(x,y);return m};
const lerp3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];

function gravel(){const r=seeded(5),G=26,pts=[...Array(G*G)].map(()=>[r(),r(),r(),r()]),n=tileNoise(8);
  return pbr(512,512,5,(u,v)=>{const x=u*G,y=v*G,xi=Math.floor(x),yi=Math.floor(y);let d1=9,d2=9,id=0;
    for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=((yi+j+G)%G)*G+(xi+i+G)%G,q=pts[k],d=Math.hypot(xi+i+q[0]-x,yi+j+q[1]-y);if(d<d1){d2=d1;d1=d;id=k}else if(d<d2)d2=d}
    const e=sm(0,.35,d2-d1),q=pts[id],f=fbm(n,u,v,16,3),t=(.24+q[2]*.3+f*.12)*(.3+.7*e);
    return{h:e*(.6+.4*q[3])+f*.12,c:[t*1.04,t*.99,t*.93],r:.82+.15*f}})}
function asphalt(){const n=tileNoise(3);return pbr(512,512,2.4,(u,v)=>{const f=fbm(n,u,v,64,3),b=fbm(n,u,v,4,4),t=.15+f*.15+b*.07;return{h:f,c:[t,t,t*1.03],r:.9-b*.12}})}
function grass(){const n=tileNoise(4);return pbr(512,512,3,(u,v)=>{const f=fbm(n,u,v,48,3),b=fbm(n,u,v,5,4),k=sm(.52,.7,b);return{h:f,c:lerp3([.13+f*.16,.21+f*.2,.06+f*.07],[.32+f*.12,.24+f*.1,.14+f*.08],k),r:.95}})}
function concrete(){const n=tileNoise(6);return pbr(256,256,1.6,(u,v)=>{const f=fbm(n,u,v,24,4),b=fbm(n,u,v,4,3),t=.36+f*.18-b*.12;return{h:f,c:[t,t*.98,t*.93],r:.88}})}
function steel(){const n=tileNoise(9);return pbr(256,256,1.8,(u,v)=>{const f=fbm(n,u,v,12,5),k=sm(.42,.6,f);return{h:k*.6+f*.4,c:lerp3([.34,.31,.29],[.36,.18,.09],k),r:.5+.45*k,m:0}})}
function bark(){const n=tileNoise(12);return pbr(128,256,2.5,(u,v)=>{const f=fbm(n,u,v*.5,16,4),t=.24+f*.28;return{h:f,c:[t,t*.88,t*.74],r:.95}})}
// Badan tren: u = panjang, v = ketinggian. Karat di tepi bawah & sambungan, kotoran meleleh ke bawah.
const doors=[.17,.62],seams=[.02,.25,.5,.75];
const isWin=(u,v)=>v>.5&&v<.72&&u>.05&&u<.78&&!doors.some(d=>Math.abs(u-d)<.045)&&((u*17)%1)>.1;
function trainMaps(nose){const n=tileNoise(21),w=2048,h=512;
  const m=pbr(w,h,3,(u,v0)=>{const v=1-v0,f=fbm(n,u,v,24,5),b=fbm(n,u,v,6,4),st=fbm(n,u,v*.05,96,3);
    let c=[.86,.88,.9],r=.3,H=.5,glass=false;
    if(v<.4)c=[.045,.2,.5];if(v>.4&&v<.435)c=[.78,.1,.13];if(v<.13)c=[.17,.18,.2];
    if(isWin(u,v)||(nose&&u>.835&&v>.5&&v<.83)){glass=true}else if(v>.47&&v<.75&&u<.8)c=[.07,.09,.13];
    if(nose&&u>.8&&!glass&&v>=.435)c=[.86,.88,.9];
    const seam=Math.min(...seams.map(s=>Math.abs(u-s)),...doors.flatMap(d=>[Math.abs(u-d+.034),Math.abs(u-d-.034)]));
    if(seam<.0012&&v>.1){H-=.35;c=c.map(x=>x*.35)}
    if(glass)return{h:.35,c:[.025,.035,.05],r:.07};
    const dirt=sm(.5,.75,st)*sm(.9,.2,v)*.45+sm(.28,.06,v)*.35;c=lerp3(c,[.27,.23,.18],dirt);r+=dirt*.5;
    const rust=sm(.6,.68,f*.55+b*.2+sm(.24,.06,v)*.26+sm(.008,0,seam)*sm(.75,.2,v)*.2);
    c=lerp3(c,[.33+f*.12,.14+f*.08,.05],rust*.9);r=mix(r,.95,rust);H+=rust*.28+f*.03;
    return{h:H,c,r}});
  const E=document.createElement('canvas');E.width=1024;E.height=256;const x=E.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,256);
  for(let i=0;i<1024;i++)for(let j=0;j<256;j+=2)if(isWin(i/1024,1-j/256)){const q=.75+.25*Math.sin(i*.06);x.fillStyle=`rgb(${255*q|0},${205*q|0},${135*q|0})`;x.fillRect(i,j,1,2)}
  const e=new T.CanvasTexture(E);e.colorSpace=T.SRGBColorSpace;return{...m,emissiveMap:e}}

// ---------- badan tren (loft) ----------
function carGeo(nose){const L=22,Z=nose?90:24,A=56,pos=[],uv=[],idx=[],B=.72,TOP=4.05;
  for(let i=0;i<=Z;i++){let z=i/Z*L;if(nose){const k=i/Z;z=k<.3?k/.3*16.4:16.4+(1-Math.pow(1-(k-.3)/.7,1.6))*5.6}
    const q=nose?cl((z-16.4)/5.6):0,yn=1.75,top=yn+(TOP-yn)*Math.pow(1-Math.pow(q,2.1),.72),bot=yn-(yn-B)*Math.pow(1-Math.pow(q,7),.5),hw=Math.max(.001,1.55*Math.pow(1-Math.pow(q,3.2),.55)),e=mix(2/5.5,2/2.6,sm(0,1,q));
    for(let j=0;j<=A;j++){const a=j/A*Math.PI*2,c=Math.cos(a),s=Math.sin(a),x=hw*Math.sign(c)*Math.pow(Math.abs(c),e),y=(top+bot)/2+(top-bot)/2*Math.sign(s)*Math.pow(Math.abs(s),e);pos.push(x,y,z);uv.push(z/L,(y-B)/(TOP-B))}}
  for(let i=0;i<Z;i++)for(let j=0;j<A;j++){const a=i*(A+1)+j,b=a+A+1;idx.push(a,a+1,b,b,a+1,b+1)}
  if(!nose||1){[0,...(nose?[]:[Z])].forEach(i=>{const o=pos.length/3;pos.push(0,2.4,i?L:0);uv.push(.03,.05);for(let j=0;j<=A;j++){const k=i*(A+1)+j;pos.push(pos[k*3],pos[k*3+1],pos[k*3+2]);uv.push(.03,.05)}for(let j=0;j<A;j++)i?idx.push(o,o+1+j,o+2+j):idx.push(o,o+2+j,o+1+j)})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}

const SKYF=`vec3 sky(vec3 d,vec3 top,vec3 hor,vec3 sd,vec3 sc){float h=max(d.y,0.);vec3 c=mix(hor,top,pow(h,.55));float s=max(dot(d,sd),0.);return c+sc*(pow(s,6.)*.18+pow(s,60.)*.35);}`;
const HASH=`float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.22;}`;
// suasana: mendung siang, kabus pagi, senja basah
const MOOD={
 mendung:{top:0x7f97ad,hor:0xc9d3d8,sun:0xfff1dc,si:2.1,sd:[.5,.75,.45],amb:1,fog:.0068,lamp:.25,exp:.95,tint:[1.0,1.0,.99],sat:1.02},
 kabus:{top:0x6f8fa6,hor:0xd7dcd6,sun:0xffe0b8,si:1.3,sd:[-.5,.35,.6],amb:.95,fog:.017,lamp:.7,exp:.95,tint:[.99,1.0,1.02],sat:.9},
 senja:{top:0x16263f,hor:0x4a5f78,sun:0x9db8e0,si:.35,sd:[-.4,.5,.3],amb:.42,fog:.012,lamp:1.6,exp:1.0,tint:[.94,.99,1.08],sat:1.0},
 emas:{top:0x5f86ad,hor:0xf3c793,sun:0xffbe78,si:3.0,sd:[.62,.3,.55],amb:.85,fog:.0075,lamp:.7,exp:.95,tint:[1.05,1.0,.94],sat:1.08}};

export function init(canvas,W=1080,H=1920,opt={}){
  const R=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(W,H,false);
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.info.autoReset=false;
  const S=new T.Scene(),cam=new T.PerspectiveCamera(42,W/H,.2,900);S.fog=new T.FogExp2(0xffffff,.01);
  const V=a=>new T.Vector3(...a);
  // langit + env map
  const skyU={top:{value:new T.Color},hor:{value:new T.Color},sd:{value:V([0,1,0])},sc:{value:new T.Color}};
  const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:SKYF+HASH+'varying vec3 d;uniform vec3 top,hor,sd,sc;void main(){vec3 n=normalize(d);vec3 c=sky(n,top,hor,sd,sc);float k=fb(n.xz/(abs(n.y)+.12)*1.6);c=mix(c,c*1.18+.02,smoothstep(.4,.75,k)*smoothstep(.02,.3,n.y));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const sky=new T.Mesh(new T.SphereGeometry(700,32,20),skyM);S.add(sky);
  const pm=new T.PMREMGenerator(R),envs={};
  const setSky=m=>{skyU.top.value.set(m.top);skyU.hor.value.set(m.hor);skyU.sd.value.copy(V(m.sd).normalize());skyU.sc.value.set(m.sun)};
  for(const k in MOOD){setSky(MOOD[k]);const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(50,32,20),skyM));const gr=new T.Mesh(new T.CircleGeometry(49,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:new T.Color(MOOD[k].hor).multiplyScalar(.28)}));gr.position.y=-2;s.add(gr);envs[k]=pm.fromScene(s,0,.1,100).texture}
  const sun=new T.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.shadow.mapSize.set(opt.sh||1536,opt.sh||1536);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:200});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;S.add(sun,sun.target);

  const std=(m,o={})=>new T.MeshStandardMaterial({...m,...o});
  const add=(g,m,o={})=>{const q=new T.Mesh(g,m);q.receiveShadow=true;q.castShadow=!!o.cast;S.add(q);return q};
  // ---------- tanah ----------
  const LEN=520,hAt=(x,z)=>{const a=Math.max(0,Math.abs(x-3)-14);return Math.min(a*a*.006,a*.2)+Math.sin(x*.11+z*.05)*Math.min(1,a*.08)*.9+Math.sin(z*.021)*Math.min(3,a*.05)};
  const gg=new T.PlaneGeometry(260,LEN,90,120).rotateX(-Math.PI/2),gp=gg.attributes.position;
  for(let i=0;i<gp.count;i++){const x=gp.getX(i),z=gp.getZ(i);gp.setY(i,hAt(x,z)-.06)}gg.computeVertexNormals();
  add(gg,std(rep(grass(),46,92)));
  const bal=new T.Shape([[-3.6,0],[-2.1,.46],[2.1,.46],[3.6,0]].map(p=>new T.Vector2(...p))),bg=new T.ExtrudeGeometry(bal,{depth:LEN,bevelEnabled:false,steps:1});bg.translate(0,0,-LEN/2);
  add(bg,std(rep(gravel(),.7,.7)));
  // rel: badan berkarat, permukaan atas digilap roda
  const rm=std(rep(steel(),1,160),{metalness:.35}),pol=new T.MeshStandardMaterial({color:0xd4d8dc,metalness:1,roughness:.16});
  for(const x of[-.72,.72]){add(new T.BoxGeometry(.08,.17,LEN).translate(x,.63,0),rm,{cast:1});add(new T.BoxGeometry(.19,.035,LEN).translate(x,.565,0),rm);add(new T.BoxGeometry(.066,.012,LEN).translate(x,.72,0),pol)}
  const nS=Math.floor(LEN/.65),sl=new T.InstancedMesh(new T.BoxGeometry(2.5,.2,.26),std(concrete()),nS),M=new T.Matrix4();for(let i=0;i<nS;i++)sl.setMatrixAt(i,M.makeTranslation(0,.47,-LEN/2+i*.65));sl.receiveShadow=true;S.add(sl);
  // ---------- 3. jalan basah: planar reflection ----------
  const asp=rep(asphalt(),1,1);const RX=7.7,RW=6;
  const roadU={color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}};
  const road=new Reflector(new T.PlaneGeometry(RW,LEN),{textureWidth:opt.refl||540,textureHeight:(opt.refl||540)*16/9|0,clipBias:.003,shader:{name:'jalan',uniforms:{...roadU,aM:{value:null},aN:{value:null},sunC:{value:new T.Color},sunD:{value:V([0,1,0])},amb:{value:new T.Color},fogC:{value:new T.Color},fogD:{value:.01},lamp:{value:1}},
    vertexShader:`uniform mat4 textureMatrix;varying vec4 vU;varying vec3 w;void main(){vU=textureMatrix*vec4(position,1.);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:HASH+`uniform sampler2D tDiffuse,aM,aN;uniform vec3 sunC,sunD,amb,fogC;uniform float fogD,lamp;varying vec4 vU;varying vec3 w;
    void main(){vec2 p=w.xz;vec3 a=texture2D(aM,p*.45).rgb;vec3 nn=texture2D(aN,p*.45).xyz*2.-1.;
    float pd=smoothstep(.47,.56,fb(p*vec2(.42,.3))+.05*(ns(p*3.)-.5));float ex=w.x-${RX.toFixed(1)};
    float line=step(abs(ex),.07)*step(fract(w.z/6.),.5)+step(abs(abs(ex)-2.7),.05);line*=smoothstep(.25,.5,ns(p*7.)+.15);a=mix(a,vec3(.62),line*.8);a*=mix(.62,.38,pd);
    vec3 v=normalize(cameraPosition-w);float dist=length(cameraPosition-w);
    vec2 off=mix(nn.xy*.045,vec2(ns(p*9.)-.5,ns(p*9.+40.)-.5)*.006,pd);
    vec4 u=vU;u.xy+=off*u.w;vec3 rf=texture2DProj(tDiffuse,u).rgb;
    vec3 n=normalize(vec3(nn.x*(1.-pd)*.6,1.,nn.y*(1.-pd)*.6));
    float F=.03+.97*pow(1.-max(dot(n,v),0.),5.);float k=mix(F*.35+.03,clamp(F*1.0+.16,0.,1.),pd);
    float lz=mod(w.z+12.,24.)-12.;float pool=exp(-(lz*lz*.05+(w.x-8.6)*(w.x-8.6)*.09));
    vec3 c=a*(amb+sunC*max(dot(n,sunD),0.)*.32+vec3(1.,.68,.34)*pool*lamp*1.5);c=mix(c,rf,k);
    float fg=1.-exp(-fogD*fogD*dist*dist);gl_FragColor=vec4(mix(c,fogC,fg),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}});
  road.material.uniforms.aM.value=asp.map;road.material.uniforms.aN.value=asp.normalMap;road.rotation.x=-Math.PI/2;road.position.set(RX,.03,0);S.add(road);

  // ---------- 1. hutan instanced ----------
  const rnd=seeded(2026),leafC=document.createElement('canvas');leafC.width=leafC.height=256;{const x=leafC.getContext('2d'),r=seeded(77);x.clearRect(0,0,256,256);for(let i=0;i<150;i++){const a=r()*6.283,d=Math.sqrt(r())*104,s=9+r()*11;x.save();x.translate(128+Math.cos(a)*d,128+Math.sin(a)*d);x.rotate(r()*6.283);const l=125+r()*110|0;x.fillStyle=`rgb(${l},${l},${l*.9|0})`;x.beginPath();x.ellipse(0,0,s*1.5,s*.55,0,0,6.283);x.fill();x.restore()}}
  const leafT=new T.CanvasTexture(leafC);leafT.colorSpace=T.SRGBColorSpace;
  const cards=[],r2=seeded(31);
  for(let L=0;L<6;L++){const y=.42+L*.105,rad=.27*(1-L*.13),n=L?9-(L>>1):7; // enam lapis, mengecil ke atas
    for(let i=0;i<n;i++){const a=i/n*6.283+L*1.3+r2()*.5,d=rad*(.45+.55*r2()),s=.2+.11*r2()-L*.012,g=new T.PlaneGeometry(s*1.25,s);
      g.rotateX(-.9+r2()*.9);g.rotateY(-a+1.57+(r2()-.5));g.translate(Math.cos(a)*d,y+(r2()-.5)*.06-d*.18,Math.sin(a)*d);
      const p=g.attributes.position,nn=g.attributes.normal,c=[];for(let k=0;k<p.count;k++){const q=new T.Vector3(p.getX(k),(p.getY(k)-.55)*1.1,p.getZ(k)).normalize();nn.setXYZ(k,q.x,q.y*.8+.35,q.z);const sh=cl(.42+L*.09+Math.hypot(p.getX(k),p.getZ(k))*1.0,0,1);c.push(sh,sh,sh)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));cards.push(g)}}
  const leafG=mergeGeometries(cards),trunkG=new T.CylinderGeometry(.008,.022,.85,6,1,true).translate(0,.42,0);
  const spots=[],clumps=[...Array(120)].map(()=>[(rnd()<.55?-1:1)*(14+Math.pow(rnd(),1.4)*95)+3,(rnd()-.5)*LEN*.97,5+rnd()*13]);
  const TREES=opt.trees||1200;let guard=0;
  while(spots.length<TREES&&guard++<90000){const c=clumps[rnd()*clumps.length|0],a=rnd()*6.283,d=Math.sqrt(rnd())*c[2],x=c[0]+Math.cos(a)*d,z=c[1]+Math.sin(a)*d;if(x>-10.5&&x<16||Math.abs(z)>LEN/2||spots.some(s=>(s[0]-x)**2+(s[1]-z)**2<3.2))continue;spots.push([x,z])}
  const leafM=new T.MeshLambertMaterial({map:leafT,alphaTest:.45,side:T.DoubleSide,vertexColors:true}),tr=new T.InstancedMesh(trunkG,std(rep(bark(),2,5)),spots.length),lf=new T.InstancedMesh(leafG,leafM,spots.length);
  const q=new T.Quaternion,E=new T.Euler,col=new T.Color;
  spots.forEach(([x,z],i)=>{const edge=Math.min(1,(Math.abs(x-3)-10)/25),h=mix(7,15,edge)*(.7+rnd()*.75);E.set((rnd()-.5)*.14,rnd()*6.283,(rnd()-.5)*.14);q.setFromEuler(E);const w=h*(.85+rnd()*.5);M.compose(V([x,hAt(x,z)-.2,z]),q,V([w,h,w]));tr.setMatrixAt(i,M);lf.setMatrixAt(i,M);lf.setColorAt(i,col.setHSL(.25+rnd()*.08,.34+rnd()*.2,.2+rnd()*.13))});
  tr.castShadow=lf.castShadow=true;tr.receiveShadow=lf.receiveShadow=true;S.add(tr,lf);
  // semak rendah di tepi supaya pangkal hutan tak kosong
  const bs=new T.InstancedMesh(leafG,leafM,900);for(let i=0;i<900;i++){const s=rnd()<.5?-1:1,x=3+s*(10.5+Math.pow(rnd(),1.7)*30),z=(rnd()-.5)*LEN;const h=1.4+rnd()*2.2;E.set(0,rnd()*6.283,0);q.setFromEuler(E);M.compose(V([x,hAt(x,z)-h*.42,z]),q,V([h*2,h*1.15,h*2]));bs.setMatrixAt(i,M);bs.setColorAt(i,col.setHSL(.24+rnd()*.08,.36+rnd()*.2,.2+rnd()*.12))}S.add(bs);bs.receiveShadow=true;
  // pecah ikut petak 26 m supaya petak di luar pandangan tak dilukis (frustum culling)
  const forestG=new T.Group();S.add(forestG);
  for(const src of[tr,lf,bs]){const B={};for(let i=0;i<src.count;i++){src.getMatrixAt(i,M);(B[Math.floor(M.elements[14]/26)]??=[]).push(i)}
    for(const k in B){const m=new T.InstancedMesh(src.geometry,src.material,B[k].length);B[k].forEach((i,j)=>{src.getMatrixAt(i,M);m.setMatrixAt(j,M);if(src.instanceColor){src.getColorAt(i,col);m.setColorAt(j,col)}});m.castShadow=src.castShadow;m.receiveShadow=true;m.computeBoundingSphere();forestG.add(m)}S.remove(src);src.dispose()}
  // bukit jauh
  for(const[k,x0]of[[0,-150],[1,165]]){const g=new T.PlaneGeometry(700,90,70,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=(p.getY(i)+45)/90;p.setY(i,v*(38+18*Math.sin(u*.021+k*2)+9*Math.sin(u*.057+k)+4*Math.sin(u*.13)))}g.rotateY(k?-Math.PI/2:Math.PI/2);g.translate(x0,-2,0);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x2c4a30,roughness:1}));S.add(m)}

  // ---------- tiang OCS, dawai, lampu ----------
  const metal=new T.MeshStandardMaterial({color:0x8d959b,roughness:.55,metalness:.6}),mast=[];
  mast.push(new T.BoxGeometry(.2,7.4,.2).translate(-4.1,3.7,0),new T.BoxGeometry(4.2,.09,.09).translate(-2.1,6.5,0),new T.BoxGeometry(4.6,.06,.06).rotateZ(.2).translate(-2,6.05,0),new T.BoxGeometry(.05,.95,.05).translate(0,6.0,0));
  const nM=Math.floor(LEN/40),ms=new T.InstancedMesh(mergeGeometries(mast),metal,nM);for(let i=0;i<nM;i++)ms.setMatrixAt(i,M.makeTranslation(0,0,-LEN/2+20+i*40));ms.castShadow=true;S.add(ms);
  const wire=new T.MeshStandardMaterial({color:0x22262a,roughness:.6});add(new T.BoxGeometry(.03,.03,LEN).translate(0,5.55,0),wire);add(new T.BoxGeometry(.03,.03,LEN).translate(0,6.45,0),wire);
  const LX=11.6,HX=9.4,LY=6.3,nL=Math.floor(LEN/24),lp=new T.InstancedMesh(mergeGeometries([new T.CylinderGeometry(.06,.1,LY,8).translate(LX,LY/2,0),new T.BoxGeometry(2.3,.08,.08).translate(LX-1.1,LY,0),new T.BoxGeometry(.75,.1,.28).translate(HX,LY-.02,0)]),metal,nL);
  // ---------- 4. mentol emissive + 5. kon cahaya ----------
  const bulbM=new T.MeshStandardMaterial({color:0x111111,emissive:0xffb060,emissiveIntensity:8}),bulb=new T.InstancedMesh(new T.BoxGeometry(.6,.05,.22),bulbM,nL);
  const volU={p:{value:1},c:{value:new T.Color(1,.7,.38)}},volM=new T.ShaderMaterial({uniforms:volU,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,
    vertexShader:'varying float h;varying vec3 n,v,w;void main(){h=uv.y;mat4 m=modelMatrix*instanceMatrix;vec4 q=m*vec4(position,1.);w=q.xyz;n=normalize(mat3(m)*normal);v=normalize(cameraPosition-q.xyz);gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:HASH+'varying float h;varying vec3 n,v,w;uniform float p;uniform vec3 c;void main(){float e=pow(abs(dot(normalize(n),normalize(v))),2.2);float a=e*pow(h,1.7)*(.75+.5*ns(w.xz*.9+w.y));gl_FragColor=vec4(c*a*p,1.);}'});
  const cone=new T.InstancedMesh(new T.CylinderGeometry(.18,3.1,LY-.1,28,1,true).translate(0,-(LY-.1)/2,0),volM,nL);
  for(let i=0;i<nL;i++){const z=Math.round((-LEN/2+12+i*24)/24)*24;lp.setMatrixAt(i,M.makeTranslation(0,0,z));bulb.setMatrixAt(i,M.makeTranslation(HX,LY-.1,z));cone.setMatrixAt(i,M.makeTranslation(HX,LY-.12,z))}lp.castShadow=true;S.add(lp,bulb,cone);
  const pls=[...Array(3)].map(()=>{const l=new T.PointLight(0xffb066,30,22,1.8);S.add(l);return l});

  // ---------- tren ----------
  const train=new T.Group();S.add(train);const wheel=[];
  const headG=carGeo(true),midG=carGeo(false),mk=n=>std(trainMaps(n),{emissive:0xffffff,emissiveIntensity:.7,envMapIntensity:1.1}),mh=mk(true),mm=mk(false);
  const under=new T.MeshStandardMaterial({color:0x26282b,roughness:.85}),un=[],wh=[];
  const NC=4;for(let i=0;i<NC;i++){const b=new T.Mesh(i==0?headG:midG,i==0?mh:mm);b.position.z=-22-i*22.5;b.castShadow=b.receiveShadow=true;train.add(b);const z0=b.position.z;
    un.push(new T.BoxGeometry(2.3,.45,8).translate(0,.95,z0+11));for(const d of[4,16.2]){un.push(new T.BoxGeometry(2.1,.42,3).translate(0,1.0,z0+d));for(const e of[-1.1,1.1])for(const x of[-.72,.72])wh.push(new T.CylinderGeometry(.42,.42,.12,20).rotateZ(Math.PI/2).translate(x,1.1,z0+d+e))}
    if(i)un.push(new T.BoxGeometry(2.7,2.9,.6).translate(0,2.35,z0+22.25));
    if(i==1)for(const s of[-1,1])un.push(new T.BoxGeometry(.06,1.25,.06).rotateX(s*.55).translate(0,4.6,z0+11+s*.33),new T.BoxGeometry(1.5,.05,.12).translate(0,5.45,z0+11+s*.3))
    }
  const um=new T.Mesh(mergeGeometries(un),under),wm=new T.Mesh(mergeGeometries(wh),new T.MeshStandardMaterial({color:0x8f9499,metalness:.9,roughness:.3}));um.castShadow=true;train.add(um,wm);
  const lab=document.createElement('canvas');lab.width=1024;lab.height=192;{const x=lab.getContext('2d');x.font='900 170px Inter,sans-serif';x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText('ECRL',512,100)}
  const lt=new T.CanvasTexture(lab);lt.colorSpace=T.SRGBColorSpace;const lm=std({map:lt},{transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2});
  for(let i=0;i<NC;i++)for(const s of[-1,1]){const p=new T.Mesh(new T.PlaneGeometry(4.6,.86),lm);p.rotation.y=s*Math.PI/2;p.position.set(s*1.562,1.62,-22-i*22.5+(i?11:9));train.add(p)}
  const hlM=new T.MeshStandardMaterial({color:0x222222,emissive:0xfff2d8,emissiveIntensity:9});for(const s of[-1,1]){const h=new T.Mesh(new T.SphereGeometry(.15,16,12).scale(1.3,.8,.7),hlM);h.position.set(s*.86,1.72,-.92);train.add(h)}
  const spot=new T.SpotLight(0xffeccb,300,70,.42,.7,1.6);spot.position.set(0,2,.6);spot.target.position.set(1.5,.3,30);train.add(spot,spot.target);
  const beamM=volM.clone();beamM.uniforms.c.value=new T.Color(1,.92,.75);const beam=new T.InstancedMesh(new T.CylinderGeometry(.12,1.5,15,28,1,true).translate(0,-7.5,0).rotateX(-Math.PI/2),beamM,2);for(const[i,s]of[[0,-1],[1,1]])beam.setMatrixAt(i,M.makeTranslation(s*.86,1.72,-.8));train.add(beam);
  // tren "idea" = rangka biru
  const ghostM=new T.MeshBasicMaterial({color:0x8fe8ff,wireframe:true,transparent:true,opacity:.55,fog:false}),ghost=new T.Group();for(let i=0;i<NC;i++){const b=new T.Mesh(i?midG:headG,ghostM);b.position.z=-22-i*22.5;ghost.add(b)}S.add(ghost);
  // isyarat merah
  const sig=new T.Group();sig.add(new T.Mesh(new T.CylinderGeometry(.07,.07,3.6,10).translate(0,1.8,0),metal),new T.Mesh(new T.BoxGeometry(.55,1.25,.3).translate(0,3.9,0),under));const redM=new T.MeshStandardMaterial({color:0x220000,emissive:0xff2010,emissiveIntensity:12}),grnM=new T.MeshStandardMaterial({color:0x021a08,emissive:0x20ff70,emissiveIntensity:0});
  for(const[m,y]of[[redM,4.2],[grnM,3.6]])sig.add(new T.Mesh(new T.SphereGeometry(.17,16,12).translate(0,y,.14),m));sig.position.set(-3.3,.1,13);const redL=new T.PointLight(0xff3018,0,14,1.8);redL.position.set(0,4.2,.7);sig.add(redL);S.add(sig);

  // ---------- 4 & 6. bloom + grading ----------
  const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:opt.aa??2}),C=new EffectComposer(R,rt);C.addPass(new RenderPass(S,cam));
  const bloom=new UnrealBloomPass(new T.Vector2(W/2,H/2),.42,.6,1.05);C.addPass(bloom);C.addPass(new OutputPass());
  const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},tint:{value:V([1,1,1])},sat:{value:1},dim:{value:0},s:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 u;uniform sampler2D tDiffuse;uniform vec3 tint;uniform float sat,dim,s;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+s)*43758.5);}void main(){vec3 c=texture2D(tDiffuse,u).rgb;c*=tint;float l=dot(c,vec3(.21,.72,.07));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.28);c+=vec3(-.006,.004,.012)*(1.-l);vec2 q=u-.5;c*=1.-dot(q,q)*.55;c*=1.-dim;c+=(h(gl_FragCoord.xy)-.5)*.02;gl_FragColor=vec4(c,1.);}'});C.addPass(grade);

  // ---------- syot ----------
  let cur='';
  function mood(k){const m=MOOD[k];if(cur!==k){cur=k;setSky(m);S.environment=envs[k]}
    S.environmentIntensity=m.amb;sun.color.set(m.sun);sun.intensity=m.si;S.fog.color.set(m.hor);S.fog.density=m.fog;R.toneMappingExposure=m.exp;
    for(const l of pls)l.intensity=38*m.lamp;bulbM.emissiveIntensity=1.5+7*m.lamp;volU.p.value=.2*m.lamp;grade.uniforms.tint.value.set(...m.tint);grade.uniforms.sat.value=m.sat;
    const u=road.material.uniforms;u.amb.value.set(m.top).lerp(new T.Color(m.hor),.5).multiplyScalar(m.amb*1.25);u.sunC.value.set(m.sun).multiplyScalar(m.si);u.sunD.value.copy(V(m.sd).normalize());u.fogC.value.set(m.hor);u.fogD.value=m.fog;u.lamp.value=m.lamp;return m}
  // [mula, suasana, fn(u saat, k 0..1)] -> z tren, kamera, sasaran
  const SH=[
   [0,'mendung',(u,k)=>({z:-24+u*5,c:[7.6,1.5,24-u*.5],a:[1,2.6,0+u*2]})],
   [6,'kabus',(u,k)=>({z:6+u*.6,ghost:1,c:[mix(9.5,7.5,k),2.0,18],a:[0,2.4,-2]})],
   [14,'mendung',(u,k)=>({z:-40+u*11,c:[6.6,1.7,-20+u*11],a:[-.4,2.2,-42+u*11]})],
   [22,'senja',(u,k)=>({z:9-24*Math.pow(1-cl(u/4),2),c:[mix(6.8,6.2,k),1.5,22.5],a:[1.4,2.7,6],red:1,brake:u<4})],
   [30,'senja',(u,k)=>({z:9,c:[mix(9.6,8,k),mix(.75,1.3,k),mix(25,21,k)],a:[.8,2.3,2],red:1,dark:1})],
   [41,'senja',(u,k)=>({z:9,c:[mix(4.6,5.6,k),1.9,mix(17.5,19.5,k)],a:[.4,2.3,5],red:1,dark:1,hl:u<.9?(Math.sin(u*40)>0?.8:.05):0})],
   [49,'kabus',(u,k)=>({z:9+Math.pow(Math.max(0,u-1.5),2)*.62,c:[7.4,1.6,25+Math.pow(Math.max(0,u-2),2)*.5],a:[.8,2.5,8+Math.pow(Math.max(0,u-1.7),2)*.6],grn:1})],
   [57,'mendung',(u,k)=>({z:-30+u*12,c:[17,15,-6+u*12],a:[0,0,-36+u*12]})],
   [65,'mendung',(u,k)=>({z:-60+u*5,c:[9,2.2,28],a:[1,3,0],dim:.3})],
   [76,'emas',(u,k)=>({z:-40+u*7,c:[8.6,1.3,mix(-8,-14,k)+u*7],a:[0,2.4,-50+u*7],dim:.3})],
   [90,'emas',(u,k)=>({z:-52+u*17,c:[5.4,1.25,20],a:[mix(.5,1.2,k),2.4,mix(0,8,k)]})],
   [96,'emas',()=>({z:0,c:[7,2,20],a:[0,2,0]})]];
  return{draw(t,o={}){let i=SH.length-2;while(i>0&&SH[i][0]>t)i--;const u=t-SH[i][0],k=u/(SH[i+1][0]-SH[i][0]),s=SH[i][2](u,k),m=mood(o.mood||SH[i][1]);
      train.visible=!s.ghost;ghost.visible=!!s.ghost;train.position.z=ghost.position.z=s.z;
      const hl=s.hl??1;hlM.emissiveIntensity=10*hl;spot.intensity=300*hl*(m.lamp>.5?1:.3);beamM.uniforms.p.value=.2*hl*(.25+m.lamp);
      mh.emissiveIntensity=mm.emissiveIntensity=(s.dark?.35:1)*(m.lamp>1?.9:.28)*(s.hl===undefined?1:hl);
      sig.visible=!!(s.red||s.grn);redM.emissiveIntensity=s.red?12:0;grnM.emissiveIntensity=s.grn?10:0;redL.intensity=s.red?26:s.grn?16:0;redL.color.set(s.red?0xff3018:0x30ff80);
      const j=s.brake?.02*Math.sin(t*60):0;cam.position.set(s.c[0],s.c[1]+Math.sin(t*1.3)*.015+j,s.c[2]);if(o.cam)cam.position.set(...o.cam);cam.lookAt(...(o.at||s.a));if(!o.cam)cam.setViewOffset(W,H,0,-H*.15,W,H);else cam.clearViewOffset();
      sky.position.copy(cam.position);const f=s.a[2];sun.target.position.set(0,0,f);sun.position.copy(V(m.sd).normalize().multiplyScalar(90)).add(sun.target.position);
      const b=Math.round(f/24);pls.forEach((l,i)=>l.position.set(HX,LY-.5,(b+[0,-1,1][i])*24));
      grade.uniforms.dim.value=s.dim||0;grade.uniforms.s.value=(t*7.3)%10;R.info.reset();cam.updateMatrixWorld();C.render();return{trees:spots.length,calls:R.info.render.calls,tris:R.info.render.triangles}},
    forest(v){forestG.visible=v}}}
if(typeof window!='undefined')window.Scene3D={init};
