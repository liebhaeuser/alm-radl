'use strict';
// Alm-X-Press · Landschaft: Himmel, Böden, Berge, Hütten, Bäume, Blumen
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
const boxG = new THREE.BoxGeometry(1,1,1);
const ballG = new THREE.SphereGeometry(0.5,12,9);
const cylG = new THREE.CylinderGeometry(0.5,0.5,1,12);
const coneG = new THREE.ConeGeometry(0.5,1,9);
const rockG = new THREE.IcosahedronGeometry(0.5,0);
const triG = new THREE.CylinderGeometry(0.5,0.5,1,3).rotateX(-Math.PI/2);   // upright equilateral triangle, apex up, faces +z
// Red-bordered triangular warning sign on a steel post, like the Austrian road signs: '!' = danger spot (ditch), 'deer' = game crossing
function warnSign(g,x,z,yaw,icon,k=1.25){
  const c = Math.cos(yaw), s = Math.sin(yaw), y0 = 1.78;
  const p = (geo,col,sx,sy,sz,lx,ly,lz) => { const m = part(g,geo,col,sx*k,sy*k,sz,x+(lx*c+lz*s)*k,y0+ly*k,z+(-lx*s+lz*c)*k,false); m.rotation.y = yaw; return m; };
  part(g,boxG,0x8a9096,0.08,1.6,0.08,x,0.8,z,false);   // steel post
  p(triG,0xd2232a,1,1,0.05,0,0,0); p(triG,0xf6f6f2,0.7,0.7,0.05,0,0,0.03);
  const ink = 0x24231f, L = 0.062;
  if(icon==='deer'){
    p(boxG,ink,0.22,0.08,0.03,-0.03,-0.04,L);                                       // body
    for(const lx of [-0.12,-0.09,0.04,0.07]) p(boxG,ink,0.025,0.12,0.03,lx,-0.115,L);   // legs
    p(boxG,ink,0.04,0.07,0.03,0.07,0.015,L); p(boxG,ink,0.08,0.045,0.03,0.095,0.06,L);   // neck and head
    for(const [ax,ay] of [[0.075,0.1],[0.1,0.105],[0.125,0.115]]) p(boxG,ink,0.012,0.06,0.03,ax,ay,L);  // antlers
  } else if(icon==='cow'){
    p(boxG,ink,0.25,0.1,0.03,-0.02,-0.04,L);                                         // body
    for(const lx of [-0.12,-0.08,0.05,0.09]) p(boxG,ink,0.027,0.1,0.03,lx,-0.125,L);   // legs
    p(boxG,ink,0.075,0.075,0.03,0.14,-0.025,L); p(boxG,ink,0.03,0.02,0.03,0.115,0.02,L);   // head and horn
    p(boxG,ink,0.012,0.11,0.03,-0.15,-0.05,L);                                        // tail
  } else {
    p(boxG,ink,0.085,0.21,0.03,0,0.1,L); p(boxG,ink,0.085,0.085,0.03,0,-0.105,L);       // exclamation mark
  }
}
const mats = {};
const mat = c => mats[c] ||= bendable(new THREE.MeshLambertMaterial({color:c}));
let casting = false;   // only the rider and the bike cast real shadows; everything else has soft blob shadows (no crawling while the world scrolls)
function part(group,geo,color,sx,sy,sz,x,y,z,shade=true){
  const m = new THREE.Mesh(geo,mat(color));
  m.scale.set(sx,sy,sz); m.position.set(x,y,z); m.castShadow = shade && casting; group.add(m); return m;
}
// Snow lying on something: a domed, lumpy cushion that sinks into the surface (not a flat plate), with a cool blue rim underneath
function snowCap(g,w,d,x,y,z,shade=false){
  const R = Math.random;
  part(g,ballG,0xb9cadb,w*1.02,w*0.16,d*1.02,x,y-w*0.05,z,shade);                       // shaded rim where it meets the rock
  part(g,ballG,0xf3f7fa,w,w*0.34,d,x,y,z,shade);                                          // main dome
  part(g,ballG,0xfbfdfe,w*0.55,w*0.24,d*0.5,x+(R()-0.5)*w*0.3,y+w*0.1,z+(R()-0.5)*d*0.3,shade);   // lump on top
  part(g,ballG,0xe6eef5,w*0.38,w*0.2,d*0.4,x+(R()<0.5?-1:1)*w*0.35,y-w*0.02,z+(R()-0.5)*d*0.4,shade);   // side lump
}
const baked = bendable(new THREE.MeshLambertMaterial({vertexColors:true}));
const _v = new THREE.Vector3(), _n = new THREE.Vector3();
function bake(group){
  let pos = [], nor = [], col = [], shade = false;
  for(const m of group.children){
    const g = m.geometry, c = m.material.color, q = m.quaternion, sc = m.scale, p = m.position, I = g.idx, P = g.pos, N = g.nor;
    const n = I ? I.length : P.length/3;
    for(let k=0;k<n;k++){
      const i = I ? I[k] : k;
      _v.set(P[3*i]*sc.x,P[3*i+1]*sc.y,P[3*i+2]*sc.z).applyQuaternion(q).add(p); pos.push(_v.x,_v.y,_v.z);
      _n.set(N[3*i]/sc.x,N[3*i+1]/sc.y,N[3*i+2]/sc.z).applyQuaternion(q).normalize(); nor.push(_n.x,_n.y,_n.z);
      col.push(c.r,c.g,c.b);
    }
    shade ||= m.castShadow;
  }
  let idx = null;
  if(BLOCK && pos.length){ const vx = voxelize(pos,col); pos = vx.pos; nor = vx.nor; col = vx.col; idx = vx.idx; }
  const geo = new THREE.BufferGeometry();
  [['position',pos],['normal',nor],['color',col]].forEach(([n,a])=>geo.setAttribute(n,new THREE.Float32BufferAttribute(a,3)));
  if(idx) geo.idx = idx;   // blocks share their corners: four vertices per face
  const mesh = new THREE.Mesh(geo,baked); mesh.castShadow = shade; mesh.frustumCulled = false; return mesh;
}
// Block mode, step 2: a baked model is rebuilt from cubes. Every triangle is sampled into a voxel grid (the grid is
// anchored at the model's origin, so the parts of one animal line up); only the faces that look outwards are kept.
const VOX_DIRS = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function voxelize(pos,col){
  let x0 = 1e9,y0 = 1e9,z0 = 1e9,x1 = -1e9,y1 = -1e9,z1 = -1e9;
  for(let i=0;i<pos.length;i+=3){ x0 = Math.min(x0,pos[i]); x1 = Math.max(x1,pos[i]); y0 = Math.min(y0,pos[i+1]); y1 = Math.max(y1,pos[i+1]); z0 = Math.min(z0,pos[i+2]); z1 = Math.max(z1,pos[i+2]); }
  const ext = Math.max(x1-x0,y1-y0,z1-z0), vs = Math.max(0.1,ext/48), K = 2048, off = 1024, vox = new Map();
  const put = (x,y,z,r,g,b) => {
    const k = (Math.floor(x/vs)+off)+(Math.floor(y/vs)+off)*K+(Math.floor(z/vs)+off)*K*K, v = vox.get(k);
    if(v){ v[0] += r; v[1] += g; v[2] += b; v[3]++; } else vox.set(k,[r,g,b,1]);
  };
  for(let t=0;t<pos.length;t+=9){
    const ax = pos[t],ay = pos[t+1],az = pos[t+2], bx = pos[t+3],by = pos[t+4],bz = pos[t+5], cx = pos[t+6],cy = pos[t+7],cz = pos[t+8];
    const e = Math.max(Math.hypot(bx-ax,by-ay,bz-az),Math.hypot(cx-ax,cy-ay,cz-az),Math.hypot(cx-bx,cy-by,cz-bz)), n = Math.max(1,Math.ceil(e/(vs*0.5)));
    const r = col[t],g = col[t+1],b = col[t+2];
    for(let i=0;i<=n;i++) for(let j=0;j<=n-i;j++){ const u = i/n, v = j/n, w = 1-u-v; put(w*ax+u*bx+v*cx,w*ay+u*by+v*cy,w*az+u*bz+v*cz,r,g,b); }
  }
  const P = [],N = [],C = [],I = [], solid = (ix,iy,iz) => vox.has(ix+iy*K+iz*K*K);
  for(const [k,v] of vox){
    const ix = k%K, iy = Math.floor(k/K)%K, iz = Math.floor(k/(K*K)), hs = (Math.sin(ix*12.9898+iy*78.233+iz*37.719)*43758.5453)%1, j = 0.93+0.14*Math.abs(hs);   // slight brightness noise per block, like pixel texture
    const r = v[0]/v[3]*j, g = v[1]/v[3]*j, b = v[2]/v[3]*j, X = (ix-off)*vs, Y = (iy-off)*vs, Z = (iz-off)*vs;
    for(const [dx,dy,dz] of VOX_DIRS){
      if(solid(ix+dx,iy+dy,iz+dz)) continue;
      // the face's two edge vectors, counter-clockwise seen from outside
      const u = dx ? [0,vs,0] : dy ? [0,0,vs] : [vs,0,0], w = dx ? [0,0,vs] : dy ? [vs,0,0] : [0,vs,0], s = dx+dy+dz;
      const ox = X+(dx>0 ? vs : 0), oy = Y+(dy>0 ? vs : 0), oz = Z+(dz>0 ? vs : 0);
      const q = [[0,0],[1,0],[1,1],[0,1]].map(([a,c])=>[ox+u[0]*a+w[0]*c,oy+u[1]*a+w[1]*c,oz+u[2]*a+w[2]*c]);
      const base = P.length/3;
      for(const c of q){ P.push(...c); N.push(dx,dy,dz); C.push(r,g,b); }
      I.push(...(s>0 ? [0,1,2,0,2,3] : [0,2,1,0,3,2]).map(i=>base+i));
    }
  }
  return {pos:P,nor:N,col:C,idx:I};
}
let baseFov = 65;
function resize(){
  if(BLOCK){ scaleLevel = blockLevel(); engine.setHardwareScalingLevel(scaleLevel); }
  engine.resize();
  camera.aspect = innerWidth/innerHeight;
  baseFov = camera.fov = camera.aspect>1 ? Math.max(52,65-(camera.aspect-1)*12) : 65;   // quer: Fahrerin nicht winzig
}
addEventListener('resize',resize); resize();
const UP = new THREE.Vector3(0,1,0);
// Bein oder Arm: eigener Drehpunkt (Hüfte, Schulter), offset = Platz in der Schrittfolge
function limb(g,[px,py,pz],offset,amp,build,reach=py){
  const parts = new THREE.Group(); build(parts);
  const pivot = new THREE.Vector3(px,py,pz);
  for(const m of parts.children) m.position.sub(pivot);
  const mesh = bake(parts); mesh.position.copy(pivot);
  mesh.userData = {offset,amp,rate:Math.PI/(2*reach*Math.sin(amp))};   // Schritte passen zur Gehstrecke
  (g.userData.limbs ||= []).push(mesh);
}
// Kinder ab Index "from" werden zu einem eigenen Teil mit Drehpunkt (für Kopf oder Schwanz)
function detach(g,from,[px,py,pz],role){
  const parts = new THREE.Group(), pivot = new THREE.Vector3(px,py,pz);
  for(const m of g.children.slice(from)){ m.position.sub(pivot); parts.add(m); }
  const mesh = bake(parts); mesh.position.copy(pivot); mesh.userData = {role};
  (g.userData.extra ||= []).push(mesh);
}
// Vierbeiner gehen im Viertakt: hinten links, vorne links, hinten rechts, vorne rechts
function fourLegs(g,color,x0,dx,dz,h,r,amp,hoof,up=0.32,top=color){
  [[-1,-1,0],[1,-1,0.5],[-1,1,1],[1,1,1.5]].forEach(([sx,sz,o])=>
    limb(g,[x0+sx*dx,h,sz*dz],o*Math.PI,amp,t=>{
      part(t,cylG,color,r,h+up,r,x0+sx*dx,(h+up)/2,sz*dz);                              // reicht in den Körper
      part(t,ballG,top,r*1.7,up*1.9,r*1.6,x0+sx*dx-sx*r*0.15,h+up*0.25,sz*dz*0.9);     // Oberschenkel / Schulter
      part(t,ballG,color,r*1.25,r*1.1,r*1.25,x0+sx*dx,h*0.42,sz*dz);                   // Knie
      if(hoof!==undefined) part(t,cylG,hoof,r*1.18,h*0.16,r*1.18,x0+sx*dx,h*0.08,sz*dz);
    }));
}
// Kopf (alle Teile ab "from") leicht zur Fahrerin drehen
function turn(g,from,px,pz,angle){
  const p = new THREE.Vector3(px,0,pz), q = new THREE.Quaternion().setFromAxisAngle(UP,angle);
  for(const m of g.children.slice(from)){ m.position.sub(p).applyQuaternion(q).add(p); m.quaternion.premultiply(q); }
}
function tube(group,color,a,b,r){   // Rohr von Punkt a nach Punkt b
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A);
  const m = part(group,cylG,color,r,d.length(),r,0,0,0);
  m.position.copy(A).addScaledVector(d,0.5); m.quaternion.setFromUnitVectors(UP,d.normalize()); return m;
}

