// ---------- Ev sahibi: oyunun tek hakemi. Yalnız odayı kuranın tarayıcısında çalışır; diğerleri konumunu yollar, sonucu dinler ----------
const N_MALZEME=5, HALK_N=9, TUT_AZAMI=4, KAFES_SURE=75, HAZIRLIK=8, VURUS_MESAFE=5.4, VURUS_HAZIR=.36;
const D={SAG:0,YAKALANDI:1,KAFES:2,GITTI:3,KACTI:4};              // bir mahallelinin durumu
let S=null;                                                      // {faz,oy:Map,items,kafes,npc,aga,tunel,...}
const evNav=new Int16Array(NN*NN), agaNav=new Int16Array(NN*NN);
const S_yeni=()=>({faz:"lobi",oy:new Map(),items:[],kafes:[],npc:[],aga:null,tunel:null,buldu:0,t:0,gonderT:0,npcNo:0,agaSec:"sira",sonAga:null,navT:0});
const halktan=()=>[...S.oy.values()].filter(o=>o.rol==="halk");
const ayakta=()=>halktan().filter(o=>o.durum===D.SAG);
const uz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function bosYer(noktalar,min,r=1.5){                             // verilen noktalardan uzak, yürünebilir bir yer
  let en=null, eb=-1;
  for(let i=0;i<260;i++){ const c=Math.floor(Math.random()*NN*NN); if(agaNav[c]<0) continue; const x=navP(c/NN|0), z=navP(c%NN); if(blocked(x,z,r)) continue;
    const d=Math.min(999,...noktalar.map(p=>Math.hypot(p.x-x,p.z-z))); if(d>=min) return {x,z}; if(d>eb){ eb=d; en={x,z}; } }
  return en||{x:SEHIR.x,z:SEHIR.z};
}
function evBasla(){
  const oy=[...S.oy.values()]; let aga=null;
  if(S.agaSec==="sira"){ if(oy.length>1){ const i=oy.findIndex(o=>o.id===S.sonAga); aga=S.sonAga===null?pickR(oy):oy[(i+1)%oy.length]; } }
  else if(S.agaSec!=="bot") aga=S.oy.get(S.agaSec)||null;
  if(aga&&oy.length<2) aga=null; S.sonAga=aga?aga.id:S.sonAga;
  sehirKur((Math.random()*2**31)|0,oy.length<3?92:oy.length<5?108:124); navTo(SEHIR.x,SEHIR.z,agaNav); const bas={x:SEHIR.x,z:SEHIR.z}; Object.assign(S,{faz:"oyun",buldu:0,t:0,items:[],kafes:[],npc:[],tunel:null,navT:0,bitT:0,sure:0,ucan:[]});
  let k=0; for(const o of oy){ o.rol=o===aga?"aga":"halk"; o.oda=true; Object.assign(o,{durum:D.SAG,x:bas.x+((k%3)-1)*2.6,y:0,z:bas.z+Math.floor(k/3)*2.6,r:0,kos:false,fener:true,biber:1,kt:0,kafes:-1,tut:0,pay:0,yak:0,gor:performance.now()}); if(o.rol==="halk") k++; }
  for(let i=0;i<N_MALZEME;i++){ const y=bosYer([bas,...S.items],ARENA*.42); S.items.push({k:i,...y,ac:0}); }
  for(let i=0;i<4;i++){ const y=bosYer([bas,...S.items,...S.kafes],ARENA*.24,3.2); S.kafes.push({...y,a:Math.random()*7,ac:0}); }
  const ay=bosYer([bas],ARENA*.6,1.6); S.aga={...ay,y:0,r:Math.atan2(bas.x-ay.x,bas.z-ay.z),kim:aga?aga.id:null,mod:"patrol",stun:0,stunCd:0,vur:0,rest:0,wp:null,wpT:0,lostT:0,sal:0,seenX:0,seenZ:0,navT:0,hiz:0}; if(aga){ aga.x=ay.x; aga.z=ay.z; aga.r=S.aga.r; }
  for(let i=0;i<HALK_N;i++) npcEkle(20);
  yay({t:"basla",s:[SEHIR.tohum,SEHIR.boy],aga:S.aga.kim,a:[ay.x,ay.z,S.aga.r],o:oy.map(o=>[o.id,o.ad,o.kar,o.x,o.z]),i:S.items.map(q=>[q.k,q.x,q.z]),k:S.kafes.map(q=>[q.x,q.z,q.a])});
}
function npcEkle(min){ const y=bosYer([...ayakta(),...(S.npc.length<HALK_N?S.npc:[])],min,.9); S.npc.push({id:S.npcNo++,m:Math.floor(Math.random()*4),x:y.x,y:0,z:y.z,r:Math.random()*7,hizi:6.8+Math.random()*1.7,s:0}); }
const iz=(x,z)=>S.aga.kim!==null?yolla(S.aga.kim,{t:"iz",x,z}):S.aga.mod!=="chase"&&!(S.aga.sal>0)&&Object.assign(S.aga,{wp:[x,z],wpT:14});       // gürültü: oyuncu Ağa'ya gösterilir, bot oraya bakmaya gider
function yakala(o){
  if(o.durum!==D.SAG) return; o.durum=D.YAKALANDI; o.kt=2.9; o.yak++; o.tut=0; yay({t:"yakala",o:o.id});
}
function hapset(o){                                              // boş kafeslerden Ağa'ya en uzak olanı; kafes yoksa, üçüncü yakalanışsa ya da kaçış başladıysa dönüş yok
  const bos=S.kafes.map((q,i)=>({q,i})).filter(({i})=>!halktan().some(p=>p.durum===D.KAFES&&p.kafes===i)).sort((a,b)=>uz(b.q,S.aga)-uz(a.q,S.aga))[0];
  if(!bos||o.yak>2||S.faz==="kacis"||!ayakta().length){ o.durum=D.GITTI; yay({t:"gitti",o:o.id}); return; }
  o.durum=D.KAFES; o.kafes=bos.i; o.kt=KAFES_SURE; o.x=bos.q.x; o.z=bos.q.z; o.y=0; bos.q.ac=0; yay({t:"kafes",o:o.id,k:bos.i});
}
function birak(o,kim){ const q=S.kafes[o.kafes]; o.durum=D.SAG; o.pay=3; let y=null; for(let i=0;i<24&&!y;i++){ const a=i*.262+(q.a||0), x=q.x+Math.sin(a)*2.8, z=q.z+Math.cos(a)*2.8; if(!blocked(x,z,.8)) y={x,z}; } y=y||{x:q.x,z:q.z}; o.x=y.x; o.z=y.z; o.kafes=-1; yay({t:"birak",o:o.id,kim,x:y.x,z:y.z}); }
function vurusBasla(){ const a=S.aga; if(a.vur>0||a.rest>0||a.stun>0||S.sure<HAZIRLIK) return; a.vur=VURUS_HAZIR; yay({t:"vur"}); }
function vurusBitir(){
  const a=S.aga; a.rest=1.7; let en=null, ed=VURUS_MESAFE;
  for(const o of ayakta()){ if(o.pay>0&&o.yak) continue; const d=uz(o,a); if(d>=ed||o.y>4.6) continue; const on=((o.x-a.x)*Math.sin(a.r)+(o.z-a.z)*Math.cos(a.r))/(d||1); if(on<.25&&d>2.6||!clearLine(a.x,a.z,o.x,o.z,0,3)) continue; en=o; ed=d; }
  if(en){ a.rest=2.4; yakala(en); if(a.kim===null) agaUzaklas(); } else yay({t:"iska"});
}
function agaUzaklas(){ const a=S.aga, h=ayakta(); const y=bosYer(h,34,1.5); a.mod="patrol"; a.wp=[y.x,y.z]; a.wpT=12; a.sal=9; }
// ---------- Bot Ağa: yeterli oyuncu yoksa ya da Ağa ayrılırsa devreye girer ----------
function agaGorur(o){ const a=S.aga, d=uz(o,a)||1; if(d>(o.fener?28:10)) return false; const on=((o.x-a.x)*Math.sin(a.r)+(o.z-a.z)*Math.cos(a.r))/d; if(a.mod!=="chase"&&on<.2&&d>7) return false; return clearLine(a.x,a.z,o.x,o.z,0,3); }
function agaYuru(x,z,sp,dt){
  const a=S.aga; let tx=x, tz=z;
  if(!clearLine(a.x,a.z,x,z,1.42,0)){ a.navT-=dt; if(a.navT<=0||Math.hypot(x-a.navX,z-a.navZ)>4){ a.navT=.7; a.navX=x; a.navZ=z; navTo(x,z,navDist); } const n=navStep(a,navDist,1.42); if(n){ tx=n[0]; tz=n[1]; } }
  const dx=tx-a.x, dz=tz-a.z, d=Math.hypot(dx,dz)||1, k=Math.min(d,sp*dt); moveWithCollision(a,dx/d*k,dz/d*k,1.4); a.hiz=sp;
  let t=Math.atan2(dx,dz)-a.r; t=Math.atan2(Math.sin(t),Math.cos(t)); a.r+=t*Math.min(1,dt*7);
}
function agaBot(dt){
  const a=S.aga; a.hiz=0; a.sal=Math.max(0,a.sal-dt); const h=ayakta(); let hd=null, hm=1e9;
  for(const o of h){ const d=uz(o,a); if(d<hm&&!(o.pay>0&&o.yak)&&agaGorur(o)){ hm=d; hd=o; } }
  if(hd){ if(a.mod!=="chase"){ a.mod="chase"; yay({t:"gordu",o:hd.id}); } a.lostT=2.5; a.hedef=hd.id; a.seenX=hd.x; a.seenZ=hd.z; }
  else if(a.mod==="chase"){ a.lostT-=dt; if(a.lostT<=0){ agaUzaklas(); yay({t:"kaybetti"}); } }
  else if(a.sal<=0) for(const o of h) if(o.kos&&uz(o,a)<16){ a.wp=[o.x,o.z]; a.wpT=8; }
  if(a.vur>0) return;
  if(a.mod==="chase"){
    const d=Math.hypot(a.seenX-a.x,a.seenZ-a.z); if(hd&&hm<3.9&&a.rest<=0){ a.r=Math.atan2(hd.x-a.x,hd.z-a.z); vurusBasla(); return; }
    if(d>2.4||!hd&&d>1) agaYuru(a.seenX,a.seenZ,a.rest>0?3:10.2+S.buldu*.5+.3*Math.min(4,halktan().length-1),dt); if(!hd&&d<2) a.r+=dt*2.2;
  } else {
    a.wpT-=dt; if(!a.wp||Math.hypot(a.wp[0]-a.x,a.wp[1]-a.z)<3||a.wpT<=0){ const o=h.length?pickR(h):a, c=Math.random()<.55?[o.x+(Math.random()-.5)*36,o.z+(Math.random()-.5)*36]:null, y=c?{x:c[0],z:c[1]}:bosYer([],0); a.wp=[y.x,y.z]; a.wpT=20; }
    agaYuru(a.wp[0],a.wp[1],6+S.buldu*.4,dt);
  }
}
// ---------- Donmuş halk: kimse bakmazken yürür; kaçışta uyanır ----------
const bakiyor=(o,x,z)=>{ const d=Math.hypot(x-o.x,z-o.z)||1; return d<42&&(-(x-o.x)*Math.sin(o.r)-(z-o.z)*Math.cos(o.r))/d>.45&&clearLine(o.x,o.z,x,z,0,2.6); };
function npcAdim(dt){
  const h=ayakta(), kac=S.faz==="kacis"; for(let i=S.npc.length-1;i>=0;i--){ const n=S.npc[i]; n.s=0; let o=null, d=1e9; for(const p of h){ const q=uz(p,n); if(q<d){ d=q; o=p; } } if(!o) continue;
    if(kac){
      if(d<3&&o.pay>0) continue;
      if(d<1.7){ o.pay=2.4; o.tut++; S.npc.splice(i,1); yay({t:"tut",o:o.id,n:o.tut,x:n.x,z:n.z}); if(o.tut>=TUT_AZAMI) yakala(o); continue; }
      const a=d>7?navStep(n,evNav,.8):null, dx=(a?a[0]:o.x)-n.x, dz=(a?a[1]:o.z)-n.z, b=Math.hypot(dx,dz)||1; moveWithCollision(n,dx/b*n.hizi*dt,dz/b*n.hizi*dt,.6); n.r=Math.atan2(dx,dz); n.s=1;
    } else {
      if(d<1.9){ S.npc.splice(i,1); yay({t:"ele",o:o.id,x:n.x,z:n.z}); iz(n.x,n.z); continue; }
      if(d>40||h.some(p=>bakiyor(p,n.x,n.z))) continue;
      const v=5+S.buldu*.35; n.r=Math.atan2(o.x-n.x,o.z-n.z); moveWithCollision(n,Math.sin(n.r)*v*dt,Math.cos(n.r)*v*dt,.6);
    } }
}
function kacisEv(){
  S.faz="kacis"; const h=ayakta(), p=h.length?h:halktan(); navTo(p.map(o=>[o.x,o.z]),0,evNav); let l=[];
  for(let c=0;c<NN*NN;c++) if(evNav[c]>12){ const x=navP(c/NN|0), z=navP(c%NN); if(!blocked(x,z,3.4)) l.push([evNav[c],x,z]); } l.sort((a,b)=>b[0]-a[0]);
  const t=l[Math.floor(Math.random()*Math.max(1,l.length*.12))]||[0,SEHIR.x,SEHIR.z], n=navStep({x:t[1],z:t[2]},evNav,.7)||[SEHIR.x,SEHIR.z+1]; S.tunel={x:t[1],z:t[2],a:Math.atan2(n[0]-t[1],n[1]-t[2])};
  S.npc=S.npc.filter(q=>!h.some(o=>uz(o,q)<10)); halktan().forEach(o=>{ o.pay=2.5; if(o.durum===D.KAFES) birak(o,null); });             // tünel açılınca bütün kafesler açılır
  yay({t:"kacis",x:S.tunel.x,z:S.tunel.z,a:S.tunel.a}); S.suruT=1.5;
}
function simule(dt){
  if(!S) return; S.t+=dt; kontrol();
  if(S.faz!=="oyun"&&S.faz!=="kacis") return;
  S.sure+=dt; const a=S.aga, h=halktan();
  if(a.kim!==null){ const o=S.oy.get(a.kim); a.hiz=Math.hypot(o.x-a.x,o.z-a.z)/Math.max(dt,.001); a.x=o.x; a.y=o.y; a.z=o.z; a.r=o.r; }
  a.stunCd=Math.max(0,a.stunCd-dt); a.rest=Math.max(0,a.rest-dt);
  if(a.stun>0){ a.stun-=dt; a.vur=0; } else { if(a.kim===null&&S.sure>HAZIRLIK) agaBot(dt); if(a.vur>0){ a.vur-=dt; if(a.vur<=0){ a.vur=0; vurusBitir(); } } }
  for(const o of h){ o.pay=Math.max(0,o.pay-dt);
    if(o.durum===D.YAKALANDI){ o.kt-=dt; if(o.kt<=0) hapset(o); }
    else if(o.durum===D.KAFES){ o.kt-=dt; if(o.kt<=0){ o.durum=D.GITTI; o.kafes=-1; yay({t:"gitti",o:o.id}); } }
    else if(o.durum===D.SAG&&S.tunel&&uz(o,S.tunel)<2.9){ o.durum=D.KACTI; yay({t:"kacti",o:o.id}); } }
  for(let i=S.ucan.length-1;i>=0;i--){ const q=S.ucan[i]; if(ucur(q,dt)){ S.ucan.splice(i,1); if(Math.hypot(q.p[0]-a.x,q.p[2]-a.z)<3.4&&q.p[1]<8) biberVurdu(); } else if(Math.hypot(q.p[0]-a.x,q.p[2]-a.z)<1.9&&q.p[1]<7.5){ S.ucan.splice(i,1); yay({t:"patla",p:q.p.map(f2)}); biberVurdu(); } }
  const s=ayakta();
  for(let i=S.items.length-1;i>=0;i--){ const q=S.items[i], n=s.filter(o=>uz(o,q)<2.6&&o.y<3).length; q.ac=n?q.ac+dt*(1+.4*(n-1))/2:0;
    if(q.ac>=1){ S.items.splice(i,1); S.buldu++; s.forEach(o=>{ if(uz(o,q)<5) o.biber=Math.min(2,o.biber+1); }); yay({t:"bul",k:q.k,n:S.buldu,x:q.x,z:q.z}); iz(q.x,q.z); if(S.buldu>=N_MALZEME) kacisEv(); } }
  S.kafes.forEach((q,i)=>{ const o=h.find(p=>p.durum===D.KAFES&&p.kafes===i); if(!o){ q.ac=0; return; } const k=s.filter(p=>uz(p,q)<3.6&&p.y<3); q.ac=k.length?q.ac+dt*(1+.4*(k.length-1))/2.6:0; if(q.ac>=1){ q.ac=0; birak(o,k[0].id); iz(q.x,q.z); } });
  if(S.faz==="kacis"){ S.navT-=dt; if(S.navT<=0&&s.length){ S.navT=.45; navTo(s.map(o=>[o.x,o.z]),0,evNav); if(a.kim===null&&a.mod!=="chase"){ const o=s.reduce((p,q)=>uz(q,a)<uz(p,a)?q:p); a.wp=[o.x,o.z]; a.wpT=3; a.sal=0; } }
    S.suruT-=dt; if(S.suruT<=0){ const en=Math.min(22,10+3*s.length); S.suruT=S.npc.length<en*.6?.14:.8; if(S.npc.length<en) npcEkle(20); } }
  else { S.suruT=(S.suruT||0)-dt; if(S.suruT<=0){ S.suruT=6; if(S.npc.length<HALK_N) npcEkle(30); } }
  npcAdim(dt);
  if(!halktan().some(o=>o.durum===D.SAG||o.durum===D.YAKALANDI)){ S.bitT+=dt; if(S.bitT>1) evBitir(); } else S.bitT=0;
  S.gonderT-=dt; if(S.gonderT<=0){ S.gonderT=1/15; yay(goruntu()); }
}
// biberin uçuşu: hakemde ve her ekranda aynı hesap. Yere ya da duvara değince true döner
function ucur(q,dt){ q.t+=dt; q.v[1]-=20*dt; for(let i=0;i<3;i++) q.p[i]+=q.v[i]*dt; return q.t>3||q.p[1]<.15||blocked(q.p[0],q.p[2],.05,q.p[1]); }
const f2=v=>Math.round(v*100)/100;
function goruntu(){ const a=S.aga; return {t:"s",h:f2(Math.max(0,HAZIRLIK-S.sure)),p:[...S.oy.values()].filter(o=>o.rol==="halk").map(o=>[o.id,f2(o.x),f2(o.y),f2(o.z),f2(o.r),(o.fener?1:0)|(o.kos?2:0),o.durum,o.kafes,Math.ceil(o.kt),o.biber]),
  a:[f2(a.x),f2(a.y),f2(a.z),f2(a.r),a.mod==="chase"?1:0,f2(a.stun),f2(a.rest),a.hedef??null],n:S.npc.map(n=>[n.id,f2(n.x),f2(n.z),f2(n.r),n.m,n.s]),i:S.items.map(q=>[q.k,f2(q.ac)]),k:S.kafes.map(q=>f2(q.ac))}; }
