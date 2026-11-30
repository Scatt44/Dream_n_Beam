// Teritorijos: sklypo pasirinkimas vaizde iš viršaus, ribų pažymėjimas siūlu ir tvora palei sklypo ribą.
// Kraunamas po site.js. Sklypas – stačiakampis pasaulio koordinatėmis (x0..x1, z0..z1); priekis (vartai) – z1 pusėje.
'use strict';

const PLOT={x0:-12,x1:12,z0:-22,z1:0,confirmed:false};
const PLOT_MIN_W=22,PLOT_MIN_D=20,PLOT_MAX=60,PLOT_BOUND=62,PLOT_GATE=1.3;
const _pClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const plotDefault=()=>({x0:-12,x1:12,z0:-22,z1:0});
const plotLocked=()=>done.some(Boolean)||!!bld;   // statybos prasidėjo – sklypo keisti nebegalima
const _pDummy=new T.Object3D(),_pZero=new T.Matrix4().makeScale(0,0,0);

// Namas stovi sklypo viduryje pagal plotį, o gilyn pasislinkęs už vartų pusės: priekyje didesnis kiemas.
function plotHouseCenter(r,w,d){return{x:(r.x0+r.x1)/2,z:r.z0+(r.z1-r.z0-d)*.4+d/2};}
function plotHousePlace(w,d){const c=plotHouseCenter(PLOT,w,d);H.position.set(c.x,0,c.z);H.updateMatrixWorld(true);}
function plotFenceLen(){return 2*((PLOT.x1-PLOT.x0)+(PLOT.z1-PLOT.z0))-2*PLOT_GATE;}

// ---------- Tvora palei sklypo ribą (kuriama namo lokalioje sistemoje, valdoma per prog(6,p)) ----------
let FENCE=null,PATHINFO=null;
function plotBuildFence(){
 FENCE=null;
 const g=houseParts.fence,r=PLOT,ox=H.position.x,oz=H.position.z,gx=(r.x0+r.x1)/2;
 const poly=[[gx+PLOT_GATE,r.z1],[r.x1,r.z1],[r.x1,r.z0],[r.x0,r.z0],[r.x0,r.z1],[gx-PLOT_GATE,r.z1]];
 const posts=[];
 for(let i=0;i<5;i++){
  const a=poly[i],b=poly[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(len/2));
  for(let k=0;k<n;k++)posts.push({x:a[0]+(b[0]-a[0])*k/n,z:a[1]+(b[1]-a[1])*k/n});
 }
 posts.push({x:poly[5][0],z:poly[5][1]});
 const N=posts.length,spans=N-1;
 const pg=new T.BoxGeometry(.16,1.25,.16);pg.translate(0,.625,0);
 const rg=new T.BoxGeometry(.07,.12,1);
 const pm=new T.InstancedMesh(pg,houseMat(0xc8955a),N),rm=new T.InstancedMesh(rg,houseMat(0xd9aa6e),Math.max(1,spans*2));
 for(const m of[pm,rm]){m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;g.add(m);}
 // Vartai: du varčios stulpai ir pusiau atidaryti varčių lapai.
 const gate=new T.Group();gate.visible=false;g.add(gate);
 const F={posts,N,spans,pm,rm,gate,ox,oz,h:posts.map(p=>terrainHeight(p.x,p.z)),snap:false};
 for(const[idx,dir,rot]of[[0,-1,-1.2],[N-1,1,1.2]]){
  const p=posts[idx],leaf=new T.Group();leaf.position.set(p.x-ox,F.h[idx],p.z-oz);leaf.rotation.y=rot;gate.add(leaf);
  houseBox(leaf,.2,1.55,.2,0xb07a3a,0,0,0);
  for(const y of[.25,.58,.9])houseBox(leaf,1.1,.1,.04,0xd9aa6e,dir*.65,y,0);
  houseBox(leaf,.08,1.0,.05,0xd9aa6e,dir*1.15,.1,0);
 }
 FENCE=F;
}
const _fa=new T.Vector3(),_fb=new T.Vector3();
function plotFenceProg(p){
 const F=FENCE;if(!F)return;
 if(p>0&&!F.snap){F.snap=true;F.h=F.posts.map(q=>terrainHeight(q.x,q.z));}   // reljefas paimamas statybos pradžioje
 const N=F.N,n=_pClamp(p,0,1)*N;
 const cnt=_pClamp(Math.ceil(n-1e-9),0,N),rc=_pClamp(Math.ceil(n-.5-1e-9),0,F.spans);
 F.pm.count=cnt;F.rm.count=rc*2;
 for(let i=0;i<cnt;i++){
  const q=F.posts[i],gr=_pClamp(n-i,0,1);
  _pDummy.position.set(q.x-F.ox,F.h[i],q.z-F.oz);_pDummy.rotation.set(0,0,0);_pDummy.scale.set(1,Math.max(.001,gr),1);
  _pDummy.updateMatrix();F.pm.setMatrixAt(i,_pDummy.matrix);
 }
 for(let i=0;i<rc;i++){
  const a=F.posts[i],b=F.posts[i+1],gr=_pClamp(n-i-.5,0,1);
  [.38,.85].forEach((y,j)=>{
   _fa.set(a.x-F.ox,F.h[i]+y,a.z-F.oz);_fb.set(b.x-F.ox,F.h[i+1]+y,b.z-F.oz);
   const len=_fa.distanceTo(_fb);
   _pDummy.position.copy(_fa).lerp(_fb,Math.max(.001,gr)/2);
   _pDummy.lookAt(_fb.x,_fb.y,_fb.z);   // dėžės +Z išilgai skersinio
   _pDummy.scale.set(1,1,Math.max(.001,len*gr));_pDummy.updateMatrix();
   F.rm.setMatrixAt(i*2+j,_pDummy.matrix);
  });
 }
 F.pm.instanceMatrix.needsUpdate=true;F.rm.instanceMatrix.needsUpdate=true;
 F.gate.visible=p>=.97;
 plotMarksConsume(p);
}
// Statytojas eina palei tvorą (apie 1,5 m viduje sklypo) ir kala stulpus.
function plotFenceWork(p){
 const F=FENCE;if(!F)return null;
 const i=Math.min(F.N-1,Math.floor(_pClamp(p,0,1)*F.N)),q=F.posts[i],r=PLOT,e=.01;
 let nx=0,nz=0;
 if(Math.abs(q.z-r.z1)<e)nz-=1;if(Math.abs(q.z-r.z0)<e)nz+=1;
 if(Math.abs(q.x-r.x1)<e)nx-=1;if(Math.abs(q.x-r.x0)<e)nx+=1;
 const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
 return{x:q.x+nx*1.5,z:q.z+nz*1.5,fx:q.x,fz:q.z,tol:.7,tool:null,a0:-1.4,a1:.55,sp:12};
}

