// Namo redaktorius: pasirenkama vieta, forma (daugiakampis), durys, langai, stogas ir spalvos.
'use strict';
const P=[[],[],[],[],[],[],[],[]], H=new T.Group();
const houseDim={w:9,d:7};
let buildLift=0,RF=null;   // statytojo aukštis ant pastolių (m)
H.name='editable-house'; H.position.set(0,0,-12); sc.add(H);
const houseCfg={shape:'classic',poly:fpPreset('classic'),doors:[],windows:[],door:'wood',window:'large',roof:'gable',
 wallColor:'#b5523b',doorColor:'#70452c',windowColor:'#8fd0ff',roofColor:'#8f382e'};
{const o=fpDefaultOpenings(houseCfg.poly,houseCfg);houseCfg.doors=o.doors;houseCfg.windows=o.windows;}
// Gilios kopijos (kontūras ir angos – masyvai, todėl negalima dalintis nuorodomis tarp sklypų).
function houseCloneCfg(c){return{...c,poly:c.poly.map(q=>[q[0],q[1]]),doors:c.doors.map(o=>({x:o.x,z:o.z})),windows:c.windows.map(o=>({x:o.x,z:o.z}))};}
function houseApplyCfg(src){Object.assign(houseCfg,houseCloneCfg(src));}
let houseInside=false, housePlaceMode=false;
const houseParts={walls:new T.Group(),windows:new T.Group(),doors:new T.Group(),roof:new T.Group(),base:new T.Group(),fence:new T.Group(),path:new T.Group()};
Object.values(houseParts).forEach(g=>H.add(g));
function houseMat(hex,rough=.82){return new T.MeshStandardMaterial({color:lin(hex),roughness:rough,metalness:0})}
function houseBox(parent,w,h,d,color,x,y,z,opts={}){
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),houseMat(color));
 m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function houseClear(g){
 while(g.children.length){
  const o=g.children[g.children.length-1];
  g.remove(o);
  o.traverse?.(node=>{
   if(node.geometry)node.geometry.dispose();
   if(node.material){
    if(Array.isArray(node.material))node.material.forEach(m=>m.dispose());
    else node.material.dispose();
   }
  });
 }
}
function houseWindow(parent,x,yc,z,rotY,wide,high,wi){
 const g=new T.Group();g.position.set(x,yc,z);g.rotation.y=rotY||0;g.userData.wall=wi;parent.add(g);
 const frame=.10, depth=.16;
 const fc='#f0e8dc';
 // Stiklas ir visi rėmai centruojami lango grupės atžvilgiu.
 const glass=new T.Mesh(new T.BoxGeometry(wide-frame*2,high-frame*2,.055),houseMat(houseCfg.windowColor,.22));
 glass.material.transparent=true;glass.material.opacity=.72;g.add(glass);
 houseBox(g,wide,frame,depth,fc,0,-high/2,0);             // apatinis rėmas
 houseBox(g,wide,frame,depth,fc,0,high/2-frame,0);       // viršutinis rėmas
 houseBox(g,frame,high-2*frame,depth,fc,-wide/2+frame/2,-high/2+frame,0);
 houseBox(g,frame,high-2*frame,depth,fc, wide/2-frame/2,-high/2+frame,0);
 if(houseCfg.window==='classic'){
  houseBox(g,.055,high-2*frame,.06,fc,0,-high/2+frame, -.025);
  houseBox(g,wide-2*frame,.055,.06,fc,-wide/2+frame,high/2-.5*high, -.025);
 }
 houseBox(g,wide+.14,.07,.34,fc,0,-high/2-.07,.04);       // išorinė palangė
 g.userData.s=g.scale.clone();
 g.visible=false;
 P[4].push(g);
 return g;
}
// Lango matmenys priderinami prie plytų eilių, kad anga sutaptų su mūro siūlėmis.
function houseWindowDims(ch,y){
 const k=houseCfg.window, wide=k==='small'?.85:k==='panoramic'?2.45:1.45;
 const hN=k==='small'?.95:k==='panoramic'?1.55:1.3;
 const rows=Math.max(3,Math.round(hN/ch));
 const sill=Math.max(2,Math.round((1.6-hN/2)/ch));
 return {wide,rows,sill,high:rows*ch,yc:y+(sill+rows/2)*ch};
}
function houseDoors(){
 // Kiekvienos durys – atskira grupė, pastatyta ant savo sienos (x – palei sieną, z – į lauką).
 const items=fpResolveOpenings(houseCfg).filter(o=>o.ok&&o.kind==='door'),E=fpEdges(houseCfg.poly);
 for(const it of items){
  const e=E[it.edge],g=new T.Group();
  g.position.set(it.x,0,it.z);g.rotation.y=e.rot;g.userData.wall=it.edge;houseParts.doors.add(g);
  const col=houseCfg.doorColor,doorW=fpDoorW(houseCfg.door),doorH=2.12,bottom=FOUND_H;
  const jamb=.12,frame='#eee5d8',wallFront=.125,frameZ=wallFront+.075,leafZ=wallFront+.025;
  if(houseCfg.door==='double'){
   const leafW=(doorW-.045)/2;
   houseBox(g,leafW,doorH,.075,col,-leafW/2-.0225,bottom,leafZ);
   houseBox(g,leafW,doorH,.075,col, leafW/2+.0225,bottom,leafZ);
   houseBox(g,.045,doorH-.04,.035,'#d8b77a',0,bottom+.02,leafZ-.055);
  }else{
   houseBox(g,doorW,doorH,.075,col,0,bottom,leafZ);
   if(houseCfg.door==='glass'){
    const pane=new T.Mesh(new T.BoxGeometry(.56,1.35,.025),houseMat(houseCfg.windowColor,.2));
    pane.material.transparent=true;pane.material.opacity=.78;
    pane.position.set(0,bottom+1.05,leafZ-.052);g.add(pane);
   }else{
    houseBox(g,.10,.10,.025,'#d8b77a',doorW*.30,bottom+1.02,leafZ-.052);
    houseBox(g,.68,.045,.025,'#9b7049',0,bottom+.18,leafZ-.052);
   }
  }
  const outer=doorW/2+jamb/2;
  houseBox(g,jamb,doorH+.10,.16,frame,-outer,bottom-.015,frameZ);
  houseBox(g,jamb,doorH+.10,.16,frame, outer,bottom-.015,frameZ);
  houseBox(g,doorW+2*jamb,.12,.16,frame,0,bottom+doorH+.035,frameZ);
  // Slenkstis ir du betoniniai laipteliai nuo žemės iki pamato viršaus.
  const sw2=Math.max(1.35,doorW+.42);
  houseBox(g,doorW+.20,.07,.22,'#d7d0c4',0,FOUND_H-.07,wallFront+.12);
  houseBox(g,sw2,FOUND_H*.75,.5,'#a99b82',0,0,wallFront+.125+.25);
  houseBox(g,sw2,FOUND_H*.375,.5,'#a99b82',0,0,wallFront+.125+.75);
  g.visible=false;g.userData.s=g.scale.clone();
  P[4].push(g);   // durys statomos kartu su langais, todėl sienų etape lieka tuščia anga
 }
}

