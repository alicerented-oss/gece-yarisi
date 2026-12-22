const kGlow=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,.02,.01),fog:false,toneMapped:false}), kWhite=new THREE.MeshBasicMaterial({color:0xdfe8ff,toneMapped:false});
const FENER=900, spot=new THREE.SpotLight(0xffe6c4,0,75,.66,.55,1.15); spot.visible=false; scene.add(spot,spot.target);
const dolunay=new THREE.PointLight(0x9fb0d0,2,11,1.2); dolunay.visible=false; scene.add(dolunay);
const agaGoz=new THREE.Group(); agaGoz.visible=false;
const cene=new THREE.Group(); cene.visible=false;
function solgunlas(){                                            // ışıksız malzemeler (tabela, vitrin) gece kararır, birkaçı yanık kalır; her malzeme bir kez
  scene.traverse(o=>{ const m=o.material; if(m&&m.isMeshBasicMaterial&&m.fog&&!m.userData.sol&&m!==kGlow&&m!==kWhite&&m!==ALEV){ m.userData.sol=true; m.color.multiplyScalar(Math.random()<.05?.5:.035); } });
}
const PARCA_AD=["Oyuncak ayı","Müzik kutusu","Durmuş saat","Kırık ayna","Paslı anahtar","Küçük ayakkabı","Eski fotoğraf","Gözlük","Gece lambası","Şemsiye","Tahta at","Açılmamış mektup","Çatlak fincan","Topaç","Düş kapanı"];
const PC=(...a)=>new THREE.CylinderGeometry(...a), PK=(...a)=>new THREE.SphereGeometry(...a), PB=(...a)=>new THREE.BoxGeometry(...a), PT=(...a)=>new THREE.TorusGeometry(...a);
const MALZEME=[                                                  // düş parçaları; sıra PARCA_AD ile aynı
  (A,S)=>{ const t=S(0x8a5a34), k=S(0x1a120c); A(PK(.3,16,12),t,0,1.2,0); A(PK(.22,16,12),t,0,1.62,0); for(const s of [-1,1]){ A(PK(.08,10,8),t,s*.17,1.8,0); A(PK(.1,10,8),t,s*.3,1.3,.05); A(PK(.12,10,8),t,s*.18,.96,.14); } A(PK(.03,8,6),k,.08,1.66,.2); A(PK(.09,10,8),S(0xb58a5c),0,1.57,.17); },
  (A,S)=>{ const t=S(0x6b2a20); A(PB(.75,.32,.5),t,0,1.15,0); A(PB(.75,.06,.5),t,0,1.5,-.24).rotation.x=-1.1; A(PC(.03,.03,.3,6),S(0xd9c9a6),0,1.45,.02); A(new THREE.ConeGeometry(.13,.2,10),S(0xe7dcc8),0,1.52,.02); A(PK(.05,8,6),S(0xe7dcc8),0,1.66,.02); },
  (A,S)=>{ A(PC(.4,.4,.1,28).rotateX(Math.PI/2),S(0xb08d3e),0,1.35,0); A(PC(.34,.34,.02,28).rotateX(Math.PI/2),S(0xe9e0cb),0,1.35,.055); const k=S(0x15110c); A(PB(.03,.2,.02),k,.05,1.4,.075).rotation.z=-1.2; A(PB(.025,.27,.02),k,.1,1.3,.075).rotation.z=-2; A(PT(.09,.02,8,16),S(0xb08d3e),0,1.83,0); },
  (A,S)=>{ A(PT(.36,.05,8,24),S(0x8a7340),0,1.4,0).scale.y=1.35; const c=S(0xbfd2dc); for(const [x,y,r] of [[-.1,1.5,.3],[.12,1.3,.8],[-.05,1.12,1.6]]) A(new THREE.CircleGeometry(.2,3),c,x,y,0).rotation.z=r; },
  (A,S)=>{ const t=S(0x9a6a3a); A(PT(.16,.045,8,18),t,0,1.75,0); A(PC(.04,.04,.75,8),t,0,1.25,0); A(PB(.2,.07,.05),t,.1,.95,0); A(PB(.14,.07,.05),t,.08,1.08,0); },
  (A,S)=>{ const t=S(0x8e2f2a); for(const s of [-1,1]){ A(PK(.17,14,10),t,s*.2,1.1,.12).scale.set(.75,.6,1.3); A(PC(.11,.13,.2,12),t,s*.2,1.2,-.04); } },
  (A,S)=>{ A(PB(.75,.95,.04),S(0xd8cdb4),0,1.4,0); A(PB(.6,.68,.02),S(0x2c2722),0,1.46,.025); A(PK(.11,10,8),S(0x9c9282),0,1.56,.04).scale.z=.15; A(PK(.19,10,8),S(0x9c9282),0,1.26,.035).scale.z=.1; },
  (A,S)=>{ const t=S(0x8d7a4a); for(const s of [-1,1]){ A(PT(.17,.025,8,20),t,s*.21,1.4,0); A(PB(.02,.02,.5),t,s*.38,1.43,-.25); } A(PB(.08,.02,.02),t,0,1.42,0); },
  (A,S)=>{ A(PC(.2,.24,.12,16),S(0x3d4a5c),0,.95,0); A(PC(.04,.04,.4,8),S(0x3d4a5c),0,1.2,0); A(PC(.16,.34,.4,18,1,true),S(0xffd89a),0,1.55,0); },
  (A,S)=>{ const t=S(0x23262c); A(new THREE.ConeGeometry(.6,.32,8,1,true),t,0,1.75,0); A(PC(.02,.02,1,6),t,0,1.3,0); A(PT(.09,.022,6,12,Math.PI),t,.09,.8,0).rotation.z=Math.PI; },
  (A,S)=>{ const t=S(0xa5713d); A(PB(.65,.26,.2),t,0,1.3,0); A(PB(.18,.4,.16),t,.32,1.55,0).rotation.z=-.5; A(PB(.28,.14,.14),t,.48,1.74,0); for(const x of [-.24,.24]) for(const s of [-1,1]) A(PB(.07,.4,.06),t,x,1.02,s*.09); for(const s of [-1,1]) A(PT(.6,.03,6,20,1.6),S(0x8e2f2a),0,1.42,s*.12).rotation.z=-2.37; },
  (A,S)=>{ A(PB(.85,.56,.04),S(0xe0d6bd),0,1.35,0); const k=S(0xa89c80); for(const s of [-1,1]) A(PB(.52,.015,.02),k,s*.2,1.47,.025).rotation.z=s*.55; A(PC(.08,.08,.03,14).rotateX(Math.PI/2),S(0x8e1c14),0,1.35,.03); },
  (A,S)=>{ const t=S(0xd9d3c4); A(PC(.28,.17,.36,18,1,true),t,0,1.3,0); A(PT(.12,.028,8,14),t,.3,1.32,0); A(PC(.4,.3,.05,20),t,0,1.06,0); A(PB(.012,.3,.02),S(0x1a1512),.05,1.3,.24).rotation.z=.4; },
  (A,S)=>{ A(new THREE.ConeGeometry(.32,.5,18).rotateX(Math.PI),S(0xa33a2c),0,1.2,0); A(PC(.32,.32,.12,18),S(0xd6b25a),0,1.5,0); A(PC(.04,.04,.25,8),S(0xa33a2c),0,1.68,0); },
  (A,S)=>{ const t=S(0x8a6a44), w=S(0xd8d0bc); A(PT(.36,.04,8,26),t,0,1.6,0); for(let i=0;i<6;i++) A(PC(.008,.008,.66,4),w,0,1.6,0).rotation.z=i*.52; for(const x of [-.2,0,.2]){ A(PC(.008,.008,.26,4),w,x,1.1,0); A(PK(.07,8,6),w,x,.88,0).scale.set(.6,1.7,.25); } }];
