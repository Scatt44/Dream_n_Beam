// valdymas
const keys={};addEventListener('keydown',e=>keys[e.code]=1);addEventListener('keyup',e=>keys[e.code]=0);
let yaw=0,pit=.5,dist=9,jx=0,jy=0;
const cv=R.domElement,dr={};
cv.addEventListener('pointerdown',e=>{dr[e.pointerId]=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{const d=dr[e.pointerId];if(!d)return;yaw-=(e.clientX-d[0])*.006;pit=cl(pit+(e.clientY-d[1])*.004,.15,1.2);d[0]=e.clientX;d[1]=e.clientY});
const up=e=>delete dr[e.pointerId];cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>dist=cl(dist+e.deltaY*.01,4,18));
const joy=$('joy'),kn=$('kn');let jp=null;
function jm(e){const r=joy.getBoundingClientRect();let x=e.clientX-r.left-60,y=e.clientY-r.top-60;const l=Math.hypot(x,y);if(l>45){x*=45/l;y*=45/l}jx=x/45;jy=y/45;kn.style.transform=`translate(${x}px,${y}px)`}
joy.addEventListener('pointerdown',e=>{jp=e.pointerId;joy.setPointerCapture(jp);jm(e)});
joy.addEventListener('pointermove',e=>{if(e.pointerId===jp)jm(e)});
const je=e=>{if(e.pointerId===jp){jp=null;jx=jy=0;kn.style.transform=''}};joy.addEventListener('pointerup',je);joy.addEventListener('pointercancel',je);
