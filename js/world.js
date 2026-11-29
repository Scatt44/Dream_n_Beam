// BUILD CRUISER — WORLD BASE V6
// Public interfaces retained for the original game: gr, yard, path, obs.
// The detailed custom nature assets are loaded by js/nature.js.
'use strict';

const obs = [];

function worldRandFactory(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
const _worldRand = worldRandFactory(6042026);

function makeGroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#66804d';
  ctx.fillRect(0, 0, 512, 512);

  // Fine mottled soil/grass color variation, baked locally (no network assets).
  for (let i = 0; i < 24000; i++) {
    const g = 75 + _worldRand() * 58;
    const alpha = 0.07 + _worldRand() * 0.15;
    ctx.fillStyle = `rgba(${Math.floor(42 + _worldRand() * 24)},${Math.floor(g)},${Math.floor(31 + _worldRand() * 20)},${alpha})`;
    const r = 0.5 + _worldRand() * 2.2;
    ctx.beginPath();
    ctx.arc(_worldRand() * 512, _worldRand() * 512, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 1450; i++) {
    const x = _worldRand() * 512;
    const y = _worldRand() * 512;
    const len = 2 + _worldRand() * 9;
    ctx.strokeStyle = `rgba(34, ${85 + Math.floor(_worldRand() * 45)}, 27, ${0.08 + _worldRand() * 0.12})`;
    ctx.lineWidth = 0.6 + _worldRand() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (_worldRand() - 0.5) * len, y - len);
    ctx.stroke();
  }
  // Tiny leaf-litter and soil flecks add a second scale of ground detail.
  for (let i = 0; i < 720; i++) {
    const x = _worldRand() * 512, y = _worldRand() * 512;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(_worldRand() * Math.PI);
    ctx.fillStyle = ['rgba(112,91,54,.20)','rgba(151,133,82,.16)','rgba(54,91,43,.18)'][i % 3];
    ctx.beginPath();
    ctx.ellipse(0, 0, 1.2 + _worldRand() * 2.2, .45 + _worldRand() * .8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const texture = new T.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(20, 20);
  texture.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy());
  if ('encoding' in texture) texture.encoding = T.sRGBEncoding;
  return texture;
}

function worldMat(color, roughness = 1) {
  return new T.MeshStandardMaterial({ color, roughness, metalness: 0 });
}

// Ground remains perfectly level so the original character, car and building
// placement/collision logic continue to work without changing their files.
const groundMaterial = new T.MeshStandardMaterial({
  map: makeGroundTexture(),
  color: 0xffffff,
  roughness: 1,
  metalness: 0
});
// Visa teritorija iš pradžių kalvota. Buldozeris palaipsniui išlygina tinklelį.
const TERRAIN_SIZE=300,TERRAIN_SEG=300,TERRAIN_STEP=TERRAIN_SIZE/TERRAIN_SEG;
const terrainGeo=new T.PlaneGeometry(TERRAIN_SIZE,TERRAIN_SIZE,TERRAIN_SEG,TERRAIN_SEG);
const flattened=new Uint8Array((TERRAIN_SEG+1)*(TERRAIN_SEG+1));
function terrainRaw(x,z){return .72*Math.sin(x*.105+z*.043)+.48*Math.sin(z*.13-x*.06)+.24*Math.sin(x*.31+z*.22)+.12*Math.cos(z*.48-x*.37)}
function terrainIndex(ix,iz){return iz*(TERRAIN_SEG+1)+ix}
function groundHeight(x,z){const ix=cl(Math.round(x/TERRAIN_STEP+TERRAIN_SEG/2),0,TERRAIN_SEG),iz=cl(Math.round(z/TERRAIN_STEP+TERRAIN_SEG/2),0,TERRAIN_SEG);return flattened[terrainIndex(ix,iz)]?0:terrainRaw(x,z)}
const pos=terrainGeo.attributes.position;
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=-pos.getY(i);pos.setZ(i,terrainRaw(x,z))}
// Plokštumos viršūnių aukštis laikomas lokaliame Z prieš pasukant geometriją.
terrainGeo.computeVertexNormals();
const gr = new T.Mesh(terrainGeo, groundMaterial);
gr.name = 'world-ground'; gr.rotation.x = -Math.PI / 2; gr.position.y = -0.025; gr.receiveShadow = true; sc.add(gr);
function flattenUnderDozer(){
 const c=Math.cos(dozerHeading),s=Math.sin(dozerHeading),cx=dozer.position.x,cz=dozer.position.z;
 const minX=cl(Math.floor((cx-4.5)/TERRAIN_STEP+TERRAIN_SEG/2),0,TERRAIN_SEG),maxX=cl(Math.ceil((cx+4.5)/TERRAIN_STEP+TERRAIN_SEG/2),0,TERRAIN_SEG);
 const minZ=cl(Math.floor((cz-4.5)/TERRAIN_STEP+TERRAIN_SEG/2),0,TERRAIN_SEG),maxZ=cl(Math.ceil((cz+4.5)/TERRAIN_STEP+TERRAIN_SEG/2),0,TERRAIN_SEG);let changed=false;
 for(let iz=minZ;iz<=maxZ;iz++)for(let ix=minX;ix<=maxX;ix++){const x=ix*TERRAIN_STEP-TERRAIN_SIZE/2,z=iz*TERRAIN_STEP-TERRAIN_SIZE/2,dx=x-cx,dz=z-cz,forward=dx*s+dz*c,side=dx*c-dz*s;
  if(forward>-3.2&&forward<2.4&&Math.abs(side)<1.85){const id=terrainIndex(ix,iz);if(!flattened[id]){flattened[id]=1;pos.setZ(id,0);changed=true}}}
 if(changed){terrainGeo.computeVertexNormals();terrainGeo.attributes.position.needsUpdate=true}
}
// Keep the original plot footprint and center used by house.js.
const yard = new T.Mesh(new T.PlaneGeometry(14, 12), worldMat(0x96866f));
yard.name = 'building-yard';
yard.rotation.x = -Math.PI / 2;
yard.position.set(0, 0.006, -12);
yard.receiveShadow = true;
yard.visible = false; // Nenaudojame atskiro stačiakampio lauko po namu.
sc.add(yard);

// Keep a path aligned to the existing player/building world coordinates.
const path = new T.Mesh(new T.PlaneGeometry(3.2, 18), worldMat(0xa99b82));
path.name = 'building-path';
path.rotation.x = -Math.PI / 2;
path.position.set(0, 0.009, -1);
path.visible = false; // V12: paslepiamas ilgas šviesus stačiakampis ant žemės.
path.receiveShadow = true;
sc.add(path);

function isBuildAreaFlat(cx,cz){for(let z=cz-6;z<=cz+6;z+=.8)for(let x=cx-7;x<=cx+7;x+=.8){const ix=cl(Math.round(x/TERRAIN_STEP+TERRAIN_SEG/2),0,TERRAIN_SEG),iz=cl(Math.round(z/TERRAIN_STEP+TERRAIN_SEG/2),0,TERRAIN_SEG);if(!flattened[terrainIndex(ix,iz)])return false}return true}
