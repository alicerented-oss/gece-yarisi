// ---------- Oyuncunun ekranı ----------
const V=new Map();                                               // öteki oyuncular ve ben: {id,ad,kar,rol,k:görüntü,hedef konum,...}
let items=[], kafesler=[], agaKim=null, agaHedef={x:0,y:0,z:0,r:0,hiz:0,vur:0}, izleId=null, yaymaT=0, hazirlik=0, benDurum=D.SAG, benKafes=-1, benKt=0, dinleCd=0, dinleT=0, vurCd=0, izT=0, rippleT=0;
const gece={far:46,renk:new THREE.Color(0x121a22)};
// Uzaktan görünen ışık sütunu: çatıların üstünde, kenarları sise karışan yumuşak bir hüzme
const isikKolon=(()=>{ const U={c:{value:new THREE.Color(0xff3a20)},o:{value:0},t:{value:0}}, m=new THREE.ShaderMaterial({uniforms:U,transparent:true,side:THREE.FrontSide,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,
  vertexShader:"varying vec3 vN,vV,vP; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vP=position; vN=normalize(normalMatrix*normal); vV=-normalize(p.xyz); gl_Position=projectionMatrix*p; }",
  fragmentShader:"uniform vec3 c; uniform float o,t; varying vec3 vN,vV,vP; float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } void main(){ float e=pow(max(0.,dot(normalize(vN.xz),normalize(vV.xz))),3.2), y=(vP.y+25.)/50.; float s=.55+.9*n(vec2(vP.x*1.4+t*.1,vP.y*.13-t*.35))*(.5+n(vec2(vP.x*3.,vP.y*.4+t*.2))); gl_FragColor=vec4(c*e*s*o*smoothstep(0.,.07,y)*pow(1.-y,1.5)*1.5,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}"});
  m.color=U.c.value; m.userData.sol=true; const g=new THREE.Mesh(new THREE.CylinderGeometry(3.1,1.5,50,32,1,true),m); g.onBeforeRender=()=>{ U.o.value=m.opacity; U.t.value=state.time; m.uniformsNeedUpdate=true; }; g.position.y=25; g.visible=false; g.renderOrder=4; scene.add(g); return g; })();
const siluet=new THREE.MeshBasicMaterial({color:0xeee4d6,transparent:true,opacity:.62,depthTest:false,depthWrite:false,fog:false,toneMapped:false}), siluetS=siluet.clone(); siluetS.opacity=.24;       // dinleyince duvarların ardından karakterin kendi biçimi
function fener(on=!state.fener){ if(on&&state.pil<3){ ses("tik"); alertMsg("Pil bitti, yerden yenisini bul","bad"); return; } state.fener=on; ses("tik"); }

// gece ışığı bir kez kurulur; şehrin gündüzü yoktur
scene.background.copy(gece.renk); scene.fog.color.copy(gece.renk); scene.fog.near=5; scene.fog.far=gece.far; sun.color.setHex(0x8fa8d8); sun.intensity=.95; sun.castShadow=false; hemi.intensity=.62; hemi.groundColor.setHex(0x3a4048); renderer.toneMappingExposure=1.25; renderer.setPixelRatio(Math.min(pixelRatio,1.25));
spot.visible=dolunay.visible=mumIsik.visible=tunelIsik.visible=agaGoz.visible=true; spot.castShadow=true; mumIsik.intensity=0;

function kisiSil(v){ if(v.k){ scene.remove(v.k.g); v.k.g.traverse(o=>{ if(o.isSprite){ if(o.material.map!==HALE) o.material.map.dispose(); o.material.dispose(); } }); v.k=null; } }
function sahneTemizle(){
  dusTemizle();
  V.forEach(kisiSil); V.clear(); npcs.forEach(n=>scene.remove(n.g)); npcs.length=0; items.forEach(q=>{ scene.remove(q.g); disposeTree(q.g); }); items=[]; kafesler.forEach(q=>{ scene.remove(q.g); q.g.traverse(o=>{ if(o.isMesh) o.geometry.dispose(); }); }); kafesler=[];
  ucanlar.forEach(u=>scene.remove(u.m)); ucanlar.length=0; urkBitir(); urk.t=12; yuzBitti(); tunel.g.visible=false; tunelIsik.intensity=0; mumIsik.intensity=0; isikKolon.visible=false; golem.alive=false; golem.g.visible=false; golem.mode="patrol"; golem.stun=0;
  Object.assign(state,{yakala:0,kurtul:0,buldu:0,kacis:false,kacT:0,gerilim:0,yavas:0,tut:0}); document.body.classList.remove("yakala","sersem","tutsak"); el("kara").style.opacity=0; el("kara").style.background="#000"; document.querySelectorAll("#eller svg").forEach(q=>q.classList.remove("on")); el("alma").classList.remove("on"); hemi.color.setHex(0xffeccc); scene.background.copy(gece.renk); scene.fog.color.copy(gece.renk); rol="halk";
}
function yuzBitti(){ korkBitir(); cene.visible=false; geceAga.yuz.visible=true; cene.scale.set(1,1,1); agaGoz.position.z=0; golem.inner.rotation.set(0,0,0); }

