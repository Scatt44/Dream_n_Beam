// BUILD_CRUISER – BALANCED CUSTOM NATURE V4
// Tree canopy rebuild: base-up pine tiers + large overlapping broadleaf crowns.
// Three.js r128. Uses existing globals T, sc, R, mobile. Preserves obs collision array.

const obs = [];
let _nSeed = 441901;
const _nRand = () => ((_nSeed = (_nSeed * 1664525 + 1013904223) >>> 0) / 4294967296);
const _nMobile = !!mobile;
const _nDummy = new T.Object3D();
const _nMat = (c,r=0.95) => new T.MeshStandardMaterial({color:c,roughness:r,metalness:0});
const _nAdd = (parent,geo,material,x,y,z,sx=1,sy=1,sz=1) => {
  const m=new T.Mesh(geo,material);
  m.position.set(x,y,z);m.scale.set(sx,sy,sz);
  m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
};

// Locally generated ground texture; no remote files or network access.
const _nCanvas=document.createElement('canvas');_nCanvas.width=_nCanvas.height=512;
const _nCtx=_nCanvas.getContext('2d');_nCtx.fillStyle='#829f62';_nCtx.fillRect(0,0,512,512);
for(let i=0;i<10000;i++){
  const g=78+_nRand()*65,r=.6+_nRand()*2;
  _nCtx.fillStyle=`rgba(${Math.floor(35+g*.3)},${Math.floor(g)},${Math.floor(27+_nRand()*20)},${.07+_nRand()*.14})`;
  _nCtx.beginPath();_nCtx.arc(_nRand()*512,_nRand()*512,r,0,Math.PI*2);_nCtx.fill();
}
const _nTex=new T.CanvasTexture(_nCanvas);_nTex.wrapS=_nTex.wrapT=T.RepeatWrapping;_nTex.repeat.set(9,9);
_nTex.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());
const _nGround=new T.Mesh(new T.PlaneGeometry(300,300),new T.MeshStandardMaterial({map:_nTex,roughness:1}));
_nGround.rotation.x=-Math.PI/2;_nGround.receiveShadow=true;sc.add(_nGround);

// Keep the existing yard/path footprint.
const yard=new T.Mesh(new T.PlaneGeometry(14,12),_nMat(0xb6a17d));
yard.rotation.x=-Math.PI/2;yard.position.set(0,.012,-12);yard.receiveShadow=true;sc.add(yard);
const path=new T.Mesh(new T.PlaneGeometry(3.2,18),_nMat(0xc8b99b));
path.rotation.x=-Math.PI/2;path.position.set(0,.018,-1);path.receiveShadow=true;sc.add(path);

// IMPORTANT: geometries remain centered; their mesh positions determine the height.
// This prevents canopy geometry from being translated twice or ending up near the ground.
const _nTrunkGeo=new T.CylinderGeometry(.15,.23,2.8,7);
const _nPineGeo=new T.ConeGeometry(1,1.65,8);
_nPineGeo.translate(0,.825,0); // cone base is now at local y=0, tip at y=1.65
const _nLeafGeo=new T.IcosahedronGeometry(1,1);
const _nBranchGeo=new T.CylinderGeometry(.045,.075,1,6);
const _nTrunkMat=_nMat(0x765034),_nBirchMat=_nMat(0xe5dfce);
const _nPineMats=[0x24683a,0x317943,0x408b4b].map(c=>_nMat(c));
const _nLeafMats=[0x39783b,0x4b8b43,0x5b984a,0x6a9e4d].map(c=>_nMat(c));

