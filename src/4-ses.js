// ---------- Ses: dosya yok, her şey Web Audio ile üretilir ----------
const opt=Object.assign({sfx:.8,mus:.4,aid:1,sens:1},(()=>{ try{ return JSON.parse(localStorage.getItem("gece-yarisi-ayar"))||{}; }catch(_){ return {}; } })());
const saveOpt=()=>{ try{ localStorage.setItem("gece-yarisi-ayar",JSON.stringify(opt)); }catch(_){} };
const AU={ctx:null,last:{},step:0,next:0};
function audioStart(){                                           // tarayıcılar sesi ancak bir dokunuştan sonra açar
  if(!AU.ctx){ const C=window.AudioContext||window.webkitAudioContext; if(!C) return;
    try{ if(navigator.audioSession) navigator.audioSession.type="playback"; }catch(_){}
    const c=AU.ctx=new C(); AU.out=c.createDynamicsCompressor(); AU.out.threshold.value=-14; AU.out.ratio.value=5; AU.son=c.createGain(); AU.out.connect(AU.son); AU.son.connect(c.destination);
    AU.sfx=c.createGain(); AU.mus=c.createGain(); AU.sfx.connect(AU.out); AU.mus.connect(AU.out); audioVol();
    const nb=AU.noise=c.createBuffer(1,c.sampleRate,c.sampleRate), nd=nb.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
    AU.tel=new Map(); setInterval(music,60); }
  if(AU.ctx.state!=="running") AU.ctx.resume().catch(()=>{});
}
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
const dum=(t,v,o)=>{ tone(150,62,t,.28,"sine",v,o,.002); hiss(700,200,t,.04,"lowpass",1,v*.5,o,.001); }, tek=(t,v,o)=>{ hiss(3200,2400,t,.06,"bandpass",2.5,v,o,.001); tone(620,480,t,.04,"triangle",v*.4,o,.001); };
function zurna(list,t,v,o=AU.sfx){ list.forEach(([semi,at,d])=>{ const f=293.66*Math.pow(2,semi/12); tone(f*.97,f,t+at,d,"sawtooth",v*.5,o,.02); tone(f*2,f*2.01,t+at,d,"square",v*.14,o,.02); }); }
const SES={                                                       // t: başlangıç, v: uzaklığa göre kısılmış güç
  at:(t,v)=>{ hiss(900,2600,t,.16,"bandpass",1.4,.5*v); tone(340,190,t,.09,"triangle",.14*v); },
  isabet:(t,v)=>{ hiss(1400,300,t,.12,"lowpass",1,.7*v); tone(210,90,t,.1,"sine",.35*v); },
  ikna:(t,v)=>{ [0,4,7,12].forEach((n,i)=>saz(12+n,t+i*.065,.5*v,AU.sfx)); },
  tokat:(t,v)=>{ hiss(2600,700,t,.09,"bandpass",.8,1*v); },
  bomba:(t,v)=>{ tone(130,34,t,.55,"sine",.9*v); hiss(1800,120,t,.6,"lowpass",.7,.9*v); },
  peynir:(t,v)=>{ SES.bomba(t,v*.7); hiss(5200,3800,t+.1,1.5,"highpass",.5,.12*v,AU.sfx,.1); },
  zipla:(t,v)=>{ tone(180,420,t,.16,"sine",.22*v); }, kon:(t,v)=>{ hiss(500,160,t,.09,"lowpass",1,.45*v); },
  adim:(t,v)=>{ hiss(760,320,t,.055,"lowpass",1,.17*v); },
  tereyagi:(t,v)=>{ hiss(900,160,t,.22,"lowpass",4,.8*v); tone(260,80,t,.2,"square",.14*v); },
  corba:(t,v)=>{ for(let i=0;i<4;i++) tone(260+i*70,420+i*90,t+i*.11,.1,"sine",.3*v); saz(19,t+.46,.5*v,AU.sfx); saz(24,t+.54,.5*v,AU.sfx); },
  uyari:(t,v)=>{ saz(19,t,.5*v,AU.sfx); saz(24,t+.1,.5*v,AU.sfx); }, tehlike:(t,v)=>{ for(const d of [0,.2]) tone(330,247,t+d,.16,"square",.16*v); },
  aga:(t,v)=>{ tone(92,58,t,.8,"sawtooth",.45*v,AU.sfx,.06); tone(97,52,t,.8,"square",.16*v,AU.sfx,.06); },
  agavur:(t,v)=>{ hiss(3800,600,t,.18,"bandpass",1,.8*v); tone(120,45,t+.05,.35,"sine",.8*v); },
  ferman:(t,v)=>{ [0,.2,.3,.5].forEach(d=>dum(t+d,.8*v,AU.sfx)); zurna([[0,.1,.2],[1,.3,.14],[4,.44,.2],[7,.64,.6]],t,.3*v); SES.bomba(t+.1,.5*v); },
  hucum:(t,v)=>{ zurna([[7,0,.14],[7,.16,.14],[12,.32,.55]],t,.34*v); for(let i=0;i<7;i++) dum(t+i*.11,.6*v,AU.sfx); hiss(700,1100,t+.1,1.1,"bandpass",1.2,.4*v,AU.sfx,.25); },
  fetih:(t,v)=>{ zurna([[0,0,.15],[4,.16,.15],[5,.32,.15],[7,.48,.22],[12,.72,.7]],t,.32*v); [0,.32,.48,.72].forEach(d=>dum(t+d,.7*v,AU.sfx)); },
  bolum:(t,v)=>{ [0,.18,.36,.45,.54].forEach(d=>dum(t+d,.7*v,AU.sfx)); [0,4,7,12,16].forEach((n,i)=>saz(n+12,t+i*.09,.5*v,AU.sfx)); },
  yenilgi:(t,v)=>{ zurna([[7,0,.35],[5,.36,.35],[4,.72,.35],[1,1.08,.3],[0,1.4,1]],t,.26*v); },
  agaAdim:(t,v,o)=>{ tone(74,34,t,.26,"sine",1*v,o,.003); hiss(420,120,t,.14,"lowpass",1,.5*v,o); hiss(5200,3000,t+.06,.1,"bandpass",9,.06*v,o); },
  cinla:(t,v,o)=>{ tone(1180,1176,t,1.1,"sine",.11*v,o,.004); tone(1870,1860,t,.7,"sine",.05*v,o,.004); },
  bul:(t,v)=>{ [0,1,6].forEach((n,i)=>saz(12+n,t+i*.13,.45*v,AU.sfx)); tone(62,41,t,1.4,"sine",.5*v,AU.sfx,.1); },
  fisilti:(t,v,o)=>{ for(let i=0;i<7;i++) hiss(2200+Math.random()*2600,1800+Math.random()*1500,t+i*.14+Math.random()*.05,.11,"bandpass",5,.34*v,o,.03); },
  gicirti:(t,v,o)=>{ tone(210,330,t,.9,"sawtooth",.05*v,o,.2); hiss(900,1500,t,.9,"bandpass",18,.5*v,o,.2); },
  gerilim:(t,v)=>{ for(const f of [466,494,523,554]) tone(f,f*1.12,t,1.3,"sawtooth",.085*v,AU.sfx,.02); tone(55,38,t,1.2,"sine",.7*v); },
  ciglik:(t,v)=>{ kukre(t,1.3,.45*v*opt.sfx,.8); },
  irkil:(t,v)=>{ for(const f of [622,659,932,988]) tone(f,f*.82,t,.75,"sawtooth",.12*v,AU.sfx,.004); hiss(2600,500,t,.35,"bandpass",.8,.4*v,AU.sfx,.004); tone(105,34,t,.7,"sine",.7*v,AU.sfx,.004); },
  kedi:(t,v,o)=>{ tone(520,980,t,.28,"sawtooth",.13*v,o,.03); tone(980,430,t+.27,.55,"sawtooth",.15*v,o,.02); tone(1960,870,t+.27,.5,"triangle",.1*v,o,.02); hiss(3600,2600,t+.75,.35,"bandpass",1.5,.3*v,o,.03); },
  kepenk:(t,v,o)=>{ hiss(1500,350,t,.5,"lowpass",2,.95*v,o,.002); tone(95,52,t,.4,"sine",.8*v,o,.002); for(let i=0;i<9;i++) hiss(2300+i*130,1500,t+.04+i*.055,.06,"bandpass",7,(.6-i*.055)*v,o,.002); },
  tikirti:(t,v,o)=>{ hiss(950,380,t,.06,"lowpass",2,.6*v,o,.002); tone(150,80,t,.06,"sine",.3*v,o,.002); },
  nefes:(t,v,o)=>{ hiss(600,1300,t,.5,"bandpass",2.5,.5*v,o,.25); hiss(1100,350,t+.55,.8,"bandpass",2.5,.6*v,o,.1); },
  uyanis:(t,v)=>{ kukre(t,.72,.5*opt.sfx,1.6); },
  tutma:(t,v)=>{ kukre(t,1.75,.3*opt.sfx,.35); hiss(900,250,t,.25,"lowpass",1,.5,AU.sfx,.003); tone(95,40,t,.35,"sine",.5,AU.sfx,.003); },
  inilti:(t,v,o)=>{ const K=AU.kor; if(!K) return; const q=AU.ctx.createBufferSource(), g=AU.ctx.createGain(), z=.45+Math.random()*.35; q.buffer=K.kukreme; q.playbackRate.value=z; g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(.5*v,t+.25); g.gain.exponentialRampToValueAtTime(.0001,t+1.5); q.connect(g).connect(o||AU.sfx); q.start(t,.3+Math.random()*.4,1.2); },
  kurtulus:(t,v)=>{ const K=AU.kor, r=K?K.rev:AU.sfx; if(K) K.out.gain.setValueAtTime(.8,t); for(const [i,f] of [146.8,220,293.7,370,440,587.3].entries()) tone(f,f,t+i*.09,4.2,"sine",.2,r,.8); for(const f of [293.7,370,440]) tone(f,f*1.002,t,3.2,"triangle",.1,AU.sfx,.6); },
  camscare:(t,v)=>{ const c=AU.ctx, K=AU.kor||korkuKur(c); K.out.gain.cancelScheduledValues(t); K.out.gain.setValueAtTime(0,t); kukre(t,1,opt.sfx); },
  korkTam:(t,v)=>{ kukre(t,1.12,.7*opt.sfx,.7); tone(95,38,t,.6,"sine",.6*v,AU.sfx,.003); },
  korkAz:(t,v)=>{ kukre(t,1.4,.24*opt.sfx,.35); hiss(900,250,t,.2,"lowpass",1,.35*v); },
  agit:(t,v)=>{ const K=AU.kor, o=AU.sfx, r=K?K.rev:o; if(K) K.out.gain.setValueAtTime(.7,t);
    for(const [i,f] of [98,92.5,87.3,77.8].entries()) for(const k of [1,1.4983,2.1189,3]) tone(f*k,f*k*.985,t+i*1.9,2.5,"sawtooth",.11/Math.sqrt(k),K?K.lp:o,.35);
    for(let i=0;i<4;i++) tone(82,36,t+i*1.9,1.1,"sine",.6,o,.004); [12,11,8,7,4,1,1].forEach((n,i)=>{ const f=587*Math.pow(2,n/12)*(1-i*.006), at=t+1+i*.62+i*i*.05; tone(f,f*.98,at,1.8,"sine",.26,r,.003); tone(f,f*.98,at,1,"sine",.09,o,.003); }); },
  motor:(t,v,o)=>{ tone(58,52,t,.3,"sawtooth",.22*v,o,.02); hiss(240,180,t,.3,"lowpass",1,.4*v,o,.02); },
  kalp:(t,v)=>{ tone(62,40,t,.16,"sine",.8*v); tone(54,36,t+.19,.18,"sine",.55*v); },
  havai:(t,v)=>{ tone(500,1500,t,.3,"sine",.06*v); hiss(3000,500,t+.3,.7,"bandpass",.6,.35*v); },
  dolum:(t,v)=>{ tone(180+Math.random()*120,420+Math.random()*160,t,.09,"sine",.12*v); }, tik:(t,v)=>{ tek(t,.35*v,AU.sfx); },
};
const SES_ARA={adim:.1,ikna:.12,isabet:.04,dolum:.11,havai:.3,tereyagi:.1,bomba:.08};
function ses(k,x,z){                                             // x,z verilirse uzaktaki ses kısılır
  if(!AU.ctx||AU.ctx.state!=="running"||!opt.sfx) return; const t=AU.ctx.currentTime; if(t<(AU.last[k]||0)) return; AU.last[k]=t+(SES_ARA[k]||.06);
  const d=x===undefined?0:Math.hypot(x-player.position.x,z-player.position.z), v=1/(1+d*d/260); if(v<=.04) return; let o=AU.sfx;
  if(state.korku&&d>1&&AU.ctx.createStereoPanner){ o=AU.ctx.createStereoPanner(); o.pan.value=Math.max(-.9,Math.min(.9,((x-player.position.x)*Math.cos(camYaw)-(z-player.position.z)*Math.sin(camYaw))/d)); o.connect(AU.sfx); }      // kulaklıkla yönü duyulur
  SES[k](t+.004,v,o);
}
// ---------- Gece Yarısı müziği: gerilim (0-1) arttıkça katman eklenir, kovalamacada davul ve yaylılar girer ----------
const KUTU=[[0,1,4,5,4,1,0],[7,8,7,5,4,1,-1],[0,4,7,8,7,6,0],[12,11,8,7,4,1,1]];               // bozuk müzik kutusu: hicaz ninni, son notalar yanlış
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
function kukre(t,hiz,g,sure){ const c=AU.ctx, K=AU.kor||korkuKur(c), q=c.createBufferSource(), v=c.createGain(); q.buffer=K.kukreme; q.playbackRate.value=hiz; v.gain.setValueAtTime(g,t); if(sure) v.gain.setTargetAtTime(.0001,t+sure*.45,sure*.18);
  q.connect(v); v.connect(AU.son); if(sure) v.connect(K.rev); q.start(t); if(sure) q.stop(t+sure*1.6); }
