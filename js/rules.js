'use strict';
// Alm-X-Press · Spielregeln: Tricks, Zufall, Power-ups, Trail-Level, Spawnen, Gelände
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
// Tricks are unlocked step by step with lifetime points (metres, apples and trick points of all runs)
let saved = Number(readStore('almradl-pts')) || 0;
const TRICKS = [['wheelie','Wheelie',100],['frei','Freihändig',500],['spin','Drehung',1200],['salto','Salto',2500],['back','Rückwärtssalto',5000]];
const TRICKHOW = {wheelie:'Zweimal schnell hoch wischen',frei:'Im hohen Sprung runter wischen',spin:'Im hohen Sprung seitlich wischen',salto:'Im hohen Sprung hoch wischen',back:'Nach Freihändig zweimal runter wischen'};
let serie = 0, applePts = 0, hurtN = 0, startAt = 0, pendingStart = 0, daily = false, variant = '', sprintOn = false;
variant = readStore('almradl-variant')||''; if(variant!=='daily' && variant!=='short') variant = '';
const MAXTIER = 9, TRAIL_D = 1500, TRAIL_S = TRAIL_D/0.6;   // trail: metres and track position of the finish
const serieMult = () => 1+Math.min(4,Math.floor(serie/3));
const runPoints = () => Math.floor((dist-startAt)/5)+applePts+points;
function addSerie(n,label){ if(net.race) return; const m0 = serieMult(); serie += n; const m = serieMult(); if(label) pop(label+(m>1 ? ' · Serie ×'+m : ''),700); if(m>m0){ SFX.trick(); pop('🔥 Serie ×'+m+'! Äpfel zählen mehr',1300); } }
// Unlocked tricks are counted on their own: a ride unlocks at most one, and never without its sign. Points beyond that wait for the next ride.
let trickN = Math.min(TRICKS.length,Number(readStore('almradl-tricks') ?? TRICKS.filter(t=>saved>=t[2]).length) || 0), trickNew = -1;   // trickNew: the one unlocked in this ride
writeStore('almradl-tricks',trickN);   // first start with this version: everything the points had unlocked so far stays
const unlocked = k => net.race || TRICKS.findIndex(t=>t[0]===k)<trickN;
function checkUnlock(){
  if(net.race) return;   // in races every trick is free anyway
  if(state!=='run' || trickNew>=0 || trickN>=TRICKS.length || saved+runPoints()<TRICKS[trickN][2]) return;
  if(dist-startAt<60 || popQ.length || performance.now()<popFree) return;   // wait until the sign can be shown at once
  trickNew = trickN++; writeStore('almradl-tricks',trickN);
  pop('Neuer Trick: '+TRICKS[trickNew][1]+'! '+TRICKHOW[TRICKS[trickNew][0]],3800); SFX.trick();
}
function trickDone(){   // several tricks in one jump earn a combo bonus
  mp('trick',1); addSerie(1);
  if(comboN>0){ const b = 50*comboN; points += b; setTimeout(()=>pop('Kombi +'+b,900),350); }
  comboN++;
}
function spinTrick(dir){ if(highUp() && !didSpin && unlocked('spin')){ didSpin = true; spinT = 0; spinDir = dir; return true; } return false; }
function dailyDone(win){   // Tagesfahrt: Serie zählt jeden Tag mit mindestens 500 m, Bonus nur fürs Ziel
  const d = readJSON('almradl-daily',{});
  let out = '';
  if(d.last!==dayKey){ d.streak = d.last===dayBefore(dayKey) ? (d.streak||0)+1 : 1; d.last = dayKey; }
  if(win && d.won!==dayKey){ d.won = dayKey; points += 200; out = '\n📅 Tagesbonus +200'; }
  writeStore('almradl-daily',JSON.stringify(d));
  return out+'\n🔥 Tagesserie: '+(d.streak||1)+(d.streak>1 ? ' Tage' : ' Tag');
}
const storedPts = () => Math.max(saved,Number(readStore('almradl-pts'))||0);   // a second open tab may have added points since this one started
function bank(){ saveM(); saved = storedPts()+runPoints(); writeStore('almradl-pts',saved); }
function trickLines(){   // result card: the trick of this ride and the next one
  const n = TRICKS[trickNew], t = TRICKS[trickN];
  return [n ? `Neuer Trick: ${n[1]} – ${TRICKHOW[n[0]]}` : '', t ? `Nächster Trick: ${t[1]} ${saved>=t[2] ? 'auf der nächsten Fahrt' : `ab ${t[2]} Punkten`}.` : ''];
}
// Zufall mit Startwert: später bekommen beide Handys dieselbe Strecke
const seeded = a => () => { a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a);
  t=(t+Math.imul(t^t>>>7,61|t))^t; return ((t^t>>>14)>>>0)/4294967296; };

const models = {};
function model(kind,v=0){
  const g = new THREE.Group();
  if(kind==='apple'){ part(g,ballG,0xd62f2f,0.55,0.55,0.55,0,0,0); part(g,boxG,0x2f6b45,0.08,0.2,0.08,0,0.33,0); part(g,ballG,0x4fa03c,0.22,0.05,0.11,0.13,0.37,0).rotation.z = 0.45; }  else KINDS[kind].make(g,v);
  const whole = new THREE.Group(); whole.add(bake(g),...(g.userData.limbs||[]),...(g.userData.extra||[]));
  whole.scale.copy(g.scale);
  return whole;
}
// Weicher Kontaktschatten: dunkler Fleck mit verlaufendem Rand direkt am Boden
const blobMat = bendable(new THREE.MeshBasicMaterial({color:0x1d2416,transparent:true,depthWrite:false,opacity:0.72,
  alphaMap:paint(64,64,g=>{ const r = g.createRadialGradient(32,32,2,32,32,31);
    r.addColorStop(0,'#fff'); r.addColorStop(0.55,'#bbb'); r.addColorStop(1,'#000'); g.fillStyle = r; g.fillRect(0,0,64,64); }),
  polygonOffset:true,polygonOffsetFactor:-2}));
