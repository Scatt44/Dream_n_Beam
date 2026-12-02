// Namo planas: pamato formos (kampų) braižymas ir redagavimas, durų ir langų vietos bei kiekis.
// Vaizdas iš viršaus, namo vietinės koordinatės (x į dešinę, z žemyn). Kampai – 0,5 m tinklelyje, visi statūs.
// Kraunamas po plot.js. Atidaroma iš namo lentelės (house.js -> planOpen).
'use strict';

let planActive=false;
const PLAN={mode:'shape',poly:[],doors:[],windows:[],cx:0,cz:0,hh:9,sel:null,drag:null,ptr:new Map(),pinch:null,draw:null};
const pcv=$('planCv'),pctx=pcv.getContext('2d');
let pW=1,pH=1,pDpr=1;
const P_TOP=64,pBot=()=>($('planBar').offsetHeight||190)+6,pSn=v=>Math.round(v*2)/2;
const pFreeH=()=>Math.max(120,pH-P_TOP-pBot());
const pK=()=>pFreeH()/(2*PLAN.hh);
const pYC=()=>P_TOP+pFreeH()/2;
const p2s=(x,z)=>[(x-PLAN.cx)*pK()+pW/2,(z-PLAN.cz)*pK()+pYC()];
const s2p=(sx,sy)=>[PLAN.cx+(sx-pW/2)/pK(),PLAN.cz+(sy-pYC())/pK()];
const pCfg=()=>({poly:PLAN.poly,doors:PLAN.doors,windows:PLAN.windows,door:houseCfg.door,window:houseCfg.window});
const pCopy=a=>a.map(q=>[q[0],q[1]]);
// Sutvarko kontūrą (be percentravimo): pašalina tiesėje esančius kampus, nustato kryptį.
function planClean(poly){const n=fpNormalize(poly);return n.poly.map(q=>[q[0]+n.dx,q[1]+n.dz]);}

function planSize(){pDpr=Math.min(devicePixelRatio||1,2);pW=innerWidth;pH=innerHeight;pcv.width=Math.round(pW*pDpr);pcv.height=Math.round(pH*pDpr);}
function planFit(){
 const bb=fpBBox(PLAN.poly),k=Math.min(pW/(bb.w+7),pFreeH()/(bb.d+7));
 PLAN.hh=Math.max(4,Math.min(60,pFreeH()/(2*k)));
 PLAN.cx=(bb.x0+bb.x1)/2;PLAN.cz=(bb.z0+bb.z1)/2;
}
function planZoom(f,sx,sy){
 sx=sx===undefined?pW/2:sx;sy=sy===undefined?pYC():sy;
 const[wx,wz]=s2p(sx,sy);PLAN.hh=Math.max(3,Math.min(60,PLAN.hh*f));
 PLAN.cx=wx-(sx-pW/2)/pK();PLAN.cz=wz-(sy-pYC())/pK();
}
function planUI(){
 const m=PLAN.mode,dr=!!PLAN.draw;
 $('plan').className='m-'+m+(dr?' drawing':'');
 for(const b of document.querySelectorAll('#planTabs button'))b.classList.toggle('on',b.dataset.m===m);
 const r=fpResolveOpenings(pCfg()),dn=r.filter(q=>q.kind==='door'&&q.ok).length,wn=r.filter(q=>q.kind==='window'&&q.ok).length,bad=r.filter(q=>!q.ok).length;
 const area=PLAN.poly.length>=4?Math.abs(fpArea(PLAN.poly)):0;
 $('planInfo').textContent=dr?'Braižomas kontūras · taškų: '+PLAN.draw.length:
  'Kampų: '+PLAN.poly.length+' · '+area.toFixed(0)+' m² · Durys: '+dn+' · Langai: '+wn+(bad?' · ⚠ netelpa: '+bad:'');
 $('planHint').textContent=dr?'Bakstelėk kampų taškus paeiliui. Pirmą tašką bakstelėk dar kartą – kontūras užsidarys.':
  m==='shape'?'Tempk kampus ar sienas. Gali pasirinkti L, T, + arba braižyti savo kampus.':
  m==='door'?'Bakstelėk sieną – atsiras durys. Bakstelėk duris ir tempk – perkelsi.':'Bakstelėk sieną – atsiras langas. Bakstelėk langą ir tempk – perkelsi.';
 const k=m==='door'?'door':'window',s=PLAN.sel;
 $('planOpenHint').textContent=s&&s.kind===k?'Pažymėta: '+(k==='door'?'durys':'langas'):'Nieko nepažymėta';
 $('planOpenDel').disabled=!(s&&s.kind===k);
}
function planOpen(){
 if(planActive)return;
 if(inCar||inDozer){toast('Pirmiausia išlipk iš transporto priemonės.');return;}
 if(houseInside){toast('Pirmiausia išeik iš namo.');return;}
 if(!houseShapeEditable()){toast('Pamato formą, duris ir langus galima keisti tik prieš polių darbus.',3600);return;}
 if(typeof terrClose==='function'&&TERR.active)terrClose();
 PLAN.poly=pCopy(houseCfg.poly);PLAN.doors=houseCfg.doors.map(o=>({x:o.x,z:o.z}));PLAN.windows=houseCfg.windows.map(o=>({x:o.x,z:o.z}));
 PLAN.mode='shape';PLAN.sel=null;PLAN.draw=null;PLAN.drag=null;PLAN.ptr.clear();PLAN.pinch=null;
 $('pn').hidden=true;$('housePanel').hidden=true;
 planActive=true;document.body.classList.add('plan');$('plan').hidden=false;
 planSize();planUI();planFit();planUI();planDraw();
}
function planClose(){
 if(!planActive)return;
 planActive=false;PLAN.drag=null;PLAN.ptr.clear();PLAN.pinch=null;
 document.body.classList.remove('plan');$('plan').hidden=true;
}
function planApply(){
 if(PLAN.draw){toast('Pirmiausia uždaryk kontūrą arba nutrauk braižymą.');return;}
 if(!fpResolveOpenings(pCfg()).some(o=>o.kind==='door'&&o.ok)){toast('Namui reikia bent vienų durų, kurios telpa ant sienos.',3200);return;}
 if(houseSetFootprint({poly:PLAN.poly,doors:PLAN.doors,windows:PLAN.windows})){planClose();toast('Namo forma pritaikyta.');}
}

