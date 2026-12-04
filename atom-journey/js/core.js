/* ===== الأدوات الأساسية + الحالة + التنقل + المؤثرات ===== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const L = window.LESSON;
const ERA_COLOR = { greek: '#e9b85a', lab: '#d9874a', modern: '#59e1ff' };
const stById = id => L.stations.find(s => s.id === id);

/* ---------- الحالة المحفوظة ---------- */
const KEY = 'atom-journey-3-1-v1';
const State = {
  d: { tasks: {}, done: {}, quiz: { best: null, mastered: false }, expanded: {}, last: null },
  load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) this.d = Object.assign(this.d, s); } catch (e) {} },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) {} },
  task(st, id) { return !!(this.d.tasks[st] && this.d.tasks[st][id]); },
  setTask(st, id) {
    this.d.tasks[st] = this.d.tasks[st] || {};
    if (this.d.tasks[st][id]) return;
    this.d.tasks[st][id] = true;
    const s = stById(st);
    const all = s.tasks.every(t => this.d.tasks[st][t.id]);
    if (all && !this.d.done[st]) { this.d.done[st] = true; toast(`✓ أكملت محطة «${s.title}»`, true); }
    this.save(); UI.refreshTasks(st); UI.progress();
  },
  reset() { localStorage.removeItem(KEY); location.reload(); }
};

/* ---------- رسائل ---------- */
let toastT;
function toast(msg, ok) {
  const t = $('#toast'); t.textContent = msg; t.className = 'show' + (ok ? ' ok' : '');
  clearTimeout(toastT); toastT = setTimeout(() => t.className = '', 2600);
}
function copyText(txt) {
  const done = () => toast('تم نسخ المعلومات ✓', true);
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
  function fallback() {
    const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('تعذّر النسخ — حدد النص يدويًا'); }
    ta.remove();
  }
}
function stationText(s) {
  let t = `${s.id}) ${s.title} (${s.eraLabel})\n`;
  if (s.table) t += s.table.map(r => `   • ${r[0]}: ${r[1]}`).join('\n') + '\n';
  t += s.facts.map((f, i) => `   ${i + 1}. ${f}`).join('\n');
  return t;
}
function atomEl(type, tag = 'span', label = true) {
  const a = document.createElement(tag); a.className = 'atom ' + type; if (label) a.textContent = type;
  if (tag === 'button') a.type = 'button'; return a;
}