const blobG = new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const henRingMat = bendable(new THREE.MeshBasicMaterial({color:0xff8f1f,transparent:true,opacity:0.7,depthWrite:false}));   // marks hens on the bridge: they have to be jumped
const haloMat = bendable(new THREE.MeshBasicMaterial({color:0xff8a5a,transparent:true,opacity:0.13,depthWrite:false}));   // bent with the world like the apples, otherwise it drifts away from them
const BLOB = {cow:[2.3,1.25],bull:[2.6,1.45],sheep:[1.4,0.95],goat:[1.3,0.85],pig:[1.5,0.9],hen:[0.8,0.7],rooster:[1.0,0.9],hiker:[0.95,0.95],hikerdog:[2.1,0.9],roe:[1.6,0.8],stag:[2.3,1.0],chamois:[1.5,0.75],ibex:[1.9,0.9],hunter:[0.95,0.95],hay:[2,1.5],tractor:[2.2,3.2],trailer:[2.2,6.2],log:[2.8,0.9],stone:[1.4,1.3],rock:[1.6,1.5],apple:[0.75,0.75],milk:[2.4,9.8]};
let jumpBuf = 0, logWob = 0, lastPowerAt = -999, lastTokenAt = -9999, tokenN = 0;
const NOT_OBST = new Set(['perch','capercaillie','bear','lynx','cowsign','gamesign','landmark','apple','edel','power','token','deck','ramp','egg','marmot','roller','pump','root','berm','drop']);
function activeKinds(){   // which kinds of obstacle are currently on the stretch ahead (at most 5 at a time keeps a run readable)
  if(sameCourse()) return new Set(courseLog.filter(o=>o.at>curAt-100).map(o=>o.kind));
  const a = new Set(); for(const t of things){ const z = t.g.position.z; if(z>-140 && z<10 && !t.amb && !NOT_OBST.has(t.kind)) a.add(t.kind); } return a;
}
const PROG = 2.5;
const DESC = 2000, DESC_S = DESC/0.6, ALT_TOP = 2600, ALT_BOT = 700, SNOW_LINE = 1900;   // finite descent: metres, as a track position, altitude from/to
const HUT_D = [500,1000,1500];
let hutTaken = [false,false,false];
let runStarted = false, resuming = false;   // runStarted: the countdown has ended once; resuming: the short countdown after a pause
const descending = () => !net.race && !trailLevel;
const treesUp = () => !descending() || (dist+60)/DESC>0.2;   // treeline at about 1900 m, i.e. 400 m into the descent
const floraOn = n => { if(!descending()) return n===1; const d = dist/DESC, B = [0,0.22,0.55,0.8,1], e = 0.01; return d>=B[n]-e && d<=B[n+1]+e; };
const altDecor = m => { if(!m.alt) return; m.o.visible = m.alt[0]==='f' ? floraOn(+m.alt[1]) : m.alt==='trees' ? treesUp() : !treesUp(); };
let tier = Math.min(9,+readStore('almradl-tier')||0);   // every arrival in the valley makes the next descent harder (faster, more obstacles)
const tierK = () => descending() ? (daily ? 2 : tier) : 0;   // the daily ride is the same for everyone: always stage 3
let helpNext = false, helpRide = false;   // breakdown help chosen on the card after a fall: for the next ride / in this ride
const rescueOn = () => descending() && !daily && (tierK()<=2 || helpRide);   // breakdown help: everybody reaches the valley on stages 1-3, above that by choice
const secAt = d => { const f = d/DESC; return f<0.22 ? 1 : f<0.55 ? 3 : f<0.8 ? 0 : 2; };   // gravel, meadow path, dirt, asphalt
// Each run draws its own cast: which animals, vehicles, people and obstacles appear at all, and when they join in
const FULLW = new Set(['ditch','gate','brook','tree','narrow']);
function powBlocked(lx,z,self){   // true if something solid is, or could be, in the way of a power-up at this spot
  for(const o of things){
    if(o===self || !o.g || o.kind==='apple' || o.kind==='edel' || o.kind==='power' || o.kind==='token' || o.kind==='deck' || o.amb) continue;
    const q = o.g.position, k = KINDS[o.kind]; if(!k) continue;
    if(FULLW.has(o.kind)){ if(z<=q.z+3 && z>=q.z-(o.len||k.d*2)-1) return true; continue; }
    const mover = o.vx || o.vz;
    if(Math.abs(q.z-z)<k.d+(mover?9:2.5) && Math.abs(q.x-lx)<k.w+(mover?3:1.2)) return true;
  }
  return false;
}
const FEATS = {seesaw:70,flock:80,sheep:90,tree:90,gate:110,stone:110,hiker:130,game:120,hunter:130,brook:140,ditch:150,bull:300,stag:300,logbridge:200,hikerdog:240,tractor:400,narrow:400,trailer:600,can:100,crate:130,milk:260};
const MOVERS = ['flock','sheep','hiker','game','hunter','bull','stag','hikerdog','tractor','trailer','milk'];
let enabled = {}, unlockAt = {}, curDist = 0, lastKinds = new Set();
// Race and daily ride: everybody gets the same course. So nothing that differs between players or phones may decide what is
// spawned: no progress (wins, tricks), no current speed or time, no positions of moving things. test/strecke.html checks this.
const sameCourse = () => net.race || daily;
const DAILY_WINS = 2;   // the daily ride is always stage 3, with the world of a player who has reached the valley twice
let curAt = 0, courseLog = [];   // track position of the row being built; obstacles spawned so far (kind, position, lane)
const coursePace = at => net.race ? Math.min(26,12+at*0.01) : daily ? Math.min(37,Math.sqrt(196+0.3*at)) : pace();   // expected speed at a track position
const on = f => enabled[f] && curDist>unlockAt[f] && gate(f);
function newCast(seed){
  const r = seeded(seed+4); enabled = {}; unlockAt = {};
  for(const f in FEATS){ enabled[f] = r()<0.8; unlockAt[f] = FEATS[f]*(0.8+r()*0.4); }
  const order = MOVERS.slice();   // only some of the moving things show up in a run
  for(let i=order.length-1;i>0;i--){ const j = Math.floor(r()*(i+1)); [order[i],order[j]] = [order[j],order[i]]; }
  const keep = new Set(order.slice(0,3+Math.floor(r()*3)));
  for(const f of MOVERS) if(!keep.has(f)) enabled[f] = false;
  lastKinds = new Set();
}
let fogLevel = 0, fogTarget = 0, nextFog = 120, fogUntil = 0, fogRnd = Math.random;   // fog comes by distance (metres) from a seeded generator

