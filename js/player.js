// BUILD CRUISER – detalus stilizuotas žygeivis V2
// Suderinamas su esama main.js animacija: ch, lL, lR, aL, aR.
const ch = new T.Group();
ch.position.set(0, 0, 2);
sc.add(ch);

const mat = (c, rough=0.88) => new T.MeshStandardMaterial({
  color:c, roughness:rough, metalness:0
});
const mats = {
  shirt:mat(0xe8e9e4), shirtShade:mat(0xcbd4d7), plaidBlue:mat(0x52799a),
  plaidDark:mat(0x405d78), plaidLight:mat(0xaebdc5),
  jeans:mat(0x294c72), jeansHi:mat(0x456b91), seam:mat(0x9b805b),
  boots:mat(0x171a1d), bootHi:mat(0x292e32), sole:mat(0x0b0d0f),
  skin:mat(0xc9916e), skinLight:mat(0xe0ad88),
  hair:mat(0x30251f),
  cap:mat(0x292e34), capHi:mat(0x414951),
  metal:mat(0xaaa99f), eye:mat(0xf4eee2), iris:mat(0x49382d)
};

function partBox(parent, name, w,h,d, material, x,y,z, bevel=0) {
  const geo = new T.BoxGeometry(w,h,d);
  const mesh = new T.Mesh(geo, material);
  mesh.name = name;
  mesh.position.set(x,y,z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function partSphere(parent,name,rx,ry,rz,material,x,y,z,seg=12) {
  const mesh = new T.Mesh(new T.SphereGeometry(1,seg,Math.max(8,Math.floor(seg*.7))),material);
  mesh.name=name; mesh.scale.set(rx,ry,rz); mesh.position.set(x,y,z);
  mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function partCylinder(parent,name,rt,rb,h,material,x,y,z,seg=10) {
  const mesh=new T.Mesh(new T.CylinderGeometry(rt,rb,h,seg),material);
  mesh.name=name; mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true;
  parent.add(mesh); return mesh;
}
function line(parent,name,a,b,r,material,seg=8) {
  const A=new T.Vector3(...a), B=new T.Vector3(...b), v=B.clone().sub(A);
  const mesh=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),seg),material);
  mesh.name=name; mesh.position.copy(A.add(B).multiplyScalar(.5));
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}

// Liemuo ir marškinių liemuo. Personažas žiūri į +Z.
partBox(ch,"shirt_torso",.57,.57,.31,mats.shirt,0,1.23,0);
partBox(ch,"shirt_lower_hem",.585,.055,.32,mats.shirtShade,0,.955,0);
partBox(ch,"shirt_collar",.22,.10,.12,mats.shirtShade,0,1.535,.04);
partBox(ch,"shirt_placket",.035,.43,.012,mats.shirtShade,0,1.25,.163);

// Languotas raštas priekyje ir nugaroje, plonos juostos virš audinio.
for (const z of [.163,-.163]) {
  for (const x of [-.22,-.11,0,.11,.22]) {
    partBox(ch,`plaid_v_${z}_${x}`,.012,.52,.009,mats.plaidBlue,x,1.24,z);
  }
  for (const y of [1.02,1.13,1.24,1.35,1.46]) {
    partBox(ch,`plaid_h_${z}_${y}`,.55,.012,.009,mats.plaidLight,0,y,z);
  }
}
// Šoninės languoto audinio juostos.
for (const x of [-.289,.289]) {
  for (const y of [1.08,1.28,1.46]) partBox(ch,`plaid_side_${x}_${y}`,.009,.012,.25,mats.plaidBlue,x,y,0);
}
// Kišenės, atvartai ir sagos.
for (const x of [-.145,.145]) {
  partBox(ch,`shirt_pocket_${x}`,.12,.13,.018,mats.shirtShade,x,1.35,.174);
  partBox(ch,`shirt_pocket_flap_${x}`,.125,.035,.021,mats.plaidBlue,x,1.425,.184);
  partBox(ch,`shirt_pocket_stitch_${x}`,.095,.006,.004,mats.seam,x,1.29,.187);
}
for (const y of [1.08,1.18,1.28,1.38,1.48]) {
  partSphere(ch,`shirt_button_${y}`,.012,.012,.008,mats.metal,.022,y,.176,8);
}

// Džinsų klubai, diržas ir sagtis.
partBox(ch,"jeans_hips",.43,.22,.27,mats.jeans,0,.88,0);
partBox(ch,"belt",.445,.047,.29,mats.boots,0,.985,0);
partBox(ch,"belt_buckle",.075,.065,.018,mats.metal,0,.985,.153);
for (const x of [-.16,.16]) {
  partBox(ch,`front_pocket_${x}`,.105,.105,.012,mats.jeansHi,x,.87,.143);
  partBox(ch,`pocket_stitch_${x}`,.112,.008,.008,mats.seam,x,.815,.151);
}

