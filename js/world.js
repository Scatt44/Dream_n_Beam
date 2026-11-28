// Gamtos atnaujinimas – 2 lygis. Suderinamas su esamu Three.js r128 projektu.
// Išsaugomi esami globalūs vardai: obs, rnd, ground, yard, path, grass ir medžių kolizijos.
const obs=[];
function seeded(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const rnd=seeded(4407);
const _dummy=new T.Object3D();
const _clockStart=(typeof performance!=='undefined'?performance.now():Date.now())*.001;
const _mobile=typeof mobile!=='undefined'?mobile:matchMedia('(max-width: 700px), (pointer: coarse)').matches;
const _clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function groundTexture(){
  const c=document.createElement('canvas');c.width=c.height=512;
  const x=c.getContext('2d');x.fillStyle='#719d55';x.fillRect(0,0,512,512);
  for(let i=0;i<18000;i++){
    const v=Math.floor(75+rnd()*75);
    x.fillStyle=`rgba(${35+v*.35|0},${v},${28+rnd()*25|0},${.12+rnd()*.22})`;
    const r=.5+rnd()*2.5;x.beginPath();x.arc(rnd()*512,rnd()*512,r,0,Math.PI*2);x.fill();
  }
  for(let i=0;i<90;i++){
    x.strokeStyle='rgba(38,75,35,.10)';x.lineWidth=1+rnd()*2;x.beginPath();
    const a=rnd()*512,b=rnd()*512;x.moveTo(a,b);x.lineTo(a+rnd()*24-12,b+rnd()*24-12);x.stroke();
  }
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(9,9);
  t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t;
}
const groundMat=new T.MeshStandardMaterial({map:groundTexture(),color:0xffffff,roughness:1});
const gr=new T.Mesh(new T.PlaneGeometry(300,300),groundMat);
gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);

// Kiemo žvyrkelis ir takas – paliekami ankstesni matmenys bei vieta.
const yard=new T.Mesh(new T.PlaneGeometry(14,12),new T.MeshStandardMaterial({color:0xb6a17d,roughness:1}));
yard.rotation.x=-Math.PI/2;yard.position.set(0,.012,-12);yard.receiveShadow=true;sc.add(yard);
const pathMat=new T.MeshStandardMaterial({color:0xc8b99b,roughness:1});
const path=new T.Mesh(new T.PlaneGeometry(3.2,18),pathMat);
path.rotation.x=-Math.PI/2;path.position.set(0,.018,-1);path.receiveShadow=true;sc.add(path);

// Žolė: dvi kryžminės plokštumos viename kuokšte, instancijos ir švelnus vėjo siūbavimas.
const grassGeo=new T.BufferGeometry();
const gv=[
  -.055,0,0, .055,0,0, 0,.42,0,
  0,0,-.055, 0,0,.055, 0,.36,0
];
grassGeo.setAttribute('position',new T.Float32BufferAttribute(gv,3));
grassGeo.setIndex([0,1,2,3,4,5]);grassGeo.computeVertexNormals();
const grassMat=new T.MeshStandardMaterial({color:0x639d49,roughness:1,side:T.DoubleSide});
const grassCount=_mobile?1150:2250;
const grass=new T.InstancedMesh(grassGeo,grassMat,grassCount);
const _grassBase=[];
let placed=0;
for(let i=0;i<grassCount*3&&placed<grassCount;i++){
  const x=(rnd()-.5)*145,z=(rnd()-.5)*145-8;
  if(Math.hypot(x,z+12)<10||Math.hypot(x,z)<4)continue;
  const y=.015,rot=rnd()*Math.PI*2,s=.65+rnd()*.9;
  const pos=new T.Vector3(x,y,z),q=new T.Quaternion().setFromEuler(new T.Euler(0,rot,0)),scal=new T.Vector3(s,s,s);
  _grassBase.push({pos,q,scal,phase:rnd()*6.28,amp:.035+rnd()*.055});
  _dummy.position.copy(pos);_dummy.quaternion.copy(q);_dummy.scale.copy(scal);_dummy.updateMatrix();
  grass.setMatrixAt(placed++,_dummy.matrix);
}
grass.count=placed;grass.receiveShadow=true;sc.add(grass);
grass.onBeforeRender=()=>{
  const t=((typeof performance!=='undefined'?performance.now():Date.now())*.001)-_clockStart;
  for(let i=0;i<_grassBase.length;i++){
    const b=_grassBase[i],sway=Math.sin(t*1.5+b.phase)*b.amp;
    _dummy.position.copy(b.pos);_dummy.quaternion.copy(b.q);
    _dummy.rotateZ(sway);_dummy.scale.copy(b.scal);_dummy.updateMatrix();grass.setMatrixAt(i,_dummy.matrix);
  }
  grass.instanceMatrix.needsUpdate=true;
};

