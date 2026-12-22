// ---------- Bot düştekiler: tek başına Karabasan'ı denemek için; odayı kuranın bilgisayarında çalışır ----------
const BOT_AD=["Ece","Can","Mert"];
function botHazirla(){                                           // tek kişi Karabasan olmak isterse üç bot düşteki gelir; yoksa botlar çıkar
  const insan=[...S.oy.values()].filter(o=>!o.bot).length;
  if(S.agaSec===ben&&insan===1) BOT_AD.forEach((ad,i)=>{ const id="bot"+i; if(!S.oy.has(id)){ oyuncuEkle(id,ad); Object.assign(S.oy.get(id),{bot:true,gor:Infinity}); } });
  else botSil();
}
function botSil(){ for(const [id,o] of [...S.oy]) if(o.bot) S.oy.delete(id); }
const elSec=(o,e)=>{ o.sec=o.el.indexOf(e); };
function botlar(dt){
  const a=S.aga, h=halktan(); let i=-1;
  for(const o of S.oy.values()){ if(!o.bot||o.rol!=="halk") continue; i++; o.gor=Infinity; if(o.durum!==D.SAG) continue;
    const b=o.b||(o.b={nav:new Int16Array(NN*NN),hd:"",navT:0,st:100,cT:0,sakT:0,fT:0,kacT:0}), d=uz(o,a), gorur=S.sure>HAZIRLIK&&d<17&&clearLine(o.x,o.z,a.x,a.z,0,3);
    if(o.kav>0){ b.cT-=dt; if(b.cT<=0){ b.cT=.38+Math.random()*.08; isle(o.id,{t:"cirpin"}); } continue; }          // kavrandı: çırpınır ama yapay zekâ yarışı kaybeder, 3,6 saniyede on ikiye yetişemez
    if(o.sak>=0){ o.nt=d<9; b.sakT=d>24?b.sakT+dt:0; if(b.sakT>2.5) isle(o.id,{t:"sak"}); continue; }               // saklanıyor: yakınsa nefesini tutar, uzaklaşınca çıkar
    if(o.yara&&o.el.includes(2)&&!gorur){ elSec(o,2); isle(o.id,{t:"kullan"}); }
    b.fT-=dt; if(gorur&&d<11&&o.el.includes(0)&&!(a.golge>0)&&a.stun<=0&&b.fT<=0){ b.fT=5; elSec(o,0); const dx=a.x-o.x, dz=a.z-o.z, e=Math.hypot(dx,dz)||1; isle(o.id,{t:"kullan",p:[o.x,2.2,o.z],v:[dx/e*20,3+e*.15,dz/e*20]}); }
    if(S.ayar.sak&&!S.tunel&&gorur&&d<13&&o.kok<=0&&Math.random()<dt*1.4){ let en=-1, ed=3.8; SEHIR.sakla.forEach((q,j)=>{ const k=uz(o,q); if(k<ed&&!h.some(p=>p.sak===j)){ ed=k; en=j; } }); if(en>=0){ isle(o.id,{t:"sak",i:en}); continue; } }
    if(gorur&&d<15) b.kacT=2.5; else b.kacT-=dt;
    const kaf=S.kafes.find((q,j)=>h.some(p=>p.durum===D.KAFES&&p.kafes===j)), jn=S.jen.find(q=>q.d===0), it=S.items.length?S.items[(i*2)%S.items.length]:null;
    const hd=S.tunel||(b.kacT>0?null:kaf&&i===0?kaf:jn&&S.yak<S.jg&&(i===1||!it)?jn:it||jn||kaf);
    o.ist=!hd||hd===S.tunel?null:hd===kaf?[3,S.kafes.indexOf(kaf)]:hd===jn?[2,S.jen.indexOf(jn)]:[1,hd.k];
    let tx, tz; if(hd){ tx=hd.x; tz=hd.z; } else { const e=d||1, s=ARENA-8; tx=Math.max(-s,Math.min(s,o.x+(o.x-a.x)/e*30)); tz=Math.max(-s,Math.min(s,o.z+(o.z-a.z)/e*30)); }      // kaç: Karabasan'ın tersine
    const anah=hd?(hd===S.tunel?"t":o.ist.join()):"k"; b.navT-=dt; if(anah!==b.hd||(!hd&&b.navT<=0)){ b.hd=anah; b.navT=1.2; navTo(tx,tz,b.nav); }
    o.kos=(b.kacT>0||!!S.tunel)&&b.st>8&&!(o.yav>0)&&o.akil>0; b.st=Math.max(0,Math.min(100,b.st+(o.kos?-28:14)*HK*dt)); o.fener=d>22||!!S.tunel;
    if(hd&&uz(o,hd)<1.3&&hd!==S.tunel) continue;
    const v=(o.kok>0?0:(o.kos?KOS:YURU)*(o.yara?.82:1)*(o.yav>0?.5:1))*dt, q=navStep(o,b.nav,.7)||[tx,tz], dx=q[0]-o.x, dz=q[1]-o.z, e=Math.hypot(dx,dz)||1;
    o.x+=dx/e*Math.min(e,v); o.z+=dz/e*Math.min(e,v); o.r=Math.atan2(-dx,-dz);
  }
}
