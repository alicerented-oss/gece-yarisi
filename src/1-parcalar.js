// Şehrin yapı taşları: malzemeler, cepheler, tabelalar, tezgâhlar. Yerleşimi 2-uretec.js yapar.
// Math.random burada sabit tohumludur: doku havuzları herkeste aynı sırayla oluşur.
const gercekRastgele=Math.random; { let a=20261220; Math.random=()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
// ---------- Renderer / Scene ----------
const renderer = new THREE.WebGLRenderer({antialias:true});
let pixelRatio=Math.min(devicePixelRatio,TOUCH?1.5:2);
renderer.setPixelRatio(pixelRatio);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.body.appendChild(renderer.domElement);

// Gece şehri: kirli sıva, ıslak asfalt. Gündüz kapalıdır; sisin yakınlığı anahtar olarak kullanılır.
{ const C=THREE.ShaderChunk, SART="#if defined( USE_FOG ) && defined( STANDARD ) && ! defined( CANLI )\n";
  C.fog_pars_fragment+=`
${SART}
float kh(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float kn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z); }
#endif
`;
  C.roughnessmap_fragment+=`
${SART}
float kirH=0.; vec3 kirP=cameraPosition-vViewPosition*mat3(viewMatrix), kirN=normalize(cross(dFdx(kirP),dFdy(kirP)));
if(fogNear<20.){ float uz=1.-smoothstep(9.,26.,length(vViewPosition)), ince=kn(kirP*9.)*.6+kn(kirP*23.)*.4;
  if(abs(kirN.y)>.7&&kirP.y<.6){ float n=kn(vec3(kirP.xz*.3,1.))*.65+kn(vec3(kirP.xz*.95,4.))*.35, su=smoothstep(.53,.6,n);
    diffuseColor.rgb*=mix(.7+.3*ince,.32,su); roughnessFactor=mix(.55+.25*ince,.24,su); kirH=(1.-su)*ince*.035*uz; }
  else { float leke=kn(kirP*.55)*.6+kn(kirP*1.7)*.4, akan=kn(vec3(kirP.x*3.1,kirP.y*.22,kirP.z*3.1)), rutubet=1.-smoothstep(.2,2.6,kirP.y+leke*1.6-.6);
    float k=clamp(smoothstep(.42,.72,leke)*.55+smoothstep(.5,.8,akan)*.5+rutubet*.5,0.,.76); float gri=dot(diffuseColor.rgb,vec3(.3,.59,.11));
    diffuseColor.rgb=mix(vec3(gri),diffuseColor.rgb,.5)*(1.-k)*(.75+.35*ince)*mix(vec3(1.),vec3(.8,.82,.66),k); roughnessFactor=mix(roughnessFactor,.5,rutubet*.7); kirH=(ince*.02+smoothstep(.55,.62,leke)*.012)*uz; } }
#endif
`;
  C.normal_fragment_maps+=`
${SART}
{ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1)*faceDirection; vec3 gr=sign(dt)*(dFdx(kirH)*r1+dFdy(kirH)*r2); if(fogNear<20.&&abs(dt)>1e-9) normal=normalize(abs(dt)*normal-gr); }
#endif
`; }
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf2c98a);
scene.fog = new THREE.Fog(0xf2c98a, 70, 170);
const camera = new THREE.PerspectiveCamera(65, innerWidth/innerHeight, 0.1, 1200);

const hemi=new THREE.HemisphereLight(0xffeccc, 0x8a6446, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffd29a, 2.8);
sun.position.set(55,75,30);
sun.castShadow = true;
sun.shadow.mapSize.setScalar(TOUCH?1024:2048);
Object.assign(sun.shadow.camera,{left:-80,right:80,top:80,bottom:-80,far:200});
scene.add(sun);

let baseFov=65;
function fitView(){
  const a=innerWidth/innerHeight; camera.aspect=a;
  // dik ekranda yatay görüş çok daralmasın
  baseFov = a<1 ? Math.min(82, 2*Math.atan(Math.tan(25*Math.PI/180)/a)*180/Math.PI) : 65;
  camera.fov=baseFov; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight);
}
addEventListener("resize",fitView); addEventListener("orientationchange",()=>setTimeout(fitView,300)); fitView();

let kok=scene;                                                   // yapı taşları buraya eklenir (üretim sırasında şehir grubu)
const M = c=>new THREE.MeshStandardMaterial({color:c, roughness:.8});
function mesh(geo, mat, x=0,y=0,z=0, parent=kok){
  const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}

// ---------- World ----------
const ARENA_MAX=126; let ARENA=100;                                // şehrin yarı genişliği; oyuncu sayısına göre değişir
const rnd=(a,b)=>a+Math.random()*(b-a);
function canvasTex(w,h,draw,rep){
  const c=document.createElement("canvas"); c.width=w; c.height=h; draw(c.getContext("2d"),w,h);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
  if(rep){ t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rep[0],rep[1]); }
  return t;
}
// yamalı, çatlaklı asfalt: 30 m'lik karo
const ASPHALT=canvasTex(1024,1024,(g,W,H)=>{
  g.fillStyle="#70757c"; g.fillRect(0,0,W,H);
  for(let i=0;i<26000;i++){ const v=Math.random(); g.fillStyle=v<.5?`rgba(30,33,38,${Math.random()*.3})`:`rgba(205,210,216,${Math.random()*.22})`; g.fillRect(Math.random()*W,Math.random()*H,rnd(1,3),rnd(1,3)); }
  for(const [x,y,w,h] of [[150,170,110,62],[640,600,70,150]]){                // belediye yaması
    g.fillStyle="rgba(48,52,58,.3)"; g.fillRect(x,y,w,h); g.strokeStyle="rgba(28,30,34,.45)"; g.lineWidth=3; g.strokeRect(x,y,w,h); }
  g.strokeStyle="rgba(32,34,38,.6)"; g.lineWidth=1.6;
  for(let k=0;k<7;k++){ let x=rnd(120,900), y=rnd(120,900), d=rnd(0,6.3); g.beginPath(); g.moveTo(x,y); for(let i=0;i<9;i++){ d+=rnd(-.7,.7); x+=Math.cos(d)*9; y+=Math.sin(d)*9; g.lineTo(x,y); } g.stroke(); }
},[30,30]);
const ground = mesh(new THREE.PlaneGeometry(900,900), new THREE.MeshStandardMaterial({map:ASPHALT, roughness:.95}));
ground.rotation.x = -Math.PI/2; ground.castShadow=false;

