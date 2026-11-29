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
 const wide=houseCfg.window==='small'?0.85:houseCfg.window==='panoramic'?2.45:1.45;
 const high=houseCfg.window==='small'?0.95:houseCfg.window==='panoramic'?1.55:1.3;
 const frame=0.10, depth=.16;
 const glass=new T.Mesh(new T.BoxGeometry(wide-frame*.8,high-frame*.8,.055),houseMat(houseCfg.windowColor,.22));
 glass.material.transparent=true;glass.material.opacity=.72;g.add(glass);
 const fc=houseCfg.wallColor==='#ffffff'?'#eeeeee':'#f0e8dc';
 houseBox(g,wide,frame,depth,fc,0,high/2,-.02);
 houseBox(g,wide,frame,depth,fc,0,-high/2,-.02);
 houseBox(g,frame,high,depth,fc,-wide/2,0,-.02);
 houseBox(g,frame,high,depth,fc,wide/2,0,-.02);
 if(houseCfg.window==='classic'){
  houseBox(g,.055,high-.12,.06,fc,0,0,-.12);
  houseBox(g,wide-.12,.055,.06,fc,0,0,-.12);
 }
 if(side)g.rotation.y=Math.PI/2;
 // Langų grupė registruojama statybų progresui (nepriklauso houseBuild lokaliai funkcijai).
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
 // Visa durų konstrukcija turi vieną bendrą vietinę koordinačių sistemą.
 // Tai apsaugo varčią, staktą ir slenkstį nuo tarpusavio poslinkių.
 const frame='#eee5d8', jamb=.12, wallFace=frontZ+.14;
 const slabZ=wallFace+.015;
 if(houseCfg.door==='double'){
  const leaf=(doorW-.045)/2;
  houseBox(g,leaf,doorH,.10,col,-leaf/2-.0225,bottom,slabZ);
  houseBox(g,leaf,doorH,.10,col, leaf/2+.0225,bottom,slabZ);
  houseBox(g,.045,doorH-.04,.045,'#d8b77a',0,bottom+.02,slabZ-.06);
 }else{
  houseBox(g,doorW,doorH,.10,col,0,bottom,slabZ);
  if(houseCfg.door==='glass'){
   const pane=new T.Mesh(new T.BoxGeometry(.58,1.38,.035),houseMat(houseCfg.windowColor,.2));
   pane.position.set(0,bottom+.38+.69,slabZ-.07);
   g.add(pane);
  }else{
   houseBox(g,.11,.11,.035,'#d8b77a',doorW*.30,bottom+1.02,slabZ-.075);
   houseBox(g,.68,.045,.035,'#9b7049',0,bottom+.15,slabZ-.075);
  }
 }
 // Stakta statoma už varčios kraštų, o viršutinė sąrama jungia abu statramsčius.
 const outer=doorW/2+jamb/2;
 houseBox(g,jamb,doorH+.12,.18,frame,-outer,bottom-.02,wallFace+.025);
 houseBox(g,jamb,doorH+.12,.18,frame, outer,bottom-.02,wallFace+.025);
 houseBox(g,doorW+2*jamb,.12,.18,frame,0,bottom+doorH+.04,wallFace+.025);
 // Slenkstis ir laiptelis yra priešais durų plokštumą, bet jos neuždengia.
 houseBox(g,doorW+.24,.075,.20,'#d7d0c4',0,.16,wallFace+.13);
 houseBox(g,1.55,.13,.58,'#a99b82',0,.015,wallFace+.43);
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
 // Priekinė siena su tikromis angomis durims ir dviem langams.
 // Apatinė ir viršutinė juostos sujungia fasadą, o vertikalios dalys
 // palieka laisvas angas – langai nebeatrodo kaip juodos skylės sienoje.
 wallSegment(houseParts.walls,w,.95,.25,0,y,frontZ);
 wallSegment(houseParts.walls,w,.55,.25,0,y+2.25,frontZ);
 const doorOpening=houseCfg.door==='double'?1.95:1.35;
 const openings=[[-w*.30,1.45], [0,doorOpening], [w*.30,1.45]];
 let cursor=-w/2;
 for(const [cx,ow] of openings){
  const left=cx-ow/2, right=cx+ow/2;
  if(left>cursor) wallSegment(houseParts.walls,left-cursor,1.30,.25,(left+cursor)/2,y+.95,frontZ);
  cursor=right;
 }
 if(cursor<w/2) wallSegment(houseParts.walls,w/2-cursor,1.30,.25,(cursor+w/2)/2,y+.95,frontZ);
 // side/rear walls
 for(const [x,z,ww,dd] of [[0,backZ,w,.25],[-w/2,0,.25,d],[w/2,0,.25,d]]){
  wallSegment(houseParts.walls,ww,wallH,dd,x,y,z);
 }
 // Corner posts, lintels and wall trim
 for(const x of [-w/2+.12,w/2-.12])for(const z of [-d/2+.12,d/2-.12]){
  const post=houseBox(houseParts.walls,.22,wallH+.12,.22,trim,x,y-.02,z);add(1,houseParts.walls,post);
 }
 // Doors and windows
 houseDoor();
 houseWindow(houseParts.windows,-w*.30,1.85,frontZ+.15,false);
 houseWindow(houseParts.windows,w*.30,1.85,frontZ+.15,false);
 houseWindow(houseParts.windows,0,1.85,backZ-.15,false);
 // side windows are rotated to face outward
 houseWindow(houseParts.windows,-w/2-.15,1.85,0,true);
 houseWindow(houseParts.windows,w/2+.15,1.85,0,true);
 // Stogas: abu šlaitai remiasi į tą patį kraigą ir sutampa su sienų viršumi.
 const roof=houseParts.roof, rc=houseCfg.roofColor;
 if(houseCfg.roof==='flat'){
  houseBox(roof,w+.55,.24,d+.55,rc,0,y+wallH,0);
  houseBox(roof,w+.25,.08,d+.25,trim,0,y+wallH-.08,0);
 }else if(houseCfg.roof==='hip'){
  const geo=new T.ConeGeometry(Math.max(w,d)*.72,1.8,4);
  geo.rotateY(Math.PI/4);
  const m=new T.Mesh(geo,houseMat(rc));
  m.scale.set(1,.85,d/w);
  m.position.set(0,y+wallH+.90,0);
  m.castShadow=true; m.receiveShadow=true; roof.add(m);
 }else{
  const run=d/2, rise=1.8, roofWidth=w+.36;
  const eaveY=y+wallH, ridgeY=eaveY+rise;
  // Kiekvienas šlaitas yra tikslus keturkampis: abu viršutiniai
  // kraštai dalijasi ta pačia kraigo linija, todėl nebesusikryžiuoja.
  function roofPanel(zSign){
   const zEave=zSign*run;
   const thick=.10;
   const a=new T.Vector3(-roofWidth/2,ridgeY,0);
   const b=new T.Vector3( roofWidth/2,ridgeY,0);
   const c=new T.Vector3( roofWidth/2,eaveY,zEave);
   const d0=new T.Vector3(-roofWidth/2,eaveY,zEave);
   const normal=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(c,a)).normalize();
   const off=normal.multiplyScalar(thick);
   const verts=[
    a,b,c, a,c,d0,
    a.clone().sub(off),c.clone().sub(off),b.clone().sub(off),
    a.clone().sub(off),d0.clone().sub(off),c.clone().sub(off),
    a,a.clone().sub(off),b.clone().sub(off),
    b,b.clone().sub(off),c.clone().sub(off),
    c,c.clone().sub(off),d0.clone().sub(off),
    d0,d0.clone().sub(off),a.clone().sub(off)
   ].flatMap(v=>[v.x,v.y,v.z]);
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:rc,roughness:.86,side:T.DoubleSide}));
   mesh.castShadow=true;mesh.receiveShadow=true;roof.add(mesh);
  }
  roofPanel(1);
  roofPanel(-1);
  // Kraigo ir karnizai uždengia plokščių kraštus, jų padėtis simetriška.
  houseBox(roof,roofWidth+.08,.14,.18,rc,0,ridgeY-.06,0);
  houseBox(roof,roofWidth+.10,.14,.18,rc,0,eaveY-.06,run);
  houseBox(roof,roofWidth+.10,.14,.18,rc,0,eaveY-.06,-run);
  // Frontonų trikampiai tiksliai užpildo tarpą nuo sienos viršaus iki kraigo.
  for(const z of [frontZ-.14,backZ+.14]){
   const geoG=new T.BufferGeometry();
   const verts=new Float32Array([
    -w/2,0,0,  w/2,0,0,  0,rise,0
   ]);
   geoG.setAttribute('position',new T.BufferAttribute(verts,3));
   geoG.computeVertexNormals();
   const gm=new T.Mesh(geoG,new T.MeshStandardMaterial({color:wall,roughness:.86,side:T.DoubleSide}));
   gm.position.set(0,eaveY,z);
   gm.castShadow=true;gm.receiveShadow=true;
   houseParts.walls.add(gm);
   gm.userData.s=gm.scale.clone();gm.visible=false;P[1].push(gm);
  }
 }
 // Kaminas / stogo detalė dedama tik ant stogo plokštumos.
 if(houseCfg.roof!=='flat')
  houseBox(roof,.38,.62,.38,'#765044',w*.28,y+wallH+.16,-d*.22);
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
