// statybos dalys
const P=[[],[],[],[],[],[]],H=new T.Group();H.position.set(0,0,-12);sc.add(H);
function reg(k,o,par,at){o.userData.s=o.scale.clone();o.userData.at=at||new T.Vector3(0,0,-6.5);o.visible=false;(par||H).add(o);P[k].push(o)}
for(const x of[-3,0,3])reg(0,box(3,.4,7,0xa9a9a9,x,0,0));
for(let r=0;r<3;r++){const c=r%2?0xa84a35:0xb5523b,y=.4+r;
 reg(1,box(8.3,1,.3,c,0,y,3));reg(1,box(8.3,1,.3,c,0,y,-3));reg(1,box(.3,1,6.3,c,-4,y,0));reg(1,box(.3,1,6.3,c,4,y,0))}
reg(1,box(1.2,2,.14,0x5a3a22,0,.4,3.17));
function win(x,z,s){const g=new T.Group();g.position.set(x,1.4,z);g.add(box(s?.12:1.5,1.3,s?1.5:.12,0xffffff,0,0,0));
 const gl=box(s?.16:1.2,1.1,s?1.2:.16,0x8fd0ff,0,.1,0);gl.material.transparent=true;gl.material.opacity=.7;g.add(gl);reg(2,g)}
win(-2.5,3.17,0);win(2.5,3.17,0);win(-4.17,0,1);win(4.17,0,1);
const rg2=new T.ConeGeometry(1,2,4);rg2.rotateY(Math.PI/4);rg2.translate(0,1,0);
const roof=new T.Mesh(rg2,M(0xb03a2e));roof.position.y=3.4;roof.scale.set(6.79,1.2,5.1);reg(3,roof);
reg(3,box(.7,2,.7,0x7a3a2a,2.2,3.6,-1.2));
const W=new T.Group();sc.add(W);
const fs=[];for(let x=-9;x<9;x+=2)if(x!=-1)fs.push([x,-3,1,0]);
for(let z=-3;z>-21;z-=2)fs.push([9,z,0,-1]);for(let x=9;x>-9;x-=2)fs.push([x,-21,-1,0]);for(let z=-21;z<-3;z+=2)fs.push([-9,z,0,1]);
for(const[x,z,dx,dz]of fs){const g=new T.Group();g.position.set(x,0,z);g.add(box(.2,1.2,.2,0xc8955a,0,0,0));
 for(const y of[.35,.75])g.add(box(dx?2:.08,.12,dx?.08:2,0xd9aa6e,dx,y,dz));
 const c=new T.Vector3(x,0,z).lerp(new T.Vector3(0,0,-12),.15);reg(4,g,W,new T.Vector3(c.x,0,c.z))}
let ti=0;for(let z=-8.3;z<3.5;z+=.85)for(const i of[-.45,.45])reg(5,box(.8,.08,.75,(ti++%2)?0xb4b0aa:0xcfc6b8,i,0,z),W,new T.Vector3(i,0,z+1.5));
function prog(k,p){const a=P[k],n=a.length;a.forEach((o,i)=>{const l=cl(p*n-i,0,1);o.visible=l>0;o.scale.set(o.userData.s.x,o.userData.s.y*l,o.userData.s.z)})}
