'use strict';
// Alm-X-Press · Babylon.js: Engine, Licht, Schatten, Weltkrümmung, Material, Render-Schleife
// Gehört zu einem Programm: alle js/*.js teilen sich einen Namensraum (klassische Skripte, Reihenfolge in index.html).
// ---------------------------------------------------------------
// Babylon: Engine, Licht, Schatten, Weltkrümmung
// ---------------------------------------------------------------
const canvas = document.createElement('canvas'); document.body.prepend(canvas);
const engine = new B.Engine(canvas,devicePixelRatio<2,{stencil:false,powerPreference:'high-performance'}); canvas.tabIndex = 0;   // bei hoher Pixeldichte braucht es kein Antialiasing
engine.setHardwareScalingLevel(1/Math.min(devicePixelRatio,2));
const bs = new B.Scene(engine); window.__engine = engine;
bs.useRightHandedSystem = true;
bs.autoClear = false; bs.autoClearDepthAndStencil = true;   // the sky layer covers the whole screen
bs.skipPointerMovePicking = true; bs.pointerMovePredicate = ()=>false;
bs.detachControl?.();
const ip = bs.imageProcessingConfiguration; ip.isEnabled = true; ip.toneMappingEnabled = false; ip.exposure = 1.0001;
bs.clearColor = new B.Color4(0.62,0.83,0.96,1);
bs.fogMode = B.Scene.FOGMODE_LINEAR;
const bcam = new B.FreeCamera('cam',new B.Vector3(0,4,6.5),bs); bcam.minZ = 0.1; bcam.maxZ = 220; bcam.fovMode = B.Camera.FOVMODE_VERTICAL_FIXED;
const hemi = new B.HemisphericLight('hemi',new B.Vector3(0,1,0),bs);
const gc = new Col(0x5c6b3a);
hemi.intensity = 2.2/Math.PI; hemi.diffuse = new B.Color3(1,0.98,0.93); hemi.groundColor = new B.Color3(gc.r,gc.g,gc.b); hemi.specular = B.Color3.Black();
const sun = new B.DirectionalLight('sun',new B.Vector3(-9,-16,-16).normalize(),bs);
sun.diffuse = new B.Color3(1,0.945,0.84); sun.position = new B.Vector3(9,16,6); sun.intensity = 1.4/Math.PI; sun.specular = B.Color3.Black();
sun.autoUpdateExtends = false; sun.autoCalcShadowZBounds = false;
sun.orthoLeft = -14; sun.orthoRight = 14; sun.orthoTop = 18; sun.orthoBottom = -14; sun.shadowMinZ = 1; sun.shadowMaxZ = 60;
const shadowGen = new B.ShadowGenerator(1024,sun);
shadowGen.usePercentageCloserFiltering = true; shadowGen.filteringQuality = B.ShadowGenerator.QUALITY_MEDIUM;
shadowGen.frustumEdgeFalloff = 1;   // shadows fade out softly at the edge of the shadow map instead of popping in
shadowGen.bias = 0.002; shadowGen.normalBias = 0.01; shadowGen.darkness = 0.0;
const root = new Obj(); const scene = root; scene.background = null; scene.fog = null;
const camera = new PerspectiveCamera(65,1);
const bend = {value:{x:0,y:0,set(x,y){ this.x = x; this.y = y; }}};