// kemerli pencereli, saksılı sıva cephe
const FACADE=canvasTex(256,256,(g,W,H)=>{
  g.fillStyle="#f3e7d3"; g.fillRect(0,0,W,H);
  for(let i=0;i<900;i++){ g.fillStyle=`rgba(${Math.random()<.5?"120,90,60":"255,255,255"},${Math.random()*.08})`; g.fillRect(Math.random()*W,Math.random()*H,rnd(2,8),rnd(2,8)); }
  g.fillStyle="rgba(140,100,60,.35)"; g.fillRect(0,H*0.48,W,6);
  g.fillStyle="rgba(140,100,60,.25)"; g.fillRect(0,H-14,W,14);
  for(const wx of [W*0.28,W*0.72]) for(const wy of [H*0.1,H*0.58]){
    const ww=46, wh=66;
    g.fillStyle="#8a5a34"; g.beginPath(); g.moveTo(wx-ww/2-6,wy+wh+6); g.lineTo(wx-ww/2-6,wy+ww/2); g.arc(wx,wy+ww/2,ww/2+6,Math.PI,0); g.lineTo(wx+ww/2+6,wy+wh+6); g.fill();
    g.fillStyle="#2c3a48"; g.beginPath(); g.moveTo(wx-ww/2,wy+wh); g.lineTo(wx-ww/2,wy+ww/2); g.arc(wx,wy+ww/2,ww/2,Math.PI,0); g.lineTo(wx+ww/2,wy+wh); g.fill();
    g.strokeStyle="#c9a06a"; g.lineWidth=3; g.beginPath(); g.moveTo(wx,wy+4); g.lineTo(wx,wy+wh); g.moveTo(wx-ww/2,wy+wh*0.62); g.lineTo(wx+ww/2,wy+wh*0.62); g.stroke();
    g.fillStyle="#6b4a2a"; g.fillRect(wx-ww/2-8,wy+wh+4,ww+16,7);
    if(Math.random()<.65){ for(let f=0;f<5;f++){ g.fillStyle=["#c0392b","#e67e22","#d6336c"][f%3]; g.beginPath(); g.arc(wx-ww/2+f*ww/4,wy+wh+1,4.5,0,7); g.fill(); }
      g.fillStyle="#3f7a3a"; g.fillRect(wx-ww/2,wy+wh+2,ww,2); }
  }
},null);
FACADE.wrapS=FACADE.wrapT=THREE.RepeatWrapping;
const GOLD=new THREE.MeshStandardMaterial({color:0xd4a72c, roughness:.28, metalness:.9});
const DOME=new THREE.MeshStandardMaterial({color:0x5f7f93, roughness:.4, metalness:.35});
const WOOD=new THREE.MeshStandardMaterial({color:0x7a4e2c, roughness:.8});
const obstacles = []; // {x,z,hw,hd,h}
const roofGeo=new THREE.ConeGeometry(1,1,4,1); roofGeo.rotateY(Math.PI/4);
function building(x,z,w,d,h,color){
  const tex=FACADE.clone(); tex.needsUpdate=true; tex.repeat.set(Math.max(1,Math.round(w/5)),Math.max(1,Math.round(h/4.5)));
  const b = mesh(new THREE.BoxGeometry(w,h,d), new THREE.MeshStandardMaterial({color, map:tex, roughness:.9}), x,h/2,z);
  mesh(new THREE.BoxGeometry(w+.5,.35,d+.5), M(0xe8dcc6), x,h+.17,z);
  const rh=Math.min(w,d)*0.32;
  const roof=mesh(roofGeo, new THREE.MeshStandardMaterial({color:0xb4532a,roughness:.75,flatShading:true}), x,h+.35+rh/2,z);
  roof.scale.set((w+.9)/Math.SQRT2, rh, (d+.9)/Math.SQRT2);
  mesh(new THREE.BoxGeometry(.14,2.5,1.5), WOOD, x+w/2+.07,1.25,z);                       // ahşap kapı
  mesh(new THREE.BoxGeometry(.2,.2,1.9), M(0xe8dcc6), x+w/2+.1,2.6,z);
  if(h>=7){ const cd=Math.min(d*0.5,5);                                                      // cumba
    mesh(new RoundedBoxGeometry(1.1,2.3,cd,2,.08), WOOD, x-w/2-.55,h*0.62,z);
    mesh(new THREE.BoxGeometry(.06,1.2,cd-.7), M(0x2c3a48), x-w/2-1.11,h*0.62+.2,z); }
  obstacles.push({x,z,hw:w/2,hd:d/2,h:h+0.5});
  return b;
}
// cami
const STONE=new THREE.MeshStandardMaterial({color:0xf2e9d8, map:(()=>{const t=FACADE.clone(); t.needsUpdate=true; t.repeat.set(3,2); return t;})(), roughness:.85});
function cami(xx,zz){
mesh(new THREE.BoxGeometry(16,9,16), STONE, xx,4.5,zz);
mesh(new THREE.CylinderGeometry(6.2,6.6,1.6,32), M(0xece2cf), xx,9.8,zz);
mesh(new THREE.SphereGeometry(6.2,32,16,0,Math.PI*2,0,Math.PI/2), DOME, xx,10.6,zz);
for(const [dx,dz] of [[-5.6,-5.6],[5.6,-5.6],[-5.6,5.6],[5.6,5.6]]) mesh(new THREE.SphereGeometry(2,16,8,0,Math.PI*2,0,Math.PI/2), DOME, xx+dx,9,zz+dz);
mesh(new THREE.CylinderGeometry(.12,.12,2,8), GOLD, xx,17.7,zz);
mesh(new THREE.TorusGeometry(.7,.13,8,24,Math.PI*1.5), GOLD, xx,19.2,zz).rotation.z=Math.PI*0.25;
mesh(new THREE.BoxGeometry(5.2,7.2,1), STONE, xx,3.6,zz+8.4);                                    // taçkapı
mesh(new THREE.BoxGeometry(2.6,4.6,.2), WOOD, xx,2.3,zz+8.95);
mesh(new THREE.TorusGeometry(1.3,.12,6,20,Math.PI), GOLD, xx,4.6,zz+8.95);
obstacles.push({x:xx,z:zz,hw:8,hd:8,h:16}); obstacles.push({x:xx,z:zz+8.4,hw:2.6,hd:.5,h:7.2});
  minaret(xx-11,zz+6); minaret(xx+11,zz+6);
}
function minaret(x,z){
  mesh(new THREE.CylinderGeometry(1.0,1.25,22,16), M(0xf3ead8), x,11,z);
  mesh(new THREE.CylinderGeometry(1.75,1.45,0.5,16), M(0xe0d4bc), x,15.6,z);
  mesh(new THREE.CylinderGeometry(1.75,1.75,0.7,16,1,true), new THREE.MeshStandardMaterial({color:0xd8ccb4,side:THREE.DoubleSide}), x,16.2,z);
  mesh(new THREE.ConeGeometry(1.15,5.5,16), DOME, x,24.75,z);
  mesh(new THREE.CylinderGeometry(.06,.06,1.2,6), GOLD, x,28.1,z);
  mesh(new THREE.TorusGeometry(.35,.07,6,16,Math.PI*1.5), GOLD, x,29,z).rotation.z=Math.PI*0.25;
  obstacles.push({x,z,hw:1.4,hd:1.4,h:25});
}

// palmiyeler
const LEAF=new THREE.MeshStandardMaterial({color:0x4d8a35,roughness:.7,side:THREE.DoubleSide});
function palm(x,z){
  for(let i=0;i<4;i++) mesh(new THREE.CylinderGeometry(.27-i*.03,.33-i*.03,1.9,8), M(i%2?0x8a6a44:0x7a5a38), x+i*.08,0.95+i*1.8,z);
  for(let i=0;i<8;i++){ const a=i*Math.PI/4+Math.random()*.3;
    const pv=new THREE.Group(); pv.position.set(x+.3,7.2,z); pv.rotation.set(0,a,-0.3-Math.random()*.25); kok.add(pv);
    const l=mesh(new THREE.PlaneGeometry(4.2,.9,4,1), LEAF, 2.1,0,0,pv); l.rotation.x=-Math.PI/2; }
  for(let i=0;i<3;i++) mesh(new THREE.SphereGeometry(.18,8,6), M(0x5a3a1a), x+.3+Math.cos(i*2.1)*.35,6.9,z+Math.sin(i*2.1)*.35);
}