// Medžiai: pušys, lapuočiai ir beržai. Geometrijos dalijamos tarp objektų.
const trunkGeo=new T.CylinderGeometry(.16,.28,2.6,7);trunkGeo.translate(0,1.3,0);
const pineA=new T.ConeGeometry(1.35,2.7,7);pineA.translate(0,2.55,0);
const pineB=new T.ConeGeometry(1.05,2.3,7);pineB.translate(0,3.78,0);
const roundA=new T.IcosahedronGeometry(1.18,1);roundA.translate(0,3.05,0);
const roundB=new T.IcosahedronGeometry(.86,1);roundB.translate(.68,3.55,.05);
const birchTrunkGeo=new T.CylinderGeometry(.13,.19,3.25,7);birchTrunkGeo.translate(0,1.625,0);
const trunkMat=new T.MeshStandardMaterial({color:0x765033,roughness:1});
const birchMat=new T.MeshStandardMaterial({color:0xe6e0cc,roughness:1});
const pineColors=[0x347344,0x3e8248,0x4b8c4c,0x2e6840];
const leafColors=[0x4d9145,0x5b9f4d,0x397d43,0x6aa84e];
const pineMat=new T.MeshStandardMaterial({color:0x3c8248,roughness:1});
const leafMat=new T.MeshStandardMaterial({color:0x57964b,roughness:1});
const birchLeafMat=new T.MeshStandardMaterial({color:0x68a94d,roughness:1});
const treeCount=_mobile?46:76;
const treeParts=[];
const trunkInst=new T.InstancedMesh(trunkGeo,trunkMat,treeCount);
const pine1=new T.InstancedMesh(pineA,pineMat,treeCount);
const pine2=new T.InstancedMesh(pineB,pineMat,treeCount);
const round1=new T.InstancedMesh(roundA,leafMat,treeCount);
const round2=new T.InstancedMesh(roundB,leafMat,treeCount);
const birchTrunks=new T.InstancedMesh(birchTrunkGeo,birchMat,treeCount);
let treeIndex=0;
for(let i=0;i<treeCount*4&&treeIndex<treeCount;i++){
  const a=rnd()*Math.PI*2,r=15+rnd()*64,x=Math.cos(a)*r,z=Math.sin(a)*r-7;
  if(Math.hypot(x,z+12)<15||Math.hypot(x,z)<9)continue;
  const species=rnd(),kind=species<.58?'pine':species<.82?'leaf':'birch';
  const s=.68+rnd()*.65,rot=rnd()*6.28,phase=rnd()*6.28;
  const pos=new T.Vector3(x,0,z),q=new T.Quaternion().setFromEuler(new T.Euler(0,rot,0)),scale=new T.Vector3(s,s,s);
  _dummy.position.copy(pos);_dummy.quaternion.copy(q);_dummy.scale.copy(scale);_dummy.updateMatrix();
  if(kind==='pine'){
    pine1.setMatrixAt(treeIndex,_dummy.matrix);pine2.setMatrixAt(treeIndex,_dummy.matrix);
    pine1.setColorAt(treeIndex,new T.Color(pineColors[Math.floor(rnd()*pineColors.length)]));
    pine2.setColorAt(treeIndex,new T.Color(pineColors[Math.floor(rnd()*pineColors.length)]));
    trunkInst.setMatrixAt(treeIndex,_dummy.matrix);
  }else if(kind==='leaf'){
    round1.setMatrixAt(treeIndex,_dummy.matrix);round2.setMatrixAt(treeIndex,_dummy.matrix);
    const col=new T.Color(leafColors[Math.floor(rnd()*leafColors.length)]);
    round1.setColorAt(treeIndex,col);round2.setColorAt(treeIndex,col);
    trunkInst.setMatrixAt(treeIndex,_dummy.matrix);
  }else{
    birchTrunks.setMatrixAt(treeIndex,_dummy.matrix);
    round1.setMatrixAt(treeIndex,_dummy.matrix);round2.setMatrixAt(treeIndex,_dummy.matrix);
    const col=new T.Color(leafColors[Math.floor(rnd()*leafColors.length)]);
    round1.setColorAt(treeIndex,col);round2.setColorAt(treeIndex,col);
  }
  treeParts.push({kind,pos,q,scale,phase,amp:.012+rnd()*.018});
  obs.push([x,z,kind==='pine'?1.0*s:1.15*s]);treeIndex++;
}
for(const mesh of [trunkInst,pine1,pine2,round1,round2,birchTrunks]){
  mesh.count=treeIndex;mesh.castShadow=true;mesh.receiveShadow=true;sc.add(mesh);
}
// Lapuočių lajos lengvai juda vėjyje, kamienai lieka stabilūs.
round1.onBeforeRender=()=>{
  const t=((typeof performance!=='undefined'?performance.now():Date.now())*.001)-_clockStart;
  for(let i=0;i<treeParts.length;i++){
    const b=treeParts[i];if(b.kind==='pine')continue;
    _dummy.position.copy(b.pos);_dummy.quaternion.copy(b.q);
    _dummy.rotateZ(Math.sin(t*.8+b.phase)*b.amp);_dummy.scale.copy(b.scale);_dummy.updateMatrix();
    round1.setMatrixAt(i,_dummy.matrix);round2.setMatrixAt(i,_dummy.matrix);
  }
  round1.instanceMatrix.needsUpdate=true;round2.instanceMatrix.needsUpdate=true;
};

