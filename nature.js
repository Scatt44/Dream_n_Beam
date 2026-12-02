// BUILD CRUISER — CUSTOM NATURE ASSET SYSTEM V6
// Low-poly objektai kuriami kode (nereikia GLB failų). Priklauso nuo globalių T, sc, mobile, obs, lin.
'use strict';

const NATURE_ASSETS = {
  pine:       { file: 'assets/models/nature/pine.glb',       max: mobile ? 60 : 80, shadow: true },
  oak:        { file: 'assets/models/nature/oak.glb',        max: mobile ? 42 : 54, shadow: true },
  birch:      { file: 'assets/models/nature/birch.glb',      max: mobile ? 32 : 42, shadow: true },
  grass:      { file: 'assets/models/nature/grass-clump.glb',max: mobile ? 300 : 470, shadow: false },
  flowers:    { file: 'assets/models/nature/flowers.glb',    max: mobile ? 54 : 78, shadow: false },
  berries:    { file: 'assets/models/nature/berry-bush.glb', max: mobile ? 24 : 34, shadow: true },
  rock:       { file: 'assets/models/nature/mossy-rock.glb', max: mobile ? 24 : 34, shadow: true },
  mushroom:   { file: 'assets/models/nature/mushroom.glb',  max: mobile ? 28 : 40, shadow: false },
  stump:      { file: 'assets/models/nature/stump.glb',     max: mobile ? 10 : 14, shadow: true }
};

let _natureReady = false;
let _natureFrame = 0;
let _natureClock = 0;
const _natureRand = (() => {
  let seed = 0x71c3a59d;
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
})();
const _natureDummy = new T.Object3D();
const _nature = {};

function _natureLoad(url) {
  return new Promise((resolve, reject) => {
    if (!T.GLTFLoader) return reject(new Error('GLTFLoader nerastas'));
    new T.GLTFLoader().load(url, gltf => resolve(gltf.scene), undefined, reject);
  });
}

function _natureMakeBatches(name, root, config) {
  root.updateMatrixWorld(true);
  const parts = [];
  root.traverse(node => {
    if (!node.isMesh || !node.geometry) return;
    const geometry = node.geometry.clone();
    geometry.applyMatrix4(node.matrixWorld);
    geometry.computeBoundingSphere();
    const sourceMaterial = Array.isArray(node.material) ? node.material[0] : node.material;
    const material = sourceMaterial ? sourceMaterial.clone() : new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    material.roughness = 0.92;
    material.metalness = 0;
    const partName = String(node.name || '').toLowerCase();
    // Thin custom leaves and needles are sheets: render both faces on mobile too.
    if (name === 'grass' || name === 'flowers' ||
        partName.includes('leaf') || partName.includes('foliage') ||
        partName.includes('needle') || partName.includes('bark_marks')) {
      material.side = T.DoubleSide;
    }

    const batch = new T.InstancedMesh(geometry, material, config.max);
    batch.name = 'nature-' + name + '-' + (node.name || parts.length);
    batch.count = 0;
    batch.castShadow = !!config.shadow;
    batch.receiveShadow = !!config.shadow;
    batch.frustumCulled = false;
    sc.add(batch);
    parts.push({
      name: String(node.name || '').toLowerCase(),
      mesh: batch,
      geometry,
      material
    });
  });
  if (!parts.length) throw new Error('Modelyje nėra 3D geometrijos: ' + name);
  _nature[name] = { parts, placements: [], max: config.max };
}

function _natureMatrix(x, y, z, yaw, scale, sway = 0) {
  _natureDummy.position.set(x, y, z);
  _natureDummy.rotation.set(0, yaw, sway);
  _natureDummy.scale.setScalar(scale);
  _natureDummy.updateMatrix();
  return _natureDummy.matrix;
}

