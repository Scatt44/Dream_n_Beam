// visureigis (Land Cruiser 100)
const car=new T.Group();car.position.set(6,typeof terrainHeight==='function'?terrainHeight(6,4):0,4);car.rotation.y=-.7;sc.add(car);
let inCar=false,spd=0,hd2=-.7;const carOb=[6,4,1.9],wh=[],carWheels=[];obs.push(carOb);
(()=>{const a=(...x)=>car.add(box(...x));
 a(2,.75,4.9,0xd9d2bd,0,.4,0);a(1.9,.75,3.6,0xf5f5f0,0,1.15,-.25);a(1.8,.1,.95,0xdcd5c0,0,1.15,2);
 for(const z of[.8,-.4,-1.5])a(1.96,.5,1,0x1b2836,0,1.3,z);
 a(1.8,.5,.05,0x1b2836,0,1.3,1.58);a(1.8,.5,.05,0x1b2836,0,1.3,-2.08);
 a(1.95,.1,3.7,0xf5f5f0,0,1.88,-.25);for(const x of[-.7,.7])a(.07,.08,3.2,0x2a2a2a,x,1.98,-.25);
 a(1.2,.5,.04,0xcfcfcf,0,.7,2.46);a(1.1,.4,.06,0x1b1b1b,0,.75,2.47);
 for(const x of[-.75,.75]){a(.4,.25,.06,0xfff4b0,x,.85,2.47);a(.35,.3,.06,0xcc2222,x,.95,-2.47);a(.15,.2,.25,0x222222,x*1.4,1.3,1.4)}
 a(2.08,.3,.35,0x6a6a6a,0,.2,2.4);a(2.08,.3,.35,0x6a6a6a,0,.2,-2.4);
 for(const[x,z]of[[-1,1.55],[1,1.55],[-1,-1.55],[1,-1.55]])a(.14,.08,1.1,0x2a2a2a,x,.9,z);
 for(const[x,z,f]of[[-1,1.55,1],[1,1.55,1],[-1,-1.55,0],[1,-1.55,0]]){const s=new T.Group(),r=new T.Group();s.position.set(x,.42,z);
  const t=new T.Mesh(new T.CylinderGeometry(.42,.42,.3,16),M(0x151515));t.rotation.z=Math.PI/2;
  const hb=new T.Mesh(new T.CylinderGeometry(.22,.22,.32,10),M(0xbbbbbb));hb.rotation.z=Math.PI/2;
  r.add(t,hb,box(.34,.34,.08,0x777777,0,-.17,0));s.add(r);car.add(s);wh.push([s,r,f])}})();
