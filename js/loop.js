'use strict';
// Alm-X-Press · Hauptschleife: Bewegung, Kollision, Kamera, Anzeige
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
let last = performance.now(), tsK = 0, fwK = 1;   // tsK: how much the rider is balancing in place (track stand) while the 3-2-1 runs
renderer.setAnimationLoop(now=>{
  if(state!=='count'){ const w = ctlShow && state==='run' && time<6; if($('ctlhint').hidden===w) $('ctlhint').hidden = !w; }
  // im Rennen holen langsame Handys in Teilschritten auf
  const real = Math.min(net.race?0.25:0.05,(now-last)/1000), dt = Math.min(0.05,real); last = now;
  if(state==='count'){   // 3, 2, 1: Zeit, das Handy ruhig zu halten
    count -= real;
    const shown = count>2.4 ? '…' : count>0 ? Math.ceil(count/0.8) : '';
    if(shown!==$('big').textContent){ if(shown==='…') ; else if(shown) SFX.beep(false); else SFX.beep(true); }
    $('big').classList.add('cnt'); $('big').textContent = shown;
    $('ctlhint').hidden = !ctlShow;
    if(count<=0){ state = 'run'; runStarted = true; resuming = false; net.t0 = now; pop('Los!',600); $('big').classList.add('cnt'); }
  }
  for(let rest=real; state==='run' && rest>0.001; rest-=0.05) update(Math.min(0.05,rest));
  if(state!=='run') ambStop();
  duoFrame(now);
  const sp = state==='splash';
  if(sp){ const tt0 = now/1000; pedal(tt0*4.2); for(let i=1;i<wheels.length;i++) wheels[i].rotation.x -= 7*dt; wheels[0].rotation.x -= 0.4*dt; }
  nose += ((sp ? 0.62+0.04*Math.sin(now/1000*1.7) : wheelie ? 0.8 : 0)-nose)*Math.min(1,dt*12);
  const turn = flip>=0 ? Math.PI*2*Math.min(1,flip/0.65) : 0, spin = turn*flipDir, side = Math.sin(turn/2);
  // leicht schräg, sonst sieht man Wheelie und Salto von hinten kaum
  bike.rotation.y = steerYaw + nose*0.85 + (sp ? -0.5+0.1*Math.sin(now/1000*0.9) : 0) + side*0.9 + (spinT>=0 ? spinDir*Math.PI*2*Math.min(1,spinT/0.7) : 0);
  tsK += ((state==='count' && !resuming ? 1 : 0)-tsK)*Math.min(1,dt*6);
  const tt = now/1000;
  standK = tsK;
  if(tsK>0.01 && state==='count'){ bike.rotation.z = 0.1*tsK + Math.sin(tt*3.1)*0.05*tsK; pedal(1.57+Math.sin(tt*4.2)*0.12*tsK); }   // track stand: tiny rocking and pedal corrections
  steerG.rotation.y = steerYaw*1.4 + tsK*(0.75+Math.sin(tt*2.3)*0.08);   // the front wheel turns into the curve; turned in for the track stand
  tip(bike,nose,x,y+shake);
  // Salto dreht um die Mitte von Rad und Fahrerin (Höhe 1)
  bike.position.x -= Math.sin(spin)*Math.sin(bike.rotation.y);
  bike.position.y += 1-Math.cos(spin);
  bike.position.z -= Math.sin(spin)*Math.cos(bike.rotation.y);
  spread += ((free>=0 && free<0.5 ? 1 : 0)-spread)*Math.min(1,dt*14);
  rider.rotation.x += ((duck>0?-1.1:wheelie>0||sp?-0.4:spread>0.05?0.2:0)-rider.rotation.x)*Math.min(1,dt*20);
  rider.rotation.x -= 0.12*tsK; rider.position.y = 1.15+0.1*tsK; rider.position.z = 0.18-0.02*tsK;   // track stand: rider stands up on the pedals
  arms();
  bike.rotation.x = Math.max(-0.25,Math.min(0.3,vy*0.025))+hill*0.1+nose+spin;
  bend.value.set(curve*0.0022,hill*0.0011);
  range.position.x = -curve*14;
  // Kamera steigt mit auf den Steg
  camLift += ((floorY>=1 ? 2.4 : Math.max(0,y-1.8)*0.6)-camLift)*Math.min(1,dt*4);
  const cs = trailLevel ? curve*1.4 : 0;   // in the trail the camera swings into the bends
  const k1 = 1-tsK;   // during the track stand the camera swings to the side to show the rider in profile
  camera.fov = baseFov+9*boostK; camera.updateProjectionMatrix?.();
  camera.position.set(x*0.55-cs*0.35 + 2.4*tsK, 3.9+camLift - 0.6*tsK, 6.5 - 1.2*tsK);
  camera.lookAt((x*0.55+cs*1.6)*k1 + x*tsK, (1+camLift*0.9)*k1 + 1.1*tsK, -8*k1);
  if(sp){ camera.fov = innerWidth<innerHeight ? 66 : 42; camera.updateProjectionMatrix?.(); camera.position.set(0.7,1.5,6.6); camera.lookAt(0,1.45,0); }
  renderer.render(scene,camera);
});
window.game = {get info(){ return {state,dist,lives,apples,x,y,duck,speed,cargoN,pkDel,pkLost,pkWob,fall:!!pkFall}; }};
