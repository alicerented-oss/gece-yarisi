// ---------- Düşün görüntüsü: jeneratör ışığı, yerdeki eşyalar, tuzaklar, tuz, kan izi, saklanma ----------
let jenler=[], yerde=[], tuzaklar=[], tuzlar=[], kanlar=[], kanNo=0, oyunN=5, oyunAy=AYAR0, elim=[], elimI=0, gucCd=[0,0,0], sarim=0;
const lambaI=[0,1,2,3].map(()=>{ const l=new THREE.PointLight(0xffc98a,0,20,1.1); scene.add(l); return l; }), LAMBA_M=isikMat(HALE,.2), LAMBA_B=new THREE.MeshBasicMaterial({color:0xffe0ae,fog:false,toneMapped:false}), LAMBA_D=new THREE.PlaneGeometry(13,13).rotateX(-Math.PI/2), LAMBA_K=new THREE.SphereGeometry(.17,10,8); LAMBA_M.color.setHex(0xffc98a);
const aydinlik=(x,z)=>!(golem.gece>0)&&jenler.some(q=>q.d===1&&(Math.hypot(q.x-x,q.z-z)<8||q.l.some(l=>Math.hypot(l.x-x,l.z-z)<8)));
function jenDurum(i,d){ const q=jenler[i]; if(!q) return; q.d=d; q.ac=0; if(q.g){ scene.remove(q.g); q.g=null; } if(d!==1) return;
  const g=q.g=new THREE.Group(); for(const l of [...q.l,{x:q.x,z:q.z,y:1.75}]){ const y=mesh(LAMBA_D,LAMBA_M,l.x,.2,l.z,g), b=mesh(LAMBA_K,LAMBA_B,l.x,l.y||6.16,l.z,g); y.castShadow=b.castShadow=false; } scene.add(g); }
// yerdeki eşyalar
const ESYA_M=[0xa82018,0xd8d4c6,0xc9bfa6,0x8f8a3a,0x6fb8a8,0x2f6fd0].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.6,emissive:c,emissiveIntensity:.22}));
const ESYA_G=[()=>mergeGeometries([new THREE.CylinderGeometry(.09,.09,.5,10),new THREE.ConeGeometry(.14,.2,10).translate(0,.35,0),new THREE.CylinderGeometry(.012,.012,.8,5).translate(.08,-.2,0)]),()=>mergeGeometries([new THREE.CylinderGeometry(.2,.26,.42,9),new THREE.CylinderGeometry(.08,.14,.14,9).translate(0,.27,0)]),()=>mergeGeometries([new THREE.CylinderGeometry(.2,.2,.3,14).rotateZ(Math.PI/2),new THREE.BoxGeometry(.3,.03,.4).translate(0,-.19,.15)]),()=>mergeGeometries([new THREE.CylinderGeometry(.12,.12,.4,12),new THREE.CylinderGeometry(.05,.05,.07,8).translate(0,.23,0),new THREE.CylinderGeometry(.12,.12,.4,12).translate(.28,0,0),new THREE.CylinderGeometry(.05,.05,.07,8).translate(.28,.23,0)]),()=>mergeGeometries([new THREE.CylinderGeometry(.13,.13,.34,12),new THREE.CylinderGeometry(.14,.14,.1,12).translate(0,.22,0)]),()=>mergeGeometries([new THREE.CylinderGeometry(.11,.11,.38,14),new THREE.TorusGeometry(.07,.012,6,12).rotateX(Math.PI/2).translate(0,.2,0)])].map(f=>f());       // ilaç kutusu, enerji içeceği
function yerKoy([id,e,x,z]){ const g=new THREE.Group(); g.position.set(x,walkY(x,z),z); const m=mesh(ESYA_G[e],ESYA_M[e],0,.5,0,g); m.castShadow=false; const h=mesh(new THREE.PlaneGeometry(1.8,1.8).rotateX(-Math.PI/2),isikMat(HALE,.3),0,.05,0,g); h.castShadow=false; scene.add(g); yerde.push({id,e,x,z,g,m,h}); }
function yerSil(id){ const i=yerde.findIndex(q=>q.id===id); if(i<0) return; const q=yerde[i]; scene.remove(q.g); q.h.geometry.dispose(); q.h.material.dispose(); yerde.splice(i,1); }
const TUZAK_G=(()=>{ const s=new THREE.Shape(); for(let i=0;i<=26;i++){ const a=i/26*Math.PI*2, r=1.15+.2*Math.sin(a*3)+.12*Math.sin(a*7+1); s[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r); } return new THREE.ShapeGeometry(s).rotateX(-Math.PI/2); })(), TUZAK_M=new THREE.MeshStandardMaterial({color:0x050308,roughness:.04,metalness:.6}), TUZAK_A=new THREE.MeshBasicMaterial({color:0xb02418,transparent:true,opacity:.7});
function lanetDalga(m){                                         // elinden kırmızı bir mühür fırlar, her lanetlenene ayrı bir mühür gider
  const s=Math.sin(m.r), c=Math.cos(m.r), el0=elYer(); elIsigi(.8); if(rol==="aga"){ state.fovK=14; shake=Math.max(shake,.35); }
  const hedef=m.o.map(id=>V.get(id)).filter(v=>v&&v.k).map(v=>({v,p:v.k.g.position}));
  if(hedef.length) hedef.forEach(({v,p})=>muhur(el0,[p.x,p.y+1,p.z],()=>{ v.vurT=.4; burst(p.x,1.8,p.z,0x9a1010,24); halka(p.x,p.z,2.2,.8,0xd02818); if(v.id===ben){ yenile("lanetX"); shake=Math.max(shake,.6); } }));
  else muhur(el0,[m.x+s*LANET_M,el0[1],m.z+c*LANET_M],()=>{}); for(let d=2;d<=LANET_M;d+=2) for(const y of [-1,0,1]){ const k=y*d*.42; burst(m.x+s*d+c*k,1.2,m.z+c*d-s*k,0x1a0306,6); } halka(m.x,m.z,LANET_M,1.1,0x7a0a10); ses("ciglik",m.x,m.z); }
