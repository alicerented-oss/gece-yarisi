// ---------- Ağ: sunucu yok. Tarayıcılar WebRTC ile doğrudan odayı kurana bağlanır; PeerJS yalnız ilk tanışmayı sağlar ----------
const ODA_ON="gece-yarisi-v1-", HARF="ABCDEFGHJKMNPRSTUVYZ23456789";
const AG={peer:null,ev:false,kod:"",conn:new Map(),bag:null,no:0};
const yolla=(id,m)=>{ if(id===ben) olay(m); else { const c=AG.conn.get(id); if(c&&c.open) try{ c.send(m); }catch(_){} } };
function yay(m){ for(const c of AG.conn.values()) if(c.open) try{ c.send(m); }catch(_){} olay(m); }       // ev sahibinin kendi ekranı da aynı iletiyle çizilir
const bildir=m=>{ if(AG.ev) isle(ben,m); else if(AG.bag&&AG.bag.open) try{ AG.bag.send(m); }catch(_){} };   // oyuncudan hakeme
function agKapat(){ const p=AG.peer; AG.peer=null; AG.bag=null; AG.conn.clear(); AG.ev=false; AG.kod=""; S=null; ben=null; if(p) p.destroy(); }
function baglantiKes(id){ const c=AG.conn.get(id); AG.conn.delete(id); if(c) try{ c.close(); }catch(_){} oyuncuCikar(id); }
function tekOda(ad){ agKapat(); AG.ev=true; ben="ev"; S=S_yeni(); S.agaSec="bot"; oyuncuEkle(ben,ad); }
function tekBasina(ad){ tekOda(ad); evBasla(); }
const agHata=e=>({"browser-incompatible":"Bu tarayıcı çok oyunculu bağlantıyı desteklemiyor","peer-unavailable":"Bu kodla açık bir oda yok","network":"Eşleştirme sunucusuna ulaşılamadı, internetini kontrol et","server-error":"Eşleştirme sunucusu yanıt vermiyor","socket-error":"Eşleştirme sunucusuna ulaşılamadı","webrtc":"Doğrudan bağlantı kurulamadı, başka bir ağ dene"})[e&&e.type]||"Bağlantı kurulamadı";
function odaKur(ad,hazir,hata,deneme=0){
  if(!window.Peer) return hata("Bağlantı kitaplığı yüklenemedi, sayfayı yenile"); agKapat();
  const kod=Array.from(crypto.getRandomValues(new Uint32Array(5)),n=>HARF[n%HARF.length]).join(""), p=AG.peer=new Peer(ODA_ON+kod);
  p.on("open",()=>{ if(AG.peer!==p||AG.ev) return; AG.ev=true; AG.kod=kod; ben="ev"; S=S_yeni(); oyuncuEkle(ben,ad); hazir(kod); });
  p.on("connection",c=>{ let id=null;
    c.on("open",()=>{ if(AG.peer!==p||!S) return c.close(); const v=c.metadata||{}, ret=v.v!==SURUM?"Sürümler farklı, ikiniz de sayfayı yenileyin":S.oy.size>=AZAMI?"Oda dolu":null; if(ret){ c.send({t:"ret",n:ret}); setTimeout(()=>c.close(),600); return; }
      id="o"+(++AG.no); AG.conn.set(id,c); c.send({t:"hos",id,kod}); oyuncuEkle(id,v.ad); if(S.faz!=="lobi") c.send({t:"bekle"}); });
    c.on("data",m=>{ if(id&&AG.conn.get(id)===c) isle(id,m); }); const bit=()=>{ if(id&&AG.conn.get(id)===c) baglantiKes(id); }; c.on("close",bit); c.on("error",bit); });
  p.on("disconnected",()=>{ if(AG.peer===p&&!p.destroyed) setTimeout(()=>{ if(AG.peer===p&&!p.destroyed&&p.disconnected) p.reconnect(); },1500); });      // odaya sonradan gelenler de bulabilsin
  p.on("error",e=>{ if(AG.peer!==p) return; if(e.type==="unavailable-id"&&deneme<4) return odaKur(ad,hazir,hata,deneme+1); if(AG.ev) return; agKapat(); hata(agHata(e)); });
}
function odayaGir(kod,ad,hazir,hata){
  if(!window.Peer) return hata("Bağlantı kitaplığı yüklenemedi, sayfayı yenile"); agKapat();
  const p=AG.peer=new Peer(); let girdi=false; const bitir=t=>{ if(AG.peer!==p) return; clearTimeout(sure); agKapat(); girdi?odaKapandi(t):hata(t); }, sure=setTimeout(()=>bitir("Odaya ulaşılamadı. Ağınız doğrudan bağlantıyı engelliyor olabilir, telefonun internetini dene"),20000);
  p.on("open",()=>{ if(AG.peer!==p||AG.bag) return; const c=AG.bag=p.connect(ODA_ON+kod,{reliable:true,serialization:"json",metadata:{ad,v:SURUM}});
    c.on("data",m=>{ if(AG.peer!==p||!m) return; AG.son=performance.now(); if(m.t==="ret") return bitir(m.n); if(m.t==="hos"){ clearTimeout(sure); girdi=true; ben=m.id; AG.kod=kod; hazir(kod); return; } if(girdi) olay(m); });
    c.on("close",()=>bitir(girdi?"Odayı kuran ayrıldı":"Bağlantı kapandı")); c.on("error",()=>bitir("Bağlantı koptu")); });
  p.on("error",e=>{ if(girdi&&["network","server-error","socket-error","socket-closed"].includes(e.type)) return; bitir(agHata(e)); });     // oyun başladıktan sonra eşleştirme sunucusu gerekmez
}
setInterval(()=>{ if(ben&&!AG.ev) bildir({t:"nabiz"}); if(AG.ev) yay({t:"nabiz"}); if(ben&&!AG.ev&&AG.son&&performance.now()-AG.son>20000&&!document.hidden){ AG.son=0; agKapat(); odaKapandi("Odayı kuranla bağlantı koptu"); } },2000);
addEventListener("pagehide",e=>{ if(!e.persisted&&AG.peer) AG.peer.destroy(); });
// Odayı kuran başka sekmeye geçerse tarayıcı çizimi durdurur; hakemlik arka plandaki saatle sürer ki diğerleri donmasın
const saat=new Worker(URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),50)"],{type:"text/javascript"}))); let saatT=performance.now();
saat.onmessage=()=>{ const n=performance.now(), dt=Math.min(.1,(n-saatT)/1000); saatT=n; if(document.hidden&&AG.ev&&AG.conn.size) simule(dt); };
