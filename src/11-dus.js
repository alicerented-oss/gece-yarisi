// ---------- Düşün görüntüsü: jeneratör ışığı, yerdeki eşyalar, tuzaklar, tuz, kan izi, saklanma ----------
let jenler=[], yerde=[], tuzaklar=[], tuzlar=[], kanlar=[], kanNo=0, oyunN=5, oyunAy=AYAR0, elim=[], gucCd=[0,0,0], sarim=0;
const lambaI=[0,1].map(()=>{ const l=new THREE.PointLight(0xffc98a,0,17,1.1); scene.add(l); return l; }), LAMBA_M=isikMat(HALE,.2), LAMBA_B=new THREE.MeshBasicMaterial({color:0xffe0ae,fog:false,toneMapped:false}), LAMBA_D=new THREE.PlaneGeometry(13,13).rotateX(-Math.PI/2), LAMBA_K=new THREE.SphereGeometry(.17,10,8); LAMBA_M.color.setHex(0xffc98a);
const aydinlik=(x,z)=>jenler.some(q=>q.d===1&&(Math.hypot(q.x-x,q.z-z)<8||q.l.some(l=>Math.hypot(l.x-x,l.z-z)<8)));
function jenDurum(i,d){ const q=jenler[i]; if(!q) return; q.d=d; q.ac=0; if(q.g){ scene.remove(q.g); q.g=null; } if(d!==1) return;
  const g=q.g=new THREE.Group(); for(const l of [...q.l,{x:q.x,z:q.z,y:1.75}]){ const y=mesh(LAMBA_D,LAMBA_M,l.x,.2,l.z,g), b=mesh(LAMBA_K,LAMBA_B,l.x,l.y||6.16,l.z,g); y.castShadow=b.castShadow=false; } scene.add(g); }
