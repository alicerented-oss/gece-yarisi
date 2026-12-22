// ---------- Durum ----------
const el=id=>document.getElementById(id);
const put=(id,h)=>{ const e=el(id); if(e._h!==h){ e._h=h; e.textContent=h; } };
const VARLIK_S=1, SURUM=10, AZAMI=6, IB=.46, AB=.47;
const HK=.55, YURU=8.5*HK, KOS=15*HK, AGA_H=10.4*HK, SUZ=12;           // hızlar (m/sn): yürüyen 4,7, koşan 8,3, Karabasan 5,7. HK bütün hızları ve nefesi birlikte ölçekler
// state: yalnız bu ekrandaki oyuncuya ait bilgiler. Ortak bilgiler (kim nerede, kaç düş parçası bulundu) ev sahibinden gelir.
const state={korku:true,running:false,paused:false,time:0,yakala:0,kurtul:0,buldu:0,kacis:false,kacT:0,gerilim:0,fener:true,kosuyor:false,stamina:100,tired:false,vy:0,onGround:true,camDist:5,kamO:1,yavas:0,adim:0,sens:1,sak:-1,nefes:100,pil:100,can:100,akil:100,kok:0,yara:0,golge:0,agaAdim:0,fisilti:6};
const player=new THREE.Object3D();                              // kameranın bağlı olduğu nokta: ben ya da izlediğim kişi
const golem={g:new THREE.Group(),alive:false,mode:"patrol",stun:0,t:0}; scene.add(golem.g); golem.g.visible=false;
const npcs=[], particles=[];
let camYaw=0, camPitch=.3, shake=0;
let ben=null, rol="halk";                                        // ben: odadaki kimliğim, rol: halk | aga
const foe=()=>golem.alive&&rol!=="aga";
const PGEO=new THREE.IcosahedronGeometry(.13,0);
function burst(x,y,z,color,count=12){
  for(let i=0;i<count;i++){ const p=mesh(PGEO,new THREE.MeshBasicMaterial({color,toneMapped:false}),x,y,z); p.castShadow=false; p.scale.setScalar(.25+Math.random()*.35);
    particles.push({m:p,life:.7+Math.random()*.4,v:new THREE.Vector3((Math.random()-.5)*5,Math.random()*4.5,(Math.random()-.5)*5)}); }
}
function halka(x,z,r,life,color){                                // duvarların ardından da görünen ses halkası (yalnız Ağa görür)
  const m=mesh(new THREE.RingGeometry(.82,1,40),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9,side:THREE.DoubleSide,depthTest:false,depthWrite:false,fog:false,toneMapped:false}),x,.3,z); m.rotation.x=-Math.PI/2; m.castShadow=false; m.renderOrder=5;
  particles.push({m,life,omur:life,ring:r});
}
function updateParcacik(dt){
  for(let i=particles.length-1;i>=0;i--){ const p=particles[i]; p.life-=dt;
    if(p.ring){ const k=1-p.life/p.omur; p.m.scale.setScalar(.5+k*p.ring); p.m.material.opacity=.8*(1-k); }
    else { p.v.y-=18*dt; p.m.position.addScaledVector(p.v,dt); p.m.rotation.x+=dt*6; }
    if(p.life<=0){ scene.remove(p.m); p.m.material.dispose(); if(p.m.geometry!==PGEO) p.m.geometry.dispose(); particles.splice(i,1); } }
}
let bannerT=0, alertT=0;
// ---------- Tuş çizimleri: yazılardaki tuşlar klavye tuşu gibi görünür; telefonda ekrandaki düğmenin adıyla yuvarlak çip olur ----------
const TUS_RE=/(Sol tık|Sağ tık|Space|Shift|WASD|Esc|(?<![\p{L}\d])[EQFGRCMX](?=['’]|\s|:|\.|,|$))/gu, TUS_DG={E:"tE",Q:"tQ",F:"tF",G:"tG",R:"tR",C:"tC","Sağ tık":"tC","Sol tık":"tA",Space:"tJ"};
const kac=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
function tusDg(k){ const aga=rol==="aga"; if(!aga&&state.sak>=0&&(k==="Space"||k==="E")) return k==="E"?"Çık":"Nefes"; const b=TUS_DG[k]&&el(TUS_DG[k]), y=b&&b.textContent.trim(); if(y&&!/^\d+$/.test(y)) return y;
  return ({E:aga?"Tuzak":"Eylem",Q:aga?"Süzül":"Değiş",F:aga?"Dinle":"Fener",G:"Gece",R:"Öfke",C:"Lanet","Sağ tık":"Lanet","Sol tık":aga?"Vur":"Eşya",Space:state.sak>=0?"Nefes":"Zıpla"})[k]; }
function tusHTML(t){ return kac(t).replace(TUS_RE,k=>{ if(TOUCH){ const d=tusDg(k); return d?`<kbd class="dg">${kac(d)}</kbd>`:k; } return `<kbd${k.length>1?' class="gen"':""}>${k}</kbd>`; }); }
function tusYaz(e,t){ if(typeof e==="string") e=el(e); const h=tusHTML(t); if(e._h!==h){ e._h=h; e.innerHTML=h; } }
function banner(t,sub=""){ const b=el("banner"); b._h=null; b.textContent=t; if(sub){ const m=document.createElement("small"); m.innerHTML=tusHTML(sub); b.append(m); } b.style.opacity=1; bannerT=2.8; }
function alertMsg(t,kind=""){ const a=el("alert"); a._h=null; a.innerHTML=tusHTML(t); a.className="on "+kind; alertT=2.4; }
function feed(t){ const f=el("feed"), d=document.createElement("div"); d.innerHTML=tusHTML(t); f.prepend(d); while(f.children.length>4) f.lastChild.remove(); setTimeout(()=>d.remove(),5500); }
function animateLimbs(o,speed,t){ if(o.isk){ o.yur=true; for(const q of [o.lL,o.lR,o.aL,o.aR]) q.rotation.x=q.rotation.z=0; return; } const s=Math.sin(t*10)*Math.min(1,speed/4)*.7; o.lL.rotation.x=s; o.lR.rotation.x=-s; o.aL.rotation.x=-s; o.aR.rotation.x=s; }
const keys={}, joy={id:null,x0:0,y0:0,x:0,y:0,run:false};

// ---------- Varlık dosyaları (varlik/*.js): oyun açıldıktan sonra iner, file:// ile açılınca da çalışır ----------
const varlikYukle=(dosya,ad,sonra)=>{ const s=document.createElement("script"); s.src="varlik/"+dosya+".js?v="+VARLIK_S; s.onload=()=>{ const d=window[ad]; delete window[ad]; if(d) sonra(d); s.remove(); }; document.head.append(s); };
const coz=(s,T)=>{ const b=atob(s), u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return new T(u.buffer); };
const resim=(s,renk,ek)=>{ const t=new THREE.Texture(), i=new Image(); t.colorSpace=renk?THREE.SRGBColorSpace:THREE.NoColorSpace; t.anisotropy=4; Object.assign(t,ek||{}); t.hazir=new Promise((ol,red)=>{ i.onload=()=>{ t.image=i; t.needsUpdate=true; ol(t); }; i.onerror=red; }); t.hazir.catch(()=>{}); i.src="data:image/webp;base64,"+s; return t; };
