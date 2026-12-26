'use strict';
// Alm-X-Press · Modelle: Rad und Fahrerin, Tiere, Wanderer, Fahrzeuge, Hindernisse
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
// Radl mit Fahrerin oder Fahrer
casting = true;
const bike = new THREE.Group(); scene.add(bike); bike.rotation.order = 'YXZ';
const tyreG = new THREE.TorusGeometry(0.38,0.075,10,24), rimG = new THREE.TorusGeometry(0.31,0.022,6,24);
const wheels = [-0.65,0.65].map(z=>{
  const w = new THREE.Group(); w.position.set(0,0.45,z); bike.add(w);
  for(const [geo,c] of [[tyreG,0x1d1d1d],[rimG,0xd8d8d8]]){ const m = part(w,geo,c,1,1,1,0,0,0); m.rotation.y = Math.PI/2; }
  for(let i=0;i<4;i++) part(w,boxG,0xc4c4c4,0.02,0.62,0.02,0,0,0).rotation.x = i*Math.PI/4;
  for(let i=0;i<18;i++){   // feine, versetzte Stollen: man sieht die Drehung, ohne dass es gestreift wirkt
    const a = i*Math.PI/9;
    part(w,boxG,0x5c5c5c,0.05,0.025,0.06,i%2?0.028:-0.028,0.452*Math.cos(a),0.452*Math.sin(a)).rotation.x = a;
  }
  part(w,cylG,0x9aa0a6,0.07,0.26,0.07,0,0,0).rotation.z = Math.PI/2;   // Nabe
  return w;
});
// Farben: Rot und Türkis heben sich von Erde, Wiese, Schotter und Asphalt ab
const C = {frame:0x12939a,jersey:0xe0243a,jersey2:0x9c1226,white:0xffffff,shorts:0x1c2340,skin:0xf0c29a,hair:0x6b3b1c,helmet:0xf6f1e6,helmet2:0xe0572b,helmet3:0xc9c2b2,pack:0x146c72,black:0x1d1d1d};
for(const [a,b] of [[[0,0.5,0.05],[0,0.98,0.2]],
  [[0,0.95,0.2],[0,0.98,-0.45]],[[0,0.5,0.05],[0,0.98,-0.45]],[[0,0.9,-0.555],[0,1.18,-0.5]]]) tube(bike,C.frame,a,b,0.085);
const front = [wheels[0]];   // front wheel, fork and handlebar turn together when steering
for(const s of [-0.12,0.12]){
  tube(bike,C.frame,[s,0.45,0.65],[s*0.5,0.5,0.05],0.035);     // Kettenstrebe
  tube(bike,C.frame,[s,0.45,0.65],[s*0.3,0.95,0.2],0.032);    // Sitzstrebe
  front.push(tube(bike,C.frame,[s,0.45,-0.65],[s*0.3,0.92,-0.55],0.055)); // Gabel
}
tube(bike,0x9aa0a6,[0,0.98,0.2],[0,1.07,0.23],0.05);
front.push(tube(bike,C.black,[-0.42,1.19,-0.5],[0.42,1.19,-0.5],0.07));
for(const x of [-0.4,0.4]) front.push(part(bike,ballG,C.jersey,0.13,0.1,0.1,x,1.19,-0.5));       // Griffe
const steerG = new THREE.Group(); steerG.position.set(0,0.95,-0.5); bike.add(steerG);
for(const c of front){ bike.remove(c); c.position.y -= 0.95; c.position.z += 0.5; steerG.add(c); }
part(bike,ballG,C.black,0.2,0.09,0.38,0,1.09,0.23);                                   // Sattel
for(let i=0;i<3;i++){   // kurzes Schutzblech über dem Hinterrad
  const a = i*0.22;
  part(bike,boxG,C.frame,0.07,0.02,0.13,0,0.45+0.52*Math.cos(a),0.65+0.52*Math.sin(a)).rotation.x = a;
}
part(bike,boxG,0xff3b30,0.09,0.07,0.04,0,0.45+0.52*Math.cos(0.62),0.65+0.52*Math.sin(0.62)).rotation.x = 0.62;   // Rücklicht

// Oberkörper (dreht sich beim Ducken um die Hüfte)
const rider = new THREE.Group(); rider.position.set(0,1.15,0.18); bike.add(rider);
const torsoG = new THREE.CylinderGeometry(0.25,0.18,0.56,14);
const torso = part(rider,torsoG,C.jersey,1,1,0.75,0,0.31,-0.09); torso.rotation.x = -0.3;
part(rider,ballG,C.shorts,0.38,0.24,0.32,0,0.03,0);
part(rider,ballG,C.jersey,0.58,0.24,0.34,0,0.56,-0.17);                               // Schultern
{ // Rückentaschen, Bergemblem und Kragen: liegen flach auf dem Rücken (Zylinderfläche, keine überstehenden Kanten)
  const back = (h,x,out)=>{ const r = 0.215+0.125*h, zl = Math.sqrt(Math.max(r*r-x*x,0.0004))*0.75+out;
    return [0.31+h*0.955+zl*0.2955, -0.09-0.2955*h+zl*0.955]; };
  for(const x of [-0.11,0,0.11]){
    const th = Math.asin(x/(0.215-0.125*0.17)), [y,z] = back(-0.17,x,0.0);
    part(rider,boxG,C.jersey2,0.085,0.085,0.03,x,y,z).rotation.set(-0.3,th,0);
    const [y2,z2] = back(-0.12,x,0.0);
    part(rider,boxG,C.white,0.085,0.014,0.032,x,y2,z2).rotation.set(-0.3,th,0);
  }
  for(let k=-2;k<=2;k++){   // Trikotstreifen: fünf schmale Stücke, die der Rundung des Rückens folgen
    const x = k*0.07, [by,bz] = back(0.06,x,-0.004);
    part(rider,boxG,C.white,0.075,0.07,0.03,x,by,bz).rotation.set(-0.3,Math.asin(x/(0.215+0.125*0.06)),0);
  }
  const [ey,ez] = back(0.19,0,0.0);
  part(rider,coneG,C.white,0.16,0.13,0.02,0,ey,ez).rotation.x = -0.3;
  part(rider,cylG,C.white,0.3,0.05,0.26,0,0.6,-0.2);   // Kragen
}
tube(rider,C.skin,[0,0.6,-0.2],[0,0.74,-0.22],0.13);                                  // Hals
part(rider,ballG,C.skin,0.35,0.37,0.35,0,0.86,-0.23);
for(const s of [-1,1]) part(rider,ballG,C.skin,0.07,0.1,0.07,s*0.18,0.84,-0.23);      // Ohren
part(rider,ballG,C.hair,0.34,0.24,0.28,0,0.85,-0.17);
const ponytail = new THREE.Group(); ponytail.position.set(0,0.84,-0.05); rider.add(ponytail);
part(ponytail,ballG,C.hair,0.13,0.28,0.13,0,-0.1,0.05).rotation.x = -0.5;
const domeG = new THREE.SphereGeometry(0.5,18,9,0,Math.PI*2,0,Math.PI/2);
part(rider,domeG,C.helmet,0.46,0.4,0.52,0,0.91,-0.23);
part(rider,domeG,C.helmet2,0.1,0.43,0.54,0,0.91,-0.23);                                 // Streifen
for(const s of [-1,1]){   // diagonal ridges, rear vents, chin strap
  part(rider,domeG,C.helmet3,0.1,0.43,0.54,0,0.91,-0.23).rotation.y = s*0.62;
  tube(rider,C.black,[s*0.2,0.9,-0.2],[s*0.14,0.76,-0.3],0.013);
}
part(rider,cylG,C.helmet3,0.47,0.05,0.53,0,0.9,-0.23);                                 // Randband
part(rider,ballG,C.helmet,0.22,0.16,0.2,0,0.93,0.03);                                   // Hinterkopf-Schale
part(rider,ballG,C.black,0.08,0.06,0.04,0,0.89,0.09);                                  // Verstellrad
part(rider,boxG,C.helmet2,0.3,0.03,0.14,0,0.88,-0.5).rotation.x = 0.18;               // Schirm

