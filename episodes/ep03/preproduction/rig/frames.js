import * as L from './lib.js';
const { THREE, C } = L;
const P = Math.PI;

// trending feed screen used in hook + scene 05
async function feedScreen({ hot = -1, counts = ['٢٫١ألف', '٤٫٨ألف', '١٢ألف', '٩٠٠ألف'], top = 'المتداول' } = {}) {
  const cv = L.mkCanvas(1080, 2226), x = cv.getContext('2d');
  x.fillStyle = '#0b0e10'; x.fillRect(0, 0, 1080, 2226);
  L.text(x, '٩:٤١', 980, 70, { size: 34, weight: 600, color: '#cfd3d6' });
  L.text(x, top, 1030, 210, { size: 52, color: '#E7E9EA' });
  x.fillStyle = '#1c2227'; x.fillRect(0, 250, 1080, 2);
  // trend rows
  const rows = [['المتداول في السعودية', '#النقاب', '٤٨٫٢ ألف منشور'], ['المتداول', '#…', ''], ['المتداول', '#…', '']];
  let y = 330;
  for (let i = 0; i < rows.length; i++) {
    const [a, b, c] = rows[i]; const on = i === 0;
    L.text(x, a, 1030, y, { size: 26, font: 'Plex', weight: 400, color: '#7d868f' });
    L.text(x, b, 1030, y + 62, { size: on ? 64 : 42, weight: 800, color: on ? '#F2EEE6' : '#454d55' });
    if (c) L.text(x, c, 1030, y + 112, { size: 26, font: 'Plex', weight: 400, color: '#7d868f' });
    y += on ? 200 : 150;
  }
  x.fillStyle = '#1c2227'; x.fillRect(0, y - 20, 1080, 2);
  await L.postUI(x, 0, y + 10, 1080, { name: 'حساب مجهول', handle: '@anon_0247', body: 'منشور يتكرر بنفس الصياغة…\nعلى عشرات الحسابات', tags: ['#النقاب'], counts, hot, s: 1.6 });
  await L.postUI(x, 0, y + 10 + 530, 1080, { name: 'حساب مجهول', handle: '@anon_1180', body: 'نفس الرسالة… بصياغة ثانية', tags: ['#النقاب'], counts: ['٨٧٠', '١٫٩ألف', '٥ألف', '٣٠٠ألف'], s: 1.6 });
  return cv;
}

export const FRAMES = {
  // HOOK 00:00 — the hashtag under the magnifier on a dark investigation desk
  async H1() {
    const w = await L.makeWorld({ envIntensity: 0.25, fov: 30, exposure: 1.05 });
    const { scene, camera } = w;
    L.desk(scene);
    const scr = await feedScreen();
    L.phone(scene, scr, { pos: [0, 0.0041, 0], rot: [-P / 2, 0, 0.06] });
    const mg = L.pivot(await L.model('magnifying_glass_01'), [0, 0.2, 0], { pos: [0.012, 0.045, -0.040], rot: [-P / 2 + 0.18, 0, 0.55] });
    scene.add(mg);
    const sp = await L.model('round_spectacles', { pos: [-0.13, 0.023, 0.13], rot: [0, 0.7, 0], scale: 1 });
    scene.add(sp);
    await L.paper(scene, { w: 0.15, h: 0.2, pos: [-0.14, 0.0015, -0.08], rot: [-P / 2, 0, 0.35], tint: C.note, draw: async (x, cw, ch) => {
      L.text(x, 'ملف ٠٣', cw - 80, 160, { font: 'Ruqaa', weight: 700, size: 110, color: C.hand });
      L.bodyLines(x, 80, 260, cw - 160, 12, { lh: 60, th: 14 });
    } });
    L.spot(scene, { pos: [0.15, 0.6, -0.25], target: [0, 0, -0.02], intensity: 7, angle: 0.42, penumbra: 0.75, color: '#e9edf2' });
    L.spot(scene, { pos: [-0.5, 0.35, 0.4], target: [0, 0, 0], intensity: 1.2, angle: 0.6, penumbra: 1, color: '#9fb2c8', shadow: false });
    camera.position.set(-0.01, 0.50, 0.17); camera.lookAt(-0.01, 0, -0.005);
    await L.render(w, { aperture: 0.012, focusDist: 0.49, maxblur: 0.008, falloff: 0.35, focus: [0.5, 0.48] });
    L.overlayText(w, 'تبون تعرفون', 990, 300, { size: 64, weight: 600, font: 'Cairo', alpha: 0.9 });
    L.overlayText(w, 'وش سالفة الهاشتاق؟', 990, 400, { size: 92 });
  },
};

