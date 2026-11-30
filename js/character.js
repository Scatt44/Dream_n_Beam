// BUILD CRUISER — CHARACTER V9 (low-poly žmogus)
// Veikėjas sukuriamas kode iš paprastų formų (be GLB failo), plokščias šešėliavimas.
// Išlaikomi animacijos valdikliai, kuriuos naudoja main.js: ch, lL, lR, aL, aR.
// Pivotai: kojos klubuose y=0.90, rankos pečiuose y=1.36; kojos ilgis 0.90, rankos ~0.58.

const ch = new T.Group();
ch.name = "player_character_v9";
ch.position.set(0, 0, 2);
sc.add(ch);

const lL = new T.Group(); lL.name = "left_leg";  lL.position.set(-0.100, 0.90, 0);
const lR = new T.Group(); lR.name = "right_leg"; lR.position.set( 0.100, 0.90, 0);
const aL = new T.Group(); aL.name = "left_arm";  aL.position.set(-0.212, 1.36, 0);
const aR = new T.Group(); aR.name = "right_arm"; aR.position.set( 0.212, 1.36, 0);
ch.add(lL, lR, aL, aR);

const _pMats = {};
function _pMat(hex) {
  return _pMats[hex] || (_pMats[hex] = new T.MeshStandardMaterial({ color: lin(hex), roughness: .85, metalness: 0, flatShading: true }));
}
// Dėžė su susiaurinimu: viršus ir apačia gali turėti skirtingą plotį (daugiau "formos" nei paprasta kaladėlė).
function _pBox(parent, hex, w, h, d, x, y, z, top = 1, bottom = 1) {
  const g = new T.BoxGeometry(w, h, d), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const k = a.getY(i) > 0 ? top : bottom;
    a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k);
  }
  g.computeVertexNormals();
  const m = new T.Mesh(g, _pMat(hex));
  m.position.set(x, y, z); m.castShadow = true; parent.add(m);
  return m;
}
function _pMesh(parent, hex, geo, x, y, z, sx = 1, sy = 1, sz = 1) {
  const m = new T.Mesh(geo, _pMat(hex));
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m);
  return m;
}

(function _pBuild() {
  const SKIN = 0xe0a67e, SHIRT = 0xdbe6f6, SHIRT2 = 0xa9c2e8, JEANS = 0x2f64b0, JEANS2 = 0x3a72c2, SHOE = 0x2b2b2b, CAP = 0x1f2a4a;
  // Liemuo ir diržas
  _pBox(ch, SHIRT, .40, .52, .24, 0, 1.15, 0, 1.12, .92);
  _pBox(ch, SHIRT2, .30, .04, .25, 0, 1.40, 0, 1, 1);          // apykaklė
  _pBox(ch, 0x5a3d26, .37, .06, .25, 0, .90, 0);               // diržas
  _pBox(ch, 0xd9b44a, .06, .045, .26, 0, .90, 0);              // sagtis
  // Kaklas ir galva
  _pBox(ch, SKIN, .09, .10, .09, 0, 1.46, 0);
  _pMesh(ch, SKIN, new T.IcosahedronGeometry(.135, 1), 0, 1.60, 0, .95, 1.08, 1.0);
  _pBox(ch, SKIN, .03, .045, .035, 0, 1.585, .135);            // nosis
  _pBox(ch, 0x222222, .028, .032, .02, -.05, 1.625, .125);      // akys
  _pBox(ch, 0x222222, .028, .032, .02, .05, 1.625, .125);
  _pBox(ch, 0x8a4a3a, .06, .015, .02, 0, 1.55, .122);           // burna
  // Atvirkščia kepurė
  _pMesh(ch, CAP, new T.SphereGeometry(.15, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0, 1.62, 0, 1, .95, 1.02);
  _pBox(ch, CAP, .20, .025, .12, 0, 1.635, -.17);
  // Rankos: marškinių rankovė, dilbis, plaštaka
  for (const a of [aL, aR]) {
    _pBox(a, SHIRT, .11, .26, .11, 0, -.13, 0, 1, .88);
    _pBox(a, SKIN, .085, .24, .085, 0, -.37, 0, 1, .85);
    _pBox(a, SKIN, .09, .09, .075, 0, -.53, 0, 1, .8);
  }
  _pBox(aL, 0x333333, .095, .035, .095, 0, -.47, 0);            // laikrodis
  // Kojos: džinsai ir batai
  for (const [l, c] of [[lL, JEANS], [lR, JEANS2]]) {
    _pBox(l, c, .16, .82, .16, 0, -.41, 0, 1.08, .88);
    _pBox(l, SHOE, .165, .10, .27, 0, -.85, .045);
    _pBox(l, 0xeeeeee, .17, .025, .275, 0, -.885, .045);        // padas
  }
})();
