// Storyboard still rig — shared materials & objects (static frames only, no animation).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };
export const W = 1080, H = 1920;
export const C = {
  navy: '#1E252C', coal: '#15191D', brick: '#B53539', ivory: '#EAE4D6', warmGrey: '#A19B90',
  paper: '#CBC9BE', note: '#d8d5c9', ink: '#18242B', hand: '#344B71', pen: '#9e2f2c', thread: '#7B3435',
};

// deterministic PRNG so every still is reproducible
export function rng(seed = 1) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

const A = '/assets';
const imgCache = new Map();
export function img(src) {
  if (!imgCache.has(src)) imgCache.set(src, new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }));
  return imgCache.get(src);
}
const texLoader = new THREE.TextureLoader();
const pending = [];
export function tex(src, { srgb = false, repeat = 1 } = {}) {
  let ok, bad; pending.push(new Promise((a, b) => { ok = a; bad = b; }));
  const t = texLoader.load(src, () => ok(), undefined, (e) => bad(new Error('texture failed: ' + src)));
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8;
  return t;
}
export function canvasTex(cv) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// ---------- world ----------
export async function makeWorld({ hdri = 'studio_kontrast_04', envIntensity = 0.35, bg = C.coal, fov = 32, exposure = 1.0 } = {}) {
  const stage = document.getElementById('stage');
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(bg);
  const hdr = await new RGBELoader().loadAsync(`${A}/hdri/${hdri}_2k.hdr`);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = hdr; scene.environmentIntensity = envIntensity;
  const camera = new THREE.PerspectiveCamera(fov, W / H, 0.005, 50);
  const overlay = mkCanvas(W, H); stage.appendChild(overlay);
  return { renderer, scene, camera, overlay, octx: overlay.getContext('2d') };
}

export function spot(scene, { pos, target = [0, 0, 0], color = '#dfe6f0', intensity = 40, angle = 0.5, penumbra = 0.8, shadow = true, mapSize = 2048, bias = -0.0004 }) {
  const l = new THREE.SpotLight(color, intensity, 0, angle, penumbra, 2);
  l.position.set(...pos); l.target.position.set(...target);
  if (shadow) { l.castShadow = true; l.shadow.mapSize.set(mapSize, mapSize); l.shadow.bias = bias; l.shadow.normalBias = 0.0015; l.shadow.radius = 4; l.shadow.camera.near = 0.05; }
  scene.add(l, l.target); return l;
}