// ---------------- shared board scene ----------------
async function boardWorld({ seed = 7, envIntensity = 0.3, exposure = 1.0, key = [-0.35, 0.55, 0.9], keyTarget = [0, 0, 0], keyInt = 15, keyColor = '#e3e8ef', warm = null, fov = 32 } = {}) {
  const w = await L.makeWorld({ envIntensity, exposure, fov });
  await L.board(w.scene, { seed });
  L.spot(w.scene, { pos: key, target: keyTarget, intensity: keyInt, angle: 0.55, penumbra: 0.9, color: keyColor });
  if (warm) L.spot(w.scene, { pos: warm.pos, target: warm.target, intensity: warm.i ?? 4, angle: warm.angle ?? 0.35, penumbra: 1, color: '#ffb36b', shadow: false });
  L.spot(w.scene, { pos: [0.6, -0.3, 1.0], target: [0, 0, 0], intensity: 3, angle: 0.8, penumbra: 1, color: '#8fa6c0', shadow: false });
  return w;
}
// father + girl cut-out on dark paper (editorial collage)
// background clutter: faded clippings and notes around the evidence
async function clutter(scene, { seed = 1, n = 8, box = [-0.35, 0.35, -0.6, 0.6], avoid = [] } = {}) {
  const r = L.rng(seed);
  for (let i = 0; i < n; i++) {
    const px = box[0] + r() * (box[1] - box[0]), py = box[2] + r() * (box[3] - box[2]);
    if (avoid.some(a => Math.abs(px - a[0]) < a[2] && Math.abs(py - a[1]) < a[3])) continue;
    const w = 0.1 + r() * 0.1, h = w * (1.1 + r() * 0.5);
    await L.paper(scene, { w, h, px: 700, pos: [px, py, 0.002 + r() * 0.002], rot: [0, 0, (r() - 0.5) * 0.3], tint: r() > 0.5 ? C.paper : '#b9b6aa', torn: r() > 0.5, seed: 100 + i + seed * 13, draw: async (x, cw, ch) => {
      L.bodyLines(x, 50, 120, cw - 100, Math.floor(ch / 60) - 3, { lh: 48, th: 12, seed: i });
    } });
    if (r() > 0.35) L.pin(scene, [px + (r() - 0.5) * 0.02, py + h / 2 - 0.015, 0.006], { tilt: [0.2 + r() * 0.2, (r() - 0.5) * 0.6] });
  }
}
async function familyCutout(scene, { pos, rot = [0, 0, 0], h = 0.36, tint = '#2a3038', seed = 21, split } = {}) {
  const w = h * 1000 / 1600;
  return L.paper(scene, { w, h, px: 1000, tint: '#ffffff', tex: 'Paper002', fold: false, seed, pos, rot, curl: 0.002,
    draw: async (x, cw) => { x.save(); x.globalCompositeOperation = 'multiply'; L.drawFamilyCollage(x, cw / 1000); x.restore(); },
    cutPath: (x, cw, ch) => { const s = cw / 1000; x.save(); x.scale(s, s);
      if (split !== 'girl') L.fatherPath(x);
      if (split !== 'father') L.girlPath(x);
      x.restore(); } });
}
async function niqabCutout(scene, { pos, rot = [0, 0, 0], h = 0.22, tint = '#1d2228', seed = 23 } = {}) {
  return L.paper(scene, { w: h, h, px: 1000, tint, tex: 'Paper005', fold: false, seed, pos, rot, curl: 0.002,
    cutPath: (x, cw, ch) => { const s = cw / 1000; x.save(); x.scale(s, s); L.niqabPath(x); x.restore(); } });
}
// red-pen reticle drawn on a transparent acetate sheet
async function reticle(scene, { pos, size = 0.2, locked = false, label }) {
  const cv = L.mkCanvas(1024, 1024), x = cv.getContext('2d');
  const c = 512, r = 330;
  L.penCircle(x, c, c, r, r, { width: 12, seed: 3, turns: 1.05 });
  if (locked) L.penCircle(x, c, c, r * 0.72, r * 0.72, { width: 6, seed: 4, turns: 1.0, alpha: 0.7 });
  L.penLine(x, [[c, 40], [c, 300]], { width: 10 }); L.penLine(x, [[c, 724], [c, 984]], { width: 10 });
  L.penLine(x, [[40, c], [300, c]], { width: 10 }); L.penLine(x, [[724, c], [984, c]], { width: 10 });
  const t = L.canvasTex(cv);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, color: '#cfcfcf' }));
  m.position.set(...pos); m.castShadow = false; scene.add(m);
  // acetate sheet sheen
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.1, size * 1.1), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.05, roughness: 0.05, clearcoat: 1 }));
  sh.position.set(pos[0], pos[1], pos[2] - 0.0005); scene.add(sh);
  return m;
}

FRAMES.S1A = async () => {
  const w = await boardWorld({ seed: 11, key: [-0.4, 0.6, 0.9], keyTarget: [0, -0.02, 0] });
  const { scene, camera } = w;
  // left/bottom: niqab bust cut-out on a torn note
  await L.paper(scene, { w: 0.25, h: 0.3, pos: [0.11, -0.16, 0.004], rot: [0, 0, 0.05], tint: C.paper, torn: true, seed: 31, draw: async (x, cw, ch) => {
    L.text(x, 'النقاب', cw - 90, ch - 110, { font: 'Ruqaa', size: 100, color: C.hand });
  } });
  await niqabCutout(scene, { pos: [0.11, -0.13, 0.009], h: 0.2, rot: [0, 0, 0.05] });
  L.pin(scene, [0.11, 0.0, 0.012]);
  // right/top: father & girl cut-out pinned on a note
  await L.paper(scene, { w: 0.27, h: 0.4, pos: [-0.12, 0.14, 0.004], rot: [0, 0, -0.04], tint: '#4d565f', tex: 'Paper005', seed: 32, draw: async (x, cw, ch) => {
    L.text(x, 'الأب', cw - 90, ch - 100, { font: 'Ruqaa', size: 110, color: C.ivory });
  } });
  await familyCutout(scene, { pos: [-0.12, 0.155, 0.009], h: 0.32, rot: [0, 0, -0.04] });
  L.pin(scene, [-0.12, 0.33, 0.012]);
  // reticle sits on the niqab
  await reticle(scene, { pos: [0.11, -0.12, 0.03], size: 0.15 });
  await clutter(scene, { seed: 2, n: 10, avoid: [[0.11, -0.15, 0.2, 0.2], [-0.12, 0.15, 0.2, 0.25]] });
  L.thread(scene, [[0.11, 0.0, 0.014], [-0.12, 0.33, 0.014]], { sag: 0.06 });
  camera.position.set(0.02, -0.03, 1.35); camera.lookAt(0.0, 0.03, 0);
  await L.render(w, { falloff: 0.3, focus: [0.4, 0.62], aperture: 0.004, focusDist: 1.35, maxblur: 0.004 });
  L.overlayText(w, 'لاحظوا…', 990, 1720, { size: 76, weight: 600 });
};
FRAMES.S1B = async () => {
  const w = await boardWorld({ seed: 11, key: [-0.4, 0.6, 0.9], keyTarget: [-0.1, 0.1, 0] });
  const { scene, camera } = w;
  await L.paper(scene, { w: 0.25, h: 0.3, pos: [0.11, -0.16, 0.004], rot: [0, 0, 0.05], tint: C.paper, torn: true, seed: 31, draw: async (x, cw, ch) => {
    L.text(x, 'مو النقاب', cw - 80, ch - 110, { font: 'Ruqaa', size: 96, color: C.hand });
  } });
  await niqabCutout(scene, { pos: [0.11, -0.13, 0.009], h: 0.2, rot: [0, 0, 0.05] });
  L.pin(scene, [0.11, 0.0, 0.012]);
  await L.paper(scene, { w: 0.27, h: 0.4, pos: [-0.12, 0.14, 0.004], rot: [0, 0, -0.04], tint: '#4d565f', tex: 'Paper005', seed: 32 });
  await L.paper(scene, { w: 0.17, h: 0.07, pos: [-0.10, -0.035, 0.012], rot: [0, 0, 0.06], tint: C.paper, torn: true, seed: 37, draw: async (x, cw, ch) => {
    L.stamp(x, 'المستهدف', cw * 0.5, ch * 0.5, { size: 150, rotate: -0.04, sub: 'كأنه الأب' });
  } });
  await familyCutout(scene, { pos: [-0.12, 0.155, 0.009], h: 0.32, rot: [0, 0, -0.04] });
  L.pin(scene, [-0.12, 0.33, 0.012]);
  await reticle(scene, { pos: [-0.152, 0.205, 0.03], size: 0.12, locked: true });
  await clutter(scene, { seed: 2, n: 10, avoid: [[0.11, -0.15, 0.2, 0.2], [-0.12, 0.15, 0.2, 0.25]] });
  L.thread(scene, [[0.11, 0.0, 0.014], [-0.12, 0.33, 0.014]], { sag: 0.06 });
  camera.position.set(-0.05, 0.02, 0.82); camera.lookAt(-0.09, 0.08, 0);
  await L.render(w, { falloff: 0.35, focus: [0.55, 0.4], aperture: 0.006, focusDist: 0.95, maxblur: 0.005 });
  L.overlayText(w, 'المستهدف… الأب', 990, 1700, { size: 96 });
  L.overlayText(w, 'مو النقاب', 990, 1800, { size: 60, weight: 600, color: '#d9c9c0' });
};