// ---------- Power-ups und Tagesaufgaben ----------
function magnetPull(t,p,dt){   // the magnet pulls apples, marks and edelweiss in from the side, from above and from below
  if(magnetT>0 && p.z>-10 && p.z<1.5 && Math.abs(p.x-x)<5 && Math.abs(p.y-(y+0.9))<3.6){ const k = Math.min(1,dt*7); p.x += (x-p.x)*k; p.y += (y+0.9-p.y)*k; t.mag = true; }
}
let pumpK = 0, pumpHints = 0;   // pump track: speed bonus after good jumps (decays), how often the hint was shown
let bermK = 0, bermSide = 1, bermLean = 0, slowT = 0, boostT = 0, boostK = 0, magnetT = 0, shoesT = 0, shield = 0, shieldHits = 0, shieldFlash = 0, lastGround = -9;
const canJump = () => y<=floorY+0.001 || (vy<=0 && time-lastGround<0.14 && y<floorY+1.2);   // coyote time: a jump still works a moment after leaving a ramp or edge
const jv = () => shoesT>0 ? 11 : 8.5;   // jump speed (higher with the spring shoes)
const shieldMesh = new THREE.Mesh(ballG,new THREE.MeshBasicMaterial({color:0x6fc3ff,transparent:true,opacity:0.26,depthWrite:false}));
shieldMesh.scale.set(1.8,2.2,3.0); shieldMesh.position.set(0,1.0,0); shieldMesh.visible = false; bike.add(shieldMesh);
function powerTick(dt){
  slowT = Math.max(0,slowT-dt); boostT = Math.max(0,boostT-dt); boostK += ((boostT>0 ? 1 : 0)-boostK)*Math.min(1,dt*(boostT>0 ? 3 : 2));
  magnetT = Math.max(0,magnetT-dt); { const sh0 = shoesT; shoesT = Math.max(0,shoesT-dt); if(sh0>0 && shoesT===0 && y>0.05) shoesT = 0.05; } shield = Math.max(0,shield-dt);
  shieldMesh.visible = shield>0 && (shield>3 || Math.floor(shield*6)%2===0);
  shieldFlash = Math.max(0,shieldFlash-dt);
  if(shieldMesh.visible){ const k = 1+Math.sin(time*5)*0.04+shieldFlash*0.5; shieldMesh.scale.set(1.8*k,2.2*k,3.0*k); shieldMesh.material.opacity = 0.12+0.07*shieldHits+shieldFlash*1.2; }
}
const POWERS = [null,['Magnet','🧲'],['Sprungschuhe','🦘'],['Schutzschild','🛡'],['Rückenwind','💨']];
function takePower(v){
  if(v===1) magnetT = 12; else if(v===2) shoesT = 10; else if(v===4){ boostT = 5; SFX.boost(); } else { shield = 15; shieldHits = 2; }   // the shield takes up to 2 hits
  pop(POWERS[v][1]+' '+POWERS[v][0],1100); if(v!==4) SFX.trick(); mp('power',1);
}
const MPOOL = [
  {id:'apples',t:'Sammle {n} Äpfel',g:[30,50,70],k:'sum'},
  {id:'dist',t:'Fahre {n}&nbsp;m in einer Runde',g:[300,500,800],k:'max'},
  {id:'log',t:'Balanciere {n}-mal über Baumstämme',g:[1,1,2],k:'sum'},
  {id:'power',t:'Sammle {n} Power-ups',g:[2,3,3],k:'sum'},
  {id:'seesaw',t:'Fahre {n}-mal über die Wippe',g:[2,3,3],k:'sum'},
  {id:'trick',t:'Tricks in der Luft: {n}',g:[1,2,3],k:'sum'},
];
const dayOf = d => d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
const dayBefore = k => dayOf(new Date(Math.floor(k/10000),Math.floor(k/100)%100-1,k%100-1));
let dayKey = dayOf(new Date());
const pickMissions = () => { const r = seeded(dayKey), pool = MPOOL.slice(), out = [];
  while(out.length<3){ const m = pool.splice(Math.floor(r()*pool.length),1)[0]; out.push({...m,goal:m.g[Math.floor(r()*3)]}); } return out; };