// ---------- Trinkelių takas nuo durų iki vartų ----------
function plotBuildPath(w,d,add){
 PATHINFO={tiles:[]};
 const gx=(PLOT.x0+PLOT.x1)/2-H.position.x,gz=PLOT.z1-H.position.z;
 for(let z=d/2+1.55;z<gz-.3;z+=.85){
  const tile=houseBox(houseParts.path,.9,.08,.75,'#bdb7ad',gx,-.02,z);add(tile);
  PATHINFO.tiles.push({x:gx+H.position.x,z:z+H.position.z});
 }
}
function plotPathWork(p){
 const T2=PATHINFO&&PATHINFO.tiles;if(!T2||!T2.length)return null;
 const t=T2[Math.min(T2.length-1,Math.floor(_pClamp(p,0,1)*T2.length))];
 return{x:t.x+1.3,z:t.z,fx:t.x,fz:t.z,tol:.6,tool:null,a0:-1.2,a1:.5,sp:10};
}
function plotApplyDurations(){
 S[6].dur=_pClamp(Math.round(plotFenceLen()/3),14,100);
 const n=PATHINFO&&PATHINFO.tiles?PATHINFO.tiles.length:10;
 S[7].dur=_pClamp(Math.round(n*.6),8,40);
}

// ---------- Ribų žymėjimas siūlu ant kuoliukų ----------
let PMARK=null;
function plotMarksClear(){
 if(!PMARK)return;
 sc.remove(PMARK.g);
 PMARK.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});
 PMARK=null;
}
function plotMarksBuild(){
 plotMarksClear();
 const r=PLOT,gx=(r.x0+r.x1)/2,cs=[[gx,r.z1],[r.x1,r.z1],[r.x1,r.z0],[r.x0,r.z0],[r.x0,r.z1],[gx,r.z1]],pts=[];
 let s=0;
 for(let i=0;i<5;i++){
  const a=cs[i],b=cs[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(len/3));
  for(let k=0;k<n;k++)pts.push({x:a[0]+(b[0]-a[0])*k/n,z:a[1]+(b[1]-a[1])*k/n,s:s+len*k/n});
  s+=len;
 }
 const N=pts.length;pts.forEach(q=>q.h=terrainHeight(q.x,q.z));
 const g=new T.Group();g.name='plot-boundary-string';
 const sg=new T.BoxGeometry(.07,.95,.07);sg.translate(0,.475,0);
 const tg=new T.BoxGeometry(.14,.2,.14);tg.translate(0,.1,0);
 const lg=new T.BoxGeometry(.03,.03,1);
 const stakes=new T.InstancedMesh(sg,houseMat(0xc9a066,.9),N),tops=new T.InstancedMesh(tg,houseMat(0xff6a00,.7),N),str=new T.InstancedMesh(lg,houseMat(0xfff1b8,.8),N);
 for(const m of[stakes,tops,str]){m.castShadow=true;m.frustumCulled=false;m.count=0;g.add(m);}
 pts.forEach((q,i)=>{
  _pDummy.rotation.set(0,0,0);_pDummy.scale.set(1,1,1);
  _pDummy.position.set(q.x,q.h,q.z);_pDummy.updateMatrix();stakes.setMatrixAt(i,_pDummy.matrix);
  _pDummy.position.set(q.x,q.h+.8,q.z);_pDummy.updateMatrix();tops.setMatrixAt(i,_pDummy.matrix);
  const b=pts[(i+1)%N];
  _fa.set(q.x,q.h+.88,q.z);_fb.set(b.x,b.h+.88,b.z);
  _pDummy.position.copy(_fa).add(_fb).multiplyScalar(.5);_pDummy.lookAt(_fb.x,_fb.y,_fb.z);
  _pDummy.scale.set(1,1,_fa.distanceTo(_fb));_pDummy.updateMatrix();str.setMatrixAt(i,_pDummy.matrix);
 });
 sc.add(g);
 PMARK={g,pts,N,stakes,tops,str,t:0,zeroed:0,fenceLen:plotFenceLen()};
}
// Siūlas „išsitempia“ aplink sklypą per ~2 s.
function plotTick(dt){
 const M=PMARK;if(!M||M.t>=1)return;
 M.t=Math.min(1,M.t+dt/2.2);
 const n=M.t*M.N;
 M.stakes.count=M.tops.count=_pClamp(Math.ceil(n),0,M.N);
 M.str.count=M.t>=1?M.N:_pClamp(Math.floor(n),0,M.N);
}
// Kai tvora pastatyta iki tam tikro taško, ten kuoliukai ir siūlas nebereikalingi.
function plotMarksConsume(p){
 const M=PMARK;if(!M)return;
 if(p>=1){M.g.visible=false;return;}
 M.g.visible=true;
 const db=PLOT_GATE+_pClamp(p,0,1)*M.fenceLen;
 let c=0;while(c<M.N&&M.pts[c].s<db-1.2)c++;
 if(c>M.zeroed){
  for(let i=M.zeroed;i<c;i++){M.stakes.setMatrixAt(i,_pZero);M.tops.setMatrixAt(i,_pZero);M.str.setMatrixAt(i,_pZero);}
  M.zeroed=c;
  M.stakes.instanceMatrix.needsUpdate=M.tops.instanceMatrix.needsUpdate=M.str.instanceMatrix.needsUpdate=true;
 }
}
function plotClearVegetation(){
 if(typeof _natureEraseNear!=='function')return;
 const hx=H.position.x,hz=H.position.z,gx=(PLOT.x0+PLOT.x1)/2;
 _natureEraseNear(hx,hz,Math.hypot(houseDim.w/2+2.6,houseDim.d/2+2.6)+.8);          // namo vieta
 for(let z=hz+houseDim.d/2+1;z<PLOT.z1;z+=2)_natureEraseNear(gx,z,1.8);               // takas iki vartų
 if(PMARK)for(const q of PMARK.pts)_natureEraseNear(q.x,q.z,1.1);                      // tvoros linija
}

