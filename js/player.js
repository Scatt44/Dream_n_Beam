// BUILD CRUISER – veikėjas V4
// Parašyta pagal tikrą Scatt44/build_cruiser projekto API:
// T=THREE, sc=Scene, M(color), box(w,h,d,color,x,y,z).
// Išsaugomi globalūs vardai ch, lL, lR, aL, aR, kuriuos naudoja main.js.

const ch = new T.Group();
ch.name = "player_character";
ch.position.set(0, 0, 2);
sc.add(ch);

const skinMat = M(0xd6a27e);
const skinLightMat = M(0xe5b48f);
const shirtMat = M(0xecece7);
const shirtBlue = M(0x4d7191);
const shirtLight = M(0xb8c9d4);
const jeansMat = M(0x31577d);
const jeansLight = M(0x52799b);
const bootMat = M(0x171b20);
const bootEdge = M(0x343b42);
const capMat = M(0x242a31);
const capLight = M(0x424b54);
const hairMat = M(0x342a24);
const metalMat = M(0x9da5aa);
const eyeWhite = M(0xf5f0e7);
const eyeIris = M(0x4b392d);

function addBox(parent, w, h, d, material, x, y, z, name) {
  const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), material);
  mesh.name = name || "character_part";
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function addSphere(parent, rx, ry, rz, material, x, y, z, name, seg=14) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, seg, Math.max(8, seg-4)), material);
  mesh.name = name || "character_detail";
  mesh.scale.set(rx, ry, rz);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function addCylinder(parent, rTop, rBottom, height, material, x, y, z, name) {
  const mesh = new T.Mesh(new T.CylinderGeometry(rTop, rBottom, height, 12), material);
  mesh.name = name || "character_cylinder";
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

// Liemuo ir kaklas.
addBox(ch, .55, .58, .31, shirtMat, 0, 1.05, 0, "shirt_torso");
addBox(ch, .56, .045, .32, shirtBlue, 0, .765, 0, "shirt_hem");
addBox(ch, .20, .10, .14, shirtMat, 0, 1.34, .015, "shirt_collar");
addBox(ch, .035, .43, .012, shirtBlue, 0, 1.00, .162, "shirt_placket");

// Languotas raštas ant priekinės ir galinės marškinių dalies.
for (const z of [.161, -.161]) {
  for (const x of [-.21, -.105, 0, .105, .21]) {
    addBox(ch, .012, .53, .008, shirtBlue, x, 1.045, z, "plaid_vertical");
  }
  for (const y of [.82, .925, 1.03, 1.135, 1.24]) {
    addBox(ch, .535, .012, .009, shirtLight, 0, y, z, "plaid_horizontal");
  }
}
// Šoninės langelių juostos.
for (const x of [-.278, .278]) {
  for (const y of [.88, 1.08, 1.25]) {
    addBox(ch, .008, .012, .27, shirtBlue, x, y, 0, "plaid_side");
  }
}
// Kišenės, atvartai ir sagos.
for (const x of [-.145, .145]) {
  addBox(ch, .12, .13, .014, shirtMat, x, 1.17, .174, "shirt_pocket");
  addBox(ch, .125, .035, .018, shirtBlue, x, 1.245, .182, "shirt_pocket_flap");
}
for (const y of [.84, .94, 1.04, 1.14, 1.24]) {
  addSphere(ch, .009, .009, .006, metalMat, .018, y, .174, "shirt_button", 8);
}

// Klubai, diržas ir džinsai.
addBox(ch, .43, .22, .28, jeansMat, 0, .70, 0, "jeans_hips");
addBox(ch, .45, .045, .29, bootMat, 0, .82, 0, "belt");
addBox(ch, .07, .06, .014, metalMat, 0, .82, .15, "belt_buckle");

// Kojos: atskiri pivotai suderinami su lL/lR.rotation.x iš main.js.
function makeLeg(x, name) {
  const pivot = new T.Group();
  pivot.name = name;
  pivot.position.set(x, .70, 0);
  ch.add(pivot);

  addBox(pivot, .19, .38, .235, jeansMat, 0, -.19, 0, name+"_thigh");
  addBox(pivot, .18, .37, .22, jeansMat, 0, -.565, -.005, name+"_shin");
  addBox(pivot, .185, .018, .238, jeansLight, 0, -.38, .005, name+"_knee_seam");
  addBox(pivot, .19, .045, .23, jeansLight, 0, -.745, 0, name+"_cuff");

  // Juodas žygio batas su padu, auliuku ir raišteliais.
  addBox(pivot, .22, .065, .36, bootMat, 0, -.80, .045, name+"_sole");
  addBox(pivot, .205, .17, .30, bootMat, 0, -.72, .035, name+"_boot");
  addSphere(pivot, .103, .075, .105, bootEdge, 0, -.765, .155, name+"_toe", 12);
  addBox(pivot, .10, .10, .025, bootEdge, 0, -.665, .17, name+"_tongue");
  for (let i=0; i<4; i++) {
    addBox(pivot, .105, .009, .012, metalMat, 0, -.65-i*.027, .188, name+"_lace");
  }
  return pivot;
}
const lL = makeLeg(-.145, "left_leg");
const lR = makeLeg(.145, "right_leg");

// Rankos: pivotai suderinami su esama main.js animacija.
function makeArm(x, name) {
  const pivot = new T.Group();
  pivot.name = name;
  pivot.position.set(x, 1.30, 0);
  ch.add(pivot);

  // Viršutinė ranka su trumpa, iki alkūnės atraitota marškinių rankove.
  addCylinder(pivot, .092, .105, .29, shirtMat, 0, -.145, 0, name+"_sleeve");
  addCylinder(pivot, .096, .096, .045, shirtBlue, 0, -.285, 0, name+"_rolled_cuff");
  // Dilbis ir plaštaka.
  addCylinder(pivot, .052, .062, .29, skinMat, 0, -.455, 0, name+"_forearm");
  addSphere(pivot, .057, .075, .045, skinLightMat, 0, -.635, .018, name+"_hand", 10);
  for (let i=-1; i<=1; i++) {
    addBox(pivot, .018, .055, .022, skinLightMat, i*.024, -.69, .045, name+"_finger");
  }
  return pivot;
}
const aL = makeArm(-.335, "left_arm");
const aR = makeArm(.335, "right_arm");

// Kaklas ir galva.
addCylinder(ch, .065, .075, .14, skinMat, 0, 1.39, 0, "neck");
addSphere(ch, .155, .195, .145, skinMat, 0, 1.59, .015, "head", 18);

// Ausys, akys, antakiai, nosis ir burna – švariai nuskustas veidas.
for (const side of [-1, 1]) {
  addSphere(ch, .035, .052, .03, skinLightMat, side*.15, 1.59, .015, "ear", 10);
  addSphere(ch, .027, .021, .012, eyeWhite, side*.058, 1.625, .148, "eye_white", 10);
  addSphere(ch, .010, .014, .007, eyeIris, side*.058, 1.625, .159, "eye_iris", 10);
  addBox(ch, .065, .012, .012, hairMat, side*.058, 1.657, .148, "eyebrow");
}
addBox(ch, .028, .055, .028, skinLightMat, 0, 1.585, .153, "nose_bridge");
addSphere(ch, .026, .022, .025, skinLightMat, 0, 1.56, .17, "nose_tip", 10);
addBox(ch, .055, .008, .008, hairMat, 0, 1.525, .151, "mouth_line");

// Trumpi plaukai ir kepurė.
addSphere(ch, .15, .15, .12, hairMat, 0, 1.65, -.065, "hair_back", 14);
for (const side of [-1, 1]) {
  addSphere(ch, .027, .09, .085, hairMat, side*.14, 1.61, -.005, "hair_side", 10);
}
addSphere(ch, .16, .09, .15, capMat, 0, 1.765, -.005, "backward_cap_crown", 14);
// Snapelis nukreiptas atgal (-Z), ne į veidą.
addBox(ch, .22, .028, .15, capLight, 0, 1.735, -.17, "backward_cap_visor");
addBox(ch, .12, .018, .012, metalMat, 0, 1.72, -.095, "cap_adjuster");
addSphere(ch, .018, .012, .018, capLight, 0, 1.855, -.005, "cap_button", 8);

// Laikrodis ant kairio riešo.
addBox(aL, .12, .035, .085, bootMat, 0, -.51, .01, "watch_strap");
addBox(aL, .065, .045, .018, metalMat, 0, -.51, .058, "watch_face");

// Visi modelio elementai meta ir priima šešėlius.
ch.traverse(o => {
  if (o.isMesh) {
    o.castShadow = true;
    o.receiveShadow = true;
  }
});