// ===== Plytų sienos (low-poly) =====
// Kiekviena siena – du InstancedMesh: plytos ir skiedinys tarp jų. Plytos dedamos po vieną, eilė po eilės.
const FOUND_H=.8;   // juostinio pamato aukštis – sienos prasideda nuo jo viršaus
const BRICK={rows:12,pitch:.62,gap:.03,thick:.25,mortar:.17,anim:8};
// Stogas pakeltas virš sienų viršaus (RLIFT), kad murlotas ir visas medinis karkasas liktų po stogo danga.
// RMARGIN – kiek frontono plytos paliekamos žemiau stogo plokštumos, MINH – mažiausias pjaunamos plytos aukštis.
const RLIFT=.14,RMARGIN=.012,MINH=.03;
let HW=null;
const _hm=new T.Matrix4(),_hq=new T.Quaternion(),_hp=new T.Vector3(),_hs=new T.Vector3(),_hz=new T.Vector3(0,0,1);
// Nupjauto kampo plytos forma: išorinis ir vidinis paviršiai turi nuožulnias briaunas, matosi kiekvienos plytos kontūras.
function brickGeometry(){
 const cz=.14,ix=.045,iy=.11;
 const rings=[[-.5,.5-ix,.5-iy],[-.5+cz,.5,.5],[.5-cz,.5,.5],[.5,.5-ix,.5-iy]];
 const V=[];
 for(const [z,hx,hy] of rings)V.push([-hx,-hy,z],[hx,-hy,z],[hx,hy,z],[-hx,hy,z]);
 const tris=[];
 for(let r=0;r<3;r++)for(let k=0;k<4;k++){
  const a=r*4+k,b=r*4+(k+1)%4,c=(r+1)*4+(k+1)%4,d=(r+1)*4+k;
  tris.push([a,b,c],[a,c,d]);
 }
 tris.push([0,1,2],[0,2,3],[12,13,14],[12,14,15]);
 const pos=[];
 for(let [a,b,c] of tris){
  const A=V[a],B=V[b],C=V[c];
  const e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];
  const n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  const cen=[(A[0]+B[0]+C[0])/3,(A[1]+B[1]+C[1])/3,(A[2]+B[2]+C[2])/3];
  if(n[0]*cen[0]+n[1]*cen[1]+n[2]*cen[2]<0){const t=b;b=c;c=t;}
  for(const i of [a,b,c])pos.push(...V[i]);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.computeVertexNormals();
 return g;
}
// Iškilaus kūno (trikampių sąrašo) nupjovimas plokštumomis: paliekama n·p<=d, pjūvis uždengiamas. Naudojama frontonų plytoms,
// kad jų viršus būtų pripjautas kampu pagal stogo nuolydį.
function clipSolid(pos,planes){
 let tris=[];
 for(let i=0;i<pos.length;i+=9)tris.push([[pos[i],pos[i+1],pos[i+2]],[pos[i+3],pos[i+4],pos[i+5]],[pos[i+6],pos[i+7],pos[i+8]]]);
 const E=1e-7;
 for(const [nx,ny,nz,d] of planes){
  const sd=q=>nx*q[0]+ny*q[1]+nz*q[2]-d,out=[],cap=[];
  for(const t of tris){
   const poly=[];
   for(let k=0;k<3;k++){
    const a=t[k],b=t[(k+1)%3],da=sd(a),db=sd(b);
    if(da<=E)poly.push(a);
    if((da<-E&&db>E)||(da>E&&db<-E)){const f=da/(da-db);poly.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]);}
   }
   for(const q of poly)if(Math.abs(sd(q))<=E)cap.push(q);
   for(let i=1;i<poly.length-1;i++)out.push([poly[0],poly[i],poly[i+1]]);
  }
  const u=[];
  for(const q of cap)if(!u.some(w=>Math.abs(w[0]-q[0])+Math.abs(w[1]-q[1])+Math.abs(w[2]-q[2])<1e-5))u.push(q);
  if(u.length>=3){
   const c=[0,0,0];for(const q of u){c[0]+=q[0]/u.length;c[1]+=q[1]/u.length;c[2]+=q[2]/u.length;}
   const ax=Math.abs(nx)<.9?[1,0,0]:[0,1,0];
   let e1=[ny*ax[2]-nz*ax[1],nz*ax[0]-nx*ax[2],nx*ax[1]-ny*ax[0]];const l1=Math.hypot(...e1);e1=e1.map(v=>v/l1);
   const e2=[ny*e1[2]-nz*e1[1],nz*e1[0]-nx*e1[2],nx*e1[1]-ny*e1[0]];
   u.sort((p,q)=>Math.atan2((p[0]-c[0])*e2[0]+(p[1]-c[1])*e2[1]+(p[2]-c[2])*e2[2],(p[0]-c[0])*e1[0]+(p[1]-c[1])*e1[1]+(p[2]-c[2])*e1[2])-Math.atan2((q[0]-c[0])*e2[0]+(q[1]-c[1])*e2[1]+(q[2]-c[2])*e2[2],(q[0]-c[0])*e1[0]+(q[1]-c[1])*e1[1]+(q[2]-c[2])*e1[2]));
   for(let i=1;i<u.length-1;i++){
    const A=u[0],B=u[i],C=u[i+1],v1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];
    const n=[v1[1]*v2[2]-v1[2]*v2[1],v1[2]*v2[0]-v1[0]*v2[2],v1[0]*v2[1]-v1[1]*v2[0]];
    out.push(n[0]*nx+n[1]*ny+n[2]*nz>=0?[A,B,C]:[A,C,B]);
   }
  }
  tris=out;
 }
 const P=[];
 for(const t of tris){
  const A=t[0],B=t[1],C=t[2],v1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],v2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];
  const n=[v1[1]*v2[2]-v1[2]*v2[1],v1[2]*v2[0]-v1[0]*v2[2],v1[0]*v2[1]-v1[1]*v2[0]];
  if(Math.hypot(...n)<1e-10)continue;
  P.push(...A,...B,...C);
 }
 if(P.length<9)return null;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));
 g.computeVertexNormals();
 return g;
}
// Vienos sienos plytų išdėstymas: mūro rišimas (kas antra eilė pastumta per pusę plytos), angos išpjaunamos.
function wallLayout(df,R){
 const segs=[],len=df.len,L2=len/2,n=Math.max(2,Math.round(len/BRICK.pitch)),pw=len/n;
 for(let r=0;r<df.rows;r++){
  if(r===R-1)continue;   // paskutinės plytų eilės vietą užima betoninis žiedas
  const iv=(r<R||!df.allow)?[[-L2,L2]]:df.allow(r);
  if(!iv.length)break;
  const edges=[];
  if(r%2===0){for(let k=0;k<=n;k++)edges.push(k*pw);}
  else{edges.push(0);for(let k=0;k<n;k++)edges.push((k+.5)*pw);edges.push(len);}
  const row=[];
  for(let i=0;i<edges.length-1;i++){
   let parts=iv.map(([a,b])=>[Math.max(edges[i]-L2,a),Math.min(edges[i+1]-L2,b)]).filter(q=>q[1]-q[0]>1e-6);
   for(const o of df.ops){
    if(r<o.r0||r>=o.r1)continue;
    parts=parts.flatMap(([x0,x1])=>{
     const out=[];
     if(o.u0>x0)out.push([x0,Math.min(x1,o.u0)]);
     if(o.u1<x1)out.push([Math.max(x0,o.u1),x1]);
     return out;
    });
   }
   for(const [x0,x1] of parts)if(x1-x0>=.05)row.push({u0:x0,u1:x1,r,cut:(r>=R&&df.cutFn)?df.cutFn(x0,x1,r):null});
  }
  row.sort((a,b)=>a.u0-b.u0);
  if(r%2===1)row.reverse();          // mūrininkas eina pirmyn–atgal
  segs.push(...row);
 }
 return segs;
}
function wallPlace(wl,i,f){
 const s=wl.segs[i],off=(1-f)*(1-f);
 if(s.cut){   // pjaunama plyta – atskiras tinklelis (ne instancija), juda kaip ir kitos plytos
  for(const o of [s.cm,s.mm2])if(o){o.position.set(s.m,s.y+off*1.0,off*.6);o.rotation.z=off*.45;}
  return;
 }
 _hq.setFromAxisAngle(_hz,off*.45);
 _hp.set(s.m,s.y+off*1.0,off*.6);
 _hs.set(Math.max(.02,s.l-BRICK.gap),HW.ch-BRICK.gap,BRICK.thick);
 wl.bm.setMatrixAt(i,_hm.compose(_hp,_hq,_hs));
}
function houseWalls(wallH,y,model,hAt){
 const E=fpEdges(houseCfg.poly),R=BRICK.rows,ch=wallH/R,A=BRICK.anim,BT=BRICK.thick;
 const wd=houseWindowDims(ch,y);
 const doorW=fpDoorW(houseCfg.door),doorRows=Math.round(2.29/ch),dOp=(doorW+.2)/2;
 const open=fpResolveOpenings(houseCfg).filter(o=>o.ok);
 // Kiekviena kontūro kraštinė – atskira siena. Kampų sujungimas: horizontalios sienos pailgintos, vertikalios sutrumpintos per sienos storį.
 const defs=E.map(e=>{
  const len=e.len+(e.horiz?BT:-BT),ops=[];
  for(const o of open)if(o.edge===e.i){
   const u=o.u-e.len/2;
   if(o.kind==='door')ops.push({u0:u-dOp,u1:u+dOp,r0:0,r1:doorRows});
   else ops.push({u0:u-wd.wide/2,u1:u+wd.wide/2,r0:wd.sill,r1:wd.sill+wd.rows,win:true,u});
  }
  // Sienos viršus pagal stogą (frontonai dvišlaičiui stogui): stogo plokštumos aukštis virš sienų viršaus kas 5 cm.
  // Stogas pakeltas per RLIFT (išskyrus plokščią), todėl frontono plytos kyla iki pakeltos plokštumos.
  const rl=model.kind==='flat'?0:RLIFT;
  const N=Math.max(1,Math.ceil(len/.05)),tops=[],hs=[],tilt=[];
  for(let k=0;k<=N;k++){
   const uu=-len/2+k*len/N,uc=Math.max(-e.len/2,Math.min(e.len/2,uu)),hh=(x,z)=>{const v=hAt?hAt(x,z):null;return v===null||v===undefined?model.H(x,z):v;},px=e.cx+e.tx*uc,pz=e.cz+e.tz*uc,h=hh(px,pz);
   // Stogas gali kristi ir skersai sienos storio – tada plytų viršus pjaunamas ir skersine kryptimi (tilt = nuolydis išorės pusės link).
   tilt.push((hh(px+e.nx*BT/2,pz+e.nz*BT/2)-hh(px-e.nx*BT/2,pz-e.nz*BT/2))/BT);
   hs.push(h);tops.push(h+rl);
  }
  const maxH=Math.max(...hs),maxTop=Math.max(...tops);
  // Frontonas – siena, kurios viršuje stogas kyla virš sienų viršaus. Karnizo sienose (stogas leidžiasi į sieną) plytų virš žiedo nėra, ten guli murlotas.
  const gable=rl>0&&maxH>.1;
  const extra=gable?Math.max(0,Math.floor((maxTop-RMARGIN-MINH)/ch)+1):0;
  // Eilė r (nuo sienų viršaus aukštis (r−R)·ch) tęsiasi ten, kur stogas bent MINH aukščiau eilės apačios – ten plytos pjaunamos kampu.
  const allow=extra?(r=>{
   const need=(r-R)*ch+MINH,iv=[];let ks=-1;
   for(let k=0;k<=N;k++){
    const ok=tops[k]-RMARGIN>=need;
    if(ok&&ks<0)ks=k;
    if((!ok||k===N)&&ks>=0){const ke=ok?k:k-1;if(ke>ks)iv.push([-len/2+ks*len/N,-len/2+ke*len/N]);ks=-1;}
   }
   return iv;
  }):null;
  const dxs=len/N;
  const til=u=>{const f=(u+len/2)/dxs,k=Math.max(0,Math.min(N-1,Math.floor(f))),t=f-k;return tilt[k]*(1-t)+tilt[k+1]*t;};
  const prof=u=>{const f=(u+len/2)/dxs,k=Math.max(0,Math.min(N-1,Math.floor(f))),t=f-k;return R*ch+tops[k]*(1-t)+tops[k+1]*t-RMARGIN;};
  // Pjovimo plokštumos plytai [u0,u1] eilėje r (plyta centruota), arba null, jei plyta telpa pilna.
  const cutFn=extra?((u0,u1,r)=>{
   const sm=(u0+u1)/2,sy=(r+.5)*ch,top=(r+1)*ch-BRICK.gap/2-.001,pts=[[u0,prof(u0),til(u0)]];
   for(let k=Math.floor((u0+len/2)/dxs)+1;-len/2+k*dxs<u1-1e-6;k++){const u=-len/2+k*dxs;if(u>u0+1e-6)pts.push([u,prof(u),til(u)]);}
   pts.push([u1,prof(u1),til(u1)]);
   if(pts.every(q=>q[1]-Math.abs(q[2])*BT/2>=top))return null;
   const planes=[];let i=0;
   while(i<pts.length-1){
    const k=(pts[i+1][1]-pts[i][1])/(pts[i+1][0]-pts[i][0]);
    let j=i+1;
    while(j<pts.length-1){const k2=(pts[j+1][1]-pts[j][1])/(pts[j+1][0]-pts[j][0]);if(Math.abs(k2-k)>2e-3)break;j++;}
    let g=0;for(let q=i;q<=j;q++)g+=pts[q][2]/(j-i+1);
    const nn=Math.hypot(k,1,g),c=(pts[i][1]-sy)+k*(sm-pts[i][0]);
    planes.push([-k/nn,1/nn,-g/nn,c/nn]);
    i=j;
   }
   return planes;
  }):null;
  // Pastolių galai kampuose: išoriniame kampe šalia esančios sienos pastolių danga sujungiama (aplink namą nutrūkstamas takas),
  // vidiniame kampe tik nutrumpinami turėklai, kad nekirstų gretimos sienos tako.
  const exOf=end=>{
   const o=end?E[(e.i+1)%E.length]:E[(e.i+E.length-1)%E.length],dl=e.horiz?BT/2:-BT/2;
   const convex=end?(e.nx*o.tx+e.nz*o.tz)<0:(o.nx*e.tx+o.nz*e.tz)<0;
   return convex?{d:1.5-dl,r:1.5-dl}:{d:0,r:-(1.55+dl)};
  };
  const x0=exOf(0),x1=exOf(1);
  return{i:e.i,cx:e.cx,cz:e.cz,rot:e.rot,len,elen:e.len,rows:R+extra,ops,allow,cutFn,top:maxH,
   ex:{d0:x0.d,r0:x0.r,d1:x1.d,r1:x1.r},lad:e.i===0?Math.min(Math.max(e.len*.25,.8),e.len-.8):null};
 });
 const bg=brickGeometry(),mg=new T.BoxGeometry(1,1,1);
 const bPos=bg.attributes.position.array,mPos=mg.toNonIndexed().attributes.position.array;
 const bmat=new T.MeshStandardMaterial({color:0xffffff,roughness:.9,metalness:0});
 const mmat=houseMat('#cfc6b3',1);
 let seed=4242;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const base=new T.Color(houseCfg.wallColor),col=new T.Color();
 const hp1=y+wd.sill*ch,hp2=y+R*ch-.35;
 const anyExtra=defs.some(d=>d.rows>R);
 const rig={y,R,ch,BT,hp1,hp2,anyExtra,steel:houseMat('#8a929a',.5),wood:houseMat('#c9a066',.9),form:houseMat('#b5844a',.9),rmat:houseMat(0x6a6964,1)};
 HW={walls:[],total:0,A,ch,y,R,hp1,hp2,rmat:rig.rmat};
 // Pastolių takas (ring): kontūras, nustumtas 0,95 m į išorę. Statytojas aukštyje vaikšto tik juo, o lygį keičia tik kopėčiomis.
 {
  const OFF=.95,pts=[],n=E.length;
  for(let i=0;i<n;i++){
   const p=E[(i+n-1)%n],q=E[i],P1=[p.a[0]+p.nx*OFF,p.a[1]+p.nz*OFF],P2=[q.a[0]+q.nx*OFF,q.a[1]+q.nz*OFF],cr=p.tx*q.tz-p.tz*q.tx;
   if(Math.abs(cr)<1e-6)pts.push(P2);
   else{const sc=((P2[0]-P1[0])*q.tz-(P2[1]-P1[1])*q.tx)/cr;pts.push([P1[0]+p.tx*sc,P1[1]+p.tz*sc]);}
  }
  const cum=[0];for(let i=0;i<n;i++)cum.push(cum[i]+Math.hypot(pts[(i+1)%n][0]-pts[i][0],pts[(i+1)%n][1]-pts[i][1]));
  HW.ring={pts,cum,len:cum[n]};
  const e0=E[0],lx=defs[0].lad;
  HW.lad={x:e0.a[0]+e0.tx*lx+e0.nx*1.62,z:e0.a[1]+e0.tz*lx+e0.nz*1.62,dx:e0.a[0]+e0.tx*lx+e0.nx*OFF,dz:e0.a[1]+e0.tz*lx+e0.nz*OFF};
 }
 for(const df of defs){
  const segs=wallLayout(df,R);
  // Etapai: 0 – iki lango apačios, 1 – nuo pastolių iki žiedo, 2 – frontonų trikampiai virš žiedo.
  segs.forEach(q=>{q.ph=q.r<wd.sill?0:(q.r<R-1?1:2);});
  segs.sort((a,b)=>a.ph-b.ph);
  const n=segs.length,cn=[0,1,2].map(q=>segs.filter(z=>z.ph===q).length);
  const bm=new T.InstancedMesh(bg,bmat,Math.max(1,n)),mm=new T.InstancedMesh(mg,mmat,Math.max(1,n));
  for(const m of [bm,mm]){
   m.position.set(df.cx,y,df.cz);m.rotation.y=df.rot;
   m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;
   houseParts.walls.add(m);
  }
  const wl={bm,mm,segs,start:HW.total,len:df.len,cx:df.cx,cz:df.cz,rot:df.rot,i:df.i,hide:false,n:cn,base:[0,cn[0],cn[0]+cn[1]],o:[0,0,0],extra:df.rows-R,top:df.top};
  HW.walls.push(wl);HW.total+=n;
  houseWallRig(wl,df,rig);
  houseRoofRig(wl,df,rig);
  const cg=new T.Group();cg.position.set(df.cx,y,df.cz);cg.rotation.y=df.rot;houseParts.walls.add(cg);
  wl.cg=cg;wl.cuts=[];
  segs.forEach((s,i)=>{
   s.m=(s.u0+s.u1)/2;s.l=s.u1-s.u0;s.y=(s.r+.5)*ch;
   col.copy(base).offsetHSL((rnd()-.5)*.02,(rnd()-.5)*.08,(rnd()-.5)*.10);
   const cc=col.clone().convertSRGBToLinear();
   bm.setColorAt(i,cc);
   if(s.cut){
    // Frontono plyta, pripjauta kampu pagal stogą: atskiros plytos ir skiedinio formos (be instancijų).
    const mkc=(src,sx,sy,sz,mat)=>{
     const a=new Float32Array(src.length);
     for(let q=0;q<src.length;q+=3){a[q]=src[q]*sx;a[q+1]=src[q+1]*sy;a[q+2]=src[q+2]*sz;}
     const g=clipSolid(a,s.cut);if(!g)return null;
     const m=new T.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;m.visible=false;cg.add(m);return m;
    };
    s.i=i;
    s.cm=mkc(bPos,Math.max(.02,s.l-BRICK.gap),ch-BRICK.gap,BT,new T.MeshStandardMaterial({color:cc,roughness:.9,metalness:0}));
    s.mm2=mkc(mPos,s.l,ch,BRICK.mortar,mmat);
    _hm.makeScale(1e-4,1e-4,1e-4);bm.setMatrixAt(i,_hm);mm.setMatrixAt(i,_hm);
    wl.cuts.push(s);
   }else{
    _hq.identity();
    mm.setMatrixAt(i,_hm.compose(_hp.set(s.m,s.y,0),_hq,_hs.set(s.l,ch,BRICK.mortar)));
   }
   wallPlace(wl,i,1);
  });
  bm.count=0;mm.count=0;
  // Langai (statomi vėlesniame etape) – į tas pačias angas.
  const tx=Math.cos(df.rot),tz=-Math.sin(df.rot);
  for(const o of df.ops)if(o.win)houseWindow(houseParts.windows,df.cx+tx*o.u,wd.yc,df.cz+tz*o.u,df.rot,wd.wide,wd.high,df.i);
 }
 // Etapų pradžios kiekvienoje sienoje ir progreso skaidymas į fazes.
 HW.tot=[0,0,0];
 for(let q=0;q<3;q++){let a=0;for(const wl of HW.walls){wl.o[q]=a;a+=wl.n[q];}HW.tot[q]=a;}
 const hasE=HW.tot[2]>0,wt=[['A',26],['B',8],['C',36],['F',6],['P',10],['D',5],['S',hasE?3:0],['E',hasE?11:0]],sum=wt.reduce((a,b)=>a+b[1],0);
 let acc=0;HW.ph=wt.map(([k,w])=>{const a=acc/sum;acc+=w;return{k,a,b:acc/sum};});
}
// Vieno pastolių lygio detalės sienai: stovai, lentų takas, turėklai. ex – galų tęsiniai kampuose (žr. houseWalls), hp – tako aukštis.
// Takas kampuose sujungiamas su gretimos sienos pastoliais, todėl aplink namą yra ištisinis takas.
function scaffLevel(bx,arr,rig,len,ex,hp,from){
 const x0=-len/2-ex.d0,x1=len/2+ex.d1,rx0=-len/2-ex.r0,rx1=len/2+ex.r1;
 const lo=-len/2-Math.max(ex.d0,ex.r0,0),hi=len/2+Math.max(ex.d1,ex.r1,0),un=x=>(x-lo)*len/(hi-lo);
 const rl=rx1-rx0;
 if(rl>.3){
  const np=Math.max(2,Math.ceil(rl/2.4)+1),st=rl/(np-1);
  for(let k=0;k<np;k++){const x=rx0+k*st;bx(arr,rig.steel,.07,hp+1.1-from,.07,x,from,1.55,un(x));bx(arr,rig.steel,.05,.05,1.2,x,hp-.14,.95,un(x));}
  const nr=Math.max(1,Math.ceil(rl/1.6)),rs=rl/nr;
  for(let k=0;k<nr;k++){const x=rx0+(k+.5)*rs;bx(arr,rig.steel,rs,.04,.04,x,hp+.55,1.55,un(x));bx(arr,rig.steel,rs,.04,.04,x,hp+1.05,1.55,un(x));}
 }
 const dl=x1-x0,ns=Math.max(1,Math.ceil(dl/1.6)),sl=dl/ns;
 for(let k=0;k<ns;k++){const x=x0+(k+.5)*sl;bx(arr,rig.wood,sl-.02,.06,1.1,x,hp-.06,.95,un(x));}
}
// Kopėčios prie pirmos sienos pastolių (statytojas aukštį keičia tik jomis). top – kopėčių aukštis.
function scaffLadder(bx,arr,rig,df,top){
 if(df.lad===null||df.lad===undefined)return;
 const lx=df.lad-df.elen/2,z=1.66;
 for(const q of[-.22,.22])bx(arr,rig.wood,.05,top,.05,lx+q,0,z,0);
 for(let yy=.32;yy<top-.15;yy+=.32)bx(arr,rig.wood,.44,.035,.04,lx,yy,z,0);
}
// Pastoliai (2 lygiai), klojiniai sienų viršuje ir betoninis žiedas vienai sienai (statomi pagal progresą, žr. wallProg).
function houseWallRig(wl,df,rig){
 const{y,R,ch,BT,hp1,hp2}=rig,len=df.len,g=new T.Group();
 g.position.set(df.cx,0,df.cz);g.rotation.y=df.rot;houseParts.walls.add(g);
 wl.grp=g;wl.sc1=[];wl.sc2=[];wl.fw=[];
 const bx=(arr,mat,w,h,d,x,by,z,u)=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,by+h/2,z);m.userData.u=u===undefined?x+len/2:u;m.visible=false;m.castShadow=false;m.receiveShadow=true;g.add(m);arr.push(m);
 };
 scaffLevel(bx,wl.sc1,rig,len,df.ex,hp1,0);scaffLadder(bx,wl.sc1,rig,df,hp1+1);
 // Aukštesnis lygis statomas aplink visą namą (ištisinis takas), jei yra frontonų.
 if(rig.anyExtra){scaffLevel(bx,wl.sc2,rig,len,df.ex,hp2,hp1+1.1);scaffLadder(bx,wl.sc2,rig,df,hp2+1);}
 // Klojiniai iš išorės ir vidaus aplink paskutinės eilės aukštį.
 const rt=BT+.03,fy=y+(R-1)*ch,nf=Math.max(1,Math.ceil(len/2)),fl=len/nf;
 for(let k=0;k<nf;k++){
  const x=-len/2+(k+.5)*fl;
  bx(wl.fw,rig.form,fl+.02,ch+.1,.04,x,fy-.03,rt/2+.03);
  bx(wl.fw,rig.form,fl+.02,ch+.1,.04,x,fy-.03,-(rt/2+.03));
 }
 for(let k=0;k<=nf;k++)bx(wl.fw,rig.form,.05,.05,rt+.3,-len/2+k*fl,y+R*ch+.02,0);
 const geo=new T.BoxGeometry(len,ch,rt);geo.translate(len/2,ch/2,0);
 const ring=new T.Mesh(geo,rig.rmat);
 ring.position.set(df.cx-Math.cos(df.rot)*len/2,fy,df.cz+Math.sin(df.rot)*len/2);ring.rotation.y=df.rot;
 ring.castShadow=ring.receiveShadow=true;ring.visible=false;ring.scale.x=.001;ring.userData.b=false;
 houseParts.walls.add(ring);wl.ring=ring;
}
// Statybos fazės (HW.ph): A – sienos iki lango apačios, B – pastoliai, C – mūras iki žiedo, F – klojiniai,
// P – žiedo betonavimas, D – klojinių nuėmimas (sustingus betonui), S – aukštesni pastoliai frontonams, E – frontonų trikampiai. Pabaigoje pastoliai ir klojiniai dingsta.
function wallT(p){const t={};for(const f of HW.ph)t[f.k]=f.b>f.a?cl((p-f.a)/(f.b-f.a),0,1):(p>=f.b-1e-9?1:0);return t;}
function wallCur(p){let c=HW.ph[0].k;for(const f of HW.ph){if(f.b<=f.a)continue;c=f.k;if(p<f.b)break;}return c;}
function wallShow(list,t,key,rem){
 const n=list.length;
 list.forEach((wl,j)=>{
  const f=cl(t*n-j,0,1),r=rem===undefined?0:cl(rem*n-j,0,1);
  for(const m of wl[key])m.visible=f>0&&r<1&&m.userData.u<=f*wl.len+1e-6&&(r<=0||m.userData.u>r*wl.len+1e-6);
 });
}
function wallProg(p){
 const O=HW;if(!O)return;
 p=cl(p,0,1);const T2=wallT(p),A=O.A,nn=['A','C','E'].map((k,q)=>T2[k]*(O.tot[q]+A));
 for(const wl of O.walls){
  let cnt=0,mc=0;
  for(let q=0;q<3;q++){
   const loc=nn[q]-wl.o[q],len=wl.n[q],c=cl(Math.ceil(loc-1e-9),0,len);
   cnt+=c;mc+=cl(Math.floor(loc-A*.6),0,len);
   for(let i=Math.max(0,c-A-3);i<c;i++)wallPlace(wl,wl.base[q]+i,cl((loc-i)/A,0,1));
  }
  wl.bm.count=cnt;wl.mm.count=mc;wl.bm.instanceMatrix.needsUpdate=true;wl.mm.instanceMatrix.needsUpdate=true;
  for(const c of wl.cuts){if(c.cm)c.cm.visible=c.i<cnt;if(c.mm2)c.mm2.visible=c.i<mc;}   // pripjautos plytos
 }
 const nW=O.walls.length,hi=O.walls.filter(w=>w.sc2.length);
 wallShow(O.walls,T2.B,'sc1');wallShow(O.walls,T2.F,'fw',T2.D);   // klojiniai statomi (F) ir nuimami (D) prieš frontonų mūrijimą
 wallShow(hi,T2.S,'sc2');                                         // aukštesni pastoliai frontonams (aplink visą namą)
 O.rmat.color.copy(lin(0x6a6964)).lerp(lin(0xb0aea4),cl(T2.P*1.4-.2,0,1));
 O.walls.forEach((wl,j)=>{
  const f=cl(T2.P*nW-j,0,1);
  wl.ring.scale.x=Math.max(.001,f);wl.ring.userData.b=f>0;wl.ring.visible=f>0&&!wl.hide;
  wl.grp.visible=p<1;
 });
 if(typeof SITE!=='undefined'&&SITE&&SITE.mixer){
  const on=p<1&&T2.F>0&&T2.P<1;SITE.mixer.visible=on;if(on&&SITE.drum)SITE.drum.rotation.y=T2.P*70;
 }
}
// Artimiausias pastolių tako (HW.ring) taškas: atstumas d, padėtis išilgai tako s, projekcija (x,z).
function ringProj(x,z){
 const R=HW.ring,n=R.pts.length;let best=null;
 for(let i=0;i<n;i++){
  const a=R.pts[i],b=R.pts[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1e-9,t=cl(((x-a[0])*dx+(z-a[1])*dz)/l2,0,1);
  const px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);
  if(!best||d<best.d)best={d,s:R.cum[i]+Math.sqrt(l2)*t,x:px,z:pz};
 }
 return best;
}
// Kitas tarpinis taškas eidamas pastolių taku iš (cx,cz) į (tx,tz) trumpesne kryptimi; null – galima eiti tiesiai (ta pačia tako atkarpa).
function ringRoute(cx,cz,tx,tz){
 const R=HW.ring,Lr=R.len,a=ringProj(cx,cz),b=ringProj(tx,tz);
 let diff=b.s-a.s;diff=((diff+Lr/2)%Lr+Lr)%Lr-Lr/2;
 const ad=Math.abs(diff);if(ad<.05)return null;
 const dir=diff>0?1:-1;let bk=-1,bd=1e9;
 for(let k=0;k<R.pts.length;k++){
  const dv=dir>0?((R.cum[k]-a.s)%Lr+Lr)%Lr:((a.s-R.cum[k])%Lr+Lr)%Lr;
  if(dv>.12&&dv<ad-.12&&dv<bd){bd=dv;bk=k;}
 }
 return bk<0?null:{x:R.pts[bk][0],z:R.pts[bk][1]};
}
// Statytojo vieta aukštyje (lift>0): vaikšto tik pastolių taku; aukštį keičia tik kopėčiomis (stovėdamas ant jų); žemyn – taip pat.
function scaffSpot(wl,off,slide,lift,sx,sz,tx,tz,nx,nz){
 const O=HW,cur=W2H(ch.position.x,ch.position.z),L=buildLift,lad=O.lad;
 const base={fx:wl.cx,fz:wl.cz,tol:.5,tool:null,a0:-.4,a1:.1,sp:6,tx,tz,nx,nz};
 const rp=ringProj(cur[0],cur[1]),onRing=rp.d<.6,atLad=Math.hypot(cur[0]-lad.x,cur[1]-lad.z)<.35;
 if(Math.abs(L-lift)<.12&&onRing){   // stovi reikiamame lygyje ant tako – eina taku į darbo vietą
  const w=ringRoute(cur[0],cur[1],sx,sz);
  if(w)return{...base,walk:true,x:w.x,z:w.z,lift};
  return{...base,walk:false,x:sx,z:sz,lift};
 }
 if(Math.abs(L-lift)<.12&&atLad)   // ką tik užlipo – žingsnis nuo kopėčių ant tako
  return{...base,walk:true,x:lad.dx,z:lad.dz,lift};
 // Reikia keisti lygį: prie kopėčių.
 if(atLad)return{...base,walk:true,x:lad.x,z:lad.z,lift};          // lipa kopėčiomis (aukštis keičiasi vietoje)
 if(L>.4&&onRing){                                               // aukštyje: taku iki kopėčių viršaus, tada ant jų
  const w=ringRoute(cur[0],cur[1],lad.dx,lad.dz);
  if(w)return{...base,walk:true,x:w.x,z:w.z,lift:L};
  const dd=Math.hypot(cur[0]-lad.dx,cur[1]-lad.dz);
  return{...base,walk:true,x:dd>.25?lad.dx:lad.x,z:dd>.25?lad.dz:lad.z,lift:L};
 }
 return{...base,walk:true,x:lad.x,z:lad.z,lift:0};                // žemėje: eina prie kopėčių apačios
}
// Statytojo vieta prie sienos: žemėje apeina sienos galą, jei yra kitoje pusėje; off – atstumas nuo sienos, lift – aukštis (pastoliai).
function wallSpot(wl,off,slide,lift){
 const tx=Math.cos(wl.rot),tz=-Math.sin(wl.rot),nx=Math.sin(wl.rot),nz=Math.cos(wl.rot);
 const sx=wl.cx+nx*off+tx*slide,sz=wl.cz+nz*off+tz*slide;
 if(HW&&HW.ring&&(lift>.05||buildLift>.12))return scaffSpot(wl,off,slide,lift,sx,sz,tx,tz,nx,nz);
 const[bx,bz]=W2H(ch.position.x,ch.position.z),out=(bx-wl.cx)*nx+(bz-wl.cz)*nz;
 if(out<off*.43&&Math.hypot(bx-sx,bz-sz)>2.4){
  const sg=((bx-wl.cx)*tx+(bz-wl.cz)*tz)>=0?1:-1,e=wl.len/2+off+.3;
  return{walk:true,x:wl.cx+nx*(off+.2)+tx*sg*e,z:wl.cz+nz*(off+.2)+tz*sg*e,fx:wl.cx,fz:wl.cz,lift,tol:.5,tool:null,a0:-.4,a1:.1,sp:6};
 }
 return{walk:false,x:sx,z:sz,tx,tz,nx,nz,lift};
}
// Kur stovi statytojas ir ką daro (naudoja site.js -> siteWork); koordinatės namo vietinėje sistemoje, lift – aukštis virš žemės.
function houseWallWork(p){
 const O=HW;if(!O||!O.total)return null;
 const T2=wallT(p),k=wallCur(p);
 if(k==='A'||k==='C'||k==='E'){
  const q=k==='A'?0:k==='C'?1:2,tot=O.tot[q];
  if(!tot)return null;
  const idx=cl(Math.floor(T2[k]*(tot+O.A)),0,tot-1);
  let wl=O.walls.find(w=>w.n[q]&&idx>=w.o[q]&&idx<w.o[q]+w.n[q])||O.walls.find(w=>w.n[q]);
  const li=cl(idx-wl.o[q],0,wl.n[q]-1),s=wl.segs[wl.base[q]+li];
  const lift=q===0?0:q===1?O.hp1:O.hp2,slide=Math.sin(li/Math.max(1,wl.n[q])*Math.PI*3)*wl.len*.18;
  const sp=wallSpot(wl,q?1.15:2.1,slide,lift);
  if(sp.walk)return{...sp,tool:'trowel'};
  return{x:sp.x,z:sp.z,fx:wl.cx+sp.tx*s.m,fz:wl.cz+sp.tz*s.m,lift,tol:1,tool:'trowel',a0:-1.0-.5*(s.r/O.R),a1:.35,sp:11,walk:false};
 }
 const list=k==='S'?O.walls.filter(w=>w.sc2.length):O.walls;
 if(!list.length)return null;
 const nW=list.length,qq=T2[k]*nW,j=Math.min(nW-1,Math.floor(qq)),f=qq-j,wl=list[j],slide=(f-.5)*wl.len;
 const lift=k==='B'?0:O.hp1,tool=k==='P'?'shovel':null;
 const sp=wallSpot(wl,k==='B'?2.4:1.15,slide,lift);
 if(sp.walk)return{...sp,tool};
 const fo=k==='B'||k==='S'?1.4:0;
 return{x:sp.x,z:sp.z,fx:wl.cx+sp.nx*fo+sp.tx*slide,fz:wl.cz+sp.nz*fo+sp.tz*slide,lift,tol:.7,tool,
  a0:k==='P'?-.9:-1.4,a1:k==='P'?.4:.55,sp:k==='P'?6:12,walk:false};
}
// Langų (ir durų) etapas: statytojas eina prie to lango, kuris šiuo metu dedamas (P[4] elementai statomi paeiliui).
function houseWindowWork(p){
 const a=P[4],n=a.length;
 if(!n||!HW)return null;
 const i=cl(Math.floor(cl(p,0,1)*n),0,n-1),g=a[i],isDoor=g.position.y<.5;
 const wl=HW.walls.find(w=>w.i===g.userData.wall);
 if(!wl)return null;
 const tx=Math.cos(wl.rot),tz=-Math.sin(wl.rot);
 const slide=(g.position.x-wl.cx)*tx+(g.position.z-wl.cz)*tz;   // lango vieta palei sieną
 const sp=wallSpot(wl,1.25,slide,0);
 if(sp.walk)return{...sp,tool:null};
 return{x:sp.x,z:sp.z,fx:g.position.x,fz:g.position.z,lift:0,tol:.55,tool:isDoor?null:'trowel',a0:-1.0,a1:.4,sp:9,walk:false};
}
// Stogo statybos pastoliai (iki stogo apačios): vienas lygis aplink visą namą, antras – prie frontonų.
function houseRoofRig(wl,df,rig){
 const{y,R}=rig,len=df.len,g=new T.Group();
 g.position.set(df.cx,0,df.cz);g.rotation.y=df.rot;g.visible=false;houseParts.walls.add(g);
 wl.rgrp=g;wl.rs1=[];
 const bx=(arr,mat,w,h,d,x,by,z,u)=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,by+h/2,z);m.userData.u=u===undefined?x+len/2:u;m.visible=false;m.castShadow=false;m.receiveShadow=true;g.add(m);arr.push(m);
 };
 // Stogo darbams – vienas ištisinis pastolių takas aplink namą (kopėčios prie pirmos sienos).
 scaffLevel(bx,wl.rs1,rig,len,df.ex,rig.hp2,0);scaffLadder(bx,wl.rs1,rig,df,rig.hp2+1);
}
// Medinis stogo karkasas pagal stogo paviršių: murlotai (apačioje), kraigo sijos (viršuje), gegnės kas ~1 m, lentos kas ~0,5 m.
// Visos detalės guli po stogo danga (ct – kiek žemiau dangos viršutinis jų paviršius), todėl niekur neprasikiša.
function houseRoofFrame(rg,eaveY){
 const model=rg.model,poly=houseCfg.poly,st=.25,ov=model.ov,bb=fpBBox(poly),Hf=model.H,flat=model.kind==='flat';
 const lift=flat?model.thick:RLIFT,base=eaveY+lift,inP=(x,z)=>fpSD(poly,x,z)>=-ov+1e-6;   // stogo danga: base + H(x,z)
 // Šlaito kryptis taške: kryptis, kuria stogo aukštis kinta greičiausiai.
 const fall=(x,z)=>{
  const h=Hf(x,z);let dx=0,dz=0;
  for(const q of[-st,st]){
   if(inP(x+q,z))dx=Math.max(dx,Math.abs(Hf(x+q,z)-h));
   if(inP(x,z+q))dz=Math.max(dz,Math.abs(Hf(x,z+q)-h));
  }
  return dz>=dx-1e-6?'z':'x';
 };
 const lines=(dir,sp,want,w,h,ct)=>{
  const out=[],c0=(dir==='z'?bb.x0:bb.z0)-ov,c1=(dir==='z'?bb.x1:bb.z1)+ov,t0=(dir==='z'?bb.z0:bb.x0)-ov,t1=(dir==='z'?bb.z1:bb.x1)+ov;
  const pt=(c,u)=>dir==='z'?[c,u]:[u,c];
  for(let c=Math.ceil(c0/sp-1e-9)*sp;c<=c1+1e-9;c+=sp){
   let cur=null;
   for(let t=t0;t<t1-1e-9;t+=st){
    const a=pt(c,t),b=pt(c,t+st),m=pt(c,t+st/2);
    if(!(inP(a[0],a[1])&&inP(b[0],b[1])&&fall(m[0],m[1])===want)){cur=null;continue;}
    const ha=Hf(a[0],a[1]),hb=Hf(b[0],b[1]),sl=(hb-ha)/st;
    if(cur&&Math.abs(cur.sl-sl)<1e-4){cur.b=b;cur.hb=hb;}
    else{cur={a,b,ha,hb,sl,w,h,ct};out.push(cur);}
   }
  }
  return out;
 };
 // Gegnės: z kryptimi, kur šlaitas leidžiasi išilgai z, ir x kryptimi kitur.
 // Sluoksniai po stogo danga (ct – vertikalus tarpas tarp dangos ir viršutinio detalės paviršiaus): lentos (po jomis gegnės) ir kraigo sija.
 // Lentos guli skersai šlaito (±3 cm aukščio skirtumas per jų plotį), todėl joms palikta daugiau tarpo.
 const rafters=[...lines('z',1,'z',.06,.12,.13),...lines('x',1,'x',.06,.12,.13)];
 const battens=[...lines('x',.5,'z',.12,.03,.10),...lines('z',.5,'x',.12,.03,.10)];
 // Murlotai: palei sienų viršų ten, kur stogas leidžiasi į sieną (ne frontonuose).
 const plates=[];
 for(const e of fpEdges(poly)){
  const N=Math.max(1,Math.ceil(e.len/.05));let u0=-1;
  for(let k=0;k<=N;k++){
   const u=k*e.len/N,ok=Hf(e.a[0]+e.tx*u,e.a[1]+e.tz*u)<=.1;
   if(ok&&u0<0)u0=u;
   if((!ok||k===N)&&u0>=0){
    const u1=ok?u:(k-1)*e.len/N;
    if(u1-u0>.3)plates.push({a:[e.a[0]+e.tx*u0,e.a[1]+e.tz*u0],b:[e.a[0]+e.tx*u1,e.a[1]+e.tz*u1],ha:0,hb:0,w:.15,h:.08,yo:.04-lift,edge:e.i,um:(u0+u1)/2-e.len/2});
    u0=-1;
   }
  }
 }
 // Kraigo sijos: lokalūs aukščio maksimumai.
 const ridge=[],Hn=(x,z)=>inP(x,z)?Hf(x,z):-1e9,eps=1e-4,px=[],pz=[];
 if(!flat)for(let i=Math.round((bb.x0-ov)/st);i<=Math.round((bb.x1+ov)/st);i++)for(let j=Math.round((bb.z0-ov)/st);j<=Math.round((bb.z1+ov)/st);j++){
  const x=i*st,z=j*st;if(!inP(x,z))continue;
  const h=Hf(x,z);if(h<.15)continue;
  const a=Hn(x-st,z),b=Hn(x+st,z),c=Hn(x,z-st),d=Hn(x,z+st);
  if(c<h-eps&&d<h-eps&&a<=h+eps&&b<=h+eps&&(a>=h-eps||b>=h-eps))px.push([x,z,h,j,i]);
  else if(a<h-eps&&b<h-eps&&c<=h+eps&&d<=h+eps&&(c>=h-eps||d>=h-eps))pz.push([x,z,h,i,j]);
 }
 const runs=(pts,ix)=>{   // jungia gretimus taškus į sijas
  pts.sort((p,q)=>p[3]-q[3]||p[4]-q[4]);
  let cur=null;
  for(const q of pts){
   if(cur&&q[3]===cur.line&&q[4]===cur.last+1){cur.last=q[4];cur.b=[q[0],q[1]];cur.hb=q[2];}
   else{cur={line:q[3],last:q[4],a:[q[0],q[1]],b:[q[0],q[1]],ha:q[2],hb:q[2],w:.08,h:.2,ct:.11,sl:0};ridge.push(cur);}
  }
 };
 runs(px,0);runs(pz,1);
 // Lentos ir danga dedamos šlaitas po šlaito: lentos rikiuojamos pagal šlaitą, tada pagal aukštį (kaip ir dangos langeliai).
 const nF=Math.max(1,rg.faces.length);
 for(const q of battens){const f=rg.faceAt?rg.faceAt((q.a[0]+q.b[0])/2,(q.a[1]+q.b[1])/2):0;q.face=f<0?0:f;}
 battens.sort((a,b)=>(a.face-b.face)||((a.ha+a.hb)-(b.ha+b.hb)));
 const fb=[],fc=[];
 for(let f=0;f<nF;f++){fb.push(battens.filter(q=>q.face===f));fc.push(rg.cells.filter(c=>c.face===f));}
 const bw=new T.BoxGeometry(1,1,1),mat=houseMat('#c8a064',.9),zax=new T.Vector3(0,0,1);
 const mk=segs=>{
  const m=new T.InstancedMesh(bw,mat,Math.max(1,segs.length));
  segs.forEach((q,i)=>{
   const yo=q.ct===undefined?q.yo:-(q.ct+q.h/2*Math.sqrt(1+(q.sl||0)*(q.sl||0)));   // viršutinis paviršius visada po danga
   const A=new T.Vector3(q.a[0],base+q.ha+yo,q.a[1]),B=new T.Vector3(q.b[0],base+q.hb+yo,q.b[1]),d=B.clone().sub(A),L=Math.max(.05,d.length());
   d.normalize();_hq.setFromUnitVectors(zax,d);
   m.setMatrixAt(i,_hm.compose(A.clone().add(B).multiplyScalar(.5),_hq,_hs.set(q.w,q.h,L+.02)));
  });
  m.count=0;m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;houseParts.roof.add(m);return m;
 };
 const beams=[...plates,...ridge];
 // Fazės: pastoliai → murlotai → kraigas → gegnės, toliau kiekvienam šlaitui paeiliui: lentos (Lk) ir danga (Ck).
 const nbT=battens.length,ncT=rg.cells.length;
 const wts=[['S',10],['K',plates.length?8:0],['G',ridge.length?6:0],['R',rafters.length?26:0]];
 for(let f=0;f<nF;f++){wts.push(['L'+f,nbT?20*fb[f].length/nbT:0]);wts.push(['C'+f,ncT?30*fc[f].length/ncT:0]);}
 const sum=wts.reduce((a,b)=>a+b[1],0);
 let acc=0;const ph=wts.map(([k,w])=>{const a=acc/sum;acc+=w;return{k,a,b:acc/sum};});
 const roofMesh=new T.Mesh(rg.geo,new T.MeshStandardMaterial({color:lin(houseCfg.roofColor),roughness:.82,metalness:0,side:T.DoubleSide}));
 roofMesh.position.y=eaveY+(flat?0:RLIFT);roofMesh.castShadow=true;roofMesh.receiveShadow=true;roofMesh.visible=false;houseParts.roof.add(roofMesh);
 RF={base,eaveY,beam:mk(beams),raft:mk(rafters),bat:mk(battens),plates,ridge,rafters,battens,mesh:roofMesh,cells:rg.cells,ends:rg.ends,ph,nF,fb,fc};
}
function roofT(p){const t={};for(const f of RF.ph)t[f.k]=f.b>f.a?cl((p-f.a)/(f.b-f.a),0,1):(p>=f.b-1e-9?1:0);return t;}
function roofCur(p){let c=RF.ph[0].k;for(const f of RF.ph){if(f.b<=f.a)continue;c=f.k;if(p<f.b)break;}return c;}
// Stogo etapas: pastoliai → murlotai → kraigo sijos → gegnės → toliau šlaitas po šlaito: lentos, tada danga (iš apačios į viršų).
function roofProg(p){
 const O=RF;if(!O)return;
 p=cl(p,0,1);const t=roofT(p),fl=(f,n)=>cl(Math.floor(f*n+1e-9),0,n);
 wallShow(HW.walls,t.S,'rs1');
 O.beam.count=fl(t.K,O.plates.length)+fl(t.G,O.ridge.length);
 O.raft.count=fl(t.R,O.rafters.length);
 let nb=0,c=0;
 for(let f=0;f<O.nF;f++){nb+=fl(t['L'+f],O.fb[f].length);c+=fl(t['C'+f],O.fc[f].length);}
 O.bat.count=nb;
 O.mesh.geometry.setDrawRange(0,c?O.ends[c-1]:0);O.mesh.visible=c>0;
 HW.walls.forEach(wl=>{wl.rgrp.visible=p<1&&p>0;});
 const r=houseParts.roof;r.userData.b=p>0;r.visible=p>0&&!r.userData.hide;
}
// Stovėjimo vieta ant pastolių taikiniui (x,z – namo vietinė sistema): parenkama artimiausia siena; statytojas stovi tik ant pastolių tako
// (aukštyje pasiekiamo tik kopėčiomis, o juo eidamas pasiekia kitą sieną – žr. scaffSpot). Pastaba: wl, kurią pasirinko, išlaikoma, kol kita ne ženkliai arčiau.
function roofScaffoldSpot(tx0,tz0,h,tool,a0,a1,spd){
 const O=RF;
 let best=null,cur=null;
 for(const wl of HW.walls){
  const tx=Math.cos(wl.rot),tz=-Math.sin(wl.rot),nx=Math.sin(wl.rot),nz=Math.cos(wl.rot);
  const slide=cl((tx0-wl.cx)*tx+(tz0-wl.cz)*tz,-wl.len/2+.35,wl.len/2-.35);
  const sx=wl.cx+nx*.95+tx*slide,sz=wl.cz+nz*.95+tz*slide,sc=Math.hypot(tx0-sx,tz0-sz);
  const o={sc,wl,slide};
  if(!best||sc<best.sc)best=o;
  if(wl===O.lastWall)cur=o;
 }
 if(!best)return null;
 const pick=(cur&&cur.sc<best.sc+1.2)?cur:best;   // be dažno šokinėjimo tarp sienų
 O.lastWall=pick.wl;
 const{wl,slide}=pick,lift=HW.hp2,sp=wallSpot(wl,.95,slide,lift);
 if(sp.walk)return{...sp,tool:null};
 return{x:sp.x,z:sp.z,fx:tx0,fz:tz0,lift,tol:.7,tool,a0,a1,sp:spd,walk:false};
}
// Statytojas: pastoliai nuo žemės, vėliau – tik ant pastolių (apatinio ar aukštesnio lygio) prie artimiausios sienos.
function houseRoofWork(p){
 const O=RF;if(!O||!HW)return null;
 const t=roofT(p),k=roofCur(p),y0=O.eaveY;
 const on=(q,list,hOf,tool,a0,a1,sp)=>{
  const n=list.length,j=Math.min(n-1,Math.floor(t[q]*n)),s=list[j],mx=(s.a[0]+s.b[0])/2,mz=(s.a[1]+s.b[1])/2;
  return roofScaffoldSpot(mx,mz,hOf(s),tool,a0,a1,sp);
 };
 if(k==='S'){
  const nW=HW.walls.length,qq=t.S*nW,j=Math.min(nW-1,Math.floor(qq)),wl=HW.walls[j],slide=(qq-j-.5)*wl.len,sp=wallSpot(wl,2.4,slide,0);
  if(sp.walk)return{...sp,tool:null};
  return{x:sp.x,z:sp.z,fx:wl.cx+sp.nx*1.4+sp.tx*slide,fz:wl.cz+sp.nz*1.4+sp.tz*slide,lift:0,tol:.7,tool:null,a0:-1.4,a1:.55,sp:12,walk:false};
 }
 if(k==='K'&&O.plates.length){
  const n=O.plates.length,j=Math.min(n-1,Math.floor(t.K*n)),s=O.plates[j],wl=HW.walls[s.edge],sp=wallSpot(wl,1.15,s.um,HW.hp2);
  if(sp.walk)return{...sp,tool:null};
  return{x:sp.x,z:sp.z,fx:wl.cx+sp.tx*s.um,fz:wl.cz+sp.tz*s.um,lift:HW.hp2,tol:.7,tool:null,a0:-1.3,a1:.5,sp:11,walk:false};
 }
 if(k==='G'&&O.ridge.length)return on('G',O.ridge,s=>s.ha,null,-1.3,.5,11);
 if(k==='R'&&O.rafters.length)return on('R',O.rafters,s=>(s.ha+s.hb)/2,null,-1.3,.5,11);
 const m=/^([LC])(\d+)$/.exec(k);
 if(m){
  const f=+m[2];
  if(m[1]==='L'&&O.fb[f].length)return on(k,O.fb[f],s=>(s.ha+s.hb)/2,null,-1.3,.5,12);
  if(m[1]==='C'&&O.fc[f].length){const l=O.fc[f],c=l[Math.min(l.length-1,Math.floor(t[k]*l.length))];return roofScaffoldSpot(c.x,c.z,c.h,null,-1.3,.5,12);}
 }
 const nc=O.cells.length,c=O.cells[Math.min(nc-1,Math.floor(t['C'+(O.nF-1)]*nc))];
 return roofScaffoldSpot(c.x,c.z,c.h,null,-1.3,.5,12);
}
function houseBuild(){
 Object.values(houseParts).forEach(houseClear);P.forEach(a=>a.length=0);
 const poly=houseCfg.poly,bb=fpBBox(poly),wallH=3.05,y=FOUND_H;
 houseDim.w=bb.w;houseDim.d=bb.d;
 if(typeof plotHousePlace==='function')plotHousePlace(bb.w,bb.d);   // namas pastatomas sklypo viduje
 if(typeof siteBuild==='function')siteBuild(poly);
 const add=(k,parent,o)=>{o.userData.s=o.scale.clone();o.visible=false;P[k].push(o);return o};
 // Stogas kuriamas iš kontūro (dvišlaitis, keturšlaitis ar plokščias) – sienų frontonai seka stogo kontūrą.
 const e0=fpEdges(poly)[0],rg=fpRoofGeometry(poly,houseCfg.roof,[e0.cx+e0.nx*3,e0.cz+e0.nz*3]);   // pirmas šlaitas – tas, prie kurio stovi kopėčios
 houseWalls(wallH,y,rg.model,rg.heightAt);
 houseDoors();
 houseRoofFrame(rg,y+wallH);
 // Tvora kuriama kartu su sklypu, takas – nuo durų iki įvažiavimo (žr. js/plot.js).
 if(typeof plotBuildPath==='function')plotBuildPath(o=>add(7,houseParts.path,o));
 houseParts.roof.visible=false;
 H.updateMatrixWorld(true);
}
function prog(k,p){
 if(k===6){if(typeof plotFenceProg==='function')plotFenceProg(PACTIVE,p);return;}
 if(k<3){if(typeof siteProg==='function')siteProg(k,p);return;}
 if(k===5){roofProg(p);return;}
 if(k===3)wallProg(p);
 const a=P[k],n=a.length;
 a.forEach((o,i)=>{const l=cl(p*n-i,0,1);o.userData.b=l>0;o.visible=l>0&&!o.userData.hide;o.scale.set(o.userData.s.x,o.userData.s.y*l,o.userData.s.z)});
}
function houseRefresh(){
 houseBuild();
 for(let k=0;k<P.length;k++)if(done&&done[k])prog(k,1);
 if(houseInside)houseCutaway();
}
// Vidaus vaizdas: paslepiamas stogas ir sienos (su jų durimis bei langais), į kurias iš lauko žiūri kamera.
function houseCutaway(){
 houseParts.roof.userData.hide=true;houseParts.roof.visible=false;
 if(!HW)return;
 const l=W2H(cam.position.x,cam.position.z);
 HW.walls.forEach(wl=>{
  const hide=(l[0]-wl.cx)*Math.sin(wl.rot)+(l[1]-wl.cz)*Math.cos(wl.rot)>.05;
  wl.bm.visible=wl.mm.visible=wl.cg.visible=!hide;wl.hide=hide;wl.ring.visible=!!wl.ring.userData.b&&!hide;
 });
 for(const grp of [houseParts.windows,houseParts.doors])grp.children.forEach(o=>{
  const wl=HW.walls[o.userData.wall],h=!!(wl&&wl.hide);
  o.userData.hide=h;o.visible=!!o.userData.b&&!h;
 });
}
function houseUncut(){
 houseParts.roof.userData.hide=false;houseParts.roof.visible=!!houseParts.roof.userData.b;
 if(HW)HW.walls.forEach(wl=>{wl.bm.visible=wl.mm.visible=wl.cg.visible=true;wl.hide=false;wl.ring.visible=!!wl.ring.userData.b;});
 for(const grp of [houseParts.windows,houseParts.doors])grp.children.forEach(o=>{o.userData.hide=false;o.visible=!!o.userData.b;});
}
function houseSetInside(on){
 houseInside=!!on;
 if(houseInside){
  const c=fpCenterPoint(houseCfg.poly),w=H2W(c[0],c[1]);
  ch.visible=true;
  ch.position.set(w[0],H.position.y,w[1]);
  ch.rotation.y=Math.PI+H.rotation.y;
  dist=5.5;pit=.28;
  houseCutaway();
  toast('Vidaus vaizdas: stogas ir sienos, į kurias žiūri kamera, paslėptos. Paspausk „Išeiti iš namo“.',3500);
 }else{houseUncut();dist=9;pit=.5;toast('Grįžai į išorinį vaizdą.');}
}
// Vidaus režime veikėjas nevaikšto pro sienas.
function houseInsideClamp(px,pz){
 if(!houseInside)return;
 const poly=houseCfg.poly,c=W2H(ch.position.x,ch.position.z);
 if(fpSD(poly,c[0],c[1])>=.5)return;
 const o=W2H(px,pz);
 for(const q of [[c[0],o[1]],[o[0],c[1]],o]){
  if(fpSD(poly,q[0],q[1])>=.5){const w=H2W(q[0],q[1]);ch.position.x=w[0];ch.position.z=w[1];return;}
 }
 ch.position.x=px;ch.position.z=pz;
}
function houseNear(){
 if(!H.visible)return false;
 const l=W2H(ch.position.x,ch.position.z);
 return fpSD(houseCfg.poly,l[0],l[1])>-6;
}
function houseUI(){
 const el=$('housePanel');if(!el)return;
 const bind=(id,key)=>{const e=$(id);if(e)e.value=houseCfg[key];};
 bind('houseShape','shape');bind('doorType','door');bind('windowType','window');bind('roofType','roof');
 bind('wallColor','wallColor');bind('doorColor','doorColor');bind('windowColor','windowColor');bind('roofColor','roofColor');
 const info=$('houseShapeInfo');
 if(info){
  const o=fpResolveOpenings(houseCfg),dn=o.filter(q=>q.kind==='door'&&q.ok).length,wn=o.filter(q=>q.kind==='window'&&q.ok).length;
  info.textContent='Kampų: '+houseCfg.poly.length+' · Plotas: '+Math.abs(fpArea(houseCfg.poly)).toFixed(0)+' m² · Durys: '+dn+' · Langai: '+wn;
 }
}
// Pamato forma gali keistis tik iki polių darbų pradžios.
function houseShapeEditable(){return !bld&&!done[1]&&!houseInside;}
// Nauja forma (kontūras + angos): sutvarkoma, patikrinama ar telpa sklype, perstatomas namas.
function houseSetFootprint(next){
 const n=fpNormalize(next.poly);
 if(!fpValid(n.poly)){toast('Tokios formos negalima: kraštinės per trumpos (min. 1,5 m), kertasi arba plyšys per siauras.',3800);return false;}
 const sh=v=>v.map(o=>({x:o.x-n.dx,z:o.z-n.dz}));
 const old=houseCloneCfg(houseCfg),pl=(typeof PACTIVE!=='undefined')?PACTIVE:null,h=pl&&pl.house;
 const oldLoc=h?{lx:h.lx,lz:h.lz}:null,was=h?plotReady(pl):false;
 houseCfg.poly=n.poly;houseCfg.doors=sh(next.doors);houseCfg.windows=sh(next.windows);houseCfg.shape=fpPresetName(n.poly);
 if(h){
  const r=_rot(h.rot,n.dx,n.dz);h.lx+=r[0];h.lz+=r[1];   // pasaulyje namas lieka toje pačioje vietoje
  if(!plotHouseFit(pl,true)){houseApplyCfg(old);h.lx=oldLoc.lx;h.lz=oldLoc.lz;toast('Namas netelpa į sklypą – padidink sklypą.',3400);houseUI();return false;}
  if(was){h.W=houseWorldOf(pl);pl.markSig=plotSig(pl);plotHMarksBuild(pl);plotClearVegetation(pl);}
 }
 if(done[0]){done[0]=false;toast('Forma pakeista – žemę reikia išlyginti iš naujo.',3800);}
 houseRefresh();
 if(typeof plotApplyDurations==='function')plotApplyDurations();
 if(typeof render==='function')render();
 houseUI();return true;
}
function housePreset(name){
 if(!houseShapeEditable()){toast('Pamato formą galima keisti tik prieš polių darbus.',3200);houseUI();return;}
 const poly=fpPreset(name),o=fpDefaultOpenings(poly,houseCfg);
 houseSetFootprint({poly,doors:o.doors,windows:o.windows});
}
function houseChange(key,value){
 if(key==='shape'){
  if(value==='custom'){$('housePanel').hidden=true;if(typeof planOpen==='function')planOpen();houseUI();return;}
  housePreset(value);return;
 }
 houseCfg[key]=value;houseRefresh();
}
houseBuild();

