// ---------- Şehir üreteci ----------
// Aynı tohum (sayı) her bilgisayarda aynı şehri verir: odayı kuran yalnız tohumu yollar, herkes sokakları kendi ekranında kurar.
// Sıra: ortaya meydan → çevresi rastgele caddelerle bölünür → her ada bir türe dönüşür → kaldırım, çizgi, süs → parça parça birleştirilir.
const tohumlu=a=>()=>{ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
// Hızlı arama ızgarası: her hücre, en çok 4 m yakınındaki engelleri tutar. Şehir büyüdükçe çarpışma hesabı yavaşlamaz.
const HC=8, izgara=new Map(), hucre=(x,z)=>(Math.floor(x/HC)+64)*128+Math.floor(z/HC)+64, kIzgara=new Map(), wIzgara=new Map();
const yay_=(m,o,x0,x1,z0,z1)=>{ for(let i=Math.floor(x0/HC);i<=Math.floor(x1/HC);i++) for(let j=Math.floor(z0/HC);j<=Math.floor(z1/HC);j++){ const k=(i+64)*128+j+64; if(!m.has(k)) m.set(k,[]); m.get(k).push(o); } };
const engelEkle=o=>yay_(izgara,o,o.x-o.hw-4,o.x+o.hw+4,o.z-o.hd-4,o.z+o.hd+4);
{ const it=obstacles.push.bind(obstacles); obstacles.push=(...l)=>{ l.forEach(engelEkle); return it(...l); }; }
const bosMu=(x,z,r)=>{ const l=izgara.get(hucre(x,z)); return !l||!l.some(o=>Math.abs(x-o.x)<o.hw+r&&Math.abs(z-o.z)<o.hd+r); };

const WALK_H=.14, walks=[], walkY=(x,z)=>{ const l=wIzgara.get(hucre(x,z)); if(l) for(const w of l) if(x>w.x0&&x<w.x1&&z>w.z0&&z<w.z1) return WALK_H; return 0; };
const onWalk=(x,z,r=0)=>{ const l=wIzgara.get(hucre(x,z)); return !!l&&l.some(w=>x>w.x0-r&&x<w.x1+r&&z>w.z0-r&&z<w.z1+r); };
const PARKE=canvasTex(512,512,(g,W,H)=>{                         // 4 m'lik karo, taşlar birbirine kilitlenir
  g.fillStyle="#5f5d5a"; g.fillRect(0,0,W,H);
  const red=["#a8503f","#9c4838","#b25b48"], grey=["#a9a7a2","#9d9b97","#b4b2ac","#a3a19b"], k=[0,5,5,0,-5,-5,0];
  for(let r=0;r<16;r++) for(let c=-1;c<9;c++){
    const x=c*64+(r%2?32:0), y=r*32, cc=((c*2+(r%2))%16+16)%16, d=Math.abs(cc-8)/2+Math.abs(r-8)/2;       // kırmızı baklava deseni
    g.fillStyle=pick(d>2.5&&d<4.1?red:grey); g.beginPath();
    k.forEach((v,i)=>g.lineTo(x+2+i*10,y+2+v)); [...k].reverse().forEach((v,i)=>g.lineTo(x+62-i*10,y+30+v)); g.closePath(); g.fill(); }
});
const TACT=canvasTex(128,128,(g,W,H)=>{ g.fillStyle="#d9a91f"; g.fillRect(0,0,W,H); for(let y=16;y<H;y+=32){ g.fillStyle="#a87f10"; g.fillRect(6,y-5,W-12,14); g.fillStyle="#f3cb4d"; g.fillRect(6,y-8,W-12,11); } g.fillStyle="#a87f10"; g.fillRect(0,0,3,H); });
const BORDUR=canvasTex(256,32,(g,W,H)=>{ g.fillStyle="#e8b51e"; g.fillRect(0,0,W/2,H); g.fillStyle="#26272a"; g.fillRect(W/2,0,W/2,H); for(let i=0;i<160;i++){ g.fillStyle=`rgba(150,148,142,${Math.random()*.5})`; g.fillRect(Math.random()*W,Math.random()*H,rnd(2,7),rnd(1,3)); } });
for(const t of [PARKE,TACT,BORDUR]) t.wrapS=t.wrapT=THREE.RepeatWrapping;
const yerMat=map=>new THREE.MeshStandardMaterial({map,roughness:.93}), parke=foto(new THREE.MeshStandardMaterial({color:0x8f8a82,roughness:.93}),"kaldirim",.3,1.5,1.1), tact=yerMat(TACT), bordur=foto(new THREE.MeshStandardMaterial({color:0x8a857c,roughness:.95}),"sivaC",.55,2), arnavut=foto(new THREE.MeshStandardMaterial({color:0x8a877f,roughness:.95}),"tas",.36,1.45,1.5);
const world=(m,u)=>{ const p=m.geometry.attributes.position, uv=m.geometry.attributes.uv; for(let i=0;i<p.count;i++) uv.setXY(i,...u(p.getX(i)+m.position.x,p.getZ(i)+m.position.z)); m.castShadow=false; return m; };
const flat=(w,d,y,x,z,mt,u)=>world(mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),mt,x,y,z),u);
const K_B=.3, dubaY=M(0xf0b81c), dubaS=M(0x232427), dubaG=new THREE.CylinderGeometry(.09,.1,.8,8), bantG=new THREE.CylinderGeometry(.1,.1,.16,8);
const PAINT=new THREE.MeshStandardMaterial({color:0x6e6b62,roughness:.9});
const ROGAR=new THREE.MeshStandardMaterial({roughness:.6,metalness:.4,map:canvasTex(128,128,(g,W,H)=>{ g.fillStyle="#3b3e43"; g.fillRect(0,0,W,H); g.strokeStyle="#6b7077"; g.lineWidth=5; for(const r of [58,40]){ g.beginPath(); g.arc(64,64,r,0,7); g.stroke(); } g.fillStyle="#7d828a"; for(let i=0;i<12;i++){ const a=i*Math.PI/6; g.beginPath(); g.arc(64+Math.cos(a)*49,64+Math.sin(a)*49,3.5,0,7); g.fill(); } g.font="bold 13px Arial"; g.textAlign="center"; g.fillText("MAHALLE",64,62); g.fillText("SU",64,80); })});
// sides: yola bakan kenarlar; her binanın önü boydan boya kaldırım
function walk(x0,x1,z0,z1,sides){
  walks.push({x0,x1,z0,z1,sides}); const w=x1-x0, d=z1-z0, x=(x0+x1)/2, z=(z0+z1)/2;
  flat(w-K_B,d-K_B,WALK_H+.005,x,z,parke,(a,b)=>[a/4,b/4]);
  for(const s of sides){
    const ax=s==="n"||s==="s", c=s==="n"?z0:s==="s"?z1:s==="w"?x0:x1, o=s==="n"||s==="w"?1:-1, len=ax?w:d-2*K_B;
    world(mesh(ax?new THREE.BoxGeometry(len,WALK_H,K_B):new THREE.BoxGeometry(K_B,WALK_H,len),bordur,ax?x:c+o*K_B/2,WALK_H/2,ax?c+o*K_B/2:z),(a,b)=>[(ax?a:b)/2.4,.5]);
  }
}
function kamIsin(a,b,pay=.35){                                  // a'dan b'ye giderken ilk engele kadar olan oran (0-1)
  const dx=b.x-a.x, dy=b.y-a.y, dz=b.z-a.z, L=Math.hypot(dx,dy,dz); if(L<1e-4) return 1; let en=1;
  const l=kIzgara.get(hucre((a.x+b.x)/2,(a.z+b.z)/2)); if(l) for(const k of l){
    if(Math.max(a.x,b.x)<k[0]-pay||Math.min(a.x,b.x)>k[3]+pay||Math.max(a.z,b.z)<k[2]-pay||Math.min(a.z,b.z)>k[5]+pay) continue;
    const ic=m=>a.x>k[0]-m&&a.x<k[3]+m&&a.y>k[1]-m&&a.y<k[4]+m&&a.z>k[2]-m&&a.z<k[5]+m; if(ic(0)) continue; const m=ic(pay)?0:pay;
    let t0=0,t1=1; for(const [o,d,lo,hi] of [[a.x,dx,k[0]-m,k[3]+m],[a.y,dy,k[1]-m,k[4]+m],[a.z,dz,k[2]-m,k[5]+m]]){ if(Math.abs(d)<1e-6){ if(o<lo||o>hi){ t0=2; break; } continue; } const p=(lo-o)/d, q=(hi-o)/d; t0=Math.max(t0,Math.min(p,q)); t1=Math.min(t1,Math.max(p,q)); }
    if(t0<=t1&&t0<en) en=m?t0:Math.max(0,t0-.12/L);
  }
  return en;
}
// ---------- Yeni sokak eşyaları ----------
const BOYA=[0x5b1f1a,0x23384f,0x6f6a5c,0x2f4433,0x8a8375,0x1c1d20].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.45,metalness:.35})), LASTIK=M(0x0d0d0e), TAS=foto(new THREE.MeshStandardMaterial({color:0x7d7a72,roughness:.95}),"sivaC",.9,2.1), TUGLA=foto(new THREE.MeshStandardMaterial({color:0x8b8378,roughness:.95}),"sivaA",.36,2,1.4), TOPRAK=foto(new THREE.MeshStandardMaterial({color:0x6b5f50,roughness:1}),"camur",.4,1.5,1.3), KULE=new THREE.MeshStandardMaterial({color:0x5a1f16,roughness:.6,metalness:.3}), COPK=foto(new THREE.MeshStandardMaterial({color:0x5a7a64,roughness:.7,metalness:.2,emissive:0x101a14,emissiveIntensity:.5}),"pas",.5,1.5), SELVI=new THREE.MeshStandardMaterial({color:0x11180f,roughness:1}), CAMK=new THREE.MeshStandardMaterial({color:0x101417,roughness:.15,metalness:.3});
function araba(x,z,boyuna){                                      // köşeli, 80'lerden kalma park etmiş araba
  if(!bosMu(x,z,2.4)) return; const g=new THREE.Group(); g.position.set(x,walkY(x,z),z); g.rotation.y=(boyuna?0:Math.PI/2)+(Math.random()<.5?Math.PI:0)+rnd(-.04,.04); koy("araba",x,g.position.y,z,g.rotation.y,.98);
  obstacles.push({x,z,hw:boyuna?.95:2.15,hd:boyuna?2.15:.95,h:1.5});
}
const cizgi=(x,z,w,d)=>{ if(onWalk(x,z,Math.max(w,d)/2+.1)||!bosMu(x,z,Math.max(w,d)/2)) return; nd(mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),PAINT,x,.02,z)); };

