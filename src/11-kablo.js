// ---------- Karabasan jeneratörü bozar: üç kablo. Basılı tut, gerilsin; gerginlik işaretli aralıktayken bırak, kopsun ----------
const KABLO_RENK=["#b3261b","#d0a02a","#2f6fae"], KABLO_AD=["Kırmızı","Sarı","Mavi"], KABLO_T=[1,.86,.74], KABLO_BAS=[.62,.65,.68], KABLO_SON=[.9,.88,.86];
const KABLO_M=KABLO_RENK.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.5}));
const KABLO_G=[0,1,2].map(i=>{ const x=-.52+i*.2, e=new THREE.CatmullRomCurve3([[x,.98,.5],[x-.03,.86,.68],[x+.03,.62,.74+i*.03],[x+.07,.4,.62],[x+.06,.32,.44]].map(p=>new THREE.Vector3(...p))), uc=(a,b)=>new THREE.CatmullRomCurve3([0,.33,.66,1].map(k=>e.getPoint(a+(b-a)*k))); return [new THREE.TubeGeometry(e,18,.026,7),mergeGeometries([new THREE.TubeGeometry(uc(0,.24),6,.026,7),new THREE.TubeGeometry(uc(.8,1),5,.026,7)])]; });
function kabloKur(q,g){ q.kab=KABLO_G.map(([tam,kopuk],i)=>[mesh(tam,KABLO_M[i],0,0,0,g),mesh(kopuk,KABLO_M[i],0,0,0,g)]); q.kopuk=0; q.kop=0; q.sab=0; }
function kabloAc(i){ const q=jenler[i]; if(!q||q.d!==1||state.kablo||state.jenMini) return; state.kablo={i,n:q.kop||0,g:0,tut:false,kilit:.25,son:0,sonT:0,ac:0}; state.hiz=0; jenEtiket(KABLO_AD); document.body.classList.add("jenMini"); player.rotation.y=Math.atan2(q.x-player.position.x,q.z-player.position.z); ses("tik"); }
function kabloKapat(){ if(!state.kablo) return; state.kablo=null; document.body.classList.remove("jenMini"); }
function kabloTut(bas){
  const K=state.kablo; if(!K) return; if(bas){ if(K.kilit<=0){ K.tut=true; ses("gerilme"); } return; } if(!K.tut) return; K.tut=false; const n=Math.min(K.n,2);
  if(K.g>=KABLO_BAS[n]&&K.g<=KABLO_SON[n]){ K.son=1; K.sonT=.4; K.kilit=.38; K.g=0; bildir({t:"kablo",i:K.i,ok:1}); shake=Math.max(shake,.22); } else { K.son=0; K.kilit=.16; ses("tik"); }       // erken ya da geç bırakınca elinden kayar
}
function kabloCarp(){ const K=state.kablo; K.tut=false; K.g=0; K.son=-1; K.sonT=.55; K.kilit=.95; shake=Math.max(shake,.45); bildir({t:"kablo",i:K.i,ok:0}); }
function kabloOlay(m,aga){                                       // hakemden: bir kablo koptu ya da Karabasan çarpıldı
  const q=jenler[m.i]; if(!q) return; const y=walkY(q.x,q.z)+.8; if(!m.ok){ const p=golem.g.position; kivilcim(q.x,y,q.z+.6,40,7,ELEKTRIK,.5); kivilcim(p.x,1.8,p.z,24,5,ELEKTRIK,.4); ses("kivilcim",q.x,q.z); return; }
  q.kop=m.n; if(state.kablo&&state.kablo.i===m.i) state.kablo.n=m.n; if(!aga&&m.n===1) alertMsg("Karabasan bir jeneratörün kablolarını koparıyor","bad");
}
function kabloGuncelle(dt){
  for(const q of jenler){ if(!q.kab) continue; const n=q.d===1?Math.max(q.kop||0,Math.floor((q.ac||0)*KABLO_N)):q.sab?KABLO_N-Math.min(KABLO_N,q.a||0):0; if(n>q.kopuk){ const y=walkY(q.x,q.z)+.8; kivilcim(q.x-.3,y,q.z+.6,46,7,ELEKTRIK,.55,[0,2.5]); bulut(q.x-.3,y,q.z+.7,0xbcd4ff,.5,2.6,.12,1,[0,0,0],true); ses("kopma",q.x,q.z); } if(n!==q.kopuk){ q.kopuk=n; q.kab.forEach(([a,b],i)=>{ a.visible=i>=n; b.visible=i<n; }); }
    if(n&&q.d===1&&Math.random()<dt*2.5) kivilcim(q.x-.5+Math.random()*.4,walkY(q.x,q.z)+.9,q.z+.6,5,3,ELEKTRIK,.3); }
  const K=state.kablo; if(!K) return; const q=jenler[K.i], P=player.position; K.ac+=dt; K.kilit=Math.max(0,K.kilit-dt); K.sonT=Math.max(0,K.sonT-dt);
  const hareket=K.ac>.3&&(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].some(k=>keys[k])||Math.hypot(joy.x,joy.y)>.35);
  if(!q||q.d!==1||!state.running||state.paused||rol!=="aga"||golem.stun>0||state.golge>0||state.kav>0||state.agaAn||state.kacis||cine.on||Math.hypot(q.x-P.x,q.z-P.z)>4.4||hareket) return kabloKapat();
  if(K.tut){ K.g+=dt/KABLO_T[Math.min(K.n,2)]*(.75+K.g*.5); if(K.g>=1) kabloCarp(); } else K.g=Math.max(0,K.g-dt*4); kabloCiz(K);
}
function kabloCiz(K){                                            // açık pano: üç kablo, pençe, sağda gerginlik göstergesi
  const W=300,H=168,o=Math.min(2,devicePixelRatio), g=jg_, n=Math.min(K.n,2); if(jenTuval.width!==W*o){ jenTuval.width=W*o; jenTuval.height=H*o; } g.setTransform(o,0,0,o,0,0); g.clearRect(0,0,W,H); g.save(); g.beginPath(); g.roundRect(3,3,W-6,H-6,10); g.clip();
  const z=g.createLinearGradient(0,0,0,H); z.addColorStop(0,"#1b1c18"); z.addColorStop(.5,"#2b2c26"); z.addColorStop(1,"#151612"); g.fillStyle=z; g.fillRect(0,0,W,H); g.fillStyle="#0d0e0b"; g.fillRect(20,0,200,24); g.fillRect(20,H-24,200,24);
  g.lineCap="round"; g.lineJoin="round"; const t=state.time;
  for(let i=0;i<3;i++){ const x=54+i*64, kop=i<K.n, bu=i===K.n, ger=bu?K.g:0, tit=bu&&K.tut?Math.sin(t*90)*ger*ger*2.4:0, bx=x+ger*46+tit; g.fillStyle="#8b8570"; g.fillRect(x-10,16,20,13); g.fillRect(x-10,H-29,20,13); g.fillStyle="#3a3830"; g.beginPath(); g.arc(x,22,3.4,0,7); g.arc(x,H-22,3.4,0,7); g.fill();
    const ciz=(yol,k)=>{ for(const [w,c] of [[k+4,"#050504"],[k,KABLO_RENK[i]],[k*.28,"rgba(255,255,255,.22)"]]){ g.lineWidth=w; g.strokeStyle=c; g.beginPath(); yol(); g.stroke(); } };
    if(kop){ const s=Math.sin(t*3+i)*3; ciz(()=>{ g.moveTo(x,29); g.quadraticCurveTo(x-6,46,x+10+s,58); },10); ciz(()=>{ g.moveTo(x,H-29); g.quadraticCurveTo(x+5,H-44,x-9,H-52); },10); g.strokeStyle="#d79a5a"; g.lineWidth=1.3; for(let j=-2;j<=2;j++){ g.beginPath(); g.moveTo(x+10+s,58); g.lineTo(x+13+s+j*3.4,68-Math.abs(j)); g.moveTo(x-9,H-52); g.lineTo(x-12+j*3.4,H-62+Math.abs(j)); g.stroke(); } if(Math.random()<.1){ g.strokeStyle="#cfe2ff"; g.lineWidth=1.5; g.beginPath(); g.moveTo(x+12+s,66); g.lineTo(x+4+Math.random()*9,80); g.lineTo(x-4+Math.random()*9,94); g.lineTo(x-12,H-62); g.stroke(); } }
    else { g.globalAlpha=bu?1:.62; ciz(()=>{ g.moveTo(x,29); g.quadraticCurveTo(x+(bx-x)*.55,60,bx,84); g.quadraticCurveTo(x+(bx-x)*.55,108,x,H-29); },10*(1-ger*.42)); g.globalAlpha=1; }
    if(bu&&(K.g>.01||K.tut)){ for(let j=0;j<3;j++){ const y=72+j*12; g.fillStyle="#0a0908"; g.strokeStyle="#6e675a"; g.lineWidth=.8; g.beginPath(); g.moveTo(bx+46,y-5); g.quadraticCurveTo(bx+8,y-11,bx-9,y+3); g.quadraticCurveTo(bx+8,y-3,bx+46,y+5); g.closePath(); g.fill(); g.stroke(); } } }
  const X=250,Y0=18,Y1=H-18,L=Y1-Y0,ys=v=>Y1-v*L; g.fillStyle="#0b0b09"; g.fillRect(X-3,Y0-3,26,L+6); g.fillStyle="#3b3a32"; g.fillRect(X,Y0,20,L); g.fillStyle="#8e1a10"; g.fillRect(X,Y0,20,ys(KABLO_SON[n])-Y0); g.fillStyle=K.sonT>0&&K.son>0?"#6fe08a":"#35944a"; g.fillRect(X,ys(KABLO_SON[n]),20,(KABLO_SON[n]-KABLO_BAS[n])*L); const y=ys(Math.min(1,K.g)); g.fillStyle="rgba(240,230,205,.2)"; g.fillRect(X,y,20,Y1-y); g.fillStyle="#f3e9d2"; g.fillRect(X-6,y-2,32,4);
  if(K.sonT>0&&K.son<0){ g.fillStyle=`rgba(200,225,255,${K.sonT*(Math.random()*.6+.3)})`; g.fillRect(0,0,W,H); g.strokeStyle="#fff"; g.lineWidth=2; g.beginPath(); let a=54+n*64, b=26; g.moveTo(a,b); while(b<H-26){ b+=12; a+=(Math.random()-.5)*34; g.lineTo(a,b); } g.stroke(); } g.restore();
  el("jenA").childNodes.forEach((d,i)=>{ d.className=i<K.n?"ok":i===K.n?"su":""; }); el("jenP").className=K.sonT>0?(K.son>0?"iyi":K.son<0?"kotu":""):""; tusYaz("jenY",K.sonT>0&&K.son<0?"Çarpıldın! Yeşili geçmeden bırak":TOUCH?"Basılı tut, yeşildeyken bırak":"E ya da Sol tık basılı tut, yeşildeyken bırak");
}
addEventListener("keyup",e=>{ if(e.code==="KeyE"||e.code==="Space") kabloTut(false); }); for(const ev of ["mouseup","pointerup","pointercancel","blur"]) addEventListener(ev,()=>kabloTut(false));
