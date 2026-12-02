// Namo kontūras (pamato forma): stačiakampių kampų daugiakampis, durų/langų angos ir stogas bet kokiai formai.
// Koordinatės – namo vietinės (m): x į dešinę, z „į priekį“. Kontūras visada centruotas ties (0,0).
// Daugiakampio kampai – 0,5 m tinklelyje, visi kampai statūs (L, T, +, U, Z ir bet kokios jų variacijos).
'use strict';

const FP_STEP=.5, FP_MINEDGE=1.5, FP_SLOPE=.5;

// ---------- Pagrindinės funkcijos ----------
function fpArea(p){let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1];}return a/2;}
function fpBBox(p){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1]);}return{x0,x1,z0,z1,w:x1-x0,d:z1-z0};}
// Sutvarko kontūrą: apvalina iki 0,5 m, šalina pasikartojančius ir tiesėje esančius kampus, nustato kryptį, centruoja.
function fpNormalize(poly){
 let p=poly.map(q=>[Math.round(q[0]/FP_STEP)*FP_STEP,Math.round(q[1]/FP_STEP)*FP_STEP]);
 let ch=true;
 while(ch&&p.length>=3){
  ch=false;
  for(let i=0;i<p.length;i++){
   const a=p[(i+p.length-1)%p.length],b=p[i],c=p[(i+1)%p.length];
   const same=a[0]===b[0]&&a[1]===b[1],col=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])===0;
   if(same||col){p.splice(i,1);ch=true;break;}
  }
 }
 if(p.length<4)return{poly:p,dx:0,dz:0};
 if(fpArea(p)>0)p.reverse();   // teigiama kryptis: išorinė normalė = (−tz, tx)
 const bb=fpBBox(p),dx=Math.round((bb.x0+bb.x1)/2/FP_STEP)*FP_STEP,dz=Math.round((bb.z0+bb.z1)/2/FP_STEP)*FP_STEP;
 return{poly:p.map(q=>[q[0]-dx,q[1]-dz]),dx,dz};
}
function fpOnEdge(p,x,z,e=1e-6){
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  if(x>=Math.min(a[0],b[0])-e&&x<=Math.max(a[0],b[0])+e&&z>=Math.min(a[1],b[1])-e&&z<=Math.max(a[1],b[1])+e)return true;
 }
 return false;
}
function fpInside(p,x,z,closed=true){
 if(closed&&fpOnEdge(p,x,z))return true;
 let c=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const a=p[i],b=p[j];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;
 }
 return c;
}
// Atstumas (L∞) iki kontūro linijos; teigiamas viduje, neigiamas išorėje.
function fpSD(p,x,z){
 let d=1e9;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  const gx=Math.max(Math.min(a[0],b[0])-x,0,x-Math.max(a[0],b[0])),gz=Math.max(Math.min(a[1],b[1])-z,0,z-Math.max(a[1],b[1]));
  d=Math.min(d,Math.max(gx,gz));
 }
 return fpInside(p,x,z)?d:-d;
}
// Euklidinis atstumas iki kontūro (kelio planavimui ir susidūrimams).
function fpDist(p,x,z){
 let d=1e9;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  const gx=Math.max(Math.min(a[0],b[0])-x,0,x-Math.max(a[0],b[0])),gz=Math.max(Math.min(a[1],b[1])-z,0,z-Math.max(a[1],b[1]));
  d=Math.min(d,Math.hypot(gx,gz));
 }
 return d;
}
function fpEdges(p){
 const out=[];
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-9,tx=(b[0]-a[0])/L,tz=(b[1]-a[1])/L;
  out.push({i,a,b,len:L,tx,tz,nx:-tz,nz:tx,cx:(a[0]+b[0])/2,cz:(a[1]+b[1])/2,rot:Math.atan2(-tz,tx),horiz:Math.abs(tx)>.5});
 }
 return out;
}
// Ar kontūras tinkamas: statūs kampai, pakankamai ilgos kraštinės, be susikirtimų ir per siaurų plyšių.
function fpValid(p){
 const n=p.length;
 if(n<4||n%2)return false;
 for(let i=0;i<n;i++){
  const a=p[i],b=p[(i+1)%n];
  if(a[0]!==b[0]&&a[1]!==b[1])return false;
  if(Math.hypot(b[0]-a[0],b[1]-a[1])<FP_MINEDGE-1e-9)return false;
 }
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  if(j===i+1||(i===0&&j===n-1))continue;
  const a=p[i],b=p[(i+1)%n],c=p[j],d=p[(j+1)%n];
  const gx=Math.max(Math.min(a[0],b[0])-Math.max(c[0],d[0]),Math.min(c[0],d[0])-Math.max(a[0],b[0]),0);
  const gz=Math.max(Math.min(a[1],b[1])-Math.max(c[1],d[1]),Math.min(c[1],d[1])-Math.max(a[1],b[1]),0);
  if(Math.hypot(gx,gz)<FP_MINEDGE-1e-9)return false;
 }
 return Math.abs(fpArea(p))>=4;
}
// Eilutės (z0..z1) kairysis ir dešinysis kontūro kraštas.
function fpBand(p,z0,z1){
 let xa=1e9,xb=-1e9;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  if(Math.max(a[1],b[1])<z0||Math.min(a[1],b[1])>z1)continue;
  xa=Math.min(xa,a[0],b[0]);xb=Math.max(xb,a[0],b[0]);
 }
 return xa>xb?null:[xa,xb];
}
// Kontūro poslinkis (smailus kampas); tinka statiems kampams.
function fpOffset(p,m){
 const E=fpEdges(p),n=p.length;
 return p.map((q,i)=>{const e0=E[(i+n-1)%n],e1=E[i];return[q[0]+(e0.nx+e1.nx)*m,q[1]+(e0.nz+e1.nz)*m];});
}

