'use strict';
// Alm-X-Press · Gegeneinander ohne Verbindung: Reihum auf einem Handy und Herausfordern per Link
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
// Both modes use the race track of net.js (net.race, same course from a seed) with net.local = true. Instead of a second phone a
// recorded ride is played back: net.replay = {name, time, lead, step, rec:[[s,x,y,duck,wheelie], …]}.
const ROUND_M = 300, ROUND_LEGS = 3, CHAL_M = 600, REC_STEP = 0.1;
let round = null, chal = null, goAct = null;   // goAct: what the big button does while one of these screens is open

// ---------- Aufzeichnen und Abspielen ----------
function recTick(){   // called once per frame after the bike has moved
  for(let t = net.rec.length*REC_STEP; t<=time; t = net.rec.length*REC_STEP) net.rec.push([Math.max(0,s-speed*(time-t)),x,y,duck>0,wheelie>0]);
}
function replayAt(r,t){   // position of the recorded ride t seconds after its start
  const end = FINISH_S, n = r.rec.length;
  if(t<=0) return [0,r.rec[0][1],0,false,false];
  if(t>=r.time) return [end+(t-r.time)*6,r.rec[n-1][1],0,false,false];   // rolls out behind the finish arch
  const i = Math.min(n-1,Math.floor(t/r.step)), a = r.rec[i], t0 = i*r.step, last = i===n-1, b = last ? [end,a[1],0] : r.rec[i+1], k = Math.min(1,(t-t0)/Math.max(0.001,last ? r.time-t0 : r.step));
  return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,!!a[3],!!a[4]];
}
function replayTick(){   // a head start (lead) shifts the ride: whoever has more of it is already on the way
  const t = (state==='count' && !resuming ? -count : time)-(net.lead||0)+(net.replay.lead||0), p = replayAt(net.replay,t);
  net.opp = {s:p[0],x:p[1],y:p[2],v:0,d:p[3],w:p[4]}; net.shownS = p[0]; net.shownX = p[1]; net.shownY = p[2];
}
function localRace(o){   // o: seed, m, girl, who, lead, replay, hint, done(run)
  net = {local:true,rec:[],lead:o.lead||0,replay:o.replay||null,who:o.who||'',hint:!!o.hint,done:o.done};
  sound(); view('card'); goAct = null; armBack();
  beginRace(o.seed,o.girl,o.m);
}
function localFinish(){
  const run = {name:net.who,time:Math.round(time*100)/100,lead:net.lead,step:REC_STEP,rec:net.rec,apples}; run.total = run.time-run.lead;
  screenText('Im Ziel!',''); net.done(run);
}
function card(title,html,button,act){
  $('menu').classList.remove('over','win','lose','pausing'); $('menubtn').hidden = true; moreRides(false,false);
  screenText(title,''); $('text').innerHTML = html; note(''); labels(button); view('card'); goAct = act; backReset();
}
const newSeed = () => Math.floor(Math.random()*1e9);
const leadOn = () => $('leadon').checked;
$('leadon').checked = readStore('almradl-lead')!=='0';
$('leadon').onchange = ()=>{ writeStore('almradl-lead',leadOn() ? '1' : '0'); };

let backArm = 0;   // leaving a round in the middle throws away everybody's points: ask first
$('back').onclick = ()=>{
  if(round && round.leg<ROUND_LEGS && (round.leg>0 || round.runs.length) && !backArm){ $('back').textContent = 'Runde abbrechen? Nochmal tippen'; backArm = setTimeout(backReset,3000); return; }
  backReset(); leave();
};
function backReset(){ clearTimeout(backArm); backArm = 0; $('back').textContent = 'Zurück'; }
function modes(){ goAct = null; screenText('Gegeneinander','Wie wollt ihr fahren?'); note(''); view('modes'); }
$('duo').onclick = modes; $('mDuo').onclick = lobby; $('mRound').onclick = players; $('mLink').onclick = linkStart;

