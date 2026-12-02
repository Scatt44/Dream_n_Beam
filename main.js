// Žaidimo ciklas – išsaugota esama statybų, automobilio, valdymo ir kameros logika.
// Shift (kompiuteryje) – bėgimas. Telefone lieka tas pats vairalazdės valdymas.
let tmr=0,wt=0;
const clk=new T.Clock();
(function loop(){
  requestAnimationFrame(loop);
  const dt=Math.min(clk.getDelta(),.05);
  if(typeof planActive!=='undefined'&&planActive)return;   // Namo plano redaktorius (2D)
  if(typeof terrFrame==='function'&&terrFrame(dt))return;   // Teritorijų žemėlapis (vaizdas iš viršaus)
  tmr+=dt;
  let moving=false,sp=0,running=!!(keys.ShiftLeft||keys.ShiftRight);

  if(inCar) drive(dt);
  else if(inDozer){driveDozer(dt);moving=Math.abs(dozerSpeed)>.15;sp=Math.min(1,Math.abs(dozerSpeed)/5);}
  else if(bld){
    const k=bld.k,wk=siteWork(k,bld.p);
    const dx=wk.x-ch.position.x,dz=wk.z-ch.position.z,d=Math.hypot(dx,dz);
    siteTool(wk.tool);
    buildLift+=((wk.lift||0)-buildLift)*Math.min(1,dt*5);   // statytojas lipa ant pastolių
    // Histerezė: kai statytojas jau dirba, jis neperšoka tarp "ėjimo" ir "darbo" būsenų (be virpėjimo).
    if(wk.walk)bld.w=false;            // eina aplink namą – darbas laikinai sustoja
    else if(!bld.w&&d<=wk.tol)bld.w=true;
    else if(bld.w&&d>wk.tol*1.8+.3)bld.w=false;
    let step=0;
    if(!bld.w){
      step=Math.min(d,6*dt);
      ch.rotation.y=Math.atan2(dx,dz);
    } else {
      step=Math.min(d,4*dt);           // dirbdamas švelniai seka taikinį
      ch.rotation.y=Math.atan2(wk.fx-ch.position.x,wk.fz-ch.position.z);
      bld.p=Math.min(1,bld.p+dt/S[k].dur);
      prog(k,bld.p);
      aR.rotation.x=wk.a0+Math.sin(tmr*wk.sp)*wk.a1;
      $('pb').style.width=bld.p*100+'%';
    }
    if(d>.001&&step>0){ch.position.x+=dx/d*step;ch.position.z+=dz/d*step}
    if(step/dt>1.5){moving=true;sp=1}
    if(bld.p>=1){
      done[k]=true;
      toast(k==5?'Namas baigtas! Dabar pastatyk tvorą ir taką.':'✅ '+S[k].n+' baigta!');
      if(done.every(Boolean)&&done.length==8)toast('Sveikinu! Viskas pastatyta 🎉',5000);
      bld=null;$('pbw').style.display='none';
      sel=S.findIndex((s,i)=>!done[i]&&!lock(i));sm=st=-1;aR.rotation.x=0;siteTool(null);
    }
  } else {
    let ix=jx+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
    let iy=jy+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
    const l=Math.hypot(ix,iy);
    if(l>.1){
      if(l>1){ix/=l;iy/=l}
      const mx=Math.cos(yaw)*ix+Math.sin(yaw)*iy;
      const mz=-Math.sin(yaw)*ix+Math.cos(yaw)*iy;
      const speed=running?9:6,ppx=ch.position.x,ppz=ch.position.z;
      ch.position.x=cl(ch.position.x+mx*speed*dt,-70,70);
      ch.position.z=cl(ch.position.z+mz*speed*dt,-70,70);
      ch.rotation.y=Math.atan2(mx,mz);
      moving=true;sp=Math.min(1,l);
      for(const[x,z,r]of obs){
        const ax=ch.position.x-x,az=ch.position.z-z,q=Math.hypot(ax,az),m=r+.45;
        if(q<m){ch.position.x=x+ax/q*m;ch.position.z=z+az/q*m}
      }
      if(houseInside){if(typeof houseInsideClamp==='function')houseInsideClamp(ppx,ppz);}
      else if(typeof plotCollide==='function')plotCollide();
    }
    aR.rotation.x*=.8;
  }

  if(!bld)siteTool(null);
  if(moving&&!inDozer){
    wt+=dt*(running?14:10)*sp;
    const stride=running?.92:.68;
    const armSwing=running?.78:.58;
    const gait=Math.sin(wt);
    lL.rotation.x=gait*stride;
    lR.rotation.x=-gait*stride;
    // Keliai labiau sulenkiami, kai koja kyla ir juda pirmyn.
    kL.rotation.x=Math.max(0, -gait)*.62;
    kR.rotation.x=Math.max(0, gait)*.62;
    aL.rotation.x=-gait*armSwing;
    if(!bld)aR.rotation.x=gait*armSwing;else aR.rotation.x=-.5;
    // Lengvas priešingas alkūnių sulenkimas suteikia rankoms natūralų mostą.
    eL.rotation.x=-.12-Math.max(0, gait)*.42;
    eR.rotation.x=-.12-Math.max(0, -gait)*.42;
  } else if(!inDozer) {
    lL.rotation.x*=.8;lR.rotation.x*=.8;
    aL.rotation.x*=.8;
    kL.rotation.x*=.8;kR.rotation.x*=.8;
    eL.rotation.x*=.8;eR.rotation.x*=.8;
  }

  if(typeof terrainHeight==='function'){if(!bld){buildLift*=Math.max(0,1-dt*8);if(buildLift<.01)buildLift=0;}if(!inCar&&!inDozer)ch.position.y=terrainHeight(ch.position.x,ch.position.z)+buildLift;car.position.y=terrainHeight(car.position.x,car.position.z);if(!inDozer)dozer.position.y=terrainHeight(dozer.position.x,dozer.position.z);}
  const tp=inDozer?dozer.position:(inCar?car.position:ch.position),dd=(inCar||inDozer)?dist*1.5:dist;
  if(!inDozer)evUpd();dozerUpdate();envUpd(dt);
  if(houseInside)houseCutaway();
  if(!houseInside && !inCar && !inDozer && !bld && houseNear()){
    $('houseInside').hidden=false;
  }else if(!houseInside){$('houseInside').hidden=true;}

  cam.position.set(
    tp.x+Math.sin(yaw)*Math.cos(pit)*dd,
    1.5+Math.sin(pit)*dd,
    tp.z+Math.cos(yaw)*Math.cos(pit)*dd
  );
  cam.lookAt(tp.x,1.2,tp.z);
  shadowFollow();R.render(sc,cam);
})();
