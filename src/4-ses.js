// ---------- Ses: dosya yok, her şey Web Audio ile üretilir ----------
const opt=Object.assign({sfx:.8,mus:.4,aid:1,sens:1},(()=>{ try{ return JSON.parse(localStorage.getItem("gece-yarisi-ayar"))||{}; }catch(_){ return {}; } })());
const saveOpt=()=>{ try{ localStorage.setItem("gece-yarisi-ayar",JSON.stringify(opt)); }catch(_){} };
const AU={ctx:null,last:{},step:0,next:0};
function audioStart(){                                           // tarayıcılar sesi ancak bir dokunuştan sonra açar
  if(!AU.ctx){ const C=window.AudioContext||window.webkitAudioContext; if(!C) return;
    try{ if(navigator.audioSession) navigator.audioSession.type="playback"; }catch(_){}
    const c=AU.ctx=new C(); AU.out=c.createDynamicsCompressor(); AU.out.threshold.value=-14; AU.out.ratio.value=5; AU.son=c.createGain(); AU.yum=c.createBiquadFilter(); AU.yum.type="highshelf"; AU.yum.frequency.value=3200; AU.yum.gain.value=-7; AU.out.connect(AU.yum); AU.bog=c.createBiquadFilter(); AU.bog.type="lowpass"; AU.bog.frequency.value=20000; AU.bog.Q.value=.5; AU.yum.connect(AU.bog); AU.bog.connect(AU.son); AU.son.connect(c.destination);       // kulağı yoran tizler her sesten kısılır
    AU.sfx=c.createGain(); AU.mus=c.createGain(); AU.sfx.connect(AU.out); AU.mus.connect(AU.out); audioVol();
    const nb=AU.noise=c.createBuffer(1,c.sampleRate,c.sampleRate), nd=nb.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
    AU.tel=new Map(); ornekYukle(c); parcaKur(c); setInterval(music,60); }
  parcaCal();
  if(AU.ctx.state!=="running") AU.ctx.resume().catch(()=>{});
}
// ---------- Gerçek kayıtlar (ses/fx, hepsi CC0 ya da kamu malı: ses/KAYNAK.md) ----------
const ORNEK={kedi:"ses/fx/kedi.m4a",ah:"ses/fx/ah.m4a",patlama:"ses/fx/patlama.m4a",islik:"ses/fx/islik.m4a",kepenk:"ses/fx/kepenk.m4a",kurt:"ses/fx/kurt.m4a",motor:"ses/fx/motor.wav"};
function ornekYukle(c){ AU.b={}; if(location.protocol==="file:") return; for(const [k,u] of Object.entries(ORNEK)) fetch(u).then(r=>r.arrayBuffer()).then(a=>new Promise((ok,no)=>c.decodeAudioData(a,ok,no))).then(b=>{ AU.b[k]=b; }).catch(()=>{}); }
function calB(k,t,v,o=AU.sfx,hiz=1){ const b=AU.b&&AU.b[k]; if(!b) return null; const q=AU.ctx.createBufferSource(), g=AU.ctx.createGain(); q.buffer=b; q.playbackRate.value=hiz*(.96+Math.random()*.08); g.gain.value=v; q.connect(g).connect(o); q.start(t); return q; }
function motorSes(d){ const c=AU.ctx; if(!c||!AU.b||!AU.b.motor) return; if(!AU.mot){ const q=c.createBufferSource(), g=c.createGain(), f=c.createBiquadFilter(); f.type="lowpass"; f.frequency.value=2200; q.buffer=AU.b.motor; q.loop=true; g.gain.value=0; q.connect(f).connect(g).connect(AU.sfx); q.start(); AU.mot={g,f}; }
  const v=state.running&&!state.paused&&d<40?1.1/(1+d*d/60):0; AU.mot.g.gain.setTargetAtTime(v,c.currentTime,.25); AU.mot.f.frequency.setTargetAtTime(600+2400/(1+d/6),c.currentTime,.3); }      // uzaklaştıkça boğuklaşır
