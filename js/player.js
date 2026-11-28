// BUILD CRUISER — CHARACTER V5
// Smooth stylized 3D character. Keeps the public animation handles used by main.js:
// ch, lL, lR, aL, aR. Three.js r128 compatible; no external assets or network calls.

const ch = new T.Group();
ch.name = "player_character_v5";
ch.position.set(0, 0, 2);
sc.add(ch);

const _pV5mat = (color, roughness = 0.88) =>
  new T.MeshStandardMaterial({ color, roughness, metalness: 0 });
const _pV5skin = _pV5mat(0xd9a47e);
const _pV5skinLight = _pV5mat(0xe8b995);
const _pV5skinShade = _pV5mat(0xb97f60);
const _pV5hair = _pV5mat(0x29231f);
const _pV5cap = _pV5mat(0x202832);
const _pV5capEdge = _pV5mat(0x3b4651);
const _pV5jeans = _pV5mat(0x294d78);
const _pV5jeansLight = _pV5mat(0x426a94);
const _pV5jeansDark = _pV5mat(0x1b385b);
const _pV5boot = _pV5mat(0x171b20);
const _pV5bootLeather = _pV5mat(0x292f35);
const _pV5sole = _pV5mat(0x101316);
const _pV5metal = _pV5mat(0x9aa2a8);
const _pV5eye = _pV5mat(0xf4eee5);
const _pV5iris = _pV5mat(0x49372b);
const _pV5pupil = _pV5mat(0x171513);
const _pV5brow = _pV5mat(0x382b25);
const _pV5mouth = _pV5mat(0x754c43);

function _pV5mesh(parent, geometry, material, x, y, z, name) {
  const m = new T.Mesh(geometry, material);
  m.name = name || "character_detail";
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function _pV5ellipsoid(parent, x, y, z, sx, sy, sz, material, name, seg = 20) {
  const g = new T.SphereGeometry(1, seg, Math.max(12, Math.floor(seg * .7)));
  const m = _pV5mesh(parent, g, material, x, y, z, name);
  m.scale.set(sx, sy, sz);
  return m;
}
function _pV5cylinder(parent, rt, rb, h, material, x, y, z, name, radial = 16) {
  return _pV5mesh(parent, new T.CylinderGeometry(rt, rb, h, radial, 1, false),
    material, x, y, z, name);
}
function _pV5box(parent, w, h, d, material, x, y, z, name) {
  return _pV5mesh(parent, new T.BoxGeometry(w, h, d), material, x, y, z, name);
}
function _pV5tube(parent, points, radius, material, name) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(p[0], p[1], p[2])));
  return _pV5mesh(parent, new T.TubeGeometry(curve, 16, radius, 6, false),
    material, 0, 0, 0, name);
}

// A woven blue/white plaid texture for the shirt; generated locally on a canvas.
function _pV5makePlaid() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const c = canvas.getContext("2d");
  c.fillStyle = "#e9edf0";
  c.fillRect(0, 0, 256, 256);
  // Subtle cloth grain.
  for (let i = 0; i < 2200; i++) {
    const v = 215 + Math.floor(Math.random() * 30);
    c.fillStyle = `rgba(${v},${v},${v},0.16)`;
    c.fillRect(Math.random() * 256, Math.random() * 256, 1, 1);
  }
  // Broad blue checks and fine woven stripes.
  c.fillStyle = "rgba(52,91,130,0.27)";
  for (let x = 0; x < 256; x += 64) c.fillRect(x, 0, 15, 256);
  for (let y = 0; y < 256; y += 64) c.fillRect(0, y, 256, 15);
  c.fillStyle = "rgba(38,72,108,0.48)";
  for (let x = 0; x < 256; x += 64) c.fillRect(x + 25, 0, 3, 256);
  for (let y = 0; y < 256; y += 64) c.fillRect(0, y + 25, 256, 3);
  c.fillStyle = "rgba(255,255,255,0.78)";
  for (let x = 0; x < 256; x += 64) c.fillRect(x + 18, 0, 2, 256);
  for (let y = 0; y < 256; y += 64) c.fillRect(0, y + 18, 256, 2);
  const tex = new T.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(1.2, 1.1);
  if ("encoding" in tex) tex.encoding = T.sRGBEncoding;
  tex.anisotropy = Math.min(4, R.capabilities.getMaxAnisotropy());
  return tex;
}
const _pV5shirtMat = new T.MeshStandardMaterial({
  map: _pV5makePlaid(), color: 0xffffff, roughness: 0.96, metalness: 0
});
const _pV5shirtBase = _pV5mat(0xe8edf0);
const _pV5shirtBlue = _pV5mat(0x456b91);
const _pV5shirtSeam = _pV5mat(0xb7c7d3);

