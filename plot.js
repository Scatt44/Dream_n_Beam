// Teritorijos V2: keli sklypai (pasukami stačiakampiai), namo ribos kiekviename sklype, įvažiavimas, siūlai ir tvora.
// Kraunamas po site.js. Sklypo vietinė sistema: x – į dešinę, z – „į priekį“ (vartai pagal nutylėjimą ties z = +d/2).
// Pasaulio koordinatės gaunamos taip pat kaip Three.js rotation.y: x' = x·cos + z·sin, z' = −x·sin + z·cos.
'use strict';

const PLOTS=[];let PSEL=-1,PACTIVE=null,_pid=0;
const PLOT_MIN_W=22,PLOT_MIN_D=20,PLOT_MAX=60,PLOT_BOUND=62,PLOT_GATE=1.8,HOUSE_M=1.6,PLOT_GAP=.8;
const _pClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const _pDummy=new T.Object3D(),_pZero=new T.Matrix4().makeScale(0,0,0),_fa=new T.Vector3(),_fb=new T.Vector3();
const _rot=(a,x,z)=>{const c=Math.cos(a),s=Math.sin(a);return[x*c+z*s,-x*s+z*c];};
const _irot=(a,x,z)=>{const c=Math.cos(a),s=Math.sin(a);return[x*c-z*s,x*s+z*c];};
const _norm=a=>{a%=Math.PI*2;if(a>Math.PI)a-=Math.PI*2;if(a<=-Math.PI)a+=Math.PI*2;return a;};
const pL2W=(p,x,z)=>{const r=_rot(p.rot,x,z);return[p.cx+r[0],p.cz+r[1]];};
const pW2L=(p,x,z)=>_irot(p.rot,x-p.cx,z-p.cz);
const H2W=(x,z)=>{const r=_rot(H.rotation.y,x,z);return[H.position.x+r[0],H.position.z+r[1]];};
const W2H=(x,z)=>_irot(H.rotation.y,x-H.position.x,z-H.position.z);

const plotLocked=p=>!!p.house&&(p===PACTIVE?(done.some(Boolean)||!!bld):p.house.done.some(Boolean));
function houseDimsOf(cfg){
 // Kontūro ribos kartu su durų laipteliais (xl..xr, zb..zf) ir paties kontūro matmenys (w, d).
 const bb=fpBBox(cfg.poly);let xl=bb.x0,xr=bb.x1,zb=bb.z0,zf=bb.z1;
 for(const o of fpResolveOpenings(cfg))if(o.kind==='door'&&o.ok){
  const sx=o.x+o.nx*1.3,sz=o.z+o.nz*1.3;
  xl=Math.min(xl,sx);xr=Math.max(xr,sx);zb=Math.min(zb,sz);zf=Math.max(zf,sz);
 }
 return{w:bb.w,d:bb.d,xl,xr,zb,zf,poly:cfg.poly};
}
const plotCfg=p=>p===PACTIVE?houseCfg:p.house.cfg;
function newPlot(cx,cz,w,d,rot){return{id:0,cx,cz,w,d,rot:rot||0,gate:{e:0,t:.5},house:null,markSig:'',marks:null,hmarks:null,fence:null,cg:null};}
const plotCorners=p=>[[-p.w/2,-p.d/2],[p.w/2,-p.d/2],[p.w/2,p.d/2],[-p.w/2,p.d/2]].map(c=>pL2W(p,c[0],c[1]));
const cornersLoc=p=>[[-p.w/2,p.d/2],[p.w/2,p.d/2],[p.w/2,-p.d/2],[-p.w/2,-p.d/2],[-p.w/2,p.d/2]];
const edgeLens=p=>[p.w,p.d,p.w,p.d];
function gateClamp(p){const len=edgeLens(p)[p.gate.e],m=(PLOT_GATE+1)/len;p.gate.t=_pClamp(p.gate.t,m,1-m);}
function gateInfo(p){   // vartų centras, kryptis palei ribą ir vidinė normalė – pasaulio koordinatėmis
 const C=cornersLoc(p),e=p.gate.e,a=C[e],b=C[e+1],len=edgeLens(p)[e],ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len;
 const lx=a[0]+(b[0]-a[0])*p.gate.t,lz=a[1]+(b[1]-a[1])*p.gate.t,g=pL2W(p,lx,lz),u=_rot(p.rot,ux,uz),n=_rot(p.rot,uz,-ux);
 return{x:g[0],z:g[1],ux:u[0],uz:u[1],nx:n[0],nz:n[1],lx,lz};
}
function plotSig(p){
 let s=[p.cx,p.cz,p.w,p.d,p.rot.toFixed(4),p.gate.e,p.gate.t.toFixed(3)].join(',');
 if(p.house){const h=p.house;s+='|'+[h.lx,h.lz,h.rot.toFixed(4),plotCfg(p).poly.join(';')].join(',');}
 return s;
}
const plotReady=p=>!!p.house&&!!p.house.W&&p.markSig===plotSig(p);
const plotFenceLen=p=>2*(p.w+p.d)-2*PLOT_GATE;

// ---------- Tikrinimai: ribos, persidengimas, namo telpa ----------
function _sat(A,B,gap){
 for(const P of[A,B])for(let i=0;i<4;i++){
  const a=P[i],b=P[(i+1)%4],nx=-(b[1]-a[1]),nz=b[0]-a[0],l=Math.hypot(nx,nz)||1;
  let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
  for(const q of A){const v=(q[0]*nx+q[1]*nz)/l;a0=Math.min(a0,v);a1=Math.max(a1,v);}
  for(const q of B){const v=(q[0]*nx+q[1]*nz)/l;b0=Math.min(b0,v);b1=Math.max(b1,v);}
  if(a1+gap<b0||b1+gap<a0)return true;
 }
 return false;
}
function plotValid(p){
 const C=plotCorners(p);
 for(const c of C)if(Math.abs(c[0])>PLOT_BOUND||Math.abs(c[1])>PLOT_BOUND)return false;
 for(const q of PLOTS)if(q!==p&&!_sat(C,plotCorners(q),PLOT_GAP))return false;
 return true;
}
// Namo ribų (su lyginimo atsarga) telpa sklype? adjust=true – pastumia vidun.
function plotHouseFit(p,adjust){
 const h=p.house,dm=houseDimsOf(plotCfg(p)),m=HOUSE_M;
 const pts=[[dm.xl-m,dm.zb-m],[dm.xr+m,dm.zb-m],[dm.xr+m,dm.zf+m],[dm.xl-m,dm.zf+m]].map(([x,z])=>{const r=_rot(h.rot,x,z);return[h.lx+r[0],h.lz+r[1]];});
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 for(const q of pts){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);}
 const hw=p.w/2,hd=p.d/2;
 if(x1-x0>p.w+1e-6||z1-z0>p.d+1e-6)return false;
 let dx=0,dz=0;
 if(x0<-hw)dx=-hw-x0;else if(x1>hw)dx=hw-x1;
 if(z0<-hd)dz=-hd-z0;else if(z1>hd)dz=hd-z1;
 if(adjust){h.lx+=dx;h.lz+=dz;return true;}
 return Math.abs(dx)<1e-6&&Math.abs(dz)<1e-6;
}
const houseWorldOf=p=>{const h=p.house,w=pL2W(p,h.lx,h.lz);return{x:w[0],z:w[1],r:p.rot+h.rot};};