// ---------- Reihum auf einem Handy: gleiche Strecke, Geist des bisher Schnellsten, drei Runden ----------
let names = readList('almradl-names').slice(0,6).map(t=>String(t).slice(0,12)); if(names.length<2) names = ['',''];
function namesDraw(){
  const box = $('plist'); box.textContent = '';
  names.forEach((t,i)=>{ const e = document.createElement('input'); e.maxLength = 12; e.value = t; e.placeholder = 'Name '+(i+1); e.setAttribute('aria-label','Name '+(i+1)); e.autocomplete = 'off'; e.oninput = ()=>{ names[i] = e.value; }; box.append(e); });
  $('pless').disabled = names.length<=2; $('pmore').disabled = names.length>=6;
}
$('pmore').onclick = ()=>{ if(names.length<6) names.push(''); namesDraw(); }; $('pless').onclick = ()=>{ if(names.length>2) names.pop(); namesDraw(); };
function players(){
  screenText('Reihum',`Alle fahren nacheinander dieselben ${ROUND_M} m, jeder gegen den Geist des Schnellsten. ${ROUND_LEGS} Runden, die Punkte zählen zusammen.`);
  note(''); namesDraw(); labels('Los geht’s'); view('players');
  goAct = ()=>{ writeStore('almradl-names',JSON.stringify(names)); roundNew(names.map((t,i)=>t.trim() || 'Spieler '+(i+1))); };
}
// The head start is remembered for each name, so a family does not begin at zero every evening. Players without a name are not remembered.
const leadKey = nm => /^Spieler \d$/.test(nm) ? '' : nm.toLowerCase();
function leadsLoad(list){
  const m = readJSON('almradl-leads',{}), l = list.map(nm=>clamp(Number(leadKey(nm) && Object.hasOwn(m,leadKey(nm)) && m[leadKey(nm)])||0,0,3)), low = Math.min(...l);
  return l.map(v=>v-low);   // a head start that everybody has is none
}
function leadsSave(r){
  const m = readJSON('almradl-leads',{}); r.names.forEach((nm,i)=>{ const k = leadKey(nm); if(k){ delete m[k]; m[k] = r.lead[i]; } });
  writeStore('almradl-leads',JSON.stringify(Object.fromEntries(Object.entries(m).slice(-30))));
}
function roundNew(list,lead){ round = {names:list,pts:list.map(()=>0),lead:lead || leadsLoad(list),leg:0}; roundLeg(); }
function roundLeg(){
  const n = round.names.length;
  round.seed = newSeed(); round.runs = []; round.order = round.names.map((_,i)=>(i+round.leg)%n);   // another player starts every time, because the later ones have seen the course
  roundPass('');
}
function roundPass(before){
  const r = round, i = r.order[r.runs.length], nm = r.names[i], bestRun = r.runs.slice().sort((a,b)=>a.total-b.total)[0], lead = leadOn() ? r.lead[i] : 0;
  card(`Runde ${r.leg+1} von ${ROUND_LEGS}`,before+`<div class="pass">${r.leg===0 && !r.runs.length ? 'Es beginnt' : 'Gib das Handy an'}<b>${esc(nm)}</b></div>`
    +(bestRun ? `<div class="sub">Zu schlagen: ${esc(bestRun.name)}, ${seconds(bestRun.total)}</div>` : '<div class="sub">Du gibst die Zeit vor.</div>')
    +(lead ? `<div class="sub">${esc(nm)} startet ${seconds(lead)} früher.</div>` : ''),
    nm+' fährt',()=>localRace({seed:r.seed,m:ROUND_M,girl:i%2===0,who:nm,lead,replay:bestRun,hint:r.leg===0,done:run=>{ run.i = i; r.runs.push(run); if(r.runs.length<r.names.length) roundPass(`<div class="sub"><b>${esc(nm)}: ${seconds(run.total)}</b></div>`); else roundEnd(); }}));
}
function roundEnd(){
  const r = round, runs = r.runs.slice().sort((a,b)=>a.total-b.total);
  runs.forEach((q,k)=>{ q.p = [3,2,1][k]||1; r.pts[q.i] += q.p; });
  if(leadOn()){ r.lead[runs[0].i] = Math.max(0,r.lead[runs[0].i]-0.5); { const l = runs[runs.length-1].i; r.lead[l] = Math.min(3,r.lead[l]+0.5); } leadsSave(r); }   // the last one starts half a second earlier next time
  r.leg++;
  const end = r.leg>=ROUND_LEGS, top = Math.max(...r.pts), winners = r.names.filter((_,i)=>r.pts[i]===top);
  const rows = (end ? runs.slice().sort((a,b)=>r.pts[b.i]-r.pts[a.i]) : runs).map((q,k)=>`<tr><td>${k+1}.</td><td>${esc(q.name)}</td><td>${seconds(q.total)}</td><td>+${q.p}</td><td><b>${r.pts[q.i]}</b></td></tr>`).join('');
  if(end){ SFX.win(); SFX.cheer(); confetti(120); }
  card(end ? (winners.length>1 ? 'Unentschieden!' : winners[0]+' gewinnt! 🏆') : `Runde ${r.leg}: ${runs[0].name}!`,
    `<table class="rtab"><tr><th></th><th></th><th>Zeit</th><th></th><th>Punkte</th></tr>${rows}</table>`+(runs.some(q=>q.lead) ? '<div class="sub">Zeiten mit Vorsprung gerechnet.</div>' : ''),
    end ? 'Nochmal' : `Runde ${r.leg+1}`,()=>{ if(end) roundNew(r.names,r.lead); else roundLeg(); });
}