// Himmel mit Verlauf
function paint(w,h,draw){
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
scene.background = paint(4,256,g=>{
  const v = g.createLinearGradient(0,0,0,256);
  v.addColorStop(0,'#3f8fd8'); v.addColorStop(0.42,'#cfeaf8'); v.addColorStop(1,'#cfeaf8');
  g.fillStyle = v; g.fillRect(0,0,4,256);
  if(BLOCK){ const d = g.getImageData(0,0,4,256); for(let y=0;y<256;y+=32){ const o = (y+16)*16; g.fillStyle = `rgb(${d.data[o]},${d.data[o+1]},${d.data[o+2]})`; g.fillRect(0,y,4,32); } }   // sky in steps
});
scene.fog = new THREE.Fog(0xa9c7cf,55,105);

// Gesprenkelte Böden, deren Muster mit dem Tempo mitläuft
function texture(base,dots,w,count=900,size=2,extra){
  const t = paint(w*2,256,g=>{
    g.scale(2,2);
    g.fillStyle = base; g.fillRect(0,0,w,128);
    extra?.(g);
    for(let i=0;i<count*w/128;i++){
      const r = (size+Math.random()*size)*0.45, x = Math.random()*w, y = Math.random()*128;
      g.globalAlpha = 0.55+Math.random()*0.45; g.fillStyle = dots[i%dots.length];
      for(const [dx,dy] of [[0,0],[w,0],[-w,0],[0,128],[0,-128]]){   // nahtlos über den Rand
        g.beginPath(); g.ellipse(x+dx,y+dy,r,r*0.8,Math.random()*3,0,Math.PI*2); g.fill();
      }
    }
    g.globalAlpha = 1;
  });
  if(BLOCK){ const c = t.image, f = 6, s = document.createElement('canvas'); s.width = c.width/f; s.height = c.height/f; s.getContext('2d').drawImage(c,0,0,s.width,s.height);   // chunky ground pixels
    const cg = c.getContext('2d'); cg.imageSmoothingEnabled = false; cg.drawImage(s,0,0,c.width,c.height); }
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function ground(map,w,rx,y,material){
  map.repeat.set(rx,60);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w,240,1,160),material);
  m.frustumCulled = false;
  m.rotation.x = -Math.PI/2; m.position.set(0,y,-90); m.receiveShadow = true; scene.add(m);
}
const meadow = texture('#62a046',['#58963d','#6fb04c','#7cb856','#8bb84a','#8bb84a'],128,700);
const meadowMat = bendable(new THREE.MeshLambertMaterial({map:meadow}));
ground(meadow,200,40,-0.03,meadowMat);
meadow.repeat.set(40,48);
const ruts = color => g=>{ g.fillStyle = color; for(const u of [0.344,0.656]) g.fillRect(u*256-9,0,18,128); };
// shake = Holpern
const SURFACES = [
  {shake:0,map:texture('#c39b69',['#b99160','#ccA473','#ad855a'],256,480,2,ruts('#9e764c'))},      // Erde
  {shake:0.035,map:texture('#aaa59a',['#98938a','#bbb6ab','#a09b91'],256,900,3)},       // Schotter
  {shake:0,map:texture('#5d6166',['#54585d','#696d72'],256,500,2,g=>{                              // Asphalt
    g.fillStyle = '#f1efe6'; g.fillRect(124,0,8,64); g.fillRect(8,0,5,128); g.fillRect(243,0,5,128); })},
  {shake:0.015,map:texture('#a7b86a',['#9aab5c','#b4c47a','#93a456','#b59a64'],256,900,2,ruts('#8a6b45'))}, // Wiesenweg
  {shake:0.05,map:texture('#3c5a2c',['#34502a','#4c6c36','#2b4423','#6a5238'],256,900,2,g=>{               // Trail: Waldboden mit schmalem Pfad
    g.fillStyle = '#6a4f35'; g.fillRect(70,0,116,128); g.fillStyle = '#5a4229'; for(const u of [100,148]) g.fillRect(u,0,9,128);
    g.fillStyle = '#7a5d40'; g.fillRect(122,0,12,128); })}
];
const NORMAL = 4;   // the road rotates through the first four; the forest floor belongs to the trail level
for(const f of SURFACES) f.map.repeat.set(1,60);
// Der neue Belag kommt von weit vorne: alles hinter der Kante (edge) zeigt schon die zweite Textur
const edge = {value:-1000}, nextMap = {value:SURFACES[0].map};
const road = bendable(new THREE.MeshLambertMaterial({map:SURFACES[0].map}));
road.road = {edge,nextMap};
ground(SURFACES[0].map,8,1,0,road);
let surface = 0, coming = 0, nextSurface = 0;
function setSurface(i){
  surface = coming = i; road.map = SURFACES[i].map; nextMap.value = SURFACES[i].map; edge.value = -1000;
}
// Staubwölkchen: kleine Kugeln, die aufsteigen, wachsen und verblassen
const DUST = ['#c9a477','#c8c3b7',null,'#9fbf6e','#7a5c3a'];
const dustG = new THREE.SphereGeometry(0.5,7,5), puffs = [];
for(let i=0;i<64;i++){
  const m = new THREE.Mesh(dustG,bendable(new THREE.MeshLambertMaterial({transparent:true,depthWrite:false})));
  m.visible = false; scene.add(m); puffs.push({m,life:0});
}
let nextPuff = 0, dustColor = DUST[0];
function dustAt(px,py,n,size){
  if(!dustColor) dustColor = '#b8b2a6';
  for(let i=0;i<n;i++){
    const p = puffs.find(q=>q.life<=0); if(!p) return;
    p.drop = false; p.g = 0; p.life = p.max = 0.45+Math.random()*0.4; p.size = size*(0.6+Math.random()*0.6);
    p.v = [(Math.random()-0.5)*2.5,0.6+Math.random()*1.2,(Math.random()-0.3)*2];
    p.m.material.color.set(dustColor); p.m.position.set(px+(Math.random()-0.5)*0.5,py+0.15,0.7+Math.random()*0.3); p.m.visible = true;
  }
}
// bull snorts a small cloud of vapour from its nostrils
function splashAt(px,n){   // water sprays out to the left and right when the bike rides through a puddle
  for(let i=0;i<n;i++){
    const p = puffs.find(q=>q.life<=0); if(!p) return;
    const side = i%2 ? 1 : -1;
    p.drop = true; p.g = 11; p.life = p.max = 0.55+Math.random()*0.3; p.size = 0.11+Math.random()*0.12;
    p.v = [side*(1.8+Math.random()*3.6),2.2+Math.random()*2.6,(Math.random()-0.4)*3];
    p.m.material.color.set(Math.random()<0.5 ? '#dcecf5' : '#a9cfe3'); p.m.position.set(px+side*0.25,0.12,0.7+Math.random()*0.4); p.m.visible = true;
  }
}
function snort(t){
  const p = t.g.position, sx = t.g.scale.x || 1, ry = t.g.rotation.y, c = Math.cos(ry), sn = Math.sin(ry);
  for(const k of [-1,1]){
    const pf = puffs.find(q=>q.life<=0); if(!pf) return;
    const lx = 1.55*1.12*sx, lz = 0.09*k*1.12;
    pf.drop = false; pf.g = 0; pf.life = pf.max = 0.9; pf.size = 0.28+Math.random()*0.12;
    pf.v = [c*sx*1.4,0.15+Math.random()*0.2,-sn*sx*1.4+0.1*k];
    pf.m.material.color.set('#e9ecee');
    pf.m.position.set(p.x+lx*c+lz*sn,1.64,p.z-lx*sn+lz*c); pf.m.visible = true;
  }
}
function dust(move,dt,grounded){
  if(grounded && dustColor && speed>14 && (nextPuff -= dt)<=0){ nextPuff = 0.09; dustAt(x,y,1,0.45); }
  for(const p of puffs) if(p.life>0){
    p.life -= dt; const k = 1-p.life/p.max;
    if(p.g) p.v[1] -= p.g*dt;
    p.m.position.x += p.v[0]*dt; p.m.position.y += p.v[1]*dt; p.m.position.z += p.v[2]*dt+move;
    if(p.drop && p.m.position.y<0.03){ p.life = 0; p.m.visible = false; continue; }
    p.m.scale.setScalar(p.drop ? p.size : p.size*(0.4+k*1.4)); p.m.material.opacity = (p.drop ? 0.9 : 0.55)*(1-k);
    if(p.life<=0) p.m.visible = false;
  }
}
function surfaces(move,dt){
  for(const f of [meadow,...SURFACES.map(f=>f.map)]) f.offset.y = (f.offset.y+move*f.repeat.y/240)%1;
  if(edge.value>-1000){
    edge.value += move;
    if(edge.value>20) setSurface(coming);
  } else if(descending()){
    const want = secAt((s+60)*0.6);
    if(want!==coming){ coming = want; nextMap.value = SURFACES[coming].map; edge.value = -100; }
  } else if(!trailLevel && (nextSurface -= move)<=0){
    nextSurface = 130+groundRnd()*130;
    coming = (surface+1+Math.floor(groundRnd()*(NORMAL-1)))%NORMAL;
    nextMap.value = SURFACES[coming].map; edge.value = -100;
  }
  const under = SURFACES[edge.value>0 ? coming : surface];
  dustColor = DUST[edge.value>0 ? coming : surface];
  return under;
}
for(const x of [-4.15,4.15]){   // Grasränder
  const m = part(scene,new THREE.BoxGeometry(1,1,1,1,1,160),0x4f8f33,0.3,0.1,240,x,0,-90,false); m.frustumCulled = false;
}

