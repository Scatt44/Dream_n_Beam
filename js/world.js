// BUILD_CRUISER – BALANCED CUSTOM NATURE
// Procedūriniai individualūs 3D gamtos modeliai. Three.js r128.
// Sąsajos išlaikymas: T, sc, R, mobile iš core.js; obs naudojamas main.js kolizijoms.

const obs = [];
function seeded(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const rnd = seeded(82173);
const dummy = new T.Object3D();
const V3 = (x,y,z) => new T.Vector3(x,y,z);
const isMobile = !!mobile;
const cap = (n) => isMobile ? Math.max(1, Math.floor(n * 0.62)) : n;

function mat(color, roughness=0.94) {
  return new T.MeshStandardMaterial({ color, roughness, metalness: 0 });
}
function addMesh(geo, material, x, y, z, sx=1, sy=1, sz=1, rot=0, cast=true) {
  const m = new T.Mesh(geo, material);
  m.position.set(x,y,z); m.scale.set(sx,sy,sz); m.rotation.y=rot;
  m.castShadow=cast; m.receiveShadow=true; sc.add(m); return m;
}
function instanced(geo, material, count, positions, scaleFn) {
  const mesh = new T.InstancedMesh(geo, material, count);
  for (let i=0; i<count; i++) {
    const p=positions[i], s=scaleFn ? scaleFn(p,i) : [1,1,1];
    dummy.position.set(p.x,p.y,p.z);
    dummy.rotation.set(p.rx||0,p.ry||0,p.rz||0);
    dummy.scale.set(s[0],s[1],s[2]); dummy.updateMatrix();
    mesh.setMatrixAt(i,dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;
  mesh.castShadow=true; mesh.receiveShadow=true; sc.add(mesh);
  return mesh;
}

// Ground texture: locally generated, no external image request.
function makeGroundTexture() {
  const c=document.createElement('canvas'); c.width=c.height=512;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#789b59'; ctx.fillRect(0,0,512,512);
  for(let i=0;i<14000;i++){
    const g=76+rnd()*66, r=.6+rnd()*2.2;
    ctx.fillStyle=`rgba(${34+(g*.36)|0},${g|0},${26+rnd()*22|0},${.08+rnd()*.18})`;
    ctx.beginPath(); ctx.arc(rnd()*512,rnd()*512,r,0,Math.PI*2); ctx.fill();
  }
  for(let i=0;i<100;i++){
    ctx.strokeStyle='rgba(39,75,32,.10)'; ctx.lineWidth=1+rnd()*2;
    ctx.beginPath(); const x=rnd()*512,y=rnd()*512;
    ctx.moveTo(x,y);ctx.lineTo(x+rnd()*22-11,y+rnd()*22-11);ctx.stroke();
  }
  const tex=new T.CanvasTexture(c);
  tex.wrapS=tex.wrapT=T.RepeatWrapping; tex.repeat.set(9,9);
  tex.anisotropy=Math.min(6,R.capabilities.getMaxAnisotropy());
  return tex;
}
const groundMat=new T.MeshStandardMaterial({map:makeGroundTexture(),roughness:1});
const gr=new T.Mesh(new T.PlaneGeometry(300,300),groundMat);
gr.rotation.x=-Math.PI/2; gr.receiveShadow=true; sc.add(gr);

// Keep the established yard and path footprint.
const yard=new T.Mesh(new T.PlaneGeometry(14,12),mat(0xb6a17d));
yard.rotation.x=-Math.PI/2; yard.position.set(0,.012,-12); yard.receiveShadow=true; sc.add(yard);
const path=new T.Mesh(new T.PlaneGeometry(3.2,18),mat(0xc8b99b));
path.rotation.x=-Math.PI/2; path.position.set(0,.018,-1); path.receiveShadow=true; sc.add(path);

// Grass clumps: crossed curved-looking blades, instanced for mobile performance.
const grassGeo=new T.BufferGeometry();
grassGeo.setAttribute('position',new T.Float32BufferAttribute([
 -0.09,0,0, 0.09,0,0, 0.035,.52,0, -0.015,.75,0,
 0,0,-.09, 0,0,.09, 0,.48,.035, 0,.68,-.015
],3));
grassGeo.setIndex([0,1,2,2,1,3,4,5,6,6,5,7]); grassGeo.computeVertexNormals();
const grassMat=mat(0x5d9347); grassMat.side=T.DoubleSide;
const grassN=cap(2600), grassPos=[];
let gi=0;
for(let tries=0;tries<grassN*3 && gi<grassN;tries++){
  const x=(rnd()-.5)*142,z=(rnd()-.5)*142-8;
  if(Math.hypot(x,z+12)<10 || Math.hypot(x,z)<4) continue;
  grassPos.push({x,y:.012,z,ry:rnd()*Math.PI*2});
  gi++;
}
instanced(grassGeo,grassMat,gi,grassPos,p=>{const s=.65+rnd()*.75;return [s,s,s]});

// Tree model parts. The silhouettes combine trunks, branches and clustered foliage,
// rather than using one cone or sphere for the whole crown.
const trunkGeo=new T.CylinderGeometry(.13,.23,2.8,7);
trunkGeo.translate(0,1.4,0);
const branchGeo=new T.CylinderGeometry(.045,.085,1.05,5);
const pineLayerGeo=new T.ConeGeometry(1.05,1.75,8);
const leafClusterGeo=new T.IcosahedronGeometry(.72,1);
const birchTrunkGeo=new T.CylinderGeometry(.105,.16,3.25,7);
birchTrunkGeo.translate(0,1.625,0);
const trunkMat=mat(0x765033), birchMat=mat(0xe2dbc7);
const pineMats=[0x286b3d,0x347b43,0x40894a].map(c=>mat(c));
const broadMats=[0x4b8842,0x57964a,0x659f4e,0x3e793c].map(c=>mat(c));

const treeN=cap(62);
const pineTrunks=[],pineLow=[],pineMid=[],pineTop=[],broadTrunks=[],broadLeaves=[],birchTrunks=[],birchLeaves=[];
const treeCollisions=[];
for(let i=0;i<treeN*4 && treeCollisions.length<treeN;i++){
  const a=rnd()*Math.PI*2, r=16+rnd()*58;
  const x=Math.cos(a)*r,z=Math.sin(a)*r-7;
  if(Math.hypot(x,z+12)<15 || Math.hypot(x,z)<9) continue;
  const s=.78+rnd()*.58, ry=rnd()*6.28, type=rnd();
  const p={x,y:0,z,ry};
  if(type<.53){
    pineTrunks.push(p);
    pineLow.push({...p,y:1.85*s});
    pineMid.push({...p,y:2.65*s});
    pineTop.push({...p,y:3.35*s});
  }else if(type<.82){
    broadTrunks.push(p);
    for(let k=0;k<4;k++){
      const ang=k*Math.PI/2+rnd()*.5;
      broadLeaves.push({x:x+Math.cos(ang)*.48*s,y:(2.55+rnd()*.7)*s,z:z+Math.sin(ang)*.48*s,ry:rnd()*6.28,rz:(rnd()-.5)*.3});
    }
  }else{
    birchTrunks.push(p);
    for(let k=0;k<4;k++){
      const ang=k*Math.PI/2+rnd()*.5;
      birchLeaves.push({x:x+Math.cos(ang)*.42*s,y:(2.8+rnd()*.55)*s,z:z+Math.sin(ang)*.42*s,ry:rnd()*6.28});
    }
  }
  treeCollisions.push([x,z,1.05*s]);
}
if(pineTrunks.length){
  instanced(trunkGeo,trunkMat,pineTrunks.length,pineTrunks,p=>{const s=.78+rnd()*.58;return [s,s,s]});
  instanced(pineLayerGeo,pineMats[0],pineLow.length,pineLow,p=>[1.18,1.05,1.18]);
  instanced(pineLayerGeo,pineMats[1],pineMid.length,pineMid,p=>[.91,.92,.91]);
  instanced(pineLayerGeo,pineMats[2],pineTop.length,pineTop,p=>[.68,.78,.68]);
}
if(broadTrunks.length){
  instanced(trunkGeo,trunkMat,broadTrunks.length,broadTrunks,p=>[.9,.95,.9]);
  for(let k=0;k<broadMats.length;k++){
    const subset=broadLeaves.filter((_,i)=>i%4===k);
    if(subset.length)instanced(leafClusterGeo,broadMats[k],subset.length,subset,p=>[.9+rnd()*.3,.85+rnd()*.35,.9+rnd()*.3]);
  }
}
if(birchTrunks.length){
  instanced(birchTrunkGeo,birchMat,birchTrunks.length,birchTrunks,p=>[1,1,1]);
  instanced(leafClusterGeo,broadMats[1],birchLeaves.length,birchLeaves,p=>[.82+rnd()*.2,.9,.82+rnd()*.2]);
}
// Branches on broadleaf trees: visible forked silhouette, limited count.
const branchPositions=[];
for(const p of broadTrunks){
  for(let k=0;k<3;k++){
    const a=k*Math.PI*2/3;
    branchPositions.push({x:p.x+Math.cos(a)*.23,y:1.75,z:p.z+Math.sin(a)*.23,ry:a,rz:-.72});
  }
}
if(branchPositions.length)instanced(branchGeo,trunkMat,branchPositions.length,branchPositions,p=>[1,1,1]);

// Collision radii for all trees.
for(const c of treeCollisions)obs.push(c);

// Bushes: several overlapping lobes create a leafy custom silhouette.
const bushGeo=new T.IcosahedronGeometry(.58,1);
const bushMats=[0x397a3d,0x4b8b43,0x5b9849].map(c=>mat(c));
const berryGeo=new T.SphereGeometry(.065,7,6), berryMat=mat(0xb83245,.65);
const bushN=cap(34);
for(let i=0;i<bushN;i++){
  const a=rnd()*Math.PI*2,r=11+rnd()*56,x=Math.cos(a)*r,z=Math.sin(a)*r-7;
  if(Math.hypot(x,z+12)<14 || Math.hypot(x,z)<8)continue;
  const s=.55+rnd()*.5;
  for(let k=0;k<4;k++){
    const ang=k*Math.PI/2;
    addMesh(bushGeo,bushMats[k%3],x+Math.cos(ang)*s*.38,s*.55+(k%2)*.08,z+Math.sin(ang)*s*.38,s,s*.85,s,rnd()*6.28);
  }
  for(let k=0;k<3;k++){
    const bx=x+(rnd()-.5)*s,bz=z+(rnd()-.5)*s;
    addMesh(berryGeo,berryMat,bx,s*.9+rnd()*.18,bz,.9,.9,.9,0,false);
  }
  obs.push([x,z,s*.85]);
}

// Flower patches: clustered colors are more readable than isolated tiny flowers.
const stemGeo=new T.CylinderGeometry(.012,.018,.24,5);
const petalGeo=new T.SphereGeometry(.075,7,5);
const centerGeo=new T.SphereGeometry(.04,7,5);
const stemMat=mat(0x39783a), centerMat=mat(0xf1c64b);
const petalMats=[0xfff4df,0xffd34e,0xe58ac1,0x9c83dc,0xf18b62].map(c=>mat(c,.88));
const flowerPatches=cap(30);
for(let patch=0;patch<flowerPatches;patch++){
  const a=rnd()*Math.PI*2,r=5+rnd()*58,cx=Math.cos(a)*r,cz=Math.sin(a)*r-7;
  if(Math.hypot(cx,cz+12)<11 || Math.hypot(cx,cz)<4)continue;
  const color=petalMats[Math.floor(rnd()*petalMats.length)];
  const count=3+Math.floor(rnd()*4);
  for(let j=0;j<count;j++){
    const x=cx+(rnd()-.5)*1.1,z=cz+(rnd()-.5)*1.1,h=.18+rnd()*.2;
    addMesh(stemGeo,stemMat,x,h*.5,z,.8,.8,.8,rnd()*6.28,false);
    const head=new T.Group();head.position.set(x,h+.1,z);head.rotation.y=rnd()*6.28;sc.add(head);
    for(let k=0;k<5;k++){
      const an=k*Math.PI*2/5, petal=new T.Mesh(petalGeo,color);
      petal.position.set(Math.cos(an)*.08,0,Math.sin(an)*.08);
      petal.scale.set(1,.65,1);head.add(petal);
    }
    head.add(new T.Mesh(centerGeo,centerMat));
  }
}

// Moss rocks: irregular low-poly stones with a flattened green moss cap.
const rockGeo=new T.DodecahedronGeometry(1,1), rockMat=mat(0x858b80);
const mossGeo=new T.SphereGeometry(.46,8,5), mossMat=mat(0x527b43);
const rockN=cap(32);
for(let i=0;i<rockN;i++){
  const a=rnd()*Math.PI*2,r=9+rnd()*58,x=Math.cos(a)*r,z=Math.sin(a)*r-7;
  if(Math.hypot(x,z+12)<13 || Math.hypot(x,z)<7)continue;
  const s=.35+rnd()*.7;
  addMesh(rockGeo,rockMat,x,s*.42,z,s*1.3,s*.75,s,rnd()*6.28);
  addMesh(mossGeo,mossMat,x-s*.18,s*.85,z-s*.12,s*.8,.16,s*.58,rnd()*6.28,false);
  obs.push([x,z,s*.72]);
}

// Distant tree belt uses simple silhouettes and no shadows.
const farN=cap(58), farTrunkGeo=new T.CylinderGeometry(.08,.13,2,5);
farTrunkGeo.translate(0,1,0);
const farCrownGeo=new T.ConeGeometry(.75,2.1,6);farCrownGeo.translate(0,2.05,0);
const farPositions=[];
for(let i=0;i<farN;i++){
  const a=rnd()*Math.PI*2,r=70+rnd()*42;
  farPositions.push({x:Math.cos(a)*r,y:0,z:Math.sin(a)*r-7,ry:rnd()*6.28});
}
const farTrunks=new T.InstancedMesh(farTrunkGeo,trunkMat,farN);
const farCrowns=new T.InstancedMesh(farCrownGeo,pineMats[1],farN);
for(let i=0;i<farN;i++){
  const p=farPositions[i],s=.45+rnd()*.45;
  dummy.position.set(p.x,0,p.z);dummy.rotation.y=p.ry;dummy.scale.set(s,s,s);dummy.updateMatrix();
  farTrunks.setMatrixAt(i,dummy.matrix);farCrowns.setMatrixAt(i,dummy.matrix);
}
farTrunks.castShadow=false;farCrowns.castShadow=false;sc.add(farTrunks,farCrowns);
