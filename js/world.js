// BUILD_CRUISER – CUSTOM BALANCED NATURE (TREE REBUILD)
// Three.js r128. Keeps the existing global interface: T, sc, R, mobile and obs.
// This file is loaded before house/player/build/vehicle/environment/main scripts.

const obs = [];
const _natureSeed = (() => {
  let s = 930271;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
})();
const _natureRand = _natureSeed;
const _natureMobile = !!mobile;
const _natureDummy = new T.Object3D();

const _natureMat = (color, roughness=0.95) =>
  new T.MeshStandardMaterial({ color, roughness, metalness: 0 });

const _natureAdd = (parent, geometry, material, x, y, z, sx=1, sy=1, sz=1, rz=0) => {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x,y,z);
  mesh.scale.set(sx,sy,sz);
  mesh.rotation.z = rz;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

const _natureAnimateLeaf = (mesh, phase, strength=0.012) => {
  const initial = mesh.rotation.z;
  mesh.onBeforeRender = function() {
    this.rotation.z = initial + Math.sin(performance.now()*0.00075 + phase)*strength;
  };
  return mesh;
};

// Ground texture is generated locally; no remote assets or external requests.
const _natureCanvas = document.createElement('canvas');
_natureCanvas.width = _natureCanvas.height = 512;
const _natureCtx = _natureCanvas.getContext('2d');
_natureCtx.fillStyle = '#8aa968';
_natureCtx.fillRect(0,0,512,512);
for (let i=0; i<12500; i++) {
  const g = 78 + _natureRand()*66;
  const r = 0.5 + _natureRand()*2.0;
  _natureCtx.fillStyle = `rgba(${Math.floor(35+g*.28)},${Math.floor(g)},${Math.floor(28+_natureRand()*22)},${0.08+_natureRand()*.15})`;
  _natureCtx.beginPath();
  _natureCtx.arc(_natureRand()*512,_natureRand()*512,r,0,Math.PI*2);
  _natureCtx.fill();
}
const _natureTexture = new T.CanvasTexture(_natureCanvas);
_natureTexture.wrapS = _natureTexture.wrapT = T.RepeatWrapping;
_natureTexture.repeat.set(9,9);
_natureTexture.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy());
const _natureGround = new T.Mesh(
  new T.PlaneGeometry(300,300),
  new T.MeshStandardMaterial({map:_natureTexture, roughness:1})
);
_natureGround.rotation.x = -Math.PI/2;
_natureGround.receiveShadow = true;
sc.add(_natureGround);

// Preserve the established yard/path placement and dimensions.
const yard = new T.Mesh(new T.PlaneGeometry(14,12), _natureMat(0xb6a17d));
yard.rotation.x = -Math.PI/2;
yard.position.set(0,0.012,-12);
yard.receiveShadow = true;
sc.add(yard);
const path = new T.Mesh(new T.PlaneGeometry(3.2,18), _natureMat(0xc8b99b));
path.rotation.x = -Math.PI/2;
path.position.set(0,0.018,-1);
path.receiveShadow = true;
sc.add(path);

// Reusable geometries/materials. Canopy parts are centered around their own origin;
// tree placement is handled by parent groups, avoiding double-translated geometry.
const _natureTrunkGeo = new T.CylinderGeometry(0.15,0.23,2.8,7);
const _naturePineLeafGeo = new T.ConeGeometry(1,1.75,8);
const _natureLeafGeo = new T.IcosahedronGeometry(0.78,1);
const _natureBranchGeo = new T.CylinderGeometry(0.045,0.075,1,6);
const _natureTrunkMat = _natureMat(0x765034);
const _natureBirchMat = _natureMat(0xe7e0ce);
const _naturePineMats = [0x286b3d,0x347b43,0x40894a].map(c=>_natureMat(c));
const _natureBroadMats = [0x477f3e,0x559348,0x659e4e,0x3d7439].map(c=>_natureMat(c));