const SANDIK=new THREE.MeshStandardMaterial({color:0x5a4330,roughness:.9}), SANDIK_IC=new THREE.MeshStandardMaterial({color:0x120d09,roughness:1}), MUM=new THREE.MeshStandardMaterial({color:0xcfc3a0,roughness:.5,emissive:0x5a3a12}), ALEV=new THREE.MeshBasicMaterial({color:new THREE.Color(9,4.2,1.1),fog:false});
const HUZME=canvasTex(128,256,(g,W,H)=>{ const im=g.createImageData(W,H); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const u=(x/W-.5)*2, v=1-y/H, w=.2+.5*v, p=Math.exp(-((u/w)**2)*3)*.55+Math.exp(-((u/(w*.3))**2)*3)*.45, k=p*Math.pow(1-v,1.15)*Math.min(1,v*30)*(1-u*u), i=(y*W+x)*4; im.data[i]=im.data[i+1]=im.data[i+2]=255*k; im.data[i+3]=255; } g.putImageData(im,0,0); });
const HALE=canvasTex(128,128,(g,W)=>{ const r=g.createRadialGradient(64,64,0,64,64,64); r.addColorStop(0,"#fff"); r.addColorStop(.35,"#777"); r.addColorStop(1,"#000"); g.fillStyle=r; g.fillRect(0,0,W,W); });
const isikMat=(map,o)=>new THREE.MeshBasicMaterial({map,color:0xcdd8f2,transparent:true,opacity:o,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,fog:false}), mumIsik=new THREE.PointLight(0xfff0d2,40,11,1.5); mumIsik.visible=false; scene.add(mumIsik);
const ISIK_UZAK=22;                                              // ışık bu mesafede belirmeye başlar, 12 m'de tamdır; sokaktan sokağa görünmez
function kavanoz(k,x,z){
  const g=new THREE.Group(); g.position.set(x,walkY(x,z),z); scene.add(g); const c=0, on=new THREE.Group(); g.add(on); on.scale.setScalar(.8); on.position.set(-.08,.35,0); on.rotation.y=Math.random()*7;
  mesh(new THREE.BoxGeometry(1.15,.07,.78),SANDIK,0,.76,0,g); mesh(new THREE.BoxGeometry(1,.3,.66),SANDIK,0,.58,0,g); mesh(new THREE.BoxGeometry(.86,.2,.03),SANDIK_IC,0,.58,.34,g); for(const a of [-1,1]) for(const b of [-1,1]) mesh(new THREE.CylinderGeometry(.04,.03,.45,7),SANDIK,a*.46,.22,b*.28,g); mesh(new THREE.CylinderGeometry(.05,.06,.2,12),MUM,.44,.89,.22,g); const alev=mesh(new THREE.SphereGeometry(.035,10,8),ALEV,.44,1.04,.22,g); alev.scale.y=2; alev.castShadow=false;
  MALZEME[k]((geo,mat,x,y,z,p=on)=>mesh(geo,mat,x,y,z,p),col=>new THREE.MeshStandardMaterial({color:new THREE.Color(col).multiplyScalar(.6),emissive:col,emissiveIntensity:.22,roughness:.5}));
  const buhar=mesh(new THREE.PlaneGeometry(3.4,9),isikMat(HUZME,0),0,4.9,0,g), hale=mesh(new THREE.PlaneGeometry(6,6),isikMat(HALE,.5),0,.07,0,g); buhar.castShadow=hale.castShadow=false; hale.rotation.x=-Math.PI/2;
  return {k,x,z,g,on,buhar,hale,alev,ping:Math.random()*2,ac:0};
}
const golge=new THREE.Group(), kedi=new THREE.Group(); golge.visible=kedi.visible=false; kedi.scale.setScalar(1.6); scene.add(golge,kedi);
{ const k=new THREE.MeshStandardMaterial({color:0x07070a,roughness:.95}), A=(geo,m,x,y,z,p)=>{ const q=mesh(geo,m,x,y,z,p); q.castShadow=false; return q; };
  A(new THREE.CapsuleGeometry(.17,.5,4,10).rotateX(Math.PI/2),k,0,.42,0,kedi); A(new THREE.SphereGeometry(.17,12,10),k,0,.6,.45,kedi); A(new THREE.CapsuleGeometry(.04,.6,4,6),k,0,.75,-.5,kedi).rotation.x=-.5;
  for(const sx of [-1,1]){ A(new THREE.ConeGeometry(.06,.14,6),k,sx*.09,.78,.44,kedi); A(new THREE.SphereGeometry(.05,8,6),new THREE.MeshBasicMaterial({color:0xd8ff5a,toneMapped:false}),sx*.07,.63,.6,kedi); for(const z of [-.25,.25]) A(new THREE.CapsuleGeometry(.04,.25,4,6),k,sx*.1,.18,z,kedi); } }