// ---------- Angos ----------
// Surastos angos vieta ekrane (pagal dabartinį kontūrą).
function planOpenings(){return fpResolveOpenings(pCfg());}
// Užfiksuoja prilipintas angų vietas (po kontūro pakeitimų), kad jos „sektų“ sienas.
function planBake(){
 for(const it of planOpenings()){
  const arr=it.kind==='door'?PLAN.doors:PLAN.windows;
  if(it.ok)arr[it.idx]={x:it.x,z:it.z};
 }
}
function planPlace(kind,idx,wx,wz){
 const arr=kind==='door'?PLAN.doors:PLAN.windows,old=arr[idx];
 arr[idx]={x:wx,z:wz};
 const it=planOpenings().find(q=>q.kind===kind&&q.idx===idx);
 if(it&&it.ok){arr[idx]={x:it.x,z:it.z};return true;}
 if(old)arr[idx]=old;else arr.pop();
 return false;
}

// ---------- Braižymas ----------
function planDrawTap(sx,sy){
 const d=PLAN.draw,[wx,wz]=s2p(sx,sy);let q=[pSn(wx),pSn(wz)];
 if(d.length>=3){const f=p2s(d[0][0],d[0][1]);if(Math.hypot(f[0]-sx,f[1]-sy)<30){planDrawFinish();return;}}
 if(d.length){
  const pr=d[d.length-1];
  if(Math.abs(q[0]-pr[0])>=Math.abs(q[1]-pr[1]))q[1]=pr[1];else q[0]=pr[0];
  if(q[0]===pr[0]&&q[1]===pr[1])return;
 }
 d.push(q);planUI();
}
function planDrawFinish(){
 const d=PLAN.draw;
 if(!d||d.length<3){toast('Reikia bent 4 kampų.');return;}
 let pts=pCopy(d);
 const a=pts[pts.length-1],b=pts[0];
 if(a[0]!==b[0]&&a[1]!==b[1]){
  const pr=pts[pts.length-2];
  pts.push(pr[1]===a[1]?[a[0],b[1]]:[b[0],a[1]]);   // uždarymas statu kampu
 }
 const poly=planClean(pts);
 if(!fpValid(poly)){toast('Kontūras netinka: kraštinės per trumpos (min. 1,5 m), kertasi arba plyšys per siauras. Pataisyk paskutinį tašką.',4200);return;}
 const o=fpDefaultOpenings(poly,houseCfg);
 PLAN.poly=poly;PLAN.doors=o.doors;PLAN.windows=o.windows;PLAN.draw=null;PLAN.sel=null;
 planFit();planUI();
}