// fener dizileri
function lanternLine(a,b){
  for(const p of [a,b]){ mesh(new THREE.CylinderGeometry(.12,.16,7,8), WOOD, p[0],3.5,p[1]); obstacles.push({x:p[0],z:p[1],hw:.2,hd:.2,h:7}); }
  const N=14, cols=[0xff4a2a,0xffc83a,0x3ad06a,0xff8a2a], pts=[];
  for(let i=0;i<=N;i++){ const t=i/N, x=a[0]+(b[0]-a[0])*t, z=a[1]+(b[1]-a[1])*t, y=6.9-Math.sin(t*Math.PI)*1.5;
    pts.push(new THREE.Vector3(x,y,z));
    if(i>0&&i<N){ const c=cols[i%4]; const l=mesh(new THREE.SphereGeometry(.22,12,8), new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.6}), x,y-.32,z); l.castShadow=false; } }
  kok.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({color:0x3a2a1a})));
}


// döner tezgahları
const STRIPES=canvasTex(256,64,(g,W,H)=>{ for(let i=0;i<8;i++){ g.fillStyle=i%2?"#f6efe0":"#c0262b"; g.fillRect(i*W/8,0,W/8,H);} g.fillStyle="rgba(0,0,0,.18)"; g.fillRect(0,H-8,W,8); });
const MEAT=canvasTex(128,256,(g,W,H)=>{ for(let y=0;y<H;y+=6){ g.fillStyle=["#7a3d1a","#9a5226","#6a3214","#b0652e"][Math.floor(Math.random()*4)]; g.fillRect(0,y,W,6);}
  for(let i=0;i<140;i++){ g.fillStyle="rgba(40,15,5,.5)"; g.fillRect(Math.random()*W,Math.random()*H,3,2);} });
function dönerStand(x,z){
  const g=new THREE.Group(); g.position.set(x,0,z); kok.add(g);
  mesh(new RoundedBoxGeometry(4,1.2,2,3,.1), new THREE.MeshStandardMaterial({color:0x7a3a22,roughness:.7}), 0,.6,0,g);
  mesh(new THREE.BoxGeometry(4.2,.12,2.2), new THREE.MeshStandardMaterial({color:0xece4d4,roughness:.25}), 0,1.26,0,g);
  for(const sx of [-1.95,1.95]) for(const sz of [-.95,.95]) mesh(new THREE.CylinderGeometry(.06,.06,2.4,6), WOOD, sx,2.45,sz,g);
  const aw=mesh(new THREE.BoxGeometry(4.6,.08,2.6), new THREE.MeshStandardMaterial({map:STRIPES,roughness:.8}), 0,3.7,0,g); aw.rotation.x=.12;
  const spit=mesh(new THREE.CylinderGeometry(.42,.7,1.8,16), new THREE.MeshStandardMaterial({map:MEAT,roughness:.6}), 0,2.25,-.25,g);
  mesh(new THREE.CylinderGeometry(.04,.04,2.6,6), M(0xaaaaaa), 0,2.3,-.25,g);
  mesh(new THREE.BoxGeometry(1,1.8,.12), new THREE.MeshStandardMaterial({color:0x2a1a10,emissive:0xff4a10,emissiveIntensity:1.6}), 0,2.25,-.95,g);
  obstacles.push({x,z,hw:2,hd:1,h:1.2}); spits.push(spit); return spit;
}
const spits=[];

// bakır sos kazanları
const COPPER=new THREE.MeshStandardMaterial({color:0xb8662e,metalness:.75,roughness:.32});
const kazanlar=[];
function kazan(x,z){
  const g=new THREE.Group(); g.position.set(x,0,z); kok.add(g);
  mesh(new THREE.TorusGeometry(1.45,.32,8,20), M(0x6e655c), 0,.22,0,g).rotation.x=Math.PI/2;
  const fires=[];
  for(let i=0;i<6;i++){ const a=i/6*Math.PI*2;
    const f=mesh(new THREE.ConeGeometry(.28,.9,6), new THREE.MeshStandardMaterial({color:0xff8a20,emissive:0xff5a00,emissiveIntensity:2.2,transparent:true,opacity:.9}), Math.cos(a)*.75,.45,Math.sin(a)*.75,g);
    f.castShadow=false; fires.push(f); }
  mesh(new THREE.CylinderGeometry(1.6,1.15,1.5,28), COPPER, 0,1.25,0,g);
  mesh(new THREE.TorusGeometry(1.6,.1,8,28), COPPER, 0,2.0,0,g).rotation.x=Math.PI/2;
  for(const sx of [-1,1]){ const h=mesh(new THREE.TorusGeometry(.32,.07,6,12), COPPER, sx*1.68,1.6,0,g); h.rotation.y=Math.PI/2; }
  const sauce=mesh(new THREE.CylinderGeometry(1.48,1.48,.08,24), new THREE.MeshStandardMaterial({color:0xc8361a,emissive:0x5a1000,roughness:.2}), 0,1.9,0,g);
  const ring=mesh(new THREE.RingGeometry(3.2,3.6,40), new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.5,side:THREE.DoubleSide}),0,.19,0,g);
  ring.rotation.x=-Math.PI/2; ring.castShadow=false;
  kazanlar.push({x,z,sauce,fires,stock:30,max:30,warnT:0}); obstacles.push({x,z,hw:1.6,hd:1.6,h:2.0});
}



// ---------- Yapay zekâ yapımı iğrenç döner menüleri ----------
const BAD_TITLES=["DÖNERR KİNG ÜLTİMATE","MEGA KEBAP PALAS 3000","İSKENDÊR HOUSE","TEREYAĞ DÜNYASI","KEBAB KEBAP KEBABI","ADANAA ADANA ADNA","DÖNER DÖNER DÖNER"];
const BAD_ITEMS=[["İSKEDNER PORSİYOM","₺ 4̷5.9̷9̷9"],["Adana Kebab Kebap","₺ 12.0.0"],["Lahmacunun Lahması","₺ ??"],
  ["Tereyağ Menü (6 parmak)","₺ 88,8"],["Döner Döner Dönerr","₺ 0,69"],["Ayrann Büyük Boy","₺ 1.000"],["Cağ Kebap Spagetti","₺ 33"],
  ["Kumru Ekstra Kumru","₺ —"],["Etli Ekmek Ekmekli Et","₺ 4O"],["ÇOK LEZİZ YEMEK","₺ ∞"],["Dürüm (Sossuz) (Etsiz)","₺ 99"],["Pilavüstü Pilav","₺ 7̷7̷"]];
const SLOGANS=["%200 GERÇEK ET*","*görsel yapay zeka ile üretilmiştir","LEZZETİN TA KENDİSİDİR!!1","EN İYİ KEBAP 2O26 ÖDÜLÜ","Taze Tereyağ ile Yıkanmıştır","SOS YOKTUR. SOS İSTEMEYİNİZ."];
const pickR=a=>a[Math.floor(Math.random()*a.length)];
const FOOD=await Promise.all(["__FOOD2__","__FOOD3__","__FOOD4__"].map(b=>new Promise(res=>{
  const im=new Image(); im.onload=()=>res(im); im.src="data:image/jpeg;base64,"+b; })));