// Beine treten: Fuß kreist mit der Kurbel, das Knie wird daraus berechnet
const joint = new THREE.Vector3(), dir = new THREE.Vector3();
function place(m,a,b){
  dir.fromArray(b).sub(joint.fromArray(a));
  m.scale.y = dir.length(); m.position.copy(joint).addScaledVector(dir,0.5); m.quaternion.setFromUnitVectors(UP,dir.normalize());
}
const legsOfRider = [-1,1].map(s=>({s,
  thigh:part(bike,cylG,C.shorts,0.17,1,0.17,0,0,0), shin:part(bike,cylG,C.skin,0.11,1,0.11,0,0,0),
  knee:part(bike,ballG,C.skin,0.13,0.13,0.13,0,0,0), sock:part(bike,cylG,C.white,0.12,0.12,0.12,0,0,0),
  shoe:part(bike,ballG,C.black,0.15,0.11,0.27,0,0,0), crank:part(bike,cylG,0x9aa0a6,0.04,1,0.04,0,0,0)
}));
// Cargo on the rear rack: three crates, every lost heart throws one off (descent only)
const cargo = new THREE.Group(); bike.add(cargo);
part(cargo,boxG,0x4a4a4a,0.34,0.03,0.38,0,0.93,0.68,false);
const crate = (g,sc=1)=>{ part(g,boxG,0xb98a52,0.15*sc,0.15*sc,0.15*sc,0,0,0,false); part(g,boxG,0x8b6234,0.16*sc,0.03*sc,0.16*sc,0,0.05*sc,0,false); part(g,boxG,0xf3efe4,0.06*sc,0.06*sc,0.152*sc,0,0,0,false); };
const crates = [[-0.09,1.03,0.7],[0.09,1.03,0.7],[0,1.18,0.7]].map(([cx,cy,cz])=>{ const g = new THREE.Group(); g.position.set(cx,cy,cz); cargo.add(g); crate(g,1.5); return g; });
const flying = []; let cargoN = 3, pkMax = 3, pkDel = 0, pkWob = false, pkLost = 0, pkFall = null, pkWobT = 0, nextCarpet = 0, rootSigns = 0, carpetId = 0, lastJoltId = 0;
// Parcels (test-pakete): only falls cost hearts, only root carpets cost parcels. Delivered at the huts at 500 and 1500 m and in the village.
const PK_STATIONS = [500,1500,2000], PK_CARPETS = [220,420,700,1250,1650,1880], pkCarpets = [];
const pkMark = new THREE.Group(); part(pkMark,boxG,0xf5d20c,1.3,0.03,1.3,0,0.04,0,false); scene.add(pkMark); pkMark.visible = false;
function cargoReset(){
  pkMax = PK_STATIONS.filter(d=>d>startAt).length; cargoN = pkMax; pkDel = pkLost = 0; pkWob = false; pkWobT = 0; lastJoltId = rootSigns = 0; pkCarpets.length = 0;
  if(pkFall){ scene.remove(pkFall.m); pkFall = null; } pkMark.visible = false;
  nextCarpet = PK_CARPETS.findIndex(d=>d>startAt+40); if(nextCarpet<0) nextCarpet = PK_CARPETS.length;
  crates.forEach((c,i)=>{ c.visible = i<cargoN; c.rotation.z = 0; });
  for(const f of flying) scene.remove(f.m); flying.length = 0; cargo.visible = descending() && !net.race;
}
function pkJolt(id){   // a root carpet hit the rack: first it wobbles, the next carpet throws the top parcel off (stage 1: wobble only)
  if(id===lastJoltId || !descending() || net.race || state!=='run' || cargoN<=0) return;
  lastJoltId = id; SFX.clack(); pkWobT = 0.5; navigator.vibrate?.(40);
  if(!pkWob || tierK()===0){ const again = pkWob; pkWob = true; pop(tierK()===0 ? (again ? '📦 Wackelt! In Stufe 1 fällt noch nichts' : '📦 Wackelt! (Stufe 1: fällt noch nicht)') : '📦 Wackelt! Wurzeln oder Sturz werfen es ab',1300); return; }
  pkDrop();
}
function pkDrop(){   // the parcel flies ahead into a free lane and can be caught by steering onto it
  if(pkFall){ scene.remove(pkFall.m); pkFall = null; pkMark.visible = false; }   // an earlier parcel still on the road is lost now
  const top = crates[cargoN-1]; cargoN--; pkLost++; pkWob = false;
  const cur = lanes3.reduce((a,b)=>Math.abs(b-x)<Math.abs(a-x) ? b : a), order = lanes3.filter(l=>l!==cur).sort((a,b)=>Math.abs(a-x)-Math.abs(b-x)).concat([cur]);
  // check the stretch where it will lie after its 0.9 s in the air
  const tx = order.find(l=>[-17,-10,-4].every(z=>!powBlocked(l,z-speed*0.9,null))) ?? cur;
  const m = new THREE.Group(); crate(m,4); scene.add(m);
  pkFall = {m,x0:x,y0:y+1.2,tx,tz:-15,t:0,T:0.9,landed:false};
  SFX.drop(); navigator.vibrate?.([60,40,60]); pop('📦 Paket runter – fang es!',1300);
}
function pkDeliver(quiet){   // a hut or the village takes the top parcel
  if(cargoN<=0) return false;
  const i = cargoN-1, m = new THREE.Group(); m.position.set(x,y+1.15,0.7); crate(m,1.5); scene.add(m);
  flying.push({m,vx:6,vy:5,vz:-2,sp:5,life:1.0});
  cargoN--; pkDel++; points += 100;   // the load stays wobbly: the next parcel on top takes over the wobble
  if(!quiet) pop('📦 Zugestellt! '+pkDel+' von '+pkMax,1500); return true;
}
function cargoTick(dt){
  const on = descending() && !net.race; cargo.visible = on;
  pkWobT = Math.max(0,pkWobT-dt);
  crates.forEach((c,i)=>{ c.visible = i<cargoN; c.rotation.z = (i===cargoN-1 && pkWob ? 0.18*Math.sin(time*16) : 0) + pkWobT*0.5*Math.sin(time*42+i); });
  for(let i=flying.length-1;i>=0;i--){
    const f = flying[i]; f.life -= dt; f.vy -= 14*dt;
    f.m.position.x += f.vx*dt; f.m.position.y = Math.max(0.08,f.m.position.y+f.vy*dt); f.m.position.z += f.vz*dt; f.m.rotation.x += f.sp*dt; f.m.rotation.z += f.sp*0.6*dt;
    if(f.life<=0){ scene.remove(f.m); flying.splice(i,1); }
  }
  if(state==='run' && on) for(const c of pkCarpets)   // sign for the first two carpets of a ride (stage 1: all), after that only sound and HUD row
     if(!c.warned && c.t.g.position.z>-speed*1.6){ c.warned = true; if(cargoN>0){ if(tierK()===0 || rootSigns++<2) pop('🌳 Wurzeln! ⬆ oder ausweichen',1100); else { pulseTxt = '🌳 Wurzeln!'; pulseEnd = time+1.6; } SFX.clack(); } }
  const f = pkFall; if(!f) return;
  if(state!=='run'){ return; }
  if(!f.landed){
    f.t += dt; const k = Math.min(1,f.t/f.T);
    f.m.position.set(f.x0+(f.tx-f.x0)*k, f.y0+(0.4-f.y0)*k+3*Math.sin(Math.PI*k), 0.7+(f.tz-0.7)*k); f.m.rotation.x += 7*dt;
    if(k>=1){ f.landed = true; f.m.rotation.set(0,0.35,0); }
  } else f.m.position.z += speed*dt;
  pkMark.visible = true; pkMark.position.set(f.tx,0,f.landed ? f.m.position.z : f.tz); { const k = 1+0.15*Math.sin(time*12); pkMark.scale.set(k,1,k); }
  if(f.landed && Math.abs(f.m.position.z)<1.1 && Math.abs(f.tx-x)<1.25 && y<1.6){ scene.remove(f.m); pkFall = null; pkMark.visible = false; cargoN++; pkLost--; SFX.apple(); tone(880,0.12,{type:'triangle',vol:0.08,delay:0.08}); pop('📦 Gefangen!',900); }
  else if(f.m.position.z>3){ scene.remove(f.m); pkFall = null; pkMark.visible = false; }
}
var standK = 0;   // 0..1: rider stands up out of the saddle (track stand)
function pedal(angle){
  const L1 = 0.42, L2 = 0.46;
  for(const l of legsOfRider){
    const a = angle + (l.s>0 ? Math.PI : 0), x = l.s*0.17;
    const py = 0.5+0.15*Math.cos(a), pz = 0.05-0.15*Math.sin(a);   // Pedal: oben nach vorne (-z), unten nach hinten
    const hy = 1.12+0.1*standK, hz = 0.2-0.02*standK, fy = py+0.09, fz = pz+0.03;
    const d = Math.hypot(fy-hy,fz-hz), uy = (fy-hy)/d, uz = (fz-hz)/d;
    const along = (L1*L1-L2*L2+d*d)/(2*d), out = Math.sqrt(Math.max(0,L1*L1-along*along));
    const knee = [x*1.15,hy+uy*along-uz*out,hz+uz*along+uy*out];
    place(l.thigh,[x*0.7,hy,hz],knee); place(l.shin,knee,[x,fy,fz]); l.knee.position.fromArray(knee);
    l.sock.position.set(x,fy,fz); l.shoe.position.set(x,py+0.05,pz-0.02);
    place(l.crank,[l.s*0.09,0.5,0.05],[l.s*0.09,py,pz]);
  }
}
pedal(0);
let spread = 0;   // 0 = Hände am Lenker, 1 = freihändig
const armsOfRider = [-1,1].map(s=>({s,
  upper:part(bike,cylG,C.jersey,0.14,1,0.14,0,0,0), cuff:part(bike,ballG,C.white,0.15,0.1,0.15,0,0,0),
  lower:part(bike,cylG,C.skin,0.095,1,0.095,0,0,0), hand:part(bike,ballG,C.black,0.13,0.12,0.14,s*0.37,1.2,-0.5)
}));
function arms(){
  const sin = Math.sin(rider.rotation.x), cos = Math.cos(rider.rotation.x);
  for(const a of armsOfRider){
    const shoulder = [a.s*0.25,1.15+0.55*cos+0.18*sin,0.18+0.55*sin-0.18*cos];
    const elbow = [a.s*(0.37+Math.abs(sin)*0.1),(shoulder[1]+1.2)/2-0.07,(shoulder[2]-0.5)/2+0.03];
    // freihändig: Arme seitlich nach oben
    const hand = [a.s*0.37,1.2,-0.5];
    const wide = [a.s*0.62,shoulder[1]+0.12,shoulder[2]], high = [a.s*0.9,shoulder[1]+0.42,shoulder[2]];
    for(let i=0;i<3;i++){ elbow[i] += (wide[i]-elbow[i])*spread; hand[i] += (high[i]-hand[i])*spread; }
    place(a.upper,shoulder,elbow); place(a.lower,elbow,hand); a.cuff.position.fromArray(elbow); a.hand.position.fromArray(hand);
  }
}
arms();
casting = false;

// Mädchen oder Bub: eigene Farben, der Bub ohne Pferdeschwanz
const BOY = {jersey:0x2456d6,jersey2:0x143a94,helmet:0xf6f1e6,helmet2:0xe0572b,helmet3:0xc9c2b2,hair:0xc79a4a};
const outfit = Object.keys(BOY).map(key=>{
  const parts = []; bike.traverse(m=>{ if(m.isMesh && m.material===mat(C[key])) parts.push(m); });
  return {key,parts};
});
let girl = true;
function setRider(isGirl){
  girl = isGirl;
  for(const {key,parts} of outfit) for(const m of parts) m.material = mat(girl ? C[key] : BOY[key]);
  ponytail.visible = girl;
}

// Tiere (schauen nach +x)
function eyes(g,x,y,z,dz,r){
  for(const k of [-1,1]){
    part(g,ballG,0xffffff,r,r*1.15,r,x,y,z+k*dz);
    part(g,ballG,0x14100e,r*0.62,r*0.72,r*0.62,x+r*0.34,y,z+k*dz*1.04);
  }
}
// coat v: 0 spotted (Fleckvieh), 1 Tyrolean Grey (silver-grey, smoky, pale muzzle band; bulls get a white eel stripe), 2 brown, 3 Pinzgauer (chestnut with a white band)
function makeCow(g,bull=false,v=0){
  const P = [[0xf7f3ea,0x6b432b,0xeaa9a6],[0x9d9d9b,0x6a6a6a,0xc9a9a0],[0x8c6b52,0x6b4f3d,0xd9b8a8],[0x6e3220,0x56261a,0xd9a9a0]][v];
  const bP = [[0x6e4630,0x3e2518,0xb88a78],[0x8e8e8c,0x58585a,0xb09a92]][v%2];
  const [white,brown,pink] = bull ? bP : P, dark = 0x1d1612, grey = v%2===1 && v<2;
  if(!bull && v===3) part(g,ballG,0xf4f0e6,0.3,1.15,1.0,-0.1,1.05,0);   // white band around the body
  if(bull && grey) part(g,ballG,0xdedbd2,1.3,0.08,0.18,-0.1,1.54,0);     // eel stripe
  part(g,ballG,white,1.7,1.05,0.95,-0.05,1.08,0);
  part(g,ballG,white,0.8,0.9,0.82,0.45,1.15,0);                          // Brust
  part(g,ballG,white,0.75,0.82,0.86,-0.55,1.18,0);                       // Hinterteil
  for(const [x,y,z,w,h] of [[-0.45,1.38,0.22,0.62,0.45],[-0.6,1.15,-0.24,0.5,0.55],[0.15,1.22,0.3,0.46,0.5],[0.2,1.42,-0.18,0.55,0.35]])
    part(g,ballG,brown,w,h,0.46,x,y,z);                                  // Flecken
  if(!bull){
    part(g,ballG,pink,0.5,0.3,0.46,-0.35,0.62,0);                        // Euter
    for(const [x,z] of [[-0.46,0.12],[-0.46,-0.12],[-0.24,0.12],[-0.24,-0.12]]) part(g,cylG,pink,0.07,0.14,0.07,x,0.45,z);
  } else part(g,ballG,white,1.0,0.85,1.0,0.35,1.38,0);   // mächtiger Nacken
  tube(g,white,[0.6,1.25,0.02],[0.98,1.55,0.12],0.42);                   // Hals
  if(!bull){
    tube(g,0x9b2f22,[0.77,1.35,0.07],[0.85,1.42,0.09],0.46);             // Glockenband
    part(g,cylG,0xd9a520,0.2,0.22,0.2,0.92,1.08,0.2); part(g,ballG,0x8a6a14,0.08,0.08,0.08,0.92,0.95,0.2);
  }
  const head = g.children.length;
  part(g,ballG,white,0.52,0.54,0.5,1.05,1.62,0.14);
  part(g,ballG,brown,0.34,0.36,0.52,0.98,1.7,0.14);                      // braune Wangen, helle Blesse
  part(g,ballG,white,0.3,0.46,0.18,1.17,1.7,0.14);
  part(g,ballG,grey ? 0xe6dfd2 : pink,0.36,0.28,0.42,1.3,1.45,0.14);     // Maul (Grauvieh: helles Rehmaul)
  for(const k of [-1,1]){
    part(g,ballG,0x7a3b3b,0.05,0.07,0.08,1.47,1.48,0.14+k*0.09);         // Nüstern
    part(g,ballG,brown,0.14,0.16,0.34,0.97,1.76,0.14+k*0.37).rotation.x = -k*0.25;   // Ohren
    part(g,ballG,pink,0.1,0.09,0.22,1.03,1.76,0.14+k*0.38).rotation.x = -k*0.25;
    if(bull){ part(g,coneG,0xf2ead6,0.2,0.62,0.2,1.0,1.9,0.14+k*0.44).rotation.x = k*1.2; part(g,coneG,0x2a2018,0.09,0.16,0.09,1.0,1.96,0.14+k*0.76).rotation.x = k*1.2; }   // lange Hörner
    else part(g,coneG,0xe8dcb8,0.11,0.28,0.11,1.0,1.97,0.14+k*0.17).rotation.x = k*0.55;  // Hörner
  }
  part(g,ballG,0xc9a06a,0.22,0.16,0.2,1.08,1.9,0.14);                    // Schopf
  eyes(g,1.25,1.69,0.14,0.15,0.11);
  if(bull) tube(g,0xd9b13a,[1.47,1.44,0.06],[1.47,1.44,0.22],0.05).scale.set(0.05,0.18,0.05);   // Nasenring
  turn(g,head,0.95,0.12,-0.55);
  detach(g,head,[0.82,1.42,0.08],'head');
  const tail = g.children.length;   // Schwanz mit Quaste
  tube(g,brown,[-0.9,1.35,0],[-1.06,0.62,0],0.07); part(g,ballG,dark,0.16,0.3,0.16,-1.07,0.5,0);
  detach(g,tail,[-0.9,1.35,0],'tail');
  fourLegs(g,white,0,0.52,0.26,0.72,bull?0.24:0.2,0.35,dark,0.26);
}
function makeGoat(g,v=0){   // domestic goat: slim, long legs, horns swept back, beard; coats white, brown, pied, grey-brown
  const C = [[0xf1ece0,0xd9d1bd],[0x8a5a35,0x6a4223],[0x2a2624,0xf1ece0],[0xb9a98f,0x8d7d63]][v%4], body = C[0], dark = C[1], horn = 0xcfc3a6;
  part(g,ballG,body,0.98,0.46,0.42,-0.05,0.84,0);
  if(v%4===2) part(g,ballG,dark,0.5,0.34,0.44,0.12,0.9,0); else part(g,ballG,dark,0.4,0.3,0.36,-0.32,0.82,0);   // patch / darker rump
  part(g,ballG,body,0.3,0.55,0.26,0.48,1.0,0).rotation.z = -0.55;                                            // neck
  part(g,ballG,body,0.1,0.26,0.07,-0.58,1.0,0).rotation.z = 0.5;                                              // short upright tail
  const head = g.children.length;
  part(g,ballG,body,0.32,0.27,0.24,0.7,1.2,0);
  part(g,ballG,dark,0.26,0.19,0.18,0.86,1.13,0);                                                              // muzzle
  part(g,ballG,0x2a2220,0.06,0.05,0.09,0.98,1.15,0);                                                          // nose
  part(g,ballG,body,0.07,0.2,0.06,0.82,0.95,0);                                                               // beard
  for(const k of [-1,1]){
    tube(g,horn,[0.62,1.3,k*0.07],[0.5,1.52,k*0.1],0.034); tube(g,horn,[0.5,1.52,k*0.1],[0.34,1.62,k*0.12],0.026);
    part(g,ballG,body,0.17,0.05,0.1,0.6,1.22,k*0.26).rotation.x = k*0.25;                                      // ears stick out sideways
  }
  eyes(g,0.8,1.24,0,0.12,0.06);
  detach(g,head,[0.5,1.1,0],'head');
  fourLegs(g,dark,0,0.32,0.15,0.6,0.075,0.4,0x1d1a18,0.22,body);
}
function makePig(g,v=0){   // walking pig (crosses the road near the huts); the legs swing, the body is the same as the pigs behind the fence
  pigAt(g,0,0,0,0,v===1,true);
  fourLegs(g,0xe38d9b,0,0.3,0.2,0.3,0.065,0.5,0x6a4a50,0.2,0xf2a6b0);
}
function makeSheep(g,v=0){   // v 0: cream mountain sheep with a pale face and long pink drooping ears, v 1: shaggy brown sheep with dark face and legs
  // v 2: white sheep with a white face and slim pale legs, v 3: Valais blacknose (curly wool, black nose and ears, small horns, black knees and feet)
  const C = [[0xf1e8cf,0xe0d3b0,0xe6cbb6,0xe6a8a0,0xcdb691],[0x6b4a35,0x7f5c42,0x2c2420,0x2c2420,0x241c18],[0xf7f3ea,0xe8e2d4,0xf3e9e1,0xefbfb4,0xf0eadc],[0xf3ecda,0xe4dcc4,0x1d1a19,0x1d1a19,0xe9e1cc]][v%4];
  const wool = C[0], shade = C[1], face = C[2], ear = C[3];
  part(g,ballG,wool,0.98,0.66,0.68,-0.04,0.74,0);
  for(let i=0;i<26;i++){   // Locken gleichmäßig über den Körper verteilt
    const h = 1-(i+0.5)/26*1.7, ring = Math.sqrt(1-h*h), a = i*2.4, r = 0.25+(i%3)*0.035;
    part(g,ballG,i%4===0?shade:wool,r,r,r,-0.04+Math.cos(a)*ring*0.44,0.74+h*0.29,Math.sin(a)*ring*0.29);
  }
  part(g,ballG,wool,0.22,0.24,0.22,-0.56,0.8,0);                         // Stummelschwanz
  const head = g.children.length;
  part(g,ballG,face,0.34,0.36,0.3,0.57,0.94,0.08);
  part(g,ballG,face,0.26,0.22,0.22,0.71,0.85,0.08);                      // Schnauze
  part(g,ballG,0xd99a9a,0.05,0.05,0.1,0.84,0.87,0.08);                   // Nase
  for(const [x,y,z,r] of [[0.52,1.12,0.08,0.2],[0.6,1.1,0.17,0.13],[0.6,1.1,-0.01,0.13]]) part(g,ballG,wool,r,r,r,x,y,z);
  for(const k of [-1,1]) part(g,ballG,ear,0.09,0.07,0.32,0.52,0.96,0.08+k*0.25).rotation.x = k*0.55;   // long drooping ears
  eyes(g,0.71,0.98,0.08,0.09,0.085);
  turn(g,head,0.5,0.08,-0.6);
  detach(g,head,[0.42,0.92,0.05],'head');
  if(v%4===3){ for(const k of [-1,1]) part(g,coneG,0xd9c9a0,0.07,0.2,0.07,0.55,1.16,0.08+k*0.12).rotation.z = -0.5; part(g,ballG,0xf3ecda,0.3,0.3,0.28,0.5,1.0,0.08); }   // horns and a woolly cap on the blacknose
  fourLegs(g,C[4],0,0.26,0.15,0.52,0.11,0.4,0x1d1a18,v%4===3 ? 0.2 : 0.2);
}

