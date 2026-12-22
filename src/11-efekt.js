// ---------- Efektler: kıvılcım, duman, pençe savruluşu, kan, fişek patlaması ----------
const KIV_N=420, kiv={l:[],m:new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}),KIV_N)}, _ko=new THREE.Object3D(), _kr=new THREE.Color();
kiv.m.setColorAt(0,_kr); kiv.m.frustumCulled=false; kiv.m.castShadow=false; kiv.m.visible=false; scene.add(kiv.m);
function kivilcim(x,y,z,n,hiz,renk,omur=.7,yon=null){            // çizgi çizgi saçılan kor; yavaşladıkça kısalır, kızarıp söner
  for(let i=0;i<n&&kiv.l.length<KIV_N;i++){ const a=Math.random()*Math.PI*2, u=Math.random()*2-1, s=Math.sqrt(1-u*u), h=hiz*(.35+Math.random()*.65); kiv.l.push({x,y,z,vx:Math.cos(a)*s*h+(yon?yon[0]:0),vy:u*h*.8+hiz*.25,vz:Math.sin(a)*s*h+(yon?yon[1]:0),t:0,T:omur*(.5+Math.random()*.7),r:renk[Math.random()*renk.length|0]}); }
}
const KOR=[[1,.85,.45],[1,.6,.2],[1,.35,.1]], ELEKTRIK=[[.7,.85,1],[1,.95,.75],[.45,.65,1]];
function kivGuncelle(dt){
  const l=kiv.l; for(let i=l.length-1;i>=0;i--){ const q=l[i]; q.t+=dt; if(q.t>=q.T){ l[i]=l[l.length-1]; l.pop(); continue; } const s=Math.exp(-dt*2.2); q.vx*=s; q.vz*=s; q.vy=q.vy*s-13*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt; if(q.y<.06){ q.y=.06; q.vy=Math.abs(q.vy)*.35; } }
  l.forEach((q,i)=>{ const u=q.t/q.T, k=(1-u)*2.4, h=Math.hypot(q.vx,q.vy,q.vz), e=.05*(1-u*.6); _ko.position.set(q.x-q.vx*.014,q.y-q.vy*.014,q.z-q.vz*.014); _ko.lookAt(q.x+q.vx,q.y+q.vy,q.z+q.vz); _ko.scale.set(e,e,Math.max(e,h*.034)); _ko.updateMatrix(); kiv.m.setMatrixAt(i,_ko.matrix); kiv.m.setColorAt(i,_kr.setRGB(q.r[0]*k,q.r[1]*k*(1-u*.65),q.r[2]*k*(1-u))); });
  kiv.m.visible=l.length>0; kiv.m.count=l.length; if(l.length) kiv.m.instanceMatrix.needsUpdate=kiv.m.instanceColor.needsUpdate=true;
}
const DUMAN_T=(()=>{ const c=document.createElement("canvas"); c.width=c.height=128; const g=c.getContext("2d"); for(let i=0;i<34;i++){ const a=Math.random()*7, r=Math.random()*38, x=64+Math.cos(a)*r, y=64+Math.sin(a)*r, R=8+Math.random()*(54-r)*.45, d=g.createRadialGradient(x,y,0,x,y,R); d.addColorStop(0,"rgba(255,255,255,.3)"); d.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=d; g.fillRect(0,0,128,128); } return new THREE.CanvasTexture(c); })();
const PARLA_T=(()=>{ const c=document.createElement("canvas"); c.width=c.height=128; const g=c.getContext("2d"), d=g.createRadialGradient(64,64,0,64,64,64); d.addColorStop(0,"rgba(255,255,255,1)"); d.addColorStop(.18,"rgba(255,236,190,.85)"); d.addColorStop(.5,"rgba(255,150,60,.22)"); d.addColorStop(1,"rgba(255,90,20,0)"); g.fillStyle=d; g.fillRect(0,0,128,128); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; return t; })();
const bulutlar=[];
function bulut(x,y,z,renk,s0,s1,omur,op,v=[0,0,0],parlak=false,gec=0){ const m=new THREE.Sprite(new THREE.SpriteMaterial({map:parlak?PARLA_T:DUMAN_T,color:renk,transparent:true,opacity:0,depthWrite:false,fog:!parlak,toneMapped:!parlak,blending:parlak?THREE.AdditiveBlending:THREE.NormalBlending,rotation:Math.random()*7})); m.position.set(x,y,z); m.scale.setScalar(s0); scene.add(m); bulutlar.push({m,s0,s1,omur,op,v,t:-gec,don:(Math.random()-.5)*.8}); }
const parlakMi=q=>q.m.material.blending===THREE.AdditiveBlending;
function bulutGuncelle(dt){ for(let i=bulutlar.length-1;i>=0;i--){ const q=bulutlar[i]; q.t+=dt; if(q.t<0) continue; const u=q.t/q.omur; if(u>=1){ scene.remove(q.m); q.m.material.dispose(); bulutlar.splice(i,1); continue; } const e=1-(1-u)*(1-u)*(1-u); q.m.scale.setScalar(q.s0+(q.s1-q.s0)*e); q.m.material.opacity=q.op*(parlakMi(q)?(1-u)*(1-u):Math.pow(1-u,.8))*Math.min(1,q.t/.03+.3); q.m.material.rotation+=q.don*dt; q.m.position.x+=q.v[0]*dt; q.m.position.y+=q.v[1]*dt; q.m.position.z+=q.v[2]*dt; q.v[0]*=1-dt*1.5; q.v[2]*=1-dt*1.5; } }
// Pençe savruluşu: dört ince, kavisli yarık; soldan sağa bir anda açılır, uçları sivridir
const SAVUR_G=new THREE.PlaneGeometry(3.4,2.7), savurlar=[];
function savur(x,y,z,r,renk,ic,boy=1){
  const m=new THREE.Mesh(SAVUR_G,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{u:{value:0},a:{value:new THREE.Color(renk)},b:{value:new THREE.Color(ic)}},
    vertexShader:"varying vec2 p; void main(){ p=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader:`varying vec2 p; uniform float u; uniform vec3 a,b;
void main(){ float s=0., c=0., bas=min(1.,u*4.5); for(int i=0;i<4;i++){ float k=float(i)-1.5, boy=.96-.13*abs(k)-.05*k, x=p.x-k*.05, t=(x/boy+1.)*.5; if(t<=0.||t>=1.) continue;
  float y=k*.34+.42*(1.-x*x)-.24, w=.075*pow(sin(3.14159*t),.75)*(.55+.45*t)*(1.-.45*u)+.0005, d=abs(p.y-y)/w, g=smoothstep(bas+.02,bas-.05,t)*smoothstep((u-.45)*1.9-.25,(u-.45)*1.9,t);
  s=max(s,smoothstep(1.,.55,d)*g); c=max(c,smoothstep(.5,.05,d)*g); }
 float o=s*(1.-smoothstep(.6,1.,u)); if(o<.01) discard; gl_FragColor=vec4(mix(a,b,c*(1.-u*.8)),o); }`})); m.position.set(x,y,z); m.rotation.set(0,r,0); m.rotateZ((Math.random()<.5?-1:1)*(.5+Math.random()*.2)); m.scale.setScalar(boy); m.renderOrder=6; scene.add(m); savurlar.push({m,t:0});
}
const damlalar=[], DAMLA_G=new THREE.SphereGeometry(.055,6,5), DAMLA_M=new THREE.MeshStandardMaterial({color:0x5c0504,roughness:.25,emissive:0x1c0101}), _dv=new THREE.Vector3();
function kanSac(x,y,z,dx,dz,n){                                  // vuruşun yönünde savrulan damlalar; yere düşen iz bırakır
  for(let i=0;i<n&&damlalar.length<120;i++){ const m=new THREE.Mesh(DAMLA_G,DAMLA_M), h=2+Math.random()*7, s=(Math.random()-.5)*3.2; m.position.set(x,y+(Math.random()-.5)*.5,z); scene.add(m); damlalar.push({m,k:.6+Math.random()*1.1,v:new THREE.Vector3(dx*h-dz*s,1+Math.random()*4.2,dz*h+dx*s),iz:Math.random()<.4}); }
  for(let i=0;i<4;i++) bulut(x+dx*.2,y+(Math.random()-.3)*.5,z+dz*.2,0x5a0806,.5,1.7+Math.random()*.7,.45+Math.random()*.2,.75,[dx*(1.5+Math.random()*2),.5,dz*(1.5+Math.random()*2)]);
}
function damlaGuncelle(dt){ for(let i=damlalar.length-1;i>=0;i--){ const q=damlalar[i], p=q.m.position; q.v.y-=17*dt; p.addScaledVector(q.v,dt); q.m.lookAt(_dv.copy(p).add(q.v)); q.m.scale.set(q.k,q.k,q.k*(1+q.v.length()*.22)); if(p.y<walkY(p.x,p.z)+.05||p.y<-2){ if(q.iz&&!blocked(p.x,p.z,.1)) kanDamla(p.x,p.z,q.s,q.s?.05:.3); scene.remove(q.m); damlalar.splice(i,1); } } }
// Fişek patlaması: beyaz parlama, gerçek ışık, şok halkası, kor, kâğıt parçaları, yükselen duman ve gecikmeli çatırtılar
const patIsik=new THREE.PointLight(0xffc070,0,34,1.5); scene.add(patIsik); const citlar=[], KAGIT_G=new THREE.PlaneGeometry(.16,.1), KAGIT_M=new THREE.MeshStandardMaterial({color:0xa51a12,side:THREE.DoubleSide,roughness:.9}), kagitlar=[];
let patT=0;
function patla(x,y,z){
  y=Math.max(walkY(x,z)+.5,y); patIsik.position.set(x,y+.6,z); patT=.32; bulut(x,y,z,0xffe6c0,2,5,.13,.8,[0,0,0],true); bulut(x,y,z,0xff8030,1.2,3.6,.4,.7,[0,.5,0],true);
  kivilcim(x,y,z,90,15,KOR,.85); kivilcim(x,y,z,30,6,[[1,.95,.8]],.35);
  for(let i=0;i<11;i++){ const a=i*.571+Math.random()*.6, h=1.2+Math.random()*2.2; bulut(x+Math.cos(a)*.3,y+Math.random()*.6,z+Math.sin(a)*.3,[0xe2d8ca,0xb4aa9e,0x8d847a][i%3],.8,2.2+Math.random()*2,2+Math.random()*1.5,.88,[Math.cos(a)*h,.7+Math.random()*1.1,Math.sin(a)*h],false,.03); }
  for(let i=0;i<14;i++){ const m=new THREE.Mesh(KAGIT_G,KAGIT_M); m.position.set(x,y,z); m.rotation.set(Math.random()*7,Math.random()*7,0); scene.add(m); kagitlar.push({m,t:0,v:new THREE.Vector3((Math.random()-.5)*9,2+Math.random()*5,(Math.random()-.5)*9),f:Math.random()*7}); }
  for(let i=0;i<7;i++) citlar.push({t:.14+i*.075+Math.random()*.05,x:x+(Math.random()-.5)*3.4,y:y+Math.random()*1.6,z:z+(Math.random()-.5)*3.4});
  const d=Math.hypot(x-player.position.x,z-player.position.z); if(d<22) shake=Math.max(shake,.55*(1-d/22)); ses("bomba",x,z); ses("citirti",x,z); ses("havai",x,z);
}
function efektGuncelle(dt){
  kivGuncelle(dt); bulutGuncelle(dt); damlaGuncelle(dt); for(let i=savurlar.length-1;i>=0;i--){ const q=savurlar[i]; q.t+=dt; const u=q.t/.42; q.m.material.uniforms.u.value=Math.min(1,u); if(u>=1){ scene.remove(q.m); q.m.material.dispose(); savurlar.splice(i,1); } }
  patT=Math.max(0,patT-dt); let I=patT>0?230*(patT/.32)**2:0; for(let i=citlar.length-1;i>=0;i--){ const q=citlar[i]; if((q.t-=dt)>0) continue; citlar.splice(i,1); kivilcim(q.x,q.y,q.z,7,5,KOR,.35); bulut(q.x,q.y,q.z,0xffe0a0,.6,1.7,.09,1,[0,0,0],true); I=Math.max(I,70); patT=Math.max(patT,.08); } patIsik.intensity=I;
  for(let i=kagitlar.length-1;i>=0;i--){ const q=kagitlar[i], p=q.m.position; q.t+=dt; q.v.multiplyScalar(1-dt*2.4); q.v.y-=4.2*dt; p.addScaledVector(q.v,dt); const yer=walkY(p.x,p.z)+.04; if(p.y<yer){ p.y=yer; q.v.set(0,0,0); q.m.rotation.x=-Math.PI/2; } else { q.m.rotation.x+=dt*(4+q.f); q.m.rotation.y+=dt*3; } if(q.t>5){ scene.remove(q.m); kagitlar.splice(i,1); } }
}
function efektTemizle(){ kiv.l.length=0; for(const l of [bulutlar,savurlar]){ l.forEach(q=>{ scene.remove(q.m); q.m.material.dispose(); }); l.length=0; } for(const l of [damlalar,kagitlar]){ l.forEach(q=>scene.remove(q.m)); l.length=0; } citlar.length=0; patT=0; patIsik.intensity=0; kivGuncelle(0); }
