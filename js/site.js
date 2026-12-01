// Statybvietė: 1) žemės lyginimas, 2) polių gręžimas ir statymas, 3) pamato liejimas.
// Visa geometrija – paprastos formos, pagrindinės spalvos (low-poly stilius).
// Kraunamas po house.js, character.js ir build.js.
'use strict';
let SITE=null;
const siteFlatCount={};
const _sEase=t=>t*t*(3-2*t), _sClamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function _sMesh(parent,geo,color,x,y,z,rough){
 const m=new T.Mesh(geo,houseMat(color,rough===undefined?.95:rough));
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
// Dėžė, kurios pagrindas yra y=0 (kad mastelis Y augtų nuo apačios).
function _sBox(parent,w,h,d,color,x,y,z){
 const g=new T.BoxGeometry(w,h,d);g.translate(0,h/2,0);
 return _sMesh(parent,g,color,x,y,z);
}

const SITE_SP=.2;   // pirmoji polių etapo dalis – siūlų tempimas
function siteBuild(w,d){
 if(!houseParts.site){houseParts.site=new T.Group();H.add(houseParts.site);}
 const g=houseParts.site,hw=w/2,hd=d/2;
 let seed=777;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const pw=w+3,pd=d+3,rn=Math.ceil(pd/1.5),rd=pd/rn,nxp=Math.ceil(pw/2.2);
 const O={w,d,hw,hd,pw,pd,rn,rd,nxp,strips:[],mounds:[],piles:[]};

 // 1) Lyginimo juostos: kiekviena juosta atsiranda, kai statytojas pereina eilę.
 for(let i=0;i<rn;i++){
  const rev=i%2===1,geo=new T.BoxGeometry(pw,.07,rd*1.03);geo.translate(pw/2,.035,0);
  const m=new T.Mesh(geo,houseMat(i%2?0x7a5a3a:0x6e5033,1));
  m.position.set(rev?pw/2:-pw/2,0,-pd/2+rd*(i+.5));m.rotation.y=rev?Math.PI:0;
  m.receiveShadow=true;m.visible=false;g.add(m);O.strips.push(m);
 }
 // Kauburiai ir akmenys, kuriuos lyginimas pašalina.
 for(let i=0;i<12;i++){
  const rock=i>=8,x=(rnd()-.5)*(pw-1.6),z=(rnd()-.5)*(pd-1.6);
  let m;
  if(rock){const s=.22+rnd()*.14;m=_sMesh(g,new T.IcosahedronGeometry(s,0),0x8a8a82,x,s*.5,z,.9);m.scale.y=.65;}
  else{const r=.5+rnd()*.5,h=.3+rnd()*.35;m=_sMesh(g,new T.ConeGeometry(r,h,6),i%2?0x5e4329:0x6b4d30,x,h/2,z,1);}
  m.rotation.y=rnd()*3;
  m.userData={x,z,row:_sClamp(Math.floor((z+pd/2)/rd),0,rn-1)};
  O.mounds.push(m);
 }
 // Matavimo kuoliukai su oranžine virvele (rodo būsimo namo vietą).
 O.stakes=new T.Group();O.stakes.visible=false;g.add(O.stakes);   // namo ribas žymi sklypo kuoliukai (plot.js)
 const sx=hw+.9,sz=hd+.9,corners=[[-sx,-sz],[sx,-sz],[sx,sz],[-sx,sz]];
 for(const[x,z]of corners){
  _sBox(O.stakes,.1,1.1,.1,0xb07a3a,x,0,z);
  _sBox(O.stakes,.15,.22,.15,0xff6a00,x,.9,z);
 }
 for(let i=0;i<4;i++){
  const a=corners[i],b=corners[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const m=_sMesh(O.stakes,new T.BoxGeometry(L,.03,.03),0xff7a20,(a[0]+b[0])/2,.98,(a[1]+b[1])/2);
  m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);
 }

 // 2) Poliai išilgai pamato perimetro.
 const nx=Math.max(3,Math.round(w/2.2)+1),nz=Math.max(3,Math.round(d/2.2)+1),px=hw,pz=hd,pts=[];
 for(let i=0;i<nx;i++)pts.push([-px+2*px*i/(nx-1),pz]);
 for(let j=1;j<nz;j++)pts.push([px,pz-2*pz*j/(nz-1)]);
 for(let i=nx-2;i>=0;i--)pts.push([-px+2*px*i/(nx-1),-pz]);
 for(let j=nz-2;j>=1;j--)pts.push([-px,pz-2*pz*j/(nz-1)]);
 for(const[x,z]of pts){
  const ox=Math.abs(x)>px-.01?Math.sign(x):0,oz=Math.abs(z)>pz-.01?Math.sign(z):0,ol=Math.hypot(ox,oz)||1;
  const hole=_sMesh(g,new T.CylinderGeometry(.36,.32,.03,10),0x2a1d12,x,.085,z,1);
  const mound=_sMesh(g,new T.ConeGeometry(.45,.32,7),0x6b4d30,x+ox/ol*.66,.23,z+oz/ol*.66,1);
  // Armatūros narvelis (strypai + žiedas) – įleidžiamas į išgręžtą skylę.
  const pile=new T.Group();pile.position.set(x,0,z);g.add(pile);
  for(const[rx,rz]of[[.09,.09],[-.09,.09],[.09,-.09],[-.09,-.09]])_sMesh(pile,new T.CylinderGeometry(.018,.018,1.3,5),0x6a4f3a,rx,.05,rz,.7);
  for(const ty of[.15,.5]){const ring=_sMesh(pile,new T.TorusGeometry(.13,.012,4,8),0x7a5a40,0,ty,0,.7);ring.rotation.x=Math.PI/2;}
  // Betonas, kuriuo po truputį užpildoma skylė.
  const conc=_sMesh(g,new T.CylinderGeometry(.31,.31,.1,10),0x5c5b56,x,.07,z,.9);
  hole.visible=mound.visible=pile.visible=conc.visible=false;
  O.piles.push({x,z,ox:ox/ol,oz:oz/ol,hole,mound,pile,conc});
 }

 // Siūlai ant kuoliukų per visas sienų kraštines – rodo, kad poliai bus tiesioje linijoje. Po polių darbų dingsta.
 O.pstr=new T.Group();O.pstr.visible=false;g.add(O.pstr);O.lines=[];
 const ex=.9,lnDefs=[[[-px-ex,pz],[px+ex,pz],0,1],[[px,pz+ex],[px,-pz-ex],1,0],[[px+ex,-pz],[-px-ex,-pz],0,-1],[[-px,-pz-ex],[-px,pz+ex],-1,0]];
 for(const[a,b,nxo,nzo]of lnDefs){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),sa=_sBox(O.pstr,.06,.7,.06,0xc9a066,a[0],0,a[1]),sb=_sBox(O.pstr,.06,.7,.06,0xc9a066,b[0],0,b[1]);
  const gs=new T.BoxGeometry(L,.025,.025);gs.translate(L/2,0,0);
  const str=_sMesh(O.pstr,gs,0xfff1b8,a[0],.58,a[1],.8);str.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  sa.visible=sb.visible=str.visible=false;
  O.lines.push({a,b,nxo,nzo,sa,sb,str});
 }

 // 3) Juostinis pamatas tik palei sienas: klojinys iš išorės ir vidaus, betonas pilamas juosta po juostos.
 const Fw=.5,FH=FOUND_H,bt=.05;
 O.form=new T.Group();O.form.visible=false;g.add(O.form);
 for(const off of[Fw/2+bt/2+.01,-(Fw/2+bt/2+.01)]){
  const X=hw+off,Z=hd+off,lx=2*Math.abs(X)+bt,lz=2*Math.abs(Z)+bt,fh=FH+.1;
  _sBox(O.form,lx,fh,bt,0xb5844a,0,0,Z);_sBox(O.form,lx,fh,bt,0xb5844a,0,0,-Z);
  _sBox(O.form,bt,fh,lz,0xb5844a,X,0,0);_sBox(O.form,bt,fh,lz,0xb5844a,-X,0,0);
 }
 // Skersiniai ryšiai tarp vidinio ir išorinio klojinio.
 for(const[x,z,ry]of[[-hw*.5,hd,0],[hw*.5,hd,0],[-hw*.5,-hd,0],[hw*.5,-hd,0],[hw,-hd*.4,1],[hw,hd*.4,1],[-hw,-hd*.4,1],[-hw,hd*.4,1]]){
  const m=_sBox(O.form,.05,.05,Fw+.2,0x9a6e3a,x,FH+.02,z);if(!ry)m.rotation.y=0;else m.rotation.y=Math.PI/2;
 }
 O.fmat=houseMat(0x6a6964,1);O.fl=[];
 const sdefs=[[-(hw+Fw/2),hd,0,w+Fw,0,1],[hw,hd-Fw/2,Math.PI/2,d-Fw,1,0],[hw+Fw/2,-hd,Math.PI,w+Fw,0,-1],[-hw,-hd+Fw/2,-Math.PI/2,d-Fw,-1,0]];
 for(const[sx,sz,rot,L,nxo,nzo]of sdefs){
  const gg=new T.BoxGeometry(L,FH+.1,Fw);gg.translate(L/2,(FH-.1)/2+.05,0);
  const m=new T.Mesh(gg,O.fmat);m.position.set(sx,0,sz);m.rotation.y=rot;m.castShadow=m.receiveShadow=true;m.visible=false;g.add(m);
  O.fl.push({m,sx,sz,L,dx:Math.cos(rot),dz:-Math.sin(rot),nxo,nzo});
 }
 O.mixer=new T.Group();O.mixer.position.set(hw+2.4,0,hd-1.2);O.mixer.visible=false;g.add(O.mixer);
 for(const[lx,lz]of[[-.4,-.28],[.4,-.28],[-.4,.28],[.4,.28]])_sBox(O.mixer,.1,.65,.1,0x4a4d50,lx,0,lz);
 _sBox(O.mixer,1.0,.1,.7,0x3a3d40,0,.65,0);
 const tilt=new T.Group();tilt.position.set(0,1.3,0);tilt.rotation.z=.5;O.mixer.add(tilt);
 O.drum=new T.Group();tilt.add(O.drum);
 _sMesh(O.drum,new T.CylinderGeometry(.55,.55,.9,8),0xe8801a,0,0,0,.7);
 _sMesh(O.drum,new T.ConeGeometry(.55,.45,8),0xe8801a,0,.67,0,.7);
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3;_sMesh(O.drum,new T.BoxGeometry(.1,.7,.06),0x3a3d40,Math.sin(a)*.57,0,Math.cos(a)*.57,.7).rotation.y=a;}
 SITE=O;
}

