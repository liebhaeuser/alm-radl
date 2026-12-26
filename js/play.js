'use strict';
// Alm-X-Press · Spielsteuerung: Sprünge, Tricks, Eingabe, Menü, Start
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
// Rampe, bei der ein Wisch jetzt zählt: ab 0,4 s vor der Kante bis 0,1 s danach
function rampAhead(){
  if(floorY>=1 || y>0.95) return null;
  return things.find(t=>{
    if(t.kind!=='ramp' || t.boost || Math.abs(t.g.position.x-x)>=1.1) return false;
    const wait = (0.84-t.g.position.z)/speed;
    return t.used ? t.flew && wait>-0.1 : wait<0.4;
  });
}
let sloppy = false, trickSum = 0, trickAt = -9, landT = 0, wobT = 0;   // landing after a trick
const trickReset = () => { big = true; didFlip = didFree = didSpin = false; comboN = 0; spinT = -1; };   // a new jump in which tricks count
function leap(v = 12){ stopWheelie(true); SFX.jump(); vy = v; duck = 0; trickReset(); }
// Seesaw: a swipe from 0.4 s before the plank tips until the bike has left it turns the ride over into a small trick jump
function seesawAhead(){
  if(floorY>=1 || y>1) return null;
  return things.find(t=>t.kind==='seesaw' && !t.launched && Math.abs(t.g.position.x-x)<0.8 && -t.g.position.z/speed<0.4 && t.g.position.z<SW_L/2+speed*0.08);
}
function seesawLeap(t){ t.launched = t.boost = true; y = Math.max(y,SW_H); leap(11); dustAt(x,y,6,0.6); }
// What a finished trick is worth: double the first time in a ride, and double with somebody watching (both: three times)
const PEOPLE = new Set(['hiker','hikerdog','hunter']), CATTLE = new Set(['cow','bull']);
// Does this one look up the path, towards the rider who is coming? Figures are built facing +x; whoever crosses the path or looks away does not count
const looksHere = t => (t.g.scale.x<0 ? 1 : -1)*Math.sin(t.g.rotation.y)>0.5;
const fanNear = (from,to) => things.find(t=>!t.cheered && (CATTLE.has(t.kind) || PEOPLE.has(t.kind) && looksHere(t)) && t.g.position.z>from && t.g.position.z<to && Math.abs(t.g.position.x-x)<8);
function trickWorth(key,n){
  if(net.race) return [n,''];
  const first = !tricked.has(key), fan = fanNear(-26,6); tricked.add(key);
  if(fan){ fan.cheered = true; if(CATTLE.has(fan.kind)) SFX.moo(fan.kind==='bull'); else { fan.wave = 1.6; fan.waved = true; tone(659,0.1,{type:'triangle',vol:0.05}); tone(880,0.16,{type:'triangle',vol:0.05,delay:0.1}); } }
  return [n*(1+first+!!fan),(fan ? (CATTLE.has(fan.kind) ? ' · Muh!' : ' · Grüß Gott!') : '')+(first ? ' · zum ersten Mal' : '')];
}
function trailCrowd(){   // people at the finish of the trail, waving until the rider is there
  const z = s-TRAIL_S;
  [[-2.9,1.5],[2.9,2.5],[-3.1,6],[3.1,8]].forEach(([px,dz],i)=>{ const t = add(i===3 ? 'hunter' : 'hiker',px,z+dz); t.amb = true; t.wave = 99; t.g.rotation.y = Math.atan2(-0.8,px<0 ? 0.5 : -0.5); });
}
function waveTick(t,dt){   // people who look towards the rider greet as soon as a trick starts; the others just walk on
  if(!t.wave && !t.waved && !net.race && (wheelie || highUp()) && looksHere(t) && t.g.position.z>-45 && t.g.position.z<2) t.wave = 1.6;
  if(!t.wave) return;
  t.waved = true; t.wave = Math.max(0,t.wave-dt);
  const arms = t.limbs.filter(l=>l.position.y>1.2 && !l.userData.pole), poles = t.limbs.filter(l=>l.userData.pole), near = Math.cos(t.g.rotation.y)<0 ? 0 : 1;
  arms.forEach((l,i)=>{   // with poles he waves with the arm on the rider's side, without poles he cheers with both; a little longer so that it can be seen
    const up = t.wave && (!poles.length || i===near);
    l.rotation.z = up ? 2.35+0.4*Math.sin(time*12+i*2) : 0; l.rotation.x = up ? (i ? 0.5 : -0.5) : 0; l.scale.setScalar(up ? 1.75 : 1);
  });
  for(const l of poles) l.rotation.z = 0;
  t.figure.position.y = t.wave && !poles.length ? Math.abs(Math.sin(time*8))*0.14 : 0;   // nobody hops with poles in the ground
}
// Tricks: Wheelie zählt 6 Punkte pro Sekunde (höchstens 60) und wird erst beim sauberen Absetzen gutgeschrieben
function stopWheelie(clean){
  if(!wheelie) return;
  const n = Math.min(60,Math.round(held*6)); wheelie = 0; held = 0;
  if(!n) return;
  if(clean){ const [v,note] = n<12 ? [n,''] : trickWorth('wheelie',n); points += v; pop(`Wheelie +${v}${note}`); SFX.trick(); } else { pop('Punkte weg'); SFX.lost(); }
}
const highUp = () => big && y>floorY+0.01;
function jump(tap){   // tap: a tap only ever jumps, a wheelie needs two swipes
  if(state!=='run') return;
  const ramp = rampAhead();
  if(ramp){ ramp.boost = true; stopWheelie(true); if(ramp.used) leap(); return; }
  const board = seesawAhead();
  if(board){ board.boost = true; stopWheelie(true); if(board.tipT!==undefined) seesawLeap(board); return; }
  if(highUp()){ if(!didFlip && unlocked('salto')){ didFlip = true; flip = 0; flipDir = -1; } return; }   // Vorwärtssalto
  // ein laufendes Wheelie endet mit dem nächsten Wisch; am Boden springt man dabei gleich
  if(wheelie){ stopWheelie(true); lastJump = -9; if(canJump()){ vy = jv(); duck = 0; lastJump = time; } return; }
  // zweimal kurz hintereinander = Wheelie (der erste Wisch ist ein normaler Sprung)
  if(!tap && time-lastJump<0.45 && unlocked('wheelie')){ wheelie = 1; held = 0; lastJump = -9; pop('Wheelie!',700); return; }
  if(canJump()){ vy = jv(); duck = 0; lastJump = tap ? -9 : time; SFX.jump(); if(floorY>=DECK_H-0.1) trickReset(); }   // from the deck tricks are possible
  else { jumpBuf = performance.now(); bufTap = !!tap; }   // tapped a moment too early: jump as soon as we land
}
function crouch(){
  if(state!=='run') return;
  if(highUp()){
    if(didFree && !didFlip && unlocked('back') && time-lastDown<0.9){ free = -1; didFlip = true; flip = 0; flipDir = 1; }   // zweimal: Rückwärtssalto
    else if(!didFree && unlocked('frei')){ didFree = true; free = 0; lastDown = time; }   // einmal: freihändig
    return;
  }
  stopWheelie(true); duck = 0.9; lastJump = -9;
  if(y>floorY+0.01) vy = -10;   // in der Luft: schnell landen
}
// Rad um die Hinterachse kippen (Achse bei Höhe 0,45 und 0,65 hinter der Mitte)
function tip(o,a,px,py){
  const back = 0.65-(0.45*Math.sin(a)+0.65*Math.cos(a)), turn = o.rotation.y;
  o.position.set(px+back*Math.sin(turn),py+0.45-(0.45*Math.cos(a)-0.65*Math.sin(a)),back*Math.cos(turn));
}