// Bergketten im Hintergrund (ohne Nebel, schwenken in Kurven mit)
const range = new THREE.Group(); scene.add(range);
// Grat: wenige breite, weich gerundete Gipfel mit sanften Flanken
function ridge(low,high,rough){
  const peaks = []; let px = -210;
  while(px<210){ peaks.push([px,high*(0.7+Math.random()*0.45),24+Math.random()*18]); px += 40+Math.random()*40; }
  const ph = Math.random()*6.28, ph2 = Math.random()*6.28;
  let hs = [];
  for(let x=-190;x<=190;x+=4){
    let h = low*0.8;
    for(const [c,ph_,w] of peaks){
      const d = Math.abs(x-c)/w; if(d>=1) continue;
      const cosine = (1+Math.cos(Math.PI*d))/2;
      h = Math.max(h, low+(ph_-low)*(0.4*cosine+0.6*Math.pow(1-d,1.5)));
    }
    hs.push([x,h+rough*0.1*(Math.sin(x*0.07+ph)+0.5*Math.sin(x*0.19+ph2))]);
  }
  for(let k=0;k<2;k++) hs = hs.map((p,i)=>[p[0],((hs[i-1]||p)[1]+p[1]*2+(hs[i+1]||p)[1])/4]);
  return hs.map((p,i)=>[p[0],p[1],!!hs[i+1] && hs[i+1][1]>p[1]]);
}
function mix(a,b,t){ const A = new THREE.Color(a), B = new THREE.Color(b), c = new THREE.Color(a); c.r = A.r+(B.r-A.r)*t; c.g = A.g+(B.g-A.g)*t; c.b = A.b+(B.b-A.b)*t; return c; }
function mountains(pts,z,lit,dark,snowline){
  const pos = [], col = [];
  const quad = (a,b,c,d,color)=>{
    const k = typeof color==='number' ? new THREE.Color(color) : color;
    for(const [x,y,dz] of [a,b,c,a,c,d]){ pos.push(x,y,z+dz); col.push(k.r,k.g,k.b); }
  };
  const nz = i => 0.55+0.45*Math.sin(i*1.7+z)*Math.cos(i*0.63)+0.25*Math.sin(i*4.1);   // ragged lower edge: snow tongues in gullies, bare rock ribs
  const depth = pts.map((p,i)=>{ if(p[1]<=snowline) return 0; const slope = Math.abs(((pts[i+1]||p)[1]-(pts[i-1]||p)[1])*0.5); return (p[1]-snowline)*0.55*Math.max(0.15,nz(i))*(slope>1.6 ? 0.55 : 1); });
  for(let i=0;i<pts.length-1;i++){
    const [x1,y1,up] = pts[i], [x2,y2] = pts[i+1];
    const t = Math.max(0,Math.min(1,0.5+(y2-y1)*0.28));   // slope decides light: soft transition instead of hard halves
    quad([x1,-60,0],[x2,-60,0],[x2,y2,0],[x1,y1,0], mix(dark,lit,t));
    if(depth[i] || depth[i+1])
      quad([x1,y1-depth[i],0.2],[x2,y2-depth[i+1],0.2],[x2,y2,0.2],[x1,y1,0.2], mix(0xa8bfd4,0xf4f7fa,Math.min(1,t*1.15)));
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const m = new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide}));
  m.frustumCulled = false; range.add(m);
}
function facetRange(o){
  const {nx,nz,peaks,snow,green,two,seed=1} = o, X0=-285, X1=285, ZF=-150, ZB=-205;
  const hash=(a,b)=>{ const v = Math.sin(a*127.1+b*311.7+seed*74.7)*43758.5453; return v-Math.floor(v); };
  const hAt=(x,t)=>{ let h = 0; for(const [c,ph,w] of peaks){ const d = Math.abs(x-c)/w; if(d<1) h = Math.max(h,ph*Math.pow(1-d,0.85)); } return (4+h*1.2)*(0.06+0.94*Math.pow(t,0.85)); };
  const V = [];
  for(let j=0;j<=nz;j++){ V.push([]); for(let i=0;i<=nx;i++){
    const t = j/nz, x = X0+(X1-X0)*i/nx+(hash(i,j)-0.5)*(X1-X0)/nx*0.7, z = ZF+(ZB-ZF)*t+(hash(j,i+9)-0.5)*(ZB-ZF)/nz*0.5;
    V[j].push([x,hAt(x,t)*(1+(hash(i+3,j+5)-0.5)*0.16)-3,z]); } }
  const pos=[], col=[], L=[-0.4,0.75,0.55], ln=Math.hypot(...L), C=(h)=>new THREE.Color(h);
  const tri=(a,b,c)=>{
    const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
    let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]; const m=Math.hypot(...n)||1; n=n.map(q=>q/m); if(n[1]<0) n=n.map(q=>-q);
    const yc=(a[1]+b[1]+c[1])/3, sh=0.6+0.55*Math.max(0,(n[0]*L[0]+n[1]*L[1]+n[2]*L[2])/ln);
    let k;
    if(two) k = yc<12 ? C(green) : C(0xb9bfc8);
    else if(yc<8) k = C(green);
    else if(yc<22) k = n[1]>0.62 ? C(green) : C(0xb3b9c0);
    else k = C(0xc3cad2);
    if(snow && yc>34 && n[1]>0.5 && hash(yc*3.1,n[0]*7)>0.25) k = C(0xf3f6f9);
    for(const p of [a,b,c]){ pos.push(p[0],p[1],p[2]); col.push(Math.min(1,k.r*sh),Math.min(1,k.g*sh),Math.min(1,k.b*sh)); }
  };
  for(let j=0;j<nz;j++) for(let i=0;i<nx;i++){
    const a=V[j][i],b=V[j][i+1],c=V[j+1][i],d=V[j+1][i+1];
    if((i+j)%2) { tri(a,b,c); tri(b,d,c); } else { tri(a,b,d); tri(a,d,c); } }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const m = new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide})); m.frustumCulled = false; range.add(m);
}
facetRange({nx:26,nz:6,peaks:[[-255,44,40],[-175,36,28],[-115,18,26],[-45,9,30],[45,11,30],[115,19,26],[180,38,28],[255,46,40]],snow:true,green:0x86b073,seed:2});
{const m=new THREE.Mesh(new THREE.PlaneGeometry(520,12),new THREE.MeshBasicMaterial({color:0xdce9f2,transparent:true,opacity:0.35,fog:false,depthWrite:false})); m.position.set(0,6,-148); m.frustumCulled=false; range.add(m);}
//
const clouds = [];
const white = new THREE.MeshBasicMaterial({color:0xffffff,fog:false});
for(let i=0;i<6;i++){
  const g = new THREE.Group();
  for(let j=0;j<4;j++){
    const m = new THREE.Mesh(ballG,white); m.scale.set(8-j,3.4-j*0.3,3); m.position.set((j-1.5)*3.4,j%2,0); g.add(m);
  }
  g.position.set(-70+i*26,27+(i%3)*5,-140); scene.add(g); clouds.push(g);
}