// Etapų vaizdas pagal progresą p (0..1).
function siteProg(k,p){
 const O=SITE;if(!O)return;
 if(k===0){
  const t=p*O.rn;
  O.strips.forEach((m,i)=>{const f=_sClamp(t-i,0,1);m.visible=f>0;m.scale.x=Math.max(f,.001);});
  O.mounds.forEach(m=>{
   const u=m.userData,tr=t-u.row,along=_sClamp((u.x+O.pw/2)/O.pw,0,1),pos=u.row%2?1-along:along;
   const f=tr<0?1:tr>1?0:_sClamp(1-(tr-pos)*8,0,1);
   m.visible=f>.02;m.scale.set(f,f,f);
  });
  if(typeof plotHMarksVis==='function')plotHMarksVis(p<1);
  // Tikrasis reljefo lyginimas po statytojo žingsniais.
  if(typeof flattenTerrainAt==='function'){
   const key=H.position.x.toFixed(1)+','+H.position.z.toFixed(1)+','+H.rotation.y.toFixed(3)+','+O.w+','+O.d;
   const total=O.rn*O.nxp,want=Math.floor(p*total+1e-6);
   for(let n=siteFlatCount[key]||0;n<want;n++){
    const row=Math.floor(n/O.nxp),j=n%O.nxp,jj=row%2?O.nxp-1-j:j;
    const fq=H2W(-O.pw/2+(jj+.5)*O.pw/O.nxp,-O.pd/2+O.rd*(row+.5));flattenTerrainAt(fq[0],fq[1],2.0,0);
    siteFlatCount[key]=n+1;
   }
  }
 }else if(k===1){
  const n=O.piles.length,pp=_sClamp((p-SITE_SP)/(1-SITE_SP),0,1),sp=_sClamp(p/SITE_SP,0,1);
  O.pstr.visible=p>0&&p<1;
  O.lines.forEach((ln,i)=>{const t=_sClamp(sp*4-i,0,1);ln.sa.visible=ln.sb.visible=ln.str.visible=t>0;ln.str.scale.x=Math.max(.001,t);});
  O.mixer.visible=pp>0&&pp<1;O.drum.rotation.y=pp*70;
  O.piles.forEach((o,i)=>{
   const l=_sClamp(pp*n-i,0,1);
   // 0–.3 gręžiama skylė, .3–.5 įleidžiami strypai, .5–1 pilamas betonas
   const h=_sEase(_sClamp(l/.3,0,1)),e=_sEase(_sClamp((l-.3)/.2,0,1)),c=_sClamp((l-.5)/.5,0,1);
   o.hole.visible=l>0;o.hole.scale.set(h,1,h);
   const mg=l<.3?h:1-.65*_sEase(_sClamp((l-.85)/.15,0,1));
   o.mound.visible=l>0;o.mound.scale.set(mg,mg,mg);
   o.pile.visible=l>.3;o.pile.position.y=(1-e)*1.5;
   o.conc.visible=c>0;
   const cs=.15+.85*_sEase(c);o.conc.scale.set(cs,1,cs);o.conc.position.y=.07+c*.05;
   o.conc.material.color.copy(lin(0x5c5b56)).lerp(lin(0xa9a79f),c);
  });
 }else if(k===2){
  const fa=_sEase(_sClamp(p/.12,0,1)),sa=_sClamp((p-.12)/.88,0,1);
  O.form.visible=p>0&&p<1;O.form.scale.set(1,Math.max(fa,.001),1);
  O.fl.forEach((f,i)=>{const t=_sClamp(sa*4-i,0,1);f.m.visible=t>0;f.m.scale.x=Math.max(.001,t);});
  O.fmat.color.copy(lin(0x6a6964)).lerp(lin(0xa8a69c),_sClamp((p-.7)/.3,0,1));
  O.mixer.visible=p>0&&p<1;O.drum.rotation.y=p*70;
 }
}

