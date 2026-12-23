'use strict';
// Alm-X-Press · Zwei Handys: Rennen gegen ein anderes Handy
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
// ---------- Zu zweit: Rennen gegen ein anderes Handy ----------
let FINISH = 600, FINISH_S = FINISH/0.6;   // Meter und dasselbe als Streckenposition (im Testmodus kürzer)
const TEST_CODE = '00000', TEST_FINISH = 150;
function setFinish(m){ FINISH = m; FINISH_S = m/0.6; }
const racePace = () => Math.min(26,12+s*0.01);
let net = {};                              // peer, conn, host, race, opp, ready …
const linked = () => net.conn?.open;
const send = msg => { if(linked()) net.conn.send(msg); };
const note = text => $('note').textContent = text;

function view(name){
  $('lobby').hidden = !['lobby','host','modes','players','link'].includes(name);
  $('modes').hidden = name!=='modes'; $('players').hidden = name!=='players'; $('nickbox').hidden = name!=='link'; $('chalshare').hidden = true;
  $('joinbox').hidden = name!=='lobby';
  $('invite').hidden = name!=='host';
  const buttons = ['main','ready','card','players','link'].includes(name);
  $('touch').hidden = !buttons;
  $('duo').hidden = name!=='main';
  $('back').hidden = name==='main';
  $('tricks').hidden = name!=='main'; $('levels').hidden = name!=='main';
  $('menu').hidden = false; $('menu').classList.toggle('sub',name!=='main');
}
function labels(prefix){ $('touch').textContent = prefix; }
function screenText(title,text){ $('title').textContent = title; $('text').textContent = text; $('rank').textContent = title==='Alm-X-Press' ? rankLine() : ''; }

const loaded = {};
const loadOne = url => new Promise((ok,fail)=>{
  const el = document.createElement('script'); el.src = url; el.onload = ok; el.onerror = fail; document.head.append(el);
});
const load = url => loaded[url] ||= loadOne(url).catch(e=>{ delete loaded[url]; throw e; });
// Die voreingestellten TURN-Adressen von PeerJS sind nicht erreichbar, darum nur STUN
const ICE = {config:{iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]}};
async function newPeer(id){
  log(`WebRTC ${window.RTCPeerConnection?'vorhanden':'FEHLT'}, ${isSecureContext?'sichere Seite':'KEINE sichere Seite'}, ${navigator.onLine?'online':'OFFLINE'}`);
  log(`Browser: ${navigator.userAgent}`);
  if(!window.RTCPeerConnection) throw 0;
  await load('peerjs.min.js').catch(e=>{ log('PeerJS konnte nicht geladen werden'); throw e; });
  log('PeerJS geladen, melde beim Vermittler an …');
  const peer = new window.Peer(id,window.PEER_OPTS||ICE);   // PEER_OPTS nur zum Testen
  peer.on('open',()=>log('beim Vermittler angemeldet'));
  peer.on('error',e=>log(`Fehler: ${e.type} – ${e.message}`));
  peer.on('disconnected',()=>log('Vermittler getrennt'));
  // z. B. nach dem Teilen des Links: wieder beim Vermittler anmelden
  peer.on('disconnected',()=>setTimeout(()=>{ if(!peer.destroyed && peer.disconnected) peer.reconnect(); },1000));
  return peer;
}
// Verbindungsprotokoll: Adresse mit ?debug öffnen. Zeigt Schritte und Verbindungsarten, keine IP-Adressen.
const DEBUG = new URLSearchParams(location.search).has('debug');
function log(text){
  if(!DEBUG) return;
  const line = `${(performance.now()/1000).toFixed(1).padStart(6)}  ${text}`;
  console.log('[Alm-X-Press]',line);
  $('log').hidden = false; $('log').textContent += line+'\n'; $('log').scrollTop = 1e6;
}
// Art eines Wegs ohne Adresse: z. B. "host udp (.local)"
function kind(candidate){
  const p = String(candidate||'').split(' ');
  return `${p[p.indexOf('typ')+1]} ${(p[2]||'').toLowerCase()}${/\.local$/.test(p[4]||'')?' (.local)':''}`;
}
function watch(conn){
  const pc = conn.peerConnection;
  if(!DEBUG || !pc) return log(pc ? '' : 'keine PeerConnection');
  const sent = new Set(); let got = 0;
  pc.addEventListener('icecandidate',e=>{
    const c = e.candidate?.candidate;
    if(c && !sent.has(kind(c))){ sent.add(kind(c)); log(`eigener Weg gefunden: ${kind(c)}`); }
    if(!e.candidate) log('Wegsuche fertig');
  });
  pc.addEventListener('icecandidateerror',e=>log(`Server nicht erreichbar: ${e.url||'?'} (${e.errorCode} ${e.errorText||''})`));
  pc.addEventListener('iceconnectionstatechange',()=>log(`Direktverbindung: ${pc.iceConnectionState}`));
  pc.addEventListener('signalingstatechange',()=>log(`Austausch: ${pc.signalingState}`));
  // mitschreiben, was vom anderen Gerät ankommt
  const add = pc.addIceCandidate.bind(pc), remote = pc.setRemoteDescription.bind(pc);
  pc.addIceCandidate = c=>{ got++; log(`vom Gegner erhalten: ${kind(c?.candidate)}`);
    return add(c).catch(e=>{ log(`Weg des Gegners abgelehnt: ${e.message}`); throw e; }); };
  pc.setRemoteDescription = d=>{ log(`vom Gegner erhalten: ${d.type}`);
    return remote(d).catch(e=>{ log(`${d.type} abgelehnt: ${e.message}`); throw e; }); };
  if(pc.remoteDescription) log(`vom Gegner erhalten: ${pc.remoteDescription.type}`);
  setTimeout(async()=>{
    if(conn.open) return;
    const pairs = [...(await pc.getStats()).values()].filter(r=>r.type==='candidate-pair').map(r=>r.state);
    log(`NACH 15 s OHNE VERBINDUNG: eigene Wege ${sent.size}, vom Gegner ${got}, Stand ${pc.signalingState}/${pc.iceGatheringState}/${pc.iceConnectionState}, Prüfpaare: ${pairs.join(', ')||'keine'}`);
    if(!sent.size) log('Dieses Gerät findet keinen eigenen Netzwerkweg: VPN, Firewall- oder Werbeblocker-App ausschalten.');
    log(`Browser: ${navigator.userAgent}`);
  },15000);
}
// Welcher Weg wurde genommen? host = im selben Netz, srflx = übers Internet direkt, relay = über Umleitung
async function route(conn){
  if(!DEBUG || !conn.peerConnection) return;
  const stats = await conn.peerConnection.getStats();
  for(const r of stats.values()) if(r.type==='candidate-pair' && r.nominated && r.state==='succeeded')
    log(`genutzter Weg: ich ${stats.get(r.localCandidateId)?.candidateType} / Gegner ${stats.get(r.remoteCandidateId)?.candidateType}`);
}
const NO_LINK = 'Keine Verbindung möglich. Prüfe das Internet, am besten beide Handys ins selbe WLAN.';