const kamSon=new THREE.Vector3(1e9,0,0), kamKutu=[], meydanKutu=[];                                              // kameranın giremeyeceği kutular: duvar, balkon, cumba, tente, tabela
function cop(x,z){ if(!bosMu(x,z,1.5)) return; const g=new THREE.Group(); g.position.set(x,walkY(x,z),z); g.rotation.y=Math.floor(rnd(0,4))*Math.PI/2; kok.add(g); mesh(new THREE.BoxGeometry(1.5,1.05,1),COPK,0,.72,0,g); const k=mesh(new THREE.BoxGeometry(1.56,.07,1.06),COPK,0,1.3,-.12,g); k.rotation.x=-.28; for(const sx of [-.6,.6]) nd(mesh(new THREE.CylinderGeometry(.1,.1,.08,8).rotateZ(Math.PI/2),LASTIK,sx,.1,.35,g)); obstacles.push({x,z,hw:.8,hd:.8,h:1.3}); SEHIR.sakla.push({x,z,tur:0,a:g.rotation.y}); }
function direk(x,z){ if(!bosMu(x,z,.9)) return; koy("lamba",x,walkY(x,z),z,rnd(0,6.3),1.36); obstacles.push({x,z,hw:.14,hd:.14,h:5.3}); SEHIR.lamba.push({x,z,y:4.62}); }
function jenerator(x,z){                                         // tekerlekli eski jeneratör: boru şase, dilimli motor, yakıt deposu, egzoz. Gösterge panosu ve volan 11-jen içinde
  const g=new THREE.Group(), y=walkY(x,z), G=mesh; g.position.set(x,y,z); kok.add(g); const gv=new THREE.MeshStandardMaterial({color:0x8a5a16,roughness:.6,metalness:.25}), kr=new THREE.MeshStandardMaterial({color:0x2a2c28,roughness:.5,metalness:.6}), pas=new THREE.MeshStandardMaterial({color:0x4a2413,roughness:.9}), sil=(r,b,k=14)=>new THREE.CylinderGeometry(r,r,b,k);
  G(new THREE.BoxGeometry(.62,.5,.62),kr,-.36,.62,-.02,g); for(let i=0;i<6;i++) nd(G(new THREE.BoxGeometry(.7,.022,.7),DEMIR,-.36,.44+i*.075,-.02,g)); G(sil(.27,.62,20).rotateZ(Math.PI/2),gv,.38,.64,0,g); for(const sx of [.12,.64]) nd(G(new THREE.TorusGeometry(.275,.022,8,24).rotateY(Math.PI/2),kr,sx,.64,0,g));
  G(new THREE.CapsuleGeometry(.17,.72,6,16).rotateZ(Math.PI/2),gv,.02,1.28,-.12,g); G(sil(.055,.07),kr,.3,1.46,-.12,g); for(const sx of [-.24,.3]) nd(G(new THREE.TorusGeometry(.175,.012,6,22).rotateY(Math.PI/2),kr,sx,1.28,-.12,g));
  G(sil(.045,.62,10),pas,-.72,1.18,-.3,g); G(sil(.075,.34,12),pas,-.72,1.36,-.3,g); nd(G(sil(.04,.2,10).rotateZ(.9),pas,-.79,1.58,-.3,g));
  for(const b of [-1,1]){ for(const a of [-1,1]) G(sil(.032,1.34,8),DEMIR,a*.8,.74,b*.46,g); for(const h of [.12,1.4]) G(sil(.032,1.66,8).rotateZ(Math.PI/2),DEMIR,0,h,b*.46,g); } for(const a of [-1,1]) for(const h of [.12,1.4]) G(sil(.032,.96,8).rotateX(Math.PI/2),DEMIR,a*.8,h,0,g);
  for(const b of [-1,1]) G(new THREE.TorusGeometry(.17,.06,8,20),LASTIK,-.62,.22,b*.54,g); nd(G(new THREE.TorusGeometry(.26,.03,6,20,4.6).rotateX(-Math.PI/2),LASTIK,1.05,.04,.35,g)); obstacles.push({x,z,hw:.85,hd:.55,h:1.5+y}); SEHIR.jen.push({x,z});
}
const DOLAP=foto(new THREE.MeshStandardMaterial({color:0x7c8a80,roughness:.55,metalness:.35,emissive:0x14201a,emissiveIntensity:.5}),"pas",.45,1.5), DOLAP_K=new THREE.MeshStandardMaterial({color:0x434b46,roughness:.6,metalness:.35,emissive:0x14201a,emissiveIntensity:.5}), PANO_U=new THREE.MeshStandardMaterial({roughness:.6,map:canvasTex(128,128,(g,W)=>{ g.fillStyle="#d9b21c"; g.beginPath(); g.moveTo(64,8); g.lineTo(122,116); g.lineTo(6,116); g.closePath(); g.fill(); g.lineWidth=7; g.strokeStyle="#111"; g.stroke(); g.fillStyle="#111"; g.beginPath(); g.moveTo(72,36); g.lineTo(46,80); g.lineTo(64,80); g.lineTo(54,106); g.lineTo(84,64); g.lineTo(66,64); g.closePath(); g.fill(); })}), PANO_Y=new THREE.MeshStandardMaterial({roughness:.7,map:canvasTex(256,64,(g,W,H)=>{ g.fillStyle="#e8e2d4"; g.fillRect(0,0,W,H); g.fillStyle="#a3140c"; g.font="bold 30px Arial"; g.textAlign="center"; g.fillText("TEHLİKE",W/2,30); g.fillStyle="#111"; g.font="17px Arial"; g.fillText("YÜKSEK GERİLİM",W/2,54); })});
// Yerleştirilen hazır nesneler (9-esya.js çizer): yeri herkeste aynı olsun diye burada, tohumlu rastgeleyle seçilir
function koy(tip,x,y,z,a=0,s=1,ex=0,ez=0){ SEHIR.esya.push({tip,x,y,z,a,s,ex,ez}); }
function moloz(x,z,r=1,n=12,y=null){ const h=y??walkY(x,z); for(let i=0;i<n;i++){ const a=rnd(0,6.3), d=r*Math.sqrt(Math.random()), b=rnd(.1,.42)*(1.2-d/r*.6), m=mesh(new THREE.BoxGeometry(b,b*rnd(.35,.8),b*rnd(.6,1.4)),TUGLA,x+Math.cos(a)*d,h+b*.2+(1-d/r)*.16,z+Math.sin(a)*d); m.rotation.set(rnd(-.5,.5),rnd(0,3),rnd(-.5,.5)); m.castShadow=b>.24; } }
function dokuntu(x,z,a){                                         // kapı önünde bırakılıp gidilmiş eşya
  const u=Math.random(), y=walkY(x,z); if(!bosMu(x,z,.9)) return; if(u<.24){ for(let i=0,n=1+(Math.random()*3|0);i<n;i++) koy("poset",x+rnd(-.5,.5),y,z+rnd(-.5,.5),rnd(0,6.3),rnd(.9,1.5)); } else if(u<.36) koy("kova",x,y,z,a,1); else if(u<.46) koy("bavul",x,y,z,a+rnd(-.6,.6),.9); else if(u<.55) koy("sandalye",x,y,z,rnd(0,6.3),1); else if(u<.62) koy("sandalye",x,y+.2,z,rnd(0,6.3),1,1.5); else if(u<.69) koy("tv",x,y,z,a+rnd(-.5,.5),1.1); else if(u<.78){ koy("lastik",x,y+.09,z,0,1,1.57); if(Math.random()<.5) koy("lastik",x+.1,y+.25,z+.05,.4,1,1.57); } else if(u<.88) koy("kasa",x,y,z,a+rnd(-.3,.3),1); else moloz(x,z,.8,9);
}
function salincakliIskemle(x,z,a){ if(!bosMu(x,z,1)) return; const y=walkY(x,z); SEHIR.esya.push({tip:"salincakli",x,y,z,a,s:1.05,ex:0,ez:0,sal:1}); obstacles.push({x,z,hw:.4,hd:.4,h:1.1}); }
// Çocuk parkı: Deniz'in saydığı yer. Salıncağın biri kendi kendine sallanır
function park(r){
  const [mx,mz]=ort(r), w=en_(r)/2, d=boy_(r)/2; nd(mesh(new THREE.PlaneGeometry(2*w-.4,2*d-.4).rotateX(-Math.PI/2),TOPRAK,mx,.03,mz)); SEHIR.park={x:mx,z:mz};
  const cub=(x0,y0,z0,x1,y1,z1,k,m,p)=>{ const a=new THREE.Vector3(x0,y0,z0), b=new THREE.Vector3(x1,y1,z1), v=b.clone().sub(a), g=new THREE.CylinderGeometry(k,k,v.length(),7); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize())); g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); return p?(p.push(g),g):mesh(g,m); };
  { const X=mx-w*.42, Z=mz-d*.3, L=2.3; for(const s of [-1,1]) for(const b of [-1,1]) cub(X+s*L,0,Z+b*.95,X+s*L,2.75,Z,.05,KULE); cub(X-L-.15,2.75,Z,X+L+.15,2.75,Z,.055,KULE); for(const s of [-1,1]) obstacles.push({x:X+s*L,z:Z,hw:.15,hd:.95,h:2.8});
    for(const [i,sx] of [[0,-1.05],[1,1.05]]){ const kirik=i===1&&Math.random()<.5, l=[]; for(const q of [-.24,.24]) cub(q,0,0,kirik&&q>0?q+.05:q,kirik&&q>0?-1.2:-2.05,0,.012,null,l); if(kirik){ const t=new THREE.BoxGeometry(.56,.035,.22); t.rotateZ(-1.35); t.translate(-.2,-2.28,0); l.push(t); } else l.push(new THREE.BoxGeometry(.58,.035,.22).translate(0,-2.06,0)); const o=mesh(mergeGeometries(l.map(q=>q.toNonIndexed())),DEMIR,X+sx,2.72,Z); SEHIR.salinan.push({o,g:i===0?.34:.05,h:1.35,f:i*2,ses:i===0,x:X+sx,z:Z,t:0}); } }
  { const X=mx+w*.42, Z=mz+d*.28, k=new THREE.Shape(); cub(X-.3,0,Z-1.6,X-.3,1.95,Z-1.35,.035,KULE); cub(X+.3,0,Z-1.6,X+.3,1.95,Z-1.35,.035,KULE); for(let i=1;i<6;i++) cub(X-.3,i*.33,Z-1.6+i*.042,X+.3,i*.33,Z-1.6+i*.042,.02,DEMIR); const L=Math.hypot(1.65,2.6), t=mesh(new THREE.BoxGeometry(.6,.04,L),DEMIR,X,1.0,Z-.02); t.rotation.x=.565; for(const s of [-1,1]){ const q=mesh(new THREE.BoxGeometry(.04,.2,L),KULE,X+s*.31,1.08,Z-.02); q.rotation.x=.565; } obstacles.push({x:X,z:Z-.2,hw:.4,hd:1.5,h:1.9}); }
  { const X=mx+w*.36, Z=mz-d*.42, l=[new THREE.CylinderGeometry(1.15,1.15,.06,20).translate(0,.28,0)]; for(let i=0;i<6;i++){ const a=i*Math.PI/3; cub(Math.cos(a)*1.05,.3,Math.sin(a)*1.05,Math.cos(a)*1.05,1.02,Math.sin(a)*1.05,.022,null,l); cub(Math.cos(a)*1.05,1.02,Math.sin(a)*1.05,0,1.02,0,.02,null,l); } cub(0,0,0,0,1.05,0,.06,null,l); const o=mesh(mergeGeometries(l.map(q=>q.toNonIndexed())),DEMIR,X,.02,Z); spits.push(o); obstacles.push({x:X,z:Z,hw:1.1,hd:1.1,h:1.1}); }
  { const X=mx-w*.38, Z=mz+d*.42, l=[]; cub(-1.6,.75,0,1.6,.3,0,.05,null,l); for(const s of [-1,1]) cub(s*1.25,s<0?.7:.35,-.2,s*1.25,s<0?1.0:.65,.2,.02,null,l); const o=mesh(mergeGeometries(l.map(q=>q.toNonIndexed())),KULE,X,0,Z); mesh(new THREE.CylinderGeometry(.09,.14,.5,8),DEMIR,X,.25,Z); obstacles.push({x:X,z:Z,hw:1.5,hd:.25,h:.8}); }
  for(let a=-w+.4;a<w-.3;a+=.62) for(const s of [-1,1]) if(Math.abs(a)>1.9&&Math.random()<.82){ const c=mesh(new THREE.BoxGeometry(.09,rnd(.6,.95),.03),WOOD,mx+a,.4,mz+s*(d-.3)); c.rotation.set(rnd(-.12,.12),0,rnd(-.16,.16)); c.castShadow=false; } for(const s of [-1,1]) for(const q of [-1,1]){ const u=w-2.2; obstacles.push({x:mx+q*(1.9+u/2),z:mz+s*(d-.3),hw:u/2,hd:.08,h:.9}); }
  for(const [a,b] of [[-.86,-.86],[.86,.86],[.05,-.8],[-.86,.7]]) if(bosMu(mx+a*w,mz+b*d,.6)){ palm(mx+a*w,mz+b*d); obstacles.push({x:mx+a*w,z:mz+b*d,hw:.3,hd:.3,h:6}); }
  koy("tekerlekli",mx+rnd(-1,1),.03,mz+d*.62,rnd(0,6.3),1); direk(mx+1.4,mz+1.2);
}
function yikinti(r){                                             // çökmüş bina: kırık duvarlar, içi moloz. Duvar aralarından geçilir
  const [mx,mz]=ort(r), w=en_(r)/2-1.4, d=boy_(r)/2-1.4; nd(mesh(new THREE.PlaneGeometry(2*w+2.4,2*d+2.4).rotateX(-Math.PI/2),TOPRAK,mx,.03,mz)); const duvar=(x,z,ax,u,h)=>{ const n=Math.max(4,Math.round(u/.42)), k=new THREE.Shape(); let y=h; k.moveTo(-u/2,0); k.lineTo(u/2,0); for(let i=0;i<=n;i++){ y=Math.max(.3,Math.min(6.5,y+rnd(-.85,.8))); k.lineTo(u/2-i*u/n+(i&&i<n?rnd(-.14,.14):0),i===n?y*.7:y); } if(u>2.6&&h>2.6){ const q=new THREE.Path(), a=rnd(-.5,.5); q.moveTo(a-.45,.95); q.lineTo(a-.5,2.05); q.lineTo(a+.42,2.0); q.lineTo(a+.48,1); k.holes.push(q); }
    const g=new THREE.ExtrudeGeometry(k,{depth:.34,bevelEnabled:false}).translate(0,0,-.17); if(!ax) g.rotateY(Math.PI/2); mesh(g,TUGLA,x,0,z); obstacles.push({x,z,hw:ax?u/2:.2,hd:ax?.2:u/2,h:h+.4}); };
  const kenar=(ax,s)=>{ const L=ax?w:d, sabit=(ax?mz:mx)+s*(ax?d:w), o=ax?mx:mz; for(let a=-L;a<L-1;){ const u=Math.min(rnd(2.2,4.6),L-a); if(u>1.2){ const c=o+a+u/2; ax?duvar(c,sabit,true,u,rnd(1.6,5.6)):duvar(sabit,c,false,u,rnd(1.6,5.6)); } a+=u+rnd(2.4,3.6); } }; for(const s of [-1,1]){ kenar(true,s); kenar(false,s); }
  for(let i=0;i<7;i++){ const x=mx+rnd(-.75,.75)*w, z=mz+rnd(-.75,.75)*d; if(bosMu(x,z,.8)) moloz(x,z,rnd(.9,1.9),16,.03); } for(let i=0;i<5;i++){ const x=mx+rnd(-.7,.7)*w, z=mz+rnd(-.7,.7)*d, m=mesh(new THREE.BoxGeometry(.16,.16,rnd(2,3.6)),WOOD,x,rnd(.12,.3),z); m.rotation.set(rnd(-.12,.12),rnd(0,3),0); }
  koy("kanepe",mx+rnd(-1.5,1.5),.05,mz+rnd(-1.5,1.5),rnd(0,6.3),1,.05); if(Math.random()<.6) salincakliIskemle(mx+w*.5,mz-d*.4,rnd(0,6.3)); if(Math.random()<.5) koy("tv",mx-w*.4,.05,mz+d*.3,rnd(0,6.3),1.1,.3); for(let i=0;i<8;i++) koy("ot",mx+rnd(-1,1)*w,.03,mz+rnd(-1,1)*d,rnd(0,6.3),rnd(2.5,4.5));
}
function dolap(x,z,a){ if(!bosMu(x,z,1)) return; const g=new THREE.Group(); g.position.set(x,walkY(x,z),z); g.rotation.y=a; g.scale.set(1,.64,1); kok.add(g); mesh(new THREE.BoxGeometry(1.7,3.3,1.05),DOLAP,0,1.95,0,g); mesh(new THREE.BoxGeometry(1.9,.12,1.25),DOLAP_K,0,3.64,.04,g); mesh(new THREE.BoxGeometry(1.8,.3,1.1),M(0x2a2c2a),0,.15,0,g);          // sokak elektrik panosu: beton kaide, eğik çatı
    for(const s of [-1,1]){ mesh(new THREE.BoxGeometry(.8,3.05,.05),DOLAP_K,s*.42,1.95,.55,g); mesh(new THREE.BoxGeometry(.05,.3,.06),M(0x1c1e1d),s*.08,1.95,.6,g); for(let i=0;i<6;i++) nd(mesh(new THREE.BoxGeometry(.56,.04,.02),M(0x16181a),s*.42,.62+i*.11,.59,g)); }
    nd(mesh(new THREE.PlaneGeometry(.42,.42),PANO_U,-.42,2.85,.585,g)); nd(mesh(new THREE.PlaneGeometry(.62,.16),PANO_Y,.42,2.85,.585,g)); mesh(new THREE.CylinderGeometry(.07,.07,.5,8),M(0x1c1e1d),.55,.25,-.3,g); const y=Math.abs(Math.sin(a))>.5; obstacles.push({x,z,hw:y?.55:.9,hd:y?.9:.55,h:3.7}); SEHIR.sakla.push({x,z,tur:1,a}); }
