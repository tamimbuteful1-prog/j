/* ===== المحطة 5 (التجارب الست) + المحطة 6 (حفظ الكتلة) ===== */

/* ---------- محرك الجزيئات (سحب، ربط، فصل) ---------- */
class MolLab {
  constructor(el, { valence, onChange }) {
    this.el = el; this.svg = el.querySelector('svg.bonds'); this.val = valence; this.onChange = onChange;
    this.atoms = []; this.bonds = []; this.uid = 0;
  }
  clear() { this.atoms.forEach(a => a.el.remove()); this.atoms = []; this.bonds = []; this.render(); }
  add(type, x, y) {
    const el = atomEl(type); el.tabIndex = 0; this.el.appendChild(el);
    const a = { id: ++this.uid, type, x, y, el }; this.atoms.push(a); this.place(a); this.drag(a); return a;
  }
  bond(a, b, silent) { this.bonds.push([a, b]); if (!silent) this.onChange && this.onChange('bond'); this.render(); }
  deg(a) { return this.bonds.filter(b => b[0] === a || b[1] === a).length; }
  comp(a) { const s = new Set([a]), q = [a]; while (q.length) { const c = q.pop(); this.bonds.forEach(([p, r]) => { const o = p === c ? r : r === c ? p : null; if (o && !s.has(o)) { s.add(o); q.push(o); } }); } return [...s]; }
  place(a) { a.el.style.left = a.x - 26 + 'px'; a.el.style.top = a.y - 26 + 'px'; }
  drag(a) {
    a.el.addEventListener('pointerdown', e => {
      e.preventDefault(); a.el.setPointerCapture(e.pointerId);
      const grp = this.comp(a), r = this.el.getBoundingClientRect(), st = grp.map(g => ({ g, x: g.x, y: g.y })), sx = e.clientX, sy = e.clientY;
      grp.forEach(g => g.el.classList.add('dragging'));
      const mv = ev => { st.forEach(s => { s.g.x = Math.max(26, Math.min(r.width - 26, s.x + ev.clientX - sx)); s.g.y = Math.max(26, Math.min(r.height - 26, s.y + ev.clientY - sy)); this.place(s.g); }); this.render(); };
      const up = () => {
        a.el.removeEventListener('pointermove', mv); a.el.removeEventListener('pointerup', up);
        grp.forEach(g => g.el.classList.remove('dragging'));
        let best = null, bd = 80;
        grp.forEach(g => { if (this.deg(g) >= this.val[g.type]) return; this.atoms.forEach(o => { if (grp.includes(o) || this.deg(o) >= this.val[o.type]) return; const d = Math.hypot(o.x - g.x, o.y - g.y); if (d < bd) { bd = d; best = [g, o]; } }); });
        if (best) {
          const [g, o] = best, ang = Math.atan2(g.y - o.y, g.x - o.x), tx = o.x + Math.cos(ang) * 62, ty = o.y + Math.sin(ang) * 62, dx = tx - g.x, dy = ty - g.y;
          grp.forEach(m => { m.x += dx; m.y += dy; this.place(m); });
          this.bond(g, o);
        } else this.render();
      };
      a.el.addEventListener('pointermove', mv); a.el.addEventListener('pointerup', up);
    });
  }
  mols() {
    const seen = new Set(), out = [];
    this.atoms.forEach(a => { if (seen.has(a)) return; const c = this.comp(a); c.forEach(x => seen.add(x)); const cnt = {}; c.forEach(x => cnt[x.type] = (cnt[x.type] || 0) + 1);
      const f = Object.keys(cnt).sort().map(k => k + (cnt[k] > 1 ? '₂₃₄₅₆'[cnt[k] - 2] || cnt[k] : '')).join(''); out.push({ atoms: c, cnt, f }); });
    return out;
  }
  render() {
    this.svg.innerHTML = this.bonds.map(([a, b]) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`).join('');
    $$('.cut, .mol-label', this.el).forEach(x => x.remove());
    this.bonds.forEach((bd, i) => { const c = document.createElement('button'); c.className = 'cut'; c.textContent = '✂'; c.title = 'افصل الرابطة'; c.style.left = (bd[0].x + bd[1].x) / 2 + 'px'; c.style.top = (bd[0].y + bd[1].y) / 2 + 'px';
      c.onclick = () => { this.bonds.splice(this.bonds.indexOf(bd), 1); const [p, q] = bd, ang = Math.atan2(q.y - p.y, q.x - p.x); this.comp(q).forEach(m => { m.x += Math.cos(ang) * 30; m.y += Math.sin(ang) * 30; this.place(m); }); this.onChange && this.onChange('break'); this.render(); };
      this.el.appendChild(c); });
    this.mols().forEach(m => { if (m.atoms.length < 2) return; const xs = m.atoms.map(a => a.x), ys = m.atoms.map(a => a.y); const l = document.createElement('div'); l.className = 'mol-label'; l.style.left = (Math.min(...xs) + Math.max(...xs)) / 2 + 'px'; l.style.top = Math.max(...ys) + 30 + 'px';
      const ks = Object.keys(m.cnt).sort(); l.textContent = m.f + (ks.length === 2 ? `  (${ks.map(k => m.cnt[k]).join(' : ')})` : ''); if (ks.length === 2) l.classList.add('good'); this.el.appendChild(l); });
    this.onRender && this.onRender();
  }
}

/* ---------- المحطة 5 ---------- */
const St5 = {
  cur: 1,
  names: ['تكوين المادة', 'عدم تجزئة الذرة', 'ذرات العنصر الواحد', 'اختلاف العناصر', 'تكوين المركبات', 'التفاعلات الكيميائية'],
  init() {
    const tabs = $('#expTabs');
    this.names.forEach((n, i) => { const b = document.createElement('button'); b.className = 'exp-tab'; b.role = 'tab'; b.innerHTML = `<b>التجربة ${i + 1}</b>${n}`; b.onclick = () => this.open(i + 1); tabs.appendChild(b); });
    this.e1(); this.e2(); this.e3(); this.e4(); this.e5(); this.e6();
    this.open(1); this.marks();
  },
  marks() { $$('#expTabs .exp-tab').forEach((b, i) => b.classList.toggle('ok', State.task(5, 'e' + (i + 1)))); },
  open(n) {
    this.cur = n;
    $$('#expTabs .exp-tab').forEach((b, i) => b.classList.toggle('on', i + 1 === n));
    $$('#scene-5 .exp').forEach(e => e.classList.toggle('on', +e.dataset.exp === n));
    gsap.fromTo(`#scene-5 .exp[data-exp="${n}"] .exp-body`, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .45 });
    this.fact();
    if (n === 1) this.drawZoom();
    if (n === 5 && !this.l5.atoms.length) this.reset5();
    if (n === 6 && !this.l6.atoms.length) this.reset6();
  },
  fact() {
    const n = this.cur, ok = State.task(5, 'e' + n), f = $('#expFact');
    f.classList.toggle('pending', !ok);
    f.innerHTML = `<span class="lbl">المعلومة ${n}</span><p>${ok ? L.stations[4].facts[n - 1] : 'أكمل التجربة لتظهر المعلومة هنا (وهي مكتوبة دائمًا في لوح المذاكرة).'}</p>`;
    if (ok) gsap.fromTo(f, { scale: .97 }, { scale: 1, duration: .4, ease: 'back.out' });
  },
  done(n) { if (!State.task(5, 'e' + n)) { State.setTask(5, 'e' + n); } UI.lit(5, n - 1); this.marks(); if (this.cur === n) this.fact(); },

  /* 1: التكبير حتى تظهر الذرات */
  e1() {
    $('#zoomRange').oninput = () => this.drawZoom();
    this.zx = $('#zoomCanvas').getContext('2d');
  },
  drawZoom() {
    const v = +$('#zoomRange').value, x = this.zx, W = 720, H = 380;
    const z = Math.pow(10, v / 100 * 8); $('#zoomLabel').textContent = '×' + (z < 1000 ? Math.round(z) : '10^' + (v / 100 * 8).toFixed(1));
    x.fillStyle = '#120c07'; x.fillRect(0, 0, W, H);
    const sp = 2 + Math.pow(v / 100, 3) * 110; // تباعد الذرات على الشاشة
    if (v < 85) {
      const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#e9c27a'); g.addColorStop(.5, '#b8874a'); g.addColorStop(1, '#6e4c1b');
      x.globalAlpha = 1 - Math.max(0, (v - 55) / 30); x.fillStyle = g;
      const s = 1 + v / 25; x.fillRect(W / 2 - 160 * s, H / 2 - 100 * s, 320 * s, 200 * s); x.globalAlpha = 1;
    }
    if (v > 45) {
      x.globalAlpha = Math.min(1, (v - 45) / 30);
      const r = sp * .46;
      for (let yy = -sp; yy < H + sp; yy += sp) for (let xx = -sp; xx < W + sp; xx += sp) {
        const ox = (Math.round(yy / sp) % 2) * sp / 2;
        const cx = xx + ox + (W / 2 % sp), cy = yy + (H / 2 % sp);
        if (r < 2) { x.fillStyle = '#c99a55'; x.fillRect(cx, cy, 1.5, 1.5); continue; }
        const g = x.createRadialGradient(cx - r * .35, cy - r * .35, r * .1, cx, cy, r); g.addColorStop(0, '#fff3d0'); g.addColorStop(.4, '#d4a21c'); g.addColorStop(1, '#3a2405');
        x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
      }
      x.globalAlpha = 1;
    }
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, H - 34, W, 34); x.fillStyle = '#ffe7bd'; x.font = '17px Plex'; x.textAlign = 'center';
    x.fillText(v < 40 ? 'قطعة مادة تبدو متصلة للعين المجردة' : v < 80 ? 'نقترب... يبدأ ظهور بنية دقيقة' : 'تظهر الذرات: أجزاء صغيرة جدًا تتكون منها المادة', W / 2, H - 11);
    if (v >= 95) this.done(1);
  },

