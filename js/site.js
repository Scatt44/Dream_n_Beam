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
function siteBuild(poly){
 if(!houseParts.site){houseParts.site=new T.Group();H.add(houseParts.site);}
 const g=houseParts.site,E=fpEdges(poly),bb=fpBBox(poly),w=bb.w,d=bb.d,ne=E.length;
 let seed=777;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const pw=w+3,pd=d+3,rn=Math.ceil(pd/1.5),rd=pd/rn,z0=bb.z0-1.5,cx0=(bb.x0+bb.x1)/2;
 const O={poly,E,ne,w,d,pw,pd,rn,rd,z0,strips:[],mounds:[],piles:[],rows:[],flat:[],sig:poly.join(';')};

 // 1) Lyginimo juostos: kiekviena juosta atsiranda, kai statytojas pereina eilę. Eilės ilgis seka namo kontūrą.
 for(let i=0;i<rn;i++){
  const rev=i%2===1,za=z0+rd*i,zc=za+rd/2,band=fpBand(poly,za-1.5,za+rd+1.5)||[bb.x0,bb.x1];
  const xa=band[0]-1.5,xb=band[1]+1.5,wd=xb-xa;
  O.rows.push({z:zc,xa,xb});
  const geo=new T.BoxGeometry(wd,.07,rd*1.03);geo.translate(wd/2,.035,0);
  const m=new T.Mesh(geo,houseMat(i%2?0x7a5a3a:0x6e5033,1));
  m.position.set(rev?xb:xa,0,zc);m.rotation.y=rev?Math.PI:0;
  m.receiveShadow=true;m.visible=false;g.add(m);O.strips.push(m);
  const nxp=Math.max(1,Math.ceil(wd/2.2));
  for(let j=0;j<nxp;j++){const jj=rev?nxp-1-j:j;O.flat.push([xa+(jj+.5)*wd/nxp,zc]);}
 }
 // Kauburiai ir akmenys, kuriuos lyginimas pašalina.
 for(let i=0;i<12;i++){
  const rock=i>=8;let x,z,tries=0;
  do{x=cx0+(rnd()-.5)*(pw-1.6);z=(bb.z0+bb.z1)/2+(rnd()-.5)*(pd-1.6);}while(fpSD(poly,x,z)<-1.4&&++tries<40);
  let m;
  if(rock){const s=.22+rnd()*.14;m=_sMesh(g,new T.IcosahedronGeometry(s,0),0x8a8a82,x,s*.5,z,.9);m.scale.y=.65;}
  else{const r=.5+rnd()*.5,h=.3+rnd()*.35;m=_sMesh(g,new T.ConeGeometry(r,h,6),i%2?0x5e4329:0x6b4d30,x,h/2,z,1);}
  m.rotation.y=rnd()*3;
  m.userData={x,z,row:_sClamp(Math.floor((z-z0)/rd),0,rn-1)};
  O.mounds.push(m);
 }
 O.stakes=new T.Group();O.stakes.visible=false;g.add(O.stakes);   // namo ribas žymi sklypo kuoliukai (plot.js)

 // 2) Poliai išilgai pamato perimetro: ne rečiau kaip kas 2,2 m, visuose kampuose.
 const pts=[];
 E.forEach((e,i)=>{
  const n=Math.max(1,Math.ceil(e.len/2.2));
  for(let k=0;k<n;k++){
   let ox=e.nx,oz=e.nz;
   if(k===0){const pe=E[(i+ne-1)%ne];ox+=pe.nx;oz+=pe.nz;}
   pts.push([e.a[0]+e.tx*e.len*k/n,e.a[1]+e.tz*e.len*k/n,ox,oz]);
  }
 });
 for(const[x,z,ox,oz]of pts){
  const ol=Math.hypot(ox,oz)||1;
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
 const ex=.9;
 for(const e of E){
  const a=[e.a[0]-e.tx*ex,e.a[1]-e.tz*ex],b=[e.b[0]+e.tx*ex,e.b[1]+e.tz*ex];
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),sa=_sBox(O.pstr,.06,.7,.06,0xc9a066,a[0],0,a[1]),sb=_sBox(O.pstr,.06,.7,.06,0xc9a066,b[0],0,b[1]);
  const gs=new T.BoxGeometry(L,.025,.025);gs.translate(L/2,0,0);
  const str=_sMesh(O.pstr,gs,0xfff1b8,a[0],.58,a[1],.8);str.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  sa.visible=sb.visible=str.visible=false;
  O.lines.push({a,b,nxo:e.nx,nzo:e.nz,sa,sb,str});
 }

 // 3) Juostinis pamatas tik palei sienas: klojinys iš išorės ir vidaus, betonas pilamas juosta po juostos.
 const Fw=.5,FH=FOUND_H,bt=.05,off=Fw/2+bt/2+.01,fh=FH+.1;
 O.form=new T.Group();O.form.visible=false;g.add(O.form);
 for(const sg of[1,-1]){
  for(const e of fpEdges(fpOffset(poly,sg*off))){
   if(e.horiz)_sBox(O.form,e.len+bt,fh,bt,0xb5844a,e.cx,0,e.cz);else _sBox(O.form,bt,fh,e.len+bt,0xb5844a,e.cx,0,e.cz);
  }
 }
 // Skersiniai ryšiai tarp vidinio ir išorinio klojinio.
 for(const e of E){
  const m=Math.max(1,Math.floor(e.len/3.5));
  for(let k=1;k<=m;k++){
   const u=k*e.len/(m+1),bx=_sBox(O.form,.05,.05,Fw+.2,0x9a6e3a,e.a[0]+e.tx*u,FH+.02,e.a[1]+e.tz*u);
   if(e.horiz)bx.rotation.y=0;else bx.rotation.y=Math.PI/2;
  }
 }
 O.fmat=houseMat(0x6a6964,1);O.fl=[];
 for(const e of E){
  const ext=e.horiz?Fw:-Fw,L=e.len+ext,sx=e.a[0]-e.tx*ext/2,sz=e.a[1]-e.tz*ext/2;
  const gg=new T.BoxGeometry(L,FH+.1,Fw);gg.translate(L/2,(FH-.1)/2+.05,0);
  const m=new T.Mesh(gg,O.fmat);m.position.set(sx,0,sz);m.rotation.y=e.rot;m.castShadow=m.receiveShadow=true;m.visible=false;g.add(m);
  O.fl.push({m,sx,sz,L,dx:e.tx,dz:e.tz,nxo:e.nx,nzo:e.nz});
 }
 // Betono maišyklė – laisvoje vietoje prie namo (ne kontūro viduje).
 let mx=bb.x1+2.4,mz=bb.z1-1.2;
 for(const[cx,cz]of[[bb.x1+2.4,bb.z1-1.2],[bb.x0-2.4,bb.z1-1.2],[bb.x1+2.4,bb.z0+1.2],[bb.x0-2.4,bb.z0+1.2],[0,bb.z1+3],[0,bb.z0-3]])
  if(fpDist(poly,cx,cz)>=2.2){mx=cx;mz=cz;break;}
 O.mixer=new T.Group();O.mixer.position.set(mx,0,mz);O.mixer.visible=false;g.add(O.mixer);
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
   const u=m.userData,rw=O.rows[u.row],tr=t-u.row,along=_sClamp((u.x-rw.xa)/(rw.xb-rw.xa),0,1),pos=u.row%2?1-along:along;
   const f=tr<0?1:tr>1?0:_sClamp(1-(tr-pos)*8,0,1);
   m.visible=f>.02;m.scale.set(f,f,f);
  });
  if(typeof plotHMarksVis==='function')plotHMarksVis(p<1);
  // Tikrasis reljefo lyginimas po statytojo žingsniais.
  if(typeof flattenTerrainAt==='function'){
   const key=H.position.x.toFixed(1)+','+H.position.z.toFixed(1)+','+H.rotation.y.toFixed(3)+','+O.sig;
   const total=O.flat.length,want=Math.floor(p*total+1e-6);
   for(let n=siteFlatCount[key]||0;n<want;n++){
    const fq=H2W(O.flat[n][0],O.flat[n][1]);flattenTerrainAt(fq[0],fq[1],2.0,0);
    siteFlatCount[key]=n+1;
   }
  }
 }else if(k===1){
  const n=O.piles.length,pp=_sClamp((p-SITE_SP)/(1-SITE_SP),0,1),sp=_sClamp(p/SITE_SP,0,1);
  O.pstr.visible=p>0&&p<1;
  O.lines.forEach((ln,i)=>{const t=_sClamp(sp*O.ne-i,0,1);ln.sa.visible=ln.sb.visible=ln.str.visible=t>0;ln.str.scale.x=Math.max(.001,t);});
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
  O.fl.forEach((f,i)=>{const t=_sClamp(sa*O.ne-i,0,1);f.m.visible=t>0;f.m.scale.x=Math.max(.001,t);});
  O.fmat.color.copy(lin(0x6a6964)).lerp(lin(0xa8a69c),_sClamp((p-.7)/.3,0,1));
  O.mixer.visible=p>0&&p<1;O.drum.rotation.y=p*70;
 }
}

