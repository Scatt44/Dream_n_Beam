
if(typeof THREE==='undefined'){document.getElementById('hint').textContent='Nepavyko įkelti 3D bibliotekos (three.js). Patikrink internetą arba įdėk libs/three.min.js.';throw new Error('no three')}
const T=THREE,$=id=>document.getElementById(id),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
let R;try{R=new T.WebGLRenderer({antialias:true})}catch(e){$('hint').textContent='Šioje naršyklėje neveikia WebGL (3D). Pabandyk Chrome arba įjunk aparatinį spartinimą.';throw e}R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(innerWidth,innerHeight);document.body.prepend(R.domElement);
const sc=new T.Scene();sc.background=new T.Color(0x9fd0f0);sc.fog=new T.Fog(0x9fd0f0,35,100);
const cam=new T.PerspectiveCamera(60,innerWidth/innerHeight,.1,200);
sc.add(new T.HemisphereLight(0xffffff,0x5a7a48,.95));
const sun=new T.DirectionalLight(0xfff2d6,.8);sun.position.set(30,50,20);sc.add(sun);
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()});
const M=c=>new T.MeshLambertMaterial({color:c});
function box(w,h,d,c,x,y,z){const g=new T.BoxGeometry(w,h,d);g.translate(0,h/2,0);const m=new T.Mesh(g,M(c));m.position.set(x,y,z);return m}