function tuzakKoy(m){ const g=mesh(TUZAK_G,rol==="aga"?TUZAK_A:TUZAK_M,m.x,walkY(m.x,m.z)+.045,m.z); g.castShadow=false; tuzaklar.push({id:m.id,x:m.x,z:m.z,g}); }
function tuzakSil(id){ const i=tuzaklar.findIndex(q=>q.id===id); if(i>=0){ scene.remove(tuzaklar[i].g); tuzaklar.splice(i,1); } }
const TUZ_G=new THREE.RingGeometry(TUZ_R-.18,TUZ_R+.05,48).rotateX(-Math.PI/2), TUZ_M=new THREE.MeshBasicMaterial({color:0x8b909a,transparent:true,opacity:.5});
function tuzKoy(m){ const g=mesh(TUZ_G,TUZ_M,m.x,walkY(m.x,m.z)+.05,m.z); g.castShadow=false; tuzlar.push({x:m.x,z:m.z,t:10,g}); }
const KAN_G=new THREE.CircleGeometry(.3,10).rotateX(-Math.PI/2), KAN_M=new THREE.MeshStandardMaterial({color:0x4a0805,roughness:.25}), KAN_A=new THREE.MeshBasicMaterial({color:0xc02a1c});
function kanDamla(x,z){ let q=kanlar.length<70?null:kanlar[kanNo++%70]; if(!q){ q={g:mesh(KAN_G,KAN_M,0,0,0)}; q.g.castShadow=false; kanlar.push(q); } q.t=16; q.s=.6+Math.random()*.9; q.g.material=rol==="aga"?KAN_A:KAN_M; q.g.visible=true; q.g.position.set(x+(Math.random()-.5)*.6,walkY(x,z)+.05,z+(Math.random()-.5)*.6); q.g.scale.set(q.s,1,q.s*(.6+Math.random()*.5)); }
function dusTemizle(){ korkBitir(); jenKapat(false); jenler.forEach(q=>{ if(q.g) scene.remove(q.g); if(q.sw) scene.remove(q.sw); }); jenler=[]; [...yerde].forEach(q=>yerSil(q.id)); [...tuzaklar].forEach(q=>tuzakSil(q.id)); tuzlar.forEach(q=>scene.remove(q.g)); tuzlar=[]; kanlar.forEach(q=>{ q.g.visible=false; q.t=0; }); lambaI.forEach(l=>{ l.intensity=0; }); golem.inner.visible=true; cerceve.forEach(m=>{ m.visible=false; }); cineBitir(false); golem.golge=golem.ofke=0; document.body.classList.remove("sakli","ofke"); }
function dusKur(m){
  oyunAy=ayarTemiz(m.ay); oyunN=oyunAy.n; elim=[0,null,null]; elimI=0; gucCd=[0,0,0,0,0]; sarim=0; Object.assign(state,{sak:-1,nefes:100,pil:100,kok:0,yara:0,golge:0,et:null,yak:0,jg:m.jg||0,eksik:false,bulunan:[],ara:0,korkT:40+Math.random()*40}); navTo(SEHIR.x,SEHIR.z,agaNav);
  jenler=oyunAy.jen?SEHIR.jen.map(q=>({x:q.x,z:q.z,d:0,ac:0,ping:0,bir:false,s:[1,1,1,1,1],l:SEHIR.lamba.filter(l=>Math.hypot(l.x-q.x,l.z-q.z)<40)})):[]; jenler.forEach(jenSartelKur); (m.y||[]).forEach(yerKoy);
  el("malzeme").replaceChildren(...m.i.map(q=>{ const d=document.createElement("div"); d.textContent=PARCA_AD[q[0]]; d._k=q[0]; return d; })); document.body.classList.toggle("cok",oyunN>5);
}
function dusOlay(m,v,beni,ad,aga){                                // yeni kuralların iletileri; tanırsa true döner
  const gp=golem.g.position;
  switch(m.t){
  case "yara": if(v&&v.k){ const p=v.k.g.position; burst(p.x,2,p.z,0x5a0a06,22); if(!beni) ses("ciglik",p.x,p.z); } ses("agavur",gp.x,gp.z); if(beni){ state.yara=1; state.kok=0; state.stamina=100; state.tired=false; shake=.6; ses("tutma"); alertMsg(m.ilk===false?`Yine vuruldun, canın %${m.c}`:`Yaralandın, canın %${m.c??66}. Kan izi bırakıyorsun`,"bad"); } else alertMsg(aga?`${ad} vuruldu, canı %${m.c??66}`:`${ad} yaralandı`,"bad"); return true;
  case "iyi": if(v) v.yara=false; if(beni){ state.yara=0; if(m.ben) state.yavas=1.6; alertMsg("Yaran sarıldı"); ses("ikna"); } else if(!aga) feed(`${ad} toparlandı`); return true;
  case "sak": if(v) v.sak=true; if(beni){ const q=SEHIR.sakla[m.i]; state.sak=m.i; state.nefes=100; player.position.set(q.x,walkY(q.x,q.z),q.z); state.vy=0; document.body.classList.add("sakli"); ses("gicirti"); if(state.ipucu!==1){ state.ipucu=1; feed("Karabasan yaklaşınca nefesini tutmak için Space basılı tut."); } } else { const q=SEHIR.sakla[m.i]; ses("gicirti",q.x,q.z); } return true;
  case "cik": if(v) v.sak=false; if(beni){ state.sak=-1; keys.Space=false; document.body.classList.remove("sakli"); player.position.set(m.x,walkY(m.x,m.z),m.z); kamSon.set(1e9,0,0); } ses("kepenk",m.x,m.z); return true;
  case "nefes":  if(beni) alertMsg("Nefesini duydu","bad"); else if(aga){ halka(m.x,m.z,4,1.6,0xd8301a); alertMsg("Yakınında biri nefes alıyor"); } return true;
  case "kavra": state.kavA=0; if(beni){ state.kav=m.s; state.kavN=0; state.kavM=m.n; state.sak=-1; document.body.classList.remove("sakli"); document.body.classList.add("kavrandi"); ses("tutma"); shake=.5; try{ navigator.vibrate&&navigator.vibrate([200,80,200]); }catch(_){} } else if(aga){ state.kav=m.s; state.kavN=0; state.kavM=m.n; document.body.classList.add("kavrandi"); banner("Kavradın",`${ad} kurtulmaya çalışıyor`); } else alertMsg(`${ad} Karabasan'ın elinde, fişek at`,"bad"); kavYaz(); return true;
  case "cirp": if(beni||aga){ state.kavN=m.n; state.kavA=m.a||0; kavYaz(); } return true;
  case "isabet": isabet(v,beni,aga); return true;
  case "silkti": if(beni||aga){ state.kav=0; document.body.classList.remove("kavrandi"); } if(beni){ banner("Kurtuldun","Koş"); ses("ikna"); } else if(aga){ alertMsg("Elinden kurtuldu","bad"); ses("aga"); } else feed(`${ad} Karabasan'ın elinden kurtuldu`); return true;
  case "ilac": state.ilac=m.s; alertMsg("İlaç: Karabasan'ı görüyorsun"); ses("ikna"); return true;
  case "icecek": state.boost=m.s; state.stamina=100; state.tired=false; alertMsg("Enerji: altı saniye hızlısın"); ses("dolum"); return true;
  case "guc": if(m.k===3){ ses("jenbas"); ses("korkAz"); if(aga) banner("Gece","Sekiz saniye her yer zifiri karanlık. Yakaladığını kavrarsın"); else { alertMsg("Işıklar söndü","bad"); shake=.3; } return true; } if(m.k===0){ golem.golge=GOLGE_T; burst(gp.x,3,gp.z,0x08080c,30);  if(aga) state.golge=GOLGE_T; } else { golem.ofke=OFKE_T; ses("uyanis"); if(aga) banner("Öfke","Yedi saniye boyunca daha hızlısın"); else { alertMsg("Karabasan öfkelendi","bad"); shake=.3; } } return true;
  case "lanet": lanetDalga(m); if(m.o.includes(ben)){ state.yavas=state.lanet=LANET_T; state.stamina=0; state.tired=true; shake=.45; ses("korkAz"); alertMsg("Lanetlendin: koşamıyorsun","bad"); } else if(aga) alertMsg(m.o.length?`${m.o.length} kişi lanetlendi`:"Lanet boşa gitti",m.o.length?"":"bad"); return true;
  case "tuzak": tuzakKoy(m); if(aga) ses("tereyagi"); return true;
  case "tuzakbit": { const q=tuzaklar.find(q=>q.id===m.id); if(q&&v){ burst(q.x,.6,q.z,0x0a060e,20); ses("tereyagi",q.x,q.z); if(beni){ state.kok=KOK_T; shake=.35; alertMsg("Kâbus seni yere bağladı","bad"); ses("tutma"); } } tuzakSil(m.id); return true; }
  case "tuz": tuzKoy(m); ses("tereyagi",m.x,m.z); return true;
  case "yer": yerKoy(m.q); return true;
  case "al": yerSil(m.id); if(beni){ if(m.e===3){ state.pil=100; alertMsg("Yeni pil taktın"); } else alertMsg(ESYA[m.e]+" buldun"); ses("dolum"); } return true;
  case "ipucu": { const q=items.find(q=>q.k===m.k); if(q){ q.ip={x:m.x,z:m.z,r:m.r}; if(!aga){ if(!m.r&&!q.kol){ q.kol=mesh(new THREE.CylinderGeometry(.22,.5,46,12,1,true),new THREE.MeshBasicMaterial({color:0xb9cdf5,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false,fog:false,blending:THREE.AdditiveBlending}),0,23,0,q.g); q.kol.castShadow=false; } alertMsg(m.r?"Bir anı seni çağırıyor, haritadaki çembere bak":`${PARCA_AD[m.k]} haritada göründü`); ses("cinla"); } } return true; }
  case "eksik": state.eksik=true; if(aga) alertMsg("Bütün eşyaları buldular, jeneratörleri boz","bad"); else banner("Eşyalar tamam",`Çıkış için ${m.n} jeneratör daha çalıştırın`); return true;
  case "bosdolap": ses("kepenk",m.x,m.z); if(aga) alertMsg("Pano boş"); return true;
  case "gerekmez": alertMsg("Yaran yok"); return true;
  case "jen": { jenDurum(m.i,m.d); const q=jenler[m.i]; state.yak=m.n; if(!q) return true; const kal=state.jg-state.yak;
    if(m.d===1){ q.bir=true; q.s=[1,1,1,1,1]; ses("jenbas",q.x,q.z); if(aga) alertMsg(`Bir jeneratör çalıştı (${state.yak}/${state.jg}), boz onu`,"bad"); else banner("Işıklar geldi",kal>0?`Çıkış için ${kal} jeneratör daha`:state.buldu<oyunN?"Bütün jeneratörler çalışıyor, eşyaları tamamlayın":""); }
    else if(m.sab){ ses("gicirti",q.x,q.z); burst(q.x,walkY(q.x,q.z)+1.4,q.z,0xffb040,16); if(aga) alertMsg("Jeneratörü bozdun, şalterler karıştı","good"); else alertMsg(`Karabasan bir jeneratörü bozdu. Yeniden çalıştırın (${state.yak}/${state.jg})`,"bad"); }
    return true; }
  case "sartel": { const q=jenler[m.i]; if(q) q.s=m.s.slice(); return true; }
  }
  return false;
}
// saklanma, çıkma
function yakinSakla(){ if(!oyunAy.sak||state.kacis||benDurum!==D.SAG||rol==="aga"||!(state.onGround&&state.kok<=0)) return -1; const P=player.position; let en=-1, ed=2.9; SEHIR.sakla.forEach((q,i)=>{ const d=Math.hypot(q.x-P.x,q.z-P.z); if(d<ed){ ed=d; en=i; } }); return en; }
// E tuşunun hedefi: en yakın eşya, jeneratör, kafes, yaralı ya da dolap. [tür, no, kısa ad, uzun ad]
function hedefBul(){
  const P=player.position, aga=rol==="aga", l=[], ek=(d,m,...q)=>{ if(d<m) l.push([d/m,...q]); }, u=q=>Math.hypot(q.x-P.x,q.z-P.z);
  if(aga){ if(hazirlik>0||golem.stun>0||state.golge>0) return null; jenler.forEach((q,i)=>{ if(q.d===1) ek(u(q),4.1,2,i,"Boz","basılı tut: jeneratörü boz"); }); SEHIR.sakla.forEach((q,i)=>ek(u(q),4.1,6,i,"Ara","içini ara")); }
  else { if(benDurum!==D.SAG||state.sak>=0) return null; items.forEach(q=>ek(u(q),2.8,1,q.k,"Al",PARCA_AD[q.k]+", al")); jenler.forEach((q,i)=>{ if(q.d===0) ek(u(q),3.2,2,i,"Şalterler","jeneratörün şalterlerini aç"); }); V.forEach(v=>{ if(v.id===ben||!v.k) return; if(v.durum===D.KAFES&&kafesler[v.kafes]) ek(u(kafesler[v.kafes]),4,3,v.kafes,"Aç",v.ad+", kafesten çıkar"); else if(v.durum===D.SAG&&v.yara&&!v.sak) ek(u(v.k.g.position),2.9,4,0,"Sar",v.ad+", yarasını sar"); });
    yerde.forEach(q=>{ const dolu=q.e!==3&&!elim.includes(null), d=u(q); if(d<2.3) l.push([d/2.3+(dolu?.9:0),5,q.id,"Al",dolu?"Elin dolu":ESYA[q.e]+", al"]); }); const i=yakinSakla(); if(i>=0) l.push([1.1,0,i,"Saklan","saklan"]); }
  l.sort((a,b)=>a[0]-b[0]); const on=keys.KeyE&&state.et?l.find(q=>q[1]===state.et[0]&&q[2]===state.et[1]):null; return (on||l[0]||[]).slice(1,5);       // basılıyken hedef kaymaz
}
function tusE(){ if(state.jenMini){ jenKapat(true); return; } if(!state.running||state.paused||state.yakala>0||cine.on) return; const h=state.et; if(rol==="aga"){ if(!h) gucIste(1); return; } if(benDurum!==D.SAG) return; if(state.sak>=0) bildir({t:"sak",i:-1}); else if(h&&h[0]===0) bildir({t:"sak",i:h[1]}); else if(h&&h[0]===2) jenAc(h[1]); }
const CERCEVE=[[1.65,1.4,1.15],[1.95,2.45,1.25]].map(b=>new THREE.EdgesGeometry(new THREE.BoxGeometry(...b).translate(0,b[1]/2,0))), cerceve=Array.from({length:14},()=>{ const m=new THREE.LineSegments(CERCEVE[0],new THREE.LineBasicMaterial({color:0xff4a34,transparent:true,depthTest:false,fog:false,toneMapped:false})); m.visible=false; m.renderOrder=6; scene.add(m); return m; });
function cerceveCiz(){ const P=player.position, l=rol==="aga"&&oyunAy.sak&&!cine.on?SEHIR.sakla.map(q=>[Math.hypot(q.x-P.x,q.z-P.z),q]).filter(q=>q[0]<38).sort((a,b)=>a[0]-b[0]):[]; cerceve.forEach((m,i)=>{ const q=l[i]; m.visible=!!q; if(!q) return; m.geometry=CERCEVE[q[1].tur]; m.position.set(q[1].x,walkY(q[1].x,q[1].z),q[1].z); m.rotation.y=q[1].a; m.material.opacity=.75*Math.min(1,(38-q[0])/14); }); }       // Karabasan saklanılan yerleri duvarın ardından da görür
function tusQ(){ if(!state.running||state.paused||state.yakala>0) return; if(rol==="aga") return gucIste(0); for(let k=1;k<EL_N;k++){ const j=(elimI+k)%EL_N; if(elim[j]!=null) return yuvaSec(j); } ses("tik"); }
function yuvaSec(i){ if(!state.running||state.paused||rol==="aga"||benDurum!==D.SAG||i===elimI&&elim[i]!=null) return; elimI=i; state.secT=.5; bildir({t:"cevir",i}); ses("tik"); }
function tusC(){ if(state.running&&!state.paused&&rol==="aga") gucIste(4); }
function tusG(){ if(state.running&&!state.paused&&rol==="aga") gucIste(3); }
function tusR(){ if(state.running&&!state.paused&&rol==="aga") gucIste(2); }
function gucIste(k){ if(hazirlik>0||golem.stun>0||gucCd[k]>0||state.golge>0){ ses("tik"); return; } bildir({t:"guc",k,r:f2(camYaw+Math.PI)}); }
function saklaKamera(dt){ const q=SEHIR.sakla[state.sak], y=walkY(q.x,q.z)+(q.tur?1.63:1.3), fx=-Math.sin(camYaw), fz=-Math.cos(camYaw), sal=state.nt?.004:.018; if(camera.near!==.1){ camera.near=.1; camera.updateProjectionMatrix(); } camera.position.set(q.x+fx*1.2,y+Math.sin(state.time*2.1)*sal,q.z+fz*1.2); camera.lookAt(camera.position.x+fx,camera.position.y-Math.sin(camPitch-.25),camera.position.z+fz); if(shake>0) shake=Math.max(0,shake-dt); return false; }
function dusGuncelle(dt){ { const h=cine.on||state.jenMini?null:hedefBul(); state.et=h&&h.length?h:null; cerceveCiz(); } jenGuncelle(dt);                                        // her karede: sayaçlar, ışık, izler
  const P=player.position, aga=rol==="aga", sag=benDurum===D.SAG;
  state.kok=Math.max(0,(state.kok||0)-dt); golem.golge=Math.max(0,(golem.golge||0)-dt); golem.ofke=Math.max(0,(golem.ofke||0)-dt); gucCd=gucCd.map(q=>Math.max(0,q-dt)); document.body.classList.toggle("ofke",aga&&golem.ofke>0);
  if(state.sak>=0){ state.nt=!!keys.Space&&state.nefes>0&&!state.kesik; nefesGoster(); state.nefes=Math.max(0,Math.min(100,state.nefes+dt*(state.nt?-13:12))); if(state.nefes<=0&&!state.kesik){ state.kesik=true;  } if(state.nefes>30) state.kesik=false; } else { state.nt=false; state.kesik=false; if(nefesOnce||document.body.classList.contains("soluk")) nefesGoster(); }
  if(!aga&&sag&&oyunAy.esy&&hazirlik<=0){ if(state.fener&&state.sak<0){ state.pil=Math.max(0,state.pil-dt*.75); if(state.pil<=0){ state.fener=false; ses("tik"); alertMsg("Fenerin pili bitti","bad"); } } else state.pil=Math.min(Math.max(12,state.pil),state.pil+dt*.8); }
  const inn=!(golem.golge>0)||state.yakala>0; if(golem.inner.visible!==inn){ golem.inner.visible=inn; } if(!inn&&(state.duman=(state.duman||0)-dt)<=0){ state.duman=.05; const p=golem.g.position; burst(p.x,1+Math.random()*4,p.z,0x08080c,3); }
  const yan=[]; let mot=99; const sonuk=golem.gece>0; for(const q of jenler){ const d=Math.hypot(q.x-P.x,q.z-P.z); if(q.g) q.g.visible=!sonuk; if(q.d===1&&!sonuk){ for(const l of q.l) yan.push([Math.hypot(l.x-P.x,l.z-P.z),l.x,5.6,l.z]); yan.push([d,q.x,2.6,q.z]); mot=Math.min(mot,d); } } motorSes(mot); yan.sort((a,b)=>a[0]-b[0]); LAMBA_M.opacity=.17+.04*Math.random()*(Math.random()<.1?3:1);
  lambaI.forEach((l,i)=>{ const q=yan[i]; if(q&&q[0]<48){ l.position.set(q[1],q[2],q[3]); l.intensity=15; } else l.intensity=0; });
  for(const q of yerde){ q.m.rotation.y+=dt*1.2; const d=Math.hypot(q.x-P.x,q.z-P.z); q.g.visible=d<40; q.h.material.opacity=aga?0:.34*Math.min(1,Math.max(0,(22-d)/8)); }
  for(let i=tuzlar.length-1;i>=0;i--) if((tuzlar[i].t-=dt)<=0){ scene.remove(tuzlar[i].g); tuzlar.splice(i,1); }
  for(const q of kanlar) if(q.t>0&&(q.t-=dt)<3) q.t>0?q.g.scale.set(q.s*q.t/3,1,q.s*q.t/3):q.g.visible=false;
  V.forEach(v=>{ if(!v.k||!v.yara||v.durum!==D.SAG||v.sak) return; const p=v.k.g.position; v.kanT=(v.kanT||0)-dt; if(v.kanT<=0&&(v.kx===undefined||Math.hypot(p.x-v.kx,p.z-v.kz)>1.1)){ v.kanT=.18; v.kx=p.x; v.kz=p.z; if(p.y<1) kanDamla(p.x,p.z); } });
}
const IKON=[                                                     // yuvalardaki küçük çizimler: fişek, tuz, sargı, pil, ilaç, enerji içeceği
  '<rect x="16" y="13" width="8" height="22" rx="2" fill="#a8241a"/><rect x="16" y="13" width="8" height="4" fill="#5a1410"/><path d="M20 3c4 4 4 8 0 10c-4-2-4-6 0-10z" fill="#f2a43c"/><path d="M20 7c2 2 2 4 0 6c-2-2-2-4 0-6z" fill="#ffe08a"/>',
  '<rect x="14" y="8" width="12" height="7" rx="2" fill="#8f8a82"/><circle cx="18" cy="11.5" r="1.1" fill="#222"/><circle cx="22" cy="11.5" r="1.1" fill="#222"/><path d="M13 15h14l-2 19H15z" fill="#ece6da"/><path d="M15 26h10" stroke="#b9b2a5" stroke-width="1.5"/>',
  '<circle cx="17" cy="20" r="10" fill="#efe9dc"/><circle cx="17" cy="20" r="6.5" fill="none" stroke="#cfc7b8" stroke-width="1.2"/><circle cx="17" cy="20" r="3" fill="#a69d8d"/><path d="M25 25l11 5-2 4-11-5z" fill="#efe9dc"/><path d="M15 16h4v8h-4zM13 18h8v4h-8z" fill="#b8281c"/>',
  '<rect x="9" y="13" width="21" height="14" rx="2" fill="#2e2e2e" stroke="#e6decd" stroke-width="1.5"/><rect x="30" y="17" width="3" height="6" rx="1" fill="#e6decd"/><rect x="11.5" y="15.5" width="11" height="9" fill="#d8b230"/><path d="M26 18v4M24 20h4" stroke="#e6decd" stroke-width="1.4"/>',
  '<g transform="rotate(-35 20 20)"><rect x="8" y="14.5" width="24" height="11" rx="5.5" fill="#ece6da"/><path d="M20 14.5h6.5a5.5 5.5 0 0 1 0 11H20z" fill="#b0281c"/></g><circle cx="11" cy="30" r="2" fill="#ece6da" opacity=".7"/>',
  '<rect x="13" y="7" width="14" height="27" rx="3" fill="#24764a"/><rect x="14.5" y="7" width="11" height="2" rx="1" fill="#c9d2cb"/><rect x="13" y="30" width="14" height="2" fill="#16502f"/><path d="M21.5 13l-5 8.5h3.6l-2.4 8 6-10h-3.6z" fill="#f2e04a"/>'];
