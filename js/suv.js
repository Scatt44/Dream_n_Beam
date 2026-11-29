// BUILD CRUISER — SUV V2. Sutvarkyti GLB ratai ir kėbulo spalvos.
(function(){
  if(!T.GLTFLoader||typeof car==='undefined') return;
  new T.GLTFLoader().load('assets/models/suv_v1.glb?v=23',gltf=>{
    const model=gltf.scene;
    model.updateMatrixWorld(true);
    model.position.y=0; // modelio apačia lygiuojama su žeme; ankstesnis .42 kėlė visą automobilį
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
      // Kopijuojame visą originalų rato mazgą (ne vien geometriją), kad
      // išliktų GLB rato ašies orientacija ir mastelis.
      for(const x of [-.94,.94]){
        for(const z of [-1.58,1.58]){
          const wheel=wheelSource.clone();
          wheel.name='suv-wheel-fixed';
          wheel.visible=true;
          wheel.position.set(x,.395,z);
          wheel.castShadow=true;
          wheel.receiveShadow=true;
          model.add(wheel);

          // Tvarkingi metaliniai stebulės dangteliai abiejose automobilio pusėse.
          const cap=new T.Mesh(
            new T.CylinderGeometry(.205,.205,.035,32),
            new T.MeshStandardMaterial({color:0x9da3a8,metalness:.72,roughness:.32})
          );
          cap.name='suv-wheel-hubcap';
          cap.rotation.z=Math.PI/2;
          cap.position.set(Math.sign(x)*1.075,.395,z);
          cap.castShadow=true;
          cap.receiveShadow=true;
          model.add(cap);
        }
      }
    }
    for(const child of car.children) child.visible=false;
    car.add(model);
    console.info('SUV V24: 4 teisingai orientuoti ratai, stebulės ir aukštis sutvarkyti');
  },undefined,e=>console.error('Nepavyko įkelti SUV GLB:',e));
})();