// ---------- Žymėjimas pirštu ----------
function pSegDist(px,py,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/l2));
 return Math.hypot(px-(a[0]+dx*t),py-(a[1]+dy*t));
}
function planPick(sx,sy){
 const[wx,wz]=s2p(sx,sy),m=PLAN.mode;
 if(PLAN.draw)return{kind:'pan'};
 if(m==='shape'){
  for(let i=0;i<PLAN.poly.length;i++){const s=p2s(PLAN.poly[i][0],PLAN.poly[i][1]);if(Math.hypot(s[0]-sx,s[1]-sy)<28)return{kind:'v',i};}
 }else{
  const k=m==='door'?'door':'window';
  for(const it of planOpenings())if(it.kind===k){const s=p2s(it.x,it.z);if(Math.hypot(s[0]-sx,s[1]-sy)<Math.max(24,it.half*pK()))return{kind:'o',okind:k,idx:it.idx};}
 }
 for(let i=0;i<PLAN.poly.length;i++){
  const a=PLAN.poly[i],b=PLAN.poly[(i+1)%PLAN.poly.length];
  if(pSegDist(sx,sy,p2s(a[0],a[1]),p2s(b[0],b[1]))<20)return m==='shape'?{kind:'e',i}:{kind:'add',okind:m==='door'?'door':'window'};
 }
 return{kind:'pan'};
}
function planBegin(e){
 const pk=planPick(e.clientX,e.clientY),[wx,wz]=s2p(e.clientX,e.clientY);
 PLAN.drag={id:e.pointerId,kind:pk.kind,i:pk.i,okind:pk.okind,idx:pk.idx,sx:e.clientX,sy:e.clientY,wx,wz,cx:PLAN.cx,cz:PLAN.cz,poly0:pCopy(PLAN.poly),moved:false};
 if(pk.kind==='o'){PLAN.sel={kind:pk.okind,idx:pk.idx};planUI();}
}
function planMove(e){
 const dr=PLAN.drag;if(!dr||dr.id!==e.pointerId)return;
 const k=pK(),[wx,wz]=s2p(e.clientX,e.clientY);
 if(Math.hypot(e.clientX-dr.sx,e.clientY-dr.sy)>8)dr.moved=true;
 if(dr.kind==='pan'){PLAN.cx=dr.cx-(e.clientX-dr.sx)/k;PLAN.cz=dr.cz-(e.clientY-dr.sy)/k;return;}
 if(!dr.moved)return;
 const o=dr.poly0,n=o.length;
 if(dr.kind==='v'){
  const i=dr.i,pr=(i+n-1)%n,nx=(i+1)%n,q=[pSn(wx),pSn(wz)],c=pCopy(o);
  // Pajudinus kampą, gretimos sienos seka (kampai lieka statūs).
  if(o[pr][1]===o[i][1])c[pr][1]=q[1];else c[pr][0]=q[0];
  if(o[i][1]===o[nx][1])c[nx][1]=q[1];else c[nx][0]=q[0];
  c[i]=q;
  if(fpValid(c)){PLAN.poly=c;planBake();}
 }else if(dr.kind==='e'){
  const a=dr.i,b=(dr.i+1)%n,c=pCopy(o);
  if(o[a][1]===o[b][1]){const d=pSn(wz-dr.wz);c[a][1]=o[a][1]+d;c[b][1]=o[b][1]+d;}
  else{const d=pSn(wx-dr.wx);c[a][0]=o[a][0]+d;c[b][0]=o[b][0]+d;}
  if(fpValid(c)){PLAN.poly=c;planBake();}
 }else if(dr.kind==='o'){
  planPlace(dr.okind,dr.idx,wx,wz);
 }
 planUI();
}
function planUp(e){
 const dr=PLAN.drag;
 PLAN.ptr.delete(e.pointerId);if(PLAN.ptr.size<2)PLAN.pinch=null;
 if(dr&&dr.id===e.pointerId){
  if(!dr.moved){
   if(PLAN.draw)planDrawTap(e.clientX,e.clientY);
   else if(dr.kind==='add'){
    const arr=dr.okind==='door'?PLAN.doors:PLAN.windows;
    arr.push({x:dr.wx,z:dr.wz});
    const idx=arr.length-1;
    if(planPlace(dr.okind,idx,dr.wx,dr.wz))PLAN.sel={kind:dr.okind,idx};
    else toast('Čia anga netelpa (per arti kampo ar kitos angos).',2400);
   }else if(dr.kind==='pan')PLAN.sel=null;
  }else if(dr.kind==='v'||dr.kind==='e'){PLAN.poly=planClean(PLAN.poly);planBake();}
  PLAN.drag=null;
 }
 if(PLAN.ptr.size===1)PLAN.drag=null;
 planUI();
}
pcv.addEventListener('pointerdown',e=>{
 e.preventDefault();pcv.setPointerCapture(e.pointerId);PLAN.ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(PLAN.ptr.size===2){
  PLAN.drag=null;const[a,b]=[...PLAN.ptr.values()];
  PLAN.pinch={d0:Math.hypot(a.x-b.x,a.y-b.y)||1,hh0:PLAN.hh,an:s2p((a.x+b.x)/2,(a.y+b.y)/2)};
 }else if(PLAN.ptr.size===1)planBegin(e);
});
pcv.addEventListener('pointermove',e=>{
 const pt=PLAN.ptr.get(e.pointerId);if(!pt)return;pt.x=e.clientX;pt.y=e.clientY;
 if(PLAN.pinch&&PLAN.ptr.size>=2){
  const[a,b]=[...PLAN.ptr.values()],d=Math.hypot(a.x-b.x,a.y-b.y)||1,mx=(a.x+b.x)/2,my=(a.y+b.y)/2;
  PLAN.hh=Math.max(3,Math.min(60,PLAN.pinch.hh0*PLAN.pinch.d0/d));
  PLAN.cx=PLAN.pinch.an[0]-(mx-pW/2)/pK();PLAN.cz=PLAN.pinch.an[1]-(my-pYC())/pK();return;
 }
 planMove(e);
});
pcv.addEventListener('pointerup',planUp);pcv.addEventListener('pointercancel',planUp);
pcv.addEventListener('wheel',e=>{e.preventDefault();planZoom(Math.exp(e.deltaY*.0015),e.clientX,e.clientY);},{passive:false});
addEventListener('resize',()=>{if(planActive)planSize();});
addEventListener('keydown',e=>{if(planActive&&e.code==='Escape')planClose();});