function leave(){
  backReset();
  const old = net; net = {}; goAct = null; round = chal = null; autoDrive = false; setFinish(600);
  clearTimeout(old.timer); old.conn?.close(); old.peer?.destroy();
  if(ghost) ghost.visible = false;
  state = 'menu'; reset(); pendingStart = 0; $('menu').classList.remove('over','win','lose','pausing'); $('menubtn').hidden = true; $('big').textContent = ''; $('pause').innerHTML = SVG_PAUSE;
  screenText('Alm-X-Press',''); $('text').innerHTML = INTRO; labels('Start'); note(''); view('main');
}
function lobby(){
  goAct = null; screenText('Zwei Handys',`Wer zuerst ${FINISH} m schafft, gewinnt. Ein Handy eröffnet das Rennen, das andere tritt bei.`);
  note(''); view('lobby');
}
async function host(tries=0,test=false){
  const me = net = {host:true,test};
  const code = test ? TEST_CODE : String(10000+Math.floor(Math.random()*90000));
  note('Rennen wird eröffnet …'); $('joinbox').hidden = true;
  try{
    const peer = await newPeer('almradl-'+code);
    if(net!==me) return peer.destroy();
    me.peer = peer;
    me.timer = setTimeout(()=>note(NO_LINK),15000);
    peer.on('open',()=>{
      if(net!==me) return;
      clearTimeout(me.timer);
      me.url = `${location.origin}${location.pathname}?r=${code}${DEBUG?'&debug':''}`;
      log(`Rennen ${code} eröffnet, warte auf Mitspieler`);
      screenText('Dein Rennen','Mit der Kamera des zweiten Handys scannen oder dort „Gegeneinander“, „Zwei Handys“ wählen und den Code eingeben:');
      $('codeshow').textContent = code; $('qr').textContent = ''; view('host'); note('Warte auf den Mitspieler …');
      load('qrcode.js').then(()=>{
        const qr = window.qrcode(0,'M'); qr.addData(me.url); qr.make();
        $('qr').innerHTML = qr.createSvgTag({cellSize:4,margin:8,scalable:true});
      }).catch(()=>{});
    });
    peer.on('connection',c=>{ if(net!==me || linked()) return c.on('open',()=>c.close()); bind(c); });
    peer.on('error',e=>{
      if(net!==me || me.conn) return;
        clearTimeout(me.timer);
      if(e.type==='unavailable-id' && tries<(test?8:3)){ peer.destroy(); if(test) note('Test: warte auf freien Platz …'); setTimeout(()=>{ if(net===me) host(tries+1,test); },test?2500:0); } else note(NO_LINK);
    });
  }catch{ if(net===me){ note(NO_LINK); $('joinbox').hidden = false; } }
}
async function join(code,test=false,tries=0){
  if(!/^\d{5}$/.test(code)) return note('Der Code hat 5 Ziffern.');
  clearTimeout(net.timer); net.peer?.destroy();
  const me = net = {host:false,test};
  note('Verbinde …');
  try{
    const peer = await newPeer();
    if(net!==me) return peer.destroy();
    me.peer = peer;
    me.timer = setTimeout(()=>{ if(!linked()){ log('nach 15 s keine Verbindung'); note(NO_LINK); } },15000);
    peer.on('open',()=>{ if(net===me && !me.conn) { log(`suche Rennen ${code}`); bind(peer.connect('almradl-'+code,{reliable:true})); } });
    peer.on('error',e=>{
      if(net!==me || linked()) return;
      me.conn = null; clearTimeout(me.timer);
      if(test && e.type==='peer-unavailable' && tries<30){ note('Test: suche Gerät A …'); peer.destroy(); setTimeout(()=>{ if(net===me) join(code,true,tries+1); },2000); return; }
      note(e.type==='peer-unavailable' ? 'Kein Rennen mit diesem Code gefunden.' : NO_LINK);
    });
  }catch{ if(net===me) note(NO_LINK); }
}
function bind(conn){
  const me = net;
  if(!me.host) me.conn = conn;   // the host takes a guest only once the link is really open: a failed attempt must not block the race for the next one
  else { note('Mitspieler meldet sich, Verbindung wird aufgebaut …'); setTimeout(()=>{ if(net===me && !linked()) note('Das hat nicht geklappt. Der Mitspieler kann es mit demselben Code nochmal versuchen.'); },15000); }
  log(me.host ? 'Mitspieler meldet sich, baue Verbindung auf' : 'baue Verbindung zum Mitspieler auf');
  watch(conn);
  conn.on('error',e=>log(`Verbindungsfehler: ${e.type||''} ${e.message}`));
  conn.on('open',()=>{
    log('VERBUNDEN'); setTimeout(()=>route(conn),500);
    if(net!==me || (me.conn!==conn && linked())) return conn.close();
    me.conn = conn; clearTimeout(me.timer); me.heard = performance.now();
    screenText('Verbunden!',`Gleiche Strecke für beide, wer zuerst ${net.test ? TEST_FINISH : FINISH} m schafft, gewinnt. Los geht's, sobald beide bereit sind.`);
    note(''); labels('Bereit'); view('ready'); send({t:'hi',c:COURSE});
  });
  conn.on('data',m=>{ if(net===me && me.conn===conn) receive(m); });
  conn.on('close',()=>{ if(net===me && me.conn===conn) lost(); });
}
// Fingerprint of the code that builds the course and sets the race pace: two phones with different game versions would ride different courses.
// Made from the source text, so nobody has to remember to raise a number.
const COURSE = (()=>{ let h = 7; const src = [seeded,newCast,activeKinds,coursePace,racePace,rowGap,fill,powBlocked,on,gate,spawnRow,spawnRow0,add,addSeesaw,addFlock,addTractor,addMilk,addGame,addWalker,addBrook,addStone,addLogBridge,addRamp,addDeck,addAmbient,JSON.stringify([FEATS,MOVERS,LOGLEN,PACE,PROG,[...FULLW],[...NOT_OBST],Object.entries(KINDS).map(([k,v])=>[k,v.w,v.d,v.h,v.long]),'race protocol 2'])].join('\n');
  for(let i=0;i<src.length;i++) h = Math.imul(h^src.charCodeAt(i),16777619); return h>>>0; })();
