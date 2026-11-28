// BUILD_CRUISER V5 — BALANCED CUSTOM NATURE
// Built against the current project globals in core.js:
// T, sc, R, mobile. Preserves gr, yard, path and obs interfaces
// used by shadows.js, main.js and vehicle.js. Three.js r128.

const obs = [];
let _v5seed = 20261128;
const _v5rand = () => ((_v5seed = (_v5seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const _v5mobile = !!mobile;
const _v5dummy = new T.Object3D();
const _v5mat = (color, roughness=1) => new T.MeshStandardMaterial({color, roughness, metalness:0});

function _v5paintGround() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#829d63';
  ctx.fillRect(0,0,512,512);
  // Fine color variation and scattered soil/grass flecks.
  for (let i=0; i<16000; i++) {
    const v = 75 + _v5rand()*72;
    ctx.fillStyle = `rgba(${Math.floor(31+v*.32)},${Math.floor(v)},${Math.floor(24+_v5rand()*25)},${.06+_v5rand()*.14})`;
    const r = .5 + _v5rand()*2.1;
    ctx.beginPath();
    ctx.arc(_v5rand()*512,_v5rand()*512,r,0,Math.PI*2);
    ctx.fill();
  }
  for (let i=0; i<170; i++) {
    ctx.strokeStyle = 'rgba(45,75,34,.10)';
    ctx.lineWidth = .7 + _v5rand()*1.3;
    ctx.beginPath();
    const x = _v5rand()*512, y = _v5rand()*512;
    ctx.moveTo(x,y);
    ctx.lineTo(x+_v5rand()*24-12,y+_v5rand()*24-12);
    ctx.stroke();
  }
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(10,10);
  tex.anisotropy = Math.min(4,R.capabilities.getMaxAnisotropy());
  return tex;
}

// Keep the expected global ground mesh name "gr" for shadows.js.
const groundMat = new T.MeshStandardMaterial({map:_v5paintGround(), color:0xffffff, roughness:1});
const gr = new T.Mesh(new T.PlaneGeometry(300,300),groundMat);
gr.rotation.x = -Math.PI/2;
gr.receiveShadow = true;
sc.add(gr);

// Keep the original yard/path sizes and coordinates for the building layout.
const yard = new T.Mesh(new T.PlaneGeometry(14,12),_v5mat(0xb6a17d));
yard.rotation.x = -Math.PI/2;
yard.position.set(0,.012,-12);
yard.receiveShadow = true;
sc.add(yard);

const path = new T.Mesh(new T.PlaneGeometry(3.2,18),_v5mat(0xc8b99b));
path.rotation.x = -Math.PI/2;
path.position.set(0,.018,-1);
path.receiveShadow = true;
sc.add(path);

// Shared geometries are translated once so their local base is y=0.
// Instance transforms then place the object at ground level exactly once.
const _v5trunkGeo = new T.CylinderGeometry(.15,.24,2.8,8);
_v5trunkGeo.translate(0,1.4,0);
const _v5birchGeo = new T.CylinderGeometry(.13,.19,3.1,8);
_v5birchGeo.translate(0,1.55,0);

const _v5pine1 = new T.ConeGeometry(1.25,1.95,8);
_v5pine1.translate(0,2.05,0);
const _v5pine2 = new T.ConeGeometry(1.02,1.75,8);
_v5pine2.translate(0,2.95,0);
const _v5pine3 = new T.ConeGeometry(.76,1.55,8);
_v5pine3.translate(0,3.75,0);

const _v5crownGeo = new T.IcosahedronGeometry(1,1);
const _v5branchGeo = new T.CylinderGeometry(.045,.075,1,6);
const _v5trunkMat = _v5mat(0x765034);
const _v5birchMat = _v5mat(0xe5dfce);
const _v5pineMats = [0x286d3d,0x347e45,0x438d4e].map(c=>_v5mat(c));
const _v5leafMats = [0x397b3d,0x4b8c43,0x5b994a,0x6a9f50].map(c=>_v5mat(c));

const _v5treeN = _v5mobile ? 25 : 42;
const _v5trunks = new T.InstancedMesh(_v5trunkGeo,_v5trunkMat,_v5treeN);
const _v5birches = new T.InstancedMesh(_v5birchGeo,_v5birchMat,_v5treeN);
const _v5p1 = new T.InstancedMesh(_v5pine1,_v5pineMats[0],_v5treeN);
const _v5p2 = new T.InstancedMesh(_v5pine2,_v5pineMats[1],_v5treeN);
const _v5p3 = new T.InstancedMesh(_v5pine3,_v5pineMats[2],_v5treeN);
const _v5broad = new T.InstancedMesh(_v5crownGeo,_v5leafMats[0],_v5treeN*6);
const _v5branches = new T.InstancedMesh(_v5branchGeo,_v5trunkMat,_v5treeN*3);
let _v5treeIndex = 0, _v5broadIndex = 0, _v5branchIndex = 0;
const _v5treeData = [];

function _v5matrix(x,y,z,s,ry=0,rz=0,sx=s,sy=s,sz=s) {
  _v5dummy.position.set(x,y,z);
  _v5dummy.rotation.set(0,ry,rz);
  _v5dummy.scale.set(sx,sy,sz);
  _v5dummy.updateMatrix();
  return _v5dummy.matrix;
}
function _v5addBroadCrown(x,z,s,rot,phaseColor) {
  const clusters = [
    [-.62,2.92,0,.82,.76,.82],
    [-.22,3.35,.38,.88,.82,.86],
    [.48,3.05,-.28,.92,.82,.9],
    [.66,3.42,.32,.78,.76,.82],
    [-.42,3.92,-.30,.82,.78,.84],
    [.12,4.00,.06,.96,.84,.92]
  ];
  const color = new T.Color([0x397b3d,0x4b8c43,0x5b994a,0x6a9f50][phaseColor%4]);
  for (const p of clusters) {
    const lx = p[0]*s, lz = p[2]*s;
    const wx = x + lx*Math.cos(rot) + lz*Math.sin(rot);
    const wz = z - lx*Math.sin(rot) + lz*Math.cos(rot);
    const m = _v5matrix(wx,p[1]*s,wz,s,rot,0,p[3],p[4],p[5]);
    _v5broad.setMatrixAt(_v5broadIndex,m);
    _v5broad.setColorAt(_v5broadIndex,color);
    _v5broadIndex++;
  }
}
function _v5addBranches(x,z,s,rot) {
  for (let k=0;k<3;k++) {
    const a = rot + k*Math.PI*2/3;
    const wx = x + Math.cos(a)*.30*s;
    const wz = z + Math.sin(a)*.30*s;
    const m = _v5matrix(wx,2.28*s,wz,s,a,0,.75,.75,.75);
    _v5branches.setMatrixAt(_v5branchIndex++,m);
  }
}

// Tree distribution deliberately avoids the house/yard, starting position and car.
for (let tries=0; tries<_v5treeN*12 && _v5treeIndex<_v5treeN; tries++) {
  const a = _v5rand()*Math.PI*2;
  const r = 15 + _v5rand()*48;
  const x = Math.cos(a)*r;
  const z = Math.sin(a)*r - 7;
  if (Math.hypot(x,z+12)<15 || Math.hypot(x,z)<11 || Math.hypot(x-6,z-4)<6) continue;

  const typeRoll = _v5rand();
  const type = typeRoll < .48 ? 0 : typeRoll < .84 ? 1 : 2;
  const s = .82 + _v5rand()*.48;
  const rot = _v5rand()*Math.PI*2;
  const matrix = _v5matrix(x,0,z,s,rot);
  // Hide unused slots in every instanced batch; otherwise untouched slots
  // render default meshes at the world origin.
  const hidden = _v5matrix(0,0,0,0);
  _v5trunks.setMatrixAt(_v5treeIndex,hidden);
  _v5birches.setMatrixAt(_v5treeIndex,hidden);
  _v5p1.setMatrixAt(_v5treeIndex,hidden);
  _v5p2.setMatrixAt(_v5treeIndex,hidden);
  _v5p3.setMatrixAt(_v5treeIndex,hidden);

  if (type===0) {
    _v5trunks.setMatrixAt(_v5treeIndex,matrix);
    _v5p1.setMatrixAt(_v5treeIndex,matrix);
    _v5p2.setMatrixAt(_v5treeIndex,matrix);
    _v5p3.setMatrixAt(_v5treeIndex,matrix);
    const ci = Math.floor(_v5rand()*3);
    _v5p1.setColorAt(_v5treeIndex,new T.Color([0x286d3d,0x347e45,0x438d4e][ci]));
    _v5p2.setColorAt(_v5treeIndex,new T.Color([0x286d3d,0x347e45,0x438d4e][ci]));
    _v5p3.setColorAt(_v5treeIndex,new T.Color([0x286d3d,0x347e45,0x438d4e][ci]));
  } else {
    if (type===2) _v5birches.setMatrixAt(_v5treeIndex,matrix);
    else _v5trunks.setMatrixAt(_v5treeIndex,matrix);
    _v5addBroadCrown(x,z,s,rot,Math.floor(_v5rand()*4));
    _v5addBranches(x,z,s,rot);
  }
  _v5treeData.push({x,z,s,type,rot,phase:_v5rand()*6.28});
  obs.push([x,z,type===0?s:1.15*s]);
  _v5treeIndex++;
}

for (const mesh of [_v5trunks,_v5birches,_v5p1,_v5p2,_v5p3]) {
  mesh.count = _v5treeIndex;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  sc.add(mesh);
}
_v5broad.count = _v5broadIndex;
_v5broad.castShadow = true;
_v5broad.receiveShadow = true;
sc.add(_v5broad);
_v5branches.count = _v5branchIndex;
_v5branches.castShadow = true;
sc.add(_v5branches);

// A denser but smaller tree belt gives the horizon a forest silhouette.
const _v5farN = _v5mobile ? 38 : 58;
const _v5farTrunks = new T.InstancedMesh(_v5trunkGeo,_v5trunkMat,_v5farN);
const _v5farP1 = new T.InstancedMesh(_v5pine1,_v5pineMats[0],_v5farN);
const _v5farP2 = new T.InstancedMesh(_v5pine2,_v5pineMats[1],_v5farN);
const _v5farP3 = new T.InstancedMesh(_v5pine3,_v5pineMats[2],_v5farN);
const _v5farBroad = new T.InstancedMesh(_v5crownGeo,_v5leafMats[1],_v5farN*4);
let _v5farBroadI=0;
for (let i=0;i<_v5farN;i++) {
  const a=i/_v5farN*Math.PI*2+(_v5rand()-.5)*.09;
  const r=68+_v5rand()*24,x=Math.cos(a)*r,z=Math.sin(a)*r-7,s=.34+_v5rand()*.25;
  const rot=_v5rand()*6.28,m=_v5matrix(x,0,z,s,rot);
  const hiddenFar = _v5matrix(0,0,0,0);
  _v5farTrunks.setMatrixAt(i,m);
  _v5farP1.setMatrixAt(i,hiddenFar);
  _v5farP2.setMatrixAt(i,hiddenFar);
  _v5farP3.setMatrixAt(i,hiddenFar);
  if(i%3===0){
    _v5farP1.setMatrixAt(i,m);_v5farP2.setMatrixAt(i,m);_v5farP3.setMatrixAt(i,m);
  } else {
    const clusters=[[-.5,3,0,.9,.8,.9],[.35,3.1,.1,.95,.85,.95],[-.2,3.8,.2,.9,.8,.9],[.45,3.7,-.2,.85,.8,.85]];
    for(const p of clusters){
      const wx=x+p[0]*s*Math.cos(rot)+p[2]*s*Math.sin(rot);
      const wz=z-p[0]*s*Math.sin(rot)+p[2]*s*Math.cos(rot);
      _v5farBroad.setMatrixAt(_v5farBroadI,_v5matrix(wx,p[1]*s,wz,s,rot,0,p[3],p[4],p[5]));
      _v5farBroad.setColorAt(_v5farBroadI,new T.Color([0x397b3d,0x4b8c43,0x5b994a][i%3]));
      _v5farBroadI++;
    }
  }
}
_v5farBroad.count=_v5farBroadI;
for(const m of [_v5farTrunks,_v5farP1,_v5farP2,_v5farP3,_v5farBroad]) {
  m.castShadow=false;m.receiveShadow=false;sc.add(m);
}

// Richer grass: three broad blades per clump, instanced for mobile performance.
const _v5grassGeo = new T.BufferGeometry();
_v5grassGeo.setAttribute('position',new T.Float32BufferAttribute([
  -.12,0,0,.12,0,0,.045,.42,0,.008,.68,0,
  0,0,-.12,0,0,.12,0,.40,.045,0,.64,.008,
  -.09,0,-.08,.09,0,.08,-.035,.34,.035,-.008,.56,.008
],3));
_v5grassGeo.setIndex([0,1,2,2,1,3,4,5,6,6,5,7,8,9,10,10,9,11]);
_v5grassGeo.computeVertexNormals();
const _v5grassMat = _v5mat(0x66964d);
_v5grassMat.side = T.DoubleSide;
const _v5grassN = _v5mobile ? 760 : 1350;
const _v5grass = new T.InstancedMesh(_v5grassGeo,_v5grassMat,_v5grassN);
const _v5grassData = [];
let _v5grassI=0;
for(let tries=0;tries<_v5grassN*4 && _v5grassI<_v5grassN;tries++){
  const x=(_v5rand()-.5)*132,z=(_v5rand()-.5)*132-7;
  if(Math.abs(x)<2.1 && z>-11 && z<9)continue;
  if(Math.abs(x)<7.5 && z>-18 && z<-6)continue;
  const s=.65+_v5rand()*.85,rot=_v5rand()*6.28,phase=_v5rand()*6.28,amp=.018+_v5rand()*.035;
  _v5grassData.push({x,z,s,rot,phase,amp});
  _v5grass.setMatrixAt(_v5grassI,_v5matrix(x,.014,z,s,rot));
  _v5grassI++;
}
_v5grass.count=_v5grassI;
_v5grass.receiveShadow=true;
sc.add(_v5grass);
// Gentle wind animation. Update only this one instanced batch once per frame.
_v5grass.onBeforeRender=()=>{
  const t=performance.now()*.001;
  for(let i=0;i<_v5grassData.length;i++){
    const b=_v5grassData[i];
    _v5dummy.position.set(b.x,.014,b.z);
    _v5dummy.rotation.set(0,b.rot,Math.sin(t*1.25+b.phase)*b.amp);
    _v5dummy.scale.set(b.s,b.s,b.s);
    _v5dummy.updateMatrix();
    _v5grass.setMatrixAt(i,_v5dummy.matrix);
  }
  _v5grass.instanceMatrix.needsUpdate=true;
};

// Berry bushes: multiple overlapping lobes and visible berries.
const _v5bushGeo = new T.IcosahedronGeometry(.58,1);
const _v5bushMats = [0x3d793c,0x4d8b43,0x5e9849].map(c=>_v5mat(c));
const _v5berryGeo = new T.SphereGeometry(.065,7,6);
const _v5berryMat = _v5mat(0xb52e43,.75);
const _v5bushN = _v5mobile ? 13 : 22;
for(let i=0;i<_v5bushN;i++){
  const a=_v5rand()*Math.PI*2,r=11+_v5rand()*47,x=Math.cos(a)*r,z=Math.sin(a)*r-7,s=.55+_v5rand()*.42;
  if(Math.hypot(x,z+12)<13||Math.hypot(x,z)<9)continue;
  for(let k=0;k<4;k++){
    const an=k*Math.PI/2;
    const b=new T.Mesh(_v5bushGeo,_v5bushMats[k%3]);
    b.position.set(x+Math.cos(an)*s*.30,s*.53+(k%2)*.06,z+Math.sin(an)*s*.30);
    b.scale.set(s,s*.86,s);b.rotation.y=_v5rand()*6.28;b.castShadow=true;sc.add(b);
  }
  for(let k=0;k<4;k++){
    const berry=new T.Mesh(_v5berryGeo,_v5berryMat);
    berry.position.set(x+(_v5rand()-.5)*s,s*.96+_v5rand()*.12,z+(_v5rand()-.5)*s);
    berry.castShadow=false;sc.add(berry);
  }
  obs.push([x,z,s*.8]);
}

// Flower patches: several blooms together rather than isolated single flowers.
const _v5stemGeo=new T.CylinderGeometry(.012,.018,.28,5);
const _v5petalGeo=new T.SphereGeometry(.075,7,5);
const _v5centerGeo=new T.SphereGeometry(.04,7,5);
const _v5stemMat=_v5mat(0x39783a);
const _v5centerMat=_v5mat(0xf2c64b);
const _v5petalMats=[0xfff0dc,0xffd34e,0xe58ac1,0x9c83dc,0xf18b62].map(c=>_v5mat(c,.9));
const _v5patchN=_v5mobile?17:28;
for(let i=0;i<_v5patchN;i++){
  const a=_v5rand()*Math.PI*2,r=5+_v5rand()*47,cx=Math.cos(a)*r,cz=Math.sin(a)*r-7;
  if(Math.hypot(cx,cz+12)<11||Math.hypot(cx,cz)<5)continue;
  const petalMat=_v5petalMats[Math.floor(_v5rand()*_v5petalMats.length)];
  const count=3+Math.floor(_v5rand()*3);
  for(let j=0;j<count;j++){
    const x=cx+(_v5rand()-.5)*.9,z=cz+(_v5rand()-.5)*.9,h=.20+_v5rand()*.17;
    const stem=new T.Mesh(_v5stemGeo,_v5stemMat);stem.position.set(x,h*.5,z);sc.add(stem);
    const head=new T.Group();head.position.set(x,h+.10,z);head.rotation.y=_v5rand()*6.28;sc.add(head);
    for(let k=0;k<5;k++){
      const an=k*Math.PI*2/5,p=new T.Mesh(_v5petalGeo,petalMat);
      p.position.set(Math.cos(an)*.08,0,Math.sin(an)*.08);p.scale.y=.7;head.add(p);
    }
    head.add(new T.Mesh(_v5centerGeo,_v5centerMat));
  }
}

// Mossy stones with uneven low-poly shape and a green moss cap.
const _v5rockGeo=new T.DodecahedronGeometry(1,1);
const _v5rockMat=_v5mat(0x858b80);
const _v5mossGeo=new T.SphereGeometry(.42,8,5);
const _v5mossMat=_v5mat(0x527b43);
const _v5rockN=_v5mobile?13:22;
for(let i=0;i<_v5rockN;i++){
  const a=_v5rand()*Math.PI*2,r=9+_v5rand()*47,x=Math.cos(a)*r,z=Math.sin(a)*r-7,s=.38+_v5rand()*.62;
  if(Math.hypot(x,z+12)<12||Math.hypot(x,z)<7)continue;
  const rock=new T.Mesh(_v5rockGeo,_v5rockMat);
  rock.position.set(x,s*.42,z);rock.scale.set(s*1.3,s*.75,s);
  rock.rotation.set((_v5rand()-.5)*.3,_v5rand()*6.28,(_v5rand()-.5)*.25);
  rock.castShadow=true;rock.receiveShadow=true;sc.add(rock);
  const moss=new T.Mesh(_v5mossGeo,_v5mossMat);
  moss.position.set(x-s*.16,s*.80,z-s*.1);moss.scale.set(s*.78,.16,s*.58);
  moss.rotation.y=_v5rand()*6.28;sc.add(moss);
  obs.push([x,z,s*.65]);
}
