// ---------- Ev sahibi: oyunun tek hakemi. Yalnız odayı kuranın tarayıcısında çalışır; diğerleri konumunu yollar, sonucu dinler ----------
const HALK_N=9, TUT_AZAMI=4, KAFES_SURE=120, HAZIRLIK=3, VURUS_MESAFE=4.2, VURUS_HAZIR=.22, VURUS_HASAR=34, SILKIN=.14, AKIL_KORK=20, AKIL_URK=12, AKIL_YAKALA=15, AKIL_ICECEK={6:35,7:80}, AKIL_ISIK=60, CAN_DIP=10, KAN_SN=2, JEN_ASAMA=3;
const D={SAG:0,YAKALANDI:1,KAFES:2,GITTI:3,KACTI:4};              // bir mahallelinin durumu
const AYAR0={n:5,g:1,sak:1,jen:1,yar:1,esy:1,cin:1}, AYAR_SEC={n:[5,10,15],g:[0,1,2],sak:[0,1],jen:[0,1],yar:[0,1],esy:[0,1],cin:[0,1]};      // gecenin kuralları, odayı kuran değiştirir
const ayarTemiz=a=>Object.fromEntries(Object.keys(AYAR0).map(k=>[k,AYAR_SEC[k].includes(a&&a[k])?a[k]:AYAR0[k]]));
const ESYA=["Fişek","Tuz","Sargı","Pil","İlaç","Enerji içeceği","Papatya çayı","Düş iksiri"], EL_N=3, TUZ_R=3, GUC_CD=[20,13,42,50,11], LANET_M=18, LANET_T=3.5, TUZAK_UZ=9, GECE_T=5, KAV_T=3.6, KAV_N=12, ILAC_T=4, ICECEK_T=6, GOLGE_T=7, OFKE_T=12, KABLO_N=3, JEN_T=55, KOK_T=3.2, NEFES_M=9;
let S=null;                                                      // {faz,oy:Map,items,kafes,npc,aga,tunel,...}
const evNav=new Int16Array(NN*NN), agaNav=new Int16Array(NN*NN);
const S_yeni=()=>({faz:"lobi",oy:new Map(),items:[],kafes:[],npc:[],aga:null,tunel:null,buldu:0,t:0,gonderT:0,npcNo:0,agaSec:"sira",sonAga:null,navT:0,ayar:ayarTemiz(opt.ayar),n:5,yer:[],jen:[],tuzak:[],tuz:[],no:0});
const elKoy=(o,e)=>{ const i=o.el.indexOf(null); if(i>=0) o.el[i]=e; };       // eşya ilk boş yuvaya girer, diğerleri yerinde kalır
const halktan=()=>[...S.oy.values()].filter(o=>o.rol==="halk");
const ayakta=()=>halktan().filter(o=>o.durum===D.SAG);
const uz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function bosYer(noktalar,min,r=1.5){                             // verilen noktalardan uzak, yürünebilir bir yer
  let en=null, eb=-1;
  for(let i=0;i<260;i++){ const c=Math.floor(Math.random()*NN*NN); if(agaNav[c]<0) continue; const x=navP(c/NN|0), z=navP(c%NN); if(blocked(x,z,r)) continue;
    const d=Math.min(999,...noktalar.map(p=>Math.hypot(p.x-x,p.z-z))); if(d>=min) return {x,z}; if(d>eb){ eb=d; en={x,z}; } }
  return en||{x:SEHIR.x,z:SEHIR.z};
}
function bosla(p,r){                                             // gölgeden çıkınca duvarın içinde kalmasın: ulaşılır en yakın nokta
  const c=navI(p.x)*NN+navI(p.z); if(!blocked(p.x,p.z,r)&&agaNav[c]>=0) return; let en=-1, eb=1e9; for(let i=0;i<NN*NN;i++) if(agaNav[i]>=0){ const d=(navP(i/NN|0)-p.x)**2+(navP(i%NN)-p.z)**2; if(d<eb){ eb=d; en=i; } } if(en>=0){ p.x=navP(en/NN|0); p.z=navP(en%NN); }
}
const gelis=()=>S.buldu/S.n, tuzda=p=>S.tuz.some(q=>uz(p,q)<TUZ_R);       // gelis: gece ne kadar ilerledi (0-1), 5, 10 ve 15 parçada aynı hızda zorlaşır
function tuzIt(p,l){ for(const q of l){ const dx=p.x-q.x, dz=p.z-q.z, d=Math.hypot(dx,dz)||.01; if(d<TUZ_R+.7){ const x=q.x+dx/d*(TUZ_R+.7), z=q.z+dz/d*(TUZ_R+.7); if(!blocked(x,z,1)){ p.x=x; p.z=z; } } } }       // tuz çemberine giremez
function evBasla(){
  botHazirla(); const oy=[...S.oy.values()]; let aga=null;
  if(S.agaSec==="sira"){ if(oy.length>1){ const i=oy.findIndex(o=>o.id===S.sonAga); aga=S.sonAga===null?pickR(oy):oy[(i+1)%oy.length]; } }
  else if(S.agaSec!=="bot") aga=S.oy.get(S.agaSec)||null;
  if(aga&&oy.length<2) aga=null; S.sonAga=aga?aga.id:S.sonAga;
  const A=S.ayar, N=S.n=A.n; sehirKur((Math.random()*2**31)|0,Math.min(ARENA_MAX,(oy.length<3?92:oy.length<5?108:124)+(N>10?20:N>5?10:0))); navTo(SEHIR.x,SEHIR.z,agaNav); const bas={x:SEHIR.x,z:SEHIR.z}; Object.assign(S,{faz:"oyun",buldu:0,t:0,items:[],kafes:[],npc:[],tunel:null,navT:0,bitT:0,sure:0,ucan:[],yer:[],tuzak:[],tuz:[],ipT:0,yak:0,yerT:40,no:0,jen:A.jen?SEHIR.jen.map(q=>({...q,d:0,a:0,gur:0})):[]}); S.jg=S.jen.length; S.sure=A.cin?-CINE_T:0;
  let k=0; for(const o of oy){ o.rol=o===aga?"aga":"halk"; o.oda=true; Object.assign(o,{durum:D.SAG,x:bas.x+((k%3)-1)*2.6,y:0,z:bas.z+Math.floor(k/3)*2.6,r:0,kos:false,fener:true,el:o.kar===OZ.bekci?[0,0,null]:o.kar===OZ.hemsire&&A.yar?[0,2,null]:[0,null,null],jT:0,sec:0,can:100,akil:100,korkA:-99,krizA:-99,ist:null,gec:false,yara:0,sak:-1,ifsa:0,duy:0,sar:0,kok:0,nt:false,kt:0,kafes:-1,tut:0,pay:0,yak:0,gor:performance.now()}); if(o.rol==="halk") k++; }
  const cins=MALZEME.map((_,i)=>i).sort(()=>Math.random()-.5); for(let i=0;i<N;i++){ const y=bosYer([bas,...S.items],ARENA*.42*Math.sqrt(5/N)); S.items.push({k:cins[i],...y,ac:0}); }
  for(let i=0;i<4;i++){ const y=bosYer([bas,...S.items,...S.kafes],ARENA*.24,3.2); S.kafes.push({...y,a:Math.random()*7,ac:0}); }
  if(A.esy) for(let i=0;i<5+2*oy.length+N/5;i++) yerEkle(i===0?6:i===1&&oy.length>2?7:null);
  const ay=bosYer([bas],ARENA*.6,1.6); S.aga={...ay,y:0,r:Math.atan2(bas.x-ay.x,bas.z-ay.z),kim:aga?aga.id:null,mod:"patrol",stun:0,stunCd:0,vur:0,rest:0,wp:null,wpT:0,lostT:0,sal:0,seenX:0,seenZ:0,navT:0,hiz:0,golge:0,ofke:0,cd:[0,0,0,0,0],gece:0,kav:null,ara:0}; if(aga){ aga.x=ay.x; aga.z=ay.z; aga.r=S.aga.r; }
  for(let i=0;i<HALK_N;i++) npcEkle(20);
  yay({t:"basla",s:[SEHIR.tohum,SEHIR.boy],aga:S.aga.kim,a:[ay.x,ay.z,S.aga.r],o:oy.map(o=>[o.id,o.ad,o.kar,o.x,o.z]),i:S.items.map(q=>[q.k,q.x,q.z]),k:S.kafes.map(q=>[q.x,q.z,q.a]),jg:S.jg,ay:A,y:S.yer.map(q=>[q.id,q.e,q.x,q.z])});
}
function yerEkle(e=null){ const u=Math.random(), q={id:S.no++,e:e!==null?e:u<.21?3:u<.36?0:u<.48?1:u<.6?2:u<.71?4:u<.81?5:u<.94?6:7,...bosYer([...S.yer,...S.items],14,1)}; if(q.e===2&&!S.ayar.yar) q.e=0; S.yer.push(q); return q; }
function npcEkle(min){ const y=bosYer([...ayakta(),...(S.npc.length<HALK_N?S.npc:[])],min,.9); S.npc.push({id:S.npcNo++,m:Math.floor(Math.random()*4),x:y.x,y:0,z:y.z,r:Math.random()*7,hizi:(6.8+Math.random()*1.7)*HK,s:0}); }
const akilAl=(o,n)=>{ const e=o.akil??100; o.akil=Math.max(0,e-n); if(S.ayar.yar) o.can=Math.max(Math.min(o.can,CAN_DIP),o.can-n*(e>50?.25:.5)); };       // giden aklın dörtte biri, 50'nin altında yarısı candan da gider; akıl tek başına öldürmez
const iz=(x,z)=>S.aga.kim!==null?yolla(S.aga.kim,{t:"iz",x,z}):S.aga.mod!=="chase"&&!(S.aga.sal>0)&&Object.assign(S.aga,{wp:[x,z],wpT:14});       // gürültü: oyuncu Ağa'ya gösterilir, bot oraya bakmaya gider
function yakala(o){
  if(o.durum!==D.SAG) return; if(o.sak>=0) sakBirak(o); o.yara=o.sar=o.kok=o.kav=0; if(S.aga.kav===o.id) S.aga.kav=null; o.ist=null; o.durum=D.YAKALANDI; o.kt=2.9; o.yak++; o.tut=0; akilAl(o,AKIL_YAKALA); yay({t:"yakala",o:o.id});
}
function darbe(o){                                               // her darbe canın üçte birini alır, can biterse yakalanır
  if(o.sak>=0) sakBirak(o); if(!S.ayar.yar){ yakala(o); return true; } o.can=(o.can??100)-VURUS_HASAR;
  if(o.can>0){ const ilk=!o.yara; o.yara=1; o.sar=0; if(ilk) o.kok=0; o.pay=.5; yay({t:"yara",o:o.id,c:Math.round(o.can),ilk}); return false; } yakala(o); return true;
}
function sakBirak(o){ const q=SEHIR.sakla[o.sak]; o.sak=-1; o.ifsa=o.duy=0; o.x=o.gx; o.z=o.gz; yay({t:"cik",o:o.id,x:o.x,z:o.z}); }
function guc(k){                                                 // 0 süzül, 1 tuzak (önüne dokuz metreye kadar atılır), 2 öfke, 3 gece, 4 lanet
  const a=S.aga; if(k===0&&a.golge>0){ if(a.golge<GOLGE_T-.4){ a.golge=.001; yay({t:"guc",k:0,son:1}); } return true; }       // Q'ya yeniden basınca erken iner
  if(!(k in a.cd)||a.cd[k]>0||a.stun>0||a.golge>0||S.sure<HAZIRLIK) return false; a.cd[k]=GUC_CD[k]*[1.4,1,.75][S.ayar.g]*(a.kim===null?1.7:1);       // geceler uzadı, bot güçlerini eskisi kadar sık kullanmasın
  if(k===0){ a.golge=GOLGE_T; a.vur=0; } else if(k===2) a.ofke=OFKE_T; else if(k===3){ if(S.faz==='kacis'){ a.cd[k]=0; return false; } a.gece=GECE_T; } else if(k===4) return lanet(); else { if(S.tuzak.length>2) yay({t:"tuzakbit",id:S.tuzak.shift().id}); let tx=a.x, tz=a.z; for(let d=1;d<=TUZAK_UZ;d+=.5){ const x=a.x+Math.sin(a.r)*d, z=a.z+Math.cos(a.r)*d; if(blocked(x,z,.5)) break; tx=x; tz=z; } const q={id:S.no++,x:tx,z:tz}; S.tuzak.push(q); yay({t:"tuzak",id:q.id,x:f2(q.x),z:f2(q.z)}); return true; }
  yay({t:"guc",k}); return true;
}
const FENER_M=14, PIL_H=1, PIL_TUT=3.5;                          // fener bu kadar metreden yavaşlatır; pil saniyede 1, Karabasan'a tutarken 3,5 azalır
const agaHizK=(x,z,ofke,fenerli)=>(ofke>0?1.45:1)*Math.max(.42,(aydinlik(x,z)?.68:1)*(fenerli?.5:1));
function fenerde(x,z,r,ax,az){ const dx=ax-x, dz=az-z, d=Math.hypot(dx,dz)||1; return d<FENER_M&&(-dx*Math.sin(r)-dz*Math.cos(r))/d>.88&&clearLine(x,z,ax,az,0,3); }       // ışık hüzmesi Karabasan'ın üstünde mi
function hapset(o){                                              // boş kafeslerden Ağa'ya en uzak olanı; kafes yoksa, üçüncü yakalanışsa ya da kaçış başladıysa dönüş yok
  const bos=S.kafes.map((q,i)=>({q,i})).filter(({i})=>!halktan().some(p=>p.durum===D.KAFES&&p.kafes===i)).sort((a,b)=>uz(b.q,S.aga)-uz(a.q,S.aga))[0];
  if(!bos||o.yak>2||S.faz==="kacis"||!ayakta().length){ o.durum=D.GITTI; yay({t:"gitti",o:o.id}); return; }
  const fx=f2(o.x), fz=f2(o.z); o.durum=D.KAFES; o.kafes=bos.i; o.kt=KAFES_SURE*(o.kar===OZ.cilingir?1.5:1); o.x=bos.q.x; o.z=bos.q.z; o.y=0; bos.q.ac=0; yay({t:"kafes",o:o.id,k:bos.i,fx,fz});
}
function birak(o,kim){ const q=S.kafes[o.kafes]; o.durum=D.SAG; o.can=100; o.akil=Math.max(30,o.akil); o.yara=0; o.pay=3; let y=null; for(let i=0;i<24&&!y;i++){ const a=i*.262+(q.a||0), x=q.x+Math.sin(a)*2.8, z=q.z+Math.cos(a)*2.8; if(!blocked(x,z,.8)) y={x,z}; } y=y||{x:q.x,z:q.z}; o.x=y.x; o.z=y.z; o.kafes=-1; yay({t:"birak",o:o.id,kim,x:y.x,z:y.z}); }
function lanet(){                                                // önündeki görüş açısında 18 metreye kadar herkesi yavaşlatır, koşturmaz
  const a=S.aga, l=[]; for(const o of ayakta()){ if(o.sak>=0||tuzda(o)) continue; const d=uz(o,a); if(d>LANET_M) continue; const on=((o.x-a.x)*Math.sin(a.r)+(o.z-a.z)*Math.cos(a.r))/(d||1); if(on<.45&&d>4||!clearLine(a.x,a.z,o.x,o.z,0,3)) continue; o.yav=LANET_T; l.push(o.id); }
  yay({t:"lanet",o:l,x:f2(a.x),z:f2(a.z),r:f2(a.r)}); return true;
}
function kavra(o){ const a=S.aga; o.kav=KAV_T; o.kavN=0; a.kavN=0; o.ist=null; a.kav=o.id; a.rest=KAV_T+.6; yay({t:"kavra",o:o.id,n:KAV_N,s:KAV_T}); }
function silk(o){ const a=S.aga; o.kav=0; a.kav=null; o.pay=2.5; o.y=0; a.stun=Math.max(a.stun,1.8); a.rest=0; yay({t:"silkti",o:o.id}); }
function vurusBasla(){ const a=S.aga; if(a.vur>0||a.rest>0||a.stun>0||a.golge>0||S.sure<HAZIRLIK) return; a.vur=VURUS_HAZIR; yay({t:"vur"}); }
function vurusBitir(){
  const a=S.aga, ins=a.kim!==null; a.rest=ins?.3:1.1; let en=null, ed=VURUS_MESAFE;       // insan Karabasan neredeyse beklemeden vurur, hasar azdır
  for(const o of ayakta()){ if(o.pay>0&&(o.yak||o.yara)||tuzda(o)) continue; const d=uz(o,a), sk=o.sak>=0; if(sk&&d>4.4) continue; if(d>=ed||o.y>4.6) continue; const on=((o.x-a.x)*Math.sin(a.r)+(o.z-a.z)*Math.cos(a.r))/(d||1); if(on<0&&d>2.6||!sk&&!clearLine(a.x,a.z,o.x,o.z,0,3)) continue; en=o; ed=d; }
  if(en&&a.gece>0&&en.sak<0&&a.kav===null) return kavra(en);       // karanlıkta vurmaz, kavrar
  if(en){ yay({t:"isabet",o:en.id}); a.rest=ins?.4:a.ofke>0?.8:1; if(darbe(en)){ if(!ins) agaUzaklas(); } } else yay({t:"iska"});
}
const o_on=o=>{ const a=S.aga; a.r=Math.atan2(o.x-a.x,o.z-a.z); return true; };
function agaUzaklas(){ const a=S.aga, h=ayakta(); const y=bosYer(h,34,1.5); a.mod="patrol"; a.wp=[y.x,y.z]; a.wpT=20; a.sal=14; }
// ---------- Bot Ağa: yeterli oyuncu yoksa ya da Ağa ayrılırsa devreye girer ----------
function agaGorur(o){ if(o.sak>=0) return o.ifsa>0; if(tuzda(o)) return false; const a=S.aga, d=uz(o,a)||1; if(d>(a.gece>0?18:o.fener?28:10)) return false; const on=((o.x-a.x)*Math.sin(a.r)+(o.z-a.z)*Math.cos(a.r))/d; if(a.mod!=="chase"&&on<.2&&d>7) return false; return clearLine(a.x,a.z,o.x,o.z,0,3); }
function agaYuru(x,z,sp,dt){
  const a=S.aga; let tx=x, tz=z;
  if(!clearLine(a.x,a.z,x,z,1.42,0)){ a.navT-=dt; if(a.navT<=0||Math.hypot(x-a.navX,z-a.navZ)>4){ a.navT=.7; a.navX=x; a.navZ=z; navTo(x,z,navDist); } const n=navStep(a,navDist,1.42); if(n){ tx=n[0]; tz=n[1]; } }
  const dx=tx-a.x, dz=tz-a.z, d=Math.hypot(dx,dz)||1, k=Math.min(d,sp*dt*agaHizK(a.x,a.z,a.ofke,a.isik)*[.9,1,1.08][S.ayar.g]); moveWithCollision(a,dx/d*k,dz/d*k,1.4); tuzIt(a,S.tuz); a.hiz=sp;
  let t=Math.atan2(dx,dz)-a.r; t=Math.atan2(Math.sin(t),Math.cos(t)); a.r+=t*Math.min(1,dt*7);
}
function agaBot(dt){
  const a=S.aga; a.hiz=0; if(a.kav!==null) return; a.sal=Math.max(0,a.sal-dt); const h=ayakta(); let hd=null, hm=1e9;
  for(const o of h){ const d=uz(o,a); if(d<hm&&!(o.pay>0&&(o.yak||o.yara))&&agaGorur(o)){ hm=d; hd=o; } }
  if(hd){ if(a.mod!=="chase"){ a.mod="chase"; yay({t:"gordu",o:hd.id}); } a.lostT=hd.yara?5:3; a.hedef=hd.id; a.seenX=hd.x; a.seenZ=hd.z; }
  else if(a.mod==="chase"){ a.lostT-=dt; if(a.lostT<=0){ agaUzaklas(); yay({t:"kaybetti"}); } }
  else if(a.sal<=0) for(const o of h) if(o.kos&&uz(o,a)<16){ a.wp=[o.x,o.z]; a.wpT=14; }
  if(a.golge>0){ const q=a.mod==="chase"?[a.seenX,a.seenZ]:a.wp||[a.x,a.z], dx=q[0]-a.x, dz=q[1]-a.z, d=Math.hypot(dx,dz); if(d>4.5){ a.x+=dx/d*SUZ*dt; a.z+=dz/d*SUZ*dt; a.r=Math.atan2(dx,dz); } else a.golge=Math.min(a.golge,.05); tuzIt(a,S.tuz); return; }
  if(a.mod==="chase"){ if(hd&&hm<16&&hm>6&&o_on(hd)&&guc(4)) return; if(hd&&hm<22&&hm>6) guc(2); const d=Math.hypot(a.seenX-a.x,a.seenZ-a.z); if(d>9&&!clearLine(a.x,a.z,a.seenX,a.seenZ,.4,3)&&guc(0)) return; }
  else if(S.sure>HAZIRLIK+6){ if(a.wp&&a.wpT>10&&Math.hypot(a.wp[0]-a.x,a.wp[1]-a.z)>30&&Math.random()<dt*.12&&guc(0)) return; if(Math.random()<dt*(S.items.some(q=>uz(q,a)<12)?.5:.05)) guc(1); }
  if(a.mod==="chase"&&hd&&hm<13&&a.cd[3]<=0&&Math.random()<dt*.7) guc(3);        // bot da arada bir ışıkları söndürür
  if(a.vur>0) return;
  if(a.mod==="chase"){
    const d=Math.hypot(a.seenX-a.x,a.seenZ-a.z); if(hd&&hm<3.9&&a.rest<=0){ a.r=Math.atan2(hd.x-a.x,hd.z-a.z); vurusBasla(); return; }
    if(d>2.4||!hd&&d>1) agaYuru(a.seenX,a.seenZ,(a.rest>0?3:11+2.5*gelis()+.3*Math.min(4,halktan().length-1))*HK,dt); if(!hd&&d<2) a.r+=dt*2.2;
  } else {
    a.wpT-=dt; if(!a.wp||Math.hypot(a.wp[0]-a.x,a.wp[1]-a.z)<3||a.wpT<=0){ const o=h.length?pickR(h):a, c=Math.random()<.55?[o.x+(Math.random()-.5)*36,o.z+(Math.random()-.5)*36]:null, y=c?{x:c[0],z:c[1]}:bosYer([],0); a.wp=[y.x,y.z]; a.wpT=32; }
    agaYuru(a.wp[0],a.wp[1],(7+2*gelis())*HK,dt);
  }
}
// ---------- Donmuş halk: kimse bakmazken yürür; kaçışta uyanır ----------
const bakiyor=(o,x,z)=>{ const d=Math.hypot(x-o.x,z-o.z)||1; return d<42&&(-(x-o.x)*Math.sin(o.r)-(z-o.z)*Math.cos(o.r))/d>.45&&clearLine(o.x,o.z,x,z,0,2.6); };
function npcAdim(dt){
  const h=ayakta().filter(o=>o.sak<0), kac=S.faz==="kacis"; for(let i=S.npc.length-1;i>=0;i--){ const n=S.npc[i]; n.s=0; let o=null, d=1e9; for(const p of h){ const q=uz(p,n); if(q<d){ d=q; o=p; } } if(!o) continue;
    if(kac){
      if(d<3&&o.pay>0) continue;
      if(d<1.7){ o.pay=2.4; o.tut++; S.npc.splice(i,1); yay({t:"tut",o:o.id,n:o.tut,x:n.x,z:n.z}); if(o.tut>=TUT_AZAMI) yakala(o); continue; }
      const a=d>7?navStep(n,evNav,.8):null, dx=(a?a[0]:o.x)-n.x, dz=(a?a[1]:o.z)-n.z, b=Math.hypot(dx,dz)||1; moveWithCollision(n,dx/b*n.hizi*dt,dz/b*n.hizi*dt,.6); n.r=Math.atan2(dx,dz); n.s=1;
    } else {
      if(d<1.9){ S.npc.splice(i,1); if(o.kar!==OZ.falci) akilAl(o,AKIL_URK); yay({t:"ele",o:o.id,x:n.x,z:n.z}); iz(n.x,n.z); continue; }
      if(d>40||h.some(p=>bakiyor(p,n.x,n.z))) continue;
      const v=(5+1.75*gelis())*HK; n.r=Math.atan2(o.x-n.x,o.z-n.z); moveWithCollision(n,Math.sin(n.r)*v*dt,Math.cos(n.r)*v*dt,.6);
    } }
}
function kacisEv(){
  S.faz="kacis"; ayakta().forEach(o=>{ if(o.sak>=0) sakBirak(o); }); const h=ayakta(), p=h.length?h:halktan(); navTo(p.map(o=>[o.x,o.z]),0,evNav); let l=[];
  for(let c=0;c<NN*NN;c++) if(evNav[c]>12){ const x=navP(c/NN|0), z=navP(c%NN); if(!blocked(x,z,3.4)) l.push([evNav[c],x,z]); } l.sort((a,b)=>b[0]-a[0]);
  const t=l[Math.floor(Math.random()*Math.max(1,l.length*.12))]||[0,SEHIR.x,SEHIR.z], n=navStep({x:t[1],z:t[2]},evNav,.7)||[SEHIR.x,SEHIR.z+1]; S.tunel={x:t[1],z:t[2],a:Math.atan2(n[0]-t[1],n[1]-t[2])};
  S.npc=S.npc.filter(q=>!h.some(o=>uz(o,q)<10)); halktan().forEach(o=>{ o.pay=2.5; if(o.durum===D.KAFES) birak(o,null); });             // tünel açılınca bütün kafesler açılır
  yay({t:"kacis",x:S.tunel.x,z:S.tunel.z,a:S.tunel.a}); S.suruT=1.5;
}
function simule(dt){
  if(!S) return; S.t+=dt; kontrol();
  if(S.faz!=="oyun"&&S.faz!=="kacis") return; botlar(dt);
  S.sure+=dt; const a=S.aga, h=halktan();
  if(a.kim!==null){ const o=S.oy.get(a.kim); a.hiz=Math.hypot(o.x-a.x,o.z-a.z)/Math.max(dt,.001); a.x=o.x; a.y=o.y; a.z=o.z; a.r=o.r; }
  a.isik=!(a.gece>0)&&!(a.golge>0)&&h.some(o=>o.durum===D.SAG&&o.fener&&o.sak<0&&!(o.kav>0)&&fenerde(o.x,o.z,o.r,a.x,a.z));       // Gece gücünde ve süzülürken fener işlemez
  a.stunCd=Math.max(0,a.stunCd-dt); a.rest=Math.max(0,a.rest-dt); a.ofke=a.stun>0?0:Math.max(0,a.ofke-dt); a.cd=a.cd.map(q=>Math.max(0,q-dt)); a.gece=S.faz==="kacis"?0:Math.max(0,a.gece-dt);
  if(a.kav!==null){ const o=S.oy.get(a.kav); if(!o||o.durum!==D.SAG||!(o.kav>0)) a.kav=null; else if(a.stun>0) silk(o); else { o.kav-=dt; o.x=a.x+Math.sin(a.r)*1.1; o.z=a.z+Math.cos(a.r)*1.1; o.y=Math.min(.85,o.y+dt*2); if(o.kav<=0){ o.y=0; if(a.kim!==null&&!o.bot&&o.kavN>a.kavN) silk(o); else yakala(o); } } }       // kavranan Space'e basar, Karabasan da bastırır: önce on ikiye varan kazanır. Süre dolarsa iki insandan önde olan kazanır, yoksa yakalanır
  if(a.golge>0){ a.golge-=dt; if(a.golge<=0){ a.golge=0; a.rest=Math.max(a.rest,.5); if(a.kim===null) bosla(a,1.42); } }
  if(a.stun>0){ a.stun-=dt; a.vur=0; } else { if(a.kim===null&&S.sure>HAZIRLIK) agaBot(dt); if(a.vur>0){ a.vur-=dt; if(a.vur<=0){ a.vur=0; vurusBitir(); } } }
  for(const o of h) if(o.durum===D.SAG&&o.yara&&!(o.sar>0)&&!(o.kav>0)&&S.sure>0){ o.can-=dt/KAN_SN; if(o.can<=0){ o.can=0; yakala(o); } }       // yara sarılana kadar kan kaybı: iki saniyede bir can
  for(const o of h) if(o.durum===D.SAG&&o.akil<=0&&!(o.kav>0)&&S.sure>0){ o.can-=dt; if(o.can<=0){ o.can=0; yakala(o); } }       // aklı biten koşamaz, canı saniyede bir erir; can da biterse Karabasan onu alır
  for(const o of h){ o.pay=Math.max(0,o.pay-dt); if(o.durum===D.SAG&&o.akil<AKIL_ISIK&&aydinlik(o.x,o.z)) o.akil=Math.min(AKIL_ISIK,o.akil+dt*1.2);       // ışık aklı ancak yarıya kadar toplar, gerisi çay ve iksirle
    if(o.durum===D.YAKALANDI){ o.kt-=dt; o.x=a.x+Math.sin(a.r)*1; o.z=a.z+Math.cos(a.r)*1; o.y=Math.min(1.2,o.y+dt*1.2); if(o.kt<=0) hapset(o); }
    else if(o.durum===D.KAFES){ o.kt-=dt; if(o.kt<=0){ o.durum=D.GITTI; o.kafes=-1; yay({t:"gitti",o:o.id}); } }
    else if(o.durum===D.SAG&&S.tunel&&uz(o,S.tunel)<2.9){ o.durum=D.KACTI; yay({t:"kacti",o:o.id}); } }
  for(let i=S.ucan.length-1;i>=0;i--){ const q=S.ucan[i]; if(ucur(q,dt)){ S.ucan.splice(i,1); if(Math.hypot(q.p[0]-a.x,q.p[2]-a.z)<3.4&&q.p[1]<8) fisekVurdu(); } else if(Math.hypot(q.p[0]-a.x,q.p[2]-a.z)<1.9&&q.p[1]<7.5&&!(a.golge>0)){ S.ucan.splice(i,1); yay({t:"patla",p:q.p.map(f2)}); fisekVurdu(); } }
  dusAdim(dt); const s=ayakta();
  for(let i=S.items.length-1;i>=0;i--){ const q=S.items[i], n=tutan(s,1,q.k,q,3).length; q.ac=n?q.ac+dt*(1+.4*(n-1))/1.8:Math.max(0,q.ac-dt*.7);
    if(q.ac>=1){ S.items.splice(i,1); S.buldu++; S.ipT=0; s.forEach(o=>{ if(uz(o,q)<5&&!o.el.includes(0)&&o.el.includes(null)) elKoy(o,0); }); yay({t:"bul",k:q.k,n:S.buldu,x:q.x,z:q.z}); iz(q.x,q.z); if(S.faz==="oyun"&&S.buldu>=S.n){ if(S.yak>=S.jg) kacisEv(); else yay({t:"eksik",n:S.jg-S.yak}); } } }
  S.kafes.forEach((q,i)=>{ const o=h.find(p=>p.durum===D.KAFES&&p.kafes===i); if(!o){ q.ac=0; return; } const k=tutan(s,3,i,q,4.2); q.ac=k.length?q.ac+dt*(1+.4*(k.length-1))*(k.some(p=>p.kar===OZ.cilingir)?2:1)/2.6:0; if(q.ac>=1){ q.ac=0; birak(o,k[0].id); iz(q.x,q.z); } });
  if(S.faz==="kacis"){ S.navT-=dt; if(S.navT<=0&&s.length){ S.navT=.45; navTo(s.map(o=>[o.x,o.z]),0,evNav); if(a.kim===null&&a.mod!=="chase"){ const o=s.reduce((p,q)=>uz(q,a)<uz(p,a)?q:p); a.wp=[o.x,o.z]; a.wpT=3; a.sal=0; } }
    S.suruT-=dt; if(S.suruT<=0){ const en=Math.min(22,10+3*s.length); S.suruT=S.npc.length<en*.6?.14:.8; if(S.npc.length<en) npcEkle(20); } }
  else { S.suruT=(S.suruT||0)-dt; if(S.suruT<=0){ S.suruT=6; if(S.npc.length<HALK_N) npcEkle(30); } }
  if(S.sure>0) npcAdim(dt);
  if(!halktan().some(o=>o.durum===D.SAG||o.durum===D.YAKALANDI)){ S.bitT+=dt; if(S.bitT>1) evBitir(); } else S.bitT=0;
  S.gonderT-=dt; if(S.gonderT<=0){ S.gonderT=1/15; yay(goruntu()); }
}
// ---------- Düşün kuralları: nefes, sargı, yerdeki eşyalar, tuzaklar, jeneratörler ----------
const tutan=(s,t,i,q,r)=>s.filter(o=>o.ist&&o.ist[0]===t&&o.ist[1]===i&&o.sak<0&&uz(o,q)<r&&o.y<3), elde=(id,t,i)=>{ const e=(S.oy.get(id)||{}).ist; return !!e&&e[0]===t&&e[1]===i; };      // E'ye basılı tutanlar
function ipucu(q,r){ q.ip=r?1:2; const a=Math.random()*7, d=r*.55*Math.random(); yay({t:"ipucu",k:q.k,x:f2(q.x+Math.sin(a)*d),z:f2(q.z+Math.cos(a)*d),r}); }       // r: arama çemberi, 0 ise tam yeri
// Jeneratör üç aşamada çalışır (yakıt, marş, şebeke). İbreyi oyuncunun ekranı ölçer, aşamayı hakem tutar; bırakıp gidilse de kaldığı yerde bekler
const SABOTAJ_T=2.2;
function jenBoz(q,i){ q.d=0; q.kap=0; q.kop=0; q.a=0; S.yak--; yay({t:"jen",i,d:0,n:S.yak,sab:1}); }
function jenVurus(i,o,ok){ const q=S.jen[i]; if(!q||q.d!==0||o.jT>S.t) return; o.jT=S.t+.25;
  q.a=ok?q.a+1:Math.max(0,q.a-1); yay({t:"asama",i,a:q.a,o:o.id,ok:ok?1:0}); if(!ok){ if(o.kar!==OZ.elektrikci) iz(q.x,q.z); return; } if(q.a<JEN_ASAMA) return;
  q.d=1; q.kop=0; q.gur=9; S.yak++; yay({t:"jen",i,d:1,n:S.yak}); iz(q.x,q.z); const y=S.items.filter(p=>p.ip!==2).sort((a,b)=>uz(a,q)-uz(b,q))[0]; if(y) ipucu(y,0);
  if(S.faz==="oyun"&&S.buldu>=S.n&&S.yak>=S.jg) kacisEv(); }
