// visureigis (Land Cruiser 100)
const car=new T.Group();car.position.set(6,0,4);car.rotation.y=-.7;sc.add(car);
let inCar=false,spd=0,hd2=-.7;const carOb=[6,4,1.9],wh=[];obs.push(carOb);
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
 car.position.x=cl(car.position.x+Math.sin(hd2)*spd*dt,-70,70);car.position.z=cl(car.position.z+Math.cos(hd2)*spd*dt,-70,70);
 for(const o of obs){if(o===carOb)continue;const ax=car.position.x-o[0],az=car.position.z-o[1],q=Math.hypot(ax,az),m=o[2]+1.6;if(q<m){const nx=q>.001?ax/q:Math.sin(hd2),nz=q>.001?az/q:Math.cos(hd2);car.position.x=o[0]+nx*m;car.position.z=o[1]+nz*m;spd*=.9}}
 if(done[1]){const px=car.position.x,pz=car.position.z+12,ex=6-Math.abs(px),ez=5-Math.abs(pz);if(ex>0&&ez>0){spd*=.8;if(ex<ez)car.position.x=Math.sign(px||1)*6;else car.position.z=-12+Math.sign(pz||1)*5}}
 carOb[0]=car.position.x;carOb[1]=car.position.z;car.rotation.y=hd2;
 for(const[s,r,f]of wh){r.rotation.x+=spd*dt/.395;if(f)s.rotation.y=-sr*.4}
 if(!Object.keys(dr).length){const df=((hd2+Math.PI-yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw+=df*Math.min(1,dt*(Math.abs(spd)>1.5?2:0))}}
function evUpd(){const e=$('ev'),near=Math.hypot(ch.position.x-car.position.x,ch.position.z-car.position.z)<4.8;e.hidden=!(inCar||(near&&!bld));$('cc').hidden=e.hidden;e.textContent=inCar?'🚪 Išlipti':'🚙 Įlipti';$('bb').style.display=inCar?'none':''}
$('ev').onclick=()=>{if(!inCar){audStart();inCar=true;ch.visible=false;spd=0;hd2=car.rotation.y;$('pn').hidden=true;toast('Važiuok: lazdelė pirmyn – gazas, atgal – stabdis ir atbulinė, į šonus – vairas.',4000)}
 else{inCar=false;spd=0;ch.position.set(car.position.x+Math.cos(hd2)*2.7,0,car.position.z-Math.sin(hd2)*2.7);ch.rotation.y=hd2;ch.visible=true}};


// ===== BULDOZERIS V2: vikšrinis CAT tipo buldozeris + fizinės kliūtys =====
const dozer = new T.Group();
dozer.name = 'tracked-bulldozer';
dozer.position.set(-9, 0, 5);
sc.add(dozer);
let inDozer = false, dozerSpeed = 0, dozerHeading = 0, bladeRaised = true;
let _dozerLastX = dozer.position.x, _dozerLastZ = dozer.position.z, _dozerPaintDistance = 0;
const _dozerSoilMat = new T.MeshStandardMaterial({color:0x76502f,roughness:1,metalness:0,polygonOffset:true,polygonOffsetFactor:-1});
const _dozerSoilGeo = new T.PlaneGeometry(3.35,0.9);
function _dozerPaintSoil(x,z,yaw){
  const patch = new T.Mesh(_dozerSoilGeo,_dozerSoilMat);
  patch.rotation.set(-Math.PI/2,0,0);
  patch.position.set(x,0.004,z);
  patch.rotation.order='YXZ';
  patch.rotation.y=yaw;
  patch.receiveShadow=false; patch.castShadow=false; patch.renderOrder=2;
  patch.name='dozer-levelled-brown-soil'; sc.add(patch);
}
function _dozerProcessGround(x,z){
  // Nuvalo visus instancijuotus gamtos objektus per visą vikšrų / peilio plotį.
  if(typeof _natureEraseNear==='function') _natureEraseNear(x,z,2.35);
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

const dzMat = (color, roughness=.72, metalness=.08) =>
  new T.MeshStandardMaterial({color, roughness, metalness});
const dzYellow = dzMat(0xe3ad18, .58, .12);
const dzDarkYellow = dzMat(0xb77d0c, .68, .1);
const dzBlack = dzMat(0x252a2c, .9, .02);
const dzRubber = dzMat(0x171a1b, .96, 0);
const dzSteel = dzMat(0x687176, .48, .52);
const dzGlass = new T.MeshStandardMaterial({color:0x91c8d8,roughness:.16,metalness:.12,transparent:true,opacity:.58});
function dzBox(parent,w,h,d,mat,x,y,z,bevel=0){
  const g = new T.BoxGeometry(w,h,d);
  const m = new T.Mesh(g,mat);
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m);
  return m;
}
function dzCylinder(parent,r1,r2,len,mat,x,y,z,rotZ=Math.PI/2){
  const m = new T.Mesh(new T.CylinderGeometry(r1,r2,len,24),mat);
  m.rotation.z=rotZ; m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}
// Apatinis važiuoklės rėmas ir masyvus variklio skyrius.
dzBox(dozer,1.72,.46,3.35,dzBlack,0,.73,-.05);
dzBox(dozer,1.62,.94,1.72,dzYellow,0,1.34,.78);
dzBox(dozer,1.55,.16,1.65,dzDarkYellow,0,1.88,.78);
dzBox(dozer,1.52,.74,.28,dzBlack,0,1.38,1.66);
for(let i=0;i<10;i++) dzBox(dozer,.075,.43,.035,dzSteel,-.67+i*.15,1.38,1.82);
// Galiniai aptarnavimo dangčiai, grotelės ir išmetimo vamzdis.
dzBox(dozer,1.48,.42,.18,dzYellow,0,1.24,-1.78);
for(let i=0;i<8;i++) dzBox(dozer,.07,.27,.025,dzSteel,-.55+i*.157,1.25,-1.89);
const exhaust=dzCylinder(dozer,.075,.075,.56,dzBlack,.52,2.04,.35,0);
dzBox(dozer,.22,.08,.22,dzBlack,.52,2.34,.35);
// Kabina su stogu, tvirtais statramsčiais ir stiklais.
dzBox(dozer,1.42,.12,1.48,dzBlack,0,1.98,-.73);
for(const x of [-.65,.65]){
  dzBox(dozer,.09,1.14,.10,dzBlack,x,2.55,-1.34);
  dzBox(dozer,.09,1.14,.10,dzBlack,x,2.55,-.12);
}
dzBox(dozer,1.28,.075,.09,dzBlack,0,3.12,-1.34);
dzBox(dozer,1.28,.075,.09,dzBlack,0,3.12,-.12);
dzBox(dozer,1.18,.78,.025,dzGlass,0,2.57,-1.285);
dzBox(dozer,1.18,.78,.025,dzGlass,0,2.57,-.175);
dzBox(dozer,.025,.78,1.08,dzGlass,-.695,2.57,-.73);
dzBox(dozer,.025,.78,1.08,dzGlass,.695,2.57,-.73);
dzBox(dozer,1.5,.16,1.62,dzYellow,0,3.18,-.73);
dzBox(dozer,.56,.08,.52,dzBlack,0,2.1,-.72); // sėdynė
// Tikroviškesni vikšrai: guminė grandinė, ritinėliai ir atskiros metalinės trinkelės.
const trackGroups=[];
for(const side of [-1,1]){
  const tg=new T.Group(); tg.position.set(side*1.03,.66,0); dozer.add(tg); trackGroups.push(tg);
  const ring=new T.Mesh(new T.TorusGeometry(.56,.19,12,40),dzRubber);
  ring.scale.set(1.72,1,1); ring.rotation.y=Math.PI/2; ring.position.z=0;
  ring.castShadow=true; tg.add(ring);
  // vidinė važiuoklės plokštė
  dzBox(tg,.18,.72,2.65,dzBlack,0,0,0);
  for(const z of [-1.03,-.52,0,.52,1.03]){
    dzCylinder(tg,.31,.31,.27,dzMat(0x454b4e,.7,.3),0,0,z);
    dzCylinder(tg,.15,.15,.29,dzSteel,0,0,z);
  }
  for(let i=0;i<18;i++){
    const z=-1.28+i*(2.56/17);
    dzBox(tg,.22,.10,.13,dzMat(0x555b5d,.8,.25),side>0?.115:-.115,-.48,z);
  }
}
// Buldozerio priekinės pakėlimo svirtys.
const bladeArms=new T.Group(); bladeArms.position.set(0,.92,1.34); dozer.add(bladeArms);
for(const x of [-.77,.77]){
  const arm=dzBox(bladeArms,.19,.20,1.62,dzDarkYellow,x,.03,.63);
  arm.rotation.x=-.16;
  dzCylinder(bladeArms,.16,.16,.25,dzSteel,x,.03,1.36);
}
const bladePivot=new T.Group(); bladePivot.position.set(0,-.06,1.58); bladeArms.add(bladePivot);
const bladeFace=dzBox(bladePivot,2.9,1.02,.20,dzSteel,0,-.17,.12);
bladeFace.rotation.x=-.12;
const bladeCut=dzBox(bladePivot,2.94,.14,.27,dzBlack,0,-.72,.17);
for(let i=0;i<9;i++) dzBox(bladePivot,.035,.035,.025,dzMat(0xc6c9c9,.35,.7),-1.25+i*.312,-.69,.32);
// Sėdynės vairas ir valdymo svirtys.
const wheelGroup=new T.Group(); wheelGroup.position.set(.25,2.18,-.62); wheelGroup.rotation.x=.5; dozer.add(wheelGroup);
const steeringWheel=new T.Mesh(new T.TorusGeometry(.19,.025,10,24),dzBlack); wheelGroup.add(steeringWheel);
for(const x of [-.36,.36]) dzCylinder(dozer,.035,.035,.48,dzBlack,x,2.15,-.42,0);

// Įlipus naudojamas esamas žmogeliuko modelis – jis persodinamas į kabiną.
function enterDozer(){
  if(!inDozer){
    if(Math.hypot(ch.position.x-dozer.position.x,ch.position.z-dozer.position.z)>5.2) return;
    inCar=false; spd=0; inDozer=true; dozerSpeed=0; _dozerLastX=dozer.position.x; _dozerLastZ=dozer.position.z; _dozerPaintDistance=0;
    if(ch.parent) ch.parent.remove(ch);
    dozer.add(ch); ch.position.set(0,2.02,-.72); ch.rotation.set(0,Math.PI,0); ch.visible=true;
    $('pn').hidden=true; $('ev').hidden=true; $('cc').hidden=true;
    $('dozerControls').hidden=false; $('bb').style.display='none';
    toast('Buldozeris: važiuok vairalazde arba WASD. Kaušas: R / F.',3500);
  } else {
    inDozer=false; dozerSpeed=0;
    dozer.remove(ch); sc.add(ch);
    ch.position.set(dozer.position.x+Math.cos(dozerHeading)*3.1,0,dozer.position.z-Math.sin(dozerHeading)*3.1);
    ch.rotation.set(0,dozerHeading,0);
    $('dozerControls').hidden=true; $('bb').style.display='';
    evUpd();
  }
}
function setDozerBlade(up){
  bladeRaised=up;
  bladePivot.rotation.x=up?-.38:.18;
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
  if(Math.abs(th)<.1) dozerSpeed*=1-Math.min(1,1.8*dt);
  dozerSpeed=cl(dozerSpeed,-4.5,8);
  dozerHeading-=ix*1.05*cl(dozerSpeed/3,-1,1)*dt;
  const nx=cl(dozer.position.x+Math.sin(dozerHeading)*dozerSpeed*dt,-70,70);
  const nz=cl(dozer.position.z+Math.cos(dozerHeading)*dozerSpeed*dt,-70,70);
  // Buldozeris išstumia / pašalina augalus, medžius ir akmenis savo kelyje.
  _dozerProcessGround(nx,nz);
  // Kitos transporto priemonės vis dar yra kietos kliūtys.
  let blocked=false;
  for(const o of obs){
    if(o===dozerOb) continue;
    const dx=nx-o[0], dz=nz-o[1], q=Math.hypot(dx,dz), min=o[2]+2.05;
    if(q<min){blocked=true;break;}
  }
  if(!blocked){
    dozer.position.x=nx;dozer.position.z=nz;
    _dozerMarkTravelled(nx,nz,dozerHeading,!bladeRaised && Math.abs(dozerSpeed)>.2);
  } else dozerSpeed=0;
  dozer.position.y=0;
  dozer.rotation.y=dozerHeading;
  dozerOb[0]=dozer.position.x; dozerOb[1]=dozer.position.z;
  for(const tg of trackGroups) tg.rotation.z += dozerSpeed*dt*.34;
  if(!Object.keys(dr).length){
    const df=((dozerHeading+Math.PI-yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
    yaw+=df*Math.min(1,dt*1.5);
  }
}
function dozerUpdate(){
  const e=$('dozerEnter');
  if(!inDozer) e.hidden=!(Math.hypot(ch.position.x-dozer.position.x,ch.position.z-dozer.position.z)<5.2);
}
