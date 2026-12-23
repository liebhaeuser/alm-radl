'use strict';
// Alm-X-Press · Sammelbuch: Tiere und Pflanzen der Alpen
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
// ---- Sammelbuch: Tiere und Pflanzen der Alpen, werden beim Fahren entdeckt ----
const BOOK = [
  {id:'f_murmel',n:'Murmeltier',e:'🐹',f:'Pfeift bei Gefahr und hält bis zu sechs Monate Winterschlaf.',w:'Almwiesen und Geröll, 1.500–3.000 m',req:1},
  {id:'f_gams',n:'Gämse',e:'⛰️',f:'Klettert sicher in steilen Felswänden; die Hörner sind hakenförmig gebogen.',w:'Felsen und Bergwälder',req:3},
  {id:'f_steinbock',n:'Alpensteinbock',e:'🏔️',f:'Die Männchen tragen bis zu einen Meter lange Hörner. Es gab fast keine mehr, heute leben sie wieder in den Alpen.',w:'Felsen über der Baumgrenze',req:4},
  {id:'f_adler',n:'Steinadler',e:'🦅',f:'Spannweite etwa zwei Meter. Er jagt gern Murmeltiere und nistet in Felswänden.',w:'Hoch am Himmel über den Bergen',req:3},
  {id:'f_reh',n:'Reh',e:'🦌',f:'Scheu und flink; beim Fluchtsprung leuchtet der helle Fleck am Hinterteil.',w:'Waldränder und Wiesen',req:2},
  {id:'f_hirsch',n:'Rothirsch',e:'🦌',f:'Im Herbst röhren die Männchen. Das Geweih fällt im Winter ab und wächst jedes Jahr neu.',w:'Bergwälder und Almen',req:3},
  {id:'f_kuh',n:'Kuh',e:'🐄',f:'Viele Kühe verbringen den Sommer auf der Alm; aus ihrer Milch wird Bergkäse. Im Herbst geht es beim Almabtrieb zurück ins Tal.',w:'Almweiden'},
  {id:'f_ziege',n:'Hausziege',e:'🐐',f:'Klettert fast so gut wie die Gämse. Aus ihrer Milch macht man Ziegenkäse.',w:'Almweiden und Bergbauernhöfe',req:1},
  {id:'f_schaf',n:'Schaf',e:'🐑',f:'Weidet auch an steilen Hängen. Im Herbst wird es von der Alm ins Tal geholt.',w:'Almweiden'},
  {id:'f_auerhahn',n:'Auerhahn',e:'🐦',f:'Der größte Hühnervogel der Alpen. Im Frühjahr balzt der Hahn im Bergwald mit gefächertem Schwanz. Er ist sehr scheu und streng geschützt.',w:'Lichte Bergwälder, 1.000–1.800 m'},
  {id:'f_baer',n:'Braunbär',e:'🐻',f:'In den Alpen ist er sehr selten geworden. Er frisst vor allem Beeren, Wurzeln und Gras und hält im Winter Winterruhe.',w:'Bergwälder und Almen'},
  {id:'f_luchs',n:'Luchs',e:'🐈',f:'Die größte Wildkatze Europas erkennst du an den Pinselohren. Er jagt leise in der Dämmerung, Menschen sieht er fast nie.',w:'Felsige Bergwälder'},
  {id:'f_schwein',n:'Hausschwein',e:'🐖',f:'Auf Almen und Bergbauernhöfen suhlen sich Schweine gern im Schlamm. Das schützt ihre Haut vor Sonne und Insekten.',w:'Bei den Almhütten'},
  {id:'edel',n:'Edelweiß',c:'#f4f2e6',f:'Weiße Haare schützen vor Kälte und Wind. Streng geschützt – nur anschauen und fotografieren!',w:'Felsen und Steinrasen, ab 1.800 m',how:'Schwebt als Bonusblume auf der Strecke – fahr hindurch!'},
  {id:'frue',n:'Frühlings-Enzian',c:'#1f5fd6',f:'Leuchtend blau, blüht gleich nach der Schneeschmelze. Geschützt.',w:'Wiesen und Rasen, bis 2.200 m',z:0},
  {id:'aster',n:'Alpen-Aster',c:'#8a55c8',f:'Violette Blüten mit gelber Mitte, wächst auf Matten und Felsen.',w:'Felsen und Matten, 1.800–2.200 m',z:0},
  {id:'gent',n:'Kochs Enzian',c:'#1a3fb8',f:'Die tiefblauen Trichter sitzen fast ohne Stängel am Boden. Geschützt.',w:'Bergwiesen, um 1.600 m',z:1},
  {id:'arnica',n:'Arnika',c:'#f7bf16',f:'Gelbe Blüten; als Heilpflanze für Salben bekannt. Geschützt.',w:'Bergwiesen, um 1.600 m',z:1},
  {id:'kuh',n:'Alpen-Küchenschelle',c:'#f2e27a',f:'Blüht weiß bis gelb; danach wächst ein zotteliger Haarschopf. Geschützt, leicht giftig – nicht anfassen.',w:'Bergwiesen, um 1.600 m',z:1},
  {id:'silber',n:'Silberdistel',c:'#c9ccd0',f:'Stachelig und silbrig; bei Nässe schließt sich die Blüte. Geschützt.',w:'Bergwiesen, um 1.600 m',z:1},
  {id:'verg',n:'Alpen-Vergissmeinnicht',c:'#6fb4ee',f:'Himmelblaue Blütchen mit gelbem Auge.',w:'Bergwiesen, um 1.600 m',z:1},
  {id:'rose',n:'Rostblättrige Alpenrose',c:'#d6335a',f:'Rosa-rote Blüten im Sommer. Der Strauch ist giftig, Weidetiere lassen ihn stehen.',w:'Um die Baumgrenze, 1.800–2.200 m',z:1},
  {id:'troll',n:'Trollblume',c:'#ffcf1a',f:'Goldgelbe Kugelblüten auf feuchten Bergwiesen.',w:'Feuchte Wiesen im Bergwald',z:2},
  {id:'martag',n:'Türkenbund-Lilie',c:'#b95a9a',f:'Die zurückgerollten Blütenblätter erinnern an einen Turban. Geschützt.',w:'Bergwald und Waldwiesen',z:2},
  {id:'nigri',n:'Schwarzes Männertreu',c:'#4a1418',f:'Kleine, fast schwarze Blüte mit Vanilleduft. Eine seltene Orchidee, geschützt.',w:'Bergwiesen und Magerrasen',z:2},
  {id:'butter',n:'Scharfer Hahnenfuß',c:'#ffd21c',f:'Glänzend gelb, die „Butterblume“ der Wiesen. Nicht essen – leicht giftig, Kühe lassen sie stehen.',w:'Wiesen im Tal',z:3},
  {id:'marg',n:'Margerite',c:'#fbfbf6',f:'Weiße Strahlen um eine gelbe Mitte.',w:'Wiesen im Tal',z:3},
  {id:'gera',n:'Wiesen-Storchschnabel',c:'#d8232f',f:'Rote bis violette Blüten; die Frucht sieht aus wie ein langer Vogelschnabel.',w:'Wiesen im Tal',z:3},
];
const BOOKZONE = ['ganz oben (Fels)','Almwiese','Bergwald','Tal'];
const BICON = {f_murmel:"marmot",f_gams:"chamois",f_steinbock:"ibex",f_adler:"eagle",f_reh:"roe",f_hirsch:"stag",f_kuh:"cow",f_ziege:"goat",f_schaf:"sheep",f_auerhahn:"capercaillie",f_baer:"bear",f_luchs:"lynx",f_schwein:"pig"};   // pictures for stamps and book (animals rendered from the game models, flowers drawn)
const iconSrc = id => 'data:image/webp;base64,'+ICON64[BICON[id]||id];
const ICONIMG = {}; for(const b of BOOK){ const im = new Image(); im.src = iconSrc(b.id); ICONIMG[b.id] = im; im.decode?.().catch(()=>{}); }

