'use strict';
// Alm-X-Press · Lebewesen in der Landschaft (Adler, Wild), Streckenaufbau, Tempo
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
// Steinadler: circles high above the mountains now and then (decoration, no collision); first sighting enters the book
const eagle = (() => {
  const g = new THREE.Group(), dk = 0x4b3a2b, lt = 0xe2cfa0, gold = 0xb08a4e, root = new THREE.Group();   // golden eagle: dark brown, golden nape, fingered wings, fanned tail, yellow feet
  part(g,ballG,dk,0.5,0.34,1.3,0,0,0); part(g,ballG,0x3d2f23,0.3,0.26,0.34,0,0.04,-0.72); part(g,ballG,gold,0.26,0.16,0.26,0,0.14,-0.6);
  part(g,coneG,0xd9a53a,0.1,0.22,0.1,0,-0.02,-0.95).rotation.x = -Math.PI/2; part(g,ballG,0xd9a53a,0.07,0.08,0.1,0,-0.09,-0.9);
  for(const a of [-0.28,0,0.28]) part(g,boxG,a ? 0x3a2c20 : 0x2f2418,0.3,0.04,0.85,a*1.1,0,0.95).rotation.y = a;   // fanned tail
  for(const sx of [-1,1]) part(g,boxG,0xd9a53a,0.07,0.07,0.2,sx*0.14,-0.22,-0.1);   // yellow feet
  const wings = [-1,1].map(k=>{ const w = new THREE.Group(); part(w,boxG,dk,1.9,0.06,0.8,k*0.95,0,0.05); part(w,boxG,0x2f2418,0.7,0.05,0.6,k*2.2,0,0.12); part(w,boxG,0x8a6a45,0.9,0.065,0.35,k*1.0,0.005,0.02);
    for(let i=0;i<5;i++) part(w,boxG,i%2?0x2f2418:0x3a2c20,0.16,0.04,0.5+i*0.04,k*(2.62+i*0.17),0,0.22+i*0.04).rotation.y = -k*(0.08+i*0.05);   // spread finger feathers
    return bake(w); });
  root.add(bake(g),...wings); root.visible = false; root.scale.set(1.8,1.8,1.8); root.userData.wings = wings; scene.add(root); return root;
})();
let eagleAtk = null, eagleNext = 14, eagleLast = null, eagleYaw = 0;   // the eagle always faces the way it is actually flying (never backwards)
function eagleTick(dt){
  const vis = (net.race || wins>=WINREQ.eagle) && state==='run' && rainLevel<0.3 && (time%100)<45 && (!descending() || dist/DESC<0.85);
  eagle.visible = vis; if(!vis){ eagleAtk = null; eagleLast = null; return; }
  const a = time*0.22, f = 0.2+0.3*Math.sin(time*2.4);
  if(!eagleAtk) eagle.position.set(x*0.5+Math.sin(a)*26,24+3*Math.sin(a*1.7),-62+Math.cos(a)*18);
  if(!eagleAtk){ eagle.rotation.x = 0; eagle.rotation.z = 0.18*Math.cos(a); }
  eagle.userData.wings[0].rotation.z = -f; eagle.userData.wings[1].rotation.z = f;
  if(!eagleAtk){ eagleNext -= dt; if(eagleNext<=0){ eagleNext = 0.4;
      const tg = things.find(t=>t.kind==='marmot' && t.up && (t.mk||0)>0.4 && t.g.position.z<-18 && t.g.position.z>-55 && Math.abs(t.g.position.x)<7);
      if(tg){ eagleNext = 16+Math.random()*14; eagleAtk = {tg,t:0,sx:eagle.position.x,sy:eagle.position.y,sz:eagle.position.z,whistled:false}; } } }
  else{
    const A = eagleAtk; A.t += dt; const tp = A.tg.g.position, s = Math.min(1,A.t/1.5), u = Math.max(0,(A.t-1.5)/1.6);
    if(u>=1 || !things.includes(A.tg)){ eagleAtk = null; }
    else{
      const ex = tp.x, ey = tp.y+1.6, ez = tp.z;
      if(A.t<1.5){ const k = s*s*(3-2*s); eagle.position.set(A.sx+(ex-A.sx)*k,A.sy+(ey-A.sy)*k,A.sz+(ez-A.sz)*k); eagle.rotation.x = 0.7*k; }
      else{ const k = u*u*(3-2*u), cx = x*0.5+Math.sin(time*0.22)*26, cy = 24, cz = -62+Math.cos(time*0.22)*18; eagle.position.set(ex+(cx-ex)*k,ey+(cy-ey)*k,ez+(cz-ez)*k); eagle.rotation.x = 0.7*(1-k); }
      if(A.t>0.9 && !A.whistled){ A.whistled = true; A.tg.flee = 3.2; tone(2100,0.18,{to:1400,type:'square',vol:0.045}); }
    }
  }
  if(eagleLast){ const vx = eagle.position.x-eagleLast.x, vz = eagle.position.z-eagleLast.z;
    if(vx*vx+vz*vz>1e-6){ const ty = Math.atan2(-vx,-vz); let d = ty-eagleYaw; d = Math.atan2(Math.sin(d),Math.cos(d)); eagleYaw += d*Math.min(1,dt*(eagleAtk ? 8 : 4)); } }
  else{ eagleYaw = Math.atan2(-26*Math.cos(time*0.22),18*Math.sin(time*0.22)); }
  eagleLast = {x:eagle.position.x,z:eagle.position.z}; eagle.rotation.y = eagleYaw;
  eagleT += dt; if(eagleT>3) bookAdd(['f_adler']);
}
function addSeesaw(z,lx){   // apples along the jump off the tipping plank; the next row stays free for the landing
  const th = add('seesaw',lx,z); th.plank.rotation.x = SW_PHI; skip = 1; addWatcher(z);
  for(const t of [0.25,0.5,0.75]) Object.assign(add('apple',lx,z-1-(sameCourse() ? coursePace(curAt) : speed)*t,SW_H+0.9+11*t-11*t*t),{ramp:th,at:t});
}   // the end facing the rider starts low
function addFlock(z,lx,dist){   // ein Hahn mit drei bis sieben Hühnern; später laufen sie auch auf dem Weg
  const roam = dist>100 && rnd()<0.4, v = (rnd()<0.5 ? -1 : 1)*(1+rnd()*0.8), n = 3+Math.floor(rnd()*5);   // 3 to 7 hens
  const layAt = !roam && rnd()<0.4 ? 1+Math.floor(rnd()*n) : 0;   // now and then one single hen of the flock lays an egg
  for(let i=0;i<=n;i++){
    const th = add(i===0 ? 'rooster' : 'hen',lx+(i===0 ? 0 : (i%2?-1:1)*(0.45+rnd()*0.35+Math.floor((i-1)/2)*0.3)),z+(i===0 ? 0 : (rnd()-0.5)*(2.2+n*0.3)));
    th.g.rotation.y = roam ? (v>0 ? -Math.PI/2 : Math.PI/2) : (rnd()-0.5)*2.4;
    if(roam) th.vz = v*(0.9+rnd()*0.2);
    else if(i===layAt) th.layer = true;   // this hen will lay an egg on the path
  }
}
function addTractor(z,lx,dist){
  const th = add(rnd()<0.4 && on('trailer') ? 'trailer' : 'tractor',lx,z); th.vz = -(3+rnd()*2.2);
}
function addMilk(z,lx){ const th = add('milk',lx,z); th.vz = -(3+rnd()*2); }
function addGame(z,dist){   // deer dash across the path, a forester strolls over
  const dir = rnd()<0.5 ? -1 : 1, pick = rnd();
  let kind = pick<0.3 && on('hunter') ? 'hunter' : pick<0.5 && on('stag') ? 'stag' : pick<0.68 && on('stag') ? 'chamois' : pick<0.8 && on('stag') ? 'ibex' : 'roe';
  if(!zoneOk(kind)) kind = ['roe','chamois','stag','ibex'].find(k=>zoneOk(k)) || 'roe';   // only species that live at this altitude
  const n = kind==='roe' && rnd()<0.5 ? 2 : 1;
  for(let i=0;i<n;i++){
    const leap = kind!=='hunter', w = add(kind,-dir*(leap ? 6.2 : 3.2),z+i*1.4);   // deer come from outside and jump the fence
    w.vx = dir*PACE[kind]*(0.9+rnd()*0.2); w.way = (leap ? 6.2 : 3.2)+(rnd()<0.5?0:2.5)+i; w.g.scale.x = dir; w.leap = leap;
  }
  if(kind!=='hunter'){ const sx = -dir*4.5, sg = add('gamesign',sx,z+28); sg.g.rotation.y = sx<0 ? 0.42 : -0.42; }   // Wildwechsel sign on the side the deer come from
}
function addWalker(z,dist){
  const pool = ['cow']; if(on('sheep')){ pool.push('sheep'); if(gate('goat')) pool.push('goat'); } if(on('hiker')) pool.push('hiker'); if(on('hikerdog')) pool.push('hikerdog');
  if(descending() && !net.race && HUT_D.some(d=>curRide>d-160 && curRide<d+60)) pool.push('pig','pig','pig');   // pigs live at the huts: near one they sometimes cross the road
  const dir = rnd()<0.5 ? -1 : 1, pick = rnd(), kind = pick<0.1 && on('bull') ? 'bull' : pool[Math.floor(pick*pool.length)%pool.length];
  const walker = add(kind,-dir*3.2,z);          // wartet am Wegrand, innerhalb vom Zaun
  walker.vx = dir*PACE[kind]*(0.85+rnd()*0.3);
  walker.way = 3.2+(rnd()<0.5?0:2.5);           // so weit ist sie, wenn du ankommst
  walker.g.scale.x = dir;                       // Kopf in Gehrichtung
  if(kind==='bull' || (kind==='cow' && Math.floor(dist/40)%2===0)){ const sx = -dir*4.5, sg = add('cowsign',sx,z+26); sg.g.rotation.y = sx<0 ? 0.42 : -0.42; }   // Achtung Weidevieh
}
// Losgehen, am anderen Wegrand stehen bleiben, Beine passend zur Strecke schwingen
// Schwanz wedelt immer, Kopf nickt im Schritt oder grast im Stehen
const GRAZERS = new Set(['cow','sheep','goat','roe','stag','chamois','ibex']);
function alive(t,moving){
  const k = time+t.phase;
  if(t.tail) t.tail.rotation.x = t.kind==='hikerdog' ? Math.sin(k*11)*0.5 : Math.sin(k*2.3)*0.35+Math.sin(k*5.1)*0.08;
  if(t.head){
    const rate = t.limbs[0]?.userData.rate || 3;
    const bird = t.kind==='hen'||t.kind==='rooster';
    const nib = GRAZERS.has(t.kind) && Math.sin(k*(t.kind==='goat' ? 0.45 : 0.32)+(t.phase*1.7))>(t.kind==='goat' ? -0.25 : 0.1);   // grazing animals keep eating while they stand: head down, quick chewing (goats most of the time)
    const goal = moving ? Math.sin(t.walked*rate*2)*(bird?0.25:0.09) : bird ? -0.6*Math.max(0,Math.sin(k*4)) : nib ? -0.55+Math.sin(k*11)*0.07 : -0.12+Math.sin(k*0.8)*0.1;   // Hühner picken
    t.head.rotation.z += (goal-t.head.rotation.z)*0.15;
  }
}
// steht etwas Großes in Gehrichtung dicht davor? Dann bleibt es stehen (der Traktor überfährt keine Tiere)
function blocked(t){
  const p = t.g.position, k = KINDS[t.kind], s = Math.sign(t.vz), turned = !k.long;
  const ext = turned ? k.w : k.d, lat = turned ? k.d : k.w;
  for(const o of things){
    if(o===t || !o.g || o.kind==='deck' || o.kind==='seesaw') continue;
    const ko = o.kind==='power' ? {w:0.5,d:0.5,h:1} : KINDS[o.kind]; if(!ko || !(ko.h>=0.45)) continue;   // Power-ups bleiben liegen: Tiere warten davor
    const oturn = o.vz && !ko.long, oext = oturn ? ko.w : ko.d, olat = oturn ? ko.d : ko.w, op = o.g.position;
    if(Math.abs(op.x-p.x)>lat+olat+0.1) continue;
    const gap = (op.z-p.z)*s-(ext+oext);
    if(gap>-0.3 && gap<1.4) return true;
  }
  return false;
}
function swingLegs(t,moving,dt){
  for(const l of t.limbs){
    const u = l.userData, goal = moving ? u.amp*Math.sin(t.walked*u.rate+u.offset) : 0;
    l.rotation.z += (goal-l.rotation.z)*Math.min(1,dt*(moving?25:6));
  }
  t.moving = moving; t.figure.position.y = moving && t.limbs.length ? Math.abs(Math.cos(t.walked*t.limbs[0].userData.rate))*0.035 : 0;
}
function walk(t,dt){
  const p = t.g.position;
  if(t.vz){   // geht auf dem Weg entgegen oder davon, sobald es in Sichtweite ist
    const moving = p.z>-45 && !blocked(t); t.dz = moving ? t.vz*dt : 0; p.z += t.dz; if(moving) t.walked += Math.abs(t.vz)*dt;
    swingLegs(t,moving,dt);
    return;
  }
  t.going ||= p.z > -speed*t.way/Math.abs(t.vx);
  const moving = t.going && p.x*Math.sign(t.vx)<(t.leap ? 6.2 : 3.2);
  if(moving){ p.x += t.vx*dt; t.walked += Math.abs(t.vx)*dt; }
  if(t.leap){ const ax = Math.abs(p.x); p.y = ax>3.3 && ax<5.6 ? Math.sin((5.6-ax)/2.3*Math.PI)*1.0 : 0; }   // hop over the fence
  swingLegs(t,moving,dt);
}
// Reihen bis zum Sichtende auffüllen
// Distance between two rows in seconds of riding: each stage of the descent gets denser, from a calm start to the finale before the valley.
// Never under 0.8 s, because a jump takes 0.77 s.
const rowGap = at => !descending() ? 0.95 : Math.max(0.8,[1.08,0.98,0.9,0.82][Math.min(3,Math.floor(at*0.6/500))]*(tierK()>=7 ? 0.9 : 1));
function fill(){
  while(nextAt-s<=90){
    if((!net.race && !descending()) || nextAt<(net.race ? FINISH_S : DESC_S)-25) spawnRow(-(nextAt-s),nextAt);
    nextAt += (trailLevel ? 0.75 : 1)*Math.max(15,coursePace(nextAt)*rowGap(nextAt));
  }
}
// Immer wieder ein neuer Abschnitt: Kurve, Anstieg, Gefälle oder gerade
let curve = 0, hill = 0, goalCurve = 0, goalHill = 0, nextBend = 0;
let bendDir = 1;
function terrain(move,dt){
  nextBend -= move;
  if(trailLevel){   // gentle long bends and a slight slope; the track itself stays straight (lanes and collisions are unchanged), only the view bends along, the camera swings into the bend
    if(nextBend<=0){
      nextBend += 45+trackRnd()*45;
      if(trackRnd()<0.3) goalCurve = 0; else { bendDir = -bendDir; goalCurve = bendDir*(0.3+trackRnd()*0.25); }   // mostly alternating, every now and then straight
      goalHill = [-0.8,-0.4,0,-0.4,0.4][Math.floor(trackRnd()*5)];   // mostly gently downhill
    }
    const f = Math.min(1,dt*0.5); curve += (goalCurve-curve)*f; hill += (goalHill-hill)*f; return;
  }
  if(nextBend<=0){
    nextBend += 60+trackRnd()*60;
    goalCurve = [-1,0,1][Math.floor(trackRnd()*3)];
    goalHill = (descending() ? [-1,-1,0] : [-1,0,1])[Math.floor(trackRnd()*3)];   // the descent goes mostly downhill
  }
  const f = Math.min(1,dt*0.8);
  curve += (goalCurve-curve)*f; hill += (goalHill-hill)*f;
}
// Grundtempo wächst mit der Spielzeit: Start 11, Höchstwert 34 nach gut zweieinhalb Minuten
const pace = () => trailLevel ? Math.min(24,11+time*0.12)+Math.min(3,Math.max(0,time-108)*0.03) : Math.min(helpOn ? 26 : 34,11+time*0.15)+Math.min(5,Math.max(0,time-153)*0.03)+Math.min(tierK(),4)*1.5+Math.max(0,tierK()-4)*0.6;   // after the cap the pace keeps creeping up, so the curve has no end
function reset(seed){
  newDay();
  if(!net.race && level===0 && variant==='daily') seed = dayKey; else if(seed===undefined) seed = Date.now()|0;
  setRider(Math.random()<0.5);
  time = 0; s = 0; nextAt = 30; finishArch.visible = false; village.visible = false;
  daily = !net.race && level===0 && variant==='daily'; startAt = !net.race && level===0 ? (daily ? 0 : pendingStart || (variant==='short' ? 1000 : 0)) : 0; pendingStart = 0; serie = applePts = hurtN = 0; sprintOn = false;
  helpOn = !net.race && !daily && level===0 && (wins===0 || tier<=2) && loseStreak>=2 && !startAt; graceUsed = !net.race && level===0 && tier>=8;
  if(helpOn) setTimeout(()=>{ if(state==='run') pop('🍃 Almhilfe: Rückenwind – du schaffst das!',2400); },3000);
  things?.forEach(t=>{ scene.remove(t.g); t.see?.dispose(); }); courseLog.length = 0;
  curve = hill = goalCurve = goalHill = 0; nextBend = 40;
  trailLevel = level===1 && !net.race; smax = trailLevel ? 1.5 : 2.9; bendDir = 1;
  for(const m of movers) if(m.tag) m.o.visible = trailLevel ? m.tag==='forest' : m.tag!=='forest';
  setSurface(trailLevel ? 4 : net.race ? 0 : 1); nextSurface = 90; shake = 0; coats = hikers = hens = hays = 0; fogLevel = fogTarget = 0;  scene.fog.near = 55; scene.fog.far = 105;
  lastTokenAt = -9999; tokenN = wishN = 0; eagleT = 0; KINDS.tree.n = 0; things = []; rnd = seeded(seed); trackRnd = seeded(seed+1); groundRnd = seeded(seed+2); fogRnd = seeded(seed+3); rainRnd = seeded(seed+5); nextRain = (110+rainRnd()*130)*(!net.race && level===0 && !daily && tier>=5 ? 0.45 : 1); rainLevel = rainTarget = 0; rainCx.clearRect(0,0,rainCv.width,rainCv.height); rainDrawn = false; magnetT = shoesT = shield = shieldHits = boostT = boostK = 0; lastPowerAt = -999; newCast(seed); nextFog = 120+fogRnd()*100; jumpBuf = 0; popQ.length = 0;
  sloppy = false; trickSum = landT = wobT = 0; helps = 0; pulseTxt = ''; popFree = 0; popCur = null; lastHit = ''; dist = apples = x = y = vy = safe = stumble = duck = skip = steer = slowT = 0; lives = 3; speed = 11;
  pumpK = pumpHints = 0;
  floorY = deckEnd = hints = camLift = wheelie = nose = steerYaw = leanS = 0; lastJump = -9;
  points = held = spread = 0; big = didFlip = didFree = didSpin = false; comboN = 0; spinT = -1; flip = free = -1;
  trickNew = -1; tricked = new Set(); helpRide = helpNext && descending() && !daily; helpNext = false;
  for(const m of movers) altDecor(m);
  cargoReset(); runStarted = resuming = false; hutTaken = [false,false,false];
  if(startAt){ s = startAt/0.6; dist = startAt; nextAt = s+60; nextRain += startAt; nextFog += startAt; HUT_D.forEach((d,i)=>{ if(d<=startAt) hutTaken[i] = true; }); }
  fill();
  hud();
}
// Elevation profile of the descent in the ride display. The shape is drawn (the game itself goes down evenly), 112 x 38 units for DESC metres.
const PROF = [[0,3],[4,1.5],[8,5],[12,6],[16,10.5],[20,11.5],[24,15],[29,15],[32,16],[36,13.5],[41,17],[45,19.5],[50,19.5],[54,22],[60,22],[63,23],[67,20.5],[71,23.5],[76,27],[80,27.5],[83,29.5],[88,29.5],[92,30],[96,28.5],[101,31],[106,32],[112,32]];
const profY = px => { const i = Math.max(1,PROF.findIndex(p=>p[0]>=px)), [a,b] = PROF[i-1], [c,d] = PROF[i]; return b+(d-b)*(px-a)/(c-a); };
const PROFILE = (()=>{ const d = 'M'+PROF.map(p=>p.join(' ')).join('L')+'L112 38H0Z';
  return `<svg class="prof" viewBox="0 0 112 38" role="img" aria-label="Höhenprofil"><defs><clipPath id="ridden"><rect id="prof-r" width="0" height="38"/></clipPath></defs><path class="ahead" d="${d}"/><path class="done" clip-path="url(#ridden)" d="${d}"/>`
    +HUT_D.map(h=>`<circle class="hut" cx="${h/DESC*112}" cy="${profY(h/DESC*112)}" r="3.4"/>`).join('')+`<path class="village" d="M103 32v-7l4.500-5 4.500 5v7z"/><circle id="prof-me" r="6"/><text id="prof-l" x="112" y="13" text-anchor="end"></text></svg>`; })();