// Torso: smooth tapered shirt silhouette rather than a cuboid.
const _pV5torsoProfile = [
  new T.Vector2(.175, 0), new T.Vector2(.205, .045),
  new T.Vector2(.225, .16), new T.Vector2(.245, .34),
  new T.Vector2(.285, .51), new T.Vector2(.265, .59),
  new T.Vector2(.205, .625)
];
const _pV5torsoGeo = new T.LatheGeometry(_pV5torsoProfile, 28);
_pV5torsoGeo.scale(1, 1, .72);
_pV5torsoGeo.computeVertexNormals();
_pV5mesh(ch, _pV5torsoGeo, _pV5shirtMat, 0, .79, 0, "plaid_shirt_torso");

// Shirt hem, collar, center placket and small buttons.
_pV5cylinder(ch, .205, .205, .035, _pV5shirtBase, 0, .81, 0, "shirt_hem", 28);
_pV5box(ch, .045, .43, .012, _pV5shirtBlue, 0, 1.105, .178, "shirt_button_placket");
for (let i = 0; i < 6; i++) {
  _pV5ellipsoid(ch, 0, .91 + i * .071, .188, .008, .008, .004,
    _pV5metal, "shirt_button", 8);
}
// Folded collar leaves.
const _pV5collarGeo = new T.BufferGeometry();
_pV5collarGeo.setAttribute("position", new T.Float32BufferAttribute([
  -.105,1.405,.095, -.012,1.36,.205, -.025,1.285,.184,
   .105,1.405,.095,  .025,1.285,.184,  .012,1.36,.205
], 3));
_pV5collarGeo.setIndex([0,1,2,3,4,5]);
_pV5collarGeo.computeVertexNormals();
_pV5mesh(ch, _pV5collarGeo, _pV5shirtBase, 0, 0, 0, "shirt_collar");

// Two softly raised chest pockets and flaps.
for (const side of [-1, 1]) {
  _pV5box(ch, .105, .105, .012, _pV5shirtBase, side * .135, 1.245, .174, "shirt_pocket");
  _pV5box(ch, .112, .022, .018, _pV5shirtBlue, side * .135, 1.306, .18, "shirt_pocket_flap");
  _pV5ellipsoid(ch, side * .135, 1.245, .184, .004, .004, .004,
    _pV5metal, "pocket_button", 8);
}
// Rounded denim hip section joins the shirt and both legs.
_pV5ellipsoid(ch, 0, .785, 0, .218, .12, .145, _pV5jeans, "jeans_hips", 22);
// Belt and belt buckle.
_pV5cylinder(ch, .205, .205, .045, _pV5boot, 0, .765, 0, "belt", 28);
_pV5box(ch, .064, .052, .012, _pV5metal, 0, .765, .151, "belt_buckle");

// Neck and head, with softly shaped face and ears.
_pV5cylinder(ch, .064, .071, .13, _pV5skin, 0, 1.43, 0, "neck", 18);
_pV5ellipsoid(ch, 0, 1.635, .012, .142, .178, .132, _pV5skin, "head", 28);
for (const side of [-1, 1]) {
  _pV5ellipsoid(ch, side * .139, 1.625, .008, .031, .045, .026,
    _pV5skinLight, "ear", 14);
  // Eyes sit on the front plane (+Z).
  _pV5ellipsoid(ch, side * .051, 1.657, .128, .026, .018, .009,
    _pV5eye, "eye_white", 14);
  _pV5ellipsoid(ch, side * .051, 1.657, .136, .010, .013, .006,
    _pV5iris, "iris", 12);
  _pV5ellipsoid(ch, side * .051, 1.657, .141, .0045, .008, .003,
    _pV5pupil, "pupil", 10);
  _pV5tube(ch, [
    [side * .079, 1.688, .128], [side * .052, 1.696, .137],
    [side * .026, 1.69, .13]
  ], .006, _pV5brow, "eyebrow");
}
// Nose bridge and tip.
_pV5ellipsoid(ch, 0, 1.625, .145, .018, .035, .025, _pV5skinLight, "nose_bridge", 14);
_pV5ellipsoid(ch, 0, 1.605, .163, .022, .018, .022, _pV5skinLight, "nose_tip", 14);
// Mouth line and lower lip; no beard or moustache.
_pV5tube(ch, [[-.026,1.574,.137],[0,1.571,.145],[.026,1.574,.137]],
  .0035, _pV5mouth, "mouth");
_pV5ellipsoid(ch, 0, 1.558, .132, .018, .005, .006, _pV5skinLight, "lower_lip", 10);

// Short dark hair at the sides and back, visible below the backwards cap.
_pV5ellipsoid(ch, 0, 1.755, -.025, .139, .095, .125, _pV5hair, "hair_back", 20);
for (const side of [-1, 1]) {
  _pV5ellipsoid(ch, side * .13, 1.68, -.005, .024, .078, .075,
    _pV5hair, "hair_side", 14);
}
// Backwards cap: crown sits on the skull; visor deliberately points toward -Z.
_pV5ellipsoid(ch, 0, 1.79, -.012, .151, .074, .142, _pV5cap, "cap_crown", 22);
_pV5ellipsoid(ch, 0, 1.765, -.145, .115, .018, .105, _pV5capEdge, "cap_back_visor", 18);
_pV5box(ch, .07, .014, .018, _pV5capEdge, 0, 1.76, -.085, "cap_adjustment_band");
_pV5ellipsoid(ch, 0, 1.865, -.012, .014, .009, .014, _pV5capEdge, "cap_button", 10);