// ---------- Perimetro kilpa (nuo vartų vienos pusės iki kitos) ----------
function plotLoop(p,sp){
 const w=p.w,d=p.d,L=2*(w+d),len=edgeLens(p),st=[0,w,w+d,2*w+d],C=cornersLoc(p);
 const sg=st[p.gate.e]+p.gate.t*len[p.gate.e],a0=sg+PLOT_GATE,a1=sg-PLOT_GATE+L;
 const at=s=>{s=((s%L)+L)%L;let e=3;for(let i=0;i<4;i++)if(s<st[i]+len[i]){e=i;break;}
  const f=(s-st[e])/len[e],x=C[e][0]+(C[e+1][0]-C[e][0])*f,z=C[e][1]+(C[e+1][1]-C[e][1])*f,q=pL2W(p,x,z);return{x:q[0],z:q[1],lx:x,lz:z};};
 const bps=[a0];
 for(let k=0;k<8;k++){const c=st[k%4]+Math.floor(k/4)*L;if(c>a0+.01&&c<a1-.01)bps.push(c);}
 bps.sort((a,b)=>a-b);bps.push(a1);
 const pts=[];
 for(let i=0;i<bps.length-1;i++){
  const a=bps[i],b=bps[i+1],n=Math.max(1,Math.ceil((b-a)/sp));
  for(let k=0;k<n;k++){const s=a+(b-a)*k/n,q=at(s);q.s=s-a0;pts.push(q);}
 }
 const q=at(a1);q.s=a1-a0;pts.push(q);
 return pts;
}

// ---------- Tvora palei ribą (kiekvienam sklypui sava, pasaulio koordinatėmis) ----------
function plotFenceClear(p){
 if(!p.fence)return;sc.remove(p.fence.g);
 p.fence.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});p.fence=null;
}
function plotFenceBuild(p){
 plotFenceClear(p);
 const pts=plotLoop(p,2),N=pts.length,spans=N-1,g=new T.Group();g.name='plot-fence-'+p.id;
 const pg=new T.BoxGeometry(.16,1.25,.16);pg.translate(0,.625,0);
 const pm=new T.InstancedMesh(pg,houseMat(0xc8955a),N),rm=new T.InstancedMesh(new T.BoxGeometry(.07,.12,1),houseMat(0xd9aa6e),Math.max(1,spans*2));
 for(const m of[pm,rm]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;g.add(m);}
 const gate=new T.Group();gate.visible=false;g.add(gate);
 const F={g,pts,N,spans,pm,rm,gate,rot:p.rot,h:pts.map(q=>terrainHeight(q.x,q.z)),snap:false};
 // Vartų varčios, pusiau atidarytos į vidų.
 const gi=gateInfo(p),al=1.2;
 for(const[idx,dir]of[[0,-1],[N-1,1]]){
  const q=pts[idx],dx=gi.ux*dir*Math.cos(al)+gi.nx*Math.sin(al),dz=gi.uz*dir*Math.cos(al)+gi.nz*Math.sin(al);
  const leaf=new T.Group();leaf.position.set(q.x,F.h[idx],q.z);leaf.rotation.y=Math.atan2(-dz,dx);gate.add(leaf);
  houseBox(leaf,.2,1.55,.2,0xb07a3a,0,0,0);
  for(const y of[.25,.58,.9])houseBox(leaf,1.6,.1,.04,0xd9aa6e,.9,y,0);
  houseBox(leaf,.08,1.0,.05,0xd9aa6e,1.65,.1,0);
 }
 sc.add(g);p.fence=F;
}
function plotFenceProg(p,prog){
 const F=p&&p.fence;if(!F)return;
 if(prog>0&&!F.snap){F.snap=true;F.h=F.pts.map(q=>terrainHeight(q.x,q.z));}
 const N=F.N,n=_pClamp(prog,0,1)*N,cnt=_pClamp(Math.ceil(n-1e-9),0,N),rc=_pClamp(Math.ceil(n-.5-1e-9),0,F.spans);
 F.pm.count=cnt;F.rm.count=rc*2;
 for(let i=0;i<cnt;i++){
  const q=F.pts[i],gr=_pClamp(n-i,0,1);
  _pDummy.position.set(q.x,F.h[i],q.z);_pDummy.rotation.set(0,F.rot,0);_pDummy.scale.set(1,Math.max(.001,gr),1);
  _pDummy.updateMatrix();F.pm.setMatrixAt(i,_pDummy.matrix);
 }
 for(let i=0;i<rc;i++){
  const a=F.pts[i],b=F.pts[i+1],gr=_pClamp(n-i-.5,0,1);
  [.38,.85].forEach((y,j)=>{
   _fa.set(a.x,F.h[i]+y,a.z);_fb.set(b.x,F.h[i+1]+y,b.z);
   const len=_fa.distanceTo(_fb);
   _pDummy.position.copy(_fa).lerp(_fb,Math.max(.001,gr)/2);_pDummy.lookAt(_fb.x,_fb.y,_fb.z);
   _pDummy.scale.set(1,1,Math.max(.001,len*gr));_pDummy.updateMatrix();F.rm.setMatrixAt(i*2+j,_pDummy.matrix);
  });
 }
 F.pm.instanceMatrix.needsUpdate=true;F.rm.instanceMatrix.needsUpdate=true;
 F.gate.visible=prog>=.97;
 plotMarksConsume(p,prog);
}
function plotFenceWork(prog){
 const p=PACTIVE,F=p&&p.fence;if(!F)return null;
 const i=Math.min(F.N-1,Math.floor(_pClamp(prog,0,1)*F.N)),q=F.pts[i],e=.01,hw=p.w/2,hd=p.d/2;
 let nx=0,nz=0;
 if(Math.abs(q.lz-hd)<e)nz-=1;if(Math.abs(q.lz+hd)<e)nz+=1;
 if(Math.abs(q.lx-hw)<e)nx-=1;if(Math.abs(q.lx+hw)<e)nx+=1;
 const l=Math.hypot(nx,nz)||1,n=_rot(p.rot,nx/l,nz/l);
 return{x:q.x+n[0]*1.5,z:q.z+n[1]*1.5,fx:q.x,fz:q.z,tol:.7,tool:null,a0:-1.4,a1:.55,sp:12};
}

