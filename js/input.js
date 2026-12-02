// valdymas
const keys={};addEventListener('keydown',e=>keys[e.code]=1);addEventListener('keyup',e=>keys[e.code]=0);
let yaw=0,pit=.5,dist=9,jx=0,jy=0;
const cv=R.domElement,dr={};
cv.addEventListener('pointerdown',e=>{dr[e.pointerId]=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});
const DMIN=2.5,DMAX=30;
function zoomBy(f){dist=cl(dist*f,DMIN,DMAX);}
cv.addEventListener('pointermove',e=>{
 const d=dr[e.pointerId];if(!d)return;
 const ids=Object.keys(dr);
 if(ids.length>=2){   // du pirštai: suglaudimas / praplėtimas = zoom
  const oid=ids.find(k=>+k!==e.pointerId),o=dr[oid];
  const pd=Math.hypot(d[0]-o[0],d[1]-o[1]);
  d[0]=e.clientX;d[1]=e.clientY;
  const nd=Math.hypot(d[0]-o[0],d[1]-o[1]);
  if(pd>8&&nd>8)zoomBy(pd/nd);
  return;
 }
 yaw-=(e.clientX-d[0])*.006;pit=cl(pit+(e.clientY-d[1])*.004,.15,1.2);d[0]=e.clientX;d[1]=e.clientY;
});
const up=e=>delete dr[e.pointerId];cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{dist=cl(dist+e.deltaY*.01,DMIN,DMAX)});
// Zoom mygtukai (+ / −): laikant nuspaustą kartoja.
for(const [id,f] of [['zoomIn',.88],['zoomOut',1.14]]){
 const b=$(id);let t=null;
 const stop=()=>{clearInterval(t);t=null;};
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();zoomBy(f);stop();t=setInterval(()=>zoomBy(f),70);});
 for(const ev of ['pointerup','pointercancel','pointerleave'])b.addEventListener(ev,stop);
}
const joy=$('joy'),kn=$('kn');let jp=null;
function jm(e){const r=joy.getBoundingClientRect();let x=e.clientX-r.left-60,y=e.clientY-r.top-60;const l=Math.hypot(x,y);if(l>45){x*=45/l;y*=45/l}jx=x/45;jy=y/45;kn.style.transform=`translate(${x}px,${y}px)`}
joy.addEventListener('pointerdown',e=>{jp=e.pointerId;joy.setPointerCapture(jp);jm(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===jp)jm(e)});
const je=e=>{if(e.pointerId===jp){jp=null;jx=jy=0;kn.style.transform=''}};joy.addEventListener('pointerup',je);joy.addEventListener('pointercancel',je);
