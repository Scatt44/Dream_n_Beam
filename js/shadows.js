// Šešėliai: saulė meta šešėlius aplink žaidėją
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;
const shc=sun.shadow.camera;shc.left=shc.bottom=-28;shc.right=shc.top=28;shc.near=1;shc.far=140;sc.add(sun.target);
gr.receiveShadow=true;
sc.traverse(o=>{if(o.isMesh&&o!==gr&&o.material.isMeshLambertMaterial){o.castShadow=o.receiveShadow=true}});
function shadowFollow(){const p=inCar?car.position:ch.position,a=tod*6.283;sun.target.position.set(p.x,0,p.z);sun.position.set(p.x+Math.cos(a)*40,10+Math.abs(Math.sin(a))*45,p.z+20)}