function drive(dt){
 const ix=jx+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),iy=jy+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),th=cl(-iy,-1,1),sr=cl(ix,-1,1);thrv=Math.abs(th);
 spd+=th*(th*spd<0?30:12)*dt;if(Math.abs(th)<.1)spd*=1-Math.min(1,1.2*dt);spd=cl(spd,-8,24);
 hd2-=sr*1.7*cl(spd/6,-1,1)*dt;
 car.position.x=cl(car.position.x+Math.sin(hd2)*spd*dt,-70,70);car.position.z=cl(car.position.z+Math.cos(hd2)*spd*dt,-70,70);if(typeof terrainHeight==='function'){
  const cs=Math.cos(hd2), sn=Math.sin(hd2);
  let groundSum=0;
  for(const lx of [-.94,.94]) for(const lz of [-1.58,1.58]){
    const wx=car.position.x+cs*lx+sn*lz;
    const wz=car.position.z-sn*lx+cs*lz;
    groundSum+=terrainHeight(wx,wz);
  }
  car.position.y=groundSum/4;
}else car.position.y=0;
 for(const o of obs){if(o===carOb)continue;const ax=car.position.x-o[0],az=car.position.z-o[1],q=Math.hypot(ax,az),m=o[2]+1.6;if(q<m){const nx=q>.001?ax/q:Math.sin(hd2),nz=q>.001?az/q:Math.cos(hd2);car.position.x=o[0]+nx*m;car.position.z=o[1]+nz*m;spd*=.9}}
 if(done[1]){const px=car.position.x,pz=car.position.z+12,ex=6-Math.abs(px),ez=5-Math.abs(pz);if(ex>0&&ez>0){spd*=.8;if(ex<ez)car.position.x=Math.sign(px||1)*6;else car.position.z=-12+Math.sign(pz||1)*5}}
 carOb[0]=car.position.x;carOb[1]=car.position.z;car.rotation.y=hd2;
 for(const[s,r,f]of wh){r.rotation.x+=spd*dt/.395;if(f)s.rotation.y=-sr*.4}for(const w of carWheels){w.group.rotation.x+=spd*dt/.395;if(w.front)w.group.rotation.y=-sr*.4}
 if(!Object.keys(dr).length){const df=((hd2+Math.PI-yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw+=df*Math.min(1,dt*(Math.abs(spd)>1.5?2:0))}}
function evUpd(){const e=$('ev'),near=Math.hypot(ch.position.x-car.position.x,ch.position.z-car.position.z)<4.8;e.hidden=!(inCar||(near&&!bld));$('cc').hidden=e.hidden;e.textContent=inCar?'🚪 Išlipti':'🚙 Įlipti';$('bb').style.display=inCar?'none':''}
$('ev').onclick=()=>{if(!inCar){audStart();inCar=true;ch.visible=false;spd=0;hd2=car.rotation.y;$('pn').hidden=true;toast('Važiuok: lazdelė pirmyn – gazas, atgal – stabdis ir atbulinė, į šonus – vairas.',4000)}
 else{inCar=false;spd=0;ch.position.set(car.position.x+Math.cos(hd2)*2.7,0,car.position.z-Math.sin(hd2)*2.7);ch.rotation.y=hd2;ch.visible=true}};


// ===== BULDOZERIS V2: vikšrinis CAT tipo buldozeris + fizinės kliūtys =====
const dozer = new T.Group();
dozer.name = 'tracked-bulldozer';
dozer.position.set(-9, typeof terrainHeight==='function'?terrainHeight(-9,5):0, 5);
sc.add(dozer);
let inDozer = false, dozerSpeed = 0, dozerHeading = 0, bladeRaised = true;
let bladeTarget = 0.30, bladeAngle = 0.30;
// Vikšrų trinkelių trajektorijos bus paimtos iš tikrųjų GLB modelio koordinačių.
// Taip priekinė ir galinė arkos tiksliai sutampa su vikšro geometrija.
const dozerTrackPads = [];
const dozerTrackPathSources = {
  pad: {L: [], R: []},
  cleat: {L: [], R: []}
};
let tmrDozerTrack = 0;
function _dozerTrackPose(index, path){
  const n=path.length;
  const wrap=i=>((i%n)+n)%n;
  const i0=Math.floor(index), t=index-i0;
  const p0=path[wrap(i0)], p1=path[wrap(i0+1)];
  const y=p0.y+(p1.y-p0.y)*t, z=p0.z+(p1.z-p0.z)*t;
  const prev=path[wrap(i0-1)], next=path[wrap(i0+1)];
  const angle=Math.atan2(next.z-prev.z,next.y-prev.y);
  return {y,z,angle};
}
let _dozerLastX = dozer.position.x, _dozerLastZ = dozer.position.z, _dozerPaintDistance = 0;
let _dozerGradeDistance = 0;
const _dozerSoilMat = new T.MeshStandardMaterial({color:0x76502f,roughness:1,metalness:0,polygonOffset:true,polygonOffsetFactor:-1});
const _dozerSoilGeo = new T.PlaneGeometry(3.35,0.9);
function _dozerPaintSoil(x,z,yaw){
  const patch = new T.Mesh(_dozerSoilGeo,_dozerSoilMat);
  patch.rotation.order='YXZ';
  patch.rotation.set(-Math.PI/2,yaw,0);
  patch.position.set(x,(typeof terrainHeight==='function'?terrainHeight(x,z):0)+.012,z);
  patch.receiveShadow=false; patch.castShadow=false; patch.renderOrder=2;
  patch.name='dozer-levelled-brown-soil'; sc.add(patch);
}
function _dozerProcessGround(x,z,yaw,travelDistance=0){
  // Augmenija pašalinama tiek po vikšrais, tiek prieš peilį.
  const fx=x+Math.sin(yaw)*2.45, fz=z+Math.cos(yaw)*2.45;
  if(typeof _natureEraseNear==='function'){
    _natureEraseNear(x,z,2.75);
    _natureEraseNear(fx,fz,2.75);
  }
  if(!bladeRaised && typeof flattenTerrainAt==='function'){
    _dozerGradeDistance += travelDistance;
    // Lyginimo lopai dedami kas ~0,45 m, todėl nelieka tarpų pravažiavime.
    if(_dozerGradeDistance>=.45){
      const grade=Number.isFinite(dozer.position.y)?dozer.position.y:0;
      // Peilio plotis padengiamas plačia zona priešais buldozerį.
      flattenTerrainAt(fx,fz,2.65,grade);
      _dozerGradeDistance=0;
    }
  }else{
    _dozerGradeDistance=0;
  }
}
function _dozerMarkTravelled(x,z,yaw,paint){
  const dx=x-_dozerLastX, dz=z-_dozerLastZ;
  if(paint){
    _dozerPaintDistance += Math.hypot(dx,dz);
    if(_dozerPaintDistance>=0.48){
      _dozerPaintSoil(x,z,yaw);
      _dozerPaintDistance=0;
    }
  } else {
    _dozerPaintDistance=0;
  }
  _dozerLastX=x; _dozerLastZ=z;
}
const dozerOb = [dozer.position.x, dozer.position.z, 2.35];
obs.push(dozerOb);

// Buldozerio modelis kraunamas iš atskiro GLB failo.
let dozerReady=false;
const bladePivot=new T.Group();
bladePivot.name='animated-blade-pivot';
bladePivot.position.set(0,-.20,2.62);
dozer.add(bladePivot);
new T.GLTFLoader().load('./assets/models/bulldozer_v1.glb?v=25', gltf=>{
  const model=gltf.scene;
  model.updateMatrixWorld(true);
  const bladeNames=['blade_curved_face','blade_cutting_edge'];
  model.traverse(obj=>{
    if(!obj.isMesh) return;
    if(obj.name.startsWith('track_pad_') || obj.name.startsWith('track_cleat_')){
      obj.geometry.computeBoundingBox();
      const c=obj.geometry.boundingBox.getCenter(new T.Vector3());
      const match=obj.name.match(/_(L|R)_(\d+)/);
      if(match){
        const index=Number(match[2]);
        const type=obj.name.startsWith('track_cleat_')?'cleat':'pad';
        // Kiekviena trinkelė sukasi apie savo centrą, o kelias paimamas iš GLB.
        obj.geometry.translate(-c.x,-c.y,-c.z);
        obj.position.copy(c);
        dozerTrackPathSources[type][match[1]][index]={y:c.y,z:c.z};
        dozerTrackPads.push({obj,side:match[1],index,type,base:c.clone(),path:null,baseAngle:0});
      }
    }
    if(obj.name==='blade_curved_face'){
      // Senas peilio paviršius buvo tik plona, beveik plokščia skiautė.
      // Jį pakeičiame uždaru, pastorintu ir įgaubtu plieniniu kaušu.
      obj.visible=false;
    }else if(bladeNames.some(n=>obj.name===n)||obj.name.startsWith('blade_')){
      const geo=obj.geometry.clone();
      geo.applyMatrix4(obj.matrixWorld);
      geo.translate(0,0,-2.62);
      const mesh=new T.Mesh(geo,obj.material);
      mesh.castShadow=true;mesh.receiveShadow=true;
      bladePivot.add(mesh);
      obj.visible=false;
    }else{
      obj.castShadow=true;obj.receiveShadow=true;
    }
  });

  // Uždaros trajektorijos sudaromos atskirai vikšro trinkelėms ir jų dantims.
  // Naudojamos visos 60 originalių padėčių – įskaitant tikrąją priekinę arką.
  for(const type of ['pad','cleat']){
    for(const side of ['L','R']){
      const path=dozerTrackPathSources[type][side];
      if(path.length!==60 || path.filter(Boolean).length!==60){
        console.warn('Nepilna vikšro trajektorija:',type,side,path.filter(Boolean).length);
        continue;
      }
      for(const p of dozerTrackPads){
        if(p.type===type && p.side===side){
          p.path=path;
          p.baseAngle=_dozerTrackPose(p.index,path).angle;
        }
      }
    }
  }

  // Pilnaviduris įgaubtas kaušas: išorinis ir vidinis paviršiai sujungti šonais,
  // viršumi ir apačia, todėl nelieka kiauro vienpusio lakšto.
  (function addSolidConcaveBlade(){
    const nx=40, ny=22, halfW=1.86, bottom=.25, height=1.37, thickness=.16;
    const verts=[], indices=[];
    const front=(x,t)=>{
      const u=x/halfW;
      // Kraštai šiek tiek atsukti į priekį, centras įtrauktas – matoma įgauba.
      return 2.48 + .25*u*u + .18*t*t - .055*Math.sin(Math.PI*t);
    };
    const pushSurface=(back)=>{
      const start=verts.length/3;
      for(let j=0;j<=ny;j++){
        const t=j/ny, y=bottom+height*t;
        for(let i=0;i<=nx;i++){
          const x=-halfW+2*halfW*i/nx;
          verts.push(x,y,front(x,t)-2.62-(back?thickness:0));
        }
      }
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
        const a=start+j*(nx+1)+i,b=a+1,c=a+(nx+1),d=c+1;
        if(back) indices.push(a,c,b,b,c,d);
        else indices.push(a,b,c,b,d,c);
      }
    };
    pushSurface(false);
    pushSurface(true);
    const frontCount=(nx+1)*(ny+1), backStart=frontCount;
    // Uždarome keturis kraštus, kad tai būtų vientisas tūris.
    const join=(a,b)=>{
      indices.push(a,b,a+1,b,b+1,a+1);
    };
    for(let i=0;i<nx;i++){
      join(i,backStart+i); // apatinė briauna
      const a=ny*(nx+1)+i, b=backStart+ny*(nx+1)+i; join(a,b);
    }
    for(let j=0;j<ny;j++){
      const a=j*(nx+1), b=backStart+j*(nx+1);
      indices.push(a,a+nx+1,b,a+nx+1,b+nx+1,b);
      const ar=a+nx, br=b+nx;
      indices.push(ar,br,ar+nx+1,ar+nx+1,br,br+nx+1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.setIndex(indices); geo.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({color:0xc8b85a,roughness:.82,metalness:.12,side:T.DoubleSide});
    const blade=new T.Mesh(geo,mat);
    blade.name='solid-concave-dozer-blade';
    blade.castShadow=true; blade.receiveShadow=true;
    bladePivot.add(blade);
  })();

  model.position.y+=.12; // vikšrai remiasi į žemę
  model.name='bulldozer-model-v25';
  dozer.add(model);
  dozerReady=true;
  console.info('Buldozerio GLB V25 įkeltas:', model.children.length, 'komponentų');
  if(typeof toast==='function') toast('Įkeltas naujas buldozerio modelis V25',2200);
},undefined,err=>console.error('Buldozerio GLB neįkeltas:',err));

// Įlipus naudojamas esamas žmogeliuko modelis – jis persodinamas į kabiną.
function enterDozer(){
  if(!inDozer){
    if(!dozerReady || Math.hypot(ch.position.x-dozer.position.x,ch.position.z-dozer.position.z)>5.2) return;
    inCar=false; spd=0; inDozer=true; dozerSpeed=0; _dozerLastX=dozer.position.x; _dozerLastZ=dozer.position.z; _dozerPaintDistance=0; _dozerGradeDistance=0;
    if(ch.parent) ch.parent.remove(ch);
    dozer.add(ch); ch.position.set(0,2.02,.78); ch.scale.setScalar(.72); ch.rotation.set(0,0,0); ch.visible=true; lL.rotation.x=1.0; lR.rotation.x=1.0; aL.rotation.x=.48; aR.rotation.x=.48; $('dozerEnter').hidden=true;
    $('pn').hidden=true; $('ev').hidden=true; $('cc').hidden=true;
    $('dozerControls').hidden=false; $('bb').style.display='none';
    toast('Buldozeris: važiuok vairalazde arba WASD. Kaušas: R / F.',3500);
  } else {
    inDozer=false; dozerSpeed=0;
    dozer.remove(ch); sc.add(ch); ch.scale.setScalar(1); lL.rotation.x=0; lR.rotation.x=0; aL.rotation.x=0; aR.rotation.x=0;
    ch.position.set(dozer.position.x+Math.cos(dozerHeading)*3.1,typeof terrainHeight==='function'?terrainHeight(dozer.position.x+Math.cos(dozerHeading)*3.1,dozer.position.z-Math.sin(dozerHeading)*3.1):0,dozer.position.z-Math.sin(dozerHeading)*3.1);
    ch.rotation.set(0,dozerHeading,0);
    $('dozerControls').hidden=true; $('bb').style.display='';
    evUpd();
  }
}
function setDozerBlade(up){
  bladeRaised=up;
  bladeTarget=up?0.30:-0.08;
  toast(up?'Kaušas pakeltas':'Kaušas nuleistas',1300);
}
$('dozerEnter').onclick=enterDozer;
$('dozerExit').onclick=enterDozer;
$('bladeUp').onclick=()=>setDozerBlade(true);
$('bladeDown').onclick=()=>setDozerBlade(false);
addEventListener('keydown',e=>{
  if(inDozer && (e.code==='KeyR'||e.code==='KeyF')){
    setDozerBlade(e.code==='KeyR');
  }
});
function driveDozer(dt){
  const ix=cl(jx+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),-1,1);
  const iy=cl(jy+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),-1,1);
  const th=-iy;
  dozerSpeed+=th*(th*dozerSpeed<0?22:8)*dt;
  if(Math.abs(th)<.1)dozerSpeed*=1-Math.min(1,1.8*dt);
  dozerSpeed=cl(dozerSpeed,-4.5,8);
  dozerHeading-=ix*1.05*cl(dozerSpeed/3,-1,1)*dt;
  const nx=cl(dozer.position.x+Math.sin(dozerHeading)*dozerSpeed*dt,-70,70);
  const nz=cl(dozer.position.z+Math.cos(dozerHeading)*dozerSpeed*dt,-70,70);
  // Transporto priemonės lieka kieta kliūtis; gamtos objektai buldozeriui netrukdo.
  const blocked=Math.hypot(nx-car.position.x,nz-car.position.z)<(dozerOb[2]+carOb[2]+.15);
  if(!blocked){
    const stepDistance=Math.hypot(nx-dozer.position.x,nz-dozer.position.z);
    dozer.position.x=nx;dozer.position.z=nz;
    _dozerProcessGround(nx,nz,dozerHeading,stepDistance);
    _dozerMarkTravelled(nx,nz,dozerHeading,!bladeRaised&&Math.abs(dozerSpeed)>.2);
  }else dozerSpeed=0;
  dozer.position.y=typeof terrainHeight==='function'?terrainHeight(dozer.position.x,dozer.position.z):0;
  dozer.rotation.y=dozerHeading;
  dozerOb[0]=dozer.position.x;dozerOb[1]=dozer.position.z;
  // Sklandus peilio pakėlimas ir nuleidimas.
  bladeAngle += (bladeTarget-bladeAngle) * Math.min(1, dt*3.8);
  bladePivot.rotation.x = bladeAngle;
  // Trinkelių poslinkis atitinka realų vikšro kelią; priekinė arka neužleidžiama.
  // 60 segmentų per ~8,8 m kontūrą – apie 6,8 segmento vienam nuvažiuotam metrui.
  tmrDozerTrack += dozerSpeed*dt*6.8;
  for(const p of dozerTrackPads){
    if(!p.path) continue;
    const index=((p.index+tmrDozerTrack)%60+60)%60;
    const pose=_dozerTrackPose(index,p.path);
    p.obj.position.set(p.base.x,pose.y,pose.z);
    p.obj.rotation.x=pose.angle-p.baseAngle;
  }
  if(!Object.keys(dr).length){
    const df=((dozerHeading+Math.PI-yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
    yaw+=df*Math.min(1,dt*1.5);
  }
}
function dozerUpdate(){
  const e=$('dozerEnter');
  if(!inDozer) e.hidden=!dozerReady || !(Math.hypot(ch.position.x-dozer.position.x,ch.position.z-dozer.position.z)<5.2);
}