const BOOKK = {marmot:'f_murmel',chamois:'f_gams',ibex:'f_steinbock',roe:'f_reh',stag:'f_hirsch',cow:'f_kuh',sheep:'f_schaf',goat:'f_ziege',capercaillie:'f_auerhahn',bear:'f_baer',lynx:'f_luchs'};
const ZONEFLORA_ALL = [['frue','aster'],['gent','arnica','kuh','silber','verg','rose'],['troll','martag','nigri'],['butter','marg','gera']];
let zoneCache, zoneWins;   // rebuilt only when wins changes: zoneFlora() runs every frame
const zoneFlora = n => {
  if(zoneWins!==wins){ zoneWins = wins; const v = new Set(FLORA.flatMap(z=>z.slice(0,2+wins).map(a=>a[0]))); zoneCache = ZONEFLORA_ALL.map(l=>l.filter(i=>i==='rose' || v.has(i))); }
  return zoneCache[n];
};
let bookSeen = new Set(), eagleT = 0; try{ bookSeen = new Set(JSON.parse(localStorage.getItem('almradl-book')||'[]')); }catch{}
function bookDone(){ return BOOK.filter(b=>b.id.startsWith('f_') ? (bookStars()[b.id]||0)>=3 : bookSeen.has(b.id)).length; }
function bookBtn(){ const b = document.getElementById('bookbtn'); if(b) b.innerHTML = '📖 Sammelbuch ('+bookDone()+'/'+BOOK.length+')'+(bookNew.size ? ' <i class="dot"></i>' : ''); }
let starsMem = null;
function bookStars(){   // cached in memory (works without localStorage); values clamped to 0..3
  if(!starsMem){ try{ starsMem = JSON.parse(localStorage.getItem('almradl-stars')||'{}')||{}; }catch{ starsMem = {}; }
    for(const k of Object.keys(starsMem)) starsMem[k] = Math.max(0,Math.min(3,+starsMem[k]||0));
  }
  return starsMem;
}
// "Ich suche": one entry can be chosen; two of the up to four marks of a ride then belong to it
let wish = '', wishN = 0; try{ wish = localStorage.getItem('almradl-wish')||''; }catch{}
const wishDone = id => id.startsWith('f_') ? (bookStars()[id]||0)>=3 : bookSeen.has(id);
const wishOpen = () => !!wish && BOOK.some(b=>b.id===wish) && !wishDone(wish);
function wishSet(id){ wish = id; try{ localStorage.setItem('almradl-wish',id); }catch{} }
function wishNext(){   // entry is full: go on with the one that has the most marks
  const c = BOOK.filter(b=>!wishDone(b.id) && (bookSeen.has(b.id) || plantSeen.has(b.id))).sort((a,b)=>(bookStars()[b.id]||0)-(bookStars()[a.id]||0)); wishSet(c.length ? c[0].id : '');
}
const wishLine = () => wishOpen() ? `🔍 Gesucht: ${BOOK.find(b=>b.id===wish).n} ${bookStars()[wish]||0}/3` : '';
function bookSaveStars(){ try{ localStorage.setItem('almradl-stars',JSON.stringify(starsMem)); }catch{} }
let plantSeen = new Set(); try{ plantSeen = new Set(JSON.parse(localStorage.getItem('almradl-plseen')||'[]')); }catch{}
function plantSee(ids){   // plants become collectable once you have ridden through their zone; three marks fill the book entry
  const nw = ids.filter(i=>!bookSeen.has(i) && !plantSeen.has(i)); if(!nw.length) return;
  nw.forEach(i=>plantSeen.add(i)); try{ localStorage.setItem('almradl-plseen',JSON.stringify([...plantSeen])); }catch{}
  if(!net.race) pop('🌼 Neu gesehen: '+BOOK.find(b=>b.id===nw[0]).n+(nw.length>1 ? ' und '+(nw.length-1)+' weitere' : '')+' – sammle 3 Marken!',2200);
  bookBtn();
}
let bookNew = new Set(); try{ bookNew = new Set(JSON.parse(localStorage.getItem('almradl-booknew')||'[]')); }catch{}
function bookNewSave(){ try{ localStorage.setItem('almradl-booknew',JSON.stringify([...bookNew])); }catch{} }
function bookAdd(ids){
  const nw = ids.filter(i=>!bookSeen.has(i)); if(!nw.length) return;
  nw.forEach(i=>{ bookSeen.add(i); bookNew.add(i); }); try{ localStorage.setItem('almradl-book',JSON.stringify([...bookSeen])); }catch{} bookNewSave();
  const nm = i=>BOOK.find(b=>b.id===i).n, an = nw[0].startsWith('f_');
  if(!net.race) pop(an ? '👀 '+nm(nw[0])+' gesehen – fahre durch 3 Tier-Münzen!' : '📖 Neu im Sammelbuch: '+nm(nw[0])+(nw.length>1 ? ' und '+(nw.length-1)+' weitere' : ''),an ? 2400 : 1500);
  bookBtn();
}
// Real photos from Wikimedia Commons (free licences), loaded only for discovered entries; if loading fails the emoji / colour dot stays
const BOOKIMG = {
  f_murmel:['071_Wild_marmot_at_Grand_Muveran_Nature_Reserve_Photo_by_Giles_Laurent.jpg','Giles Laurent','CC BY-SA 4.0'],
  f_gams:['064_Wild_Chamois_Parc_régional_Chasseral_Photo_by_Giles_Laurent.jpg','Giles Laurent','CC BY-SA 4.0'],
  f_steinbock:['003_Wild_Alpine_Ibex_Sunset_Creux_du_Van_Mont_Racine_Photo_by_Giles_Laurent.jpg','Giles Laurent','CC BY-SA 4.0'],
  f_adler:['015_Wild_Golden_Eagle_in_flight_at_Pfyn-Finges_(Switzerland)_Photo_by_Giles_Laurent.jpg','Giles Laurent','CC BY-SA 4.0'],
  f_reh:['Chevreuil(brocard)-HAYE_sylvain.jpg','Sylvouille','CC BY-SA 1.0'],
  f_hirsch:['Cervus_elaphus_Luc_Viatour_6.jpg','Lviatour','CC BY-SA 3.0'],
  f_kuh:['Melchsee-Frutt_Kuh.jpg','Ikiwaner','CC BY-SA 3.0'],
  f_ziege:['Hausziege_04.jpg','Armin Kübelbeck','CC BY-SA 3.0'],
  f_schaf:['Schafe_Bergweide.jpg','Georg Mittenecker','CC BY-SA 2.5'],
  edel:['Alpen_Edelweiß,_Leontopodium_alpinum_2.JPG','Friedrich Böhringer','CC BY-SA 2.5'],
  frue:['Gentiana_verna_(1).JPG','Philipp Weigell','CC BY 3.0'],
  aster:['Aster-alpinus.JPG','','CC BY-SA 3.0'],
  gent:['KochscherEnzian.jpg','','CC BY-SA 3.0'],
  arnica:['Arnica_montana_180605.jpg','Bernd Haynold','CC BY-SA 2.5'],
  kuh:['Pulsatilla_alpina_(1).JPG','Philipp Weigell','CC BY 3.0'],
  silber:['Carlina_acaulis_160907.jpg','Bernd Haynold','CC BY-SA 3.0'],
  verg:['Myosotis_alpestris.jpg','','CC BY-SA 3.0'],
  rose:['Rhododendron_ferrugineum_Valais4.JPG','MurielBendel','CC BY-SA 4.0'],
  troll:['Trollius_europaeus_flower_-_Keila.jpg','Ivar Leidus','CC BY-SA 4.0'],
  martag:['Lilium_martagon_3_RF.jpg','Robert Flogaus-Faust','CC BY 4.0'],
  nigri:['Nigritella_nigra_brunkulla.JPG','Photo2222','CC BY-SA 3.0'],
  butter:['Ranunculus_acris1.jpg','','CC BY-SA 3.0'],
  marg:['Leucanthemum-vulgare01.jpg','','CC BY-SA 3.0'],
  gera:['Kakost_1.jpg','Karelj','Public domain']
};
const BOOKWIKI = {"f_murmel": "Alpenmurmeltier", "f_gams": "Gämse", "f_steinbock": "Alpensteinbock", "f_adler": "Steinadler", "f_reh": "Reh", "f_hirsch": "Rothirsch", "f_kuh": "Hausrind", "f_ziege": "Hausziege", "f_schaf": "Hausschaf", "edel": "Edelweiß", "frue": "Frühlings-Enzian", "aster": "Alpen-Aster", "gent": "Kochscher Enzian", "arnica": "Arnika", "kuh": "Alpen-Küchenschelle", "silber": "Silberdistel", "verg": "Alpen-Vergissmeinnicht", "rose": "Rostblättrige Alpenrose", "troll": "Europäische Trollblume", "martag": "Türkenbund", "nigri": "Schwarzes Männertreu", "butter": "Scharfer Hahnenfuß", "marg": "Magerwiesen-Margerite", "gera": "Wiesen-Storchschnabel"};
const esc = t => String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function bookRender(){
  const sts = bookStars(), isAn = b=>b.id.startsWith('f_');
  const row = b => { const an = isAn(b), stn = an ? (sts[b.id]||0) : (bookSeen.has(b.id) ? 3 : (sts[b.id]||0)), seenB = bookSeen.has(b.id) || stn>0 || (!an && plantSeen.has(b.id)), got = an ? stn>=3 : bookSeen.has(b.id), ic = '<img class="mi" src="'+iconSrc(b.id)+'" alt="">', nu = bookNew.has(b.id) ? '<span class="nw">NEU</span>' : '';
    if(seenB && !got){   // in progress: stamp slots show the picture of every mark collected so far, the missing ones are grey outlines
      const slots = '<span class="slots">'+[0,1,2].map(i=>'<span class="mk'+(i<stn ? ' on' : '')+'"><img src="'+iconSrc(b.id)+'" alt=""></span>').join('')+'</span>';
      return '<div class="bk part"><span class="ic">'+ic+'</span><span><b>'+b.n+nu+' <span class="st">'+'★'.repeat(stn)+'<i>'+'★'.repeat(3-stn)+'</i></span></b>'+slots+'<small>'+(an ? 'Gesehen! Fahre durch die Marken mit dem Bild von '+b.n+' – 3 füllen den Eintrag ('+stn+'/3).' : 'Gesehen! Die Marken liegen in der Zone „'+BOOKZONE[b.z]+'“ – 3 füllen den Eintrag ('+stn+'/3).')+'</small><button class="wish'+(wish===b.id ? ' on' : '')+'" data-id="'+b.id+'" aria-pressed="'+(wish===b.id)+'">'+(wish===b.id ? '🔍 Wird gesucht' : 'Das suche ich')+'</button></span></div>'; }
    if(!got){ const hint = an ? (b.req && b.req>wins ? 'Noch nicht gesehen – taucht nach '+b.req+(b.req===1 ? ' erreichtem Ziel' : ' erreichten Zielen')+' auf.' : 'Noch nicht gesehen – fahr weiter!') : (b.how || 'Wächst in der Zone „'+BOOKZONE[b.z]+'“ – fahr beim Runterfahren hindurch.');
      return '<div class="bk lock"><span class="ic">'+ic.replace('class="mi"','class="mi sil"')+'</span><span><b>???</b><small>'+hint+'</small></span></div>'; }
    const im = BOOKIMG[b.id], file = im && im[0];
    const photo = im ? '<img src="https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(file)+'?width=240" alt="'+esc(b.n)+'" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '';
    const credit = im ? '<small class="cr">Foto: '+(im[1] ? esc(im[1]) : 'siehe Dateiseite')+' · '+im[2]+' · <a href="https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)+'" target="_blank" rel="noopener">Wikimedia Commons</a></small><small class="cr">Mehr dazu: <a href="https://de.wikipedia.org/wiki/'+encodeURIComponent(BOOKWIKI[b.id].replace(/ /g,'_'))+'" target="_blank" rel="noopener">'+esc(BOOKWIKI[b.id])+' bei Wikipedia</a></small>' : '';
    return '<div class="bk"><span class="ic'+(im?' ph':'')+'"'+(b.c ? ' style="background:'+b.c+'"' : '')+'>'+ic+photo+'</span><span><b>'+b.n+nu+(an ? ' <span class="st">★★★</span>' : '')+'</b>'+b.f+'<small>'+b.w+'</small>'+credit+'</span></div>'; };
  const fa = BOOK.filter(isAn), fl = BOOK.filter(b=>!isAn(b));
  const aDone = fa.filter(b=>(sts[b.id]||0)>=3).length, aSeen = fa.filter(b=>bookSeen.has(b.id)||(sts[b.id]||0)>0).length-aDone, pDone = fl.filter(b=>bookSeen.has(b.id)).length, pSeen = fl.filter(b=>!bookSeen.has(b.id) && (plantSeen.has(b.id)||(sts[b.id]||0)>0)).length;
  document.getElementById('bookcnt').innerHTML = '🐾 Tiere <b>'+aDone+'/'+fa.length+'</b>'+(aSeen>0 ? ' (+'+aSeen+' gesehen)' : '')+' · 🌼 Pflanzen <b>'+pDone+'/'+fl.length+'</b>'+(pSeen>0 ? ' (+'+pSeen+' gesehen)' : '');
  document.getElementById('booklist').innerHTML = '<h3 class="bkh">Tiere</h3>'+fa.map(row).join('')+'<h3 class="bkh">Pflanzen</h3>'+fl.map(row).join('');
  bookNew.clear(); bookNewSave(); bookBtn();
  document.querySelectorAll('#booklist .wish').forEach(e=>{ e.onclick = ()=>{ wishSet(wish===e.dataset.id ? '' : e.dataset.id); document.querySelectorAll('#booklist .wish').forEach(o=>{ const on = o.dataset.id===wish; o.classList.toggle('on',on); o.setAttribute('aria-pressed',on); o.textContent = on ? '🔍 Wird gesucht' : 'Das suche ich'; }); }; });
}