// ---------- Mygtukai ----------
$('planClose').onclick=planClose;
$('planOk').onclick=planApply;
$('planZin').onclick=()=>planZoom(.8);$('planZout').onclick=()=>planZoom(1.25);$('planCenter').onclick=()=>{planFit();};
for(const b of document.querySelectorAll('#planTabs button'))b.onclick=()=>{if(PLAN.draw)return;PLAN.mode=b.dataset.m;PLAN.sel=null;planUI();};
for(const b of document.querySelectorAll('#pcShape button[data-p]'))b.onclick=()=>{
 const poly=fpPreset(b.dataset.p),o=fpDefaultOpenings(poly,houseCfg);
 PLAN.poly=poly;PLAN.doors=o.doors;PLAN.windows=o.windows;PLAN.sel=null;planFit();planUI();
};
$('planDraw').onclick=()=>{PLAN.draw=[];PLAN.sel=null;planUI();};
$('planUndo').onclick=()=>{if(PLAN.draw&&PLAN.draw.length)PLAN.draw.pop();planUI();};
$('planFinish').onclick=planDrawFinish;
$('planCancelDraw').onclick=()=>{PLAN.draw=null;planUI();};
$('planOpenDel').onclick=()=>{
 const s=PLAN.sel;if(!s)return;
 if(s.kind==='door'&&PLAN.doors.length<=1){toast('Namui reikia bent vienų durų.');return;}
 (s.kind==='door'?PLAN.doors:PLAN.windows).splice(s.idx,1);PLAN.sel=null;planUI();
};