// ---------- Herausfordern per Link: die eigene Fahrt steckt im Link, der andere fährt gegen den Geist ----------
// Layout (bytes): 1 format, 4 course fingerprint, 4 seed, 2 time in 1/100 s, 1 name length, name (UTF-8), then every half second two bytes:
// distance since the last sample in 0.1, and 7 bits lane + 1 bit "in the air". It stays behind the # of the address, so it never reaches a server.
const LSTEP = 0.5;
let nick = (readStore('almradl-nick')||'').slice(0,12);
$('nick').value = nick;
function nickSave(){ nick = $('nick').value.trim().slice(0,12); writeStore('almradl-nick',nick); }
function chalEncode(seed,run,name){
  const nm = new TextEncoder().encode(name).slice(0,40), b = [1]; for(const v of [COURSE,seed]) b.push(v>>>24&255,v>>>16&255,v>>>8&255,v&255);
  const cs = Math.round(run.time*100); b.push(cs>>8&255,cs&255,nm.length,...nm);
  let q = 0; for(let t=0;t<=run.time;t+=LSTEP){ const p = replayAt(run,t), d = Math.max(0,Math.min(255,Math.round(p[0]*10)-q)); q += d; b.push(d,Math.max(0,Math.min(127,Math.round((p[1]+3)*21)))|(p[2]>0.3 ? 128 : 0)); }
  return btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function chalDecode(text){   // anything can stand in a link: returns null unless every value is plausible
  try{
    if(text.length>1600 || !/^[\w-]+$/.test(text)) return null;
    const b = Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)), u32 = i=>((b[i]<<24)|(b[i+1]<<16)|(b[i+2]<<8)|b[i+3])>>>0;
    if(b[0]!==1 || b.length<16) return null;
    const time = (b[9]<<8|b[10])/100, nl = b[11], at = 12+nl, n = (b.length-at)/2;
    if(!(time>=20 && time<=300) || nl>40 || n!==Math.floor(time/LSTEP+1e-6)+1) return null;
    const name = new TextDecoder().decode(b.slice(12,at)).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,'').slice(0,12), rec = []; let q = 0;
    for(let i=0;i<n;i++){ q += b[at+2*i]; const v = b[at+2*i+1]; rec.push([q/10,(v&127)/21-3,v&128 ? 0.9 : 0,false,false]); }
    return {ok:u32(1)===COURSE,seed:u32(5),run:{name:name||'Dein Gegner',time,lead:0,step:LSTEP,rec,total:time}};
  }catch{ return null; }
}
function linkStart(){
  screenText('Herausfordern',`Fahr ${CHAL_M} m, so schnell du kannst. Danach schickst du einen Link: Der andere fährt gegen deinen Geist, wann er will.`);
  note(''); labels('Los geht’s'); view('link'); $('nick').value = nick;
  goAct = ()=>{ nickSave(); chal = {seed:newSeed(),mine:null,other:null}; chalRide(); };
}
function chalRide(){
  const c = chal, foe = c.other || c.mine;
  localRace({seed:c.seed,m:CHAL_M,girl:Math.random()<0.5,who:'',replay:foe,hint:!c.mine,done:run=>{
    const old = c.mine; if(!old || run.time<old.time){ run.name = 'dir selbst'; c.mine = run; }
    const o = c.other, won = o && run.time<o.time; if(won){ SFX.cheer(); confetti(80); }
    card(o ? (won ? 'Gewonnen! 🏆' : 'Knapp daneben') : 'Im Ziel!',
      `<div class="pass">Du<b>${seconds(run.time)}</b></div>`+(o ? `<div class="sub">${esc(o.name)}: ${seconds(o.time)}</div>` : '')+(old ? `<div class="sub">Deine beste Zeit: ${seconds(c.mine.time)}</div>` : ''),'Nochmal, gleiche Strecke',chalRide);
    $('chalshare').textContent = o ? 'Zurückfordern' : 'Herausforderung schicken'; $('chalshare').hidden = false;
  }});
}
$('chalshare').onclick = async()=>{
  const c = chal; if(!c || !c.mine) return;
  const url = `${location.origin}${location.pathname}#h=${chalEncode(c.seed,c.mine,nick)}`, text = `${nick || 'Ich'}: ${CHAL_M} m in ${seconds(c.mine.time)}. Schlag mich!`;
  try{ if(navigator.share) await navigator.share({title:'Alm-X-Press',text,url}); else { await navigator.clipboard.writeText(text+' '+url); note('Link kopiert.'); } }catch(e){ if(e?.name!=='AbortError') note('Teilen hat nicht geklappt.'); }
};
function chalOpen(){   // the game was opened with a challenge link
  if(!location.hash.startsWith('#h=') || ['run','count','pause'].includes(state)) return;
  const c = chalDecode(location.hash.slice(3));
  if(state==='splash') splashOff(); else leave();
  if(c && !c.ok){ screenText('Herausforderung','Diese Herausforderung stammt aus einer anderen Spielversion, die Strecke wäre nicht dieselbe. Bitte beide das Spiel aktualisieren.'); view('wait'); return; }   // the address keeps the link, so it works after the update
  history.replaceState(null,'',location.pathname+location.search);
  if(!c){ note('Der Link ist unvollständig.'); return; }
  chal = {seed:c.seed,mine:null,other:c.run};
  screenText(c.run.name+' fordert dich heraus!',`${CHAL_M} m in ${seconds(c.run.time)}. Du fährst dieselbe Strecke gegen den Geist.`); labels('Annehmen'); view('link'); $('nick').value = nick;
  goAct = ()=>{ nickSave(); chalRide(); };
}
addEventListener('hashchange',chalOpen); chalOpen();
