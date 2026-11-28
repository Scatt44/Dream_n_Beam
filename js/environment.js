// garsas, dulkės, diena/naktis, spalvos
let thrv=0,tod=.25,kk=1,AC,osc,og,flt,di=0,dacc=0,pi=0;
function audStart(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();osc=AC.createOscillator();osc.type='sawtooth';flt=AC.createBiquadFilter();flt.type='lowpass';og=AC.createGain();og.gain.value=0;osc.connect(flt);flt.connect(og);og.connect(AC.destination);osc.start()}catch(e){AC=null}}
const hemiLight=sc.children.find(o=>o.isHemisphereLight),bgc=new T.Color(),nc=new T.Color(0x0a1022),dc=new T.Color(0x9fd0f0);
const hl=[-.75,.75].map(x=>{const l=new T.SpotLight(0xfff0c8,0,45,.5,.55,1);l.position.set(x,.9,2.3);const t=new T.Object3D();t.position.set(x,.2,14);car.add(l,t);l.target=t;return l});
const dust=[],dgm=new T.SphereGeometry(.25,6,5);
for(let i=0;i<40;i++){const m=new T.Mesh(dgm,new T.MeshBasicMaterial({color:0xc9b48a,transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.userData={l:0,life:1,v:[0,0,0]};sc.add(m);dust.push(m)}
function envUpd(dt){
 tod=(tod+dt/240)%1;const s=Math.sin(tod*6.283);kk=cl(.5+s*.9,0,1);
 bgc.lerpColors(nc,dc,kk);sc.background.copy(bgc);sc.fog.color.copy(bgc);
 hemiLight.intensity=.32+.63*kk;sun.intensity=.85*kk;sun.position.set(Math.cos(tod*6.283)*40,10+Math.abs(s)*45,20);
 hl[0].intensity=hl[1].intensity=(inCar&&kk<.5)?2.4:0;$('dn').textContent=kk<.5?'☀️':'🌙';
 if(AC){const a=Math.abs(spd),g=Math.min(4,Math.floor(a/6)),n=AC.currentTime;osc.frequency.setTargetAtTime(55+(a-g*6)*9+g*10+thrv*15,n,.05);flt.frequency.setTargetAtTime(450+a*30+thrv*250,n,.05);og.gain.setTargetAtTime(inCar?.07+.06*thrv:0,n,.1)}
 if(inCar&&Math.abs(spd)>2){dacc+=dt*Math.abs(spd)*1.2;while(dacc>1){dacc--;const m=dust[di++%dust.length];m.position.copy(car.localToWorld(new T.Vector3(di%2?1:-1,.2,-1.7)));m.userData.l=m.userData.life=.9+Math.random()*.4;m.userData.v=[(Math.random()-.5)*1.2,.6+Math.random()*.6,(Math.random()-.5)*1.2];m.visible=true}}
 const c=.25+.75*kk;for(const m of dust){const u=m.userData;if(u.l>0){u.l-=dt;const f=Math.max(0,u.l/u.life);m.position.x+=u.v[0]*dt;m.position.y+=u.v[1]*dt;m.position.z+=u.v[2]*dt;m.scale.setScalar(.6+(1-f)*2.2);m.material.opacity=f*.45;m.material.color.setRGB(.79*c,.71*c,.54*c);if(u.l<=0)m.visible=false}}}
$('dn').onclick=()=>{tod=kk<.5?.25:.75};
const pal=[['Smėlio / balta',0xd9d2bd,0xf5f5f0],['Žalia',0x2e5a3b,0xf0f0ea],['Juoda',0x1b1b1f,0x34343c],['Raudona',0x9a1f1f,0xe8e8e4],['Mėlyna',0x1f3f7a,0xe8e8e4],['Sidabrinė',0x9ea3a8,0xcfd3d6]],pl=[],pu=[];
car.traverse(o=>{if(o.isMesh){const h=o.material.color.getHex();if(h==0xd9d2bd||h==0xdcd5c0)pl.push(o);else if(h==0xf5f5f0)pu.push(o)}});
$('cc').onclick=()=>{pi=(pi+1)%pal.length;const p=pal[pi];pl.forEach(o=>o.material.color.setHex(p[1]));pu.forEach(o=>o.material.color.setHex(p[2]));toast('Spalva: '+p[0],1800)};