// Kur statytojas stovi / ką daro, kai stato etapą k su progresu p.
function _siteWorkL(k,p){
 const O=SITE,hx=0,hz=0;   // namo vietinė sistema
 if(k===3&&typeof houseWallWork==='function'){const r=houseWallWork(p);if(r)return r;}
 if(O&&k===0){
  const t=Math.min(O.rn-.0001,p*O.rn),i=Math.floor(t),f=t-i,rev=i%2===1;
  const lx=rev?O.pw/2-f*O.pw:-O.pw/2+f*O.pw,lz=-O.pd/2+O.rd*(i+.5);
  return{x:hx+lx,z:hz+lz,fx:hx+lx+(rev?-3:3),fz:hz+lz,tol:1.1,tool:'rake',a0:-.75,a1:.28,sp:6};
 }
 if(O&&k===1){
  if(p<SITE_SP){
   const sp=p/SITE_SP,i=Math.min(3,Math.floor(sp*4)),t=sp*4-i,ln=O.lines[i];
   const lx=ln.a[0]+(ln.b[0]-ln.a[0])*(.5+(t-.5)*.4),lz=ln.a[1]+(ln.b[1]-ln.a[1])*(.5+(t-.5)*.4);
   return{x:hx+lx+ln.nxo*1.4,z:hz+lz+ln.nzo*1.4,fx:hx+lx,fz:hz+lz,tol:1.1,tool:null,a0:-.6,a1:.06,sp:3};
  }
  const pp=(p-SITE_SP)/(1-SITE_SP),n=O.piles.length,i=Math.min(n-1,Math.floor(pp*n)),l=pp*n-i,o=O.piles[i];
  const ph=l<.3?{tool:'auger',a0:-.8,a1:.18,sp:9}:l<.5?{tool:null,a0:-.5,a1:.1,sp:4}:{tool:'shovel',a0:-.9,a1:.4,sp:6};
  return{x:hx+o.x+o.ox*1.15,z:hz+o.z+o.oz*1.15,fx:hx+o.x,fz:hz+o.z,tol:.4,...ph};
 }
 if(O&&k===2){
  const sa=_sClamp((p-.12)/.88,0,1),i=Math.min(3,Math.floor(sa*4)),t=sa*4-i,f=O.fl[i];
  const lx=f.sx+f.dx*f.L*t,lz=f.sz+f.dz*f.L*t;
  return{x:hx+lx+f.nxo*1.6,z:hz+lz+f.nzo*1.6,fx:hx+lx,fz:hz+lz,tol:1,tool:'shovel',a0:-.9,a1:.4,sp:6};
 }
 return{x:hx,z:hz+5.2,fx:hx,fz:hz,tol:.65,tool:null,a0:-1.6,a1:.7,sp:12};
}

