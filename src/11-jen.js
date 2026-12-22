// ---------- Jeneratör mini oyunu: E ile yaklaş, üstteki beş şalterin hepsini kaldır ----------
// Şalterler ev sahibinde tutulur; burada yalnız çizilir, tıklanınca ev sahibine bildirilir.
const SW_KUTU=new THREE.BoxGeometry(1.08,.12,.2), SW_KOL=new THREE.CylinderGeometry(.018,.018,.17,8).translate(0,.085,0), SW_TOP=new THREE.SphereGeometry(.035,10,8), SW_LED=new THREE.SphereGeometry(.022,8,6),
  SW_M=new THREE.MeshStandardMaterial({color:0x1e1f1c,roughness:.6,metalness:.5}), SW_TOPM=new THREE.MeshStandardMaterial({color:0xb81c10,roughness:.45}),
  LED_A=new THREE.MeshBasicMaterial({color:0x52ff7a,toneMapped:false}), LED_K=new THREE.MeshBasicMaterial({color:0xff2a1a,toneMapped:false});
const SW_X=k=>-.44+k*.22, SW_Y=1.24, SW_Z=.24, _sw=new THREE.Vector3();
function jenSartelKur(q){                                              // jeneratörün üstündeki şalter kutusu
  const g=q.sw=new THREE.Group(); g.position.set(q.x,walkY(q.x,q.z),q.z); const k=new THREE.Mesh(SW_KUTU,SW_M); k.position.set(0,SW_Y,SW_Z); g.add(k);
  q.s=q.s||[1,1,1,1,1]; q.kol=[]; q.led=[];
  for(let i=0;i<5;i++){ const p=new THREE.Group(); p.position.set(SW_X(i),SW_Y+.06,SW_Z); const c=new THREE.Mesh(SW_KOL,SW_M), t=new THREE.Mesh(SW_TOP,SW_TOPM); t.position.y=.17; p.add(c,t); p.rotation.x=q.s[i]?-.55:.55; g.add(p); q.kol.push(p);
    const l=new THREE.Mesh(SW_LED,q.s[i]?LED_A:LED_K); l.position.set(SW_X(i),SW_Y+.02,SW_Z+.105); g.add(l); q.led.push(l); }
  scene.add(g);
}
function jenAc(i){                                                      // E: şalterlere yaklaş
  const q=jenler[i]; if(!q||q.d!==0||state.jenMini) return; state.jenMini={i,t:0}; state.hiz=0; bildir({t:"jenAc",i}); document.body.classList.add("jenMini"); document.body.classList.remove("tikla");
  if(!TOUCH&&document.exitPointerLock) document.exitPointerLock(); ses("tik");
}
function jenKapat(kilitle){ const J=state.jenMini; if(!J) return; state.jenMini=null; bildir({t:"jenKapa",i:J.i}); document.body.classList.remove("jenMini");
  if(kilitle&&!TOUCH&&state.running&&!state.paused){ document.body.classList.add("tikla"); lockPointer(); } }       // tıklama ya da E ile kapanınca fare hemen yakalanır; Esc ile kapanınca bir tıklama ister
function jenTik(k){ const J=state.jenMini, q=J&&jenler[J.i]; if(!q||q.d!==0||!(k>=0&&k<5)) return; q.s[k]^=1; q.tikT=state.time; bildir({t:"sartel",i:J.i,k}); ses("tik"); shake=Math.max(shake,.05);
  if(q.s.every(Boolean)) setTimeout(()=>jenKapat(true),350); }
function jenKamera(dt){                                                 // jeneratörün üstüne yakın bakış
  const J=state.jenMini, q=jenler[J.i], P=player.position, y=walkY(q.x,q.z); let ux=P.x-q.x, uz=P.z-q.z; const d=Math.hypot(ux,uz)||1; ux/=d; uz/=d;
  if(uz<.2){ const a=Math.atan2(ux,Math.max(uz,.2)); ux=Math.sin(a); uz=Math.cos(a); }       // şalterler önde: kamera hep önden bakar
  const u=Math.min(1,(J.t+=dt)/.45), e=u*u*(3-2*u);
  camera.position.lerp(_sw.set(q.x+ux*1.25,y+2.2,q.z+uz*1.25),e*.5+.08); camera.lookAt(q.x,y+SW_Y+.05,q.z+SW_Z*.6);
  if(camera.near!==.05){ camera.near=.05; camera.updateProjectionMatrix(); } return true;
}
function jenGuncelle(dt){
  for(const q of jenler){ if(!q.kol) continue; for(let i=0;i<5;i++){ const h=q.d===1||q.s[i]?-.55:.55; q.kol[i].rotation.x+=(h-q.kol[i].rotation.x)*Math.min(1,dt*18); q.led[i].material=q.d===1||q.s[i]?LED_A:LED_K; } }
  const J=state.jenMini; if(!J) return; const q=jenler[J.i], P=player.position;
  const hareket=["KeyW","KeyA","KeyS","KeyD","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].some(k=>keys[k])||Math.hypot(joy.x-joy.x0,joy.y-joy.y0)>18;
  if(!q||q.d!==0||!state.running||benDurum!==D.SAG||state.sak>=0||state.kav>0||state.yakala>0||cine.on||Math.hypot(q.x-P.x,q.z-P.z)>4.5||hareket){ jenKapat(hareket&&q&&q.d===0); return; }
  const W=innerWidth, H=innerHeight, y=walkY(q.x,q.z); el("sartel").querySelectorAll(".sw").forEach((b,i)=>{ _sw.set(q.x+SW_X(i),y+SW_Y+.12,q.z+SW_Z).project(camera); b.style.transform=`translate(${(_sw.x+1)/2*W}px,${(1-_sw.y)/2*H}px) translate(-50%,-50%)`; b.classList.toggle("acik",!!q.s[i]); });
  el("sartelN").textContent=`${q.s.filter(Boolean).length}/5 açık`;
}