function suzulSes(d,x,z){                                         // Karabasan süzülürken: uğuldayan rüzgâr, ıslık gibi inleyen bir ses ve alttan hırıltı. d: uzaklık
  const c=AU.ctx; if(!c) return; let q=AU.suz; if(!q){ if(d>=99) return; const sr=c.sampleRate, b=c.createBuffer(1,sr*5,sr), v=b.getChannelData(0); let s=0; for(let i=0;i<v.length;i++){ s=s*.94+(Math.random()*2-1)*.34; v[i]=s; } for(let i=0;i<sr*.5;i++){ const k=i/(sr*.5); v[i]=v[i]*Math.sqrt(k)+v[v.length-Math.floor(sr*.5)+i]*Math.sqrt(1-k); }
    const n=c.createBufferSource(), g=c.createGain(), pan=c.createStereoPanner?c.createStereoPanner():c.createGain(); n.buffer=b; n.loop=true; n.loopEnd=4.5; g.gain.value=0; const kat=(tip,f,Q,gc,hz,der)=>{ const F=c.createBiquadFilter(), G=c.createGain(), l=c.createOscillator(), lg=c.createGain(); F.type=tip; F.frequency.value=f; F.Q.value=Q; G.gain.value=gc; l.frequency.value=hz; lg.gain.value=der; l.connect(lg).connect(F.frequency); l.start(); n.connect(F).connect(G).connect(g); return F; };
    const f=kat("bandpass",430,1.1,1.1,.31,190); kat("bandpass",820,16,2.2,.53,240); kat("bandpass",1130,22,1.3,.37,-210); kat("lowpass",130,.8,1.1,.23,40);
    for(const f0 of [49,52.4]){ const o=c.createOscillator(), F=c.createBiquadFilter(), G=c.createGain(); o.type="sawtooth"; o.frequency.value=f0; F.type="lowpass"; F.frequency.value=260; G.gain.value=.11; o.connect(F).connect(G).connect(g); o.start(); } g.connect(pan).connect(AU.sfx); n.start(); q=AU.suz={g,pan,f}; }
  const v=d>=60?0:.95/(1+d*d/170), t=c.currentTime; if(q.v!==v){ q.g.gain.setTargetAtTime(v,t,v>(q.v||0)?.12:.28); q.v=v; } if(q.pan.pan&&d<60) q.pan.pan.setTargetAtTime(d>1?Math.max(-.85,Math.min(.85,((x-player.position.x)*Math.cos(camYaw)-(z-player.position.z)*Math.sin(camYaw))/d)):0,t,.08); }
function audioVol(){ if(!AU.ctx) return; AU.sfx.gain.value=opt.sfx*opt.sfx; AU.mus.gain.value=opt.mus*opt.mus*.7; }
for(const ev of ["pointerup","keydown","click","touchend"]) addEventListener(ev,audioStart,{passive:true});
document.addEventListener("visibilitychange",()=>{ if(!AU.ctx) return; if(document.hidden) AU.ctx.suspend(); else AU.ctx.resume().catch(()=>{}); });
function tone(f0,f1,t,dur,type,v,out=AU.sfx,att=.006){ const c=AU.ctx,o=c.createOscillator(),g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur);
  g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(v,t+att); g.gain.exponentialRampToValueAtTime(.0001,t+dur); o.connect(g).connect(out); o.start(t); o.stop(t+dur+.02); }