function wobblyText(g,text,x,y,size,fill,jit=0.18){
  g.save(); g.font=`900 ${size}px Impact, "Arial Black", sans-serif`; g.textBaseline="middle";
  let total=g.measureText(text).width, cx=x-total/2;
  for(const ch of text){
    const w=g.measureText(ch).width;
    g.save(); g.translate(cx+w/2, y+(Math.random()-.5)*size*0.35);
    g.rotate((Math.random()-.5)*jit*2); g.scale(1,0.8+Math.random()*0.6);
    g.fillStyle="rgba(0,255,255,.7)"; g.fillText(ch,-w/2+3,2);          // ucuz kromatik kayma
    g.lineWidth=size/7; g.strokeStyle="#4a0000"; g.strokeText(ch,-w/2,0);
    g.fillStyle=fill; g.fillText(ch,-w/2,0);
    g.restore(); cx+=w*(0.9+Math.random()*0.2);
  }
  g.restore();
}
function badMenuTexture(){
  const c=document.createElement("canvas"); c.width=512; c.height=384; const g=c.getContext("2d");
  const gr=g.createLinearGradient(0,0,0,384); gr.addColorStop(0,"#ff2a1a"); gr.addColorStop(.5,"#c40000"); gr.addColorStop(1,"#5a0000");
  g.fillStyle=gr; g.fillRect(0,0,512,384);
  for(let i=0;i<40;i++){ // lekeler
    const x=Math.random()*512,y=Math.random()*384,r=10+Math.random()*70;
    const rg=g.createRadialGradient(x,y,0,x,y,r);
    rg.addColorStop(0,Math.random()<.5?"rgba(255,220,0,.35)":"rgba(70,0,0,.5)"); rg.addColorStop(1,"rgba(0,0,0,0)");
    g.fillStyle=rg; g.fillRect(x-r,y-r,r*2,r*2);
  }
  // yapay zekâ döner fotoğrafı: aşırı doygun, kırmızıya boğulmuş, yamuk
  const bx=120+Math.random()*20, by=225;
  const img=pickR(FOOD), sc=Math.max(260/img.width,230/img.height)*(1+Math.random()*.25);
  g.save(); g.translate(bx,by); g.rotate((Math.random()-.5)*0.25);
  g.beginPath(); for(let a=0;a<Math.PI*2;a+=0.25){ const rr=1+Math.random()*0.12; g.lineTo(Math.cos(a)*125*rr,Math.sin(a)*108*rr);} g.closePath(); g.clip();
  g.filter="saturate(2.2) contrast(1.25) brightness(1.1)";
  g.drawImage(img,-img.width*sc/2,-img.height*sc/2,img.width*sc,img.height*sc);
  g.filter="none";
  g.globalCompositeOperation="multiply"; g.fillStyle="rgba(255,110,100,.45)"; g.fillRect(-140,-130,280,260);
  g.globalCompositeOperation="source-over";
  g.restore();
  for(let i=0;i<7;i++){ const dx=bx-80+Math.random()*160; g.fillStyle=pickR(["#7a0000","#b00000"]); g.fillRect(dx,by+70,5+Math.random()*7,20+Math.random()*70); } // akan sos
  // üç göz (yapay zekâ klasiği)
  for(let i=0;i<3;i++){ const ex=bx-26+i*26+(Math.random()-.5)*10, ey=by-25+(Math.random()-.5)*14;
    g.fillStyle="#fff"; g.beginPath(); g.arc(ex,ey,10,0,7); g.fill(); g.fillStyle="#000"; g.beginPath(); g.arc(ex+3,ey+2,4,0,7); g.fill(); }
  // 6 parmaklı el
  const hx=bx+85, hy=by+60; g.fillStyle="#e0a080";
  g.beginPath(); g.arc(hx,hy,22,0,7); g.fill();
  for(let i=0;i<6;i++){ g.save(); g.translate(hx,hy); g.rotate(-1.9+i*0.42); g.fillRect(-4,-52-Math.random()*14,9,40); g.restore(); }
  // yıldız patlaması
  g.save(); g.translate(430,95); g.rotate(-0.3); g.fillStyle="#ffe600"; g.beginPath();
  for(let i=0;i<24;i++){ const r=i%2?38:62; const a=i*Math.PI/12; g.lineTo(Math.cos(a)*r,Math.sin(a)*r);} g.closePath(); g.fill();
  g.fillStyle="#c40000"; g.font="900 22px Impact"; g.textAlign="center"; g.fillText("%5O",0,-4); g.fillText("İNDRİM!!",0,18); g.restore();
  wobblyText(g,pickR(BAD_TITLES),240,48,44,"#ffe600");
  // menü kalemleri
  const items=[...BAD_ITEMS].sort(()=>Math.random()-.5).slice(0,4);
  items.forEach(([n,p],i)=>{ const y=128+i*48;
    g.save(); g.translate(300,y); g.rotate((Math.random()-.5)*0.08);
    g.font=`bold ${19+Math.random()*7}px "Comic Sans MS", cursive`; g.lineWidth=4; g.strokeStyle="#000";
    g.strokeText(n,-90,0); g.fillStyle="#fff"; g.fillText(n,-90,0);
    g.font="900 24px Impact"; g.strokeText(p,110,22); g.fillStyle="#ffe600"; g.fillText(p,110,22); g.restore(); });
  g.save(); g.translate(256,362); g.rotate(-0.02); g.font="italic 17px Arial"; g.textAlign="center";
  g.fillStyle="#ffb0b0"; g.fillText(pickR(SLOGANS),0,0); g.restore();
  for(let i=0;i<5;i++){ const y=Math.random()*370; g.drawImage(c,0,y,512,6+Math.random()*10,(Math.random()-.5)*40,y,512,6+Math.random()*10); } // glitch
  g.fillStyle="rgba(255,0,70,.12)"; g.fillRect(0,0,512,384);
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}
const MENU_POOL=Array.from({length:6},badMenuTexture);
function menuBoard(x,z,rotY,w,h,yBase,posts){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rotY; kok.add(g);
  if(posts){ mesh(new THREE.CylinderGeometry(.1,.1,yBase+h,6),M(0x3a2a20),-w/2+.3,(yBase+h)/2,-.1,g);
             mesh(new THREE.CylinderGeometry(.1,.1,yBase+h,6),M(0x3a2a20), w/2-.3,(yBase+h)/2,-.1,g); }
  mesh(new THREE.BoxGeometry(w+.3,h+.3,.15),M(0x2a0000),0,yBase+h/2,-.1,g);
  const bad=pickR(MENU_POOL);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:bad,toneMapped:false}));
  face.position.set(0,yBase+h/2,0); g.add(face);
  const back=new THREE.Mesh(face.geometry,face.material); back.position.copy(face.position); back.position.z=-.19; back.rotation.y=Math.PI; face.parent.add(back);
  return {face,back,bad};
}

// ---------- Türkiye sokakları: bitişik nizam eski binalar + tabela kalabalığı ----------
const SHOP_NAMES=["BÖREKÇİ NURİ","PİLAVCI RIZA USTA","TEREYAĞCI HAYRİ","İSKENDERCİ ŞAHİN","KOKOREÇÇİ ERDAL","LAHMACUNCU DURSUN",
  "MİDYECİ BARIŞ","TANTUNİCİ ALİ","ÇİĞ KÖFTECİ MEMO","KUMRUCU CEMAL","DÖNERCİ HAYDAR","ADANA SOFRASI","SÜTLAÇÇI NAZİF","TOSTÇU TEVFİK",
  "KEBAPÇI ZEKİ","PİDECİ KADİR","ÇORBACI SAFİYE","SİMİTÇİ MUSA"];
const SHOP_SUBS=["1978'DEN BERİ","PAKET SERVİS","7/24 AÇIK","USTA ELİNDEN","ŞUBEMİZ YOKTUR","AİLE SALONU MEVCUTTUR","EN TAZESİ BURADA"];
const SCHEMES=[{bg:"#111111",fg:"#f5c400",ac:"#eeeeee"},{bg:"#c8102e",fg:"#ffffff",ac:"#ffd54a"},{bg:"#f5c400",fg:"#111111",ac:"#c8102e"},
  {bg:"#0d5c2e",fg:"#ffffff",ac:"#f5c400"},{bg:"#ffffff",fg:"#c8102e",ac:"#111111"},{bg:"#1b2f6b",fg:"#ffffff",ac:"#f5c400"}];