function versionClash(){
  const me = net; if(me.clash) return; me.clash = true; $('touch').hidden = true;
  const text = 'Auf den zwei Handys laufen verschiedene Spielversionen. Bitte auf beiden das Spiel schließen, neu öffnen und „Aktualisieren“ tippen.'; note(text);
  setTimeout(()=>{ if(net===me){ leave(); lobby(); note(text); } },800);   // a moment later, so that our own greeting still reaches the other phone
}
function lost(){
  if(!net.conn) return;
  log('Verbindung beendet oder 10 s nichts gehört');
  if(net.clash) return;
  if(net.race && net.otherTime){   // the other time is known: keep the result card, or let the rider finish the race
    const old = net; net = {race:true,gone:true,opp:old.opp,myTime:old.myTime,otherTime:old.otherTime};
    clearTimeout(old.timer); old.conn.close(); old.peer?.destroy();
    if(net.myTime) goneNote();
    return;
  }
  const done = net.myTime;
  leave(); lobby();
  note(done ? `Der Mitspieler ist weg. Deine Zeit: ${seconds(done)}.` : 'Die Verbindung zum Mitspieler ist abgebrochen.');
}
function goneNote(){ $('touch').hidden = true; note('Der Mitspieler ist weg.'); }   // no rematch possible, the result stays
function receive(m){
  net.heard = performance.now();
  if(net.clash || (['hi','ready','start'].includes(m?.t) && m.c!==COURSE)) return versionClash();
  if(m?.t==='ready'){ net.otherReady = true; if(!net.ready) note('Dein Mitspieler ist bereit.'); maybeStart(); }
  else if(m?.t==='start' && !net.host) { net.leadOn = !!m.lead; net.lead = clamp(+m.h||0,-3,3); beginRace(m.seed|0,!!m.girl,m.fin===TEST_FINISH ? TEST_FINISH : 600); }
  else if(m?.t==='pos') net.opp = {s:+m.s||0,x:+m.x||0,y:+m.y||0,v:+m.v||0,at:performance.now(),d:!!m.d,w:!!m.w};
  else if(m?.t==='finish'){ net.otherTime = +m.time; if(net.myTime) result(); }
}
function getReady(){
  net.ready = true; send({t:'ready',c:COURSE});
  $('touch').hidden = true; note('Warte auf den Mitspieler …');
  maybeStart();
}
function maybeStart(){
  if(!net.host || !net.ready || !net.otherReady) return;
  const seed = Math.floor(Math.random()*1e9);
  const me = Math.random()<0.5;   // der Mitspieler fährt immer als das andere
  const fin = net.test ? TEST_FINISH : 600;
  net.leadOn = leadOn(); if(!net.leadOn) net.lead = 0;
  send({t:'start',c:COURSE,seed,girl:!me,fin,lead:net.leadOn,h:-(net.lead||0)}); beginRace(seed,me,fin);
}
function beginRace(seed,isGirl,fin=600){
  setFinish(fin);
  Object.assign(net,{shownS:undefined,shownX:undefined,shownY:undefined,drawn:0,race:true,ready:false,otherReady:false,myTime:0,otherTime:0,opp:{s:0,x:0,y:0,d:false},away:0});
  reset(seed);
  setRider(!isGirl); makeGhost(); setRider(isGirl); finishArch.visible = true;
  ctlShow = !!net.hint; if(ctlShow){ $('ctlhint').innerHTML = '👆 <b>Ziehen</b> links/rechts: lenken · <b>⬆ Wisch hoch</b> oder tippen: springen · <b>⬇ Wisch runter</b>: ducken'; }
  if(!net.local && net.lead){ ctlShow = true; $('ctlhint').innerHTML = net.lead>0 ? `Du startest <b>${seconds(net.lead)}</b> früher` : `Dein Mitspieler startet <b>${seconds(-net.lead)}</b> früher`; }
  state = 'count'; count = 2.4+(net.local ? 0 : Math.max(0,-(net.lead||0))); $('menu').hidden = true; if(net.local) $('pause').innerHTML = SVG_PAUSE; else $('pause').textContent = '✕'; note(''); startArch.position.z = startArch.userData.z; startArch.visible = true;
}
// the game freezes in the background: in a two-phone race that time still counts
let hiddenAt = 0;
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) hiddenAt = net.race && !net.local && (state==='run' || state==='count') ? performance.now() : 0;
  else if(hiddenAt){ net.away += (performance.now()-hiddenAt)/1000; hiddenAt = 0; }
});
const seconds = t => t.toFixed(1).replace('.',',')+' s';
function finish(){
  popQ.length = 0; $('big').textContent = '';
  state = 'over'; SFX.win(); bank();
  if(net.local){ bike.visible = true; return localFinish(); }
  net.myTime = time+net.away-Math.max(0,net.lead||0);   // game time, so slow phones are not punished twice; minus the own head start
  send({t:'finish',time:net.myTime});
  bike.visible = true; $('big').textContent = '';
  if(net.otherTime) return result();
  screenText('Im Ziel!',`${seconds(net.myTime)}. Warte auf den Mitspieler …`); note(''); view('wait');
}
function result(){
  const a = net.myTime, b = net.otherTime, tie = Math.abs(a-b)<0.05;
  if(a<b){ SFX.win(); SFX.cheer(); }
  screenText(tie?'Unentschieden!':a<b?'Gewonnen! 🏆':'Knapp daneben',`Du: ${seconds(a)} · Mitspieler: ${seconds(b)} · 🍎 ${apples}`);
  if(net.leadOn && !tie) net.lead = clamp((net.lead||0)+(a<b ? -0.5 : 0.5),-3,3);   // both phones work it out from the same two times; the host's value counts
  const next = net.leadOn && net.lead ? (net.lead>0 ? `Bei der Revanche startest du ${seconds(net.lead)} früher.` : `Bei der Revanche startet dein Mitspieler ${seconds(-net.lead)} früher.`) : '';
  note((net.otherReady?'Dein Mitspieler will eine Revanche. ':'')+next); labels('Revanche'); view('ready'); if(net.gone) goneNote();
}