const swipe = d => `<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const CTL_HINT = `<div class="ways"><span>${swipe('M4 20H36M12 12l-8 8 8 8M28 12l8 8-8 8')}<b>Lenken</b>links oder rechts ziehen</span><span>${swipe('M20 36V5M12 13l8-8 8 8')}<b>Springen</b>hoch wischen oder tippen</span><span>${swipe('M20 4V35M12 27l8 8 8-8')}<b>Ducken</b>nach unten wischen</span></div>`;
async function start(){
  if(state==='count' || state==='run') return;
  if(goAct && state!=='pause') return goAct();   // a screen of js/duel.js is open
  if(!linked() && !$('lobby').hidden) view('main');   // never carry the race lobby into a solo ride   // a double tap on Weiter must not restart
  sound(); keepAwake();
  $('note').textContent = '';
  if(linked()) return getReady();
  if(state!=='pause') reset();
  resuming = runStarted;   // after a pause in mid-ride: short countdown, no start banner, no balancing in place
  ctlShow = !resuming && ctlRuns<3 && !net.race; if(ctlShow){ ctlRuns++; writeStore('almradl-ctlhint',ctlRuns); $('ctlhint').innerHTML = CTL_HINT; }
  armBack(); state = 'count'; count = resuming ? 1.6 : 2.4; $('menu').hidden = true;
  if(!resuming){ startArch.position.z = startArch.userData.z; startArch.visible = true; }
}
const RANKS = [[0,'Lehrling'],[600,'Bote'],[2500,'Lieferant'],[7000,'Senner'],[15000,'Bergbauer'],[30000,'Alm-Meister']];
function rankLine(){   // rank from total points + stamp card of finished deliveries
  let i = 0; while(i<RANKS.length-1 && saved>=RANKS[i+1][0]) i++;
  const st = Math.min(5,+readStore('almradl-stamps')||0);
  const next = RANKS[i+1] ? ` · noch ${RANKS[i+1][0]-saved} bis ${RANKS[i+1][1]}` : '';
  const dd = readJSON('almradl-daily',{});
  return `Rang: ${RANKS[i][1]}${next} · Stempel: ${'📦'.repeat(st)}${'○'.repeat(5-st)} · Stufe ${Math.min(MAXTIER,tier)+1} · Ziele ${wins}${flawN ? ' · 🏅 '+flawN : ''}${dd.streak>0 && dd.last>=dayBefore(dayKey) ? ' · 🔥 '+dd.streak : ''}`;
}
$('rank').textContent = rankLine();
const chipsHtml = list => `<div class="chips">${list.map(c=>`<div class="chip">${c[0] ? `<span class="ic">${c[0]}</span>` : ''}<b>${esc(c[1])}</b><small>${esc(c[2])}</small></div>`).join('')}</div>`;
const STAR = on => `<svg class="${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.4 7 .9-5.1 4.9 1.3 7L12 17.6 5.700 21l1.300-7L1.900 9.100l7-.9z"/></svg>`;
const GEST = {up:'M0 11V-11M-6 -5L0 -11L6 -5',down:'M0 -11V11M-6 5L0 11L6 5',left:'M10 0H-10M-4 -6L-10 0L-4 6',right:'M-10 0H10M4 -6L10 0L4 6'}, TRICKGEST = {wheelie:['up','up'],frei:['down'],spin:['left','right'],salto:['up'],back:['down','down']};
function winHtml(o){   // card at the finish: stars first, three numbers, the new trick; everything else behind 'Mehr zur Fahrt'
  const t = TRICKS[trickNew], g = t && TRICKGEST[t[0]], side = g && g[0]==='left';
  return (o.stars ? `<div class="wstars" role="img" aria-label="${o.stars[0]} von ${o.stars[1]} Sternen">${Array.from({length:o.stars[1]},(_,i)=>STAR(i<o.stars[0])).join('')}</div><div class="wtext">${esc(o.text)}</div>` : '')
    +chipsHtml(o.chips)
    +(t ? `<div class="newtrick"><svg viewBox="-20 -16 40 32" aria-hidden="true">${g.map((k,i)=>`<path d="${GEST[k]}" transform="translate(${side || g.length<2 ? 0 : i ? 8 : -8} ${side ? (i ? 8 : -8) : 0})"/>`).join('')}</svg><div><b>Neuer Trick: ${esc(t[1])}</b>${esc(TRICKHOW[t[0]])}</div></div>` : '')
    +`<details class="more"><summary>Mehr zur Fahrt</summary>${o.more.filter(Boolean).map(q=>`<div class="sub">${esc(q)}</div>`).join('')}<div class="tip">💡 ${esc(o.tip)}</div></details>`;
}
function resultHtml(o){
  return (o.badge ? `<div class="gbadge">${esc(o.badge)}</div>` : '')+(o.lead ? `<div class="glead">${esc(o.lead)}</div>` : '')
    +chipsHtml(o.chips)
    +(o.goal ? `<div class="goal">${esc(o.goal)}</div>` : '')+(o.subs||[]).filter(Boolean).map(t=>`<div class="sub">${esc(t)}</div>`).join('')
    +(o.tip ? `<div class="tip">💡 ${esc(o.tip)}</div>` : '');
}
{ const hudEl = $('hud'), pwEl = $('pw'), setB = ()=>document.documentElement.style.setProperty('--hudb',Math.round((pwEl.childElementCount ? pwEl : hudEl).getBoundingClientRect().bottom)+'px');
  if(window.ResizeObserver) { const ro = new ResizeObserver(setB); ro.observe(hudEl); ro.observe(pwEl); } addEventListener('resize',setB); setB(); }   // keeps messages below the HUD
let holdMenu = false;   // after a solo finish the rider stays on screen for a few seconds before the summary card appears
function showMenu(title,text,html){
  if(holdMenu){ holdMenu = false; const args = [title,text,html]; setTimeout(()=>{ if(state==='over') showMenu(...args); },3600); return; }
  fxOn('lines',false);
  $('rank').textContent = rankLine();
  { const [head,under] = title.split('\n'); $('title').textContent = head; if(under){ const e = document.createElement('small'); e.textContent = under; $('title').append(e); } } if(html) $('text').innerHTML = html; else $('text').textContent = text; $('menu').hidden = false; $('menubtn').hidden = !!net.race && !net.local; $('menubtn').textContent = state==='pause' ? '☰ Fahrt beenden' : '☰ Menü'; menuArm = 0; $('menu').classList.toggle('over',state==='over'); $('menu').classList.toggle('pausing',state==='pause'); { const win = state==='over' && /^(🏅 )?(Makell|Im Tal|Tagesfahrt|Kurzfahrt|Trail geschafft|Neue Bestzeit|Neuer Rekord)/.test(title); $('menu').classList.toggle('win',win); $('menu').classList.toggle('lose',state==='over' && !win); } renderMissions();
}
let menuArm = 0;   // pause: first tap on 'Fahrt beenden' only asks
function setLevel(n){
  level = n; writeStore('almradl-level',n);
  $('lvl0').classList.toggle('on',n===0 && !variant); $('lvl1').classList.toggle('on',n===1); $('lvl0').setAttribute('aria-pressed',n===0 && !variant); $('lvl1').setAttribute('aria-pressed',n===1); loadBest();
}
const VNOTE = {daily:'Heute fahren alle dieselbe Strecke. Im Ziel gibt es 200 Punkte extra.',short:'Ein Teilstück zählt nicht als erreichtes Ziel.'};
function setVariant(v){
  variant = v; writeStore('almradl-variant',v);
  if(v && level!==0) setLevel(0);
  $('vdaily').classList.toggle('on',v==='daily'); $('vshort').classList.toggle('on',v==='short'); $('vdaily').setAttribute('aria-pressed',v==='daily'); $('vshort').setAttribute('aria-pressed',v==='short');
  $('lvl0').classList.toggle('on',level===0 && !v); $('lvl0').setAttribute('aria-pressed',level===0 && !v);
  $('note').textContent = VNOTE[v]||'';
}
$('lvl0').onclick = ()=>{ setLevel(0); setVariant(''); }; $('lvl1').onclick = ()=>{ setLevel(1); setVariant(''); };
$('vdaily').onclick = ()=>setVariant(variant==='daily' ? '' : 'daily'); $('vshort').onclick = ()=>setVariant(variant==='short' ? '' : 'short');
$('menubtn').onclick = ()=>{
  if(state==='pause' && !menuArm){ const b = $('menubtn'); b.textContent = 'Wirklich beenden? Nochmal tippen'; menuArm = setTimeout(()=>{ menuArm = 0; if(state==='pause') b.textContent = '☰ Fahrt beenden'; },4000); return; }
  clearTimeout(menuArm); menuArm = 0; if(state==='pause'){ if(!net.race) saveRide(); bank(); } leave();
};
$('resume').onclick = ()=>{ pendingStart = resumeAt; start(); };
$('withhelp').onclick = ()=>{ helpNext = true; start(); };
function moreRides(hut,help){ $('resume').classList.toggle('show',hut); $('withhelp').classList.toggle('show',help); }   // extra buttons on the card after a fall
setLevel(level); if(level===0) setVariant(variant); else setVariant('');
$('bookbtn').onclick = ()=>{ bookRender(); $('book').hidden = false; $('book').scrollTop = 0; }; $('bookx').onclick = ()=>{ $('book').hidden = true; }; bookBtn();
$('gfx').onclick = ()=>{ gfxMode = gfxMode===1 ? 0 : 1; writeStore('almx-gfx',gfxMode); applyGfx(); };
$('parentbtn').onclick = ()=>{ $('vol').value = muted ? 0 : Math.round(volume*100); $('parent').hidden = false; };
$('px').onclick = ()=>{ $('parent').hidden = true; };
$('vol').oninput = ()=>{ if(muted) setMute(false); volume = $('vol').value/100; writeStore('almradl-vol',volume); if(bus && audio) try{ bus.master.gain.setValueAtTime(masterGain(),audio.currentTime); }catch{} tone(660,0.08,{type:'triangle',vol:0.08}); };
let resetArm = 0; $('resetall').onclick = ()=>{ if(!resetArm){ const b = $('resetall'); b.textContent = '⚠ Alles löschen? Nochmal tippen'; resetArm = setTimeout(()=>{ resetArm = 0; b.textContent = 'Fortschritt löschen'; },4000); return; } try{ Object.keys(localStorage).filter(k=>k.startsWith('almradl')).forEach(k=>localStorage.removeItem(k)); }catch{} location.reload(); };
$('touch').onclick = ()=>start();
function pause(){ if((!net.race || net.local) && (state==='run' || state==='count')){ $('big').textContent = ''; state='pause'; showMenu('Pause',''); labels('Weiter'); } }
$('pause').onclick = ()=> net.race && !net.local ? leave() : pause();
document.addEventListener('visibilitychange',()=>{ if(document.hidden){ pause(); ambStop(); } else if(state==='run') keepAwake(); });
// Android back gesture (swipe in from the edge): it cannot be switched off, but during a ride it only pauses.
// Each start, resume or 'Bereit' (a tap, so the browser keeps the entry) adds one history entry that the gesture uses up.
let backTrap = false;
function armBack(){ if(backTrap) return; try{ history.pushState({almx:1},''); backTrap = true; }catch{} }
addEventListener('popstate',()=>{
  if(!backTrap) return;
  backTrap = false;
  const riding = state==='run' || state==='count';
  if(!net.local && (net.ready || (net.race && riding))) return armBack();   // a two-phone race cannot pause: swallow the gesture and set the trap again
  if(riding) pause();
});
let wake = null;   // promise of the screen lock
function keepAwake(){ letSleep(); try{ wake = navigator.wakeLock?.request('screen').catch(()=>{}); }catch{} }   // screen stays on while riding
function letSleep(){ wake?.then(l=>l?.release()).catch(()=>{}); wake = null; }

let down = null, bufTap = false;
const el = renderer.domElement;
el.addEventListener('pointerdown',e=>{ down = {x:e.clientX,y:e.clientY,last:e.clientX,t:performance.now(),jumped:false,acc:0}; el.setPointerCapture(e.pointerId); });
el.addEventListener('pointermove',e=>{
  if(!down) return;
  if(state==='run' && !down.nosteer){ const d = (e.clientX-down.last)*9/innerWidth; down.acc += d; steer = Math.max(-smax,Math.min(smax,steer+d)); }
  down.last = e.clientX;
  const up = down.y-e.clientY;
  if(wheelie && !down.jumped && state==='run' && Math.abs(e.clientX-down.x)>30 && Math.abs(e.clientX-down.x)>Math.abs(up)){ stopWheelie(true); lastJump = -9; steer = x; }   // pulling sideways sets the front wheel down and steers at once
  if(!down.jumped && state==='run' && highUp() && unlocked('spin') && Math.abs(e.clientX-down.x)>45 && Math.abs(e.clientX-down.x)>Math.abs(up)){
    steer = Math.max(-smax,Math.min(smax,steer-down.acc)); down.acc = 0;
    spinTrick(Math.sign(e.clientX-down.x)); down.jumped = down.nosteer = true; return;
  }
  if(!down.jumped && Math.abs(up)>35 && Math.abs(up)>Math.abs(e.clientX-down.x)){ if(state==='run'){ steer = Math.max(-smax,Math.min(smax,steer-down.acc)); down.acc = 0; } up>0 ? jump() : crouch(); down.jumped = true; down.acc = 0; }   // a jump swipe must not move the lane, but steering goes on with the same finger afterwards (e.g. during a wheelie)
});
el.addEventListener('pointerup',e=>{
  if(down && !down.jumped){ const d = Math.hypot(e.clientX-down.x,e.clientY-down.y), t = performance.now()-down.t;
    if((d<12 && t<600) || (d<24 && t<350 && !wheelie)) jump(true); }   // slow fingers count too, as long as they stay in place; a short steering touch is not a tap
  down = null;
});
el.addEventListener('pointercancel',()=>down=null);
const keys = {};
addEventListener('keydown',e=>{ keys[e.key]=true; if(e.repeat) return; if(e.key===' '||e.key==='ArrowUp') jump(); if(e.key==='ArrowDown') crouch(); });
addEventListener('keyup',e=>keys[e.key]=false);
addEventListener('blur',()=>{ for(const k in keys) keys[k] = false; });   // the release of a key held while switching windows never arrives

// the little edelweiss in the message: two wreaths of petals and a centre of small flower heads
const EDEL_SVG = (()=>{
  const petal = (cy,rx,ry,a,fill,stroke,sw)=>`<ellipse cx="20" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${a} 20 20)" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const outer = [8,41,73,106,139,172,204,237,270,303,335].map((a,i)=>petal(9,3.1,9,a,i%2 ? '#f1efe2' : '#fbfaf3','#cfcdbd','.6'));
  const inner = [25,85,145,205,265,325].map(a=>petal(13,2.6,6,a,'#fdfcf7','#d6d4c4','.5'));
  const heads = [['23.1','20.0'],['21.6','22.7'],['18.4','22.7'],['16.9','20.0'],['18.4','17.3'],['21.6','17.3']].map(([cx,cy])=>`<circle cx="${cx}" cy="${cy}" r="1.5" fill="#cdcd80" stroke="#a09c52" stroke-width=".3"/>`);
  return '<svg viewBox="0 0 40 40" width="1.15em" height="1.15em" style="vertical-align:-0.2em">'+[...outer,...inner,'<circle cx="20" cy="20" r="3.4" fill="#d9d58a" stroke="#a9a55c" stroke-width=".5"/>',...heads].join('')+'</svg>';
})();
function hurt(){
  if(shield>0){ shieldHits--; safe = 1.2; shieldFlash = 0.5; if(shieldHits<=0){ shield = 0; pop('🛡 Schild weg',900); } else pop('🛡 Schild hält, noch '+shieldHits,900); SFX.crash(); dustAt(x,y,10,0.9); return; }
  SFX.crash(); dustAt(x,y,10,0.9);
  if(!net.race){ lives--; hurtN++; serie = Math.max(0,(serieMult()-2)*3); }   // a fall costs one step of the series, not all of it   // im Rennen kostet ein Sturz nur Zeit
  if(lives===0 && rescueOn()){   // the ride does not end, the bike is repaired and goes on
    helps++; lives = 2; safe = 4; stumble = 1.8; stopWheelie(false); pop('🔧 Panne geflickt – weiter geht’s!',1700); bell(1047,0.06,0.25,0.7); bell(1319,0.05,0.4,0.8);
    if(pkWob && cargoN>0 && tierK()>0) pkDrop();
    hurtFx(); return;
  }
  if(!net.race && descending() && pkWob && cargoN>0 && tierK()>0 && lives>0) pkDrop();   // a wobbling parcel also comes off in a fall (not in stage 1)
  stopWheelie(false); safe = stumble = 1.8;   // safe: cannot be hit; stumble: slow and blinking, only after a real fall
  hurtFx();
}
function hurtFx(){
  $('flash').animate([{opacity:matchMedia('(prefers-reduced-motion: reduce)').matches?0.12:0.45},{opacity:0}],{duration:450});
  // Android vibriert (beim letzten Herz zweimal lang); Safari am iPhone kennt das nicht
  navigator.vibrate?.(lives ? 180 : [250,100,250]);
}
// What is under the wheel: path, plank deck, milk tanker, log, brook, humps and seesaw. Sets floorY.
function groundTick(dt){
  // Boden unter dem Rad: Weg oder Holzsteg
  floorY = 0; let below = false;
  let onNarrow = false, fellOff = false;
  for(const t of things) if(t.kind==='deck'){
    const p = t.g.position, hw = t.narrow ? 0.62 : 1.3, dx = Math.abs(p.x-x);
    if(p.z>=-0.4 && p.z-t.len<=0.4 && dx<hw){ if(y>=DECK_H-0.8){ floorY = DECK_H; onNarrow = !!t.narrow; } else below = true; }
    else if(t.narrow && wasNarrow && p.z>=-0.4 && p.z-t.len<=0.4 && dx<1.3 && y>=DECK_H-0.8) fellOff = true;
  }
  let onMilk = null;   // standing on the catwalk of a milk tanker
  for(const t of things) if(t.kind==='milk'){ const p = t.g.position; if(Math.abs(p.x-x)<1.0 && p.z>-5.2 && p.z<5.4 && y>=0.65){ floorY = Math.max(floorY, p.z>2.2 && p.z<4.6 && y>=1.9 ? MILK_CAB : MILK_TOP); onMilk = t; } }
  let onLog = false;
  for(const t of things) if(t.kind==='logbridge'){
    const p = t.g.position;
    if(p.z>=-0.4 && p.z-(t.len||LOGLEN)<=0.4){
      if(Math.abs(p.x-x)<0.45-0.06*rainLevel && y>=0.3){ onLog = true; t.rode = true; x += (p.x-x)*Math.min(1,dt*3*(1-0.6*rainLevel)); }   // the log gently pulls you to its middle
      else if(Math.abs(p.x-x)<0.6 && y<0.3 && !t.rode && !t.hit && safe===0){ t.hit = true; lastHit = t.kind; hurt(); }   // riding straight into the log without jumping
    } else if(t.rode && !t.paid && p.z-(t.len||LOGLEN)>0.4){ t.paid = true; points += 20; pop('Balanciert +20',900); mp('log',1); SFX.trick(); }
  }
  if(onLog && floorY<LOGH) floorY = LOGH;
  logWob += ((onLog?1:0)-logWob)*Math.min(1,dt*6);
  if(fellOff && safe===0){ lastHit = 'narrow'; hurt(); wasNarrow = false; }   // vom schmalen Steg gerutscht
  wasNarrow = onNarrow;
  let bump = 0;
  for(const t of things) if(t.kind==='brook'){ const bz = t.g.position.z*BR_L/(t.bl||BR_L); if(Math.abs(bz)<BR_L/2) bump = Math.max(bump,brH(bz)); }
  pumpK = Math.max(0,pumpK-dt*0.3);
  for(const t of things) if(t.kind==='pump'){ const bz = t.g.position.z; if(Math.abs(bz)<PL/2) bump = Math.max(bump,pumpH(bz)); }
  for(const t of things) if(t.kind==='roller'){ const bz = t.g.position.z; if(Math.abs(bz)<RL/2) bump = Math.max(bump,RH*Math.pow(Math.cos(Math.PI*bz/RL),2)); }
  bermK = 0; for(const t of things){
    if(t.kind==='drop'){ const bz = t.g.position.z; if(Math.abs(bz)<DR_L/2 && Math.abs(t.g.position.x-x)<2.2) bump = Math.max(bump,drH(bz)); }
    else if(t.kind==='berm'){ const bz = t.g.position.z, side = t.v ? 1 : -1; if(Math.abs(bz)<BM_L/2){ const e = bmEnv(bz), k = clamp((x*side-BM_X0)/BM_W,0,1); bump = Math.max(bump,BM_H*e*k); if(k>0.3){ bermK = Math.max(bermK,k*e); bermSide = side; } } } }
  for(const t of things) if(t.kind==='seesaw'){
    const p = t.g.position;
    if(Math.abs(p.x-x)<0.95 && Math.abs(p.z)<SW_L/2){
      if(y<0.6 && Math.abs(p.x-x)<0.8) t.rode = true;
      const a = SW_L/2-p.z, half = SW_L/2;   // a runs from SW_L (rider reaches the plank) down to 0
      if(a<=half && t.tipT===undefined){ t.tipT = 0; t.used = true; if(t.boost && y<SW_H+0.5) seesawLeap(t); SFX.land(); dustAt(x,0,5,0.6); shake = Math.max(shake,0.15); }
      bump = Math.max(bump,a<half ? SW_H*a/half : SW_H*(1-(a-half)/half));
    }
  }
  for(const t of things) if(t.kind==='seesaw' && t.rode && t.tipT!==undefined && !t.paid && t.g.position.z>SW_L/2+0.1){ t.paid = true; points += 10; pop('Wippe +10',700); mp('seesaw',1); SFX.trick(); }
  if(bump>floorY && y<bump+0.35) floorY = bump;
  return {below,onMilk};
}
function puddleTick(dt){
  for(const t of things) if(t.kind==='puddle' || t.kind==='bigpuddle'){   // ripples: rain drops and a splash when ridden through
    const rip = (t.rip ||= t.figure.children.filter(c=>c.userData.rip!==undefined)); if(rip.length<2) continue; const p = t.g.position;
    if(!t.splashed && crossed(p,0.5,speed*dt) && Math.abs(p.x-x)<KINDS[t.kind].w*0.9 && y<0.25){ t.splashed = true; t.rt = 0; splashAt(x,26); SFX.splash(); }
    if(t.rt!==undefined){ t.rt += dt/0.55; if(t.rt>=1) t.rt = undefined; }
    for(let i=0;i<2;i++){ const r = rip[i]; let ph = -1;
      if(t.rt!==undefined) ph = i===0 ? t.rt : Math.max(0,t.rt-0.25)/0.75*(t.rt>0.25 ? 1 : -1e9);
      else if(rainLevel>0.25 && !snowNow && p.z>-60 && p.z<8) ph = ((time*0.9+i*0.5+p.x*0.37+p.z*0.11)%1);
      if(ph>=0 && ph<1){ r.visible = true; const k = 0.1+ph*(t.rt!==undefined ? 0.95 : 0.55); r.scale.set(k*(i?0.8:1)*1.5,0.05,k*(i?0.8:1)*1.1); r.position.x = (t.rt!==undefined ? 0 : 0.4*Math.sin(i*5+p.z)); r.position.z = (t.rt!==undefined ? 0 : 0.3*Math.cos(i*3+p.x)); } else r.visible = false; }
  }
}
// jumping and falling, pump track, hop over the milk tanker
function verticalTick(dt,onMilk){
  const gr0 = y<=floorY+0.02;   // on the ground before this frame's physics step (a jump sets vy between two frames)
  for(const t of things) if(t.kind==='pump'){   // hint at the first wave; the bonus after the last one
    const bz = t.g.position.z;
    if(t.first && !t.hinted && bz>-speed*1.8){ t.hinted = true; if(pumpHints<2){ pumpHints++; pop('Pump Track! Spring von den Kuppen',2000); } }
    if(t.last && !t.done && bz>PL/2){ t.done = true; const k = t.pk.hit; if(k>=3){ points += 20*k; SFX.trick(); pop('Pump Track '+k+'/'+t.pk.n+' · +'+20*k,1500); } }
  }
  if(y>floorY || vy>0){ vy -= 22*dt; y += vy*dt; if(vy<=0 && y<=floorY){ if(vy<-6){ SFX.land(); dustAt(x,y,shoesT>0?14:8,shoesT>0?1.0:0.7); if(shoesT>0) shake = Math.max(shake,0.1); } y = floorY; vy = 0; if(jumpBuf && performance.now()-jumpBuf<450){ vy = jv(); duck = 0; lastJump = bufTap ? -9 : time; SFX.jump(); } jumpBuf = 0; } }
  else if(y<floorY){ y = floorY; vy = 0; }
  if(gr0 && vy>3) for(const t of things) if(t.kind==='pump' && Math.abs(t.g.position.z)<PL*0.3){   // takeoff on a crest (the middle 60 % of the wave): pumped
    t.pk.hit++; pumpK = Math.min(1,pumpK+0.3); points += 10; speed += 0.8; SFX.trick(); pop('Pump! +10',500); break;
  }
  if(onMilk && floorY<MILK_CAB-0.05 && y<=floorY+0.02 && vy<=0 && onMilk.g.position.z>-0.9 && onMilk.g.position.z<2.2){   // end of the tank: the cab is ahead, so the bike is launched over it
    { const rel = Math.max(1,speed+(onMilk.vz||0)), want = 3.4-onMilk.g.position.z; let best = 11, bd = 1e9;   // hop so that the landing is on the cab roof (if the speed allows it), otherwise just over it
      for(let v=5.6; v<=11.01; v+=0.2){ const h = v*v/44, T = v/22+Math.sqrt(2*Math.max(0,h-0.65)/22), d = Math.abs(rel*T-want); if(d<bd){ bd = d; best = v; } }
      vy = best; }
    safe = Math.max(safe,1); SFX.jump(); trickReset();
    if(!onMilk.paid){ onMilk.paid = true; points += 30; pop('🥛 Milchlaster +30',900); }
  }
}
// tricks in the air and the landing; the timers that run down with them
function trickTick(dt,below){
  if(big && vy<=0 && y<=floorY+0.001){   // landing after a trick jump: finished in time = clean, still turning = wobbly
    big = false; const open = flip>=0 || free>=0 || spinT>=0;
    if(open){ sloppy = true; wobT = 0.4; SFX.clack(); }
    else if(trickSum>0 && time-trickAt>=0.12){ const b = Math.round(trickSum*0.25); points += b; landT = 0.8; SFX.boost(); dustAt(x,y,8,0.7); pop('Sauber gelandet! +'+b); }
    trickSum = 0;
  }
  landT = Math.max(0,landT-dt); wobT = Math.max(0,wobT-dt);
  if(flip<0 && free<0 && spinT<0 && !big) sloppy = false;
  const trickPay = (key,n,label)=>{ const [v,note] = sloppy ? [n/2,' · wackelig'] : trickWorth(key,n); points += v; trickSum += sloppy ? 0 : v; trickAt = time; pop(label+' +'+v+note); };
  if(wheelie) held += dt;
  if(flip>=0 && (flip += dt*(big?1:2.5))>=0.65){ flip = -1;
    SFX.trick(); if(flipDir>0) trickPay('back',150,'Rückwärtssalto'); else trickPay('salto',100,'Salto'); trickDone(); }
  if(free>=0 && (free += dt*(big?1:2.5))>=0.7){ free = -1; trickPay('frei',50,'Freihändig'); SFX.trick(); trickDone(); }
  if(spinT>=0 && (spinT += dt*(big?1:2.5))>=0.7){ spinT = -1; trickPay('spin',80,'Drehung'); SFX.trick(); trickDone(); }
  if(below && y>0.5 && vy>0) vy = 0;   // unter dem Steg stößt man sich nicht durch die Bretter
  safe = Math.max(0,safe-dt); stumble = Math.max(0,stumble-dt);
  if(y<=floorY+0.001) lastGround = time;
  duck = Math.max(0,duck-dt);
}
// stages of a ride: final sprint, safe moment before the valley, rewards at the huts
function stageTick(){
  if(!net.race && state==='run' && !sprintOn && ((descending() && dist>=DESC-150) || (trailLevel && dist>=TRAIL_D-120))){ sprintOn = true; if(trailLevel) trailCrowd(); pop(trailLevel ? '🏁 Ziel in Sicht – Endspurt!' : '🏁 Tal in Sicht – Endspurt!',2000); tone(523,0.14,{type:'triangle',vol:0.06}); tone(784,0.14,{type:'triangle',vol:0.06,delay:0.12}); tone(1047,0.3,{type:'triangle',vol:0.07,delay:0.24}); }
  if(descending() && state==='run' && !graceUsed && dist>=1800){ graceUsed = true; safe = Math.max(safe,1.5); }   // one free second and a half shortly before the valley
  if(descending() && state==='run') for(let i=0;i<3;i++) if(!hutTaken[i] && s>=HUT_D[i]/0.6){ hutTaken[i] = true; bookAdd(['f_schwein']); points += 40; const heart = lives<3 && tierK()<6, got = PK_STATIONS.includes(HUT_D[i]) && pkDeliver(true); if(heart) lives = rescueOn() ? 3 : lives+1; popQ.length = 0; popFree = 0; pop('🏠 Almhütte! '+(got ? '📦 Zugestellt '+pkDel+' von '+pkMax : '+40')+(heart ? (rescueOn() ? ' · alle ❤' : ' · + ❤') : ''),2000); SFX.hut(); jodel(); cowbells(); sparks(34); }
}
// everything around the path: scenery, huts, sounds, eagle, collection book, clouds
function worldTick(move,dt){
  for(const m of movers){
    m.o.position.z += move; if(m.o.position.z+(m.zmin||0)>12){ m.o.position.z -= m.wrap; altDecor(m); }
    if(m.sway){   // Wind: langsames Schwanken plus kleine Böen, Drehpunkt am Stamm
      const w = Math.sin(time*m.rate+m.phase), gust = Math.sin(time*0.37+m.phase*0.5);
      m.o.rotation.z = (w*0.035+Math.max(0,gust)*0.03)*m.sway; m.o.rotation.x = Math.sin(time*m.rate*0.7+m.phase)*0.02;
    }
  }
  const under = surfaces(move,dt);
  fxOn('lines',state==='run' && (boostT>0 || sprintOn));
  ambTick(dt,under,descending() ? 1-Math.min(1,dist/DESC) : 0.5,state==='run',y<=floorY+0.05);
  eagleTick(dt);
  if(state==='run'){   // collection book: animals that come into view, plant zones that are ridden through
    for(const t of things){ const id = BOOKK[t.kind]; if(id && !bookSeen.has(id) && t.g && t.g.position.z>-18 && t.g.position.z<4) bookAdd([id]); }
    if(descending()) for(let n=0;n<4;n++) if(zoneFlora(n).some(i=>!bookSeen.has(i) && !plantSeen.has(i)) && floraOn(n)) plantSee(zoneFlora(n));
  }
  for(const c of clouds){ c.position.x += dt*0.8; if(c.position.x>90) c.position.x = -90; }
  return under;
}
function marmotTick(t,p,dt){
  t.up ||= t.figure.children.find(c=>c.userData.marm);
  if(t.up){
    const d = -p.z;
    if(t.flee>0) t.flee -= dt;
    let want = t.road ? (d<50 && d>-2 ? 1 : 0) : (d<26 && d>7 ? 1 : 0);
    if(t.flee>0) want = 0;
    if(t.road && t.mk>0.5 && crossed(p,0.45,speed*dt) && Math.abs(p.x-x)<0.6 && y<0.85 && safe===0){ lastHit = t.kind; hurt(); tone(1900,0.12,{to:1300,type:'square',vol:0.04}); }
    t.mk = (t.mk||0)+(want-(t.mk||0))*Math.min(1,dt*(want ? 3 : 14));
    if(t.mk>0.5) t.seen = true;
    if(!want && t.seen && !t.whistled && d<=7){ t.whistled = true; tone(1900,0.12,{to:1300,type:'square',vol:0.03}); }
    t.up.visible = t.mk>0.03; t.up.position.y = -0.95+0.95*t.mk; t.up.rotation.y = Math.sin(time*1.1+t.phase)*0.25*t.mk;
  }
}
// Did the thing come within `half` of the bike during this frame? Checks the whole way it moved: at speed on a slow phone it is more than the window.
const crossed = (p,half,step) => p.z>-half && p.z-step<half;
// apples, power-ups, animal tokens and edelweiss; true = picked up
function collectTick(t,p,dt,move){
  let got = false;
  if(t.kind==='apple'){
    t.g.rotation.y += dt*3;
    if(t.deckRef && t.g.userData.blob){ const d = t.deckRef, dz = d.g.position.z; t.g.userData.blob.position.y = ((p.z<=dz && p.z>=dz-d.len && Math.abs(p.x-d.g.position.x)<1.3 && p.y>DECK_H) ? DECK_H+0.04 : 0.03)-p.y; }   // shadow on the deck, not on the ground below it
    if(t.high) t.g.visible = y>DECK_H-0.8 || p.z<2.5 || Math.abs(p.x-x)>2.4;   // riding under the deck the apples on it stay visible until they reach the camera (camera z 6.5); only then are they hidden
    if(t.ramp && t.ramp.used && !t.ramp.boost) t.g.visible = p.z<-5;   // verpasste Flugbahn
    magnetPull(t,p,dt);
    if(crossed(p,0.9,move) && Math.abs(p.x-x)<0.9 && Math.abs(p.y-(y+0.9))<0.9){
      const a0 = apples; applePts += 2*serieMult()*(boostT>0 ? 2 : 1); apples += boostT>0 ? 2 : 1; mp('apples',boostT>0 ? 2 : 1); got = true; SFX.apple();
      const ah = rescueOn() ? 20 : 40; if(Math.floor(apples/ah)>Math.floor(a0/ah) && lives<3){ lives++; pop('+ ❤'); }
    }
  } else if(t.kind==='power'){
    t.g.rotation.y += dt*2.5; p.y = 1.0;
    if(t.tx!==undefined){ p.x += (t.tx-p.x)*Math.min(1,dt*5); if(Math.abs(p.x-t.tx)<0.03){ p.x = t.tx; t.tx = undefined; } }
    if(crossed(p,0.9,move) && Math.abs(p.x-x)<1.15 && Math.abs(p.y-(y+0.9))<1.1){ takePower(t.v); got = true; }
  } else if(t.kind==='token'){
    t.g.rotation.y += dt*2.2; if(!t.mag) p.y = 1.0;
    magnetPull(t,p,dt);
    if(crossed(p,0.9,move) && Math.abs(p.x-x)<1.0 && Math.abs(p.y-(y+0.9))<1.0){
      got = true; points += 25; SFX.trick(); photoFlash();
      const bk = BOOK.find(b=>b.id===t.animal), sts = bookStars(), n0 = sts[t.animal]||0, n = Math.min(3,n0+1); sts[t.animal] = n; bookSaveStars(); if(t.animal.startsWith('f_') || n>=3) bookAdd([t.animal]);
      pop(n>=3 ? '🎉 '+bk.n+' ist im Buch! +25' : (bk.e||'🌼')+' '+bk.n+' '+'★'.repeat(n)+'☆'.repeat(3-n)+' +25',n>=3 ? 2600 : 1700); if(n>=3 && n0<3) SFX.win(); if(n>=3 && t.animal===wish) wishNext(); bookBtn();
    }
  } else if(t.kind==='edel'){
    t.g.rotation.y += dt*2.2; if(!t.mag) p.y = 1.0;
    magnetPull(t,p,dt);
    if(crossed(p,0.9,move) && Math.abs(p.x-x)<1.0 && Math.abs(p.y-(y+0.9))<1.0){ got = true; points += 25; bookAdd(['edel']); pop(EDEL_SVG+' Edelweiß +25',900); SFX.apple(); }
  }
  return got;
}
function rampTick(t,p){
  const f = (p.z+1.2)/2.4;   // 0 = unten, 1 = oben
  if(!t.used && f>0 && f<1.1 && Math.abs(p.x-x)<1.1 && y<=0.8*f+0.15 && vy<=0){
    y = Math.max(0.01,0.8*Math.min(f,1)); vy = 0; t.on = true;
  }
  if(!t.used && t.on && f>=0.85){   // Absprung: ohne Wisch nur ein kleiner Hopser
    t.used = true;
    if(Math.abs(p.x-x)<1.1){ t.flew = true; if(t.boost) leap(); else { vy = 1.5; duck = 0; } }
  }
  // bei den ersten zwei Rampen zeigt ein Pfeil, wann man wischen muss
  if(!t.used && !t.hinted && hints<3 && p.z>0.84-speed*0.4 && Math.abs(p.x-x)<1.1){ t.hinted = true; hints++; if(ctlShow || net.race) pop('⬆',900); }
}
// obstacles and animals: near misses, warnings, falling over and hitting the rider
function obstacleTick(t,p,dt,step){
  const k = KINDS[t.kind], eh = t.kind==='milk' ? 0.6 : (shoesT>0 && k.h>=1.5 && k.h<5 && !k.duck) ? 1.2 : k.h;   // milk tanker: anyone who arrives at about knee height or higher steps up onto it, no damage   // with the spring shoes big things (cow, bull, hay, hiker, tractor) can be jumped over
  const turned = t.vz && !k.long, sw = turned ? k.d : k.w, sd = turned ? k.w : k.d, dz = t.dz||0;   // quer oder längs zum Weg
  if(!net.race && !t.cc && p.z<0 && p.z>-32 && !t.amb && !NOT_OBST.has(t.kind) && !k.duck && Math.abs(p.x-x)<sw+0.25) t.cl = time;   // still on a collision course
  if(!net.race && !t.cc && p.z>0.5 && !t.amb && !NOT_OBST.has(t.kind) && !k.duck && state==='run'){   // passed the rider: how close was it?
    t.cc = true; const gap = Math.abs(p.x-x)-sw;
    if(safe===0 && y<eh*0.6 && k.h>=0.45 && ((gap>=0.25 && gap<0.75) || (gap>=0.25 && time-(t.cl??-9)<=0.7))){ SFX.whoosh(); dustAt(x,0,3,0.4); addSerie(2,'Knapp!'); }   // close by, or dodged in the last 0.7 s
    else if(safe===0 && gap<0.25 && y>=eh && k.h>=0.45){ addSerie(1,'Drüber!'); }
  }
  if(t.kind==='root' && !t.hit && p.z>-0.3){   // roots only jolt, they never hurt
    t.hit = true;
    if(Math.abs(p.x-x)<(t.carpet ? 1.2 : 1.7) && y<0.3){ if(y<=floorY+0.001) vy = 1.8; dustAt(x,0,2,0.4); if(t.carpet) pkJolt(t.carpet); }
  }
  if(t.kind==='hay' && t.fall===undefined && crossed(p,sd+0.5,step) && Math.abs(p.x-x)<sw+0.25 && y>=eh-0.1){   // drübergesprungen: der Stapel kippt um
    t.fall = 0; t.dir = Math.sign(p.x-x)||1; SFX.land(); dustAt(p.x,0,5,0.6); points += 10;
  }
  if(t.kind==='ditch'){
    if(!t.w1 && p.z>-26 && p.z<-6){ t.w1 = 1; tone(740,0.08,{type:'triangle',vol:0.05,verb:0}); if(!net.race && ditchHints<3){ ditchHints++; writeStore('almradl-ditchhint',ditchHints); pop('⬆ Graben: hoch wischen oder tippen',1700); } }
    if(!t.w2 && p.z>-15 && p.z<-5){ t.w2 = 1; tone(1000,0.08,{type:'triangle',vol:0.05,verb:0}); tone(1000,0.08,{type:'triangle',vol:0.05,delay:0.14,verb:0}); }
  }
  if(k.duck && !t.hinted && !net.race && duckHints<4 && p.z>-16 && p.z<-8 && Math.abs(p.x-x)<sw+0.6){ t.hinted = true; duckHints++; writeStore('almradl-duckhint',duckHints); pop('⬇ Nach unten wischen: ducken',1700); }
  if(t.fall!==undefined){ t.fall = Math.min(1,t.fall+dt*2.2); const e = t.fall*t.fall*(3-2*t.fall);
    if(t.kind==='crate'){ const sc = 1+e*0.6; t.g.scale.set(sc,Math.max(0.06,1-e),sc); } else { t.g.rotation.z = -t.dir*e*1.45; p.y = Math.sin(t.fall*Math.PI)*(t.kind==='can' ? 0.2 : 0.35); } }
  else if(t.kind==='puddle' || t.kind==='bigpuddle'){   // a puddle never hurts, it only slows the ride down
    if(!t.slowed && crossed(p,0.6,step) && Math.abs(p.x-x)<sw && y<0.25){ t.slowed = true; slowT = 0.9; }
  }
  else if(safe===0 && p.z>-(sd+0.5) && p.z-step-dz<sd+0.5 && Math.abs(p.x-x)<sw+0.25 && (k.duck ? !duck && y<2.4 : (y<(t.base||0)+eh && (!t.base || y>=t.base-0.5)))){ lastHit = t.kind;
    if(t.kind==='hay' || t.kind==='can' || t.kind==='crate'){ t.fall = 0; t.dir = Math.sign(p.x-x)||1; dustAt(p.x,0,t.kind==='crate' ? 10 : 5,0.5); }   // the stack topples when hit
    hurt();
  }
}
// little acts of the animals: snorting, laying and crushing eggs, crowing, mooing
function actTick(t,p,dt){
  if(t.kind==='bull' && p.z>-28 && p.z<8){
    if(t.smoky===undefined){ t.smoky = Math.random()<0.7; t.nextSnort = time+Math.random()*1.5; }
    if(t.smoky && time>=t.nextSnort){ snort(t); t.nextSnort = time+1.6+Math.random()*2.4; }
  }
  if(t.layer){   // squats for a moment, then an egg stays behind on the path
    if(!t.layT && p.z>-28){ t.layT = time; if(Math.random()<0.7) tone(760,0.08,{to:980,type:'square',vol:0.03}); }
    if(t.layT){ const k = time-t.layT; t.figure.scale.y = k<1.1 ? 0.8 : 1; t.figure.position.y = k<1.1 ? -0.04 : 0;
      if(k>=1.1 && !t.laid){ t.laid = true; add('egg',p.x+0.1,p.z); } }
  }
  if(t.kind==='egg' && !t.broke && crossed(p,0.4,speed*dt) && Math.abs(p.x-x)<0.4 && y<0.25){ t.broke = true; t.g.scale.set(1.6,0.2,1.6); dustAt(p.x,0,3,0.3); tone(300,0.07,{to:180,type:'triangle',vol:0.05}); }
  if(PEOPLE.has(t.kind)) waveTick(t,dt);
  if(t.kind==='seesaw' && !t.told && seeHints<3 && p.z>-speed*1.3 && p.z<-speed*0.4 && Math.abs(p.x-x)<0.8){ t.told = true; seeHints++; writeStore('almradl-seehint',seeHints); pop('⬆ Wippe kippt: hoch wischen',1500); }
  if(t.kind==='rooster' && !t.crowed && p.z>-16){ t.crowed = true; if(Math.random()<0.6) SFX.crow(); }
  if((t.kind==='cow'||t.kind==='bull') && !t.mooed && p.z>-14){ t.mooed = true; if(Math.random()<0.5) SFX.moo(t.kind==='bull'); }
}
// rolling, scrolling towards the rider, walking and animating
function moveThing(t,p,move,dt){
  const step = move, rv = 4;   // rv: how fast the stone rolls
  if(t.kind==='stone' && p.z>-(net.race ? racePace() : speed)*(Math.abs(t.tx-t.x0)/rv)){   // starts rolling so that it crosses its lane just when the rider gets there
    if(Math.abs(p.x)<7.5){ p.x += t.rd*rv*dt; t.figure.rotation.z -= t.rd*rv*dt/0.6; }
    p.y = 0.58+Math.abs(Math.sin(p.x*0.9))*0.1;
    t.g.userData.blob.position.y = 0.03-p.y; t.g.userData.blob.scale.setScalar(1.35-(p.y-0.58)*2);
    t.g.visible = Math.abs(p.x)<7.4;
  }
  p.z += step;
  if(t.ramp && !t.ramp.used && t.ramp.g.position.z<1.2) p.z = t.ramp.g.position.z-1-(net.race?racePace():speed)*t.at;   // Flugbahn passt zum Tempo
  if(t.vx||t.vz) walk(t,dt);
  for(const w of t.wheels) w.rotation.x += (t.dz||0)/w.userData.spin;
  if(t.plank && t.tipT!==undefined && t.tipT<1){ t.tipT = Math.min(1,t.tipT+dt*5); const e = t.tipT*t.tipT*(3-2*t.tipT); t.plank.rotation.x = SW_PHI*(1-2*e); }
  if(t.head||t.tail) alive(t,t.moving);
}
function thingsTick(move,dt){
  for(let i=things.length-1;i>=0;i--){
    const t = things[i], p = t.g.position;
    moveThing(t,p,move,dt);
    actTick(t,p,dt);
    let gone = p.z>10;
    if(t.kind==='apple' || t.kind==='power' || t.kind==='token' || t.kind==='edel'){ if(collectTick(t,p,dt,move)) gone = true; }
    else if(t.kind==='marmot') marmotTick(t,p,dt);
    else if(t.kind==='ramp') rampTick(t,p);
    else if(t.kind==='logbridge'){
      gone = p.z-(t.len||LOGLEN)>10;
    } else if(t.kind==='deck'){
      gone = p.z-t.len>10;
      const under = p.z>-3 && p.z-t.len<7 && Math.abs(p.x-x)<1.6 && y<DECK_H-0.8;
      t.see.opacity += ((under?0.45:1)-t.see.opacity)*Math.min(1,dt*10);
    } else obstacleTick(t,p,dt,move);
    if(gone){ scene.remove(t.g); t.see?.dispose(); things.splice(i,1); }
  }
}
// wheels, pedals, ponytail and the lean of the bike
function bikeTick(move,dt,dx,under){
  fwK += ((wheelie>0 ? 0 : 1)-fwK)*Math.min(1,dt*(wheelie>0 ? 0.9 : 6));   // the lifted front wheel slowly spins down during a wheelie, and picks up again on landing
  for(const w of wheels) w.rotation.x -= (3+speed*0.22)*dt*(w===wheels[0] ? fwK : 1);
  const grounded = y<=floorY+0.001;
  dust(move,dt,grounded && floorY<1);
  if(grounded) cadence += (2.5+speed*0.3)*dt;   // in der Luft wird nicht getreten
  pedal(cadence);
  ponytail.rotation.x = -0.5+Math.sin(time*11)*0.12;
  { const vx = dx/Math.max(dt,0.004);   // lateral speed in m/s (independent of the frame rate); the bike leans into it with some inertia, the handlebar turns first, the whole bike follows
    leanS += (clamp(-vx*0.032,-0.45,0.45)-leanS)*Math.min(1,dt*7.5);
    steerYaw += (-clamp(Math.atan2(vx,speed*3),-0.3,0.3)-steerYaw)*Math.min(1,dt*9); }
  bermLean += (-bermSide*bermK*0.35-bermLean)*Math.min(1,dt*6);
  bike.rotation.z = leanS + bermLean - curve*0.07 + Math.sin(time*7.5)*(0.1+0.12*rainLevel)*logWob + Math.sin(time*28)*0.5*wobT;   // balancing sway on the log
  shake = grounded ? Math.random()*under.shake : 0;
  bike.visible = stumble===0 || Math.floor(stumble*10)%2===0;
}
function update(dt){
  // Hügel und Belag ändern nur das Aussehen: das Tempo steigt gleichmäßig
  time += dt;
  speed += ((net.race?racePace():pace()*(1-0.08*fogLevel))*(stumble>0.8?(net.race?0.5:0.65):1)*(slowT>0 ? 0.55 : 1)*(1+0.3*boostK)*(1+0.12*bermK)*(1+0.12*pumpK)*(landT>0 ? 1.15 : 1) - speed)*Math.min(1,dt*3);   // nach einem Sturz kurz langsamer
  const move = speed*dt;
  if(startArch.visible){ startArch.position.z += move; if(startArch.position.z>8) startArch.visible = false; }
  dist += move*0.6; s += move;
  if(net.rec) recTick();
  smax += ((trailLevel ? 1.5 : 2.9)-smax)*Math.min(1,dt*4);
  terrain(move,dt); weather(dt);
  steer = Math.max(-smax,Math.min(smax,steer+((keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0))*7*dt));
  steer = Math.max(-smax,Math.min(smax,steer));
  if(wheelie) steer = x;   // no steering during a wheelie: the bike holds its line
  const dx = (steer-x)*Math.min(1,dt*12); x += dx;
  const {below,onMilk} = groundTick(dt);
  puddleTick(dt);
  verticalTick(dt,onMilk);
  trickTick(dt,below);
  stageTick();
  const under = worldTick(move,dt);
  thingsTick(move,dt);
  fill();
  bikeTick(move,dt,dx,under);
  hud();
  if(net.race){ if(s>=FINISH_S){ stopWheelie(true); finish(); } }
  else if(descending() && dist>=DESC) finishDescent();
  else if(trailLevel && dist>=TRAIL_D) finishTrail();   // both finishes come first: arriving counts, even with the last heart gone
  else if(lives===0) crash();
}
function arrive(){   // both finishes begin like this
  stopWheelie(true); boostT = 0; boostK = 0; state = 'over'; holdMenu = true; popQ.length = 0; $('big').textContent = ''; SFX.win(); SFX.cheer(); confetti(120); bike.visible = true;
}
function finishDescent(){
  arrive();
  pkDeliver(); const heil = lives; points += heil*50;
  const part = startAt>0 || daily, flawless = hurtN===0 && !part;
  const tk = 'almradl-besttal'+(tier||''), played = tier+1; let bt = +readStore(tk)||0;
  const record = !part && !helps && !helpRide && (!bt || time<bt), hadBt = bt>0;
  if(record){ bt = time; writeStore(tk,time); }
  if(flawless){ points += 100; flawN++; writeStore('almradl-flawless',flawN); confetti(80,['#f5d20c','#ffd86b','#e8a710','#fff3b0']); }
  const dl = daily ? dailyDone(true) : '';
  const rp = runPoints(); bank();
  if(!part){
    writeStore('almradl-stamps',Math.min(5,(+readStore('almradl-stamps')||0)+1));
    if(helps<=1) tier = Math.min(MAXTIER,tier+1); writeStore('almradl-tier',tier);
    wins++; writeStore('almradl-wins',wins);
    loseStreak = helps>=3 ? 2 : 0; writeStore('almradl-lose',loseStreak);   // many breakdowns: the next ride gets the alpine help (fewer obstacles, lower top speed)
    if(DESC>best){ best = DESC; writeStore(bestKey(),DESC); }
  }
  const clock = t => `${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
  const title = flawless ? '🏅 Makellos im Tal!' : daily ? 'Tagesfahrt geschafft!' : startAt ? 'Kurzfahrt geschafft!' : record && hadBt ? 'Neue Bestzeit!' : 'Im Tal!';
  const under = daily ? dl.trim().split('\n').map(t=>t.replace(/^\S+ /,'')).join(' · ') : part ? 'Zählt nicht als erreichtes Ziel' : helps>1 ? `Für Stufe ${played+1} höchstens 1 Panne` : `Stufe ${played} geschafft${flawless ? ' · Abzeichen Nr. '+flawN : ''}`;
  showMenu(title+'\n'+under,'',winHtml({
    stars: [1+pkDel,1+pkMax], text: pkDel===pkMax ? 'Im Ziel mit allen Paketen!' : `Im Ziel mit ${pkDel} von ${pkMax} Paketen`,
    chips: [['',clock(time),part || !bt ? 'Zeit' : record ? 'Bestzeit!' : 'Bestzeit '+clock(bt)],['',apples,'Äpfel'],['',rp,'Punkte']],
    more: [helps ? `🔧 ${helps} Panne${helps>1?'n':''} geflickt · Bestzeit zählt nur ohne Panne` : helpRide ? '🔧 Mit Pannenhilfe gefahren · Bestzeit zählt nur ohne' : '', `❤ ${heil} von 3 Herzen übrig${flawless ? ', ohne Sturz +100' : ''}`, `Punkte: Strecke ${Math.floor((dist-startAt)/5)} + Äpfel ${applePts} + Rest ${points}, gesamt ${saved}`, !part && helps<=1 && played<=MAXTIER ? `Die nächste Fahrt ist schwerer (Stufe ${played+1}).` : '', wishLine(), trickLines()[1]],
    tip: FACTS[wins%FACTS.length]}));
  { $('touch').textContent = !part && played<=MAXTIER ? 'Nächste Fahrt' : 'Nochmal'; } moreRides(false,false);
}
function saveRide(){   // a ride that ends before the finish (fall or 'Fahrt beenden'): best distance and daily streak
  const m = Math.min(descending() ? DESC : 1e9,Math.floor(dist)), record = !startAt && !daily && m>best;
  if(daily && m>=500) dailyDone(false);
  if(record){ best = m; writeStore(bestKey(),m); }
  return {m,record};
}
function crash(){
  state = 'over'; boostT = 0; boostK = 0;
  const {m,record} = saveRide(), played0 = Math.floor(dist/7);
  if(!daily && level===0){ loseStreak = m<300 ? loseStreak+1 : 0; writeStore('almradl-lose',loseStreak); }
  bike.visible = true;
  const lastHut = HUT_D.filter((d,i)=>hutTaken[i] && d>startAt).pop() || (startAt||0); const canResume = descending() && !net.race && !daily && lastHut>0;   // the daily ride counts only from the top
  const rp = runPoints(); bank();
  const nh = [500,1000,1500].find(h=>h>m);
  showMenu(descending() ? (m>=1500 ? 'Fast im Tal!' : 'Gestürzt!') : record && m>=500 ? 'Neuer Rekord!' : 'Gestürzt!','',resultHtml({
    lead: (n=>n.charAt(0).toUpperCase()+n.slice(1))(HITNAME[lastHit]||lastHit),   // the title already says 'Gestürzt!'
    chips: [['📏',m+' m',record ? 'neue Bestweite' : 'Bestweite '+best],['🍎',apples,'Äpfel'],['',rp,'Punkte']].concat(descending() ? [['📦',pkDel+'/'+pkMax,'zugestellt']] : []),
    goal: descending() ? (nh ? `Nächste Almhütte in ${nh-m} m (gibt ein Herz zurück)` : `Nur noch ${DESC-m} m bis ins Tal!`) : trailLevel ? `Ziel bei ${TRAIL_D} m – noch ${Math.max(0,TRAIL_D-m)} m` : `Schaffst du mehr als ${best} m?`,
    subs: [...trickLines(), wishLine()],
    tip: TIPS[lastHit] || FACTS[(played0+wins)%FACTS.length]}));
  $('touch').textContent = 'Nochmal';
  resumeAt = canResume ? lastHut : 0; $('resume').innerHTML = `Ab der Hütte<small>bei ${lastHut} m</small>`; moreRides(canResume,descending() && !daily);
}
function finishTrail(){
  arrive();
  const flawless = hurtN===0; points += lives*50; if(flawless){ points += 100; flawN++; writeStore('almradl-flawless',flawN); }
  const rp = runPoints(); bank(); trailWins++; writeStore('almradl-trailwins',trailWins);
  if(TRAIL_D>best){ best = TRAIL_D; writeStore(bestKey(),TRAIL_D); }
  showMenu((flawless ? '🏅 Makelloser Trail!' : 'Trail geschafft!')+`\n${TRAIL_D} m geschafft${flawless ? ' · Abzeichen Nr. '+flawN : ''}`,'',winHtml({
    chips: [['',apples,'Äpfel'],['',rp,'Punkte'],['',trailWins,trailWins===1 ? 'Trail-Ziel' : 'Trail-Ziele']],
    more: [`❤ ${Math.max(0,lives)} von 3 Herzen übrig${flawless ? ', ohne Sturz +100' : ''}`, `Punkte gesamt: ${saved}`, wishLine(), trickLines()[1]],
    tip: FACTS[(trailWins+wins)%FACTS.length]}));
  $('touch').textContent = 'Nochmal'; moreRides(false,false);
}
