// ---------- Duruma göre ek hareketler: ışıktan gözünü koruma, kör olma, darbede siper alma, çömelip uğraşma, tuzakta çırpınma, sayarken yüz kapama ----------
const _hp=new THREE.Vector3(), _hm=new THREE.Matrix4();
function yuzNok(I){                                              // gözlerin ortası, bedenin kendi uzayında
  if(!I.gn){ const T=I.T, t=T.ters[T.kem.findIndex(k=>k[0]==="Head")], b=new THREE.Vector3().setFromMatrixPosition(t.clone().invert()), o=I.gn=new THREE.Object3D(); o.position.set(0,T.goz[1]>.5?T.goz[1]:b.y+.085,T.goz[1]>.5?T.goz[2]:b.z+.1).applyMatrix4(t); I.b.Head.add(o); }
  I.kok.updateWorldMatrix(true,true); return _hp.setFromMatrixPosition(I.gn.matrixWorld).applyMatrix4(_hm.copy(I.kok.matrixWorld).invert()); }
function elYuz(I,y,x,yy,z,dx,dy,dz,k,kiv=.12){ elUzat(I,y,x,yy,z,k); yonelt(I,I.b[y+"Hand"],I.b[y+"Finger2"],dx,dy,dz,k); for(let f=1;f<5;f++) for(const e of ["","1"]){ if(I.b[y+"Finger"+f+e]) don_(I,y+"Finger"+f+e,-kiv*k,0,0); } }
function ekPoz(I,k,dt,kara,uy){
  const t=state.time, yak=(ad,h,hz)=>{ I[ad]=(I[ad]||0)+((h?1:0)-(I[ad]||0))*Math.min(1,dt*hz); return I[ad]>.012?I[ad]:0; };
  if(kara){ const kor=yak("kor",k===golem&&golem.stun>0,13), s=yak("spr",(k===golem&&golem.isik||k.cineIsik)&&!(k===golem&&(golem.stun>0||agaHedef.vur>0)),11), w=Math.sin(t*23)*.012+Math.sin(t*37)*.007;
    if(kor){ don_(I,"Spine1",-.3*kor,Math.sin(t*5)*.18*kor,0); don_(I,"Spine2",-.22*kor,0,Math.sin(t*7)*.1*kor); don_(I,"Head",-.25*kor,Math.sin(t*11)*.3*kor,0); const p=yuzNok(I).clone(); for(const y of ["L","R"]){ const q=y==="L"?1:-1; elYuz(I,y,p.x+q*.085+w,p.y-.13,p.z+.075,-q*.38,1,-.12,kor,.3); } }       // fişek: iki eliyle gözünü tutar, sendeler
    else if(s){ don_(I,"Spine1",.13*s,0,0); don_(I,"Spine2",.1*s,.3*s,0); don_(I,"Head",-.3*s,.45*s,.12*s); const p=yuzNok(I).clone(); elYuz(I,"R",p.x-.15+w,p.y-.05+w,p.z+.12,1,.3,-.12,s,.1); elYuz(I,"L",p.x+.3+w,p.y+.02-w,p.z+.42,-.2,1,.35,s,.2); } return; }       // fener: bir eli gözünde, öteki ışığa karşı
  if(uy) return;
  const irk=yak("irk",k.irkil>0,24), is=k.calis, cm=yak("clz",is===1,8), ay=yak("cly",is>1,8), kk=yak("kk",k.kokT>0,9), sy=yak("sy",k.sayar,5), ln=yak("ln",k.lanetli&&!is,5);
  if(ln){ don_(I,"Spine1",-.22*ln,0,.05*Math.sin(t*2)*ln); don_(I,"Head",-.2*ln,.2*Math.sin(t*3.1)*ln,.1*ln); const p=yuzNok(I).clone(); elYuz(I,"L",p.x+.11,p.y-.02,p.z+.03,-.3,1,-.3,ln*.95,.2); }       // lanet: başını tutar
  if(cm){ const w=Math.sin(t*6)*.05, p=yuzNok(I).clone(); don_(I,"Head",-.35*cm,0,0); elYuz(I,"L",.13,Math.max(.12,p.y-.72)+w,p.z+.33,-.2,-.5,1,cm,.3); elYuz(I,"R",-.12,Math.max(.1,p.y-.74)-w,p.z+.36+w*.5,.2,-.5,1,cm,.3); }
  if(ay){ const w=Math.sin(t*7)*.04, z=Math.sin(t*3.3)*.05, p=yuzNok(I).clone(); don_(I,"Spine1",-.12*ay,0,0); don_(I,"Head",-.22*ay,0,0); elYuz(I,"L",.15+z,p.y-.48+w,p.z+.3,-.15,.25,1,ay,.35); elYuz(I,"R",-.14-z,p.y-.44-w,p.z+.34,.15,.25,1,ay,.4); }
  if(kk){ don_(I,"Spine1",-.18*kk,.35*Math.sin(t*6)*kk,.14*Math.sin(t*8.3)*kk); don_(I,"Head",-.45*kk,0,0); const p=yuzNok(I).clone(); for(const y of ["L","R"]){ const q=y==="L"?1:-1, w=Math.sin(t*9+q)*.11; elYuz(I,y,p.x+q*.44,p.y-.42+w,p.z+.1+w*.6,q*.7,.1,.6,kk*.95,.25); } }
  if(sy){ don_(I,"Spine1",-.1*sy,0,0); don_(I,"Head",-.32*sy,0,0); const p=yuzNok(I).clone(); for(const y of ["L","R"]){ const q=y==="L"?1:-1; elYuz(I,y,p.x+q*.07,p.y-.1,p.z+.05,-q*.42,1,-.1,sy,.1); } }
  if(irk){ don_(I,"Spine1",.14*irk,0,0); don_(I,"Head",-.2*irk,.4*irk,0); const p=yuzNok(I).clone(); for(const y of ["L","R"]){ const q=y==="L"?1:-1; elYuz(I,y,p.x-q*.02,p.y+(q>0?.03:-.07),p.z+.19,-q*.8,.7,.1,irk,.3); } }       // darbe: kollarını yüzüne siper eder
}
// Karabasan'ı oynayana: ışık hangi yandan geliyorsa ekranın o yanı parlar, ortada uyarı çıkar
let isikA=0, isikX=50, isikS=0;
function isikUyari(dt){
  const aga=rol==="aga"&&state.running&&!cine.on&&!(state.yakala>0), P=player.position, fen=aga&&golem.isik&&!(golem.stun>0), lam=aga&&!fen&&!(state.golge>0)&&hazirlik<=0&&aydinlik(P.x,P.z); let x=0, n=0;
  if(fen) V.forEach(v=>{ if(v.k&&v.durum===D.SAG&&v.fener&&!v.sak&&fenerde(v.x,v.z,v.r,P.x,P.z)){ const dx=v.x-P.x, dz=v.z-P.z, d=Math.hypot(dx,dz)||1, sag=(dx*Math.cos(camYaw)-dz*Math.sin(camYaw))/d, on=(-dx*Math.sin(camYaw)-dz*Math.cos(camYaw))/d; x+=on>.55?50+sag*62:sag<0?-4:104; n++; } });
  if(n) isikX+=(x/n-isikX)*Math.min(1,dt*8); if(fen&&isikS<=0){ ses("yanma"); isikS=1.5; } isikS=Math.max(0,isikS-dt); isikA+=((fen?1:0)-isikA)*Math.min(1,dt*(fen?9:4));
  const u=el("isikU"), g=isikA>.02; u.classList.toggle("on",fen||lam); u.classList.toggle("lamba",!!lam); if(fen||lam){ put("isikB",fen?"Fener gözünü yakıyor":"Sokak ışığındasın"); put("isikM",fen?"Yavaşladın. Hüzmeden çık ya da duvarın arkasına geç":"Işık seni yavaşlatıyor, karanlığa geç"); }
  const f=el("isikP").style; f.opacity=g?isikA*(.86+.14*Math.sin(state.time*19)):0; if(g) f.background=`radial-gradient(circle at ${isikX.toFixed(1)}% 44%,rgba(255,244,218,.8) 0,rgba(255,206,130,.34) 17%,rgba(190,70,30,.17) 40%,transparent 68%)`;
}