function selvi(x,z){ const h=rnd(6,9); mesh(new THREE.CylinderGeometry(.14,.18,1.4,7),WOOD,x,.7,z); for(let i=0;i<3;i++) mesh(new THREE.ConeGeometry(1.05-i*.25,h*.5,8),SELVI,x+rnd(-.08,.08),1+h*(.2+i*.22),z); obstacles.push({x,z,hw:.3,hd:.3,h:h}); }
function mezar(x,z){ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.set(rnd(-.09,.09),rnd(-.15,.15),rnd(-.08,.08)); kok.add(g); const h=rnd(1,1.7); mesh(new THREE.BoxGeometry(.6,h,.14),TAS,0,h/2,-.9,g); mesh(new THREE.CylinderGeometry(.3,.3,.14,14).rotateX(Math.PI/2),TAS,0,h,-.9,g); if(Math.random()<.5) mesh(new THREE.SphereGeometry(.24,10,8),TAS,0,h+.42,-.9,g).scale.y=.8; mesh(new THREE.BoxGeometry(.85,.26,1.9),TAS,0,.13,.1,g); nd(mesh(new THREE.BoxGeometry(.62,.1,1.6),TOPRAK,0,.27,.1,g)); obstacles.push({x,z,hw:.45,hd:1,h:1.1}); }
function ip(x,z,boyuna,u){ const g=new THREE.Group(), y=rnd(5.4,7.4); g.position.set(x,0,z); if(boyuna) g.rotation.y=Math.PI/2; kok.add(g); nd(mesh(new THREE.CylinderGeometry(.02,.02,u,5).rotateZ(Math.PI/2),ROPE,0,y,0,g)); laundry(g,-u/2+.8,u/2-.8,y,0); }

