// BUILD CRUISER — SUV V3 (low-poly Land Cruiser tipo visureigis)
// Kuriamas kode iš paprastų formų. Visas kėbulas naudoja VIENĄ medžiagą (suvPaint), todėl keičiant spalvą keičiasi visas kėbulas.
// Padidintas prošvaisas (kėbulo apačia ~0,66 m, ratų spindulys 0,47 m). Priekis – +Z.

const suvPaint = new T.MeshStandardMaterial({ color: lin(0xb3202a), roughness: .42, metalness: .15, flatShading: true, name: 'suv-unified-paint' });
window.changeSuvPaint = (hex) => {
  suvPaint.color.copy(lin(hex));
  suvPaint.needsUpdate = true;
};
const _suvMats = {};
function _suvMat(hex, rough = .75, metal = 0) {
  const k = hex + '_' + rough + '_' + metal;
  return _suvMats[k] || (_suvMats[k] = new T.MeshStandardMaterial({ color: lin(hex), roughness: rough, metalness: metal, flatShading: true }));
}

(function buildSuv() {
  if (typeof car === 'undefined') return;
  // pašalinam seną kaladėlių modelį, bet PALIEKAM žibintų šviesas ir jų taikinius (jas sukuria environment.js)
  const _keep = new Set(); car.children.forEach(o => { if (o.isLight) { _keep.add(o); if (o.target) _keep.add(o.target); } });
  car.children.slice().forEach(o => { if (!_keep.has(o)) car.remove(o); });
  wh.length = 0;

  const g = new T.Group(); g.name = 'suv_lowpoly';
  const add = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
    m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
  };
  const bx = (w, h, d, mat, x, y, z, rx, ry, rz) => add(new T.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz);
  // Šoninio profilio (z, y) išspaudimas per visą plotį (X).
  const extrude = (pts, w, mat) => {
    const sh = new T.Shape(); pts.forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]));
    const geo = new T.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false });
    geo.translate(0, 0, -w / 2); geo.rotateY(-Math.PI / 2);
    return add(geo, mat);
  };

  const black = _suvMat(0x1c1c1e, .8), chrome = _suvMat(0xb9bfc4, .3, .6), cladding = _suvMat(0x6f7378, .8),
        glass = _suvMat(0x1d2e40, .15, .4), lamp = _suvMat(0xf4efc8, .3), tail = _suvMat(0xd62828, .5),
        amber = _suvMat(0xff9a1a, .5), plate = _suvMat(0xeeeeee, .7);

  tail.emissive = new T.Color(0x8f0000); tail.emissiveIntensity = 0; window.suvTailMaterial = tail;
  lamp.emissive = new T.Color(0xffe3a0); lamp.emissiveIntensity = 0; window.suvHeadlampMaterial = lamp;

  // Kėbulas: apatinė dalis (kapotas + šonai + galas) ir kabina
  extrude([[2.32, .82], [2.36, 1.36], [1.35, 1.39], [.92, 1.42], [.90, 1.42], [-2.20, 1.42], [-2.40, 1.36], [-2.42, .82]], 1.94, suvPaint);
  extrude([[.90, 1.42], [.40, 2.04], [-2.04, 2.04], [-2.22, 1.42]], 1.78, suvPaint);

  // Stiklai
  // Priekinis stiklas: mažesnis už kabinos nuolydį, aplink lieka kėbulo rėmas (A statramsčiai, stogo skersinis, kapoto apačia)
  bx(1.52, .64, .03, black, 0, 1.73, .65, -.68, 0, 0);               // guminis sandariklis
  bx(1.44, .56, .03, glass, 0, 1.73 + .004, .65 + .005, -.68, 0, 0); // stiklas
  bx(1.60, .50, .02, glass, 0, 1.734, -2.143, .282, 0, 0);                              // galinis
  const sideGlass = [
    [[.78, 1.52], [.50, 1.94], [.05, 1.94], [.05, 1.52]],
    [[-.02, 1.52], [-.02, 1.94], [-.95, 1.94], [-.95, 1.52]],
    [[-1.02, 1.52], [-1.02, 1.94], [-1.98, 1.94], [-2.08, 1.52]]
  ];
  for (const s of [-1, 1]) for (const pts of sideGlass) extrude(pts, .02, glass).position.x = s * .9;

  // Stogas: bagažinės bėgeliai ir spoileris
  for (const s of [-1, 1]) bx(.05, .06, 2.3, black, s * .62, 2.09, -.85);
  bx(1.3, .04, .05, black, 0, 2.08, 0); bx(1.3, .04, .05, black, 0, 2.08, -1.7);
  bx(1.5, .06, .22, suvPaint, 0, 2.07, -2.12);

  // Priekis: grotelės, žibintai, buferis
  bx(1.04, .34, .06, black, 0, 1.045, 2.35);
  for (const y of [.94, 1.02, 1.10, 1.18]) bx(1.0, .035, .07, chrome, 0, y, 2.36);
  add(new T.CylinderGeometry(.07, .07, .02, 8), chrome, 0, 1.045, 2.4, Math.PI / 2);
  for (const s of [-1, 1]) {
    bx(.52, .25, .06, _suvMat(0x9a9fa4, .5, .3), s * .7, 1.14, 2.34);
    bx(.44, .19, .05, lamp, s * .7, 1.14, 2.375);
    bx(.14, .1, .05, amber, s * .88, .6, 2.52);
    bx(.18, .1, .05, lamp, s * .62, .58, 2.53);
  }
  bx(2.0, .34, .34, suvPaint, 0, .70, 2.34);
  bx(1.9, .16, .3, black, 0, .56, 2.36);
  bx(.52, .12, .02, black, 0, .6, 2.52);

  // Galas
  bx(2.0, .34, .34, suvPaint, 0, .69, -2.5);
  bx(1.9, .14, .3, black, 0, .56, -2.5);
  for (const s of [-1, 1]) bx(.18, .42, .05, tail, s * .84, 1.12, -2.43);
  bx(.5, .12, .02, plate, 0, .9, -2.45);

  // Šonai: apdaila, slenksčiai, ratų arkos, rankenos, veidrodžiai
  for (const s of [-1, 1]) {
    bx(.03, .16, 3.1, cladding, s * .975, .91, -.1);
    bx(.14, .055, 1.55, black, s * 1.035, .70, -.02);
    for (const z of [.82, .03, -.97]) bx(.012, .68, .02, black, s * .972, 1.06, z);
    for (const z of [.22, -.72]) bx(.03, .04, .18, chrome, s * .985, 1.33, z);
    bx(.2, .05, .05, black, s * .98, 1.5, .88);
    bx(.12, .2, .22, suvPaint, s * 1.08, 1.55, .88);
    for (const zc of [1.45, -1.45]) {
      const outer = .62, inner = .505, cy = .495, pts = [];
      for (let i = 0; i <= 12; i++) {
        const a = Math.PI - i * Math.PI / 12;
        pts.push([zc + Math.cos(a) * outer, cy + Math.sin(a) * outer]);
      }
      for (let i = 12; i >= 0; i--) {
        const a = Math.PI - i * Math.PI / 12;
        pts.push([zc + Math.cos(a) * inner, cy + Math.sin(a) * inner]);
      }
      extrude(pts, .07, black).position.x = s * 1.00;
    }
  }
  bx(1.7, .28, 3.6, _suvMat(0x1a1a1c, .9), 0, .66, -.1);               // važiuoklė

  // Ratai (sukasi ir pasisuka su vairu – juos valdo vehicle.js per wh masyvą)
  const tireM = _suvMat(0x1b1b1d, .95), rimM = _suvMat(0xd0d4d8, .35, .5), darkM = _suvMat(0x5a5e63, .6, .3);
  for (const [x, z, f] of [[-.93, 1.45, 1], [.93, 1.45, 1], [-.93, -1.45, 0], [.93, -1.45, 0]]) {
    const s = new T.Group(), r = new T.Group(); s.position.set(x, .495, z); r.userData.rad = .495;
    const cyl = (rt, rb, h, seg, mat) => { const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat); m.rotation.z = Math.PI / 2; m.castShadow = true; r.add(m); return m; };
    cyl(.495, .495, .36, 14, tireM);
    cyl(.315, .315, .375, 10, rimM);
    cyl(.18, .18, .385, 10, darkM);
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5;
      const sp = new T.Mesh(new T.BoxGeometry(.065, .29, .085), rimM);
      sp.position.set(0, Math.cos(a) * .145, Math.sin(a) * .145);
      sp.rotation.x = -a;
      sp.castShadow = true;
      r.add(sp);
    }
    cyl(.075, .075, .40, 8, rimM);
    s.add(r); g.add(s); wh.push([s, r, f]);
  }

  car.add(g);
})();