// Kur statytojas stovi / ką daro, kai stato etapą k su progresu p.
function _siteWorkL(k,p){
 const O=SITE,hx=0,hz=0;   // namo vietinė sistema
 if(k===3&&typeof houseWallWork==='function'){const r=houseWallWork(p);if(r)return r;}
 if(k===4&&typeof houseWindowWork==='function'){const r=houseWindowWork(p);if(r)return r;}
 if(k===5&&typeof houseRoofWork==='function'){const r=houseRoofWork(p);if(r)return r;}
 if(O&&k===0){
  const t=Math.min(O.rn-.0001,p*O.rn),i=Math.floor(t),f=t-i,rev=i%2===1,rw=O.rows[i],rl=rw.xb-rw.xa;
  const lx=rev?rw.xb-f*rl:rw.xa+f*rl,lz=rw.z;
  return{x:hx+lx,z:hz+lz,fx:hx+lx+(rev?-3:3),fz:hz+lz,tol:1.1,tool:'rake',a0:-.75,a1:.28,sp:6};
 }
 if(O&&k===1){
  if(p<SITE_SP){
   const sp=p/SITE_SP,i=Math.min(O.ne-1,Math.floor(sp*O.ne)),t=sp*O.ne-i,ln=O.lines[i];
   const lx=ln.a[0]+(ln.b[0]-ln.a[0])*(.5+(t-.5)*.4),lz=ln.a[1]+(ln.b[1]-ln.a[1])*(.5+(t-.5)*.4);
   return{x:hx+lx+ln.nxo*1.4,z:hz+lz+ln.nzo*1.4,fx:hx+lx,fz:hz+lz,tol:1.1,tool:null,a0:-.6,a1:.06,sp:3};
  }
  const pp=(p-SITE_SP)/(1-SITE_SP),n=O.piles.length,i=Math.min(n-1,Math.floor(pp*n)),l=pp*n-i,o=O.piles[i];
  const ph=l<.3?{tool:'auger',a0:-.8,a1:.18,sp:9}:l<.5?{tool:null,a0:-.5,a1:.1,sp:4}:{tool:'shovel',a0:-.9,a1:.4,sp:6};
  return{x:hx+o.x+o.ox*1.15,z:hz+o.z+o.oz*1.15,fx:hx+o.x,fz:hz+o.z,tol:.4,...ph};
 }
 if(O&&k===2){
  const sa=_sClamp((p-.12)/.88,0,1),i=Math.min(O.ne-1,Math.floor(sa*O.ne)),t=sa*O.ne-i,f=O.fl[i];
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
