// BUILD CRUISER — SUV V1. Naudojamas visas originalus GLB mazgų medis ir transformacijos.
(function(){
  if(!T.GLTFLoader||typeof car==='undefined') return;
  new T.GLTFLoader().load('assets/models/suv_v1.glb',gltf=>{
    const model=gltf.scene;
    model.updateMatrixWorld(true);
    model.position.y=.42; // GLB ratų apačia yra ties y=-0.395.
    model.traverse(o=>{
      if(!o.isMesh) return;
      o.castShadow=true;
      o.receiveShadow=true;
      if(o.material){
        const mats=Array.isArray(o.material)?o.material:[o.material];
        for(const m of mats){m.roughness=Math.max(m.roughness||0,.42);m.needsUpdate=true;}
      }
      const n=String(o.name||'');
      try{if(n.startsWith('paintUp'))pu.push(o);else if(n.startsWith('paintLo'))pl.push(o)}catch(e){}
    });
    // Paslepiame tik seną blokinį automobilį ir jo atsarginius ratus.
    for(const child of car.children) child.visible=false;
    car.add(model);
  },undefined,e=>console.error('Nepavyko įkelti SUV GLB:',e));
})();