// ---------- Parengtos formos ----------
const FP_PRESETS={
 classic:[[0,0],[9,0],[9,7],[0,7]],
 wide:[[0,0],[11,0],[11,7],[0,7]],
 compact:[[0,0],[7,0],[7,7],[0,7]],
 L:[[0,0],[5,0],[5,5],[10,5],[10,10],[0,10]],
 T:[[0,0],[11,0],[11,5],[8,5],[8,10],[3,10],[3,5],[0,5]],
 plus:[[4,0],[8,0],[8,4],[12,4],[12,8],[8,8],[8,12],[4,12],[4,8],[0,8],[0,4],[4,4]]
};
function fpPreset(name){return fpNormalize(FP_PRESETS[name]||FP_PRESETS.classic).poly;}

// ---------- Durys ir langai ----------
function fpDoorW(kind){return kind==='double'?1.72:(kind==='glass'?.98:1.05);}
function fpWinDims(kind){return{wide:kind==='small'?.85:kind==='panoramic'?2.45:1.45,high:kind==='small'?.95:kind==='panoramic'?1.55:1.3};}
// Numatytos angos: durys ant ilgiausios priekinės (+z) sienos, langai kas ~3 m kitose sienose.
function fpDefaultOpenings(poly,cfg){
 const E=fpEdges(poly),doors=[],windows=[];
 let best=null;
 for(const e of E)if(e.nz>.5&&e.len>=2.5&&(!best||e.len>best.len+1e-6||(Math.abs(e.len-best.len)<1e-6&&e.cz>best.cz)))best=e;
 if(!best)for(const e of E)if(e.len>=2.5&&(!best||e.len>best.len))best=e;
 const dw=fpDoorW(cfg&&cfg.door||'wood');
 if(best)doors.push({x:best.cx,z:best.cz});
 for(const e of E){
  const n=e.len<2.8?0:Math.max(1,Math.round(e.len/3.2));
  for(let k=0;k<n;k++){
   const u=(k+.5)*e.len/n;
   if(e===best&&Math.abs(u-e.len/2)<dw/2+1.0)continue;
   windows.push({x:e.a[0]+e.tx*u,z:e.a[1]+e.tz*u});
  }
 }
 return{doors,windows};
}
// Angų išdėstymas pagal sienas: kiekviena anga „prilipinama“ prie artimiausios sienos ir patikrinama.
function fpResolveOpenings(cfg){
 const E=fpEdges(cfg.poly),dw=fpDoorW(cfg.door),wd=fpWinDims(cfg.window),M=.45;
 const items=[];
 const place=(o,kind,idx)=>{
  let be=null,bd=1e9;
  for(const e of E){
   const u=Math.max(0,Math.min(e.len,(o.x-e.a[0])*e.tx+(o.z-e.a[1])*e.tz));
   const px=e.a[0]+e.tx*u,pz=e.a[1]+e.tz*u,d=Math.hypot(o.x-px,o.z-pz);
   if(d<bd){bd=d;be=e;}
  }
  const half=(kind==='door'?dw+.24:wd.wide+.1)/2;
  let u=(o.x-be.a[0])*be.tx+(o.z-be.a[1])*be.tz,ok=true;
  const lo=M+half,hi=be.len-M-half;
  if(hi<lo)ok=false;else u=Math.max(lo,Math.min(hi,u));
  items.push({kind,idx,edge:be.i,u,half,ok,x:be.a[0]+be.tx*u,z:be.a[1]+be.tz*u,nx:be.nx,nz:be.nz});
 };
 (cfg.doors||[]).forEach((o,i)=>place(o,'door',i));
 (cfg.windows||[]).forEach((o,i)=>place(o,'window',i));
 // Persidengimas: durys turi pirmenybę, tada langai pagal eilę.
 const taken={};
 for(const kind of['door','window'])for(const it of items.filter(q=>q.kind===kind&&q.ok)){
  const arr=taken[it.edge]||(taken[it.edge]=[]);
  if(arr.some(o=>Math.abs(o.u-it.u)<o.half+it.half+.05))it.ok=false;else arr.push(it);
 }
 return items;
}