// ---------- postprocess: DOF + grain + vignette + attention falloff ----------
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, grain: { value: 0.06 }, vignette: { value: 0.2 }, focus: { value: new THREE.Vector2(0.5, 0.5) }, falloff: { value: 0.35 }, seed: { value: 3.1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float grain, vignette, falloff, seed; uniform vec2 focus; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+seed)*43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = (vUv - focus) * vec2(1.0, 1.7778);
      float r = length(d);
      c.rgb *= mix(1.0, smoothstep(1.15, 0.15, r), falloff);
      vec2 v = vUv - 0.5; c.rgb *= 1.0 - vignette * smoothstep(0.25, 0.85, length(v * vec2(1.0, 1.0)));
      float g = h(vUv * 1080.0) - 0.5; c.rgb += g * grain;
      gl_FragColor = c; }`,
};
export async function render(world, { focusDist = 1, aperture = 0.0, maxblur = 0.006, grain = 0.05, vignette = 0.2, falloff = 0.3, focus = [0.5, 0.5] } = {}) {
  await Promise.all(pending);
  const { renderer, scene, camera } = world;
  const comp = new EffectComposer(renderer);
  comp.setPixelRatio(1); comp.setSize(W, H);
  comp.addPass(new RenderPass(scene, camera));
  if (aperture > 0) comp.addPass(new BokehPass(scene, camera, { focus: focusDist, aperture, maxblur }));
  comp.addPass(new OutputPass());
  const g = new ShaderPass(GradeShader);
  g.uniforms.grain.value = grain; g.uniforms.vignette.value = vignette; g.uniforms.falloff.value = falloff; g.uniforms.focus.value.set(focus[0], 1 - focus[1]);
  comp.addPass(g);
  comp.render();
  // legibility scrims for kinetic type (top & bottom), part of the grade
  const o = world.octx; let sg = o.createLinearGradient(0, H, 0, H * 0.62); sg.addColorStop(0, 'rgba(12,15,18,0.78)'); sg.addColorStop(1, 'rgba(12,15,18,0)'); o.fillStyle = sg; o.fillRect(0, H * 0.62, W, H * 0.38);
  sg = o.createLinearGradient(0, 0, 0, H * 0.3); sg.addColorStop(0, 'rgba(12,15,18,0.6)'); sg.addColorStop(1, 'rgba(12,15,18,0)'); o.fillStyle = sg; o.fillRect(0, 0, W, H * 0.3);
}

// ---------- models ----------
const gltfLoader = new GLTFLoader();
export async function model(id, { pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, shadow = true, tweak } = {}) {
  const g = await gltfLoader.loadAsync(`${A}/models/${id}/${id}.gltf`);
  const o = g.scene; o.position.set(...pos); o.rotation.set(...rot); o.scale.setScalar(scale);
  o.traverse(m => { if (m.isMesh) { m.castShadow = shadow; m.receiveShadow = true; if (tweak) tweak(m); } });
  return o;
}

// wrap a model so that `pivot` (model-space point) sits at the group origin
export function pivot(o, p, { pos = [0, 0, 0], rot = [0, 0, 0], scale = 1 } = {}) {
  const g = new THREE.Group(); o.position.set(-p[0], -p[1], -p[2]); o.rotation.set(0, 0, 0); o.scale.setScalar(1); g.add(o);
  g.position.set(...pos); g.rotation.set(...rot); g.scale.setScalar(scale); return g;
}
// ---------- board surface ----------
export async function boardTexture({ w = 2048, h = 3640, seed = 7, excerpts = true } = {}) {
  const cv = mkCanvas(w, h), x = cv.getContext('2d'); const r = rng(seed);
  const cork = await img(`${A}/textures/Cork004/Cork004_2K-JPG_Color.jpg`);
  for (let yy = 0; yy < h; yy += 1024) for (let xx = 0; xx < w; xx += 1024) x.drawImage(cork, xx, yy, 1024, 1024);
  // grade cork -> dark blue-grey fabric/cork (brand board)
  x.globalCompositeOperation = 'saturation'; x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = '#2c3640'; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'source-over';
  if (excerpts) {
    // faded paper excerpts ~13% + graphite marks
    x.globalAlpha = 0.13; x.fillStyle = C.paper;
    for (let i = 0; i < 9; i++) { x.save(); x.translate(r() * w, r() * h); x.rotate((r() - 0.5) * 0.4); x.fillRect(-180, -240, 360 + r() * 200, 480 + r() * 200); x.restore(); }
    x.globalAlpha = 0.16; x.strokeStyle = '#c9c4b8'; x.lineWidth = 3;
    for (let i = 0; i < 7; i++) { x.beginPath(); const cx = r() * w, cy = r() * h, rr = 60 + r() * 120; x.ellipse(cx, cy, rr, rr * 0.7, r(), 0.2, Math.PI * 1.9); x.stroke(); }
    for (let i = 0; i < 5; i++) { const cx = r() * w, cy = r() * h; x.beginPath(); x.moveTo(cx - 30, cy - 30); x.lineTo(cx + 30, cy + 30); x.moveTo(cx + 30, cy - 30); x.lineTo(cx - 30, cy + 30); x.stroke(); }
    x.globalAlpha = 1;
  }
  return cv;
}
export async function board(scene, { w = 2.4, h = 4.2, z = 0, seed = 7 } = {}) {
  const cv = await boardTexture({ seed });
  const m = new THREE.MeshStandardMaterial({ map: canvasTex(cv), normalMap: tex(`${A}/textures/Cork004/Cork004_2K-JPG_NormalGL.jpg`, { repeat: 3 }), normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95 });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.z = z; p.receiveShadow = true; scene.add(p); return p;
}

// ---------- desk surface (dark fabric-covered desk) ----------
export function desk(scene, { size = 3, y = 0 } = {}) {
  const m = new THREE.MeshStandardMaterial({
    map: tex(`${A}/textures/denim_fabric_06/denim_fabric_06_Diffuse.jpg`, { srgb: true, repeat: 6 }),
    normalMap: tex(`${A}/textures/denim_fabric_06/denim_fabric_06_nor_gl.jpg`, { repeat: 6 }),
    roughness: 0.95, color: new THREE.Color('#3a434d'), normalScale: new THREE.Vector2(0.35, 0.35),
  });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(size, size), m); p.rotation.x = -Math.PI / 2; p.position.y = y; p.receiveShadow = true; scene.add(p); return p;
}

// ---------- paper ----------
// draw(ctx, w, h) paints content in canvas pixel space. Returns a mesh lying in XY (front +Z).
export async function paper(scene, { w = 0.21, h = 0.297, px = 1400, tint = C.paper, tex: t = 'Paper002', torn = false, fold = true, curl = 0.004, seed = 3, draw, pos = [0, 0, 0], rot = [0, 0, 0], shadow = true, cutPath } = {}) {
  const cw = px, ch = Math.round(px * h / w);
  const cv = mkCanvas(cw, ch), x = cv.getContext('2d'); const r = rng(seed);
  const base = await img(`${A}/textures/${t}/${t}_2K-JPG_Color.jpg`);
  x.drawImage(base, 0, 0, cw, ch);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = tint; x.fillRect(0, 0, cw, ch);
  x.globalCompositeOperation = 'source-over';
  // light gradient
  const g = x.createLinearGradient(0, 0, cw, ch); g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.10)'); x.fillStyle = g; x.fillRect(0, 0, cw, ch);
  if (fold) { x.strokeStyle = 'rgba(0,0,0,0.07)'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, ch * (0.3 + r() * 0.1)); x.lineTo(cw, ch * (0.36 + r() * 0.1)); x.stroke(); x.strokeStyle = 'rgba(255,255,255,0.10)'; x.beginPath(); x.moveTo(0, ch * 0.3 + 3); x.lineTo(cw, ch * 0.36 + 3); x.stroke(); }
  if (draw) await draw(x, cw, ch, r);
  // alpha cut: torn edges or custom silhouette path
  if (torn || cutPath) {
    x.globalCompositeOperation = 'destination-in'; x.globalAlpha = 1; x.fillStyle = '#000'; x.beginPath();
    if (cutPath) cutPath(x, cw, ch); else {
      const j = (a) => (r() - 0.5) * a; const st = 28;
      x.moveTo(j(10) + 10, j(10) + 10);
      for (let i = 1; i <= st; i++) x.lineTo(cw * i / st, 10 + (torn === 'top' || torn === true ? Math.abs(j(26)) : 0));
      for (let i = 1; i <= st; i++) x.lineTo(cw - 10 - (torn === true ? Math.abs(j(14)) : 0), ch * i / st);
      for (let i = st - 1; i >= 0; i--) x.lineTo(cw * i / st, ch - 10 - (torn === true || torn === 'bottom' ? Math.abs(j(30)) : 0));
      for (let i = st - 1; i >= 0; i--) x.lineTo(10 + (torn === true ? Math.abs(j(14)) : 0), ch * i / st);
    }
    x.closePath(); x.fill(); x.globalCompositeOperation = 'source-over';
  }
  const geo = new THREE.PlaneGeometry(w, h, 24, 24);
  const pa = geo.attributes.position; // gentle curl along x
  for (let i = 0; i < pa.count; i++) { const u = pa.getX(i) / w; pa.setZ(i, curl * (u * u * 4) + curl * 0.5 * Math.sin(pa.getY(i) / h * 3.1)); }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map: canvasTex(cv), normalMap: tex(`${A}/textures/${t}/${t}_2K-JPG_NormalGL.jpg`), normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.88, alphaTest: 0.5, side: THREE.FrontSide });
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = shadow; m.receiveShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: 0.5 });
  scene.add(m); return m;
}

// ---------- push pin (lathe-modelled metal pin) ----------
export function pin(scene, pos, { color = '#b9bcc0', head = 0.0075, tilt = [0.25, -0.2] } = {}) {
  const prof = [[0, -0.014], [0.0004, -0.014], [0.0004, -0.002], [head * 0.55, -0.0015], [head * 0.62, 0.0], [head * 0.45, 0.0012], [head * 0.42, 0.005], [head, 0.0062], [head, 0.0078], [head * 0.8, 0.0086], [0, 0.0088]].map(p => new THREE.Vector2(p[0], p[1]));
  const g = new THREE.LatheGeometry(prof, 48);
  const m = new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness: 0.22, clearcoat: 0.5 });
  const o = new THREE.Mesh(g, m); o.rotation.x = Math.PI / 2 + tilt[0]; o.rotation.z = tilt[1];
  o.position.set(pos[0], pos[1], pos[2] + 0.004); o.castShadow = true; scene.add(o); return o;
}

// ---------- cotton thread with sag ----------
export function thread(scene, pts, { sag = 0.03, radius = 0.0011, color = C.thread, seg = 64 } = {}) {
  const v = []; for (let i = 0; i < pts.length - 1; i++) {
    const a = new THREE.Vector3(...pts[i]), b = new THREE.Vector3(...pts[i + 1]);
    for (let k = 0; k < 12; k++) { const t = k / 12; const p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * sag * a.distanceTo(b); p.z += Math.sin(t * Math.PI) * 0.004; v.push(p); }
  }
  v.push(new THREE.Vector3(...pts[pts.length - 1]));
  const curve = new THREE.CatmullRomCurve3(v);
  const cv = mkCanvas(64, 512), x = cv.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, 64, 512);
  x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 3; for (let i = -512; i < 512; i += 18) { x.beginPath(); x.moveTo(0, i); x.lineTo(64, i + 60); x.stroke(); }
  const t = canvasTex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 40);
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 });
  const o = new THREE.Mesh(new THREE.TubeGeometry(curve, seg * pts.length, radius, 8, false), m); o.castShadow = true; scene.add(o); return o;
}

// ---------- 2D drawing helpers (canvas) ----------
export function text(x, s, px, py, { font = 'Cairo', weight = 800, size = 60, color = C.ink, align = 'right', alpha = 1, rotate = 0, maxWidth, shadow } = {}) {
  x.save(); x.translate(px, py); x.rotate(rotate); x.globalAlpha = alpha;
  x.direction = 'rtl'; x.textAlign = align; x.textBaseline = 'alphabetic';
  x.font = `${weight} ${size}px ${font}`; x.fillStyle = color;
  if (shadow) { x.shadowColor = shadow.color || 'rgba(0,0,0,0.6)'; x.shadowBlur = shadow.blur ?? 20; x.shadowOffsetY = shadow.y ?? 6; }
  x.fillText(s, 0, 0, maxWidth); x.restore();
}
export function measure(x, s, { font = 'Cairo', weight = 800, size = 60 } = {}) { x.save(); x.direction = 'rtl'; x.font = `${weight} ${size}px ${font}`; const m = x.measureText(s).width; x.restore(); return m; }
// hand-drawn pen loop around a box
export function penCircle(x, cx, cy, rx, ry, { color = C.pen, width = 7, seed = 5, turns = 1.15, alpha = 0.92 } = {}) {
  const r = rng(seed); x.save(); x.globalAlpha = alpha; x.strokeStyle = color; x.lineWidth = width; x.lineCap = 'round'; x.beginPath();
  const n = 90; for (let i = 0; i <= n; i++) { const t = -0.4 + (i / n) * Math.PI * 2 * turns; const k = 1 + (r() - 0.5) * 0.03 + i / n * 0.06; const px = cx + Math.cos(t) * rx * k, py = cy + Math.sin(t) * ry * k; i ? x.lineTo(px, py) : x.moveTo(px, py); }
  x.stroke(); x.restore();
}
export function penLine(x, pts, { color = C.pen, width = 7, alpha = 0.9, seed = 2 } = {}) {
  const r = rng(seed); x.save(); x.globalAlpha = alpha; x.strokeStyle = color; x.lineWidth = width; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath();
  pts.forEach((p, i) => i ? x.lineTo(p[0] + (r() - 0.5) * 3, p[1] + (r() - 0.5) * 3) : x.moveTo(p[0], p[1])); x.stroke(); x.restore();
}
export function highlight(x, x0, y0, w, h, { color = 'rgba(181,53,57,0.28)' } = {}) { x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.beginPath(); x.moveTo(x0, y0 + 6); x.lineTo(x0 + w, y0); x.lineTo(x0 + w - 4, y0 + h); x.lineTo(x0 + 4, y0 + h - 5); x.closePath(); x.fill(); x.restore(); }
// rubber stamp with border + ink grunge, multiply
export function stamp(x, s, cx, cy, { size = 90, rotate = -0.12, color = C.pen, sub, seed = 9, pad = 34, alpha = 0.88 } = {}) {
  const r = rng(seed); const tmp = mkCanvas(x.canvas.width, x.canvas.height), t = tmp.getContext('2d');
  t.translate(cx, cy); t.rotate(rotate); t.direction = 'rtl'; t.textAlign = 'center'; t.textBaseline = 'middle';
  t.font = `800 ${size}px Cairo`; const tw = t.measureText(s).width; const bw = tw + pad * 2, bh = size * (sub ? 1.9 : 1.35);
  t.strokeStyle = color; t.fillStyle = color; t.lineWidth = size * 0.07; t.strokeRect(-bw / 2, -bh / 2, bw, bh); t.lineWidth = size * 0.025; t.strokeRect(-bw / 2 + size * 0.11, -bh / 2 + size * 0.11, bw - size * 0.22, bh - size * 0.22);
  t.fillText(s, 0, sub ? -size * 0.22 : size * 0.06);
  if (sub) { t.font = `600 ${size * 0.34}px Plex`; t.fillText(sub, 0, size * 0.55); }
  t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 2200; i++) { t.globalAlpha = r() * 0.8; const rr = r() * 4 + 0.5; t.beginPath(); t.arc(cx + (r() - 0.5) * (bw + 40), cy + (r() - 0.5) * (bh + 40), rr, 0, 7); t.fill(); }
  x.save(); x.globalAlpha = alpha; x.globalCompositeOperation = 'multiply'; x.drawImage(tmp, 0, 0); x.restore();
}
// typewriter-ish document lines (grey bars as redacted/unfocused body text)
export function bodyLines(x, x0, y0, w, n, { lh = 34, color = 'rgba(24,36,43,0.38)', seed = 4, th = 11 } = {}) {
  const r = rng(seed); x.save(); x.fillStyle = color;
  for (let i = 0; i < n; i++) { const lw = w * (i % 5 === 4 ? 0.45 + r() * 0.2 : 0.82 + r() * 0.18); x.fillRect(x0 + w - lw, y0 + i * lh, lw, th); }
  x.restore();
}
export async function icon(x, name, px, py, s, color) {
  const svg = await (await fetch(`${A}/icons/tabler-${name}.svg`)).text();
  const i = await img('data:image/svg+xml;base64,' + btoa(svg.replaceAll('#000000', color)));
  x.drawImage(i, px, py, s, s);
}
export function grainOver(x, w, h, { amount = 0.08, seed = 11 } = {}) {
  const r = rng(seed); const d = x.getImageData(0, 0, w, h); const a = d.data;
  for (let i = 0; i < a.length; i += 4) { const n = (r() - 0.5) * 255 * amount; a[i] += n; a[i + 1] += n; a[i + 2] += n; }
  x.putImageData(d, 0, 0);
}
export function photoGrade(x, w, h) { // desaturate + print grain
  const d = x.getImageData(0, 0, w, h), a = d.data; const r = rng(99);
  for (let i = 0; i < a.length; i += 4) { const l = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11; const n = (r() - 0.5) * 22; a[i] = l * 0.95 + a[i] * 0.05 + n; a[i + 1] = l * 0.95 + a[i + 1] * 0.05 + n; a[i + 2] = l * 0.95 + a[i + 2] * 0.05 + n + 4; }
  x.putImageData(d, 0, 0);
}

// ---------- silhouettes (editorial paper cut-outs) ----------
// Father in thobe + ghutra (3/4 view facing left), girl holding his hand. Unit box 1000x1600.
export function fatherPath(p) {
  p.moveTo(495, 140);
  p.bezierCurveTo(530, 108, 600, 100, 650, 112);
  p.bezierCurveTo(690, 122, 705, 160, 705, 200);
  p.bezierCurveTo(712, 280, 750, 360, 800, 450);
  p.lineTo(812, 480);
  p.bezierCurveTo(800, 500, 790, 510, 780, 520);
  p.bezierCurveTo(800, 620, 812, 760, 808, 900);
  p.bezierCurveTo(806, 1100, 830, 1330, 850, 1500);
  p.lineTo(800, 1540); p.lineTo(745, 1540); p.lineTo(735, 1515); p.lineTo(560, 1515); p.lineTo(520, 1540); p.lineTo(455, 1540); p.lineTo(470, 1505);
  p.bezierCurveTo(470, 1300, 480, 1100, 488, 960);
  p.bezierCurveTo(470, 930, 440, 900, 420, 880);
  p.bezierCurveTo(395, 900, 360, 935, 330, 960);
  p.bezierCurveTo(312, 972, 300, 958, 312, 945);
  p.bezierCurveTo(350, 905, 395, 860, 425, 820);
  p.bezierCurveTo(440, 760, 452, 640, 470, 560);
  p.bezierCurveTo(468, 520, 470, 480, 478, 452);
  p.lineTo(462, 450);
  p.bezierCurveTo(470, 420, 485, 400, 492, 388);
  p.bezierCurveTo(478, 384, 462, 372, 456, 352);
  p.bezierCurveTo(450, 330, 452, 312, 456, 302);
  p.lineTo(450, 296); p.lineTo(455, 288);
  p.bezierCurveTo(448, 284, 440, 276, 438, 268);
  p.bezierCurveTo(446, 250, 458, 236, 462, 222);
  p.bezierCurveTo(460, 212, 462, 200, 470, 192);
  p.bezierCurveTo(478, 175, 486, 158, 495, 140);
  p.closePath();
}
// shemagh region (crown, back drape, front flap) — face left open
export function shemaghPath(p) {
  p.moveTo(495, 140);
  p.bezierCurveTo(530, 108, 600, 100, 650, 112);
  p.bezierCurveTo(690, 122, 705, 160, 705, 200);
  p.bezierCurveTo(712, 280, 750, 360, 800, 450);
  p.lineTo(812, 480); p.bezierCurveTo(800, 500, 790, 510, 780, 520);
  p.bezierCurveTo(720, 500, 650, 470, 600, 440);
  p.bezierCurveTo(570, 420, 545, 380, 530, 330);
  p.bezierCurveTo(520, 290, 505, 240, 492, 200);
  p.lineTo(470, 192);
  p.bezierCurveTo(478, 175, 486, 158, 495, 140);
  p.closePath();
  // front flap over the chest
  p.moveTo(530, 380); p.bezierCurveTo(515, 400, 495, 420, 478, 452); p.lineTo(462, 450);
  p.bezierCurveTo(470, 420, 485, 400, 492, 388); p.lineTo(530, 380); p.closePath();
}
export function drawFamilyCollage(x, s) {
  x.save(); x.scale(s, s);
  // thobe: ivory paper
  x.beginPath(); fatherPath(x); x.fillStyle = '#e6dfcf'; x.fill();
  x.save(); x.clip();
  x.strokeStyle = 'rgba(80,70,60,0.18)'; x.lineWidth = 4;
  [[560, 600, 540, 1500], [700, 620, 760, 1500], [630, 900, 640, 1500]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + c) / 2 + 12, (b + d) / 2, c, d); x.stroke(); });
  // face profile + hand: dark silhouette paper
  x.fillStyle = '#262b31'; x.beginPath(); x.moveTo(430, 170); x.lineTo(545, 190); x.lineTo(565, 410); x.lineTo(430, 410); x.closePath(); x.fill();
  x.beginPath(); x.ellipse(322, 955, 26, 18, -0.6, 0, 7); x.fill();
  x.restore();
  // shemagh: brick red + ivory houndstooth grid
  x.save(); x.beginPath(); shemaghPath(x); x.clip();
  x.fillStyle = '#B53539'; x.fillRect(400, 80, 450, 470);
  x.strokeStyle = 'rgba(234,228,214,0.35)'; x.lineWidth = 3;
  for (let i = -40; i < 60; i++) { x.beginPath(); x.moveTo(400 + i * 22, 80); x.lineTo(400 + i * 22 + 470, 550); x.stroke(); x.beginPath(); x.moveTo(400 + i * 22, 80); x.lineTo(400 + i * 22 - 470, 550); x.stroke(); }
    x.restore();
  // igal: black double cord
  x.strokeStyle = '#0b0d0f'; x.lineCap = 'round'; x.lineWidth = 16;
  x.beginPath(); x.moveTo(497, 158); x.bezierCurveTo(560, 140, 640, 140, 700, 172); x.stroke();
  x.lineWidth = 12; x.beginPath(); x.moveTo(500, 178); x.bezierCurveTo(560, 160, 640, 162, 703, 192); x.stroke();
  // girl: charcoal dress silhouette with tan face/arm hints
  x.beginPath(); girlPath(x); x.fillStyle = '#2a3038'; x.fill();
  x.restore();
}
export function girlPath(p) {
  p.moveTo(205, 860); // head top
  p.bezierCurveTo(250, 852, 282, 885, 284, 925); // back of head
  p.bezierCurveTo(300, 930, 318, 950, 312, 985); // ponytail
  p.bezierCurveTo(305, 1010, 290, 1015, 280, 1000);
  p.bezierCurveTo(282, 1015, 275, 1030, 262, 1040); // nape
  p.bezierCurveTo(275, 1050, 285, 1060, 292, 1070); // shoulder
  p.bezierCurveTo(305, 1030, 318, 990, 322, 958); // raised arm up to father's hand
  p.bezierCurveTo(336, 950, 345, 960, 340, 975);
  p.bezierCurveTo(330, 1020, 315, 1080, 300, 1110);
  p.bezierCurveTo(330, 1230, 352, 1330, 360, 1360); // dress back flare
  p.lineTo(300, 1368); p.lineTo(296, 1500); p.lineTo(318, 1528); p.lineTo(275, 1530); p.lineTo(268, 1372); // leg back
  p.lineTo(232, 1372); p.lineTo(226, 1528); p.lineTo(190, 1530); p.lineTo(200, 1500); p.lineTo(200, 1368); // leg front
  p.lineTo(140, 1360); p.bezierCurveTo(150, 1300, 168, 1200, 185, 1100); // dress front
  p.bezierCurveTo(170, 1150, 160, 1200, 158, 1230); p.bezierCurveTo(150, 1236, 142, 1230, 146, 1218); // front arm
  p.bezierCurveTo(152, 1170, 165, 1110, 180, 1065);
  p.bezierCurveTo(176, 1050, 170, 1030, 170, 1010); // chest to chin
  p.bezierCurveTo(160, 1000, 150, 985, 152, 970); // face
  p.bezierCurveTo(144, 962, 146, 950, 154, 946);
  p.bezierCurveTo(152, 905, 170, 868, 205, 860);
  p.closePath();
}
// woman in abaya + niqab, head & shoulders bust, facing left. Unit box 1000x1000
export function niqabPath(p) {
  p.moveTo(520, 120);
  p.bezierCurveTo(640, 110, 720, 200, 725, 320); // crown
  p.bezierCurveTo(730, 420, 712, 500, 740, 580); // back drape
  p.bezierCurveTo(820, 640, 900, 720, 930, 880); // shoulder back
  p.lineTo(950, 1000); p.lineTo(110, 1000); p.lineTo(130, 880);
  p.bezierCurveTo(160, 740, 260, 660, 360, 620); // front shoulder
  p.bezierCurveTo(360, 560, 352, 500, 362, 440); // niqab front fall
  p.bezierCurveTo(350, 400, 352, 360, 372, 330); // brow
  p.bezierCurveTo(372, 260, 410, 135, 520, 120);
  p.closePath();
}
export function drawPath(x, fn, { ox = 0, oy = 0, s = 1, fill = C.coal } = {}) { x.save(); x.translate(ox, oy); x.scale(s, s); x.beginPath(); fn(x); x.fillStyle = fill; x.fill(); x.restore(); }

// ---------- phone (procedural: rounded aluminium body, glass, live screen texture) ----------
export function phone(scene, screenCanvas, { pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, screenGain = 0.8 } = {}) {
  const g = new THREE.Group();
  const w = 0.0716, h = 0.1476, d = 0.0080;
  const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 8, 0.0095), new THREE.MeshPhysicalMaterial({ color: '#3b4148', metalness: 1, roughness: 0.32, clearcoat: 0.3 }));
  body.castShadow = true; body.receiveShadow = true; g.add(body);
  const sw = w - 0.0034, sh = h - 0.0034;
  const shape = new THREE.Shape(); const rr = 0.0082; shape.moveTo(-sw / 2 + rr, -sh / 2); shape.lineTo(sw / 2 - rr, -sh / 2); shape.quadraticCurveTo(sw / 2, -sh / 2, sw / 2, -sh / 2 + rr); shape.lineTo(sw / 2, sh / 2 - rr); shape.quadraticCurveTo(sw / 2, sh / 2, sw / 2 - rr, sh / 2); shape.lineTo(-sw / 2 + rr, sh / 2); shape.quadraticCurveTo(-sw / 2, sh / 2, -sw / 2, sh / 2 - rr); shape.lineTo(-sw / 2, -sh / 2 + rr); shape.quadraticCurveTo(-sw / 2, -sh / 2, -sw / 2 + rr, -sh / 2);
  const sg = new THREE.ShapeGeometry(shape, 12); const uv = sg.attributes.uv, pp = sg.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pp.getX(i) + sw / 2) / sw, (pp.getY(i) + sh / 2) / sh);
  const st = canvasTex(screenCanvas);
  const screen = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: st, color: new THREE.Color(screenGain, screenGain, screenGain), toneMapped: false }));
  screen.position.z = d / 2 + 0.0002; g.add(screen);
  const glass = new THREE.Mesh(sg, new THREE.MeshPhysicalMaterial({ color: '#000', transparent: true, opacity: 0.12, roughness: 0.03, clearcoat: 1, metalness: 0 }));
  glass.position.z = d / 2 + 0.0005; g.add(glass);
  // dynamic island
  const isl = new THREE.Mesh(new RoundedBoxGeometry(0.019, 0.0055, 0.0003, 4, 0.0027), new THREE.MeshBasicMaterial({ color: '#000000' }));
  isl.position.set(0, sh / 2 - 0.006, d / 2 + 0.0004); g.add(isl);
  g.position.set(...pos); g.rotation.set(...rot); g.scale.setScalar(scale); scene.add(g); return g;
}
// generic social-platform post UI (fictional, unbranded)
export async function postUI(x, X, Y, w, { name = 'حساب', handle = '@account', body = '', tags = [], dark = true, counts = ['', '', '', ''], hot = -1, s = 1 } = {}) {
  const fg = dark ? '#E7E9EA' : C.ink, sub = dark ? '#7d868f' : '#5d6670';
  x.save(); x.fillStyle = dark ? '#0f1316' : C.ivory; x.fillRect(X, Y, w, 330 * s);
  x.fillStyle = '#3a434c'; x.beginPath(); x.arc(X + w - 50 * s, Y + 56 * s, 30 * s, 0, 7); x.fill();
  await icon(x, 'user-circle', X + w - 78 * s, Y + 28 * s, 56 * s, '#7d868f');
  text(x, name, X + w - 98 * s, Y + 52 * s, { size: 26 * s, weight: 800, color: fg });
  text(x, handle, X + w - 98 * s, Y + 86 * s, { size: 20 * s, font: 'Plex', weight: 400, color: sub });
  let yy = Y + 140 * s;
  for (const line of body.split('\n')) { text(x, line, X + w - 40 * s, yy, { size: 28 * s, font: 'Plex', weight: 600, color: fg }); yy += 44 * s; }
  let tx = X + w - 40 * s; for (const t of tags) { text(x, t, tx, yy, { size: 28 * s, font: 'Plex', weight: 600, color: C.brick }); tx -= measure(x, t, { size: 28 * s, font: 'Plex', weight: 600 }) + 16 * s; }
  const ic = ['message-circle', 'repeat', 'heart', 'chart-bar'];
  for (let i = 0; i < 4; i++) { const ix = X + w - 80 * s - i * (w - 60 * s) / 4; const col = i === hot ? C.brick : sub; await icon(x, ic[i], ix, Y + 262 * s, 34 * s, col); text(x, counts[i], ix - 8 * s, Y + 290 * s, { size: 22 * s, font: 'Plex', weight: 600, color: col }); }
  x.fillStyle = dark ? '#22292f' : '#bdb6a7'; x.fillRect(X, Y + 329 * s, w, 1.5);
  x.restore();
}

// ---------- evidence marker tent (forensic number marker), paper-folded card ----------
export async function marker(scene, n, { pos = [0, 0, 0], rot = [0, 0, 0], s = 1 } = {}) {
  const cv = mkCanvas(512, 400), x = cv.getContext('2d');
  x.fillStyle = C.brick; x.fillRect(0, 0, 512, 400); grainOver(x, 512, 400, { amount: 0.06 });
  x.strokeStyle = 'rgba(234,228,214,0.8)'; x.lineWidth = 6; x.strokeRect(22, 22, 468, 356);
  text(x, n, 256, 300, { size: 260, align: 'center', color: C.ivory });
  const t = canvasTex(cv); const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 });
  const back = new THREE.MeshStandardMaterial({ color: '#7d2427', roughness: 0.8 });
  const g = new THREE.Group(); const fw = 0.07 * s, fh = 0.055 * s, ang = 0.5;
  const f = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.0008), [back, back, back, back, m, back]); f.position.set(0, Math.cos(ang) * fh / 2, Math.sin(ang) * fh / 2); f.rotation.x = -ang;
  const b = new THREE.Mesh(new THREE.BoxGeometry(fw, fh, 0.0008), back); b.position.set(0, Math.cos(ang) * fh / 2, -Math.sin(ang) * fh / 2); b.rotation.x = ang;
  [f, b].forEach(o => { o.castShadow = true; o.receiveShadow = true; g.add(o); });
  g.position.set(...pos); g.rotation.set(...rot); scene.add(g); return g;
}

// ---------- overlay type (kinetic typography lock-ups, drawn on top of the render) ----------
export function overlayText(world, s, px, py, o = {}) { text(world.octx, s, px, py, { color: C.ivory, shadow: { color: 'rgba(0,0,0,0.75)', blur: 30, y: 8 }, ...o }); }
