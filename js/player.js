// žmogeliukas
const ch=new T.Group();ch.position.set(0,0,2);sc.add(ch);
ch.add(box(.6,.75,.35,0x3366cc,0,.7,0));
const hd=new T.Mesh(new T.SphereGeometry(.22,14,10),M(0xf0c8a0));hd.position.y=1.7;ch.add(hd);
const hat=new T.Mesh(new T.SphereGeometry(.26,14,8,0,6.29,0,1.57),M(0xffcc00));hat.position.y=1.74;ch.add(hat);
function limb(x,y,w,c){const g=new T.Group();g.position.set(x,y,0);g.add(box(w,.7,.22,c,0,-.7,0));ch.add(g);return g}
const lL=limb(-.15,.72,.22,0x333b4d),lR=limb(.15,.72,.22,0x333b4d),aL=limb(-.4,1.43,.18,0x3366cc),aR=limb(.4,1.43,.18,0x3366cc);
aR.add(box(.1,.3,.1,0x6b4a2b,0,-.75,.1),box(.3,.12,.12,0x888888,0,-.5,.1));
