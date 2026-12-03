// BUILD CRUISER — CHARACTER V10 (low-poly „Atletas“)
// Facetuotas žmogelis: 8 briaunų galūnės, trapecinis liemuo, marškiniai sukišti į džinsus, matomas diržas.
// Išlaikomi animacijos valdikliai, kuriuos naudoja main.js: ch, lL, lR, aL, aR, eL, eR, kL, kR.
// Spalvas (oda, plaukai, marškiniai, kelnės, batai) galima keisti žaidime: mygtukas „🧍 Žmogeliukas“.
// Pivotai: kojos klubuose y=0.95, rankos pečiuose y≈1.46; rankos ilgis 0.64.

const ch = new T.Group();
ch.name = "player_character_v10";
ch.position.set(0, 0, 2);
sc.add(ch);

// ---- Spalvų nustatymai (išsaugomi naršyklėje) ----
const CHAR_DEFAULTS = { skin: "#e0a67e", hair: "#171717", shirt: "#dbe6f6", pants: "#2f64b0", shoe: "#2b2b2b" };
const CHAR_KEY = "bc_char_colors_v1";

// Vienas bendras materialas kiekvienai „rolei“ – keičiant spalvą atsinaujina visos dalys.
const _pRole = {};
function _pRoleMat(name, hex) {
  return _pRole[name] = new T.MeshStandardMaterial({ color: lin(hex), roughness: .85, metalness: 0, flatShading: true });
}
const _pFix = {};   // fiksuotų spalvų materialai
function _pFixMat(hex) {
  return _pFix[hex] || (_pFix[hex] = new T.MeshStandardMaterial({ color: lin(hex), roughness: .85, metalness: 0, flatShading: true }));
}
for (const n of ["skin", "hair", "shirt", "collar", "pantsL", "pantsR", "shoe"]) _pRoleMat(n, 0xffffff);

function setCharColors(c) {
  const k = (hex, dl = 0) => lin(new T.Color(hex).offsetHSL(0, 0, dl).getHex());
  _pRole.skin.color.copy(k(c.skin));
  _pRole.hair.color.copy(k(c.hair));
  _pRole.shirt.color.copy(k(c.shirt));
  _pRole.collar.color.copy(k(c.shirt, -.09));    // apykaklė – truputį tamsesnė už marškinius
  _pRole.pantsL.color.copy(k(c.pants));
  _pRole.pantsR.color.copy(k(c.pants, .04));     // dešinė koja šiek tiek šviesesnė (kaip anksčiau)
  _pRole.shoe.color.copy(k(c.shoe));
}

const lL = new T.Group(); lL.name = "left_leg";  lL.position.set(-0.10, 0.95, 0);
const lR = new T.Group(); lR.name = "right_leg"; lR.position.set( 0.10, 0.95, 0);
const aL = new T.Group(); aL.name = "left_arm";
const aR = new T.Group(); aR.name = "right_arm";
const eL = new T.Group(); eL.name = "left_elbow";
const eR = new T.Group(); eR.name = "right_elbow";
const kL = new T.Group(); kL.name = "left_knee";
const kR = new T.Group(); kR.name = "right_knee";

