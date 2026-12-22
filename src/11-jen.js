// ---------- Jeneratör: üç aşama, her birinde ibre yeşile gelince E ----------
// Fare hiç bırakılmaz, kamera serbesttir: ibreyi kollarken arkana da bakabilirsin. Yürümek işi bırakır, aşama yerinde kalır.
const JEN_AD=["Yakıt","Marş","Şebeke"], JEN_BOY=[2.1,1.75,1.45], JEN_PAY=[.27,.22,.18], SW_Y=1.12, SW_Z=.5;
const LED_A=new THREE.MeshBasicMaterial({color:0x52ff7a,toneMapped:false}), LED_K=new THREE.MeshBasicMaterial({color:0x5a120c,toneMapped:false}),
  JP_K=new THREE.MeshStandardMaterial({color:0x23251f,roughness:.55,metalness:.6}), JP_C=new THREE.MeshStandardMaterial({color:0x8a2016,roughness:.6,metalness:.3}), JP_I=new THREE.MeshBasicMaterial({color:0xb01c10}),
  JP_G=new THREE.MeshStandardMaterial({roughness:.4,emissive:0xffffff,emissiveIntensity:.12,map:canvasTex(128,128,(g,W)=>{ g.fillStyle="#d8ccb0"; g.fillRect(0,0,W,W); g.strokeStyle="#1c1712"; g.lineWidth=3; for(let i=0;i<=10;i++){ const a=Math.PI*(1.15+.7*i/10); g.beginPath(); g.moveTo(64+Math.cos(a)*54,82+Math.sin(a)*54); g.lineTo(64+Math.cos(a)*(i%5?46:40),82+Math.sin(a)*(i%5?46:40)); g.stroke(); } g.fillStyle="#1c1712"; g.font="bold 20px Arial"; g.textAlign="center"; g.fillText("V",64,104); })});
JP_G.emissiveMap=JP_G.map;
const VOLAN_G=(()=>{ const l=[new THREE.TorusGeometry(.33,.05,10,30),new THREE.CylinderGeometry(.07,.07,.14,12).rotateX(Math.PI/2)]; for(let i=0;i<5;i++) l.push(new THREE.BoxGeometry(.05,.62,.04).rotateZ(i*Math.PI/5)); return mergeGeometries(l.map(g=>g.toNonIndexed())).rotateY(Math.PI/2); })();
function jenPanoKur(q){                                                 // ön yüzdeki pano: gösterge, üç lamba; yanda volan
  const g=q.sw=new THREE.Group(); g.position.set(q.x,walkY(q.x,q.z),q.z); const p=new THREE.Group(); p.position.set(-.3,SW_Y,SW_Z); p.rotation.x=-.22; g.add(p);
  mesh(new THREE.BoxGeometry(.74,.46,.07),JP_K,0,0,0,p); mesh(new THREE.CylinderGeometry(.18,.18,.03,26).rotateX(Math.PI/2),JP_K,-.14,0,.045,p); mesh(new THREE.CircleGeometry(.155,26),JP_G,-.14,0,.064,p);
  q.ibre=new THREE.Group(); q.ibre.position.set(-.14,-.045,.07); p.add(q.ibre); mesh(new THREE.BoxGeometry(.012,.13,.004),JP_I,0,.065,0,q.ibre);
  q.led=[0,1,2].map(i=>mesh(new THREE.SphereGeometry(.03,12,8),LED_K,.2,.13-i*.13,.05,p)); q.volan=mesh(VOLAN_G,JP_C,.92,.66,0,g); q.hizV=0; kabloKur(q,g); g.traverse(o=>{ if(o.isMesh) o.castShadow=false; }); scene.add(g);
}
const jenIbre=J=>Math.sin(J.t*Math.PI*2/J.T)*.96+Math.sin(J.t*5.3)*.04;           // -1..1
function jenYeni(J,a){ J.a=a; J.w=JEN_PAY[Math.min(a,2)]*(benKar()===OZ.elektrikci?1.7:1); J.T=JEN_BOY[Math.min(a,2)]; let c=J.c??-.4; for(let i=0;i<9;i++){ c=(Math.random()*2-1)*(.92-J.w); if(Math.abs(c-(J.c??9))>.35) break; } J.c=c; }
const benKar=()=>{ const v=V.get(ben); return v?v.kar:-1; };
function jenAc(i){ const q=jenler[i]; if(!q||q.d!==0||state.jenMini) return; jenEtiket(JEN_AD); state.jenMini={i,t:0,kilit:.35,son:0,sonT:0}; jenYeni(state.jenMini,q.a||0); state.hiz=0; document.body.classList.add("jenMini"); player.rotation.y=Math.atan2(q.x-player.position.x,q.z-player.position.z); ses("tik"); }
function jenKapat(){ if(!state.jenMini) return; state.jenMini=null; document.body.classList.remove("jenMini"); }
function jenVur(){ const J=state.jenMini; if(!J||J.kilit>0) return; const ok=Math.abs(jenIbre(J)-J.c)<=J.w+.02; J.kilit=ok?.3:.85; J.son=ok?1:-1; J.sonT=.45; J.dur=jenIbre(J); bildir({t:"jenVur",i:J.i,ok:ok?1:0}); if(!ok) shake=Math.max(shake,.35); }
function jenAsama(m,beni){ const q=jenler[m.i]; if(!q) return; q.a=m.a; q.hizV=m.ok?Math.max(q.hizV,5+4*m.a):0; const y=walkY(q.x,q.z)+1.2;
  if(m.ok) ses("mars",q.x,q.z); else { burst(q.x,y,q.z+.5,0xffb040,18); ses("kivilcim",q.x,q.z); if(beni) alertMsg(benKar()===OZ.elektrikci?"Kaçırdın":"Kıvılcım! Karabasan duydu","bad"); }
  const J=state.jenMini; if(J&&J.i===m.i&&m.a<JEN_ASAMA) jenYeni(J,m.a); }
