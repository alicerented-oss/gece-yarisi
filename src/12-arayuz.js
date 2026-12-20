// ---------- Giriş: klavye, fare, dokunmatik ----------
const yaziyor=()=>{ const a=document.activeElement; return !!a&&a.tagName==="INPUT"&&a.type!=="range"; };
addEventListener("keydown",e=>{ if(yaziyor()||e.metaKey||e.ctrlKey) return; keys[e.code]=true; if(e.code==="Space"&&state.running) e.preventDefault(); if(e.repeat) return; if(e.code==="KeyF") ikinci(); if(e.code==="KeyE") tusE(); if(e.code==="KeyQ") tusQ(); if(e.code==="KeyR") tusR(); if(e.code==="KeyM") sesKapat(); if(e.code==="Escape"&&state.running&&!document.pointerLockElement&&!state.paused) menuAc(); });
addEventListener("keyup",e=>{ keys[e.code]=false; }); addEventListener("blur",()=>{ for(const k in keys) keys[k]=false; });
function lockPointer(){ if(TOUCH||!renderer.domElement.requestPointerLock){ menuKapat(); return; } const p=renderer.domElement.requestPointerLock(); if(p&&p.catch) p.catch(()=>{}); }
renderer.domElement.addEventListener("click",()=>{ if(state.running&&!TOUCH&&document.pointerLockElement!==renderer.domElement) lockPointer(); });
document.addEventListener("pointerlockchange",()=>{ if(document.pointerLockElement===renderer.domElement) menuKapat(); else if(state.running&&!state.paused) menuAc(); });
addEventListener("mousemove",e=>{ if(document.pointerLockElement!==renderer.domElement||state.paused) return; camYaw-=e.movementX*.0028*state.sens; camPitch=Math.min(1.1,Math.max(-.4,camPitch+e.movementY*.0022*state.sens)); });
addEventListener("mousedown",e=>{ if(e.button===0&&document.pointerLockElement===renderer.domElement) eylem(); });
const look={id:null,x:0,y:0}, JOY_R=48, joyEl=el("joy"), knob=joyEl.querySelector("i"), glide={v:0,at:0,on:false}; let turnTs=0;
function joyReset(){ joy.id=null; joy.x=joy.y=0; joy.run=false; joyEl.className="idle"; joyEl.style.left=joyEl.style.top=""; knob.style.transform=""; }
function touchReset(){ joyReset(); look.id=null; keys.Space=false; document.querySelectorAll(".tb.on").forEach(b=>b.classList.remove("on")); }
function turn(dx,dy,e){ const ts=e.timeStamp, ms=Math.min(50,Math.max(6,ts-turnTs)); turnTs=ts; const hiz=Math.hypot(dx,dy)/ms, kat=1+Math.min(1.2,Math.max(0,hiz-.15)*1.1), a=-dx*.0095*kat*state.sens; camYaw+=a; glide.v=glide.v*.4+a/ms*600; glide.at=performance.now(); camPitch=Math.min(1.1,Math.max(-.4,camPitch+dy*.0062*(1+(kat-1)*.5)*state.sens)); }
function updateLook(dt){ if(look.id!==null) glide.on=false; else if(glide.on){ camYaw+=glide.v*dt; glide.v*=Math.exp(-dt*14); if(Math.abs(glide.v)<.15) glide.on=false; } else if(joy.id!==null&&performance.now()-glide.at>450&&Math.abs(joy.x)>.3&&joy.y<.4) camYaw-=Math.sign(joy.x)*(Math.abs(joy.x)-.3)*1.9*dt; }
if(TOUCH){
  const pad=el("touch"); pad.addEventListener("pointerdown",e=>{ if(e.target!==pad) return; if(e.clientX<innerWidth*.45&&joy.id===null){ joy.id=e.pointerId; joy.x0=e.clientX; joy.y0=e.clientY; joyEl.className=""; joyEl.style.left=e.clientX+"px"; joyEl.style.top=e.clientY+"px"; } else if(look.id===null){ look.id=e.pointerId; look.x=e.clientX; look.y=e.clientY; turnTs=e.timeStamp; glide.v=0; glide.on=false; } try{ pad.setPointerCapture(e.pointerId); }catch(_){} });
  pad.addEventListener("pointermove",e=>{ if(e.pointerId===joy.id){ const dx=e.clientX-joy.x0, dy=e.clientY-joy.y0, d=Math.hypot(dx,dy)||1, k=Math.min(1,d/JOY_R); joy.x=dx/d*k; joy.y=dy/d*k; if(k<.18) joy.x=joy.y=0; joy.run=d>JOY_R*1.35; joyEl.classList.toggle("run",joy.run); knob.style.transform=`translate(${dx/d*Math.min(d,JOY_R)}px,${dy/d*Math.min(d,JOY_R)}px)`; } else if(e.pointerId===look.id){ turn(e.clientX-look.x,e.clientY-look.y,e); look.x=e.clientX; look.y=e.clientY; } });
  const up=e=>{ if(e.pointerId===joy.id) joyReset(); if(e.pointerId===look.id){ look.id=null; glide.on=performance.now()-glide.at<70&&Math.abs(glide.v)>2.2; glide.v=Math.max(-5,Math.min(5,glide.v)); } }; pad.addEventListener("pointerup",up); pad.addEventListener("pointercancel",up);
  const dugme=(id,bas,birak_)=>{ const b=el(id); let x=0,y=0; b.addEventListener("pointerdown",e=>{ e.preventDefault(); b.classList.add("on"); try{ b.setPointerCapture(e.pointerId); }catch(_){} x=e.clientX; y=e.clientY; turnTs=e.timeStamp; bas(); }); b.addEventListener("pointermove",e=>{ if(!b.classList.contains("on")) return; turn(e.clientX-x,e.clientY-y,e); x=e.clientX; y=e.clientY; }); const off=()=>{ b.classList.remove("on"); if(birak_) birak_(); }; b.addEventListener("pointerup",off); b.addEventListener("pointercancel",off); };
  dugme("tA",eylem); dugme("tF",ikinci); dugme("tE",tusE); dugme("tQ",tusQ); dugme("tR",tusR); dugme("tJ",()=>{ keys.Space=true; },()=>{ keys.Space=false; }); el("tMenu").addEventListener("click",()=>menuAc());
  pad.addEventListener("touchstart",e=>{ if(e.target===pad) e.preventDefault(); },{passive:false}); document.addEventListener("touchmove",e=>{ if(!e.target.closest("#ekran,#menu")) e.preventDefault(); },{passive:false}); for(const t of ["gesturestart","contextmenu"]) document.addEventListener(t,e=>e.preventDefault());
}
// ---------- Menü. Çok oyunculu gecede zaman durmaz, yalnız tek başınayken durur ----------
function menuAc(){ if(!state.running||state.paused) return; state.paused=true; touchReset(); for(const k in keys) keys[k]=false; el("menuNot").textContent=AG.ev&&!AG.conn.size?"Oyun durdu":"Oyun sürüyor, seni hâlâ görebilirler"; el("menu").style.display="flex"; }
function menuKapat(){ if(!state.paused) return; state.paused=false; el("menu").style.display="none"; lastT=performance.now(); }
el("mDevam").onclick=()=>{ lockPointer(); if(!TOUCH) setTimeout(()=>{ if(state.paused&&document.pointerLockElement!==renderer.domElement) el("menuNot").textContent="Tarayıcı bir saniye bekletiyor, tekrar tıkla"; },900); };
el("mCik").onclick=()=>odadanAyril();
function sesKapat(){ if(opt.sfx||opt.mus){ AU.eski=[opt.sfx,opt.mus]; opt.sfx=opt.mus=0; } else [opt.sfx,opt.mus]=AU.eski||[.8,.4]; ayarYaz(); audioVol(); feed(opt.sfx?"Ses açık":"Ses kapalı (M)"); }
const AYAR=[["aSens","sens",v=>v.toFixed(1)],["aSfx","sfx",v=>Math.round(v*100)],["aMus","mus",v=>Math.round(v*100)]], ayarYaz=()=>{ for(const [id,k,f] of AYAR){ el(id).value=opt[k]; el(id+"V").textContent=f(+opt[k]); } state.sens=opt.sens; };
for(const [id,k] of AYAR) el(id).oninput=()=>{ opt[k]=+el(id).value; ayarYaz(); audioVol(); saveOpt(); }; ayarYaz();

