// Namo redaktorius: pasirenkama vieta, forma, durys, langai, stogas ir spalvos.
'use strict';
const P=[[],[],[],[],[],[]], H=new T.Group();
H.name='editable-house'; H.position.set(0,0,-12); sc.add(H);
const houseCfg={shape:'classic',door:'wood',window:'large',roof:'gable',
 wallColor:'#b5523b',doorColor:'#70452c',windowColor:'#8fd0ff',roofColor:'#8f382e'};
let houseInside=false, housePlaceMode=false;
const houseParts={walls:new T.Group(),windows:new T.Group(),doors:new T.Group(),roof:new T.Group(),base:new T.Group(),fence:new T.Group(),path:new T.Group()};
Object.values(houseParts).forEach(g=>H.add(g));
function houseMat(hex,rough=.82){return new T.MeshStandardMaterial({color:hex,roughness:rough,metalness:0})}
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
function houseWindow(parent,x,y,z,side){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);
 const wide=houseCfg.window==='small'?.85:houseCfg.window==='panoramic'?2.45:1.45;
 const high=houseCfg.window==='small'?.95:houseCfg.window==='panoramic'?1.55:1.3;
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
 if(side)g.rotation.y=Math.PI/2;
 g.userData.s=g.scale.clone();
 g.visible=true;
 P[2].push(g);
}
function houseDoor(){
 const g=houseParts.doors;
 const col=houseCfg.doorColor;
 const doorW=houseCfg.door==='double'?1.72:(houseCfg.door==='glass'?.98:1.05);
 const doorH=2.12, bottom=.25;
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

 // Slenkstis ir laiptelis centruojami su varčia, ne su staktos išore.
 houseBox(g,doorW+.20,.07,.22,'#d7d0c4',0,.16,wallFront+.12);
 houseBox(g,Math.max(1.35,doorW+.42),.13,.58,'#a99b82',0,.015,wallFront+.42);

 g.visible=false;
 g.userData.s=g.scale.clone();
 P[1].push(g);
}
function houseBuild(){
 Object.values(houseParts).forEach(houseClear);P.forEach(a=>a.length=0);
 const w=houseCfg.shape==='wide'?11:houseCfg.shape==='compact'?7:9;
 const d=houseCfg.shape==='L'?9:7, wallH=3.05, y=.25;
 const wall=houseCfg.wallColor, trim='#e8dfd0';
 const add=(k,parent,o)=>{o.userData.s=o.scale.clone();o.visible=false;P[k].push(o);return o};
 // foundation / floor sections
 for(let x=-w/2;x<w/2;x+=w/3){
  add(0,houseParts.base,houseBox(houseParts.base,w/3-.04,.28,d,'#8b8982',x+w/6,y-.25,0));
 }
 // four walls as framed, segmented geometry leaves openings for door and windows
 const frontZ=d/2, backZ=-d/2;
 function wallSegment(parent,ww,hh,dd,x,yy,z){
  const o=houseBox(parent,ww,hh,dd,wall,x,yy,z);add(1,parent,o);return o;
 }
 // Priekinis fasadas sudaromas iš atskirų sienos segmentų.
 // Durų anga lieka atvira nuo grindų iki sąramos; langų angos – nuo palangės iki viršaus.
 const doorOpening=houseCfg.door==='double'?2.02:(houseCfg.door==='glass'?1.28:1.35);
 const doorTop=y+2.12+.25;
 const windowBottom=1.85-(houseCfg.window==='small'?.95:houseCfg.window==='panoramic'?1.55:1.3)/2;
 const windowTop=1.85+(houseCfg.window==='small'?.95:houseCfg.window==='panoramic'?1.55:1.3)/2;
 const leftWin=-w*.30, rightWin=w*.30;
 const winW=houseCfg.window==='small'?.85:houseCfg.window==='panoramic'?2.45:1.45;
 function rowSegments(xOpenings,bottom,top){
  const height=top-bottom;
  if(height<=.001)return;
  let cursor=-w/2;
  for(const [cx,ow] of xOpenings){
   const left=cx-ow/2,right=cx+ow/2;
   if(left>cursor+.001)wallSegment(houseParts.walls,left-cursor,height,.25,(left+cursor)/2,bottom,frontZ);
   cursor=Math.max(cursor,right);
  }
  if(cursor<w/2-.001)wallSegment(houseParts.walls,w/2-cursor,height,.25,(cursor+w/2)/2,bottom,frontZ);
 }
 // Apačia: paliekama durų anga, bet siena lieka po langais.
 rowSegments([[0,doorOpening]],y,windowBottom);
 // Langų ir durų zona: visos trys angos atskirtos nuo sienos.
 rowSegments([[leftWin,winW],[0,doorOpening],[rightWin,winW]],windowBottom,Math.min(windowTop,doorTop));
 // Langų angos užpildomos sienos segmentais: stiklas ir rėmai nerodomi.
 wallSegment(houseParts.walls,winW,windowTop-windowBottom,.25,leftWin,windowBottom,frontZ);
 wallSegment(houseParts.walls,winW,windowTop-windowBottom,.25,rightWin,windowBottom,frontZ);
 // Virš durų, bet žemiau langų viršaus – siaura sąrama tik virš durų.
 if(doorTop<windowTop)
  wallSegment(houseParts.walls,doorOpening,windowTop-doorTop,.25,0,doorTop,frontZ);
 // Viršutinė vientisa fasado juosta uždaro sieną iki karnizo.
 wallSegment(houseParts.walls,w,wallH-(windowTop-y),.25,0,windowTop,frontZ);
 // side/rear walls
 for(const [x,z,ww,dd] of [[0,backZ,w,.25],[-w/2,0,.25,d],[w/2,0,.25,d]]){
  wallSegment(houseParts.walls,ww,wallH,dd,x,y,z);
 }
 // Corner posts, lintels and wall trim
 for(const x of [-w/2+.12,w/2-.12])for(const z of [-d/2+.12,d/2-.12]){
  const post=houseBox(houseParts.walls,.22,wallH+.12,.22,trim,x,y-.02,z);add(1,houseParts.walls,post);
 }
 // Doors are visible; window openings remain covered by the wall geometry.
 // Langai sąmoningai nerodomi žaidimo vaizde.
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
    color:rc,roughness:.82,metalness:0,side:T.DoubleSide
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
  // Šoninių sienų frontonai užpildo tarpus tarp sienų viršaus ir stogo.
  // Trikampiai dedami tik ant kairiojo ir dešiniojo namo šonų,
  // todėl priekyje ir gale neatsiranda kyšančių trikampių.
  function addSideGable(x){
   const xa=x-.126, xb=x+.126;
   const A=[xa,eaveY,-halfD], B=[xa,eaveY,halfD], C=[xa,ridgeY,0];
   const D=[xb,eaveY,-halfD], E=[xb,eaveY,halfD], F=[xb,ridgeY,0];
   const verts=[];
   const tri=(a,b,c)=>verts.push(...a,...b,...c);
   // Išoriniai ir vidiniai trikampio paviršiai.
   tri(A,B,C); tri(D,F,E);
   // Trikampio storio šonai.
   tri(A,D,E); tri(A,E,B);
   tri(B,E,F); tri(B,F,C);
   tri(C,F,D); tri(C,D,A);
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({
    color:wall,roughness:.86,side:T.DoubleSide
   }));
   mesh.castShadow=true;mesh.receiveShadow=true;
   houseParts.walls.add(mesh);
   mesh.userData.s=mesh.scale.clone();mesh.visible=false;P[1].push(mesh);
  }
  addSideGable(-w/2);
  addSideGable(w/2);

 }
 // Kaminas sąmoningai nebekuriamas automatiškai: jo fiksuota vieta
 // ankstesnėje geometrijoje kirsdavosi su stogo šlaitu.
 // Fence and path remain available as the later construction stages.
 for(let x=-10;x<=10;x+=2){
  const post=houseBox(houseParts.fence,.18,1.15,.18,'#c8955a',x,.0,-7);add(4,houseParts.fence,post);
  if(x<10){const rail=houseBox(houseParts.fence,1.8,.12,.10,'#d9aa6e',x+1,.35,-7);add(4,houseParts.fence,rail);}
 }
 for(let z=-6;z<=8;z+=2){
  const post=houseBox(houseParts.fence,.18,1.15,.18,'#c8955a',10,.0,z);add(4,houseParts.fence,post);
  if(z<8){const rail=houseBox(houseParts.fence,.10,.12,1.8,'#d9aa6e',10,.35,z+1);add(4,houseParts.fence,rail);}
 }
 for(let z=-6;z<=8;z+=.85){
  const tile=houseBox(houseParts.path,.8,.08,.75,'#bdb7ad',-.45,-.02,z);add(5,houseParts.path,tile);
 }
 // L extension creates a visibly different footprint
 if(houseCfg.shape==='L'){
  const wing=new T.Group();wing.position.set(-w*.25,0,-d*.55);H.add(wing);
  houseBox(wing,w*.52,wallH,.25,wall,-w*.24,y,-d*.42);
  houseBox(wing,.25,wallH,d*.55,wall,-w*.5,y,-d*.7);
  houseBox(wing,w*.52,.2,d*.55,rc,-w*.24,y+wallH,-d*.7);
  houseParts.walls.add(wing);wing.visible=false;wing.userData.s=wing.scale.clone();P[1].push(wing);
 }
 houseParts.roof.visible=false;houseParts.roof.userData.s=houseParts.roof.scale.clone();P[3].push(houseParts.roof);
 H.updateMatrixWorld(true);
}
function prog(k,p){
 const a=P[k],n=a.length;
 a.forEach((o,i)=>{const l=cl(p*n-i,0,1);o.visible=l>0;o.scale.set(o.userData.s.x,o.userData.s.y*l,o.userData.s.z)});
}
function houseRefresh(){
 houseBuild();
 for(let k=0;k<P.length;k++)if(done&&done[k])prog(k,1);
 if(houseInside){
  houseParts.roof.visible=false;
  houseParts.walls.children.forEach(o=>{if(o.position&&o.position.z>0.2)o.visible=false;});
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