// Gegner: halb durchsichtiges Radl
let ghost = null;
// Gegner: durchsichtige Kopie vom Radl, so wie es gerade aussieht
function makeGhost(){
  if(ghost){ scene.remove(ghost); ghost.traverse(m=>{ if(m.isMesh) m.material.dispose(); }); }
  bike.rotation.set(0,0,0); bike.position.set(0,0,0); bike.visible = true;
  ghost = bike.clone(true);
  ghost.traverse(m=>{
    if(!m.isMesh) return;
    m.material = bendable(m.material.clone()); m.material.transparent = true;
    m.material.opacity = 0.45; m.material.depthWrite = false; m.castShadow = false;
  });
  scene.add(ghost);
}
// Zielbogen
const finishArch = new THREE.Group(); finishArch.visible = false; scene.add(finishArch);
for(const px of [-4.2,4.2]) part(finishArch,boxG,0x6b4a2b,0.35,6.6,0.35,px,3.3,0);
const banner = new THREE.Mesh(new THREE.PlaneGeometry(8.4,1.2),bendable(new THREE.MeshBasicMaterial({map:paint(448,64,g=>{
  g.fillStyle = '#c8442f'; g.fillRect(0,0,448,64);
  g.fillStyle = '#fff'; for(let i=0;i<16;i++){ g.fillRect(i*8,(i%2)*8,8,8); g.fillRect(320+i*8,48+(i%2)*8,8,8); }
  g.font = 'bold 46px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ZIEL',224,34);
})})));
banner.position.set(0,6.1,0); finishArch.add(banner);