// ---------- Piešimas ----------
function pPill(c,txt,x,y,fg,bg){
 c.font='700 12px "Roboto Condensed",sans-serif';
 const w=c.measureText(txt).width+10,h=18;
 c.fillStyle=bg||'rgba(24,32,27,.85)';c.beginPath();c.roundRect?c.roundRect(x-w/2,y-h/2,w,h,6):c.rect(x-w/2,y-h/2,w,h);c.fill();
 c.fillStyle=fg||'#f6f1e4';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y+.5);
}
function planDraw(){
 const c=pctx,k=pK();
 c.setTransform(pDpr,0,0,pDpr,0,0);c.fillStyle='#26332a';c.fillRect(0,0,pW,pH);
 // tinklelis: 1 m ir 5 m
 const tl=s2p(0,0),br=s2p(pW,pH);
 c.lineWidth=1;
 for(let x=Math.floor(tl[0]);x<=br[0];x++){const s=p2s(x,0)[0];c.strokeStyle=x%5===0?'rgba(255,255,255,.17)':'rgba(255,255,255,.06)';c.beginPath();c.moveTo(s,0);c.lineTo(s,pH);c.stroke();}
 for(let z=Math.floor(tl[1]);z<=br[1];z++){const s=p2s(0,z)[1];c.strokeStyle=z%5===0?'rgba(255,255,255,.17)':'rgba(255,255,255,.06)';c.beginPath();c.moveTo(0,s);c.lineTo(pW,s);c.stroke();}
 const o0=p2s(0,0);c.strokeStyle='rgba(242,180,65,.55)';c.beginPath();c.moveTo(o0[0]-8,o0[1]);c.lineTo(o0[0]+8,o0[1]);c.moveTo(o0[0],o0[1]-8);c.lineTo(o0[0],o0[1]+8);c.stroke();
 const poly=PLAN.poly,m=PLAN.mode;
 if(!PLAN.draw||PLAN.poly.length){
  const sp=poly.map(q=>p2s(q[0],q[1]));
  c.beginPath();sp.forEach((q,j)=>j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();
  c.fillStyle=PLAN.draw?'rgba(240,230,205,.07)':'rgba(240,230,205,.22)';c.fill();
  c.lineJoin='miter';c.lineWidth=Math.max(5,.25*k);c.strokeStyle=PLAN.draw?'rgba(181,82,59,.35)':houseCfg.wallColor;c.stroke();
  if(!PLAN.draw){
   // kraštinių ilgiai
   const E=fpEdges(poly);
   for(const e of E){
    const a=p2s(e.a[0],e.a[1]),b=p2s(e.b[0],e.b[1]);
    if(Math.hypot(b[0]-a[0],b[1]-a[1])<46)continue;
    pPill(c,e.len.toFixed(1)+' m',(a[0]+b[0])/2+e.nx*22,(a[1]+b[1])/2+e.nz*22);
   }
   // angos
   for(const it of planOpenings()){
    const e=E[it.edge],s=p2s(it.x,it.z),w=(it.kind==='door'?fpDoorW(houseCfg.door):fpWinDims(houseCfg.window).wide)*k,th=Math.max(8,.42*k);
    const sel=PLAN.sel&&PLAN.sel.kind===it.kind&&PLAN.sel.idx===it.idx;
    c.save();c.translate(s[0],s[1]);c.rotate(Math.atan2(e.tz,e.tx));
    c.fillStyle=!it.ok?'#e05050':it.kind==='door'?'#a0693a':'#8fd0ff';
    c.fillRect(-w/2,-th/2,w,th);
    if(it.kind==='door'&&it.ok){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1.5;c.setLineDash([4,3]);c.beginPath();c.arc(-w/2,0,w,0,Math.PI/2);c.stroke();c.setLineDash([]);}
    c.lineWidth=sel?3:1.5;c.strokeStyle=sel?'#f2b441':'rgba(20,28,24,.85)';c.strokeRect(-w/2,-th/2,w,th);
    c.restore();
   }
   if(m==='shape'){
    sp.forEach((q,j)=>{
     const hot=PLAN.drag&&PLAN.drag.kind==='v'&&PLAN.drag.i===j&&PLAN.drag.moved;
     c.beginPath();c.arc(q[0],q[1],hot?12:9,0,Math.PI*2);c.fillStyle=hot?'#f2b441':'#fff';c.fill();c.lineWidth=2;c.strokeStyle='rgba(20,28,24,.9)';c.stroke();
    });
   }
  }
 }
 // braižomas kontūras
 if(PLAN.draw){
  const d=PLAN.draw.map(q=>p2s(q[0],q[1]));
  if(d.length){
   c.beginPath();d.forEach((q,j)=>j?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));
   c.lineWidth=Math.max(4,.25*k);c.strokeStyle=houseCfg.wallColor;c.lineJoin='miter';c.stroke();
   if(d.length>=3){c.setLineDash([6,5]);c.lineWidth=2;c.strokeStyle='#f2b441';c.beginPath();c.moveTo(d[d.length-1][0],d[d.length-1][1]);c.lineTo(d[0][0],d[0][1]);c.stroke();c.setLineDash([]);}
   d.forEach((q,j)=>{c.beginPath();c.arc(q[0],q[1],j===0?12:8,0,Math.PI*2);c.fillStyle=j===0?'#f2b441':'#fff';c.fill();c.lineWidth=2;c.strokeStyle='rgba(20,28,24,.9)';c.stroke();
    if(j>0){const a=PLAN.draw[j-1],b=PLAN.draw[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]),p0=d[j-1];if(L>0&&Math.hypot(q[0]-p0[0],q[1]-p0[1])>46)pPill(c,L.toFixed(1)+' m',(q[0]+p0[0])/2,(q[1]+p0[1])/2-16);}});
  }
 }
}
(function planLoop(){requestAnimationFrame(planLoop);if(planActive)planDraw();})();
