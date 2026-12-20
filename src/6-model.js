const kGlow=new THREE.MeshBasicMaterial({color:new THREE.Color(1.5,.02,.01),fog:false,toneMapped:false}), kWhite=new THREE.MeshBasicMaterial({color:0xdfe8ff,toneMapped:false});
const FENER=900, spot=new THREE.SpotLight(0xffe6c4,0,75,.66,.55,1.15); spot.visible=false; scene.add(spot,spot.target);
const dolunay=new THREE.PointLight(0x9fb0d0,2,11,1.2); dolunay.visible=false; scene.add(dolunay);
const agaGoz=new THREE.Group(); agaGoz.visible=false;
const cene=new THREE.Group(); cene.visible=false;
function solgunlas(){                                            // ışıksız malzemeler (tabela, vitrin) gece kararır, birkaçı yanık kalır; her malzeme bir kez
  scene.traverse(o=>{ const m=o.material; if(m&&m.isMeshBasicMaterial&&m.fog&&!m.userData.sol&&m!==kGlow&&m!==kWhite&&m!==ALEV){ m.userData.sol=true; m.color.multiplyScalar(Math.random()<.05?.5:.035); } });
}
const KAVANOZ=[0xf2b03a,0x86b832,0xf0d49a,0xd07a30,0xd8341f];
const MALZEME=[                                                  // patates, turşu, lavaş, tavuk, sos
  (add,S)=>{ const t=S(0xffc83d); for(let i=0;i<11;i++){ const a=i*2.4, r=.07+.15*(i%3)/2; const m=add(new RoundedBoxGeometry(.1,.85+(i%4)*.1,.1,1,.02),t,Math.cos(a)*r,1.45,Math.sin(a)*r); m.rotation.set(Math.sin(a)*.22,a,-Math.cos(a)*.22); } add(new THREE.CylinderGeometry(.36,.25,.6,18),S(0xc8321f),0,1.1,0); },
  (add,S)=>{ for(let i=0;i<3;i++){ const m=add(new THREE.CapsuleGeometry(.14,.62,6,14),S(i%2?0x7fa52e:0x92b83a),(i-1)*.3,1.35+(i%2)*.12,0); m.rotation.z=(i-1)*-.25; for(let k=0;k<7;k++) add(new THREE.SphereGeometry(.028,6,5),S(0xcfe08a),Math.cos(k*2.4)*.14,(k-3)*.1,Math.sin(k*2.4)*.14,m); } },
  (add,S)=>{ for(let i=0;i<3;i++) add(new THREE.CylinderGeometry(.62-i*.03,.62-i*.03,.05,26),S(i%2?0xe6c88c:0xf3deb0),i*.03,1.2+i*.06,0); for(let i=0;i<12;i++) add(new THREE.SphereGeometry(.07,8,6),S(0xa8672e),Math.cos(i*2.4)*.16*Math.sqrt(i),1.345,Math.sin(i*2.4)*.16*Math.sqrt(i)).scale.y=.15; },
  (add,S)=>{ const t=S(0xc8702c); add(new THREE.SphereGeometry(.36,18,14),t,0,1.6,0).scale.set(1,1.2,.9); add(new THREE.ConeGeometry(.27,.55,16),t,0,1.15,0).rotation.x=Math.PI; add(new THREE.CylinderGeometry(.07,.07,.4,10),S(0xf3e9d8),0,.85,0); for(const x of [-.08,.08]) add(new THREE.SphereGeometry(.1,10,8),S(0xf3e9d8),x,.66,0); },
  (add,S)=>{ add(new THREE.CylinderGeometry(.3,.3,.72,22),S(0x8e1c10),0,.98,0); add(new THREE.CylinderGeometry(.22,.3,.1,22),S(0x8e1c10),0,1.39,0); add(new THREE.CylinderGeometry(.25,.25,.12,22),S(0x6b6a66),0,1.49,0); }];
