// ---------- Küçük harita: baktığın yön yukarıda. Karabasan'ı ve düş parçalarını göstermez, onları bulmak oyunun kendisi ----------
const hrt=el("harita"), hg=hrt.getContext("2d"), planC=document.createElement("canvas"), PLAN=3, HR=44;   // PLAN: metre başına piksel, HR: görünen yarıçap (m)
let planK="";
function planCiz(){                                              // şehrin planı, her yeni şehirde bir kez
  const A=ARENA; planK=SEHIR.tohum+"|"+SEHIR.boy; planC.width=planC.height=2*A*PLAN; const g=planC.getContext("2d"), kutu=(x,z,w,d)=>g.fillRect((x-w+A)*PLAN,(z-d+A)*PLAN,2*w*PLAN,2*d*PLAN);
  g.fillStyle="rgba(208,199,181,.07)"; for(const w of walks) g.fillRect((w.x0+A)*PLAN,(w.z0+A)*PLAN,(w.x1-w.x0)*PLAN,(w.z1-w.z0)*PLAN);
  for(const o of obstacles){ const bina=o.h>5&&o.hw>1.2&&o.hd>1.2; if(!bina&&Math.max(o.hw,o.hd)<.6) continue; g.fillStyle=bina?"rgba(208,199,181,.36)":"rgba(208,199,181,.17)"; kutu(o.x,o.z,o.hw,o.hd); }
}
function haritaCiz(){
  if(!state.running) return; if(planK!==SEHIR.tohum+"|"+SEHIR.boy) planCiz();
  const b=hrt.clientWidth, o=Math.min(2,devicePixelRatio), n=Math.round(b*o); if(!n) return; if(hrt.width!==n) hrt.width=hrt.height=n;
  const izl=izleId!==null&&benDurum!==D.SAG&&rol!=="aga"?V.get(izleId):null, y=izl?izl.r:camYaw, c=Math.cos(y), s=Math.sin(y), P=player.position, k=n/2/HR, A=ARENA, g=hg;
  g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,n,n); g.fillStyle="rgba(0,0,0,.62)"; g.fillRect(0,0,n,n); g.translate(n/2,n/2); g.rotate(y); g.scale(k/PLAN,k/PLAN); g.drawImage(planC,-(P.x+A)*PLAN,-(P.z+A)*PLAN);
  g.setTransform(1,0,0,1,n/2,n/2); const kenar=n/2-4*o;
  const nokta=(x,z,renk,r,tut)=>{ const dx=(x-P.x)*k, dz=(z-P.z)*k; let X=dx*c-dz*s, Y=dx*s+dz*c; const m=Math.max(Math.abs(X),Math.abs(Y)); if(m>kenar){ if(!tut) return; X*=kenar/m; Y*=kenar/m; } g.fillStyle=renk; g.beginPath(); g.arc(X,Y,r*o,0,7); g.fill(); };
  const aga=rol==="aga"; if(!aga) V.forEach(v=>{ if(v.id===ben||!v.k||v===izl) return; const p=v.k.g.position; if(v.durum===D.SAG) nokta(p.x,p.z,"#d0c7b5",2.5,true); else if(v.durum===D.KAFES) nokta(p.x,p.z,"#d46556",3,true); });   // uzaktakiler kenarda durur
  if(aga&&golem.gece>0) V.forEach(v=>{ if(v.id===ben||!v.k||v.durum!==D.SAG&&v.durum!==D.KAFES) return; const p=v.k.g.position; nokta(p.x,p.z,"#fff3df",3.5+Math.sin(state.time*9),true); });       // Gece: herkes haritada, uzaktakiler kenarda
  if(oyunAy.sak) for(const q of SEHIR.sakla) nokta(q.x,q.z,aga?"#c0483a":"#6f7f94",aga?2:1.5,false);
  for(const q of jenler) if(q.d===1) nokta(q.x,q.z,"#ffc98a",3.5,true); else if(!aga) nokta(q.x,q.z,"#c79a4a",3,!q.bir&&(state.eksik||state.yak<state.jg));
  if(!aga) for(const q of items) if(q.ip){ if(q.ip.r){ const dx=(q.ip.x-P.x)*k, dz=(q.ip.z-P.z)*k; g.strokeStyle="rgba(185,205,245,.8)"; g.lineWidth=1.5*o; g.beginPath(); g.arc(dx*c-dz*s,dx*s+dz*c,q.ip.r*k,0,7); g.stroke(); if(Math.hypot(dx,dz)>kenar) nokta(q.ip.x,q.ip.z,"#b9cdf5",3.5,true); } else nokta(q.x,q.z,"#b9cdf5",3.5,true); } if(aga) for(const q of tuzaklar) nokta(q.x,q.z,"#7a2a22",2.5,false);
  if(!aga&&benKar()===OZ.falci&&benDurum===D.SAG&&foe()){ const q=golem.g.position, d=Math.hypot(q.x-P.x,q.z-P.z); if(d<38&&state.time%1.6<.7){ const e=9999/Math.max(d,1); nokta(P.x+(q.x-P.x)*e,P.z+(q.z-P.z)*e,"#e0412c",3+3*(1-d/38),true); } }       // falcı yönünü sezer, uzaklığını yalnız noktanın büyüklüğünden anlar
  if(state.kacis) nokta(tunel.x,tunel.z,"#ffd98a",4,true); else if(aga&&izT>0) nokta(isikKolon.position.x,isikKolon.position.z,"#d46556",3.5,true);       // Ağa yalnız duyduğu sesin yerini görür
  g.fillStyle=aga?"#d46556":"#fff8e8"; g.beginPath(); g.moveTo(0,-6*o); g.lineTo(4*o,4.5*o); g.lineTo(0,2*o); g.lineTo(-4*o,4.5*o); g.closePath(); g.fill();
}