// ================= remaining storyboard frames =================
function overlayKicker(w, s, y = 1640) { L.overlayText(w, s, 990, y, { size: 44, weight: 600, font: 'Plex', color: '#cdbfb0' }); }

// HOOK 00:03 — five evidence cards, one by one (camera pushed through the magnifier lens onto the board)
FRAMES.H2 = async () => {
  const w = await boardWorld({ seed: 3, key: [-0.2, 0.9, 0.9], keyTarget: [0.05, 0.1, 0], keyInt: 18 });
  const { scene, camera } = w;
  const items = [['١', 'الأب والبنت'], ['٢', 'الواقع'], ['٣', 'الغرس الفكري'], ['٤', 'الهدف'], ['٥', 'دورنا']];
  const pts = [];
  for (let i = 0; i < 5; i++) {
    const x0 = i % 2 ? -0.02 : 0.14, y0 = 0.42 - i * 0.21;
    await L.paper(scene, { w: 0.17, h: 0.12, px: 1000, pos: [x0, y0, 0.004], rot: [0, 0, (i % 2 ? 0.05 : -0.04)], tint: C.paper, seed: 60 + i, draw: async (x, cw, ch) => {
      x.fillStyle = C.brick; x.fillRect(cw - 230, 0, 230, ch); L.grainOver(x, cw, ch, { amount: 0.03 });
      L.text(x, items[i][0], cw - 115, ch * 0.66, { size: 230, align: 'center', color: C.ivory });
      L.text(x, items[i][1], cw - 280, ch * 0.45, { size: 92, color: C.ink });
      L.bodyLines(x, 60, ch * 0.58, cw - 360, 3, { lh: 46, th: 12 });
    } });
    L.pin(scene, [x0 + 0.06, y0 + 0.045, 0.006]); pts.push([x0 + 0.06, y0 + 0.045, 0.012]);
  }
  for (let i = 0; i < 4; i++) L.thread(scene, [pts[i], pts[i + 1]], { sag: 0.05 });
  await clutter(scene, { seed: 9, n: 10, box: [-0.5, 0.5, -0.7, 0.8], avoid: [[0.06, 0.0, 0.18, 0.6]] });
  camera.position.set(0.55, 0.75, 0.75); camera.lookAt(0.06, 0.05, 0);
  await L.render(w, { aperture: 0.01, focusDist: 0.85, maxblur: 0.01, falloff: 0.35, focus: [0.55, 0.38] });
  L.overlayText(w, 'خذوا معي هالنقاط', 990, 1600, { size: 70, weight: 600 });
  L.overlayText(w, 'وحدة… وحدة', 990, 1720, { size: 110 });
};

// SCENE 01 00:12 — warmth: the framed photo on a desk, amber light
async function familyArtwork() {
  const cv = L.mkCanvas(1000, 1400), x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 1400); g.addColorStop(0, '#d9a066'); g.addColorStop(0.55, '#b5683f'); g.addColorStop(1, '#3b2a24');
  x.fillStyle = g; x.fillRect(0, 0, 1000, 1400);
  x.fillStyle = 'rgba(255,226,170,0.55)'; x.beginPath(); x.arc(650, 700, 170, 0, 7); x.fill();
  x.fillStyle = '#2b211d'; x.fillRect(0, 1150, 1000, 250);
  x.save(); x.translate(60, 60); L.drawFamilyCollage(x, 0.82); x.restore();
  x.save(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(20,12,8,0.15)'; x.fillRect(0, 0, 1000, 1400); x.restore();
  L.grainOver(x, 1000, 1400, { amount: 0.1, seed: 5 });
  return cv;
}
FRAMES.S1C = async () => {
  const w = await L.makeWorld({ envIntensity: 0.18, fov: 30, exposure: 1.05 });
  const { scene, camera } = w;
  L.desk(scene);
  const art = await familyArtwork();
  const fr = await L.model('standing_picture_frame_01', { pos: [0, 0, 0], rot: [0, -P / 2 + 0.3, 0], tweak: m => {
    if (m.material.name.includes('artwork')) { const t = L.canvasTex(art); t.flipY = false; m.material = new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25, roughness: 0.6 }); }
    else if (m.material.name.includes('glass')) { m.material = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.08, roughness: 0.05, clearcoat: 1 }); m.castShadow = false; }
  } });
  scene.add(fr);
  const sp = await L.model('round_spectacles', { pos: [0.11, 0.023, 0.12], rot: [0, -0.5, 0] }); scene.add(sp);
  await L.paper(scene, { w: 0.13, h: 0.09, pos: [-0.13, 0.002, 0.13], rot: [-P / 2, 0, 0.25], tint: C.note, seed: 71, draw: async (x, cw, ch) => {
    L.text(x, 'أمانها', cw - 70, ch * 0.62, { font: 'Ruqaa', size: 190, color: C.hand });
    L.penLine(x, [[90, ch * 0.78], [cw - 80, ch * 0.74]], { width: 9 });
  } });
  await L.paper(scene, { w: 0.15, h: 0.08, pos: [0.0, 0.003, 0.2], rot: [-P / 2, 0, -0.12], tint: C.paper, torn: true, seed: 72, draw: async (x, cw, ch) => {
    L.text(x, 'مصدر فخرها', cw - 70, ch * 0.66, { font: 'Ruqaa', size: 160, color: C.hand });
  } });
  L.thread(scene, [[-0.09, 0.004, 0.17], [-0.02, 0.004, 0.07], [0.04, 0.004, 0.18]], { sag: 0.0, radius: 0.0012 });
  L.spot(scene, { pos: [-0.35, 0.45, 0.35], target: [0, 0.1, 0], intensity: 9, angle: 0.45, penumbra: 0.9, color: '#ffb36b' });
  L.spot(scene, { pos: [0.4, 0.5, -0.3], target: [0, 0.1, 0], intensity: 3, angle: 0.5, penumbra: 1, color: '#9fb2c8', shadow: false });
  camera.position.set(0.1, 0.26, 0.72); camera.lookAt(0, 0.09, 0.05);
  await L.render(w, { aperture: 0.01, focusDist: 0.72, maxblur: 0.008, falloff: 0.25, focus: [0.5, 0.42] });
  L.overlayText(w, 'هو أمانها', 990, 1600, { size: 104 });
  L.overlayText(w, 'ومصدر فخرها', 990, 1720, { size: 80, weight: 600, color: '#ecc9a2' });
};