// ---------- Adalar ----------
const K_W=2.3;                                                   // bina önü kaldırım payı
const KENAR=["n","s","w","e"], en_=r=>r.x1-r.x0, boy_=r=>r.z1-r.z0, ort=r=>[(r.x0+r.x1)/2,(r.z0+r.z1)/2];
function bitisik(r){                                             // tek ya da sırt sırta iki dizi bina; iki dizinin arası dar sokak
  const ax=en_(r)>=boy_(r)?"x":"z", kisa=Math.min(en_(r),boy_(r)), [a0,a1,c0,c1]=ax==="x"?[r.x0,r.x1,r.z0,r.z1]:[r.z0,r.z1,r.x0,r.x1], bosluk=Math.random()<.75;
  const serit=(b0,b1)=>{ row(ax,a0+K_W,a1-K_W,(b0+b1)/2,b1-b0-2*K_W,[1,-1],bosluk); ax==="x"?walk(a0,a1,b0,b1,KENAR):walk(b0,b1,a0,a1,KENAR); };
  if(kisa<22.5) serit(c0,c1); else { const ara=rnd(3.6,5.2), d=(kisa-ara)/2; serit(c0,c0+d); serit(c1-d,c1); const m=(c0+c1)/2; for(let a=a0+6;a<a1-4;a+=rnd(5,9)) if(Math.random()<.75) ax==="x"?ip(a,m,true,ara+2*K_W-.1):ip(m,a,false,ara+2*K_W-.1); if(Math.random()<.6){ const s=m+(Math.random()<.5?-1:1)*(ara/2+K_W*.5); ax==="x"?cop(rnd(a0+4,a1-4),s):cop(s,rnd(a0+4,a1-4)); } }
}
function avlu(r){                                                // çevresi bina, ortası avlu; iki ya da üç geçitten girilir
  const D_=7, g=5.6, kap=rnd(-.2,.2), [mx,mz]=ort(r), gx=mx+kap*en_(r), gz=mz-kap*boy_(r), uc=Math.random()<.5;
  const x0=r.x0+K_W, x1=r.x1-K_W, z0=r.z0+K_W, z1=r.z1-K_W; walk(r.x0,r.x1,r.z0,r.z1,KENAR);
  row("x",x0,gx-g/2,z0+D_/2,D_,[1,-1]); row("x",gx+g/2,x1,z0+D_/2,D_,[1,-1]); row("x",x0,gx-g/2,z1-D_/2,D_,[1,-1]); row("x",gx+g/2,x1,z1-D_/2,D_,[1,-1]);
  const y0=z0+D_, y1=z1-D_; if(uc){ row("z",y0,gz-g/2,x0+D_/2,D_,[1,-1]); row("z",gz+g/2,y1,x0+D_/2,D_,[1,-1]); } else row("z",y0,y1,x0+D_/2,D_,[1,-1]); row("z",y0,y1,x1-D_/2,D_,[1,-1]);
  const ix=x1-D_-(x0+D_), iz=y1-y0; if(Math.min(ix,iz)>11){ Math.random()<.5?kuyu(mx,mz):Math.random()<.5?palm(mx,mz):tezgah(mx,mz); if(Math.random()<.6) cop(x0+D_+1.6,y0+1.6); if(iz>14&&Math.random()<.7) ip(mx,y0+3,false,ix-.1); }
}
function meydan(r,orta){                                         // açık alan; ortadakinin içi oyuncular için boş bırakılır
  const [x,z]=ort(r), w=en_(r)/2, d=boy_(r)/2;
  if(!orta){ Math.random()<.6?kuyu(x,z):tezgah(x,z); lanternLine([x-w+1,z-d*.5],[x+w-1,z-d*.5]); if(d>9) lanternLine([x-w+1,z+d*.55],[x+w-1,z+d*.55]); }
  for(const sx of [-1,1]) for(const sz of [-1,1]){ const X=x+sx*(w-2.5), Z=z+sz*(d-2.5); if(Math.random()<.6) palm(X,Z); else direk(X,Z); obstacles.push({x:X,z:Z,hw:.35,hd:.35,h:7}); }
  for(const s of [-1,1]) if(bosMu(x+s*(w-1),z,2.4)) menuBoard(x+s*(w-1),z,-s*Math.PI/2,4.2,3.15,1.6,true),obstacles.push({x:x+s*(w-1),z,hw:.25,hd:2.1,h:4.6});
}
function pazar(r){ const ax=en_(r)>=boy_(r); let i=0; for(let x=r.x0+4;x<r.x1-3.5;x+=ax?7.5:8) for(let z=r.z0+4;z<r.z1-3;z+=6.5){ if(++i%5===0&&Math.random()<.6) kuyu(x,z); else if(Math.random()<.82) tezgah(x+rnd(-.6,.6),z); } lanternLine([r.x0+1,r.z0+1],[r.x1-1,r.z1-1]); lanternLine([r.x1-1,r.z0+1],[r.x0+1,r.z1-1]); }
function mezarlik(r){                                            // alçak taş duvar, iki kapı, eğri taşlar, selviler
  nd(mesh(new THREE.PlaneGeometry(en_(r)-.6,boy_(r)-.6).rotateX(-Math.PI/2),TOPRAK,(r.x0+r.x1)/2,.03,(r.z0+r.z1)/2)); const [mx,mz]=ort(r), g=2.6;
  const duvar=(x0,x1,z0,z1)=>{ const w=Math.max(.4,x1-x0), d=Math.max(.4,z1-z0), x=(x0+x1)/2, z=(z0+z1)/2; mesh(new THREE.BoxGeometry(w,1.5,d),TAS,x,.75,z); nd(mesh(new THREE.BoxGeometry(w+.16,.14,d+.16),SLAB,x,1.55,z)); obstacles.push({x,z,hw:w/2,hd:d/2,h:1.6}); };
  for(const z of [r.z0+.5,r.z1-.5]){ duvar(r.x0+.5,mx-g,z,z); duvar(mx+g,r.x1-.5,z,z); } for(const x of [r.x0+.5,r.x1-.5]){ duvar(x,x,r.z0+.5,mz-g); duvar(x,x,mz+g,r.z1-.5); }
  for(let x=r.x0+3;x<r.x1-2.5;x+=5) for(let z=r.z0+3.4;z<r.z1-3;z+=5.6) if(Math.abs(x-mx)>2.2&&Math.abs(z-mz)>2.4){ const u=Math.random(); if(u<.66) mezar(x+rnd(-.3,.3),z+rnd(-.3,.3)); else if(u<.76) selvi(x,z); else if(u<.84){ palm(x,z); obstacles.push({x,z,hw:.3,hd:.3,h:6}); } }
  for(const z of [r.z0+.5,r.z1-.5]) if(g*2>5) for(const s of [-1,1]) SEHIR.esya.push({tip:"kapi",x:mx+s*g,y:0,z,a:(s>0?Math.PI:0)+s*(z<mz?1:-1)*rnd(1.1,1.5),s:.86,ex:0,ez:0,yarim:1});       // aralık kalmış demir kapı
  for(let i=0;i<14;i++) koy("ot",rnd(r.x0+1.5,r.x1-1.5),.03,rnd(r.z0+1.5,r.z1-1.5),rnd(0,6.3),rnd(2.5,5));
}
function otopark(r){ const ax=en_(r)>=boy_(r); for(let a=(ax?r.x0:r.z0)+3;a<(ax?r.x1:r.z1)-2;a+=3.4) for(const s of [0,1]){ if(Math.random()<.62) ax?araba(a,s?r.z1-3.2:r.z0+3.2,true):araba(s?r.x1-3.2:r.x0+3.2,a,false); } const [x,z]=ort(r); direk(x,z); cop(r.x0+1.4,r.z1-1.4); }
function adaKur(r,kalan){
  const w=en_(r), d=boy_(r), kisa=Math.min(w,d); if(kisa<11.4){ return Math.random()<.5?otopark(r):pazar(r); }
  if(!kalan.cami&&w>26&&d>24){ kalan.cami=true; const [x,z]=ort(r); walk(x-11.4,x+11.4,z-11,z+8.8,KENAR); cami(x,z-2); for(const s of [-1,1]) if(w>32) selvi(x+s*(w/2-1.8),z+d/2-2.5); return; }
  if(!kalan.park&&kisa>13.5&&kisa<30){ kalan.park=1; return park(r); }
  if((kalan.yik||0)<2&&kisa>13&&kisa<26&&Math.random()<.3){ kalan.yik=(kalan.yik||0)+1; return yikinti(r); }
  if(kisa>15&&kalan.mezar<2&&Math.random()<.3){ kalan.mezar++; return mezarlik(r); }
  const u=Math.random(); if(kisa>25&&u<.5) return avlu(r); if(u>.93&&kalan.pazar++<2) return pazar(r); if(u>.88&&kalan.oto++<2) return otopark(r); if(u>.84&&kisa>16) return meydan(r); return bitisik(r);
}
// Bölge, eni yetene kadar rastgele yerinden caddeyle ikiye ayrılır; derinlere indikçe sokaklar daralır
function bol(r,derin,adalar,yollar){
  const w=en_(r), d=boy_(r), uzun=Math.max(w,d), kes=derin<1?1:uzun>46?1:uzun>30?.7:0; if(Math.random()>=kes||uzun<28){ adalar.push(r); return; }
  const ax=w>d*1.15||d<=w*1.15&&Math.random()<.5, gen=[rnd(8,9),rnd(6.6,8.2),rnd(3.4,5),rnd(2,3.2)][Math.min(3,derin)], lo=(ax?r.x0:r.z0), hi=(ax?r.x1:r.z1), c=lo+(hi-lo)*rnd(.36,.64), a=c-gen/2, b=c+gen/2;
  if(a-lo<12||hi-b<12){ adalar.push(r); return; } yollar.push(ax?{ax:"z",c,gen,a0:r.z0,a1:r.z1}:{ax:"x",c,gen,a0:r.x0,a1:r.x1});
  bol(ax?{...r,x1:a}:{...r,z1:a},derin+1,adalar,yollar); bol(ax?{...r,x0:b}:{...r,z0:b},derin+1,adalar,yollar);
}
const SEHIR={g:null,tohum:null,boy:0,ad:"",x:0,z:0,parca:[],lamba:[],sakla:[],jen:[],esya:[],salinan:[],park:null};      // x,z: meydandaki başlangıç noktası
const AD1=["Kuyulu","Eski","Kara","Yedi","Kör","Issız","Küllü","Çatal","Sağır","Dikenli"], AD2=["Hamam","Çeşme","Değirmen","Mezarlık","Fırın","Konak","Çınar","Kuyu","Kervan","Tabakhane"];
function sehirKur(tohum,boy){
  if(SEHIR.tohum===tohum&&SEHIR.boy===boy) return; const t0=performance.now(), eski=Math.random; sehirYik(); Math.random=tohumlu(tohum); ARENA=boy;
  const g=SEHIR.g=new THREE.Group(); scene.add(g); kok=g; Object.assign(SEHIR,{tohum,boy}); let a1=pickR(AD1), a2=pickR(AD2); if(a1.startsWith("Kuyu")&&a2==="Kuyu") a2="Çınar"; SEHIR.ad=`${a1} ${a2} Mahallesi`;
  const A=boy, ic=A-8, K0=ic-2.8;                                 // dış halka: kesintisiz bina duvarı ve önünde kaldırım
  row("x",-A,A,-(A-4),8,[1],false,2,4); row("x",-A,A,A-4,8,[-1]); row("z",-ic,ic,-(A-4),8,[1]); row("z",-ic,ic,A-4,8,[-1]);
  walk(-ic,ic,-ic,-K0,["s"]); walk(-ic,ic,K0,ic,["n"]); walk(-ic,-K0,-K0,K0,["e"]); walk(K0,ic,-K0,K0,["w"]);
  const cev=5.5, L=K0-cev, mx=rnd(-L*.22,L*.22), mz=rnd(-L*.22,L*.22), M_={x0:mx-13,x1:mx+13,z0:mz-16,z1:mz+16}, s=3.6, adalar=[], yollar=[];
  // meydanın çevresindeki dört bölge fırıldak gibi dizilir: caddeler meydanda kırılır, düz bakınca şehrin öbür ucu görünmez
  const X0=M_.x0-s, X1=M_.x1+s, Z0=M_.z0-s, Z1=M_.z1+s;
  for(const r of [{x0:-L,x1:X1-s,z0:-L,z1:Z0-s},{x0:X1+s,x1:L,z0:-L,z1:Z1-s},{x0:X0+s,x1:L,z0:Z1+s,z1:L},{x0:-L,x1:X0-s,z0:Z0+s,z1:L}]) bol(r,1,adalar,yollar);
  yollar.push({ax:"x",c:Z0,gen:7.2,a0:-L,a1:X1},{ax:"z",c:X1,gen:7.2,a0:-L,a1:Z1},{ax:"x",c:Z1,gen:7.2,a0:X0,a1:L},{ax:"z",c:X0,gen:7.2,a0:Z0,a1:L}); for(const q of [-1,1]) yollar.push({ax:"x",c:q*(L+cev/2),gen:cev,a0:-L,a1:L},{ax:"z",c:q*(L+cev/2),gen:cev,a0:-L,a1:L});
  SEHIR.x=mx; SEHIR.z=mz-1; meydan(M_,true); adalar.sort((a,b)=>en_(b)*boy_(b)-en_(a)*boy_(a)); const kalan={cami:false,mezar:0,pazar:0,oto:0}; adalar.forEach(r=>adaKur(r,kalan));
  walks.forEach(w=>yay_(wIzgara,w,w.x0-5,w.x1+5,w.z0-5,w.z1+5));
  for(const y of yollar){ const x=y.ax==="x", P=(a,c,u,v)=>x?cizgi(a,c,u,v):cizgi(c,a,v,u);
    if(y.gen>6) for(let a=y.a0+3;a<y.a1-3;a+=4) P(a,y.c,2,.16); if(y.gen>7) for(const a of [y.a0+5,y.a1-5]) for(let k=-3;k<=3;k++) P(a,y.c+k*.95,3.2,.5);
    for(let a=y.a0+rnd(10,30);a<y.a1-5;a+=rnd(38,64)){ const c=y.c+(Math.random()<.5?-1:1)*(y.gen/2-1.25), u=Math.random(); if(y.gen>6.6&&u<.2) x?araba(a,c,false):araba(c,a,true); else if(y.gen>4.5&&u<.28){ const k=c>y.c?1:-1, s=y.c+k*(y.gen/2+.9); if(x?onWalk(a,s):onWalk(s,a)) x?cop(a,s):cop(s,a); } else if(u<.95) x?direk(a,y.c+(c>y.c?1:-1)*(y.gen/2-.3)):direk(y.c+(c>y.c?1:-1)*(y.gen/2-.3),a); }
    for(let a=y.a0+rnd(8,40);a<y.a1-4;a+=rnd(62,96)){ let k=Math.random()<.5?-1:1; const kal=k=>{ const c=y.c+k*(y.gen/2+.85); return x?onWalk(a,c):onWalk(c,a); }; if(!kal(k)) k=-k; if(!kal(k)) continue; if(Math.random()<.45){ const c=y.c+k*(y.gen/2+.9); x?cop(a,c):cop(c,a); continue; } const c=y.c+k*(y.gen/2+.75); x?dolap(a,c,k>0?Math.PI:0):dolap(c,a,k>0?-Math.PI/2:Math.PI/2); }       // saklanma yerleri: elektrik panosu ya da çöp konteyneri
    const a=rnd(y.a0+4,y.a1-4), X=x?a:y.c+.8, Z=x?y.c+.8:a; if(!onWalk(X,Z,.8)&&bosMu(X,Z,.8)) nd(mesh(new THREE.CircleGeometry(.62,20).rotateX(-Math.PI/2),ROGAR,X,.025,Z)); }
  // dar sokaklar Arnavut kaldırımı; duvar diplerinde bırakılmış eşya, moloz, kaldırım çatlaklarından çıkan ot
  for(const y of yollar){ const x=y.ax==="x", L=y.a1-y.a0; if(y.gen<6.5&&L>4) nd(mesh(new THREE.PlaneGeometry(x?L:y.gen,x?y.gen:L).rotateX(-Math.PI/2),arnavut,x?(y.a0+y.a1)/2:y.c,.012,x?y.c:(y.a0+y.a1)/2));
    for(let a=y.a0+rnd(2,7);a<y.a1-2;a+=rnd(7,15)){ const k=Math.random()<.5?-1:1, c=y.c+k*(y.gen/2+1.75), X=x?a:c, Z=x?c:a; if(onWalk(X,Z)) dokuntu(X,Z,x?(k>0?Math.PI:0):(k>0?-Math.PI/2:Math.PI/2)); }
    for(let a=y.a0+rnd(1,4);a<y.a1-1;a+=rnd(3,8)){ const k=Math.random()<.5?-1:1, c=y.c+k*(y.gen/2+.02); if(x?onWalk(a,c+k*.2):onWalk(c+k*.2,a)) koy("ot",x?a:c,0,x?c:a,rnd(0,6.3),rnd(1.6,3.4)); } }
  { const mk=nd(mesh(new THREE.PlaneGeometry(26,32).rotateX(-Math.PI/2),arnavut,mx,.012,mz)); for(let i=0,n=0;i<60&&n<2;i++){ const y=pickR(yollar), a=rnd(y.a0+5,y.a1-5), k=Math.random()<.5?-1:1, c=y.c+k*(y.gen/2+1.6), X=y.ax==="x"?a:c, Z=y.ax==="x"?c:a; if(onWalk(X,Z)&&bosMu(X,Z,1.2)){ n===0?salincakliIskemle(X,Z,rnd(0,6.3)):koy("tekerlekli",X,walkY(X,Z),Z,rnd(0,6.3),1); n++; } } }
  for(let i=0,n=boy<100?3:boy<115?4:5;i<300&&SEHIR.jen.length<n;i++){ const y=pickR(yollar), a=rnd(y.a0+6,y.a1-6), c=y.c+(Math.random()<.5?-1:1)*(y.gen/2+.2), X=y.ax==="x"?a:c, Z=y.ax==="x"?c:a; if(bosMu(X,Z,1.3)&&Math.hypot(X-mx,Z-mz)>26&&!SEHIR.jen.some(q=>Math.hypot(q.x-X,q.z-Z)<42)) jenerator(X,Z); }
  SEHIR.adalar=adalar; birlestir(g); kok=scene; navFree=null; esyaKur(); solgunlas(); Math.random=eski; SEHIR.ms=performance.now()-t0;
}
function sehirYik(){
  const g=SEHIR.g; if(g){ scene.remove(g); g.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material&&o.material.userData.gecici){ if(o.material.map&&o.material.userData.kopya) o.material.map.dispose(); o.material.dispose(); } }); }
  for(const l of [obstacles,walks,streetSigns,spits,kamKutu,meydanKutu,SEHIR.parca,SEHIR.lamba,SEHIR.sakla,SEHIR.jen,SEHIR.esya,SEHIR.salinan]) l.length=0; SEHIR.park=null; esyaSil(); izgara.clear(); kIzgara.clear(); wIzgara.clear(); SEHIR.g=null;
}
// Binlerce küçük parça, 40 metrelik karolar hâlinde birleşir: hem az çizim çağrısı, hem de sisin ardındaki karolar hiç çizilmez
const KARO=40;
function birlestir(g){
  g.updateMatrixWorld(true); const kb=new THREE.Box3(), tab=new Set(streetSigns.map(x=>x.m));
  g.traverse(o=>{ if(!o.isMesh||o.material===LEAF||o.material===ROPE||CLOTH_M.includes(o.material)||o.material.transparent&&!tab.has(o)) return; if(!o.geometry.boundingBox) o.geometry.computeBoundingBox(); kb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); const a=kb.min, b=kb.max, x=b.x-a.x, y=b.y-a.y, z=b.z-a.z;
    if(b.y<.7||Math.max(x,y,z)<.8||Math.min(x,z)>30||Math.max(x,z)<.35) return; const yapi=(izgara.get(hucre((a.x+b.x)/2,(a.z+b.z)/2))||[]).some(q=>q.h>5&&q.hw>1.2&&q.hd>1.2&&b.x>q.x-q.hw-.3&&a.x<q.x+q.hw+.3&&b.z>q.z-q.hd-.3&&a.z<q.z+q.hd+.3&&a.x>q.x-q.hw-1.8&&b.x<q.x+q.hw+1.8&&a.z>q.z-q.hd-1.8&&b.z<q.z+q.hd+1.8);
    const k=[a.x,a.y,a.z,b.x,b.y,b.z]; if(yapi){ kamKutu.push(k); yay_(kIzgara,k,a.x-9,b.x+9,a.z-9,b.z+9); } else meydanKutu.push(k); });
  const ayri=new Set([...spits,...SEHIR.salinan.map(q=>q.o)]), gr=new Map();
  g.traverse(o=>{ if(!o.isMesh||ayri.has(o)||o.material.transparent) return; const m=o.material, e=o.matrixWorld.elements, kx=Math.floor(e[12]/KARO), kz=Math.floor(e[14]/KARO);
    const key=[kx,kz,m.type,m.map?m.map.source.uuid:"",m.roughness,m.metalness,m.emissive?m.emissive.getHex():"",m.emissiveIntensity,m.side,m.flatShading,m.toneMapped,(m.userData.foto||[]).join(),o.castShadow].join("|"); if(!gr.has(key)) gr.set(key,[]); gr.get(key).push(o); });
  const mats=new Map();
  for(const [key,l] of gr){ const mk=key.split("|").slice(2).join("|"); let mat=mats.get(mk); if(!mat){ const ft=l[0].material.userData.foto; mat=l[0].material.clone(); mat.userData={gecici:true,kopya:!!mat.map}; if(ft){ foto(mat,...ft); mat.userData.uzak=/siva|kiremit/.test(ft[0]); } mat.color.set(0xffffff); mat.vertexColors=true; if(mat.map){ mat.map=mat.map.clone(); mat.map.repeat.set(1,1); mat.map.offset.set(0,0); mat.map.needsUpdate=true; } mats.set(mk,mat); }
    const geo=mergeGeometries(l.map(o=>bakedGeo(o,o.matrixWorld))), m=new THREE.Mesh(geo,mat); m.castShadow=l[0].castShadow; m.receiveShadow=true; geo.computeBoundingSphere(); g.add(m); SEHIR.parca.push(m); l.forEach(o=>{ o.removeFromParent(); o.geometry.dispose(); }); }
  for(const o of [...g.children]) if(o.isGroup&&!o.children.length) g.remove(o); g.traverse(o=>{ o.updateMatrix(); if(!ayri.has(o)) o.matrixAutoUpdate=false; });
}
const _ks=new THREE.Vector3(); let karoT=0;
function karoAyikla(dt){ karoT-=dt; if(karoT>0) return; karoT=.2; const u=scene.fog.far+8; for(const m of SEHIR.parca){ const b=m.userData.kure||m.geometry.boundingSphere; m.visible=_ks.copy((m.userData.kure||b).center).sub(camera.position).length()<(m.userData.kure||b).radius+(m.material.userData.uzak?Math.max(u,u*2.1):u); } }