function olay(m){                                               // hakemden gelen her şey
  const v=m.o!==undefined&&!Array.isArray(m.o)?V.get(m.o):null, beni=m.o===ben&&m.o!==undefined, ad=v?v.ad:"", aga=rol==="aga";
  if(state.running&&dusOlay(m,v,beni,ad,aga)) return;
  switch(m.t){
  case "oda": odaCiz(m); break;
  case "hazirlan": el("durumYazi").textContent="Sokaklar kuruluyor"; break;
  case "bekle": el("durumYazi").textContent="Oyun sürüyor, sonraki geceye katılacaksın"; break;
  case "basla": oyunKur(m); break;
  case "s": if(state.running) goruntuAl(m); break;
  case "vur": agaHedef.vur=VURUS_HAZIR+.22; elIsigi(.5); if(aga) state.fovK=-11; ses("aga",golem.g.position.x,golem.g.position.z); break;
  case "kablo": kabloOlay(m,aga); if(!aga) golem.kabT=.6; break;
  case "iska": { const gp=agaYer(), r=agaYon(); if(aga){ state.fovK=6; } ses("savurma",gp.x,gp.z); savur(gp.x+Math.sin(r)*2.3,gp.y+1.5,gp.z+Math.cos(r)*2.3,r,0x4a4540,0xb8b0a4,.9); } break;
  case "gordu": golem.mode="chase"; if(beni){ alertMsg("Karabasan seni gördü","bad");  } break;
  case "kaybetti": golem.mode="patrol"; if(!aga) alertMsg("Karabasan izini kaybetti"); break;
  case "yakala": if(v){ v.durum=D.YAKALANDI; v.yara=v.sak=false; } if(beni||aga){ state.kav=0; document.body.classList.remove("kavrandi"); } if(beni){ state.yara=state.kok=0; state.sak=-1; document.body.classList.remove("sakli"); yakalandi(); } else { if(v&&v.k){ const p=v.k.g.position; ses("ciglik",p.x,p.z); burst(p.x,2,p.z,0x3a0606,26); } alertMsg(aga?`${ad} elinde`:`${ad} yakalandı`,"bad"); if(aga&&!cine.on&&v) agaAnBasla(v); shake=Math.max(shake,aga?.35:.1); } break;
  case "kafes": if(v) v.durum=D.KAFES; if(beni){ const q=kafesler[m.k]; benDurum=D.KAFES; benKafes=m.k; state.yakala=0; yuzBitti(); document.body.classList.remove("yakala"); document.body.classList.add("tutsak"); player.position.set(q.x,walkY(q.x,q.z),q.z); state.vy=0; el("kara").style.opacity=0; state.kafesAn=KAFES_AN; state.kafesF=[m.fx??q.x,m.fz??q.z,m.k]; ses("kepenk",q.x,q.z); } else { if(m.fx!==undefined) burst(m.fx,2,m.fz,0x050507,40); const q=kafesler[m.k]; if(q){ burst(q.x,2.5,q.z,0x050507,40); ses("kepenk",q.x,q.z); } if(!aga) feed(`${ad} kafese kapatıldı`); } break;
  case "birak": if(v) v.durum=D.SAG; if(beni){ benDurum=D.SAG; benKafes=-1; document.body.classList.remove("tutsak"); player.position.set(m.x,walkY(m.x,m.z),m.z); izleId=null; const k=V.get(m.kim); banner("Serbestsin",k?`${k.ad} seni çıkardı`:""); ses("gicirti"); } else feed(`${ad} kafesten çıktı`); break;
  case "gitti": if(v) v.durum=D.GITTI; if(beni){ state.yakala=0; yuzBitti(); document.body.classList.remove("yakala","tutsak"); benDurum=D.GITTI; el("kara").style.opacity=0; banner("Aklını yitirdin",izlenecek().length?"Sabah kalkacaksın ama uyanmayacaksın. Arkadaşlarını izliyorsun":"Sabah kalkacaksın ama uyanmayacaksın"); } else feed(`${ad} aklını yitirdi, artık o da bir uyurgezer`); break;
  case "kacti": if(v) v.durum=D.KACTI; if(beni){ state.kurtul=1.3; ses("kurtulus"); } else { feed(`${ad} tünele ulaştı`); } break;
  case "tut": burst(m.x,2,m.z,0x2a0505,18); if(beni){ state.tut=m.n; state.yavas=.7; shake=.4; ses("tutma"); korkut(false,"uyurgezer"); alertMsg(`Tutuldun ${m.n}/${TUT_AZAMI}`,"bad"); } break;
  case "ele": burst(m.x,2,m.z,0x8a93a5,22); if(beni){ korkut(false,"uyurgezer"); shake=.35; alertMsg("Uyurgezer aklından bir parça aldı ve seni ele verdi","bad"); } else ses("ciglik",m.x,m.z); break;
  case "iz": isikKolon.position.x=m.x; isikKolon.position.y=25; isikKolon.position.z=m.z; izT=4.5; alertMsg("Bir ses duydun"); ses("cinla"); break;
  case "bul": { state.buldu=m.n; state.bulunan.push(m.k); const q=items.find(q=>q.k===m.k); if(q){ scene.remove(q.g); disposeTree(q.g); items.splice(items.indexOf(q),1); } ses("bul",aga?m.x:undefined,m.z); burst(m.x,2,m.z,0xcdd8f2,20); if(aga) alertMsg(`${PARCA_AD[m.k]} bulundu`,"bad"); else { banner(`${PARCA_AD[m.k]} ${m.n}/${oyunN}`,PARCA_ANI[m.k]); bannerT=5; } break; }
  case "kacis": kacisKur(m); break;
  case "dinle": if(aga) dinleT=3.6; else { alertMsg("Karabasan dinliyor, kıpırdama","bad");  } break;
  case "fisek": ucanFisek(m); break;
  case "patla": ucanlar.forEach(u=>{ u.bitti=true; }); patla(...m.p); break;
  case "sersem": golem.stun=3.4; golem.mode="patrol"; ses("aga",golem.g.position.x,golem.g.position.z); if(aga){ alertMsg("Fişek gözünü kör etti","bad"); shake=.5; } else feed("Karabasan sersemledi"); break;
  case "agabot": agaKim=null; feed("Karabasan'ı oynayan ayrıldı, artık kendi başına"); break;
  case "cikti": { const q=V.get(m.o); if(q&&state.running){ feed(`${q.ad} ayrıldı`); kisiSil(q); V.delete(m.o); } break; }
  case "son": sonuc(m); break;
  }
}
function oyunKur(m){
  sahneTemizle(); lobiTemizle(); sehirKur(m.s[0]|0,Math.max(60,Math.min(ARENA_MAX,+m.s[1]||92))); agaKim=m.aga; rol=m.aga===ben?"aga":"halk"; document.body.classList.toggle("aga",rol==="aga"); document.body.classList.add("oyunda");
  for(const [id,ad,kar,x,z] of m.o){ const v={id,ad,kar,rol:id===m.aga?"aga":"halk",durum:D.SAG,x,y:0,z,r:Math.PI,fener:true,kos:false,kafes:-1,kt:0,k:null,hiz:0}; V.set(id,v); if(v.rol==="halk"){ v.k=kisiYap(kar); v.k.g.position.set(x,walkY(x,z),z); if(id!==ben&&rol!=="aga"){ v.isim=yazi(ad); v.isim.scale.multiplyScalar(1/IB); v.k.g.add(v.isim); } if(id===ben) v.k.fen.visible=false; } }
  el("feed").replaceChildren(); finalKapat(); dusKur(m); items=m.i.map(([k,x,z])=>kavanoz(k,x,z)); kafesler=m.k.map(([x,z,a])=>kafesYap(x,z,a)); [agaHedef.x,agaHedef.z,agaHedef.r]=m.a; agaHedef.y=0; golem.g.position.set(m.a[0],0,m.a[1]); golem.g.rotation.y=m.a[2]; golem.alive=golem.g.visible=true;
  const b=V.get(ben); if(rol==="aga"){ player.position.set(m.a[0],walkY(...m.a),m.a[1]); camYaw=m.a[2]+Math.PI; gece.far=58; } else if(b){ player.position.set(b.x,walkY(b.x,b.z),b.z); camYaw=0; gece.far=46; }
  player.rotation.y=camYaw+Math.PI; camPitch=.3; hazirlik=HAZIRLIK; benDurum=b?D.SAG:D.GITTI; benKafes=-1; izleId=null; dinleCd=dinleT=vurCd=izT=0; kamSon.set(1e9,0,0); scene.fog.far=gece.far; hemi.intensity=rol==="aga"?1:.8; hemi.color.setHex(rol==="aga"?0xffb49a:0xffeccc); dolunay.intensity=rol==="aga"?9:2; dolunay.distance=rol==="aga"?26:11;
  Object.assign(state,{running:true,paused:false,time:0,stamina:100,tired:false,vy:0,onGround:true,fener:rol!=="aga",fisilti:8}); for(const k in keys) keys[k]=false; joyReset(); ekranKapat(); lastT=performance.now();
  put("tA",rol==="aga"?"Vur":"Fişek"); el("tF").textContent=rol==="aga"?"Dinle":"Fener";
  if(rol==="aga") banner("Karabasan sensin",`${oyunN} eşyayı bulmadan hepsini yakala`); else banner(SEHIR.ad,`Deniz'in ${oyunN} eşyasını bulun${state.jg?`, ${state.jg} jeneratörü çalıştırın`:""}`);
  feed(rol==="aga"?(TOUCH?"Süzülünce duvarlardan geçersin. Işık seni yavaşlatır.":"Güçlerin sağ altta. Lanetle yavaşlat, dört metreden atıl."):(TOUCH?"Işık ve koşu sesi onu çeker.":"Işık ve koşu sesi onu çeker. E ile al, çalıştır, saklan.")); if(!opt.sfx&&!opt.mus) setTimeout(()=>alertMsg(TOUCH?"Ses kapalı. Menüdeki ses ayarından aç":"Ses kapalı. Açmak için M","bad"),1500); ses(rol==="aga"?"uyanis":"fisilti"); cineBasla();
}
function goruntuAl(m){
  hazirlik=m.h;
  for(const [id,x,y,z,r,f,d,k,kt,b,sar,sec,can,akil] of m.p){ const v=V.get(id); if(!v) continue; Object.assign(v,{x,y,z,r,fener:!!(f&1),kos:!!(f&2),yara:!!(f&4),sak:!!(f&8),is:f>>4&7,lan:!!(f&128),durum:d,kafes:k,kt,can:can??100,akil:akil??100}); if(id===ben){ state.can=can??100; state.akil=akil??100; elim=b; if(sec!==undefined&&!(state.secT>0)) elimI=sec; sarim=sar; benKt=kt; state.yara=f&4?1:0; } }
  const a=m.a; agaHedef.x=a[0]; agaHedef.y=a[1]; agaHedef.z=a[2]; agaHedef.r=a[3]; golem.stun=a[5]; vurCd=a[6]; golem.golge=a[8]; golem.ofke=a[9]; gucCd=a[10]; golem.gece=a[11]||0; golem.kav=a[12]??null; golem.isik=!!a[13]; state.ara=m.ar||0; if(m.j) m.j.forEach((v,i)=>{ const q=jenler[i]; if(!q) return; if(typeof v==="string"){ q.ac=0; q.a=+v.slice(1); } else q.ac=v; }); if(agaKim===null) golem.mode=a[4]&&a[7]===ben?"chase":"patrol";
  const var_=new Set(); for(const [id,x,z,r,mo,s] of m.n){ var_.add(id); let n=npcs.find(q=>q.id===id); if(!n){ const g=new THREE.Group(), inner=new THREE.Group(); inner.scale.setScalar(1.12); g.add(inner); g.scale.setScalar(IB); scene.add(g); n={id,g,inner,t:Math.random()*9,...kisiGiydir(inner,mo&3)}; insanN(n,mo); n.lL.rotation.x=.12; n.lR.rotation.x=-.1; g.position.set(x,walkY(x,z),z); npcs.push(n); } n.x=x; n.z=z; n.r=r; n.s=s; }
  for(let i=npcs.length-1;i>=0;i--) if(!var_.has(npcs[i].id)){ scene.remove(npcs[i].g); npcs.splice(i,1); }
  for(const [k,ac] of m.i){ const q=items.find(q=>q.k===k); if(q) q.ac=ac; } m.k.forEach((ac,i)=>{ if(kafesler[i]) kafesler[i].ac=ac; });
}
// ---------- Fişek ----------
const ucanlar=[], BIB_G=new THREE.CapsuleGeometry(.09,.34,4,8), BIB_M=new THREE.MeshStandardMaterial({color:0xb01a10,roughness:.35,emissive:0x400804});
function ucanFisek(m){ const g=mesh(BIB_G,BIB_M,...m.p); ucanlar.push({m:g,p:[...m.p],v:[...m.v],t:0}); ses("at",m.p[0],m.p[2]); const v=V.get(m.o); if(v) v.atT=.25; }
function updateUcan(dt){ for(let i=ucanlar.length-1;i>=0;i--){ const u=ucanlar[i]; if(u.bitti||ucur(u,dt)){ if(!u.bitti) patla(...u.p); scene.remove(u.m); ucanlar.splice(i,1); continue; } u.m.position.set(...u.p); u.m.rotation.x+=dt*14; } }
const fisekHiz=()=>{ const f=[-Math.sin(camYaw)*Math.cos(camPitch-.3),Math.sin(.3-camPitch)+.14,-Math.cos(camYaw)*Math.cos(camPitch-.3)]; return f.map(q=>q*30); };
function eylem(){                                                // sol tık / büyük düğme
  if(!state.running||cine.on||state.paused||state.yakala>0) return;
  if(state.jenMini) return jenVur(); if(state.kablo) return kabloTut(true); if(rol==="aga"){ if(state.kav>0) return cirpin(); if(golem.stun>0) return silkin(); if(golem.stun<=0&&hazirlik<=0) bildir({t:"vur",r:f2(camYaw+Math.PI)}); return; }
  if(benDurum!==D.SAG){ izleSonraki(); return; } const e=elim[elimI]; if(e==null||state.sak>=0){ ses("tik"); return; } if(e!==0){ bildir({t:"kullan"}); return; }
  const P=player.position; bildir({t:"kullan",p:[P.x+Math.cos(camYaw)*.5,P.y+1.4,P.z-Math.sin(camYaw)*.5].map(f2),v:fisekHiz().map(f2)});
}
function ikinci(){ if(!state.running||state.paused) return; if(rol==="aga"){ if(dinleCd<=0&&hazirlik<=0){ dinleCd=12; bildir({t:"dinle"}); } } else if(benDurum===D.SAG) fener(); else izleSonraki(); }
const izlenecek=()=>[...V.values()].filter(v=>v.k&&v.id!==ben&&v.durum===D.SAG);
function izleSonraki(){ if(benDurum===D.KAFES||benDurum===D.YAKALANDI) return; const l=izlenecek(); if(l.length) izleId=l[(l.findIndex(v=>v.id===izleId)+1)%l.length].id; }

