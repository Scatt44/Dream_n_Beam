// Gamtos atnaujinimas – 2 lygis (suderintas su esamu build_cruiser projektu).
// Naudoja jau įkeltus globalius T, sc, R, mobile ir palieka obs kolizijų masyvą.
const obs=[];
function seeded(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const rnd=seeded(4407);
const _g2dummy=new T.Object3D();
const _g2time=()=>performance.now()*.001;

// Žemė: lokali tekstūra, be išorinių vaizdų ar bibliotekų.
function groundTexture(){
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
 x.fillStyle='#789e58';x.fillRect(0,0,512,512);
 for(let i=0;i<19000;i++){
  const v=72+rnd()*78;x.fillStyle=`rgba(${28+(v*.38)|0},${v|0},${25+rnd()*26|0},${.10+rnd()*.22})`;
  const r=.5+rnd()*2.3;x.beginPath();x.arc(rnd()*512,rnd()*512,r,0,Math.PI*2);x.fill();
 }
 for(let i=0;i<130;i++){x.strokeStyle='rgba(34,72,29,.12)';x.lineWidth=1+rnd()*2;x.beginPath();let a=rnd()*512,b=rnd()*512;x.moveTo(a,b);x.lineTo(a+rnd()*30-15,b+rnd()*30-15);x.stroke()}
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(9,9);
 tex.anisotropy=Math.min(6,R.capabilities.getMaxAnisotropy());return tex;
}
const groundMat=new T.MeshStandardMaterial({map:groundTexture(),color:0xffffff,roughness:1});
const gr=new T.Mesh(new T.PlaneGeometry(300,300),groundMat);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);

// Išsaugoma ankstesnė kiemo ir tako vieta bei geometrija.
const yard=new T.Mesh(new T.PlaneGeometry(14,12),new T.MeshStandardMaterial({color:0xb6a17d,roughness:1}));
yard.rotation.x=-Math.PI/2;yard.position.set(0,.012,-12);yard.receiveShadow=true;sc.add(yard);
const pathMat=new T.MeshStandardMaterial({color:0xc8b99b,roughness:1});
const path=new T.Mesh(new T.PlaneGeometry(3.2,18),pathMat);path.rotation.x=-Math.PI/2;path.position.set(0,.018,-1);path.receiveShadow=true;sc.add(path);

// Vėjo siūbuojami žolės kuokštai: 2 kryžminiai lapeliai, instancing.
const _g2blade=new T.BufferGeometry();
_g2blade.setAttribute('position',new T.Float32BufferAttribute([
 -.065,0,0, .065,0,0, .018,.58,0,
 0,0,-.065, 0,0,.065, 0,.48,.018
],3));
_g2blade.setIndex([0,1,2,3,4,5]);_g2blade.computeVertexNormals();
const _g2grassMat=new T.MeshStandardMaterial({color:0x5c9845,roughness:1,side:T.DoubleSide});
const _g2grassN=mobile?1550:2850;
const _g2grass=new T.InstancedMesh(_g2blade,_g2grassMat,_g2grassN);
const _g2grassData=[];
let _g2gp=0;
for(let i=0;i<_g2grassN*3&&_g2gp<_g2grassN;i++){
 const x=(rnd()-.5)*145,z=(rnd()-.5)*145-8;
 if(Math.hypot(x,z+12)<10||Math.hypot(x,z)<4)continue;
 const s=.65+rnd()*1.05;
 _g2grassData.push({x,z,s,rot:rnd()*6.28,phase:rnd()*6.28,amp:.025+rnd()*.055});
 _g2dummy.position.set(x,.015,z);_g2dummy.rotation.set(0,_g2grassData[_g2grassData.length-1].rot,0);
 _g2dummy.scale.set(s,s,s);_g2dummy.updateMatrix();_g2grass.setMatrixAt(_g2gp++,_g2dummy.matrix);
}
_g2grass.count=_g2gp;_g2grass.receiveShadow=true;sc.add(_g2grass);
_g2grass.onBeforeRender=()=>{
 const t=_g2time();
 for(let i=0;i<_g2grassData.length;i++){
  const b=_g2grassData[i];_g2dummy.position.set(b.x,.015,b.z);
  _g2dummy.rotation.set(0,b.rot,Math.sin(t*1.55+b.phase)*b.amp);
  _g2dummy.scale.set(b.s,b.s,b.s);_g2dummy.updateMatrix();_g2grass.setMatrixAt(i,_g2dummy.matrix);
 }
 _g2grass.instanceMatrix.needsUpdate=true;
};

