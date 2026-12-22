// ---------- Sanrılar: akıl azalınca oyuncu olmayan şeyler görür. Hepsi yalnız onun ekranındadır, hakem bilmez ----------
// 50 altı: uzakta sahte Karabasan, yazılar, gülüşler. 25 altı: ekran dalgalanır, sahte Karabasan üstüne koşar, arada kriz gelir
const sanri={t:9,yT:5,sT:7,kT:16,kriz:0,yurur:false,u:0,g:null,on:false,esik:0};
const SANRI_YAZI=["SOBE","Arkanda","Otuz üç","Neden kaçtın?","Buradayım","Sıra sende","Uyanamazsın","Saymaya devam et"];
function sanriTemizle(){ sanri.on=false; if(sanri.g) sanri.g.visible=false; sanri.kriz=0; sanri.t=9; sanri.kT=16; state.delir=0; for(const q of duvarY) q.m.visible=false; yakinlas.u=9; yakinlas.son=-99; if(camera.zoom!==1){ camera.zoom=1; camera.updateProjectionMatrix(); } }
// Kanlı duvar yazısı: baktığın yöndeki düz bir duvara yazılır, kamera bir saniyeliğine ona yaklaşır
const DY_W=3.6, DY_H=1.8, duvarY=Array.from({length:4},()=>{ const c=document.createElement("canvas"); c.width=1024; c.height=512; const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; const m=new THREE.Mesh(new THREE.PlaneGeometry(DY_W,DY_H),new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(8,1.1,.8),transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})); m.visible=false; m.castShadow=false; scene.add(m); return {c,t,m,u:0,omur:0}; }), yakinlas={u:9,q:new THREE.Quaternion(),p:new THREE.Vector3(),son:-99}, _ray=new THREE.Raycaster(), _yq=new THREE.Quaternion(), _ym=new THREE.Matrix4(), _yb=new THREE.Vector3(0,1,0);
document.fonts&&document.fonts.load('700 100px "Amatic SC"',"Şığü").catch(()=>{});
function kanYaz(q,yazi){
  const g=q.c.getContext("2d"), W=1024, H=512; g.clearRect(0,0,W,H); let b=250; g.font=`700 ${b}px "Amatic SC",serif`; const en=g.measureText(yazi).width; if(en>W*.9){ b*=W*.9/en; g.font=`700 ${b}px "Amatic SC",serif`; } g.textAlign="center"; g.textBaseline="alphabetic"; const y=H*.52;
  g.lineJoin="round"; g.strokeStyle="#4a0503"; g.lineWidth=b*.075; g.strokeText(yazi,W/2,y); g.fillStyle="#8e0d08"; g.fillText(yazi,W/2,y);
  const d=g.getImageData(0,0,W,H).data, dolu=(x,y)=>d[(y*W+x)*4+3]>150;                 // harflerin altından süzülen damlalar
  for(let k=0;k<30;k++){ const x=60+Math.random()*(W-120)|0; let yy=y+b*.12|0; while(yy>20&&!dolu(x,yy)) yy--; if(yy<=20) continue; const l=30+Math.random()**2*(H-yy-40), r=2+Math.random()*4.5; g.fillStyle=Math.random()<.5?"#7a0a06":"#5c0604"; g.beginPath(); g.moveTo(x-r,yy-6); g.lineTo(x+r,yy-6); g.lineTo(x+r*.55,yy+l); g.lineTo(x-r*.55,yy+l); g.fill(); g.beginPath(); g.ellipse(x,yy+l,r*.95,r*1.7,0,0,7); g.fill(); }
  for(let k=0;k<46;k++){ const a=Math.random()*7, r=Math.random()**2*9+1; g.fillStyle=`rgba(${90+Math.random()*50|0},8,5,.85)`; g.beginPath(); g.ellipse(W/2+Math.cos(a)*Math.random()*W*.46,y-b*.3+Math.sin(a)*Math.random()*H*.42,r,r*(.6+Math.random()),a,0,7); g.fill(); }
  g.globalCompositeOperation="destination-out"; for(let k=0;k<260;k++){ g.fillStyle=`rgba(0,0,0,${Math.random()*.4})`; g.fillRect(Math.random()*W,Math.random()*H,1+Math.random()*16,1+Math.random()*2.5); } g.globalCompositeOperation="source-over"; q.t.needsUpdate=true;
}
function duvarBul(){                                             // önünde, yazı sığacak kadar düz bir duvar: ortası ve dört köşesi aynı düzlemde olmalı
  if(!SEHIR.g) return null; const P=player.position, at=(o,d,u)=>{ _ray.set(o,d); _ray.near=.1; _ray.far=u; return _ray.intersectObject(SEHIR.g,true).find(h=>h.face&&h.object.visible)||null; }, o=new THREE.Vector3(P.x,P.y+2.1,P.z), d=new THREE.Vector3();
  for(const a of [0,.22,-.22,.42,-.42]){ d.set(-Math.sin(camYaw+a),0,-Math.cos(camYaw+a)); const h=at(o,d,20); if(!h||h.distance<3.2) continue; const n=h.face.normal.clone().transformDirection(h.object.matrixWorld); if(Math.abs(n.y)>.15||n.dot(d)>-.72) continue; n.y=0; n.normalize();
    const yan=new THREE.Vector3(n.z,0,-n.x), ters=n.clone().negate(); let duz=true, on=0; for(const [x,y] of [[-.46,-.4],[.46,-.4],[-.46,.4],[.46,.4],[0,0]]){ const b=h.point.clone().addScaledVector(yan,x*DY_W).addScaledVector(n,2.4); b.y+=y*DY_H; const k=at(b,ters,2.7); if(!k||Math.abs(k.distance-2.4)>.16){ duz=false; break; } on=Math.max(on,2.4-k.distance); }
    if(duz) for(const x of [-.42,0,.42]){ const b=h.point.clone().addScaledVector(yan,x*DY_W).addScaledVector(n,on+.1).sub(camera.position), u=b.length(); b.y+=.3; if(at(camera.position,b.normalize(),u-.25)){ duz=false; break; } }      // kameradan önü açık mı
    if(duz) return {p:h.point.clone().addScaledVector(n,on+.03),n}; }
  return null;
}
function duvarYazi(yakin=true){
  const y=duvarBul(); if(!y) return false; const q=duvarY.reduce((a,b)=>b.omur-b.u<a.omur-a.u?b:a), ad=[...V.values()].filter(v=>v.rol==="halk"&&v.id!==ben); kanYaz(q,ad.length&&Math.random()<.3?`${pickR(ad).ad} seni bıraktı`:pickR(SANRI_YAZI));
  q.m.position.copy(y.p); q.m.rotation.set(0,Math.atan2(y.n.x,y.n.z),(Math.random()-.5)*.14); q.m.visible=true; q.u=0; q.omur=9; ses("tebesir"); if(yakin&&state.time-yakinlas.son>9){ yakinlas.son=state.time; yakinlas.u=0; yakinlas.p.copy(y.p); ses("irkil"); } return true;
}
function duvarGuncelle(dt){                                      // kamera yerleştikten sonra: yazılar solar, yakınlaşma bir saniyede gidip gelir
  for(const q of duvarY) if(q.m.visible){ q.u+=dt; q.m.material.opacity=Math.min(1,q.u/.12)*Math.min(1,Math.max(0,(q.omur-q.u)/1.5)); if(q.u>=q.omur) q.m.visible=false; }
  let k=0; if(yakinlas.u<1){ yakinlas.u+=dt; const u=yakinlas.u, y=t=>t*t*(3-2*t); k=u<.2?y(u/.2):u<.72?1:y(Math.max(0,(1-u)/.28)); if(state.kork>0||state.yakala>0||cine.on||benDurum!==D.SAG||golem.mode==="chase"&&foe()){ yakinlas.u=9; k=0; } }
  if(k>0){ _ym.lookAt(camera.position,yakinlas.p,_yb); _yq.setFromRotationMatrix(_ym); camera.quaternion.slerp(_yq,k*.92); } const z=1+1.15*k; if(Math.abs(camera.zoom-z)>.001){ camera.zoom=z; camera.updateProjectionMatrix(); }
}
function sanriDog(kosar){                                        // önünde, açık bir noktada belirir
  let y=null; for(const [a,b] of kosar?[[13,0],[12,1.5],[12,-1.5],[10,0]]:[[11,3],[11,-3],[10,2],[9.500,-2],[9,0]]) if(y=urkYer(a,b)) break; if(!y) return false;
  if(!sanri.g&&insanVar){ const g=sanri.g=new THREE.Group(), inner=new THREE.Group(), k=sanri.k={g,inner,yur:true}; for(const q of ["lL","lR","aL","aR"]) k[q]=new THREE.Object3D(); g.scale.setScalar(AB); inner.scale.setScalar(1.9); g.add(inner); k.isk=iskeletKur("kara",inner,KARA_O); k.isk.k=k; isk_.push(k.isk); paltoTak(k.isk); k.isk.m.castShadow=false; k.isk.mat.emissive.setHex(0x0b0b0d); scene.add(g); }
  if(!sanri.g){ const g=sanri.g=golem.g.clone(true), mm=new Map(), goz=new THREE.MeshBasicMaterial({color:0xfff2dc,fog:false}); g.traverse(m=>{ if(!m.isMesh) return; m.castShadow=false; if(!m.material.emissive) return; if(!mm.has(m.material)){ const k=m.material.clone(); k.onBeforeCompile=m.material.onBeforeCompile; k.customProgramCacheKey=m.material.customProgramCacheKey; k.emissive.setHex(0x0d0d0f); k.emissiveIntensity=1; k.emissiveMap=null; mm.set(m.material,k); } m.material=mm.get(m.material); });
    for(const sx of [-1,1]){ const e=new THREE.Mesh(new THREE.SphereGeometry(.032,10,8),goz); e.position.set(sx*.12,3.285,.37); (g.children[golem.g.children.indexOf(golem.inner)]||g).add(e); } scene.add(g); } const g=sanri.g; if(sanri.k) sanri.k.aL.rotation.x=sanri.k.aR.rotation.x=kosar?-1.5:0; g.position.set(y[0],walkY(y[0],y[1]),y[1]); g.rotation.set(0,Math.atan2(player.position.x-y[0],player.position.z-y[1]),0); g.visible=true; Object.assign(sanri,{on:true,u:0,yurur:kosar}); ses(kosar?"aga":"fisilti",y[0],y[1]); return true;
}
function sanriGuncelle(dt){
  const sag=rol!=="aga"&&benDurum===D.SAG&&state.running&&!cine.on&&hazirlik<=0&&!(state.yakala>0), a=sag?state.akil:100, P=player.position;
  const hd=Math.min(1,Math.max(0,(38-a)/38))*.75+(sanri.kriz>0?.6:0); state.delir=(state.delir||0)+(hd-(state.delir||0))*Math.min(1,dt*1.5); if(state.delir<.005) state.delir=0;
  const es=a<25?2:a<50?1:0, son=a<=0; if(son&&!sanri.son){ alertMsg("Aklın bitti: Koşamıyorsun, canın eriyor. Çay ya da iksir iç","bad"); ses("korkAz"); shake=.4; } sanri.son=son; if(es>sanri.esik&&sag&&!son) alertMsg(es===2?"Kafayı yiyorsun. Çay ya da iksir bul":"Aklın sana oyun oynamaya başladı","bad"); sanri.esik=es;
  if(state.delir>.01&&!(state.yakala>0)&&!(state.kork>0)&&!cine.on){ const z=state.time; camera.rotateZ(Math.sin(z*.8)*.055*state.delir+Math.sin(z*2.3)*.02*state.delir); }
  duvarGuncelle(dt);
  if(sanri.on){ const g=sanri.g, dx=P.x-g.position.x, dz=P.z-g.position.z, d=Math.hypot(dx,dz)||1; sanri.u+=dt; g.rotation.y=Math.atan2(dx,dz); g.rotation.z=Math.sin(sanri.u*31)*.03;
    if(sanri.yurur&&d>1){ const h=9*dt; g.position.x+=dx/d*h; g.position.z+=dz/d*h; g.position.y=walkY(g.position.x,g.position.z)+Math.abs(Math.sin(sanri.u*13))*.12; }
    if(!es||d<(sanri.yurur?2.4:6)||sanri.u>(sanri.yurur?4:3.5)){ sanri.on=false; g.visible=false; burst(g.position.x,2,g.position.z,0x0a0a10,24); if(d<8&&es){ ses("irkil",g.position.x,g.position.z); shake=Math.max(shake,.22); } } }
  if(sanri.kriz>0){ sanri.kriz-=dt; if(Math.random()<dt*1.6) duvarYazi(); if(sanri.kriz<=0&&es) feed("Kendine geldin, ama çok sürmez."); }
  if(!es||state.paused||state.jenMini&&es<2) return;
  const gd=Math.hypot(golem.g.position.x-P.x,golem.g.position.z-P.z), sakin=golem.mode!=="chase"&&gd>16&&state.sak<0&&!state.kacis;
  if((sanri.yT-=dt)<=0){ sanri.yT=duvarYazi(sakin)?es===2?6+Math.random()*4:12+Math.random()*8:1.2; }
  if((sanri.sT-=dt)<=0){ sanri.sT=es===2?5+Math.random()*5:12+Math.random()*10; const q=Math.random()*7; ses(pickR(["gulus","fisilti","agaAdim","inilti"]),P.x+Math.cos(q)*6,P.z+Math.sin(q)*6); }
  if(!sakin) return;                                             // gerçek Karabasan yakınken sahtesi çıkmaz
  if(!sanri.on&&(sanri.t-=dt)<=0) sanri.t=sanriDog(es===2&&Math.random()<.6)?(es===2?9+Math.random()*8:20+Math.random()*14):1.5;
  if(es===2&&!(sanri.kriz>0)&&(sanri.kT-=dt)<=0){ sanri.kT=26+Math.random()*14; sanri.kriz=4.5; bildir({t:"kriz"}); ses("ciglik"); ses("gulus"); shake=.4; alertMsg("Çığlık attın, Karabasan duydu","bad"); }
}
