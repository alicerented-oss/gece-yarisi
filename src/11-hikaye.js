// ---------- Hikâye: açılış sahnesi, eşyaların anıları, bitiş, anı defteri ----------
const PARCA_ANI=["Ebe olunca ayısını direğin dibine oturtur, sayarken ona sarılırdı.","Saymaya başlamadan önce kurdu. Işıklar sönünce ezgi yarıda kaldı.","03.33. Deniz'in \"otuz üç\" dediği an.","Karanlıkta birini gördüğünü sandı. Kendi yansımasıydı.","Anahtar cebindeydi, ama karanlıkta kendi kapısını bulamadı.","Alt geçidin önünde bulundu. Öbür teki hiç bulunamadı.","O yazdan bir fotoğraf. Hepiniz buradasınız. Deniz'in yüzü silinmiş.","Bekçinin gözlüğü. O gece meydandan geçti ama saklanan çocuğu görmedi.","Deniz karanlıktan korkardı. Bu yüzden hep ebe olmak isterdi, çünkü ebe lambanın altında sayar.","Gece yarısı yağmur başladı. Deniz kapıları çaldı ama kimse açmadı.","Sizden birinin oyuncağı. Kaçarken düşürdünüz ve almaya dönmediniz.","Sizden birinin yazısı: \"O gece onu bıraktık.\" Hiç gönderilmedi.","Annesi yıllarca her sabah masaya iki fincan koydu.","Topaç dönerken sayardı. Topaç durunca \"Önüm arkam sağım solum, sobe!\" diye bağırırdı.","Kötü düşleri tutsun diye asılmıştı. Karabasan'ı tutamadı."];
const CINE=[                                                     // [süre, düştekilere, Karabasan'a]
  [6.4,"Yıllar önce bir yaz gecesi, mahallenin çocukları meydanda saklambaç oynuyordu. Ebe Deniz'di.",null],
  [7.6,"Deniz otuz üçe kadar saydı. Tam o anda, saat 03.33'te, bütün ışıklar söndü. Hepiniz evlerinize kaçtınız ve kimse \"sobe\" demedi.","Kimse \"sobe\" demedi, oyun hiç bitmedi. O gecenin korkusu sen oldun: Karabasan."],
  [6.8,"Deniz o gece bulunamadı. Eşyaları hâlâ sokaklarda. Bir eşyayı almak için yanında E'ye basılı tutun.","Deniz'in eşyalarını toplarlarsa o geceyi hatırlayacaklar. Buna izin verme."],
  [6.8,"Jeneratörleri çalıştırıp o gece sönen ışıkları geri getirin. Her jeneratör bir eşyanın yerini gösterir.","Jeneratörler ışıkları geri getirir ve ışıkta yavaşlarsın. Susturmak için yanında E'ye basılı tut."],
  [6.4,"Karabasan yaklaşırsa elektrik panolarına saklanın ve nefesinizi tutun.","Hâlâ saklanıyorlar. Saklandıkları panolar kırmızı görünür. Aramak için E'ye basılı tut."],
  [7.4,"Bütün eşyalar toplanıp ışıklar yanınca alt geçit açılır. Deniz o gece oraya saklanmıştı. Bu kez ebe sizsiniz: Onu bulun.","Alt geçit açılırsa Deniz'i bulurlar ve oyun biter. Sabah olmasına izin verme."]], CINE_T=CINE.reduce((a,q)=>a+q[0],0);