// Dorf im Ziel: Häuser links und rechts der Strecke und eine Kirche am Ende, damit die Ankunft wie das Einfahren in ein Dorf wirkt (alles in einem Mesh, folgt dem Zielbogen)
const spireG = new THREE.ConeGeometry(0.5,1,4);
const villageSrc = new THREE.Group();
function house(x,z,W,D,H,wall,roof,side){
  const g = villageSrc, hw = W/2, top = 0.5+H, rise = Math.min(W*0.42,2.6), ov = 0.55, a = Math.atan2(rise+0.05,hw+ov), L = Math.hypot(hw+ov,rise+0.05)+0.1;
  part(g,boxG,0x8d8579,W+0.2,0.5,D+0.2,x,0.25,z,false);                       // stone base
  part(g,boxG,wall,W,H,D,x,0.5+H/2,z,false);                                    // walls
  for(const sx of [-1,1]){ const m = part(g,boxG,roof,L,0.16,D+0.9,x+sx*(hw+ov)/2,top+(rise-0.05)/2+0.04,z,false); m.rotation.z = -sx*a; }   // two roof slopes
  part(g,boxG,0x3a2f2a,0.3,0.22,D+0.95,x,top+rise+0.06,z,false);              // ridge cap
  for(const e of [-1,1]) part(g,triG,wall,W/0.866,rise/0.75,0.06,x,top+rise*0.25/0.75*1.0,z+e*D/2,false);   // gable walls
  part(g,boxG,0x7a6a5a,0.55,1.3,0.55,x+side*hw*0.4,top+rise*0.8,z-D*0.25,false);   // chimney
  const wx = x-side*(hw+0.03), n = Math.max(2,Math.floor(D/2.4));
  for(let i=0;i<n;i++){ const wz = z-D/2+D*(i+0.5)/n, door = n>2 && i===Math.floor(n/2);
    if(door){ part(g,boxG,0x5b3a1f,0.06,1.8,1.0,wx,0.5+0.9,wz,false); continue; }
    part(g,boxG,0xf8f4e8,0.05,1.1,0.9,wx,0.5+H*0.58,wz,false); part(g,boxG,0x2c3d52,0.07,0.9,0.7,wx-side*0.01,0.5+H*0.58,wz,false);   // window
    part(g,boxG,0xc8442f,0.2,0.16,0.9,wx-side*0.1,0.5+H*0.58-0.62,wz,false);   // flower box
  }
}
function church(x,z){   // village church with an onion-dome tower, ochre tower with white corners, clock, pale nave with grey roof and an entrance porch (the road is on the +x side)
  const g = villageSrc, W = 7.2, D = 11, H = 5.4, hw = W/2, rise = 2.6, top = 0.5+H, ov = 0.5, a = Math.atan2(rise+0.05,hw+ov), L = Math.hypot(hw+ov,rise+0.05)+0.1;
  const wall = 0xf6f0de, trim = 0xe9c75e, dark = 0x2c3d52, ochre = 0xe8c25a;
  part(g,boxG,0x8d8579,W+0.2,0.5,D+0.2,x,0.25,z,false);                                  // stone base
  part(g,boxG,wall,W,H,D,x,0.5+H/2,z,false);                                              // nave
  part(g,boxG,trim,W+0.12,0.35,D+0.12,x,top-0.18,z,false);                                // yellow band under the roof
  for(const sx of [-1,1]){ const m = part(g,boxG,0x6e6558,L,0.16,D+0.9,x+sx*(hw+ov)/2,top+(rise-0.05)/2+0.04,z,false); m.rotation.z = -sx*a; }   // roof
  part(g,boxG,0x4a4238,0.3,0.22,D+0.95,x,top+rise+0.06,z,false);
  for(const e of [-1,1]) part(g,triG,wall,W/0.866,rise/0.75,0.06,x,top+rise*0.25/0.75,z+e*D/2,false);
  for(let i=0;i<4;i++){ const wz = z-D/2+D*(i+0.5)/4, wx = x+hw+0.03;                   // tall windows with round ones above
    part(g,boxG,0xffffff,0.05,1.9,1.05,wx,0.5+2.3,wz,false); part(g,boxG,dark,0.07,1.65,0.8,wx+0.01,0.5+2.3,wz,false);
    part(g,cylG,0xffffff,0.72,0.05,0.72,wx,top-0.95,wz,false).rotation.z = Math.PI/2; part(g,cylG,dark,0.52,0.07,0.52,wx+0.01,top-0.95,wz,false).rotation.z = Math.PI/2; }
  const px = x+hw+0.8, pz = z-D*0.2;                                                      // entrance porch
  part(g,boxG,wall,1.6,2.9,2.3,px,0.5+1.45,pz,false); part(g,boxG,0x6e6558,2.0,0.16,2.8,px,0.5+3.0,pz,false);
  part(g,boxG,0x5b3a1f,0.07,1.9,1.15,px+0.82,0.5+0.95,pz,false); part(g,cylG,0x5b3a1f,1.15,0.07,1.15,px+0.82,0.5+1.9,pz,false).rotation.z = Math.PI/2;
  const tx = x+0.3, tz = z+D/2+1.9, TW = 3.8, TH = 11.5;                                 // tower at the near end of the nave
  part(g,boxG,0x8d8579,TW+0.2,0.5,TW+0.2,tx,0.25,tz,false);
  part(g,boxG,ochre,TW,TH,TW,tx,0.5+TH/2,tz,false);
  for(const sx of [-1,1]) for(const sz of [-1,1]) part(g,boxG,0xf6f0de,0.32,TH+0.02,0.32,tx+sx*(TW/2-0.1),0.5+TH/2,tz+sz*(TW/2-0.1),false);   // white corner stones
  part(g,boxG,0xf6f0de,TW+0.25,0.3,TW+0.25,tx,0.5+TH*0.62,tz,false); part(g,boxG,0xf6f0de,TW+0.3,0.35,TW+0.3,tx,0.5+TH-0.1,tz,false);   // bands
  for(const [fx,fz] of [[1,0],[0,1],[-1,0],[0,-1]]){ const cx = tx+fx*(TW/2+0.03), cz = tz+fz*(TW/2+0.03), w = fx ? [0.07,1.5,0.9] : [0.9,1.5,0.07];
    part(g,boxG,0xffffff,w[0]+0.02,w[1]+0.2,w[2]+0.2,cx,0.5+TH*0.8,cz,false); part(g,boxG,0x1d1d1a,...w,cx+fx*0.01,0.5+TH*0.8,cz+fz*0.01,false); }   // belfry openings
  for(const [fx,fz] of [[1,0],[0,1]]){ const cx = tx+fx*(TW/2+0.04), cz = tz+fz*(TW/2+0.04);   // clock faces
    const d = part(g,cylG,0xf8f4e8,1.5,0.06,1.5,cx,0.5+TH*0.46,cz,false); if(fx) d.rotation.z = Math.PI/2; else d.rotation.x = Math.PI/2;
    part(g,boxG,0x2b2b28,fx?0.08:0.08,fx?0.55:0.08,fx?0.08:0.55,cx+fx*0.04,0.5+TH*0.46+(fx?0.22:0),cz+fz*0.04,false); part(g,boxG,0x2b2b28,fx?0.08:0.4,0.08,fx?0.4:0.08,cx+fx*0.04,0.5+TH*0.46,cz+fz*0.04,false); }
  const oy = 0.5+TH;                                                                      // onion dome, lantern, small onion, spire, cross
  part(g,boxG,0x4a3a2f,TW+0.3,0.3,TW+0.3,tx,oy+0.1,tz,false);
  part(g,ballG,0x8a5538,3.5,3.7,3.5,tx,oy+1.9,tz,false); part(g,ballG,0xa06a44,3.1,3.2,3.1,tx,oy+1.95,tz,false);
  part(g,boxG,0xf6f0de,1.1,1.1,1.1,tx,oy+4.1,tz,false); part(g,ballG,0x8a5538,1.4,1.7,1.4,tx,oy+5.3,tz,false);
  part(g,spireG,0x6b4a3a,0.8,1.8,0.8,tx,oy+6.7,tz,false); part(g,ballG,0xe6b50c,0.4,0.4,0.4,tx,oy+7.7,tz,false);
  part(g,boxG,0xe6b50c,0.1,1.0,0.1,tx,oy+8.4,tz,false); part(g,boxG,0xe6b50c,0.5,0.1,0.1,tx,oy+8.5,tz,false);
}
[[1,22,6.4,7,3.4,0xf0e6cf,0x8c3f2a],[1,0,5.6,6.5,3.2,0xe8d3a0,0x5b4d44],[1,-24,7,8,3.6,0xf5f1e6,0x8c3f2a],[1,-52,6,7,3.4,0xe7bfae,0x6a3322],[1,-80,6.6,7.5,3.4,0xf0e6cf,0x5b4d44],
 [-1,12,6,7,3.3,0xe9eef0,0x6a3322],[-1,-36,5.6,6.5,3.2,0xf0e6cf,0x5b4d44]].forEach(([sd,z,W,D,H,wall,roof])=>house(sd*(7.6+W/2),z,W,D,H,wall,roof,sd));