// ---------- Trinkelių takas nuo durų iki įvažiavimo (apeina namą) ----------
let PATHINFO=null;
function _segHits(a,b,x0,x1,z0,z1){
 let t0=0,t1=1;const dx=b[0]-a[0],dz=b[1]-a[1];
 for(const[pp,q]of[[-dx,a[0]-x0],[dx,x1-a[0]],[-dz,a[1]-z0],[dz,z1-a[1]]]){
  if(Math.abs(pp)<1e-9){if(q<=1e-6)return false;}
  else{const r=q/pp;if(pp<0){if(r>t1)return false;if(r>t0)t0=r;}else{if(r<t0)return false;if(r<t1)t1=r;}}
 }
 return t1-t0>1e-4;
}
function plotBuildPath(add){
 PATHINFO={tiles:[],snap:false};
 const p=PACTIVE;if(!p||!p.cg)return;
 const poly=houseCfg.poly,m=1.2;
 const door=fpResolveOpenings(houseCfg).find(o=>o.kind==='door'&&o.ok);
 if(!door)return;
 const gi=gateInfo(p.cg),gl=W2H(gi.x+gi.nx*.5,gi.z+gi.nz*.5);
 const S=[door.x+door.nx*1.55,door.z+door.nz*1.55],G=[gl[0],gl[1]];
 // Mazgai: pradžia, vartai ir kontūro kampai, nustumti į lauką; takas apeina namą pagal tikrą kontūrą.
 const nodes=[S,G],E=fpEdges(poly);
 for(let i=0;i<E.length;i++){
  const e0=E[(i+E.length-1)%E.length],e1=E[i];
  const q=[poly[i][0]+(e0.nx+e1.nx)*m*1.05,poly[i][1]+(e0.nz+e1.nz)*m*1.05];
  if(fpDist(poly,q[0],q[1])>=m*.9&&!fpInside(poly,q[0],q[1]))nodes.push(q);
 }
 const clear=(a,b)=>{
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.ceil(L/.3));
  for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(fpInside(poly,x,z)||fpDist(poly,x,z)<m*.75)return false;}
  return true;
 };
 const n=nodes.length,dist=Array(n).fill(1e9),prev=Array(n).fill(-1),vis=Array(n).fill(false);
 dist[0]=0;
 for(let it=0;it<n;it++){
  let u=-1;for(let i=0;i<n;i++)if(!vis[i]&&(u<0||dist[i]<dist[u]))u=i;
  if(u<0||dist[u]>=1e9)break;vis[u]=true;
  for(let v=0;v<n;v++)if(!vis[v]&&clear(nodes[u],nodes[v])){
   const l=Math.hypot(nodes[u][0]-nodes[v][0],nodes[u][1]-nodes[v][1]);if(dist[u]+l<dist[v]){dist[v]=dist[u]+l;prev[v]=u;}
  }
 }
 let poly2=[];for(let v=1;v>=0&&v!==-1;v=prev[v])poly2.unshift(nodes[v]);
 if(poly2.length<2||poly2[0]!==S)poly2=[S,G];
 let carry=0;
 for(let i=0;i<poly2.length-1;i++){
  const a=poly2[i],b=poly2[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),th=Math.atan2(b[0]-a[0],b[1]-a[1]);
  let s2=carry;
  while(s2<L){
   const x=a[0]+(b[0]-a[0])*s2/L,z=a[1]+(b[1]-a[1])*s2/L,wq=H2W(x,z);
   if(!fpInside(poly,x,z)){
    const tile=houseBox(houseParts.path,.9,.08,.75,'#bdb7ad',x,terrainHeight(wq[0],wq[1])-.02,z);tile.rotation.y=th;add(tile);
    PATHINFO.tiles.push({x:wq[0],z:wq[1],th:th+H.rotation.y,mesh:tile});
   }
   s2+=.85;
  }
  carry=s2-L;
 }
}
function plotPathWork(prog){
 const T2=PATHINFO&&PATHINFO.tiles;if(!T2||!T2.length)return null;
 if(!PATHINFO.snap){PATHINFO.snap=true;for(const t of T2)t.mesh.position.y=terrainHeight(t.x,t.z)+.02;}
 const t=T2[Math.min(T2.length-1,Math.floor(_pClamp(prog,0,1)*T2.length))],sx=Math.cos(t.th),sz=-Math.sin(t.th);
 return{x:t.x+sx*1.3,z:t.z+sz*1.3,fx:t.x,fz:t.z,tol:.6,tool:null,a0:-1.2,a1:.5,sp:10};
}
function plotApplyDurations(){
 const p=PACTIVE;if(!p)return;
 S[6].dur=_pClamp(Math.round(plotFenceLen(p)/3),14,100);
 S[7].dur=_pClamp(Math.round((PATHINFO&&PATHINFO.tiles?PATHINFO.tiles.length:10)*.6),8,40);
}

// ---------- Ribų žymėjimas siūlu ----------
function plotMarksClear(p){
 if(!p.marks)return;sc.remove(p.marks.g);
 p.marks.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});p.marks=null;
}
function plotMarksBuild(p){
 plotMarksClear(p);
 const pts=plotLoop(p,3),N=pts.length;pts.forEach(q=>q.h=terrainHeight(q.x,q.z));
 const g=new T.Group();g.name='plot-boundary-string-'+p.id;
 const sg=new T.BoxGeometry(.07,.95,.07);sg.translate(0,.475,0);const tg=new T.BoxGeometry(.14,.2,.14);tg.translate(0,.1,0);
 const stakes=new T.InstancedMesh(sg,houseMat(0xc9a066,.9),N),tops=new T.InstancedMesh(tg,houseMat(0xff6a00,.7),N),str=new T.InstancedMesh(new T.BoxGeometry(.03,.03,1),houseMat(0xfff1b8,.8),Math.max(1,N-1));
 for(const m of[stakes,tops,str]){m.castShadow=true;m.frustumCulled=false;m.count=0;g.add(m);}
 pts.forEach((q,i)=>{
  _pDummy.rotation.set(0,0,0);_pDummy.scale.set(1,1,1);
  _pDummy.position.set(q.x,q.h,q.z);_pDummy.updateMatrix();stakes.setMatrixAt(i,_pDummy.matrix);
  _pDummy.position.set(q.x,q.h+.8,q.z);_pDummy.updateMatrix();tops.setMatrixAt(i,_pDummy.matrix);
  if(i<N-1){const b=pts[i+1];_fa.set(q.x,q.h+.88,q.z);_fb.set(b.x,b.h+.88,b.z);
   _pDummy.position.copy(_fa).add(_fb).multiplyScalar(.5);_pDummy.lookAt(_fb.x,_fb.y,_fb.z);
   _pDummy.scale.set(1,1,_fa.distanceTo(_fb));_pDummy.updateMatrix();str.setMatrixAt(i,_pDummy.matrix);}
 });
 sc.add(g);p.marks={g,pts,N,stakes,tops,str,t:0,zeroed:0,fenceLen:plotFenceLen(p)};
}
function plotMarksConsume(p,prog){
 const M=p.marks;if(!M)return;
 if(prog>=1){M.g.visible=false;return;}
 M.g.visible=true;
 const db=_pClamp(prog,0,1)*M.fenceLen;let c=0;while(c<M.N&&M.pts[c].s<db-1.2)c++;
 if(c>M.zeroed){
  for(let i=M.zeroed;i<c;i++){M.stakes.setMatrixAt(i,_pZero);M.tops.setMatrixAt(i,_pZero);if(i<M.N-1)M.str.setMatrixAt(i,_pZero);}
  M.zeroed=c;M.stakes.instanceMatrix.needsUpdate=M.tops.instanceMatrix.needsUpdate=M.str.instanceMatrix.needsUpdate=true;
 }
}
// Namo ribų žymėjimas: 4 kuoliukai su oranžine virvele aplink būsimą namą.
function plotHMarksClear(p){
 if(!p.hmarks)return;sc.remove(p.hmarks);
 p.hmarks.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});p.hmarks=null;
}
function plotHMarksBuild(p){
 plotHMarksClear(p);if(!p.house||!p.house.W)return;
 const h=p.house,W=h.W,poly=plotCfg(p).poly;
 const pts=fpOffset(poly,.9).map(([x,z])=>{const r=_rot(W.r,x,z),wx=W.x+r[0],wz=W.z+r[1];return{x:wx,z:wz,h:terrainHeight(wx,wz)};});
 const g=new T.Group();g.name='house-boundary-string-'+p.id;
 for(const q of pts){_sBox(g,.1,1.1,.1,0xb07a3a,q.x,q.h,q.z);_sBox(g,.15,.22,.15,0xff6a00,q.x,q.h+.9,q.z);}
 for(let i=0;i<pts.length;i++){
  const a=pts[i],b=pts[(i+1)%pts.length];_fa.set(a.x,a.h+.98,a.z);_fb.set(b.x,b.h+.98,b.z);
  const m2=new T.Mesh(new T.BoxGeometry(.03,.03,1),houseMat(0xff7a20,.8));
  m2.position.copy(_fa).add(_fb).multiplyScalar(.5);m2.lookAt(_fb);m2.scale.z=_fa.distanceTo(_fb);g.add(m2);
 }
 sc.add(g);p.hmarks=g;
}
const plotHMarksVis=v=>{if(PACTIVE&&PACTIVE.hmarks)PACTIVE.hmarks.visible=!!v;};
function plotClearVegetation(p){
 if(typeof _natureEraseNear!=='function')return;
 if(p.house&&p.house.W){
  const W=p.house.W,dm=houseDimsOf(plotCfg(p));
  for(let x=dm.xl-2;x<=dm.xr+2.01;x+=3)for(let z=dm.zb-2;z<=dm.zf+2.01;z+=3){const r=_rot(W.r,x,z);_natureEraseNear(W.x+r[0],W.z+r[1],2.6);}
 }
 if(p.marks)for(const q of p.marks.pts)_natureEraseNear(q.x,q.z,1.1);
 const gi=gateInfo(p);for(let k=0;k<4;k++)_natureEraseNear(gi.x+gi.nx*(1+k*2),gi.z+gi.nz*(1+k*2),2.2);
}