/* ---------- الواجهة المشتركة ---------- */
const UI = {
  buildNotes() {
    L.stations.forEach(s => {
      const n = $(`[data-notes="${s.id}"]`);
      n.innerHTML = `
        <div class="n-head"><span class="st-badge">${s.id}</span><h3>لوح المذاكرة<small>${s.title} · ${s.eraLabel}</small></h3></div>
        <div class="n-body">
          ${s.table ? `<h5>خصائص العناصر وفق اعتقادهم</h5><table class="ftable">${s.table.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>` : ''}
          <h5>المعلومات العلمية</h5>
          <ol class="facts">${s.facts.map(f => `<li>${f}</li>`).join('')}</ol>
          <h5>مهام المحطة</h5>
          <ul class="tasks">${s.tasks.map(t => `<li data-t="${t.id}"><i></i>${t.label}</li>`).join('')}</ul>
        </div>
        <div class="n-foot">
          <button class="btn small" data-copy="${s.id}">نسخ المعلومات</button>
          ${s.id > 1 ? `<button class="btn small ghost" data-nav="${s.id - 1}">→ السابقة</button>` : ''}
          ${s.id < 7 ? `<button class="btn small" data-nav="${s.id + 1}">التالية ←</button>` : `<button class="btn small gold" data-go="review">المراجعة ←</button>`}
        </div>`;
      const h = $(`[data-head="${s.id}"]`);
      h.innerHTML = `<div class="kicker">المحطة ${s.id} من 7</div><h2>${s.title}</h2><span class="chip">${s.eraLabel}</span>`;
      this.refreshTasks(s.id);
    });
    document.addEventListener('click', e => {
      const c = e.target.closest('[data-copy]'); if (c) copyText(stationText(stById(+c.dataset.copy)));
      const nv = e.target.closest('[data-nav]'); if (nv) Nav.station(+nv.dataset.nav);
      const g = e.target.closest('[data-go]'); if (g) Nav.go(g.dataset.go);
    });
  },
  refreshTasks(st) {
    $$(`[data-notes="${st}"] .tasks li`).forEach(li => li.classList.toggle('ok', State.task(st, li.dataset.t)));
    Map3.refresh && Map3.refresh();
  },
  lit(st, idx) { const li = $$(`[data-notes="${st}"] .facts li`)[idx]; if (li) { li.classList.add('lit'); li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } },
  progress() {
    const doneN = L.stations.filter(s => State.d.done[s.id]).length + (State.d.quiz.best != null ? 1 : 0);
    let tasksN = 0, tasksT = 0;
    L.stations.forEach(s => { tasksT += s.tasks.length; tasksN += s.tasks.filter(t => State.task(s.id, t.id)).length; });
    const pct = Math.round(((tasksN / tasksT) * 7 + (State.d.quiz.best != null ? 1 : 0)) / 8 * 100);
    $('#progFill').style.width = pct + '%'; $('#progLabel').textContent = pct + '%';
    $('#progDots').innerHTML = L.stations.map(s => `<i class="${State.d.done[s.id] ? 'done' : ''} ${Nav.cur === 'scene-' + s.id ? 'cur' : ''}"></i>`).join('') + `<i class="${State.d.quiz.best != null ? 'done' : ''}"></i>`;
    { const fin = L.stations.every(s => State.d.done[s.id]); $('#mapFinale').classList.toggle('hidden', !fin); $('#mapHint').classList.toggle('hidden', fin); }
    return doneN;
  }
};

/* ---------- المؤثرات المحيطة (canvas) ---------- */
const FX = {
  era: 'map', parts: [],
  init() {
    this.c = $('#fx'); this.x = this.c.getContext('2d');
    const rs = () => { this.c.width = innerWidth; this.c.height = innerHeight; }; rs(); addEventListener('resize', rs);
    for (let i = 0; i < 90; i++) this.parts.push({ x: Math.random(), y: Math.random(), r: Math.random(), s: Math.random() });
    const loop = () => { this.draw(); requestAnimationFrame(loop); }; loop();
  },
  draw() {
    const { x, c } = this, W = c.width, H = c.height, t = performance.now() / 1000;
    x.clearRect(0, 0, W, H);
    for (const p of this.parts) {
      let px, py, rad, col;
      if (this.era === 'map' || this.era === 'review' || this.era === 'quiz') {
        px = p.x * W; py = p.y * H; rad = p.r * 1.6 + .3; col = `rgba(255,240,220,${.25 + .5 * Math.abs(Math.sin(t * p.s + p.r * 9))})`;
      } else if (this.era === 'greek') {
        p.y -= .0004 * (p.s + .3); p.x += Math.sin(t + p.r * 10) * .0003; if (p.y < 0) p.y = 1;
        px = p.x * W; py = p.y * H; rad = p.r * 2 + .5; col = `rgba(255,214,150,${.15 + p.s * .35})`;
      } else if (this.era === 'lab') {
        p.y -= .0006 * (p.s + .2); if (p.y < 0) p.y = 1;
        px = (p.x + Math.sin(t * .5 + p.r * 6) * .01) * W; py = p.y * H; rad = p.r * 1.5 + .4; col = `rgba(255,170,90,${.1 + p.s * .3})`;
      } else {
        p.x += .0005 * (p.s - .5); if (p.x < 0) p.x = 1; if (p.x > 1) p.x = 0;
        px = p.x * W; py = p.y * H; rad = p.r * 1.4 + .4; col = `rgba(120,230,255,${.15 + p.s * .4})`;
      }
      x.fillStyle = col; x.beginPath(); x.arc(px, py, rad, 0, 7); x.fill();
    }
  }
};

/* ---------- Parallax ---------- */
const Parallax = {
  mx: 0, my: 0,
  init() {
    addEventListener('pointermove', e => { this.mx = e.clientX / innerWidth - .5; this.my = e.clientY / innerHeight - .5; });
    const tick = () => {
      const sc = $('.scene.active');
      if (sc) $$('.layer[data-depth]', sc).forEach(l => {
        const d = +l.dataset.depth * 120;
        l.style.translate = `${(-this.mx * d).toFixed(1)}px ${(-this.my * d).toFixed(1)}px`;
      });
      requestAnimationFrame(tick);
    }; tick();
  }
};

/* ---------- التنقل والانتقالات السينمائية ---------- */
const Nav = {
  cur: 'scene-map', busy: false, hooks: {},
  go(name) {
    if (name === 'map') return this.toMap();
    this.show('scene-' + name);
  },
  station(id) {
    if (id < 1 || id > 7) return;
    const from = this.cur, fromEra = $('#' + from).dataset.era, toEra = stById(id).era;
    const warp = ['greek','lab','modern'].includes(fromEra) && fromEra !== toEra;
    if (from === 'scene-map') { Map3.dive(id, () => this.show('scene-' + id, warp ? toEra : null)); }
    else this.show('scene-' + id, warp ? toEra : null);
  },
  toMap() {
    if (this.cur === 'scene-map') { Map3.fit(); return; }
    const st = $('#' + this.cur).dataset.st;
    this.show('scene-map', null, () => st && Map3.surface(+st));
  },
  show(id, warpEra, after) {
    if (this.busy || id === this.cur) return;
    this.busy = true;
    const from = $('#' + this.cur), to = $('#' + id);
    const swap = () => {
      gsap.set(from, { autoAlpha: 0 }); from.classList.remove('active');
      to.classList.add('active');
      this.cur = id; document.body.dataset.era = to.dataset.era; FX.era = to.dataset.era;
      $$('.hbtn[data-go]').forEach(b => b.classList.toggle('on', 'scene-' + b.dataset.go === id));
      const layers = $$('.backdrop .layer', to), content = $$('.station-grid > *, .review-wrap, .quiz-wrap', to);
      gsap.fromTo(to, { autoAlpha: 0 }, { autoAlpha: 1, duration: .5 });
      if (layers.length) gsap.fromTo(layers, { scale: i => 1.25 + i * .05, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.3, ease: 'power3.out', stagger: .07 });
      if (content.length) gsap.fromTo(content, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out', stagger: .12, delay: .15, clearProps: 'transform' });
      if (to.dataset.st) { State.d.last = +to.dataset.st; State.save(); }
      (this.hooks[id] || []).forEach(f => f());
      UI.progress();
      setTimeout(() => { this.busy = false; after && after(); }, 350);
    };
    if (warpEra) this.warp(warpEra, swap);
    else gsap.to(from, { autoAlpha: 0, scale: 1.04, duration: .35, ease: 'power2.in', onComplete: () => { gsap.set(from, { scale: 1 }); swap(); } });
  },
  on(id, f) { (this.hooks[id] = this.hooks[id] || []).push(f); },
  warp(era, cb) {
    const tw = $('#timewarp'), y = $('#twYear'), lab = $('#twLabel');
    const to = era === 'lab' ? { a: -370, b: 1803, l: 'رحلة عبر الزمن: من اليونان القديمة إلى مختبر أوائل القرن التاسع عشر' }
      : era === 'modern' ? { a: 1803, b: 1900, l: 'بيانات تجريبية جديدة تظهر لاحقًا…' }
      : { a: 1803, b: -370, l: 'عودة إلى اليونان القديمة' };
    lab.textContent = to.l;
    const o = { v: to.a };
    const fmt = v => v < 0 ? `${Math.round(-v)} ق.م` : `${Math.round(v)}م`;
    const tl = gsap.timeline();
    tl.to(tw, { opacity: 1, duration: .4 })
      .fromTo('.tw-streaks', { rotate: 0, scale: 1 }, { rotate: 120, scale: 1.6, duration: 1.8, ease: 'power2.inOut' }, 0)
      .to(o, { v: to.b, duration: 1.5, ease: 'power3.inOut', onUpdate: () => y.textContent = era === 'modern' && o.v > 1890 ? 'لاحقًا' : fmt(o.v) }, .2)
      .add(cb, 1.6)
      .to(tw, { opacity: 0, duration: .6 }, 1.8);
  }
};

/* ---------- عارض الصور القابل للتكبير ---------- */
const Viewer = {
  s: 1, x: 0, y: 0,
  open(src, title, cap) {
    const v = $('#viewer'), img = $('#vImg');
    $('#vTitle').textContent = title; $('#vCap').textContent = cap; v.hidden = false;
    img.onload = () => this.fit(); img.src = src; if (img.complete) this.fit();
    gsap.fromTo(v, { opacity: 0 }, { opacity: 1, duration: .3 });
  },
  fit() {
    const st = $('#vStage').getBoundingClientRect(), img = $('#vImg');
    this.s = Math.min(st.width / img.naturalWidth, st.height / img.naturalHeight) * .95;
    this.x = (st.width - img.naturalWidth * this.s) / 2; this.y = (st.height - img.naturalHeight * this.s) / 2; this.apply();
  },
  apply() { $('#vImg').style.transform = `translate(${this.x}px,${this.y}px) scale(${this.s})`; },
  zoom(f, cx, cy) {
    const st = $('#vStage').getBoundingClientRect();
    cx = cx ?? st.width / 2; cy = cy ?? st.height / 2;
    const ns = Math.max(.1, Math.min(8, this.s * f)); const k = ns / this.s;
    this.x = cx - (cx - this.x) * k; this.y = cy - (cy - this.y) * k; this.s = ns; this.apply();
  },
  init() {
    const st = $('#vStage');
    st.addEventListener('wheel', e => { e.preventDefault(); const r = st.getBoundingClientRect(); this.zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    let drag = null;
    st.addEventListener('pointerdown', e => { drag = { x: e.clientX - this.x, y: e.clientY - this.y }; st.setPointerCapture(e.pointerId); });
    st.addEventListener('pointermove', e => { if (drag) { this.x = e.clientX - drag.x; this.y = e.clientY - drag.y; this.apply(); } });
    st.addEventListener('pointerup', () => drag = null);
    $('#vIn').onclick = () => this.zoom(1.3); $('#vOut').onclick = () => this.zoom(1 / 1.3);
    $('#vClose').onclick = () => this.close();
  },
  close() { $('#viewer').hidden = true; },
  get open_() { return !$('#viewer').hidden; }
};

/* ---------- سحب عام (لمس + فأرة) ---------- */
function dragToken(el, { ghost = true, onDrop, onClick }) {
  el.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY; let g = null, moved = false;
    const mv = ev => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) {
        moved = true;
        if (ghost) { g = el.cloneNode(true); g.classList.add('drag-ghost'); document.body.appendChild(g); el.style.opacity = .35; }
      }
      if (g) { g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px'; }
    };
    const up = ev => {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
      if (g) g.remove(); el.style.opacity = '';
      if (moved) { const tgt = document.elementFromPoint(ev.clientX, ev.clientY); onDrop && onDrop(tgt, ev); }
      else onClick && onClick(ev);
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
}
