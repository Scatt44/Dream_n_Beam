// BUILD CRUISER — SUV V25. Ratai kuriami pagal tikslią GLB geometriją.
(function(){
  if(!T.GLTFLoader||typeof car==='undefined') return;
  new T.GLTFLoader().load('assets/models/suv_v1.glb?v=25',gltf=>{
    const model=gltf.scene;
    model.updateMatrixWorld(true);
    model.position.y=0;
    model.traverse(o=>{
      if(!o.isMesh) return;
      o.castShadow=true;
      o.receiveShadow=true;
      if(o.name==='wheel'){
        // GLB faile esantis vienas šabloninis ratas neturi būti rodomas.
        o.visible=false;
        return;
      }
      if(o.material){
        const mats=Array.isArray(o.material)?o.material:[o.material];
        for(const m of mats){
          if(m.color) m.color.set(0xffffff);
          m.roughness=o.name.startsWith('paint')?.48:.78;
          m.metalness=o.name.startsWith('paint')?.12:0;
          m.needsUpdate=true;
        }
      }
      try{
        if(o.name.startsWith('paintUp')) pu.push(o);
        else if(o.name.startsWith('paintLo')) pl.push(o);
      }catch(e){}
    });

    // Atskiri ratai su vienoda ašimi, skersmeniu ir stebulėmis.
    // Modelio Y=0 yra padangos apačia, todėl jos liečia lygią žemę.
    const tireMat=new T.MeshStandardMaterial({color:0x101114,roughness:.94,metalness:0});
    const rubberSide=new T.MeshStandardMaterial({color:0x191a1c,roughness:.9,metalness:0});
    const rimMat=new T.MeshStandardMaterial({color:0xb9bec3,roughness:.34,metalness:.78});
    const darkRim=new T.MeshStandardMaterial({color:0x343a40,roughness:.48,metalness:.68});
    for(const x of [-.94,.94]){
      for(const z of [-1.58,1.58]){
        const wheel=new T.Group();
        wheel.name='suv-wheel-assembly';
        wheel.position.set(x,.395,z);

        const tire=new T.Mesh(new T.CylinderGeometry(.395,.395,.27,40,1,false),tireMat);
        tire.rotation.z=Math.PI/2;
        tire.castShadow=true; tire.receiveShadow=true;
        wheel.add(tire);

        // Abiejų pusių ratlankiai ir centrinės stebulės.
        for(const side of [-1,1]){
          const faceX=side*.139;
          const rim=new T.Mesh(new T.CylinderGeometry(.255,.255,.018,32),rimMat);
          rim.rotation.z=Math.PI/2;
          rim.position.x=faceX;
          rim.castShadow=true; wheel.add(rim);

          const inset=new T.Mesh(new T.CylinderGeometry(.185,.185,.022,32),darkRim);
          inset.rotation.z=Math.PI/2;
          inset.position.x=faceX+side*.012;
          wheel.add(inset);

          const hub=new T.Mesh(new T.CylinderGeometry(.105,.105,.035,24),rimMat);
          hub.rotation.z=Math.PI/2;
          hub.position.x=faceX+side*.025;
          wheel.add(hub);

          for(let k=0;k<6;k++){
            const a=k*Math.PI/3;
            const bolt=new T.Mesh(new T.SphereGeometry(.018,8,6),rimMat);
            bolt.position.set(faceX+side*.026,.145*Math.cos(a),.145*Math.sin(a));
            wheel.add(bolt);
          }
        }
        model.add(wheel);
        carWheels.push({group:wheel,front:z>0});
      }
    }

    // Paslepiame senus blokus ir įdedame vieną tvarkingą SUV modelį.
    for(const child of car.children) child.visible=false;
    car.add(model);
    console.info('SUV V25: 4 vienodi ratai, teisinga ašis ir ratų aukštis');
  },undefined,e=>console.error('Nepavyko įkelti SUV GLB:',e));
})();