// Redaktoriaus valdikliai
$('houseEdit').onclick=()=>{$('housePanel').hidden=false;houseUI();};
$('houseClose').onclick=()=>{$('housePanel').hidden=true;if(housePlaceMode){housePlaceMode=false;$('houseMoveHint').textContent='Vietos pasirinkimas atšauktas.';$('hint').textContent='Vaikščiok: lazdelė (arba WASD). Kamerą sukiok pirštu. Spausk „Statyti“.';}};
for(const [id,key] of [['houseShape','shape'],['doorType','door'],['windowType','window'],['roofType','roof'],
 ['wallColor','wallColor'],['doorColor','doorColor'],['windowColor','windowColor'],['roofColor','roofColor']]){
 $(id).addEventListener('change',e=>houseChange(key,e.target.value));
}
$('planOpen').onclick=()=>{$('housePanel').hidden=true;if(typeof planOpen==='function')planOpen();};
$('houseMove').onclick=()=>{
 housePlaceMode=true;
 // Paslėpiame redaktoriaus lentelę, kad ji neuždengtų žemės ir vietos,
 // į kurią žaidėjas turi bakstelėti telefone.
 $('housePanel').hidden=true;
 $('hint').textContent='Pasirink namo vietą: bakstelėk norimą tašką ant žemės.';
 $('houseMoveHint').textContent='Vietos pasirinkimas įjungtas. Bakstelėk žemę 3D vaizde.';
 toast('Bakstelėk norimą vietą ant žemės.',1800);
};
$('houseInside').onclick=()=>{houseSetInside(true);$('houseInside').hidden=true;$('houseOutside').hidden=false;};
$('houseOutside').onclick=()=>{houseSetInside(false);$('houseInside').hidden=false;$('houseOutside').hidden=true;};
const _houseRay=new T.Raycaster(),_houseNdc=new T.Vector2();
R.domElement.addEventListener('pointerup',e=>{
 if(!housePlaceMode)return;
 // Tik bakstelėjimas 3D vaizde; koordinatės skaičiuojamos pagal tikrą canvas dydį.
 const rect=R.domElement.getBoundingClientRect();
 if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return;
 e.preventDefault();
 _houseNdc.x=((e.clientX-rect.left)/rect.width)*2-1;
 _houseNdc.y=-((e.clientY-rect.top)/rect.height)*2+1;
 _houseRay.setFromCamera(_houseNdc,cam);
 const hits=_houseRay.intersectObject(gr,false);
 if(!hits.length){toast('Nepavyko pasirinkti vietos. Bakstelėk žemės plotą.');return;}
 const point=hits[0].point;
 H.position.x=cl(point.x,-55,55);
 H.position.z=cl(point.z,-55,55);
 H.position.y=0;
 H.updateMatrixWorld(true);
 housePlaceMode=false;
 $('houseMoveHint').textContent='Namo vieta pakeista. Gali pradėti statyti.';
 $('hint').textContent='Namo vieta pasirinkta. Atidaryk „Namas“, jei nori keisti nustatymus.';
 toast('Namo vieta pasirinkta.');
});