// Huhn und Hahn (schauen nach +x): Kopf nickt beim Picken, Schwanz wippt
function makeCapercaillie(g){   // Auerhahn: dark grey bird with a brown back, green breast, red brow, pale hooked beak and a fanned-up tail; faces +x
  const dk = 0x3b4049, br = 0x7a4a2c;
  part(g,ballG,dk,0.95,0.6,0.6,0,0.5,0); part(g,ballG,br,0.7,0.34,0.52,-0.12,0.66,0); part(g,ballG,0x1f8f6a,0.34,0.4,0.44,0.34,0.52,0);   // body, brown back, green breast
  part(g,ballG,dk,0.3,0.62,0.3,0.46,0.92,0,false).rotation.z = -0.25;                                                                            // neck stretched up
  part(g,ballG,dk,0.3,0.26,0.26,0.56,1.24,0,false); part(g,coneG,0xe8dca0,0.12,0.26,0.1,0.76,1.3,0,false).rotation.z = -1.2;                   // head, beak
  part(g,boxG,0xd8231c,0.2,0.06,0.18,0.56,1.38,0,false); part(g,coneG,0x14100e,0.1,0.28,0.1,0.52,1.1,0,false).rotation.z = 2.7;                  // red brow, beard
  for(let k=-3;k<=3;k++) part(g,boxG,k%2 ? 0x2a2e36 : dk,0.08,0.95,0.1,-0.5-Math.abs(k)*0.03,0.95,k*0.1,false).rotation.set(k*0.18,0,0.15+Math.abs(k)*0.02);   // tail fan
  for(let k=-1;k<=1;k++) part(g,boxG,0xe9e6df,0.09,0.1,0.06,-0.52,1.0+Math.abs(k)*0.05,k*0.1+0.05,false);                                         // white tail spots
  for(const z of [-0.12,0.12]) part(g,cylG,0x5a4a3a,0.09,0.3,0.09,0.05,0.15,z,false);
}
function makeLynx(g){   // Luchs: sitting spotted cat with tufted ears and a cheek ruff, faces +x
  const fur = 0xc79a62, lt = 0xe9d9b8, dk = 0x3a2a20;
  part(g,ballG,fur,0.9,0.55,0.5,-0.1,0.38,0); part(g,ballG,fur,0.55,0.62,0.5,0.1,0.62,0).rotation.z = -0.5;       // haunch and raised chest
  for(const [x,y,z] of [[-0.3,0.5,0.2],[-0.1,0.42,-0.22],[0.05,0.7,0.19],[0.1,0.55,-0.2],[-0.4,0.38,-0.15],[0.2,0.82,-0.1]]) part(g,ballG,dk,0.07,0.07,0.07,x,y,z,false);   // spots
  part(g,ballG,lt,0.3,0.45,0.34,0.3,0.55,0);                                                                          // pale chest
  part(g,ballG,fur,0.38,0.34,0.34,0.4,0.98,0,false); for(const k of [-1,1]){ part(g,ballG,lt,0.2,0.2,0.1,0.44,0.88,k*0.2,false);   // head, cheek ruff
    part(g,coneG,fur,0.14,0.26,0.07,0.34,1.24,k*0.14,false).rotation.x = -k*0.15; part(g,coneG,dk,0.07,0.12,0.04,0.34,1.4,k*0.14,false);   // ears with black tufts
    part(g,ballG,0xe8c64a,0.06,0.06,0.04,0.58,1.02,k*0.1,false); part(g,cylG,fur,0.14,0.36,0.14,0.28,0.18,k*0.14,false); part(g,ballG,lt,0.2,0.1,0.18,0.34,0.03,k*0.14,false); }   // eyes, front legs, paws
  part(g,ballG,0xd88a8a,0.06,0.05,0.07,0.6,0.94,0,false);
  part(g,ballG,fur,0.12,0.12,0.4,-0.62,0.18,0.1,false).rotation.y = 0.5; part(g,ballG,dk,0.12,0.12,0.12,-0.7,0.17,0.3,false);   // short tail with a black tip
}
function makeBear(g){   // brown bear resting with its head on the stone, faces +x
  const fur = 0x6b4a33, dk = 0x3a2a20;
  part(g,ballG,fur,1.6,0.8,1.0,0,0.42,0); part(g,ballG,dk,0.7,0.5,0.8,-0.25,0.7,0); part(g,ballG,0x7d5a3d,0.8,0.55,0.9,0.35,0.45,0);   // body, dark hump, shoulders
  part(g,ballG,fur,0.62,0.52,0.6,0.95,0.32,0,false); part(g,ballG,0xa88457,0.34,0.26,0.34,1.22,0.24,0,false); part(g,ballG,0x14100e,0.12,0.1,0.14,1.4,0.27,0,false);   // head on the rock, muzzle, nose
  for(const k of [-1,1]){ part(g,ballG,fur,0.2,0.2,0.14,0.82,0.62,k*0.22,false); part(g,ballG,0x14100e,0.05,0.06,0.05,1.17,0.4,k*0.13,false);   // ears, eyes
    part(g,ballG,dk,0.5,0.2,0.26,0.9,0.1,k*0.34,false); for(let c=0;c<3;c++) part(g,boxG,0xe8e0cc,0.06,0.04,0.03,1.18,0.1,k*0.34+(c-1)*0.07,false); }   // paws with claws
}
// A mossy boulder that animals stand on beside the path
function makePerch(g){ part(g,rockG,0x7b7f84,2.1,0.8,1.5,0,0.38,0,false); part(g,rockG,0x5f8a3e,1.5,0.22,1.1,0,0.72,0.05,false); part(g,rockG,0x6a6e73,0.9,0.5,0.8,0.8,0.25,0.5,false); }
function makeChicken(g,rooster,v=1){   // hens come as brown, white or dark (v 1-3)
  const HEN = [[0xc48a4a,0xe0b27a,0xd8a35e,0xa8723a,0x9a6a33],[0xf1ece0,0xfaf6ec,0xf4efe3,0xd9d3c4,0xbdb7a8],[0x4a3a30,0x6a5240,0x58443a,0x35291f,0x2a2a2a]][(v||1)-1];
  const s = rooster ? 1.3 : 1, col = rooster ? 0x9c3d1e : HEN[0], breast = rooster ? 0xb8501f : HEN[1], neck = rooster ? 0xd9892b : HEN[2];
  part(g,ballG,col,0.56*s,0.42*s,0.38*s,0,0.44*s,0);
  part(g,ballG,breast,0.3*s,0.34*s,0.32*s,0.2*s,0.42*s,0);
  for(const k of [-1,1]) part(g,ballG,rooster?0x7f2f17:HEN[3],0.36*s,0.26*s,0.08*s,-0.02*s,0.46*s,k*0.19*s);
  const tail = g.children.length;
  if(rooster){
    // Schwanzfedern: fächern vom Schwanzansatz nach hinten oben (Mitte = Ansatz + halbe Federlänge)
    for(const [c,a,k] of [[0x2d6a4f,1.3,0],[0x1d3f7a,0.95,0.07],[0x2d6a4f,0.6,-0.07],[0xd9892b,0.3,0]]){
      const L = 0.62; part(g,ballG,c,L*s,0.12*s,0.09*s,(-0.3-Math.cos(a)*L/2)*s,(0.56+Math.sin(a)*L/2)*s,k*s).rotation.z = -a; }
  } else part(g,ballG,HEN[4],0.28*s,0.3*s,0.12*s,-0.3*s,0.58*s,0).rotation.z = 0.5;
  detach(g,tail,[-0.28*s,0.5*s,0],'tail');
  const head = g.children.length;
  part(g,ballG,neck,0.2*s,0.34*s,0.2*s,0.3*s,0.64*s,0);
  part(g,ballG,rooster?0xd9892b:HEN[2],0.2*s,0.2*s,0.18*s,0.38*s,0.84*s,0);
  part(g,coneG,0xf0a020,0.08*s,0.14*s,0.08*s,0.52*s,0.82*s,0).rotation.z = -Math.PI/2;
  part(g,ballG,0xd8231c,0.07*s,(rooster?0.2:0.11)*s,0.12*s,0.37*s,0.98*s,0);            // Kamm
  part(g,ballG,0xd8231c,0.05*s,0.1*s,0.05*s,0.5*s,0.72*s,0);                             // Kinnlappen
  for(const k of [-1,1]) part(g,ballG,0x14100e,0.04*s,0.05*s,0.04*s,0.47*s,0.87*s,k*0.1*s);
  detach(g,head,[0.3*s,0.6*s,0],'head');
  [-1,1].forEach((z,i)=>limb(g,[0,0.27*s,z*0.1*s],i*Math.PI,0.55,t=>{
    part(t,cylG,0xe8b13a,0.045*s,0.3*s,0.045*s,0,0.13*s,z*0.1*s);
    part(t,boxG,0xe8b13a,0.16*s,0.03*s,0.1*s,0.05*s,0.015*s,z*0.1*s);
  }));
}