// ---------- Stogas ----------
// Kontūras suskaidomas į persidengiančius stačiakampius (didžiausi pirmiau); kiekvienas gauna dvišlaitį stogą,
// šoninės dalys įsiskverbia į pagrindinę iki jos kraigo. Keturšlaitis stogas – tikslus (L∞ atstumo) visoms formoms.
function fpRects(poly){
 const xs=[...new Set(poly.map(q=>q[0]))].sort((a,b)=>a-b),zs=[...new Set(poly.map(q=>q[1]))].sort((a,b)=>a-b);
 const nx=xs.length-1,nz=zs.length-1,cell=[];
 for(let i=0;i<nx;i++){cell[i]=[];for(let j=0;j<nz;j++)cell[i][j]=fpInside(poly,(xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2,false)?1:0;}
 const S=Array.from({length:nx+1},()=>Array(nz+1).fill(0));
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)S[i+1][j+1]=cell[i][j]+S[i][j+1]+S[i+1][j]-S[i][j];
 const cnt=(i0,i1,j0,j1)=>S[i1+1][j1+1]-S[i0][j1+1]-S[i1+1][j0]+S[i0][j0];
 const full=(i0,i1,j0,j1)=>i0>=0&&j0>=0&&i1<nx&&j1<nz&&cnt(i0,i1,j0,j1)===(i1-i0+1)*(j1-j0+1);
 const cand=[];
 for(let i0=0;i0<nx;i0++)for(let i1=i0;i1<nx;i1++)for(let j0=0;j0<nz;j0++)for(let j1=j0;j1<nz;j1++){
  if(!full(i0,i1,j0,j1))continue;
  if(full(i0-1,i1,j0,j1)||full(i0,i1+1,j0,j1)||full(i0,i1,j0-1,j1)||full(i0,i1,j0,j1+1))continue;
  cand.push({i0,i1,j0,j1,x0:xs[i0],x1:xs[i1+1],z0:zs[j0],z1:zs[j1+1],area:(xs[i1+1]-xs[i0])*(zs[j1+1]-zs[j0])});
 }
 const cov=Array.from({length:nx},()=>Array(nz).fill(0)),out=[];
 for(;;){
  let best=null,bs=-1;
  for(const c of cand){
   let u=0;for(let i=c.i0;i<=c.i1;i++)for(let j=c.j0;j<=c.j1;j++)if(cell[i][j]&&!cov[i][j])u++;
   if(!u)continue;
   const sc=c.area+u*1e-3;if(sc>bs){bs=sc;best=c;}
  }
  if(!best)break;
  for(let i=best.i0;i<=best.i1;i++)for(let j=best.j0;j<=best.j1;j++)cov[i][j]=1;
  out.push(best);
 }
 // Kraigo kryptis ir šoninių dalių sutrumpinimas.
 out.forEach((r,k)=>{
  const wx=r.x1-r.x0,wz=r.z1-r.z0;
  if(wx>wz+1e-9)r.axis='x';else if(wz>wx+1e-9)r.axis='z';
  else{
   r.axis='x';
   for(let q=0;q<k;q++){const Q=out[q];if(r.x0<Q.x1&&r.x1>Q.x0&&r.z0<Q.z1&&r.z1>Q.z0){r.axis=Q.axis==='x'?'z':'x';break;}}
  }
  r.sx0=r.x0;r.sx1=r.x1;r.sz0=r.z0;r.sz1=r.z1;
 });
 const e=1e-9;
 out.forEach((r,k)=>{
  for(let q=0;q<k;q++){
   const Q=out[q];
   if(Q.axis===r.axis)continue;
   if(!(r.x0<Q.x1&&r.x1>Q.x0&&r.z0<Q.z1&&r.z1>Q.z0))continue;
   if(r.axis==='x'){
    const qc=(Q.x0+Q.x1)/2;
    if(r.x0<Q.x0-e&&r.x1<=Q.x1+e)r.sx1=Math.min(r.sx1,qc);
    else if(r.x1>Q.x1+e&&r.x0>=Q.x0-e)r.sx0=Math.max(r.sx0,qc);
   }else{
    const qc=(Q.z0+Q.z1)/2;
    if(r.z0<Q.z0-e&&r.z1<=Q.z1+e)r.sz1=Math.min(r.sz1,qc);
    else if(r.z1>Q.z1+e&&r.z0>=Q.z0-e)r.sz0=Math.max(r.sz0,qc);
   }
  }
 });
 return out;
}
// Stogo modelis: H(x,z) – aukštis virš sienų viršaus (0 ties siena, neigiamas karnize), SD ≥ −ov – stogo plotas.
function fpRoofModel(poly,kind){
 const flat=kind==='flat',ov=flat?.25:.5,s=FP_SLOPE,e=1e-6;
 let H;
 if(kind==='hip'||flat){
  H=flat?()=>0:(x,z)=>s*fpSD(poly,x,z);
 }else{
  const rects=fpRects(poly);
  const g=(r,x,z)=>r.axis==='x'?s*Math.min(z-r.z0,r.z1-z):s*Math.min(x-r.x0,r.x1-x);
  H=(x,z)=>{
   const inn=fpInside(poly,x,z,true),m=inn?0:ov;
   let b=-1e9;
   for(const r of rects){
    if(x>=r.sx0-m-e&&x<=r.sx1+m+e&&z>=r.sz0-m-e&&z<=r.sz1+m+e)b=Math.max(b,g(r,x,z));
   }
   return b<-1e8?-s*ov:b;
  };
 }
 return{kind,ov,H,rects:null,thick:flat?.24:.12};
}
// Stogo tinklas: kvadratinis tinklelis (0,25 m), kiekvienas langelis dalijamas išilgai lūžio linijos.
// Langeliai surikiuoti nuo karnizo į kraigą (didėjančiu aukščiu), kad dangą būtų galima dėti iš apačios į viršų (setDrawRange).
function fpRoofGeometry(poly,kind,rc){
 const M=fpRoofModel(poly,kind),st=.25,ov=M.ov,bb=fpBBox(poly);
 const i0=Math.round((bb.x0-ov)/st),i1=Math.round((bb.x1+ov)/st),j0=Math.round((bb.z0-ov)/st),j1=Math.round((bb.z1+ov)/st);
 const nx=i1-i0,nz=j1-j0,cache=new Map();
 const flat=kind==='flat',top=flat?M.thick:0;
 const hv=(i,j)=>{const k=i*100003+j;let v=cache.get(k);if(v===undefined){v=top+M.H(i*st,j*st);cache.set(k,v);}return v;};
 const inc=Array.from({length:nx},()=>Array(nz).fill(false));
 for(let a=0;a<nx;a++)for(let b=0;b<nz;b++)inc[a][b]=fpSD(poly,(i0+a+.5)*st,(j0+b+.5)*st)>=-ov+1e-6;
 let cur=null;
 const tri=(a,b,c)=>cur.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
 const V=(i,j)=>[i*st,hv(i,j),j*st];
 const isInc=(a,b)=>a>=0&&b>=0&&a<nx&&b<nz&&inc[a][b];
 const cells=[];
 for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
  if(!inc[a][b])continue;
  cur=[];
  const i=i0+a,j=j0+b,A=V(i,j),B=V(i+1,j),C=V(i+1,j+1),D=V(i,j+1);
  const hc=top+M.H((i+.5)*st,(j+.5)*st),e1=Math.abs((A[1]+C[1])/2-hc),e2=Math.abs((B[1]+D[1])/2-hc);
  if(e1<=e2){tri(A,D,C);tri(A,C,B);}else{tri(A,D,B);tri(B,D,C);}
  // Karnizo juostelė (storis) palei stogo kraštą.
  const t=M.thick,edge=(p,q)=>{tri(p,q,[q[0],q[1]-t,q[2]]);tri(p,[q[0],q[1]-t,q[2]],[p[0],p[1]-t,p[2]]);};
  if(!isInc(a,b-1))edge(B,A);
  if(!isInc(a,b+1))edge(D,C);
  if(!isInc(a-1,b))edge(A,D);
  if(!isInc(a+1,b))edge(C,B);
  cells.push({x:(i+.5)*st,z:(j+.5)*st,h:hc,f:cur});
 }
 cells.sort((p,q)=>(Math.round(p.h*100)-Math.round(q.h*100))||(p.x-q.x)||(p.z-q.z));
 const P=[],ends=[];
 for(const c of cells){for(const v of c.f)P.push(v);ends.push(P.length/3);delete c.f;}
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
 g.computeVertexNormals();
 return{geo:g,model:M,cells,ends};
}
// Sienos viršaus aukštis (virš sienų viršaus), kiek leidžia stogas, taške (x,z) ant sienos linijos.
function fpWallTop(model,x,z){return model.H(x,z);}
// Taškas kontūro viduje, kuo toliau nuo sienų (pvz., kur pastatyti veikėją vidaus režime).
function fpCenterPoint(poly){
 const bb=fpBBox(poly);let best=[0,0],bs=-1e9;
 for(let x=bb.x0;x<=bb.x1+1e-9;x+=.5)for(let z=bb.z0;z<=bb.z1+1e-9;z+=.5){const s=fpSD(poly,x,z);if(s>bs+1e-9){bs=s;best=[x,z];}}
 return best;
}
function fpPresetName(poly){
 const key=JSON.stringify(fpNormalize(poly).poly);
 for(const k of Object.keys(FP_PRESETS))if(JSON.stringify(fpPreset(k))===key)return k;
 return 'custom';
}
