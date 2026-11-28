// pasaulis
const gr=new T.Mesh(new T.PlaneGeometry(300,300),M(0x6aa84f));gr.rotation.x=-Math.PI/2;sc.add(gr);
sc.add(box(12,.06,10,0x9b7b55,0,0,-12));
const obs=[],tg=new T.CylinderGeometry(.25,.35,2,6),tm=M(0x6b4a2b),lg=new T.ConeGeometry(1.6,3,7),lm=M(0x2f7d3a),lm2=M(0x3f9a48),rg=new T.DodecahedronGeometry(1),rm=M(0x8a8d8f);
for(let i=0;i<110;i++){const a=Math.random()*6.28,r=10+Math.random()*60,x=Math.cos(a)*r,z=Math.sin(a)*r-6;
 if(Math.hypot(x,z+12)<17||Math.hypot(x,z)<10)continue;
 if(i%4==0){const s=.5+Math.random();const m=new T.Mesh(rg,rm);m.scale.set(s,s*.7,s);m.position.set(x,.3,z);sc.add(m);obs.push([x,z,s]);continue}
 const s=.8+Math.random()*.9,t=new T.Mesh(tg,tm);t.position.set(x,s,z);t.scale.setScalar(s);sc.add(t);
 const l=new T.Mesh(lg,i%2?lm:lm2);l.position.set(x,2*s+1.4*s,z);l.scale.setScalar(s);sc.add(l);obs.push([x,z,.5*s])}