function _nTreeTrunk(group,birch=false){
  _nAdd(group,_nTrunkGeo,birch?_nBirchMat:_nTrunkMat,0,1.4,0,birch?.78:1,1,birch?.78:1);
}
function _nPine(x,z,s,rot){
  const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;g.scale.setScalar(s);
  _nTreeTrunk(g,false);
  // Each tier starts at its base and overlaps the tier below.
  _nAdd(g,_nPineGeo,_nPineMats[0],0,1.15,0,1.55,1.35,1.55);
  _nAdd(g,_nPineGeo,_nPineMats[1],0,2.05,0,1.25,1.22,1.25);
  _nAdd(g,_nPineGeo,_nPineMats[2],0,2.88,0,.94,1.10,.94);
  sc.add(g);obs.push([x,z,1.0*s]);
}
function _nBroadleaf(x,z,s,rot,birch=false){
  const g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;g.scale.setScalar(s);
  _nTreeTrunk(g,birch);
  // Forked branches terminate inside the crown, so no bare sticks protrude.
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2;
    const b=_nAdd(g,_nBranchGeo,_nTrunkMat,Math.cos(a)*.28,2.15,Math.sin(a)*.28,.82,.82,.82);
    b.rotation.z=Math.cos(a)*.62;b.rotation.x=Math.sin(a)*.62;
  }
  // Large overlapping custom leaf clusters make one continuous, readable canopy.
  const clusters=[
    [-.68,2.72,0, .88,.78,.86],[-.25,3.02,.42,.86,.84,.86],
    [.48,2.78,-.26,.92,.82,.9],[.72,3.12,.35,.76,.78,.8],
    [-.42,3.48,-.30,.82,.78,.82],[.18,3.55,.08,.95,.84,.9],
    [-.02,2.72,-.58,.78,.72,.82]
  ];
  clusters.forEach((p,i)=>_nAdd(g,_nLeafGeo,_nLeafMats[(i+(birch?1:0))%_nLeafMats.length],
    p[0],p[1],p[2],p[3],p[4],p[5]));
  sc.add(g);obs.push([x,z,1.0*s]);
}

// Nearby forest, kept clear of the starting house and path.
const _nTreeCount=_nMobile?25:40;let _nPlaced=0;
for(let tries=0;tries<_nTreeCount*10&&_nPlaced<_nTreeCount;tries++){
  const a=_nRand()*Math.PI*2,r=14+_nRand()*49;
  const x=Math.cos(a)*r,z=Math.sin(a)*r-7;
  if(Math.hypot(x,z+12)<14||Math.hypot(x,z)<8)continue;
  const s=.82+_nRand()*.42,rot=_nRand()*Math.PI*2,k=_nRand();
  if(k<.5)_nPine(x,z,s,rot);else _nBroadleaf(x,z,s,rot,k>.83);
  _nPlaced++;
}

// Continuous distant tree line with visible foliage on every silhouette.
const _nFar=_nMobile?38:62;
for(let i=0;i<_nFar;i++){
  const a=i/_nFar*Math.PI*2+(_nRand()-.5)*.08,r=65+_nRand()*26;
  const x=Math.cos(a)*r,z=Math.sin(a)*r-7,s=.38+_nRand()*.24;
  const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(s);
  _nTreeTrunk(g,false);
  if(i%3===0){
    _nAdd(g,_nPineGeo,_nPineMats[0],0,1.2,0,1.55,1.3,1.55);
    _nAdd(g,_nPineGeo,_nPineMats[1],0,2.0,0,1.1,1.1,1.1);
    _nAdd(g,_nPineGeo,_nPineMats[2],0,2.7,0,.8,.95,.8);
  }else{
    for(let k=0;k<6;k++){
      const an=k*Math.PI/3;
      _nAdd(g,_nLeafGeo,_nLeafMats[k%4],Math.cos(an)*.48,2.9+(k%2)*.35,Math.sin(an)*.48,.95,.9,.95);
    }
  }
  sc.add(g);
}

// Broad-blade grass clumps, instanced for performance.
const _nGrassGeo=new T.BufferGeometry();
_nGrassGeo.setAttribute('position',new T.Float32BufferAttribute([
 -.11,0,0,.11,0,0,.035,.48,0,.005,.72,0,
 0,0,-.11,0,0,.11,0,.44,.035,0,.66,.005,
 -.08,0,-.08,.08,0,.08,-.035,.4,.035,-.01,.6,.01
],3));
_nGrassGeo.setIndex([0,1,2,2,1,3,4,5,6,6,5,7,8,9,10,10,9,11]);_nGrassGeo.computeVertexNormals();
const _nGrassMat=_nMat(0x63964b);_nGrassMat.side=T.DoubleSide;
const _nGrassN=_nMobile?850:1450,_nGrass=new T.InstancedMesh(_nGrassGeo,_nGrassMat,_nGrassN);
for(let i=0;i<_nGrassN;i++){
  const x=(_nRand()-.5)*135,z=(_nRand()-.5)*135-7,s=.72+_nRand()*.75;
  _nDummy.position.set(x,.015,z);_nDummy.rotation.set(0,_nRand()*6.28,(_nRand()-.5)*.1);
  _nDummy.scale.set(s,s,s);_nDummy.updateMatrix();_nGrass.setMatrixAt(i,_nDummy.matrix);
}
_nGrass.instanceMatrix.needsUpdate=true;_nGrass.receiveShadow=true;sc.add(_nGrass);