function profileTick(){
  const lv = 'L'+(tierK()+1); if($('prof-l').textContent!==lv) $('prof-l').textContent = lv;   // stage, in the free corner above the valley
  const px = Math.round(Math.min(1,dist/DESC)*224)/2, me = $('prof-me'); if(me.px===px) return;   // half a unit is one step on the screen
  me.px = px; me.setAttribute('cx',px); me.setAttribute('cy',profY(px)); $('prof-r').setAttribute('width',px);
}
const hudC = {};
const ICO = {'📦':['box-seam-fill','#b07a45'],'❤':['heart-fill',null],'⭐':['star-fill','#f2b705'],'🔧':['wrench',null],'⬆':['arrow-up-circle-fill',null],'⬇':['arrow-down-circle-fill',null],'🏅':['award-fill','#e8a710'],'📖':['book-fill',null],'🔥':['fire','#f26b21'],'✕':['x-lg',null],'🌼':['flower1','#e8a710'],'☰':['list',null],'🛡':['shield-fill','#4fb8e8'],'📅':['calendar3',null],'⏱':['stopwatch-fill',null],'🏠':['house-fill',null],'⚙':['gear-fill',null],'🧲':['magnet-fill','#d62f2f'],'🦘':['chevron-double-up','#f2c53d'],'💨':['wind','#8fd3f4'],'✅':['check-circle-fill','#3a9a4f'],'👀':['eye-fill',null],'⚠':['exclamation-triangle-fill','#e8a710'],'🎉':['stars','#f2b705'],'👆':['hand-index-thumb-fill',null],'🏁':['flag-fill',null],'🌟':['stars','#f2b705'],'🔊':['volume-up-fill',null],'🌳':['tree-fill','#3a8a4f'],'🍃':['leaf-fill','#3a9a4f'],'💡':['lightbulb-fill','#f2b705'],'🥛':['cup-straw',null],'📏':['rulers',null],'🏆':['trophy-fill','#e8a710'],'→':['arrow-right',null]};
const ICORE = new RegExp('('+Object.keys(ICO).join('|')+')\\ufe0f?','g');   // Bootstrap Icons (MIT) instead of emoji: every text node that gets an emoji from the table is turned into an icon
function icoText(t){
  const re = ICORE; re.lastIndex = 0; if(!re.test(t.data)) return;
  const p = t.parentNode; if(!p || p.closest?.('.bk .ic,script,style,textarea,title')) return;
  const f = document.createDocumentFragment(); let last = 0, m; re.lastIndex = 0;
  while((m = re.exec(t.data))){ if(m.index>last) f.append(t.data.slice(last,m.index)); const [n,c] = ICO[m[1]], i = document.createElement('i'); i.className = 'bi bi-'+n; i.setAttribute('aria-hidden','true'); if(c) i.style.color = c; f.append(i); last = re.lastIndex; }
  if(last<t.data.length) f.append(t.data.slice(last)); t.replaceWith(f);
}
function icoScan(n){ if(n.nodeType===3) return icoText(n); if(n.nodeType!==1) return; const w = document.createTreeWalker(n,4), L = []; while(w.nextNode()) L.push(w.currentNode); L.forEach(icoText); }
icoScan(document.body);
new MutationObserver(ms=>{ for(const m of ms){ if(m.type==='characterData') icoText(m.target); else m.addedNodes.forEach(icoScan); } }).observe(document.body,{childList:true,subtree:true,characterData:true});
function hudSet(id,prop,v){ if(hudC[id+prop]!==v){ hudC[id+prop] = v; $(id)[prop] = v; } }   // only touch the DOM when something changed
function hud(){
  checkUnlock();
  hudSet('pw','innerHTML',(wheelie ? `<span>Wheelie +${Math.min(60,Math.round(held*6))}</span>` : '')+(pulseTxt && time<pulseEnd ? `<span class="pls">${pulseTxt}</span>` : '')+(boostT>0 ? `<span>💨 ${Math.ceil(boostT)} s · Äpfel ×2</span>` : '')+(magnetT>0 ? `<span>🧲 ${Math.ceil(magnetT)} s</span>` : '')+(shoesT>0 ? `<span>🦘 ${Math.ceil(shoesT)} s</span>` : '')+(shield>0 ? `<span>🛡 ${Math.ceil(shield)} s · ${shieldHits}×</span>` : '')+(serieMult()>1 ? `<span>🔥 Serie ×${serieMult()}</span>` : '')+(comboN>1 && big ? `<span>🔥 Kombi ×${comboN}</span>` : ''));
  if(net.race){
    const ahead = Math.round((net.opp.s-s)*0.6);
    hudSet('score','innerHTML',`${Math.min(FINISH,Math.floor(dist))} / ${FINISH} m · 🍎 ${apples}`);
    if(net.local) hudSet('lives','textContent',!net.replay ? net.who : ahead>0 ? `Geist ${ahead} m vorn` : `Du ${-ahead} m vorn`);
    else hudSet('lives','textContent',ahead>0 ? `Gegner ${ahead} m vorn` : `Du ${-ahead} m vorn`);
  } else {
    if(descending()) { hudSet('score','innerHTML',PROFILE); profileTick(); }
    else hudSet('score','innerHTML',`${Math.min(TRAIL_D,Math.floor(dist))} / ${TRAIL_D} m · 🍎 ${apples}`);
    hudSet('lives','innerHTML','<span class="hs">'+'❤'.repeat(Math.max(0,lives)) + '<span class="d">❤</span>'.repeat(Math.max(0,3-lives))+'</span>' + (descending() ? '<b class="cg'+(pkWob ? ' wob' : '')+'">'+'✅'.repeat(pkDel)+'📦'.repeat(cargoN)+'<span class="d">📦</span>'.repeat(Math.max(0,pkMax-pkDel-cargoN))+`</b><span class="ap">🍎 ${apples}</span>` : ''));
  }
}
let popTimer = 0;
let popBusyUntil = 0; const popQ = [];
let popCur = null;
function sparks(n=34){   // hut cheer: a short burst of warm sparks and pennants rising from the bottom (the finish keeps the colourful rain falling from above)
  try{ if(matchMedia('(prefers-reduced-motion:reduce)').matches) return; }catch{}
  const box = document.getElementById('confetti'); if(!box) return;
  const cols = ['#f5d20c','#ff9a2e','#ffd86b','#fff3b0','#e8590c'], els = [];
  for(let i=0;i<n;i++){ const e = document.createElement('i'); e.className = i%4===0 ? 'pn' : 'sp'; const c = cols[i%cols.length]; e.style.background = c; e.style.color = c; e.style.left = (28+Math.random()*44)+'%'; e.style.setProperty('--x',(Math.random()*240-120)+'px'); e.style.setProperty('--r',(Math.random()*500-250)+'deg'); e.style.animationDelay = (Math.random()*0.25)+'s'; els.push(e); box.appendChild(e); }
  setTimeout(()=>els.forEach(e=>e.remove()),1900);
}
function confetti(n=40,cols){
  try{ if(matchMedia('(prefers-reduced-motion:reduce)').matches) return; }catch{}
  const box = document.getElementById('confetti'); if(!box) return;
  cols = cols || ['#e63946','#f7bf16','#2f6b45','#ffffff','#4aa3e8']; const w = innerWidth;
  const fr = document.createDocumentFragment();
  for(let i=0;i<n;i++){ const e = document.createElement('i'); e.style.left = (Math.random()*100)+'%'; e.style.background = cols[i%cols.length]; e.style.setProperty('--x',(Math.random()*160-80)+'px'); e.style.setProperty('--r',(Math.random()*900-450)+'deg'); e.style.setProperty('--d',(2.2+Math.random()*1.6)+'s'); e.style.animationDelay = (Math.random()*0.5)+'s'; fr.appendChild(e); }
  const els = [...fr.childNodes]; box.appendChild(fr); setTimeout(()=>els.forEach(e=>e.remove()),4200);
}
const fxOn = (id,on) => { if(fxOn[id]!==on){ fxOn[id] = on; $(id).classList.toggle('on',on); } };
function sunRay(){ if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; $('sun').animate([{opacity:0},{opacity:0.9,offset:0.3},{opacity:0}],{duration:4200,easing:'ease-in-out'}); tone(880,0.5,{type:'triangle',vol:0.03,to:1175,verb:0.4}); }
function photoFlash(){ $('photo').animate([{opacity:0.75},{opacity:0}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches ? 120 : 420}); tone(2600,0.03,{type:'square',vol:0.04,verb:0}); tone(1700,0.06,{type:'square',vol:0.04,delay:0.06,verb:0}); }
function cowbells(){ [0,0.17,0.34].forEach(d=>{ tone(587,0.12,{type:'square',vol:0.028,delay:d,verb:0.2}); tone(880,0.1,{type:'square',vol:0.022,delay:d,verb:0.2}); }); }   // hut: three cowbell clangs
function jodel(){ tone(523,0.2,{type:'triangle',vol:0.06}); tone(659,0.2,{type:'triangle',vol:0.06,delay:0.13}); tone(784,0.34,{type:'triangle',vol:0.07,delay:0.26}); try{ if(!muted && navigator.vibrate) navigator.vibrate([30,40,60]); }catch{} }
// Two kinds of messages: signs in the view only for danger, parcels, huts, new tricks and the collection book, with a pause between
// them; everything small (points, near misses, power-ups, series) is a short flash in the HUD row and never covers the road.
const SMALL = /^(Salto|Rückwärtssalto|Freihändig|Drehung|Sauber|Wheelie|Kombi|Balanciert|Wippe|Punkte weg|Knapp|Drüber|Pump!|Pump Track \d|🔥|🥛|🛡|\+ ❤|🧲|🦘|💨|<svg|\S+ .+ [★☆]{3} \+)/, URGENT = /^(⬆|⬇|🌳|📦|🔧|Los!)/;
const POP_GAP = 2500; let popFree = 0, pulseTxt = '', pulseEnd = 0;
function pop(text,ms=900){
  if(SMALL.test(text)){ pulseTxt = text; pulseEnd = time+1.2; return; }
  const now = performance.now();
  if(!URGENT.test(text) && now<popFree){ if(ms>=1500 && popQ.length<2) popQ.push([text,ms]); return; }
  if(popCur && now<popBusyUntil-700 && !URGENT.test(popCur.text)) popQ.unshift([popCur.text,popCur.ms]);   // danger and parcels interrupt, the other sign comes back later
  showPop(text,ms);
}
function showPop(text,ms){
  popCur = {text,ms}; $('big').className = /^(⬆|⬇|🌳)/.test(text) ? 'warn' : /^(📖|🎉|👀|🏠|🏅|🏁|🔧)/.test(text) ? 'good' : '';
  $('big').textContent = text; clearTimeout(popTimer); popBusyUntil = performance.now()+ms; popFree = popBusyUntil+POP_GAP;
  popTimer = setTimeout(()=>{ if(state!=='count'){ $('big').textContent=''; $('big').classList.remove('cnt'); } popTimer = setTimeout(popNext,POP_GAP); },ms);
}
function popNext(){   // a waiting sign survives a pause
  if(!popQ.length) return;
  if(state==='pause' || state==='count'){ popTimer = setTimeout(popNext,500); return; }
  const n = popQ.shift(); if(state==='run') showPop(n[0],n[1]);
}
