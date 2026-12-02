// BUILD CRUISER — CHARACTER V9 (low-poly žmogus)
// Veikėjas sukuriamas kode iš paprastų formų (be GLB failo), plokščias šešėliavimas.
// Išlaikomi animacijos valdikliai, kuriuos naudoja main.js: ch, lL, lR, aL, aR.
// Pivotai: kojos klubuose y=0.90, rankos pečiuose y=1.36; kojos ilgis 0.90, rankos ~0.58.

const ch = new T.Group();
ch.name = "player_character_v9";
ch.position.set(0, 0, 2);
sc.add(ch);

const lL = new T.Group(); lL.name = "left_leg";  lL.position.set(-0.100, 0.69, 0);
const lR = new T.Group(); lR.name = "right_leg"; lR.position.set( 0.100, 0.69, 0);
const aL = new T.Group(); aL.name = "left_arm";  aL.position.set(-0.292, 1.36, 0);
const aR = new T.Group(); aR.name = "right_arm"; aR.position.set( 0.292, 1.36, 0);
ch.add(lL, lR, aL, aR);

// Papildomi sąnarių pivotai: alkūnės ir keliai.
const eL = new T.Group(); eL.name = "left_elbow";  eL.position.set(0, -.26, 0); aL.add(eL);
const eR = new T.Group(); eR.name = "right_elbow"; eR.position.set(0, -.26, 0); aR.add(eR);
const kL = new T.Group(); kL.name = "left_knee";  kL.position.set(0, -.215, 0); lL.add(kL);
const kR = new T.Group(); kR.name = "right_knee"; kR.position.set(0, -.215, 0); lR.add(kR);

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
  _pBox(ch, SHIRT, .40, .52, .24, 0, 1.15, 0, 1.38, .78);
  // Švelniai suapvalinti trapecijos viršutiniai pečių kampai.
  _pMesh(ch, SHIRT, new T.SphereGeometry(.105, 10, 8), -.205, 1.365, 0, 1.18, .72, 1.08);
  _pMesh(ch, SHIRT, new T.SphereGeometry(.105, 10, 8),  .205, 1.365, 0, 1.18, .72, 1.08);
  // Nedidelis suapvalinimas per visą viršutinę pečių liniją.
  _pMesh(ch, SHIRT, new T.SphereGeometry(.105, 10, 8), 0, 1.385, 0, 1.72, .48, .98);
  _pBox(ch, SHIRT2, .30, .04, .25, 0, 1.40, 0, 1, 1);          // apykaklė
  _pBox(ch, 0x5a3d26, .37, .06, .25, 0, .90, 0);               // diržas
  _pBox(ch, 0xd9b44a, .06, .045, .035, 0, .90, .132);         // sagtis tik priekyje
  // Nedidelis nejudantis dubuo / užpakalio kontūras po diržu, kad kojos
  // vizualiai prasidėtų nuo klubų, o ne tiesiai iš diržo.
  _pBox(ch, JEANS, .37, .21, .245, 0, .795, -.005, 1.02, .98);
  // Kaklas ir galva
  _pBox(ch, SKIN, .09, .10, .09, 0, 1.46, 0);
  _pMesh(ch, SKIN, new T.IcosahedronGeometry(.135, 1), 0, 1.60, 0, .95, 1.08, 1.0);
  _pBox(ch, SKIN, .03, .045, .035, 0, 1.585, .135);            // nosis
  _pBox(ch, 0x222222, .028, .032, .02, -.05, 1.625, .125);      // akys
  _pBox(ch, 0x222222, .028, .032, .02, .05, 1.625, .125);
  _pBox(ch, 0x8a4a3a, .06, .015, .02, 0, 1.55, .122);           // burna
  // Ausys abiejose galvos pusėse.
  _pMesh(ch, SKIN, new T.SphereGeometry(.045, 8, 6), -.128, 1.595, 0, .72, 1.05, .62);
  _pMesh(ch, SKIN, new T.SphereGeometry(.045, 8, 6),  .128, 1.595, 0, .72, 1.05, .62);
  // Trumpi juodi plaukai: žemas plaukų sluoksnis viršugalvyje ir šonuose.
  _pMesh(ch, 0x171717, new T.SphereGeometry(.132, 10, 7), 0, 1.688, -.012, 1.02, .43, 1.02);
  _pMesh(ch, 0x171717, new T.SphereGeometry(.125, 10, 7), 0, 1.625, -.078, 1.02, .72, .48); // plaukai pakaušyje
  _pBox(ch, 0x171717, .045, .085, .10, -.105, 1.625, -.005, 1, .92);
  _pBox(ch, 0x171717, .045, .085, .10,  .105, 1.625, -.005, 1, .92);
  // Rankos: dvigubai storesnės, atskirtos į žastą ir dilbį su alkūnės pivotu.
  for (const [a, elbow] of [[aL, eL], [aR, eR]]) {
    _pBox(a, SHIRT, .22, .26, .20, 0, -.13, 0, 1, .90);
    // Suapvalinta žasto viršutinė dalis ties petimi.
    _pMesh(a, SHIRT, new T.SphereGeometry(.108, 10, 8), 0, -.018, 0, 1.02, .72, .94);
    _pMesh(a, SKIN, new T.SphereGeometry(.105, 8, 6), 0, -.255, 0, 1, .95, 1);
    _pBox(elbow, SKIN, .17, .25, .17, 0, -.125, 0, .92, .58);
    _pMesh(elbow, SKIN, new T.SphereGeometry(.085, 8, 6), 0, -.25, 0, 1, 1, 1);
    _pMesh(elbow, SKIN, new T.SphereGeometry(.085, 8, 6), 0, -.285, .008, 1.00, .72, .88);
  }
  _pBox(eL, 0x333333, .18, .035, .18, 0, -.22, 0);             // laikrodis
  // Kojos: šlaunys ir atskirai judančios blauzdos su kelio pivotais.
  for (const [l, knee, c] of [[lL, kL, JEANS], [lR, kR, JEANS2]]) {
    // Šlaunis baigiasi tiksliai ties kelio pivotu – nebesitęsia už kelio.
    _pBox(l, c, .16, .215, .16, 0, -.1075, 0, 1.08, .92);
    // Kelio sąnarys sujungia šlaunį ir blauzdą viename taške.
    _pMesh(knee, c, new T.SphereGeometry(.071, 8, 6), 0, -.005, 0, 1, 1, .92);
    // Blauzda prasideda nuo kelio ir tęsiasi žemyn.
    _pBox(knee, c, .13, .47, .13, 0, -.235, 0, .92, .58);
    _pBox(knee, SHOE, .155, .09, .255, 0, -.45, .045);
    _pBox(knee, 0xeeeeee, .16, .025, .26, 0, -.485, .045);    // padas
  }
})();