  /* 2: محاولة تقسيم الذرة وإفنائها */
  e2() {
    let hits = 0, burned = false;
    const check = () => { if (hits >= 2 && burned) { this.done(2); $('#smashMsg').innerHTML = '<b>النتيجة وفق نظرية دالتون:</b> الذرات لا تتجزأ ولا تفنى. <small>(سترى في المحطة 7 ما اتضح لاحقًا)</small>'; } };
    const spark = () => { const st = $('#smashStage'); for (let i = 0; i < 14; i++) { const s = document.createElement('i'); s.className = 'spark'; s.style.left = '150px'; s.style.top = '90px'; st.appendChild(s); gsap.to(s, { x: (Math.random() - .5) * 220, y: (Math.random() - .3) * 160, opacity: 0, duration: .7 + Math.random() * .4, onComplete: () => s.remove() }); } };
    $('#smashBtn').onclick = () => {
      gsap.timeline().set('#hammer', { opacity: 1, rotate: 40 }).to('#hammer', { rotate: -30, duration: .22, ease: 'power3.in' }).add(spark)
        .fromTo('#dAtom', { scaleY: .9, scaleX: 1.08 }, { scaleY: 1, scaleX: 1, duration: .6, ease: 'elastic.out(1,.3)' }).to('#hammer', { rotate: 40, opacity: 0, duration: .4 }, '-=.4');
      hits++; $('#smashMsg').textContent = `ضربة ${hits}: الذرة لم تنقسم — كرة صلبة مصمتة وفق تصور دالتون.`; check();
    };
    $('#burnBtn').onclick = () => {
      gsap.timeline().to('#flameRing', { opacity: 1, scale: 1.2, duration: .5 }).to('#dAtom', { filter: 'brightness(1.8) sepia(.6)', duration: .5 }, 0).to('#flameRing', { opacity: 0, scale: 1, duration: .6 }).to('#dAtom', { filter: 'none', duration: .6 }, '-=.4');
      burned = true; $('#smashMsg').textContent = 'بعد التسخين: الذرة باقية كما هي — لم تفنَ.'; check();
    };
  },

