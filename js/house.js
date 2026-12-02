// Namo redaktorius: pasirenkama vieta, forma (daugiakampis), durys, langai, stogas ir spalvos.
'use strict';
const P=[[],[],[],[],[],[],[],[]], H=new T.Group();
const houseDim={w:9,d:7};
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
// Vienos sienos plytų išdėstymas: mūro rišimas (kas antra eilė pastumta per pusę plytos), angos išpjaunamos.
function wallLayout(df,R){
 const segs=[],len=df.len,L2=len/2,n=Math.max(2,Math.round(len/BRICK.pitch)),pw=len/n;
 for(let r=0;r<df.rows;r++){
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
   for(const [x0,x1] of parts)if(x1-x0>=.05)row.push({u0:x0,u1:x1,r});
  }
  row.sort((a,b)=>a.u0-b.u0);
  if(r%2===1)row.reverse();          // mūrininkas eina pirmyn–atgal
  segs.push(...row);
 }
 return segs;
}
function wallPlace(wl,i,f){
 const s=wl.segs[i],off=(1-f)*(1-f);
 _hq.setFromAxisAngle(_hz,off*.45);
 _hp.set(s.m,s.y+off*1.0,off*.6);
 _hs.set(Math.max(.02,s.l-BRICK.gap),HW.ch-BRICK.gap,BRICK.thick);
 wl.bm.setMatrixAt(i,_hm.compose(_hp,_hq,_hs));
}
function houseWalls(wallH,y,model){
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
  // Sienos viršus pagal stogą (frontonai dvišlaičiui stogui): aukštis virš sienų viršaus kas 5 cm.
  const N=Math.max(1,Math.ceil(len/.05)),tops=[];
  for(let k=0;k<=N;k++){
   const uu=-len/2+k*len/N,uc=Math.max(-e.len/2,Math.min(e.len/2,uu));
   tops.push(model.H(e.cx+e.tx*uc,e.cz+e.tz*uc));
  }
  const maxTop=Math.max(...tops),extra=Math.max(0,Math.floor((maxTop-.12)/ch));
  const allow=extra?(r=>{
   const need=(r+1-R)*ch+.12,iv=[];let ks=-1;
   for(let k=0;k<=N;k++){
    const ok=tops[k]>=need;
    if(ok&&ks<0)ks=k;
    if((!ok||k===N)&&ks>=0){const ke=ok?k:k-1;if(ke>ks)iv.push([-len/2+ks*len/N,-len/2+ke*len/N]);ks=-1;}
   }
   return iv;
  }):null;
  return{i:e.i,cx:e.cx,cz:e.cz,rot:e.rot,len,rows:R+extra,ops,allow};
 });
 const bg=brickGeometry(),mg=new T.BoxGeometry(1,1,1);
 const bmat=new T.MeshStandardMaterial({color:0xffffff,roughness:.9,metalness:0});
 const mmat=houseMat('#cfc6b3',1);
 let seed=4242;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const base=new T.Color(houseCfg.wallColor),col=new T.Color();
 HW={walls:[],total:0,A,ch,y,R};
 for(const df of defs){
  const segs=wallLayout(df,R),n=segs.length;
  const bm=new T.InstancedMesh(bg,bmat,Math.max(1,n)),mm=new T.InstancedMesh(mg,mmat,Math.max(1,n));
  for(const m of [bm,mm]){
   m.position.set(df.cx,y,df.cz);m.rotation.y=df.rot;
   m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;
   houseParts.walls.add(m);
  }
  const wl={bm,mm,segs,start:HW.total,len:df.len,cx:df.cx,cz:df.cz,rot:df.rot,i:df.i,hide:false};
  HW.walls.push(wl);HW.total+=n;
  segs.forEach((s,i)=>{
   s.m=(s.u0+s.u1)/2;s.l=s.u1-s.u0;s.y=(s.r+.5)*ch;
   _hq.identity();
   mm.setMatrixAt(i,_hm.compose(_hp.set(s.m,s.y,0),_hq,_hs.set(s.l,ch,BRICK.mortar)));
   col.copy(base).offsetHSL((rnd()-.5)*.02,(rnd()-.5)*.08,(rnd()-.5)*.10);
   bm.setColorAt(i,col.clone().convertSRGBToLinear());
   wallPlace(wl,i,1);
  });
  bm.count=0;mm.count=0;
  // Langai (statomi vėlesniame etape) – į tas pačias angas.
  const tx=Math.cos(df.rot),tz=-Math.sin(df.rot);
  for(const o of df.ops)if(o.win)houseWindow(houseParts.windows,df.cx+tx*o.u,wd.yc,df.cz+tz*o.u,df.rot,wd.wide,wd.high,df.i);
 }
}
// Progresas 0..1: plytos atsiranda po vieną (krenta iš viršaus), skiedinys užpildo siūles.
function wallProg(p){
 const O=HW;if(!O)return;
 const n=cl(p,0,1)*(O.total+O.A);
 for(const wl of O.walls){
  const loc=n-wl.start,len=wl.segs.length;
  const cnt=cl(Math.ceil(loc-1e-9),0,len);
  wl.bm.count=cnt;
  wl.mm.count=cl(Math.floor(loc-O.A*.6),0,len);
  for(let i=Math.max(0,cnt-O.A-3);i<cnt;i++)wallPlace(wl,i,cl((loc-i)/O.A,0,1));
  wl.bm.instanceMatrix.needsUpdate=true;
 }
}
// Kur stovi statytojas ir į kurią plytą žiūri (naudoja site.js -> siteWork).
function houseWallWork(p){
 const O=HW;if(!O||!O.total)return null;
 const n=cl(p,0,1)*(O.total+O.A),idx=cl(Math.floor(n),0,O.total-1);
 let wl=O.walls[0];
 for(const q of O.walls)if(idx>=q.start&&idx<q.start+q.segs.length)wl=q;
 const li=idx-wl.start,s=wl.segs[li],hx=0,hz=0;   // koordinatės namo vietinėje sistemoje (į pasaulio – siteWork)
 const tx=Math.cos(wl.rot),tz=-Math.sin(wl.rot),nx=Math.sin(wl.rot),nz=Math.cos(wl.rot);
 const slide=Math.sin(li/Math.max(1,wl.segs.length)*Math.PI*3)*wl.len*.18;
 const sx=wl.cx+nx*2.1+tx*slide,sz=wl.cz+nz*2.1+tz*slide;
 const[bx,bz]=W2H(ch.position.x,ch.position.z);
 const out=(bx-wl.cx)*nx+(bz-wl.cz)*nz;
 // Jei statytojas kitoje sienos pusėje – pirmiausia apeina sienos galą, o ne eina per sieną.
 if(out<.9&&Math.hypot(bx-sx,bz-sz)>2.4){
  const sg=((bx-wl.cx)*tx+(bz-wl.cz)*tz)>=0?1:-1,e=wl.len/2+2.4;
  return{x:hx+wl.cx+nx*2.3+tx*sg*e,z:hz+wl.cz+nz*2.3+tz*sg*e,fx:hx+wl.cx,fz:hz+wl.cz,tol:.5,tool:'trowel',a0:-.4,a1:.1,sp:6,walk:true};
 }
 return{x:hx+sx,z:hz+sz,fx:hx+wl.cx+tx*s.m,fz:hz+wl.cz+tz*s.m,tol:1,tool:'trowel',
  a0:-1.0-.5*(s.r/O.R),a1:.35,sp:11,walk:false};
}
function houseBuild(){
 Object.values(houseParts).forEach(houseClear);P.forEach(a=>a.length=0);
 const poly=houseCfg.poly,bb=fpBBox(poly),wallH=3.05,y=FOUND_H;
 houseDim.w=bb.w;houseDim.d=bb.d;
 if(typeof plotHousePlace==='function')plotHousePlace(bb.w,bb.d);   // namas pastatomas sklypo viduje
 if(typeof siteBuild==='function')siteBuild(poly);
 const add=(k,parent,o)=>{o.userData.s=o.scale.clone();o.visible=false;P[k].push(o);return o};
 // Stogas kuriamas iš kontūro (dvišlaitis, keturšlaitis ar plokščias) – sienų frontonai seka stogo kontūrą.
 const rg=fpRoofGeometry(poly,houseCfg.roof);
 houseWalls(wallH,y,rg.model);
 houseDoors();
 const roofMesh=new T.Mesh(rg.geo,new T.MeshStandardMaterial({color:lin(houseCfg.roofColor),roughness:.82,metalness:0,side:T.DoubleSide}));
 roofMesh.position.y=y+wallH;roofMesh.castShadow=true;roofMesh.receiveShadow=true;houseParts.roof.add(roofMesh);
 // Tvora kuriama kartu su sklypu, takas – nuo durų iki įvažiavimo (žr. js/plot.js).
 if(typeof plotBuildPath==='function')plotBuildPath(o=>add(7,houseParts.path,o));
 houseParts.roof.visible=false;houseParts.roof.userData.s=houseParts.roof.scale.clone();P[5].push(houseParts.roof);
 H.updateMatrixWorld(true);
}
function prog(k,p){
 if(k===6){if(typeof plotFenceProg==='function')plotFenceProg(PACTIVE,p);return;}
 if(k<3){if(typeof siteProg==='function')siteProg(k,p);return;}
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
  wl.bm.visible=wl.mm.visible=!hide;wl.hide=hide;
 });
 for(const grp of [houseParts.windows,houseParts.doors])grp.children.forEach(o=>{
  const wl=HW.walls[o.userData.wall],h=!!(wl&&wl.hide);
  o.userData.hide=h;o.visible=!!o.userData.b&&!h;
 });
}
function houseUncut(){
 houseParts.roof.userData.hide=false;houseParts.roof.visible=!!houseParts.roof.userData.b;
 if(HW)HW.walls.forEach(wl=>{wl.bm.visible=wl.mm.visible=true;wl.hide=false;});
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