function korkuKur(c){
  const n=Math.floor(c.sampleRate*3.2), ir=c.createBuffer(2,n,c.sampleRate); for(let k=0;k<2;k++){ const d=ir.getChannelData(k); for(let i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6); }
  const K=AU.kor={out:c.createGain(),rev:c.createConvolver(),lp:c.createBiquadFilter(),tel:c.createBiquadFilter(),ugultu:0,tel_t:0,kutu:0,gum:0,kalp:0,nefes:0,adim:0,step:0,kova:false,kukreme:canavar(c)};
  K.out.gain.value=0; K.out.connect(AU.out); K.rev.buffer=ir; const rg=c.createGain(); rg.gain.value=.8; K.rev.connect(rg).connect(K.out);
  K.lp.type="lowpass"; K.lp.frequency.value=300; K.lp.Q.value=3; K.lp.connect(K.out); K.lp.connect(K.rev);
  K.tel.type="bandpass"; K.tel.frequency.value=1500; K.tel.Q.value=.6; const tg=c.createGain(); tg.gain.value=.5; K.tel.connect(tg).connect(K.out); K.tel.connect(K.rev); return K;
}
function yayli(K,t,kok,dur,v,kay,att){ for(const s of [0,1,2.1,5.9,7]) tone(kok*Math.pow(2,s/12),kok*Math.pow(2,(s+kay)/12),t+Math.random()*.06,dur,"sawtooth",v,K.tel,att); }     // sıkışık yaylı öbeği
function korkuMuzik(c){
  const K=AU.kor||korkuKur(c), t=c.currentTime, acik=state.korku&&state.running&&!state.paused&&state.yakala<=0;
  if(acik||state.paused||!state.korku) K.out.gain.setTargetAtTime(acik?Math.min(1.1,opt.mus*opt.mus*2.6):0,t,acik?.5:.12); if(!acik){ K.adim=0; K.kova=false; return; }
  const gp=golem.g.position, pp=player.position, d=foe()?Math.hypot(gp.x-pp.x,gp.z-pp.z):99, kova=foe()&&golem.mode==="chase"&&golem.stun<=0, ger=Math.min(1,.2+(state.buldu||0)*.1+(state.kacis?.2:0)+Math.max(0,1-d/38)*.45);
  K.lp.frequency.setTargetAtTime(kova?1500:330+ger*420,t,.6);
  if(d<34&&opt.sfx&&t>K.kalp){ K.kalp=t+.42+d*.028; SES.kalp(t,.25+.75*(1-d/34)); }
  if(d<15&&opt.sfx&&!kova&&t>K.nefes){ K.nefes=t+2.6; hiss(500,900,t,.9,"bandpass",2.5,.4*(1-d/17),AU.sfx,.5); hiss(800,320,t+1.1,1.1,"bandpass",2.5,.5*(1-d/17),AU.sfx,.2); }      // ensende nefes
  if(!opt.mus) return;
  if(t>K.ugultu){ K.ugultu=t+4; const r=[55,51.9,58.3,55][Math.floor(Math.random()*4)]; tone(r,r*.985,t,7,"sawtooth",.13,K.lp,2.4); tone(r*1.0595,r*1.07,t,7,"sawtooth",.1*ger+.04,K.lp,3); tone(r*5.66,r*5.6,t,6.5,"triangle",.13,K.lp,2.8); tone(r*6,r*6.1,t,6.5,"triangle",.09,K.lp,3.2); hiss(180,420+ger*500,t,6.5,"bandpass",3,.28,K.rev,3); }
  if(!kova&&t>K.tel_t){ K.tel_t=t+8+Math.random()*7-ger*4; const kok=[277,311,370,466][Math.floor(Math.random()*4)]; yayli(K,t,kok*(ger>.6?2:1),5.5,.1+ger*.11,.6+ger*1.6,3.4); }      // yavaşça yükselen öbek
  if(!kova&&t>(K.kutu||(K.kutu=t+7))){ K.kutu=t+17+Math.random()*12; const e=KUTU[Math.floor(Math.random()*KUTU.length)], b=587*(Math.random()<.5?1:.944); let at=t;
    e.forEach((n,i)=>{ const f=b*Math.pow(2,n/12)*(1+(Math.random()-.5)*.016); tone(f,f*.996,at,1.5,"sine",.3,K.rev,.003); tone(f*2.76,f*2.74,at,.5,"sine",.045,K.rev,.002); tone(f,f*.996,at,1,"sine",.12,K.out,.003); at+=.34+i*i*.02; }); }
  if(!kova&&t>(K.gum||(K.gum=t+4))){ K.gum=t+11+Math.random()*11; tone(88,31,t,1.9,"sine",.7,K.out,.004); hiss(320,60,t,1.6,"lowpass",1,.7,K.rev,.004); }                           // uzakta bir şey devrildi
  if(state.kacis){                                                // sürekli hızlanan davul, alttan tırmanan yaylı, uzak uğultu
    const g=state.gerilim||.5; K.lp.frequency.setTargetAtTime(420+g*700,t,.4); if(K.adim<t) K.adim=t+.03; const hiz=Math.max(.135,.235-Math.min(.06,(state.kacT||0)*.0025)-g*.045);
    while(K.adim<t+.2){ const u=K.adim, i=K.step++%16, w=[1,0,0,.6,0,0,.85,0,1,0,.55,0,.8,.5,.7,.9][i]; if(w){ tone(98,36,u,.42,"sine",.95*w,K.out,.002); hiss(420,90,u,.16,"lowpass",1,.8*w,K.out,.002); hiss(300,120,u,.3,"lowpass",1,.35*w,K.rev,.002); } K.adim+=hiz; }
    if(t>(K.tirman||0)){ K.tirman=t+3.1; const r=55*Math.pow(2,((K.kat=(K.kat||0)+1)%7)/12); for(const k of [1,1.0595,1.4983,2,2.1189,3]) tone(r*k,r*k*1.19,t,3.6,"sawtooth",.15/Math.sqrt(k),K.lp,1.6); yayli(K,t,r*4,3.4,.05+g*.06,3,2.4); }
    return; }
  K.kat=0;
  if(kova!==K.kova){ K.kova=kova; K.step=0; K.adim=t+.05; if(kova) yayli(K,t,622,1.6,.34,-3,.01); else { hiss(3000,200,t,2.4,"bandpass",1,.4,K.rev,.02); K.tel_t=t+5; K.kutu=t+9; } }
  if(kova){ if(K.adim<t) K.adim=t+.03; const hiz=.142-Math.min(.03,(state.buldu||0)*.006), r=73.4;
    while(K.adim<t+.2){ const u=K.adim, i=K.step++%32, vur=i%8===0||i%8===3||i%8===6, f=r*[1,1,1.0595,1,1,1.189,1.0595,1][i%8]*(i>=16?1.0595:1); tone(f*2,f*1.98,u,.13,"sawtooth",vur?.42:.24,K.lp,.004); tone(f*4,f*3.97,u,.12,"sawtooth",vur?.5:.3,K.lp,.004);
      if(vur){ tone(120,42,u,.24,"sine",.75,K.out,.002); hiss(500,120,u,.1,"lowpass",1,.45,K.out,.002); } if(i%16===12) hiss(5200,2500,u,.12,"bandpass",2,.3,K.rev,.002);
      if(i===0||i===22) yayli(K,u,i?740:698,.6,.26,i?1:-1,.008); K.adim+=hiz; } }
}
function music(){ const c=AU.ctx; if(c.state==="running") korkuMuzik(c); }