// ---------- Namo aktyvavimas (kiekvienas sklypas turi savo namą) ----------
function _disposeGroup(g){g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose());});}
function _resetEngine(){
 for(const k of['walls','windows','doors','roof','base','fence','path']){houseParts[k]=new T.Group();H.add(houseParts[k]);}
 delete houseParts.site;HW=null;SITE=null;
 done.length=0;sel=0;sm=st=-1;
}
function plotFreeze(p){
 const h=p.house;h.cfg=houseCloneCfg(houseCfg);h.done=Array.from(done,v=>!!v);h.sel=sel;
 const fg=new T.Group();fg.position.copy(H.position);fg.rotation.copy(H.rotation);sc.add(fg);
 while(H.children.length)fg.add(H.children[0]);
 h.frozen=fg;_resetEngine();
}
function plotActivate(p){
 if(bld||houseInside||p===PACTIVE||!p.house)return;
 if(PACTIVE&&PACTIVE.house)plotFreeze(PACTIVE);
 PACTIVE=p;const h=p.house;
 houseApplyCfg(h.cfg);done.length=0;h.done.forEach((v,i)=>{done[i]=v;});
 sel=h.sel||0;sm=st=-1;
 if(h.frozen){sc.remove(h.frozen);_disposeGroup(h.frozen);h.frozen=null;}
 H.visible=true;
 houseRefresh();plotApplyDurations();houseUI();render();
}
function plotDeactivate(){
 if(!PACTIVE)return;
 let n=H.children.length;while(n--)H.remove(H.children[0]);   // pašalinami tik namo elementai
 PACTIVE=null;H.visible=false;
 for(const k of['walls','windows','doors','roof','base','fence','path'])houseParts[k]=new T.Group();
 delete houseParts.site;Object.values(houseParts).forEach(g=>H.add(g));HW=null;SITE=null;done.length=0;sel=0;sm=st=-1;
 houseRefresh();render();
}
// Namas pastatomas pagal patvirtintą vietą sklype (kviečiama iš houseBuild).
function plotHousePlace(w,d){
 const p=PACTIVE;if(!p||!p.house||!p.house.W)return;
 const W=p.house.W;H.position.set(W.x,0,W.z);H.rotation.y=W.r;H.updateMatrixWorld(true);
}
function plotDelete(p){
 if(p===PACTIVE)plotDeactivate();
 plotMarksClear(p);plotHMarksClear(p);plotFenceClear(p);
 if(p.house&&p.house.frozen){sc.remove(p.house.frozen);_disposeGroup(p.house.frozen);}
 const i=PLOTS.indexOf(p);if(i>=0)PLOTS.splice(i,1);
 PSEL=PLOTS.length?Math.min(i,PLOTS.length-1):-1;
}
// Statybų metu žaidėjas ir visureigis neįeina į pastatytus namus.
function _houseBoxes(){
 const out=[];
 for(const p of PLOTS){
  const h=p.house;if(!h||!h.W)continue;
  const built=p===PACTIVE?done[3]:h.done[3];if(!built)continue;
  out.push({W:h.W,poly:(p===PACTIVE?houseCfg:h.cfg).poly});
 }
 return out;
}
// Išstumia tašką iš namo kontūro (su atsarga pad): ieško artimiausios krypties išeiti.
function plotPush(pos,pad){
 let hit=false;
 for(const b of _houseBoxes()){
  const l=_irot(b.W.r,pos.x-b.W.x,pos.z-b.W.z);
  if(fpSD(b.poly,l[0],l[1])<=-pad)continue;
  let bt=1e9,bd=null;
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){
   for(let t=0;t<40&&t<bt;t+=.05)if(fpSD(b.poly,l[0]+dx*t,l[1]+dz*t)<=-pad){bt=t;bd=[dx,dz];break;}
  }
  if(!bd)continue;
  const w=_rot(b.W.r,l[0]+bd[0]*bt,l[1]+bd[1]*bt);pos.x=b.W.x+w[0];pos.z=b.W.z+w[1];hit=true;
 }
 return hit;
}
const plotCollide=()=>plotPush(ch.position,.4);
const plotCarBlock=(pos)=>plotPush(pos,1.5)?.8:1;