// Tree groups: 18-24 trees visible nearby, with a denser ring in the distance.
function _natureMakePine(x,z,s,rot) {
  const g = new T.Group();
  g.position.set(x,0,z); g.rotation.y=rot; g.scale.setScalar(s);
  _natureAdd(g,_natureTrunkGeo,_natureTrunkMat,0,1.4,0);
  const tiers = [
    {y:2.05,r:1.28,h:1.9,m:0},
    {y:2.92,r:1.02,h:1.72,m:1},
    {y:3.72,r:0.72,h:1.5,m:2}
  ];
  tiers.forEach((t,i)=>{
    const leaf = _natureAdd(g,_naturePineLeafGeo,_naturePineMats[t.m],0,t.y,0,t.r,t.h/1.75,t.r);
    _natureAnimateLeaf(leaf,i*1.7,0.004);
  });
  sc.add(g);
  obs.push([x,z,1.0*s]);
}
function _natureMakeBroadleaf(x,z,s,rot,birch=false) {
  const g = new T.Group();
  g.position.set(x,0,z); g.rotation.y=rot; g.scale.setScalar(s);
  _natureAdd(g,_natureTrunkGeo,birch?_natureBirchMat:_natureTrunkMat,0,1.4,0,0.78,1.12,0.78);
  // Three visible forked branches, directed outward from the upper trunk.
  for(let k=0;k<3;k++){
    const a=k*Math.PI*2/3;
    const b=_natureAdd(g,_natureBranchGeo,_natureTrunkMat,Math.cos(a)*0.32,2.05,Math.sin(a)*0.32,1,1,1,-0.52);
    b.rotation.z = Math.cos(a)*0.48;
    b.rotation.x = Math.sin(a)*0.48;
  }
  const clusterOffsets = [
    [-0.62,2.75,0.02],[-0.12,3.05,0.32],[0.48,2.82,-0.12],
    [0.02,3.55,-0.05],[-0.48,3.38,-0.28],[0.58,3.35,0.28]
  ];
  clusterOffsets.forEach((p,i)=>{
    const leaf = _natureAdd(g,_natureLeafGeo,_natureBroadMats[(i+(birch?1:0))%_natureBroadMats.length],
      p[0],p[1],p[2],0.78+(i%2)*0.13,0.76+(i%3)*0.1,0.78+(i%2)*0.1);
    _natureAnimateLeaf(leaf,i*0.9,0.012);
  });
  sc.add(g);
  obs.push([x,z,1.0*s]);
}

// Deterministic placement avoids the initial house/path area.
const _natureTreeCount = _natureMobile ? 24 : 38;
let _natureTrees = 0;
for(let tries=0;tries<_natureTreeCount*8 && _natureTrees<_natureTreeCount;tries++){
  const a=_natureRand()*Math.PI*2;
  const r=13+_natureRand()*48;
  const x=Math.cos(a)*r, z=Math.sin(a)*r-7;
  if(Math.hypot(x,z+12)<14 || Math.hypot(x,z)<8) continue;
  const s=0.78+_natureRand()*0.48, rot=_natureRand()*Math.PI*2, kind=_natureRand();
  if(kind<0.48) _natureMakePine(x,z,s,rot);
  else _natureMakeBroadleaf(x,z,s,rot,kind>0.82);
  _natureTrees++;
}

// Distant tree belt: small complete silhouettes, not isolated bare trunks.
const _natureFarCount = _natureMobile ? 36 : 58;
for(let i=0;i<_natureFarCount;i++){
  const a=(i/_natureFarCount)*Math.PI*2 + (_natureRand()-.5)*0.12;
  const r=63+_natureRand()*28;
  const x=Math.cos(a)*r, z=Math.sin(a)*r-7;
  const s=0.35+_natureRand()*0.28;
  const g=new T.Group(); g.position.set(x,0,z); g.scale.setScalar(s);
  _natureAdd(g,_natureTrunkGeo,_natureTrunkMat,0,1.4,0);
  if(i%3===0){
    [2.0,2.8,3.5].forEach((y,j)=>_natureAdd(g,_naturePineLeafGeo,_naturePineMats[j%3],0,y,0,1.15-j*.2,1,1.15-j*.2));
  }else{
    for(let j=0;j<5;j++){
      const a2=j*Math.PI*2/5;
      _natureAdd(g,_natureLeafGeo,_natureBroadMats[j%4],Math.cos(a2)*.48,2.9+(j%2)*.48,Math.sin(a2)*.48,.9,.85,.9);
    }
  }
  sc.add(g);
}

// Instanced grass clumps: each clump has three broad blades, rather than a single spike.
const _natureGrassGeo = new T.BufferGeometry();
_natureGrassGeo.setAttribute('position',new T.Float32BufferAttribute([
  -0.10,0,0, 0.10,0,0, 0.035,0.52,0, 0.005,0.78,0,
  0,0,-0.10, 0,0,0.10, 0,0.48,0.035, 0,0.70,0.005,
  -0.08,0,-0.08, 0.08,0,0.08, -0.035,0.42,0.035, -0.01,0.62,0.01
],3));
_natureGrassGeo.setIndex([
  0,1,2,2,1,3,4,5,6,6,5,7,8,9,10,10,9,11
]);
_natureGrassGeo.computeVertexNormals();
const _natureGrassMat = _natureMat(0x63954b);
_natureGrassMat.side=T.DoubleSide;
const _natureGrassCount = _natureMobile ? 900 : 1500;
const _natureGrass = new T.InstancedMesh(_natureGrassGeo,_natureGrassMat,_natureGrassCount);
for(let i=0;i<_natureGrassCount;i++){
  const x=(_natureRand()-.5)*135, z=(_natureRand()-.5)*135-7;
  const s=0.7+_natureRand()*0.8;
  _natureDummy.position.set(x,0.015,z);
  _natureDummy.rotation.set(0,_natureRand()*Math.PI*2,(_natureRand()-.5)*0.12);
  _natureDummy.scale.set(s,s,s); _natureDummy.updateMatrix();
  _natureGrass.setMatrixAt(i,_natureDummy.matrix);
}
_natureGrass.instanceMatrix.needsUpdate=true;
_natureGrass.receiveShadow=true;
sc.add(_natureGrass);