const phone=()=>"0212 555 "+String(10+Math.floor(Math.random()*89))+" "+String(10+Math.floor(Math.random()*89));
function fitText(g,text,maxW,size,weight="900",family='Impact, "Arial Black", sans-serif'){
  let sz=size; do{ g.font=`${weight} ${sz}px ${family}`; sz-=2; } while(g.measureText(text).width>maxW && sz>10);
}
function photoCircle(g,x,y,r){ const img=pickR(FOOD); g.save(); g.beginPath(); g.arc(x,y,r,0,7); g.clip();
  const sc=Math.max(2*r/img.width,2*r/img.height); g.drawImage(img,x-img.width*sc/2,y-img.height*sc/2,img.width*sc,img.height*sc); g.restore(); }
function grime(g,W,H){ for(let i=0;i<220;i++){ g.fillStyle=`rgba(0,0,0,${Math.random()*.07})`; g.fillRect(Math.random()*W,Math.random()*H,rnd(2,10),rnd(1,4)); }
  const gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,"rgba(255,255,255,.10)"); gr.addColorStop(1,"rgba(0,0,0,.18)"); g.fillStyle=gr; g.fillRect(0,0,W,H); }
function bandSign(name,sub,sc,good){
  return canvasTex(640,128,(g,W,H)=>{
    g.fillStyle=sc.bg; g.fillRect(0,0,W,H);
    g.strokeStyle=sc.ac; g.lineWidth=4; g.strokeRect(7,7,W-14,H-14);
    if(good){ g.save(); g.beginPath(); g.arc(66,64,50,0,7); g.clip(); const img=FOOD[0], k=100/Math.min(img.width,img.height); g.drawImage(img,66-img.width*k/2,64-img.height*k/2,img.width*k,img.height*k); g.restore(); }
    else photoCircle(g,66,64,50);
    g.strokeStyle=sc.ac; g.lineWidth=4; g.beginPath(); g.arc(66,64,50,0,7); g.stroke();
    g.fillStyle=sc.fg; g.textBaseline="middle"; fitText(g,name,W-150,70); g.fillText(name,130,56);
    g.fillStyle=sc.ac; g.font='bold 20px Arial, sans-serif'; g.fillText(sub+"  ☎ "+phone(),132,106);
    grime(g,W,H);
  });
}
function posterSign(name,sub,sc,good){
  return canvasTex(384,512,(g,W,H)=>{
    g.fillStyle=sc.bg; g.fillRect(0,0,W,H);
    g.strokeStyle=sc.ac; g.lineWidth=6; g.strokeRect(10,10,W-20,H-20);
    const words=name.split(" "); const l1=words.slice(0,Math.ceil(words.length/2)).join(" "), l2=words.slice(Math.ceil(words.length/2)).join(" ");
    g.fillStyle=sc.fg; g.textAlign="center"; g.textBaseline="middle";
    fitText(g,l1,W-50,72); g.fillText(l1,W/2,62); if(l2){ fitText(g,l2,W-50,72); g.fillText(l2,W/2,128); }
    const img=good?FOOD[0]:pickR(FOOD), py=170, ph=230, pw=W-70;
    g.save(); g.beginPath(); g.roundRect(35,py,pw,ph,18); g.clip();
    const k=Math.max(pw/img.width,ph/img.height); g.drawImage(img,35+(pw-img.width*k)/2,py+(ph-img.height*k)/2,img.width*k,img.height*k); g.restore();
    if(!good && Math.random()<.5){ g.fillStyle="#d8102e";                                   // kalp çerçevesi
      for(let t=0;t<Math.PI*2;t+=0.18){ const hx=16*Math.pow(Math.sin(t),3), hy=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
        g.beginPath(); g.arc(W/2+hx*7.5,py+ph/2+hy*7.5,6,0,7); g.fill(); } }
    g.fillStyle=sc.ac; g.font='bold 24px Arial, sans-serif'; g.fillText(sub,W/2,py+ph+34);
    g.font='bold 22px Arial, sans-serif'; g.fillText("☎ "+phone(),W/2,py+ph+68);
    grime(g,W,H);
  });
}
const BAND_POOL=[], POSTER_POOL=[];
for(let i=0;i<14;i++) BAND_POOL.push(bandSign(SHOP_NAMES[i%SHOP_NAMES.length],pickR(SHOP_SUBS),SCHEMES[i%SCHEMES.length],false));
for(let i=0;i<7;i++) POSTER_POOL.push(posterSign(SHOP_NAMES[(i*5+3)%SHOP_NAMES.length],pickR(SHOP_SUBS),SCHEMES[(i+2)%SCHEMES.length],false));
const FLAG_TR=canvasTex(192,128,(g,W,H)=>{ g.fillStyle="#e30a17"; g.fillRect(0,0,W,H);
  g.fillStyle="#fff"; g.beginPath(); g.arc(72,64,32,0,7); g.fill(); g.fillStyle="#e30a17"; g.beginPath(); g.arc(80,64,26,0,7); g.fill();
  g.fillStyle="#fff"; g.beginPath(); for(let i=0;i<10;i++){ const r=i%2?7:17, a=-Math.PI/2+i*Math.PI/5; g.lineTo(118+Math.cos(a)*r,64+Math.sin(a)*r); } g.closePath(); g.fill(); });
const WALLS=[0xa9b0ba,0x98a0aa,0xbcc2c9,0x8a929c,0xb1b7bd,0xc9cdd2,0x7f8791,0xa3a9ae,0x9fa8b3,0xb6babd,0xd8b36c,0xcdbb9c];       // çoğu gri, arada fotoğraftaki hardal
// içi ışıklı lokanta vitrini: döner şişi, raflar, kavanozlar
const GLASS=new THREE.MeshBasicMaterial({toneMapped:false,map:canvasTex(512,192,(g,W,H)=>{
  const gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,"#e8a650"); gr.addColorStop(1,"#7a3d1c"); g.fillStyle=gr; g.fillRect(0,0,W,H);
  g.fillStyle="#5a2c14"; g.fillRect(0,64,W*.6,6); g.fillRect(0,104,W*.6,6);
  for(const y of [64,104]) for(let x=14;x<W*.58;x+=24){ g.fillStyle=pick(["#b5261a","#d98a1f","#4f7a35","#f0e2c0"]); g.beginPath(); g.roundRect(x,y-24,16,24,4); g.fill(); }
  g.fillStyle="#8d8d8d"; g.fillRect(W*.8-2,16,4,130); g.fillStyle="#8a4a22"; g.beginPath(); g.moveTo(W*.8-34,34); g.lineTo(W*.8+34,34); g.lineTo(W*.8+16,136); g.lineTo(W*.8-16,136); g.fill();
  g.strokeStyle="rgba(240,180,110,.6)"; g.lineWidth=4; for(let y=44;y<132;y+=13){ const k=34-(y-34)*.17; g.beginPath(); g.moveTo(W*.8-k,y); g.lineTo(W*.8+k,y+5); g.stroke(); }
  g.fillStyle="#f6eedb"; g.fillRect(0,146,W,46); g.fillStyle="#1b8f94"; for(let x=8;x<W;x+=32){ g.beginPath(); g.moveTo(x+8,154); g.lineTo(x+18,169); g.lineTo(x+8,184); g.lineTo(x-2,169); g.fill(); }
  g.fillStyle="#3a1d10"; for(let i=0;i<=4;i++) g.fillRect(i*(W-8)/4,0,8,146); g.fillRect(0,0,W,8);
})});
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
const SLAB=new THREE.MeshStandardMaterial({color:0x8d877f,roughness:.9});
const RAIL=new THREE.MeshStandardMaterial({color:0x7a5f48,roughness:.8});
const streetSigns=[];
const _wp=new THREE.Vector3();
function nd(m){ m.castShadow=false; return m; }
function signPlane(g,w,h,x,y,z,f,type){
  const pool=type==="poster"?POSTER_POOL:BAND_POOL;
  const bad=pickR(pool), mat=new THREE.MeshBasicMaterial({map:bad,toneMapped:false});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat); m.position.set(x,y,z); if(f<0) m.rotation.y=Math.PI; g.add(m);
  const back=nd(mesh(new THREE.BoxGeometry(w+.12,h+.12,.08),RAIL,x,y,z-f*.06,g));
  streetSigns.push({m,mat});
  return m;
}
// ---------- Türk cephesi: kiremit çatı, cumba, klima, çamaşır ----------
const KIREMIT=canvasTex(256,256,(g,W,H)=>{ g.fillStyle="#7d3119"; g.fillRect(0,0,W,H);
  for(let y=0;y<H;y+=64) for(let x=0;x<W;x+=32){ const l=g.createLinearGradient(x,0,x+32,0), c=pick(["#c2603a","#b85533","#cc6b42","#ad4d2d"]); l.addColorStop(0,"#6f2a15"); l.addColorStop(.3,c); l.addColorStop(.55,"#dc8259"); l.addColorStop(1,"#85351c");
    g.fillStyle=l; g.beginPath(); g.roundRect(x+1,y-12,30,70,[0,0,14,14]); g.fill(); g.fillStyle="rgba(50,15,5,.35)"; g.fillRect(x+3,y,26,5); } });