// Leg pivots remain at the hips and rotate exactly as the old main.js expects.
function _pV5makeLeg(x, name) {
  const pivot = new T.Group();
  pivot.name = name;
  pivot.position.set(x, .86, 0);
  ch.add(pivot);

  // Rounded, tapered jeans leg.
  const legProfile = [
    new T.Vector2(.075, -.66), new T.Vector2(.078, -.48),
    new T.Vector2(.087, -.28), new T.Vector2(.096, -.07),
    new T.Vector2(.091, -.015)
  ];
  const legGeo = new T.LatheGeometry(legProfile, 18);
  legGeo.scale(1, 1, .82);
  _pV5mesh(pivot, legGeo, _pV5jeans, 0, 0, 0, name + "_jeans");
  // Subtle outer seam and knee stitching.
  _pV5tube(pivot, [[.083,-.16,.055],[.081,-.34,.063],[.073,-.56,.06]],
    .003, _pV5jeansLight, name + "_outer_seam");
  _pV5tube(pivot, [[-.083,-.36,.055],[0,-.37,.067],[.083,-.36,.055]],
    .0025, _pV5jeansLight, name + "_knee_stitch");
  _pV5cylinder(pivot, .078, .078, .035, _pV5jeansDark, 0, -.665, 0,
    name + "_cuff", 18);

  // Black hiking boot: shaped ankle, rounded toe, tread sole and visible laces.
  _pV5ellipsoid(pivot, 0, -.73, .015, .086, .105, .092,
    _pV5bootLeather, name + "_boot_ankle", 18);
  _pV5ellipsoid(pivot, 0, -.79, .105, .092, .066, .155,
    _pV5boot, name + "_boot_toe", 18);
  _pV5ellipsoid(pivot, 0, -.842, .09, .096, .018, .164,
    _pV5sole, name + "_boot_sole", 18);
  _pV5box(pivot, .018, .085, .018, _pV5bootLeather, -.025, -.75, .104,
    name + "_tongue");
  for (let i = 0; i < 4; i++) {
    const yy = -.713 - i * .027;
    _pV5tube(pivot, [[-.034,yy,.137],[0,yy-.009,.151],[.034,yy,.137]],
      .0035, _pV5metal, name + "_lace");
  }
  return pivot;
}
const lL = _pV5makeLeg(-.125, "left_leg");
const lR = _pV5makeLeg(.125, "right_leg");

// Shoulder pivots remain compatible with main.js. Smooth sleeves and bare forearms.
function _pV5makeArm(x, name) {
  const pivot = new T.Group();
  pivot.name = name;
  pivot.position.set(x, 1.345, 0);
  ch.add(pivot);

  _pV5ellipsoid(pivot, 0, -.045, 0, .095, .105, .095,
    _pV5shirtMat, name + "_shoulder", 18);
  _pV5cylinder(pivot, .091, .082, .29, _pV5shirtMat,
    0, -.17, 0, name + "_rolled_sleeve", 18);
  _pV5cylinder(pivot, .085, .085, .035, _pV5shirtBlue,
    0, -.305, 0, name + "_rolled_cuff", 18);
  _pV5ellipsoid(pivot, 0, -.46, 0, .055, .17, .055,
    _pV5skin, name + "_forearm", 18);
  _pV5ellipsoid(pivot, 0, -.625, .012, .058, .072, .045,
    _pV5skinLight, name + "_hand", 16);
  // Individual fingers give the hand a less block-like silhouette.
  for (let i = 0; i < 4; i++) {
    _pV5ellipsoid(pivot, -.033 + i * .022, -.681, .027,
      .009, .035 - (i === 1 || i === 2 ? 0 : .006), .012,
      _pV5skin, name + "_finger", 10);
  }
  _pV5ellipsoid(pivot, -.064, -.632, .035, .016, .043, .018,
    _pV5skinLight, name + "_thumb", 10);
  return pivot;
}
const aL = _pV5makeArm(-.315, "left_arm");
const aR = _pV5makeArm(.315, "right_arm");

// Watch on the left wrist.
_pV5cylinder(aL, .061, .061, .025, _pV5cap, 0, -.535, .005,
  "watch_strap", 16);
_pV5box(aL, .045, .035, .018, _pV5metal, 0, -.535, .054, "watch_face");

// Ensure the whole custom character casts and receives the same shadows as the world.
ch.traverse(o => {
  if (o.isMesh) {
    o.castShadow = true;
    o.receiveShadow = true;
  }
});
