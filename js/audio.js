'use strict';
// Alm-X-Press · Töne und Umgebungsgeräusche
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
// Töne: small synth engine (no sound files): compressor + short alpine reverb, enveloped voices, ambient layers (wind, wheels, rain, birds, cowbells)
let audio = null, muted = false, bus = null, nbuf = null;
try{ muted = localStorage.getItem('almradl-mute')==='1'; }catch{}
function sound(){
  if(muted) return null;
  audio ||= new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended') audio.resume();
  if(!bus) buildBus(audio);
  return audio;
}
let volume = 0.85; try{ const v = parseFloat(localStorage.getItem('almradl-vol')); if(v>=0 && v<=1) volume = v; }catch{}
function masterGain(){ return 0.9*volume*volume/0.7225; }
function buildBus(a){
  const comp = a.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 20; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  const master = a.createGain(); master.gain.value = masterGain(); master.connect(comp); comp.connect(a.destination);
  const len = Math.floor(a.sampleRate*1.5), imp = a.createBuffer(2,len,a.sampleRate);   // generated impulse response: a small valley echo
  for(let c=0;c<2;c++){ const d = imp.getChannelData(c); let lp = 0; for(let i=0;i<len;i++){ lp += ((Math.random()*2-1)*Math.pow(1-i/len,2.8)-lp)*0.45; d[i] = lp; } }
  const conv = a.createConvolver(); conv.buffer = imp; const wet = a.createGain(); wet.gain.value = 0.32; conv.connect(wet); wet.connect(master);
  const dry = a.createGain(); dry.connect(master);
  nbuf = a.createBuffer(1,a.sampleRate*2,a.sampleRate); const nd = nbuf.getChannelData(0); for(let i=0;i<nd.length;i++) nd[i] = Math.random()*2-1;
  bus = {dry,conv,master};
}
function out(node,verb){ node.connect(bus.dry); if(verb>0){ const s = audio.createGain(); s.gain.value = verb; node.connect(s); s.connect(bus.conv); } }
function tone(freq,len,{type='sine',to=freq,vol=0.18,delay=0,attack=0.006,detune=0,verb=0.12,lp=0}={}){
  const a = sound(); if(!a) return;
  const t = a.currentTime+delay, g = a.createGain();
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+attack); g.gain.exponentialRampToValueAtTime(0.0008,t+len);
  let last = g; if(lp){ const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; g.connect(f); last = f; }
  for(const dt of (detune ? [-detune,detune] : [0])){
    const o = a.createOscillator(); o.type = type; o.detune.value = dt; o.frequency.setValueAtTime(freq,t);
    if(to!==freq) o.frequency.exponentialRampToValueAtTime(to,t+len);
    o.connect(g); o.start(t); o.stop(t+len+0.03);
  }
  out(last,verb);
}
function bell(freq,vol=0.1,delay=0,len=0.9){   // struck-metal partials (inharmonic), soft attack
  [[1,1],[2.76,0.45],[5.4,0.2],[8.9,0.08]].forEach(([r,k],i)=>tone(freq*r,len/(1+i*0.7),{vol:vol*k,delay,attack:0.003,verb:0.25}));
}
function noise(len,{vol=0.25,freq=900,delay=0,type='lowpass',to=0,q=0.7,attack=0.004,verb=0.05}={}){
  const a = sound(); if(!a) return;
  const t = a.currentTime+delay, src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = nbuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq,t); if(to) f.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+attack); g.gain.exponentialRampToValueAtTime(0.0008,t+len);
  src.connect(f); f.connect(g); out(g,verb); src.start(t,Math.random()*1.5,len+0.05);
}
let appleChain = 0, appleAt = 0;
const PENTA = [0,2,4,7,9,12,14,16];
const SFX = {
  jump(){ noise(0.22,{vol:0.07,freq:500,to:2400,type:'bandpass',q:1.2}); tone(280,0.18,{to:560,type:'triangle',vol:0.07,lp:2400}); },
  land(){ tone(120,0.16,{to:55,vol:0.3}); noise(0.14,{vol:0.16,freq:900,to:250}); },
  apple(){   // ascending pentatonic while apples come quickly one after another
    const now = performance.now(); appleChain = now-appleAt<1100 ? Math.min(appleChain+1,PENTA.length-1) : 0; appleAt = now;
    const f = 784*Math.pow(2,PENTA[appleChain]/12); tone(f,0.16,{type:'triangle',vol:0.1,verb:0.2}); tone(f*2,0.2,{vol:0.045,delay:0.045,verb:0.3});
  },
  whoosh(){ noise(0.2,{vol:0.1,freq:600,to:2600,type:'bandpass',q:1.1,verb:0.1}); },
  crash(){ tone(150,0.34,{to:42,vol:0.26}); noise(0.38,{vol:0.28,freq:1800,to:300}); noise(0.12,{vol:0.2,freq:3500,delay:0.06,type:'highpass'}); },
  splash(){ noise(0.35,{vol:0.2,freq:1200,to:3800,type:'bandpass',q:0.9,verb:0.15}); noise(0.18,{vol:0.1,freq:5000,delay:0.08,type:'highpass'}); },
  trick(){ [0,4,7,12].forEach((s,i)=>{ const f = 523*Math.pow(2,s/12); tone(f,0.2,{type:'triangle',vol:0.085,delay:i*0.065,verb:0.25}); }); bell(1568,0.04,0.2,0.6); },
  lost(){ tone(392,0.3,{to:262,type:'triangle',vol:0.1,lp:1800}); tone(311,0.4,{to:196,type:'triangle',vol:0.08,delay:0.14,lp:1500}); },
  beep(high){ if(high){ tone(880,0.4,{type:'triangle',vol:0.1,verb:0.2}); tone(1760,0.35,{vol:0.04,verb:0.3}); } else tone(440,0.16,{type:'triangle',vol:0.09,lp:2200}); },
  moo(bull){ const b = bull?105:150; tone(b,0.85,{to:b*0.8,type:'sawtooth',vol:0.05,attack:0.12,lp:520,verb:0.25,detune:6}); },
  crow(){ [0,0.2,0.4].forEach((d,i)=>tone(i===2?700:560+i*60,i===2?0.45:0.16,{to:i===2?400:800,type:'sawtooth',vol:0.035,delay:d,lp:2600,attack:0.01})); },
  boost(){ noise(0.6,{vol:0.16,freq:400,to:4200,type:'bandpass',q:1.1,verb:0.2}); tone(260,0.5,{to:900,type:'sawtooth',vol:0.05,lp:2200,attack:0.05,detune:8}); tone(1175,0.18,{type:'triangle',vol:0.07,delay:0.3}); },
  clack(){ tone(330,0.05,{type:'square',to:170,vol:0.07}); noise(0.06,{vol:0.13,freq:1800,to:600}); tone(290,0.05,{type:'square',to:150,vol:0.06,delay:0.08}); },
  drop(){ tone(560,0.28,{type:'triangle',to:190,vol:0.11}); noise(0.1,{vol:0.1,freq:1200,to:400,delay:0.05}); },
  hut(){ [0,4,7,12].forEach((st,i)=>bell(659*Math.pow(2,st/12),0.07,i*0.09,1.1)); },
  win(){   // brass-like fanfare in C major with bells on top
    [[0,0],[4,0.14],[7,0.28],[12,0.46]].forEach(([s,d],i)=>{ const f = 392*Math.pow(2,s/12); tone(f,i===3?0.9:0.26,{type:'sawtooth',vol:0.06,delay:d,lp:1700,attack:0.02,detune:7,verb:0.3}); });
    bell(1568,0.06,0.46,1.4); bell(2093,0.04,0.6,1.2);
  },
  cheer(){   // crowd at the finish: swelling murmur, applause, a few whooping voices
    noise(3.2,{vol:0.1,freq:900,to:1800,type:'bandpass',q:0.6,attack:0.5,verb:0.3});
    for(let i=0;i<46;i++) noise(0.035+Math.random()*0.03,{vol:0.05+Math.random()*0.05,freq:2200+Math.random()*2600,type:'highpass',delay:0.5+Math.random()*2.6,verb:0.2});
    [[330,0.15],[392,0.4],[440,0.62],[370,0.95]].forEach(([f,d])=>{ tone(f,0.55,{to:f*1.35,type:'sawtooth',vol:0.035,delay:d,lp:1100,attack:0.06,detune:9,verb:0.3}); tone(f*2,0.4,{to:f*2.6,vol:0.012,delay:d+0.03,lp:2400,verb:0.3}); });
  }
};
// Ambient layers: wind (louder up high and when fast), wheels on the ground, rain, now and then birds (low) and cowbells (meadow)
const amb = {};
function ambStart(){
  const a = sound(); if(!a || amb.on) return; amb.on = true;
  const mk = (type,freq,q)=>{ const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = nbuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(bus.dry); s.start(); return {f,g}; };
  amb.wind = mk('bandpass',500,0.5); amb.roll = mk('lowpass',700,0.7); amb.rain = mk('highpass',3500,0.5);
  amb.bird = 3; amb.bell = 6;
}
function ambTick(dt,under,altK,moving,onGround){
  if(muted || !audio){ return; }
  if(!amb.on) ambStart(); if(!amb.on) return;
  const t = audio.currentTime, sp = Math.min(1,speed/28), go = moving ? 1 : 0;
  amb.wind.g.gain.setTargetAtTime(go*(0.012+0.05*(1-altK)+0.035*sp)*(0.85+0.15*Math.sin(time*0.7)),t,0.4);
  amb.wind.f.frequency.setTargetAtTime(380+sp*900+(1-altK)*300,t,0.5);
  const rough = Math.min(1,(under?.shake||0.3)*2);
  amb.roll.g.gain.setTargetAtTime(go*(onGround?1:0)*sp*(0.025+0.06*rough),t,0.12);
  amb.roll.f.frequency.setTargetAtTime(350+rough*1700,t,0.2);
  amb.rain.g.gain.setTargetAtTime(go*rainLevel*(snowNow ? 0.008 : 0.045),t,0.6);
  if(!moving) return;
  amb.going = true;
  amb.bird -= dt; if(amb.bird<=0){ amb.bird = 2.5+Math.random()*5; if(altK>0.45 && rainLevel<0.3){ const f = 2400+Math.random()*1400, n = 2+Math.floor(Math.random()*3); for(let i=0;i<n;i++) tone(f*(1+i*0.06),0.07,{to:f*(1.18-i*0.05),vol:0.018,delay:i*0.09,verb:0.2}); } }
  amb.bell -= dt; if(amb.bell<=0){ amb.bell = 4+Math.random()*6; if(altK>0.2 && altK<0.65){ const f = 520+Math.random()*80; tone(f,0.22,{type:'square',vol:0.012,lp:2200,verb:0.3}); tone(f*1.5,0.3,{type:'square',vol:0.01,delay:0.05,lp:2200,verb:0.3}); } }
}
function ambStop(){   // pause, result card, menu, hidden tab: wind, wheels and rain fade out
  if(!amb.going || !audio) return; amb.going = false;
  for(const k of ['wind','roll','rain']) amb[k].g.gain.setTargetAtTime(0,audio.currentTime,0.25);
}
const SVG_ON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/></svg>', SVG_OFF = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M17 9.5l5 5M22 9.5l-5 5"/></svg>', SVG_PAUSE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>';
function hush(m){
  if(!audio) return;
  try{
    if(m){ if(bus) bus.master.gain.cancelScheduledValues(0), bus.master.gain.setValueAtTime(0,audio.currentTime); for(const k of ['wind','roll','rain']) if(amb[k]) amb[k].g.gain.setValueAtTime(0,audio.currentTime); audio.suspend(); }
    else { audio.resume(); if(bus) bus.master.gain.setValueAtTime(masterGain(),audio.currentTime); }
  }catch{}
}
function setMute(m){ muted = m; hush(m); $('mute').innerHTML = m ? SVG_OFF : SVG_ON; $('mute').setAttribute('aria-pressed',m?'true':'false'); try{ localStorage.setItem('almradl-mute',m?'1':'0'); }catch{} }
$('mute').onclick = ()=>{ setMute(!muted); if(!muted) SFX.apple(); };
setMute(muted);
function hurt(){
  if(shield>0){ shieldHits--; safe = 1.2; shieldFlash = 0.5; if(shieldHits<=0){ shield = 0; pop('🛡 Schild weg',900); } else pop('🛡 Schild hält, noch '+shieldHits,900); SFX.crash(); dustAt(x,y,10,0.9); return; }
  SFX.crash(); dustAt(x,y,10,0.9);
  if(!net.race){ lives--; hurtN++; serie = Math.max(0,(serieMult()-2)*3); }   // a fall costs one step of the series, not all of it   // im Rennen kostet ein Sturz nur Zeit
  if(lives===0 && rescueOn()){   // stages 1-3: the ride does not end, the bike is repaired and goes on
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