const SANDIK=new THREE.MeshStandardMaterial({color:0x5a4330,roughness:.9}), SANDIK_IC=new THREE.MeshStandardMaterial({color:0x120d09,roughness:1}), MUM=new THREE.MeshStandardMaterial({color:0xcfc3a0,roughness:.5,emissive:0x5a3a12}), ALEV=new THREE.MeshBasicMaterial({color:new THREE.Color(9,4.2,1.1),fog:false});
const HUZME=canvasTex(128,256,(g,W,H)=>{ const im=g.createImageData(W,H); for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const u=(x/W-.5)*2, v=1-y/H, w=.2+.5*v, p=Math.exp(-((u/w)**2)*3)*.55+Math.exp(-((u/(w*.3))**2)*3)*.45, k=p*Math.pow(1-v,1.15)*Math.min(1,v*30)*(1-u*u), i=(y*W+x)*4; im.data[i]=im.data[i+1]=im.data[i+2]=255*k; im.data[i+3]=255; } g.putImageData(im,0,0); });
const HALE=canvasTex(128,128,(g,W)=>{ const r=g.createRadialGradient(64,64,0,64,64,64); r.addColorStop(0,"#fff"); r.addColorStop(.35,"#777"); r.addColorStop(1,"#000"); g.fillStyle=r; g.fillRect(0,0,W,W); });
const isikMat=(map,o)=>new THREE.MeshBasicMaterial({map,color:0xf4f1e6,transparent:true,opacity:o,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false,fog:false}), mumIsik=new THREE.PointLight(0xfff0d2,40,11,1.5); mumIsik.visible=false; scene.add(mumIsik);
const ISIK_UZAK=22;                                              // ışık bu mesafede belirmeye başlar, 12 m'de tamdır; sokaktan sokağa görünmez
function kavanoz(k,x,z){
  const g=new THREE.Group(); g.position.set(x,walkY(x,z),z); scene.add(g); const c=KAVANOZ[k], on=new THREE.Group(); g.add(on); on.scale.setScalar(.8); on.position.set(-.08,.12,0); on.rotation.y=Math.random()*7;
  for(let i=0;i<3;i++) mesh(new THREE.BoxGeometry(1.1,.15,.74),SANDIK,0,.09+i*.19,0,g); mesh(new THREE.BoxGeometry(1.02,.5,.66),SANDIK_IC,0,.28,0,g); mesh(new THREE.CylinderGeometry(.05,.06,.2,12),MUM,.44,.65,.22,g); const alev=mesh(new THREE.SphereGeometry(.035,10,8),ALEV,.44,.8,.22,g); alev.scale.y=2; alev.castShadow=false;
  MALZEME[k]((geo,mat,x,y,z,p=on)=>mesh(geo,mat,x,y,z,p),col=>new THREE.MeshStandardMaterial({color:new THREE.Color(col).multiplyScalar(.6),emissive:col,emissiveIntensity:.14,roughness:.5}));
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
// Gecenin Ağa'sı: kaftanı kararmış, yüzü erimiş mum gibi
const geceAga=(()=>{
  const inner=new THREE.Group(); inner.scale.setScalar(1.9); golem.g.add(inner); const TEN=0xb79a52, KF=0x141c1b;
  const b=beden(); b.ek(kumas([[.92,.04],[.8,.5],[.62,1.2],[.56,1.75],[.7,2.2],[.72,2.45],[.5,2.68],[.2,2.82]],KF,9,.13),0,0,0,0,{s:[1,1,.74]}); b.ek(kumas([[.6,1.3],[.585,1.46],[.6,1.62]],0x3a1512,12,.05),0,0,0,0,{s:[1.02,1,.76]});
  for(let i=0;i<3;i++){ const t=new THREE.TorusGeometry(.36-i*.045,.115,14,40), p=t.attributes.position; for(let j=0;j<p.count;j++){ const a=Math.atan2(p.getY(j),p.getX(j)), f=1+.07*Math.sin(a*6+i*2)+.04*Math.sin(a*17); p.setXYZ(j,p.getX(j)*f,p.getY(j)*f,p.getZ(j)*(1+.2*Math.sin(a*9+i))); } t.computeVertexNormals(); b.ek(t,0x6d6450,0,3.66+i*.15,-.04,{r:[Math.PI/2+(i%2?.16:-.12),0,.05]}); }
  b.ek(new THREE.SphereGeometry(.27,20,14),0x2a0f0d,0,4.02,-.04,{s:[1,.8,1]}); mesh(b.bitir(),INSAN,0,0,0,inner);
  const y=beden(); y.ek(new THREE.CylinderGeometry(.16,.25,.44,18),TEN,0,2.8,-.08); mesh(y.bitir(),YAG,0,0,0,inner);
  const yuz=new THREE.Group(); inner.add(yuz); { const q=beden(); q.ek(yuzYont(TEN,0,1.5),0,0,3.22,.06,{s:[.5,.5,.5]}); for(let i=0;i<9;i++) q.ek(new THREE.CapsuleGeometry(.02,.1+.05*(i%4),4,8),TEN,(i-4)*.055,2.72-.04*(i%3),.3-.018*(i-4)**2); mesh(q.bitir(),YAG,0,0,0,yuz); }
  const kolY=sx=>{ const p=new THREE.Group(); p.position.set(sx*.74,2.42,0); inner.add(p); const k=beden(), e=beden(); k.ek(new THREE.SphereGeometry(.24,18,14),KF,0,-.03,0,{s:[1,.9,.95]}); k.ek(kumas([[.3,-1.15],[.22,-.8],[.17,-.4],[.2,0]],KF,6,.14),0,0,0,0); mesh(k.bitir(),INSAN,0,0,0,p);
    e.ek(new THREE.CylinderGeometry(.07,.055,.5,12),TEN,0,-1.2,0); elYap(e,TEN,-1.5,2.3,1.5); mesh(e.bitir(),YAG,0,0,0,p); return p; };
  const aL=kolY(-1), aR=kolY(1); { const bic=new THREE.Group(); bic.position.set(0,-1.55,.1); bic.rotation.x=1.25; aR.add(bic); mesh(new THREE.CylinderGeometry(.035,.04,.34,10),INSAN.clone(),0,0,0,bic).material.color.set(0x1b110b); const c=mesh(new THREE.BoxGeometry(.012,1.25,.11),new THREE.MeshStandardMaterial({color:0x8d9396,roughness:.3,metalness:.85,defines:{STANDARD:"",CANLI:""}}),0,-.78,0,bic); bic.children[0].material.vertexColors=false; c.castShadow=true; }
  const bacak=sx=>{ const p=new THREE.Group(); p.position.set(sx*.26,1.1,0); inner.add(p); const k=beden(); k.ek(new THREE.CylinderGeometry(.16,.12,1,12),0x0d0c0b,0,-.5,0); k.ek(new THREE.SphereGeometry(.16,14,10),0x0d0b09,0,-1.03,.16,{s:[.9,.5,1.8]}); mesh(k.bitir(),INSAN,0,0,0,p); return p; };
  return {inner,lL:bacak(-1),lR:bacak(1),aL,aR,yuz};
})();
const GOZ=new THREE.MeshStandardMaterial({color:0x1a0a08,roughness:.08,defines:{STANDARD:"",CANLI:""}}); agaGoz.clear(); cene.clear(); geceAga.inner.add(agaGoz,cene); cene.position.set(0,3.22,.3);
for(const sx of [-1,1]) { mesh(new THREE.SphereGeometry(.05,18,14),GOZ,sx*.122,3.287,.365,agaGoz).castShadow=false; mesh(new THREE.SphereGeometry(.02,12,10),kGlow,sx*.12,3.285,.405,agaGoz).castShadow=false; }
{ const q=beden(); q.ek(yuzYont(0xb79a52,1,1.6),0,0,0,0,{s:[.5,.5,.5]}); for(const sx of [-1,1]) q.ek(new THREE.SphereGeometry(.1,16,12),0xa48a48,sx*.37,0,0,{s:[.35,1.25,.7]}); const dis=beden();
  for(let i=0;i<11;i++){ const u=(i-5)/5; for(const ust of [1,0]) dis.ek(new THREE.ConeGeometry(.0115+.004*(i%2),.05+.022*(i*7%4),8),i%3?0x9c8656:0x6f5a36,u*.1,ust?-.125-.035*u*u-.03:-.6+.05*u*u,(ust?.385:.245)-.07*u*u,{r:[ust?Math.PI+.1:-.2,0,u*.18+.16*Math.sin(i*5)]}); }
  mesh(q.bitir(),YAG,0,0,0,cene); mesh(dis.bitir(),YAG,0,0,0,cene); cene.traverse(o=>o.castShadow=false); }
Object.assign(golem,{inner:geceAga.inner,lL:geceAga.lL,lR:geceAga.lR,aL:geceAga.aL,aR:geceAga.aR});
// Fenerin gerçek ışık izi: parlak çekirdek, halka, kirli cam
spot.map=canvasTex(256,256,(g,W)=>{ g.fillStyle="#000"; g.fillRect(0,0,W,W); const r=g.createRadialGradient(128,128,0,128,128,126); for(const [a,c] of [[0,"#fff"],[.2,"#f3ead6"],[.42,"#8d8778"],[.56,"#a59d8b"],[.66,"#5d584e"],[.85,"#27241f"],[1,"#000"]]) r.addColorStop(a,c); g.fillStyle=r; g.fillRect(0,0,W,W); for(let i=0;i<26;i++){ g.fillStyle=`rgba(0,0,0,${Math.random()*.13})`; g.beginPath(); g.arc(rnd(40,216),rnd(40,216),rnd(3,20),0,7); g.fill(); } });
spot.shadow.mapSize.setScalar(TOUCH?512:1024); Object.assign(spot.shadow.camera,{near:.4,far:60}); spot.shadow.bias=-.0006; spot.shadow.normalBias=.04;
// Film kamerası: gren, solgun renk, ışık taşması, kenar kararması. Yalnız gecede çalışır.
const film=(()=>{ const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:TOUCH?2:4,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}), sc=new THREE.Scene(), cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1), boy=new THREE.Vector2();
  const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:rt.texture},z:{value:0},g:{value:0},doy:{value:.5}},vertexShader:"varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:`
    uniform sampler2D t; uniform float z,g,doy; varying vec2 u;
    float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    vec3 isi(vec2 p,float l,float r){ vec3 a=vec3(0.); for(int i=0;i<8;i++){ float k=float(i)*.7854; a+=textureLod(t,p+vec2(cos(k),sin(k)*1.6)*r,l).rgb; } return clamp(a*.125-.12,0.,3.); }
    void main(){ vec2 c=u-.5; float d=dot(c,c); vec2 p=u+c*d*-.06, ca=c*d*(.012+.03*g);
      vec3 o=min(vec3(texture2D(t,p+ca).r,texture2D(t,p).g,texture2D(t,p-ca).b),vec3(14.)); o+=isi(p,3.,.007)*.22+isi(p,5.,.03)*.3;
      float l=dot(o,vec3(.3,.59,.11)); o=mix(vec3(l),o,doy); o*=mix(vec3(.8,.95,1.),vec3(1.04,1.,.92),smoothstep(.0,.35,l)); o*=1.-smoothstep(.12,.62,d)*.85;
      gl_FragColor=vec4(o*1.25,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      vec2 f=floor(gl_FragCoord.xy/1.5); float n=h(f+fract(z*7.13)*289.)+h(f*.5+fract(z*3.7)*173.)-1.; gl_FragColor.rgb+=n*(.045+.035*g)*(1.-.5*l); }`});
  const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m); q.frustumCulled=false; sc.add(q);
  return ()=>{ renderer.getDrawingBufferSize(boy); if(rt.width!==boy.x||rt.height!==boy.y) rt.setSize(boy.x,boy.y);
    const U=m.uniforms; U.z.value=Math.floor(performance.now()/42)%997*.37; U.g.value=state.yakala>0?1:state.gerilim||0; U.doy.value=state.kacis||state.yakala>0?.8:.5; renderer.setRenderTarget(rt); renderer.render(scene,camera); renderer.setRenderTarget(null); renderer.render(sc,cam); };
})();
const URK=["gozcu","kosan","fener","kedi","kepenk","adimlar"], urk={t:9,tip:"",son:"",u:0,sonuk:0,x:0,z:0,dx:0,dz:0,n:0,px:0,pz:0};
function urkBitir(){ urk.tip=""; urk.sonuk=0; golge.visible=kedi.visible=false; golge.scale.setScalar(1); }
function urkYer(on,yan){                                         // kameranın baktığı yere göre, önü açık bir nokta
  const P=player.position, fx=-Math.sin(camYaw), fz=-Math.cos(camYaw), x=P.x+fx*on-fz*yan, z=P.z+fz*on+fx*yan; return Math.abs(x)<ARENA&&Math.abs(z)<ARENA&&!blocked(x,z,.5)&&clearLine(P.x,P.z,x,z,.2,1)?[x,z]:null;
}
function urkBasla(tip){
  const P=player.position; let y=null; urk.u=0; urk.n=0; urk.tip="";
  if(tip==="gozcu"){ for(const [a,b] of [[12,3],[12,4.5],[11,-5],[10,2.5],[13,1.5]]) if(y=urkYer(a,b)) break; if(!y) return false; golge.position.set(y[0],0,y[1]); golge.visible=true; ses("fisilti",y[0],y[1]); }
  else if(tip==="kosan"||tip==="kedi"){ const yon=Math.random()<.5?1:-1, u=tip==="kedi"?5.5:9.5; y=urkYer(u,yon*(tip==="kedi"?6:8)); const b=urkYer(u,-yon*(tip==="kedi"?6:8)); if(!y||!b||!clearLine(y[0],y[1],b[0],b[1],.2,1)) return false;
    const d=Math.hypot(b[0]-y[0],b[1]-y[1]); urk.dx=(b[0]-y[0])/d; urk.dz=(b[1]-y[1])/d; urk.son_u=d/(tip==="kedi"?13:17); const g=tip==="kedi"?kedi:golge; g.position.set(y[0],0,y[1]); g.rotation.y=Math.atan2(urk.dx,urk.dz); g.visible=true; ses(tip==="kedi"?"kedi":"irkil",y[0],y[1]); }
  else if(tip==="fener"){ if(!state.fener||!urkYer(3.6,2.1)) return false; urk.sonuk=1.5; ses("tik"); }
  else if(tip==="kepenk"){ const a=Math.random()*7; ses("kepenk",P.x+Math.cos(a)*6,P.z+Math.sin(a)*6); shake=Math.max(shake,.12); }
  urk.tip=urk.son=tip; return true;
}
function updateUrk(dt,gd){
  const P=player.position, yuruyor=Math.hypot(P.x-urk.px,P.z-urk.pz)>dt*2; urk.px=P.x; urk.pz=P.z;
  if(foe()&&(golem.mode==="chase"||gd<16)){ if(urk.tip) urkBitir(); urk.t=Math.max(urk.t,6); return; }                                   // gerçek tehlike varken karışmaz
  if(!urk.tip){ if(yuruyor) urk.t-=dt; if(urk.t>0) return; const l=URK.filter(k=>k!==urk.son); for(let i=0;i<5;i++) if(urkBasla(l[Math.floor(Math.random()*l.length)])) break; urk.t=urk.tip?13+Math.random()*13:2; return; }
  urk.u+=dt; const u=urk.u, bak=g=>{ g.rotation.y=Math.atan2(P.x-g.position.x,P.z-g.position.z); };
  if(urk.tip==="gozcu"){ bak(golge); golge.rotation.z=Math.sin(u*1.3)*.05; const d=Math.hypot(golge.position.x-P.x,golge.position.z-P.z); if(d<6.5||u>4.5){ ses(d<6.5?"irkil":"fisilti",golge.position.x,golge.position.z); burst(golge.position.x,2,golge.position.z,0x15161c,16); urkBitir(); } }
  else if(urk.tip==="kosan"||urk.tip==="kedi"){ const g=urk.tip==="kedi"?kedi:golge, h=(urk.tip==="kedi"?13:17)*dt; g.position.x+=urk.dx*h; g.position.z+=urk.dz*h; g.position.y=Math.abs(Math.sin(u*(urk.tip==="kedi"?19:13)))*.18; if(urk.tip==="kosan"&&u>urk.n*.12){ urk.n++; ses("tikirti",g.position.x,g.position.z); } if(u>urk.son_u) urkBitir(); }
  else if(urk.tip==="fener"){                                     // fener söner, yandığında bir an önünde biri durur
    urk.sonuk=Math.max(0,1.5-u); if(u>=1.5&&!urk.n){ urk.n=1; const y=urkYer(3.6,2.1); if(!y||!state.fener){ urkBitir(); return; } golge.position.set(y[0],0,y[1]); golge.visible=true; spot.intensity=FENER; ses("irkil"); shake=.2; }
    if(urk.n){ bak(golge); golge.scale.setScalar(1+(u-1.5)*.35); if(u>2.15) urkBitir(); } }
  else if(urk.tip==="adimlar"){ if(yuruyor&&u>urk.n*.42){ urk.n++; ses("tikirti",P.x+Math.sin(camYaw)*(6-u),P.z+Math.cos(camYaw)*(6-u)); } if(u>4.2||!yuruyor&&u>.8){ ses("nefes",P.x+Math.sin(camYaw)*2,P.z+Math.cos(camYaw)*2); urkBitir(); } }                       // arkandaki adımlar, durunca durur
  else if(u>1) urkBitir();
}
const tunel={x:0,z:0,a:0,g:new THREE.Group(),halka:[]}, tunelIsik=new THREE.PointLight(0xfff0c8,0,46,1.1); tunelIsik.visible=false; tunelIsik.position.set(0,3,2.5);
tunel.g.visible=false; tunel.g.scale.setScalar(1.7); scene.add(tunel.g); scene.add(tunelIsik);
{ const isik=(c,o=1)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:THREE.DoubleSide,depthWrite:o===1,fog:false,toneMapped:false}), A=(geo,m,x,y,z)=>{ const q=mesh(geo,m,x,y,z,tunel.g); q.castShadow=false; return q; };
  const R0=[0x8a3d12,0xb8621c,0xe0902f,0xf7bd5c,0xffdf9c,0xfff3d0,0xffffff];                  // sığ ama içe doğru daralıp beyazlayan katmanlar: duvara dayansa da derin görünür
  for(let i=0;i<7;i++){ const r=2.9-i*.36; A(new THREE.CircleGeometry(r,40,0,Math.PI),isik(R0[i]),0,.1,-.5+i*.05); tunel.halka.push(A(new THREE.TorusGeometry(r,i?.05:.17,10,40,Math.PI),isik(i%2?0xffe2a0:0xffffff),0,.1,-.46+i*.05)); }
  const yer=A(new THREE.PlaneGeometry(5,16),isik(0xffe9b8,.28),0,.2,5); yer.rotation.x=-Math.PI/2; for(let i=0;i<5;i++){ const h=A(new THREE.PlaneGeometry(.5+i*.16,15),isik(0xfff4d6,.12),(i-2)*1.1,3,4.5); h.rotation.set(-Math.PI/2+.28,0,(i-2)*.09); } }