let MTODAY = pickMissions();
let mstate = {d:dayKey,p:{},done:{}};
{ const m = readJSON('almradl-m',null); if(m && m.d===dayKey) mstate = m; }
function newDay(){   // the app often stays open over midnight: before a ride and when it comes back to the front, switch to today's course and tasks
  const k = dayOf(new Date()); if(k===dayKey) return;
  dayKey = k; MTODAY = pickMissions(); mstate = {d:k,p:{},done:{}}; saveM(); renderMissions(); $('rank').textContent = rankLine();
}
document.addEventListener('visibilitychange',()=>{ if(!document.hidden && !['run','count','pause'].includes(state)) newDay(); });
function saveM(){ writeStore('almradl-m',JSON.stringify(mstate)); }
function renderMissions(){
  $('missions').innerHTML = `<details><summary><b>Aufgaben heute</b> <span class="mn">${MTODAY.filter(m=>mstate.done[m.id]).length}/${MTODAY.length} · je +100 Punkte</span></summary>`+MTODAY.map(m=>`<div class="mr"><span class="mc">${mstate.done[m.id]?'✅':'▫️'}</span><span class="mt">${m.t.replace('{n}',m.goal)}${mstate.done[m.id]?'':` <span class="mn">(${Math.min(m.goal,Math.floor(mstate.p[m.id]||0))}/${m.goal})</span>`}</span></div>`).join('')+'</details>';
}
function mp(id,v){
  if(net.race || mstate.done[id]) return;
  const m = MTODAY.find(q=>q.id===id); if(!m) return;
  const old = mstate.p[id]||0; mstate.p[id] = m.k==='sum' ? old+v : Math.max(old,v);
  if(mstate.p[id]>=m.goal){
    mstate.done[id] = 1; saved = storedPts()+100; writeStore('almradl-pts',saved);
    setTimeout(()=>{ pop('✅ Aufgabe geschafft +100',1600); SFX.trick(); },700); saveM(); renderMissions();
  } else if(m.k==='sum') saveM();
}
renderMissions();
let rainLevel = 0, rainTarget = 0, nextRain = 100, rainUntil = 0, rainRnd = Math.random, rainDrawn = false, snowNow = false;   // snowNow: the precipitation falls as snow above SNOW_LINE
const rainCv = document.getElementById('rain'), rainCx = rainCv.getContext('2d'), DROPS = Array.from({length:80},()=>({x:Math.random(),y:Math.random(),v:0.9+Math.random()*0.6,l:0.5+Math.random()*0.6})), FLAKES = Array.from({length:190},()=>({x:Math.random(),y:Math.random(),v:0.5+Math.random()*0.7,s:0.5+Math.random()*1.0,p:Math.random()*6.3}));
function rain(dt){   // rain like the fog comes by distance from a seeded generator (look only, no effect on the track)
  snowNow = descending() && !net.race && altNow(dist)>SNOW_LINE;
  if(rainTarget===0 && dist>nextRain){ rainTarget = 1; rainUntil = dist+80+rainRnd()*80; }
  else if(rainTarget===1 && dist>rainUntil){ if(fogTarget===0 && state==='run') sunRay(); rainTarget = 0; nextRain = dist+(snowNow ? 90+rainRnd()*150 : 180+rainRnd()*220); }
  rainLevel += (rainTarget-rainLevel)*Math.min(1,dt*0.5);
  if(rainLevel<0.01){ if(rainDrawn){ rainCx.clearRect(0,0,rainCv.width,rainCv.height); rainDrawn = false; } return; }
  if(rainCv.width!==innerWidth) rainCv.width = innerWidth; if(rainCv.height!==innerHeight) rainCv.height = innerHeight; rainCx.clearRect(0,0,rainCv.width,rainCv.height); const w = rainCv.width, h = rainCv.height; rainDrawn = true;
  if(snowNow){   // snowfall: bright haze, big slow flakes that sway and drift against the ride
    rainCx.fillStyle = 'rgba(214,228,242,'+(0.12*rainLevel).toFixed(3)+')'; rainCx.fillRect(0,0,w,h);
    rainCx.fillStyle = 'rgba(255,255,255,'+(0.9*rainLevel).toFixed(3)+')'; rainCx.beginPath(); const nf = Math.round(FLAKES.length*rainLevel), sp = Math.min(1.5,speed*0.03);
    for(let i=0;i<nf;i++){ const f = FLAKES[i]; f.y += dt*f.v*(0.16+0.1*sp); f.p += dt*(0.8+f.v); f.x += Math.sin(f.p)*dt*0.025-dt*0.01; if(f.y>1.03){ f.y -= 1.06; f.x = Math.random(); } if(f.x<0) f.x += 1; if(f.x>1) f.x -= 1;
      const x = f.x*w, y = f.y*h, r = (1.1+f.s*1.9)*Math.max(1,w/420); rainCx.moveTo(x+r,y); rainCx.arc(x,y,r,0,6.2832); }
    rainCx.fill(); return;
  }
  rainCx.fillStyle = 'rgba(38,52,68,'+(0.2*rainLevel).toFixed(3)+')'; rainCx.fillRect(0,0,w,h);
  rainCx.strokeStyle = 'rgba(225,235,245,'+(0.3*rainLevel).toFixed(3)+')'; rainCx.lineWidth = Math.max(1,w/600); rainCx.beginPath();
  const n = Math.round(DROPS.length*rainLevel), len = h*0.06;
  for(let i=0;i<n;i++){ const d = DROPS[i]; d.y += dt*d.v*1.6; d.x -= dt*d.v*0.12; if(d.y>1){ d.y -= 1.1; d.x = Math.random(); } if(d.x<0) d.x += 1;
    const x = d.x*w, y = d.y*h; rainCx.moveTo(x,y); rainCx.lineTo(x-len*0.12*d.l,y+len*d.l); }
  rainCx.stroke();
}
function weather(dt){
  rain(dt); powerTick(dt); mp('dist',dist-startAt);
  if(fogTarget===0 && dist>nextFog){ fogTarget = 1; fogUntil = dist+70+fogRnd()*70; }
  else if(fogTarget===1 && dist>fogUntil){ if(rainTarget===0 && state==='run') sunRay(); fogTarget = 0; nextFog = dist+150+fogRnd()*200; }
  fogLevel += (fogTarget-fogLevel)*Math.min(1,dt*0.4);
  const f = scene.fog; f.near = Math.max(16,55-44*fogLevel-14*rainLevel); f.far = Math.max(52,105-58*fogLevel-24*rainLevel);
  altitudeLook(dt); cargoTick(dt);
}
// The background follows the altitude: cold and bare on top, usual green in the middle, warm and lush in the valley
let altS = 0.5;
const ALT_MEADOW = [[0.82,0.88,0.92],[1,1,1],[1,1,0.9]], ALT_FOG = [[0.79,0.85,0.92],[0.66,0.78,0.81],[0.72,0.81,0.70]];
function altMix(tab,f){ const k = Math.min(1.999,f*2), i = Math.floor(k), t = k-i, a = tab[i], b = tab[i+1]; return a.map((v,j)=>v+(b[j]-v)*t); }
const hex = c => (Math.round(c[0]*255)<<16)|(Math.round(c[1]*255)<<8)|Math.round(c[2]*255);
function altitudeLook(dt){
  const fz = !descending() ? -1 : [0,1,2,3].filter(n=>floraOn(n)).join('');
  if(fz!==altDecor.key){ altDecor.key = fz; for(const m of movers) altDecor(m); }
  const target = descending() ? Math.min(1,dist/DESC) : 0.5;
  altS += (target-altS)*Math.min(1,dt*(state==='menu' ? 8 : 1.2));
  meadowMat.color.set(hex(altMix(ALT_MEADOW,altS)));
  const fc = hex(altMix(ALT_FOG,altS));
  if(typeof scene.fog.color==='number') scene.fog.color = fc; else scene.fog.color.set(fc);
  range.position.y = descending() ? -9*(1-altS) : 0;   // from the top the peaks lie lower, further down they tower over you
}
let coats = 0, hikers = 0, hens = 0, hays = 0;   // counters give every hiker / hen a deterministic look
function coat(n){   // deterministic: both phones get the same herd; cows 40% spotted, 30% Tyrolean Grey, 15% brown, 15% Pinzgauer
  coats++; const r = (Math.imul(coats,2654435761)>>>8)%100;
  return n===2 ? (r<50 ? 0 : 1) : r<40 ? 0 : r<70 ? 1 : r<85 ? 2 : 3;
}
function add(kind,px,pz,py,variant){
  const g = new THREE.Group();
  const v = kind==='cow' ? coat(4) : kind==='bull' ? coat(2) : kind==='hiker' ? 1+((Math.imul(++hikers,2654435761)>>>8)%8) : kind==='hen' ? 1+((++hens)%3) : kind==='hay' ? ((++hays)%3===0 ? 1 : 0) : kind==='rock' ? [0,1,2,3,5,2][(KINDS.rock.n = (KINDS.rock.n||0)+1)%6]+(descending() && [0,2].includes(secAt((s+60)*0.6)) ? 6 : 0) : kind==='stone' ? ((KINDS.stone.n = (KINDS.stone.n||0)+1)%3) : kind==='tree' ? [0,5,2,7,1,4,3,6][(KINDS.tree.n = (KINDS.tree.n||0)+1)%8] : kind==='goat' ? Math.floor(Math.random()*4) : kind==='sheep' ? (()=>{ const r = Math.random(); return r<0.4 ? 0 : r<0.55 ? 1 : r<0.78 ? 2 : 3; })() : (variant||0), key = v ? kind+'#'+v : kind;
  const figure = (models[key] ||= model(kind,v)).clone(); g.add(figure);
  if(kind==='tree' && v>=4) figure.rotation.y = Math.PI;   // fell in from the other side
  if(kind==='apple'){ const h = new THREE.Mesh(ballG,haloMat); h.scale.set(0.9,0.9,0.9); h.renderOrder = 2; g.add(h); }   // soft glow, a child of the apple so it can never drift
  if(BLOB[kind]){
    const b = new THREE.Mesh(blobG,blobMat); b.scale.set(BLOB[kind][0],1,BLOB[kind][1]); b.position.y = 0.03-(py||0); b.renderOrder = 1; g.add(b); g.userData.blob = b;
  }
  g.position.set(px,py||0,pz); scene.add(g); const thing = {kind,v:variant,g,figure,limbs:figure.children.filter(c=>'offset' in c.userData),walked:0,phase:Math.random()*6.3,
    wheels:figure.children.filter(c=>c.userData.spin),plank:figure.children.find(c=>c.userData.plank),head:figure.children.find(c=>c.userData.role==='head'),tail:figure.children.find(c=>c.userData.role==='tail')}; things.push(thing); return thing;
}
const lanes3 = [-2.5,0,2.5];
// trail level: narrow path, lots of jumps, no ducking
function spawnTrail(z,at,lanes,free,dist){
  const r = rnd();
  if(at>TRAIL_S-60) return;   // the last 35 m before the finish arch stay free
  if(dist>15 && r<0.22 && at<TRAIL_S-170) return addRamp(z,lanes[free],at);
  if(enabled.game && dist>50 && rnd()<0.08) return addGame(z,dist);
  if(enabled.brook && dist>20 && rnd()<0.07) return addBrook(z,lanes,true);
  if(dist>25 && rnd()<0.07) return addDrop(z);
  if(dist>20 && rnd()<0.09) return addBerm(z);
  let near = 0;
  if(r<0.38) add('root',0,z);
  else if(r<0.52){ add('log',0,z); near = 1; }
  else if(r<0.62 && dist>25){ if(enabled.logbridge && rnd()<0.55){ addLogBridge(z); return; } add('ditch',0,z); near = 1; }
  else if(r<0.82) lanes.forEach((lx,i)=>{ if(i!==free && rnd()<0.85) add('rock',lx,z); });
  else if(r<0.9) add('puddle',rnd()<0.5 ? -0.9 : 0.9,z);
  else if(dist>60) addStone(lanes[Math.floor(rnd()*3)],z);
  if(rnd()<0.6){
    const high = rnd()<0.35;
    for(let i=0,n=4+Math.floor(rnd()*3);i<n;i++) add('apple',near ? 0 : lanes[free],z+4.5-i*1.2,high||near ? 1.9 : 0.9);
  }
}
const COMPOUND = new Set(['ramp','deck','logbridge']);
function spawnRow(z,at){   // the same obstacle never comes twice in direct succession
  const n = things.length, sk = skip; curAt = at;
  spawnRow0(z,at);
  const pu = things.slice(n).filter(t=>t.kind==='puddle');
  if(pu.length>=2 && Math.abs(pu[0].g.position.x-pu[1].g.position.x)<3){   // two puddles side by side become one
    const a = pu[0].g.position, b = pu[1].g.position, mx = (a.x+b.x)/2, mz = (a.z+b.z)/2;
    for(const t of pu.slice(0,2)){ scene.remove(t.g); things.splice(things.indexOf(t),1); }
    add('bigpuddle',mx,mz);
  }
  const added = things.slice(n), kinds = new Set(added.filter(t=>t.kind!=='apple'&&t.kind!=='deck'&&!t.amb).map(t=>t.kind));
  if([...kinds].some(k=>lastKinds.has(k)) && !added.some(t=>COMPOUND.has(t.kind))){
    for(const t of added) scene.remove(t.g);
    things.length = n; skip = sk; lastKinds = new Set(); return;
  }
  lastKinds = kinds;
  for(const t of added) if(!t.amb && !NOT_OBST.has(t.kind)) courseLog.push({kind:t.kind,at,x:t.g.position.x});
  while(courseLog.length && courseLog[0].at<at-300) courseLog.shift();
  if(at*0.6/PROG>35 && at-lastPowerAt>Math.max(220,20*coursePace(at)) && rnd()<(at-lastPowerAt>Math.max(800,70*coursePace(at)) ? 0.3 : 0.04)){   // power-up in a free lane, at least about 20 s after the previous one (distance scales with speed)
    const ls = trailLevel ? [-0.9,0,0.9] : lanes3, free = ls.filter(lx=>!powBlocked(lx,z,null));
    const v = 1+Math.floor(rnd()*4), pr = rnd(); if(sameCourse()) lastPowerAt = at; if(free.length){ const th = add('power',free[Math.floor(pr*free.length)],z,1.0,v); th.v = v; lastPowerAt = at; }
  }
  if(!net.race){   // animal token: a few per run, only for animals that were seen but are not unlocked yet (3 tokens unlock an animal)
    const tr = rnd(), tp = rnd(), seen = BOOK.filter(b=>b.id.startsWith('f_') ? bookSeen.has(b.id) && (bookStars()[b.id]||0)<3 : plantSeen.has(b.id) && !bookSeen.has(b.id) && (bookStars()[b.id]||0)<3 && ZONEFLORA_ALL.some((l,n)=>l.includes(b.id) && floraOn(n)));
    if(seen.length && tokenN<4 && (!wishOpen() || tokenN-wishN<2 || (wishN<2 && seen.some(b=>b.id===wish))) && at-lastTokenAt>(tokenN ? 260 : 120) && at*0.6/PROG>12 && tr<(tokenN ? 0.08 : 0.3)){
      const fl = (trailLevel ? [-0.9,0,0.9] : lanes3).filter(lx=>!powBlocked(lx,z-3,null));
      if(fl.length){ const wb = wishN<2 && seen.find(b=>b.id===wish), an = wb || seen[Math.floor(tp*seen.length)]; if(wb) wishN++; const st = bookStars()[an.id]||0, th = add('token',fl[Math.floor(tp*7.13*fl.length)%fl.length],z-3,1.0,Math.min(3,st+1)+4*BOOK.indexOf(an)); th.animal = an.id; lastTokenAt = at; tokenN++; }
    }
  }
  if(at*0.6/PROG>20 && rnd()<0.04){   // edelweiss: a bonus flower floating in a free lane
    const fl = (trailLevel ? [-0.9,0,0.9] : lanes3).filter(lx=>!powBlocked(lx,z-1.5,null)), er = rnd();
    if(fl.length) add('edel',fl[Math.floor(er*fl.length)],z-1.5,1.0);
  }
}
// Typical altitude zones (m above sea level) of the animals: in the descent (2600 -> 700 m) each species only shows up inside its own band
const ZONE = {ibex:[1600,3000],chamois:[1100,2500],marmot:[1500,2700],stag:[800,2000],roe:[600,1700],bear:[700,1900],lynx:[700,1700],capercaillie:[1000,1800],goat:[700,2300],sheep:[900,2600],cow:[700,2500],bull:[800,2500]};
let curRide = 0;
function altNow(d){ return ALT_TOP-(ALT_TOP-ALT_BOT)*Math.min(1,d/DESC); }
function zoneOk(kind,d=curRide){ if(!descending()) return true; const z = ZONE[kind]; if(!z) return true; const a = altNow(d); return a>=z[0] && a<=z[1]; }
function addAmbient(z){   // very rarely an animal stands in the meadow beside the path
  const side = rnd()<0.5 ? -1 : 1, k = rnd(), kind = (()=>{ const P = [['cow',0.35],['sheep',0.2],['goat',0.15],['roe',0.14],['chamois',0.05],['ibex',0.05],['stag',0.06]].filter(a=>gate(a[0]) && zoneOk(a[0])), T = P.reduce((q,a)=>q+a[1],0); if(!P.length) return 'cow'; let c = 0; for(const a of P){ c += a[1]/T; if(k<c) return a[0]; } return P[P.length-1][0]; })();
  const th = add(kind,side*(6.5+rnd()*3.5),z+(rnd()-0.5)*3); th.amb = true; th.g.rotation.y = rnd()*6.28;
}
function addPerch(z,d){   // chamois, ibex or capercaillie rest on a boulder beside the path (decoration only, not in races so the shared course stays identical)
  const sd = Math.random()<0.5 ? -1 : 1, x = sd*(6.4+Math.random()*2.2), r = Math.random(), pool = ['chamois','ibex','capercaillie','bear','lynx'].filter(k=>zoneOk(k,d)), kind = pool.length ? pool[Math.floor(r*pool.length)] : null;
  if(!kind) return;
  const p = add('perch',x,z); p.amb = true; p.g.rotation.y = Math.random()*3;
  const a = add(kind,x,z,0.72); a.amb = true; a.g.rotation.y = (sd<0 ? 0 : Math.PI)+(Math.random()-0.5)*0.9;
}
function spawnRow0(z,at){
  curRide = at*0.6;
  const dist = at*0.6/PROG+tierK()*100*(descending() ? Math.min(1,at*0.6/750) : 1); curDist = dist;
  if(at*0.6<40) return;   // the first 40 m stay free: time to read the hint
  if(descending() && HUT_D.some(d=>Math.abs(at*0.6-d)<9)) return;   // keep the road in front of a hut free   // difficulty by stretched distance: new things arrive about 2.5x later than the real metres
  const lanes = trailLevel ? [-0.9,0,0.9] : lanes3, hard = Math.min(dist/1200,1)*(helpOn ? 0.6 : 1);
  let free = Math.floor(rnd()*3);
  { const slow = i => sameCourse() ? courseLog.some(o=>(o.kind==='tractor'||o.kind==='trailer'||o.kind==='milk') && o.at>at-90 && Math.abs(o.x-lanes[i])<1.3) : things.some(t=>t.vz<0 && (t.kind==='tractor'||t.kind==='trailer'||t.kind==='milk') && t.g.position.z>z && t.g.position.z<z+60 && Math.abs(t.g.position.x-lanes[i])<1.3);   // a slow vehicle ahead of this row would trap the bike in its lane
    if(slow(free)) for(const k of [1,2]){ const f2 = (free+k)%3; if(!slow(f2)){ free = f2; break; } } }
  const act = activeKinds(), roomFor = k => act.size<5 || act.has(k), onx = (f,k) => on(f) && roomFor(k);
  if(at<deckEnd && deckLane===99) return;   // pump track: nothing else on the waves
  if(at<deckEnd){   // neben dem Steg liegt unten nur Unbewegliches, darunter bleibt frei
    for(const lx of lanes) if(lx!==deckLane && lx!==lanes[free] && rnd()<0.5) add((trailLevel ? ['rock','log','puddle','root'] : ['cow','sheep',gate('goat') ? 'goat' : 'cow','hay','log','puddle'])[Math.floor(rnd()*(trailLevel?4:6))],lx,z);
    return;
  }
  if(descending() && !net.race && nextCarpet<PK_CARPETS.length && at*0.6>=PK_CARPETS[nextCarpet]){ nextCarpet++; return addRootCarpet(z,free); }
  if(skip>0){ skip--; return; }   // freier Platz zum Landen
  if(!trailLevel && dist>8 && rnd()<0.03) addAmbient(z);
  if(!trailLevel && !net.race && dist>8 && Math.random()<0.022) addPerch(z,descending() ? at*0.6 : 0);
  if(!trailLevel && dist>5 && rnd()<0.035 && gate('marmot') && zoneOk('marmot')){ const sd = rnd()<0.5 ? -1 : 1, th = add('marmot',sd*(5.3+rnd()*1.4),z); th.amb = true; th.g.rotation.y = -sd*0.5; }
  if(descending() ? HUT_D.some(d=>at*0.6>d && at*0.6<d+50) : at>400 && at%650>=540){   // rest phase: roughly 10 s of calm after every 45 s or so, only some apples
    if(rnd()<0.3) for(let k=0,n=4+Math.floor(rnd()*3);k<n;k++) add('apple',lanes[free],z+4.5-k*1.2,0.9);
    return;
  }
  if(descending()){   // trail elements by altitude: rock garden up high, rollers on the meadow and in the forest, a root carpet in the forest
    const sec = secAt(at*0.6), q = rnd();
    if(sec===3 && q<0.06) return addRollers(z,lanes[free],0);
    if(sec===0 && q<0.05) return addRollers(z,lanes[free],1);
    // root carpets now come at fixed distances (PK_CARPETS)
    if(sec===1 && q<0.07) return addRockGarden(z,free);
  }
  if(trailLevel) return spawnTrail(z,at,lanes,free,dist);
  if(dist>30 && rnd()<(!sameCourse() && unlocked('frei') ? 0.12 : 0.18)) return addRamp(z,lanes[free],at);
  if(!trailLevel && dist>40 && rnd()<0.045 && gate('marmot') && zoneOk('marmot') && (!descending() || [1,3].includes(secAt(at*0.6)))){ const th = add('marmot',lanes[Math.floor(rnd()*3)],z); th.road = true; if(rnd()<0.4) rnd(); return; }   // marmots only peek out of their hole, they no longer run over the meadow
   // a marmot peeks out of its burrow in the middle of the path: dodge or jump
  if(onx('stone','stone') && rnd()<0.08) return addStone(lanes[Math.floor(rnd()*3)],z);   // allein in seiner Reihe
  let low = false; const last = descending() && at*0.6>DESC-40;   // the last 40 m stay free of obstacles across the whole road
  if(!last && onx('ditch','ditch') && rnd()<0.14) add('ditch',0,z);
  else if(!last && onx('tree','tree') && rnd()<0.14){ add('tree',0,z); low = true; }
  else if(descending() && secAt(at*0.6)===2 && onx('tractor','tractor') && rnd()<0.08) addTractor(z,lanes[(free+1+Math.floor(rnd()*2))%3],dist);   // village road: tractor
  else if(dist>40 && rnd()<0.18) addWalker(z,dist);
  else if(onx('flock','hen') && rnd()<0.1) addFlock(z,lanes[(free+1+Math.floor(rnd()*2))%3],dist);   // Hühner mit Hahn
  else if(onx('seesaw','seesaw') && rnd()<0.09) addSeesaw(z,lanes[Math.floor(rnd()*3)]);
  else if(onx('game','hunter') && rnd()<0.07) addGame(z,dist);
  else if(!last && onx('gate','gate') && rnd()<0.07){ add('gate',0,z); [0.9,1.4,0.9].forEach((h,i)=>add('apple',0,z+2.6-i*2.6,h)); }   // cattle grid to jump over
  else if(onx('logbridge','logbridge') && rnd()<0.07) addLogBridge(z);
  else if(onx('brook','brook') && rnd()<0.07) addBrook(z,lanes,false,at);   // a stream with a log across
  else if(onx('tractor','tractor') && rnd()<0.1) addTractor(z,lanes[(free+1+Math.floor(rnd()*2))%3],dist);   // fährt langsam vor einem her, man überholt
  else if(onx('milk','milk') && rnd()<0.07) addMilk(z,lanes[(free+1+Math.floor(rnd()*2))%3]);   // milk tanker: ride past it or hop onto the catwalk
  else lanes.forEach((lx,i)=>{
    if(i===free || rnd()>0.35+0.5*hard) return;   // eine Spur bleibt immer frei
    const k = rnd(), pool = ['cow','hay','log','puddle'];   // Neues kommt erst nach und nach dazu
    if(on('can')) pool.push('can'); if(on('crate')) pool.push('crate'); if(on('sheep')){ pool.push('sheep'); if(gate('goat')) pool.push('goat'); } if(on('hiker')) pool.push('hiker'); if(on('hikerdog')) pool.push('hikerdog');
    let pp = act.size<5 ? pool : (pool.filter(n=>act.has(n)).length ? pool.filter(n=>act.has(n)) : pool);
    if(descending()){   // the obstacles follow the altitude
      const sec = secAt(at*0.6);
      pp = sec===1 ? ['rock','rock','log','puddle','sheep',gate('goat') ? 'goat' : 'sheep'] : sec===0 ? ['log','log','puddle','hay','cow'] : sec===2 ? ['can','crate','hay','log','cow'] : pp;
    }
    const name = k<0.05 && on('bull') && roomFor('bull') ? 'bull' : pp[Math.floor(k*pp.length)%pp.length];   // ab und zu ein Bulle
    const th = add(name,lx,z);
    if((name==='cow'||name==='bull'||name==='sheep'||name==='goat') && dist>100 && rnd()<0.4){   // läuft dem Radl entgegen oder von ihm weg
      th.vz = (rnd()<0.5 ? -1 : 1)*(1.3+rnd()*1.2); th.g.rotation.y = th.vz>0 ? -Math.PI/2 : Math.PI/2;
    }
  });
  if(rnd()<0.6){
    const high = rnd()<0.3 && !low;
    for(let i=0,n=4+Math.floor(rnd()*3);i<n;i++) add('apple',lanes[free],z+4.5-i*1.2,high?1.9:0.9);
  }
}
function addBrook(z,lanes,trail,at=0){
  const i = trail ? 3 : Math.floor(rnd()*3), th = add('brook',0,z,0,i+1);
  if(!trail && descending()){   // the brook widens on the way down: trickle, ford, brook, stream
    const sec = secAt(at*0.6); th.bl = sec===1 ? 2.4 : sec===3 ? 3.6 : sec===0 ? 4.4 : 5.2; th.g.scale.z = th.bl/BR_L;
  }
  if(!trail) for(let k=0,n=4+Math.floor(rnd()*3);k<n;k++) add('apple',lanes[i],z+4.5-k*1.2,0.9);
}
function addStone(lx,z){   // lies at the edge of the path and rolls across it when the rider gets close; side comes from the lane (same on both phones)
  const side = lx>0 ? -1 : lx<0 ? 1 : (Math.floor(curAt)%2 ? 1 : -1);
  const th = add('stone',side*5.3,z,0.58); th.rd = -side; th.tx = lx; th.x0 = side*5.3; return th;
}
function addBerm(z){   // trail only: a banked turn on one side (outside of the current bend, roughly); apples on the bank reward riding the wall
  const side = Math.abs(goalCurve)>0.15 ? -Math.sign(goalCurve) : rnd()<0.5 ? -1 : 1, th = add('berm',0,z,0,side>0 ? 1 : 0);
  for(let k=0;k<5;k++){ const zz = z-BM_L/2+1+k*1.25, e = bmEnv(zz-z); add('apple',side*(BM_X0+BM_W*0.55),zz,BM_H*e*0.55+0.9); }
  skip = 1;
}
function addDrop(z){   // trail only: ramp up, ledge, fall; apples float over the edge
  add('drop',0,z);
  for(let k=0;k<4;k++) add('apple',0,z+DR_L/2-0.5+k*1.3,DR_H+1.1-k*0.15);
  skip = 1;
}
function addPumpTrack(z,at,v){   // trail only: six waves in a row (apples on the crests, alternating sides), a banked turn at the end
  const n = 6;
  for(let k=0;k<n;k++){
    const th = add('pump',0,z-PL/2-k*PL); th.pk = {hit:0,n}; th.last = k===n-1; th.first = k===0;
    add('apple',k%2 ? 0.7 : -0.7,z-PL/2-k*PL,PH+0.9);
  }
  addBerm(z-n*PL-BM_L/2-1);
  deckLane = 99; deckEnd = at+(0.84+v*0.86+6)+n*PL+BM_L+14; skip = 0;
}
function addRollers(z,lx,v){   // four humps in a row with apples on the crests
  for(let k=0;k<4;k++){ add('roller',0,z-k*4.2,0,v); add('apple',lx,z-k*4.2,RH+0.9); }
  skip = 1;
}
function addRootCarpet(z,fl){   // roots on two of the three lanes with apples on them; the third lane stays smooth. Hurts no heart, only shakes the parcels
  const id = ++carpetId; if(fl===undefined) fl = Math.floor(rnd()*3);
  lanes3.forEach((lx,i)=>{ if(i===fl) return;
    let zz = z-rnd()*2.4; const n = 2+Math.floor(rnd()*3);   // 2 to 4 roots per lane, each lane starts a bit differently
    for(let k=0;k<n;k++){ const th = add('root',lx+(rnd()-0.5)*0.4,zz,undefined,Math.floor(rnd()*4)); th.carpet = id;
      th.g.rotation.y = (rnd()-0.5)*0.5; th.g.scale.x = 0.85+rnd()*0.35; if(k===0 && i===(fl+1)%3) pkCarpets.push({t:th,warned:false}); add('apple',lx,zz+0.9,0.9); zz -= 1.2+rnd()*1.7; } });
  skip = 1;
}
function addRockGarden(z,free){   // rocks in two of three lanes, the open lane drifts by at most one lane per row
  let f = free;
  for(let k=0;k<3;k++){
    for(let i=0;i<3;i++) if(i!==f) add('rock',lanes3[i],z-k*3.6);
    f = Math.max(0,Math.min(2,f+Math.floor(rnd()*3)-1));
  }
  skip = 1;
}
function addLogBridge(z){
  const th = add('logbridge',0,z,0,0); th.len = LOGLEN; skip = 1;
  for(const d of [2.5,6,9.5]) add('apple',0,z-d,LOGH+0.9);   // apples above the log
}
function addWatcher(z){   // now and then somebody watches a jump from behind the fence (solo rides only: random, so not part of a shared course)
  if(sameCourse() || trailLevel || Math.random()>0.45) return;
  const sd = Math.random()<0.5 ? -1 : 1, kind = gate('hiker') && Math.random()<0.65 ? (gate('hunter') && Math.random()<0.25 ? 'hunter' : 'hiker') : 'cow';
  if(!zoneOk(kind,curAt*0.6)) return;
  const t = add(kind,sd*(5.2+Math.random()*0.4),z-15-speed*0.9); t.amb = true; t.g.rotation.y = Math.atan2(-0.8,-sd*0.6);   // turned towards the rider who is coming; far enough ahead to stay in the picture during the jump
}
function addRamp(z,lx,at){
  addWatcher(z);
  const ramp = add('ramp',lx,z,0,descending() ? [1,2,3,0][[1,3,0,2].indexOf(secAt(at*0.6))] : 0); skip = 2;
  // Äpfel entlang der Flugbahn
  const rampApples = [0.25,0.52,0.8].map(t=>Object.assign(add('apple',lx,z-1-(sameCourse() ? coursePace(at) : speed)*t,1.5+12*t-11*t*t),{ramp,at:t}));
  // Jede zweite Rampe führt auf einen Holzsteg (im Rennen nicht kurz vor dem Ziel)
  if(at*0.6>50 && rnd()<0.5 && !((net.race || descending()) && at>(net.race ? FINISH_S : DESC_S)-140)){
    const v = coursePace(at);
    if(trailLevel) return addPumpTrack(z-0.84-v*0.86-6,at,v);   // in the trail the jump leads to a pump track instead of the plank deck
    const len = Math.ceil((v*0.86+25)/4)*4, start = 9.84;   // Absprung bei 0.84, Steg beginnt 9 danach
    const dk = addDeck(lx,z-start,len,on('narrow') && rnd()<0.4);   // später auch schmale Stege: nur 1 m breit
    for(const a of rampApples) a.deckRef = dk;   // their blob shadow falls on the deck when they fly above it
    for(let d=v*0.86+4; d<len+6; d+=3.5) { const ap = add('apple',lx,z-0.84-d,DECK_H+0.9); ap.high = true; ap.g.userData.blob.position.y = 0.03-0.9; }
    if(on('flock')) for(let e=v*0.86+9; e<len-5; e+=13+rnd()*6){ if(rnd()<0.7){ const h = add(rnd()<0.25 ? 'rooster' : 'hen',lx,z-start-e,DECK_H); h.base = DECK_H; h.amb = true; h.g.scale.setScalar(1.3); { const pm = new THREE.Mesh(ballG,henRingMat); pm.scale.set(1.5,0.03,1.5); pm.position.y = 0.05; pm.renderOrder = 0; h.g.add(pm); } } }   // hens up on the deck: jump them
    deckLane = lx; deckEnd = at+start+len+16; skip = 0;
  } else { const lm = add('landmark',lx,z-0.84-(sameCourse() ? coursePace(at) : speed)*0.86-1.5,0.001); lm.amb = true; }   // landing zone marker on the ground
}
function addDeck(lx,z,len,narrow){
  const key = 'deck'+len+(narrow?'n':''), W = narrow ? 1.1 : 2.4, R = narrow ? 0.6 : 1.15;
  models[key] ||= (()=>{
    const g = new THREE.Group();
    for(let i=0;i<len;i++){
      part(g,boxG,i%2?0xb9854c:0xa4733f,W,0.16,0.94,0,DECK_H-0.08,-i-0.5);
      for(const x of [-R,R]) part(g,boxG,i%6<3?0xc8442f:0xf2e9d8,0.1,0.12,1,x,DECK_H+0.06,-i-0.5);   // Randbalken
    }
    for(let i=0;i<=len;i+=8) for(const x of [-R+0.03,R-0.03]){
      part(g,boxG,0x6b4a2b,0.2,DECK_H,0.2,x,DECK_H/2,-Math.max(0.2,Math.min(len-0.2,i)));
    }
    for(const z2 of [-0.1,-len+0.1]) part(g,boxG,0x6b4a2b,W,0.3,0.2,0,DECK_H-0.3,z2);
    const whole = new THREE.Group(); whole.add(bake(g)); return whole;
  })();
  const g = new THREE.Group(), figure = models[key].clone();
  // eigenes Material: wird durchsichtig, wenn man darunter fährt
  const see = bendable(new THREE.MeshLambertMaterial({vertexColors:true,transparent:true}));
  figure.children[0].material = see; g.add(figure); g.position.set(lx,0,z); scene.add(g);
  const dk = {kind:'deck',g,figure,limbs:[],len,see,narrow,wheels:[]}; things.push(dk); return dk;
}
const PACE = {cow:0.9,sheep:1.2,goat:1.3,pig:1.1,hiker:1.25,hikerdog:1.15,bull:0.8,hen:1,rooster:0.9,roe:3.4,stag:3.0,chamois:3.7,ibex:2.6,hunter:1.2};   // gemächliches Gehtempo