// yerdeki eşyalar
const ESYA_M=[0xa82018,0xd8d4c6,0xc9bfa6,0x8f8a3a].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.6,emissive:c,emissiveIntensity:.22}));
const ESYA_G=[()=>mergeGeometries([new THREE.CylinderGeometry(.09,.09,.5,10),new THREE.ConeGeometry(.14,.2,10).translate(0,.35,0),new THREE.CylinderGeometry(.012,.012,.8,5).translate(.08,-.2,0)]),()=>mergeGeometries([new THREE.CylinderGeometry(.2,.26,.42,9),new THREE.CylinderGeometry(.08,.14,.14,9).translate(0,.27,0)]),()=>mergeGeometries([new THREE.CylinderGeometry(.2,.2,.3,14).rotateZ(Math.PI/2),new THREE.BoxGeometry(.3,.03,.4).translate(0,-.19,.15)]),()=>mergeGeometries([new THREE.CylinderGeometry(.12,.12,.4,12),new THREE.CylinderGeometry(.05,.05,.07,8).translate(0,.23,0),new THREE.CylinderGeometry(.12,.12,.4,12).translate(.28,0,0),new THREE.CylinderGeometry(.05,.05,.07,8).translate(.28,.23,0)])].map(f=>f());
function yerKoy([id,e,x,z]){ const g=new THREE.Group(); g.position.set(x,walkY(x,z),z); const m=mesh(ESYA_G[e],ESYA_M[e],0,.5,0,g); m.castShadow=false; const h=mesh(new THREE.PlaneGeometry(1.8,1.8).rotateX(-Math.PI/2),isikMat(HALE,.3),0,.05,0,g); h.castShadow=false; scene.add(g); yerde.push({id,e,x,z,g,m,h}); }
function yerSil(id){ const i=yerde.findIndex(q=>q.id===id); if(i<0) return; const q=yerde[i]; scene.remove(q.g); q.h.geometry.dispose(); q.h.material.dispose(); yerde.splice(i,1); }
const TUZAK_G=(()=>{ const s=new THREE.Shape(); for(let i=0;i<=26;i++){ const a=i/26*Math.PI*2, r=1.15+.2*Math.sin(a*3)+.12*Math.sin(a*7+1); s[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r); } return new THREE.ShapeGeometry(s).rotateX(-Math.PI/2); })(), TUZAK_M=new THREE.MeshStandardMaterial({color:0x050308,roughness:.04,metalness:.6}), TUZAK_A=new THREE.MeshBasicMaterial({color:0xb02418,transparent:true,opacity:.7});
function tuzakKoy(m){ const g=mesh(TUZAK_G,rol==="aga"?TUZAK_A:TUZAK_M,m.x,walkY(m.x,m.z)+.045,m.z); g.castShadow=false; tuzaklar.push({id:m.id,x:m.x,z:m.z,g}); }
function tuzakSil(id){ const i=tuzaklar.findIndex(q=>q.id===id); if(i>=0){ scene.remove(tuzaklar[i].g); tuzaklar.splice(i,1); } }
const TUZ_G=new THREE.RingGeometry(TUZ_R-.18,TUZ_R+.05,48).rotateX(-Math.PI/2), TUZ_M=new THREE.MeshBasicMaterial({color:0x8b909a,transparent:true,opacity:.5});
function tuzKoy(m){ const g=mesh(TUZ_G,TUZ_M,m.x,walkY(m.x,m.z)+.05,m.z); g.castShadow=false; tuzlar.push({x:m.x,z:m.z,t:10,g}); }
const KAN_G=new THREE.CircleGeometry(.3,10).rotateX(-Math.PI/2), KAN_M=new THREE.MeshStandardMaterial({color:0x4a0805,roughness:.25}), KAN_A=new THREE.MeshBasicMaterial({color:0xc02a1c});
function kanDamla(x,z){ let q=kanlar.length<70?null:kanlar[kanNo++%70]; if(!q){ q={g:mesh(KAN_G,KAN_M,0,0,0)}; q.g.castShadow=false; kanlar.push(q); } q.t=16; q.s=.6+Math.random()*.9; q.g.material=rol==="aga"?KAN_A:KAN_M; q.g.visible=true; q.g.position.set(x+(Math.random()-.5)*.6,walkY(x,z)+.05,z+(Math.random()-.5)*.6); q.g.scale.set(q.s,1,q.s*(.6+Math.random()*.5)); }
function dusTemizle(){ korkBitir(); jenler.forEach(q=>q.g&&scene.remove(q.g)); jenler=[]; [...yerde].forEach(q=>yerSil(q.id)); [...tuzaklar].forEach(q=>tuzakSil(q.id)); tuzlar.forEach(q=>scene.remove(q.g)); tuzlar=[]; kanlar.forEach(q=>{ q.g.visible=false; q.t=0; }); lambaI.forEach(l=>{ l.intensity=0; }); golem.inner.visible=true; golem.golge=golem.ofke=0; document.body.classList.remove("sakli","ofke"); }
function dusKur(m){
  oyunAy=ayarTemiz(m.ay); oyunN=oyunAy.n; elim=[0]; gucCd=[0,0,0]; sarim=0; Object.assign(state,{sak:-1,nefes:100,pil:100,kok:0,yara:0,golge:0,korkT:40+Math.random()*40}); navTo(SEHIR.x,SEHIR.z,agaNav);
  jenler=oyunAy.jen?SEHIR.jen.map(q=>({x:q.x,z:q.z,d:0,ac:0,ping:0,l:SEHIR.lamba.filter(l=>Math.hypot(l.x-q.x,l.z-q.z)<36)})):[]; (m.y||[]).forEach(yerKoy);
  el("malzeme").replaceChildren(...m.i.map(q=>{ const d=document.createElement("div"); d.textContent=PARCA_AD[q[0]]; d._k=q[0]; return d; })); document.body.classList.toggle("cok",oyunN>5);
}
function dusOlay(m,v,beni,ad,aga){                                // yeni kuralların iletileri; tanırsa true döner
  const gp=golem.g.position;
  switch(m.t){
  case "yara": if(v&&v.k){ const p=v.k.g.position; burst(p.x,2,p.z,0x5a0a06,22); if(!beni) ses("ciglik",p.x,p.z); } ses("agavur",gp.x,gp.z); if(beni){ state.yara=1; state.kok=0; state.stamina=100; state.tired=false; shake=.6; ses("tutma"); alertMsg("Yaralandın, kan izi bırakıyorsun","bad"); } else alertMsg(aga?`${ad} yaralandı, izini sür`:`${ad} yaralandı`,"bad"); return true;
  case "iyi": if(v) v.yara=false; if(beni){ state.yara=0; if(m.ben) state.yavas=1.6; alertMsg("Yaran sarıldı"); ses("ikna"); } else if(!aga) feed(`${ad} toparlandı`); return true;
  case "sak": if(v) v.sak=true; if(beni){ const q=SEHIR.sakla[m.i]; state.sak=m.i; state.nefes=100; player.position.set(q.x,walkY(q.x,q.z),q.z); state.vy=0; document.body.classList.add("sakli"); ses("gicirti"); if(state.ipucu!==1){ state.ipucu=1; feed(TOUCH?"Karabasan yaklaşınca Nefes düğmesini basılı tut.":"Karabasan yaklaşınca nefesini tut: Space."); } } else { const q=SEHIR.sakla[m.i]; ses("gicirti",q.x,q.z); } return true;
  case "cik": if(v) v.sak=false; if(beni){ state.sak=-1; keys.Space=false; document.body.classList.remove("sakli"); player.position.set(m.x,walkY(m.x,m.z),m.z); kamSon.set(1e9,0,0); } ses("kepenk",m.x,m.z); return true;
  case "nefes": ses("nefes",m.x,m.z); if(beni) alertMsg("Nefesini duydu","bad"); else if(aga){ halka(m.x,m.z,4,1.6,0xd8301a); alertMsg("Yakınında biri nefes alıyor"); } return true;
  case "guc": if(m.k===0){ golem.golge=GOLGE_T; burst(gp.x,3,gp.z,0x08080c,30); ses("fisilti",gp.x,gp.z); if(aga) state.golge=GOLGE_T; } else { golem.ofke=OFKE_T; ses("uyanis"); if(aga) banner("Öfke","Yedi saniye boyunca daha hızlısın"); else { alertMsg("Karabasan öfkelendi","bad"); shake=.3; } } return true;
  case "tuzak": tuzakKoy(m); if(aga) ses("tereyagi"); return true;
  case "tuzakbit": { const q=tuzaklar.find(q=>q.id===m.id); if(q&&v){ burst(q.x,.6,q.z,0x0a060e,20); ses("tereyagi",q.x,q.z); if(beni){ state.kok=KOK_T; shake=.35; alertMsg("Kâbus seni yere bağladı","bad"); ses("tutma"); } } tuzakSil(m.id); return true; }
  case "tuz": tuzKoy(m); ses("tereyagi",m.x,m.z); return true;
  case "yer": yerKoy(m.q); return true;
  case "al": yerSil(m.id); if(beni){ if(m.e===3){ state.pil=100; alertMsg("Yeni pil taktın"); } else alertMsg(ESYA[m.e]+" buldun"); ses("dolum"); } return true;
  case "gerekmez": alertMsg("Yaran yok"); return true;
  case "jen": { jenDurum(m.i,m.d); const q=jenler[m.i]; if(q&&m.d===1){ ses("bomba",q.x,q.z); if(aga) alertMsg("Bir jeneratör çalıştı","bad"); else feed("Jeneratör çalıştı, Karabasan ışıkta yavaşlar"); } else if(q&&m.d===2) ses("gicirti",q.x,q.z); return true; }
  }
  return false;
}
// saklanma, çıkma
function yakinSakla(){ if(!oyunAy.sak||state.kacis||benDurum!==D.SAG||rol==="aga"||!(state.onGround&&state.kok<=0)) return -1; const P=player.position; let en=-1, ed=2.9; SEHIR.sakla.forEach((q,i)=>{ const d=Math.hypot(q.x-P.x,q.z-P.z); if(d<ed){ ed=d; en=i; } }); return en; }
function tusE(){ if(!state.running||state.paused||state.yakala>0) return; if(rol==="aga") return gucIste(1); if(benDurum!==D.SAG) return; if(state.sak>=0) bildir({t:"sak",i:-1}); else { const i=yakinSakla(); if(i>=0) bildir({t:"sak",i}); } }
function tusQ(){ if(!state.running||state.paused||state.yakala>0) return; if(rol==="aga") return gucIste(0); if(elim.length>1){ elim.reverse(); bildir({t:"cevir"}); ses("tik"); } }
function tusR(){ if(state.running&&!state.paused&&rol==="aga") gucIste(2); }
function gucIste(k){ if(hazirlik>0||golem.stun>0||gucCd[k]>0||state.golge>0){ ses("tik"); return; } bildir({t:"guc",k}); }
function saklaKamera(dt){ const q=SEHIR.sakla[state.sak], y=walkY(q.x,q.z)+(q.tur?2.55:1.75), fx=-Math.sin(camYaw), fz=-Math.cos(camYaw), sal=state.nt?.004:.018; if(camera.near!==.1){ camera.near=.1; camera.updateProjectionMatrix(); } camera.position.set(q.x+fx*1.2,y+Math.sin(state.time*2.1)*sal,q.z+fz*1.2); camera.lookAt(camera.position.x+fx,camera.position.y-Math.sin(camPitch-.25),camera.position.z+fz); if(shake>0) shake=Math.max(0,shake-dt); return false; }
function dusGuncelle(dt){                                        // her karede: sayaçlar, ışık, izler
  const P=player.position, aga=rol==="aga", sag=benDurum===D.SAG;
  state.kok=Math.max(0,(state.kok||0)-dt); golem.golge=Math.max(0,(golem.golge||0)-dt); golem.ofke=Math.max(0,(golem.ofke||0)-dt); gucCd=gucCd.map(q=>Math.max(0,q-dt)); document.body.classList.toggle("ofke",aga&&golem.ofke>0);
  if(state.sak>=0){ state.nt=!!keys.Space&&state.nefes>0&&!state.kesik; state.nefes=Math.max(0,Math.min(100,state.nefes+dt*(state.nt?-13:12))); if(state.nefes<=0&&!state.kesik){ state.kesik=true; ses("nefes"); } if(state.nefes>30) state.kesik=false; } else { state.nt=false; state.kesik=false; }
  if(!aga&&sag&&oyunAy.esy&&hazirlik<=0){ if(state.fener&&state.sak<0){ state.pil=Math.max(0,state.pil-dt*.75); if(state.pil<=0){ state.fener=false; ses("tik"); alertMsg("Fenerin pili bitti","bad"); } } else state.pil=Math.min(Math.max(12,state.pil),state.pil+dt*.8); }
  const inn=!(golem.golge>0)||state.yakala>0; if(golem.inner.visible!==inn){ golem.inner.visible=inn; } if(!inn&&(state.duman=(state.duman||0)-dt)<=0){ state.duman=.05; const p=golem.g.position; burst(p.x,1+Math.random()*4,p.z,0x08080c,3); }
  const yan=[]; for(const q of jenler){ const d=Math.hypot(q.x-P.x,q.z-P.z); if(q.d===1){ for(const l of q.l) yan.push([Math.hypot(l.x-P.x,l.z-P.z),l.x,5.6,l.z]); yan.push([d,q.x,2.6,q.z]); q.ping-=dt; if(q.ping<=0){ q.ping=.34; ses("motor",q.x,q.z); } } } yan.sort((a,b)=>a[0]-b[0]); LAMBA_M.opacity=.17+.04*Math.random()*(Math.random()<.1?3:1);
  lambaI.forEach((l,i)=>{ const q=yan[i]; if(q&&q[0]<48){ l.position.set(q[1],q[2],q[3]); l.intensity=15; } else l.intensity=0; });
  for(const q of yerde){ q.m.rotation.y+=dt*1.2; const d=Math.hypot(q.x-P.x,q.z-P.z); q.g.visible=d<40; q.h.material.opacity=aga?0:.34*Math.min(1,Math.max(0,(22-d)/8)); }
  for(let i=tuzlar.length-1;i>=0;i--) if((tuzlar[i].t-=dt)<=0){ scene.remove(tuzlar[i].g); tuzlar.splice(i,1); }
  for(const q of kanlar) if(q.t>0&&(q.t-=dt)<3) q.t>0?q.g.scale.set(q.s*q.t/3,1,q.s*q.t/3):q.g.visible=false;
  V.forEach(v=>{ if(!v.k||!v.yara||v.durum!==D.SAG||v.sak) return; const p=v.k.g.position; v.kanT=(v.kanT||0)-dt; if(v.kanT<=0&&(v.kx===undefined||Math.hypot(p.x-v.kx,p.z-v.kz)>1.1)){ v.kanT=.18; v.kx=p.x; v.kz=p.z; if(p.y<1) kanDamla(p.x,p.z); } });
}
function dusHud(aga){                                            // düğmeler ve sağ alttaki yazı
  const sag=benDurum===D.SAG, yak=!aga&&sag?(state.sak>=0?"Çık":yakinSakla()>=0?"Saklan":""):""; state.yakinE=yak;
  if(TOUCH){ const cd=(id,ad,k)=>{ put(id,gucCd[k]>0?String(Math.ceil(gucCd[k])):ad); el(id).classList.toggle("bos",gucCd[k]>0); }; if(aga){ cd("tE","Tuzak",1); cd("tQ","Süzül",0); cd("tR","Öfke",2); } else { put("tE",yak); el("tE").classList.remove("bos"); put("tQ","Değiş"); put("tA",elim.length?ESYA[elim[0]]:"Boş"); put("tJ",state.sak>=0?"Nefes":"Zıpla"); el("tJ").style.display=sag?"":"none"; } el("tE").hidden=!aga&&!yak; el("tQ").hidden=!aga&&(elim.length<2||!sag||state.sak>=0); el("tR").hidden=!aga; }
  el("st").classList.toggle("nefes",state.sak>=0); if(state.sak>=0) el("st").firstElementChild.style.transform=`scaleX(${state.nefes/100})`;
  if(aga) return hazirlik>0?`Uyanıyorsun ${Math.ceil(hazirlik)}`:golem.stun>0?"Sersemledin":TOUCH?(aydinlik(player.position.x,player.position.z)?"Işık seni yavaşlatıyor":""):[["F Dinle",dinleCd],["Q Süzül",gucCd[0]],["E Tuzak",gucCd[1]],["R Öfke",gucCd[2]]].map(([a,c])=>c>0?`${a} ${Math.ceil(c)}`:a).join("\n")+(aydinlik(player.position.x,player.position.z)?"\nIşık seni yavaşlatıyor":"");
  if(!sag) return ""; return [elim.length?elim.map(e=>ESYA[e]).join(" · "):"Elin boş",oyunAy.esy?`Pil %${Math.ceil(state.pil)}`:"",state.yara?"Yaralısın":""].filter(Boolean).join("\n");
}
const dusOrta=aga=>aga||benDurum!==D.SAG?"":state.sak>=0?(TOUCH?"":"Nefesini tut: Space · Çık: E"):state.yakinE&&!TOUCH?"Saklan: E":state.kok>0?"Kımıldayamıyorsun":"";
// ---------- Ani korku: ara sıra yüz yüze gelirsin; uyurgezere çarpınca daha kısa, kenardan ve kısık sesli ----------
const KORK_T=[.45,.85], korkYuz=cene.clone(); korkYuz.position.set(0,0,0); korkYuz.visible=false; korkYuz.traverse(o=>{ o.receiveShadow=o.castShadow=false; }); scene.add(korkYuz);
const korkBitir=()=>{ state.kork=0; korkYuz.visible=false; document.body.classList.remove("kork"); };
function korkut(tam){
  if(rol==="aga"||benDurum!==D.SAG||state.yakala>0||state.kork>0||state.kurtul>0) return false; urkBitir(); state.korkTam=tam?1:0; state.kork=KORK_T[state.korkTam]; state.korkYan=Math.random()<.5?-1:1; ses(tam?"korkTam":"korkAz"); if(tam){ shake=.35; document.body.classList.add("kork"); } try{ navigator.vibrate&&navigator.vibrate(tam?260:90); }catch(_){} return true;
}
function korkGuncelle(dt){                                       // kamera ve fener yerleştikten sonra çağrılır
  const P=player.position, gp=golem.g.position, sakin=rol!=="aga"&&benDurum===D.SAG&&hazirlik<=0&&!state.kacis&&golem.mode!=="chase"&&Math.hypot(gp.x-P.x,gp.z-P.z)>20&&!(state.yakala>0);
  if(sakin&&(state.korkT-=dt)<=0){ state.korkT=55+Math.random()*70; korkut(true); }                 // gerçek tehlike yokken, 55-125 saniyede bir
  if(!(state.kork>0)) return; state.kork-=dt; if(state.kork<=0||state.yakala>0||benDurum!==D.SAG) return korkBitir();
  const tam=state.korkTam, u=KORK_T[tam]-state.kork, h=1-Math.exp(-(u+.03)*22), d=tam?1.3-h*.72:1.7-h*.62, t=tam?.035:.012;
  if(camera.near!==.1){ camera.near=.1; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); korkYuz.quaternion.copy(camera.quaternion); korkYuz.rotateZ(Math.sin(u*43)*.05+(tam?0:state.korkYan*.22));
  korkYuz.position.set((tam?0:state.korkYan*Math.min(.42,.3*camera.aspect))+(Math.random()-.5)*t,.02+(Math.random()-.5)*t,-d).applyMatrix4(camera.matrixWorld); korkYuz.scale.set(.57,.57*(.95+.14*h+Math.sin(u*39)*.03),.57); korkYuz.visible=true;
  spot.intensity=tam?4.2:2.4; spot.position.set(0,-.6,.15).applyMatrix4(camera.matrixWorld); spot.target.position.copy(korkYuz.position); spot.target.updateMatrixWorld();
}