// ---------- Žemėlapis (vaizdas iš viršaus) ----------
const TERR={active:false,mode:'plot',cx:0,cz:-11,hh:30,drag:null,ptr:new Map(),pinch:null,fog:null};
const topCam=new T.OrthographicCamera(-10,10,10,-10,1,400);topCam.up.set(0,0,-1);
const tcv=$('terrCv'),tctx=tcv.getContext('2d');
let tW=1,tH=1,tDpr=1;
const T_TOP=64,T_BOT=236;
function terrSize(){tDpr=Math.min(devicePixelRatio||1,2);tW=innerWidth;tH=innerHeight;tcv.width=Math.round(tW*tDpr);tcv.height=Math.round(tH*tDpr);}
addEventListener('resize',()=>{if(TERR.active)terrSize();});
const ppm=()=>tH/(2*TERR.hh);
const w2s=(x,z)=>[(x-TERR.cx)*ppm()+tW/2,(z-TERR.cz)*ppm()+tH/2];
const s2w=(sx,sy)=>[TERR.cx+(sx-tW/2)/ppm(),TERR.cz+(sy-tH/2)/ppm()];
const selPlot=()=>PSEL>=0?PLOTS[PSEL]:null;
function terrFit(){
 const tg=selPlot()?[selPlot()]:PLOTS;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
 for(const p of tg)for(const c of plotCorners(p)){x0=Math.min(x0,c[0]);x1=Math.max(x1,c[0]);z0=Math.min(z0,c[1]);z1=Math.max(z1,c[1]);}
 if(x0>x1){x0=ch.position.x-14;x1=ch.position.x+14;z0=ch.position.z-14;z1=ch.position.z+14;}
 const vh=Math.max(120,tH-T_TOP-T_BOT),bw=x1-x0+14,bh=z1-z0+14;
 TERR.hh=_pClamp(tH/(2*Math.min(vh/bh,tW/bw)),14,110);
 TERR.cx=(x0+x1)/2;TERR.cz=(z0+z1)/2-((T_TOP-T_BOT)/2)/ppm();
}
function terrZoom(f,sx,sy){
 sx=sx===undefined?tW/2:sx;sy=sy===undefined?tH/2:sy;
 const[wx,wz]=s2w(sx,sy);TERR.hh=_pClamp(TERR.hh*f,14,110);
 TERR.cx=wx-(sx-tW/2)/ppm();TERR.cz=wz-(sy-tH/2)/ppm();
}
const _deg=a=>Math.round(((_norm(a)*180/Math.PI)%360+360)%360);
function terrUI(){
 const p=selPlot(),lock=p&&plotLocked(p),m=TERR.mode;
 $('terr').className=(p?'':'nosel ')+(lock?'lock ':'')+'m-'+m;
 for(const b of document.querySelectorAll('#terrTabs button'))b.classList.toggle('on',b.dataset.m===m);
 if(!p){$('terrInfo').textContent='Spausk „＋ Sklypas“, kad pridėtum sklypą';$('terrHint').textContent='Sklypų gali būti keli – svarbu, kad jų ribos nesikirstų.';return;}
 $('terrInfo').textContent=`Sklypas ${p.id} · ${p.w} × ${p.d} m · ${p.w*p.d} m² · ${_deg(p.rot)}°`+(lock?' · 🔒':'');
 $('terrW').textContent=p.w+' m';$('terrD').textContent=p.d+' m';
 $('terrAng').textContent=_deg(p.rot)+'°';$('terrHAng').textContent=p.house?_deg(p.house.rot)+'°':'';
 $('terrHouseAdd').hidden=!!p.house;$('terrHouseTools').hidden=!p.house;
 $('terrHint').textContent=lock?'Šiame sklype statybos jau prasidėjo – jo keisti nebegalima.':
  m==='plot'?'Tempk kraštines ar kampus, vidų – perkelti, ↻ ratuką – pasukti. Tuščią vietą – slinkti žemėlapį.':
  m==='gate'?'Bakstelėk arba nutempk ant sklypo ribos – ten bus įvažiavimas.':
  p.house?'Tempk namo ribas sklype, ↻ ratuku pasuk. Durų pusė pažymėta ruda.':'Pridėk planuojamo namo ribas, tada pasirink jų vietą.';
}
function terrOpen(mode){
 if(TERR.active)return;
 if(inCar||inDozer){toast('Pirmiausia išlipk iš transporto priemonės.');return;}
 if(houseInside){toast('Pirmiausia išeik iš namo.');return;}
 if(!PLOTS.length)plotAddNew(true);
 if(PSEL<0&&PLOTS.length)PSEL=Math.max(0,PLOTS.indexOf(PACTIVE));
 TERR.mode=mode||'plot';TERR.active=true;TERR.drag=null;TERR.pinch=null;TERR.ptr.clear();
 $('pn').hidden=true;$('housePanel').hidden=true;
 document.body.classList.add('terr');$('terr').hidden=false;
 terrSize();terrFit();terrUI();
 TERR.fog=[sc.fog.near,sc.fog.far];sc.fog.near=1e5;sc.fog.far=2e5;
}
function terrClose(){
 if(!TERR.active)return;
 TERR.active=false;TERR.drag=null;TERR.pinch=null;TERR.ptr.clear();
 if(TERR.fog){sc.fog.near=TERR.fog[0];sc.fog.far=TERR.fog[1];TERR.fog=null;}
 document.body.classList.remove('terr');$('terr').hidden=true;
}
function plotAddNew(silent){
 const vis=TERR.active?s2w(tW/2,(T_TOP+tH-T_BOT)/2):[ch.position.x,ch.position.z-14];
 for(const[w,d]of[[26,24],[22,20]]){
  const cand=[];
  for(let x=-PLOT_BOUND;x<=PLOT_BOUND;x+=2)for(let z=-PLOT_BOUND;z<=PLOT_BOUND;z+=2)cand.push([x,z,Math.hypot(x-vis[0],z-vis[1])]);
  cand.sort((a,b)=>a[2]-b[2]);
  for(const c of cand){const np=newPlot(c[0],c[1],w,d,0);if(plotValid(np)){np.id=++_pid;PLOTS.push(np);PSEL=PLOTS.length-1;TERR.mode='plot';if(TERR.active){terrUI();}return np;}}
 }
 if(!silent)toast('Nebėra laisvos vietos naujam sklypui.');
 return null;
}
// Nustatomas įvažiavimas pagal artimiausią ribos tašką.
function terrSetGate(p,wx,wz){
 const l=pW2L(p,wx,wz),C=cornersLoc(p),len=edgeLens(p);let best=null;
 for(let e=0;e<4;e++){
  const a=C[e],b=C[e+1],ux=(b[0]-a[0])/len[e],uz=(b[1]-a[1])/len[e],f=_pClamp((l[0]-a[0])*ux+(l[1]-a[1])*uz,0,len[e]);
  const qx=a[0]+ux*f,qz=a[1]+uz*f,dd=Math.hypot(l[0]-qx,l[1]-qz);
  if(!best||dd<best.dd)best={e,t:f/len[e],dd};
 }
 p.gate.e=best.e;p.gate.t=best.t;gateClamp(p);
}
// ----- Atpažinimas pagal tašką -----
function terrPick(sx,sy){
 const[wx,wz]=s2w(sx,sy),k=1/ppm(),p=selPlot();
 if(p&&!plotLocked(p)){
  const l=pW2L(p,wx,wz),hw=p.w/2,hd=p.d/2,m=TERR.mode;
  if(m==='plot'){
   if(Math.hypot(l[0],l[1]+hd+40*k)<26*k)return{kind:'rot'};
   const C=28*k,E=20*k;
   const nl=Math.abs(l[0]+hw)<C,nr=Math.abs(l[0]-hw)<C,nt=Math.abs(l[1]+hd)<C,nb=Math.abs(l[1]-hd)<C;
   if(nt&&nl)return{kind:'resize',mode:'tl'};if(nt&&nr)return{kind:'resize',mode:'tr'};
   if(nb&&nl)return{kind:'resize',mode:'bl'};if(nb&&nr)return{kind:'resize',mode:'br'};
   const inX=Math.abs(l[0])<hw+E,inZ=Math.abs(l[1])<hd+E,c=[];
   if(inZ&&Math.abs(l[0]+hw)<E)c.push(['l',Math.abs(l[0]+hw)]);if(inZ&&Math.abs(l[0]-hw)<E)c.push(['r',Math.abs(l[0]-hw)]);
   if(inX&&Math.abs(l[1]+hd)<E)c.push(['t',Math.abs(l[1]+hd)]);if(inX&&Math.abs(l[1]-hd)<E)c.push(['b',Math.abs(l[1]-hd)]);
   if(c.length){c.sort((a,b)=>a[1]-b[1]);return{kind:'resize',mode:c[0][0]};}
   if(Math.abs(l[0])<hw&&Math.abs(l[1])<hd)return{kind:'move'};
  }else if(m==='gate'){
   const dEdge=Math.min(Math.abs(Math.abs(l[0])-hw),Math.abs(Math.abs(l[1])-hd));
   if(dEdge<32*k&&Math.abs(l[0])<hw+32*k&&Math.abs(l[1])<hd+32*k)return{kind:'gate'};
  }else if(m==='house'&&p.house){
   const h=p.house,dm=houseDimsOf(plotCfg(p)),hl=_irot(h.rot,l[0]-h.lx,l[1]-h.lz);
   if(Math.hypot(hl[0]-(dm.xl+dm.xr)/2,hl[1]-(dm.zb-40*k))<26*k)return{kind:'hrot'};
   if(fpSD(dm.poly,hl[0],hl[1])>-.6)return{kind:'hmove'};
  }
 }
 for(let i=PLOTS.length-1;i>=0;i--){
  const q=PLOTS[i],l=pW2L(q,wx,wz);
  if(Math.abs(l[0])<q.w/2&&Math.abs(l[1])<q.d/2)return i===PSEL?{kind:'pan'}:{kind:'select',idx:i};
 }
 return{kind:'pan'};
}
function terrBegin(e){
 const pk=terrPick(e.clientX,e.clientY),[wx,wz]=s2w(e.clientX,e.clientY);
 if(pk.kind==='select'){PSEL=pk.idx;terrUI();const p=selPlot();if(TERR.mode==='plot'&&!plotLocked(p))pk.kind='move';else pk.kind='pan';}
 const p=selPlot();
 const dr={id:e.pointerId,kind:pk.kind,mode:pk.mode,sx:e.clientX,sy:e.clientY,wx,wz,cx:TERR.cx,cz:TERR.cz};
 if(p){dr.p0={cx:p.cx,cz:p.cz,w:p.w,d:p.d,rot:p.rot};
  if(p.house){dr.h0={lx:p.house.lx,lz:p.house.lz,rot:p.house.rot,wx:houseWorldOf(p).x,wz:houseWorldOf(p).z};}}
 TERR.drag=dr;
 if(dr.kind==='gate')terrSetGate(p,wx,wz);
 terrUI();
}
function terrMove(e){
 const dr=TERR.drag;if(!dr||dr.id!==e.pointerId)return;
 const k=ppm(),p=selPlot(),[wx,wz]=s2w(e.clientX,e.clientY);
 if(dr.kind==='pan'){TERR.cx=dr.cx-(e.clientX-dr.sx)/k;TERR.cz=dr.cz-(e.clientY-dr.sy)/k;return;}
 if(!p)return;
 const dwx=wx-dr.wx,dwz=wz-dr.wz,o=dr.p0;
 const keep={cx:p.cx,cz:p.cz,w:p.w,d:p.d,rot:p.rot,lx:p.house&&p.house.lx,lz:p.house&&p.house.lz,hr:p.house&&p.house.rot};
 const undo=()=>{p.cx=keep.cx;p.cz=keep.cz;p.w=keep.w;p.d=keep.d;p.rot=keep.rot;if(p.house){p.house.lx=keep.lx;p.house.lz=keep.lz;p.house.rot=keep.hr;}};
 if(dr.kind==='move'){
  p.cx=Math.round(o.cx+dwx);p.cz=Math.round(o.cz+dwz);
  if(!plotValid(p))undo();
 }else if(dr.kind==='rot'){
  let a=Math.atan2(-(wx-p.cx),-(wz-p.cz));
  const q=Math.PI/2,nr=Math.round(a/q)*q;if(Math.abs(a-nr)<.05)a=nr;
  p.rot=_norm(a);if(!plotValid(p))undo();
 }else if(dr.kind==='resize'){
  const l=_irot(o.rot,dwx,dwz),m=dr.mode;let w1=o.w,d1=o.d,cxl=0,czl=0;
  if(m.includes('l')){w1=_pClamp(Math.round(o.w-l[0]),PLOT_MIN_W,PLOT_MAX);cxl=o.w/2-w1/2;}
  else if(m.includes('r')){w1=_pClamp(Math.round(o.w+l[0]),PLOT_MIN_W,PLOT_MAX);cxl=-o.w/2+w1/2;}
  if(m.includes('t')){d1=_pClamp(Math.round(o.d-l[1]),PLOT_MIN_D,PLOT_MAX);czl=o.d/2-d1/2;}
  else if(m.includes('b')){d1=_pClamp(Math.round(o.d+l[1]),PLOT_MIN_D,PLOT_MAX);czl=-o.d/2+d1/2;}
  const c=_rot(o.rot,cxl,czl);p.w=w1;p.d=d1;p.cx=o.cx+c[0];p.cz=o.cz+c[1];
  if(dr.h0){const nl=pW2L(p,dr.h0.wx,dr.h0.wz);p.house.lx=nl[0];p.house.lz=nl[1];}
  if(!plotValid(p)||(p.house&&!plotHouseFit(p,false)))undo();else gateClamp(p);
 }else if(dr.kind==='gate'){terrSetGate(p,wx,wz);}
 else if(dr.kind==='hmove'&&p.house){
  const l=_irot(p.rot,dwx,dwz);p.house.lx=Math.round((dr.h0.lx+l[0])*2)/2;p.house.lz=Math.round((dr.h0.lz+l[1])*2)/2;
  plotHouseFit(p,true);
 }else if(dr.kind==='hrot'&&p.house){
  const hc=pL2W(p,p.house.lx,p.house.lz);let a=Math.atan2(-(wx-hc[0]),-(wz-hc[1]))-p.rot;
  const q=Math.PI/2,nr=Math.round(a/q)*q;if(Math.abs(_norm(a-nr))<.05)a=nr;
  p.house.rot=_norm(a);if(!plotHouseFit(p,true))undo();
 }
 terrUI();
}
tcv.addEventListener('pointerdown',e=>{
 e.preventDefault();tcv.setPointerCapture(e.pointerId);TERR.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(TERR.ptr.size===2){
  TERR.drag=null;const[a,b]=[...TERR.ptr.values()];
  TERR.pinch={d0:Math.hypot(a.x-b.x,a.y-b.y)||1,hh0:TERR.hh,an:s2w((a.x+b.x)/2,(a.y+b.y)/2)};
 }else if(TERR.ptr.size===1)terrBegin(e);
});
tcv.addEventListener('pointermove',e=>{
 const pt=TERR.ptr.get(e.pointerId);if(!pt)return;pt.x=e.clientX;pt.y=e.clientY;
 if(TERR.pinch&&TERR.ptr.size>=2){
  const[a,b]=[...TERR.ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y)||1,mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  TERR.hh=_pClamp(TERR.pinch.hh0*TERR.pinch.d0/d,14,110);
  TERR.cx=TERR.pinch.an[0]-(mx-tW/2)/ppm();TERR.cz=TERR.pinch.an[1]-(my-tH/2)/ppm();return;
 }
 terrMove(e);
});
const _terrUp=e=>{
 TERR.ptr.delete(e.pointerId);if(TERR.ptr.size<2)TERR.pinch=null;
 if(TERR.drag&&TERR.drag.id===e.pointerId)TERR.drag=null;
 if(TERR.ptr.size===1)TERR.drag=null;
 terrUI();
};
tcv.addEventListener('pointerup',_terrUp);tcv.addEventListener('pointercancel',_terrUp);
tcv.addEventListener('wheel',e=>{e.preventDefault();terrZoom(Math.exp(e.deltaY*.0015),e.clientX,e.clientY);},{passive:false});