function hiss(f0,f1,t,dur,type,q,v,out=AU.sfx,att=.004){ const c=AU.ctx,b=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(); b.buffer=AU.noise; b.loop=true; f.type=type; f.Q.value=q; f.frequency.setValueAtTime(f0,t); f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(v,t+att); g.gain.exponentialRampToValueAtTime(.0001,t+dur); b.connect(f).connect(g).connect(out); b.start(t,Math.random()*.9); b.stop(t+dur+.02); }
function saz(semi,t,v,out){                                      // bağlama teli (Karplus-Strong), nota başına bir kez hesaplanır
  const c=AU.ctx; let b=AU.tel.get(semi);
  if(!b){ const sr=c.sampleRate, N=Math.round(sr/(146.83*Math.pow(2,semi/12))), L=Math.floor(sr*1.1); b=c.createBuffer(1,L,sr); const d=b.getChannelData(0); for(let i=0;i<N;i++) d[i]=Math.random()*2-1; for(let i=N;i<L;i++) d[i]=.4975*(d[i-N]+d[i-N+1>=i?i-1:i-N+1]); for(let i=0;i<400;i++) d[L-1-i]*=i/400; AU.tel.set(semi,b); }
  const s=c.createBufferSource(), g=c.createGain(); s.buffer=b; g.gain.value=v; s.connect(g).connect(out); s.start(t);
}
const tek=(t,v,o)=>{ hiss(1500,1100,t,.06,"bandpass",2.5,v,o,.001); tone(420,320,t,.04,"triangle",v*.4,o,.001); };
const dum=(t,v,o)=>{ tone(150,62,t,.28,"sine",v,o,.002); hiss(700,200,t,.04,"lowpass",1,v*.5,o,.001); };
function zurna(list,t,v,o=AU.sfx){ list.forEach(([semi,at,d])=>{ const f=293.66*Math.pow(2,semi/12); tone(f*.97,f,t+at,d,"sawtooth",v*.5,o,.02); tone(f*2,f*2.01,t+at,d,"square",v*.14,o,.02); }); }
const SES={                                                       // t: başlangıç, v: uzaklığa göre kısılmış güç
  at:(t,v)=>{ hiss(900,2600,t,.16,"bandpass",1.4,.5*v); tone(340,190,t,.09,"triangle",.14*v); },
  isabet:(t,v)=>{ hiss(1400,300,t,.12,"lowpass",1,.7*v); tone(210,90,t,.1,"sine",.35*v); },
  ikna:(t,v)=>{ [0,4,7,12].forEach((n,i)=>saz(12+n,t+i*.065,.5*v,AU.sfx)); },
  tokat:(t,v)=>{ hiss(2600,700,t,.09,"bandpass",.8,1*v); },
  bomba:(t,v,o)=>{ calB("patlama",t,1.1*v,o)||(tone(130,34,t,.55,"sine",.9*v),hiss(1800,120,t,.6,"lowpass",.7,.9*v)); },
  jenbas:(t,v,o)=>{ tone(110,34,t,.7,"sine",.9*v,o); hiss(700,90,t,.6,"lowpass",.7,.6*v,o); },
  peynir:(t,v)=>{ SES.bomba(t,v*.7); hiss(5200,3800,t+.1,1.5,"highpass",.5,.12*v,AU.sfx,.1); },
  zipla:(t,v)=>{ tone(180,420,t,.16,"sine",.22*v); }, kon:(t,v)=>{ hiss(500,160,t,.09,"lowpass",1,.45*v); },
  adim:(t,v)=>{ hiss(760,320,t,.055,"lowpass",1,.17*v); },
  tereyagi:(t,v)=>{ hiss(900,160,t,.22,"lowpass",4,.8*v); tone(260,80,t,.2,"square",.14*v); },
  corba:(t,v)=>{ for(let i=0;i<4;i++) tone(260+i*70,420+i*90,t+i*.11,.1,"sine",.3*v); saz(19,t+.46,.5*v,AU.sfx); saz(24,t+.54,.5*v,AU.sfx); },
  uyari:(t,v)=>{ saz(19,t,.5*v,AU.sfx); saz(24,t+.1,.5*v,AU.sfx); }, tehlike:(t,v)=>{ for(const d of [0,.2]) tone(330,247,t+d,.16,"square",.16*v); },
  aga:(t,v)=>{ tone(92,58,t,.8,"sawtooth",.45*v,AU.sfx,.06); tone(97,52,t,.8,"square",.16*v,AU.sfx,.06); },
  agavur:(t,v)=>{ hiss(3800,600,t,.18,"bandpass",1,.8*v); tone(120,45,t+.05,.35,"sine",.8*v); },
  suzul:(t,v,o)=>{ hiss(180,1500,t,.7,"bandpass",1.1,1*v,o,.18); tone(58,150,t,.6,"sawtooth",.12*v,o,.2); tone(70,34,t,.5,"sine",.6*v,o,.01); },
  savurma:(t,v,o)=>{ for(let i=0;i<3;i++) hiss(900+i*260,2300-i*300,t+i*.028,.15,"bandpass",1.8,.42*v,o,.03); tone(120,60,t,.18,"sine",.3*v,o); },
  pencevur:(t,v,o)=>{ for(let i=0;i<4;i++) hiss(2100-i*260,480,t+i*.03,.11,"bandpass",1.3,.75*v,o,.002); tone(135,36,t+.02,.34,"sine",1*v,o,.002); hiss(620,160,t+.05,.26,"lowpass",2.5,1*v,o,.004); for(let i=0;i<4;i++) hiss(700,300,t+.16+i*.045,.04,"bandpass",4,.35*v,o,.004); },      // yırtılma, gövdeye oturan darbe, ardından ıslak damlalar
  citirti:(t,v,o)=>{ tone(96,30,t,.7,"sine",1*v,o,.002); for(let i=0;i<13;i++){ const a=t+.12+i*.05+Math.random()*.045, k=(1-i*.055)*v; hiss(1900+Math.random()*900,700,a,.045,"bandpass",1.4,.7*k,o,.001); tone(210+Math.random()*120,80,a,.05,"triangle",.22*k,o,.001); } },
  gerilme:(t,v)=>{ tone(95,175,t,.75,"sawtooth",.05*v,AU.sfx,.1); hiss(300,760,t,.75,"bandpass",9,.5*v,AU.sfx,.12); },
  kopma:(t,v,o)=>{ hiss(2500,420,t,.09,"bandpass",.9,1.1*v,o,.001); tone(320,70,t,.16,"triangle",.5*v,o,.001); for(let i=0;i<6;i++) hiss(2300,1100,t+.07+i*.04+Math.random()*.03,.03,"bandpass",2,.45*v,o,.001); tone(100,97,t+.03,.35,"sawtooth",.13*v,o,.004); },
  ferman:(t,v)=>{ [0,.2,.3,.5].forEach(d=>dum(t+d,.8*v,AU.sfx)); zurna([[0,.1,.2],[1,.3,.14],[4,.44,.2],[7,.64,.6]],t,.3*v); SES.bomba(t+.1,.5*v); },
  hucum:(t,v)=>{ zurna([[7,0,.14],[7,.16,.14],[12,.32,.55]],t,.34*v); for(let i=0;i<7;i++) dum(t+i*.11,.6*v,AU.sfx); hiss(700,1100,t+.1,1.1,"bandpass",1.2,.4*v,AU.sfx,.25); },
  fetih:(t,v)=>{ zurna([[0,0,.15],[4,.16,.15],[5,.32,.15],[7,.48,.22],[12,.72,.7]],t,.32*v); [0,.32,.48,.72].forEach(d=>dum(t+d,.7*v,AU.sfx)); },
  bolum:(t,v)=>{ [0,.18,.36,.45,.54].forEach(d=>dum(t+d,.7*v,AU.sfx)); [0,4,7,12,16].forEach((n,i)=>saz(n+12,t+i*.09,.5*v,AU.sfx)); },
  yenilgi:(t,v)=>{ zurna([[7,0,.35],[5,.36,.35],[4,.72,.35],[1,1.08,.3],[0,1.4,1]],t,.26*v); },
  agaAdim:(t,v,o)=>{ tone(74,34,t,.26,"sine",1*v,o,.003); hiss(420,120,t,.14,"lowpass",1,.5*v,o); },
  cinla:(t,v,o)=>{ tone(196,195,t,1.6,"sine",.2*v,o,.08); tone(294,293,t,1.2,"sine",.07*v,o,.08); },        // eşyanın alçak uğultusu
  bul:(t,v)=>{ [0,1,6].forEach((n,i)=>saz(12+n,t+i*.13,.45*v,AU.sfx)); tone(62,41,t,1.4,"sine",.5*v,AU.sfx,.1); },
  salincak:(t,v,o)=>{ tone(620,780,t,.32,"triangle",.05*v,o,.1); tone(760,590,t+.5,.4,"triangle",.045*v,o,.12); hiss(1500,1900,t,.3,"bandpass",14,.22*v,o,.1); },
  iskemle:(t,v,o)=>{ hiss(240,360,t,.5,"bandpass",9,.5*v,o,.12); tone(96,120,t+.1,.35,"triangle",.06*v,o,.1); },
  yanma:(t,v,o)=>{ hiss(5200,2600,t,1.1,"bandpass",3,.5*v,o,.04); hiss(900,300,t,.8,"bandpass",5,.45*v,o,.05); tone(210,120,t,.7,"sawtooth",.05*v,o,.05); },
  fare:(t,v,o)=>{ for(let i=0;i<3;i++) tone(2900+i*260,3500,t+i*.09,.06,"sine",.025*v,o,.01); hiss(3000,5200,t,.7,"bandpass",5,.12*v,o,.05); },
  gicirti:(t,v,o)=>{ tone(110,150,t,.9,"triangle",.08*v,o,.2); hiss(420,640,t,.9,"bandpass",10,.5*v,o,.2); },
  ciglik:(t,v)=>{ kukre(t,1.15,.5*v*opt.sfx,.8,{alt:220}); },
  irkil:(t,v)=>{ for(const f of [155,165,233,247]) tone(f,f*.82,t,.75,"triangle",.16*v,AU.sfx,.004); hiss(1200,300,t,.35,"bandpass",.8,.4*v,AU.sfx,.004); tone(105,34,t,.7,"sine",.7*v,AU.sfx,.004); },
  kedi:(t,v,o)=>{ if(calB("kedi",t,1.1*v,o)) return; tone(400,700,t,.28,"triangle",.13*v,o,.03); tone(700,330,t+.27,.55,"triangle",.15*v,o,.02); hiss(1800,1200,t+.75,.35,"bandpass",1.5,.3*v,o,.03); },
  kepenk:(t,v,o)=>{ if(calB("kepenk",t,1.1*v,o,.9)) return; hiss(1500,350,t,.5,"lowpass",2,.95*v,o,.002); tone(95,52,t,.4,"sine",.8*v,o,.002); for(let i=0;i<9;i++) hiss(1100+i*60,800,t+.04+i*.055,.06,"bandpass",7,(.6-i*.055)*v,o,.002); },
  tikirti:(t,v,o)=>{ hiss(950,380,t,.06,"lowpass",2,.6*v,o,.002); tone(150,80,t,.06,"sine",.3*v,o,.002); },
  uyanis:(t,v)=>{ kukre(t,.66,.5*opt.sfx,1.6,{ust:1100}); },
  tutma:(t,v)=>{ calB("ah",t,1.2*v)||kukre(t,1.2,.3*opt.sfx,.35); tone(95,40,t,.3,"sine",.45,AU.sfx,.003); },          // "ahhh"
  kurt:(t,v,o)=>{ const K=AU.kor||korkuKur(AU.ctx); const q=calB("kurt",t,.5*v,o,.92+Math.random()*.1); if(q){ const g=AU.ctx.createGain(); g.gain.value=.5*v; q.connect(g).connect(K.rev); } },
  inilti:(t,v,o)=>{ const K=AU.kor; if(!K) return; const q=AU.ctx.createBufferSource(), g=AU.ctx.createGain(), z=.45+Math.random()*.35; q.buffer=K.kukreme; q.playbackRate.value=z; g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.5*v,t+.25); g.gain.exponentialRampToValueAtTime(.0001,t+1.5); q.connect(g).connect(o||AU.sfx); q.start(t,.3+Math.random()*.4,1.2); },
  kurtulus:(t,v)=>{ const K=AU.kor, r=K?K.rev:AU.sfx; if(K) K.out.gain.setValueAtTime(.8,t); for(const [i,f] of [146.8,220,293.7,370,440,587.3].entries()) tone(f,f,t+i*.09,4.2,"sine",.2,r,.8); for(const f of [293.7,370,440]) tone(f,f*1.002,t,3.2,"triangle",.1,AU.sfx,.6); },
  camscare:(t,v)=>{ const c=AU.ctx, K=AU.kor||korkuKur(c); K.out.gain.cancelScheduledValues(t); K.out.gain.setValueAtTime(0,t); kukre(t,.86,opt.sfx,0,{ust:1300}); },
  korkTam:(t,v)=>{ kukre(t,1.02,.95*opt.sfx,.95,{ust:1900}); tone(95,34,t,.8,"sine",.85*v,AU.sfx,.002); for(const f of [311,330,466,494,698]) tone(f*1.03,f*.93,t,.8,"sawtooth",.07*v,AU.sfx,.002); hiss(1800,300,t,.3,"bandpass",.7,.7*v,AU.sfx,.001); },
  korkAz:(t,v)=>{ kukre(t,1.35,.6*opt.sfx,.6,{alt:200}); tone(110,40,t,.45,"sine",.6*v,AU.sfx,.002); hiss(900,250,t,.2,"lowpass",1,.35*v); },
  mars:(t,v,o)=>{ for(let i=0;i<5;i++){ hiss(520,180,t+i*.1,.09,"lowpass",3,.7*v,o,.003); tone(88+i*7,58,t+i*.1,.1,"sawtooth",.16*v,o,.004); } tone(60,96,t+.5,.5,"triangle",.4*v,o,.05); },
  kivilcim:(t,v,o)=>{ hiss(2600,500,t,.16,"bandpass",.7,1*v,o,.001); tone(130,40,t,.45,"sine",.9*v,o,.002); for(let i=0;i<5;i++) hiss(2400,1200,t+.12+i*.05+Math.random()*.04,.03,"bandpass",2,.4*v,o,.001); },
  yudum:(t,v)=>{ for(let i=0;i<3;i++){ tone(210+i*30,120,t+i*.26,.13,"sine",.35*v,AU.sfx,.02); hiss(500,260,t+i*.26,.1,"lowpass",3,.3*v); } saz(12,t+.85,.35*v,AU.sfx); saz(19,t+1,.35*v,AU.sfx); },
  gulus:(t,v,o)=>{ let a=t; for(let i=0;i<7;i++){ const f=720-i*38+Math.random()*50; tone(f,f*.72,a,.12,"triangle",.2*v*(1-i*.08),o,.012); hiss(1500,1000,a,.09,"bandpass",3,.22*v,o,.01); a+=.13+i*.012; } },
  tebesir:(t,v)=>{ hiss(1500,2300,t,.1,"bandpass",3,.16*v,AU.sfx,.02); },
  agit:(t,v)=>{ const K=AU.kor, o=AU.sfx, r=K?K.rev:o; if(K) K.out.gain.setValueAtTime(.7,t);
    for(const [i,f] of [98,92.5,87.3,77.8].entries()) for(const k of [1,1.4983,2.1189,3]) tone(f*k,f*k*.985,t+i*1.9,2.5,"sawtooth",.11/Math.sqrt(k),K?K.lp:o,.35);
    for(let i=0;i<4;i++) tone(82,36,t+i*1.9,1.1,"sine",.6,o,.004); [12,11,8,7,4,1,1].forEach((n,i)=>{ const f=587*Math.pow(2,n/12)*(1-i*.006), at=t+1+i*.62+i*i*.05; tone(f,f*.98,at,1.8,"sine",.26,r,.003); tone(f,f*.98,at,1,"sine",.09,o,.003); }); },
  kalp:(t,v)=>{ tone(62,40,t,.16,"sine",.8*v); tone(54,36,t+.19,.18,"sine",.55*v); },
  havai:(t,v,o)=>{ if(calB("islik",t,.8*v,o)) return; tone(300,700,t,.3,"sine",.06*v); hiss(1600,400,t+.3,.7,"bandpass",.6,.35*v); },
  dolum:(t,v)=>{ tone(180+Math.random()*120,420+Math.random()*160,t,.09,"sine",.12*v); }, tik:(t,v)=>{ tek(t,.35*v,AU.sfx); },
};
const SES_ARA={kurt:20,adim:.1,ikna:.12,isabet:.04,dolum:.11,havai:.3,tereyagi:.1,bomba:.08};
function ses(k,x,z){                                             // x,z verilirse uzaktaki ses kısılır
  if(!AU.ctx||AU.ctx.state!=="running"||!opt.sfx) return; const t=AU.ctx.currentTime; if(t<(AU.last[k]||0)) return; AU.last[k]=t+(SES_ARA[k]||.06);
  const d=x===undefined?0:Math.hypot(x-player.position.x,z-player.position.z), v=k==="kurt"?1:1/(1+d*d/260); if(v<=.04) return; let o=AU.sfx;
  if(state.korku&&d>1&&AU.ctx.createStereoPanner){ o=AU.ctx.createStereoPanner(); o.pan.value=Math.max(-.9,Math.min(.9,((x-player.position.x)*Math.cos(camYaw)-(z-player.position.z)*Math.sin(camYaw))/d)); o.connect(AU.sfx); }      // kulaklıkla yönü duyulur
  if(SES[k]) SES[k](t+.004,v,o);
}
// ---------- Gece Yarısı müziği: gerilim (0-1) arttıkça katman eklenir, kovalamacada davul ve yaylılar girer ----------
// Canavar kükremesi: titrek ses telleri + boğaz rezonansları + bozulma; dosya değil, bir kez hesaplanır
function canavar(c){
  const sr=c.sampleRate, L=Math.floor(sr*2.62), d=new Float32Array(L), PI2=Math.PI*2;
  for(const [f,g,F,ek] of [[62,1,[360,780,1900],0],[93,.95,[520,980,2200],.02],[141,.85,[680,1080,2400],.05],[228,.75,[820,1240,2600],.03],[305,.5,[900,1350,2700],.09]]){
    let ph=Math.random(), amp=1, alt=1, gez=0; const y=[0,0,0,0,0,0], K=F.map((q,i)=>{ const r=Math.exp(-Math.PI*(90+i*70)/sr); return [2*r*Math.cos(PI2*q/sr),-r*r,(1-r)*2.2/(1+i*.55)]; });
    for(let i=0;i<L;i++){ const t=i/sr; gez=gez*.9996+(Math.random()-.5)*.0018; const e=Math.min(1,Math.max(0,t-ek)/.006);
      const p=f*(1+.42*Math.exp(-t*5))*(1.06-.13*t)*(1+gez+.045*Math.sin(PI2*(5.1+g)*t)+.1*Math.max(0,Math.sin(PI2*.62*t+g*3)));
      ph+=p/sr; if(ph>=1){ ph-=1; alt=-alt; amp=(.78+Math.random()*.22)*(alt>0?1:.7); }                          // düzensiz teller: hırıltı
      const src=(Math.exp(-ph*6)-.166)*amp+(Math.random()-.5)*(ph<.45?.2:.06); let o=0;
      for(let k=0;k<3;k++){ const n=K[k][2]*src*9+K[k][0]*y[k*2]+K[k][1]*y[k*2+1]; y[k*2+1]=y[k*2]; y[k*2]=n; o+=n; }
      d[i]+=Math.tanh(o*1.15)*g*e; } }
  let tepe=0, lp=0, bf=0, cat=0; for(let i=0;i<L;i++) tepe=Math.max(tepe,Math.abs(d[i]));
  const vur=[[0,1.5],[.78,.8],[1.22,.85],[1.58,.9],[1.86,1],[2.08,1]];
  for(let i=0;i<L;i++){ const t=i/sr, kaba=.74+.26*Math.sin(PI2*(34+9*Math.sin(t*2.6))*t); let x=d[i]/tepe*1.75*kaba;             // 30-40 Hz pürüz: insanı en çok ürküten titreşim
    for(const [z,w] of vur) if(t>=z&&t<z+.9){ const q=t-z; x+=Math.sin(PI2*(34*q+9*(1-Math.exp(-q*9))))*Math.exp(-q*4.5)*1.5*w; }
    cat+=((Math.random()*2-1)-cat)*.32; x+=cat*3*Math.exp(-t*16)+cat*.1; lp+=(x-lp)*.36; d[i]=Math.tanh(lp*1.35)*Math.min(1,(L-i)/(sr*.012)); }
  const b=c.createBuffer(1,L,sr); b.copyToChannel(d,0); return b;
}
function kukre(t,hiz,g,sure,s={}){ const c=AU.ctx, K=AU.kor||korkuKur(c), q=c.createBufferSource(), v=c.createGain(); q.buffer=K.kukreme; q.playbackRate.value=hiz; v.gain.setValueAtTime(g,t); if(sure) v.gain.setTargetAtTime(.0001,t+sure*.45,sure*.18);
  let n=q; for(const [tip,f] of [["lowpass",s.ust],["highpass",s.alt]]) if(f){ const b=c.createBiquadFilter(); b.type=tip; b.frequency.value=f; b.Q.value=.6; n.connect(b); n=b; }       // ust: tizi kes, alt: bası kes
  n.connect(v); v.connect(AU.son); if(sure) v.connect(K.rev); q.start(t); if(sure) q.stop(t+sure*1.6); }