// Medžių geometrijos: pušys, lapuočiai ir beržai. Bendri mesh'ai mažina apkrovą.
const trunkGeo=new T.CylinderGeometry(.16,.28,2.6,7);trunkGeo.translate(0,1.3,0);
const crownGeo1=new T.ConeGeometry(1.35,2.7,7);crownGeo1.translate(0,2.8,0);
const crownGeo2=new T.ConeGeometry(1.05,2.3,7);crownGeo2.translate(0,4.05,0);
const _g2roundGeo=new T.IcosahedronGeometry(1.12,1);_g2roundGeo.translate(0,3.05,0);
const _g2roundGeo2=new T.IcosahedronGeometry(.82,1);_g2roundGeo2.translate(.62,3.45,.08);
const _g2birchGeo=new T.CylinderGeometry(.13,.19,3.1,7);_g2birchGeo.translate(0,1.55,0);
const trunkMat=new T.MeshStandardMaterial({color:0x765033,roughness:1});
const _g2birchMat=new T.MeshStandardMaterial({color:0xe6dfc9,roughness:1});
const leafMats=[0x347344,0x3e8248,0x4b8c4c,0x2e6840].map(c=>new T.MeshStandardMaterial({color:c,roughness:1}));
const _g2broadMat=[0x4e9144,0x5c9d4d,0x3e7f3e,0x70a94e].map(c=>new T.MeshStandardMaterial({color:c,roughness:1}));
const treeN=mobile?38:68;
const trunks=new T.InstancedMesh(trunkGeo,trunkMat,treeN);
const crowns=new T.InstancedMesh(crownGeo1,leafMats[0],treeN);
const tops=new T.InstancedMesh(crownGeo2,leafMats[0],treeN);
const _g2broad=new T.InstancedMesh(_g2roundGeo,_g2broadMat[0],treeN);
const _g2broad2=new T.InstancedMesh(_g2roundGeo2,_g2broadMat[0],treeN);
const _g2birch=new T.InstancedMesh(_g2birchGeo,_g2birchMat,treeN);
const _g2treeData=[];let treeIndex=0;
for(let i=0;i<treeN*4&&treeIndex<treeN;i++){
 const a=rnd()*Math.PI*2,r=15+rnd()*62,x=Math.cos(a)*r,z=Math.sin(a)*r-7;
 if(Math.hypot(x,z+12)<15||Math.hypot(x,z)<9)continue;
 const roll=rnd(),kind=roll<.55?0:roll<.82?1:2,s=.72+rnd()*.68,rot=rnd()*6.28;
 _g2dummy.position.set(x,0,z);_g2dummy.rotation.set(0,rot,0);_g2dummy.scale.set(s,s,s);_g2dummy.updateMatrix();
 if(kind===0){
  trunks.setMatrixAt(treeIndex,_g2dummy.matrix);crowns.setMatrixAt(treeIndex,_g2dummy.matrix);tops.setMatrixAt(treeIndex,_g2dummy.matrix);
  const col=new T.Color([0x347344,0x3e8248,0x4b8c4c,0x2e6840][Math.floor(rnd()*4)]);
  crowns.setColorAt(treeIndex,col);tops.setColorAt(treeIndex,col);
 }else if(kind===1){
  trunks.setMatrixAt(treeIndex,_g2dummy.matrix);_g2broad.setMatrixAt(treeIndex,_g2dummy.matrix);_g2broad2.setMatrixAt(treeIndex,_g2dummy.matrix);
  const col=new T.Color([0x4e9144,0x5c9d4d,0x3e7f3e,0x70a94e][Math.floor(rnd()*4)]);
  _g2broad.setColorAt(treeIndex,col);_g2broad2.setColorAt(treeIndex,col);
 }else{
  _g2birch.setMatrixAt(treeIndex,_g2dummy.matrix);_g2broad.setMatrixAt(treeIndex,_g2dummy.matrix);_g2broad2.setMatrixAt(treeIndex,_g2dummy.matrix);
  const col=new T.Color(0x72aa50);_g2broad.setColorAt(treeIndex,col);_g2broad2.setColorAt(treeIndex,col);
 }
 _g2treeData.push({x,z,s,rot,kind,phase:rnd()*6.28});obs.push([x,z,kind===0?s:1.15*s]);treeIndex++;
}
for(const m of [trunks,crowns,tops,_g2broad,_g2broad2,_g2birch]){m.count=treeIndex;m.castShadow=true;m.receiveShadow=true;sc.add(m)}
// Lapuočių lajos švelniai juda; pušys lieka stabilios.
_g2broad.onBeforeRender=()=>{
 const t=_g2time();
 for(let i=0;i<_g2treeData.length;i++){const b=_g2treeData[i];if(b.kind===0)continue;
  _g2dummy.position.set(b.x,0,b.z);_g2dummy.rotation.set(0,b.rot,Math.sin(t*.65+b.phase)*.012);
  _g2dummy.scale.set(b.s,b.s,b.s);_g2dummy.updateMatrix();_g2broad.setMatrixAt(i,_g2dummy.matrix);_g2broad2.setMatrixAt(i,_g2dummy.matrix)}
 _g2broad.instanceMatrix.needsUpdate=true;_g2broad2.instanceMatrix.needsUpdate=true;
};