// ---------- Gece bedenleri: insan oranlı, yontulmuş yüzler ----------
const INSAN=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,defines:{STANDARD:"",CANLI:""}}), YAG=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.34,defines:{STANDARD:"",CANLI:""}});
function boya(g,col,f){ const p=g.attributes.position, c=new Float32Array(p.count*3), k=new THREE.Color(col); for(let i=0;i<p.count;i++){ const m=f?f(p.getX(i),p.getY(i),p.getZ(i)):.82+.18*Math.sin(p.getX(i)*37+p.getY(i)*23+p.getZ(i)*41); c[i*3]=k.r*m; c[i*3+1]=k.g*m; c[i*3+2]=k.b*m; } g.setAttribute("color",new THREE.BufferAttribute(c,3)); g.deleteAttribute("uv"); return g; }
function beden(){                                                // parçaları tek geometride toplar
  const l=[], ek=(g,col,x=0,y=0,z=0,o={})=>{ if(!g.attributes.color) boya(g,col); if(o.s) g.scale(...o.s); if(o.r) g.rotateX(o.r[0]).rotateY(o.r[1]).rotateZ(o.r[2]); g.translate(x,y,z); l.push(g); };
  return {ek,bitir:()=>{ const g=mergeGeometries(l); g.dispose=()=>{}; return g; }};                                       // paylaşılan geometri: kişi silinince kalır
}
function yuzYont(col,ac=0,yas=.5){                              // küreden yüz: göz çukuru, burun, elmacık, çene; ac: çığlık
  const g=new THREE.SphereGeometry(1,yas>1?150:72,yas>1?120:56), kes=q=>{ q=Math.max(0,Math.min(1,(q-.3)/.35)); return q*q*(3-2*q); }, p=g.attributes.position, c=new Float32Array(p.count*3), k=new THREE.Color(col);
  for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), on=Math.max(0,Math.min(1,z*2.5)), ax=Math.abs(x), G=(cx,cy,sx,sy)=>on*Math.exp(-((((cx?ax:x)-cx)/sx)**2)-(((y-cy)/sy)**2));
    const goz=G(.33,.13,.17,.13), bur=G(0,-.1,.085,.2)+.7*G(.07,-.24,.07,.06), kas=G(.3,.34,.3,.09), elm=G(.46,-.12,.17,.12), yan=G(.44,-.42,.17,.22), agz=ac?kes(G(0,-.5,.3,.3)):G(0,-.46,.24,.03), dud=ac?0:G(0,-.46,.2,.1), kir=.5+.5*Math.sin(x*31+y*17)*Math.sin(y*43-x*9);
    let X=x*.74*(1-.34*Math.max(0,-y)**1.6), Y=y*1.06, Z=z*.88+.24*bur-.2*goz+.07*kas+.06*elm-.1*yan*yas-(ac?.62*ac:.035)*agz+.03*dud-.012*yas*kir*on-.05*yas*G(.29,-.27,.045,.17)+(yas>1?on*(.013*Math.sin(y*58+Math.sin(x*7)*1.5)*G(0,.52,.6,.2)+.02*Math.sin(x*23+Math.sin(y*8)*2.2)*Math.max(0,.25-y)-.03*G(.33,-.03,.2,.025)-.022*G(.33,-.09,.19,.02)+.011*Math.sin(x*61+y*13)*Math.sin(y*47)):0);
    if(ac&&y<-.3) Y-=ac*.42*Math.min(1,(-.3-y)/.45);
    p.setXYZ(i,X,Y,Z); const m=Math.max(.02,(1-.93*Math.min(1,goz*1.25))*(1-.985*Math.min(1,agz*(ac?1.15:.8)))*(1-.35*yan)*(.8+.2*kir)), dm=1-.25*dud; c[i*3]=k.r*m; c[i*3+1]=k.g*m*dm; c[i*3+2]=k.b*m*dm; }
  g.setAttribute("color",new THREE.BufferAttribute(c,3)); g.deleteAttribute("uv"); g.computeVertexNormals(); return g;
}
function kumas(pts,col,kat,der){ const g=new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),56), p=g.attributes.position, ust=pts[pts.length-1][1], alt=pts[0][1];
  for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), a=Math.atan2(z,x), q=1-(y-alt)/(ust-alt), f=1+(Math.sin(a*kat+Math.sin(y*2.3)*.8)*.5+Math.sin(a*(kat*2+1)+y*3)*.25)*der*(.25+q); p.setXYZ(i,x*f,y+(i<0?0:Math.sin(a*5)*.03*q),z*f); }
  g.computeVertexNormals(); return boya(g,col,(x,y,z)=>.62+.38*Math.abs(Math.sin(Math.atan2(z,x)*kat*.5+Math.sin(y*2.3)*.4))); }
