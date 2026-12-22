// ---------- Karakterler: altı mahalleli. Karanlıkta siluetinden ve renginden tanınsın diye her birinin şapkası ve paltosu farklı ----------
const C3=(...a)=>new THREE.CylinderGeometry(...a), K3=(...a)=>new THREE.SphereGeometry(...a);
const KARAKTER=[
  {ad:"Aşçı",renk:0x9b958a,pant:0x23262b,ten:0xa08a76,t:1,ekle:g=>{ g.ek(C3(.215,.2,.12,20),0xb5afa3,0,3.15,.03); g.ek(K3(.28,20,12),0xb5afa3,0,3.33,.02,{s:[1,.62,1]}); g.ek(new THREE.BoxGeometry(.46,.8,.02),0xb5afa3,0,1.45,.262,{r:[-.06,0,0]}); g.ek(new THREE.TorusGeometry(.17,.045,8,20),0x8e2418,0,2.53,.03,{r:[1.5,0,0]}); }},
  {ad:"Bekçi",renk:0x1f3154,pant:0x10141d,ten:0x8b7560,t:0,ekle:g=>{ g.ek(C3(.285,.225,.11,24),0x16233d,0,3.2,.03,{r:[.08,0,0]}); g.ek(C3(.23,.23,.07,24),0x0b0f17,0,3.12,.03); g.ek(C3(.2,.2,.02,20,1,false,-1.2,2.4),0x0b0f17,0,3.09,.13,{s:[1,1,1.1],r:[.2,0,0]}); g.ek(K3(.04,10,8),0xc9a84a,0,3.2,.29); g.ek(new THREE.TorusGeometry(.335,.035,8,30),0x0a0a0c,0,1.6,0,{s:[1.02,.66,1],r:[Math.PI/2,0,0]}); for(const sx of [-1,1]) g.ek(new THREE.BoxGeometry(.16,.03,.14),0xc9a84a,sx*.27,2.42,0); }},
  {ad:"Balıkçı",renk:0xb58512,pant:0x1c2a2c,ten:0x94765c,t:3,ekle:g=>{ g.ek(C3(.2,.38,.1,26),0xb58512,0,3.1,0,{s:[.92,1,1.12],r:[-.12,0,0]}); g.ek(K3(.24,20,12,0,7,0,1.5),0xb58512,0,3.1,.02); g.ek(new THREE.TorusGeometry(.2,.07,10,24),0x8f680c,0,2.5,.02,{r:[1.45,0,0]}); for(let i=0;i<3;i++) g.ek(C3(.026,.026,.03,10),0x14100c,0,2.1-i*.3,.25-.01*i,{r:[1.57,0,0]}); }},
  {ad:"Postacı",renk:0x6d2a16,pant:0x2a211b,ten:0xa58e7b,t:2,ekle:g=>{ g.ek(K3(.25,20,12,0,7,0,1.6),0x3a1a10,0,3.08,.03,{s:[1,.55,1.1]}); g.ek(C3(.17,.17,.02,20),0x3a1a10,0,3.09,.22); g.ek(new THREE.BoxGeometry(.2,.46,.5),0x4e3620,-.46,1.42,0); g.ek(new THREE.BoxGeometry(.205,.2,.52),0x3c2817,-.46,1.58,0); g.ek(new THREE.CapsuleGeometry(.022,1.15,4,8),0x3c2817,-.05,2.02,.27,{r:[0,0,-.72]}); }},
  {ad:"Çaycı",renk:0x24402f,pant:0x16130f,ten:0x84684f,t:1,ekle:g=>{ g.ek(new THREE.TorusGeometry(.2,.06,10,24),0x9b958a,0,3.1,.03,{r:[1.35,0,0]}); g.ek(K3(.215,18,10,0,7,0,1.5),0x9b958a,0,3.09,.02,{s:[1,.7,1]}); g.ek(new THREE.BoxGeometry(.48,.62,.02),0x7d1f17,0,1.2,.285,{r:[-.1,0,0]}); for(const sx of [-1,1]) g.ek(new THREE.CapsuleGeometry(.02,.09,4,8),0x15110e,sx*.055,2.81,.31,{r:[0,0,sx*1.2]}); }},
  {ad:"Terzi",renk:0x5a2350,pant:0x1a1420,ten:0xa38b79,t:2,ekle:g=>{ const s=K3(.285,28,18); g.ek(s,0x86356f,0,2.97,-.005,{s:[.86,1.1,.92]}); g.ek(K3(.2,16,12),0x86356f,0,2.6,-.06,{s:[1.15,.9,1]}); for(const sx of [-1,1]) g.ek(new THREE.CapsuleGeometry(.018,.75,4,8),0xc9a84a,sx*.13,2.1,.27); }},
].map(k=>({...k,beden:kisiKur(k.renk,k.pant,k.ten,k.t,k.ekle)}));
const kGoz=new THREE.MeshStandardMaterial({color:0x0c0a09,roughness:.15,defines:{STANDARD:"",CANLI:""}});