KIREMIT.wrapS=KIREMIT.wrapT=THREE.RepeatWrapping;
const ROOF=new THREE.MeshStandardMaterial({map:KIREMIT,roughness:.85});
function tileRoof(g,w,d,h,wall){                                  // beşik çatı: mahya bina boyunca, saçak yola taşar
  const e=d/2+.95, r=Math.min(2.1,d*.24), x=w/2, y=h-.12, L=Math.hypot(e,r), geo=(p,uv)=>{ const b=new THREE.BufferGeometry(); b.setAttribute("position",new THREE.Float32BufferAttribute(p,3)); b.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2)); b.computeVertexNormals(); return b; };
  const q=(a,b,c,d)=>[...a,...b,...c,...a,...c,...d], U=w/2, V=L/2, quv=[0,0,U,0,U,V,0,0,U,V,0,V];
  mesh(geo([...q([-x,y,e],[x,y,e],[x,y+r,0],[-x,y+r,0]),...q([x,y,-e],[-x,y,-e],[-x,y+r,0],[x,y+r,0])],[...quv,...quv]),ROOF,0,0,0,g);
  const k=d/2, ry=r*k/e;                                          // yan duvarın üçgeni ve saçak altı
  nd(mesh(geo([x-.02,h-.3,k, x-.02,h-.3,-k, x-.02,y+r-.04,0, -x+.02,h-.3,-k, -x+.02,h-.3,k, -x+.02,y+r-.04,0],[0,0,1,0,.5,1,0,0,1,0,.5,1]),new THREE.MeshStandardMaterial({color:new THREE.Color(wall).multiply(new THREE.Color(0xefeeec)),roughness:.92}),0,0,0,g));
  for(const f of [1,-1]) nd(mesh(new THREE.BoxGeometry(w,.2,1),M(wall),0,h-.2,f*(d/2+.48),g));
  nd(mesh(new THREE.CylinderGeometry(.14,.14,w,8).rotateZ(Math.PI/2),M(0xa44a2a),0,y+r+.02,0,g));
}
const CUMBA=canvasTex(256,256,(g,W,H)=>{ g.fillStyle="#fff"; g.fillRect(0,0,W,H); g.strokeStyle="rgba(0,0,0,.14)"; g.lineWidth=2; for(let y=0;y<H;y+=16){ g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); }
  for(let i=0;i<3;i++){ const x=14+i*80; g.fillStyle="#f4ecd8"; g.fillRect(x-4,44,76,142); g.fillStyle="#24313d"; g.fillRect(x+3,51,62,128); g.fillStyle="rgba(240,235,220,.75)"; g.beginPath(); g.moveTo(x+3,51); g.lineTo(x+26,51); g.lineTo(x+3,140); g.moveTo(x+65,51); g.lineTo(x+42,51); g.lineTo(x+65,140); g.fill(); g.fillStyle="#f4ecd8"; g.fillRect(x+32,51,4,128); g.fillRect(x+3,108,62,5); }
  g.fillStyle="rgba(0,0,0,.22)"; g.fillRect(0,0,W,12); g.fillRect(0,H-12,W,12); g.fillStyle="rgba(0,0,0,.1)"; for(let i=0;i<3;i++) g.fillRect(16+i*80,202,64,30); });
const CUMBA_C=[0xc08a58,0xcf8060,0xf0e6d0,0x8fb39c,0xaec6d2,0xd98a72];
function cumba(g,cx,w,fz,f,i0,i1){
  const mt=new THREE.MeshStandardMaterial({map:CUMBA,color:pickR(CUMBA_C),roughness:.8});
  for(let i=i0;i<=i1;i++) mesh(new THREE.BoxGeometry(w,3.1,1.15),mt,cx,i*3.2+2.45-(i===i0?-.1:0),fz+f*.56,g);
  const c=mesh(new THREE.BoxGeometry(w+.35,.14,1.5),ROOF,cx,i1*3.2+4.08,fz+f*.62,g); c.rotation.x=f*.22;
}
const KLIMA=new THREE.MeshStandardMaterial({roughness:.6,map:canvasTex(128,80,(g,W,H)=>{ g.fillStyle="#e9e8e3"; g.fillRect(0,0,W,H); g.fillStyle="#3c4045"; g.beginPath(); g.arc(50,40,31,0,7); g.fill(); g.strokeStyle="#b9bab8"; g.lineWidth=2.5; for(let r=8;r<32;r+=7){ g.beginPath(); g.arc(50,40,r,0,7); g.stroke(); } for(let a=0;a<6;a++){ g.beginPath(); g.moveTo(50,40); g.lineTo(50+Math.cos(a*1.05)*31,40+Math.sin(a*1.05)*31); g.stroke(); } g.fillStyle="#c4c4bf"; for(let y=14;y<68;y+=8) g.fillRect(90,y,28,3); g.strokeStyle="#a9a9a4"; g.strokeRect(1,1,W-2,H-2); })});
const shape=p=>{ const q=new THREE.Shape(); p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y)); return new THREE.ShapeGeometry(q); };
const CLOTH=[ shape([[-.2,0],[.2,0],[.46,-.18],[.36,-.38],[.24,-.3],[.24,-.85],[-.24,-.85],[-.24,-.3],[-.36,-.38],[-.46,-.18]]),                          // tişört
  shape([[-.22,0],[.22,0],[.27,-1],[.05,-1],[0,-.3],[-.05,-1],[-.27,-1]]), shape([[-.5,0],[.5,0],[.5,-.95],[-.5,-.95]]), shape([[-.24,0],[.24,0],[.24,-.6],[-.24,-.6]]) ];   // pantolon, çarşaf, havlu