// Plugin: Weltkrümmung (Kurve und Steigung) und beim Weg das Überblenden zum nächsten Belag
class WorldPlugin extends B.MaterialPluginBase{
  constructor(m,road,bendOn){
    super(m,'World',200,{WORLD_BEND:false,WORLD_ROAD:false});
    this.road = road; this.bendOn = bendOn; this._enable(true);
  }
  prepareDefines(d){ d.WORLD_BEND = !!this.bendOn; d.WORLD_ROAD = !!this.road; }
  getClassName(){ return 'WorldPlugin'; }
  getUniforms(){
    return {ubo:[{name:'worldBend',size:2,type:'vec2'},{name:'worldEdge',size:1,type:'float'}],vertex:'uniform vec2 worldBend;',fragment:'uniform float worldEdge;'};
  }
  getSamplers(s){ s.push('nextSampler'); }
  bindForSubMesh(ub){
    ub.updateFloat2('worldBend',bend.value.x,bend.value.y);
    if(this.road){ ub.updateFloat('worldEdge',this.road.edge.value); ub.setTexture('nextSampler',texOf(this.road.nextMap.value)); }
  }
  getCustomCode(type){
    if(type==='vertex') return {CUSTOM_VERTEX_UPDATE_WORLDPOS:'#ifdef WORLD_BEND\nfloat wdz = clamp(-worldPos.z,0.0,95.0); worldPos.xy += worldBend*wdz*wdz;\n#endif'};
    return {
      CUSTOM_FRAGMENT_BEFORE_FRAGCOLOR:'color.rgb = pow(max(color.rgb,vec3(0.0)),vec3(1.0/2.2));',
      CUSTOM_FRAGMENT_DEFINITIONS:'#ifdef WORLD_ROAD\nuniform sampler2D nextSampler;\n#endif',
      CUSTOM_FRAGMENT_UPDATE_DIFFUSE:`baseColor.rgb = pow(baseColor.rgb,vec3(2.2));
      #ifdef WORLD_ROAD
        float wcell = fract(sin(dot(floor(vec2(vDiffuseUV.x*48.0,fract(vDiffuseUV.y)*24.0)),vec2(12.9898,78.233)))*43758.5453);
        float wragged = sin(vDiffuseUV.x*19.0)*1.2 + sin(vDiffuseUV.x*47.0+1.7)*0.7;
        float wblend = smoothstep(-3.5,3.5,worldEdge-vPositionW.z+wragged+(wcell-0.5)*5.0);
        vec3 wnext = pow(texture2D(nextSampler,vDiffuseUV).rgb,vec3(2.2));
        baseColor.rgb = mix(baseColor.rgb,wnext,wblend);
      #endif`
    };
  }
}
const textures = [];
function texOf(t){
  if(!t.bt){
    const c = t.image, dt = new B.DynamicTexture('tex',{width:c.width,height:c.height},bs,true);
    dt.getContext().drawImage(c,0,0); dt.update(true);
    dt.wrapU = dt.wrapV = t.wrapS===RepeatWrapping ? B.Texture.WRAP_ADDRESSMODE : B.Texture.CLAMP_ADDRESSMODE;
    dt.anisotropicFilteringLevel = t.anisotropy || 1; t.bt = dt; textures.push(t);
  }
  return t.bt;
}
const c3 = c => new B.Color3(c.r,c.g,c.b);
function bMat(m){
  if(m.bm) return m.bm;
  const b = m.bm = new B.StandardMaterial('m',bs);
  b.specularColor = B.Color3.Black();
  if(m.unlit){ b.disableLighting = true; b.diffuseColor = B.Color3.Black(); b.emissiveColor = (m.vertexColors||m.map) ? B.Color3.White() : c3(m.color); if(m.map) b.diffuseTexture = texOf(m.map); }
  else { b.diffuseColor = m.vertexColors ? B.Color3.White() : c3(m.color); if(m.map) b.diffuseTexture = texOf(m.map); }
  if(m.map && m.transparent){ b.diffuseTexture.hasAlpha = true; b.useAlphaFromDiffuseTexture = true; }
  if(m.alphaMap){ b.opacityTexture = texOf(m.alphaMap); b.opacityTexture.getAlphaFromRGB = true; }
  b.backFaceCulling = m.side!==DoubleSide;
  b.alpha = m.opacity;
  if(!m.depthWrite) b.disableDepthWrite = true;
  if(m.polygonOffset) b.zOffset = -2;
  if(!m.fog) b.fogEnabled = false;
  new WorldPlugin(b,m.road,m.bend);
  if(!m.transparent && !m.road && !m.map) b.freeze();   // unchanging material: skip per-frame dirty checks
  return b;
}
const enc = v => v<=0.0031308 ? v*12.92 : 1.055*Math.pow(v,1/2.4)-0.055;
function bGeo(g){
  if(g.bsrc) return g.bsrc;
  const mesh = new B.Mesh('src',bs), vd = new B.VertexData(), n = g.pos.length/3;
  vd.positions = g.pos; if(g.nor) vd.normals = g.nor; if(g.uv) vd.uvs = g.uv;
  if(g.col){ const c = new Float32Array(n*4); for(let i=0;i<n;i++){ c[i*4] = enc(g.col[i*3]); c[i*4+1] = enc(g.col[i*3+1]); c[i*4+2] = enc(g.col[i*3+2]); c[i*4+3] = 1; } vd.colors = c; }
  if(g.idx) vd.indices = Uint32Array.from(g.idx); else { const ix = new Uint32Array(n); for(let i=0;i<n;i++) ix[i] = i; vd.indices = ix; }   // copy: the shared array is also used by bake() and must stay untouched
  for(let i=0;i<vd.indices.length;i+=3){ const t = vd.indices[i+1]; vd.indices[i+1] = vd.indices[i+2]; vd.indices[i+2] = t; }
  vd.applyToMesh(mesh); mesh.isVisible = false; mesh.setEnabled(false); g.col = null;   // the RGBA copy lives in the mesh now; dropping the RGB original saves memory
  return g.bsrc = mesh;
}
let matUid = 0;
// one source mesh per (geometry, material, receiveShadows); nodes are instances of it -> batched into one draw call
function bSrc(g,m,rs){
  const mats = g.bsrcs || (g.bsrcs = new Map()), key = (m.uid || (m.uid = ++matUid))+(rs?'r':'n');
  let src = mats.get(key);
  if(!src){ const tpl = bGeo(g); src = g.bsrcTaken ? tpl.clone('src') : tpl; g.bsrcTaken = true; src.setEnabled(true); src.isVisible = false; src.receiveShadows = !!rs; src.material = bMat(m); src.alwaysSelectAsActiveMesh = true; mats.set(key,src); (m.srcs ||= []).push([g,key,src]); }
  return src;
}
function node(o){
  let n;
  if(o.isMesh){
    n = bSrc(o.geometry,o.material,o.receiveShadow).createInstance('i'); n.alwaysSelectAsActiveMesh = true; n._m = o.material;
    if(o.castShadow) shadowGen.addShadowCaster(n);
  } else n = new B.TransformNode('grp',bs);
  n.rotationQuaternion = new B.Quaternion();
  if(o.parent && o.parent.bn) n.parent = o.parent.bn;
  return n;
}
function visit(o){
  let n = o.bn || (o.bn = node(o)); const p = o.position, q = o.quaternion, s = o.scale;
  n.position.set(p.x,p.y,p.z); n.rotationQuaternion.set(q.x,q.y,q.z,q.w); n.scaling.set(s.x,s.y,s.z);
  if(o._vis!==o.visible && !o.isMesh){ o._vis = o.visible; n.setEnabled(o.visible); }
  if(o.isMesh){
    const m = o.material, b = bMat(m);
    if(n._m!==m){ if(n.isDisposed()===false){ shadowGen.removeShadowCaster(n); n.dispose(); } n = o.bn = node(o); o._vis = undefined; n.position.set(p.x,p.y,p.z); n.rotationQuaternion.set(q.x,q.y,q.z,q.w); n.scaling.set(s.x,s.y,s.z); }
    if(o._vis!==o.visible){ o._vis = o.visible; n.setEnabled(o.visible); }
    if(m.transparent || m.road){
      if(b.alpha!==m.opacity) b.alpha = m.opacity;
      if(!m.unlit){ b.diffuseColor.set(m.color.r,m.color.g,m.color.b); }
      const t = m.map && texOf(m.map); if(t && b.diffuseTexture!==t) b.diffuseTexture = t;
    }
  }
  for(const c of o.children) visit(c);
}
let skyTex = null, fogKey = '';
function syncScene(){
  const bg = scene.background;
  if(bg && bg.image && bg!==skyTex){ skyTex = bg; const layer = new B.Layer('sky',null,bs,true); layer.texture = texOf(bg); layer.texture.wrapU = layer.texture.wrapV = B.Texture.CLAMP_ADDRESSMODE; }
  const f = scene.fog;
  if(f && fogKey!==f.near+','+f.far+','+f.color){ fogKey = f.near+','+f.far+','+f.color; const c = new Col(f.color); bs.fogColor = c3(c); bs.fogStart = f.near; bs.fogEnd = f.far; bs.fogMode = B.Scene.FOGMODE_LINEAR; }
  for(const t of textures){ const b = t.bt; b.uScale = t.repeat.x; b.vScale = t.repeat.y; b.uOffset = t.offset.x; b.vOffset = t.offset.y; }
  bcam.position.set(camera.position.x,camera.position.y,camera.position.z);
  bcam.fov = camera.fov*Math.PI/180;
  bcam.setTarget(new B.Vector3(camera.target.x,camera.target.y,camera.target.z));
  for(const c of scene.children) visit(c);
}
// graphics quality: 0 automatic (adaptive resolution), 1 economical (no shadows, coarser pixels); saves battery and helps older phones
let gfxMode = readStore('almx-gfx')==='1' ? 1 : 0;
let scaleLevel = 1/Math.min(devicePixelRatio,2);
function applyGfx(){
  bs.shadowsEnabled = gfxMode!==1;
  scaleLevel = gfxMode===1 ? Math.max(scaleLevel,1/1.5) : Math.min(scaleLevel,1/Math.min(devicePixelRatio,2));
  engine.setHardwareScalingLevel(scaleLevel); engine.resize();
  const b = document.getElementById('gfx'); if(b) b.textContent = gfxMode===1 ? 'Grafik: Sparsam (Akku schonen)' : 'Grafik: Automatisch';
}
// Too slow twice in a row: one step coarser. A phone capped at 30 fps (battery saver) is "slow" at any resolution,
// so if the coarsest step did not make it faster either, the picture goes back to where it was and stays there.
function adaptScale(st,scale,avg){
  if(st.capped) return scale;
  st.before ||= {avg,scale};
  if(scale<1.75) return Math.min(1.75,scale+0.25);
  if(avg<st.before.avg*0.9) return scale;
  st.capped = true; return st.before.scale;
}
const renderer = {
  domElement:canvas, capabilities:{getMaxAnisotropy:()=>8},
  setSize(){ engine.resize(); },
  setAnimationLoop(cb){
    // adaptive resolution: if frames stay slow, render at a coarser resolution (one-way, so it never flickers back and forth).
    // Only when most frames of two measurements in a row are slow: a single hitch (loading, app switch) must not blur the picture for good
    let acc = 0, cnt = 0, slow = 0, slowRow = 0;
    const adapt = {};
    applyGfx();
    let perfBox = null; try{ if(/[?&]perf\b/.test(location.search)){ perfBox = document.createElement('div'); perfBox.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:99;background:#000a;color:#9f9;font:11px/1.3 monospace;padding:3px 6px;border-radius:6px;pointer-events:none;white-space:pre'; document.body.appendChild(perfBox); } }catch{}   // ?perf: small measuring overlay (fps, frame time, active meshes, triangles, render size) for tests on a real phone
    engine.runRenderLoop(()=>{
      const ft = engine.getDeltaTime(); acc += ft; if(ft>24) slow++; if(++cnt===45){
        const avg = acc/cnt; slowRow = slow>27 ? slowRow+1 : 0; acc = 0; cnt = 0; slow = 0;
        if(perfBox) perfBox.textContent = `${Math.round(1000/avg)} fps · ${avg.toFixed(1)} ms\n${bs.getActiveMeshes().length} Meshes · ${Math.round(bs.getActiveIndices()/3000)}k Dreiecke\n${engine.getRenderWidth()}×${engine.getRenderHeight()} (Skala ${scaleLevel.toFixed(2)})`;
        if(!slowRow) adapt.before = null;
        if(slowRow>=2){ slowRow = 0; const next = adaptScale(adapt,scaleLevel,avg); if(next!==scaleLevel){ scaleLevel = gfxMode===1 ? Math.max(next,1/1.5) : next; engine.setHardwareScalingLevel(scaleLevel); engine.resize(); } }
      }
      cb(performance.now());
    });
  },
  render(){ syncScene(); bs.render(); }
};
const bendable = m => { m.bend = true; return m; };