// ---------- Ekranlar: giriş → oda → gece → sonuç (yine oda) ----------
const goster=id=>{ for(const s of ["giris","oda"]) el(s).hidden=s!==id; el("ekran").style.display="flex"; }, ekranKapat=()=>{ el("ekran").style.display="none"; el("sonuc").hidden=true; };
const adAl=()=>{ opt.ad=temizAd(el("ad").value); if(opt.ad==="Misafir"&&!el("ad").value.trim()) opt.ad="Misafir"; saveOpt(); return opt.ad; };
if(opt.ad&&opt.ad!=="Misafir") el("ad").value=opt.ad;
const mesgul=(b,t="")=>{ for(const q of ["kur","gir","tek"]) el(q).disabled=b; el("girisNot").textContent=t; };
function odaAcildi(kod){ mesgul(false); if(kod) history.replaceState(null,"","#oda="+kod); put("kod",kod); el("kodSatir").hidden=!kod; el("durumYazi").textContent=""; goster("oda"); }
el("kur").onclick=()=>{ mesgul(true,"Oda kuruluyor"); odaKur(adAl(),odaAcildi,t=>mesgul(false,t)); };
const kodOku=()=>{ const m=/oda=([A-Za-z0-9]+)/.exec(el("kodGir").value); return (m?m[1]:el("kodGir").value).toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,5); };
el("gir").onclick=()=>{ const k=kodOku(); if(k.length!==5) return mesgul(false,"Oda kodu beş karakter"); mesgul(true,"Odaya bağlanılıyor"); odayaGir(k,adAl(),odaAcildi,t=>mesgul(false,t)); };
el("kodGir").onkeydown=e=>{ if(e.key==="Enter") el("gir").click(); };
el("tek").onclick=()=>{ tekOda(adAl()); odaAcildi(""); odaYay(); };
el("basla").onclick=()=>{ if(AG.ev&&S.faz==="lobi"){ lockPointer(); el("basla").disabled=true; yay({t:"hazirlan"}); setTimeout(()=>{ el("basla").disabled=false; if(S&&S.faz==="lobi") evBasla(); },150); } };
el("ayril").onclick=()=>odadanAyril();
el("kopya").onclick=async()=>{ const u=location.origin+location.pathname+"#oda="+AG.kod; try{ if(TOUCH&&navigator.share) await navigator.share({title:"Gece Yarısı",url:u}); else { await navigator.clipboard.writeText(u); put("kopya","Kopyalandı"); setTimeout(()=>put("kopya","Davet linkini kopyala"),1800); } }catch(_){ if(!TOUCH||!navigator.share) el("durumYazi").textContent=u; } };
function odadanAyril(not=""){ state.running=false; state.paused=false; el("menu").style.display="none"; if(document.exitPointerLock) document.exitPointerLock(); document.body.classList.remove("oyunda","aga"); sahneTemizle(); lobiTemizle(); agKapat(); oda=null; el("sonuc").hidden=true; history.replaceState(null,"",location.pathname+location.search); goster("giris"); mesgul(false,not); }
const odaKapandi=t=>odadanAyril(t);
let oda=null;
function odaCiz(m){
  oda=m; const l=el("liste"); l.replaceChildren(); const evMi=AG.ev;
  for(const [id,ad,kar] of m.l){ const d=document.createElement("div"), a=document.createElement("b"), k=document.createElement("span"); a.textContent=ad+(id===ben?" (sen)":""); k.textContent=m.aga===id?"Karabasan":KARAKTER[kar]?KARAKTER[kar].ad:""; if(m.aga===id) d.className="aga"; d.append(a,k); if(evMi){ const b=document.createElement("button"); b.textContent=m.aga===id?"Sıraya bırak":"Karabasan yap"; b.disabled=m.l.length<2; b.onclick=()=>{ S.agaSec=m.aga===id?"sira":id; odaYay(); }; d.append(b); } l.append(d); }
  const benim=m.l.find(o=>o[0]===ben), kl=el("karakterler"); kl.replaceChildren(); KARAKTER.forEach((K,i)=>{ const b=document.createElement("button"); b.textContent=K.ad; b.className=benim&&benim[2]===i?"sec":""; b.disabled=m.l.some(o=>o[0]!==ben&&o[2]===i); b.onclick=()=>bildir({t:"kar",k:i}); kl.append(b); });
  ayarCiz(ayarTemiz(m.ay),evMi); el("basla").hidden=!evMi; el("bot").hidden=!evMi||!AG.kod; put("bot",m.aga==="bot"?"Karabasan'ı bilgisayar oynasın: açık":"Karabasan'ı bilgisayar oynasın: kapalı"); const tekKisi=m.l.length<2; put("basla",tekKisi?"Tek başına başla":"Geceyi başlat");
  put("odaNot",m.aga==="bot"||tekKisi?"Karabasan'ı bilgisayar oynar, hepiniz düştesiniz":m.aga==="sira"?"Her gece başka biriniz Karabasan olur":(m.l.find(o=>o[0]===m.aga)||[])[1]+" Karabasan olacak"); if(!evMi&&m.faz==="lobi") el("durumYazi").textContent="Odayı kuranın başlatması bekleniyor"; else if(evMi) el("durumYazi").textContent="";
}
const AYAR_AD=[["n","Düş parçası",["5","10","15"]],["g","Karabasan",["Hafif","Normal","Kâbus"]]], AYAR_AC=[["sak","Saklanma"],["jen","Jeneratör"],["yar","Yaralanma"],["esy","Eşyalar"]];
function ayarCiz(a,ev){                                          // gece ayarları: herkes görür, yalnız odayı kuran değiştirir
  const dug=(ad,sec,k,v)=>{ const b=document.createElement("button"); b.textContent=ad; b.className=sec?"sec":""; b.setAttribute("aria-pressed",sec); b.disabled=!ev; b.onclick=()=>bildir({t:"ayar",k,v}); return b; };
  el("geceAyar").replaceChildren(...AYAR_AD.map(([k,ad,l])=>{ const d=document.createElement("div"), s=document.createElement("span"); s.textContent=ad; d.append(s,...l.map((y,i)=>dug(y,a[k]===AYAR_SEC[k][i],k,AYAR_SEC[k][i]))); return d; }),(()=>{ const d=document.createElement("div"); d.className="ac"; d.append(...AYAR_AC.map(([k,ad])=>dug(ad,!!a[k],k,a[k]?0:1))); return d; })());
}
el("bot").onclick=()=>{ if(S){ S.agaSec=S.agaSec==="bot"?"sira":"bot"; odaYay(); } };
function sonuc(m){
  const aga=rol==="aga", halk=m.kazanan==="halk", iyi=aga!==halk; state.running=false; state.paused=false; el("menu").style.display="none"; touchReset(); if(document.exitPointerLock) document.exitPointerLock(); document.body.classList.remove("oyunda","aga"); sahneTemizle(); ses(iyi?"kurtulus":"agit"); el("banner").style.opacity=0;
  put("sBaslik",halk?"Sabah oldu":"Gece bitmedi"); const k=m.l.filter(o=>o[2]).map(o=>o[1]), y=m.l.filter(o=>!o[2]).map(o=>o[1]); put("sSure",`${m.n}/${m.top} düş parçası, ${Math.floor(m.s/60)} dk ${m.s%60} sn`); put("sKacan",k.length?"Uyananlar: "+k.join(", "):"Kimse uyanamadı"); put("sKalan",(y.length?"Geride kalanlar: "+y.join(", "):"Herkes kurtuldu")+(m.aga?` · Karabasan: ${m.aga}`:"")); el("sonuc").hidden=false; el("durumYazi").textContent=AG.ev?"":"Odayı kuranın başlatması bekleniyor"; el("kodSatir").hidden=!AG.kod; goster("oda");
}
// ---------- Oda sahnesi: odadakiler sokakta yan yana, Ağa arkalarında ----------
const lobi=[]; function lobiTemizle(){ lobi.forEach(q=>scene.remove(q.g)); lobi.length=0; }
const LOBI=SEHIR; let lobiK="";
function lobiSahne(dt){
  const l=oda?oda.l:KARAKTER.slice(0,5).map((_,i)=>["?"+i,"",i]), key=l.map(o=>o[2]).join(); if(key!==lobiK||!lobi.length){ lobiK=key; lobiTemizle(); l.forEach(([,,k],i)=>{ const q=kisiYap(k), n=l.length, u=i-(n-1)/2; q.g.position.set(LOBI.x+u*1.75,walkY(LOBI.x,LOBI.z),LOBI.z-Math.abs(u)*.5); q.g.rotation.y=-u*.1; q.fen.visible=false; q.u=u; lobi.push(q); }); }
  const t=state.time, sag=camera.aspect>1.05; lobi.forEach((q,i)=>{ q.inner.rotation.y=Math.sin(t*.5+i*2)*.1; q.aL.rotation.x=Math.sin(t*.9+i)*.05; q.aR.rotation.x=-.06+Math.sin(t*.8+i*3)*.05; });
  golem.g.visible=true; golem.g.position.set(LOBI.x+1.4,0,LOBI.z-7.5); golem.g.rotation.y=0; golem.inner.rotation.z=Math.sin(t*.6)*.03; golem.aR.rotation.x=-.5; golem.aL.rotation.x=0;
  const cx=LOBI.x+Math.sin(t*.16)*.5, uz_=sag?9.6:15, kay=sag?-3.1:0; camera.near=.1; camera.fov=baseFov*(sag?.72:.8); camera.position.set(cx+kay,2.9,LOBI.z+uz_); camera.lookAt(LOBI.x+kay,sag?3.1:.4,LOBI.z); camera.updateProjectionMatrix();
  spot.intensity+=(330*(Math.random()<.015?.4:1)-spot.intensity)*Math.min(1,dt*18); spot.position.set(LOBI.x+kay*.3,4.4,LOBI.z+9); spot.target.position.set(LOBI.x,2.9,LOBI.z-3); spot2.intensity=0; dolunay.position.set(LOBI.x+1.4,8,LOBI.z-4.5); dolunay.intensity=14; dolunay.distance=13; mumIsik.intensity=0; scene.fog.far=46;
}
// ---------- Oyun içi yazılar ----------
const DY=["","yakalandı","kafeste","kayıp","uyandı"]; let hudT=0;
function hud(){
  const n=performance.now(); if(n<hudT) return; hudT=n+100; if(!state.running) return; const aga=rol==="aga";
  el("st").firstElementChild.style.transform=`scaleX(${state.stamina/100})`; el("st").classList.toggle("yorgun",state.tired); el("st").style.visibility=aga||benDurum!==D.SAG?"hidden":"";
  const l=[...V.values()].filter(v=>v.rol==="halk"&&v.id!==ben), k=l.map(v=>v.ad+"|"+v.durum+v.yara+"|"+(v.durum===D.KAFES?v.kt:"")).join("\n"), e=el("ekip"); if(e._k!==k){ e._k=k; e.replaceChildren(...l.map(v=>{ const d=document.createElement("div"); d.className="d"+(v.yara&&!v.durum?1:v.durum); d.textContent=v.ad+(v.durum?` ${DY[v.durum]}${v.durum===D.KAFES?" "+v.kt:""}`:v.yara?" yaralı":""); return d; })); }
  put("sayi",`${state.buldu}/${oyunN}`); const kal=new Set(items.map(q=>q.k)); el("malzeme").childNodes.forEach(d=>{ d.className=kal.has(d._k)?"":"ok"; });
  put("sagAlt",dusHud(aga)); put("orta",benDurum===D.KAFES&&state.running&&!aga?`Kafeste ${benKt}`:benDurum!==D.SAG&&benDurum!==D.YAKALANDI&&V.get(izleId)?V.get(izleId).ad+" izleniyor":dusOrta(aga));
  el("eller").childNodes.forEach((q,i)=>{ if(q.classList) q.classList.toggle("on",!aga&&benDurum===D.SAG&&i<(state.tut||0)); }); el("vig").style.opacity=aga?(golem.stun>0?1:.35):state.kacis?.5+.4*state.gerilim:golem.mode==="chase"&&foe()&&benDurum===D.SAG?.7:.2; document.body.classList.toggle("sersem",aga&&golem.stun>0);
}