// Krūmai ir uogos – bendros geometrijos, nedaug atskirų objektų.
const bushGeo=new T.IcosahedronGeometry(1,1);
const bushMats=[0x4f8745,0x5c9849,0x477d40].map(c=>new T.MeshStandardMaterial({color:c,roughness:1}));
const berryGeo=new T.SphereGeometry(.075,7,6);
const berryMat=new T.MeshStandardMaterial({color:0xb72f45,roughness:.65});
const bushN=_mobile?20:34;
for(let i=0;i<bushN;i++){
  const a=rnd()*Math.PI*2,r=12+rnd()*58,x=Math.cos(a)*r,z=Math.sin(a)*r-7;
  if(Math.hypot(x,z+12)<14||Math.hypot(x,z)<8)continue;
  const s=.48+rnd()*.55;
  const b=new T.Mesh(bushGeo,bushMats[i%3]);b.position.set(x,s*.55,z);b.scale.set(s*1.35,s*.9,s);b.rotation.y=rnd()*6.28;
  b.castShadow=true;b.receiveShadow=true;sc.add(b);obs.push([x,z,s*.7]);
  if(i%2===0){
    for(let j=0;j<3;j++){
      const berry=new T.Mesh(berryGeo,berryMat);
      berry.position.set(x+(rnd()-.5)*s*1.1,s*.85+rnd()*.35,z+(rnd()-.5)*s*1.1);
      berry.castShadow=false;sc.add(berry);
    }
  }
}

