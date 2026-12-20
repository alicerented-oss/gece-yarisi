// Çarpışma ve yol bulma
const NAV=2, NN=2*ARENA_MAX/NAV+1, navI=v=>Math.max(0,Math.min(NN-1,Math.round((v+ARENA_MAX)/NAV))), navP=i=>i*NAV-ARENA_MAX;
let navFree=null; const navDist=new Int16Array(NN*NN);
function navNear(x,z){                                           // en yakın yürünebilir hücre
  const a=navI(x), b=navI(z); let best=-1, bd=1e9;
  for(let i=Math.max(0,a-3);i<=Math.min(NN-1,a+3);i++) for(let j=Math.max(0,b-3);j<=Math.min(NN-1,b+3);j++) if(navFree[i*NN+j]){ const d=Math.hypot(navP(i)-x,navP(j)-z); if(d<bd){ bd=d; best=i*NN+j; } }
  return best;
}
function navTo(x,z,navDist){                                             // hedeften dışa doğru yol haritası
  if(!navFree){ navFree=new Uint8Array(NN*NN); for(let i=0;i<NN;i++) for(let j=0;j<NN;j++) navFree[i*NN+j]=Math.abs(navP(i))>ARENA-5||Math.abs(navP(j))>ARENA-5||blocked(navP(i),navP(j),1.45)?0:1; }
  navDist.fill(-1); const q=[]; for(const [a,b] of Array.isArray(x)?x:[[x,z]]){ const s=navNear(a,b); if(s>=0&&navDist[s]<0){ navDist[s]=0; q.push(s); } }
  for(let h=0;h<q.length;h++){ const c=q[h], i=c/NN|0, j=c%NN;
    for(const [u,v] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){ if(u<0||v<0||u>=NN||v>=NN) continue; const k=u*NN+v; if(navFree[k]&&navDist[k]<0){ navDist[k]=navDist[c]+1; q.push(k); } } }
}
function clearLine(x,z,X,Z,r,y){ const d=Math.hypot(X-x,Z-z); for(let t=1;t<d;t+=.8) if(blocked(x+(X-x)*t/d,z+(Z-z)*t/d,r,y)) return false; return true; }
function navStep(p,map,r){                                       // haritada hedefe bir adım yakın komşu hücre
  const c=navNear(p.x,p.z); if(c<0||map[c]<=0) return null;
  const i=c/NN|0, j=c%NN; let n=c;
  for(const [u,v] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]) if(u>=0&&v>=0&&u<NN&&v<NN){ const k=u*NN+v; if(map[k]>=0&&map[k]<map[n]) n=k; }
  const nx=navP(n/NN|0), nz=navP(n%NN); return Math.hypot(navP(i)-p.x,navP(j)-p.z)<.9||clearLine(p.x,p.z,nx,nz,r,0)?[nx,nz]:[navP(i),navP(j)];
}
function blocked(x,z,r,y=0){ const l=izgara.get(hucre(x,z)); if(l) for(const o of l) if(y<o.h-.05&&Math.abs(x-o.x)<o.hw+r&&Math.abs(z-o.z)<o.hd+r) return true; return false; }
function floorAt(x,z,r,y){ let f=walkY(x,z); const l=izgara.get(hucre(x,z)); if(l) for(const o of l) if(o.h<=y+.5&&Math.abs(x-o.x)<o.hw+r*.6&&Math.abs(z-o.z)<o.hd+r*.6) f=Math.max(f,o.h); return f; }
function moveWithCollision(pos,dx,dz,r){
  if(!blocked(pos.x+dx,pos.z,r,pos.y)) pos.x+=dx;
  if(!blocked(pos.x,pos.z+dz,r,pos.y)) pos.z+=dz;
  pos.x=Math.max(-ARENA,Math.min(ARENA,pos.x));
  pos.z=Math.max(-ARENA,Math.min(ARENA,pos.z));
}

