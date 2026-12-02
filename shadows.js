// Minkšti dinaminiai šešėliai aplink žaidėją / automobilį.
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
sun.castShadow=true;gr.receiveShadow=true;
sc.traverse(o=>{if(o.isMesh&&o!==gr){o.castShadow=true;o.receiveShadow=true}});
function shadowFollow(){const p=inCar?car.position:ch.position,a=tod*6.283;sun.target.position.set(p.x,0,p.z);sun.position.set(p.x+Math.cos(a)*42,12+Math.abs(Math.sin(a))*48,p.z+24)}