// Kojų grupės su šlaunimis, blauzdomis ir žygio batais.
// Pivotai išlaiko senos main.js animacijos lL/lR.rotation.x suderinamumą.
function makeLeg(x, label) {
  const g=new T.Group(); g.name=label; g.position.set(x,.82,0); ch.add(g);
  partBox(g,label+"_upper_jeans",.19,.39,.235,mats.jeans,0,-.205,0);
  partBox(g,label+"_lower_jeans",.18,.38,.22,mats.jeans,0,-.585,-.008);
  partBox(g,label+"_knee_panel",.175,.018,.238,mats.jeansHi,0,-.39,.004);
  partBox(g,label+"_hem",.19,.045,.23,mats.jeansHi,0,-.765,0);
  // Batas: storas padas, aulas, apvali nosis ir raišteliai.
  partBox(g,label+"_sole",.225,.075,.37,mats.sole,0,-.845,.045);
  partBox(g,label+"_boot",.205,.19,.32,mats.boots,0,-.735,.045);
  partSphere(g,label+"_toe",.102,.085,.115,mats.bootHi,0,-.77,.17,10);
  partBox(g,label+"_tongue",.105,.11,.035,mats.bootHi,0,-.69,.19);
  for(let i=0;i<4;i++){
    const yy=-.675-i*.032;
    partBox(g,label+"_lace_"+i,.115,.012,.012,mats.metal,0,yy,.213);
  }
  partBox(g,label+"_heel",.19,.10,.085,mats.bootHi,0,-.79,-.105);
  return g;
}
const lL=makeLeg(-.145,"left_leg");
const lR=makeLeg(.145,"right_leg");

// Rankų pivotai – main.js jas jau judina vaikštant ir statant.
function makeArm(x,label) {
  const g=new T.Group(); g.name=label; g.position.set(x,1.46,0); ch.add(g);
  // Marškinių rankovė iki alkūnės.
  partCylinder(g,label+"_sleeve",.105,.092,.30,mats.shirt,0,-.15,0,10);
  partCylinder(g,label+"_rolled_cuff",.096,.096,.055,mats.plaidBlue,0,-.285,0,10);
  // Atvira dilbio dalis ir plaštaka.
  partCylinder(g,label+"_forearm",.061,.052,.29,mats.skin,0,-.455,0,10);
  partSphere(g,label+"_hand",.065,.085,.045,mats.skinLight,0,-.64,.015,10);
  // Pirštų užuomina – trys nedideli elementai.
  for(let i=-1;i<=1;i++) partBox(g,label+"_finger_"+i,.022,.065,.028,mats.skinLight,i*.027,-.69,.045);
  return g;
}
const aL=makeArm(-.34,"left_arm");
const aR=makeArm(.34,"right_arm");

// Kaklas, galva, ausys, veidas.
partCylinder(ch,"neck",.075,.075,.15,mats.skin,0,1.57,0,12);
partSphere(ch,"head",.165,.205,.145,mats.skin,0,1.77,.015,16);
for(const s of [-1,1]) {
  partSphere(ch,`ear_${s}`,.043,.06,.035,mats.skinLight,s*.158,1.77,.015,10);
  partSphere(ch,`eye_white_${s}`,.031,.023,.012,mats.eye,s*.061,1.805,.151,10);
  partSphere(ch,`eye_iris_${s}`,.012,.015,.008,mats.iris,s*.061,1.805,.163,10);
  partBox(ch,`eyebrow_${s}`,.075,.018,.018,mats.hair,s*.061,1.846,.151);
}
// Nosies tiltelis ir galiukas.
partBox(ch,"nose_bridge",.035,.065,.035,mats.skinLight,0,1.77,.155);
partSphere(ch,"nose_tip",.035,.03,.035,mats.skinLight,0,1.745,.177,10);
// Švariai nuskustas žandikaulis – be barzdos ir ūsų.
partSphere(ch,"clean_jaw",.125,.075,.082,mats.skin,0,1.685,.075,14);
// Plaukai ties pakaušiu ir šonais.
partSphere(ch,"hair_back",.165,.19,.12,mats.hair,0,1.79,-.075,12);
for(const s of [-1,1]) partSphere(ch,`hair_side_${s}`,.035,.12,.10,mats.hair,s*.145,1.78,-.005,10);

// Kepurė su snapeliu ATSUKTU ATGAL (-Z).
partSphere(ch,"cap_crown",.17,.105,.16,mats.cap,0,1.94,-.005,12);
partBox(ch,"cap_back_visor",.235,.035,.19,mats.capHi,0,1.91,-.185);
partBox(ch,"cap_adjust_strap",.14,.026,.014,mats.metal,0,1.895,-.105);
partBox(ch,"cap_top_button",.025,.018,.025,mats.capHi,0,2.045,-.005);
for(const x of [-.055,0,.055]) partSphere(ch,`cap_vent_${x}`,.008,.008,.008,mats.metal,x,1.99,.11,6);

// Maža laikrodžio detalė ant kairio riešo.
partBox(aL,"watch_strap",.13,.045,.10,mats.boots,0,-.51,.005);
partBox(aL,"watch_face",.07,.055,.02,mats.metal,0,-.51,.06);

// Pradinis siluetas ir šešėliai.
ch.traverse(o=>{ if(o.isMesh){o.castShadow=true;o.receiveShadow=true;} });
