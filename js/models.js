// Pasirenkami .glb modeliai. Jei failo nėra – lieka kaladėlių modelis.
// Modelio reikalavimai: .glb, Y į viršų, automobilio priekis į +Z. Jei pasuktas – keisk rotY (pvz. Math.PI).
const MODELS={car:{file:'assets/models/landcruiser.glb',length:4.9,rotY:0}};
function loadGLB(url,ok){if(!T.GLTFLoader)return;new T.GLTFLoader().load(url,g=>ok(g.scene),undefined,()=>{})}
loadGLB(MODELS.car.file,m=>{
 const sz=new T.Box3().setFromObject(m).getSize(new T.Vector3());m.scale.setScalar(MODELS.car.length/Math.max(sz.x,sz.z));
 const b=new T.Box3().setFromObject(m),c=b.getCenter(new T.Vector3());m.position.set(-c.x,-b.min.y,-c.z);
 const w=new T.Group();w.rotation.y=MODELS.car.rotY;w.add(m);
 m.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
 car.children.forEach(o=>{if(o.isMesh||o.isGroup)o.visible=false});
 car.add(w);
});