// Bushes with red berries.
const _nBushGeo=new T.IcosahedronGeometry(.6,1),_nBushMats=[0x3e7d3e,0x508e46,0x609b4c].map(c=>_nMat(c));
const _nBerryGeo=new T.SphereGeometry(.07,7,6),_nBerryMat=_nMat(0xb83245,.7);
for(let i=0;i<(_nMobile?15:24);i++){
  const a=_nRand()*6.28,r=10+_nRand()*47,x=Math.cos(a)*r,z=Math.sin(a)*r-7;
  if(Math.hypot(x,z+12)<12||Math.hypot(x,z)<7)continue;
  const s=.55+_nRand()*.45;
  for(let k=0;k<4;k++){const an=k*Math.PI/2;_nAdd(sc,_nBushGeo,_nBushMats[k%3],x+Math.cos(an)*s*.35,s*.55,z+Math.sin(an)*s*.35,s,s*.85,s)}
  for(let k=0;k<4;k++)_nAdd(sc,_nBerryGeo,_nBerryMat,x+(_nRand()-.5)*s,s*.92+_nRand()*.14,z+(_nRand()-.5)*s);
  obs.push([x,z,s*.8]);
}

// Colorful flower patches.
const _nStemGeo=new T.CylinderGeometry(.012,.018,.26,5),_nPetalGeo=new T.SphereGeometry(.075,7,5),_nCenterGeo=new T.SphereGeometry(.04,7,5);
const _nStemMat=_nMat(0x397b3c),_nCenterMat=_nMat(0xf2c64b);
const _nPetalMats=[0xfff2df,0xffd34e,0xe58ac1,0x9c83dc,0xf18b62].map(c=>_nMat(c));
for(let i=0;i<(_nMobile?17:28);i++){
  const a=_nRand()*6.28,r=5+_nRand()*48,cx=Math.cos(a)*r,cz=Math.sin(a)*r-7;
  if(Math.hypot(cx,cz+12)<10||Math.hypot(cx,cz)<4)continue;
  const pm=_nPetalMats[Math.floor(_nRand()*_nPetalMats.length)];
  for(let j=0;j<4;j++){
    const x=cx+(_nRand()-.5),z=cz+(_nRand()-.5),h=.2+_nRand()*.16;
    _nAdd(sc,_nStemGeo,_nStemMat,x,h/2,z);
    const head=new T.Group();head.position.set(x,h+.1,z);sc.add(head);
    for(let k=0;k<5;k++){const an=k*Math.PI*2/5;_nAdd(head,_nPetalGeo,pm,Math.cos(an)*.08,0,Math.sin(an)*.08,1,.7,1)}
    _nAdd(head,_nCenterGeo,_nCenterMat,0,0,0);
  }
}

// Moss-covered low-poly stones.
const _nRockGeo=new T.DodecahedronGeometry(1,1),_nRockMat=_nMat(0x858b80);
const _nMossGeo=new T.SphereGeometry(.44,8,5),_nMossMat=_nMat(0x527b43);
for(let i=0;i<(_nMobile?13:22);i++){
  const a=_nRand()*6.28,r=9+_nRand()*48,x=Math.cos(a)*r,z=Math.sin(a)*r-7,s=.38+_nRand()*.62;
  if(Math.hypot(x,z+12)<11||Math.hypot(x,z)<6)continue;
  _nAdd(sc,_nRockGeo,_nRockMat,x,s*.42,z,s*1.3,s*.75,s);
  _nAdd(sc,_nMossGeo,_nMossMat,x-s*.16,s*.83,z-s*.1,s*.78,.16,s*.58);
  obs.push([x,z,s*.7]);
}