function siteWork(k,p){
 if(k===6&&typeof plotFenceWork==='function'){const r=plotFenceWork(p);if(r)return r;}   // jau pasaulio koordinatės
 if(k===7&&typeof plotPathWork==='function'){const r=plotPathWork(p);if(r)return r;}
 const r=_siteWorkL(k,p),a=H2W(r.x,r.z),b=H2W(r.fx,r.fz);
 r.x=a[0];r.z=a[1];r.fx=b[0];r.fz=b[1];return r;
}

// Įrankiai statytojo rankoje.
const siteToolRoot=new T.Group();siteToolRoot.position.set(0,-.58,.04);siteToolRoot.visible=false;aR.add(siteToolRoot);
const _sTools={};let _sCur=null;
function _sTool(name,tilt,build){const g=new T.Group();g.rotation.x=tilt;g.visible=false;build(g);siteToolRoot.add(g);_sTools[name]=g;}
const _wood=0x8a5e36,_steel=0x7a828a;
_sTool('rake',.35,g=>{
 _sMesh(g,new T.CylinderGeometry(.03,.03,1.5,6),_wood,0,-.45,0);
 _sMesh(g,new T.BoxGeometry(.64,.06,.09),_steel,0,-1.2,0);
 for(let i=0;i<6;i++)_sMesh(g,new T.BoxGeometry(.025,.12,.025),0x666b70,-.26+i*.104,-1.27,0);
});
_sTool('shovel',.35,g=>{
 _sMesh(g,new T.CylinderGeometry(.03,.03,1.3,6),_wood,0,-.35,0);
 _sMesh(g,new T.BoxGeometry(.2,.03,.03),_wood,0,.3,0);
 _sMesh(g,new T.BoxGeometry(.28,.34,.03),_steel,0,-1.1,0);
});
_sTool('auger',.7,g=>{
 _sMesh(g,new T.CylinderGeometry(.02,.02,1.6,6),0x555a5f,0,-.4,0);
 _sMesh(g,new T.BoxGeometry(.5,.03,.03),_wood,0,.4,0);
 _sMesh(g,new T.CylinderGeometry(.07,.07,.5,8),_steel,0,-1.0,0);
 _sMesh(g,new T.ConeGeometry(.07,.16,8),_steel,0,-1.33,0).rotation.x=Math.PI;
});
_sTool('trowel',.5,g=>{
 _sMesh(g,new T.CylinderGeometry(.03,.03,.16,6),_wood,0,-.1,0);
 _sMesh(g,new T.BoxGeometry(.02,.1,.02),_steel,0,-.22,0);
 _sMesh(g,new T.BoxGeometry(.16,.015,.2),_steel,0,-.3,.1);
 _sMesh(g,new T.ConeGeometry(.08,.12,3),_steel,0,-.3,.26).rotation.x=Math.PI/2;
});
function siteTool(name){
 name=name||null;if(name===_sCur)return;_sCur=name;
 siteToolRoot.visible=!!name;for(const k in _sTools)_sTools[k].visible=k===name;
}

houseRefresh();