// SCENE 02 — the 'reality' file on a clipboard
async function realityDoc(state) {
  return async (x, cw, ch) => {
    L.text(x, 'الواقع', cw - 110, 260, { size: 170 });
    L.text(x, 'ملخص الأنظمة ذات العلاقة', cw - 112, 350, { size: 52, font: 'Plex', weight: 400, color: '#4a555e' });
    x.fillStyle = C.ink; x.fillRect(110, 400, cw - 220, 5);
    const rows = [['١', 'النقاب', 'اختيار شخصي', 'المرجع: قيد التحقق'], ['٢', 'النفقة', 'واجبة على الزوج / الأب', 'نظام الأحوال الشخصية ١٤٤٣هـ'], ['٣', 'العمل', 'حق للمرأة دون تمييز', 'نظام العمل — المادة ٣']];
    rows.forEach((r, i) => {
      const y = 560 + i * 430;
      x.fillStyle = C.brick; x.fillRect(cw - 210, y - 95, 100, 120); L.text(x, r[0], cw - 160, y + 5, { size: 96, align: 'center', color: C.ivory });
      L.text(x, r[1], cw - 250, y, { size: 104 });
      L.text(x, r[2], cw - 250, y + 120, { size: 74, font: 'Plex', weight: 600, color: '#2c3a44' });
      L.text(x, r[3], cw - 250, y + 200, { size: 46, font: 'Plex', weight: 400, color: '#5d6670' });
      L.bodyLines(x, 110, y + 240, cw - 360, 2, { lh: 40, th: 10, seed: i + 3 });
    });
    if (state >= 1) L.penCircle(x, cw - 560, 680 - 20, 330, 90, { width: 10, seed: 8 });
    if (state >= 1) L.text(x, 'مرجع؟', 330, 790, { font: 'Ruqaa', size: 80, color: C.pen, rotate: -0.1 });
    if (state >= 2) { L.stamp(x, 'مُلزِم', 380, 1060, { size: 150, rotate: -0.18 }); L.highlight(x, cw - 980, 1395, 730, 105); }
  };
}
async function clipboardScene(state, cam, look, focusDist, focus) {
  const w = await L.makeWorld({ envIntensity: 0.2, fov: 30 });
  const { scene, camera } = w;
  L.desk(scene);
  const cb = await L.model('clipboard', { pos: [0, 0, 0], rot: [0, P, 0] }); scene.add(cb);
  await L.paper(scene, { w: 0.205, h: 0.29, px: 1500, pos: [0, 0.0075, 0.012], rot: [-P / 2, 0, 0], tint: '#dcd8cc', fold: false, curl: 0.001, seed: 80, draw: await realityDoc(state) });
  if (state === 1) { const mg = L.pivot(await L.model('magnifying_glass_01'), [0, 0.2, 0], { pos: [-0.01, 0.045, -0.02], rot: [-P / 2 + 0.2, 0, 0.9] }); scene.add(mg); }
  await niqabCutout(scene, { pos: [-0.15, 0.0015, -0.07], rot: [-P / 2, 0, 0.2], h: 0.12 });
  L.spot(scene, { pos: [-0.25, 0.6, -0.25], target: [0, 0, 0], intensity: 10, angle: 0.45, penumbra: 0.85 });
  L.spot(scene, { pos: [0.4, 0.3, 0.3], target: [0, 0, 0], intensity: 1.5, angle: 0.6, penumbra: 1, color: '#9fb2c8', shadow: false });
  camera.position.set(...cam); camera.lookAt(...look);
  await L.render(w, { aperture: 0.012, focusDist, maxblur: 0.009, falloff: 0.32, focus });
  return w;
}
FRAMES.S2A = async () => {
  const w = await clipboardScene(1, [0.0, 0.48, 0.12], [0, 0, -0.02], 0.47, [0.5, 0.35]);
  L.overlayText(w, 'اختيار شخصي', 990, 1640, { size: 104 });
  overlayKicker(w, 'النقاب عندنا…', 1520);
};
FRAMES.S2B = async () => {
  const w = await clipboardScene(2, [0.17, 0.17, 0.25], [0.0, 0.0, 0.03], 0.3, [0.5, 0.5]);
  L.overlayText(w, 'يلزم الرجل بالنفقة', 990, 300, { size: 84 });
  L.overlayText(w, 'ويحمي حق المرأة في العمل', 990, 400, { size: 64, weight: 600, color: '#e8c3bf' });
};

