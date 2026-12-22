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
#ifdef FOTO
uniform sampler2D fotoA, fotoN; uniform vec4 fotoS; uniform float fotoV;      // fotoS: ölçek, renk çarpanı, kabartma, kendi uv'si mi
vec2 fotoXY=vec2(0.); vec3 fotoT=vec3(1.,0.,0.), fotoB=vec3(0.,1.,0.);
#endif
float kn(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z); }
#endif
`;
  C.roughnessmap_fragment+=`
${SART}
float kirH=0.; vec3 kirP=cameraPosition-vViewPosition*mat3(viewMatrix), kirN=normalize(cross(dFdx(kirP),dFdy(kirP)));
float foto=0.;
#ifdef FOTO
{ vec3 a=abs(kirN); vec2 fu; if(a.y>.75){ fu=kirP.xz; fotoT=vec3(1.,0.,0.); fotoB=vec3(0.,0.,1.); } else if(a.x>a.z){ float s=-sign(kirN.x); fu=vec2(kirP.z*s,kirP.y); fotoT=vec3(0.,0.,s); } else { float s=sign(kirN.z); fu=vec2(kirP.x*s,kirP.y); fotoT=vec3(s,0.,0.); }
  #ifdef USE_MAP
  if(fotoS.w>.5) fu=vMapUv; foto=fotoV*smoothstep(.86,.97,diffuseColor.a);
  #else
  foto=fotoV;
  #endif
  fu*=fotoS.x; vec3 fa=texture2D(fotoA,fu).rgb, fn=texture2D(fotoN,fu).rgb, fb=texture2D(fotoA,fu*.31+vec2(.37,.11)).rgb; fa*=.62+.76*dot(fb,vec3(.3,.59,.11))/.42*.5;                         // ikinci, büyük ölçek tekrarı gizler
  diffuseColor.rgb=mix(diffuseColor.rgb,fa*diffuseColor.rgb*fotoS.y,foto); roughnessFactor=mix(roughnessFactor,fn.b,foto); fotoXY=(fn.rg*2.-1.)*fotoS.z*foto; }
#endif
if(fogNear<20.){ float uz=1.-smoothstep(9.,26.,length(vViewPosition)), ince=kn(kirP*9.)*.6+kn(kirP*23.)*.4;
  if(abs(kirN.y)>.7&&kirP.y<.6){ float n=kn(vec3(kirP.xz*.3,1.))*.65+kn(vec3(kirP.xz*.95,4.))*.35, su=smoothstep(.55,.7,n);
    diffuseColor.rgb*=mix(.72+.3*ince,.4,su); roughnessFactor=mix(mix(.55+.25*ince,roughnessFactor*.78,foto),.12,su); kirH=(1.-su)*ince*.035*uz*(1.-.8*foto);
    #ifdef FOTO
    fotoXY*=1.-.92*su;
    #endif
  }
  else { float leke=kn(kirP*.55)*.6+kn(kirP*1.7)*.4, akan=kn(vec3(kirP.x*3.1,kirP.y*.22,kirP.z*3.1)), rutubet=1.-smoothstep(.2,2.6,kirP.y+leke*1.6-.6);
    float k=clamp(smoothstep(.42,.72,leke)*.55+smoothstep(.5,.8,akan)*.5+rutubet*.5,0.,.8)*(1.-.45*foto); float gri=dot(diffuseColor.rgb,vec3(.3,.59,.11));
    diffuseColor.rgb=mix(vec3(gri),diffuseColor.rgb,.5)*(1.-k)*(.75+.35*ince)*mix(vec3(1.),vec3(.8,.82,.66),k); roughnessFactor=mix(roughnessFactor,.5,rutubet*.7); kirH=(ince*.02+smoothstep(.55,.62,leke)*.012)*uz*(1.-.8*foto); } }
#endif
`;
  C.normal_fragment_maps+=`
${SART}
{ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1)*faceDirection; vec3 gr=sign(dt)*(dFdx(kirH)*r1+dFdy(kirH)*r2); if(fogNear<20.&&abs(dt)>1e-9) normal=normalize(abs(dt)*normal-gr); }
#ifdef FOTO
normal=normalize(normal+mat3(viewMatrix)*(fotoT*fotoXY.x+fotoB*fotoXY.y));
#endif
#endif
`; }
// Fener (erimi 50 m'den uzun ışıklar) 8 metreden yakını daha fazla parlatmaz: önüne çıkan yüz beyaza yanmaz, okunur
{ const a="pow( lightDistance, decayExponent )", k=THREE.ShaderChunk.lights_pars_begin; if(!k.includes(a)) console.warn("ışık kısma yeri bulunamadı"); THREE.ShaderChunk.lights_pars_begin=k.replace(a,"pow( cutoffDistance > 50. ? max( lightDistance, 8. ) + ( 8. - min( lightDistance, 8. ) ) * .55 : lightDistance, decayExponent )"); }
// Yere yakın pus: sis uzakta kapanmadan önce ayakların dibinde birikir
THREE.ShaderChunk.fog_fragment=`
#ifdef USE_FOG
  float fogFactor=smoothstep(fogNear,fogFar,vFogDepth);
  #if defined( STANDARD ) && ! defined( CANLI )
  if(fogNear<20.){ float pn=kn(vec3(kirP.xz*.13,kirP.y*.5))*.65+kn(vec3(kirP.xz*.4,kirP.y+3.))*.35; fogFactor=max(fogFactor,(1.-smoothstep(.0,2.3,kirP.y+1.2-pn*1.6))*smoothstep(6.,24.,vFogDepth)*(.35+.6*pn)); }
  #endif
  gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,fogFactor);