// Alles, was am Weg vorbeizieht
const movers = [];   // {o, wrap}
function mover(group,wrap,sway=0,alt){
  const o = new THREE.Group(); o.add(bake(group));
  o.position.copy(group.position); o.scale.copy(group.scale); scene.add(o);
  movers.push({o,wrap,sway,phase:Math.random()*6.3,rate:1.1+Math.random()*0.6,alt});
}
// Unbewegte Deko (Blumen, Gras, Zaun) wird in kurzen Streifen zu je einem Netz verschmolzen: viel weniger Zeichenaufrufe
const statics = [];
const stat = g => statics.push(g);
function flushStatics(wrap,len,tag,alt){
  const strips = new Map();
  for(const g of statics){
    const key = Math.floor((10-g.position.z)/len);
    for(const m of g.children){
      const q = new THREE.Mesh(m.geometry,m.material), s = g.scale, k = key+(m.castShadow?'s':'n');
      q.position.set(g.position.x+m.position.x*s.x,g.position.y+m.position.y*s.y,g.position.z+m.position.z*s.z);
      q.scale.set(m.scale.x*s.x,m.scale.y*s.y,m.scale.z*s.z); q.quaternion.set(m.quaternion.x,m.quaternion.y,m.quaternion.z,m.quaternion.w);
      q.castShadow = m.castShadow;
      if(!strips.has(k)) strips.set(k,{parts:[],zmin:1e9});
      const e = strips.get(k); e.parts.push(q); e.zmin = Math.min(e.zmin,g.position.z);
    }
  }
  for(const e of strips.values()){
    const o = bake({children:e.parts}); scene.add(o); if(tag==='forest') o.visible = false;
    movers.push({o,wrap,sway:0,phase:0,rate:1,zmin:e.zmin,tag,alt});
  }
  statics.length = 0;
}
// Hütten in drei Bauarten: 0 Almhütte (Steinsockel, Holzwände), 1 Heustadel (Blockbau, Schindeldach, Bank), 2 Sennerhaus (weißer Sockel, Balkon mit Blumen)
// Pigs wallow behind the road fence near the huts (fencePigs) and one sometimes crosses the road (makePig); a rooster sits on the roof ridge (built from plain parts so the scenery huts can still be baked)
function yawPart(h,ox,oz,ry,geo,col,sx,sy,sz,x,y,z,rz=0){
  const c = Math.cos(ry), sn = Math.sin(ry), m = part(h,geo,col,sx,sy,sz,ox+x*c+z*sn,y,oz-x*sn+z*c,false); m.rotation.set(0,ry,rz); return m;
}
function pigAt(h,ox,oz,ry,pose,patch,noLegs){   // pose 0 standing, 1 lying; the pig looks along local +x
  const Q = (...a)=>yawPart(h,ox,oz,ry,...a), lie = pose===1, by = lie ? 0.3 : 0.5, pink = 0xf2a6b0, dark = 0xe38d9b;
  Q(ballG,pink,1.0,0.62,0.62,0,by,0); Q(ballG,0x8a6e55,0.5,0.3,0.66,0.12,by-0.12,0); Q(ballG,0x8a6e55,0.3,0.22,0.64,-0.35,by+0.02,0);   // mud on the flanks
  Q(ballG,dark,0.5,0.5,0.55,0.3,by-0.03,0);
  if(patch) Q(ballG,0x6a4b3a,0.45,0.3,0.64,-0.18,by+0.12,0);
  Q(ballG,pink,0.46,0.44,0.44,0.56,by+0.1,0);                                     // head
  Q(boxG,0xf08f9d,0.2,0.2,0.26,0.82,by+0.04,0);                                   // snout
  for(const k of [-1,1]){ Q(ballG,0x5a2a30,0.03,0.05,0.05,0.93,by+0.05,k*0.07);     // nostrils
    Q(ballG,dark,0.2,0.1,0.2,0.5,by+0.34,k*0.2,k*0.5);                             // flopped ears
    Q(ballG,0x14100e,0.04,0.05,0.04,0.72,by+0.2,k*0.15); }                         // eyes
  Q(ballG,dark,0.1,0.1,0.1,-0.52,by+0.1,0); Q(ballG,dark,0.08,0.08,0.08,-0.58,by+0.17,0.04);   // curly tail
  if(!lie && !noLegs) for(const x of [-0.3,0.32]) for(const z of [-0.2,0.2]) Q(cylG,dark,0.12,0.3,0.12,x,0.15,z);
}
function fencePigs(g,sd,x,z){   // two or three pigs wallowing right behind the road fence near a hut (sd = side of the road they stand on)
  const face = sd>0 ? Math.PI : 0;
  part(g,ballG,0x5e452c,2.6,0.03,2.2,x,0.03,z,false); part(g,ballG,0x4a3522,1.0,0.03,0.7,x+sd*0.3,0.045,z-0.3,false);
  pigAt(g,x,z+0.55,face+0.5,0,false); pigAt(g,x+sd*0.5,z-0.5,face-0.7,1,true); if(Math.random()<0.7) pigAt(g,x-sd*0.2,z-0.05,face+2.6,0,false);
}
function roofRooster(h,x,y,z,ry){   // stands on the ridge and looks along it
  const Q = (...a)=>yawPart(h,x,z,ry,...a), s = 0.95;
  Q(ballG,0x9c3d1e,0.56*s,0.42*s,0.38*s,0,y+0.44*s,0); Q(ballG,0xb8501f,0.3*s,0.34*s,0.32*s,0.2*s,y+0.42*s,0);
  for(const k of [-1,1]) Q(ballG,0x7f2f17,0.36*s,0.26*s,0.08*s,-0.02*s,y+0.46*s,k*0.19*s);
  for(const [c,a,k] of [[0x2d6a4f,1.3,0],[0x1d3f7a,0.95,0.07],[0x2d6a4f,0.6,-0.07],[0xd9892b,0.3,0]]){ const L = 0.62; Q(ballG,c,L*s,0.12*s,0.09*s,(-0.3-Math.cos(a)*L/2)*s,y+(0.56+Math.sin(a)*L/2)*s,k*s,-a); }
  Q(ballG,0xd9892b,0.2*s,0.34*s,0.2*s,0.3*s,y+0.64*s,0); Q(ballG,0xd9892b,0.2*s,0.2*s,0.18*s,0.38*s,y+0.84*s,0);
  Q(coneG,0xf0a020,0.08*s,0.14*s,0.08*s,0.52*s,y+0.82*s,0,-Math.PI/2);
  Q(ballG,0xd8231c,0.07*s,0.2*s,0.12*s,0.37*s,y+0.98*s,0); Q(ballG,0xd8231c,0.05*s,0.1*s,0.05*s,0.5*s,y+0.72*s,0);
  for(const k of [-1,1]){ Q(ballG,0x14100e,0.04*s,0.05*s,0.04*s,0.47*s,y+0.87*s,k*0.1*s); Q(cylG,0xe8b13a,0.045*s,0.3*s,0.045*s,0,y+0.15*s,k*0.1*s); Q(boxG,0xe8b13a,0.16*s,0.03*s,0.1*s,0.05*s,y+0.015*s,k*0.1*s); }
}
function buildHut(h,type,opt={}){
  // Gable roof: two slopes that meet exactly at the ridge, eaves overhang, shingle bands, verge boards, a ridge cap, a triangular gable wall at both ends and a little snow on the upper part
  const gable = (y0,half,rise,len,ov,depth,main,alt,edge,gcol)=>{
    const a = Math.atan2(rise,half), ca = Math.cos(a), sa = Math.sin(a), Ls = Math.hypot(half,rise)+ov, t = 0.13, R = [0,y0+rise];
    for(const sx of [-1,1]){
      const at = (u,off)=>[R[0]+sx*ca*u+sx*sa*off, R[1]-sa*u+ca*off];   // point on the slope: distance u down from the ridge, off along the outward normal
      let [cx,cy] = at(Ls/2,-t/2); part(h,boxG,main,Ls,t,len,cx,cy,0).rotation.z = -sx*a;
      for(let k=0;k<4;k++){ [cx,cy] = at((k+0.5)*Ls/4,0.012); part(h,boxG,k%2 ? alt : main,Ls/4*0.94,t+0.02,len+0.02,cx,cy-t/2,0,false).rotation.z = -sx*a; }
      for(const sz of [-1,1]){ [cx,cy] = at(Ls/2,-t/2); part(h,boxG,edge,Ls+0.02,t+0.07,0.09,cx,cy,sz*(len/2+0.02),false).rotation.z = -sx*a; }   // verge boards
      [cx,cy] = at(Ls*0.28,0.03); part(h,boxG,0xf4f7fa,Ls*0.56,0.07,len*0.96,cx,cy,0,false).rotation.z = -sx*a;   // snow
    }
    part(h,boxG,edge,0.22,0.13,len+0.1,0,R[1]+0.03,0,false); part(h,boxG,0xf4f7fa,0.4,0.08,len*0.97,0,R[1]+0.09,0,false);   // ridge cap with snow
    for(let k=0;k<4;k++){ const top = (k+1)/4, w = 2*half*(1-top)+0.1; if(w>0.15) for(const sz of [-1,1]) part(h,boxG,gcol,w,rise/4+0.02,0.12,0,y0+(k+0.5)*rise/4,sz*depth/2,false); }   // gable wall
  };
  if(type===1){
    for(let j=0;j<7;j++) part(h,boxG,j%2?0x6b4c31:0x7e5d3d,3.3+(j%2)*0.12,0.3,2.5+(j%2)*0.12,0,0.17+j*0.3,0,false);   // stacked logs
    gable(2.12,1.65,0.85,3.5,0.6,2.5,0x5b4d44,0x4c4039,0x3a302a,0x7e5d3d);   // weathered shingle roof with a big overhang
    part(h,boxG,0x4d3220,1.1,1.5,0.06,0,0.85,1.28,false); part(h,boxG,0x7e5d3d,0.06,1.5,0.07,0,0.85,1.3,false); part(h,boxG,0x7e5d3d,1.1,0.06,0.07,0,0.5,1.3,false);   // double door
    bench(h,-0.9,1.85,1.6,-1,true);   // bench in front, backrest towards the hut
  } else if(type===2){
    part(h,boxG,0xf0e8d8,3.4,1.1,2.8,0,0.55,0); part(h,boxG,0x7a4f2e,3.4,1.2,2.8,0,1.7,0);
    gable(2.3,1.7,0.9,3.4,0.4,2.8,0x6a3322,0x5a2a1c,0x3d2214,0x7a4f2e);
    part(h,boxG,0x5b3a22,3.6,0.08,0.7,0,1.15,1.75,false); for(const bx of [-1.7,-0.6,0.6,1.7]) part(h,boxG,0x5b3a22,0.06,0.45,0.06,bx,1.4,2.07,false); part(h,boxG,0x5b3a22,3.6,0.06,0.06,0,1.62,2.07,false);   // balcony
    for(const bx of [-1.1,0,1.1]){ part(h,boxG,0x6a3322,0.55,0.18,0.2,bx,1.28,2.12,false); part(h,ballG,[0xd8404a,0xf2a0b8,0xd8404a][Math.round(bx+1.1)%3],0.45,0.2,0.18,bx,1.43,2.12,false); }
    part(h,boxG,0x4a2f1c,0.7,1.0,0.08,0.7,0.5,1.43,false); part(h,boxG,0xf3d77a,0.55,0.5,0.08,-0.9,0.7,1.43,false); part(h,boxG,0x8b8d86,0.45,1.1,0.45,1.1,3.3,-0.6);
  } else {
    part(h,boxG,0x6e4528,3.4,0.9,2.8,0,0.45,0); part(h,boxG,0x8a5a34,3.4,1.5,2.8,0,1.65,0);
    gable(2.4,1.7,0.95,3.3,0.4,2.8,0x7a3b25,0x6a3020,0x4a2f1c,0x8a5a34);
    part(h,boxG,0x4a2f1c,0.7,1.2,0.08,0.6,0.75,1.43,false); part(h,boxG,0xf3d77a,0.6,0.5,0.08,-0.8,1.6,1.43,false); part(h,boxG,0x8b8d86,0.4,1.0,0.4,-1.0,3.3,-0.6);
    part(h,boxG,0x8a5a34,1.6,0.08,0.45,0.2,0.45,2.3,false); part(h,boxG,0x6e4528,0.08,0.45,0.4,-0.5,0.22,2.3,false); part(h,boxG,0x6e4528,0.08,0.45,0.4,0.9,0.22,2.3,false);
  }
  if(opt.rooster) roofRooster(h,0,[3.1,3.2,3.35][type===1?0:type===2?1:2]+0.1,0.3,-Math.PI/2);
}
for(let i=0;i<44;i++){
  const g = new THREE.Group(), side = i%2?1:-1;
  if(i%15===7){ // Hütte (Bauart wechselt)
    const h = new THREE.Group(), ry = -side*0.7, sc = 0.85, cy = Math.cos(ry), sy = Math.sin(ry); buildHut(h,Math.floor(i/15)%3,{rooster:i===22});
    for(const m of [...h.children]){ const px = m.position.x*sc, pz = m.position.z*sc; m.position.set(px*cy+pz*sy,m.position.y*sc,-px*sy+pz*cy); m.scale.set(m.scale.x*sc,m.scale.y*sc,m.scale.z*sc); m.rotation.y = ry; g.add(m); }   // flattened so the whole hut can be baked
    part(g,cylG,0x4a7834,5,0.02,4.4,0,0.01,0,false);   // ground shadow
    if(i%30===7 || i===22) fencePigs(g,side,-side*4.5,-0.6);   // pigs straight behind the road fence
    g.position.x = side*10;
  } else { // Tanne
    const k = 0.8+Math.random()*0.6;
    part(g,cylG,0x6e472b,0.4,1,0.4,0,0.5,0);
    part(g,cylG,0x4a7834,3.2,0.02,3.2,0.5,0.01,0.3,false);   // ground shadow
    [[2.4,1.7,1.5],[1.9,1.5,2.3],[1.3,1.3,3.1]].forEach(([w,h,y],j)=>part(g,coneG,[0x2b6e44,0x34794c,0x3d8c56][j],w,h,w,0,y,0));
    g.scale.setScalar(k); g.position.x = side*(6+Math.random()*10);
  }
  g.position.z = 10-i*2.4; mover(g,105.6,i%15===7 ? 0 : 1,'trees');
}
for(let i=0;i<90;i++){ // Blumen und Steine
  const g = new THREE.Group();
  if(i%9===0) part(g,ballG,0x9a9a94,0.8,0.5,0.7,0,0.1,0,false);
  else { part(g,boxG,0x3f7d2c,0.05,0.25,0.05,0,0.12,0,false);
    part(g,ballG,[0xffffff,0xffd93b,0xe4507a,0x7a6ae0][i%4],0.2,0.12,0.2,0,0.28,0,false); }
  g.position.set((i%2?1:-1)*(4.7+Math.random()*5),0,10-i*1.2); stat(g);
}
for(let i=0;i<90;i++){ // Grasbüschel in der Wiese und am Wegrand
  const g = new THREE.Group(), n = 4+Math.floor(Math.random()*4), dark = Math.random()<0.5;
  for(let j=0;j<n;j++){
    const a = j/n*Math.PI*2, b = part(g,coneG,j%2?(dark?0x3f7f2c:0x4f8f33):(dark?0x5a9a3a:0x78b84c),0.16,0.4+Math.random()*0.35,0.16,Math.cos(a)*0.08,0.18,Math.sin(a)*0.08,false);
    b.rotation.set(Math.sin(a)*0.45,0,-Math.cos(a)*0.45); b.position.y = b.scale.y/2-0.04;
  }
  g.scale.setScalar(0.8+Math.random()*0.9);
  const near = i%3===0;
  g.position.set((i%2?1:-1)*(near ? 4.0+Math.random()*0.45 : 4.8+Math.random()*9),0,10-i*1.2); stat(g);
}
const signGs = [], benchGs = [];
for(let i=0;i<6;i++){ // Wegweiser: randomly wooden or yellow like the Austrian trail signs
  const g = new THREE.Group(), side = i%2?1:-1, yel = Math.random()<0.5;
  part(g,cylG,yel?0x8d949a:0x7a5a36,yel?0.1:0.14,1.75,yel?0.1:0.14,0,0.87,0,false);
  [[1.5,0.9,0.12],[1.15,0.8,-0.1]].forEach(([y,w,r],j)=>{
    const cz = -side*w*0.35, ez = cz+(j?-1:1)*w*0.42;
    const b = part(g,boxG,yel?0xf5d20c:0x9c6638,0.07,0.22,w,0.03,y,cz,false); b.rotation.y = r*side;
    if(yel){ part(g,boxG,0x1c1a10,0.08,0.035,w*0.55,0.03,y+0.03,cz,false).rotation.y = r*side;      // black lettering line
             part(g,boxG,0xc8321f,0.08,0.05,0.07,0.03,y-0.055,ez,false).rotation.y = r*side; }      // red trail marker
    else part(g,boxG,0xf1e6c4,0.075,0.06,0.12,0.03,y,ez,false).rotation.y = r*side;
  });
  part(g,cylG,0x4a7834,1.0,0.02,1.0,0,0.01,0,false);
  g.position.set(side*(4.9+Math.random()*0.5),0,10-i*18-Math.random()*6); stat(g); signGs.push(g);
}
// Wooden bench like the real ones on the mountain paths: three seat planks, two backrest slats, square posts that stick out above the back; bd = side of the backrest
function bench(g,cx,cz,len,bd,alongX){
  const P = (col,l,h,t,u,y,v)=> alongX ? part(g,boxG,col,l,h,t,cx+u,y,cz+v,false) : part(g,boxG,col,t,h,l,cx+v,y,cz+u,false);
  for(let i=0;i<3;i++) P(0xb4905f,len,0.05,0.13,0,0.46,(i-1)*0.145);                    // seat planks
  for(const [y,c] of [[0.72,0xa8855a],[0.9,0x9d7b52]]) P(c,len,0.12,0.045,0,y,bd*0.25);  // backrest slats
  for(const u of [-len/2+0.1,len/2-0.1]){ P(0x7d5f40,0.075,1.04,0.075,u,0.52,bd*0.3); P(0x7d5f40,0.075,0.44,0.075,u,0.22,-bd*0.2); P(0x7d5f40,0.06,0.07,0.36,u,0.4,0); }   // back posts, front legs, cross rails
}
// Rustic bench: thick plank seat on two log stumps, tall backrest board with a wavy live edge
function benchRustic(g,cx,cz,len,bd){
  const P = (geo,col,sx,sy,sz,x,y,z)=>part(g,geo,col,sx,sy,sz,cx+x,y,cz+z,false);
  P(boxG,0xd6ad74,0.46,0.09,len,0,0.54,0);                                                // thick plank seat
  for(const u of [-len*0.3,len*0.3]){ P(cylG,0xc79a5c,0.4,0.5,0.4,0,0.27,u).rotation.z = Math.PI/2; P(boxG,0xa8794a,0.34,0.07,0.3,0,0.035,u); }   // log stumps and feet
  for(const u of [-len/2+0.12,len/2-0.12]) P(boxG,0xc79a5c,0.09,0.62,0.11,bd*0.2,0.86,u);   // back posts
  P(boxG,0xd9b27a,0.05,0.36,len+0.1,bd*0.2,1.08,0);                                      // backrest board
  for(let k=0;k<6;k++){ const h = 0.06+0.06*((k*5)%3), w = (len+0.1)/6; P(boxG,0xd9b27a,0.05,h,w+0.01,bd*0.2,1.26+h/2,-len/2-0.05+w*(k+0.5)); }   // wavy top edge
  P(boxG,0xb8894f,0.012,0.14,0.42,bd*0.2-bd*0.03,1.08,len*0.12);                         // burned-in picture
}
for(let i=0;i<4;i++){ // Holzbank, Lehne zeigt weg vom Weg
  const g = new THREE.Group(), side = i%2?1:-1;
  if(i%2) benchRustic(g,0,0,1.9,side); else bench(g,0,0,1.7,side,false);
  part(g,cylG,0x4a7834,1.2,0.02,2.0,0,0.01,0,false);
  g.position.set(side*(5.6+Math.random()*0.6),0,5-i*27-Math.random()*8); stat(g); benchGs.push(g);
}
for(const sg of signGs){ for(let tries=0;tries<20 && benchGs.some(b=>Math.sign(b.position.x)===Math.sign(sg.position.x) && Math.abs(b.position.z-sg.position.z)<7);tries++) sg.position.z -= 2.5; }   // a signpost never stands in front of a bench
for(let i=0;i<9;i++){ // Steinmännchen
  const g = new THREE.Group(), side = i%2?1:-1;
  [[0.55,0.4,0.2],[0.4,0.3,0.5],[0.26,0.22,0.72],[0.14,0.12,0.88]].forEach(([w,h,y],j)=>part(g,rockG,j%2?0x8b8d86:0x7a7c76,w,h,w*0.9,(j%2?0.02:-0.02),y,0,false));
  g.position.set(side*(4.8+Math.random()*3.5),0,10-i*12-Math.random()*5); stat(g);
}
flushStatics(108,7.2);
// Above the treeline (about 1900 m) there are no fir trees: boulders, dwarf pines and a few stunted larches instead
for(let i=0;i<50;i++) for(const side of [-1,1]){
  const g = new THREE.Group(), r = Math.random(), k = 0.8+Math.random()*0.9;
  if(r<0.45){
    part(g,rockG,0x8b8d86,1.4*k,1.0*k,1.2*k,0,0.4*k,0);
    part(g,rockG,0x74766f,0.8*k,0.6*k,0.8*k,0.7*k,0.25*k,0.3).rotation.set(0.5,0.4,0.2);
    if(Math.random()<0.4) snowCap(g,0.95*k,0.85*k,0,0.82*k,0);   // snow on top
  } else if(r<0.8){
    part(g,ballG,0x2f4f2a,1.8*k,0.7*k,1.5*k,0,0.3*k,0); part(g,ballG,0x3a6030,1.1*k,0.5*k,1.0*k,0.5*k,0.35*k,0.2);
    if(Math.random()<0.6){ snowCap(g,1.0*k,0.85*k,-0.1*k,0.56*k,0); snowCap(g,0.5*k,0.45*k,0.5*k,0.6*k,0.2); }   // snow cushion on the pine
  } else {
    part(g,cylG,0x5a3f26,0.2,0.8,0.2,0,0.4,0);
    part(g,coneG,0x6f9a48,1.0*k,1.6*k,1.0*k,0,1.4*k,0);
  }
  g.position.set(side*(5+Math.random()*7),0,10-i*2.2-Math.random()*1.2); stat(g);
}
// patches of old snow on the ground above the treeline: 3-6 overlapping flat blobs, lit white with a cool blue shade
for(let i=0;i<34;i++) for(const side of [-1,1]){ if(Math.random()<0.6) continue;
  const g = new THREE.Group(), n = 3+Math.floor(Math.random()*4), w = 0.5+Math.random()*1.3;
  for(let j=0;j<n;j++){ const a = Math.random()*6.28, r = Math.random()*w*0.7; part(g,ballG,j%2?0xf0f5f9:0xdde8f1,w*(0.5+Math.random()*0.5),0.04,w*(0.35+Math.random()*0.4),Math.cos(a)*r,0.02+j*0.004,Math.sin(a)*r,false); }
  part(g,ballG,0xb4c8dc,w*1.05,0.03,w*0.8,0.05,0.012,0.05,false);
  g.position.set(side*(4.6+Math.random()*3.5),0,10-i*3.2-Math.random()*2); stat(g); }