function _natureAdd(name, x, z, scale = 1, yaw = 0, collisionRadius = 0) {
  const asset = _nature[name];
  if (!asset || asset.placements.length >= asset.max) return false;
  const index = asset.placements.length;
  const item = { x, y: typeof terrainHeight==='function'?terrainHeight(x,z):0, z, scale, yaw, phase: _natureRand() * Math.PI * 2 };
  asset.placements.push(item);
  const matrix = _natureMatrix(x, item.y, z, yaw, scale);
  for (const part of asset.parts) part.mesh.setMatrixAt(index, matrix);
  for (const part of asset.parts) {
    part.mesh.count = asset.placements.length;
    part.mesh.instanceMatrix.needsUpdate = true;
  }
  if (collisionRadius > 0) obs.push([x, z, collisionRadius]);
  return true;
}

function _natureClearArea(x, z) {
  // Preserve the house footprint, path, spawn point and the initial vehicle area.
  if (Math.hypot(x, z + 12) < 11.5) return false;
  if (Math.abs(x) < 2.35 && z > -13 && z < 10) return false;
  if (Math.hypot(x, z - 2) < 5.8) return false;
  if (Math.hypot(x - 6, z - 4) < 7.2) return false;
  return true;
}

function _natureGaussian() {
  const u = Math.max(0.000001, _natureRand());
  const v = _natureRand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function _natureScatter(name, count, minX, maxX, minZ, maxZ, scaleMin, scaleMax, collision = 0) {
  let placed = 0, anchorX = 0, anchorZ = 0, clusterLeft = 0;
  for (let tries = 0; tries < count * 24 && placed < count; tries++) {
    // Six-to-ten specimens share a loose center, creating natural groves
    // rather than an evenly sprinkled field. A minority remain isolated.
    if (clusterLeft <= 0) {
      if (_natureRand() < 0.18) {
        anchorX = minX + _natureRand() * (maxX - minX);
        anchorZ = minZ + _natureRand() * (maxZ - minZ);
        clusterLeft = 1;
      } else {
        anchorX = minX + _natureRand() * (maxX - minX);
        anchorZ = minZ + _natureRand() * (maxZ - minZ);
        clusterLeft = 5 + Math.floor(_natureRand() * 6);
      }
    }
    clusterLeft--;
    const x = Math.max(minX, Math.min(maxX, anchorX + _natureGaussian() * 5.8));
    const z = Math.max(minZ, Math.min(maxZ, anchorZ + _natureGaussian() * 5.8));
    if (!_natureClearArea(x, z)) continue;
    const s = scaleMin + _natureRand() * (scaleMax - scaleMin);
    if (_natureAdd(name, x, z, s, _natureRand() * Math.PI * 2, collision * s)) placed++;
  }
}

function _natureBuildWorld() {
  const nearTrees = mobile ? 54 : 76;
  const midTrees = mobile ? 30 : 42;
  const farTrees = mobile ? 58 : 84;

  // Close and middle forest: irregular distribution, with clear construction space.
  _natureScatter('pine', Math.round(nearTrees * 0.46), -62, 62, -62, 54, 0.82, 1.22, 0.72);
  _natureScatter('oak',  Math.round(nearTrees * 0.31), -60, 60, -60, 54, 0.82, 1.18, 0.78);
  _natureScatter('birch',Math.round(nearTrees * 0.23), -60, 60, -60, 54, 0.82, 1.16, 0.65);

  // Distant forest belt gives the horizon depth without heavy shadow cost.
  const farSpecs = [
    ['pine', Math.round(farTrees * 0.48)],
    ['oak', Math.round(farTrees * 0.30)],
    ['birch', Math.round(farTrees * 0.22)]
  ];
  for (const [name, count] of farSpecs) {
    let placed = 0;
    for (let tries = 0; tries < count * 8 && placed < count; tries++) {
      const a = _natureRand() * Math.PI * 2;
      const r = 67 + _natureRand() * 24;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 5;
      if (_natureAdd(name, x, z, 0.38 + _natureRand() * 0.22, _natureRand() * 6.28, 0)) placed++;
    }
  }

  // Ground cover is scattered in clusters; avoid the build plot and path.
  _natureScatter('grass', mobile ? 250 : 390, -64, 64, -65, 58, 0.68, 1.30, 0);
  _natureScatter('flowers', mobile ? 46 : 68, -58, 58, -58, 52, 0.72, 1.12, 0);
  _natureScatter('berries', mobile ? 18 : 26, -58, 58, -58, 52, 0.72, 1.12, 0.48);
  _natureScatter('rock', mobile ? 18 : 26, -60, 60, -60, 54, 0.52, 1.16, 0.40);
  _natureScatter('mushroom', mobile ? 22 : 32, -58, 58, -58, 52, 0.60, 1.08, 0);
  _natureScatter('stump', mobile ? 8 : 11, -58, 58, -58, 52, 0.72, 1.12, 0.42);
}

function natureUpdate(dt, elapsed) {
  if (!_natureReady) return;
  _natureClock += Math.min(dt || 0, 0.05);
  _natureFrame++;
  // Updating instance transforms every second frame is a balanced mobile compromise.
  if ((_natureFrame & 1) !== 0) return;

  for (const [name, asset] of Object.entries(_nature)) {
    for (const part of asset.parts) {
      const isGrass = name === 'grass';
      const isLeaf = part.name.includes('leaf') || part.name.includes('foliage');
      if (!isGrass && !isLeaf) continue;

      for (let i = 0; i < asset.placements.length; i++) {
        const item = asset.placements[i];
        const wind = isGrass
          ? Math.sin(_natureClock * 1.65 + item.phase) * 0.075
          : Math.sin(_natureClock * 0.85 + item.phase) * 0.018;
        const matrix = _natureMatrix(item.x, item.y||0, item.z, item.yaw, item.scale, wind);
        part.mesh.setMatrixAt(i, matrix);
      }
      part.mesh.instanceMatrix.needsUpdate = true;
    }
  }
}

// ---------- LOW-POLY GAMTA: visi objektai sukuriami iš paprastų formų (be GLB failų) ----------
const _lpMat4 = new T.Matrix4(), _lpQ = new T.Quaternion(), _lpE = new T.Euler(), _lpV = new T.Vector3(), _lpS = new T.Vector3();
// Vienodas "triukšmas" pagal viršūnės vietą: bendros viršūnės pasislenka vienodai, todėl formos lieka sandarios.
function _lpJitter(geo, amt) {
  const a = geo.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i), y = a.getY(i), z = a.getZ(i);
    const h = (k) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + k * 4.1) * 43758.5453; return (v - Math.floor(v)) - .5; };
    a.setXYZ(i, x + h(1) * amt, y + h(2) * amt, z + h(3) * amt);
  }
  return geo;
}
// it: [geometrija, x, y, z, sukimas Y, mastelis X, Y, Z, sukimas X, sukimas Z]
function _lpPart(items) {
  const pos = [];
  for (const it of items) {
    const g = it[0].index ? it[0].toNonIndexed() : it[0].clone();
    _lpE.set(it[8] || 0, it[4] || 0, it[9] || 0);
    _lpMat4.compose(_lpV.set(it[1] || 0, it[2] || 0, it[3] || 0), _lpQ.setFromEuler(_lpE), _lpS.set(it[5] || 1, it[6] || 1, it[7] || 1));
    g.applyMatrix4(_lpMat4);
    const arr = g.attributes.position.array;
    for (let i = 0; i < arr.length; i++) pos.push(arr[i]);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return geo;
}
function _lpMesh(root, name, hex, items) {
  const m = new T.Mesh(_lpPart(items), new T.MeshStandardMaterial({ color: lin(hex), roughness: .95, metalness: 0, flatShading: true }));
  m.name = name;
  root.add(m);
}
const _lpCone = (r, h, seg, j = 0) => _lpJitter(new T.ConeGeometry(r, h, seg), j);
const _lpCyl = (rt, rb, h, seg, j = 0) => _lpJitter(new T.CylinderGeometry(rt, rb, h, seg), j);
const _lpBlob = (r, j = .12) => _lpJitter(new T.IcosahedronGeometry(r, 1), j);
const _lpRock = (r, j = .15) => _lpJitter(new T.IcosahedronGeometry(r, 0), j);

function _lowPolyAsset(name) {
  const root = new T.Group();
  if (name === 'pine') {
    _lpMesh(root, 'trunk', 0x6b4a2b, [[_lpCyl(.16, .26, 1.5, 6), 0, .75, 0]]);
    _lpMesh(root, 'foliage_dark', 0x2c7a48, [[_lpCone(1.4, 2.0, 7, .14), 0, 2.2, 0, .3], [_lpCone(.78, 1.6, 7, .1), 0, 4.5, 0, .9]]);
    _lpMesh(root, 'foliage_light', 0x3f9a58, [[_lpCone(1.1, 1.8, 7, .12), 0, 3.4, 0, .1], [_lpCone(.42, 1.2, 7, .06), 0, 5.3, 0, .5]]);
  } else if (name === 'oak') {
    _lpMesh(root, 'trunk', 0x6f4f2e, [[_lpCyl(.3, .48, 2.8, 6), 0, 1.4, 0], [_lpCyl(.12, .2, 1.4, 5), .55, 3.0, 0, 0, 1, 1, 1, 0, -.7]]);
    _lpMesh(root, 'foliage_dark', 0x468f3b, [[_lpBlob(1.9), 0, 4.0, 0, 0, 1.3, .95, 1.3], [_lpBlob(1.35), -1.6, 3.5, .5], [_lpBlob(1.25), .4, 3.6, -1.7]]);
    _lpMesh(root, 'foliage_light', 0x6fb348, [[_lpBlob(1.25), 1.5, 3.8, .6], [_lpBlob(1.3), -.2, 4.9, .2]]);
  } else if (name === 'birch') {
    _lpMesh(root, 'trunk', 0xe9e5da, [[_lpCyl(.12, .2, 4.3, 6), 0, 2.15, 0]]);
    _lpMesh(root, 'bark_marks', 0x2b2b2b, [[new T.BoxGeometry(.16, .08, .05), 0, 1.2, .17], [new T.BoxGeometry(.14, .07, .05), .05, 2.1, .13, 1.6], [new T.BoxGeometry(.15, .08, .05), -.04, 3.0, .12, 3.0]]);
    _lpMesh(root, 'foliage_dark', 0x86bd48, [[_lpBlob(1.15), 0, 4.3, 0, 0, 1, 1.25, 1], [_lpBlob(.85), .75, 3.6, .3], [_lpBlob(.8), -.75, 3.8, -.3]]);
    _lpMesh(root, 'foliage_light', 0xa7d45a, [[_lpBlob(.8), 0, 5.0, .1]]);
  } else if (name === 'grass') {
    const b = [], h = [], f = [[.0, .0, .35, .1], [.18, .12, .7, -.1], [-.2, .08, .55, .2], [.1, -.2, .75, -.2], [-.12, -.18, .45, .15], [.28, -.1, .5, .3], [-.3, -.02, .62, -.25]];
    f.forEach((q, i) => (i % 3 ? b : h).push([_lpCone(.05, q[2] + .1, 3), q[0], (q[2] + .1) / 2, q[1], i, 1, 1, 1, q[3], q[3] * .6]));
    _lpMesh(root, 'blade', 0x58a838, b);
    _lpMesh(root, 'blade_highlight', 0x86c94f, h);
  } else if (name === 'flowers') {
    const pts = [[0, 0, .35], [.22, .12, .28], [-.2, .15, .42], [.05, -.22, .3]];
    _lpMesh(root, 'stem', 0x4d9a3a, pts.map(q => [_lpCyl(.012, .015, q[2], 4), q[0], q[2] / 2, q[1]]));
    _lpMesh(root, 'petals', 0xf2709c, pts.map(q => [_lpRock(.1, .02), q[0], q[2] + .03, q[1], 0, 1, .45, 1]));
    _lpMesh(root, 'flower_centers', 0xffd23f, pts.map(q => [_lpRock(.045, 0), q[0], q[2] + .08, q[1]]));
  } else if (name === 'berries') {
    _lpMesh(root, 'leaf_clusters', 0x3c8a3a, [[_lpBlob(.6), 0, .55, 0, 0, 1.2, .9, 1.2], [_lpBlob(.4), .5, .4, .2], [_lpBlob(.42), -.45, .42, -.2]]);
    const bb = [[.35, .75, .5], [-.4, .7, .35], [.1, .95, -.2], [.55, .55, -.3], [-.2, .8, -.45], [-.55, .5, .1], [.2, .7, .6]];
    _lpMesh(root, 'berries', 0xd8343a, bb.map(q => [_lpRock(.07, 0), q[0], q[1], q[2]]));
  } else if (name === 'rock') {
    _lpMesh(root, 'stone', 0x8a8d90, [[_lpRock(.7, .18), 0, .05, 0, .4, 1.15, .8, 1], [_lpRock(.38, .1), .65, -.1, .3, 1.1, 1, .8, 1]]);
    _lpMesh(root, 'moss_patches', 0x6aa04a, [[_lpRock(.34, .08), -.1, .38, .05, .2, 1.1, .35, 1]]);
  } else if (name === 'mushroom') {
    _lpMesh(root, 'stem', 0xf1e7d2, [[_lpCyl(.05, .07, .3, 6), 0, .15, 0]]);
    _lpMesh(root, 'cap', 0xd8402f, [[new T.SphereGeometry(.22, 7, 3, 0, Math.PI * 2, 0, Math.PI / 2), 0, .28, 0]]);
    _lpMesh(root, 'spots', 0xffffff, [[_lpRock(.035, 0), .1, .43, .08], [_lpRock(.03, 0), -.09, .42, .1], [_lpRock(.03, 0), .02, .47, -.1]]);
  } else if (name === 'stump') {
    _lpMesh(root, 'bark', 0x6b4a2b, [[_lpCyl(.32, .4, .8, 7, .05), 0, .4, 0]]);
    _lpMesh(root, 'cut_wood', 0xcda878, [[_lpCyl(.3, .3, .05, 7), 0, .8, 0]]);
  }
  return root;
}

(function buildNatureSystem() {
  const entries = Object.entries(NATURE_ASSETS);
  for (const [name, config] of entries) {
    try { _natureMakeBatches(name, _lowPolyAsset(name), config); }
    catch (error) { console.warn('Gamtos objektas nesukurtas:', name, error); }
  }
  _natureBuildWorld();
  _natureReady = true;
  console.info('Build Cruiser Nature low-poly:', Object.keys(_nature).length + '/' + entries.length, 'objektų sukurta');
})();


// V18: pašalina instancijuotus medžius, akmenis ir augalus buldozerio kelyje.
function _natureEraseNear(x, z, radius) {
  const r2 = radius * radius;
  const removed = [];
  for (const key of Object.keys(_nature)) {
    const asset = _nature[key];
    const kept = [];
    for (const item of asset.placements) {
      if ((item.x-x)*(item.x-x) + (item.z-z)*(item.z-z) <= r2) {
        removed.push(item);
      } else {
        kept.push(item);
      }
    }
    if (kept.length === asset.placements.length) continue;
    asset.placements = kept;
    for (const part of asset.parts) {
      for (let i=0; i<kept.length; i++) {
        const item = kept[i];
        part.mesh.setMatrixAt(i, _natureMatrix(item.x, item.y||0, item.z, item.yaw, item.scale));
      }
      part.mesh.count = kept.length;
      part.mesh.instanceMatrix.needsUpdate = true;
      if(part.mesh.computeBoundingSphere)part.mesh.computeBoundingSphere();
    }
  }
  if (removed.length) {
    for (let i=obs.length-1; i>=0; i--) {
      const obstacle=obs[i];
      if (removed.some(item => Math.abs(item.x-obstacle[0])<0.001 && Math.abs(item.z-obstacle[1])<0.001)) obs.splice(i,1);
    }
  }
  return removed.length;
}