function yuvaCiz(aga){ const k=el("slotlar"); k.hidden=aga||benDurum!==D.SAG||!state.running; if(k.hidden) return; const h=elim.map((e,i)=>`<div class="sl${i===elimI?" sec":""}${e==null?" bos":""}" data-i="${i}"><kbd>${i+1}</kbd>${e==null?"":`<svg viewBox="0 0 40 40">${IKON[e]}</svg><em>${ESYA[e]}</em>`}</div>`).join(""); if(k._h!==h){ k._h=h; k.innerHTML=h; } }
let nefesOnce=false;
function nefesGoster(){                                           // saklanırken nefes: ortada gösterge, ekran kararır, sesler boğuklaşır
  const nt=state.sak>=0&&state.nt, b=document.body; b.classList.toggle("nefesTut",nt); b.classList.toggle("soluk",state.sak>=0&&!!state.kesik);
  if(nt!==nefesOnce){ nefesOnce=nt; const c=AU.ctx; if(c){ const t=c.currentTime; if(AU.bog) AU.bog.frequency.setTargetAtTime(nt?520:20000,t,nt?.06:.25); try{ nt?hiss(900,2400,t,.28,"bandpass",1.2,.05):hiss(2200,500,t,state.kesik?.9:.45,"bandpass",.9,state.kesik?.16:.07); }catch(_){} } }
  if(state.sak<0) return; tusYaz("nefesY",state.kesik?"Soluklanıyorsun, bekle":nt?"Nefesini tutuyorsun":"Nefesini tutmak için Space basılı tut");
  const i=el("nefesB").firstElementChild; i.style.transform=`scaleX(${state.nefes/100})`; i.classList.toggle("az",state.nefes<30);
}
function dusHud(aga){ yuvaCiz(aga);                                            // düğmeler ve sağ alttaki yazı
  const sag=benDurum===D.SAG, yak=!aga&&sag?(state.sak>=0?"Çık":state.et?state.et[2]:""):""; state.yakinE=yak;
  if(TOUCH){ const cd=(id,ad,k)=>{ put(id,gucCd[k]>0?String(Math.ceil(gucCd[k])):ad); el(id).classList.toggle("bos",gucCd[k]>0); }; if(aga){ if(state.et){ put("tE",state.et[2]); el("tE").classList.remove("bos"); } else cd("tE","Tuzak",1); cd("tQ","Süzül",0); cd("tR","Öfke",2); cd("tG","Gece",3); cd("tC","Lanet",4); } else { put("tE",yak); el("tE").classList.remove("bos"); put("tQ","Değiş"); put("tA",elim[elimI]!=null?ESYA[elim[elimI]]:"Boş"); put("tJ",state.sak>=0?"Nefes":"Zıpla"); el("tJ").style.display=sag?"":"none"; } el("tE").hidden=!aga&&!yak; el("tQ").hidden=!aga; el("tR").hidden=!aga; el("tG").hidden=!aga; el("tC").hidden=!aga; }
  el("st").classList.toggle("nefes",state.sak>=0); if(state.sak>=0) el("st").firstElementChild.style.transform=`scaleX(${state.nefes/100})`;
  const R=(t,ad,cd,ek)=>TOUCH?"":`<div class="r${cd>0?" bos":""}${ek==="etkin"?" etkin":""}"><b>${t}</b><span>${ad}</span><em>${cd>0?Math.ceil(cd):ek||""}</em></div>`, D_=s=>s?`<div class="d">${s}</div>`:"";
  if(aga){ if(hazirlik>0) return D_(`Uyanıyorsun ${Math.ceil(hazirlik)}`); const P=player.position;
    return [R("Sol tık","Vur",vurCd),R("Sağ tık","Lanet",gucCd[4]),R("Q","Süzül",gucCd[0],golem.golge>0?"etkin":""),R("E","Tuzak",gucCd[1]),R("R","Öfke",gucCd[2],golem.ofke>0?"etkin":""),R("G","Gece",gucCd[3],golem.gece>0?"etkin":""),R("F","Dinle",dinleCd),D_(golem.stun>0?"Sersemledin":aydinlik(P.x,P.z)?"Işık seni yavaşlatıyor":"")].join(""); }
  if(!sag) return "";
  return [R("Sol tık",elim[elimI]!=null?ESYA[elim[elimI]]:"Yuva boş",0),R("1 2 3","Yuva seç",0),R("Q","Sıradaki",0),R("F","Fener",0,oyunAy.esy?`%${Math.ceil(state.pil)}`:""),D_([state.yara?`Yaralısın, can %${state.can??100}`:"",state.lanet>0?"Lanetlendin":"",state.boost>0?"Hızlısın":""].filter(Boolean).join(" · "))].join("");
}
const dusOrta=aga=>aga?(state.et&&!TOUCH?`E basılı tut: ${state.et[3]}`:""):benDurum!==D.SAG?"":state.sak>=0?(TOUCH?"":"Çık: E"):state.et&&!TOUCH?(state.et[3]==="Elin dolu"?"Elin dolu":`E${state.et[0]?" basılı tut":""}: ${state.et[3]}`):state.kok>0?"Kımıldayamıyorsun":"";
// ---------- Ani korku: ara sıra yüz yüze gelirsin; uyurgezere çarpınca daha kısa, kenardan ve kısık sesli ----------
const KORK_T=[.6,.85], korkYuz=new THREE.Group(), yuzA=cene.clone(), yuzN=new THREE.Group(); yuzA.position.set(0,0,0); yuzA.visible=true; korkYuz.add(yuzA,yuzN); korkYuz.visible=false; scene.add(korkYuz);
{ // Karabasan: kapüşon, kor gibi gözler, ekrana uzanan pençeler
  const KF=new THREE.MeshStandardMaterial({color:0x030304,roughness:1,side:THREE.DoubleSide}), TEN=new THREE.MeshStandardMaterial({color:0x35332f,roughness:.8}), TIR=new THREE.MeshStandardMaterial({color:0x14110e,roughness:.5});
  const kap=new THREE.Mesh(new THREE.SphereGeometry(.62,28,18,0,Math.PI*2,0,Math.PI*.7).rotateX(-Math.PI/2),KF); kap.scale.set(1.05,1.25,1); kap.position.set(0,.06,.02); yuzA.add(kap);
  for(const sx of [-1,1]){ const g=new THREE.Mesh(new THREE.SphereGeometry(.017,12,10),kGlow); g.position.set(sx*.12,.07,.4); g.scale.set(1.3,.8,.5); yuzA.add(g);
    const el_=new THREE.Group(); el_.position.set(sx*.4,-.36,.5); el_.rotation.set(-.2,0,sx*.75); yuzA.add(el_); const av=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),TEN); av.scale.set(1.1,.6,1.3); el_.add(av);
    for(let i=0;i<4;i++){ const f=new THREE.Group(); f.position.set((i-1.5)*.05,.04,.08); f.rotation.set(-.9-.15*i,0,-sx*(i-1.5)*.18); el_.add(f); const k=new THREE.Mesh(new THREE.CapsuleGeometry(.016,.32,3,6),TEN); k.position.y=.18; f.add(k); const t=new THREE.Mesh(new THREE.ConeGeometry(.014,.12,5),TIR); t.position.y=.4; f.add(t); } } }
{ // uyurgezer: solgun, gözleri geriye kaymış, ağzı aralık bir komşu
  const q=beden(); q.ek(yuzYont(0x8f8c88,.35,1.2),0,0,0,0,{s:[.5,.5,.5]}); mesh(q.bitir(),YAG,0,0,0,yuzN);
  for(const sx of [-1,1]){ const g=new THREE.Mesh(new THREE.SphereGeometry(.052,14,10),new THREE.MeshStandardMaterial({color:0xd8d6cc,roughness:.25})); g.position.set(sx*.122,.062,.3); g.scale.set(1,.72,.55); yuzN.add(g); }
  const sac=new THREE.Mesh(new THREE.SphereGeometry(.53,26,16,0,Math.PI*2,0,1.25),new THREE.MeshStandardMaterial({color:0x15110e,roughness:1})); sac.scale.set(.8,1.05,.95); sac.position.set(0,.06,-.04); sac.rotation.x=-.3; yuzN.add(sac);
  for(let i=0;i<9;i++){ const t=new THREE.Mesh(new THREE.CapsuleGeometry(.012,.36,3,5),sac.material); t.position.set((i-4)*.06,.24-Math.abs(i-4)*.02,.24-Math.abs(i-4)*.035); t.rotation.set(.25,0,(i-4)*.06); yuzN.add(t); } }