// ---------- Teritorijų žemėlapis (vaizdas iš viršaus) ----------
const TERR={active:false,locked:false,cx:0,cz:-11,hh:30,drag:null,ptr:new Map(),pinch:null,draft:null,fog:null};
const topCam=new T.OrthographicCamera(-10,10,10,-10,1,400);topCam.up.set(0,0,-1);
const tcv=$('terrCv'),tctx=tcv.getContext('2d');
let tW=1,tH=1,tDpr=1;
function terrSize(){tDpr=Math.min(devicePixelRatio||1,2);tW=innerWidth;tH=innerHeight;tcv.width=Math.round(tW*tDpr);tcv.height=Math.round(tH*tDpr);}
addEventListener('resize',()=>{if(TERR.active){terrSize();}});
const ppm=()=>tH/(2*TERR.hh);
const w2s=(x,z)=>[(x-TERR.cx)*ppm()+tW/2,(z-TERR.cz)*ppm()+tH/2];
const s2w=(sx,sy)=>[TERR.cx+(sx-tW/2)/ppm(),TERR.cz+(sy-tH/2)/ppm()];
function terrFit(){
 const r=TERR.draft,top=64,bot=TERR.locked?96:184;
 const vh=Math.max(120,tH-top-bot),pw=r.x1-r.x0+14,pd=r.z1-r.z0+14;
 TERR.hh=_pClamp(tH/(2*Math.min(vh/pd,tW/pw)),14,110);
 TERR.cx=(r.x0+r.x1)/2;
 TERR.cz=(r.z0+r.z1)/2-((top-bot)/2)/ppm();
}
function terrZoom(f,sx,sy){
 sx=sx===undefined?tW/2:sx;sy=sy===undefined?tH/2:sy;
 const[wx,wz]=s2w(sx,sy);
 TERR.hh=_pClamp(TERR.hh*f,14,110);
 TERR.cx=wx-(sx-tW/2)/ppm();TERR.cz=wz-(sy-tH/2)/ppm();
}
function terrUI(){
 const r=TERR.draft,w=r.x1-r.x0,d=r.z1-r.z0;
 $('terrInfo').textContent=TERR.locked?`Sklypas užtvirtintas: ${w} × ${d} m (${w*d} m²)`:`Sklypas: ${w} × ${d} m · ${w*d} m²`;
 $('terrW').textContent=w+' m';$('terrD').textContent=d+' m';
 $('terrHint').textContent=TERR.locked?'Statybos jau prasidėjo – sklypo keisti nebegalima.':'Tempk sklypo kraštines ar kampus. Vidų tempk, kad perkeltum. Tuščią vietą – žemėlapiui slinkti.';
 $('terr').classList.toggle('lock',TERR.locked);
}
function terrOpen(){
 if(TERR.active)return;
 if(inCar||inDozer){toast('Pirmiausia išlipk iš transporto priemonės.');return;}
 if(houseInside){toast('Pirmiausia išeik iš namo.');return;}
 TERR.locked=plotLocked();
 if(TERR.locked||PLOT.confirmed)TERR.draft={x0:PLOT.x0,x1:PLOT.x1,z0:PLOT.z0,z1:PLOT.z1};
 else if(!TERR.draft)TERR.draft=plotDefault();
 TERR.active=true;TERR.drag=null;TERR.pinch=null;TERR.ptr.clear();
 $('pn').hidden=true;$('housePanel').hidden=true;
 document.body.classList.add('terr');$('terr').hidden=false;
 terrSize();terrFit();terrUI();
 TERR.fog=[sc.fog.near,sc.fog.far];sc.fog.near=1e5;sc.fog.far=2e5;   // žemėlapyje rūko nėra
}
function terrClose(){
 if(!TERR.active)return;
 TERR.active=false;TERR.drag=null;TERR.pinch=null;TERR.ptr.clear();
 if(TERR.fog){sc.fog.near=TERR.fog[0];sc.fog.far=TERR.fog[1];TERR.fog=null;}
 document.body.classList.remove('terr');$('terr').hidden=true;
}
function plotConfirm(){
 if(TERR.locked){terrClose();return;}
 const r=TERR.draft;Object.assign(PLOT,{x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,confirmed:true});
 terrClose();
 houseRefresh();                // perkelia namą į sklypą ir perstato tvorą bei taką pagal ribas
 plotMarksBuild();plotApplyDurations();plotClearVegetation();
 const gx=(PLOT.x0+PLOT.x1)/2,pcx=gx,pcz=(PLOT.z0+PLOT.z1)/2;
 if(Math.hypot(ch.position.x-pcx,ch.position.z-pcz)>25){
  ch.position.set(gx,terrainHeight(gx,PLOT.z1+3),PLOT.z1+3);ch.rotation.y=Math.PI;yaw=0;pit=.5;
 }
 $('hint').textContent='Sklypas pažymėtas siūlu. Dabar spausk „Statyti“.';
 toast(`Sklypas užtvirtintas: ${PLOT.x1-PLOT.x0} × ${PLOT.z1-PLOT.z0} m. Ribos pažymėtos siūlu.`,3600);
}
// Prieš statybas privalomas sklypas.
function plotGate(){
 if(PLOT.confirmed)return true;
 toast('Pirmiausia pasirink ir patvirtink sklypą.',3000);
 terrOpen();return false;
}