  /* 3 و4: أداة القياس */
  measureUI(panel, a, b) {
    const same = a.dataset.t === b.dataset.t;
    const prof = { X: { s: 60, m: 55, p: 'نمط X' }, Y: { s: 82, m: 90, p: 'نمط Y' } };
    const pa = prof[a.dataset.t], pb = prof[b.dataset.t];
    const bar = (lbl, va, vb, c) => `<div class="meter"><span>${lbl}</span><div class="bars"><i style="width:${va}%;--c:${c}"></i><i style="width:${vb}%;--c:${c}"></i></div></div>`;
    panel.innerHTML = `<p><b>نتيجة القياس:</b> ذرة ${a.dataset.t} ↔ ذرة ${b.dataset.t}</p>
      ${bar('الحجم', pa.s, pb.s, '#59e1ff')}${bar('الكتلة', pa.m, pb.m, '#e9b85a')}
      <div class="meter"><span>الخواص الكيميائية</span><span>${pa.p} ↔ ${pb.p}</span></div>
      <div class="verdict ${same ? 'same' : 'diff'}">${same ? 'متطابقتان في الحجم والكتلة والخواص الكيميائية (وفق دالتون)' : 'مختلفتان: ذرات العنصر تختلف عن ذرات العناصر الأخرى'}</div>
      <p style="font-size:11.5px;color:var(--muted);margin-top:6px">الأشرطة تمثيل نسبي توضيحي وليست قيمًا حقيقية.</p>`;
    return same;
  },
  cmp(fieldSel, panelSel, groups, onPair) {
    const f = $(fieldSel), panel = $(panelSel); let first = null;
    groups.forEach(([t, n, title]) => {
      const g = document.createElement('div'); g.className = 'cmp-group';
      if (title) g.innerHTML = `<h6>${title}</h6>`;
      for (let i = 0; i < n; i++) { const a = atomEl(t, 'button'); a.dataset.t = t; a.setAttribute('aria-label', 'ذرة ' + t);
        a.onclick = () => { if (!first) { first = a; a.classList.add('measure'); panel.innerHTML = '<p>اختر ذرة ثانية للمقارنة…</p>'; return; } if (first === a) return;
          first.classList.remove('measure'); onPair(this.measureUI(panel, first, a)); gsap.from(panel, { opacity: 0, x: -10, duration: .3 }); first = null; };
        g.appendChild(a); }
      f.appendChild(g);
    });
  },
  e3() { let n = 0; this.cmp('#cmpField3', '#cmpPanel3', [['X', 9, 'العنصر X']], same => { if (same && ++n >= 2) this.done(3); }); },
  e4() { let d = 0; this.cmp('#cmpField4', '#cmpPanel4', [['X', 5, 'العنصر X'], ['Y', 4, 'العنصر Y']], same => { if (!same && ++d >= 1) this.done(4); }); },