korkYuz.traverse(o=>{ o.receiveShadow=o.castShadow=false; }); yuzN.visible=false;
const korkBitir=()=>{ state.kork=0; korkYuz.visible=false; spot.color.setHex(0xffe6c4); document.body.classList.remove("kork"); };
function korkut(tam){
  if(rol==="aga"||benDurum!==D.SAG||state.yakala>0||state.kork>0||state.kurtul>0) return false; urkBitir(); state.korkTam=tam?1:0; state.kork=KORK_T[state.korkTam]; state.korkYan=Math.random()<.5?-1:1; yuzA.visible=tam; yuzN.visible=!tam; ses(tam?"korkTam":"korkAz"); if(tam){ shake=.35; document.body.classList.add("kork"); } try{ navigator.vibrate&&navigator.vibrate(tam?260:90); }catch(_){} return true;
}
function korkGuncelle(dt){                                       // kamera ve fener yerleştikten sonra çağrılır
  const P=player.position, gp=golem.g.position, sakin=rol!=="aga"&&benDurum===D.SAG&&hazirlik<=0&&!state.kacis&&golem.mode!=="chase"&&Math.hypot(gp.x-P.x,gp.z-P.z)>20&&!(state.yakala>0);
  if(sakin&&(state.korkT-=dt)<=0){ state.korkT=55+Math.random()*70; korkut(true); }                 // gerçek tehlike yokken, 55-125 saniyede bir
  if(!(state.kork>0)) return; state.kork-=dt; if(state.kork<=0||state.yakala>0||benDurum!==D.SAG) return korkBitir();
  const tam=state.korkTam, u=KORK_T[tam]-state.kork, h=1-Math.exp(-(u+.03)*22), d=tam?1.3-h*.72:1.7-h*.62, t=tam?.035:.012;
  if(camera.near!==.1){ camera.near=.1; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); korkYuz.quaternion.copy(camera.quaternion); korkYuz.rotateZ(Math.sin(u*43)*.05+(tam?0:state.korkYan*.22));
  korkYuz.position.set((tam?0:state.korkYan*Math.min(.3,.2*camera.aspect))+(Math.random()-.5)*t,.02+(Math.random()-.5)*t,-d).applyMatrix4(camera.matrixWorld); korkYuz.scale.set(.57,.57*(.95+.14*h+Math.sin(u*39)*.03),.57); korkYuz.visible=true;
  spot.intensity=tam?4.6:2.6; spot.color.setHex(tam?0xff8f7a:0xc9d4e6); spot.position.set(0,-.6,.15).applyMatrix4(camera.matrixWorld); spot.target.position.copy(korkYuz.position); spot.target.updateMatrixWorld();
}