#endif
`;
// ---------- Fotoğraf dokular (varlik/doku.js, Poly Haven CC0): dünya koordinatıyla döşenir, inene kadar çizilmiş dokular görünür ----------
const FOTO_V={value:0}, FT={}; for(const k of ["asfalt","camur","kiremit","tas","kaldirim","sivaA","sivaB","sivaC","kepenk","pas","tahta"]) FT[k]=[0,1].map(i=>{ const t=new THREE.Texture(); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=i?THREE.NoColorSpace:THREE.SRGBColorSpace; t.anisotropy=i?4:8; return t; });
function foto(m,ad,olcek=.33,renk=1.6,kabart=1,uv=0){            // haritadaki alfa 1 olan yerlere fotoğraf işler (cam ve doğrama .7'dir, dokunmaz)
  m.userData.foto=[ad,olcek,renk,kabart,uv]; m.defines={...m.defines,FOTO:""}; const u={fotoA:{value:FT[ad][0]},fotoN:{value:FT[ad][1]},fotoS:{value:new THREE.Vector4(olcek,renk,kabart,uv)},fotoV:FOTO_V};
  m.onBeforeCompile=s=>{ Object.assign(s.uniforms,u); }; m.customProgramCacheKey=()=>"foto"; return m; }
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
const ground = mesh(new THREE.PlaneGeometry(900,900), foto(new THREE.MeshStandardMaterial({map:ASPHALT, roughness:.95}),"asfalt",.24,1.7,1.1));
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
const GOLD=new THREE.MeshStandardMaterial({color:0x5e5030, roughness:.55, metalness:.7});
const DOME=foto(new THREE.MeshStandardMaterial({color:0x4d5c5c, roughness:.6, metalness:.3}),"sivaC",.35,2);
const WOOD=foto(new THREE.MeshStandardMaterial({color:0x6b5a48, roughness:.85}),"tahta",.5,1.5);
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
const STONE=foto(new THREE.MeshStandardMaterial({color:0x8f8a80, map:(()=>{const t=FACADE.clone(); t.needsUpdate=true; t.repeat.set(3,2); return t;})(), roughness:.85}),"sivaC",.3,1.9);
const TASK=foto(new THREE.MeshStandardMaterial({color:0x6e6a62,roughness:.9,side:THREE.DoubleSide}),"sivaC",.3,1.7);        // minare ve kubbe kasnağı: islenmiş taş
function cami(xx,zz){
mesh(new THREE.BoxGeometry(16,9,16), STONE, xx,4.5,zz);
mesh(new THREE.CylinderGeometry(6.2,6.6,1.6,32), TASK, xx,9.8,zz);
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
  mesh(new THREE.CylinderGeometry(1.0,1.25,22,16), TASK, x,11,z);
  mesh(new THREE.CylinderGeometry(1.75,1.45,0.5,16), TASK, x,15.6,z);
  mesh(new THREE.CylinderGeometry(1.75,1.75,0.7,16,1,true), TASK, x,16.2,z);
  mesh(new THREE.ConeGeometry(1.15,5.5,16), DOME, x,24.75,z);
  mesh(new THREE.CylinderGeometry(.06,.06,1.2,6), GOLD, x,28.1,z);
  mesh(new THREE.TorusGeometry(.35,.07,6,16,Math.PI*1.5), GOLD, x,29,z).rotation.z=Math.PI*0.25;
  obstacles.push({x,z,hw:1.4,hd:1.4,h:25});
}

// palmiyeler
const LEAF=new THREE.MeshStandardMaterial({color:0x2a2a1c,roughness:.9,side:THREE.DoubleSide}), AGAC=new THREE.MeshStandardMaterial({color:0x2c2620,roughness:1});
const AGACLAR=Array.from({length:5},()=>{                        // yapraksız, çatallanan gövde; beş çeşit, her seferinde döndürülüp ölçeklenir
  const l=[], ek=(p,d,u,r,k)=>{ const q=p.clone().addScaledVector(d,u), g=new THREE.CylinderGeometry(r*.68,r,u*1.04,k>3?7:k>1?5:4,1,true); g.translate(0,u/2,0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d)); g.translate(p.x,p.y,p.z); l.push(g); if(k<=0) return; const n=k>3?3:Math.random()<.55?3:2, a0=Math.random()*7;
    for(let i=0;i<n;i++){ const a=a0+i*6.283/n+rnd(-.5,.5), e=k>3?rnd(.35,.75):rnd(.3,1), y=new THREE.Vector3(Math.cos(a),0,Math.sin(a)).multiplyScalar(Math.sin(e)).addScaledVector(d,Math.cos(e)); y.y+=k<3?-.12:.1; ek(q,y.normalize(),u*rnd(.6,.86),r*rnd(.5,.66),k-1); } };
  ek(new THREE.Vector3(0,-.1,0),new THREE.Vector3(rnd(-.14,.14),1,rnd(-.14,.14)).normalize(),rnd(1.7,2.3),.24,4); return mergeGeometries(l.map(g=>g.toNonIndexed())); });
function palm(x,z){ const m=mesh(pickR(AGACLAR).clone(),AGAC,x,0,z); m.rotation.y=rnd(0,6.3); m.scale.setScalar(rnd(.95,1.35)); return m; }


// ipe dizili ampuller: şenlikten kalmış, çoğu patlak
const AMPUL=new THREE.MeshStandardMaterial({color:0x24211d,roughness:.25}), AMPUL_Y=new THREE.MeshStandardMaterial({color:0x6b4a22,emissive:0xc8742a,emissiveIntensity:.55,roughness:.4});
function lanternLine(a,b){
  for(const p of [a,b]){ mesh(new THREE.CylinderGeometry(.12,.16,7,8), WOOD, p[0],3.5,p[1]); obstacles.push({x:p[0],z:p[1],hw:.2,hd:.2,h:7}); }
  const N=14, pts=[];
  for(let i=0;i<=N;i++){ const t=i/N, x=a[0]+(b[0]-a[0])*t, z=a[1]+(b[1]-a[1])*t, y=6.9-Math.sin(t*Math.PI)*1.5;
    pts.push(new THREE.Vector3(x,y,z));
    if(i>0&&i<N){ if(Math.random()<.35) continue; const c=Math.random()<.12, l=mesh(new THREE.SphereGeometry(.13,9,7), c?AMPUL_Y:AMPUL, x,y-.2,z); l.castShadow=false; } }
  kok.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({color:0x3a2a1a})));
}


// döner tezgahları
const STRIPES=canvasTex(256,64,(g,W,H)=>{ for(let i=0;i<8;i++){ g.fillStyle=i%2?"#8d8676":"#4a1c1a"; g.fillRect(i*W/8,0,W/8,H);} for(let i=0;i<420;i++){ g.fillStyle=`rgba(${Math.random()<.7?"14,12,9":"110,104,88"},${Math.random()*.22})`; g.fillRect(Math.random()*W,Math.random()*H,rnd(2,14),rnd(2,22)); } });
function tezgah(x,z){                                            // bit pazarı tezgâhı: örtülü eşya yığını ve tavanda kendi kendine dönen bebek dönencesi
  const g=new THREE.Group(); g.position.set(x,0,z); kok.add(g); mesh(new RoundedBoxGeometry(4,1.2,2,3,.1),new THREE.MeshStandardMaterial({color:0x40352b,roughness:.9}),0,.6,0,g); mesh(new THREE.BoxGeometry(4.2,.1,2.2),new THREE.MeshStandardMaterial({color:0x6f6655,roughness:.9}),0,1.25,0,g);
  for(const sx of [-1.95,1.95]) for(const sz of [-.95,.95]) mesh(new THREE.CylinderGeometry(.06,.06,2.4,6),WOOD,sx,2.45,sz,g); const aw=mesh(new THREE.BoxGeometry(4.6,.08,2.6),new THREE.MeshStandardMaterial({map:STRIPES,roughness:.8}),0,3.7,0,g); aw.rotation.x=.12;
  for(let i=0;i<5;i++){ const u=rnd(0,1), m=u<.4?new THREE.BoxGeometry(rnd(.3,.7),rnd(.2,.6),rnd(.3,.6)):u<.7?new THREE.CylinderGeometry(.14,.18,rnd(.4,.8),9):new THREE.SphereGeometry(rnd(.16,.28),10,8); m.computeBoundingBox(); mesh(m,M(pickR([0x4c3a2a,0x5d6258,0x6b4036,0x83795f])),-1.6+i*.8,1.3-m.boundingBox.min.y,rnd(-.4,.4),g).rotation.y=rnd(0,3); }
  const l=[new THREE.TorusGeometry(.5,.025,5,18).rotateX(Math.PI/2)]; for(let i=0;i<5;i++){ const a=i*1.257; l.push(new THREE.CylinderGeometry(.008,.008,.6,3).translate(Math.cos(a)*.5,-.3,Math.sin(a)*.5),(i%2?new THREE.OctahedronGeometry(.12):new THREE.SphereGeometry(.1,8,6).toNonIndexed()).translate(Math.cos(a)*.5,-.65,Math.sin(a)*.5)); }
  const d=mesh(mergeGeometries(l.map(q=>{ const r=q.index?q.toNonIndexed():q; return r; })),M(0x9a927f),0,3.4,0,g); obstacles.push({x,z,hw:2,hd:1,h:1.2}); spits.push(d);
}
const spits=[];

function kuyu(x,z){                                              // taş kuyu; suyu hiç görünmez
  const g=new THREE.Group(); g.position.set(x,0,z); kok.add(g); const tas=new THREE.MeshStandardMaterial({color:0x77736a,roughness:.95});
  mesh(new THREE.CylinderGeometry(1.5,1.6,1.1,20,1,true),new THREE.MeshStandardMaterial({color:0x77736a,roughness:.95,side:THREE.DoubleSide}),0,.55,0,g); mesh(new THREE.TorusGeometry(1.45,.18,8,24).rotateX(Math.PI/2),tas,0,1.12,0,g); mesh(new THREE.CircleGeometry(1.4,20).rotateX(-Math.PI/2),M(0x020203),0,.7,0,g);
  for(const s of [-1,1]) mesh(new THREE.BoxGeometry(.18,2.6,.18),WOOD,s*1.45,1.9,0,g); mesh(new THREE.CylinderGeometry(.11,.11,2.9,8).rotateZ(Math.PI/2),WOOD,0,2.6,0,g); for(const s of [-1,1]) mesh(new THREE.BoxGeometry(3.5,.08,1.35),WOOD,0,3.4,s*.52,g).rotation.x=s*.6; mesh(new THREE.CylinderGeometry(.02,.02,1.3,5),ROPE_K,0,1.95,0,g); mesh(new THREE.CylinderGeometry(.22,.17,.36,12),M(0x4a4038),0,1.25,0,g); obstacles.push({x,z,hw:1.6,hd:1.6,h:2.0});
}
const ROPE_K=M(0x8a7d62);
// ---------- Yapay zekâ yapımı iğrenç döner menüleri ----------
const pickR=a=>a[Math.floor(Math.random()*a.length)];
// Düş resimleri: tabelalarda ve afişlerde fotoğraf yerine geçer
const DUS=[(g,R)=>{ g.fillStyle="#d9d2c0"; g.beginPath(); g.ellipse(R,R,R*.78,R*.4,0,0,7); g.fill(); g.fillStyle="#20180f"; g.beginPath(); g.arc(R,R,R*.34,0,7); g.fill(); g.fillStyle="#fff"; g.beginPath(); g.arc(R*1.1,R*.88,R*.07,0,7); g.fill(); g.strokeStyle="#5a1712"; g.lineWidth=R*.02; for(let i=0;i<9;i++){ const a=i*.7, r=R*.42; g.beginPath(); g.moveTo(R+Math.cos(a)*r,R+Math.sin(a)*r*.7); g.lineTo(R+Math.cos(a+.1)*R*.75,R+Math.sin(a+.1)*R*.36); g.stroke(); } },
  (g,R)=>{ g.fillStyle="#c9c3b2"; g.beginPath(); g.arc(R,R,R*.72,0,7); g.fill(); g.fillStyle="#14171c"; g.beginPath(); g.arc(R*1.3,R*.82,R*.62,0,7); g.fill(); },
  (g,R)=>{ g.fillStyle="#cfc7b3"; g.beginPath(); g.arc(R,R,R*.76,0,7); g.fill(); g.strokeStyle="#1b1712"; g.lineWidth=R*.06; for(let i=0;i<12;i++){ const a=i*Math.PI/6; g.beginPath(); g.moveTo(R+Math.cos(a)*R*.6,R+Math.sin(a)*R*.6); g.lineTo(R+Math.cos(a)*R*.7,R+Math.sin(a)*R*.7); g.stroke(); } for(const [a,l] of [[.1,.4],[.16,.56]]){ g.beginPath(); g.moveTo(R,R); g.lineTo(R+Math.cos(a)*R*l,R+Math.sin(a)*R*l); g.stroke(); } },      // üç buçuğu geçe durmuş saat
  (g,R)=>{ g.fillStyle="#8f8776"; g.fillRect(R*.56,R*.2,R*.88,R*1.7); g.fillStyle="#050505"; g.fillRect(R*.66,R*.3,R*.68,R*1.6); g.fillStyle="#6b6558"; g.beginPath(); g.arc(R,R*.9,R*.17,0,7); g.fill(); g.beginPath(); g.ellipse(R,R*1.6,R*.24,R*.55,0,0,7); g.fill(); },      // kapıda biri
  (g,R)=>{ g.fillStyle="#b9b2a2"; g.beginPath(); g.ellipse(R,R*.92,R*.5,R*.68,0,0,7); g.fill(); const q=g.createRadialGradient(R,R,0,R,R,R*.6); q.addColorStop(0,"rgba(20,16,14,.75)"); q.addColorStop(1,"rgba(20,16,14,0)"); g.fillStyle=q; g.fillRect(0,0,2*R,2*R); }];      // yüzü silinmiş portre
const FOOD=DUS.map(f=>{ const c=document.createElement("canvas"); c.width=c.height=256; const g=c.getContext("2d"); g.fillStyle="#14171c"; g.fillRect(0,0,256,256); f(g,128); return c; });
const AFIS=["KAYIP","UYUMA","UYAN","KİM O","ARKANDA","EVE DÖN","SAYMA"], AFIS_ALT=["Son görüldüğü yer: burası","Kapıyı çalarsa açmayın","Gözlerini kapatma","Bu sokak dün yoktu","Adını söylerse cevap verme","Saat hep 03.33"];
function fitText(g,text,maxW,size,weight="900",family='Impact, "Arial Black", sans-serif'){
  let sz=size; do{ g.font=`${weight} ${sz}px ${family}`; sz-=2; } while(g.measureText(text).width>maxW && sz>10);
}
function badMenuTexture(){                                       // solmuş, yırtık duvar ilanı
  const c=document.createElement("canvas"); c.width=512; c.height=384; const g=c.getContext("2d"); g.fillStyle=pickR(["#b8b09c","#a9a595","#9d937c"]); g.fillRect(0,0,512,384);
  const im=pickR(FOOD); g.filter="grayscale(1) contrast(1.2)"; g.drawImage(im,36,72,230,230); g.filter="none"; g.strokeStyle="#1a1511"; g.lineWidth=4; g.strokeRect(36,72,230,230);
  g.fillStyle="#17120e"; g.textAlign="center"; g.textBaseline="middle"; fitText(g,pickR(AFIS),460,64,"700","Georgia, serif"); g.fillText(pickR(AFIS),256,38); const alt=pickR(AFIS_ALT); g.font="italic 24px Georgia, serif"; let y=110, s=""; for(const k of alt.split(" ")){ if(g.measureText(s+" "+k).width>200){ g.fillText(s,390,y); y+=32; s=k; } else s=s?s+" "+k:k; } g.fillText(s,390,y);
  g.strokeStyle="rgba(23,18,14,.8)"; g.lineWidth=2; for(let i=0;i<9;i++){ g.beginPath(); g.moveTo(300+i*20,250); g.lineTo(298+i*20+Math.random()*6,290); g.stroke(); } g.font="18px Georgia, serif"; g.fillText("03.33",256,346);
  for(let i=0;i<14;i++){ const x=Math.random()*512,y=Math.random()*384,r=20+Math.random()*80,q=g.createRadialGradient(x,y,0,x,y,r); q.addColorStop(0,`rgba(40,28,16,${.1+Math.random()*.25})`); q.addColorStop(1,"rgba(40,28,16,0)"); g.fillStyle=q; g.fillRect(x-r,y-r,r*2,r*2); }
  g.fillStyle="#0c0b0a"; for(let i=0;i<5;i++){ const x=Math.random()*512; g.beginPath(); g.moveTo(x,384); g.lineTo(x+30+Math.random()*40,384); g.lineTo(x+20,340+Math.random()*25); g.fill(); }
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t;
}
const MENU_POOL=Array.from({length:6},badMenuTexture);
function menuBoard(x,z,rotY,w,h,yBase,posts){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rotY; kok.add(g);
  if(posts){ mesh(new THREE.CylinderGeometry(.1,.1,yBase+h,6),M(0x3a2a20),-w/2+.3,(yBase+h)/2,-.1,g);
             mesh(new THREE.CylinderGeometry(.1,.1,yBase+h,6),M(0x3a2a20), w/2-.3,(yBase+h)/2,-.1,g); }
  mesh(new THREE.BoxGeometry(w+.3,h+.3,.15),M(0x2a0000),0,yBase+h/2,-.1,g);
  const bad=pickR(MENU_POOL);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:bad,roughness:.9}));
  face.position.set(0,yBase+h/2,0); g.add(face);
  const back=new THREE.Mesh(face.geometry,face.material); back.position.copy(face.position); back.position.z=-.19; back.rotation.y=Math.PI; face.parent.add(back);
  return {face,back,bad};
}

// ---------- Türkiye sokakları: bitişik nizam eski binalar + tabela kalabalığı ----------
const SHOP_NAMES=["YORGANCI RIZA","SAATÇİ ŞAHİN","AYNACI NURİ","OYUNCAKÇI ERDAL","PANSİYON RÜYA","FOTOĞRAFÇI HAYRİ","ANTİKACI ZEKİ","TERZİ SAFİYE",
  "KUNDURACI MUSA","LAMBACI CEMAL","ANAHTARCI ALİ","ECZANE GECE","KUKLACI KADİR","SAHAF TEVFİK","BERBER NAZİF","PLAKÇI BARIŞ","DÜĞMECİ MEMO","KAHVE UYKUSUZ"];
const SHOP_SUBS=["SABAHA KADAR AÇIK","KAPIYI KAPATMAYIN","1933'TEN BERİ","SAAT 03.33","UYANIKLARA İNDİRİM YOK","ESKİSİ ALINIR","YENİSİ YOKTUR"];
const SCHEMES=[{bg:"#15181d",fg:"#c9c0a8",ac:"#7d7766"},{bg:"#4a1512",fg:"#d8cfb9",ac:"#a3876a"},{bg:"#b3aa92",fg:"#1b1712",ac:"#5a1712"},
  {bg:"#1d3129",fg:"#cfc7b0",ac:"#8a8468"},{bg:"#262c44",fg:"#cdc6b4",ac:"#8d8a9c"},{bg:"#5d5140",fg:"#e0d7c2",ac:"#211a12"}];
const phone=()=>"0212 555 "+String(10+Math.floor(Math.random()*89))+" "+String(10+Math.floor(Math.random()*89));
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
const WALLS=[0x8f918e,0x7f8380,0x9c9b94,0x767977,0x8a8478,0xa09a8c,0x6c706f,0x84807a,0x7a7f86,0x928b80,0x8f7a58,0x857660];       // solmuş, islenmiş sıva
// tozlu dükkân vitrini: raflarda eşyalar, arkada hiç kıpırdamayan bir gölge
const GLASS=new THREE.MeshStandardMaterial({color:0x5f625e,roughness:.12,metalness:.1,map:canvasTex(512,192,(g,W,H)=>{
  const gr=g.createLinearGradient(0,0,0,H); gr.addColorStop(0,"#8c8f86"); gr.addColorStop(1,"#2d302e"); g.fillStyle=gr; g.fillRect(0,0,W,H); g.fillStyle="#1d1c19"; g.fillRect(0,64,W*.6,6); g.fillRect(0,108,W*.6,6);
  for(const y of [64,108]) for(let x=14;x<W*.58;x+=26){ g.fillStyle=pick(["#57402c","#6f6a58","#3c4a44","#8d8468"]); const h=12+Math.random()*24; g.fillRect(x,y-h,15,h); }
  g.fillStyle="#0b0b0b"; g.beginPath(); g.ellipse(W*.8,52,15,20,0,0,7); g.fill(); g.beginPath(); g.moveTo(W*.8-12,66); g.lineTo(W*.8+12,66); g.lineTo(W*.8+36,150); g.lineTo(W*.8-36,150); g.fill();
  g.fillStyle="#26231f"; g.fillRect(0,146,W,46); for(let i=0;i<=4;i++) g.fillRect(i*(W-8)/4,0,8,146); g.fillRect(0,0,W,8); })});
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
const SLAB=foto(new THREE.MeshStandardMaterial({color:0x7d7870,roughness:.9}),"sivaC",.5,2);
const RAIL=new THREE.MeshStandardMaterial({color:0x7a5f48,roughness:.8});
const streetSigns=[];
const _wp=new THREE.Vector3();
function nd(m){ m.castShadow=false; return m; }
const tabMs=new Map(), tabM=t=>{ if(!tabMs.has(t)) tabMs.set(t,new THREE.MeshStandardMaterial({map:t,color:0x9a958c,roughness:.62})); return tabMs.get(t); };       // tabela artık ışıkla aydınlanır; karanlıkta kaybolur, fenerde okunur
function signPlane(g,w,h,x,y,z,f,type){
  const pool=type==="poster"?POSTER_POOL:BAND_POOL;
  const bad=pickR(pool), mat=tabM(bad);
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
const ROOF=foto(new THREE.MeshStandardMaterial({map:KIREMIT,color:0x8a8078,roughness:.85}),"kiremit",.55,1.5,1.2,1);
function tileRoof(g,w,d,h,wall){                                  // beşik çatı: mahya bina boyunca, saçak yola taşar
  const e=d/2+.95, r=Math.min(2.1,d*.24), x=w/2, y=h-.12, L=Math.hypot(e,r), geo=(p,uv)=>{ const b=new THREE.BufferGeometry(); b.setAttribute("position",new THREE.Float32BufferAttribute(p,3)); b.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2)); b.computeVertexNormals(); return b; };
  const q=(a,b,c,d)=>[...a,...b,...c,...a,...c,...d], U=w/2, V=L/2, quv=[0,0,U,0,U,V,0,0,U,V,0,V];
  mesh(geo([...q([-x,y,e],[x,y,e],[x,y+r,0],[-x,y+r,0]),...q([x,y,-e],[-x,y,-e],[-x,y+r,0],[x,y+r,0])],[...quv,...quv]),ROOF,0,0,0,g);
  const k=d/2, ry=r*k/e;                                          // yan duvarın üçgeni ve saçak altı
  nd(mesh(geo([x-.02,h-.3,k, x-.02,h-.3,-k, x-.02,y+r-.04,0, -x+.02,h-.3,-k, -x+.02,h-.3,k, -x+.02,y+r-.04,0],[0,0,1,0,.5,1,0,0,1,0,.5,1]),new THREE.MeshStandardMaterial({color:new THREE.Color(wall).multiply(new THREE.Color(0xefeeec)),roughness:.92}),0,0,0,g));
  for(const f of [1,-1]) nd(mesh(new THREE.BoxGeometry(w,.2,1),M(wall),0,h-.2,f*(d/2+.48),g));
  nd(mesh(new THREE.CylinderGeometry(.14,.14,w,8).rotateZ(Math.PI/2),M(0x4a2a20),0,y+r+.02,0,g));
}
const CUMBA=canvasTex(256,256,(g,W,H)=>{ g.fillStyle="#fff"; g.fillRect(0,0,W,H); g.strokeStyle="rgba(0,0,0,.14)"; g.lineWidth=2; for(let y=0;y<H;y+=16){ g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); }
  for(let i=0;i<3;i++){ const x=14+i*80; g.fillStyle="#f4ecd8"; g.fillRect(x-4,44,76,142); g.fillStyle="#24313d"; g.fillRect(x+3,51,62,128); g.fillStyle="rgba(240,235,220,.75)"; g.beginPath(); g.moveTo(x+3,51); g.lineTo(x+26,51); g.lineTo(x+3,140); g.moveTo(x+65,51); g.lineTo(x+42,51); g.lineTo(x+65,140); g.fill(); g.fillStyle="#f4ecd8"; g.fillRect(x+32,51,4,128); g.fillRect(x+3,108,62,5); }
  g.fillStyle="rgba(0,0,0,.22)"; g.fillRect(0,0,W,12); g.fillRect(0,H-12,W,12); g.fillStyle="rgba(0,0,0,.1)"; for(let i=0;i<3;i++) g.fillRect(16+i*80,202,64,30); });
const CUMBA_C=[0x5c4a38,0x6a5a48,0x4d4a44,0x4a5850,0x55606a,0x5e4438];
function cumba(g,cx,w,fz,f,i0,i1){
  const mt=new THREE.MeshStandardMaterial({map:CUMBA,color:pickR(CUMBA_C),roughness:.8});
  for(let i=i0;i<=i1;i++) mesh(new THREE.BoxGeometry(w,3.1,1.15),mt,cx,i*3.2+2.45-(i===i0?-.1:0),fz+f*.56,g);
  const c=mesh(new THREE.BoxGeometry(w+.35,.14,1.5),ROOF,cx,i1*3.2+4.08,fz+f*.62,g); c.rotation.x=f*.22;
}
const KLIMA=new THREE.MeshStandardMaterial({color:0x5c5950,roughness:.6,map:canvasTex(128,80,(g,W,H)=>{ g.fillStyle="#e9e8e3"; g.fillRect(0,0,W,H); g.fillStyle="#3c4045"; g.beginPath(); g.arc(50,40,31,0,7); g.fill(); g.strokeStyle="#b9bab8"; g.lineWidth=2.5; for(let r=8;r<32;r+=7){ g.beginPath(); g.arc(50,40,r,0,7); g.stroke(); } for(let a=0;a<6;a++){ g.beginPath(); g.moveTo(50,40); g.lineTo(50+Math.cos(a*1.05)*31,40+Math.sin(a*1.05)*31); g.stroke(); } g.fillStyle="#c4c4bf"; for(let y=14;y<68;y+=8) g.fillRect(90,y,28,3); g.strokeStyle="#a9a9a4"; g.strokeRect(1,1,W-2,H-2); })});
const shape=p=>{ const q=new THREE.Shape(); p.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y)); return new THREE.ShapeGeometry(q); };
const CLOTH=[ shape([[-.2,0],[.2,0],[.46,-.18],[.36,-.38],[.24,-.3],[.24,-.85],[-.24,-.85],[-.24,-.3],[-.36,-.38],[-.46,-.18]]),                          // tişört
  shape([[-.22,0],[.22,0],[.27,-1],[.05,-1],[0,-.3],[-.05,-1],[-.27,-1]]), shape([[-.5,0],[.5,0],[.5,-.95],[-.5,-.95]]), shape([[-.24,0],[.24,0],[.24,-.6],[-.24,-.6]]) ];   // pantolon, çarşaf, havlu
const CLOTH_M=[0xf4f1ea,0xc8321f,0x2a6fa8,0xf2b632,0x3f8f6a,0xe58fa6,0x35404f,0x8ec4d6].map(c=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).lerp(new THREE.Color(0x3d3a34),.68),roughness:.95,side:THREE.DoubleSide}));
const ROPE=new THREE.MeshStandardMaterial({color:0xded6c4,roughness:.9});
function laundry(g,x0,x1,y,z,ry=0){                                // x boyunca dizilir
  let x=x0; while(x<x1){ const k=Math.floor(Math.random()*4), hw=[.46,.27,.5,.24][k]; if(x+2*hw>x1) break; const c=nd(mesh(CLOTH[k],pickR(CLOTH_M),x+hw,y,z,g)); c.rotation.x=rnd(-.08,.08); x+=2*hw+rnd(.08,.3); }
}
function decorateFace(g,w,d,h,floors,f,wall){
  const fz=f*(d/2), ks=Math.random()<.5?1:-1, kapali=Math.random()<.52;                                    // ks: apartman kapısının tarafı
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
// 80'lerin apartmanı, terk edilmiş: her karoda dört pencere x iki kat, hepsi ayrı hâlde. Sıva alfa 1 (fotoğraf işlenir), pencere .7
const SIVA=[["sivaA",.3,2.1,1.2],["sivaA",.3,2.1,1.2],["sivaB",.3,2.4,1.1],["sivaC",.34,2.2,1],["sivaC",.34,2.2,1]];
const APTS=[0,1,2].map(cesit=>{ const kap=[]; const t=canvasTex(1024,512,(g,W,H)=>{ g.fillStyle="#efeeec"; g.fillRect(0,0,W,H);
  for(let i=0;i<5200;i++){ const x=Math.random()*W, y=Math.random()*H, r=rnd(1.5,6); g.fillStyle=Math.random()<.5?`rgba(255,255,255,${rnd(.05,.25)})`:`rgba(60,58,54,${rnd(.04,.14)})`; g.beginPath(); g.ellipse(x,y,r,r*.5,rnd(0,3),0,7); g.fill(); }
  for(const wy of [40,296]) for(let k=0;k<4;k++){ const ww=116, wh=122, wx=128+k*256+(k%2?-15:15), x=wx-ww/2, h=Math.random(), tur=h<.24?"tahta":h<.46?"kirik":h<.72?"perde":h<.84?"kepenk":"bos";
    const kir=(a,b,c,d)=>{ const q=g.createRadialGradient(a,b,0,a,b,c); q.addColorStop(0,`rgba(20,16,12,${d})`); q.addColorStop(1,"rgba(20,16,12,0)"); g.fillStyle=q; g.fillRect(a-c,b-c,2*c,2*c); };
    for(let i=0;i<7;i++) kir(x+rnd(-10,ww+10),wy+wh+rnd(0,50),rnd(14,44),rnd(.15,.4)); for(let i=0;i<9;i++){ const a=x+rnd(-6,ww+6), u=rnd(30,120), q=g.createLinearGradient(0,wy+wh+16,0,wy+wh+16+u); q.addColorStop(0,`rgba(${Math.random()<.4?"52,26,12":"16,14,12"},${rnd(.25,.6)})`); q.addColorStop(1,"rgba(16,14,12,0)"); g.fillStyle=q; g.fillRect(a,wy+wh+16,rnd(2,7),u); }
    kap.push([x-11,wy-11,ww+22,wh+34]); g.fillStyle="#3b3732"; g.fillRect(x-11,wy-11,ww+22,wh+22); const l=g.createLinearGradient(0,wy,0,wy+wh); l.addColorStop(0,"#07080a"); l.addColorStop(1,"#15171a"); g.fillStyle=l; g.fillRect(x,wy,ww,wh);
    if(tur==="perde"||tur==="bos"&&Math.random()<.4){ for(const s of [0,1]) for(let i=0;i<10;i++){ const a=s?x+ww-6-i*6:x+i*6, u=wh*(rnd(.55,1)-(i>6?rnd(0,.45):0)); g.fillStyle=`rgb(${[86,82,72].map(v=>v*rnd(.35,.85)|0)})`; g.beginPath(); g.moveTo(a,wy); g.lineTo(a+7,wy); g.lineTo(a+6+rnd(-3,3),wy+u); g.lineTo(a+2,wy+u-rnd(0,14)); g.fill(); } }
    if(tur==="perde"&&Math.random()<.3){ g.fillStyle="#26272a"; g.beginPath(); g.ellipse(wx,wy+62,11,15,0,0,7); g.fill(); g.beginPath(); g.moveTo(wx-9,wy+74); g.quadraticCurveTo(wx-30,wy+82,wx-31,wy+wh); g.lineTo(wx+31,wy+wh); g.quadraticCurveTo(wx+30,wy+82,wx+9,wy+74); g.fill(); g.fillStyle="#000"; g.fillRect(wx-6,wy+58,4,3); g.fillRect(wx+2,wy+58,4,3); }       // içeriden bakan biri
    if(tur!=="kirik"&&tur!=="tahta"){ g.fillStyle="rgba(120,132,138,.16)"; g.beginPath(); g.moveTo(x,wy+wh*.7); g.lineTo(x+ww*.7,wy); g.lineTo(x+ww,wy); g.lineTo(x,wy+wh); g.fill(); }
    if(tur==="kirik"){ g.fillStyle="rgba(120,130,134,.4)"; for(const [a,b,sx,sy] of [[x,wy,1,1],[x+ww,wy,-1,1],[x,wy+wh,1,-1],[x+ww,wy+wh,-1,-1],[wx,wy,-1,1],[wx,wy+wh,1,-1]]) for(let i=0;i<2;i++){ g.beginPath(); g.moveTo(a,b); g.lineTo(a+sx*rnd(12,44),b); g.lineTo(a+sx*rnd(4,24),b+sy*rnd(14,58)); g.lineTo(a,b+sy*rnd(12,40)); g.fill(); } }
    g.strokeStyle="#6d675c"; g.lineWidth=7; g.strokeRect(x,wy,ww,wh); g.lineWidth=5; g.beginPath(); if(tur!=="kirik"||Math.random()<.5){ g.moveTo(wx,wy); g.lineTo(wx,wy+wh); } g.moveTo(x,wy+32); g.lineTo(x+ww,wy+32); g.stroke(); g.strokeStyle="rgba(20,18,15,.6)"; g.lineWidth=1.5; g.strokeRect(x+4,wy+4,ww-8,wh-8);
    if(tur==="kepenk"){ const u=wh*rnd(.45,.95); for(let y=0;y<u;y+=7){ g.fillStyle="#55524a"; g.fillRect(x-3,wy+y,ww+6,5.5); g.fillStyle="#1d1b18"; g.fillRect(x-3,wy+y+5.5,ww+6,1.5); } }
    if(tur==="tahta") for(let i=0,n=3+(Math.random()*3|0);i<n;i++){ g.save(); g.translate(wx,wy+14+i*(wh-20)/(n-1)); g.rotate(rnd(-.16,.16)); const v=rnd(.6,1), b=rnd(15,22); g.fillStyle=`rgb(${88*v|0},${72*v|0},${55*v|0})`; g.fillRect(-ww/2-12,-b/2,ww+24,b); for(let q=0;q<6;q++){ g.fillStyle=`rgba(22,15,9,${rnd(.2,.5)})`; g.fillRect(-ww/2-12,-b/2+rnd(0,b-2),ww+24,1.4); } g.fillStyle="#120d09"; for(const a of [-ww/2-5,ww/2+3]) g.fillRect(a,-2,3,3); g.restore(); }
    g.fillStyle="#6f6a61"; g.fillRect(x-15,wy+wh+9,ww+30,10); g.fillStyle="rgba(0,0,0,.45)"; g.fillRect(x-15,wy+wh+19,ww+30,4); }
  const im=g.getImageData(0,0,W,H), d=im.data; for(const [x,y,w,h] of kap) for(let j=Math.max(0,y|0);j<y+h;j++) for(let i=x|0;i<x+w;i++) d[(j*W+i)*4+3]=178; g.putImageData(im,0,0);
  }); t.wrapS=t.wrapT=THREE.RepeatWrapping; return t; });
const CAM=new THREE.MeshStandardMaterial({color:0x4a4f50,roughness:.3,side:THREE.DoubleSide,map:canvasTex(256,128,(g,W,H)=>{ const l=g.createLinearGradient(0,0,0,H); l.addColorStop(0,"#7f97a3"); l.addColorStop(1,"#b9c6cb"); g.fillStyle=l; g.fillRect(0,0,W,H); for(let x=0;x<W;x+=7){ g.fillStyle=`rgba(40,70,82,${rnd(.08,.34)})`; g.fillRect(x,0,3,H); } g.strokeStyle="#f3f3f0"; g.lineWidth=7; g.strokeRect(0,0,W,H); for(let i=1;i<6;i++){ g.beginPath(); g.moveTo(i*W/6,0); g.lineTo(i*W/6,H); g.stroke(); } g.beginPath(); g.moveTo(0,30); g.lineTo(W,30); g.stroke(); })});
const KEPENK=foto(new THREE.MeshStandardMaterial({color:0xb0aca4,roughness:.6,metalness:.3}),"kepenk",.42,1.5,1.3), KEPENK_ESKI=new THREE.MeshStandardMaterial({roughness:.55,metalness:.2,map:canvasTex(256,128,(g,W,H)=>{ g.fillStyle="#b4b8bb"; g.fillRect(0,0,W,H); for(let y=0;y<H;y+=8){ g.fillStyle="#8b9094"; g.fillRect(0,y,W,3); g.fillStyle="#d3d6d8"; g.fillRect(0,y+4,W,1.5); } g.fillStyle="#70757a"; for(let i=0;i<=3;i++) g.fillRect(i*(W-8)/3,0,8,H); g.fillStyle="#ffd21f"; g.fillRect(98,44,56,30); g.fillStyle="#c81818"; g.font="bold 13px Arial"; g.textAlign="center"; g.fillText("KİRALIK",126,63); })});
const KAPI=new THREE.MeshStandardMaterial({color:0x77706a,roughness:.5,map:canvasTex(96,192,(g,W,H)=>{ g.fillStyle="#33383d"; g.fillRect(0,0,W,H); g.fillStyle="#6f8791"; g.fillRect(8,8,37,130); g.fillRect(51,8,37,130); g.strokeStyle="#1d2023"; g.lineWidth=4; for(let y=22;y<138;y+=22){ g.beginPath(); g.moveTo(8,y); g.lineTo(88,y); g.stroke(); } g.fillStyle="#d8c27a"; g.fillRect(42,100,4,22); })});
const DEMIR=foto(new THREE.MeshStandardMaterial({color:0x4a3c34,roughness:.6,metalness:.4}),"pas",.8,1.8), BORU=foto(new THREE.MeshStandardMaterial({color:0x7a746c,roughness:.7}),"pas",.6,1.7);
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
  const tex=pickR(APTS).clone(); tex.needsUpdate=true; tex.repeat.set(Math.max(1,Math.round(w/4.5))*.5,floors/2); tex.offset.set(Math.floor(Math.random()*4)*.25,0);
  const wall=pickR(WALLS), kiremit=Math.random()<.72, siva=pickR(SIVA);
  mesh(new THREE.BoxGeometry(w,h,d),foto(new THREE.MeshStandardMaterial({color:wall,map:tex,roughness:.92}),...siva),0,h/2,0,g);
  if(kiremit) tileRoof(g,w,d,h,wall); else nd(mesh(new THREE.BoxGeometry(w+.08,.45,d+.08),M(0x6f6a64),0,h+.22,0,g));                               // parapet
  if(!kiremit&&Math.random()<.6) mesh(new THREE.CylinderGeometry(.6,.6,1.2,12),M(0x4c4a46),rnd(-w/4,w/4),h+1,rnd(-d/4,d/4),g); // su deposu
  if(Math.random()<.3){ const dish=nd(mesh(new THREE.SphereGeometry(.5,12,6,0,Math.PI*2,0,Math.PI/3),M(0x3f3d3a),rnd(-w/3,w/3),h+(kiremit?2.3:.9),0,g)); dish.rotation.x=1.1; }
  const duvar=foto(new THREE.MeshStandardMaterial({color:wall,roughness:.93,side:THREE.DoubleSide}),"sivaC",.4,2); faces.forEach(f=>decorateFace(g,w,d,h,floors,f,duvar));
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
  if(map) for(let i=0,uv=g.attributes.uv;i<n;i++) uv.setXY(i,uv.getX(i)*map.repeat.x+map.offset.x,uv.getY(i)*map.repeat.y+map.offset.y);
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
