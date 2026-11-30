// Namo redaktorius: pasirenkama vieta, forma, durys, langai, stogas ir spalvos.
'use strict';
const P=[[],[],[],[],[],[],[],[]], H=new T.Group();
const houseDim={w:9,d:7};
H.name='editable-house'; H.position.set(0,0,-12); sc.add(H);
const houseCfg={shape:'classic',door:'wood',window:'large',roof:'gable',
 wallColor:'#b5523b',doorColor:'#70452c',windowColor:'#8fd0ff',roofColor:'#8f382e'};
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
function houseWindow(parent,x,yc,z,rotY,wide,high){
 const g=new T.Group();g.position.set(x,yc,z);g.rotation.y=rotY||0;parent.add(g);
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
function houseDoor(){
 const g=houseParts.doors;
 const col=houseCfg.doorColor;
 const doorW=houseCfg.door==='double'?1.72:(houseCfg.door==='glass'?.98:1.05);
 const doorH=2.12, bottom=FOUND_H;
 const d=houseCfg.shape==='L'?9:7;
 const frontZ=d/2;
 const jamb=.12, frame='#eee5d8';
 const wallFront=frontZ+.125;
 const frameZ=wallFront+.075;
 const leafZ=wallFront+.025;

 // Varčia centruojama tiksliai į priekinės sienos durų angą.
 if(houseCfg.door==='double'){
  const leafW=(doorW-.045)/2;
  houseBox(g,leafW,doorH,.075,col,-leafW/2-.0225,bottom,leafZ);
  houseBox(g,leafW,doorH,.075,col, leafW/2+.0225,bottom,leafZ);
  houseBox(g,.045,doorH-.04,.035,'#d8b77a',0,bottom+.02,leafZ-.055);
 }else{
  houseBox(g,doorW,doorH,.075,col,0,bottom,leafZ);
  if(houseCfg.door==='glass'){
   const pane=new T.Mesh(
    new T.BoxGeometry(.56,1.35,.025),
    houseMat(houseCfg.windowColor,.2)
   );
   pane.material.transparent=true;pane.material.opacity=.78;
   pane.position.set(0,bottom+1.05,leafZ-.052);
   g.add(pane);
  }else{
   houseBox(g,.10,.10,.025,'#d8b77a',doorW*.30,bottom+1.02,leafZ-.052);
   houseBox(g,.68,.045,.025,'#9b7049',0,bottom+.18,leafZ-.052);
  }
 }

 // Staktos išoriniai kraštai telpa į durų angą ir yra vienoje plokštumoje.
 const outer=doorW/2+jamb/2;
 houseBox(g,jamb,doorH+.10,.16,frame,-outer,bottom-.015,frameZ);
 houseBox(g,jamb,doorH+.10,.16,frame, outer,bottom-.015,frameZ);
 houseBox(g,doorW+2*jamb,.12,.16,frame,0,bottom+doorH+.035,frameZ);

 // Slenkstis ir du betoniniai laipteliai nuo žemės iki pamato viršaus.
 const sw2=Math.max(1.35,doorW+.42);
 houseBox(g,doorW+.20,.07,.22,'#d7d0c4',0,FOUND_H-.07,wallFront+.12);
 houseBox(g,sw2,FOUND_H*.75,.5,'#a99b82',0,0,wallFront+.125+.25);
 houseBox(g,sw2,FOUND_H*.375,.5,'#a99b82',0,0,wallFront+.125+.75);

 g.visible=false;
 g.userData.s=g.scale.clone();
 P[4].push(g);   // durys statomos kartu su langais, todėl sienų etape lieka tuščia anga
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
  const lim=df.limit?df.limit(r):L2;
  if(lim<.2)break;
  const edges=[];
  if(r%2===0){for(let k=0;k<=n;k++)edges.push(k*pw);}
  else{edges.push(0);for(let k=0;k<n;k++)edges.push((k+.5)*pw);edges.push(len);}
  const row=[];
  for(let i=0;i<edges.length-1;i++){
   let parts=[[Math.max(edges[i]-L2,-lim),Math.min(edges[i+1]-L2,lim)]];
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
function houseWalls(w,d,wallH,y){
 const R=BRICK.rows,ch=wallH/R,A=BRICK.anim;
 const wd=houseWindowDims(ch,y);
 const dk=houseCfg.door,doorW=dk==='double'?1.72:(dk==='glass'?.98:1.05),doorRows=Math.round(2.29/ch);
 const dOp=(doorW+.2)/2;
 const win=u=>({u0:u-wd.wide/2,u1:u+wd.wide/2,r0:wd.sill,r1:wd.sill+wd.rows,win:true,u});
 const gable=houseCfg.roof==='gable',halfD=d/2+.32,slope=1.8/halfD;
 const gRows=R+Math.ceil(1.8/ch)+1;
 const gLim=(len)=>r=>r<R?len/2:Math.min(len/2,halfD-((r+1-R)*ch+.16)/slope-.03);
 const sideLen=d-.25;
 // Namo pusės: priekis (durys + 2 langai), dešinė ir kairė (po langą), galas (2 langai).
 const defs=[
  {cx:0,cz:d/2,rot:0,len:w+.25,rows:R,ops:[win(-w*.3),win(w*.3),{u0:-dOp,u1:dOp,r0:0,r1:doorRows}]},
  {cx:w/2,cz:0,rot:Math.PI/2,len:sideLen,rows:gable?gRows:R,limit:gable?gLim(sideLen):null,ops:[win(0)]},
  {cx:0,cz:-d/2,rot:Math.PI,len:w+.25,rows:R,ops:[win(-w*.3),win(w*.3)]},
  {cx:-w/2,cz:0,rot:-Math.PI/2,len:sideLen,rows:gable?gRows:R,limit:gable?gLim(sideLen):null,ops:[win(0)]}
 ];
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
  const wl={bm,mm,segs,start:HW.total,len:df.len,cx:df.cx,cz:df.cz,rot:df.rot};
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
  for(const o of df.ops)if(o.win)houseWindow(houseParts.windows,df.cx+tx*o.u,wd.yc,df.cz+tz*o.u,df.rot,wd.wide,wd.high);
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
 const li=idx-wl.start,s=wl.segs[li],hx=H.position.x,hz=H.position.z;
 const tx=Math.cos(wl.rot),tz=-Math.sin(wl.rot),nx=Math.sin(wl.rot),nz=Math.cos(wl.rot);
 const hw=wl.cx*nx+wl.cz*nz;                       // atstumas nuo namo centro iki sienos
 const slide=Math.sin(li/Math.max(1,wl.segs.length)*Math.PI*3)*wl.len*.18;
 const sx=wl.cx+nx*2.1+tx*slide,sz=wl.cz+nz*2.1+tz*slide;
 const bx=ch.position.x-hx,bz=ch.position.z-hz;
 const out=bx*nx+bz*nz;
 // Jei statytojas kitoje namo pusėje – pirmiausia apeina namo kampą, o ne eina per sieną.
 if(out<hw+.9&&Math.hypot(bx-sx,bz-sz)>2.4){
  const sg=(bx*tx+bz*tz)>=0?1:-1,e=wl.len/2+2.4;
  return{x:hx+nx*(hw+2.3)+tx*sg*e,z:hz+nz*(hw+2.3)+tz*sg*e,fx:hx+wl.cx,fz:hz+wl.cz,tol:.5,tool:'trowel',a0:-.4,a1:.1,sp:6,walk:true};
 }
 return{x:hx+sx,z:hz+sz,fx:hx+wl.cx+tx*s.m,fz:hz+wl.cz+tz*s.m,tol:1,tool:'trowel',
  a0:-1.0-.5*(s.r/O.R),a1:.35,sp:11,walk:false};
}
function houseBuild(){
 Object.values(houseParts).forEach(houseClear);P.forEach(a=>a.length=0);
 const w=houseCfg.shape==='wide'?11:houseCfg.shape==='compact'?7:9;
 const d=houseCfg.shape==='L'?9:7, wallH=3.05, y=FOUND_H;
 houseDim.w=w;houseDim.d=d;
 if(typeof siteBuild==='function')siteBuild(w,d);
 const wall=houseCfg.wallColor, trim='#e8dfd0';
 const add=(k,parent,o)=>{o.userData.s=o.scale.clone();o.visible=false;P[k].push(o);return o};
 houseWalls(w,d,wallH,y);
 houseDoor();
 // Stogas kuriamas kaip dvi vientisos keturkampės plokštumos su storiu.
 // Visų viršūnių koordinatės aprašomos tiesiogiai namo vietinėje sistemoje,
 // todėl šlaitai tiksliai susitinka kraige ir nesiremia į neteisingas sukimosi ašis.
 const roof=houseParts.roof, rc=houseCfg.roofColor;
 if(houseCfg.roof==='flat'){
  houseBox(roof,w+.65,.24,d+.65,rc,0,y+wallH,0);
  houseBox(roof,w+.35,.08,d+.35,trim,0,y+wallH-.08,0);
 }else if(houseCfg.roof==='hip'){
  const geo=new T.ConeGeometry(Math.max(w,d)*.72,1.8,4);
  geo.rotateY(Math.PI/4);
  const m=new T.Mesh(geo,houseMat(rc));
  m.scale.set(1,.85,d/w);
  m.position.set(0,y+wallH+.90,0);
  m.castShadow=true;m.receiveShadow=true;roof.add(m);
 }else{
  const eaveY=y+wallH, ridgeY=eaveY+1.8;
  const halfD=d/2+.32, halfW=w/2+.38, thickness=.16;
  function addRoofPanel(points){
   const bottom=points.map(p=>[p[0],p[1]-thickness,p[2]]);
   const verts=[];
   const tri=(arr,ids)=>ids.forEach(i=>verts.push(...arr[i]));
   // viršus, apačia ir keturi šoniniai paviršiai
   tri(points,[0,1,2,0,2,3]);
   tri(bottom,[0,2,1,0,3,2]);
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    tri([...points,...bottom],[i,j,4+j,i,4+j,4+i]);
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
    color:lin(rc),roughness:.82,metalness:0,side:T.DoubleSide
   }));
   mesh.castShadow=true;mesh.receiveShadow=true;roof.add(mesh);
  }
  // Priekinis šlaitas (+Z) ir galinis šlaitas (-Z) turi bendrą kraigo briauną.
  addRoofPanel([
   [-halfW,eaveY,halfD],
   [ halfW,eaveY,halfD],
   [ halfW,ridgeY,0],
   [-halfW,ridgeY,0]
  ]);
  addRoofPanel([
   [-halfW,ridgeY,0],
   [ halfW,ridgeY,0],
   [ halfW,eaveY,-halfD],
   [-halfW,eaveY,-halfD]
  ]);
  // Kraigo dangtelis uždengia siūlę per visą namo ilgį.
  houseBox(roof,w+.86,.13,.22,rc,0,ridgeY-.06,0);
  // Frontonai (trikampiai šoniniuose galuose) mūrijami plytomis – žr. houseWalls().

 }
 // Kaminas sąmoningai nebekuriamas automatiškai: jo fiksuota vieta
 // ankstesnėje geometrijoje kirsdavosi su stogo šlaitu.
 // Fence and path remain available as the later construction stages.
 for(let x=-10;x<=10;x+=2){
  const post=houseBox(houseParts.fence,.18,1.15,.18,'#c8955a',x,.0,-7);add(6,houseParts.fence,post);
  if(x<10){const rail=houseBox(houseParts.fence,1.8,.12,.10,'#d9aa6e',x+1,.35,-7);add(6,houseParts.fence,rail);}
 }
 for(let z=-6;z<=8;z+=2){
  const post=houseBox(houseParts.fence,.18,1.15,.18,'#c8955a',10,.0,z);add(6,houseParts.fence,post);
  if(z<8){const rail=houseBox(houseParts.fence,.10,.12,1.8,'#d9aa6e',10,.35,z+1);add(6,houseParts.fence,rail);}
 }
 for(let z=-6;z<=8;z+=.85){
  const tile=houseBox(houseParts.path,.8,.08,.75,'#bdb7ad',-.45,-.02,z);add(7,houseParts.path,tile);
 }
 // L extension creates a visibly different footprint
 if(houseCfg.shape==='L'){
  const wing=new T.Group();wing.position.set(-w*.25,0,-d*.55);H.add(wing);
  houseBox(wing,w*.52,wallH,.25,wall,-w*.24,y,-d*.42);
  houseBox(wing,.25,wallH,d*.55,wall,-w*.5,y,-d*.7);
  houseBox(wing,w*.52,.2,d*.55,rc,-w*.24,y+wallH,-d*.7);
  houseParts.walls.add(wing);wing.visible=false;wing.userData.s=wing.scale.clone();P[3].push(wing);
 }
 houseParts.roof.visible=false;houseParts.roof.userData.s=houseParts.roof.scale.clone();P[5].push(houseParts.roof);
 H.updateMatrixWorld(true);
}
function prog(k,p){
 if(k<3){if(typeof siteProg==='function')siteProg(k,p);return;}
 if(k===3)wallProg(p);
 const a=P[k],n=a.length;
 a.forEach((o,i)=>{const l=cl(p*n-i,0,1);o.visible=l>0;o.scale.set(o.userData.s.x,o.userData.s.y*l,o.userData.s.z)});
}
function houseRefresh(){
 houseBuild();
 for(let k=0;k<P.length;k++)if(done&&done[k])prog(k,1);
 if(houseInside){
  houseParts.roof.visible=false;
  houseParts.walls.children.forEach(o=>{if(o.position&&o.position.z>0.2)o.visible=false;});
  houseParts.windows.children.forEach(o=>{if(o.position&&o.position.z>0.2)o.visible=false;});
 }
}
function houseSetInside(on){
 houseInside=!!on;
 houseParts.roof.visible=!houseInside;
 // Iš vidaus pašalinamas stogas, priekinė siena ir jos išoriniai langai/durys.
 houseParts.walls.children.forEach(o=>{
  if(o.position&&o.position.z>0.2)o.visible=!houseInside;
 });
 houseParts.windows.children.forEach(o=>{
  if(o.position&&o.position.z>0.2)o.visible=!houseInside;
 });
 houseParts.doors.visible=!houseInside;
 if(houseInside){
  ch.visible=true;
  ch.position.set(H.position.x,H.position.y,H.position.z+0.1);
  ch.rotation.y=Math.PI;
  dist=5.5;pit=.28;
  toast('Vidaus vaizdas: stogas ir priekinė siena paslėpti. Paspausk „Išeiti iš namo“.',3500);
 }else{dist=9;pit=.5;toast('Grįžai į išorinį vaizdą.');}
}
function houseNear(){return Math.hypot(ch.position.x-H.position.x,ch.position.z-H.position.z)<10;}
function houseUI(){
 const el=$('housePanel');if(!el)return;
 const bind=(id,key)=>{const e=$(id);if(e)e.value=houseCfg[key];};
 bind('houseShape','shape');bind('doorType','door');bind('windowType','window');bind('roofType','roof');
 bind('wallColor','wallColor');bind('doorColor','doorColor');bind('windowColor','windowColor');bind('roofColor','roofColor');
}
function houseChange(key,value){houseCfg[key]=value;houseRefresh();}
houseBuild();

// Redaktoriaus valdikliai
$('houseEdit').onclick=()=>{$('housePanel').hidden=false;houseUI();};
$('houseClose').onclick=()=>{$('housePanel').hidden=true;if(housePlaceMode){housePlaceMode=false;$('houseMoveHint').textContent='Vietos pasirinkimas atšauktas.';$('hint').textContent='Vaikščiok: lazdelė (arba WASD). Kamerą sukiok pirštu. Spausk „Statyti“.';}};
for(const [id,key] of [['houseShape','shape'],['doorType','door'],['windowType','window'],['roofType','roof'],
 ['wallColor','wallColor'],['doorColor','doorColor'],['windowColor','windowColor'],['roofColor','roofColor']]){
 $(id).addEventListener('change',e=>houseChange(key,e.target.value));
}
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
