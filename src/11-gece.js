// ---------- Gece gücü, kavranma, ilaç, içecek, E işareti, kafese sürüklenme ----------
const KAFES_AN=1.9, _e=new THREE.Vector3(), CERCEVE_K=new THREE.EdgesGeometry(new THREE.BoxGeometry(1.6,3.9,1.5).translate(0,1.95,0));
let geceK=0, geceB=null, kavVardi=false;
function kavYaz(){ const aga=rol==="aga", M=state.kavM||12; tusYaz("kavraY",(TOUCH?"Ekrana art arda dokun":"Space'e art arda bas")+(aga?", kaçırma":", kurtul")); put("kavraBa",aga?"Kaçan":"Sen"); put("kavraKa",aga?"Sen":"Karabasan"); el("kavraB").firstElementChild.style.transform=`scaleX(${Math.min(1,(state.kavN||0)/M)})`; el("kavraK").firstElementChild.style.transform=`scaleX(${Math.min(1,(state.kavA||0)/M)})`; }
function silkin(){ if(rol!=="aga"||!(golem.stun>.15)||!state.running) return; bildir({t:"silkin"}); golem.stun=Math.max(.1,golem.stun-SILKIN); shake=Math.max(shake,.14); ses("tik"); }
function cirpin(){ if(!(state.kav>0)) return; bildir({t:"cirpin"}); if(rol==="aga") state.kavA=(state.kavA||0)+1; else state.kavN=(state.kavN||0)+1; kavYaz(); shake=Math.max(shake,.18); ses("tik"); }
function eYer(h){ const [t,i]=h, P=player.position;
  if(t===0||t===6){ const q=SEHIR.sakla[i]; return q&&[q.x,q.tur?3.9:2,q.z]; } if(t===1){ const q=items.find(q=>q.k===i); return q&&[q.x,2.6,q.z]; }
  if(t===2){ const q=jenler[i]; return q&&[q.x,2.8,q.z]; } if(t===3){ const q=kafesler[i]; return q&&[q.x,3.4,q.z]; }
  if(t===5){ const q=yerde.find(q=>q.id===i); return q&&[q.x,1.5,q.z]; }
  if(t===4){ let en=null, ed=9; V.forEach(v=>{ if(v.id!==ben&&v.k&&v.yara){ const p=v.k.g.position, d=p.distanceTo(P); if(d<ed){ ed=d; en=p; } } }); return en&&[en.x,3.6,en.z]; } return null; }
function eIsaret(){ const h=state.et, d=el("eIsaret"), y=h&&!cine.on&&!state.paused&&state.sak<0&&!(state.kav>0)&&state.yakala<=0?eYer(h):null;
  if(!y){ d.hidden=true; return; } _e.set(y[0],walkY(y[0],y[2])+y[1],y[2]).project(camera); if(_e.z>1||Math.abs(_e.x)>1.1||Math.abs(_e.y)>1.1){ d.hidden=true; return; }
  d.hidden=false; d.firstElementChild.hidden=TOUCH; d.lastElementChild.textContent=h[0]?(keys.KeyE?"…":h[2]):h[2]; d.style.transform=`translate(${(_e.x*.5+.5)*innerWidth}px,${(-_e.y*.5+.5)*innerHeight}px) translate(-50%,-100%)`; }