function dusAdim(dt){
  if(S.faz==="oyun"&&S.sure>0&&S.items.length){ S.ipT+=dt; const az=S.items.length<3, q=S.items.find(q=>!q.ip)||(az?S.items.find(q=>q.ip===1):null); if(q&&S.ipT>(az?25:100)){ S.ipT=0; ipucu(q,q.ip?0:24); } }       // uzun süre bulunamazsa ya da sona iki tane kalınca
  if(S.aga.kim!==null){ const a=S.aga, e=(S.oy.get(a.kim)||{}).ist, q=e&&e[0]===6?SEHIR.sakla[e[1]]:null; if(!q||uz(a,q)>4.6||a.stun>0||a.golge>0||a.rest>0||S.sure<HAZIRLIK){ a.ara=0; if(!e) a.bakti=-1; } else if(a.bakti!==e[1]&&(a.ara+=dt/.9)>=1){ a.ara=0; a.bakti=e[1]; const o=halktan().find(o=>o.sak===e[1]); if(o){ a.rest=2; darbe(o); } else { a.rest=.4; yay({t:"bosdolap",x:q.x,z:q.z}); } } }
  const a=S.aga, s=ayakta(), kac=S.faz==="kacis"; for(let i=S.tuz.length-1;i>=0;i--) if((S.tuz[i].t-=dt)<=0) S.tuz.splice(i,1);
  for(const o of s){ o.kok=Math.max(0,o.kok-dt); o.yav=Math.max(0,(o.yav||0)-dt); o.ifsa=Math.max(0,o.ifsa-dt);
    if(o.sak>=0){ const yak=uz(o,a)<NEFES_M&&a.stun<=0&&S.sure>HAZIRLIK; o.duy=yak&&!o.nt?o.duy+dt:Math.max(0,o.duy-dt*.5); if(o.duy>.9){ o.duy=-2.5; o.ifsa=6; yay({t:"nefes",o:o.id,x:f2(o.x),z:f2(o.z)}); } continue; }
    if(o.yara){ const l=tutan(s,4,0,o,3.2).filter(p=>p!==o), n=l.length; o.sar=n?o.sar+dt*(1+.4*(n-1))*(l.some(p=>p.kar===OZ.hemsire)?2:1)/3:Math.max(0,o.sar-dt*.5); if(o.sar>=1){ o.yara=o.sar=0; o.can=100; yay({t:"iyi",o:o.id}); } }
    for(let i=S.yer.length-1;i>=0;i--){ const q=S.yer[i]; if(!(o.ist&&o.ist[0]===5&&o.ist[1]===q.id)||uz(o,q)>2.6||q.e!==3&&!o.el.includes(null)) continue; S.yer.splice(i,1); if(q.e!==3) elKoy(o,q.e); yay({t:"al",id:q.id,o:o.id,e:q.e}); }
    for(let i=S.tuzak.length-1;i>=0;i--){ const q=S.tuzak[i]; if(uz(o,q)>1.25||o.y>.75||o.pay>0) continue; S.tuzak.splice(i,1); o.kok=KOK_T; yay({t:"tuzakbit",id:q.id,o:o.id}); iz(q.x,q.z); } }
  if(S.ayar.esy&&(S.yerT-=dt)<=0){ S.yerT=38; if(S.yer.length<6+2*S.oy.size){ const q=yerEkle(ayakta().some(o=>o.akil<40)&&!S.yer.some(y=>y.e>5)?(Math.random()<.7?6:7):null); yay({t:"yer",q:[q.id,q.e,q.x,q.z]}); } }
  S.jen.forEach((q,i)=>{ if(q.d===1){ if(!kac&&(q.gur-=dt)<=0){ q.gur=9; iz(q.x,q.z); }       // çalışan jeneratör gürültüsüyle Karabasan'ı çeker; bot Karabasan yanında durarak, oyuncu olan kabloları kopararak bozar
      q.kap=!kac&&uz(a,q)<4.4&&a.kim===null&&a.stun<=0&&a.golge<=0&&S.sure>HAZIRLIK?(q.kap||0)+dt/SABOTAJ_T:0;
      if(q.kap>=1) jenBoz(q,i); return; }
    for(const o of s) if(o.bot&&o.ist&&o.ist[0]===2&&o.ist[1]===i&&uz(o,q)<3.4&&q.d===0&&(o.sT=(o.sT??1.4)-dt)<=0){ o.sT=1.4; jenVurus(i,o,Math.random()<.85); } });
}
// fişeğin uçuşu: hakemde ve her ekranda aynı hesap. Yere ya da duvara değince true döner
function ucur(q,dt){ q.t+=dt; q.v[1]-=20*dt; for(let i=0;i<3;i++) q.p[i]+=q.v[i]*dt; return q.t>3||q.p[1]<.15||blocked(q.p[0],q.p[2],.05,q.p[1]); }
const f2=v=>Math.round(v*100)/100;
function goruntu(){ const a=S.aga; return {t:"s",h:f2(Math.max(0,HAZIRLIK-S.sure)),p:[...S.oy.values()].filter(o=>o.rol==="halk").map(o=>[o.id,f2(o.x),f2(o.y),f2(o.z),f2(o.r),(o.fener?1:0)|(o.kos?2:0)|(o.yara?4:0)|(o.sak>=0?8:0)|((o.jm?2:o.ist?Math.min(7,o.ist[0]):0)<<4)|(o.yav>0?128:0),o.durum,o.kafes,Math.ceil(o.kt),o.el,f2(o.sar),o.sec|0,Math.ceil(o.can??100),Math.ceil(o.akil??100)]),
  a:[f2(a.x),f2(a.y),f2(a.z),f2(a.r),a.mod==="chase"?1:0,f2(a.stun),f2(a.rest),a.hedef??null,f2(a.golge),f2(a.ofke),a.cd.map(f2),f2(a.gece),a.kav,a.isik?1:0],j:S.jen.map(q=>q.d===1?f2(q.kap||0):"a"+q.a),ar:f2(a.ara),n:S.npc.map(n=>[n.id,f2(n.x),f2(n.z),f2(n.r),n.m,n.s]),i:S.items.map(q=>[q.k,f2(q.ac)]),k:S.kafes.map(q=>f2(q.ac))}; }