// Krūmai su uogomis. Mažas kiekis atskirų uogų, be išorinių resursų.
const bushGeo=new T.IcosahedronGeometry(1,1);
const bushMat=new T.MeshStandardMaterial({color:0x4f8745,roughness:1});
const _g2bushColors=[0x4f8745,0x5c9849,0x477d40,0x6b9c4a].map(c=>new T.MeshStandardMaterial({color:c,roughness:1}));
const _g2berryGeo=new T.SphereGeometry(.075,7,6),_g2berryMat=new T.MeshStandardMaterial({color:0xb72f45,roughness:.7});
const _g2bushN=mobile?24:42;
for(let i=0;i<_g2bushN;i++){
 const a=rnd()*Math.PI*2,r=12+rnd()*58,x=Math.cos(a)*r,z=Math.sin(a)*r-7;
 if(Math.hypot(x,z+12)<14||Math.hypot(x,z)<8)continue;
 const s=.5+rnd()*.65,b=new T.Mesh(bushGeo,_g2bushColors[i%4]);
 b.position.set(x,s*.55,z);b.scale.set(s*1.35,s*.9,s);b.rotation.y=rnd()*6.28;b.castShadow=true;b.receiveShadow=true;sc.add(b);obs.push([x,z,s*.7]);
 if(i%2===0)for(let j=0;j<3;j++){const berry=new T.Mesh(_g2berryGeo,_g2berryMat);berry.position.set(x+(rnd()-.5)*s,z*0+s*.8+rnd()*.25,z+(rnd()-.5)*s);berry.castShadow=false;sc.add(berry)}
}