let qT=0,qN=0; function adaptQuality(now){ if(!qT||now-qT>6000){ qT=now; qN=0; return; } qN++; if(now-qT>=3000){ const f=qN/(now-qT)*1000; qT=now; qN=0; const p=renderer.getPixelRatio(); if(f<40&&p>.8) renderer.setPixelRatio(Math.max(.8,p-.2)); } }
let lastT=performance.now();
function loop(){ const now=performance.now(), dt=Math.min((now-lastT)/1000,.05); lastT=now; if(!state.elle){ if(!(state.paused&&AG.ev&&!AG.conn.size)){ if(AG.ev) simule(dt); update(dt); } hud(); haritaCiz(); if(state.running&&!state.paused) adaptQuality(now); if(!document.hidden) film(); } requestAnimationFrame(loop); }
sehirKur((Math.random()*2**31)|0,70); mesgul(false); put("kur","Oda kur"); { const m=/oda=([A-Z0-9]{5})/i.exec(location.hash); if(m){ el("kodGir").value=m[1].toUpperCase(); document.body.classList.add("davet"); put("gir","Odaya katıl"); el("girisNot").textContent="Adını yaz ve odaya katıl"; } } addEventListener("hashchange",()=>{ const m=/oda=([A-Z0-9]{5})/i.exec(location.hash); if(m&&!ben) el("kodGir").value=m[1].toUpperCase(); });
if(new URLSearchParams(location.search).has("test")) window.__g={state,V,AG,opt,keys,player,golem,npcs,D,obstacles,AU,get kafesler(){return kafesler;},SEHIR,sehirKur,harita:()=>haritaCiz(),izgara,urk,renderer,scene,camera,film,simule,update,hud,isle,bildir,eylem,ikinci,evBasla,yakala,kacisEv,tekBasina,navTo,navStep,uz,evNav,agaNav,bosYer,guc,darbe,korkut,korkYuz,aydinlik,bosla,tusE,tusQ,tusR,odaYay,get jenler(){return jenler;},get yerde(){return yerde;},get tuzaklar(){return tuzaklar;},get elim(){return elim;},get kanlar(){return kanlar;},clearLine,blocked,camYaw:(a,b)=>{ if(a!==undefined) camYaw=a; if(b!==undefined) camPitch=b; return camYaw; },get S(){return S;},get ben(){return ben;},get rol(){return rol;},get items(){return items;},get benDurum(){return benDurum;},lobi};
requestAnimationFrame(loop);