// Wanderer und Hund (schauen nach +x)
function makeHiker(g,x=0,shirt=0xd1432c,swing=true,poles=true,hat=0x6b4a2b){
  [-0.14,0.14].forEach((z,i)=>limb(g,[x,0.88,z],i*Math.PI,0.42,t=>{
    tube(t,0x4a3b2c,[x,0.88,z],[x,0.1,z],0.2); part(t,boxG,0x33241a,0.3,0.14,0.18,x+0.06,0.07,z); }));
  tube(g,shirt,[x,0.82,0],[x,1.4,0],0.5);
  part(g,ballG,shirt,0.56,0.3,0.46,x,1.4,0);                                  // rounded shoulders
  part(g,ballG,0x5f7a3a,0.34,0.62,0.46,x-0.3,1.2,0);                         // rucksack
  part(g,ballG,0xf0c29a,0.46,0.48,0.46,x,1.76,0);                             // head
  eyes(g,x+0.2,1.8,0,0.12,0.05);
  part(g,cylG,hat,0.8,0.05,0.8,x,1.93,0); part(g,cylG,hat,0.46,0.2,0.46,x,2.04,0);   // wide brim and crown
  part(g,cylG,hat===0x6b4a2b ? 0xd1432c : 0xf0e8d0,0.48,0.05,0.48,x,1.98,0);       // hat band
  [-0.34,0.34].forEach((z,i)=>{   // Arme schwingen gegengleich zu den Beinen, mit Hundeleine bleiben sie ruhig
    const arm = t=>{ tube(t,shirt,[x,1.38,z*0.6],[x+0.22,1.05,z],0.12); part(t,ballG,0xf0c29a,0.17,0.17,0.17,x+0.22,1.03,z); };
    const pole = t=>tube(t,0xbbbbbb,[x+0.22,1.07,z],[x+0.4,0.06,z],0.05);   // a part of its own that swings with the arm: when he waves, it stays on the ground
    const joint = [[x,1.38,z*0.6],(1-i)*Math.PI,0.22];
    if(swing) limb(g,...joint,arm,0.88*1.9); else arm(g);
    if(poles){ if(swing){ limb(g,...joint,pole,0.88*1.9); g.userData.limbs[g.userData.limbs.length-1].userData.pole = true; } else pole(g); }
  });
}
function makeDeer(g,stag,opt={}){   // roe deer (small, white rump) and red deer stag (big, antlers); faces +x
  const s = opt.s ?? (stag ? 1.5 : 1), fur = opt.fur ?? (stag ? 0x7a5232 : 0xb4713a), belly = 0xe7d6bc, dark = 0x3a2a1c;
  part(g,ballG,fur,0.82*s,0.4*s,0.34*s,0,0.74*s,0);
  part(g,ballG,belly,0.5*s,stag?0.1*s:0.18*s,0.28*s,0.05*s,stag?0.64*s:0.6*s,0);
  if(!stag && !opt.horn) part(g,ballG,0xf4efe6,0.2,0.26,0.26,-0.38,0.78,0);
  tube(g,fur,[0.28*s,0.82*s,0],[0.52*s,1.1*s,0],0.15*s);
  if(stag) part(g,ballG,0x4a3321,0.25*s,0.3*s,0.2*s,0.44*s,1.0*s,0);
  const head = g.children.length;
  part(g,ballG,opt.head ?? fur,0.3*s,0.26*s,0.22*s,0.6*s,1.14*s,0);
  if(opt.horn==='chamois') part(g,ballG,0x2a1d14,0.22*s,0.07*s,0.23*s,0.66*s,1.16*s,0);   // dark face stripe
  part(g,ballG,belly,0.2*s,0.14*s,0.15*s,0.74*s,1.09*s,0);
  part(g,ballG,0x111111,0.06,0.06,0.07,0.84*s,1.1*s,0);
  for(const k of [-1,1]) part(g,ballG,fur,0.1*s,0.2*s,0.07*s,0.55*s,1.29*s,k*0.14*s).rotation.x = -k*0.5;
  eyes(g,0.7*s,1.18*s,0,0.1*s,0.045*s);
  if(stag) for(const k of [-1,1]){
    const a = [0.55*s,1.28*s,k*0.08*s], b = [0.5*s,1.8*s,k*0.24*s];
    tube(g,0x6b5238,a,b,0.06);
    tube(g,0x6b5238,[0.52*s,1.5*s,k*0.16*s],[0.78*s,1.66*s,k*0.2*s],0.045);
    tube(g,0x6b5238,b,[0.68*s,2.0*s,k*0.3*s],0.045);
    tube(g,0x6b5238,b,[0.36*s,2.02*s,k*0.28*s],0.045);
  } else if(opt.horn==='chamois') for(const k of [-1,1]){   // short hooked horns
    tube(g,0x1b1b1b,[0.58*s,1.3*s,k*0.06*s],[0.57*s,1.55*s,k*0.07*s],0.028); tube(g,0x1b1b1b,[0.57*s,1.55*s,k*0.07*s],[0.47*s,1.6*s,k*0.07*s],0.026);
  } else if(opt.horn==='ibex'){   // long backward-swept horns and a beard
    for(const k of [-1,1]){ tube(g,0x5c4c3a,[0.55*s,1.3*s,k*0.09*s],[0.42*s,1.62*s,k*0.11*s],0.06); tube(g,0x5c4c3a,[0.42*s,1.62*s,k*0.11*s],[0.2*s,1.8*s,k*0.12*s],0.055); }
    part(g,ballG,0x4b3b2c,0.07,0.18,0.07,0.8*s,1.0*s,0);
  } else for(const k of [-1,1]) tube(g,0x4a3a2a,[0.58,1.3,k*0.07],[0.55,1.5,k*0.1],0.02);
  detach(g,head,[0.5*s,1.0*s,0],'head');
  fourLegs(g,fur,0,0.3*s,0.1*s,0.5*s,0.045*s,0.5,dark,0.22*s);
  const tail = g.children.length;
  tube(g,fur,[-0.38*s,0.8*s,0],[-0.47*s,0.7*s,0],0.05);
  detach(g,tail,[-0.38*s,0.8*s,0],'tail');
}
function makeForester(g){   // hiker in green loden with a feathered hat, binoculars and a young spruce for planting in the backpack
  makeHiker(g,0,0x4f6b3a,true,false,0x3f5a35);
  tube(g,0xf2f0e0,[0.12,2.08,0.2],[0.06,2.4,0.24],0.025);
  tube(g,0x6b4a2b,[-0.34,1.4,-0.1],[-0.4,1.75,-0.14],0.05);
  for(const [y,w] of [[1.78,0.44],[2.02,0.34],[2.24,0.22]]) part(g,coneG,0x2f7a45,w,0.34,w,-0.42,y,-0.16);
  for(const z of [-0.07,0.07]) part(g,cylG,0x22262a,0.1,0.17,0.1,0.3,1.2,z);
  tube(g,0x4a3321,[0.27,1.28,-0.07],[0.12,1.52,-0.16],0.025); tube(g,0x4a3321,[0.27,1.28,0.07],[0.12,1.52,0.16],0.025);   // binoculars on a strap
}
function makeHikerDog(g){
  makeHiker(g,-0.45,0x2457a6,false,false);
  const fur = 0xb07a3c, light = 0xf3e4c8, ear = 0x6b431e;
  part(g,ballG,fur,0.72,0.38,0.34,0.48,0.52,0);
  part(g,ballG,light,0.3,0.32,0.3,0.74,0.5,0);                            // heller Latz
  tube(g,fur,[0.68,0.6,0],[0.86,0.78,0],0.18);                            // Hals
  tube(g,0xc8442f,[0.76,0.68,0],[0.81,0.73,0],0.23); part(g,ballG,0xf2c53d,0.07,0.07,0.07,0.9,0.66,0);   // Halsband
  const head = g.children.length;
  part(g,ballG,fur,0.34,0.32,0.3,0.9,0.84,0);
  part(g,ballG,light,0.26,0.16,0.19,1.05,0.78,0);
  part(g,ballG,0x111111,0.08,0.08,0.09,1.18,0.82,0);
  part(g,ballG,0xe8707e,0.12,0.04,0.09,1.1,0.69,0);                       // Zunge
  for(const k of [-1,1]) part(g,ballG,ear,0.13,0.27,0.09,0.84,0.88,k*0.17).rotation.x = -k*0.25;
  eyes(g,1.04,0.91,0,0.08,0.08);
  turn(g,head,0.86,0,-0.4);
  detach(g,head,[0.8,0.72,0],'head');
  fourLegs(g,fur,0.48,0.22,0.09,0.44,0.1,0.45,light,0.1);
  const tail = g.children.length;   // Rute
  tube(g,fur,[0.16,0.6,0],[-0.04,0.9,0],0.08); part(g,ballG,light,0.1,0.12,0.1,-0.05,0.92,0);
  detach(g,tail,[0.16,0.6,0],'tail');
  tube(g,0xc8442f,[-0.2,1.05,0.3],[0.75,0.68,0.05],0.03);     // Leine
}