// Gėlės: kelių spalvų smulkios galvutės, be sunkių tekstūrų.
const flowerStemGeo=new T.CylinderGeometry(.012,.018,.22,5);
const flowerPetalGeo=new T.SphereGeometry(.065,6,5);
const flowerCenterGeo=new T.SphereGeometry(.035,6,5);
const stemMat=new T.MeshStandardMaterial({color:0x3f7f39,roughness:1});
const petalMats=[0xffffff,0xffd34e,0xe58ac1,0x9c83dc,0xf18b62].map(c=>new T.MeshStandardMaterial({color:c,roughness:.9}));
const centerMat=new T.MeshStandardMaterial({color:0xf4c84a,roughness:.8});
const flowerN=_mobile?65:125;
for(let i=0;i<flowerN;i++){
  const a=rnd()*Math.PI*2,r=5+rnd()*62,x=Math.cos(a)*r,z=Math.sin(a)*r-7;
  if(Math.hypot(x,z+12)<11||Math.hypot(x,z)<4)continue;
  const h=.16+rnd()*.22,root=new T.Group();root.position.set(x,0,z);
  const stem=new T.Mesh(flowerStemGeo,stemMat);stem.position.y=h*.55;root.add(stem);
  const petalMat=petalMats[Math.floor(rnd()*petalMats.length)];
  const head=new T.Group();head.position.y=h+.12;root.add(head);
  for(let p=0;p<5;p++){
    const angle=p*Math.PI*2/5,petal=new T.Mesh(flowerPetalGeo,petalMat);
    petal.position.set(Math.cos(angle)*.075,0,Math.sin(angle)*.075);petal.scale.set(1,.72,1);head.add(petal);
  }
  const center=new T.Mesh(flowerCenterGeo,centerMat);head.add(center);
  root.rotation.y=rnd()*6.28;root.scale.setScalar(.65+rnd()*.8);sc.add(root);
}

// Samanoti akmenys – netaisyklingi daugiakampiai su samanų lopais.
const rockGeo=new T.DodecahedronGeometry(1,0);
const rockMat=new T.MeshStandardMaterial({color:0x858b80,roughness:1});
const mossMat=new T.MeshStandardMaterial({color:0x527b43,roughness:1});
const rockN=_mobile?22:38;
for(let i=0;i<rockN;i++){
  const a=rnd()*Math.PI*2,r=10+rnd()*60,x=Math.cos(a)*r,z=Math.sin(a)*r-7;
  if(Math.hypot(x,z+12)<13||Math.hypot(x,z)<7)continue;
  const s=.35+rnd()*.85,rock=new T.Mesh(rockGeo,rockMat);
  rock.position.set(x,s*.48,z);rock.scale.set(s*1.35,s*.8,s);rock.rotation.set(rnd()*.3,rnd()*6.28,rnd()*.25);
  rock.castShadow=true;rock.receiveShadow=true;sc.add(rock);
  const moss=new T.Mesh(new T.SphereGeometry(.38,7,5),mossMat);
  moss.position.set(x-s*.22,s*.95,z-s*.15);moss.scale.set(s*.85,.18,s*.65);moss.rotation.y=rnd()*6.28;sc.add(moss);
  obs.push([x,z,s*.65]);
}

// Tolimesnis miškas – mažesni medžiai prie horizonto su mažesniu detalumu.
const distantN=_mobile?38:64;
const distantTrunk=new T.InstancedMesh(trunkGeo,trunkMat,distantN);
const distantCrown=new T.InstancedMesh(pineA,pineMat,distantN);
for(let i=0;i<distantN;i++){
  const a=rnd()*Math.PI*2,r=68+rnd()*48,x=Math.cos(a)*r,z=Math.sin(a)*r-7,s=.35+rnd()*.32;
  _dummy.position.set(x,0,z);_dummy.rotation.set(0,rnd()*6.28,0);_dummy.scale.set(s,s,s);_dummy.updateMatrix();
  distantTrunk.setMatrixAt(i,_dummy.matrix);distantCrown.setMatrixAt(i,_dummy.matrix);
  distantCrown.setColorAt(i,new T.Color(pineColors[Math.floor(rnd()*pineColors.length)]));
}
distantTrunk.castShadow=false;distantCrown.castShadow=false;sc.add(distantTrunk,distantCrown);
