// BUILD CRUISER — HILLY WORLD + BULLDOZER TERRAIN DEFORMATION
'use strict';
const obs = [];
const _terrainFlattenZones = [];
const _terrainZoneBuckets = new Map();
function _terrainZoneBucketKey(x,z){return Math.floor(x/8)+','+Math.floor(z/8);}
function _terrainRebuildZoneBuckets(){
  _terrainZoneBuckets.clear();
  for(const zone of _terrainFlattenZones){
    const key=_terrainZoneBucketKey(zone.x,zone.z);
    if(!_terrainZoneBuckets.has(key)) _terrainZoneBuckets.set(key,[]);
    _terrainZoneBuckets.get(key).push(zone);
  }
}
function _terrainBaseHeight(x,z){
  // Broad natural hills plus smaller rolling undulations.
  if(Math.abs(x)<8.5 && z>-19.5 && z<-5.0) return 0; // level building plot
  const broad = 1.05*Math.sin(x*.043+z*.021)*Math.cos(z*.037-x*.018);
  const rolling = .42*Math.sin(x*.095+1.2)*Math.sin(z*.082-.7);
  const hillA = 1.35*Math.exp(-(((x-24)/17)**2+((z-13)/22)**2));
  const hillB = 1.10*Math.exp(-(((x+37)/20)**2+((z+28)/18)**2));
  return Math.max(-.35, broad+rolling+hillA+hillB);
}
function terrainHeight(x,z){
  let h=_terrainBaseHeight(x,z);
  // Kiekvienas pravažiavimas palieka atskirą lyginimo lopą.
  // Naujesni lopai švelniai koreguoja ankstesnius, todėl kelias gali sekti kalno reljefą.
  const cx=Math.floor(x/8), cz=Math.floor(z/8);
  for(let bx=cx-1;bx<=cx+1;bx++) for(let bz=cz-1;bz<=cz+1;bz++){
    const bucket=_terrainZoneBuckets.get(bx+','+bz);
    if(!bucket) continue;
    for(const zone of bucket){
      const d=Math.hypot(x-zone.x,z-zone.z);
      const inner=zone.r, target=Number.isFinite(zone.height)?zone.height:0;
      const outer=zone.r+2.0;
      if(d<=inner) h=target;
      else if(d<outer){
        const t=(d-inner)/(outer-inner);
        const smooth=t*t*(3-2*t);
        h=target+(h-target)*smooth;
      }
    }
  }
  return h;
}
function flattenTerrainAt(x,z,radius=2.35,targetHeight=0){
  targetHeight=Number.isFinite(targetHeight)?targetHeight:0;
  // Nejudiname vieno seno zonos centro: atskiri lopai padengia visą buldozerio kelią.
  const zone={x,z,r:radius,height:targetHeight};
  _terrainFlattenZones.push(zone);
  const key=_terrainZoneBucketKey(x,z);
  if(!_terrainZoneBuckets.has(key)) _terrainZoneBuckets.set(key,[]);
  _terrainZoneBuckets.get(key).push(zone);
  if(_terrainFlattenZones.length>2200){
    _terrainFlattenZones.splice(0,300);
    _terrainRebuildZoneBuckets();
  }
  // Atnaujiname tik vietinę tinklo dalį, bet visą peilio darbinį plotį.
  const pos=gr.geometry.attributes.position, n=pos.count, reach=radius+2.2;
  for(let i=0;i<n;i++){
    const wx=pos.getX(i), wz=-pos.getY(i);
    if(Math.abs(wx-x)>reach||Math.abs(wz-z)>reach) continue;
    pos.setZ(i,terrainHeight(wx,wz)+.025);
  }
  pos.needsUpdate=true;
  gr.geometry.computeVertexNormals();
}
function worldRandFactory(seed){let s=seed>>>0;return()=>((s=(s*1664525+1013904223)>>>0)/4294967296)}
const _worldRand=worldRandFactory(6042026);
function makeGroundTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#66804d';ctx.fillRect(0,0,512,512);
 for(let i=0;i<24000;i++){const g=75+_worldRand()*58,a=.07+_worldRand()*.15;ctx.fillStyle=`rgba(${Math.floor(42+_worldRand()*24)},${Math.floor(g)},${Math.floor(31+_worldRand()*20)},${a})`;const r=.5+_worldRand()*2.2;ctx.beginPath();ctx.arc(_worldRand()*512,_worldRand()*512,r,0,Math.PI*2);ctx.fill()}
 for(let i=0;i<1450;i++){const x=_worldRand()*512,y=_worldRand()*512,len=2+_worldRand()*9;ctx.strokeStyle=`rgba(34,${85+Math.floor(_worldRand()*45)},27,${.08+_worldRand()*.12})`;ctx.lineWidth=.6+_worldRand()*1.1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(_worldRand()-.5)*len,y-len);ctx.stroke()}
 const texture=new T.CanvasTexture(canvas);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(20,20);texture.anisotropy=Math.min(4,R.capabilities.getMaxAnisotropy());if('encoding'in texture)texture.encoding=T.sRGBEncoding;return texture;
}
function worldMat(color,roughness=1){return new T.MeshStandardMaterial({color:lin(color),roughness,metalness:0})}
// Low-poly žemė: rečiau išdėstyti trikampiai, plokščias šešėliavimas ir kiekvieno trikampio sava žalia spalva.
const groundGeo0=new T.PlaneGeometry(300,300,150,150);
const gp0=groundGeo0.attributes.position;
for(let i=0;i<gp0.count;i++){const x=gp0.getX(i),z=-gp0.getY(i);gp0.setZ(i,terrainHeight(x,z)+.025)}
const groundGeo=groundGeo0.toNonIndexed();groundGeo.deleteAttribute('uv');
const gp=groundGeo.attributes.position,gcol=new Float32Array(gp.count*3);
{const lo=lin(0x4f8f3a),hi=lin(0x8cc65a),c=new T.Color();
 for(let i=0;i<gp.count;i+=3){
  const h=(gp.getZ(i)+gp.getZ(i+1)+gp.getZ(i+2))/3,t=cl((h+.3)/2.1,0,1);
  c.copy(lo).lerp(hi,t).multiplyScalar(.86+_worldRand()*.28);
  for(let j=0;j<3;j++){gcol[(i+j)*3]=c.r;gcol[(i+j)*3+1]=c.g;gcol[(i+j)*3+2]=c.b}
 }}
groundGeo.setAttribute('color',new T.BufferAttribute(gcol,3));
gp.needsUpdate=true;groundGeo.computeVertexNormals();
const groundMaterial=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,metalness:0});
const gr=new T.Mesh(groundGeo,groundMaterial);gr.name='world-ground';gr.rotation.x=-Math.PI/2;gr.position.y=-.025;gr.receiveShadow=true;sc.add(gr);
const yard=new T.Mesh(new T.PlaneGeometry(14,12),worldMat(0x96866f));yard.name='building-yard';yard.rotation.x=-Math.PI/2;yard.position.set(0,.006,-12);yard.receiveShadow=true;yard.visible=false;sc.add(yard);
const path=new T.Mesh(new T.PlaneGeometry(3.2,18),worldMat(0xa99b82));path.name='building-path';path.rotation.x=-Math.PI/2;path.position.set(0,.009,-1);path.visible=false;path.receiveShadow=true;sc.add(path);