function terrRect(init,mode,dx,dz){
 let{x0,x1,z0,z1}=init;const B=PLOT_BOUND;
 if(mode==='move'){
  const w=x1-x0,d=z1-z0,nx=_pClamp(Math.round(x0+dx),-B,B-w),nz=_pClamp(Math.round(z0+dz),-B,B-d);
  return{x0:nx,x1:nx+w,z0:nz,z1:nz+d};
 }
 if(mode.includes('l'))x0=_pClamp(Math.round(init.x0+dx),Math.max(-B,x1-PLOT_MAX),x1-PLOT_MIN_W);
 if(mode.includes('r'))x1=_pClamp(Math.round(init.x1+dx),x0+PLOT_MIN_W,Math.min(B,x0+PLOT_MAX));
 if(mode.includes('t'))z0=_pClamp(Math.round(init.z0+dz),Math.max(-B,z1-PLOT_MAX),z1-PLOT_MIN_D);
 if(mode.includes('b'))z1=_pClamp(Math.round(init.z1+dz),z0+PLOT_MIN_D,Math.min(B,z0+PLOT_MAX));
 return{x0,x1,z0,z1};
}
function terrStep(axis,delta){   // plotis / gylis ±2 m (po 1 m į abi puses)
 if(TERR.locked)return;
 const r=TERR.draft,B=PLOT_BOUND;
 if(axis==='w'){
  const w=_pClamp(r.x1-r.x0+delta,PLOT_MIN_W,PLOT_MAX),c=(r.x0+r.x1)/2;
  let x0=Math.round(c-w/2);x0=_pClamp(x0,-B,B-w);r.x0=x0;r.x1=x0+w;
 }else{
  const d=_pClamp(r.z1-r.z0+delta,PLOT_MIN_D,PLOT_MAX),c=(r.z0+r.z1)/2;
  let z0=Math.round(c-d/2);z0=_pClamp(z0,-B,B-d);r.z0=z0;r.z1=z0+d;
 }
 terrUI();
}
function terrHit(sx,sy){
 const r=TERR.draft,[ax,ay]=w2s(r.x0,r.z0),[bx,by]=w2s(r.x1,r.z1),C=28,E=20;
 const nl=Math.abs(sx-ax)<C,nr=Math.abs(sx-bx)<C,nt=Math.abs(sy-ay)<C,nb=Math.abs(sy-by)<C;
 if(nt&&nl)return'tl';if(nt&&nr)return'tr';if(nb&&nl)return'bl';if(nb&&nr)return'br';
 const inX=sx>ax-E&&sx<bx+E,inY=sy>ay-E&&sy<by+E;
 const c=[];
 if(inY&&Math.abs(sx-ax)<E)c.push(['l',Math.abs(sx-ax)]);
 if(inY&&Math.abs(sx-bx)<E)c.push(['r',Math.abs(sx-bx)]);
 if(inX&&Math.abs(sy-ay)<E)c.push(['t',Math.abs(sy-ay)]);
 if(inX&&Math.abs(sy-by)<E)c.push(['b',Math.abs(sy-by)]);
 if(c.length){c.sort((a,b)=>a[1]-b[1]);return c[0][0];}
 if(sx>ax&&sx<bx&&sy>ay&&sy<by)return'move';
 return'pan';
}
tcv.addEventListener('pointerdown',e=>{
 e.preventDefault();tcv.setPointerCapture(e.pointerId);
 TERR.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(TERR.ptr.size===2){
  TERR.drag=null;
  const[a,b]=[...TERR.ptr.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  TERR.pinch={d0:Math.hypot(a.x-b.x,a.y-b.y)||1,hh0:TERR.hh,an:s2w(mx,my)};
 }else if(TERR.ptr.size===1){
  const mode=TERR.locked?'pan':terrHit(e.clientX,e.clientY);
  TERR.drag={id:e.pointerId,mode,sx:e.clientX,sy:e.clientY,init:{...TERR.draft},cx:TERR.cx,cz:TERR.cz};
 }
});
tcv.addEventListener('pointermove',e=>{
 const p=TERR.ptr.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
 if(TERR.pinch&&TERR.ptr.size>=2){
  const[a,b]=[...TERR.ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y)||1,mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  TERR.hh=_pClamp(TERR.pinch.hh0*TERR.pinch.d0/d,14,110);
  TERR.cx=TERR.pinch.an[0]-(mx-tW/2)/ppm();TERR.cz=TERR.pinch.an[1]-(my-tH/2)/ppm();
  return;
 }
 const dr=TERR.drag;if(!dr||dr.id!==e.pointerId)return;
 const k=ppm(),dx=(e.clientX-dr.sx)/k,dz=(e.clientY-dr.sy)/k;
 if(dr.mode==='pan'){TERR.cx=dr.cx-dx;TERR.cz=dr.cz-dz;}
 else{TERR.draft=terrRect(dr.init,dr.mode,dx,dz);terrUI();}
});
const _terrUp=e=>{
 TERR.ptr.delete(e.pointerId);
 if(TERR.ptr.size<2)TERR.pinch=null;
 if(TERR.drag&&TERR.drag.id===e.pointerId)TERR.drag=null;
 if(TERR.ptr.size===1)TERR.drag=null;   // po pirštų suspaudimo nebetempiame sklypo atsitiktinai
};
tcv.addEventListener('pointerup',_terrUp);tcv.addEventListener('pointercancel',_terrUp);
tcv.addEventListener('wheel',e=>{e.preventDefault();terrZoom(Math.exp(e.deltaY*.0015),e.clientX,e.clientY);},{passive:false});
$('terrZin').onclick=()=>terrZoom(.8);
$('terrZout').onclick=()=>terrZoom(1.25);
$('terrCenter').onclick=()=>terrFit();
$('terrClose').onclick=terrClose;
$('terrOk').onclick=plotConfirm;
$('terrReset').onclick=()=>{TERR.draft=plotDefault();terrUI();terrFit();};
$('terrWm').onclick=()=>terrStep('w',-2);$('terrWp').onclick=()=>terrStep('w',2);
$('terrDm').onclick=()=>terrStep('d',-2);$('terrDp').onclick=()=>terrStep('d',2);
addEventListener('keydown',e=>{if(TERR.active&&e.code==='Escape')terrClose();});
$('plotBtn').onclick=terrOpen;
$('houseMove').textContent='🗺️ Sklypas ir namo vieta';
$('houseMove').onclick=()=>{$('housePanel').hidden=true;terrOpen();};
$('houseMoveHint').textContent='Sklypą ir namo vietą pasirenki skiltyje „Teritorijos“ (prieš statybas).';

// ---------- Piešimas ----------
function _pPill(c,txt,x,y,fg,bg){
 c.font='700 12px "Roboto Condensed",sans-serif';
 const w=c.measureText(txt).width+12,h=20;
 x=_pClamp(x,w/2+4,tW-w/2-4);y=_pClamp(y,h/2+62,tH-h/2-4);
 c.fillStyle=bg||'rgba(24,32,27,.85)';c.beginPath();c.roundRect?c.roundRect(x-w/2,y-h/2,w,h,6):c.rect(x-w/2,y-h/2,w,h);c.fill();
 c.fillStyle=fg||'#f6f1e4';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y+.5);
}
function terrDraw(){
 const c=tctx;c.setTransform(tDpr,0,0,tDpr,0,0);c.clearRect(0,0,tW,tH);
 const r=TERR.draft,[ax,ay]=w2s(r.x0,r.z0),[bx,by]=w2s(r.x1,r.z1),w=bx-ax,h=by-ay,k=ppm();
 // aplink sklypą – šiek tiek patamsinta, pats sklypas – pilkas kvadratas
 c.fillStyle='rgba(10,16,12,.26)';c.beginPath();c.rect(0,0,tW,tH);c.rect(ax,ay,w,h);c.fill('evenodd');
 c.fillStyle='rgba(128,132,138,.48)';c.fillRect(ax,ay,w,h);
 c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.95)';c.strokeRect(ax,ay,w,h);
 // būsimo namo kontūras (kol dar nestatoma – po statybų matosi pats namas)
 if(!TERR.locked){
  const hc=plotHouseCenter(r,houseDim.w,houseDim.d),[hx0,hy0]=w2s(hc.x-houseDim.w/2,hc.z-houseDim.d/2);
  c.setLineDash([6,5]);c.lineWidth=2;c.strokeStyle='#f2b441';c.fillStyle='rgba(242,180,65,.22)';
  c.fillRect(hx0,hy0,houseDim.w*k,houseDim.d*k);c.strokeRect(hx0,hy0,houseDim.w*k,houseDim.d*k);c.setLineDash([]);
  _pPill(c,'Namas',hx0+houseDim.w*k/2,hy0+houseDim.d*k/2,'#2b2208','rgba(242,180,65,.92)');
 }
 // vartai priekinėje (apatinėje) kraštinėje
 const gx=(r.x0+r.x1)/2,[g0]=w2s(gx-PLOT_GATE,r.z1),[g1]=w2s(gx+PLOT_GATE,r.z1);
 c.fillStyle='#7a5a3a';c.fillRect(g0-3,by-6,6,12);c.fillRect(g1-3,by-6,6,12);
 _pPill(c,'Vartai',(g0+g1)/2,by-22);
 // matmenys
 _pPill(c,(r.x1-r.x0)+' m',(ax+bx)/2,ay-16);
 _pPill(c,(r.z1-r.z0)+' m',ax-34,(ay+by)/2);
 // objektai
 const objs=[[ch.position,'🧍 Tu'],[car.position,'🚙 Visureigis'],[dozer.position,'🚜 Buldozeris']];
 for(const[p,t]of objs){const[sx,sy]=w2s(p.x,p.z);if(sx>-40&&sx<tW+40&&sy>-40&&sy<tH+40)_pPill(c,t,sx,sy-14);}
 // rankenos
 if(!TERR.locked){
  const act=TERR.drag&&TERR.drag.mode,on=m=>act&&act.includes(m);
  const mx=(ax+bx)/2,my=(ay+by)/2;
  const grip=(x,y,gw,gh,hot)=>{c.fillStyle=hot?'#f2b441':'#fff';c.strokeStyle='rgba(20,28,24,.9)';c.lineWidth=2;c.beginPath();c.roundRect?c.roundRect(x-gw/2,y-gh/2,gw,gh,gh/2.5):c.rect(x-gw/2,y-gh/2,gw,gh);c.fill();c.stroke();};
  grip(mx,ay,34,11,act==='t');grip(mx,by,34,11,act==='b');grip(ax,my,11,34,act==='l');grip(bx,my,11,34,act==='r');
  for(const[x,y,m]of[[ax,ay,'tl'],[bx,ay,'tr'],[ax,by,'bl'],[bx,by,'br']])grip(x,y,17,17,act===m);
 }
}
// Kviečiama iš pagrindinio ciklo: jei žemėlapis atidarytas, piešia jį vietoj žaidimo kameros.
function terrFrame(dt){
 if(!TERR.active){plotTick(dt);return false;}
 const hw=tW/(2*ppm());
 topCam.left=-hw;topCam.right=hw;topCam.top=TERR.hh;topCam.bottom=-TERR.hh;topCam.updateProjectionMatrix();
 topCam.position.set(TERR.cx,200,TERR.cz);topCam.lookAt(TERR.cx,0,TERR.cz);
 hemi.intensity=.95;sun.intensity=.72;sc.background.setHex(0x8ccdf0);sc.fog.color.setHex(0x8ccdf0);
 R.render(sc,topCam);terrDraw();
 return true;
}

$('hint').textContent='Pirmiausia pasirink sklypą: 🗺️ Teritorijos. Vaikščiok lazdele (arba WASD), kamerą sukiok pirštu.';
houseRefresh();
plotApplyDurations();