flushStatics(108,7.2,undefined,'alp');
// Alpenrosen (Rhododendron): low dark-green bushes with clusters of pink blossoms, mostly above the treeline, a few in the upper forest
const roseBush = (px,pz)=>{
  const g = new THREE.Group(), k = 0.7+Math.random()*0.6;
  part(g,ballG,0x2c4a26,1.3*k,0.6*k,1.1*k,0,0.3*k,0); part(g,ballG,0x38602f,0.9*k,0.5*k,0.8*k,0.45*k,0.4*k,0.15);
  const n = 6+Math.floor(Math.random()*4);
  for(let j=0;j<n;j++){ const a = Math.random()*Math.PI*2, rr = Math.random()*0.5*k;
    part(g,ballG,j%3?0xd6307f:0xe85a9c,0.26*k,0.2*k,0.26*k,Math.cos(a)*rr*1.2,0.62*k+Math.random()*0.1,Math.sin(a)*rr,false); }
  g.position.set(px,0,pz); stat(g);
};
for(let i=0;i<22;i++) for(const side of [-1,1]){ if(Math.random()<0.6) continue; const z = 10-i*5-Math.random()*3, x = side*(4.9+Math.random()*4);
  roseBush(x,z); if(Math.random()<0.3) roseBush(x+side*(0.7+Math.random()*0.8),z+0.6+Math.random()); }