function jenGuncelle(dt){
  const J=state.jenMini; for(const q of jenler){ if(!q.volan) continue; const cal=q.d===1; q.hizV+=((cal?16:0)-q.hizV)*Math.min(1,dt*(cal?1.5:.8)); q.volan.rotation.x+=q.hizV*dt; q.sw.position.y=walkY(q.x,q.z)+(cal?Math.sin(state.time*47)*.006:0); q.led.forEach((l,i)=>{ l.material=cal||i<(q.a||0)?LED_A:LED_K; }); q.ibre.rotation.z=J&&jenler[J.i]===q?-jenIbre(J)*1.05:cal?-.55+Math.sin(state.time*31)*.04:1.05; }
  if(!J) return; const q=jenler[J.i], P=player.position; J.t+=J.kilit>0&&J.son<0?0:dt; J.kilit=Math.max(0,J.kilit-dt); J.sonT=Math.max(0,J.sonT-dt); J.ac=(J.ac||0)+dt;
  const hareket=J.ac>.3&&(["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].some(k=>keys[k])||Math.hypot(joy.x,joy.y)>.35);
  if(!q||q.d!==0||!state.running||state.paused||benDurum!==D.SAG||state.sak>=0||state.kav>0||state.yakala>0||cine.on||Math.hypot(q.x-P.x,q.z-P.z)>4.5||hareket) return jenKapat();
  jenCiz(J);
}
const jenTuval=el("jenG"), jg_=jenTuval.getContext("2d");
function jenCiz(J){                                                     // eski bir voltmetre: kemik rengi kadran, yeşil alan, kırmızı ibre
  const W=300,H=168,o=Math.min(2,devicePixelRatio), g=jg_; if(jenTuval.width!==W*o){ jenTuval.width=W*o; jenTuval.height=H*o; } g.setTransform(o,0,0,o,0,0); g.clearRect(0,0,W,H);
  const X=W/2, Y=156, R=128, A=v=>-Math.PI/2+v*1.02, yay_=(r,a,b,k,c)=>{ g.beginPath(); g.arc(X,Y,r,A(a),A(b)); g.lineWidth=k; g.strokeStyle=c; g.stroke(); };
  g.save(); g.beginPath(); g.roundRect(3,3,W-6,H-6,10); g.clip(); const z=g.createRadialGradient(X,Y-30,10,X,Y-30,190); z.addColorStop(0,"#e6dbc0"); z.addColorStop(.6,"#c9bb9a"); z.addColorStop(1,"#7d6f55"); g.fillStyle=z; g.fillRect(0,0,W,H);
  g.fillStyle="rgba(70,45,20,.055)"; for(const [x,y,r] of [[42,30,26],[250,120,34],[214,26,14],[96,138,20]]){ g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }
  yay_(R-13,-1,1,20,"rgba(40,28,16,.16)"); yay_(R-13,J.c-J.w,J.c+J.w,20,J.sonT>0&&J.son>0?"#3fae57":"#2f7d3f"); yay_(R,-1,1,2,"#1c1712");
  for(let i=0;i<=20;i++){ const a=A(i/10-1), r=i%5?R-9:R-22; g.beginPath(); g.moveTo(X+Math.cos(a)*R,Y+Math.sin(a)*R); g.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r); g.lineWidth=i%5?1:2.2; g.strokeStyle="#1c1712"; g.stroke(); }
  g.fillStyle="#1c1712"; g.font="700 21px 'Amatic SC',Georgia"; g.textAlign="center"; g.fillText(JEN_AD[Math.min(J.a,2)].toLocaleUpperCase("tr"),X,Y-52);
  const a=A(jenIbre(J)); g.lineCap="round"; g.strokeStyle="rgba(0,0,0,.28)"; g.lineWidth=4; g.beginPath(); g.moveTo(X+3,Y+4); g.lineTo(X+3+Math.cos(a)*(R-6),Y+4+Math.sin(a)*(R-6)); g.stroke(); g.strokeStyle=J.sonT>0&&J.son<0?"#ff3a20":"#8e1610"; g.lineWidth=3; g.beginPath(); g.moveTo(X,Y); g.lineTo(X+Math.cos(a)*(R-4),Y+Math.sin(a)*(R-4)); g.stroke(); g.fillStyle="#1c1712"; g.beginPath(); g.arc(X,Y,15,0,7); g.fill();
  const c=g.createLinearGradient(0,0,W,H); c.addColorStop(0,"rgba(255,255,255,.20)"); c.addColorStop(.35,"rgba(255,255,255,.02)"); c.addColorStop(1,"rgba(0,0,0,.25)"); g.fillStyle=c; g.fillRect(0,0,W,H); g.restore();
  el("jenA").childNodes.forEach((d,i)=>{ d.className=i<J.a?"ok":i===J.a?"su":""; }); el("jenP").className=J.sonT>0?(J.son>0?"iyi":"kotu"):""; tusYaz("jenY",TOUCH?"Yeşildeyken dokun. Yürürsen bırakırsın":"Yeşildeyken E ya da Sol tık. Yürürsen bırakırsın");
}
const jenEtiket=l=>el("jenA").replaceChildren(...l.map(a=>{ const d=document.createElement("span"); d.textContent=a; return d; })); jenEtiket(JEN_AD);
el("jenP").addEventListener("pointerdown",e=>{ e.preventDefault(); e.stopPropagation(); state.kablo?kabloTut(true):jenVur(); });