// SCENE 03 — cultivation theory
FRAMES.S3A = async () => {
  const w = await boardWorld({ seed: 21, key: [-0.3, 0.7, 0.8], keyTarget: [0, 0.05, 0], keyInt: 16 });
  const { scene, camera } = w;
  await L.paper(scene, { w: 0.26, h: 0.17, px: 1500, pos: [0, 0.02, 0.004], rot: [0, 0, -0.03], tint: C.note, seed: 90, draw: async (x, cw, ch) => {
    x.strokeStyle = 'rgba(181,53,57,0.55)'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 190); x.lineTo(cw, 190); x.stroke();
    x.strokeStyle = 'rgba(52,75,113,0.25)'; x.lineWidth = 3; for (let y = 290; y < ch; y += 95) { x.beginPath(); x.moveTo(0, y); x.lineTo(cw, y); x.stroke(); }
    L.text(x, 'نظرية', cw - 100, 150, { size: 90, font: 'Plex', weight: 600, color: '#5d6670' });
    L.text(x, '«الغرس الفكري»', cw - 100, 440, { size: 210 });
    L.text(x, 'Cultivation Theory — George Gerbner', cw - 100, 590, { size: 62, font: 'Plex', weight: 400, color: '#4a555e' });
    L.text(x, 'تكرار الرسالة ← تشكيل تصوّر الواقع', cw - 100, 760, { size: 74, font: 'Plex', weight: 600, color: C.ink });
  } });
  L.pin(scene, [0.1, 0.09, 0.006]); L.pin(scene, [-0.1, 0.09, 0.006], { tilt: [0.2, 0.3] });
  await L.paper(scene, { w: 0.15, h: 0.07, pos: [0.06, 0.17, 0.006], rot: [0, 0, 0.08], tint: C.paper, torn: true, seed: 91, draw: async (x, cw, ch) => {
    L.text(x, 'طيب… وش يبون؟', cw - 50, ch * 0.68, { font: 'Ruqaa', size: 150, color: C.pen });
  } });
  await clutter(scene, { seed: 31, n: 12, box: [-0.45, 0.45, -0.7, 0.7], avoid: [[0, 0.06, 0.22, 0.17]] });
  const tv = await L.model('Television_01', { pos: [-0.12, -0.42, 0.28], rot: [0, 0.35, 0], scale: 0.7, tweak: m => { if (/screen|glass/i.test(m.material.name)) { m.material.emissive = new THREE.Color('#7d93ab'); m.material.emissiveIntensity = 0.5; } } });
  scene.add(tv);
  camera.position.set(0.05, -0.05, 0.85); camera.lookAt(0, 0.0, 0);
  await L.render(w, { aperture: 0.009, focusDist: 0.85, maxblur: 0.012, falloff: 0.32, focus: [0.5, 0.4] });
  L.overlayText(w, 'الغرس الفكري', 990, 1700, { size: 110 });
};
FRAMES.S3B = async () => {
  const w = await L.makeWorld({ envIntensity: 0.2, fov: 30 });
  const { scene, camera } = w;
  L.desk(scene);
  const scr = L.mkCanvas(1080, 2226), x = scr.getContext('2d'); x.fillStyle = '#0b0e10'; x.fillRect(0, 0, 1080, 2226);
  await L.postUI(x, 0, 380, 1080, { name: 'حساب', handle: '@…', body: 'نفس الرسالة…\nنفس الصياغة', tags: ['#النقاب'], counts: ['', '', '', ''], s: 1.6 });
  await L.postUI(x, 0, 920, 1080, { name: 'حساب', handle: '@…', body: 'نفس الرسالة…\nنفس الصياغة', tags: ['#النقاب'], counts: ['', '', '', ''], s: 1.6 });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
    L.phone(scene, scr, { pos: [-0.165 + j * 0.11, 0.0041, -0.38 + i * 0.17], rot: [-P / 2, 0, (((i * 4 + j) * 37) % 7 - 3) * 0.015], screenGain: 1.0 });
  }
  L.spot(scene, { pos: [0, 0.8, 0.1], target: [0, 0, -0.05], intensity: 10, angle: 0.55, penumbra: 0.9 });
  camera.position.set(0.0, 0.38, 0.3); camera.lookAt(0.0, 0, -0.06);
  await L.render(w, { aperture: 0.016, focusDist: 0.43, maxblur: 0.012, falloff: 0.3, focus: [0.5, 0.55] });
  for (let i = 0; i < 4; i++) L.overlayText(w, 'نفس الرسالة', 990, 330 + i * 92, { size: 84, alpha: 1 - i * 0.24 });
};
FRAMES.S3C = async () => {
  const w = await L.makeWorld({ envIntensity: 0.2, fov: 30, exposure: 1.05 });
  const { scene, camera } = w;
  L.desk(scene);
  const pot = await L.model('planter_pot_clay', { scale: 0.9 }); scene.add(pot);
  const soil = new THREE.Mesh(new THREE.CircleGeometry(0.112, 48), new THREE.MeshStandardMaterial({ map: L.tex('/assets/textures/farm_soil/farm_soil_Diffuse.jpg', { srgb: true, repeat: 0.6 }), normalMap: L.tex('/assets/textures/farm_soil/farm_soil_nor_gl.jpg', { repeat: 0.6 }), roughness: 1 }));
  soil.rotation.x = -P / 2; soil.position.y = 0.185; soil.receiveShadow = true; scene.add(soil);
  const tree = await L.model('pine_sapling_small', { pos: [0.0, 0.18, 0.0], scale: 0.13 }); scene.add(tree);
  // seed-labels: repeated post clippings stuck in the soil
  for (let i = 0; i < 5; i++) {
    const a = i * 1.25 + 0.4, r = 0.075;
    await L.paper(scene, { w: 0.035, h: 0.05, px: 400, pos: [Math.cos(a) * r, 0.205, Math.sin(a) * r], rot: [-0.25, -a + P / 2, (i - 2) * 0.1], tint: C.paper, seed: 120 + i, draw: async (x, cw, ch) => {
      L.text(x, '#النقاب', cw - 30, 90, { size: 62, color: C.brick }); L.bodyLines(x, 30, 130, cw - 60, 6, { lh: 60, th: 14 });
    } });
  }
  await L.paper(scene, { w: 0.08, h: 0.05, px: 800, pos: [0.05, 0.27, 0.06], rot: [0, -0.3, 0.12], tint: C.note, seed: 130, draw: async (x, cw, ch) => {
    L.text(x, 'الواقع؟', cw - 60, ch * 0.5, { size: 150, color: C.ink });
    L.stamp(x, 'غلط', cw * 0.38, ch * 0.62, { size: 140, rotate: -0.2, pad: 24 });
  } });
  L.thread(scene, [[0.05, 0.293, 0.06], [0.02, 0.31, 0.01]], { sag: 0.0, radius: 0.0008 });
  L.spot(scene, { pos: [-0.3, 0.7, 0.3], target: [0, 0.2, 0], intensity: 9, angle: 0.4, penumbra: 0.9 });
  L.spot(scene, { pos: [0.4, 0.3, -0.4], target: [0, 0.2, 0], intensity: 6, angle: 0.4, penumbra: 1, color: '#9fb2c8', shadow: false });
  camera.position.set(-0.03, 0.42, 0.55); camera.lookAt(0.01, 0.22, 0.0);
  await L.render(w, { aperture: 0.01, focusDist: 0.6, maxblur: 0.008, falloff: 0.35, focus: [0.5, 0.45] });
  L.overlayText(w, 'يحسبونها الواقع', 990, 1620, { size: 96 });
  L.overlayText(w, 'حتى لو كانت غلط', 990, 1730, { size: 70, weight: 600, color: '#e8c3bf' });
};

