'use strict';
// PWA: offline cache plus update check. A new version is only offered (never forced); the notice appears while the menu is open, not during a ride.
// Version shown in the menu and settings: asked from the service worker that serves this page (= what is really installed)
function askVersion(w){ return new Promise(res=>{ if(!w) return res(''); const ch = new MessageChannel(); const t = setTimeout(()=>res(''),2000); ch.port1.onmessage = e=>{ clearTimeout(t); res(e.data && e.data.version || ''); }; try{ w.postMessage('VERSION',[ch.port2]); }catch{ res(''); } }); }
function showVersion(v,note){ for(const el of document.querySelectorAll('.appver')) el.textContent = v ? 'Version '+v+(note ? ' · '+note : '') : ''; }
async function readVersion(){
  let v = navigator.serviceWorker && navigator.serviceWorker.controller ? await askVersion(navigator.serviceWorker.controller) : '', note = '';
  if(!v){ try{ const t = await (await fetch('sw.js',{cache:'no-store'})).text(); v = (t.match(/const VERSION = '([^']+)'/)||[])[1] || ''; note = 'ohne Offline-Speicher'; }catch{} }
  showVersion(v,note);
}
window.addEventListener('load',()=>setTimeout(readVersion,300));
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  navigator.serviceWorker.addEventListener('controllerchange',()=>setTimeout(readVersion,200));
  let pending = null, dismissed = false, reloading = false, want = false;
  const box = document.getElementById('upd'), menu = document.getElementById('menu');
  const show = () => { if(!pending || dismissed){ box.hidden = true; return; } box.hidden = menu.hidden || menu.classList.contains('pausing'); };   // reloading would lose a paused ride
  setInterval(show,1000);
  document.getElementById('updgo').onclick = () => { want = true; box.hidden = true; if(pending) pending.postMessage('SKIP_WAITING'); else location.reload(); };
  document.getElementById('updno').onclick = () => { dismissed = true; box.hidden = true; };
  navigator.serviceWorker.addEventListener('controllerchange',() => { if(want && !reloading){ reloading = true; location.reload(); } });
  window.addEventListener('load',() => navigator.serviceWorker.register('sw.js').then(reg => {
    const offer = w => { pending = w; dismissed = false; show(); askVersion(w).then(v=>{ document.getElementById('updtxt').textContent = v ? 'Neue Version '+v+' bereit' : 'Neue Version bereit'; }); };
    if(reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener('updatefound',() => { const w = reg.installing; if(w) w.addEventListener('statechange',() => { if(w.state==='installed' && navigator.serviceWorker.controller) offer(w); }); });
    const check = () => { reg.update().catch(()=>{}); };
    document.addEventListener('visibilitychange',() => { if(!document.hidden) check(); });
    setInterval(check,20*60*1000);
    window.__swCheck = check;
  }).catch(()=>{}));
}
