// Žaidimo ciklas – išsaugota esama statybų, automobilio, valdymo ir kameros logika.
// Shift (kompiuteryje) – bėgimas. Telefone lieka tas pats vairalazdės valdymas.
let tmr=0,wt=0;
const clk=new T.Clock();
(function loop(){
  requestAnimationFrame(loop);
  const dt=Math.min(clk.getDelta(),.05);
  tmr+=dt;
  let moving=false,sp=0,running=!!(keys.ShiftLeft||keys.ShiftRight);

  if(inCar) drive(dt);
  else if(inDozer){driveDozer(dt);moving=Math.abs(dozerSpeed)>.15;sp=Math.min(1,Math.abs(dozerSpeed)/5);}
  else if(bld){
    const k=bld.k;
    // Statytojas eina į pasirinkto namo vietą. Ankstesnė versija skaitė
    // neegzistuojantį userData.at lauką ir sustabdydavo visą žaidimo ciklą.
    const target=new T.Vector3(H.position.x,0,H.position.z+5.2);
    const dx=target.x-ch.position.x,dz=target.z-ch.position.z,d=Math.hypot(dx,dz);
    if(d>.65){
      ch.position.x+=dx/d*6*dt;
      ch.position.z+=dz/d*6*dt;
      ch.rotation.y=Math.atan2(dx,dz);
      moving=true;sp=1;
    } else {
      ch.rotation.y=Math.atan2(H.position.x-ch.position.x,H.position.z-ch.position.z);
      bld.p=Math.min(1,bld.p+dt/S[k].dur);
      prog(k,bld.p);
      aR.rotation.x=-1.6+Math.sin(tmr*12)*.7;
      $('pb').style.width=bld.p*100+'%';
    }
    if(bld.p>=1){
      done[k]=true;
      toast(k==3?'Namas baigtas! Dabar pastatyk tvorą ir taką.':'✅ '+S[k].n+' baigta!');
      if(done.every(Boolean)&&done.length==6)toast('Sveikinu! Viskas pastatyta 🎉',5000);
      bld=null;$('pbw').style.display='none';
      sel=S.findIndex((s,i)=>!done[i]&&!lock(i));sm=st=-1;aR.rotation.x=0;
    }
  } else {
    let ix=jx+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
    let iy=jy+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0);
    const l=Math.hypot(ix,iy);
    if(l>.1){
      if(l>1){ix/=l;iy/=l}
      const mx=Math.cos(yaw)*ix+Math.sin(yaw)*iy;
      const mz=-Math.sin(yaw)*ix+Math.cos(yaw)*iy;
      const speed=running?9:6;
      ch.position.x=cl(ch.position.x+mx*speed*dt,-70,70);
      ch.position.z=cl(ch.position.z+mz*speed*dt,-70,70);
      ch.rotation.y=Math.atan2(mx,mz);
      moving=true;sp=Math.min(1,l);
      for(const[x,z,r]of obs){
        const ax=ch.position.x-x,az=ch.position.z-z,q=Math.hypot(ax,az),m=r+.45;
        if(q<m){ch.position.x=x+ax/q*m;ch.position.z=z+az/q*m}
      }
      if(done[1]){
        const px=ch.position.x,pz=ch.position.z+12;
        if(Math.abs(px)<4.6&&Math.abs(pz)<3.6){
          const ex=4.6-Math.abs(px),ez=3.6-Math.abs(pz);
          if(ex<ez)ch.position.x=Math.sign(px||1)*4.6;
          else ch.position.z=-12+Math.sign(pz||1)*3.6;
        }
      }
    }
    aR.rotation.x*=.8;
  }

  if(moving&&!inDozer){
    wt+=dt*(running?14:10)*sp;
    const stride=running?.92:.68;
    const armSwing=running?.78:.58;
    lL.rotation.x=Math.sin(wt)*stride;
    lR.rotation.x=-Math.sin(wt)*stride;
    aL.rotation.x=-Math.sin(wt)*armSwing;
    if(!bld)aR.rotation.x=Math.sin(wt)*armSwing;
  } else if(!inDozer) {
    lL.rotation.x*=.8;lR.rotation.x*=.8;
    aL.rotation.x*=.8;
  }

  if(typeof terrainHeight==='function'){if(!inCar&&!inDozer)ch.position.y=terrainHeight(ch.position.x,ch.position.z);car.position.y=terrainHeight(car.position.x,car.position.z);if(!inDozer)dozer.position.y=terrainHeight(dozer.position.x,dozer.position.z);}
  const tp=inDozer?dozer.position:(inCar?car.position:ch.position),dd=(inCar||inDozer)?dist*1.5:dist;
  if(!inDozer)evUpd();dozerUpdate();envUpd(dt);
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