// Başkalarının feneri: uzaktan görünen huni ve mercek parıltısı. En yakındakine ayrıca gerçek ışık verilir.
const spot2=new THREE.SpotLight(0xffe6c4,0,60,.6,.6,1.2); scene.add(spot2,spot2.target);
const HUNI=new THREE.ConeGeometry(3.4,15,28,1,true).translate(0,-7.5,0).rotateX(-Math.PI/2), HUNI_M=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{},vertexShader:"varying float k; varying vec3 n,v; void main(){ k=position.z/15.; n=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.); v=normalize(-q.xyz); gl_Position=projectionMatrix*q; }",fragmentShader:"varying float k; varying vec3 n,v; void main(){ float e=pow(abs(dot(normalize(n),normalize(v))),2.2); gl_FragColor=vec4(vec3(1.,.9,.74)*e*pow(1.-k,2.)*.2,1.); }"});
const mercek=()=>{ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:HALE,color:0xfff0d0,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})); s.scale.setScalar(1.1); return s; };

function kisiYap(kar){                                          // bir mahallelinin görüntüsü
  const K=KARAKTER[kar]||KARAKTER[0], g=new THREE.Group(), inner=new THREE.Group(); inner.scale.setScalar(1.14); g.add(inner); g.scale.setScalar(IB); scene.add(g);
  const u=kisiGiydir(inner,K.t,INSAN,kGoz,K.beden), fen=new THREE.Group(); fen.position.set(.42,2.55,.5); const h=new THREE.Mesh(HUNI,HUNI_M), m=mercek(); h.scale.setScalar(1/IB); m.scale.setScalar(1.1/IB*.6); m.position.z=.25; fen.add(h,m); g.add(fen); h.frustumCulled=false;
  return {g,inner,fen,huni:h,...u,t:Math.random()*5};
}
function yazi(text){ const s=label(text,0xd8d0be,.62,4.25); s.material.depthTest=false; s.material.fog=false; s.renderOrder=6; return s; }

// ---------- Kafes: yakalanan mahalleli buraya kapatılır ----------
const DEMIR_K=new THREE.MeshStandardMaterial({color:0x2b2724,roughness:.55,metalness:.7,defines:{STANDARD:"",CANLI:""}}), PAS=new THREE.MeshStandardMaterial({color:0x3f2418,roughness:.9,defines:{STANDARD:"",CANLI:""}});
function kafesYap(x,z,a){
  const g=new THREE.Group(); g.position.set(x,walkY(x,z),z); g.rotation.y=a; g.scale.setScalar(.5); const l=[], A=(geo,px,py,pz)=>{ geo.translate(px,py,pz); geo.deleteAttribute("uv"); l.push(geo.index?geo.toNonIndexed():geo); };
  for(let i=0;i<16;i++){ const b=i*Math.PI/8; A(C3(.045,.045,4.2,7),Math.cos(b)*1.5,2.2,Math.sin(b)*1.5); }
  for(const y of [.12,2.2,4.25]) A(new THREE.TorusGeometry(1.5,.075,8,32).rotateX(Math.PI/2),0,y,0);
  for(let i=0;i<8;i++){ const b=i*Math.PI/4; A(new THREE.CapsuleGeometry(.04,1.35,3,6).rotateZ(Math.PI/2-.62).rotateY(-b),Math.cos(b)*.76,4.75,Math.sin(b)*.76); }
  g.add(new THREE.Mesh(mergeGeometries(l),DEMIR_K)); const t=new THREE.Mesh(C3(1.55,1.65,.14,28),PAS); t.position.y=.07; g.add(t);
  const alev=new THREE.Mesh(K3(.05,10,8),ALEV); alev.scale.y=2; alev.position.set(0,4.5,0); g.add(alev); g.traverse(o=>{ if(o.isMesh&&o!==alev){ o.castShadow=o.receiveShadow=true; } }); scene.add(g);
  return {x,z,a,g,alev,kim:null,ac:0};
}