// Hindernisse: w = halbe Breite, d = halbe Länge, h = Höhe, über die man kommen muss
// Traktor, der vom Radl wegfährt (Rückansicht); die Räder drehen sich beim Fahren
function wheel(g,x,y,z,r,w){
  const parts = new THREE.Group();
  part(parts,cylG,0x202020,2*r,w,2*r,0,0,0).rotation.z = Math.PI/2;
  part(parts,cylG,0xf2c230,1.1*r,w+0.03,1.1*r,0,0,0).rotation.z = Math.PI/2;
  for(let i=0;i<10;i++){ const a = i*Math.PI/5; part(parts,boxG,0x0c0c0c,w+0.03,0.07,0.14,0,r*Math.cos(a),r*Math.sin(a)).rotation.x = a; }
  const m = bake(parts); m.position.set(x,y,z); m.userData = {spin:r}; (g.userData.extra ||= []).push(m);
}
function makeTractor(g,trailer){
  const zc = trailer ? 1.3 : -0.2, Z = z => z-zc;   // Mittelpunkt der Länge = Ursprung
  const green = 0xc8442f, dark = 0x9a2f20;   // red tractor: clearly visible against meadow and trees
  part(g,boxG,green,0.95,0.5,2.0,0,0.78,Z(-0.4));                       // Rahmen
  part(g,boxG,green,0.8,0.52,0.95,0,0.98,Z(-1.0));                      // Motorhaube
  part(g,boxG,0xb9b9b0,0.5,0.3,0.06,0,1.0,Z(-1.5));                     // Kühlergrill
  part(g,boxG,green,1.0,0.95,0.95,0,1.55,Z(0.2));                       // Kabine
  part(g,boxG,0xa9d6ea,0.72,0.55,0.05,0,1.6,Z(0.69),false);             // Heckscheibe
  part(g,boxG,0xe6dcc4,1.12,0.08,1.1,0,2.07,Z(0.2));                        // Dach
  part(g,cylG,0x2b2b2b,0.07,0.8,0.07,0.34,1.75,Z(-0.9));               // Auspuff
  for(const x of [-0.82,0.82]) part(g,boxG,dark,0.5,0.08,1.15,x,1.3,Z(0.35));   // Kotflügel
  for(const x of [-0.72,0.72]) wheel(g,x,0.62,Z(0.35),0.62,0.4);
  for(const x of [-0.6,0.6]) wheel(g,x,0.38,Z(-0.95),0.38,0.24);
  part(g,boxG,0xff3b30,0.18,0.1,0.04,0.3,0.95,Z(0.97),false);            // Rücklicht
  if(trailer){
    part(g,boxG,0x4a4a4a,0.12,0.12,0.8,0,0.5,Z(1.2));                    // Deichsel
    part(g,boxG,0xa4733f,1.9,0.12,3.0,0,0.78,Z(2.8));                    // Ladefläche
    for(const x of [-0.95,0.95]) part(g,boxG,0xb9854c,0.1,0.5,3.0,x,1.08,Z(2.8));
    part(g,boxG,0xb9854c,1.9,0.5,0.1,0,1.08,Z(4.3));
    part(g,boxG,0xb9854c,1.9,0.5,0.1,0,1.08,Z(1.3));
    for(const z of [2.2,3.4]) part(g,cylG,0xd8bd6c,0.95,1.5,0.95,0,1.4,Z(z)).rotation.z = Math.PI/2;   // Heuballen
    for(const x of [-0.85,0.85]) wheel(g,x,0.45,Z(3.7),0.45,0.3);
    part(g,boxG,0xff3b30,0.16,0.1,0.04,0.7,0.95,Z(4.36),false);
  }
}
// Milk tanker: yellow cab in front (-z), steel tank behind; the flat catwalk on the tank (top = MILK_TOP) can be ridden, the cab cannot
const MILK_TOP = 1.45, MILK_CAB = 2.1;   // catwalk height, cab roof height (a rider coming down from a jump lands on the cab without harm)
function makeMilk(g){
  const Y = 0xf2c53d, steel = 0xc9d1d5, steelD = 0xa6b0b6;
  part(g,boxG,0x3a3d40,1.2,0.3,9.0,0,0.5,0);                                    // chassis
  part(g,boxG,Y,1.7,1.5,2.3,0,1.35,-3.35);                                      // cab
  part(g,boxG,0xa9d6ea,1.4,0.65,0.05,0,1.75,-4.51,false);                       // windshield
  for(const sx of [-1,1]) part(g,boxG,0xa9d6ea,0.05,0.55,0.9,sx*0.86,1.7,-3.7,false);
  part(g,boxG,0x2b2b2b,1.6,0.2,0.1,0,0.62,-4.52,false);                         // bumper
  for(const sx of [-1,1]) part(g,boxG,0xfff3b0,0.28,0.16,0.05,sx*0.55,0.95,-4.53,false);
  part(g,cylG,steel,1.3,6.6,1.3,0,0.78,1.2).rotation.x = Math.PI/2;             // tank
  for(const z of [-1.4,0.2,1.8,3.4]) part(g,cylG,steelD,1.36,0.14,1.36,0,0.78,z).rotation.x = Math.PI/2;
  for(const sx of [-1,1]) part(g,boxG,0x8cc63f,0.03,0.24,3.0,sx*0.655,0.8,1.2,false);   // green band on the tank
  part(g,boxG,0x8d979d,0.8,0.05,6.2,0,1.42,1.2);                                // catwalk
  for(const sx of [-1,1]) part(g,boxG,0xe6e6e6,0.03,0.12,6.0,sx*0.42,1.52,1.2);
  part(g,cylG,0x7d868b,0.4,0.12,0.4,0,1.5,0.2);                                 // hatch
  for(const sx of [-1,1]) part(g,boxG,0xff3b30,0.2,0.12,0.05,sx*0.5,0.6,4.52,false);
  const plateTex = paint(512,110,c=>{   // Tyrol licence plate: EU strip with A, TI, the Tyrolean eagle on a shield, ROL 1
    c.fillStyle = '#fff'; c.fillRect(0,0,512,110); c.strokeStyle = '#111'; c.lineWidth = 6; c.strokeRect(3,3,506,104);
    c.fillStyle = '#1f3f9a'; c.fillRect(6,6,58,98); c.fillStyle = '#ffd400'; for(let k=0;k<12;k++){ const a = k/12*Math.PI*2; c.beginPath(); c.arc(35+Math.cos(a)*17,38+Math.sin(a)*17,2.6,0,7); c.fill(); }
    c.fillStyle = '#fff'; c.font = 'bold 24px Arial,sans-serif'; c.textAlign = 'center'; c.fillText('A',35,92);
    c.fillStyle = '#111'; c.font = 'bold 82px Arial,sans-serif'; c.textAlign = 'left'; c.fillText('TI',76,88); c.fillText('ROL 1',252,88);
    c.fillStyle = '#fff'; c.strokeStyle = '#444'; c.lineWidth = 3; c.beginPath(); c.moveTo(172,18); c.lineTo(228,18); c.lineTo(228,64); c.quadraticCurveTo(228,88,200,98); c.quadraticCurveTo(172,88,172,64); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d8231c'; c.beginPath(); c.moveTo(200,26); c.lineTo(212,40); c.lineTo(222,34); c.lineTo(214,52); c.lineTo(206,50); c.lineTo(200,68); c.lineTo(194,50); c.lineTo(186,52); c.lineTo(178,34); c.lineTo(188,40); c.closePath(); c.fill();   // simplified red eagle
  });
  for(const [z,ry,y] of [[4.55,0,0.64],[-4.58,Math.PI,0.88]]){ const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66,0.142),bendable(new THREE.MeshBasicMaterial({map:plateTex}))); m.position.set(0,y,z); m.rotation.y = ry; g.add(m); }
  for(const x of [-0.78,0.78]){ wheel(g,x,0.5,-3.7,0.5,0.34); wheel(g,x,0.5,2.7,0.5,0.34); wheel(g,x,0.5,3.9,0.5,0.34); }
}
// Wippe: man fährt am unteren Ende auf, in der Mitte kippt sie und man rollt auf der anderen Seite hinunter
const SW_L = 4, SW_H = 0.55, SW_PHI = Math.atan2(SW_H,SW_L/2);
function makeSeesaw(g){   // natural version: a flat stone slab balanced on a boulder (same dimensions as before, so riding and tipping are unchanged)
  part(g,rockG,0x7a8187,1.5,0.6,1.3,0,0.12,0);                                         // the boulder under the slab
  part(g,rockG,0x8b8d86,0.8,0.4,0.8,0.5,0.08,0.45);
  part(g,rockG,0x6f747a,0.7,0.35,0.7,-0.55,0.07,-0.4);
  const pl = new THREE.Group();
  for(let i=0;i<8;i++) part(pl,boxG,i%2?0x8d949a:0x7a8187,1.7,0.14,0.52,0,-0.06,-SW_L/2+0.25+i*0.5);
  for(const [x,z,w] of [[-0.5,-1.4,0.5],[0.45,-0.3,0.35],[-0.3,0.9,0.45],[0.5,1.6,0.4]]) part(pl,boxG,0x6a9a3a,w,0.03,0.4,x,0.03,z,false);   // moss
  const m = bake(pl); m.position.set(0,SW_H,0); m.userData = {plank:true}; (g.userData.extra ||= []).push(m);
}
function makeRoot(g,v=0){   // roots crossing the path, four different shapes so a carpet never looks like a stamped pattern
  const S = [
    {st:[[-0.4,0.05],[0.4,-0.05]], r:1, h:1, xs:1},                 // two thin roots with a gap
    {st:[[-0.75,0.14],[0.0,-0.1],[0.62,0.05]], r:0.75, h:1.25, xs:0.92},   // three thin, arched roots
    {st:[[0.05,0]], r:1.55, h:1.3, xs:1, fork:1},                    // one thick root with a side branch
    {st:[[-0.5,0.35],[0.45,-0.35]], r:1, h:0.9, xs:1.08},            // two slanted roots
  ][v%4];
  for(const [z,a] of S.st){
    const r = S.r, x = 1.9*S.xs, hh = S.h;
    tube(g,0x5e4026,[-x,0.06,z],[-0.6,0.2*hh,z+a],0.15*r);
    tube(g,0x6b4a2b,[-0.6,0.2*hh,z+a],[0.7,0.18*hh,z-a*0.5],0.14*r);
    tube(g,0x5e4026,[0.7,0.18*hh,z-a*0.5],[x,0.05,z+0.1],0.15*r);
    for(const sx of [-x-0.05,x+0.05]) part(g,ballG,0x4a3220,0.4,0.24,0.38,sx,0.08,z,false);
    if(S.fork) tube(g,0x5e4026,[0.5,0.17*hh,z],[1.3,0.06,z+0.7],0.09);
  }
}
const LOGH = 0.7, LOGLEN = 12;   // a log lying along the path over a stream: you ride across it
function makeLogBridge(g,v){
  // a fallen tree lying along the road (no pit): jump onto it and balance for points
  const R = 0.4, y0 = 0.3, L = LOGLEN+0.8;
  part(g,cylG,0x6b4a2b,0.8,L,0.8,0,y0,-LOGLEN/2).rotation.x = Math.PI/2;
  for(const [a,c] of [[0.55,0x4f351e],[-0.55,0x4f351e],[0,0x7d5a36]]){   // bark ridges
    const m = part(g,boxG,c,0.1,0.1,L-0.2,Math.sin(a)*R*0.98,y0+Math.cos(a)*R*0.98,-LOGLEN/2); m.rotation.z = -a;
  }
  for(let i=0;i<4;i++){   // bark patches and knots
    const z = -1.4-i*2.9, k = i%2?1:-1;
    part(g,ballG,0x5a3d22,0.34,0.22,0.5,k*0.38,y0+0.2,z);
    part(g,ballG,0xd9b27a,0.12,0.1,0.12,k*0.5,y0+0.2,z);
  }
  for(const [z,k] of [[-3.2,-1],[-8.4,1]]){   // broken branch stubs on the sides
    tube(g,0x5a3d22,[k*0.34,y0+0.1,z],[k*0.78,y0+0.32,z],0.07);
    part(g,cylG,0xd9b27a,0.12,0.03,0.12,k*0.8,y0+0.33,z);
  }
  for(const z of [0.4,-LOGLEN-0.4]){   // cut ends with rings
    part(g,cylG,0xd9b27a,0.68,0.03,0.68,0,y0,z).rotation.x = Math.PI/2;
    part(g,cylG,0xb98c52,0.42,0.04,0.42,0,y0,z+(z>0?0.01:-0.01)).rotation.x = Math.PI/2;
    part(g,cylG,0xd9b27a,0.18,0.05,0.18,0,y0,z+(z>0?0.02:-0.02)).rotation.x = Math.PI/2;
  }
  for(let i=0;i<Math.floor(LOGLEN/2.4);i++) part(g,ballG,0x5f8f35,0.5,0.1,0.4,(i%2?0.12:-0.12),0.68,-1.2-i*2.4);   // moss
  const sx = 5.0, sz = -LOGLEN*0.5;   // the stump the tree fell from, beside the path
  part(g,cylG,0x6b4a2b,1.0,1.1,1.0,sx,0.55,sz); part(g,cylG,0xd9b27a,0.86,0.04,0.86,sx,1.11,sz); part(g,cylG,0xb98c52,0.5,0.05,0.5,sx,1.12,sz);
  part(g,boxG,0x6b4a2b,0.22,0.7,0.22,sx+0.28,1.3,sz+0.1).rotation.z = 0.35;   // splintered top
  for(let i=0;i<5;i++){ const a = i*1.26, rx = Math.cos(a), rz = Math.sin(a); tube(g,0x5a3d22,[sx+rx*0.35,0.35,sz+rz*0.35],[sx+rx*1.15,0.04,sz+rz*1.15],0.1); }   // roots
  const so = sx>0 ? 1 : -1; for(const [dx,dz,k] of [[0.9,0.9,1],[1.7,-0.6,1],[1.2,1.4,1]]) tube(g,0x5a3d22,[sx+so*dx,0.08,sz+dz],[sx+so*(dx+k*0.9),0.2,sz+dz+0.5],0.07);   // branches lie outside the fence   // branches on the grass
}
const PL = 7, PH = 0.6, pumpH = z => Math.abs(z)<PL/2 ? PH*Math.pow(Math.cos(Math.PI*z/PL),2) : 0;   // pump track (trail): one wave is PL long and PH high; jumping off the crest pumps
const RL = 3.2, RH = 0.32;   // rollers: length and height of one hump
const BM_L = 7, BM_H = 0.55, BM_X0 = 0.5, BM_W = 1.0, bmEnv = z => Math.abs(z)<BM_L/2 ? Math.pow(Math.cos(Math.PI*z/BM_L),2) : 0;   // berm: banked wall beside the trail line, rises from lane edge x=0.5 to 1.5
const DR_H = 0.9, DR_UP = 3.2, DR_FLAT = 3.0, DR_L = DR_UP+DR_FLAT, drH = z => { const u = z+DR_L/2; return u<0||u>DR_L ? 0 : u<DR_UP ? DR_H*u/DR_UP : DR_H; };   // drop: ramp up, short flat, then the ground is simply gone
const BR_L = 3.6, BR_H = 0.6, brH = z => Math.abs(z)<BR_L/2 ? BR_H*Math.pow(Math.cos(Math.PI*z/BR_L),2) : 0;   // hump of the brook bridge
function makeBrook(g,v){   // a brook across the whole field with an arched wooden bridge as wide as the road
  const bw = v===4 ? 4.8 : 8.3, W = 84;
  part(g,boxG,0x5a4229,W,0.05,4.0,0,0.02,0,false);                                  // earth banks across the whole field
  part(g,boxG,0x5fa8b5,W,0.1,2.4,0,0.05,0,false);                                  // water
  for(let i=-9;i<=9;i++) part(g,boxG,0xb4d7e8,1.0+(i%3+3)%3*0.4,0.07,0.1,i*4.4+0.7,0.04,((i*5)%7-3)*0.14,false);   // flow streaks
  for(let i=-20;i<=20;i++){ const x = i*2.1+(i%3)*0.3; if(Math.abs(x)<bw/2+0.4) continue; const k = i%2?1:-1;
    part(g,rockG,i%3?0x8b8d86:0x74766f,0.3+(i%3)*0.12,0.2,0.3,x,0.1,k*1.3,false); if(i%2) part(g,coneG,0x4f8f33,0.12,0.5,0.12,x+0.8,0.25,-k*1.6,false); }   // stones and reeds off the road
  const N = 12, sg = BR_L/N;
  for(let i=0;i<N;i++){
    const z = -BR_L/2+(i+0.5)*sg, h = brH(z), th = -Math.atan(-BR_H*(Math.PI/BR_L)*Math.sin(2*Math.PI*z/BR_L));
    part(g,boxG,i%2?0xb9854c:0xa4733f,bw,0.1,sg+0.01,0,0.14+h,z).rotation.x = th;                              // planks follow the hump
    for(const k of [-1,1]){
      const x = k*(bw/2-0.08);
      part(g,boxG,0x6b4a2b,0.14,0.12,sg+0.01,x,0.05+h,z).rotation.x = th;                                      // beam
      part(g,boxG,0xc8442f,0.14,0.12,sg+0.03,x,0.14+h+0.64,z).rotation.x = th;                                  // rail
      if(i%2===0) part(g,boxG,0x6b4a2b,0.1,0.6,0.1,x,0.14+h+0.32,z);                                           // post
    }
  }
}
function makeGate(g){   // cattle grid: steel bars over a dark pit, flat on the ground across the whole road
  part(g,boxG,0x1b1612,7.6,0.02,1.1,0,0.02,0,false);
  for(const z of [-0.62,0.62]) part(g,boxG,0x8b8d86,7.8,0.1,0.2,0,0.05,z);
  for(let i=0;i<8;i++) part(g,cylG,i%2?0x7a8088:0x676d75,0.07,7.5,0.07,0,0.13,-0.5+i*0.143).rotation.z = Math.PI/2;
  for(const x of [-3.95,3.95]) for(const z of [-0.62,0.62]) part(g,boxG,0xf2c230,0.2,0.07,0.2,x,0.1,z);
}
const stampCache = {};
function stampMat(b,st){   // a perforated stamp: picture of the species, three stars (collected ones filled)
  const key = b.id+st; if(stampCache[key]) return stampCache[key];
  const im0 = ICONIMG[b.id], ready = !!(im0 && im0.complete && im0.naturalWidth);   // a stamp painted before its picture is decoded stays empty, so it is only cached once the picture was in
  const tex = paint(128,160,g=>{
    g.fillStyle = '#fffbe8'; g.fillRect(0,0,128,160);
    g.globalCompositeOperation = 'destination-out'; for(let i=0;i<=8;i++){ const p = i*16; for(const [x,y] of [[p,0],[p,160],[0,p*1.25],[128,p*1.25]]){ g.beginPath(); g.arc(x,y,5,0,7); g.fill(); } }
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = '#d9c88a'; g.lineWidth = 3; g.strokeRect(12,12,104,136);
    const im = ICONIMG[b.id]; if(im && im.complete && im.naturalWidth) g.drawImage(im,18,20,92,92);
    g.font = '700 26px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for(let i=0;i<3;i++){ g.fillStyle = i<st-1 ? '#e8a710' : '#d9d2b8'; g.fillText('★',34+i*30,132); }
    g.fillStyle = '#e8a710'; g.fillText('★',34+(st-1)*30,132);
  });
  const mat = bendable(new THREE.MeshBasicMaterial({map:tex,transparent:true}));
  if(ready) stampCache[key] = mat;
  return mat;
}
function makeToken(g,v=1){   // mark: a stamp with the picture of the species; the frame shows the next star (1 bronze, 2 silver, 3 gold)
  const st = v%4 || 1, b = BOOK[v>>2] || BOOK[0], rim = [0,0xc98a4b,0xc5ccd3,0xf2c53d][st];
  g.scale.set(0.8,0.8,0.8);
  part(g,boxG,rim,1.26,1.54,0.1,0,0,0);
  for(const sg of [1,-1]){ const m = new THREE.Mesh(new THREE.PlaneGeometry(1.14,1.42),stampMat(b,st)); m.position.z = 0.056*sg; if(sg<0) m.rotation.y = Math.PI; (g.userData.extra ||= []).push(m); }
}
function makePower(g,v){   // collectable power-up: a coin with a white symbol; 1 magnet, 2 spring shoes, 3 shield
  const col = [0,0x8a4fd8,0xf2c53d,0x4fb8e8,0xe8502f][v]||0x8a4fd8;
  g.scale.set(1.3,1.3,1.3);
  part(g,cylG,col,0.95,0.16,0.95,0,0,0).rotation.x = Math.PI/2;
  part(g,cylG,0xffffff,1.0,0.1,1.0,0,0,0).rotation.x = Math.PI/2;   // white rim behind the coloured face
  part(g,cylG,col,0.8,0.19,0.8,0,0,0).rotation.x = Math.PI/2;
  for(const zz of [0.1,-0.1]){
    if(v===1){ for(const x of [-0.17,0.17]) part(g,boxG,0xffffff,0.13,0.34,0.04,x,-0.04,zz); part(g,boxG,0xffffff,0.47,0.13,0.04,0,0.17,zz); for(const x of [-0.17,0.17]) part(g,boxG,0xd62f2f,0.13,0.1,0.05,x,-0.24,zz); }
    else if(v===4){ for(const [i,y] of [-0.17,0.0,0.17].entries()){ part(g,boxG,0xffffff,0.34,0.07,0.04,-0.1,y+0.04,zz).rotation.z = 0.5; part(g,boxG,0xffffff,0.34,0.07,0.04,0.1,y+0.04,zz).rotation.z = -0.5; } }   // three chevrons
    else if(v===2){ for(const [i,y] of [-0.2,-0.07,0.06,0.19].entries()) part(g,boxG,0xffffff,0.4,0.06,0.04,(i%2?0.04:-0.04),y,zz); }
    else { part(g,boxG,0xffffff,0.44,0.3,0.04,0,0.1,zz); part(g,boxG,0xffffff,0.31,0.31,0.04,0,-0.06,zz).rotation.z = Math.PI/4; }
  }
}
const KINDS = {
  power:{w:0.5,d:0.5,h:0,make:makePower},
  token:{w:0.5,d:0.5,h:0,make:makeToken},
  gate:{w:3.85,d:0.6,h:0.3,make:makeGate},
  logbridge:{w:1.7,d:LOGLEN/2,h:0,make:makeLogBridge},
  brook:{w:0.1,d:1.0,h:0,make:makeBrook},
  root:{w:2.0,d:0.9,h:0,make:makeRoot},
  roller:{w:3.9,d:0.1,h:0,make(g,v=0){   // low rhythm hump across the whole path; the rider rolls over it (see RL/RH)
    const N = 10, sg = RL/N;
    for(let i=0;i<N;i++){ const z = -RL/2+(i+0.5)*sg, h = Math.max(0.03,RH*Math.pow(Math.cos(Math.PI*z/RL),2));
      part(g,boxG,v ? 0x5e432b : 0x558338,7.8,h,sg*1.02,0,h/2,z,false); part(g,boxG,v ? 0xb48a58 : 0x9bd06a,7.8,0.035,sg*1.02,0,h+0.012,z,false); }   // darker body, light crest: readable from the rider's view
  }},
  pump:{w:3.9,d:0.1,h:0,make(g){   // one wave of the pump track: dark earth body, light crest, across the whole path
    const N = 40, sg = PL/N;   // thin slices, so the wave looks smooth
    for(let i=0;i<N;i++){ const z = -PL/2+(i+0.5)*sg, h = Math.max(0.03,pumpH(z));
      part(g,boxG,0x573d27,7.8,h,sg*1.02,0,h/2,z,false); part(g,boxG,0x6f5236,7.8,0.04,sg*1.02,0,h+0.015,z,false); }
    part(g,boxG,0xffffff,0.3,0.04,PL*0.5,-1.8,PH+0.02,0,false); part(g,boxG,0xffffff,0.3,0.04,PL*0.5,1.8,PH+0.02,0,false);   // two pale crest lines show where to jump
  }},
  berm:{w:3.9,d:0.1,h:0,make(g,v=0){   // banked turn (trail only): v=1 wall on the right, v=0 on the left; the rider climbs the bank and comes out faster
    const side = v ? 1 : -1, N = 14, sg = BM_L/N;
    for(let i=0;i<N;i++){ const z = -BM_L/2+(i+0.5)*sg, e = Math.max(0.02,bmEnv(z)), h = BM_H*e, a = Math.atan2(h,BM_W);
      const slab = part(g,boxG,0x6b4c30,Math.hypot(BM_W,h)*1.0+0.02,0.07,sg*1.02,side*(BM_X0+BM_W/2),h/2,z,false); slab.rotation.z = side*a;
      part(g,boxG,0x8a6a44,0.9,h+0.55,sg*1.02,side*2.0,(h+0.55)/2,z,false);   // outer wall, so the bank has a rim
      const cr = part(g,boxG,0xc79d62,0.18,0.05,sg*1.02,side*(BM_X0+BM_W),h+0.03,z,false); }
  }},
  drop:{w:2.6,d:0.1,h:0,make(g,v=0){   // drop (trail only): ramp up to a ledge, then the ground ends and the rider falls down
    const N = 16, sg = DR_L/N;
    for(let i=0;i<N;i++){ const z = -DR_L/2+(i+0.5)*sg, h = Math.max(0.03,drH(z));
      part(g,boxG,0x6b4c30,4.4,h,sg*1.02,0,h/2,z,false); part(g,boxG,0xc79d62,4.4,0.04,sg*1.02,0,h+0.015,z,false); }
    part(g,boxG,0xffffff,4.4,0.05,0.18,0,DR_H+0.05,DR_L/2-0.12,false); part(g,boxG,0xff9f1a,4.4,0.05,0.18,0,DR_H+0.05,DR_L/2-0.3,false);   // white and orange stripes at the edge
  }},
  landmark:{w:0.3,d:0.3,h:0,make(g){   // landing zone of a jump: three pale chevron bars on the ground
    for(let i=0;i<3;i++){ part(g,boxG,i%2 ? 0xffffff : 0xff9f1a,1.5-i*0.3,0.025,0.2,0,0.025,-i*0.6,false); }
  }},
  marmot:{w:0.3,d:0.3,h:0,make(g){   // pops up beside the path, whistles and dives when the rider gets close
    part(g,cylG,0xd9bf8c,1.55,0.03,1.4,0,0.04,0.1,false);   // sandy ring around the hole
    part(g,ballG,0x9c7d57,1.5,0.35,1.3,0,0.1,0,false); part(g,cylG,0x2a1c12,0.7,0.04,0.6,0,0.27,0.1,false);
    const up = new THREE.Group(); up.userData.marm = true;
    part(up,ballG,0xc4a066,0.55,0.8,0.5,0,0.5,-0.05,false); part(up,ballG,0xdcc08a,0.35,0.5,0.2,0,0.45,0.12,false); part(up,ballG,0x2b241f,0.16,0.18,0.4,0,0.28,-0.42,false);   // sandy-golden coat, pale belly, dark bushy tail like the real Alpine marmot
    
    part(up,ballG,0xc4a066,0.42,0.4,0.42,0,1.0,0.08,false); part(up,ballG,0xcfc6b4,0.2,0.16,0.18,0,0.94,0.3,false); part(up,ballG,0x3a2a20,0.07,0.06,0.06,0,0.99,0.4,false);
    for(const sx of [-1,1]){ part(up,ballG,0xa88a5a,0.1,0.12,0.06,sx*0.17,1.2,0,false); part(up,ballG,0x111111,0.05,0.05,0.05,sx*0.12,1.06,0.26,false); part(up,ballG,0xd2b07a,0.12,0.12,0.12,sx*0.2,0.62,0.25,false); }
    up.scale.set(1.3,1.3,1.3);
    g.userData.extra = [up];
  }},
  edel:{w:0.3,d:0.3,h:0,make(g){   // edelweiss like the real one: two rings of long woolly bracts, a tight cluster of small yellow-green heads, grey-green stem and narrow leaves
    const ph = 1.1, cp = Math.cos(ph), sp = Math.sin(ph);   // the whole flower is tilted towards the rider
    const at = (col,sx,sy,sz,a,r,h,spin)=>{ const lx = Math.cos(a)*r, lz = Math.sin(a)*r; part(g,ballG,col,sx,sy,sz,lx,h*cp-lz*sp,h*sp+lz*cp,false).rotation.set(ph,spin ? -a : 0,0); };
    for(let i=0;i<11;i++){ const a = i/11*Math.PI*2+0.1; at(i%2?0xf1efe2:0xf8f6ec,0.38,0.04,0.1,a,0.21,0,true); }
    for(let i=0;i<6;i++){ const a = i/6*Math.PI*2+0.3; at(0xfbfaf3,0.26,0.05,0.09,a,0.12,0.02,true); }
    at(0xdad78e,0.1,0.08,0.1,0,0,0.06,false);
    for(let i=0;i<6;i++){ const a = i/6*Math.PI*2; at(0xcdcd80,0.08,0.07,0.08,a,0.075,0.05,false); }
    part(g,cylG,0x8aa07a,0.035,0.4,0.035,0,-0.25,-0.1,false);
    for(const sx of [-1,1]) part(g,boxG,0x7d9a6a,0.06,0.02,0.26,sx*0.1,-0.34,-0.02,false).rotation.set(-0.5,sx*0.5,0);
  }},
  can:{w:0.5,d:0.5,h:1.0,make(g){   // milk churn
    part(g,cylG,0xc9ced3,0.5,0.8,0.5,0,0.4,0); part(g,cylG,0xc8442f,0.52,0.1,0.52,0,0.42,0); part(g,cylG,0xaab0b6,0.34,0.18,0.34,0,0.85,0); part(g,cylG,0x8a9096,0.42,0.06,0.42,0,0.96,0);
    for(const sx of [-1,1]) part(g,boxG,0x8a9096,0.06,0.26,0.1,sx*0.3,0.58,0);
  }},
  crate:{w:0.6,d:0.55,h:0.85,make(g){   // wooden crate that breaks apart when hit
    part(g,boxG,0xb9894f,1.1,0.75,0.95,0,0.4,0);
    for(const sx of [-1,1]) for(const sz of [-1,1]) part(g,boxG,0x7a5028,0.12,0.8,0.12,sx*0.5,0.4,sz*0.42);
    for(const y of [0.12,0.4,0.68]) part(g,boxG,0x8f6636,1.14,0.08,0.99,0,y,0);
  }},
  rock:{w:0.5,d:0.5,h:0.95,make(g,v6=0){   // six distinct boulder shapes (tall, flat, twin, round, stacked, angular) x three stone tones x decoration; consecutive boulders always differ
    const R = Math.random; let warm = v6>=6; v6 %= 6; const T = warm ? [[0xb07a45,0x86592f],[0x8a5a3a,0x633e26],[0xc4934f,0x94693a]] : [[0x6f7378,0x4f5358],[0x4a5260,0x323946],[0x8a7b62,0x675a45]], tone = T[[0,1,2,1,2,0][v6]], dk = tone[1];
    const ry = R()*3;
    if(v6===0){ part(g,rockG,tone[0],0.7,1.3,0.7,0,0.6,0).rotation.y = ry; part(g,rockG,dk,0.45,0.55,0.45,0.28,0.2,0.15); }                        // tall pillar
    else if(v6===1){ part(g,rockG,tone[0],1.9,0.55,1.2,0,0.25,0).rotation.y = ry*0.2; part(g,rockG,dk,1.1,0.4,0.8,-0.2,0.5,0.1).rotation.set(0,ry,0.15); }   // flat slab
    else if(v6===2){ part(g,rockG,tone[0],0.9,0.95,0.9,-0.38,0.45,0); part(g,rockG,dk,0.8,0.75,0.8,0.4,0.36,0.1).rotation.y = ry; part(g,rockG,tone[0],0.45,0.4,0.45,0.0,0.15,0.35); }   // twin lumps
    else if(v6===3){ part(g,rockG,tone[0],1.35,1.2,1.3,0,0.55,0).rotation.set(0.2,ry,0.1); }                                                    // one big round
    else if(v6===4){ part(g,rockG,tone[0],1.5,0.6,1.2,0,0.28,0); part(g,rockG,dk,1.0,0.55,0.9,0.1,0.75,0).rotation.y = ry; part(g,rockG,tone[0],0.55,0.45,0.5,-0.15,1.1,0.05); }   // stacked pile
    else { part(g,rockG,tone[0],1.0,1.0,0.8,0,0.5,0).rotation.set(0.6,ry,0.5); part(g,rockG,dk,0.7,0.6,0.6,0.25,0.3,0.25).rotation.set(0.3,1.2,0.9); }   // angular, tilted
    const top = [1.12,0.65,1.0,1.15,1.35,1.05][v6], d = [0,1,2,3,2,1][v6];
    const tw = [0.55,1.3,0.7,1.0,0.5,0.7][v6];   // width of the top, so moss and snow stay on the rock
    if(d===0) part(g,ballG,0x5f8f35,tw*0.8,0.16,tw*0.7,0,top-0.08,0.05);                                     // moss
    else if(d===1){ snowCap(g,tw,tw*0.85,0,top-0.08,0.02); }   // snow cap
    else if(d===2){ part(g,ballG,0xd9d28a,0.22,0.05,0.2,0.3,top*0.7,0.4); part(g,ballG,0xb7c46a,0.16,0.04,0.14,-0.3,top*0.5,0.45); }   // lichen
    else part(g,ballG,0x9a6a3a,0.3,0.05,0.2,0.2,top*0.6,0.45);                                           // rust streak
    part(g,ballG,0x4f7a2e,0.28,0.12,0.2,0.45,0.04,0.5,false);
  }},
  seesaw:{w:0.9,d:SW_L/2,h:0,make:makeSeesaw},
  tractor:{w:0.95,d:1.3,h:2.2,long:true,make:g=>makeTractor(g,false)},
  trailer:{w:0.95,d:2.8,h:2.2,long:true,make:g=>makeTractor(g,true)},
  milk:{w:0.95,d:4.5,h:1.3,long:true,make:makeMilk},
  cow:{w:0.8,d:0.55,h:2.2,make:(g,v)=>makeCow(g,false,v)},
  bull:{w:0.85,d:0.6,h:2.2,make(g,v){ makeCow(g,true,v); g.scale.set(1.12,1.12,1.15); }},   // nur mit der Rampe zu überspringen
  sheep:{w:0.55,d:0.4,h:0.9,make:(g,v)=>makeSheep(g,v)},
  goat:{w:0.5,d:0.4,h:0.95,make:makeGoat},
  pig:{w:0.55,d:0.4,h:0.75,make:makePig},
  hen:{w:0.3,d:0.3,h:0.5,make:(g,v)=>makeChicken(g,false,v)},
  egg:{w:0.14,d:0.14,h:0,make(g){ part(g,ballG,0xf4ecd8,0.26,0.34,0.26,0,0.17,0); part(g,ballG,0xe3d6b8,0.14,0.1,0.14,0.04,0.28,0.04); }},
  bigpuddle:{w:2.5,d:1.2,h:0.15,make(g){ KINDS.puddle.make(g); g.scale.set(2.0,1,1.3); }},
  rooster:{w:0.36,d:0.36,h:0.8,make:g=>makeChicken(g,true)},
  capercaillie:{w:0.5,d:0.4,h:0.9,make:makeCapercaillie},
  bear:{w:0.8,d:0.5,h:0.7,make:makeBear},
  lynx:{w:0.5,d:0.4,h:0.8,make:makeLynx},
  perch:{w:0.5,d:0.5,h:0,make:makePerch},
  hiker:{w:0.4,d:0.35,h:2.2,make(g,v){ const i = v ? v-1 : 0; makeHiker(g,0,[0xd1432c,0xe8b53a,0xf0ead8,0x7a4a8f][i>>1],true,!(i&1)); }},   // Arme und Beine sind beweglich
  hikerdog:{w:0.9,d:0.35,h:2.2,make:makeHikerDog},
  roe:{w:0.5,d:0.3,h:1.1,make:g=>makeDeer(g,false)},
  stag:{w:0.8,d:0.4,h:1.9,make:g=>makeDeer(g,true)},
  chamois:{w:0.5,d:0.3,h:1.05,make:g=>makeDeer(g,false,{s:0.95,fur:0x8a6238,head:0xe9dcc0,horn:'chamois'})},
  ibex:{w:0.6,d:0.35,h:1.45,make:g=>makeDeer(g,false,{s:1.2,fur:0x8d7b66,head:0x9b8a74,horn:'ibex'})},
  hunter:{w:0.4,d:0.35,h:2.2,make:makeForester},   // the forester; the old name stays, because the course code of races is built from it
  hay:{w:1.1,d:0.6,h:2.2,make(g,v){
    const bale=(x,y)=>{ part(g,cylG,0xd8bd6c,1.1,1.6,1.1,x,y,0).rotation.z = Math.PI/2;
      for(const dx of [-0.4,0.4]) part(g,cylG,0x8a7438,1.13,0.1,1.13,x+dx,y,0).rotation.z = Math.PI/2; };
    if(v===1){ bale(-0.55,0.55); bale(0.55,0.55); bale(0,1.55); }
    else { bale(0,0.6); bale(0,1.62); }
  }},
  log:{w:1.2,d:0.3,h:0.55,make(g){
    part(g,cylG,0x6b4a2b,0.6,2.4,0.6,0,0.3,0).rotation.z = Math.PI/2;
    for(const x of [-1.21,1.21]) part(g,cylG,0xd9b27a,0.48,0.03,0.48,x,0.3,0).rotation.z = Math.PI/2;
  }},
  puddle:{w:1,d:0.9,h:0.15,make(g){   // irregular outline: muddy rim, murky water that mirrors the sky, a soft sheen, pebbles, ripples
    const blobs = [[2.5,2.0,0,0,0],[1.9,1.7,0.55,0.25,0.6],[1.7,1.5,-0.6,-0.2,-0.5],[1.5,1.2,0.3,-0.55,0.3]];
    blobs.forEach(([a,b,x,z,r],i)=>{ part(g,ballG,0x4a3b2e,a*1.08,0.05+i*0.001,b*1.08,x,0.0+i*0.001,z,false).rotation.y = r; });
    blobs.forEach(([a,b,x,z,r],i)=>{ part(g,ballG,0x6a8ca0,a*0.9,0.07,b*0.9,x,0.022+i*0.001,z,false).rotation.y = r; });
    blobs.slice(0,2).forEach(([a,b,x,z,r],i)=>{ part(g,ballG,0x557689,a*0.55,0.08,b*0.55,x*0.8-0.1,0.03+i*0.001,z*0.8,false).rotation.y = r; });
    part(g,ballG,0xd6e6ee,0.9,0.085,0.14,0.35,0.036,-0.3,false).rotation.y = 0.35;   // sheen
    part(g,ballG,0xeef6fa,0.25,0.09,0.05,-0.45,0.038,-0.05,false).rotation.y = -0.3;
    for(const [x,z,r] of [[-1.25,0.6,0.16],[1.15,-0.66,0.13],[1.3,0.45,0.1],[-0.95,-0.8,0.12],[0.2,1.0,0.09],[-1.35,-0.2,0.08]]) part(g,rockG,0x8b8d86,r,r*0.6,r,x,0.04,z,false);
    [0,1].forEach(i=>{ const m = part(g,ballG,0xe3eff5,1,0.05,0.8,0.1*i-0.05,0.05,0.05*i,false); g.remove(m); m.visible = false; m.userData.rip = i; (g.userData.extra ||= []).push(m); });   // separate meshes (not baked), so they can animate
  }},
  cowsign:{w:0.3,d:0.3,h:0,make(g){ warnSign(g,0,0,0,'cow'); }},   // cattle warning before cows and bulls on the path
  gamesign:{w:0.3,d:0.3,h:0,make(g){ warnSign(g,0,0,0,'deer'); }},   // game-crossing warning, stands a bit before the crossing
  ditch:{w:4,d:0.9,h:0.3,make(g){
    part(g,boxG,0x1d140d,8,0.04,1.8,0,0.02,0,false); for(const z of [-0.95,0.95]) part(g,boxG,0xf2c230,8,0.16,0.2,0,0.08,z,false);
    for(const z of [1.5,2.1,2.7]) part(g,boxG,z===2.1?0x2b2b28:0xf5f0d0,8,0.03,0.28,0,0.03,z,false);          // warning stripes on the near side
    for(const x of [-4.3,4.3]) warnSign(g,x,1.0,x<0 ? 0.42 : -0.42,'!');   // danger signs turned in toward the rider's lane
  }},
  tree:{w:4,d:0.3,h:9,duck:true,make(g,v=0){ // fallen tree: only ducking gets you through. Species v%4: 0 spruce, 1 birch, 2 pine, 3 autumn beech; add() mirrors v>=4 so the root end can be on either side
    const sp = v%4;
    g.scale.set(0.86,1,1);
    const t1 = [0x5e4026,0xe6e3d6,0xa05a36,0x6f6252][sp], t2 = [0x6b4a2b,0xd9d6c8,0x8e4e2e,0x7d6f5c][sp], k = sp===3 ? 1.15 : 1;
    tube(g,t1,[-4.4,2.45,0],[0,2.2,0],0.7*k);                       // trunk, thinner towards the right
    tube(g,t2,[-0.1,2.2,0],[4.4,1.95,0],0.52*k);
    if(sp===1) for(const [bx,a] of [[-3.2,0.3],[-1.9,-0.5],[-0.4,0.6],[1.1,-0.3],[2.6,0.4],[3.7,-0.6]]) part(g,boxG,0x2b2b28,0.35,0.07,0.2,bx,2.45-(bx+4.4)*0.056+0.33,a*0.5);   // dark birch marks
    part(g,ballG,0x4a3220,0.7,2.1,1.7,-4.6,1.9,0);                  // root plate with soil
    for(const [y,z] of [[3.3,0.4],[2.6,1.2],[1.2,0.9],[0.4,0.2],[1,-0.9],[2.7,-1.1]])
      tube(g,t2,[-4.6,1.9,0],[-4.9,y,z],0.16);
    part(g,ballG,0x8f938c,1.5,1.5,1.2,4.5,0.55,0);                  // the rock it rests on
    // crown at the far end, beside the path
    if(sp===0) for(let i=0;i<22;i++){
      const x = 3.3+i*0.13, spread = 1-i/30;
      const m = part(g,coneG,i%2?0x2f7348:0x255c3a,0.55*spread+0.15,1.3*spread,0.55*spread+0.15,
        x,2+Math.sin(i*2.4)*0.55*spread,Math.cos(i*2.4)*0.65*spread);
      m.rotation.set(Math.cos(i*2.4)*0.9,0,-Math.PI/2+Math.sin(i*2.4)*0.8);
    } else if(sp===2) for(let i=0;i<9;i++){   // pine: a few dark tufts on bare branches
      const x = 3.0+i*0.28, a = i*2.1;
      tube(g,0x8e4e2e,[x-0.3,2.05,0],[x+0.1,2.05+Math.sin(a)*0.7,Math.cos(a)*0.8],0.09);
      for(let j=0;j<3;j++) part(g,coneG,j%2?0x3f6b4a:0x2e5a3f,0.5,0.9,0.5,x+0.1+j*0.08,2.05+Math.sin(a)*0.75+j*0.1,Math.cos(a)*0.85+(j-1)*0.15).rotation.set(Math.cos(a)*0.8,0,-Math.PI/2+Math.sin(a)*0.6);
    } else for(let i=0;i<16;i++){   // birch (light green) and beech (autumn colours): rounded leaf clusters
      const x = 3.2+i*0.14, spread = 1-i/24, a = i*2.4, cols = sp===1 ? [0x86b84e,0x6fa043,0x9cc65e] : [0xd98a2b,0xc9622a,0xe3a93a];
      part(g,ballG,cols[i%3],(0.9+((i*7)%5)*0.12)*spread+0.35,(0.7+((i*3)%4)*0.1)*spread+0.3,(0.9+((i*5)%4)*0.12)*spread+0.35,x,2.05+Math.sin(a)*0.6*spread,Math.cos(a)*0.75*spread);
    }
    for(const [x,a] of [[-3,0.5],[-1.5,-0.6],[0.2,0.35],[1.8,-0.45]]){   // broken branches and moss
      const y = 2.32-(x+4.4)*0.056;
      tube(g,t1,[x,y,0],[x+a,y+0.8,a*0.4],0.13);
      part(g,ballG,0x5f8f35,0.8,0.16,0.6,x+0.55,y+0.24,0.08);
    }
  }},
  stone:{w:0.55,d:0.5,h:1.0,make(g,v=0){   // rollt einem entgegen; Mittelpunkt = Drehpunkt
    const sc = [[0xa9aba2,0x8a8c84],[0x56606e,0x3d4652],[0xc0a672,0x9a8250]][v%3];
    part(g,rockG,sc[0],1.3,1.2,1.25,0,0,0);
    part(g,rockG,sc[1],0.75,0.7,0.75,0.22,0.24,0.12).rotation.set(0.7,0.4,0.2);
    part(g,rockG,sc[0],0.7,0.7,0.7,-0.24,-0.18,-0.2).rotation.set(0.2,1.1,0.6);
  }},
  ramp:{make(g,v=0){   // flaches Ende kommt zuerst; same slope for every skin (collision), skins: 0 wood, 1 rock slab, 2 meadow mound, 3 tree trunk
    const a = Math.atan2(0.8,2.4);
    const cols = [[0xb9854c,0xa4733f],[0x8d949a,0x7a8187],[0x6a9a3a,0x5c8a32],[0x6e472b,0x5a3a22]][v];
    for(let i=0;i<6;i++){ const f = (i+0.5)/6; part(g,boxG,cols[i%2],1.9,0.1,0.43,0,0.8*f,1.2-2.4*f).rotation.x = a; }
    for(const f of [0.3,0.52,0.74]) part(g,boxG,0xff9f1a,1.5-f*0.6,0.03,0.1,0,0.8*f+0.07,1.2-2.4*f).rotation.x = a;   // bright stripes: 'jump here' on every skin
    if(v===0){
      for(const x of [-0.85,0.85]) for(const [z,h] of [[-1.1,0.72],[-0.1,0.38]]) part(g,boxG,0x6b4a2b,0.14,h,0.14,x,h/2,z);
      for(const x of [-0.97,0.97]) part(g,boxG,0xc8442f,0.07,0.1,2.55,x,0.43,0).rotation.x = a;
    } else if(v===1){   // loose boulders beside the slab, a patch of snow on top
      for(const [x,z,h] of [[-1.05,-0.9,0.55],[1.1,-0.4,0.42],[-1.0,0.5,0.3],[1.0,0.8,0.22]]) part(g,boxG,0x7a8187,0.45,h,0.5,x,h/2,z);
      for(const sx of [-0.45,0.4]) snowCap(g,0.55,0.4,sx,0.8,-1.12);
    } else if(v===2){   // earth shoulders and tufts of grass
      for(const x of [-1.05,1.05]) part(g,boxG,0x8b6a45,0.3,0.5,2.0,x,0.25,0.1);
      for(const [x,z] of [[-0.6,0.3],[0.5,-0.5],[0.1,0.9]]) part(g,boxG,0x7cb856,0.12,0.12,0.12,x,0.18+0.3*(1.2-z)/2.4,z);
    } else {            // bark ends and roots
      for(const x of [-1.0,1.0]) part(g,boxG,0x4a2f1a,0.2,0.3,0.9,x,0.15,0.6);
      part(g,boxG,0xc9a46a,1.9,0.12,0.06,0,0.86,-1.24);
    }
  }}
};