// ---------- Kaçış ----------
function kacisKur(m){
  state.kacis=true; state.kacT=0; state.sak=-1; document.body.classList.remove("sakli"); Object.assign(tunel,{x:m.x,z:m.z,a:m.a}); tunelKoy(m.x,m.z,m.a); urkBitir(); shake=.6; ses("uyanis");
  isikKolon.position.x=m.x; isikKolon.position.y=25; isikKolon.position.z=m.z; if(rol==="aga"){ banner("Uyanıyorlar","Tünelden önce yakala"); } else banner("Uyan","Işık tüneline koş");
}
// ---------- Yakalanma: son görüntü Ağa'nın yüzü ----------
const YAKALA_T=2.9;
function yakalandi(){
  if(state.yakala>0) return; urkBitir(); benDurum=D.YAKALANDI; const P=player.position; let a=Math.atan2(P.x-golem.g.position.x,P.z-golem.g.position.z); for(let i=0;i<16;i++){ const b=a+(i%2?1:-1)*Math.ceil(i/2)*.39; if(clearLine(P.x,P.z,P.x-Math.sin(b)*4.8,P.z-Math.cos(b)*4.8,1,0)){ a=b; break; } } golem.g.position.set(P.x-Math.sin(a)*4,0,P.z-Math.cos(a)*4);
  state.yakala=YAKALA_T; el("alma").classList.remove("on"); document.body.classList.add("yakala"); ses("camscare"); try{ navigator.vibrate&&navigator.vibrate([700,60,900]); }catch(_){}
}
function yakalaKamera(){
  const g=golem.g, u=YAKALA_T-state.yakala, kara=el("kara").style; 
  kara.opacity=u>1.75?1:0; cene.visible=!YK.hazir; geceAga.yuz.visible=false; agaGoz.visible=true; agaGoz.position.z=.25;
  const a=Math.atan2(player.position.x-g.position.x,player.position.z-g.position.z), hamle=1-Math.exp(-(u+.04)*20), ag=Math.min(1,.35+u*7), sal=Math.exp(-u*.9);
  g.rotation.y=a; golem.inner.rotation.set(.05*hamle,0,Math.sin(u*47)*.022*sal); golem.aR.rotation.x=golem.aL.rotation.x=-2.7+Math.sin(u*31)*.12;
  cene.scale.set(1-.05*ag,.9+ag*(.12+Math.sin(u*39)*.03),1);
  const d=(7-hamle*4.2-u*.12)*.6, y=g.position.y+5.98*AB, t=.16*sal; camera.position.set(g.position.x+Math.sin(a)*d+(Math.random()-.5)*t,y-.5+(Math.random()-.5)*t,g.position.z+Math.cos(a)*d); { const yz=new THREE.Vector3(g.position.x,y,g.position.z); camera.position.lerpVectors(yz,camera.position.clone(),Math.max(.62,kamIsin(yz,camera.position,.15))); } camera.lookAt(g.position.x,y,g.position.z); camera.rotateZ(Math.sin(u*2.1)*.09);
  spot.intensity=26; spot.position.copy(camera.position); spot.position.y-=2.1; spot.target.position.set(g.position.x,y+.5,g.position.z); spot.target.updateMatrixWorld();
  if(YK.hazir){ golem.isk.b.Head.getWorldPosition(_fa); const m=Math.max(1.1,2.6-u*5); _fb.set(_fa.x+Math.sin(a)*m,_fa.y-.35,_fa.z+Math.cos(a)*m); camera.position.lerpVectors(_fa,_fb,Math.max(.5,kamIsin(_fa,_fb,.15))); camera.lookAt(_fa.x,_fa.y-.05,_fa.z); camera.rotateZ(Math.sin(u*31)*.02); }
  if(u>.3) yuzAt(1,u-.3,0);                                       // önce gövdesi üstüne gelir, sonra yüzü ekranı kaplar
}
// ---------- Her kare ----------
const _f=new THREE.Vector3(), _r=new THREE.Vector3(), mv=new THREE.Vector3(), _h=new THREE.Vector3(), _b=new THREE.Vector3(), _g=new THREE.Vector3(), kY=new Map();
const don=(a,b,k)=>{ const d=b-a; return a+Math.atan2(Math.sin(d),Math.cos(d))*k; };
function hareket(dt){
  const P=player.position, aga=rol==="aga"; if(aga&&state.agaAn||state.jenMini){ state.hiz=0; state.kosuyor=false; return; } if(!aga&&state.sak>=0){ state.hiz=0; state.kosuyor=false; state.stamina=Math.min(100,state.stamina+dt*20); return; } _f.set(-Math.sin(camYaw),0,-Math.cos(camYaw)); _r.set(-_f.z,0,_f.x); mv.set(0,0,0);
  if(!state.paused&&!cine.on){ if(keys.KeyW||keys.ArrowUp) mv.add(_f); if(keys.KeyS||keys.ArrowDown) mv.sub(_f); if(keys.KeyD||keys.ArrowRight) mv.add(_r); if(keys.KeyA||keys.ArrowLeft) mv.sub(_r); }
  const an=joy.id!==null?Math.min(1,Math.hypot(joy.x,joy.y)):1; if(joy.id!==null){ mv.addScaledVector(_f,-joy.y); mv.addScaledVector(_r,joy.x); }
  const var_=mv.lengthSq()>.0001, ister=(keys.ShiftLeft||keys.ShiftRight||joy.run)&&var_; let hiz=0; if(var_) mv.normalize();
  if(aga){                                                       // yürüyen insandan hızlı, koşandan yavaş; hamlede öne atılır
    state.kosuyor=false; if(golem.stun<=0&&hazirlik<=0) hiz=agaHedef.vur>.12?16:(vurCd>0?2.4:(AGA_H+2*HK*state.buldu/oyunN)*agaHizK(P.x,P.z,golem.ofke,golem.isik))*(var_?an:0); if(agaHedef.vur>.12){ if(!var_) mv.copy(_f); V.forEach(v=>{ if(v.k&&v.durum===D.SAG&&v.k.g.position.distanceTo(P)<2.6) hiz=0; }); }
  } else {
    if(state.tired&&state.stamina>=35) state.tired=false; const k=ister&&!state.tired&&state.stamina>0&&!(state.lanet>0)&&state.akil>0; state.stamina=k?Math.max(0,state.stamina-dt*(state.boost>0?0:(benKar()===OZ.postaci?17:28)*HK)):Math.min(100,state.stamina+dt*(var_?14:24)*HK); if(k&&state.stamina<=0){ state.tired=true;  }
    state.kosuyor=k; hiz=(var_?(k?KOS:YURU*an):0)*(state.boost>0?1.45:1)*(state.yavas>0?.5:1)*(state.yara?.82:1)*(state.kok>0?0:1);
  }
  const fT=baseFov+(state.kosuyor?(camera.aspect<1?5:8):0)+(state.fovK||0); if(Math.abs(camera.fov-fT)>.05){ camera.fov+=(fT-camera.fov)*Math.min(1,dt*6); camera.updateProjectionMatrix(); }
  // süzülme: baktığın yöne uçar; kamera yukarı bakarsa yükselir, aşağı bakarsa alçalır, Space ekstra yükseltir
  if(aga&&state.golge>0){ state.golge-=dt; if(!var_) mv.copy(_f); const s=ARENA-6; hiz=SUZ; P.x=Math.max(-s,Math.min(s,P.x+mv.x*SUZ*dt)); P.z=Math.max(-s,Math.min(s,P.z+mv.z*SUZ*dt)); const zm=walkY(P.x,P.z), dik=Math.max(-1,Math.min(1,-(camPitch-.3)/.75))*14+(keys.Space?8:0); P.y=Math.max(zm,Math.min(zm+30,P.y+dik*dt)); state.vy=0; state.onGround=P.y<=zm+.01; if(state.golge<=0){ state.golge=0; bosla(P,1.25); } }
  else if(hiz){ const y0=P.y; if(aga) P.y=Math.min(P.y,walkY(P.x,P.z)); moveWithCollision(P,mv.x*hiz*dt,mv.z*hiz*dt,aga?.95:.6); P.y=y0; }       // Karabasan inerken engellerin üstünden kayıp içlerine düşmesin
  if(aga&&!(state.golge>0)&&blocked(P.x,P.z,.4)) bosla(P,1.25); if(aga) tuzIt(P,tuzlar); if(hiz) player.rotation.y=don(player.rotation.y,Math.atan2(mv.x,mv.z),Math.min(1,dt*12));
  if((!aga||!(state.kav>0)&&!(state.golge>0)&&hazirlik<=0&&!(golem.stun>0))&&keys.Space&&state.onGround&&!state.paused&&!cine.on&&state.kok<=0){ state.vy=8.6; state.onGround=false; ses("zipla"); }
  state.vy-=28*dt; P.y+=state.vy*dt; const y=aga?walkY(P.x,P.z):floorAt(P.x,P.z,.7,P.y); if(P.y<=y||state.onGround&&P.y-y<.25){ if(!state.onGround) ses("kon"); P.y=y; state.vy=0; state.onGround=true; } else state.onGround=false;
  if(hiz&&state.onGround&&!aga){ const ad=Math.floor(state.time*(state.kosuyor?12:7.5)/Math.PI); if(ad!==state.adim){ state.adim=ad; ses("adim"); } }
  state.hiz=hiz;
}
function kamera(dt){
  if(state.sak>=0&&!(state.yakala>0)) return saklaKamera(dt);
  const P=player.position, aga=rol==="aga", boy=aga?3.1:1.6, dist=aga?state.camDist+1:state.camDist, tut=benDurum===D.KAFES;
  const bas=_b.copy(P); bas.y+=boy; const sh=(camera.aspect<1?.45:.75)*(tut?0:1), hedef=_h.set(P.x+Math.cos(camYaw)*sh,P.y+boy-.1,P.z-Math.sin(camYaw)*sh); hedef.lerpVectors(bas,hedef.clone(),kamIsin(bas,hedef));
  const geri=_g.set(hedef.x+Math.sin(camYaw)*Math.cos(camPitch)*dist,Math.max(.6,hedef.y+Math.sin(camPitch)*dist+1),hedef.z+Math.cos(camYaw)*Math.cos(camPitch)*dist), oran=kamIsin(hedef,geri);
  if(!(bas.distanceTo(kamSon)<4)) state.kamO=1; kamSon.copy(bas); state.kamO=oran<state.kamO?oran:Math.min(oran,state.kamO+dt*1.9); camera.position.lerpVectors(hedef,geri,state.kamO);
  { const c=camera.position, ic=meydanKutu.some(k=>c.x>k[0]-1&&c.x<k[3]+1&&c.y>k[1]-1&&c.y<k[4]+1&&c.z>k[2]-1&&c.z<k[5]+1), yk=ic&&!(state.yakala>0)?Math.max(.1,Math.min(3.5,c.y*1.1,c.distanceTo(bas)-3)):.1; if(yk!==camera.near){ camera.near=yk; camera.updateProjectionMatrix(); } }
  if(shake>0){ shake=Math.max(0,shake-dt); const k=shake*2*Math.min(1,state.kamO*1.4); camera.position.x+=(Math.random()-.5)*k; camera.position.y+=(Math.random()-.5)*k; }
  camera.lookAt(camera.position.x+hedef.x-geri.x,camera.position.y+hedef.y+1-geri.y,camera.position.z+hedef.z-geri.z); return camera.position.distanceTo(bas)>(aga?1.4:.9);
}
function kisiler_(dt,gorunur){
  const aga=rol==="aga", P=player.position; let yakinF=null, yd=32;
  V.forEach(v=>{ const k=v.k; if(!k) return; const g=k.g, p=g.position, benim=v.id===ben; let h;
    if(benim&&benDurum===D.SAG){ const ox=p.x, oz=p.z; p.copy(P); h=state.hiz||0; g.rotation.y=state.fener&&h<.5&&!v.sak?don(g.rotation.y,camYaw+Math.PI,Math.min(1,dt*7)):h<.5?g.rotation.y:player.rotation.y; v.fener=state.fener; v.y=P.y; }
    else { const a=1-Math.exp(-dt*13), ox=p.x, oz=p.z; if(Math.hypot(v.x-p.x,v.z-p.z)>9) p.set(v.x,Math.max(v.y,walkY(v.x,v.z)),v.z); else { p.x+=(v.x-p.x)*a; p.z+=(v.z-p.z)*a; p.y+=(Math.max(v.y,walkY(v.x,v.z))-p.y)*a; } v.hiz=v.hiz*.8+.2*Math.hypot(p.x-ox,p.z-oz)/Math.max(dt,.001); h=v.hiz<.6?0:v.hiz; const yon=h>1.2?Math.atan2(p.x-ox,p.z-oz):v.r+Math.PI; g.rotation.y=don(g.rotation.y,yon,Math.min(1,dt*10)); }
    const var_=v.durum===D.SAG||v.durum===D.KAFES||v.durum===D.YAKALANDI; const geceGor=aga&&golem.gece>0&&!benim&&(v.durum===D.SAG||v.durum===D.KAFES), sakli=v.sak&&v.durum===D.SAG; g.visible=var_&&(!sakli||geceGor)&&!(benim&&(!gorunur||state.yakala>0)); if(!var_) return;
    const kosar=benim?state.kosuyor:h>YURU*1.15; k.t+=dt*(kosar?1.2:.75); const hava=p.y>floorAt(p.x,p.z,.7,p.y+.1)+.35; if(hava){ k.lL.rotation.x=-.9; k.lR.rotation.x=.5; k.aL.rotation.x=-2.2; k.aR.rotation.x=-1.6; } else animateLimbs(k,kosar?6:h*1.1,k.t); k.inner.rotation.x=v.durum===D.YAKALANDI?-.35:kosar?.16:0; k.inner.position.y=h&&!hava?Math.abs(Math.sin(k.t*10))*.1:0; if(v.vurT>0){ v.vurT-=dt; k.inner.rotation.x=-.7*v.vurT/.4; }
    if(v.fener&&v.durum===D.SAG&&!hava) k.aR.rotation.x=-1.25; if(v.atT>0){ v.atT-=dt; k.aR.rotation.x=-2.6+(.25-v.atT)*10; } if(v.durum===D.KAFES){ k.aL.rotation.x=k.aR.rotation.x=-1.5+Math.sin(k.t*9)*.18; }
    const isik=v.fener&&v.durum===D.SAG&&!v.sak; k.fener_=isik; { const is=benim?(state.jenMini?2:keys.KeyE&&state.et&&state.et[0]&&!state.paused?state.et[0]:0):v.is; k.calis=v.durum===D.SAG&&!v.sak&&h<.5&&!hava?(is===5?1:is):0; k.irkil=v.vurT>0; v.kokT=Math.max(0,(v.kokT||0)-dt); k.kokT=v.durum===D.SAG?v.kokT:0; k.lanetli=v.lan&&v.durum===D.SAG; } k.nisan=isik?((benim?camYaw:v.r)+Math.PI-g.rotation.y):0; k.yarali=!!v.yara; k.kan_=v.yara?1+Math.min(1,(100-(v.can??66))/100)-.4:0; k.fen.visible=isik&&!benim; if(!benim){ k.fen.rotation.y=don(k.fen.rotation.y,v.r+Math.PI-g.rotation.y,1); const d=p.distanceTo(P); if(isik&&d<yd){ yd=d; yakinF=v; } if(v.isim){ v.isim.material.opacity=v.durum===D.KAFES?.9:Math.max(0,Math.min(.75,(40-d)/20)); } }
    if(aga){ if(!k.sil){ const l=[]; k.inner.traverse(m=>{ if(m.isMesh&&!m.material.transparent) l.push(m); }); k.sil=l.map(m=>{ const s=kopyaIskelet(m,siluet); s.renderOrder=7; s.visible=false; m.add(s); return s; }); } const gc=geceGor, gor=gc||dinleT>0&&dinleT<3.1&&v.durum===D.SAG&&!v.sak&&p.distanceTo(P)<48, mat=v.hiz>1||gc?siluet:siluetS; for(const s of k.sil){ s.visible=gor; s.material=mat; s.parent.layers.set(sakli?31:0); }       // Gece: uzaklık ve saklanma fark etmez; saklananın yalnız silueti çizilir
    }
  });
  const I=yakinF?520*Math.min(1,(32-yd)/8):0; spot2.intensity+=(I-spot2.intensity)*Math.min(1,dt*14); if(yakinF){ const p=yakinF.k.g.position, r=yakinF.r; spot2.position.set(p.x-Math.sin(r)*.4,p.y+1.25,p.z-Math.cos(r)*.4); spot2.target.position.set(p.x-Math.sin(r)*14,p.y+.5,p.z-Math.cos(r)*14); }
  for(const n of npcs){ const p=n.g.position, a=1-Math.exp(-dt*12), ox=p.x, oz=p.z; p.x+=(n.x-p.x)*a; p.z+=(n.z-p.z)*a; p.y=walkY(p.x,p.z); n.g.rotation.y=don(n.g.rotation.y,n.r,Math.min(1,dt*9)); n.t+=dt; if(n.s) animateLimbs(n,7,n.t*.7); }
}
function agaCiz(dt,gorunur){
  const g=golem.g, p=g.position, aga=rol==="aga"; golem.t+=dt; agaHedef.vur=Math.max(0,agaHedef.vur-dt); if(state.yakala>0) return; let h;
  if(aga){ p.copy(player.position); g.rotation.y=don(g.rotation.y,agaHedef.vur>0?camYaw+Math.PI:player.rotation.y,Math.min(1,dt*14)); h=state.hiz||0; g.visible=gorunur; golem.stun=Math.max(0,golem.stun-dt); }
  else { const a=1-Math.exp(-dt*12), ox=p.x, oz=p.z; if(Math.hypot(agaHedef.x-p.x,agaHedef.z-p.z)>14) p.set(agaHedef.x,0,agaHedef.z); p.x+=(agaHedef.x-p.x)*a; p.z+=(agaHedef.z-p.z)*a; p.y=walkY(p.x,p.z); g.rotation.y=don(g.rotation.y,agaHedef.r,Math.min(1,dt*10)); golem.hiz=(golem.hiz||0)*.8+.2*Math.hypot(p.x-ox,p.z-oz)/Math.max(dt,.001); h=golem.hiz<.5?0:golem.hiz; g.visible=true;
    if(agaKim!==null&&benDurum===D.SAG){ const d=p.distanceTo(player.position); const gor=d<22&&state.sak<0&&!(golem.golge>0)&&clearLine(p.x,p.z,player.position.x,player.position.z,0,3); if(gor&&golem.mode!=="chase"){  } golem.gorT=gor?2:(golem.gorT||0)-dt; golem.mode=golem.gorT>0?"chase":"patrol"; } }     // Ağa bir oyuncuysa müziği yakınlık sürer
  animateLimbs(golem,h,golem.t*.5); golem.inner.rotation.z=golem.stun>0?Math.sin(golem.t*30)*.12:0; golem.siper=golem.isk?0:(golem.siper||0)+((golem.isik&&golem.stun<=0?1:0)-(golem.siper||0))*Math.min(1,dt*9); golem.aL.rotation.z=.42*golem.siper; golem.aR.rotation.z=-.42*golem.siper; if(golem.siper>.02){ golem.aL.rotation.x+=(-2.02-golem.aL.rotation.x)*golem.siper; golem.aR.rotation.x+=(-1.86-golem.aR.rotation.x)*golem.siper; }       // ışıktan yüzünü korur
  if(golem.kabT>0||aga&&state.kablo){ golem.kabT=Math.max(0,(golem.kabT||0)-dt); const k=aga&&state.kablo?state.kablo.g:.5; golem.aR.rotation.x=-1.25-k*.5; golem.aL.rotation.x=-1.05-k*.4; }
  let egil=0; if(agaHedef.vur>0){ const v=agaHedef.vur, e=v>.22?0:1-(v/.22)**2; golem.aR.rotation.x=v>.22?-2.95:-2.95+e*2.5; golem.aR.rotation.z=v>.22?-.55:-.55+e*1.35; golem.aL.rotation.x=v>.22?-.5:-.5-e*.5; egil=v>.22?-.16:.34*Math.sin(Math.min(1,e*1.2)*Math.PI*.6); }       // gerilir, sonra bütün gövdesiyle savurur
  golem.inner.rotation.x+=(egil-golem.inner.rotation.x)*Math.min(1,dt*22);
  state.agaAdim-=dt; if(h>1&&state.agaAdim<=0){ state.agaAdim=h>4.8?.46:.78; ses("agaAdim",p.x,p.z); }
}
const _fa=new THREE.Vector3(), _fb=new THREE.Vector3(); let gozK=1;
function cevre(dt){                                              // fener, parçalar, kafesler, kaçış, sis
  const P=player.position, aga=rol==="aga", gp=golem.g.position, gd=foe()?Math.hypot(gp.x-P.x,gp.z-P.z):99, sag=benDurum===D.SAG;
  if(!aga&&sag&&!state.kacis&&hazirlik<=0) updateUrk(dt,gd);
  const izl=!sag&&izleId!==null?V.get(izleId):null, yak=!aga&&(sag?state.fener&&state.sak<0:izl&&izl.fener)&&!(urk.sonuk>0), tit=yak?(gd<16&&Math.random()<.25?.25:1):0; if(yak){ _fa.set(P.x,P.y+1.35,P.z); let en=1; for(const s of [-.16,0,.16]){ const y=(izl?izl.r:camYaw)+s; _fb.set(P.x-Math.sin(y)*13,P.y+1.5-Math.sin((izl?.3:camPitch)-.2)*4,P.z-Math.cos(y)*13); en=Math.min(en,kamIsin(_fa,_fb,.05)); } gozK+=(Math.max(.5,Math.min(1,en*1.3))-gozK)*Math.min(1,dt*7); }       // göz ışığa alışır: duvara yaklaşınca parlayıp yanmaz
  if(state.yakala<=0) spot.intensity+=(FENER*tit*gozK*(yakinlas.u<1?.22:state.jenMini?.16:jenler.some(q=>q.d===0&&Math.hypot(q.x-P.x,q.z-P.z)<3.8)?.35:1)-spot.intensity)*Math.min(1,dt*22);
  const yon=izl?izl.r:camYaw, fx=-Math.sin(yon), fz=-Math.cos(yon); if(state.yakala<=0){ spot.position.set(P.x+fx*.4,P.y+1.35,P.z+fz*.4); spot.target.position.set(P.x+fx*14,P.y+1.2-Math.sin((izl?.3:camPitch)-.2)*9,P.z+fz*14); } dolunay.position.set(P.x-fx*2,P.y+(aga?8:5),P.z-fz*2);
  if(!aga){ state.fisilti-=dt; if(state.fisilti<=0){ state.fisilti=(9+Math.random()*12)*(.3+.7*state.akil/100);       // aklı azalan daha çok ses duyar
      const a=Math.random()*7; ses(Math.random()<.5?"fisilti":"gicirti",P.x+Math.cos(a)*9,P.z+Math.sin(a)*9); } }
  let en=99; const isikKoy=(x,y,z,d)=>{ if(d<en){ en=d; mumIsik.position.set(x,y,z); } }; let acilan=null;
  for(const q of items){ const d=Math.hypot(q.x-P.x,q.z-P.z), u=Math.min(1,Math.max(0,(ISIK_UZAK-d)/10)), gor=u*u*(3-2*u); q.buhar.rotation.y=camYaw; q.buhar.material.opacity=gor*(.85+.15*Math.sin(state.time*2.1+q.k*2))*(.3+.7*Math.min(1,Math.max(0,(d-2)/6))); q.hale.material.opacity=.5*gor; q.buhar.visible=q.hale.visible=q.alev.visible=gor>0; q.alev.scale.set(1+.25*Math.random(),1.7+.6*Math.random(),1); isikKoy(q.x,q.g.position.y+1.2,q.z,d);
    if(!aga){ q.ping-=dt; if(q.ping<=0){ q.ping=1.1+d*.05; if(d<46) ses("cinla",q.x,q.z); } if(sag&&q.ac>0&&d<2.8) acilan=[PARCA_AD[q.k],q.ac]; } }
  kafesler.forEach((q,i)=>{ const o=[...V.values()].find(v=>v.durum===D.KAFES&&v.kafes===i), d=Math.hypot(q.x-P.x,q.z-P.z); q.alev.visible=!!o; q.alev.scale.set(1+.25*Math.random(),1.7+.6*Math.random(),1); if(o) isikKoy(q.x,4.6,q.z,d); if(o&&o.id===ben) acilan=q.ac>0?["Kafes açılıyor",q.ac]:null; else if(o&&sag&&!aga&&q.ac>0&&d<3.8) acilan=[o.ad+" çıkarılıyor",q.ac];
    if(o&&!aga){ q.ping=(q.ping||0)-dt; if(q.ping<=0){ q.ping=3.4+Math.random()*2; ses("kepenk",q.x,q.z); } } });
  jenler.forEach(q=>{ if(!acilan&&aga&&q.d===1&&q.ac>0&&Math.hypot(q.x-P.x,q.z-P.z)<4.4) acilan=["Bozuluyor",q.ac]; }); if(aga&&state.ara>0) acilan=["Aranıyor",state.ara]; if(!acilan&&sag&&!aga&&sarim>0) acilan=["Yaran sarılıyor",sarim];
  mumIsik.intensity=24*Math.min(1,Math.max(0,(ISIK_UZAK-en)/10)); el("alma").classList.toggle("on",!!acilan); if(acilan){ put("almaA",acilan[0]); put("almaY","%"+Math.floor(Math.min(1,acilan[1])*100)); el("almaB").style.transform=`scaleX(${Math.min(1,acilan[1])})`; }
  if(aga){ dinleCd=Math.max(0,dinleCd-dt); dinleT=Math.max(0,dinleT-dt); rippleT-=dt; if(rippleT<=0){ rippleT=.42; V.forEach(v=>{ if(v.k&&v.durum===D.SAG&&v.kos){ const p=v.k.g.position; if(p.distanceTo(P)<44) halka(p.x,p.z,3.4,.8,0xd8301a); } }); } }
  if(state.kacis){ state.kacT+=dt; let y=99; npcs.forEach(n=>{ y=Math.min(y,n.g.position.distanceTo(P)); }); state.gerilim=sag&&!aga?Math.min(1,.45+Math.max(0,1-Math.min(y,gd)/18)*.4+(state.tut||0)*.12):.4; const at=.5+.5*Math.sin(state.kacT*(5+state.gerilim*4)); scene.fog.far=gece.far-6-8*state.gerilim-3*at; scene.fog.color.setRGB(.045+.05*at*state.gerilim,.004,.006); scene.background.copy(scene.fog.color); hemi.color.setHex(0xff5040); hemi.intensity=(aga?.5:.3)+.14*at; tunelIsik.intensity=14+1.5*Math.sin(state.time*7.3)*Math.sin(state.time*3.1); if(sag&&!aga) shake=Math.max(shake,.03+.06*Math.max(0,state.gerilim-.6)); }
  izT=Math.max(0,izT-dt); const td=state.kacis?Math.hypot(tunel.x-P.x,tunel.z-P.z):0; isikKolon.visible=state.kacis||izT>0; isikKolon.material.color.setHex(state.kacis?0xffe2a8:0xff3a20); isikKolon.material.opacity=state.kacis?.3*Math.min(1,Math.max(0,(td-14)/16)):.35*Math.min(1,izT); if(state.kacis){ isikKolon.position.x=tunel.x; isikKolon.position.y=25; isikKolon.position.z=tunel.z; }
}
function update(dt){
  state.time+=dt; hazirlik=Math.max(0,hazirlik-dt); state.yavas=Math.max(0,state.yavas-dt); state.secT=Math.max(0,(state.secT||0)-dt); state.lanet=Math.max(0,(state.lanet||0)-dt);
  if(TOUCH) updateLook(dt); const aga=rol==="aga", P=player.position;
  if(state.running){
    if(state.kurtul>0){ state.kurtul-=dt; const k=el("kara").style; k.background="#fffaf0"; k.opacity=Math.min(1,(1.3-state.kurtul)*1.3); if(state.kurtul<=0){ benDurum=D.KACTI; k.opacity=0; k.background="#000"; banner("Kurtuldun",izlenecek().length?"Arkadaşlarını izliyorsun":""); } }
    else if(aga||benDurum===D.SAG&&!(state.kav>0)) hareket(dt);
    else if(benDurum!==D.KAFES&&benDurum!==D.YAKALANDI){ let v=V.get(izleId); if(!v||v.durum!==D.SAG||!v.k){ const l=izlenecek(); v=l[0]; izleId=v?v.id:null; } if(v){ const p=v.k.g.position; if(p.distanceTo(P)>12) P.copy(p); else P.lerp(p,1-Math.exp(-dt*10)); } state.hiz=0; state.kosuyor=false; }
    yaymaT-=dt; if(yaymaT<=0&&(aga||benDurum===D.SAG)){ yaymaT=1/15; bildir({t:"p",x:f2(P.x),y:f2(P.y),z:f2(P.z),r:f2(aga?camYaw+Math.PI:camYaw),k:state.kosuyor?1:0,f:state.fener?1:0,n:state.nt?1:0,c:state.jenMini?1:0,e:keys.KeyE&&state.et&&state.et[0]&&!state.paused?[state.et[0],state.et[1]]:0}); }
    const gor=kamera(dt); kisiler_(dt,gor); agaCiz(dt,gor); cevre(dt); dusGuncelle(dt); korkGuncelle(dt); sanriGuncelle(dt); geceGuncelle(dt); cineKamera(dt); if(state.yakala>0){ state.yakala=Math.max(.001,state.yakala-dt); yakalaKamera(); }
  } else lobiSahne(dt);
  karoAyikla(dt); spits.forEach(sp=>sp.rotation.y+=dt*.32); updateUcan(dt); updateParcacik(dt); insanGuncelle(dt); esyaGuncelle(dt); tuzakGuncelle(dt); isikUyari(dt);
  if(bannerT>0){ bannerT-=dt; if(bannerT<=0) el("banner").style.opacity=0; } if(alertT>0){ alertT-=dt; if(alertT<=0) el("alert").className=""; }
}