church(-11.2,-16);
for(const sd of [-1,1]) for(let z=30;z>-95;z-=5) part(villageSrc,boxG,0x6b4a2b,0.12,0.8,3.8,sd*5.4,0.4,z,false);   // garden fences along the road
const village = bake(villageSrc); village.visible = false; scene.add(village);

// Almhütten als Etappenziele im Abstieg: Bogen über der Strecke plus Hütte am Rand; wer durchfährt, bekommt Punkte und ein Herz zurück
const huts = HUT_D.map((_,hi)=>{
  const g = new THREE.Group(); g.visible = false; scene.add(g);
  for(const px of [-4.2,4.2]) part(g,boxG,0x6b4a2b,0.35,6.6,0.35,px,3.3,0);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(8.4,1.2),bendable(new THREE.MeshBasicMaterial({map:paint(448,64,c=>{
    c.fillStyle = '#d99a2b'; c.fillRect(0,0,448,64);
    c.fillStyle = '#fff'; for(let i=0;i<16;i++){ c.fillRect(i*8,(i%2)*8,8,8); c.fillRect(320+i*8,48+(i%2)*8,8,8); }
    c.font = 'bold 42px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4a2f1c'; c.fillText('ALMHÜTTE',224,34);
  })})));
  b.position.set(0,6.1,0); g.add(b);
  const h = new THREE.Group(); h.position.set(8.2,0,-3); h.rotation.y = -0.35; g.add(h);   // the hut beside the road
  buildHut(h,[1,0,2][hi],{rooster:hi===2});
  if(hi!==1) fencePigs(g,1,5.7,-3.4);   // pigs straight behind the road fence
  part(h,cylG,0x6b4a2b,0.05,2.6,0.05,1.9,3.0,0,false); part(h,boxG,0xffffff,0.26,1.5,0.03,2.03,3.55,0,false); part(h,boxG,0xd8231c,0.26,1.5,0.03,2.29,3.55,0,false); part(h,ballG,0xd9b24a,0.09,0.09,0.09,1.9,4.34,0,false);   // Tyrolean flag: white and red, hanging from the pole
  return g;
});