// Berry bushes: 3-4 overlapping lobes plus visible red berries.
const _natureBushGeo=new T.IcosahedronGeometry(0.62,1);
const _natureBushMats=[0x3f7e3e,0x508d45,0x609b4c].map(c=>_natureMat(c));
const _natureBerryGeo=new T.SphereGeometry(0.07,7,6);
const _natureBerryMat=_natureMat(0xb82f43,0.7);
const _natureBushCount=_natureMobile?16:26;
for(let i=0;i<_natureBushCount;i++){
  const a=_natureRand()*Math.PI*2,r=10+_natureRand()*48;
  const x=Math.cos(a)*r,z=Math.sin(a)*r-7;
  if(Math.hypot(x,z+12)<12 || Math.hypot(x,z)<7) continue;
  const s=0.55+_natureRand()*0.45;
  for(let k=0;k<4;k++){
    const an=k*Math.PI/2;
    _natureAdd(sc,_natureBushGeo,_natureBushMats[k%3],
      x+Math.cos(an)*s*.35,s*.55+(k%2)*.08,z+Math.sin(an)*s*.35,
      s,s*.85,s,_natureRand()*6.28);
  }
  for(let k=0;k<4;k++){
    const berry=_natureAdd(sc,_natureBerryGeo,_natureBerryMat,
      x+(_natureRand()-.5)*s,s*.95+_natureRand()*.15,z+(_natureRand()-.5)*s,
      1,1,1,0);
    berry.castShadow=false;
  }
  obs.push([x,z,s*.8]);
}

// Small colorful flower clusters, planted in patches.
const _natureStemGeo=new T.CylinderGeometry(0.012,0.018,0.28,5);
const _naturePetalGeo=new T.SphereGeometry(0.075,7,5);
const _natureCenterGeo=new T.SphereGeometry(0.04,7,5);
const _natureStemMat=_natureMat(0x397b3c);
const _natureCenterMat=_natureMat(0xf2c64b);
const _naturePetalMats=[0xfff2df,0xffd34e,0xe58ac1,0x9c83dc,0xf18b62].map(c=>_natureMat(c));
const _natureFlowerPatches=_natureMobile?18:30;
for(let i=0;i<_natureFlowerPatches;i++){
  const a=_natureRand()*Math.PI*2,r=5+_natureRand()*48;
  const cx=Math.cos(a)*r,cz=Math.sin(a)*r-7;
  if(Math.hypot(cx,cz+12)<10 || Math.hypot(cx,cz)<4) continue;
  const petalMat=_naturePetalMats[Math.floor(_natureRand()*_naturePetalMats.length)];
  const flowers=3+Math.floor(_natureRand()*3);
  for(let j=0;j<flowers;j++){
    const x=cx+(_natureRand()-.5)*1.0,z=cz+(_natureRand()-.5)*1.0,h=.18+_natureRand()*.18;
    _natureAdd(sc,_natureStemGeo,_natureStemMat,x,h*.5,z,1,1,1,0);
    const head=new T.Group(); head.position.set(x,h+.12,z); head.rotation.y=_natureRand()*6.28; sc.add(head);
    for(let k=0;k<5;k++){
      const an=k*Math.PI*2/5;
      _natureAdd(head,_naturePetalGeo,petalMat,Math.cos(an)*.08,0,Math.sin(an)*.08,1,.68,1);
    }
    _natureAdd(head,_natureCenterGeo,_natureCenterMat,0,0,0);
  }
}

// Mossy rocks.
const _natureRockGeo=new T.DodecahedronGeometry(1,1);
const _natureRockMat=_natureMat(0x858b80);
const _natureMossGeo=new T.SphereGeometry(.44,8,5);
const _natureMossMat=_natureMat(0x527b43);
const _natureRockCount=_natureMobile?14:24;
for(let i=0;i<_natureRockCount;i++){
  const a=_natureRand()*Math.PI*2,r=9+_natureRand()*48;
  const x=Math.cos(a)*r,z=Math.sin(a)*r-7,s=.38+_natureRand()*.62;
  if(Math.hypot(x,z+12)<11 || Math.hypot(x,z)<6) continue;
  _natureAdd(sc,_natureRockGeo,_natureRockMat,x,s*.42,z,s*1.3,s*.75,s,_natureRand()*6.28);
  _natureAdd(sc,_natureMossGeo,_natureMossMat,x-s*.16,s*.83,z-s*.1,s*.78,.16,s*.58,_natureRand()*6.28);
  obs.push([x,z,s*.7]);
}
