// BUILD CRUISER — CUSTOM NATURE ASSET SYSTEM V6
// Local GLB models only. No remote requests, device APIs or user data access.
// Depends on Three.js r128 GLTFLoader and globals T, sc, mobile, obs.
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

(async function loadNatureSystem() {
  const entries = Object.entries(NATURE_ASSETS);
  const results = await Promise.all(entries.map(async ([name, config]) => {
    try {
      const root = await _natureLoad(config.file);
      _natureMakeBatches(name, root, config);
      return [name, true];
    } catch (error) {
      console.warn('Gamtos modelis neįkeltas:', name, error);
      return [name, false];
    }
  }));

  const loaded = new Set(results.filter(item => item[1]).map(item => item[0]));
  _natureBuildWorld();
  _natureReady = true;

  const missing = entries.map(item => item[0]).filter(name => !loaded.has(name));
  if (missing.length) {
    console.warn('Trūksta gamtos modelių:', missing.join(', '));
    const hint = document.getElementById('hint');
    if (hint) hint.textContent = 'Dalis gamtos objektų neįkelta. Patikrink assets/models/nature/ failus.';
  }
  console.info('Build Cruiser Nature V7:', loaded.size + '/' + entries.length, 'modelių įkelta');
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
      part.mesh.computeBoundingSphere();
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