// SCENE 04 — the goal (interpretation, labelled as such)
FRAMES.S4A = async () => {
  const w = await boardWorld({ seed: 41, keyInt: 15 });
  const { scene, camera } = w;
  await L.paper(scene, { w: 0.24, h: 0.09, px: 1400, pos: [0, 0.02, 0.004], rot: [0, 0, 0.02], tint: C.paper, seed: 140, draw: async (x, cw, ch) => {
    L.text(x, 'حماية المرأة', cw / 2, ch * 0.66, { size: 200, align: 'center' });
    L.penLine(x, [[80, 60], [cw - 80, ch - 60]], { width: 22, seed: 3 }); L.penLine(x, [[cw - 90, 70], [90, ch - 50]], { width: 22, seed: 4 });
  } });
  await L.paper(scene, { w: 0.12, h: 0.045, pos: [0.06, 0.1, 0.006], rot: [0, 0, -0.06], tint: C.note, torn: true, seed: 141, draw: async (x, cw, ch) => {
    L.text(x, 'الهدف المُعلن', cw - 40, ch * 0.7, { font: 'Ruqaa', size: 120, color: C.hand });
  } });
  await L.paper(scene, { w: 0.1, h: 0.035, pos: [-0.08, -0.05, 0.006], rot: [0, 0, 0.05], tint: C.brick, fold: false, seed: 142, draw: async (x, cw, ch) => {
    x.fillStyle = '#9c2c30'; x.fillRect(0, 0, cw, ch); L.text(x, 'قراءة تحليلية', cw / 2, ch * 0.66, { size: 110, align: 'center', color: C.ivory });
  } });
  L.pin(scene, [0.1, 0.055, 0.006]); L.pin(scene, [-0.04, -0.04, 0.008]);
  await clutter(scene, { seed: 41, n: 12, avoid: [[0, 0.03, 0.3, 0.2]] });
  camera.position.set(-0.02, -0.02, 0.8); camera.lookAt(0, 0.02, 0);
  await L.render(w, { aperture: 0.006, focusDist: 0.8, maxblur: 0.008, falloff: 0.4, focus: [0.5, 0.48] });
  L.overlayText(w, 'الهدف…', 990, 1560, { size: 80, weight: 600 });
  L.overlayText(w, 'مو حماية المرأة', 990, 1690, { size: 110 });
};
FRAMES.S4B = async () => {
  const w = await boardWorld({ seed: 43, key: [0.6, 0.3, 0.5], keyTarget: [0, 0, 0], keyInt: 14 });
  const { scene, camera } = w;
  await familyCutout(scene, { pos: [0.055, 0.0, 0.006], h: 0.34, rot: [0, 0, 0.04], split: 'father' });
  await familyCutout(scene, { pos: [-0.002, -0.02, 0.006], h: 0.34, rot: [0, 0, -0.04], split: 'girl' });
  L.pin(scene, [0.06, 0.15, 0.01]); L.pin(scene, [-0.08, -0.04, 0.01]);
  // stretched thread between the hands, frayed in the middle
  L.thread(scene, [[-0.04, -0.052, 0.012], [-0.014, -0.044, 0.014]], { sag: 0.0, radius: 0.0011 });
  L.thread(scene, [[-0.006, -0.042, 0.014], [0.019, -0.034, 0.012]], { sag: 0.0, radius: 0.0011 });
  for (let i = 0; i < 6; i++) L.thread(scene, [[-0.014, -0.044, 0.014], [-0.011 + (i % 3) * 0.0015, -0.044 + (i - 3) * 0.001, 0.015]], { sag: 0, radius: 0.00025 });
  await L.paper(scene, { w: 0.07, h: 0.04, pos: [-0.01, -0.105, 0.008], rot: [0, 0, 0.1], tint: C.paper, torn: true, seed: 150, draw: async (x, cw, ch) => {
    L.text(x, 'فجوة', cw / 2, ch * 0.72, { font: 'Ruqaa', size: 170, color: C.pen, align: 'center' });
  } });
  await clutter(scene, { seed: 43, n: 10, avoid: [[0, 0, 0.22, 0.25]] });
  camera.position.set(0.0, -0.04, 0.72); camera.lookAt(0.0, -0.01, 0);
  await L.render(w, { aperture: 0.006, focusDist: 0.72, maxblur: 0.008, falloff: 0.45, focus: [0.5, 0.5] });
  L.overlayText(w, 'فجوة', 990, 1640, { size: 130 });
  L.overlayText(w, 'بين البنت وأبوها', 990, 1760, { size: 74, weight: 600 });
};
FRAMES.S4C = async () => {
  const w = await boardWorld({ seed: 45, key: [0.05, 0.35, 0.6], keyTarget: [0, -0.05, 0], keyInt: 9 });
  const { scene, camera } = w;
  await familyCutout(scene, { pos: [0.02, -0.08, 0.006], h: 0.26, rot: [0, 0, -0.05], split: 'girl' });
  L.pin(scene, [-0.07, -0.01, 0.01]);
  await familyCutout(scene, { pos: [0.18, 0.38, 0.004], h: 0.3, rot: [0, 0, 0.1], split: 'father' });
  // anonymous accounts closing in
  const r = L.rng(4); const anchors = [];
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * P * 2 + 0.3, rr = 0.2 + r() * 0.06; const px = Math.cos(a) * rr * 0.8, py = -0.08 + Math.sin(a) * rr;
    await L.paper(scene, { w: 0.09, h: 0.06, px: 700, pos: [px, py, 0.005 + r() * 0.01], rot: [0, 0, (r() - 0.5) * 0.4], tint: '#3a424a', fold: false, seed: 160 + i, draw: async (x, cw, ch) => {
      x.fillStyle = '#20262c'; x.beginPath(); x.arc(cw - 110, 110, 70, 0, 7); x.fill();
      await L.icon(x, 'user-circle', cw - 175, 45, 130, '#5b656e');
      L.text(x, 'حساب مجهول', cw - 210, 120, { size: 64, color: '#aab2b9' }); L.bodyLines(x, 40, 230, cw - 80, 3, { lh: 50, th: 12, color: 'rgba(200,205,210,0.3)' });
    } });
    L.pin(scene, [px, py + 0.022, 0.012], { color: '#8d9196' }); anchors.push([px, py + 0.022, 0.014]);
  }
  anchors.forEach(a => L.thread(scene, [a, [-0.005, -0.03, 0.012]], { sag: 0.02, radius: 0.0008 }));
  camera.position.set(0.0, -0.09, 0.62); camera.lookAt(0.0, -0.06, 0);
  await L.render(w, { aperture: 0.008, focusDist: 0.62, maxblur: 0.01, falloff: 0.55, focus: [0.5, 0.52], vignette: 0.2 });
  L.overlayText(w, 'تتفكك الأسرة', 990, 260, { size: 80, weight: 600 });
  L.overlayText(w, 'أسهل للاستغلال', 990, 1720, { size: 104 });
};

