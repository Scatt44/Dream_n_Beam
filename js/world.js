// Procedūrinis, stilizuotas pasaulis: tekstūruota žemė, žolė, medžiai, krūmai ir akmenys.
const obs=[];
function seeded(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const rnd=seeded(4407);
// Žemės tekstūra piešiama lokaliai – nereikia jokių išorinių paveikslėlių.
function groundTexture(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#719d55';x.fillRect(0,0,512,512);
 for(let i=0;i<18000;i++){const v=Math.floor(75+rnd()*75);x.fillStyle=`rgba(${35+v*.35|0},${v},${28+rnd()*25|0},${.12+rnd()*.22})`;const r=.5+rnd()*2.5;x.beginPath();x.arc(rnd()*512,rnd()*512,r,0,Math.PI*2);x.fill()}
 for(let i=0;i<90;i++){x.strokeStyle='rgba(38,75,35,.10)';x.lineWidth=1+rnd()*2;x.beginPath();const a=rnd()*512,b=rnd()*512;x.moveTo(a,b);x.lineTo(a+rnd()*24-12,b+rnd()*24-12);x.stroke()}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(9,9);t.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy());return t}
const groundMat=new T.MeshStandardMaterial({map:groundTexture(),color:0xffffff,roughness:1});
const gr=new T.Mesh(new T.PlaneGeometry(300,300),groundMat);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);
// Kiemo žvyrkelis ir dekoratyviniai pakraščiai.
const yard=new T.Mesh(new T.PlaneGeometry(14,12),new T.MeshStandardMaterial({color:0xb6a17d,roughness:1}));yard.rotation.x=-Math.PI/2;yard.position.set(0,.012,-12);yard.receiveShadow=true;sc.add(yard);
const pathMat=new T.MeshStandardMaterial({color:0xc8b99b,roughness:1});
const path=new T.Mesh(new T.PlaneGeometry(3.2,18),pathMat);path.rotation.x=-Math.PI/2;path.position.set(0,.018,-1);path.receiveShadow=true;sc.add(path);
// Žolės kuokštai – instanced mesh, kad didelis kiekis išliktų našus.
const grassGeo=new T.ConeGeometry(.075,.42,3);grassGeo.translate(0,.21,0);const grassMat=new T.MeshStandardMaterial({color:0x568b43,roughness:1,side:T.DoubleSide});
const grassCount=matchMedia('(max-width: 700px), (pointer: coarse)').matches?1700:3300;const grass=new T.InstancedMesh(grassGeo,grassMat,grassCount);const dummy=new T.Object3D();let placed=0;
for(let i=0;i<grassCount*2&&placed<grassCount;i++){const x=(rnd()-.5)*145,z=(rnd()-.5)*145-8;if(Math.hypot(x,z+12)<10||Math.hypot(x,z)<4)continue;dummy.position.set(x,.015,z);dummy.rotation.y=rnd()*Math.PI;const s=.55+rnd()*.9;dummy.scale.set(s,s,s);dummy.updateMatrix();grass.setMatrixAt(placed++,dummy.matrix)}grass.count=placed;grass.receiveShadow=true;sc.add(grass);
// Medžiai: bendros geometrijos instancijos, keli žalios spalvos atspalviai.
const trunkGeo=new T.CylinderGeometry(.16,.28,2.6,7);trunkGeo.translate(0,1.3,0);const crownGeo1=new T.ConeGeometry(1.35,2.7,7);crownGeo1.translate(0,2.8,0);const crownGeo2=new T.ConeGeometry(1.05,2.3,7);crownGeo2.translate(0,4.05,0);
const trunkMat=new T.MeshStandardMaterial({color:0x765033,roughness:1});const leafMats=[0x347344,0x3e8248,0x4b8c4c,0x2e6840].map(c=>new T.MeshStandardMaterial({color:c,roughness:1}));
const treeN=mobile?42:72,trunks=new T.InstancedMesh(trunkGeo,trunkMat,treeN),crowns=new T.InstancedMesh(crownGeo1,leafMats[0],treeN),tops=new T.InstancedMesh(crownGeo2,leafMats[0],treeN);
let treeIndex=0;for(let i=0;i<treeN*3&&treeIndex<treeN;i++){const a=rnd()*Math.PI*2,r=15+rnd()*58,x=Math.cos(a)*r,z=Math.sin(a)*r-7;if(Math.hypot(x,z+12)<15||Math.hypot(x,z)<9)continue;const s=.72+rnd()*.65;dummy.position.set(x,0,z);dummy.rotation.set(0,rnd()*6.28,0);dummy.scale.set(s,s,s);dummy.updateMatrix();trunks.setMatrixAt(treeIndex,dummy.matrix);const k=Math.floor(rnd()*4);crowns.setMatrixAt(treeIndex,dummy.matrix);tops.setMatrixAt(treeIndex,dummy.matrix);crowns.setColorAt(treeIndex,new T.Color([0x347344,0x3e8248,0x4b8c4c,0x2e6840][k]));tops.setColorAt(treeIndex,new T.Color([0x347344,0x3e8248,0x4b8c4c,0x2e6840][k]));obs.push([x,z,1.0*s]);treeIndex++}
trunks.count=treeIndex;trunks.castShadow=true;trunks.receiveShadow=true;crowns.count=treeIndex;tops.count=treeIndex;crowns.castShadow=true;tops.castShadow=true;sc.add(trunks,crowns,tops)
// Krūmai ir akmenys – atskiri objektai su paprasta kolizija.
const bushGeo=new T.IcosahedronGeometry(1,1),bushMat=new T.MeshStandardMaterial({color:0x4f8745,roughness:1});const rockGeo=new T.DodecahedronGeometry(1,0),rockMat=new T.MeshStandardMaterial({color:0x858b80,roughness:1});
for(let i=0;i<(mobile?30:55);i++){const a=rnd()*Math.PI*2,r=12+rnd()*58,x=Math.cos(a)*r,z=Math.sin(a)*r-7;if(Math.hypot(x,z+12)<14||Math.hypot(x,z)<8)continue;const isRock=i%3===0,s=.45+rnd()*.8,m=new T.Mesh(isRock?rockGeo:bushGeo,isRock?rockMat:bushMat);m.position.set(x,s*.45,z);m.scale.set(s*1.3,s*.8,s);m.rotation.y=rnd()*6.28;m.castShadow=true;m.receiveShadow=true;sc.add(m);obs.push([x,z,s*.7])}