  /* 5: تكوين المركبات */
  e5() { this.l5 = new MolLab($('#lab5'), { valence: { A: 2, B: 1 }, onChange: () => this.check5() }); },
  reset5() {
    const l = this.l5, r = $('#lab5').getBoundingClientRect(), W = r.width || 600;
    l.clear(); [[.15, .3], [.15, .6], [.15, .85]].forEach(p => l.add('A', W * p[0] + 30, 290 * p[1]));
    [[.55, .2], [.7, .35], [.85, .2], [.6, .7], [.8, .75]].forEach(p => l.add('B', W * p[0], 290 * p[1]));
    $('#goals5').innerHTML = `<span class="goal" data-g="AB">كوّن جزيء AB (نسبة 1 : 1)</span><span class="goal" data-g="AB₂">كوّن جزيء AB₂ (نسبة 1 : 2)</span><button class="btn small ghost" onclick="St5.reset5()">إعادة</button>`;
    this.check5();
  },
  check5() {
    const fs = this.l5.mols().map(m => m.f); let all = true;
    $$('#goals5 .goal').forEach(g => { const ok = fs.includes(g.dataset.g); g.classList.toggle('ok', ok); all = all && ok; });
    if (all) this.done(5);
  },

  /* 6: التفاعل الكيميائي (فصل، اتحاد، إعادة ترتيب) */
  e6() {
    this.l6 = new MolLab($('#lab6'), { valence: { A: 1, B: 1 }, onChange: k => { if (k === 'break') this.ev.sep = true; if (k === 'bond') this.ev.join = true; this.check6(); } });
  },
  reset6() {
    const l = this.l6, W = $('#lab6').getBoundingClientRect().width || 600;
    l.clear(); this.ev = { sep: false, join: false };
    const a1 = l.add('A', W * .3, 90), b1 = l.add('B', W * .3 + 62, 90), a2 = l.add('A', W * .3, 210), b2 = l.add('B', W * .3 + 62, 210);
    l.bond(a1, b1, true); l.bond(a2, b2, true);
    $('#goals6').innerHTML = `<span class="goal" data-g="sep">افصل الذرات (✂)</span><span class="goal" data-g="join">اجعل الذرات تتحد</span><span class="goal" data-g="re">أعد الترتيب: 2AB ← A₂ + B₂</span><button class="btn small ghost" onclick="St5.reset6()">إعادة</button>`;
    this.check6();
  },
  check6() {
    if (!this.ev) return;
    const fs = this.l6.mols().map(m => m.f), re = fs.filter(f => f === 'A₂').length === 1 && fs.filter(f => f === 'B₂').length === 1;
    const st = { sep: this.ev.sep, join: this.ev.join, re };
    $$('#goals6 .goal').forEach(g => g.classList.toggle('ok', !!st[g.dataset.g]));
    const cnt = { A: 0, B: 0 }; this.l6.atoms.forEach(a => cnt[a.type]++);
    $('#count6').innerHTML = `<span class="ok">ذرات A: قبل 2 · الآن ${cnt.A}</span><span class="ok">ذرات B: قبل 2 · الآن ${cnt.B}</span><span>الجزيئات الآن: ${fs.join(' + ')}</span>`;
    if (st.sep && st.join && re) { this.done(6); toast('أعدت ترتيب الذرات: عددها لم يتغير ✓', true); }
  }
};