const CLOTH_M=[0xf4f1ea,0xc8321f,0x2a6fa8,0xf2b632,0x3f8f6a,0xe58fa6,0x35404f,0x8ec4d6].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.95,side:THREE.DoubleSide}));
const ROPE=new THREE.MeshStandardMaterial({color:0xded6c4,roughness:.9});
function laundry(g,x0,x1,y,z,ry=0){                                // x boyunca dizilir
  let x=x0; while(x<x1){ const k=Math.floor(Math.random()*4), hw=[.46,.27,.5,.24][k]; if(x+2*hw>x1) break; const c=nd(mesh(CLOTH[k],pickR(CLOTH_M),x+hw,y,z,g)); c.rotation.x=rnd(-.08,.08); x+=2*hw+rnd(.08,.3); }
}
function decorateFace(g,w,d,h,floors,f,wall){
  const fz=f*(d/2), ks=Math.random()<.5?1:-1, kapali=Math.random()<.22;                                    // ks: apartman kapısının tarafı
  const sw=w-1.75, sx=-ks*.6;
  nd(mesh(new THREE.BoxGeometry(sw,2.5,.1),kapali?KEPENK:GLASS,sx,1.35,fz+f*.05,g));                        // dükkan camı ya da inik kepenk
  nd(mesh(new THREE.BoxGeometry(1.05,2.35,.1),KAPI,ks*(w/2-.68),1.2,fz+f*.05,g));                           // apartman kapısı
  if(!kapali){ const aw=nd(mesh(new THREE.BoxGeometry(sw+.2,.1,1.3),new THREE.MeshStandardMaterial({map:STRIPES,color:pickR([0xffffff,0xffd0a0,0xc0e0ff])}),sx,2.85,fz+f*.65,g)); aw.rotation.x=f*0.18; }
  signPlane(g,w-.3,1.0,0,3.5,fz+f*.12,f,"band");                                                           // dükkan tabelası
  const poster = floors>=3 && Math.random()<.3 ? 1+Math.floor(Math.random()*(floors-2)) : -1;              // 2 katlık dev afiş
  const cum = poster<0 && floors>=3 && Math.random()<.16 ? Math.min(floors-2,1+Math.floor(Math.random()*2)) : 0, cw=Math.min(3.2,w*.52);   // ahşap cumba
  if(cum) cumba(g,0,cw,fz,f,1,cum);
  const yan=Math.random()<.5?1:-1, ends=w>6.2?[1,-1]:[yan], bx=e=>e*(w/2-BW/2-.12), camli=ends.map(()=>Math.random()<.4?1+Math.floor(Math.random()*(floors-1)):-1);
  const n=Math.max(1,Math.round(w/4.5)), tw=w/n, mid=ends.length>1?0:-yan*(BW/2+.05), mw=w-ends.length*(BW+.15)-.3;
  nd(mesh(new THREE.CylinderGeometry(.055,.055,h-4.1,6),BORU,-yan*(w/2-.12),(h+4.1)/2,fz+f*.07,g));         // yağmur borusu
  for(let i=1;i<floors;i++){
    const y=i*3.2, dolu=poster>0&&(i===poster||i===poster+1), cb=i<=cum; if(dolu||cb) continue;
    ends.forEach((e,k)=>balkon(g,bx(e),y+(i===1?.95:.55),fz,f,wall,camli[k]===i&&i>1));
    for(let k=0;k<=n;k++){ const x=-w/2+k*tw+(k===0?.6:k===n?-.6:0); if(Math.random()>.38||ends.some(e=>Math.abs(x-bx(e))<BW/2+.5)) continue;      // klima dış ünitesi
      nd(mesh(new THREE.BoxGeometry(.9,.6,.36),KLIMA,x,y+1.6,fz+f*.22,g)).rotation.y=f<0?Math.PI:0; nd(mesh(new THREE.BoxGeometry(.05,1.1,.05),BORU,x+.4,y+.8,fz+f*.05,g)); }
    if(i>1&&mw>2&&Math.random()<.5) signPlane(g,Math.min(mw,4.6),.82,mid,y+.42,fz+f*.1,f,"band");           // katlar arası tabela
    if(Math.random()<.1){ const fl=nd(mesh(new THREE.PlaneGeometry(1.1,.75),new THREE.MeshBasicMaterial({map:FLAG_TR,side:THREE.DoubleSide,toneMapped:false}),bx(ends[0]),y+1.1,fz+f*(BD+.12),g)); if(f<0) fl.rotation.y=Math.PI; }
  }
  if(poster>0) signPlane(g,Math.min(w*.85,4.6),6.0,0,poster*3.2+3.75,fz+f*.14,f,"poster");
}
// 80'lerin apartmanı: pütürlü sıva, beyaz PVC pencere, tül perde
const APT=canvasTex(512,512,(g,W,H)=>{ g.fillStyle="#efeeec"; g.fillRect(0,0,W,H);
  for(let i=0;i<5200;i++){ const x=Math.random()*W, y=Math.random()*H, r=rnd(1.5,6); g.fillStyle=Math.random()<.5?`rgba(255,255,255,${rnd(.1,.4)})`:`rgba(70,72,78,${rnd(.04,.14)})`; g.beginPath(); g.ellipse(x,y,r,r*.5,rnd(0,3),0,7); g.fill(); }
  for(const wy of [40,296]) for(const wx of [143,369]){ const ww=124, wh=116, x=wx-ww/2;
    g.fillStyle="rgba(40,42,48,.28)"; g.fillRect(x-4,wy-4,ww+16,wh+18); g.fillStyle="#fff"; g.fillRect(x-9,wy-9,ww+18,wh+18);
    const l=g.createLinearGradient(0,wy,0,wy+wh); l.addColorStop(0,"#55626e"); l.addColorStop(1,"#8d9aa4"); g.fillStyle=l; g.fillRect(x,wy,ww,wh);
    g.fillStyle="rgba(240,240,236,.62)"; g.fillRect(x,wy,ww,wh); for(let k=0;k<ww;k+=9){ g.fillStyle=`rgba(90,100,110,${rnd(.1,.35)})`; g.fillRect(x+k,wy,4,wh); }
    g.strokeStyle="#fff"; g.lineWidth=8; g.strokeRect(x,wy,ww,wh); g.beginPath(); g.moveTo(wx,wy); g.lineTo(wx,wy+wh); g.moveTo(x,wy+32); g.lineTo(x+ww,wy+32); g.stroke();
    g.fillStyle="#d4d4d2"; g.fillRect(x-14,wy+wh+8,ww+28,9); g.fillStyle="rgba(60,58,55,.16)"; for(let k=0;k<5;k++) g.fillRect(x+rnd(0,ww),wy+wh+17,rnd(2,6),rnd(14,60)); }   // denizlik, akıntı izi
});
APT.wrapS=APT.wrapT=THREE.RepeatWrapping;
const CAM=new THREE.MeshStandardMaterial({roughness:.35,side:THREE.DoubleSide,map:canvasTex(256,128,(g,W,H)=>{ const l=g.createLinearGradient(0,0,0,H); l.addColorStop(0,"#7f97a3"); l.addColorStop(1,"#b9c6cb"); g.fillStyle=l; g.fillRect(0,0,W,H); for(let x=0;x<W;x+=7){ g.fillStyle=`rgba(40,70,82,${rnd(.08,.34)})`; g.fillRect(x,0,3,H); } g.strokeStyle="#f3f3f0"; g.lineWidth=7; g.strokeRect(0,0,W,H); for(let i=1;i<6;i++){ g.beginPath(); g.moveTo(i*W/6,0); g.lineTo(i*W/6,H); g.stroke(); } g.beginPath(); g.moveTo(0,30); g.lineTo(W,30); g.stroke(); })});
const KEPENK=new THREE.MeshStandardMaterial({roughness:.55,metalness:.2,map:canvasTex(256,128,(g,W,H)=>{ g.fillStyle="#b4b8bb"; g.fillRect(0,0,W,H); for(let y=0;y<H;y+=8){ g.fillStyle="#8b9094"; g.fillRect(0,y,W,3); g.fillStyle="#d3d6d8"; g.fillRect(0,y+4,W,1.5); } g.fillStyle="#70757a"; for(let i=0;i<=3;i++) g.fillRect(i*(W-8)/3,0,8,H); g.fillStyle="#ffd21f"; g.fillRect(98,44,56,30); g.fillStyle="#c81818"; g.font="bold 13px Arial"; g.textAlign="center"; g.fillText("KİRALIK",126,63); })});
const KAPI=new THREE.MeshStandardMaterial({roughness:.5,map:canvasTex(96,192,(g,W,H)=>{ g.fillStyle="#33383d"; g.fillRect(0,0,W,H); g.fillStyle="#6f8791"; g.fillRect(8,8,37,130); g.fillRect(51,8,37,130); g.strokeStyle="#1d2023"; g.lineWidth=4; for(let y=22;y<138;y+=22){ g.beginPath(); g.moveTo(8,y); g.lineTo(88,y); g.stroke(); } g.fillStyle="#d8c27a"; g.fillRect(42,100,4,22); })});
const DEMIR=new THREE.MeshStandardMaterial({color:0x474c52,roughness:.5}), BORU=new THREE.MeshStandardMaterial({color:0xc3c6c8,roughness:.7});
const BW=2.3, BD=1.15, yarim=(r,h,open)=>{ const c=new THREE.CylinderGeometry(r,r,h,TOUCH?5:7,1,open,-Math.PI/2,Math.PI); c.scale(1,1,BD/r); return c; };
const B_SLAB=yarim(BW/2,.18,false), B_DUVAR=yarim(BW/2,.62,true), B_CAM=yarim(BW/2-.04,2.3,true), B_RAY=new THREE.TorusGeometry(BW/2-.03,.032,3,TOUCH?5:7,Math.PI).rotateX(Math.PI/2).scale(1,1,BD/(BW/2));
function balkon(g,x,y,fz,f,wall,glazed){                          // yarım daire balkon; kimisi camla kapatılmış
  const r=f<0?Math.PI:0, at=(geo,mt,dy)=>{ const m=nd(mesh(geo,mt,x,y+dy,fz,g)); m.rotation.y=r; return m; };
  at(B_SLAB,wall,0); at(B_DUVAR,wall,.4);
  if(glazed){ at(B_CAM,CAM,1.85); at(B_SLAB,wall,3.05); return; }
  at(B_RAY,DEMIR,1.12); if(!TOUCH) at(B_RAY,DEMIR,.92);
  if(Math.random()<.5) laundry(g,x-.85,x+.85,y+1.1,fz+f*(BD+.02));
}
function house(x,z,w,d,h,rotY,faces){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rotY; kok.add(g);
  const floors=Math.round((h-.4)/3.2);
  const tex=APT.clone(); tex.needsUpdate=true; tex.repeat.set(Math.max(1,Math.round(w/4.5)),floors/2);
  const wall=pickR(WALLS), kiremit=Math.random()<.72;
  mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:wall,map:tex,roughness:.92}),0,h/2,0,g);
  if(kiremit) tileRoof(g,w,d,h,wall); else nd(mesh(new THREE.BoxGeometry(w+.08,.45,d+.08),M(0x6f6a64),0,h+.22,0,g));                               // parapet
  if(!kiremit&&Math.random()<.6) mesh(new THREE.CylinderGeometry(.6,.6,1.2,12),M(0xdedede),rnd(-w/4,w/4),h+1,rnd(-d/4,d/4),g); // su deposu
  if(Math.random()<.3){ const dish=nd(mesh(new THREE.SphereGeometry(.5,12,6,0,Math.PI*2,0,Math.PI/3),M(0xcccccc),rnd(-w/3,w/3),h+(kiremit?2.3:.9),0,g)); dish.rotation.x=1.1; }
  const duvar=new THREE.MeshStandardMaterial({color:wall,roughness:.93,side:THREE.DoubleSide}); faces.forEach(f=>decorateFace(g,w,d,h,floors,f,duvar));
  const side=Math.abs(Math.sin(rotY))>.5;
  obstacles.push({x,z,hw:side?d/2:w/2,hd:side?w/2:d/2,h:h+.5});
  g.updateMatrixWorld(true);
}
function row(axis,a0,a1,c,depth,faces,gaps,fmin=3,fmax=6){
  let a=a0;
  while(a1-a>2){
    let w=Math.min(rnd(4.5,7.5),a1-a); if(a1-a-w<3.5) w=a1-a;
    const h=3.2*(fmin+Math.floor(Math.random()*(fmax-fmin+1)))+.4;                                         // kat sayısı
    const mid=a+w/2, two=faces.length>1;
    if(axis==="x") house(mid,c,w,depth,h, two?0:(faces[0]>0?0:Math.PI), two?[1,-1]:[1]);
    else          house(c,mid,w,depth,h, two?Math.PI/2:(faces[0]>0?Math.PI/2:-Math.PI/2), two?[1,-1]:[1]);
    a+=w;
    if(gaps && a1-a>9 && Math.random()<.22) a+=3;                                                          // dar geçit
  }
}
// ---------- Text sprites ----------
function label(text, color=0xffffff, scale=1.6, y=3){
  const c=document.createElement("canvas"); let g=c.getContext("2d");
  const font="bold 54px Georgia"; g.font=font;
  const w=Math.ceil(g.measureText(text).width)+40;
  c.width=w; c.height=128; g=c.getContext("2d");
  g.font=font; g.textAlign="center"; g.textBaseline="middle";
  g.lineWidth=10; g.strokeStyle="rgba(0,0,0,.85)"; g.strokeText(text,w/2,64);
  g.fillStyle="#"+color.toString(16).padStart(6,"0"); g.fillText(text,w/2,64);
  const tex=new THREE.CanvasTexture(c); tex.colorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false,transparent:true,toneMapped:false}));
  s.scale.set(scale*w/128,scale,1); s.position.y=y; return s;
}

