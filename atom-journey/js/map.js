/* ===== الخريطة الذهنية: عقد، فروع، تحريك وتكبير، كاميرا ===== */
const Map3 = {
  cam: { x: 0, y: 0, s: .5 }, C: { x: 1800, y: 1350 }, nodes: {},
  img: { 2: 'assets/img/democritus.webp', 3: 'assets/img/aristotle.webp', 4: 'assets/img/dalton.webp' },
  pos(i) { const a = (-90 + 30 + i * 360 / 7) * Math.PI / 180; return { x: this.C.x + Math.cos(a) * 820, y: this.C.y + Math.sin(a) * 560, a }; },
  build() {
    const w = $('#mapWorld'), svg = $('#mapLinks');
    svg.setAttribute('viewBox', '0 0 3600 2700');
    L.stations.forEach((s, i) => {
      const p = this.pos(i), col = ERA_COLOR[s.era];
      const mx = (this.C.x + p.x) / 2 + Math.sin(p.a) * 120, my = (this.C.y + p.y) / 2 - Math.cos(p.a) * 120;
      const d = `M${this.C.x},${this.C.y} Q${mx},${my} ${p.x},${p.y}`;
      svg.insertAdjacentHTML('beforeend', `<path class="branch" d="${d}" stroke="${col}" color="${col}"/><path class="flow" d="${d}" stroke="#fff"/>`);
      let art;
      if (this.img[s.id]) art = `<img src="${this.img[s.id]}" class="${s.id === 4 ? 'portrait' : ''}" alt="" draggable="false">`;
      else art = this.glyph(s.id);
      const n = document.createElement('div');
      n.className = 'mnode'; n.style.cssText = `left:${p.x}px;top:${p.y}px;--nc:${col}`;
      n.innerHTML = `<span class="num">${s.id}</span><span class="check">✓</span>
        <button class="medal" aria-label="ادخل محطة ${s.title}">${art}<span class="shine"></span></button>
        <button class="exp-btn" aria-label="عرض معلومات ${s.title}" title="عرض المعلومات">+</button>
        <h3>${s.title}</h3><span class="era">${s.eraLabel}</span>`;
      w.appendChild(n);
      const fp = { x: p.x + Math.cos(p.a) * 400, y: p.y + Math.sin(p.a) * 330 };
      const f = document.createElement('div');
      f.className = 'mfacts'; f.style.cssText = `left:${fp.x}px;top:${fp.y}px;--nc:${col}`;
      f.innerHTML = `<h4>${s.title}<button class="btn small" data-copy="${s.id}">نسخ</button></h4>
        ${s.table ? `<div class="mini-table">${s.table.map(r => `<b>${r[0]}</b><span>${r[1]}</span>`).join('')}</div>` : ''}
        <ol>${s.facts.map(x => `<li>${x}</li>`).join('')}</ol>
        <button class="btn small go" data-nav="${s.id}">ادخل المحطة ←</button>`;
      w.appendChild(f);
      svg.insertAdjacentHTML('beforeend', `<path class="leaf" id="leaf${s.id}" d="M${p.x},${p.y} L${fp.x},${fp.y}" stroke="${col}" style="opacity:0"/>`);
      n.querySelector('.medal').addEventListener('click', e => { if (!this.moved) Nav.station(s.id); });
      n.querySelector('.exp-btn').addEventListener('click', () => { if (!this.moved) this.toggle(s.id); });
      this.nodes[s.id] = { n, f, p };
      gsap.set(f, { xPercent: -50, yPercent: -50, scale: .6, autoAlpha: 0 });
    });
    L.stations.forEach(s => State.d.expanded[s.id] && this.toggle(s.id, true, true));
    this.refresh(); this.input(); this.atom();
    this.fit(true);
    gsap.from('.mnode', { scale: 0, opacity: 0, duration: 1, stagger: .09, ease: 'back.out(1.6)', delay: .3 });
    gsap.from('#mapLinks path.branch', { strokeDasharray: 1400, strokeDashoffset: 1400, duration: 1.6, stagger: .09, ease: 'power2.out' });
  },
  glyph(id) {
    if (id === 1) return `<span style="position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;padding:30px;gap:8px">
      ${['#ff7a2e,#ffd27a', '#bfe9ff,#7fb6d8', '#2d8fd8,#0b3a6a', '#8a6a3a,#3a2410'].map(c => `<i style="border-radius:50%;background:radial-gradient(circle at 30% 30%,${c.split(',')[1]},${c.split(',')[0]});box-shadow:inset -4px -6px 10px rgba(0,0,0,.4)"></i>`).join('')}</span>`;
    if (id === 5) return `<span style="position:absolute;inset:0;display:flex;flex-wrap:wrap;gap:6px;align-content:center;justify-content:center;padding:26px">${'XXXYYXXYX'.split('').map(t => `<i class="atom ${t}" style="--s:${t == 'Y' ? 34 : 28}px"></i>`).join('')}</span>`;
    if (id === 6) return `<svg viewBox="0 0 240 200" style="position:absolute;inset:22px"><use href="#g-balance"/></svg>`;
    return `<span style="position:absolute;inset:0;display:grid;place-items:center"><i style="width:40px;height:40px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#fff,#ff8a5a 50%,#6a1a0a);box-shadow:0 0 30px #59e1ff"></i>
      <i style="position:absolute;inset:30px;border:2px solid #59e1ff;border-radius:50%;transform:rotateX(70deg)"></i><i style="position:absolute;inset:30px;border:2px solid #59e1ff;border-radius:50%;transform:rotateY(70deg)"></i></span>`;
  },
  toggle(id, force, instant) {
    const o = this.nodes[id], on = force ?? !o.n.classList.contains('expanded');
    o.n.classList.toggle('expanded', on); o.f.classList.toggle('show', on);
    gsap.to(o.f, { scale: on ? 1 : .6, autoAlpha: on ? 1 : 0, duration: instant ? 0 : .5, ease: on ? 'back.out(1.5)' : 'power2.in' });
    gsap.to('#leaf' + id, { opacity: on ? .7 : 0, duration: instant ? 0 : .4 });
    State.d.expanded[id] = on; State.save();
    const all = L.stations.every(s => State.d.expanded[s.id]);
    $('#expandAll').textContent = all ? 'طيّ الكل' : 'توسيع الكل'; $('#expandAll').classList.toggle('on', all);
  },
  toggleAll() {
    const all = L.stations.every(s => State.d.expanded[s.id]);
    L.stations.forEach(s => this.toggle(s.id, !all));
    setTimeout(() => this.fit(), 50);
  },
  refresh() { L.stations.forEach(s => this.nodes[s.id] && this.nodes[s.id].n.classList.toggle('done', !!State.d.done[s.id])); },
  apply() { $('#mapWorld').style.transform = `translate(${this.cam.x}px,${this.cam.y}px) scale(${this.cam.s})`; },
  view() { return $('#mapViewport').getBoundingClientRect(); },
  fit(instant) {
    const v = this.view(), exp = L.stations.some(s => State.d.expanded[s.id]);
    const bw = exp ? 3500 : 2300, bh = exp ? 2650 : 1750;
    const s = Math.min(v.width / bw, v.height / bh);
    this.to({ s, x: v.width / 2 - this.C.x * s, y: v.height / 2 - this.C.y * s }, instant ? 0 : .9);
  },
  to(t, dur = .6, ease = 'power3.inOut', cb) { gsap.to(this.cam, { ...t, duration: dur, ease, onUpdate: () => this.apply(), onComplete: cb }); },
  zoomAt(f, cx, cy) {
    const v = this.view(); cx = cx ?? v.width / 2; cy = cy ?? v.height / 2;
    const ns = Math.max(.15, Math.min(2.5, this.cam.s * f)), k = ns / this.cam.s;
    this.to({ s: ns, x: cx - (cx - this.cam.x) * k, y: cy - (cy - this.cam.y) * k }, .35, 'power2.out');
  },
  pan(dx, dy) { this.to({ x: this.cam.x + dx, y: this.cam.y + dy }, .3, 'power2.out'); },
  dive(id, cb) {
    const p = this.nodes[id].p, v = this.view(), s = 2.4;
    gsap.to('#vignette', { opacity: 1, duration: .5 });
    this.to({ s, x: v.width / 2 - p.x * s, y: v.height / 2 - p.y * s }, .9, 'power3.in', cb);
  },
  surface(id) {
    const p = this.nodes[id].p, v = this.view(), s = 2.4;
    this.cam = { s, x: v.width / 2 - p.x * s, y: v.height / 2 - p.y * s }; this.apply();
    this.fit();
  },
  input() {
    const vp = $('#mapViewport'); let drag = null; const pts = new Map(); let pinch = null;
    vp.addEventListener('wheel', e => { e.preventDefault(); const r = vp.getBoundingClientRect(); this.zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    vp.addEventListener('pointerdown', e => {
      if (e.target.closest('.mfacts ol, .mfacts .mini-table')) return; // يسمح بالتحديد المقصود
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.moved = false;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: this.cam.s }; drag = null; return; }
      drag = { x: e.clientX, y: e.clientY, cx: this.cam.x, cy: this.cam.y };
    });
    addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); const r = vp.getBoundingClientRect(); const f = (pinch.s * d / pinch.d) / this.cam.s; gsap.killTweensOf(this.cam); this.zoomAt(f, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); this.moved = true; return; }
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!this.moved && Math.hypot(dx, dy) < 5) return;
      this.moved = true; vp.classList.add('dragging'); gsap.killTweensOf(this.cam);
      this.cam.x = drag.cx + dx; this.cam.y = drag.cy + dy; this.apply();
    });
    const end = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; drag = null; vp.classList.remove('dragging'); setTimeout(() => this.moved = false, 0); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    $('#zoomIn').onclick = () => this.zoomAt(1.25); $('#zoomOut').onclick = () => this.zoomAt(.8);
    $('#zoomFit').onclick = () => this.fit(); $('#expandAll').onclick = () => this.toggleAll();
    addEventListener('resize', () => Nav.cur === 'scene-map' && this.fit(true));
  },
  atom() {
    const c = $('#coreAtom'), x = c.getContext('2d'), W = 520, R = 200;
    const nuc = []; for (let i = 0; i < 14; i++) { const a = Math.random() * 7, r = Math.random() * 26; nuc.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: Math.random(), t: i % 2 }); }
    nuc.sort((a, b) => a.z - b.z);
    const orbits = [{ rx: 0, ry: 0 }, { rx: 1.05, ry: .5 }, { rx: -1.05, ry: .5 }];
    const draw = () => {
      if (Nav.cur !== 'scene-map') return requestAnimationFrame(draw);
      const t = performance.now() / 1000; x.clearRect(0, 0, W, W); x.save(); x.translate(W / 2, W / 2);
      const g = x.createRadialGradient(0, 0, 0, 0, 0, 240); g.addColorStop(0, 'rgba(233,184,90,.28)'); g.addColorStop(1, 'rgba(233,184,90,0)'); x.fillStyle = g; x.fillRect(-260, -260, 520, 520);
      const proj = (o, a) => { const px = Math.cos(a) * R, py = Math.sin(a) * R * .28; const rot = o.rx + t * .08; return { x: px * Math.cos(rot) - py * Math.sin(rot), y: px * Math.sin(rot) + py * Math.cos(rot), z: Math.sin(a) }; };
      const back = [], front = [];
      orbits.forEach((o, k) => {
        x.beginPath(); for (let a = 0; a <= 6.3; a += .05) { const p = proj(o, a); a ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y); }
        x.strokeStyle = 'rgba(255,223,154,.45)'; x.lineWidth = 2; x.stroke();
        const e = proj(o, t * (1.4 + k * .3) + k * 2); (e.z < 0 ? back : front).push(e);
      });
      const ball = (p, r, c1, c2) => { const gg = x.createRadialGradient(p.x - r * .35, p.y - r * .35, r * .1, p.x, p.y, r); gg.addColorStop(0, '#fff'); gg.addColorStop(.35, c1); gg.addColorStop(1, c2); x.fillStyle = gg; x.beginPath(); x.arc(p.x, p.y, r, 0, 7); x.fill(); };
      back.forEach(e => { ball(e, 9, '#7fe8ff', '#0a4a6a'); });
      nuc.forEach(n => ball({ x: n.x + Math.sin(t + n.z * 9) * 1.5, y: n.y }, 15, n.t ? '#ff8a5a' : '#e9b85a', n.t ? '#5a1208' : '#5c3f06'));
      front.forEach(e => { x.shadowColor = '#59e1ff'; x.shadowBlur = 18; ball(e, 11, '#7fe8ff', '#0a4a6a'); x.shadowBlur = 0; });
      x.restore(); requestAnimationFrame(draw);
    }; draw();
  }
};
