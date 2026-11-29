// BUILD CRUISER — SUV V1 (organinis Land Cruiser 100 tipo modelis, be logotipų)
// Modelis: assets/models/suv_v1.glb (sugeneruotas gen_car.py). Jei failas neįkeliamas – lieka senas kaladėlių automobilis.
(function () {
  if (!T.GLTFLoader || typeof car === 'undefined') return;

  const fixColors = geo => {
    const c = geo.getAttribute('color');
    if (!c) return;
    const arr = c.array;
    const div = arr instanceof Uint8Array ? 255 : arr instanceof Uint16Array ? 65535 : 1;
    const rgb = new Float32Array(c.count * 3);
    for (let i = 0; i < c.count; i++) {
      const o = i * c.itemSize;
      rgb[i * 3] = arr[o] / div; rgb[i * 3 + 1] = arr[o + 1] / div; rgb[i * 3 + 2] = arr[o + 2] / div;
    }
    geo.setAttribute('color', new T.BufferAttribute(rgb, 3));
  };

  const upMat = new T.MeshStandardMaterial({ color: 0xf5f5f0, vertexColors: true, roughness: 0.42, metalness: 0.12 });
  const loMat = new T.MeshStandardMaterial({ color: 0xd9d2bd, vertexColors: true, roughness: 0.5, metalness: 0.1 });
  const trimMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.12 });
  const wheelMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.05 });

  new T.GLTFLoader().load('assets/models/suv_v1.glb', gltf => {
    const shell = new T.Group();
    shell.name = 'suv_v1';
    let wheelGeo = null;
    gltf.scene.traverse(o => {
      if (!o.isMesh || !o.geometry) return;
      fixColors(o.geometry);
      if (o.name === 'wheel') { wheelGeo = o.geometry.clone(); return; }
      const geometry = o.geometry.clone();
      geometry.applyMatrix4(o.matrixWorld);
      const isUp = o.name.startsWith('paintUp'), isLo = o.name.startsWith('paintLo');
      const mesh = new T.Mesh(geometry, isUp ? upMat : isLo ? loMat : trimMat);
      mesh.castShadow = true; mesh.receiveShadow = false;
      shell.add(mesh);
      // spalvų paletė (environment.js) perdažo šiuos tinklus
      try { if (isUp) pu.push(mesh); else if (isLo) pl.push(mesh); } catch (e) {}
    });
    if (!wheelGeo) { console.error('suv_v1.glb: nėra ratų'); return; }

    // Visą GLB geometriją perkelti į bendrą automobilio koordinačių sistemą,
    // tada nuleisti tiksliai ant ratų/žemės – nepalikti paslėpto poslinkio.
    shell.updateMatrixWorld(true);
    const bounds = new T.Box3().setFromObject(shell);
    const center = bounds.getCenter(new T.Vector3());
    shell.position.set(-center.x, -bounds.min.y, -center.z);

    // paslėpti senus kaladėlių elementus
    car.children.forEach(o => { if (o.isMesh) o.visible = false; });

    for (const [s, r] of wh) {
      const sx = s.position.x < 0 ? -1 : 1, sz = s.position.z < 0 ? -1 : 1;
      s.position.set(sx * 0.80, 0.40, sz * 1.43);
      r.children.forEach(c => { c.visible = false; });
      const m = new T.Mesh(wheelGeo, wheelMat);
      if (sx < 0) m.rotation.y = Math.PI;   // ratlankis į išorę
      m.castShadow = true; m.receiveShadow = false;
      r.add(m);
    }
    car.add(shell);
  }, undefined, err => console.error('Nepavyko įkelti suv_v1.glb', err));
})();