flushStatics(108,7.2,undefined,'alp');
for(let i=0;i<10;i++) for(const side of [-1,1]){ if(Math.random()<0.7) continue; roseBush(side*(5.2+Math.random()*3),10-i*11-Math.random()*4); }
flushStatics(108,7.2,undefined,'trees');
// Progression: the world fills up with every successful descent (arrival in the valley). In a race everything is on so both phones build the same track.
let wins = 0; try{ wins = +localStorage.getItem('almradl-wins')||0; }catch{}
const WINREQ = {hiker:1,milk:1,logbridge:1,marmot:1,goat:1,game:2,hikerdog:2,tractor:2,narrow:2,roe:2,stag:3,bull:3,chamois:3,eagle:3,hunter:4,trailer:4,ibex:4};
const gate = f => (typeof net!=='undefined' && net.race) || wins >= (WINREQ[f]||0);
// Alpine flowers per altitude zone (0 rock, 1 meadow, 2 mountain forest, 3 valley): compact clusters of 3-7 blooms. Neighbouring zones overlap by ~40 m.
const FLORA = [
  [['edel',3],['frue',3],['aster',3]],
  [['gent',3],['arnica',3],['kuh',2],['silber',2],['verg',3]],
  [['troll',3],['martag',3],['nigri',1]],
  [['butter',3],['marg',3],['gera',2]],
];
function bloomAt(g,col,ctr,size,x,z,h=0.1,flat=0.35){ part(g,ballG,col,size,size*flat,size,x,h,z,false); if(ctr!==null) part(g,ballG,ctr,size*0.4,size*0.2,size*0.4,x,h+size*flat*0.6,z,false); }
function flowerCluster(kind,px,pz){
  const g = new THREE.Group(), R = Math.random, n = 3+Math.floor(R()*5);
  part(g,ballG,0x4f8a34,0.5,0.1,0.5,0,0.04,0,false);   // leaf rosette
  for(let i=0;i<n;i++){ const a = R()*6.28, r = 0.1+R()*0.28, x = Math.cos(a)*r, z = Math.sin(a)*r;
    switch(kind){
      case 'edel': bloomAt(g,0xf4f2e6,0xd4d28a,0.16,x,z,0.1,0.25); break;
      case 'frue': bloomAt(g,0x1f5fd6,0xf1f1ff,0.1,x,z,0.07); break;
      case 'aster': bloomAt(g,0x8a55c8,0xf0cf3c,0.15,x,z,0.12,0.3); break;
      case 'gent': bloomAt(g,0x1a3fb8,0xdfe6ff,0.19,x,z,0.12,0.7); break;
      case 'arnica': bloomAt(g,0xf7bf16,0xd98a10,0.17,x,z,0.18,0.3); break;
      case 'kuh': bloomAt(g,i%2?0xf6f4ea:0xf2e27a,null,0.17,x,z,0.2,0.7); break;
      case 'silber': bloomAt(g,0xc9ccd0,0xe6e8ea,0.24,x*1.2,z*1.2,0.07,0.2); break;
      case 'verg': bloomAt(g,0x6fb4ee,0xf4d84a,0.08,x,z,0.1); break;
      case 'troll': bloomAt(g,0xffcf1a,null,0.17,x,z,0.3,1); break;
      case 'martag': bloomAt(g,0xb95a9a,0x6a2a58,0.15,x,z,0.45,0.8); break;
      case 'nigri': bloomAt(g,0x4a1418,null,0.09,x,z,0.2,2); break;
      case 'butter': bloomAt(g,0xffd21c,null,0.1,x,z,0.12,0.4); break;
      case 'marg': bloomAt(g,0xfbfbf6,0xf2c21b,0.15,x,z,0.2,0.2); break;
      case 'gera': bloomAt(g,0xd8232f,null,0.15,x,z,0.25,0.6); break;
    } }
  g.position.set(px,0,pz); stat(g);
}
for(let zn=0; zn<4; zn++){
  const tab = FLORA[zn].slice(0,2+wins), tot = tab.reduce((a,b)=>a+b[1],0);   // few species at the start, one more per successful descent
  for(let i=0;i<40;i++) for(const side of [-1,1]){ if(Math.random()<0.5) continue;
    let r = Math.random()*tot, kind = tab[0][0]; for(const [k,w] of tab){ if((r-=w)<0){ kind = k; break; } }
    const bright = kind==='arnica'||kind==='troll'||kind==='butter'||kind==='edel'||kind==='gera';   // bright ones near the edge of the road as signposts
    flowerCluster(kind,side*(bright ? 3.7+Math.random()*1.0 : 3.9+Math.random()*1.8),10-i*2.7-Math.random()*2);
  }
  flushStatics(108,7.2,undefined,'f'+zn);
}
for(const x of [-4.25,4.25]){ for(let i=0;i<30;i++){ // Weidezaun
  const g = new THREE.Group();
  const r = Math.random();   // now and then a different kind of fence
  if(r<0.55){
    part(g,boxG,0x7a5a36,0.18,0.95,0.18,0,0.47,0);
    for(const y of [0.4,0.75]) part(g,boxG,0x9c6638,0.08,0.09,3.6,0,y,-1.8,false);
  } else if(r<0.7){   // three rails, taller post
    part(g,boxG,0x7a5a36,0.18,1.15,0.18,0,0.57,0);
    for(const y of [0.3,0.62,0.94]) part(g,boxG,0xa5804f,0.08,0.09,3.6,0,y,-1.8,false);
  } else if(r<0.82){   // crossed boards
    part(g,boxG,0x7a5a36,0.18,0.95,0.18,0,0.47,0);
    for(const y of [0.2,0.85]) part(g,boxG,0x9c6638,0.08,0.09,3.6,0,y,-1.8,false);
    for(const k of [-1,1]) part(g,boxG,0xb08a58,0.07,0.08,3.75,0,0.52,-1.8,false).rotation.x = k*0.17;
  } else if(r<0.92){   // low dry-stone wall
    for(let j=0;j<7;j++) part(g,rockG,j%2?0x8b8d86:0x7a7c76,0.65,0.45+(j%3)*0.08,0.75,0,0.2,-0.25-j*0.52,false);
    part(g,ballG,0x5f8f35,0.5,0.1,3.4,0,0.45,-1.8,false);
  } else if(r<0.96){   // plain again
    part(g,boxG,0x7a5a36,0.18,0.95,0.18,0,0.47,0);
    for(const y of [0.4,0.75]) part(g,boxG,0x9c6638,0.08,0.09,3.6,0,y,-1.8,false);
  } else {   // weathered fence with a fallen rail
    part(g,boxG,0x6c5030,0.18,0.9,0.18,0,0.45,0).rotation.z = 0.08;
    part(g,boxG,0x9c6638,0.08,0.09,3.6,0,0.75,-1.8,false);
    part(g,boxG,0x9c6638,0.08,0.09,2.0,0,0.2,-1.3,false).rotation.x = 0.35;
  }
  g.position.set(x,0,10-i*3.6); stat(g);
}
  flushStatics(108,21.6,'fence');
}
for(let i=0;i<45;i++) for(const side of [-1,1]){ // Wald am Trail
  const g = new THREE.Group(), k = 0.9+Math.random()*0.7;
  part(g,cylG,0x5a3f26,0.4,1,0.4,0,0.5,0);
  part(g,cylG,0x233a1e,3.2,0.02,3.2,0.5,0.01,0.3,false);   // ground shadow
  [[2.4,1.7,1.5],[1.9,1.5,2.3],[1.3,1.3,3.1]].forEach(([w,h,y],j)=>part(g,coneG,[0x24603b,0x2b6e44,0x347a4c][j],w,h,w,0,y,0));
  g.scale.setScalar(k); g.position.set(side*(3.7+Math.random()*4.5),0,10-i*2.4-Math.random()*1.2); stat(g);
  if(i%2){
    const b = new THREE.Group();
    part(b,ballG,0x2f5a2a,1.1,0.7,1,0,0.3,0); part(b,ballG,0x3f7a32,0.7,0.5,0.7,0.3,0.45,0.1);
    b.position.set(side*(2.7+Math.random()*0.8),0,10-i*2.4-1.2); stat(b);
  }
}
flushStatics(108,21.6,'forest');
