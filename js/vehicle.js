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
