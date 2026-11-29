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

// ===== BULDOZERIS: valdoma technika su pakeliamu/nuleidžiamu peiliu =====
const dozer=new T.Group();dozer.name='buldozer';dozer.position.set(-9,0,5);sc.add(dozer);
let inDozer=false,dozerSpeed=0,dozerHeading=0,bladeRaised=true,bladePivot;
const dozerOb=[-9,5,2.2];obs.push(dozerOb);
const dm=c=>new T.MeshStandardMaterial({color:c,roughness:.72,metalness:.12});
function dbox(w,h,d,c,x,y,z,parent=dozer,mat=null){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat||dm(c));m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
// Variklio korpusas, gaubtas ir radiatorius
dbox(2.05,.72,2.75,0xd69b16,0,.83,-.15);dbox(1.78,.16,1.65,0xf0b51e,0,1.52,-.42);dbox(1.86,.52,.32,0x333b3d,0,.93,-1.58);
for(let i=0;i<9;i++)dbox(.07,.31,.025,0x899092,-.68+i*.17,1.02,-1.77);
// Tikroviški vikšrai su ratukais ir atskirais grandinės nareliais
for(const x of [-.92,.92]){const tg=new T.Group();tg.position.set(x,.55,0);dozer.add(tg);
 const sh=new T.Shape();sh.moveTo(-1.08,-.43);sh.lineTo(1.08,-.43);sh.absarc(1.08,0,.43,-Math.PI/2,Math.PI/2,false);sh.lineTo(-1.08,.43);sh.absarc(-1.08,0,.43,Math.PI/2,Math.PI*1.5,false);const belt=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.18,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.025,bevelThickness:.025}),dm(0x292d2f));belt.rotation.x=Math.PI/2;belt.position.z=-.09;tg.add(belt);
 for(const z of [-1.05,-.52,0,.52,1.05]){const w=new T.Mesh(new T.CylinderGeometry(.32,.32,.22,24),dm(0x454a4c));w.rotation.z=Math.PI/2;w.position.set(0,-.02,z);tg.add(w);const h=new T.Mesh(new T.CylinderGeometry(.15,.15,.24,20),dm(0xa0a3a0));h.rotation.z=Math.PI/2;h.position.set(0,-.02,z);tg.add(h)}
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2,p=new T.Mesh(new T.BoxGeometry(.19,.07,.16),dm(0x555b5d));p.position.set(Math.cos(a)*.43,.12,Math.sin(a)*1.3);tg.add(p)}}
// Kabina, stikliniai langai, sėdynė, vairas
const glassMat=new T.MeshStandardMaterial({color:0x83c5d9,transparent:true,opacity:.42,roughness:.15});
dbox(1.48,.12,1.2,0x292f31,0,1.78,.7);for(const x of [-.68,.68])for(const z of [.2,1.18])dbox(.09,1.18,.09,0x343a3b,x,2.28,z);
dbox(1.28,.08,.09,0x343a3b,0,2.84,.2);dbox(1.28,.08,.09,0x343a3b,0,2.84,1.18);
dbox(1.22,.78,.035,0x7bb5c7,0,2.32,.17,dozer,glassMat);dbox(1.22,.78,.035,0x7bb5c7,0,2.32,1.17,dozer,glassMat);
dbox(.13,.68,.035,0x7bb5c7,-.65,2.32,.68,dozer,glassMat);dbox(.13,.68,.035,0x7bb5c7,.65,2.32,.68,dozer,glassMat);
dbox(.58,.16,.48,0x292b2d,0,1.94,.7);dbox(.55,.5,.12,0x252729,0,2.03,.94);
const steering=new T.Mesh(new T.TorusGeometry(.22,.025,10,24),dm(0x222222));steering.position.set(.28,2.03,.48);steering.rotation.x=.55;dozer.add(steering);
// Kaušo hidraulinės svirtys ir platus plieninis lyginimo peilis
const arms=new T.Group();arms.position.set(0,1.05,1.18);dozer.add(arms);
for(const x of [-.82,.82]){const a=new T.Mesh(new T.BoxGeometry(.18,.2,1.55),dm(0x8d6510));a.position.set(x,-.02,.72);a.rotation.x=-.12;arms.add(a);const cyl=new T.Mesh(new T.CylinderGeometry(.14,.14,.24,20),dm(0x4d5152));cyl.rotation.z=Math.PI/2;cyl.position.set(x,-.08,1.35);arms.add(cyl)}
bladePivot=new T.Group();bladePivot.position.set(0,-.25,1.7);arms.add(bladePivot);
const blade=new T.Mesh(new T.BoxGeometry(2.85,.95,.22),dm(0x697277));blade.position.set(0,-.18,.18);blade.rotation.x=-.12;blade.castShadow=true;bladePivot.add(blade);
const edge=new T.Mesh(new T.BoxGeometry(2.9,.13,.3),dm(0x303638));edge.position.set(0,-.69,.2);bladePivot.add(edge);
function setBlade(up){bladeRaised=up;bladePivot.rotation.x=up?-.48:.16;toast(up?'Kaušas pakeltas':'Kaušas nuleistas – lygina žemę',1500)}
function toggleDozer(){if(!inDozer){if(Math.hypot(ch.position.x-dozer.position.x,ch.position.z-dozer.position.z)>5)return toast('Prieik arčiau buldozerio, kad galėtum įlipti.');inDozer=true;inCar=false;spd=0;sc.remove(ch);dozer.add(ch);ch.position.set(0,1.82,.55);ch.rotation.set(0,0,0);ch.visible=true;$('pn').hidden=true;$('ev').hidden=true;$('dozerControls').hidden=false;toast('W/S – važiuoti, A/D – vairuoti. R/F arba mygtukai – kaušas.')}else{inDozer=false;dozerSpeed=0;dozer.remove(ch);sc.add(ch);ch.position.set(dozer.position.x+2.7,groundHeight(dozer.position.x+2.7,dozer.position.z),dozer.position.z);ch.rotation.y=dozerHeading;$('dozerControls').hidden=true;evUpd()}}
$('dozerEnter').onclick=toggleDozer;addEventListener('keydown',e=>{if(e.code==='KeyR')setBlade(true);if(e.code==='KeyF')setBlade(false)});$('dozerExit').onclick=toggleDozer;$('bladeUp').onclick=()=>setBlade(true);$('bladeDown').onclick=()=>setBlade(false);
function driveDozer(dt){const ix=jx+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),iy=jy+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),th=cl(-iy,-1,1),sr=cl(ix,-1,1);
 dozerSpeed+=th*(th*dozerSpeed<0?18:7)*dt;if(Math.abs(th)<.1)dozerSpeed*=1-Math.min(1,1.5*dt);dozerSpeed=cl(dozerSpeed,-4,9);dozerHeading-=sr*1.15*cl(dozerSpeed/3,-1,1)*dt;
 dozer.position.x=cl(dozer.position.x+Math.sin(dozerHeading)*dozerSpeed*dt,-140,140);dozer.position.z=cl(dozer.position.z+Math.cos(dozerHeading)*dozerSpeed*dt,-140,140);dozer.rotation.y=dozerHeading;dozerOb[0]=dozer.position.x;dozerOb[1]=dozer.position.z;dozer.position.y=groundHeight(dozer.position.x,dozer.position.z);
 if(!bladeRaised&&Math.abs(dozerSpeed)>.25)flattenUnderDozer();if(!Object.keys(dr).length){const df=((dozerHeading+Math.PI-yaw+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;yaw+=df*Math.min(1,dt*1.6)}}
function dozerUpdate(dt){if(inDozer)driveDozer(dt);else $('dozerEnter').hidden=!(Math.hypot(ch.position.x-dozer.position.x,ch.position.z-dozer.position.z)<5)}