// ---------- Çizim çağrılarını azalt: sabit parçaları tek geometride birleştir ----------
function bakedGeo(m,matrix){
  const src=m.geometry, g=src.index?src.toNonIndexed():src.clone(), n=g.attributes.position.count;
  for(const k of Object.keys(g.attributes)) if(!["position","normal","uv"].includes(k)) g.deleteAttribute(k);
  g.applyMatrix4(matrix);
  const c=m.material.color, col=new Float32Array(n*3);
  for(let i=0;i<n;i++){ col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; }
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  const map=m.material.map;
  if(map) for(let i=0,uv=g.attributes.uv;i<n;i++) uv.setXY(i,uv.getX(i)*map.repeat.x,uv.getY(i)*map.repeat.y);
  return g;
}
const VC_MAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75});
function bake(group,skip=[]){                                   // karakter parçaları: grup başına tek mesh
  const ms=group.children.filter(o=>o.isMesh&&!skip.includes(o));
  const geo=mergeGeometries(ms.map(m=>{ m.updateMatrix(); return bakedGeo(m,m.matrix); }));
  ms.forEach(m=>{ group.remove(m); m.geometry.dispose(); });
  return mesh(geo,VC_MAT,0,0,0,group);
}
function disposeTree(o){ o.traverse(x=>{ if(x.isMesh) x.geometry.dispose(); if(x.isSprite){ x.material.map.dispose(); x.material.dispose(); } }); }