// Startbogen: steht beim Countdown vor dem Rad und bleibt dann hinter dir zurück
const startArch = new THREE.Group(); startArch.visible = false; scene.add(startArch);
for(const px of [-4.2,4.2]) part(startArch,boxG,0x6b4a2b,0.35,6.6,0.35,px,3.3,0);
const startBanner = new THREE.Mesh(new THREE.PlaneGeometry(8.4,1.2),bendable(new THREE.MeshBasicMaterial({map:paint(448,64,g=>{
  g.fillStyle = '#2f6b45'; g.fillRect(0,0,448,64);
  g.fillStyle = '#fff'; for(let i=0;i<16;i++){ g.fillRect(i*8,(i%2)*8,8,8); g.fillRect(320+i*8,48+(i%2)*8,8,8); }
  g.font = 'bold 46px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('START',224,34);
})})));
startBanner.position.set(0,6.1,0); startArch.add(startBanner);
startArch.userData.z = -9;

// Jedes Bild: Position schicken, Gegner zeichnen, Verbindung überwachen
function duoFrame(now){
  if(!net.race){
    if(descending()){ finishArch.position.z = -(DESC_S-s); finishArch.visible = state!=='menu' && finishArch.position.z>-100 && finishArch.position.z<6; village.position.z = finishArch.position.z; village.visible = state!=='menu' && finishArch.position.z>-190 && finishArch.position.z<45;
      huts.forEach((g,i)=>{ g.position.z = -(HUT_D[i]/0.6-s); g.visible = state!=='menu' && g.position.z>-110 && g.position.z<8; }); }
    else { huts.forEach(g=>{ g.visible = false; }); village.visible = false; }
    return;
  }
  finishArch.position.z = -(FINISH_S-s);
  finishArch.visible = finishArch.position.z>-100 && finishArch.position.z<6; village.position.z = finishArch.position.z; village.visible = finishArch.position.z>-190 && finishArch.position.z<45;
  if(net.replay) replayTick();
  // zwischen den Meldungen (alle 0,1 s) mit seinem Tempo weiterfahren, Abweichungen sanft ausgleichen
  const o = net.opp, ahead = o.s + (o.v||0)*Math.min(0.3,o.at ? (now-o.at)/1000 : 0);
  const step = Math.min(0.1,(now-(net.drawn||now))/1000); net.drawn = now;
  if(net.shownS===undefined || Math.abs(ahead-net.shownS)>15) net.shownS = ahead;
  net.shownS += (o.v||0)*step; net.shownS += (ahead-net.shownS)*Math.min(1,step*8);
  net.shownY = (net.shownY??o.y) + (o.y-(net.shownY??o.y))*Math.min(1,step*15);
  const gz = -(net.shownS-s);
  ghost.visible = (linked() || !!net.replay) && gz>-80 && gz<4.5;
  const a = ghost.rotation.x += ((o.w?0.8:0)-ghost.rotation.x)*Math.min(1,step*12), gx = (net.shownX??o.x)+(o.x-(net.shownX??o.x))*Math.min(1,step*12); net.shownX = gx;
  ghost.rotation.order = 'YXZ'; ghost.rotation.y = a*0.85;
  tip(ghost,a,gx,net.shownY); ghost.position.z += gz;
  ghost.scale.y = o.d ? 0.75 : 1;
}
setInterval(()=>{
  if(!linked()) return;
  if(net.race) send({t:'pos',s,x,y,v:speed,d:duck>0,w:wheelie>0}); else send({t:'ping'});
  if(performance.now()-net.heard>10000) lost();
},100);