(function _pBuild() {
  const S = 8;
  const C = { leg: .95, shoeH: .08, hipX: .10, thR: .09, clR: .062, torsoH: .58, shW: .48, waistW: .32, hipW: .37, depth: .58,
              neckR: .05, neckH: .08, headR: .115, armR: .056, armL: .64 };
  const add = (p, g, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
    const mesh = new T.Mesh(g, typeof m === "string" ? _pRole[m] : _pFixMat(m));
    mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); mesh.castShadow = true; p.add(mesh); return mesh;
  };
  const cyl = (rt, rb, h) => { const g = new T.CylinderGeometry(rt, rb, h, S, 1); g.translate(0, -h / 2, 0); return g; };
  const ico = (r, d = 0) => new T.IcosahedronGeometry(r, d);

  const hipY = C.leg, thL = C.leg * .5, clfL = C.leg * .5 - C.shoeH;

  // Kojos: šlaunis, kelio sąnarys, blauzda, batas su padu.
  for (const [l, knee, s, pm] of [[lL, kL, -1, "pantsL"], [lR, kR, 1, "pantsR"]]) {
    knee.position.set(0, -thL, 0); l.add(knee);
    add(l, cyl(C.thR, C.thR * .78, thL), pm);
    add(knee, ico(C.thR * .78, 0), pm, 0, 0, 0, 1, .9, 1);
    add(knee, cyl(C.thR * .78, C.clR, clfL), pm);
    add(knee, new T.CylinderGeometry(C.clR * 1.05, C.clR * 1.25, C.shoeH * 1.1, S), "shoe", 0, -clfL - C.shoeH * .45, C.clR * .7, 1, 1, 1.75);
    add(knee, new T.CylinderGeometry(C.clR * 1.1, C.clR * 1.3, .025, S), 0xeeeeee, 0, -clfL - C.shoeH, C.clR * .7, 1, 1, 1.78);
    ch.add(l);
  }

  // Liemuo: marškiniai prasideda ties diržo viršumi (sukišti į kelnes).
  const torsoBottom = hipY + .1, th = C.torsoH - .12, shY = torsoBottom + th;
  add(ch, new T.CylinderGeometry(C.shW / 2, C.waistW / 2, th, S, 1), "shirt", 0, torsoBottom + th / 2, 0, 1, 1, C.depth);
  add(ch, new T.CylinderGeometry(C.waistW / 2 * 1.06, C.hipW / 2 * 1.05, .17, S, 1), "pantsL", 0, hipY - .025, 0, 1, 1, C.depth * 1.06);   // kelnių dubuo
  add(ch, new T.CylinderGeometry(C.waistW / 2 * 1.12, C.waistW / 2 * 1.12, .045, S, 1), 0x5a3d26, 0, hipY + .0825, 0, 1, 1, C.depth * 1.12);   // diržas
  add(ch, new T.BoxGeometry(.06, .052, .03), 0xd9b44a, 0, hipY + .0825, C.waistW / 2 * 1.12 * C.depth * 1.12 + .004);                          // sagtis
  add(ch, new T.CylinderGeometry(C.neckR * 2.1, C.shW / 2 * .5, .06, S), "collar", 0, shY - .005, 0, 1, 1, C.depth * 1.1);                    // apykaklė

  // Kaklas ir galva
  add(ch, new T.CylinderGeometry(C.neckR, C.neckR * 1.1, C.neckH + .04, S), "skin", 0, shY + C.neckH / 2, 0);
  const r = C.headR, head = new T.Group(); head.position.set(0, shY + C.neckH + r * .92, 0); ch.add(head);
  add(head, ico(r, 1), "skin", 0, 0, 0, .92, 1.06, 1);
  add(head, new T.ConeGeometry(r * .17, r * .3, 4), "skin", 0, -r * .08, r * .98).rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) {
    add(head, ico(r * .13, 0), 0x1b1b1b, s * r * .36, r * .1, r * .86, 1, 1.15, .5);   // akys
    add(head, ico(r * .17, 0), "skin", s * r * .93, 0, 0, .5, 1, .8);                  // ausys
  }
  add(head, new T.BoxGeometry(r * .4, r * .07, r * .1), 0x8a4a3a, 0, -r * .42, r * .87);   // burna

  // Plaukai: pakreiptas viršugalvis, kuokštas, pakaušis ir šoninės (ne „dubenėlis“).
  add(head, new T.SphereGeometry(r * 1.05, 8, 5, 0, Math.PI * 2, 0, Math.PI * .47), "hair", 0, r * .06, -r * .05, .96, 1.06, 1.06).rotation.x = -.45;
  add(head, ico(r * .72, 0), "hair", 0, r * .92, -r * .12, 1.05, .6, 1.15);
  add(head, new T.BoxGeometry(r * 1.25, r * .2, r * .55), "hair", r * .08, r * .8, r * .62).rotation.set(.55, 0, -.14);
  add(head, ico(r * .9, 0), "hair", 0, -r * .12, -r * .5, 1, .62, .75);
  for (const sx of [-1, 1]) {
    add(head, new T.BoxGeometry(r * .2, r * .62, r * .8), "hair", sx * r * .86, r * .3, -r * .1);
    add(head, new T.BoxGeometry(r * .1, r * .32, r * .16), "hair", sx * r * .8, r * .02, r * .42);
  }

  // Rankos: marškinių rankovė iki alkūnės, dilbis ir plaštaka – oda.
  for (const [a, e, s] of [[aL, eL, -1], [aR, eR, 1]]) {
    a.position.set(s * (C.shW / 2 + C.armR * .45), shY - .05, 0);
    e.position.set(0, -C.armL * .5, 0); a.add(e);
    add(a, ico(C.armR * 1.15, 0), "shirt", 0, 0, 0, 1, .9, 1);
    add(a, cyl(C.armR, C.armR * .82, C.armL * .5), "shirt");
    add(e, ico(C.armR * .82, 0), "shirt", 0, 0, 0, 1, .9, 1);
    add(e, cyl(C.armR * .82, C.armR * .6, C.armL * .5 - .03), "skin");
    add(e, ico(C.armR * .85, 0), "skin", 0, -C.armL * .5 + .01, 0, 1, 1.1, .9);
    if (s < 0) add(e, new T.CylinderGeometry(C.armR * .74, C.armR * .74, .035, S), 0x333333, 0, -C.armL * .5 + .09, 0);   // laikrodis
    ch.add(a);
  }
})();

// ---- Spalvų pasirinkimo langas ----
let charColors = Object.assign({}, CHAR_DEFAULTS);
try {
  const saved = JSON.parse(localStorage.getItem(CHAR_KEY) || "null");
  if (saved) for (const k in CHAR_DEFAULTS) if (/^#[0-9a-f]{6}$/i.test(saved[k])) charColors[k] = saved[k];
} catch (e) {}
setCharColors(charColors);

(function _charUI() {
  const btn = $("charBtn"), panel = $("charPanel");
  if (!btn || !panel) return;
  const inputs = { skin: $("cSkin"), hair: $("cHair"), shirt: $("cShirt"), pants: $("cPants"), shoe: $("cShoe") };
  const sync = () => { for (const k in inputs) inputs[k].value = charColors[k]; };
  const save = () => { try { localStorage.setItem(CHAR_KEY, JSON.stringify(charColors)); } catch (e) {} };
  sync();
  for (const k in inputs) inputs[k].oninput = () => { charColors[k] = inputs[k].value; setCharColors(charColors); save(); };
  btn.onclick = () => { panel.hidden = !panel.hidden; };
  $("charClose").onclick = () => { panel.hidden = true; };
  $("charReset").onclick = () => { charColors = Object.assign({}, CHAR_DEFAULTS); setCharColors(charColors); sync(); save(); };
})();