const DECK_H = 3;                                  // Höhe der Holzstege
let flipDir = -1, lastDown = -9, points = 0, held = 0, big = false, flip = -1, free = -1, didFlip = false, didFree = false, spinT = -1, spinDir = 1, didSpin = false, comboN = 0;
let lastHit = '';
const TIPS = {cow:'Kühe sind schreckhaft – langsam vorbeifahren.',bull:'Bullen nie reizen – viel Abstand halten.',sheep:'Schafherden weichen langsam aus – gib ihnen Zeit.',flock:'Schafherden weichen langsam aus – gib ihnen Zeit.',goat:'Ziegen sind neugierig – lieber Abstand halten.',hiker:'Wanderer haben Vorrang – früh klingeln, langsam fahren.',hikerdog:'Hunde können plötzlich springen – langsam vorbeifahren.',gate:'Tore auf der Alm immer wieder schließen.',ditch:'Graben: früh hoch wischen oder tippen, dann springst du drüber.',log:'Baumstamm: früh springen, dann kommst du drüber.',tree:'Umgestürzter Baum: nach unten wischen, dann duckst du dich drunter.',narrow:'Auf dem schmalen Holzsteg genau in der Mitte bleiben.',logbridge:'Auf dem Baumsteg ruhig lenken und geradeaus schauen.',stone:'Auf Schotter und Steinen rutscht das Rad leichter.',rock:'Auf Schotter und Steinen rutscht das Rad leichter.',root:'Wurzeln: früh springen oder ausweichen.',puddle:'Bei Nässe ist der Bremsweg länger – früh bremsen.',tractor:'Traktoren sind breit – auf Almwegen Platz lassen.',trailer:'Traktoren sind breit – auf Almwegen Platz lassen.',milk:'Fahrzeuge auf dem Almweg haben es eilig – Platz lassen.',roe:'Wild wechselt plötzlich den Weg – Tempo raus.',stag:'Wild wechselt plötzlich den Weg – Tempo raus.',game:'Wild wechselt plötzlich den Weg – Tempo raus.',hay:'Heuballen: rechtzeitig springen.',can:'Milchkannen: rechtzeitig ausweichen.'};
const FACTS = ['Im Herbst holen die Sennerinnen und Senner das Vieh beim Almabtrieb zurück ins Tal.','Murmeltiere pfeifen bei Gefahr und halten monatelang Winterschlaf.','Edelweiß steht unter Naturschutz – nur anschauen und fotografieren!','Mit Helm fährt man sicher – auch am Berg.','Aus der Milch der Almkühe wird Bergkäse gemacht.','Bergab immer früh bremsen – auf Schotter wird der Bremsweg länger.'];
const HITNAME = {tree:'umgestürzter Baum',ditch:'Graben',gate:'Gatter',hen:'Huhn',rooster:'Hahn',stone:'Stein',rock:'Felsen',cow:'Kuh',sheep:'Schaf',goat:'Ziege',pig:'Schwein',bull:'Bulle',hiker:'Wanderer',hikerdog:'Hund',tractor:'Traktor',trailer:'Anhänger',milk:'Milchlaster',roe:'Reh',stag:'Hirsch',chamois:'Gämse',ibex:'Steinbock',marmot:'Murmeltier',can:'Milchkanne',hunter:'Förster',flock:'Schafherde',seesaw:'Wippe',logbridge:'Baumsteg',narrow:'schmaler Holzsteg',game:'Wild',puddle:'Pfütze',log:'Baumstamm',hay:'Heuballen',crate:'Kiste',root:'Wurzel',roller:'Walze',egg:'Ei',bigpuddle:'große Pfütze'};
let flawN = +readStore('almradl-flawless')||0, trailWins = +readStore('almradl-trailwins')||0, resumeAt = 0;
let ctlRuns = +readStore('almradl-ctlhint')||0, ctlShow = false;
let helps = 0;   // breakdowns repaired in this ride (stages 1-3)
let loseStreak = +readStore('almradl-lose')||0, helpOn = false, graceUsed = false;
let ditchHints = +readStore('almradl-ditchhint')||0;
let duckHints = +readStore('almradl-duckhint')||0;
let seeHints = +readStore('almradl-seehint')||0, tricked = new Set();   // hint at the seesaw; tricks already done in this ride
let wasNarrow = false, wheelie = 0, lastJump = -9, nose = 0, steerYaw = 0, leanS = 0, floorY = 0, deckEnd = 0, deckLane = 0, hints = 0, camLift = 0;
let s = 0, nextAt = 0, trackRnd, groundRnd, cadence = 0, count = 0, time = 0, shake = 0, rnd, things, dist, apples, lives, speed, x, y, vy, safe, stumble = 0, duck, skip, steer = 0;
let state = 'menu', best = 0;
let level = 0, trailLevel = false, smax = 2.9;   // level 0 = meadow road, 1 = trail
const bestKey = () => level ? 'almradl-best-trail' : 'almradl-best';
function loadBest(){ best = Number(readStore(bestKey())) || 0; }
level = Number(readStore('almradl-level')) || 0;
loadBest();