// SCENE 05 — our role
FRAMES.S5A = async () => {
  const w = await L.makeWorld({ envIntensity: 0.2, fov: 30 });
  const { scene, camera } = w;
  L.desk(scene);
  const scr = L.mkCanvas(1080, 2226), x = scr.getContext('2d'); x.fillStyle = '#0b0e10'; x.fillRect(0, 0, 1080, 2226);
  await L.postUI(x, 0, 500, 1080, { name: 'حساب مجهول', handle: '@anon_0247', body: 'منشور مسيء…', tags: ['#النقاب'], counts: ['٢٫١ألف', '٤٫٨ألف', '١٢ألف', '٩٠٠ألف'], hot: 2, s: 1.6 });
  L.text(x, '↑ يرتفع في المتداول', 1030, 1260, { size: 54, color: C.brick });
  L.phone(scene, scr, { pos: [0, 0.0041, 0.0], rot: [-P / 2, 0, -0.08] });
  // spreading reach: paper account discs on the desk, linked by thread from the phone
  const r = L.rng(8); const hub = [0.0, 0.006, -0.02];
  for (let i = 0; i < 16; i++) {
    const a = r() * P * 2, d = 0.12 + r() * 0.2; const p = [Math.cos(a) * d, 0.0016, Math.sin(a) * d * 1.1 - 0.05];
    await L.paper(scene, { w: 0.03, h: 0.03, px: 300, pos: p, rot: [-P / 2, 0, r()], tint: C.paper, fold: false, seed: 170 + i, cutPath: (x, cw) => { x.arc(cw / 2, cw / 2, cw / 2 - 4, 0, 7); }, draw: async (x, cw) => { await L.icon(x, 'user-circle', 30, 30, cw - 60, '#5b656e'); } });
    L.thread(scene, [hub, [p[0], 0.003, p[2]]], { sag: 0.0, radius: 0.0007 });
  }
  L.spot(scene, { pos: [0.1, 0.8, 0.2], target: [0, 0, -0.03], intensity: 10, angle: 0.5, penumbra: 0.9 });
  camera.position.set(0.0, 0.62, 0.22); camera.lookAt(0, 0, -0.04);
  await L.render(w, { aperture: 0.008, focusDist: 0.66, maxblur: 0.008, falloff: 0.3, focus: [0.5, 0.5] });
  L.overlayText(w, 'رد · اقتباس · تفاعل', 990, 300, { size: 84 });
  L.overlayText(w, 'يوصله لناس أكثر', 990, 1720, { size: 92 });
};
FRAMES.S5B = async () => {
  const w = await L.makeWorld({ envIntensity: 0.2, fov: 30 });
  const { scene, camera } = w;
  L.desk(scene);
  const tray = await L.model('seeding_tray_01', { scale: 1.4 }); scene.add(tray);
  const soilM = new THREE.MeshStandardMaterial({ map: L.tex('/assets/textures/farm_soil/farm_soil_Diffuse.jpg', { srgb: true, repeat: 0.3 }), normalMap: L.tex('/assets/textures/farm_soil/farm_soil_nor_gl.jpg', { repeat: 0.3 }), roughness: 1 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const cx = (i - 1) * 0.07, cz = (j - 1) * 0.07;
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.06), soilM); s.rotation.x = -P / 2; s.position.set(cx, 0.074, cz); s.receiveShadow = true; scene.add(s);
    // folded-paper house in each cell = a home in our community
    const hs = new THREE.Shape(); hs.moveTo(-0.012, 0); hs.lineTo(0.012, 0); hs.lineTo(0.012, 0.016); hs.lineTo(0, 0.027); hs.lineTo(-0.012, 0.016); hs.closePath();
    const hm = new THREE.Mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.02, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: '#e9e2d2', map: L.tex('/assets/textures/Paper002/Paper002_2K-JPG_Color.jpg', { srgb: true, repeat: 0.05 }), normalMap: L.tex('/assets/textures/Paper002/Paper002_2K-JPG_NormalGL.jpg', { repeat: 0.05 }), roughness: 0.9 }));
    hm.position.set(cx + 0.012, 0.074, cz - 0.01); hm.rotation.y = (i * 3 + j) * 0.3; hm.castShadow = true; scene.add(hm);
    // a hashtag seed-card being planted next to the house
    if ((i + j) % 2 === 0) await L.paper(scene, { w: 0.016, h: 0.024, px: 300, pos: [cx - 0.016, 0.086, cz + 0.012], rot: [-0.2, 0.3, 0.1], tint: C.brick, fold: false, seed: 180 + i * 3 + j, draw: async (x, cw, ch) => { x.fillStyle = '#a63034'; x.fillRect(0, 0, cw, ch); L.text(x, '#', cw / 2, ch * 0.62, { size: 220, align: 'center', color: C.ivory }); } });
  }
  const tr = await L.model('trowel_01', { pos: [0.16, 0.05, 0.08], rot: [0.3, -0.9, -0.2] }); scene.add(tr);
  L.thread(scene, [[0.28, 0.004, 0.25], [0.07, 0.09, 0.07], [0.0, 0.09, 0.0], [-0.07, 0.09, -0.07]], { sag: 0.0, radius: 0.0009 });
  L.spot(scene, { pos: [-0.3, 0.7, 0.3], target: [0, 0.07, 0], intensity: 9, angle: 0.4, penumbra: 0.9 });
  L.spot(scene, { pos: [0.4, 0.3, -0.3], target: [0, 0.07, 0], intensity: 5, angle: 0.4, penumbra: 1, color: '#9fb2c8', shadow: false });
  camera.position.set(0.0, 0.36, 0.38); camera.lookAt(0.0, 0.06, 0.0);
  await L.render(w, { aperture: 0.01, focusDist: 0.45, maxblur: 0.008, falloff: 0.35, focus: [0.5, 0.48] });
  L.overlayText(w, 'نساعدهم يغرسون أفكارهم', 990, 1620, { size: 72 });
  L.overlayText(w, 'في مجتمعنا', 990, 1730, { size: 70, weight: 600, color: '#e8c3bf' });
};
FRAMES.S5C = async () => {
  const w = await L.makeWorld({ envIntensity: 0.2, fov: 30 });
  const { scene, camera } = w;
  L.desk(scene);
  const scr = L.mkCanvas(1080, 2226), x = scr.getContext('2d'); x.fillStyle = '#0b0e10'; x.fillRect(0, 0, 1080, 2226);
  await L.postUI(x, 0, 500, 1080, { name: 'حساب مجهول', handle: '@anon_0247', body: 'منشور مسيء…', tags: ['#النقاب'], counts: ['', '', '', ''], s: 1.6 });
  x.fillStyle = 'rgba(11,14,16,0.55)'; x.fillRect(0, 0, 1080, 2226);
  L.phone(scene, scr, { pos: [0, 0.0041, 0.02], rot: [-P / 2, 0, 0.05], screenGain: 0.6 });
  // red paper strip taped across the phone
  await L.paper(scene, { w: 0.1, h: 0.03, px: 1200, pos: [0, 0.0095, 0.03], rot: [-P / 2, 0, -0.18], tint: C.brick, torn: true, fold: false, seed: 190, draw: async (x, cw, ch) => {
    x.fillStyle = '#a63034'; x.fillRect(0, 0, cw, ch); L.grainOver(x, cw, ch, { amount: 0.05 });
    L.text(x, 'لا تتفاعل', cw / 2, ch * 0.7, { size: 250, align: 'center', color: C.ivory });
  } });
  // the bond restored, out of focus behind: the framed family photo in warm light
  const art = await familyArtwork();
  const fr = await L.model('standing_picture_frame_01', { pos: [0.02, 0, -0.32], rot: [0, -P / 2 + 0.1, 0], tweak: m => { if (m.material.name.includes('artwork')) { const t = L.canvasTex(art); t.flipY = false; m.material = new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25, roughness: 0.6 }); } else if (m.material.name.includes('glass')) { m.material = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.08, roughness: 0.05 }); m.castShadow = false; } } });
  scene.add(fr);
  L.spot(scene, { pos: [0.1, 0.7, 0.25], target: [0, 0, 0.02], intensity: 8, angle: 0.35, penumbra: 0.9 });
  L.spot(scene, { pos: [-0.3, 0.4, -0.1], target: [0.02, 0.1, -0.32], intensity: 6, angle: 0.35, penumbra: 1, color: '#ffb36b' });
  camera.position.set(0.0, 0.3, 0.3); camera.lookAt(0, 0.02, -0.05);
  await L.render(w, { aperture: 0.014, focusDist: 0.43, maxblur: 0.012, falloff: 0.25, focus: [0.5, 0.6] });
  L.overlayText(w, 'لا تتفاعل…', 990, 300, { size: 120 });
  L.overlayText(w, 'لا تساعدهم.', 990, 430, { size: 120, color: '#e8c3bf' });
};
// optional brand sign-off on the same board (theme ending)
FRAMES.END = async () => {
  const w = await boardWorld({ seed: 51, keyInt: 15, warm: { pos: [0.3, 0.4, 0.6], target: [0, 0, 0], i: 4 } });
  const { scene, camera } = w;
  await L.paper(scene, { w: 0.26, h: 0.12, px: 1400, pos: [0.0, 0.1, 0.004], rot: [0, 0, -0.02], tint: C.note, seed: 200, draw: async (x, cw, ch) => {
    L.text(x, 'مبادرة', cw / 2, 200, { size: 110, align: 'center', font: 'Plex', weight: 600, color: '#4a555e' });
    L.text(x, 'جندي على الحدود الرقمية', cw / 2, 420, { size: 150, align: 'center' });
  } });
  const qr = await L.img('/assets/qr-meyar.png');
  await L.paper(scene, { w: 0.12, h: 0.15, px: 900, pos: [0.04, -0.07, 0.006], rot: [0, 0, 0.05], tint: C.paper, seed: 201, draw: async (x, cw, ch) => {
    x.drawImage(qr, 120, 110, cw - 240, cw - 240);
    L.text(x, 'منصة معيار', cw / 2, ch - 90, { size: 110, align: 'center' });
  } });
  L.pin(scene, [0.0, 0.15, 0.006]); L.pin(scene, [0.04, 0.0, 0.008]);
  await familyCutout(scene, { pos: [-0.11, -0.08, 0.005], h: 0.18, rot: [0, 0, -0.05] });
  await clutter(scene, { seed: 51, n: 12, avoid: [[0, 0, 0.2, 0.2]] });
  camera.position.set(0.0, 0.0, 0.85); camera.lookAt(0, 0.01, 0);
  await L.render(w, { aperture: 0.005, focusDist: 0.85, maxblur: 0.006, falloff: 0.35, focus: [0.5, 0.5] });
};