const cine={on:false,t:0,i:-1,y:null,fog:0,hemi:0};
function cineBasla(){ if(!oyunAy.cin) return; Object.assign(cine,{on:true,t:0,i:-1,fog:scene.fog.far,hemi:hemi.intensity}); document.body.classList.add("cine"); el("cine").hidden=false; tusYaz("cineAtla",TOUCH?"Geçmek için dokun":"Geçmek için Space"); }
function cineBitir(atla){
  if(!cine.on) return; cine.on=false; document.body.classList.remove("cine"); el("cine").hidden=true; cineTopla(); scene.fog.far=cine.fog; hemi.intensity=cine.hemi; keys.Space=false; kamSon.set(1e9,0,0); if(camera.near!==.1){ camera.near=.1; } camera.fov=baseFov; camera.updateProjectionMatrix(); V.forEach(v=>{ if(v.k) v.k.g.visible=true; });
  golem.g.position.set(agaHedef.x,0,agaHedef.z); golem.g.rotation.y=agaHedef.r; if(atla) bildir({t:"gec"});
}
function cineTopla(){ const q=cine.y; cine.y=null; if(!q) return; if(q.jen!==undefined) jenDurum(q.jen,0); if(q.tun){ tunel.g.visible=false; tunelIsik.intensity=0; } }
function cineAci(x,z,r){ for(let i=0;i<16;i++){ const a=.6+i*.39; if(clearLine(x+Math.sin(a)*1.9,z+Math.cos(a)*1.9,x+Math.sin(a)*(r+.6),z+Math.cos(a)*(r+.6),.3,1.2)&&!blocked(x+Math.sin(a)*r,z+Math.cos(a)*r,.4,1.2)) return a; } return .6; }
function cineKamera(dt){                                         // kameranın ve ışığın son sözü; sahne bitince hepsi eski haline döner
  if(!cine.on) return; cine.t+=dt; let i=0, t=cine.t; while(i<CINE.length&&t>=CINE[i][0]){ t-=CINE[i][0]; i++; } if(i>=CINE.length) return cineBitir(false);
  const X=SEHIR.x, Z=SEHIR.z, u=t/CINE[i][0], e=u*u*(3-2*u), c=camera.position, yeni=i!==cine.i;
  if(yeni){ cineTopla(); cine.i=i; cine.y={}; const s=CINE[i]; tusYaz("cineYazi",rol==="aga"&&s[2]||s[1]); const y=el("cineYazi"); y.style.animation="none"; void y.offsetWidth; y.style.animation=""; karoT=0; ses(i===1?"uyanis":i===3?"kepenk":"fisilti");
    if(i===2&&items.length){ const q=items[0]; cine.y={q,a:cineAci(q.x,q.z,2.6)}; } if(i===3&&jenler.length){ const q=jenler[0]; jenDurum(0,1); cine.y={q,jen:0,a:cineAci(q.x,q.z,6.5)}; }
    if(i===4){ const q=SEHIR.sakla.filter(q=>q.tur).sort((a,b)=>Math.hypot(a.x-X,a.z-Z)-Math.hypot(b.x-X,b.z-Z)).find(q=>clearLine(q.x+Math.sin(q.a)*1.6,q.z+Math.cos(q.a)*1.6,q.x+Math.sin(q.a)*6.5,q.z+Math.cos(q.a)*6.5,.4,1.2)); cine.y={q}; } if(i===5) cine.y={tun:true}; }
  V.forEach(v=>{ if(v.k) v.k.g.visible=false; }); npcs.forEach(n=>{ n.g.visible=false; }); golem.g.visible=false; scene.fog.far=i===0?150:60; hemi.intensity=i===0?1.1:.4; camera.near=.1; camera.fov=baseFov*(camera.aspect<1?1:.85);
  const q=cine.y.q; let hx=X,hy=2,hz=Z, guc_=260;
  if(i===0){ c.set(X+44-30*e,50-30*e,Z+50-27*e); guc_=0; }
  else if(i===1){ golem.g.visible=true; golem.inner.visible=true; golem.g.position.set(X,0,Z-4); golem.g.rotation.y=.12*Math.sin(u*2); c.set(X+2.2-1.6*e,1.5+.4*e,Z+6.5-3.6*e); hy=5; hz=Z-4; guc_=70+(Math.random()<.04?-50:0); }
  else if(i===2&&q){ const a=cine.y.a+u*.35; c.set(q.x+Math.sin(a)*2.7,2.2,q.z+Math.cos(a)*2.7); hx=q.x; hy=1.35; hz=q.z; guc_=24; q.buhar.material.opacity=q.hale.material.opacity=0; q.alev.visible=true; }
  else if(i===3&&q){ const a=cine.y.a, r=4.2+3*e; c.set(q.x+Math.sin(a)*r,1.8+1.6*e,q.z+Math.cos(a)*r); hx=q.x; hy=1.2+1.4*e; hz=q.z; guc_=30; }
  else if(i===4&&q){ const a=q.a+.32-.5*e, r=6.2-1.6*e; c.set(q.x+Math.sin(a)*r,2.3,q.z+Math.cos(a)*r); hx=q.x; hy=1.95; hz=q.z; guc_=70; }
  else { tunel.g.position.set(X,walkY(X,Z-5),Z-5); tunel.g.rotation.y=0; tunel.g.visible=true; tunelIsik.position.set(X,3.4,Z-2.5); tunelIsik.intensity=60; c.set(X+1.6*(1-e),2.8,Z+10-4*e); hy=3; hz=Z-5; guc_=30; }
  if(i===3||i===5) lambaI.forEach((l,k)=>{ if(i===5) l.intensity=0; });
  camera.lookAt(hx,hy,hz); camera.updateProjectionMatrix(); spot.intensity=guc_; spot.position.copy(c); spot.position.y+=.5; spot.target.position.set(hx,hy,hz); spot.target.updateMatrixWorld(); spot2.intensity=0; mumIsik.intensity=i===2?18:0; if(i===2&&q) mumIsik.position.set(q.x,q.g.position.y+1,q.z); shake=0;
}
el("cine").addEventListener("pointerdown",()=>{ cineBitir(true); if(!TOUCH) lockPointer(); });
addEventListener("keydown",e=>{ if(cine.on&&(e.code==="Space"||e.code==="Enter")){ e.preventDefault(); cineBitir(true); } if(!el("final").hidden) finalKapat(); });
// ---------- Bitiş ve anı defteri ----------
let finalT=0; const finalKapat=()=>{ clearTimeout(finalT); el("final").hidden=true; };
function finalGoster(halk){ el("final").replaceChildren(...(halk?["Işıklar yandı.","Alt geçidin dibinde küçük bir çocuk sizi bekliyordu.","\"Sobe, Deniz. Oyun bitti, artık eve gidebilirsin.\"","Saat 03.34."]:["Işıklar yine söndü.","Uzaklarda biri yeniden saymaya başladı: Bir, iki, üç...","Saat hâlâ 03.33."]).map((t,i)=>{ const d=document.createElement("div"); d.textContent=t; d.style.animationDelay=.4+i*1.3+"s"; return d; })); el("final").className=halk?"sabah":""; el("final").hidden=false; clearTimeout(finalT); finalT=setTimeout(finalKapat,6800); }
addEventListener("pointerdown",()=>{ if(!el("final").hidden) finalKapat(); },true);
const anilar=()=>Array.isArray(opt.ani)?opt.ani.filter(k=>Number.isInteger(k)&&k>=0&&k<PARCA_AD.length):[];
function aniYaz(l){ const s=new Set(anilar()), once=s.size; l.forEach(k=>s.add(k)); opt.ani=[...s]; saveOpt(); defterCiz(); return s.size-once; }
function defterCiz(){ const s=new Set(anilar()); put("defterAc",`Anı defteri ${s.size}/${PARCA_AD.length}`); el("defter").replaceChildren(...PARCA_AD.map((ad,k)=>{ const d=document.createElement("div"), b=document.createElement("b"); b.textContent=s.has(k)?ad:"Henüz hatırlanmadı"; d.append(b); if(s.has(k)) d.append(PARCA_ANI[k]); else d.className="bos"; return d; })); if(s.size===PARCA_AD.length){ const d=document.createElement("div"); d.textContent="Hepsini hatırladınız: O gece Deniz'i karanlıkta bırakıp kaçtınız ve kimseye söylemediniz. Artık bütün mahalle biliyor. Pencerelerde ışık yanıyor ve kimse kapısını kapatmıyor."; el("defter").prepend(d); } }
el("defterAc").onclick=()=>{ el("defter").hidden=!el("defter").hidden; }; defterCiz();