function evBitir(){
  const l=halktan(), k=l.filter(o=>o.durum===D.KACTI).length; S.faz="lobi";
  yay({t:"son",kazanan:k*2>=l.length&&k>0?"halk":"aga",l:l.map(o=>[o.id,o.ad,o.durum===D.KACTI?1:0]),aga:S.aga.kim!==null?(S.oy.get(S.aga.kim)||{}).ad||null:null,n:S.buldu,top:S.n,s:Math.max(0,Math.round(S.sure))}); botSil(); odaYay();
}
// ---------- Gelen iletiler (kendi oyuncumuzunkiler de buradan geçer) ----------
const sayi=(v,lo,hi)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):0;
function isle(id,m){
  if(!S||!m||typeof m!=="object") return; const o=S.oy.get(id); if(!o) return; o.gor=performance.now();
  if(m.t==="p"){ if(!o.oda||S.faz==="lobi"||o.rol==="halk"&&o.durum!==D.SAG) return;
    o.ist=Array.isArray(m.e)?[m.e[0]|0,m.e[1]|0]:null; o.nt=!!m.n; o.jm=m.c===1; if(o.sak>=0){ o.r=sayi(m.r,-1e4,1e4); o.kos=o.fener=false; return; } if(o.kav>0){ o.ist=null; o.kos=o.fener=false; return; }
    o.x=sayi(m.x,-ARENA_MAX,ARENA_MAX); o.y=sayi(m.y,0,30); o.z=sayi(m.z,-ARENA_MAX,ARENA_MAX); o.r=sayi(m.r,-1e4,1e4); o.kos=!!m.k; o.fener=!!m.f; }
  else if(m.t==="silkin"){ const a=S.aga; if(a&&a.kim===id&&a.stun>.15) a.stun=Math.max(.1,a.stun-SILKIN); }
  else if(m.t==="vur"){ if(S.aga&&S.aga.kim===id&&S.faz!=="lobi"){ if(Number.isFinite(m.r)){ o.r=S.aga.r=m.r; } vurusBasla(); } }
  else if(m.t==="dinle"){ if(S.aga&&S.aga.kim===id&&S.faz!=="lobi"&&!(S.dinT>S.t)){ S.dinT=S.t+11; yay({t:"dinle"}); } }
  else if(m.t==="gec"){ o.gec=true; if(S.faz==="oyun"&&S.sure<0&&[...S.oy.values()].every(p=>p.gec||!p.oda||p.bot)) S.sure=0; }
  else if(m.t==="guc"){ if(S.aga&&S.aga.kim===id&&S.faz!=="lobi"){ if(Number.isFinite(m.r)) o.r=S.aga.r=m.r; guc(m.k|0); } }
  else if(m.t==="cirpin"){ const a=S.aga; if(o.kav>0){ if(++o.kavN>=KAV_N) silk(o); else yay({t:"cirp",o:id,n:o.kavN,a:a.kavN}); } else if(a&&a.kim===id&&a.kav!==null){ const v=S.oy.get(a.kav); if(!v||!(v.kav>0)) return; if(++a.kavN>=KAV_N){ v.y=0; yakala(v); } else yay({t:"cirp",o:v.id,n:v.kavN,a:a.kavN}); } }       // kim önce doldurursa
  else if(m.t==="kullan"){ const s=o.sec|0; if(o.rol!=="halk"||o.durum!==D.SAG||!o.el||o.el[s]==null||o.sak>=0||o.kav>0||S.faz==="lobi") return; const e=o.el[s]; if(e===2&&!o.yara&&o.can>=100) return yolla(id,{t:"gerekmez"}); if(e>5&&o.akil>=100) return yolla(id,{t:"gerekmez",a:1}); o.el[s]=null;
    if(e===0){ const p=[0,1,2].map(i=>sayi(m.p&&m.p[i],-ARENA_MAX,ARENA_MAX)), v=[0,1,2].map(i=>sayi(m.v&&m.v[i],-60,60)); S.ucan.push({p:[...p],v:[...v],t:0}); yay({t:"fisek",o:id,p,v}); }
    else if(e===1){ S.tuz.push({x:o.x,z:o.z,t:10}); yay({t:"tuz",x:f2(o.x),z:f2(o.z)}); } else if(e===4) yolla(id,{t:"ilac",s:ILAC_T}); else if(e===5) yolla(id,{t:"icecek",s:ICECEK_T}); else if(e>5){ const once=o.akil; o.akil=Math.min(100,o.akil+AKIL_ICECEK[e]); if(!o.yara) o.can=Math.min(100,o.can+(o.akil-once)*.25); yolla(id,{t:"akilic",e}); } else { o.yara=o.sar=0; o.can=100; yay({t:"iyi",o:id,ben:1}); } }
  else if(m.t==="kork"){ if(o.rol==="halk"&&o.durum===D.SAG&&S.faz==="oyun"&&S.t-o.korkA>12){ o.korkA=S.t; akilAl(o,AKIL_KORK); } }       // ani yüz oyuncunun ekranında çıkar, aklı hakem düşürür
  else if(m.t==="kriz"){ if(o.rol==="halk"&&o.durum===D.SAG&&S.faz==="oyun"&&o.akil<25&&S.t-o.krizA>18){ o.krizA=S.t; if(o.sak<0) iz(o.x,o.z); yay({t:"kriz",o:id,x:f2(o.x),z:f2(o.z)}); } }       // çığlığı Karabasan duyar
  else if(m.t==="esyaBirak"){ const s=Number.isInteger(m.i)&&m.i>=0&&m.i<EL_N?m.i:o.sec|0; if(o.rol!=="halk"||o.durum!==D.SAG||S.faz==="lobi"||!o.el||o.el[s]==null||o.sak>=0||o.kav>0) return;
    let x=o.x-Math.sin(o.r)*1.3, z=o.z-Math.cos(o.r)*1.3; if(blocked(x,z,.4)||!clearLine(o.x,o.z,x,z,.2,1)){ x=o.x; z=o.z; } const q={id:S.no++,e:o.el[s],x:f2(x),z:f2(z)}; o.el[s]=null; S.yer.push(q); yay({t:"yer",q:[q.id,q.e,q.x,q.z],o:id}); }       // arkadaşına vermek ya da yer açmak için
  else if(m.t==="cevir"){ if(!o.el) return; if(Number.isInteger(m.i)&&m.i>=0&&m.i<EL_N) o.sec=m.i; else for(let k=1;k<=EL_N;k++){ const j=((o.sec|0)+k)%EL_N; if(o.el[j]!=null){ o.sec=j; break; } } }       // 1, 2, 3 yuvayı seçer; Q sıradaki dolu yuvaya geçer
  else if(m.t==="kablo"){ const a=S.aga, i=m.i|0, q=S.jen[i]; if(!q||q.d!==1||!a||a.kim!==id||S.faz!=="oyun"||uz(a,q)>4.8||a.stun>0||a.golge>0||S.sure<HAZIRLIK||(q.kT||0)>S.t) return; q.kT=S.t+.3; if(m.ok) q.kop=(q.kop||0)+1; else a.rest=Math.max(a.rest,.6); iz(q.x,q.z); yay({t:"kablo",i,n:q.kop||0,ok:m.ok?1:0}); if(q.kop>=KABLO_N) jenBoz(q,i); }
  else if(m.t==="jenVur"){ const q=S.jen[m.i|0]; if(!q||S.faz==="lobi"||o.rol!=="halk"||o.durum!==D.SAG||o.sak>=0||o.kav>0||uz(o,q)>4.5) return; jenVurus(m.i|0,o,!!m.ok); }
  else if(m.t==="sak"){ if(o.rol!=="halk"||o.durum!==D.SAG||S.faz!=="oyun"||!S.ayar.sak) return; if(o.sak>=0) return sakBirak(o); const i=m.i|0, q=SEHIR.sakla[i]; if(!q||o.kok>0||uz(o,q)>4||halktan().some(p=>p.sak===i)) return;
    const gor=S.aga.kim===null&&agaGorur(o); o.gx=o.x; o.gz=o.z; o.sak=i; o.x=q.x; o.z=q.z; o.y=0; o.kos=o.fener=o.nt=false; o.duy=0; o.ifsa=gor?6:0; yay({t:"sak",o:id,i}); }       // girerken görülen saklanmış sayılmaz
  else if(m.t==="ayar"){ if(id===ben&&S.faz==="lobi"){ S.ayar=opt.ayar=ayarTemiz({...S.ayar,[m.k]:m.v}); saveOpt(); odaYay(); } }
  else if(m.t==="kar"){ const k=m.k|0; if(S.faz==="lobi"&&k>=0&&k<KARAKTER.length&&![...S.oy.values()].some(p=>p!==o&&p.kar===k)){ o.kar=k; odaYay(); } }
  else if(m.t==="ad"){ o.ad=temizAd(m.ad); odaYay(); }
}
function fisekVurdu(){ const a=S.aga; if(a.stunCd>0||a.golge>0) return; a.stun=3.4; a.stunCd=9; a.vur=a.ofke=0; if(a.kim===null) agaUzaklas(); yay({t:"sersem"}); }
const temizAd=a=>String(a||"").replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,"").trim().slice(0,14)||"Misafir";
function odaYay(){ if(S) yay({t:"oda",l:[...S.oy.values()].map(o=>[o.id,o.ad,o.kar]),aga:S.agaSec,ev:ben,faz:S.faz,ay:S.ayar}); }
function oyuncuEkle(id,ad){ const dolu=new Set([...S.oy.values()].map(o=>o.kar)); let k=KARAKTER.findIndex((_,i)=>!dolu.has(i)); S.oy.set(id,{id,ad:temizAd(ad),kar:k<0?0:k,rol:"yok",durum:D.GITTI,x:0,y:0,z:0,r:0,kafes:-1,kt:0,el:[],sak:-1,oda:false,gor:performance.now()}); odaYay(); }
function oyuncuCikar(id){
  if(!S) return; const o=S.oy.get(id); if(!o) return; S.oy.delete(id); if(S.agaSec===id) S.agaSec="sira";
  if(S.faz!=="lobi"&&S.aga&&S.aga.kim===id){ S.aga.kim=null; agaUzaklas(); yay({t:"agabot"}); }
  yay({t:"cikti",o:id,ad:o.ad}); odaYay();
}
let kontrolT=0;
function kontrol(){ const n=performance.now(); if(n<kontrolT) return; kontrolT=n+2000; for(const o of [...S.oy.values()]) if(o.id!==ben&&n-o.gor>20000) baglantiKes(o.id); }