function korkuKur(c){
  const n=Math.floor(c.sampleRate*3.2), ir=c.createBuffer(2,n,c.sampleRate); for(let k=0;k<2;k++){ const d=ir.getChannelData(k); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6); }
  const K=AU.kor={out:c.createGain(),rev:c.createConvolver(),lp:c.createBiquadFilter(),tel:c.createBiquadFilter(),ugultu:0,tel_t:0,kutu:0,gum:0,kalp:0,nefes:0,adim:0,step:0,kova:false,kukreme:canavar(c)};
  K.out.gain.value=0; K.out.connect(AU.out); K.rev.buffer=ir; const rg=c.createGain(); rg.gain.value=.8; K.rev.connect(rg).connect(K.out);
  K.lp.type="lowpass"; K.lp.frequency.value=300; K.lp.Q.value=3; K.lp.connect(K.out); K.lp.connect(K.rev);
  K.tel.type="bandpass"; K.tel.frequency.value=1500; K.tel.Q.value=.6; const tg=c.createGain(); tg.gain.value=.5; K.tel.connect(tg).connect(K.out); K.tel.connect(K.rev);
  { const q=c.createBufferSource(), f=c.createBiquadFilter(), g=c.createGain(); q.buffer=AU.noise; q.loop=true; f.type="lowpass"; f.frequency.value=300; f.Q.value=.8; g.gain.value=0; q.connect(f).connect(g).connect(K.out); q.start(); K.ruz={f,g}; }
  return K;
}
// ---------- Müzik: giriş, oda, mola ve oyun parçaları (ses/KAYNAK.md) üst üste çalar; durum değiştikçe aralarında yavaşça geçilir ----------
const PARCA={giris:["ses/giris.m4a",.95],oda:["ses/oda.m4a",.9],mola:["ses/mola.m4a",1],sanri:["ses/sanri.m4a",1],delilik:["ses/delilik.m4a",1],kesif2:["ses/kesif2.m4a",1],kesif:["ses/kesif.m4a",1],yakin:["ses/yakin.m4a",1],kova:["ses/kova.m4a",.75]};
function parcaKur(c){ AU.muz=c.createGain(); AU.muz.gain.value=0; AU.muz.connect(AU.out); AU.p={}; for(const [k,[u]] of Object.entries(PARCA)){ const a=new Audio(u); a.loop=true; a.preload="auto"; a.setAttribute("playsinline",""); const g=c.createGain(); g.gain.value=0; try{ c.createMediaElementSource(a).connect(g); }catch(_){} g.connect(AU.muz); AU.p[k]={a,g,h:0}; } }
function parcaCal(){ if(AU.p&&!document.hidden) for(const q of Object.values(AU.p)) if(q.a.paused) q.a.play().catch(()=>{}); }       // ilk dokunuşta üçü de başlar (telefon başka türlü izin vermez), sesleri sıfırdan açılır
document.addEventListener("visibilitychange",()=>{ if(!AU.p) return; for(const q of Object.values(AU.p)) document.hidden?q.a.pause():q.a.play().catch(()=>{}); });
function korkuMuzik(c){
  const K=AU.kor||korkuKur(c), t=c.currentTime, oyun=state.running&&!state.paused&&state.yakala<=0, cin=typeof cine!=="undefined"&&cine.on;
  K.out.gain.setTargetAtTime(oyun?Math.min(1.1,opt.sfx*opt.sfx*2.2):0,t,oyun?.5:.12);
  const gp=golem.g.position, pp=player.position, d=foe()?Math.hypot(gp.x-pp.x,gp.z-pp.z):99, kova=oyun&&!cin&&(foe()&&golem.mode==="chase"&&golem.stun<=0||state.kacis), yakin=oyun&&!cin&&!kova&&(d<30||rol==="aga"&&golem.ofke>0);
  if(state.running&&!AU.gece) AU.gez=Math.random()<.5?"kesif":"kesif2"; AU.gece=state.running;          // her gece gezme müziği iki parçadan biri
  const ak=oyun&&!cin&&rol!=="aga"&&benDurum===D.SAG?state.akil:100, sn=Math.min(1,Math.max(0,(52-ak)/14)), dl=Math.min(1,Math.max(0,(27-ak)/14)); { const q=AU.p.sanri.a; q.preservesPitch=q.webkitPreservesPitch=false; const pr=1-.05*dl-.03*sn*Math.sin(t*.7)-.05*dl*Math.sin(t*.31); if(Math.abs(q.playbackRate-pr)>.006) q.playbackRate=pr; }       // akıl azaldıkça gezme müziği yerini akordu bozuk piyanoya, sonra deliliğe bırakır
  const gz=state.paused?0:(kova?.25:yakin?.45:state.yakala>0?0:1)*(1-.85*sn), odada=!el("oda").hidden, h={giris:state.running||odada?0:1,oda:!state.running&&odada?1:0,mola:state.running&&state.paused?1:0,kesif:AU.gez!=="kesif2"&&state.running?gz:0,kesif2:AU.gez==="kesif2"&&state.running?gz:0,sanri:sn*(kova?.15:yakin?.6:1),delilik:dl*(kova?.45:1),yakin:yakin?Math.min(1,.45+(1-d/30)*.7):kova?.2:0,kova:kova?(state.kacis?1.1:1):0}, hiz={sanri:2.2,delilik:1.6,giris:1.2,oda:1.2,mola:.5,kesif2:2.5,kesif:2.5,yakin:1.4,kova:kova?.35:2.2};
  AU.muz.gain.setTargetAtTime(state.paused?opt.mus*opt.mus*1.8:opt.mus*opt.mus*(state.running?3:1.6),t,.4);
  for(const [k,q] of Object.entries(AU.p)){ const v=h[k]*PARCA[k][1]; if(Math.abs(v-q.h)>.01){ q.h=v; q.g.gain.setTargetAtTime(v,t,hiz[k]); } if(v>0&&q.a.paused&&!document.hidden) q.a.play().catch(()=>{}); }
  const es=t<(K.ruzT||0)?Math.sin(Math.PI*(t-K.ruzB)/(K.ruzT-K.ruzB)):0, ruz=oyun&&!cin?.34*es*(kova?.4:1):0; K.ruz.g.gain.setTargetAtTime(ruz,t,.6); K.ruz.f.frequency.setTargetAtTime(240+260*es,t,.8);      // rüzgâr: arada bir esip geçer
  if(!oyun||cin){ K.adim=0; return; }
  if(t>(K.ruzS||(K.ruzS=t+30+Math.random()*30))){ K.ruzS=t+45+Math.random()*45; K.ruzB=t; K.ruzT=t+5+Math.random()*3; }       // 45-90 saniyede bir, 5-8 saniyelik esinti
  if(!kova&&opt.sfx&&t>(K.kurt||(K.kurt=t+35+Math.random()*30))){ K.kurt=t+60+Math.random()*70; const a=Math.random()*6.28; ses("kurt",player.position.x+Math.cos(a)*60,player.position.z+Math.sin(a)*60); }      // uzakta bir kurt
  K.lp.frequency.setTargetAtTime(kova?900:330,t,.6);
  if(d<34&&opt.sfx&&t>K.kalp){ K.kalp=t+.42+d*.028; SES.kalp(t,.25+.75*(1-d/34)); }
  if(state.kacis&&opt.sfx){ const g=state.gerilim||.5; if(K.adim<t) K.adim=t+.03; const hz=Math.max(.2,.3-Math.min(.06,(state.kacT||0)*.0025)-g*.04);        // kaçışta parçanın altında kalp gibi davul
    while(K.adim<t+.2){ const u=K.adim, i=K.step++%8, w=[1,0,.6,0,.9,0,.5,0][i]; if(w) tone(80,34,u,.4,"sine",.7*w,K.out,.002); K.adim+=hz; } }
}
function music(){ const c=AU.ctx; if(c.state==="running") korkuMuzik(c); }