function evBitir(){
  const l=halktan(), k=l.filter(o=>o.durum===D.KACTI).length; S.faz="lobi";
  yay({t:"son",kazanan:k*2>=l.length&&k>0?"halk":"aga",l:l.map(o=>[o.id,o.ad,o.durum===D.KACTI?1:0]),aga:S.aga.kim!==null?(S.oy.get(S.aga.kim)||{}).ad||null:null,n:S.buldu,s:Math.round(S.sure)}); odaYay();
}
// ---------- Gelen iletiler (kendi oyuncumuzunkiler de buradan geçer) ----------
const sayi=(v,lo,hi)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):0;
function isle(id,m){
  if(!S||!m||typeof m!=="object") return; const o=S.oy.get(id); if(!o) return; o.gor=performance.now();
  if(m.t==="p"){ if(!o.oda||S.faz==="lobi"||o.rol==="halk"&&o.durum!==D.SAG) return;
    o.x=sayi(m.x,-ARENA_MAX,ARENA_MAX); o.y=sayi(m.y,0,30); o.z=sayi(m.z,-ARENA_MAX,ARENA_MAX); o.r=sayi(m.r,-1e4,1e4); o.kos=!!m.k; o.fener=!!m.f; }
  else if(m.t==="vur"){ if(S.aga&&S.aga.kim===id&&S.faz!=="lobi"){ if(Number.isFinite(m.r)){ o.r=S.aga.r=m.r; } vurusBasla(); } }
  else if(m.t==="dinle"){ if(S.aga&&S.aga.kim===id&&S.faz!=="lobi"&&!(S.dinT>S.t)){ S.dinT=S.t+11; yay({t:"dinle"}); } }
  else if(m.t==="biber"){ if(o.rol!=="halk"||o.durum!==D.SAG||o.biber<1||S.faz==="lobi") return; o.biber--; const p=[0,1,2].map(i=>sayi(m.p&&m.p[i],-ARENA_MAX,ARENA_MAX)), v=[0,1,2].map(i=>sayi(m.v&&m.v[i],-60,60)); S.ucan.push({p:[...p],v:[...v],t:0}); yay({t:"biber",o:id,p,v}); }
  else if(m.t==="kar"){ const k=m.k|0; if(S.faz==="lobi"&&k>=0&&k<KARAKTER.length&&![...S.oy.values()].some(p=>p!==o&&p.kar===k)){ o.kar=k; odaYay(); } }
  else if(m.t==="ad"){ o.ad=temizAd(m.ad); odaYay(); }
}
function biberVurdu(){ const a=S.aga; if(a.stunCd>0) return; a.stun=3.4; a.stunCd=9; a.vur=0; if(a.kim===null) agaUzaklas(); yay({t:"sersem"}); }
const temizAd=a=>String(a||"").replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,"").trim().slice(0,14)||"Misafir";
function odaYay(){ if(S) yay({t:"oda",l:[...S.oy.values()].map(o=>[o.id,o.ad,o.kar]),aga:S.agaSec,ev:ben,faz:S.faz}); }
function oyuncuEkle(id,ad){ const dolu=new Set([...S.oy.values()].map(o=>o.kar)); let k=KARAKTER.findIndex((_,i)=>!dolu.has(i)); S.oy.set(id,{id,ad:temizAd(ad),kar:k<0?0:k,rol:"yok",durum:D.GITTI,x:0,y:0,z:0,r:0,kafes:-1,kt:0,biber:0,oda:false,gor:performance.now()}); odaYay(); }
function oyuncuCikar(id){
  if(!S) return; const o=S.oy.get(id); if(!o) return; S.oy.delete(id); if(S.agaSec===id) S.agaSec="sira";
  if(S.faz!=="lobi"&&S.aga&&S.aga.kim===id){ S.aga.kim=null; agaUzaklas(); yay({t:"agabot"}); }
  yay({t:"cikti",o:id,ad:o.ad}); odaYay();
}
let kontrolT=0;
function kontrol(){ const n=performance.now(); if(n<kontrolT) return; kontrolT=n+2000; for(const o of [...S.oy.values()]) if(o.id!==ben&&n-o.gor>20000) baglantiKes(o.id); }
