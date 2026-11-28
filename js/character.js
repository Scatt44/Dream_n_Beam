// BUILD CRUISER — CHARACTER V8 (organinis 3D žmogus)
// Modelis: assets/models/player/human_v9.glb (sugeneruotas gen_player.py): glotnus kūnas be kubų/sferų,
// languoti marškiniai, džinsai, batai, atvirkščia kepurė, veidas, rankos su pirštais.
// Išlaikomi animacijos valdikliai, kuriuos naudoja main.js: ch, lL, lR, aL, aR.

const ch = new T.Group();
ch.name = "player_character_v8";
ch.position.set(0, 0, 2);
sc.add(ch);

// Sąnarių (pivot) pozicijos – turi sutapti su gen_player.py
const lL = new T.Group(); lL.name = "left_leg";  lL.position.set(-0.100, 0.90, 0);
const lR = new T.Group(); lR.name = "right_leg"; lR.position.set( 0.100, 0.90, 0);
const aL = new T.Group(); aL.name = "left_arm";  aL.position.set(-0.212, 1.36, 0);
const aR = new T.Group(); aR.name = "right_arm"; aR.position.set( 0.212, 1.36, 0);
ch.add(lL, lR, aL, aR);

const _pV8mat = new T.MeshStandardMaterial({
  vertexColors: true, roughness: 0.82, metalness: 0
});

function _pV8attach(name, geometry) {
  // COLOR_0 ateina kaip RGBA – paverčiam į RGB float, kad veiktų visose three versijose.
  const c = geometry.getAttribute("color");
  if (c) {
    // r128 getX() grąžina neapdorotą reikšmę (0–255), todėl normalizuojam patys.
    const arr = c.array;
    const div = arr instanceof Uint8Array ? 255 : arr instanceof Uint16Array ? 65535 : 1;
    const rgb = new Float32Array(c.count * 3);
    for (let i = 0; i < c.count; i++) {
      const o = i * c.itemSize;
      rgb[i * 3] = arr[o] / div; rgb[i * 3 + 1] = arr[o + 1] / div; rgb[i * 3 + 2] = arr[o + 2] / div;
    }
    geometry.setAttribute("color", new T.BufferAttribute(rgb, 3));
  }
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  const mesh = new T.Mesh(geometry, _pV8mat);
  mesh.name = "player_" + name;
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  const parent = { leg_L: lL, leg_R: lR, arm_L: aL, arm_R: aR }[name] || ch;
  parent.add(mesh);
}

(function _pV8load() {
  if (!T.GLTFLoader) { console.error("GLTFLoader nerastas – žmogaus modelis nepakrautas"); return; }
  new T.GLTFLoader().load(
    "assets/models/player/human_v9.glb",
    gltf => {
      const found = [];
      gltf.scene.traverse(o => { if (o.isMesh && o.geometry) found.push(o); });
      found.forEach(o => _pV8attach(o.name, o.geometry));
    },
    undefined,
    err => console.error("Nepavyko įkelti human_v9.glb", err)
  );
})();