// ----- Mygtukai -----
function terrStep(axis,delta){
 const p=selPlot();if(!p||plotLocked(p))return;
 const o={cx:p.cx,cz:p.cz,w:p.w,d:p.d,lx:p.house&&p.house.lx,lz:p.house&&p.house.lz},hw=p.house?houseWorldOf(p):null;
 if(axis==='w')p.w=_pClamp(p.w+delta,PLOT_MIN_W,PLOT_MAX);else p.d=_pClamp(p.d+delta,PLOT_MIN_D,PLOT_MAX);
 if(p.house){const l=pW2L(p,hw.x,hw.z);p.house.lx=l[0];p.house.lz=l[1];}
 if(!plotValid(p)||(p.house&&!plotHouseFit(p,false))){p.cx=o.cx;p.cz=o.cz;p.w=o.w;p.d=o.d;if(p.house){p.house.lx=o.lx;p.house.lz=o.lz;}toast('Nepavyksta: sklypas atsitrenktų į kitą sklypą ar namo ribas.');}
 else gateClamp(p);
 terrUI();
}
function terrRotate(target,deg){
 const p=selPlot();if(!p||plotLocked(p))return;const da=deg*Math.PI/180;
 if(target==='house'){
  if(!p.house)return;const old=p.house.rot;p.house.rot=_norm(old+da);
  if(!plotHouseFit(p,true)){p.house.rot=old;toast('Namas netelpa pasuktas šiuo kampu.');}
 }else{
  const old=p.rot;p.rot=_norm(old+da);
  if(!plotValid(p)){p.rot=old;toast('Sklypo negalima pasukti: atsitrenktų į kitą sklypą.');}
 }
 terrUI();
}
function terrHouseAdd(){
 const p=selPlot();if(!p||plotLocked(p))return;
 p.house={lx:0,lz:0,rot:0,cfg:houseCloneCfg(houseCfg),done:[],sel:0,frozen:null,W:null};
 if(!plotHouseFit(p,true)){p.house=null;toast('Namas netelpa į šį sklypą – padidink sklypą.');return;}
 TERR.mode='house';terrUI();
}
function terrHouseDel(){
 const p=selPlot();if(!p||!p.house||plotLocked(p))return;
 if(p===PACTIVE)plotDeactivate();
 if(p.house&&p.house.frozen){sc.remove(p.house.frozen);_disposeGroup(p.house.frozen);}
 p.house=null;plotHMarksClear(p);terrUI();
}
function terrDelete(){
 const p=selPlot();if(!p)return;
 if(plotLocked(p)){toast('Šiame sklype statybos jau prasidėjo – jo šalinti negalima.');return;}
 plotDelete(p);terrUI();
}
function plotConfirmAll(){
 const keepSel=selPlot();let changed=0;
 for(const p of PLOTS){
  if(plotLocked(p))continue;
  const sig=plotSig(p);if(p.markSig===sig)continue;
  gateClamp(p);
  p.markSig=plotSig(p);p.cg={cx:p.cx,cz:p.cz,w:p.w,d:p.d,rot:p.rot,gate:{e:p.gate.e,t:p.gate.t}};
  if(p.house){const wd=houseWorldOf(p);p.house.W=wd;if(p!==PACTIVE)p.house.cfg=p.house.cfg||houseCloneCfg(houseCfg);}
  plotMarksBuild(p);plotFenceBuild(p);
  if(p.house)plotHMarksBuild(p);else plotHMarksClear(p);
  plotClearVegetation(p);changed++;
 }
 terrClose();
 // Aktyvus namas: pasirinkto sklypo (jei turi namo ribas) arba jau aktyvus.
 let target=null;
 if(keepSel&&plotReady(keepSel))target=keepSel;else if(PACTIVE&&plotReady(PACTIVE))target=PACTIVE;
 if(PACTIVE&&PACTIVE.house&&!bld&&!plotLocked(PACTIVE)&&(target===PACTIVE||!target)&&plotReady(PACTIVE)){houseRefresh();plotApplyDurations();}
 if(target&&target!==PACTIVE)plotActivate(target);
 if(keepSel&&changed&&Math.hypot(ch.position.x-keepSel.cx,ch.position.z-keepSel.cz)>Math.max(keepSel.w,keepSel.d)/2+22){
  const gi=gateInfo(keepSel);ch.position.set(gi.x-gi.nx*3.5,terrainHeight(gi.x-gi.nx*3.5,gi.z-gi.nz*3.5),gi.z-gi.nz*3.5);
  ch.rotation.y=Math.atan2(gi.nx,gi.nz);yaw=Math.atan2(gi.nx,gi.nz)+Math.PI;pit=.5;
 }
 const ready=PLOTS.filter(plotReady).length;
 if(!changed)toast('Pakeitimų nėra.');
 else if(ready)$('hint').textContent='Ribos pažymėtos siūlu. Spausk „Statyti“ – statysi aktyvų namą.';
 else{$('hint').textContent='Sklypų ribos pažymėtos. Skiltyje „Namas“ pridėk planuojamo namo ribas.';}
 if(changed)toast(ready?`Pažymėta sklypų: ${changed}. Gali statyti namą.`:`Pažymėta sklypų: ${changed}. Dar pridėk namo ribas.`,3600);
}
// Prieš statybas privalomas sklypas su namo ribomis.
function plotGate(){
 if(!bld){
  const pl=_plotUnder(ch.position.x,ch.position.z);
  if(pl&&pl!==PACTIVE&&plotReady(pl))plotActivate(pl);
 }
 if(PACTIVE&&plotReady(PACTIVE))return true;
 let best=null,bd=1e9;
 for(const p of PLOTS)if(plotReady(p)){const d=Math.hypot(p.cx-ch.position.x,p.cz-ch.position.z);if(d<bd){bd=d;best=p;}}
 if(best&&!bld){plotActivate(best);return true;}
 toast('Pirmiausia sukurk sklypą, pridėk namo ribas ir paspausk „Tvirtinti“.',3600);
 terrOpen(PLOTS.some(p=>!p.house)?'plot':'house');return false;
}
function _plotUnder(x,z){
 for(const p of PLOTS){const l=pW2L(p,x,z);if(Math.abs(l[0])<p.w/2&&Math.abs(l[1])<p.d/2)return p;}
 return null;
}
$('terrZin').onclick=()=>terrZoom(.8);$('terrZout').onclick=()=>terrZoom(1.25);$('terrCenter').onclick=terrFit;
$('terrClose').onclick=terrClose;$('terrOk').onclick=plotConfirmAll;
$('terrAdd').onclick=()=>{if(plotAddNew())terrFit();};$('terrDel').onclick=terrDelete;
$('terrWm').onclick=()=>terrStep('w',-2);$('terrWp').onclick=()=>terrStep('w',2);
$('terrDm').onclick=()=>terrStep('d',-2);$('terrDp').onclick=()=>terrStep('d',2);
$('terrRotL').onclick=()=>terrRotate('plot',-5);$('terrRotR').onclick=()=>terrRotate('plot',5);
$('terrHRotL').onclick=()=>terrRotate('house',-5);$('terrHRotR').onclick=()=>terrRotate('house',5);
$('terrHouseAdd').onclick=terrHouseAdd;$('terrHouseDel').onclick=terrHouseDel;
for(const b of document.querySelectorAll('#terrTabs button'))b.onclick=()=>{TERR.mode=b.dataset.m;terrUI();};
addEventListener('keydown',e=>{if(TERR.active&&e.code==='Escape')terrClose();});
$('plotBtn').onclick=()=>terrOpen('plot');
$('houseMove').textContent='🗺️ Sklypai ir namo vieta';
$('houseMove').onclick=()=>{$('housePanel').hidden=true;terrOpen('house');};
$('houseMoveHint').textContent='Sklypus, įvažiavimą ir namo ribas nustatai skiltyje „Teritorijos“ (prieš statybas).';