function elYap(b,col,y,boy,kal,ten=col){ b.ek(new THREE.SphereGeometry(.075*kal,12,10),ten,0,y,.01,{s:[.8,1.25,.5]}); for(let i=0;i<4;i++) b.ek(new THREE.CapsuleGeometry(.016*kal,.15*boy,3,6),ten,(i-1.5)*.03*kal,y-.09*kal-.07*boy,.015+.012*i,{r:[-.18-.05*i,0,(i-1.5)*.07]}); b.ek(new THREE.CapsuleGeometry(.018*kal,.09*boy,3,6),ten,.07*kal,y-.05,.04,{r:[-.35,0,.5]}); }
const kisiKur=(palto,pant,ten,t,ekle)=>{
  const g=beden(), kol=beden(), bac=beden();
  g.ek(kumas([[.45,.62+.1*(t%2)],[.4,1.1],[.31,1.62],[.35,2.02],[.37,2.26],[.3,2.42],[.13,2.53],[.1,2.6]],palto,7+t,.1),0,0,0,0,{s:[1,1,.64]});
  g.ek(new THREE.CylinderGeometry(.085,.11,.3,14),ten,0,2.62,.03,{r:[.22,0,0]}); g.ek(yuzYont(ten,0,.5+t*.15),0,0,2.93,.09,{s:[.27,.27,.27],r:[.14,0,(t-1.5)*.07]});
  for(const sx of [-1,1]) g.ek(new THREE.SphereGeometry(.05,12,10),ten,sx*.2,2.92,.06,{s:[.4,1.2,.7]}); const sac=new THREE.SphereGeometry(.262,30,20,0,Math.PI*2,0,t===2?1.75:1.35), p=sac.attributes.position; for(let i=0;i<p.count;i++){ const f=1+.05*Math.sin(p.getX(i)*90+p.getZ(i)*70), uz=t===2&&p.getY(i)<.08&&p.getZ(i)<.12?-.42:0; p.setXYZ(i,p.getX(i)*.8*f,p.getY(i)*1.1*f+uz,p.getZ(i)*.97*f); } sac.computeVertexNormals(); g.ek(sac,0x15110e,0,2.955,.055,{r:[-.22,0,0]});
  kol.ek(new THREE.CapsuleGeometry(.085,.46,5,12),palto,0,-.28,0); kol.ek(new THREE.CylinderGeometry(.082,.07,.56,12),palto,0,-.78,.03,{r:[-.1,0,0]}); elYap(kol,ten,-1.13,1,1);
  bac.ek(new THREE.CylinderGeometry(.13,.085,1.12,12),pant,0,-.56,0); bac.ek(new THREE.SphereGeometry(.1,14,10),0x0c0b0a,0,-1.14,.08,{s:[.9,.55,1.75]});
  if(ekle) ekle(g);
  return {g:g.bitir(),kol:kol.bitir(),bac:bac.bitir()};
};
const kisiler=[[0x23262b,0x1b1a19,0x9a8f82],[0x2e2620,0x161514,0x8b7f70],[0x1f2a26,0x241c17,0xa1968a],[0x33302c,0x101012,0x857a70]].map(([a,b,c],t)=>kisiKur(a,b,c,t));
const gozG=new THREE.SphereGeometry(.02,8,6); gozG.dispose=()=>{};
function kisiGiydir(inner,t,mat=INSAN,goz=kWhite,k=kisiler[t]){                           // gövde ve dört uzuv; animateLimbs ile uyumlu
  const pv=(x,y,g)=>{ const q=new THREE.Group(); q.position.set(x,y,0); inner.add(q); mesh(g,mat,0,0,0,q); return q; }, torso=mesh(k.g,mat,0,0,0,inner);
  for(const sx of [-1,1]) mesh(gozG,goz,sx*.066,2.965,.278,inner).castShadow=false;
  return {torso,lL:pv(-.16,1.2,k.bac),lR:pv(.16,1.2,k.bac),aL:pv(-.39,2.32,k.kol),aR:pv(.39,2.32,k.kol)};
}
kisiGiydir(golge,0,new THREE.MeshStandardMaterial({color:0x050506,roughness:1,defines:{STANDARD:"",CANLI:""}})); golge.traverse(o=>o.castShadow=false); kedi.visible=false;
// Karabasan: çok uzun, yüzü silinmiş, kumaşı duman gibi dağılan bir gölge
const geceAga=(()=>{
  const inner=new THREE.Group(); inner.scale.setScalar(1.9); golem.g.add(inner); golem.g.scale.setScalar(AB); const TEN=0x35332f, KF=0x030304, b=beden();
  b.ek(kumas([[.62,.0],[.5,.5],[.36,1.15],[.27,1.75],[.3,2.15],[.36,2.5],[.22,2.72],[.1,2.84]],KF,11,.2),0,0,0,0,{s:[1,1,.72]}); for(let i=0;i<14;i++){ const a=i*.449, h=.35+.5*Math.abs(Math.sin(i*5.3)); b.ek(new THREE.ConeGeometry(.07,h,5).rotateX(Math.PI),KF,Math.cos(a)*.56,.1-h*.1,Math.sin(a)*.42,{r:[Math.sin(a)*.5,0,-Math.cos(a)*.5]}); }
  b.ek(kumas([[.27,2.72],[.35,2.95],[.36,3.25],[.3,3.55],[.12,3.74]],KF,9,.06),0,0,0,-.09,{s:[1,1,1.02]}); mesh(b.bitir(),INSAN,0,0,0,inner);                 // omuzdan başa çıkan örtü
  const yuz=new THREE.Group(); inner.add(yuz); { const q=beden(), g=new THREE.SphereGeometry(1,40,30), p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), on=Math.max(0,z); const c=on*(.13*Math.exp(-(((Math.abs(x)-.34)/.2)**2)-(((y-.16)/.17)**2))+.07*Math.exp(-((x/.3)**2)-(((y+.46)/.1)**2))-.05*Math.exp(-((x/.09)**2)-(((y+.1)/.22)**2))); p.setXYZ(i,x*(1-.22*Math.max(0,-y)),y*1.28,z*.8-c); } g.computeVertexNormals(); boya(g,TEN,(x,y,z)=>Math.max(.1,1-2.6*Math.max(0,.62-z)*(z>0?.5:1)-1.25*Math.exp(-(((Math.abs(x)-.34)/.21)**2)-(((y-.18)/.25)**2))-1.1*Math.exp(-((x/(.13+.05*Math.max(0,-y)))**2)-(((y+.62)/.3)**2))-.35*Math.exp(-(((Math.abs(x)-.5)/.14)**2)-(((y+.35)/.35)**2)))); q.ek(g,TEN,0,3.24,.12,{s:[.28,.28,.28]}); mesh(q.bitir(),YAG,0,0,0,yuz); }
  const kolY=sx=>{ const p=new THREE.Group(); p.position.set(sx*.36,2.5,0); inner.add(p); const k=beden(), e=beden(); k.ek(new THREE.SphereGeometry(.12,14,10),KF,0,-.02,0); k.ek(kumas([[.17,-1.25],[.1,-.85],[.075,-.4],[.1,0]],KF,6,.2),0,0,0,0); mesh(k.bitir(),INSAN,0,0,0,p);
    e.ek(new THREE.CylinderGeometry(.04,.032,.65,10),TEN,0,-1.45,0); for(let i=0;i<4;i++){ e.ek(new THREE.CapsuleGeometry(.014,.42,3,6),TEN,(i-1.5)*.035,-1.98,.03+.02*i,{r:[-.2,0,(i-1.5)*.1]}); e.ek(new THREE.ConeGeometry(.013,.2,5).rotateX(Math.PI),0x1a1715,(i-1.5)*.062,-2.28,.1+.02*i,{r:[-.25,0,(i-1.5)*.1]}); } e.ek(new THREE.SphereGeometry(.06,10,8),TEN,0,-1.76,.01,{s:[1,1.2,.5]}); mesh(e.bitir(),YAG,0,0,0,p); return p; };
  const aL=kolY(-1), aR=kolY(1), bacak=sx=>{ const p=new THREE.Group(); p.position.set(sx*.13,1,0); inner.add(p); const k=beden(); k.ek(new THREE.CylinderGeometry(.07,.045,.9,8),KF,0,-.5,0); mesh(k.bitir(),INSAN,0,0,0,p); return p; };
  return {inner,lL:bacak(-1),lR:bacak(1),aL,aR,yuz};
})();
const GOZ=new THREE.MeshStandardMaterial({color:0x1a0a08,roughness:.08,defines:{STANDARD:"",CANLI:""}}); agaGoz.clear(); cene.clear(); geceAga.inner.add(agaGoz,cene); cene.position.set(0,3.22,.3);
for(const sx of [-1,1]) mesh(new THREE.SphereGeometry(.014,10,8),kGlow,sx*.12,3.285,.33,agaGoz).castShadow=false;                        // yalnız yüzü açılınca görünen iki nokta
Object.assign(golem,{inner:geceAga.inner,lL:geceAga.lL,lR:geceAga.lR,aL:geceAga.aL,aR:geceAga.aR});
// Fenerin gerçek ışık izi: parlak çekirdek, halka, kirli cam
spot.map=canvasTex(256,256,(g,W)=>{ g.fillStyle="#000"; g.fillRect(0,0,W,W); const r=g.createRadialGradient(128,128,0,128,128,126); for(const [a,c] of [[0,"#fff"],[.2,"#f3ead6"],[.42,"#8d8778"],[.56,"#a59d8b"],[.66,"#5d584e"],[.85,"#27241f"],[1,"#000"]]) r.addColorStop(a,c); g.fillStyle=r; g.fillRect(0,0,W,W); for(let i=0;i<26;i++){ g.fillStyle=`rgba(0,0,0,${Math.random()*.13})`; g.beginPath(); g.arc(rnd(40,216),rnd(40,216),rnd(3,20),0,7); g.fill(); } });
spot.shadow.mapSize.setScalar(TOUCH?512:1024); Object.assign(spot.shadow.camera,{near:.4,far:60}); spot.shadow.bias=-.0006; spot.shadow.normalBias=.04;
// Film kamerası: gren, solgun renk, ışık taşması, kenar kararması. Yalnız gecede çalışır.
const film=(()=>{ const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:TOUCH?2:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}), sc=new THREE.Scene(), cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1), boy=new THREE.Vector2();
  const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:rt.texture},z:{value:0},g:{value:0},doy:{value:.5},del:{value:0},s:{value:0}},vertexShader:"varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:`
    uniform sampler2D t; uniform float z,g,doy,del,s; varying vec2 u;
    float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    vec3 isi(vec2 p,float l,float r){ vec3 a=vec3(0.); for(int i=0;i<8;i++){ float k=float(i)*.7854; a+=textureLod(t,p+vec2(cos(k),sin(k)*1.6)*r,l).rgb; } return clamp(a*.125-.12,0.,3.); }
    void main(){ vec2 c=u-.5; float d=dot(c,c); vec2 p=u+c*d*-.06; p+=del*(vec2(sin(p.y*9.+s*1.7)+.5*sin(p.y*23.-s*2.9),sin(p.x*8.-s*1.3))*.0075-c*.05*sin(s*1.1)*(.4+d)); vec2 ca=c*d*(.012+.03*g)+vec2(.006,0.)*del*sin(s*.9);
      vec3 o=min(vec3(texture2D(t,p+ca).r,texture2D(t,p).g,texture2D(t,p-ca).b),vec3(14.)); o+=isi(p,3.,.007)*.22+isi(p,5.,.03)*.3; if(del>.01) o=mix(o,min(texture2D(t,p+vec2(.026*sin(s*.8),.014*cos(s*1.1))*del).rgb,vec3(14.)),.4*del);       // çift görme
     
      float l=dot(o,vec3(.3,.59,.11)); o=mix(vec3(l),o,doy); o*=mix(vec3(.8,.95,1.),vec3(1.04,1.,.92),smoothstep(.0,.35,l)); o*=1.-smoothstep(.14,.66,d)*.8;
      gl_FragColor=vec4(o*1.25,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec2 f=floor(gl_FragCoord.xy/1.5); float n=h(f+fract(z*7.13)*289.)+h(f*.5+fract(z*3.7)*173.)-1.; gl_FragColor.rgb+=n*(.045+.035*g)*(1.-.5*l); }`});
  const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m); q.frustumCulled=false; sc.add(q);
  return ()=>{ renderer.getDrawingBufferSize(boy); if(rt.width!==boy.x||rt.height!==boy.y) rt.setSize(boy.x,boy.y);
    const U=m.uniforms; U.z.value=Math.floor(performance.now()/42)%997*.37; U.g.value=state.yakala>0?1:Math.max(state.gerilim||0,state.running&&rol!=="aga"?.75*(1-state.akil/100):0); U.del.value=state.delir||0; U.s.value=performance.now()/1000%1e3; U.doy.value=state.kacis||state.yakala>0?.8:.5; renderer.setRenderTarget(rt); renderer.render(scene,camera); if(YK.on){ const e=renderer.autoClear; renderer.autoClear=false; renderer.clearDepth(); renderer.render(YK.sc,YK.cam); renderer.autoClear=e; } renderer.setRenderTarget(null); renderer.render(sc,cam); };
})();
// Gökyüzü: ayı örten ağır bulutlar. Ufukta sis rengine karışır, damların silueti bununla seçilir
const gok=new THREE.Mesh(new THREE.SphereGeometry(300,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{sis:{value:scene.fog.color},t:{value:0}},vertexShader:"varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.); gl_Position=p.xyww; }",fragmentShader:`uniform vec3 sis; uniform float t; varying vec3 d;
  float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  float b(vec2 p){ float a=0.,k=.5; for(int i=0;i<5;i++){ a+=k*n(p); p=p*2.03+7.1; k*=.5; } return a; }
  void main(){ vec3 v=normalize(d); float y=max(v.y,.0); vec2 p=v.xz/(y+.22)*1.15+vec2(t*.006,0.); float c=b(p+b(p*1.7)*.7), a=max(0.,dot(v,normalize(vec3(.45,.5,-.62))));
    vec3 r=sis*(1.05+1.5*smoothstep(.35,.75,c)); r+=vec3(.42,.5,.6)*(pow(a,9.)*.16+pow(a,160.)*.9*smoothstep(.62,.38,c))*(.35+.9*smoothstep(.75,.35,c)); r*=mix(1.,.62,smoothstep(.45,.95,y)); gl_FragColor=vec4(mix(sis,r,smoothstep(.0,.2,v.y)),1.); }`})); gok.renderOrder=-10; gok.frustumCulled=false; scene.add(gok); gok.onBeforeRender=()=>{ gok.material.uniforms.t.value=performance.now()/1000%5e3; };
const URK=["gozcu","kosan","fener","kedi","kepenk","adimlar"], urk={t:9,tip:"",son:"",u:0,sonuk:0,x:0,z:0,dx:0,dz:0,n:0,px:0,pz:0};
function urkBitir(){ urk.tip=""; urk.sonuk=0; golge.visible=kedi.visible=false; golge.scale.setScalar(1); }
function urkYer(on,yan){                                         // kameranın baktığı yere göre, önü açık bir nokta
  const P=player.position, fx=-Math.sin(camYaw), fz=-Math.cos(camYaw), x=P.x+fx*on-fz*yan, z=P.z+fz*on+fx*yan; return Math.abs(x)<ARENA&&Math.abs(z)<ARENA&&!blocked(x,z,.5)&&clearLine(P.x,P.z,x,z,.2,1)?[x,z]:null;
}
function urkBasla(tip){
  const P=player.position; let y=null; urk.u=0; urk.n=0; urk.tip="";
  if(tip==="gozcu"){ for(const [a,b] of [[12,3],[12,4.5],[11,-5],[10,2.5],[13,1.5]]) if(y=urkYer(a,b)) break; if(!y) return false; golge.position.set(y[0],0,y[1]); golge.visible=true;  }
  else if(tip==="kosan"||tip==="kedi"){ const yon=Math.random()<.5?1:-1, u=tip==="kedi"?5.5:9.5; y=urkYer(u,yon*(tip==="kedi"?6:8)); const b=urkYer(u,-yon*(tip==="kedi"?6:8)); if(!y||!b||!clearLine(y[0],y[1],b[0],b[1],.2,1)) return false;
    const d=Math.hypot(b[0]-y[0],b[1]-y[1]); urk.dx=(b[0]-y[0])/d; urk.dz=(b[1]-y[1])/d; urk.son_u=d/(tip==="kedi"?13:17); const g=tip==="kedi"?kedi:golge; g.position.set(y[0],0,y[1]); g.rotation.y=Math.atan2(urk.dx,urk.dz); g.visible=true; ses(tip==="kedi"?"kedi":"irkil",y[0],y[1]); }
  else if(tip==="fener"){ if(!state.fener||!urkYer(3.6,2.1)) return false; urk.sonuk=1.5; ses("tik"); }
  else if(tip==="kepenk"){ const a=Math.random()*7; ses("kepenk",P.x+Math.cos(a)*6,P.z+Math.sin(a)*6); shake=Math.max(shake,.12); }
  urk.tip=urk.son=tip; return true;
}
function updateUrk(dt,gd){
  const P=player.position, yuruyor=Math.hypot(P.x-urk.px,P.z-urk.pz)>dt*2; urk.px=P.x; urk.pz=P.z;
  if(foe()&&(golem.mode==="chase"||gd<16)){ if(urk.tip) urkBitir(); urk.t=Math.max(urk.t,6); return; }                                   // gerçek tehlike varken karışmaz
  if(!urk.tip){ if(yuruyor) urk.t-=dt*(state.akil<50?2.2:1); if(urk.t>0) return; const l=URK.filter(k=>k!==urk.son); for(let i=0;i<5;i++) if(urkBasla(l[Math.floor(Math.random()*l.length)])) break; urk.t=urk.tip?13+Math.random()*13:2; return; }
  urk.u+=dt; const u=urk.u, bak=g=>{ g.rotation.y=Math.atan2(P.x-g.position.x,P.z-g.position.z); };
  if(urk.tip==="gozcu"){ bak(golge); golge.rotation.z=Math.sin(u*1.3)*.05; const d=Math.hypot(golge.position.x-P.x,golge.position.z-P.z); if(d<6.5||u>4.5){ ses(d<6.5?"irkil":"fisilti",golge.position.x,golge.position.z); burst(golge.position.x,2,golge.position.z,0x15161c,16); urkBitir(); } }
  else if(urk.tip==="kosan"||urk.tip==="kedi"){ const g=urk.tip==="kedi"?kedi:golge, h=(urk.tip==="kedi"?13:17)*dt; g.position.x+=urk.dx*h; g.position.z+=urk.dz*h; g.position.y=Math.abs(Math.sin(u*(urk.tip==="kedi"?19:13)))*.18; if(urk.tip==="kosan"&&u>urk.n*.12){ urk.n++; ses("tikirti",g.position.x,g.position.z); } if(u>urk.son_u) urkBitir(); }
  else if(urk.tip==="fener"){                                     // fener söner, yandığında bir an önünde biri durur
    urk.sonuk=Math.max(0,1.5-u); if(u>=1.5&&!urk.n){ urk.n=1; const y=urkYer(3.6,2.1); if(!y||!state.fener){ urkBitir(); return; } golge.position.set(y[0],0,y[1]); golge.visible=true; spot.intensity=FENER; ses("irkil"); shake=.2; }
    if(urk.n){ bak(golge); golge.scale.setScalar(1+(u-1.5)*.35); if(u>2.15) urkBitir(); } }
  else if(urk.tip==="adimlar"){ if(yuruyor&&u>urk.n*.42){ urk.n++; ses("tikirti",P.x+Math.sin(camYaw)*(6-u),P.z+Math.cos(camYaw)*(6-u)); } if(u>4.2||!yuruyor&&u>.8){  urkBitir(); } }                       // arkandaki adımlar, durunca durur
  else if(u>1) urkBitir();
}