/* ---------- المحطة 6: حفظ الكتلة ---------- */
const St6 = {
  init() {
    $$('#massTabs button').forEach(b => b.onclick = () => { $$('#massTabs button').forEach(x => x.classList.toggle('on', x === b)); $$('#scene-6 .mass-pane').forEach(p => p.hidden = p.dataset.pane !== b.dataset.mt); });
    $$('.weights [data-w]').forEach(b => b.onclick = () => { const w = +b.dataset.w; this.w = w === 0 ? 0 : Math.max(0, Math.min(30, this.w + w)); this.update(); });
    $('#reactBtn').onclick = () => this.react(); $('#massReset').onclick = () => this.reset();
    const pan = $('#panLeft'); pan.addEventListener('click', () => {});
    this.reset(); this.chInit();
  },
  reset() {
    this.L = { A: 0, B: 0 }; this.w = 0; this.reacted = false; this.before = null;
    ['A', 'B'].forEach(t => { const tr = $('#tray' + t); tr.innerHTML = ''; for (let i = 0; i < (t === 'A' ? 6 : 10); i++) { const a = atomEl(t, 'button'); a.setAttribute('aria-label', 'انقل ذرة ' + t + ' إلى الكفة');
      dragToken(a, { onClick: () => this.load(a, t), onDrop: tg => tg && tg.closest('#panLeft, .balance-wrap') && this.load(a, t) }); tr.appendChild(a); } });
    $('#lgBefore').textContent = '—'; $('#lgAfter').textContent = '—';
    $('#massMsg').className = 'mass-msg'; $('#massMsg').textContent = 'الخطوة 1: اضغط على الذرات (أو اسحبها) لنقلها إلى كفة التفاعل: 4 ذرات A و8 ذرات B.';
    this.update();
  },
  load(el, t) {
    if (this.reacted) return toast('أعد المختبر لتجربة جديدة');
    if ((t === 'A' && this.L.A >= 4) || (t === 'B' && this.L.B >= 8)) return toast(`المثال يحتاج ${t === 'A' ? '4 ذرات A' : '8 ذرات B'} فقط`);
    el.remove(); this.L[t]++; this.update();
    if (this.L.A === 4 && this.L.B === 8) { State.setTask(6, 'load'); UI.lit(6, 1); $('#massMsg').textContent = 'الخطوة 2: أضف أثقالًا قياسية إلى الكفة الأخرى حتى يتزن الميزان.'; }
  },
  mass() { return this.L.A + this.L.B; },
  update() {
    const m = this.mass(), diff = Math.max(-8, Math.min(8, m - this.w)), ang = diff * 2.2;
    gsap.to('#beam', { rotation: -ang, svgOrigin: '300 88', duration: .8, ease: 'elastic.out(1,.5)' });
    const rad = ang * Math.PI / 180, yl = 88 + Math.sin(rad) * 210, yr = 88 - Math.sin(rad) * 210, xl = 300 - Math.cos(rad) * 210, xr = 300 + Math.cos(rad) * 210;
    gsap.to('#panL', { x: xl, y: yl, duration: .8, ease: 'elastic.out(1,.5)' }); gsap.to('#panR', { x: xr, y: yr, duration: .8, ease: 'elastic.out(1,.5)' });
    gsap.to('#panLeft', { left: (xl - 78) / 6 + '%', top: (yl + 108) / 3.8 + '%', duration: .8, ease: 'elastic.out(1,.5)' });
    gsap.to('#panRight', { left: (xr - 78) / 6 + '%', top: (yr + 108) / 3.8 + '%', duration: .8, ease: 'elastic.out(1,.5)' });
    const pl = $('#panLeft');
    if (!this.reacted) { pl.innerHTML = ''; for (let i = 0; i < this.L.A; i++) pl.appendChild(atomEl('A')); for (let i = 0; i < this.L.B; i++) pl.appendChild(atomEl('B')); }
    const pr = $('#panRight'); pr.innerHTML = ''; let w = this.w; while (w >= 4) { pr.insertAdjacentHTML('beforeend', '<i class="wt w4">4</i>'); w -= 4; } while (w-- > 0) pr.insertAdjacentHTML('beforeend', '<i class="wt">1</i>');
    $('#readL').textContent = m; $('#readR').textContent = this.w;
    const balanced = m === 12 && this.w === 12 && this.L.A === 4;
    $('#reactBtn').disabled = !(balanced && !this.reacted);
    if (balanced && !this.reacted && !this.before) { this.before = 12; $('#lgBefore').textContent = '4 + 8 = 12'; State.setTask(6, 'weigh'); UI.lit(6, 3); $('#massMsg').textContent = 'الميزان متزن: كتلة المتفاعلات 12. الخطوة 3: اضغط «أجرِ التفاعل».'; }
  },
  react() {
    this.reacted = true; $('#reactBtn').disabled = true;
    const pl = $('#panLeft'), as = $$('.atom', pl);
    gsap.to(as, { scale: 1.5, rotation: 180, duration: .5, stagger: .03, onComplete: () => {
      pl.innerHTML = ''; for (let i = 0; i < 4; i++) { const m = document.createElement('span'); m.className = 'mol'; m.append(atomEl('B'), atomEl('A'), atomEl('B')); pl.appendChild(m); }
      gsap.from($$('.mol', pl), { scale: 0, duration: .6, stagger: .1, ease: 'back.out(2)' });
      $('#lgAfter').textContent = '4 × AB₂ = 12';
      gsap.fromTo('#ledger', { scale: .9 }, { scale: 1, duration: .6, ease: 'elastic.out(1,.4)' });
      const msg = $('#massMsg'); msg.className = 'mass-msg win';
      msg.innerHTML = '<b>بقي الميزان متزنًا!</b> تكوّنت 4 جزيئات AB₂، كتلة النواتج = 12 = كتلة المتفاعلات.<br>السبب: الذرات لا تتحطم ولا تُستحدث، وإنما تنفصل أو تتحد أو يعاد ترتيبها.';
      State.setTask(6, 'react'); [0, 2, 3, 4].forEach(f => UI.lit(6, f));
    } });
    gsap.fromTo('#beam', { rotation: 0 }, { rotation: 0, duration: 1 });
  },

  /* تحدي 6A + 15B */
  chInit() {
    $('#chAddRound').onclick = () => { this.ch.forEach((m, i) => { if (this.store > 0) this.chAdd(i); }); };
    $('#chReset').onclick = () => this.chReset();
    $('#chCheck').onclick = () => this.chCheck();
    this.chReset();
  },
  chReset() { this.ch = [0, 0, 0, 0, 0, 0]; this.store = 15; $('#chResult').innerHTML = ''; this.chRender(); },
  chAdd(i) { if (this.store <= 0) return toast('نفد مخزن ذرات B'); this.store--; this.ch[i]++; this.chRender(); },
  chRender() {
    const st = $('#chStore'); st.innerHTML = ''; for (let i = 0; i < this.store; i++) { const a = atomEl('B', 'button', false); dragToken(a, { onDrop: tg => { const m = tg && tg.closest('.ch-mol'); if (m) this.chAdd(+m.dataset.i); }, onClick: () => toast('اضغط على الجزيء نفسه لإضافة ذرة B إليه') }); st.appendChild(a); }
    $('#chStoreN').textContent = this.store;
    const box = $('#chMols'); box.innerHTML = '';
    this.ch.forEach((n, i) => {
      const m = document.createElement('div'); m.className = 'ch-mol'; m.dataset.i = i; m.tabIndex = 0; m.setAttribute('role', 'button'); m.setAttribute('aria-label', `الجزيء ${i + 1}: أضف ذرة B`);
      m.appendChild(atomEl('A'));
      for (let k = 0; k < n; k++) { const b = atomEl('B', 'button', false); b.title = 'إرجاع إلى المخزن'; b.onclick = e => { e.stopPropagation(); this.ch[i]--; this.store++; this.chRender(); }; m.appendChild(b); }
      m.insertAdjacentHTML('beforeend', `<span class="fm">${n ? 'AB' + (n > 1 ? '₂₃₄₅₆₇₈₉'[n - 2] || n : '') : 'A'}</span>`);
      m.onclick = () => this.chAdd(i); m.onkeydown = e => { if (e.key === 'Enter') this.chAdd(i); };
      box.appendChild(m);
    });
  },
  chCheck() {
    const same = this.ch.every(n => n === this.ch[0]), k = this.ch[0], used = 6 * k, left = this.store, res = $('#chResult');
    if (!same || !k) { res.innerHTML = `<div class="box">✗ الجزيئات غير متطابقة${!k ? ' (أضف ذرات B)' : ''}. يجب أن تحتوي كل الجزيئات الستة على العدد نفسه من ذرات B.</div>`; return; }
    if (left >= 6) { res.innerHTML = `<div class="box">ما زال في المخزن ${left} ذرات B — تكفي لإضافة ذرة أخرى لكل جزيء. هل يمكنك المتابعة؟</div>`; return; }
    const pB = $('#pB').value, pL = $('#pLeft').value;
    const pred = pB === '' && pL === '' ? '' : `<br>توقعك: ${pB || '؟'} ذرة B لكل جزيء و${pL || '؟'} متبقية ← ${+pB === k && +pL === left ? '<b style="color:var(--ok)">توقع صحيح ✓</b>' : '<b style="color:var(--bad)">قارن توقعك بالنتيجة</b>'}`;
    res.innerHTML = `<div class="box win">✓ كوّنت 6 جزيئات متطابقة: <b>AB₂</b> — كل جزيء فيه ذرة A وذرتان B.<br>
      الذرات المستخدمة: <b>6 ذرات A + ${used} ذرة B = ${6 + used}</b> · المتبقية: <b>${left} ذرات B</b> لم تتفاعل.<br>
      الكتلة (كتلة الذرة = 1): قبل التفاعل 6 + 15 = <b>21</b> · بعده: نواتج ${6 + used} + متبقٍ ${left} = <b>21</b> ✓ الكتلة محفوظة.${pred}</div>`;
    gsap.from('#chResult .box', { y: 10, opacity: 0, duration: .4 });
    $$('.ch-mol').forEach(m => m.classList.add('ok'));
    State.setTask(6, 'challenge'); UI.lit(6, 5);
  }
};