const _kirmizi=new THREE.Color(0xff6a50), _kizil=new THREE.Color(0x2a0404);
const PENCE_G=new THREE.PlaneGeometry(.1,2.1), penceler=[];
function pence(x,y,z,r,renk){                                     // üç pençe izi: havada bir anlık yırtık
  const g=new THREE.Group(); for(let i=-1;i<=1;i++){ const m=new THREE.Mesh(PENCE_G,new THREE.MeshBasicMaterial({color:renk,transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false,toneMapped:false})); m.position.set(i*.34,-i*.08,0); m.rotation.z=.6; g.add(m); }
  g.position.set(x,y,z); g.rotation.y=r; scene.add(g); penceler.push({g,t:0});
}
function penceGuncelle(dt){ for(let i=penceler.length-1;i>=0;i--){ const q=penceler[i]; q.t+=dt; const u=q.t/.5; q.g.children.forEach((m,j)=>{ m.scale.y=Math.min(1,Math.max(0,u*6-j*.5)); m.material.opacity=Math.max(0,1-u)*.95; }); if(u>=1){ scene.remove(q.g); q.g.children.forEach(m=>m.material.dispose()); penceler.splice(i,1); } } }
const yenile=id=>{ const e=el(id); e.classList.remove("on"); void e.offsetWidth; e.classList.add("on"); };
// ---------- Karabasan'ın el ışığı, mühür ve ışın ----------
const MUHUR_T=(()=>{ const c=document.createElement("canvas"); c.width=c.height=128; const g=c.getContext("2d"); g.translate(64,64); g.strokeStyle="#fff"; g.fillStyle="#fff"; g.lineWidth=3;
  g.beginPath(); g.arc(0,0,58,0,7); g.stroke(); g.lineWidth=1.6; g.beginPath(); g.arc(0,0,46,0,7); g.stroke(); g.beginPath(); for(let i=0;i<=7;i++){ const a=i*Math.PI*6/7-Math.PI/2; g[i?"lineTo":"moveTo"](Math.cos(a)*44,Math.sin(a)*44); } g.stroke();
  for(let i=0;i<14;i++){ g.save(); g.rotate(i*Math.PI/7); g.fillRect(-1.5,-57,3,8); g.beginPath(); g.arc(0,-51,2.2,0,7); g.fill(); g.restore(); } g.beginPath(); g.arc(0,0,9,0,7); g.fill();
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; })();
const muhurler=[], isinlar=[], ISIN_G=new THREE.CylinderGeometry(.07,.16,1,8,1,true).translate(0,.5,0).rotateX(Math.PI/2), elIsik=new THREE.PointLight(0xff3a20,0,12,1.6); scene.add(elIsik);
const agaYer=()=>rol==="aga"?player.position:golem.g.position, agaYon=()=>rol==="aga"?camYaw+Math.PI:agaHedef.r;       // Karabasan sensen kendi karakterin, değilse onun modeli
const elYer=()=>{ const g=agaYer(), r=agaYon(); return [g.x+Math.sin(r)*.75,g.y+1.5,g.z+Math.cos(r)*.75]; };
let elIsikT=0; const elIsigi=t=>{ elIsikT=Math.max(elIsikT,t); };
function muhur(a,b,bit){                                          // dönen kırmızı mühür: a'dan b'ye uçar, varınca bit()
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:MUHUR_T,color:0xff4a2a,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false})); m.scale.setScalar(2.4); m.position.set(...a); scene.add(m);
  const d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]); muhurler.push({m,a,b,t:0,T:Math.max(.2,d/30),bit}); ses("agavur",a[0],a[2]);
}
function isin(a,b,renk){ const m=new THREE.Mesh(ISIN_G,new THREE.MeshBasicMaterial({color:renk,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false})); m.position.set(...a); m.lookAt(...b); m.scale.set(1,1,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])); scene.add(m); isinlar.push({m,t:0}); }
function buyuGuncelle(dt){
  elIsikT=Math.max(0,elIsikT-dt); const e=elYer(); elIsik.position.set(...e); elIsik.intensity=elIsikT>0?60*Math.min(1,elIsikT*3):0;
  if(elIsikT>0&&Math.random()<dt*30) burst(e[0],e[1],e[2],0x6a0a08,2);
  for(let i=muhurler.length-1;i>=0;i--){ const q=muhurler[i]; q.t+=dt; const u=Math.min(1,q.t/q.T); q.m.position.set(q.a[0]+(q.b[0]-q.a[0])*u,q.a[1]+(q.b[1]-q.a[1])*u+Math.sin(u*Math.PI)*.6,q.a[2]+(q.b[2]-q.a[2])*u); q.m.material.rotation+=dt*9; q.m.scale.setScalar(2.4+u*1.6);
    if(Math.random()<dt*40) burst(q.m.position.x,q.m.position.y,q.m.position.z,0x5a0806,2);
    if(u>=1){ q.bit&&q.bit(); q.bit=null; q.m.material.opacity-=dt*5; q.m.scale.multiplyScalar(1+dt*6); if(q.m.material.opacity<=0){ scene.remove(q.m); q.m.material.dispose(); muhurler.splice(i,1); } } }
  for(let i=isinlar.length-1;i>=0;i--){ const q=isinlar[i]; q.t+=dt; q.m.material.opacity=Math.max(0,.9-q.t*3.6); q.m.scale.x=q.m.scale.y=1+q.t*4; if(q.t>.25){ scene.remove(q.m); q.m.material.dispose(); isinlar.splice(i,1); } }
  state.fovK=(state.fovK||0)*Math.exp(-dt*5); if(Math.abs(state.fovK)<.05) state.fovK=0;
}
function isabet(v,beni,aga){                                      // Karabasan vurdu: kurban sarsılır, kan, pençe izi
  const gp=agaYer(), p=v&&v.k?v.k.g.position:player.position, r=Math.atan2(p.x-gp.x,p.z-gp.z);
  pence(p.x,p.y+1,p.z,r,0xd01808); isin(elYer(),[p.x,p.y+1,p.z],0xff3a1c); halka(p.x,p.z,2.4,.7,0xd02818); if(aga) state.fovK=8; burst(p.x,1.6,p.z,0x6a0806,34); burst(p.x,1.2,p.z,0x220202,14); if(v) v.vurT=.4;
  if(beni){ yenile("pence"); shake=Math.max(shake,.8); try{ navigator.vibrate&&navigator.vibrate(160); }catch(_){} }
  else if(aga){ yenile("isabetX"); shake=Math.max(shake,.4); ses("tutma",p.x,p.z); }
}
// ---------- Karabasan yakalayınca onun gözünden: yaklaşan kamera, kaldırılan kurban, kara duman ----------
const AGA_AN=3.6, AGA_SIL=new THREE.MeshBasicMaterial({color:0xff3018,transparent:true,opacity:.78,depthTest:false,depthWrite:false,fog:false,toneMapped:false});
function agaSiluet(ac){ if(!golem.sil){ if(!ac) return; const l=[]; golem.inner.traverse(m=>{ if(m.isMesh&&!m.material.transparent) l.push(m); }); golem.sil=l.map(m=>{ const s=new THREE.Mesh(m.geometry,AGA_SIL); s.renderOrder=7; m.add(s); return s; }); } for(const s of golem.sil) s.visible=ac; }
function agaAnBasla(v){ state.agaAn={t:0,v,c0:camera.position.clone(),duman:false}; document.body.classList.add("agaAn"); elIsigi(AGA_AN); ses("uyanis"); shake=Math.max(shake,.5); banner("Yakaladın",`${v.ad||""} kafese gidiyor`); }
function agaAnGuncelle(dt){
  const A=state.agaAn; if(!A) return; A.t+=dt; const v=A.v, P=player.position, r=camYaw+Math.PI, fx=Math.sin(r), fz=Math.cos(r), sx=fz, sz=-fx;
  if(A.t>=AGA_AN||!state.running||rol!=="aga"){ state.agaAn=null; document.body.classList.remove("agaAn"); return; }
  const k=v&&v.k&&v.k.g.visible?v.k.g.position:null, hx=k?k.x:P.x+fx*.8, hy=k?k.y+1:P.y+1.4, hz=k?k.z:P.z+fz*.8;
  const u=Math.min(1,A.t/1.3), e=u*u*(3-2*u), w=Math.max(0,(A.t-2.4)/1.2);                       // 0-1.3 sn yana dolan, 2.4 sn sonra yükselir
  const tx=P.x+sx*3.8+fx*3.6, ty=P.y+1.9, tz=P.z+sz*3.2+fz*3;
  camera.position.set(A.c0.x+(tx-A.c0.x)*e, A.c0.y+(ty-A.c0.y)*e+w*3, A.c0.z+(tz-A.c0.z)*e);
  camera.lookAt((P.x+hx)/2,(P.y+1.7+hy)/2-w*.7,(P.z+hz)/2); camera.fov+=((A.t<2.4?44:54)-camera.fov)*Math.min(1,dt*4); camera.updateProjectionMatrix();
  if(A.t>1.4&&A.t<2.4&&Math.random()<dt*20) burst(hx,hy,hz,0x200404,3);
  if(!A.duman&&A.t>2.5){ A.duman=true; burst(hx,hy,hz,0x050507,40); burst(hx,hy+1,hz,0x2a0404,20); ses("kepenk",hx,hz); }
}
function geceGuncelle(dt){ penceGuncelle(dt); buyuGuncelle(dt); agaAnGuncelle(dt);
  const P=player.position, aga=rol==="aga", g=golem.g.position, sag=benDurum===D.SAG;
  state.ilac=Math.max(0,(state.ilac||0)-dt); state.boost=Math.max(0,(state.boost||0)-dt);
  // Gece: her şey söner; Karabasan oyuncuları kırmızı çerçeveyle görür
  geceK+=((golem.gece>0&&!cine.on?1:0)-geceK)*Math.min(1,dt*(golem.gece>0?5:1.5));
  document.body.classList.toggle("geceAga",aga&&geceK>.3);
  if(geceK>.01){ if(!geceB) geceB={h:hemi.intensity,f:scene.fog.far,c:hemi.color.getHex(),fc:scene.fog.color.getHex()}; const k=geceK;
    if(aga){ hemi.intensity=geceB.h*(1+1.4*k); hemi.color.setHex(geceB.c).lerp(_kirmizi,k); scene.fog.far=geceB.f+(110-geceB.f)*k; scene.fog.color.setHex(geceB.fc).lerp(_kizil,k); }       // Karabasan gecede her şeyi kızıl ve net görür
    else { hemi.intensity=geceB.h*(1-.93*k); scene.fog.far=geceB.f+(14-geceB.f)*k; }
    if(!aga) spot.intensity*=1-k*(Math.random()<.04?.7:1); lambaI.forEach(l=>{ l.intensity*=1-k; }); mumIsik.intensity*=1-k; LAMBA_M.opacity*=1-k;
    }
  else if(geceB){ hemi.intensity=geceB.h; hemi.color.setHex(geceB.c); scene.fog.far=geceB.f; scene.fog.color.setHex(geceB.fc); geceB=null; }
  // İlaç: Karabasan birkaç saniye duvarların ardından kızıl siluetiyle görünür
  if(state.ilac>0&&!aga){ const a=Math.min(1,state.ilac*2); isikKolon.visible=true; isikKolon.material.color.setHex(0xff3a20); isikKolon.material.opacity=.3*a; isikKolon.position.set(g.x,g.y+4.4+25,g.z); AGA_SIL.opacity=.78*a; agaSiluet(true); } else agaSiluet(false);
  // Kavrayan Karabasan'ın kolları kalkık; kurbanın gözünden yüzü
  const tutuyor=golem.kav!==null&&golem.kav!==undefined||[...V.values()].some(v=>v.durum===D.YAKALANDI);
  if(tutuyor&&golem.aR){ const s=Math.sin(state.time*9)*.08; golem.aR.rotation.x=-2.1+s; golem.aL.rotation.x=-2.25-s; }
  if(state.kav>0&&!aga){ state.kav-=dt; kavVardi=true; const r=golem.g.rotation.y; P.set(g.x+Math.sin(r)*1.1,P.y,g.z+Math.cos(r)*1.1);
    const y=g.y+2.7, dx=P.x-g.x, dz=P.z-g.z, dl=Math.hypot(dx,dz)||1, t=.06; cene.visible=true; geceAga.yuz.visible=false; agaGoz.visible=true; agaGoz.position.z=.25; cene.scale.set(.96,1+.08*Math.sin(state.time*30),1);
    camera.position.set(g.x+dx/dl*2.7+(Math.random()-.5)*t,y-.7+(Math.random()-.5)*t,g.z+dz/dl*2.7); camera.lookAt(g.x,y+.2,g.z); camera.rotateZ(Math.sin(state.time*3)*.06);
    spot.intensity=20; spot.color.setHex(0xff9a86); spot.position.copy(camera.position); spot.position.y-=1.6; spot.target.position.set(g.x,y+.4,g.z); spot.target.updateMatrixWorld(); }
  else if(kavVardi&&!(state.yakala>0)){ kavVardi=false; yuzBitti(); spot.color.setHex(0xffe6c4); }
  // Yakalanınca: kara dumanla kafese sürüklenme
  if(state.kafesAn>0){ state.kafesAn-=dt; const [fx,fz,k]=state.kafesF, q=kafesler[k], u=Math.min(1,1-state.kafesAn/KAFES_AN), e=u*u*(3-2*u), x=fx+(q.x-fx)*e, z=fz+(q.z-fz)*e, w=Math.min(1,e+.12);
    const h=4+24*Math.min(1,u*3)*Math.min(1,(1-u)*4); camera.position.set(x,walkY(x,z)+h,z+1.5+h*.12); camera.lookAt(fx+(q.x-fx)*w,walkY(x,z)+.5,fz+(q.z-fz)*w); el("kara").style.opacity=.75*Math.sin(Math.PI*u);
    if((state.kafesIz=(state.kafesIz||0)-dt)<=0){ state.kafesIz=.12; burst(x,1,z,0x050507,14); }
    if(state.kafesAn<=0){ state.kafesAn=0; el("kara").style.opacity=0; burst(q.x,2.5,q.z,0x050507,30); ses("gicirti"); banner("Kafestesin","Biri gelip açana kadar bekle"); } }
  eIsaret();
}