const INTRO = $('text').innerHTML;
$('host').onclick = ()=>host();
$('join').onclick = ()=>join($('code').value.trim());
$('testA').onclick = ()=>host(0,true);
$('testB').onclick = ()=>{ join(TEST_CODE,true); autoDrive = true; };
$('share').onclick = async()=>{
  try{
    if(navigator.share) await navigator.share({title:'Alm-X-Press',text:'Fahr mit mir um die Wette!',url:net.url});
    else { await navigator.clipboard.writeText(net.url); note('Link kopiert.'); }
  }catch{}
};
reset();
const invited = new URLSearchParams(location.search).get('r');
if(invited){ lobby(); $('code').value = invited; join(invited); history.replaceState(null,'',location.pathname); }
// Startbildschirm: Fahrerin im Wheelie vor den Bergen, Tippen führt ins Menü
function splashOn(){ state = 'splash'; $('menu').hidden = true; $('splash').hidden = false; $('hud').style.visibility = 'hidden'; $('pause').style.visibility = 'hidden'; }
function splashOff(){ if(state!=='splash') return; state = 'menu'; $('splash').hidden = true; $('menu').hidden = false; $('hud').style.visibility = ''; $('pause').style.visibility = ''; try{ SFX.beep(false); }catch{} }
$('splash').onclick = splashOff;
if(!invited) splashOn();
