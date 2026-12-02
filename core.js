// Pagrindinė scena ir grafikos nustatymai – optimizuota telefonams ir kompiuteriams.
if(typeof THREE==='undefined'){document.getElementById('hint').textContent='Nepavyko įkelti 3D bibliotekos (three.js). Patikrink internetą arba įdėk libs/three.min.js.';throw new Error('no three')}
const T=THREE,$=id=>document.getElementById(id),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const mobile=matchMedia('(max-width: 700px), (pointer: coarse)').matches;
let R;try{R=new T.WebGLRenderer({antialias:!mobile,alpha:false,powerPreference:'high-performance'})}catch(e){$('hint').textContent='Šioje naršyklėje neveikia WebGL (3D). Pabandyk Chrome arba įjunk aparatinį spartinimą.';throw e}
R.setPixelRatio(Math.min(devicePixelRatio,mobile?1.35:1.8));R.setSize(innerWidth,innerHeight);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
if('outputEncoding' in R)R.outputEncoding=T.sRGBEncoding;
// Low-poly stilius: be ACES tonų suspaudimo, kad spalvos liktų sodrios ir aiškios.
if('toneMapping' in R){R.toneMapping=T.NoToneMapping}
document.body.prepend(R.domElement);
const sky=new T.Color(0x8ccdf0);const sc=new T.Scene();sc.background=sky;sc.fog=new T.Fog(0x8ccdf0, mobile?38:50, mobile?118:155);
const cam=new T.PerspectiveCamera(60,innerWidth/innerHeight,.1,240);
const hemi=new T.HemisphereLight(0xeaf6ff,0x7a9a55,.5);sc.add(hemi);
const sun=new T.DirectionalLight(0xfff2d8,.68);sun.position.set(30,55,20);sun.castShadow=true;sun.shadow.mapSize.set(mobile?1024:1536,mobile?1024:1536);sun.shadow.camera.left=sun.shadow.camera.bottom=-32;sun.shadow.camera.right=sun.shadow.camera.top=32;sun.shadow.camera.near=1;sun.shadow.camera.far=145;sun.shadow.bias=-.00035;sun.shadow.radius=3;sc.add(sun);sc.add(sun.target);
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setPixelRatio(Math.min(devicePixelRatio,mobile?1.35:1.8))});
// sRGB spalvos (hex) paverčiamos į tiesinę erdvę, kad ekrane atrodytų kaip užrašyta, o ne blyškios.
const lin=c=>new T.Color(c).convertSRGBToLinear();
const M=c=>new T.MeshStandardMaterial({color:lin(c),roughness:.88,metalness:0});
function box(w,h,d,c,x,y,z){const g=new T.BoxGeometry(w,h,d);g.translate(0,h/2,0);const m=new T.Mesh(g,M(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;return m}
