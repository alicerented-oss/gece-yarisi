// ---------- Durum ----------
const el=id=>document.getElementById(id);
const put=(id,h)=>{ const e=el(id); if(e._h!==h){ e._h=h; e.textContent=h; } };
const SURUM=2, AZAMI=6;
// state: yalnız bu ekrandaki oyuncuya ait bilgiler. Ortak bilgiler (kim nerede, kaç düş parçası bulundu) ev sahibinden gelir.
const state={korku:true,running:false,paused:false,time:0,yakala:0,kurtul:0,buldu:0,kacis:false,kacT:0,gerilim:0,fener:true,kosuyor:false,stamina:100,tired:false,vy:0,onGround:true,camDist:9,kamO:1,yavas:0,adim:0,sens:1,sak:-1,nefes:100,pil:100,kok:0,yara:0,golge:0,agaAdim:0,fisilti:6};
const player=new THREE.Object3D();                              // kameranın bağlı olduğu nokta: ben ya da izlediğim kişi
const golem={g:new THREE.Group(),alive:false,mode:"patrol",stun:0,t:0}; scene.add(golem.g); golem.g.visible=false;
const npcs=[], particles=[];
let camYaw=0, camPitch=.3, shake=0;
let ben=null, rol="halk";                                        // ben: odadaki kimliğim, rol: halk | aga
const foe=()=>golem.alive&&rol!=="aga";
const PGEO=new THREE.IcosahedronGeometry(.13,0);
function burst(x,y,z,color,count=12){
  for(let i=0;i<count;i++){ const p=mesh(PGEO,new THREE.MeshBasicMaterial({color,toneMapped:false}),x,y,z); p.castShadow=false; p.scale.setScalar(.5+Math.random()*.7);
    particles.push({m:p,life:.7+Math.random()*.4,v:new THREE.Vector3((Math.random()-.5)*8,Math.random()*7,(Math.random()-.5)*8)}); }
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
function banner(t,sub=""){ const b=el("banner"); b.textContent=t; if(sub){ const m=document.createElement("small"); m.textContent=sub; b.append(m); } b.style.opacity=1; bannerT=2.8; }
function alertMsg(t,kind=""){ const a=el("alert"); a.textContent=t; a.className="on "+kind; alertT=2.4; }
function feed(t){ const f=el("feed"), d=document.createElement("div"); d.textContent=t; f.prepend(d); while(f.children.length>4) f.lastChild.remove(); setTimeout(()=>d.remove(),5500); }
function animateLimbs(o,speed,t){ const s=Math.sin(t*10)*Math.min(1,speed/4)*.7; o.lL.rotation.x=s; o.lR.rotation.x=-s; o.aL.rotation.x=-s; o.aR.rotation.x=s; }
const keys={}, joy={id:null,x0:0,y0:0,x:0,y:0,run:false};
