// BUILD CRUISER — SUV V2. Sutvarkyti GLB ratai ir kėbulo spalvos.
(function(){
  if(!T.GLTFLoader||typeof car==='undefined') return;
  new T.GLTFLoader().load('assets/models/suv_v1.glb?v=23',gltf=>{
    const model=gltf.scene;
    model.updateMatrixWorld(true);
    model.position.y=.42; // ratų apačia liečia žemę
    let wheelSource=null;
    model.traverse(o=>{
      if(!o.isMesh) return;
      o.castShadow=true;
      o.receiveShadow=true;
      const n=String(o.name||'');
      if(n==='wheel'){
        wheelSource=o;
        o.visible=false; // GLB faile buvo tik vienas ratas ties koordinatės centru
        return;
      }
      if(o.material){
        const mats=Array.isArray(o.material)?o.material:[o.material];
        for(const m of mats){
          // GLB vertex spalvos paliekamos aktyvios, o bazinė spalva – balta.
          if(m.color) m.color.set(0xffffff);
          m.roughness=n.startsWith('paint')?.48:.78;
          m.metalness=n.startsWith('paint')?.12:0;
          m.needsUpdate=true;
        }
      }
      try{
        if(n.startsWith('paintUp')) pu.push(o);
        else if(n.startsWith('paintLo')) pl.push(o);
      }catch(e){}
    });
    if(wheelSource){
      const wheelMat=wheelSource.material;
      // Viena GLB rato geometrija buvo palikta ties (0,0,0), todėl matėsi neteisingoje vietoje.
      // Sukuriame keturis tikrus ratus: ašis X, centrai ties kėbulo ratų arkomis.
      for(const x of [-.94,.94]){
        for(const z of [-1.58,1.58]){
          const wheel=new T.Mesh(wheelSource.geometry,wheelMat);
          wheel.name='suv-wheel-fixed';
          wheel.position.set(x,.40,z);
          wheel.castShadow=true;
          wheel.receiveShadow=true;
          model.add(wheel);
        }
      }
    }
    for(const child of car.children) child.visible=false;
    car.add(model);
    console.info('SUV V23: 4 ratai pritvirtinti, kėbulo spalvos suvienodintos');
  },undefined,e=>console.error('Nepavyko įkelti SUV GLB:',e));
})();