// ---------- Piešimas ----------
function _pPill(c,txt,x,y,fg,bg){
 c.font='700 12px "Roboto Condensed",sans-serif';
 const w=c.measureText(txt).width+12,h=20;
 x=_pClamp(x,w/2+4,tW-w/2-4);y=_pClamp(y,h/2+62,tH-h/2-4);
 c.fillStyle=bg||'rgba(24,32,27,.85)';c.beginPath();c.roundRect?c.roundRect(x-w/2,y-h/2,w,h,6):c.rect(x-w/2,y-h/2,w,h);c.fill();
 c.fillStyle=fg||'#f6f1e4';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y+.5);
}
const _pS=(p,x,z)=>{const q=pL2W(p,x,z);return w2s(q[0],q[1]);};
function _grip(c,sx,sy,ang,gw,gh,hot){
 c.save();c.translate(sx,sy);c.rotate(ang);c.fillStyle=hot?'#f2b441':'#fff';c.strokeStyle='rgba(20,28,24,.9)';c.lineWidth=2;
 c.beginPath();c.roundRect?c.roundRect(-gw/2,-gh/2,gw,gh,Math.min(gw,gh)/2.5):c.rect(-gw/2,-gh/2,gw,gh);c.fill();c.stroke();c.restore();
}
function terrDraw(){
 const c=tctx;c.setTransform(tDpr,0,0,tDpr,0,0);c.clearRect(0,0,tW,tH);
 const k=ppm(),order=PLOTS.map((p,i)=>i).sort((a,b)=>(a===PSEL)-(b===PSEL));
 for(const i of order){
  const p=PLOTS[i],sel=i===PSEL,lock=plotLocked(p),ang=-p.rot;
  const poly=[[-p.w/2,-p.d/2],[p.w/2,-p.d/2],[p.w/2,p.d/2],[-p.w/2,p.d/2]].map(q=>_pS(p,q[0],q[1]));
  c.beginPath();poly.forEach((q,j)=>j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();
  c.fillStyle=sel?'rgba(128,132,138,.55)':'rgba(128,132,138,.38)';c.fill();
  c.lineWidth=sel?3:1.5;c.strokeStyle=sel?'rgba(255,255,255,.97)':'rgba(255,255,255,.7)';c.stroke();
  // namo ribos
  if(p.house){
   const h=p.house,dm=houseDimsOf(plotCfg(p)),built=p===PACTIVE?done[3]:h.done[3];
   const mp=q=>{const r=_rot(h.rot,q[0],q[1]);return _pS(p,h.lx+r[0],h.lz+r[1]);};
   const hp=dm.poly.map(mp);
   if(!built){
    c.beginPath();hp.forEach((q,j)=>j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();
    c.fillStyle='rgba(242,180,65,.24)';c.fill();c.setLineDash([6,5]);c.lineWidth=2;c.strokeStyle='#f2b441';c.stroke();c.setLineDash([]);
   }
   // durų vietos (ruda)
   const ed=fpEdges(dm.poly);
   c.strokeStyle='#8a5a30';c.lineWidth=Math.max(4,.35*k);
   for(const o of fpResolveOpenings(plotCfg(p)))if(o.kind==='door'&&o.ok){
    const e=ed[o.edge],A=mp([o.x-e.tx*.9,o.z-e.tz*.9]),B=mp([o.x+e.tx*.9,o.z+e.tz*.9]);
    c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(B[0],B[1]);c.stroke();
   }
   if(sel){const ctr=_pS(p,h.lx,h.lz);_pPill(c,'🏠 Namas'+(plotReady(p)?' ✓':''),ctr[0],ctr[1],'#2b2208','rgba(242,180,65,.92)');}
   if(sel&&TERR.mode==='house'&&!lock){
    const kn=_pS(p,h.lx+_rot(h.rot,(dm.xl+dm.xr)/2,dm.zb-40/k)[0],h.lz+_rot(h.rot,(dm.xl+dm.xr)/2,dm.zb-40/k)[1]);
    const e0=mp([(dm.xl+dm.xr)/2,dm.zb]);
    c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.beginPath();c.moveTo(e0[0],e0[1]);c.lineTo(kn[0],kn[1]);c.stroke();
    _grip(c,kn[0],kn[1],0,28,28,TERR.drag&&TERR.drag.kind==='hrot');
    c.fillStyle='#222';c.font='700 15px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('↻',kn[0],kn[1]+.5);
   }
  }
  // įvažiavimas
  const gi=gateInfo(p),g0=w2s(gi.x-gi.ux*PLOT_GATE,gi.z-gi.uz*PLOT_GATE),g1=w2s(gi.x+gi.ux*PLOT_GATE,gi.z+gi.uz*PLOT_GATE);
  c.strokeStyle='#8a5a30';c.lineWidth=Math.max(5,.45*k);c.lineCap='round';c.beginPath();c.moveTo(g0[0],g0[1]);c.lineTo(g1[0],g1[1]);c.stroke();c.lineCap='butt';
  if(sel&&TERR.mode==='gate'){const gc=w2s(gi.x,gi.z);_pPill(c,'🚪 Įvažiavimas',gc[0]-gi.nx*34,gc[1]-gi.nz*34);}
  if(TERR.mode==='gate'&&sel&&!lock){c.setLineDash([8,6]);c.lineWidth=3;c.strokeStyle='#f2b441';c.beginPath();poly.forEach((q,j)=>j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.stroke();c.setLineDash([]);}
  // užrašai
  const lb=_pS(p,-p.w/2+3.5,-p.d/2+1.6);_pPill(c,(lock?'🔒 ':'')+'Sklypas '+p.id,lb[0],lb[1],sel?'#10200f':'#f6f1e4',sel?'rgba(255,255,255,.92)':'rgba(24,32,27,.7)');
  if(sel){
   if(!lock&&TERR.mode==='plot'){
    const mx=_pS(p,0,-p.d/2),my=_pS(p,p.w/2,0),mz=_pS(p,0,p.d/2),mw=_pS(p,-p.w/2,0);
    _grip(c,mx[0],mx[1],ang,34,11,TERR.drag&&TERR.drag.mode==='t');_grip(c,mz[0],mz[1],ang,34,11,TERR.drag&&TERR.drag.mode==='b');
    _grip(c,mw[0],mw[1],ang,11,34,TERR.drag&&TERR.drag.mode==='l');_grip(c,my[0],my[1],ang,11,34,TERR.drag&&TERR.drag.mode==='r');
    for(const[x,z,m]of[[-p.w/2,-p.d/2,'tl'],[p.w/2,-p.d/2,'tr'],[-p.w/2,p.d/2,'bl'],[p.w/2,p.d/2,'br']]){const q=_pS(p,x,z);_grip(c,q[0],q[1],ang,17,17,TERR.drag&&TERR.drag.mode===m);}
    // pasukimo ratukas už „galinės“ kraštinės
    const e0=_pS(p,0,-p.d/2),kn=_pS(p,0,-p.d/2-40/k);
    c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.beginPath();c.moveTo(e0[0],e0[1]);c.lineTo(kn[0],kn[1]);c.stroke();
    _grip(c,kn[0],kn[1],0,28,28,TERR.drag&&TERR.drag.kind==='rot');
    c.fillStyle='#222';c.font='700 15px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('↻',kn[0],kn[1]+.5);
    if(TERR.drag&&TERR.drag.kind==='rot')_pPill(c,_deg(p.rot)+'°',kn[0],kn[1]-26,'#2b2208','#f2b441');
    const tp=_pS(p,0,-p.d/2+3),rp=_pS(p,p.w/2-3.5,0);
    _pPill(c,p.w+' m',tp[0],tp[1]);_pPill(c,p.d+' m',rp[0],rp[1]);
   }
  }
 }
 // objektai
 for(const[p,t]of[[ch.position,'🧍 Tu'],[car.position,'🚙 Visureigis'],[dozer.position,'🚜 Buldozeris']]){
  const[sx,sy]=w2s(p.x,p.z);if(sx>-40&&sx<tW+40&&sy>-40&&sy<tH+40)_pPill(c,t,sx,sy-14);
 }
}
function terrFrame(dt){
 if(!TERR.active){plotTick(dt);return false;}
 const hw=tW/(2*ppm());
 topCam.left=-hw;topCam.right=hw;topCam.top=TERR.hh;topCam.bottom=-TERR.hh;topCam.updateProjectionMatrix();
 topCam.position.set(TERR.cx,200,TERR.cz);topCam.lookAt(TERR.cx,0,TERR.cz);
 hemi.intensity=.95;sun.intensity=.72;sc.background.setHex(0x8ccdf0);sc.fog.color.setHex(0x8ccdf0);
 R.render(sc,topCam);terrDraw();return true;
}
// Siūlas „išsitempia“ aplink sklypą per ~2 s; vaikštant į kitą sklypą aktyvuojamas jo namas.
let _pAuto=0;
function plotTick(dt){
 for(const p of PLOTS){
  const M=p.marks;if(!M||M.t>=1)continue;
  M.t=Math.min(1,M.t+dt/2.2);const n=M.t*M.N;
  M.stakes.count=M.tops.count=_pClamp(Math.ceil(n),0,M.N);M.str.count=M.t>=1?Math.max(0,M.N-1):_pClamp(Math.floor(n),0,Math.max(0,M.N-1));
 }
 _pAuto+=dt;
 if(_pAuto>.7){
  _pAuto=0;
  if(!bld&&!houseInside&&!inCar&&!inDozer&&PLOTS.length>1){
   const pl=_plotUnder(ch.position.x,ch.position.z);
   if(pl&&pl!==PACTIVE&&plotReady(pl)){plotActivate(pl);toast(`Sklypas ${pl.id}: aktyvus šio sklypo namas.`,2400);}
  }
 }
}

H.visible=false;
$('hint').textContent='Pirmiausia sukurk sklypą: 🗺️ Teritorijos. Vaikščiok lazdele (arba WASD), kamerą sukiok pirštu.';
houseRefresh();
