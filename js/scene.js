'use strict';
// Alm-X-Press · Szenen-Schicht (THREE-ähnliche Objekte, Geometrien, Kamera)
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
const B = BABYLON;
const $ = id => document.getElementById(id);

// ---------------------------------------------------------------
// Kleine Szenen-Schicht: behält die Spielcode-Schnittstelle (Gruppen, Meshes, Transformationen)
// und zeichnet alles mit Babylon.js. Rechtshändiges Koordinatensystem wie zuvor: -z ist vorne.
// ---------------------------------------------------------------
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
class V3{
  constructor(x=0,y=0,z=0){ this.x = x; this.y = y; this.z = z; }
  set(x,y,z){ this.x = x; this.y = y; this.z = z; return this; }
  setScalar(s){ this.x = this.y = this.z = s; return this; }
  copy(v){ this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  clone(){ return new V3(this.x,this.y,this.z); }
  fromArray(a){ this.x = a[0]; this.y = a[1]; this.z = a[2]; return this; }
  add(v){ this.x += v.x; this.y += v.y; this.z += v.z; return this; }
  sub(v){ this.x -= v.x; this.y -= v.y; this.z -= v.z; return this; }
  addScaledVector(v,s){ this.x += v.x*s; this.y += v.y*s; this.z += v.z*s; return this; }
  length(){ return Math.hypot(this.x,this.y,this.z); }
  normalize(){ const l = this.length() || 1; this.x /= l; this.y /= l; this.z /= l; return this; }
  applyQuaternion(q){
    const {x,y,z} = this, ix = q.w*x+q.y*z-q.z*y, iy = q.w*y+q.z*x-q.x*z, iz = q.w*z+q.x*y-q.y*x, iw = -q.x*x-q.y*y-q.z*z;
    this.x = ix*q.w+iw*-q.x+iy*-q.z-iz*-q.y; this.y = iy*q.w+iw*-q.y+iz*-q.x-ix*-q.z; this.z = iz*q.w+iw*-q.z+ix*-q.y-iy*-q.x;
    return this;
  }
}
class Quat{
  constructor(cb){ this.x = 0; this.y = 0; this.z = 0; this.w = 1; this.cb = cb; }
  _set(x,y,z,w){ this.x = x; this.y = y; this.z = z; this.w = w; }
  _changed(){ this.cb?.(); return this; }
  set(x,y,z,w){ this._set(x,y,z,w); return this._changed(); }
  copy(q){ this._set(q.x,q.y,q.z,q.w); return this._changed(); }
  setFromAxisAngle(a,ang){ const s = Math.sin(ang/2); this._set(a.x*s,a.y*s,a.z*s,Math.cos(ang/2)); return this._changed(); }
  setFromUnitVectors(a,b){
    let r = a.x*b.x+a.y*b.y+a.z*b.z+1, x,y,z;
    if(r<1e-8){ r = 0; if(Math.abs(a.x)>Math.abs(a.z)){ x = -a.y; y = a.x; z = 0; } else { x = 0; y = -a.z; z = a.y; } }
    else { x = a.y*b.z-a.z*b.y; y = a.z*b.x-a.x*b.z; z = a.x*b.y-a.y*b.x; }
    const l = Math.hypot(x,y,z,r) || 1; this._set(x/l,y/l,z/l,r/l); return this._changed();
  }
  mul(a,b){   // a * b
    return [a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y, a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x, a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w, a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z];
  }
  premultiply(q){ const a = q, b = this; this._set(a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y, a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x, a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w, a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z); return this._changed(); }
}
const AX = {X:[1,0,0],Y:[0,1,0],Z:[0,0,1]};
const axisQ = (c,a) => { const s = Math.sin(a/2), v = AX[c]; return {x:v[0]*s,y:v[1]*s,z:v[2]*s,w:Math.cos(a/2)}; };
class Euler{
  constructor(cb){ this._x = 0; this._y = 0; this._z = 0; this._order = 'XYZ'; this.cb = cb; }
  get x(){ return this._x; } set x(v){ this._x = v; this.cb?.(); }
  get y(){ return this._y; } set y(v){ this._y = v; this.cb?.(); }
  get z(){ return this._z; } set z(v){ this._z = v; this.cb?.(); }
  get order(){ return this._order; } set order(o){ this._order = o; this.cb?.(); }
  set(x,y,z){ this._x = x; this._y = y; this._z = z; this.cb?.(); return this; }
}
class Obj{
  constructor(){
    this.position = new V3(); this.scale = new V3(1,1,1); this.children = []; this.parent = null; this.visible = true; this.userData = {};
    this.castShadow = false; this.receiveShadow = false; this.frustumCulled = true; this.renderOrder = 0;
    this._lock = false;
    this.rotation = new Euler(()=>{ if(!this._lock) this._eulerToQuat(); });
    this.quaternion = new Quat(()=>{ if(!this._lock) this._quatToEuler(); });
  }
  _eulerToQuat(){   // allocation-free: this runs for every rotated object in every frame
    const e = this.rotation, o = e._order;
    let ax = 0, ay = 0, az = 0, aw = 1;
    for(let i=0;i<3;i++){
      const c = o.charCodeAt(i), ang = c===88 ? e._x : c===89 ? e._y : e._z, sn = Math.sin(ang/2), bw = Math.cos(ang/2);
      const bx = c===88 ? sn : 0, by = c===89 ? sn : 0, bz = c===90 ? sn : 0;
      const nx = aw*bx+ax*bw+ay*bz-az*by, ny = aw*by-ax*bz+ay*bw+az*bx, nz = aw*bz+ax*by-ay*bx+az*bw, nw = aw*bw-ax*bx-ay*by-az*bz;
      ax = nx; ay = ny; az = nz; aw = nw;
    }
    this.quaternion._set(ax,ay,az,aw);
  }
  _quatToEuler(){
    const {x,y,z,w} = this.quaternion, e = this.rotation;
    const m11 = 1-2*(y*y+z*z), m12 = 2*(x*y-w*z), m13 = 2*(x*z+w*y), m21 = 2*(x*y+w*z), m22 = 1-2*(x*x+z*z), m23 = 2*(y*z-w*x),
      m31 = 2*(x*z-w*y), m32 = 2*(y*z+w*x), m33 = 1-2*(x*x+y*y);
    if(e._order==='YXZ'){
      e._x = Math.asin(-clamp(m23,-1,1));
      if(Math.abs(m23)<0.9999999){ e._y = Math.atan2(m13,m33); e._z = Math.atan2(m21,m22); } else { e._y = Math.atan2(-m31,m11); e._z = 0; }
    } else {
      e._y = Math.asin(clamp(m13,-1,1));
      if(Math.abs(m13)<0.9999999){ e._x = Math.atan2(-m23,m33); e._z = Math.atan2(-m12,m11); } else { e._x = Math.atan2(m32,m22); e._z = 0; }
    }
  }
  get isMesh(){ return false; }
  add(...objs){ for(const o of objs){ o.parent?.remove(o); o.parent = this; this.children.push(o); } return this; }
  remove(o){ const i = this.children.indexOf(o); if(i>=0){ this.children.splice(i,1); o.parent = null; o._release(); } return this; }
  traverse(f){ f(this); for(const c of this.children) c.traverse(f); }
  _release(){ for(const c of this.children) c._release(); if(this.bn){ if(this.isMesh) shadowGen.removeShadowCaster(this.bn); this.bn.dispose(); this.bn = null; } }
  _copyTo(c){
    c.position.copy(this.position); c.scale.copy(this.scale); c.rotation._order = this.rotation._order;
    c.quaternion._set(this.quaternion.x,this.quaternion.y,this.quaternion.z,this.quaternion.w); c._quatToEuler();
    c.visible = this.visible; c.castShadow = this.castShadow; c.receiveShadow = this.receiveShadow;
    c.userData = Object.assign({},this.userData);
    for(const k of this.children) c.add(k.clone(true));
    return c;
  }
  clone(){ return this._copyTo(new Obj()); }
}
class MeshObj extends Obj{
  constructor(geometry,material){ super(); this.geometry = geometry; this.material = material; }
  get isMesh(){ return true; }
  clone(){ return this._copyTo(new MeshObj(this.geometry,this.material)); }
}

// ----- Farben, Material, Textur -----
const lin = c => c<=0.04045 ? c/12.92 : Math.pow((c+0.055)/1.055,2.4);
class Col{
  constructor(v=0xffffff){ this.set(v); }
  set(v){
    if(typeof v==='string') v = parseInt(v.replace('#',''),16);
    this.r = lin((v>>16&255)/255); this.g = lin((v>>8&255)/255); this.b = lin((v&255)/255); return this;
  }
}
class Mat{
  constructor(p,unlit){
    this.color = new Col(p.color ?? 0xffffff); this.vertexColors = !!p.vertexColors; this.map = p.map || null; this.transparent = !!p.transparent;
    this.opacity = p.opacity ?? 1; this.depthWrite = p.depthWrite ?? true; this.fog = p.fog ?? true; this.side = p.side || 0; this.alphaMap = p.alphaMap || null;
    this.polygonOffset = !!p.polygonOffset; this.unlit = unlit; this.bend = false; this.road = null;
  }
  clone(){ const m = new Mat({},this.unlit); Object.assign(m,this); m.color = new Col(); Object.assign(m.color,this.color); m.bm = null; return m; }
  dispose(){ if(this.bm){ this.bm.dispose(); this.bm = null; } }
}
class CanvasTexture{
  constructor(image){ this.image = image; this.repeat = {x:1,y:1,set(x,y){ this.x = x; this.y = y; }}; this.offset = {x:0,y:0}; this.wrapS = this.wrapT = 0; this.anisotropy = 1; }
}
const RepeatWrapping = 1000, DoubleSide = 2, SRGBColorSpace = 'srgb';
class Fog{ constructor(color,near,far){ this.color = color; this.near = near; this.far = far; } }

// ----- Geometrien (gleiche Form und Windung wie zuvor) -----
class Geo{
  constructor(){ this.pos = []; this.nor = []; this.uv = []; this.idx = []; }
  fin(){ this.pos = new Float32Array(this.pos); this.nor = new Float32Array(this.nor); this.uv = new Float32Array(this.uv); this.idx = new Uint32Array(this.idx); return this; }
  rotateX(a){
    const c = Math.cos(a), s = Math.sin(a);
    for(const arr of [this.pos,this.nor]) for(let i=0;i<arr.length;i+=3){ const y = arr[i+1], z = arr[i+2]; arr[i+1] = y*c-z*s; arr[i+2] = y*s+z*c; }
    return this;
  }
}
function plane(g,u,v,w,ud,vd,width,height,depth,gx,gy){
  const sw = width/gx, sh = height/gy, hw = width/2, hh = height/2, hd = depth/2, base = g.pos.length/3, vec = [0,0,0], ix_ = {x:0,y:1,z:2};
  for(let iy=0;iy<=gy;iy++) for(let ix=0;ix<=gx;ix++){
    const x = ix*sw-hw, y = iy*sh-hh;
    vec[ix_[u]] = x*ud; vec[ix_[v]] = y*vd; vec[ix_[w]] = hd; g.pos.push(...vec);
    vec[ix_[u]] = 0; vec[ix_[v]] = 0; vec[ix_[w]] = depth>0 ? 1 : -1; g.nor.push(...vec);
    g.uv.push(ix/gx,1-iy/gy);
  }
  for(let iy=0;iy<gy;iy++) for(let ix=0;ix<gx;ix++){
    const a = base+ix+(gx+1)*iy, b = base+ix+(gx+1)*(iy+1), c = base+ix+1+(gx+1)*(iy+1), d = base+ix+1+(gx+1)*iy;
    g.idx.push(a,b,d,b,c,d);
  }
}
function BoxGeometry(w,h,d,ws=1,hs=1,ds=1){
  const g = new Geo();
  plane(g,'z','y','x',-1,-1,d,h,w,ds,hs); plane(g,'z','y','x',1,-1,d,h,-w,ds,hs);
  plane(g,'x','z','y',1,1,w,d,h,ws,ds); plane(g,'x','z','y',1,-1,w,d,-h,ws,ds);
  plane(g,'x','y','z',1,-1,w,h,d,ws,hs); plane(g,'x','y','z',-1,-1,w,h,-d,ws,hs);
  return g.fin();
};
function PlaneGeometry(w,h,gx=1,gy=1){
  const g = new Geo(), sw = w/gx, sh = h/gy;
  for(let iy=0;iy<=gy;iy++) for(let ix=0;ix<=gx;ix++){ g.pos.push(ix*sw-w/2,-(iy*sh-h/2),0); g.nor.push(0,0,1); g.uv.push(ix/gx,1-iy/gy); }
  for(let iy=0;iy<gy;iy++) for(let ix=0;ix<gx;ix++){
    const a = ix+(gx+1)*iy, b = ix+(gx+1)*(iy+1), c = ix+1+(gx+1)*(iy+1), d = ix+1+(gx+1)*iy; g.idx.push(a,b,d,b,c,d);
  }
  return g.fin();
};
function SphereGeometry(r,ws,hs,phiS=0,phiL=Math.PI*2,thS=0,thL=Math.PI){
  const g = new Geo(), grid = [], thE = thS+thL; let n = 0;
  for(let iy=0;iy<=hs;iy++){
    const row = [], v = iy/hs;
    for(let ix=0;ix<=ws;ix++){
      const u = ix/ws, px = -r*Math.cos(phiS+u*phiL)*Math.sin(thS+v*thL), py = r*Math.cos(thS+v*thL), pz = r*Math.sin(phiS+u*phiL)*Math.sin(thS+v*thL);
      g.pos.push(px,py,pz); const l = Math.hypot(px,py,pz) || 1; g.nor.push(px/l,py/l,pz/l); g.uv.push(u,1-v); row.push(n++);
    }
    grid.push(row);
  }
  for(let iy=0;iy<hs;iy++) for(let ix=0;ix<ws;ix++){
    const a = grid[iy][ix+1], b = grid[iy][ix], c = grid[iy+1][ix], d = grid[iy+1][ix+1];
    if(iy!==0||thS>0) g.idx.push(a,b,d);
    if(iy!==hs-1||thE<Math.PI) g.idx.push(b,c,d);
  }
  return g.fin();
};
function CylinderGeometry(rt,rb,h,rs=8){
  const g = new Geo(), idx = []; let n = 0;
  for(let y=0;y<=1;y++){
    const v = y, radius = v*(rb-rt)+rt, row = [];
    for(let x=0;x<=rs;x++){
      const u = x/rs, th = u*Math.PI*2, s = Math.sin(th), c = Math.cos(th);
      g.pos.push(radius*s,-v*h+h/2,radius*c); const nv = new V3(s,(rb-rt)/h,c).normalize(); g.nor.push(nv.x,nv.y,nv.z); g.uv.push(u,1-v); row.push(n++);
    }
    idx.push(row);
  }
  for(let x=0;x<rs;x++){
    const a = idx[0][x], b = idx[1][x], c = idx[1][x+1], d = idx[0][x+1];
    if(rt>0) g.idx.push(a,b,d);
    if(rb>0) g.idx.push(b,c,d);
  }
  const cap = top => {
    const radius = top ? rt : rb, sign = top ? 1 : -1, start = n;
    for(let x=1;x<=rs;x++){ g.pos.push(0,h/2*sign,0); g.nor.push(0,sign,0); g.uv.push(0.5,0.5); n++; }
    const end = n;
    for(let x=0;x<=rs;x++){
      const th = x/rs*Math.PI*2, c = Math.cos(th), s = Math.sin(th);
      g.pos.push(radius*s,h/2*sign,radius*c); g.nor.push(0,sign,0); g.uv.push(c*0.5+0.5,s*0.5*sign+0.5); n++;
    }
    for(let x=1;x<=rs;x++){ const c = start+x-1, i = end+x-1; if(top) g.idx.push(i,i+1,c); else g.idx.push(i+1,i,c); }
  };
  if(rt>0) cap(true); if(rb>0) cap(false);
  return g.fin();
};
function ConeGeometry(r,h,rs){ return CylinderGeometry(0,r,h,rs); }
function TorusGeometry(radius,tube,rs,ts){
  const g = new Geo();
  for(let j=0;j<=rs;j++) for(let i=0;i<=ts;i++){
    const u = i/ts*Math.PI*2, v = j/rs*Math.PI*2;
    const x = (radius+tube*Math.cos(v))*Math.cos(u), y = (radius+tube*Math.cos(v))*Math.sin(u), z = tube*Math.sin(v);
    g.pos.push(x,y,z); const nv = new V3(x-radius*Math.cos(u),y-radius*Math.sin(u),z).normalize(); g.nor.push(nv.x,nv.y,nv.z); g.uv.push(i/ts,j/rs);
  }
  for(let j=1;j<=rs;j++) for(let i=1;i<=ts;i++){
    const a = (ts+1)*j+i-1, b = (ts+1)*(j-1)+i-1, c = (ts+1)*(j-1)+i, d = (ts+1)*j+i; g.idx.push(a,b,d,b,c,d);
  }
  return g.fin();
};
function IcosahedronGeometry(r){
  const t = (1+Math.sqrt(5))/2, g = new Geo();
  const V = [[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(v=>{ const l = Math.hypot(...v); return v.map(c=>c/l*r); });
  const F = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  let n = 0;
  for(const f of F){
    const [a,b,c] = f.map(i=>V[i]), e1 = new V3(b[0]-a[0],b[1]-a[1],b[2]-a[2]), e2 = new V3(c[0]-a[0],c[1]-a[1],c[2]-a[2]);
    const nv = new V3(e1.y*e2.z-e1.z*e2.y,e1.z*e2.x-e1.x*e2.z,e1.x*e2.y-e1.y*e2.x).normalize();
    for(const p of [a,b,c]){ g.pos.push(...p); g.nor.push(nv.x,nv.y,nv.z); g.uv.push(0,0); g.idx.push(n++); }
  }
  return g.fin();
};
class BufferGeometry{
  constructor(){ this.nor = null; this.uv = null; this.idx = null; this.col = null; }
  setAttribute(name,a){ if(name==='position') this.pos = a.array; else if(name==='normal') this.nor = a.array; else if(name==='color') this.col = a.array; }
}
class Float32BufferAttribute{ constructor(a,n){ this.array = new Float32Array(a); this.count = a.length/n; } }

// ----- Kamera -----
class PerspectiveCamera{
  constructor(fov,aspect){ this.fov = fov; this.aspect = aspect; this.position = new V3(); this.target = new V3(0,0,-1); }
  lookAt(x,y,z){ this.target.set(x,y,z); }
  updateProjectionMatrix(){}
}

// Block mode (settings): round shapes become boxes, so the world looks built from blocks; switching reloads the page
const BLOCK = (()=>{ try{ return localStorage.getItem('almx-block')==='1'; }catch{ return false; } })();
const THREE = {Vector3:V3,Quaternion:class extends Quat{},Group:Obj,Mesh:MeshObj,Color:Col,MeshLambertMaterial:class extends Mat{ constructor(p={}){ super(p,false); } },
  MeshBasicMaterial:class extends Mat{ constructor(p={}){ super(p,true); } },Fog,CanvasTexture,RepeatWrapping,DoubleSide,SRGBColorSpace,
  BoxGeometry,PlaneGeometry,SphereGeometry,CylinderGeometry,ConeGeometry,TorusGeometry,IcosahedronGeometry,BufferGeometry,Float32BufferAttribute,PerspectiveCamera};
if(BLOCK){
  const merge = list => { const g = new Geo(); let n = 0; for(const b of list){ g.pos.push(...b.pos); g.nor.push(...b.nor); g.uv.push(...b.uv); for(const i of b.idx) g.idx.push(i+n); n += b.pos.length/3; } return g.fin(); };
  const place = (b,cx,cy,cz) => { for(let i=0;i<b.pos.length;i+=3){ b.pos[i] += cx; b.pos[i+1] += cy; b.pos[i+2] += cz; } return b; };
  const box = (g,keep) => {   // the bounding box of the original shape, as one block
    const p = g.pos; let x0 = 1e9,x1 = -1e9,y0 = 1e9,y1 = -1e9,z0 = 1e9,z1 = -1e9;
    for(let i=0;i<p.length;i+=3){ x0 = Math.min(x0,p[i]); x1 = Math.max(x1,p[i]); y0 = Math.min(y0,p[i+1]); y1 = Math.max(y1,p[i+1]); z0 = Math.min(z0,p[i+2]); z1 = Math.max(z1,p[i+2]); }
    return place(BoxGeometry(x1-x0,y1-y0,z1-z0),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  };
  const Sph = THREE.SphereGeometry, Cyl = THREE.CylinderGeometry, Tor = THREE.TorusGeometry, Ico = THREE.IcosahedronGeometry;
  THREE.SphereGeometry = function(...a){ return box(Sph(...a)); };   // plain functions: the game calls them with new
  THREE.TorusGeometry = function(...a){ return box(Tor(...a)); };   // plain functions: the game calls them with new
  THREE.IcosahedronGeometry = function(...a){ return box(Ico(...a)); };   // plain functions: the game calls them with new
  THREE.CylinderGeometry = function(rt,rb,h,rs=8){
    if(rs<=4 && rt===rb) return Cyl(rt,rb,h,rs);   // triangular prisms (roofs) and 4-sided posts stay as they are
    if(rt===0 || rb===0){   // cone: three steps get narrower, like a pine in blocks
      const r = Math.max(rt,rb), up = rt===0, st = [];
      for(let i=0;i<3;i++){ const k = up ? 1-i/3 : (i+1)/3; st.push(place(BoxGeometry(2*r*k,h/3,2*r*k),0,-h/2+h/6+i*h/3,0)); }
      return merge(st);
    }
    return box(Cyl(rt,rb,h,rs));
  };
  THREE.ConeGeometry = function(r,h,rs){ return THREE.CylinderGeometry(0,r,h,rs); };
}