// Spalvotos lauko gėlės: žiedlapiai ir geltoni centrai.
const _g2stemGeo=new T.CylinderGeometry(.012,.018,.25,5);
const _g2petalGeo=new T.SphereGeometry(.075,7,5),_g2centerGeo=new T.SphereGeometry(.04,7,5);
const _g2stemMat=new T.MeshStandardMaterial({color:0x3f7f39,roughness:1});
const _g2petalMats=[0xffffff,0xffd34e,0xe58ac1,0x9c83dc,0xf18b62].map(c=>new T.MeshStandardMaterial({color:c,roughness:.9}));
const _g2centerMat=new T.MeshStandardMaterial({color:0xf4c84a,roughness:.8});
const _g2flowerN=mobile?78:145;
for(let i=0;i<_g2flowerN;i++){
 const a=rnd()*Math.PI*2,r=5+rnd()*60,x=Math.cos(a)*r,z=Math.sin(a)*r-7;
 if(Math.hypot(x,z+12)<11||Math.hypot(x,z)<4)continue;
 const h=.18+rnd()*.22,g=new T.Group();g.position.set(x,0,z);
 const stem=new T.Mesh(_g2stemGeo,_g2stemMat);stem.position.y=h*.5;g.add(stem);
 const head=new T.Group();head.position.y=h+.12;g.add(head);
 const pm=_g2petalMats[Math.floor(rnd()*_g2petalMats.length)];
 for(let k=0;k<5;k++){const an=k*Math.PI*2/5,p=new T.Mesh(_g2petalGeo,pm);p.position.set(Math.cos(an)*.085,0,Math.sin(an)*.085);p.scale.y=.7;head.add(p)}
 head.add(new T.Mesh(_g2centerGeo,_g2centerMat));g.rotation.y=rnd()*6.28;g.scale.setScalar(.75+rnd()*.65);sc.add(g);
}

// Samanoti akmenys – akmens tūris ir žalias samanų lopas.
const rockGeo=new T.DodecahedronGeometry(1,0);
const rockMat=new T.MeshStandardMaterial({color:0x858b80,roughness:1});
const _g2mossMat=new T.MeshStandardMaterial({color:0x527b43,roughness:1});
const _g2mossGeo=new T.SphereGeometry(.42,8,5);
const _g2rockN=mobile?24:40;
for(let i=0;i<_g2rockN;i++){
 const a=rnd()*Math.PI*2,r=10+rnd()*60,x=Math.cos(a)*r,z=Math.sin(a)*r-7;
 if(Math.hypot(x,z+12)<13||Math.hypot(x,z)<7)continue;
 const s=.38+rnd()*.82,rock=new T.Mesh(rockGeo,rockMat);
 rock.position.set(x,s*.48,z);rock.scale.set(s*1.35,s*.8,s);rock.rotation.set(rnd()*.3,rnd()*6.28,rnd()*.25);
 rock.castShadow=true;rock.receiveShadow=true;sc.add(rock);
 const moss=new T.Mesh(_g2mossGeo,_g2mossMat);moss.position.set(x-s*.2,s*.92,z-s*.12);moss.scale.set(s*.9,.18,s*.68);moss.rotation.y=rnd()*6.28;sc.add(moss);obs.push([x,z,s*.65]);
}

// Tolimas miškas – mažesni, nešešėliuojami medžiai horizonte.
const _g2farN=mobile?44:76;
const _g2farTrunk=new T.InstancedMesh(trunkGeo,trunkMat,_g2farN);
const _g2farCrown=new T.InstancedMesh(crownGeo1,leafMats[0],_g2farN);
for(let i=0;i<_g2farN;i++){
 const a=rnd()*Math.PI*2,r=70+rnd()*48,x=Math.cos(a)*r,z=Math.sin(a)*r-7,s=.35+rnd()*.35;
 _g2dummy.position.set(x,0,z);_g2dummy.rotation.set(0,rnd()*6.28,0);_g2dummy.scale.set(s,s,s);_g2dummy.updateMatrix();
 _g2farTrunk.setMatrixAt(i,_g2dummy.matrix);_g2farCrown.setMatrixAt(i,_g2dummy.matrix);
 _g2farCrown.setColorAt(i,new T.Color([0x347344,0x3e8248,0x4b8c4c][i%3]));
}
_g2farTrunk.castShadow=false;_g2farCrown.castShadow=false;sc.add(_g2farTrunk,_g2farCrown);
