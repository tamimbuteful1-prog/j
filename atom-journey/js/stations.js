/* ===== المحطات 1، 2، 3، 4، 7 ===== */

/* ---------- المحطة 1: العناصر الأربعة ---------- */
const St1 = {
  info: {
    fire: { n: 'النار', q: ['hot', 'dry'], f: 0 }, air: { n: 'الهواء', q: ['hot', 'wet'], f: 1 },
    water: { n: 'الماء', q: ['cold', 'wet'], f: 2 }, earth: { n: 'التراب', q: ['cold', 'dry'], f: 3 }
  },
  qn: { hot: ['ساخن', '🔥'], cold: ['بارد', '❄'], wet: ['رطب', '💧'], dry: ['جاف', '☀'] },
  test: null,
  init() {
    $$('#elArena .element').forEach(b => b.addEventListener('click', () => this.pick(b.dataset.el)));
    $('#elTestBtn').onclick = () => this.startTest();
    this.anim();
  },
  pick(el) {
    const i = this.info[el];
    if (this.test) return this.answer(el);
    $$('#elArena .element').forEach(b => b.classList.toggle('sel', b.dataset.el === el));
    $$('#elArena .qual, #elArena .edge').forEach(q => q.classList.toggle('on', i.q.includes(q.dataset.q)));
    $(`#elArena [data-el="${el}"]`).classList.add('seen');
    const c = $('#elCard'); c.hidden = false;
    c.innerHTML = `<div class="elname">${i.n}</div><div><div class="props">${i.q.map(q => `<span class="prop ${q}">${this.qn[q][1]} ${this.qn[q][0]}${el === 'fire' || el === 'water' ? '' : ''}</span>`).join('')}</div>
      <p>وفق اعتقاد الفلاسفة الإغريق القديم: ${L.stations[0].table[i.f][0]} ${L.stations[0].table[i.f][1]}.</p></div>`;
    gsap.fromTo(c, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .4 });
    State.setTask(1, el);
    const facts = [2]; facts.forEach(f => UI.lit(1, f));
  },
  startTest() {
    const keys = Object.keys(this.info).sort(() => Math.random() - .5);
    this.test = { keys, i: 0, ok: 0 }; this.ask();
  },
  ask() {
    const t = this.test, k = t.keys[t.i], q = this.info[k].q;
    $('#elCenter').classList.add('quiz');
    $('#elCenter').innerHTML = `<b>أي عنصر ${this.qn[q[0]][0]} و${this.qn[q[1]][0]}؟</b><small>سؤال ${t.i + 1} من 4 — اضغط على العنصر</small>`;
    $$('#elArena .qual, #elArena .edge').forEach(x => x.classList.remove('on'));
  },
  answer(el) {
    const t = this.test, k = t.keys[t.i], b = $(`#elArena [data-el="${el}"]`);
    if (el === k) { t.ok++; gsap.fromTo(b, { scale: 1.25 }, { scale: 1, duration: .5, ease: 'back.out' }); toast('إجابة صحيحة ✓', true); }
    else { gsap.fromTo(b, { x: -8 }, { x: 0, duration: .4, ease: 'elastic.out(1,.3)' }); toast(`خطأ — الإجابة: ${this.info[k].n}`); }
    t.i++;
    if (t.i < 4) return this.ask();
    const pass = t.ok === 4; this.test = null;
    $('#elCenter').classList.remove('quiz');
    $('#elCenter').innerHTML = `<b>${t.ok}/4</b><small>${pass ? 'ممتاز! أتقنت الخصائص' : 'أعد المحاولة للوصول إلى 4/4'}</small>`;
    if (pass) State.setTask(1, 'selftest');
  },
  anim() {
    const cs = {}; $$('#elArena .element').forEach(b => cs[b.dataset.el] = b.querySelector('canvas').getContext('2d'));
    const P = { fire: [], air: [] }; for (let i = 0; i < 60; i++) { P.fire.push({ a: Math.random() * 7, r: Math.random(), l: Math.random() }); P.air.push({ a: Math.random() * 7, r: .3 + Math.random() * .6, s: Math.random() }); }
    const rocks = []; for (let i = 0; i < 26; i++) rocks.push({ a: Math.random() * 7, r: Math.random() * 70, s: 4 + Math.random() * 12, d: Math.random() });
    const sph = (x, c1, c2, c3) => { const g = x.createRadialGradient(80, 75, 8, 110, 110, 92); g.addColorStop(0, c1); g.addColorStop(.5, c2); g.addColorStop(1, c3); x.fillStyle = g; x.beginPath(); x.arc(110, 110, 88, 0, 7); x.fill(); };
    const loop = () => {
      if (Nav.cur === 'scene-1') {
        const t = performance.now() / 1000;
        let x = cs.fire; x.clearRect(0, 0, 220, 220);
        let g = x.createRadialGradient(110, 130, 10, 110, 120, 100); g.addColorStop(0, '#fff3b0'); g.addColorStop(.3, '#ff9a2e'); g.addColorStop(.7, '#c2310a'); g.addColorStop(1, 'rgba(80,10,0,0)');
        x.fillStyle = g; x.beginPath(); x.arc(110, 115, 95, 0, 7); x.fill();
        x.globalCompositeOperation = 'lighter';
        P.fire.forEach(p => { p.l -= .012; if (p.l < 0) { p.l = 1; p.a = Math.random() * 7; p.r = Math.random(); } const px = 110 + Math.cos(p.a) * p.r * 50 + Math.sin(t * 3 + p.a) * 6, py = 175 - (1 - p.l) * 150; const rr = 22 * p.l; const gg = x.createRadialGradient(px, py, 0, px, py, rr); gg.addColorStop(0, `rgba(255,220,120,${p.l * .6})`); gg.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = gg; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); });
        x.globalCompositeOperation = 'source-over';
        x = cs.water; x.clearRect(0, 0, 220, 220); sph(x, '#c9f1ff', '#2d8fd8', '#06264a');
        x.save(); x.beginPath(); x.arc(110, 110, 88, 0, 7); x.clip();
        for (let k = 0; k < 4; k++) { x.beginPath(); for (let i = 0; i <= 220; i += 6) x.lineTo(i, 90 + k * 26 + Math.sin(i / 22 + t * 2 + k) * 6); x.strokeStyle = `rgba(255,255,255,${.25 - k * .04})`; x.lineWidth = 3; x.stroke(); }
        x.restore();
        x = cs.air; x.clearRect(0, 0, 220, 220); g = x.createRadialGradient(90, 80, 5, 110, 110, 95); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.6, 'rgba(170,210,240,.35)'); g.addColorStop(1, 'rgba(120,170,210,0)'); x.fillStyle = g; x.beginPath(); x.arc(110, 110, 95, 0, 7); x.fill();
        P.air.forEach(p => { const a = p.a + t * (0.6 + p.s); x.beginPath(); x.arc(110, 110, p.r * 80, a, a + .9); x.strokeStyle = `rgba(255,255,255,${.25 + p.s * .4})`; x.lineWidth = 2; x.stroke(); });
        x = cs.earth; x.clearRect(0, 0, 220, 220); sph(x, '#d9b27a', '#7a5428', '#2a1608');
        x.save(); x.beginPath(); x.arc(110, 110, 88, 0, 7); x.clip();
        rocks.forEach(r => { const px = 110 + Math.cos(r.a + t * .1) * r.r, py = 110 + Math.sin(r.a) * r.r * .9; x.fillStyle = `rgba(${40 + r.d * 60},${25 + r.d * 30},10,.5)`; x.beginPath(); x.arc(px, py, r.s, 0, 7); x.fill(); });
        x.fillStyle = 'rgba(90,120,40,.45)'; x.beginPath(); x.ellipse(80, 70, 30, 14, -.4, 0, 7); x.fill();
        x.restore();
      }
      requestAnimationFrame(loop);
    }; loop();
  }
};

/* ---------- المحطة 2: ديموقريطوس ---------- */
const St2 = {
  n: 0, MAX: 8,
  init() {
    const go = () => this.split();
    $('#splitBtn').onclick = go; $('#splitStage').addEventListener('click', go);
    $('#splitStage').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    $('#splitReset').onclick = () => this.reset();
    this.question(); this.void();
    if (State.task(2, 'split')) { $('#voidBox').classList.remove('locked'); }
  },
  reset() { this.n = 0; const c = $('#chunk'); c.className = 'chunk'; gsap.set(c, { clearProps: 'all' }); this.meter(); $('#splitMsg').textContent = 'اضغط مرارًا لتقسيم المادة إلى نصفين... هل يمكن الاستمرار إلى ما لا نهاية؟'; },
  meter() { $('#splitCount').textContent = this.n; $('#splitFrac').textContent = this.n ? `1/${2 ** this.n}` : '1'; },
  split() {
    if (this.busy) return;
    const c = $('#chunk'), bl = $('#blade');
    if (this.n >= this.MAX) {
      this.busy = true;
      gsap.timeline({ onComplete: () => this.busy = false }).fromTo(bl, { opacity: 1, y: -60 }, { y: -10, duration: .15 }).to(bl, { y: -70, opacity: 0, duration: .3, ease: 'back.out' }).fromTo(c, { x: -6 }, { x: 0, duration: .5, ease: 'elastic.out(1,.2)' }, .15);
      $('#splitMsg').innerHTML = 'لا يمكن تقسيمه أكثر! <span class="greek">ἄτομος — Atomos</span> = «لا تتجزأ»';
      return;
    }
    this.busy = true; this.n++;
    const r = c.getBoundingClientRect(), st = $('#splitStage').getBoundingClientRect();
    const mk = side => { const h = c.cloneNode(); h.className = c.className + ' half'; h.style.cssText = `position:absolute;left:${r.left - st.left}px;top:${r.top - st.top}px;width:${r.width}px;height:${r.height}px;margin:0;clip-path:inset(0 ${side ? 0 : 50}% 0 ${side ? 50 : 0}%)`; $('#splitStage').appendChild(h); return h; };
    const tl = gsap.timeline({ onComplete: () => { this.busy = false; } });
    tl.fromTo(bl, { opacity: 1, y: -80 }, { y: 0, duration: .18, ease: 'power2.in' })
      .add(() => { const a = mk(0), b = mk(1); c.style.visibility = 'hidden';
        gsap.to(a, { x: -60, rotate: -8, opacity: .25, duration: .6, ease: 'power2.out', onComplete: () => a.remove() });
        gsap.to(b, { x: 40, duration: .4, ease: 'power2.out', onComplete: () => { b.remove(); c.style.visibility = ''; this.after(); } }); })
      .to(bl, { opacity: 0, duration: .2 });
    this.meter();
  },
  after() {
    const c = $('#chunk');
    if (this.n >= 5) c.classList.add('grainy');
    const s = 1 - this.n * .07;
    gsap.fromTo(c, { scale: .55 }, { scale: s, duration: .5, ease: 'back.out(1.6)' });
    const msgs = ['قطعة أصغر... لكنها ما زالت المادة نفسها.', 'نكبّر المشهد لنتابع التقسيم.', 'ما زالت قابلة للتقسيم...', 'تصغر أكثر فأكثر...', 'بدأت تظهر حبيبات دقيقة...', 'اقتربنا من الحد...', 'هل لهذا التقسيم نهاية؟'];
    $('#splitMsg').textContent = msgs[this.n - 1] || '';
    if (this.n >= this.MAX) {
      c.classList.remove('grainy'); c.classList.add('atomos');
      gsap.fromTo(c, { scale: 0 }, { scale: 1, duration: .9, ease: 'elastic.out(1,.5)' });
      $('#splitMsg').innerHTML = 'وصلت إلى جسيم <b>لا يتجزأ</b> وفق تصور ديموقريطوس: <span class="greek">Atomos</span> — ومنها كلمة Atom.';
      State.setTask(2, 'split'); UI.lit(2, 0); UI.lit(2, 5);
      $('#voidBox').classList.remove('locked'); setTimeout(() => { State.setTask(2, 'void'); UI.lit(2, 1); UI.lit(2, 3); }, 2500);
    }
  },
  question() {
    const opts = [['لأن أرسطو أثبت خطأ أفكاره بالتجارب', 0], ['لأنه لم تتوفر لديه التجارب الضابطة لإثبات أفكاره، ولم يستطع تفسير ما يربط الذرات معًا', 1], ['لأنه اعتقد أن المادة تنقسم إلى ما لا نهاية', 0]];
    const box = $('#demoQ .qopts');
    opts.forEach(([t, ok]) => { const b = document.createElement('button'); b.className = 'qopt'; b.textContent = t;
      b.onclick = () => {
        $$('.qopt', box).forEach(x => x.disabled = true);
        b.classList.add(ok ? 'right' : 'wrong');
        if (!ok) $$('.qopt', box).forEach((x, i) => opts[i][1] && x.classList.add('right'));
        const e = $('#demoQ .qexp'); e.hidden = false;
        e.innerHTML = `<b>${ok ? 'أحسنت ✓' : 'ليست الإجابة الصحيحة.'}</b> التفسير: لم تتوفر لديه التجارب الضابطة لإثبات أفكاره، ولم يستطع تفسير ما يربط الذرات معًا.`;
        if (!ok) { const r = document.createElement('button'); r.className = 'btn small'; r.textContent = 'حاول مجددًا'; r.style.marginTop = '6px'; r.onclick = () => { $$('.qopt', box).forEach(x => { x.disabled = false; x.className = 'qopt'; }); e.hidden = true; }; e.appendChild(r); }
        else { State.setTask(2, 'question'); UI.lit(2, 6); }
      }; box.appendChild(b); });
  },
  void() {
    const c = $('#voidCanvas'), x = c.getContext('2d'), W = 640, H = 260;
    const kinds = [{ r: 10, sh: 'circle', c: ['#cfe3ff', '#3a6fd8'] }, { r: 16, sh: 'tri', c: ['#ffd9a8', '#c2661a'] }, { r: 13, sh: 'square', c: ['#d8ffc8', '#3aa24a'] }, { r: 7, sh: 'circle', c: ['#ffd0ea', '#c23a8a'] }];
    const ps = []; for (let i = 0; i < 34; i++) { const k = kinds[i % 4]; ps.push({ k, x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * 1.4, vy: (Math.random() - .5) * 1.4, a: Math.random() * 7, va: (Math.random() - .5) * .05 }); }
    const loop = () => {
      if (Nav.cur === 'scene-2' || Nav.cur === 'scene-3') {
        x.fillStyle = '#020208'; x.fillRect(0, 0, W, H);
        ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.a += p.va; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
          const g = x.createRadialGradient(p.x - p.k.r * .4, p.y - p.k.r * .4, 1, p.x, p.y, p.k.r * 1.3); g.addColorStop(0, '#fff'); g.addColorStop(.4, p.k.c[0]); g.addColorStop(1, p.k.c[1]); x.fillStyle = g;
          x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.beginPath(); const r = p.k.r;
          if (p.k.sh === 'circle') x.arc(0, 0, r, 0, 7); else if (p.k.sh === 'tri') { x.moveTo(0, -r); x.lineTo(r, r * .8); x.lineTo(-r, r * .8); } else x.rect(-r * .8, -r * .8, r * 1.6, r * 1.6);
          x.fill(); x.restore(); });
      }
      requestAnimationFrame(loop);
    }; loop();
  }
};

/* ---------- المحطة 3: أرسطو ---------- */
const St3 = {
  topics: [
    ['وجود الذرات', 'المادة تتكون من ذرات', 'أنكر وجود الذرات', [0], [0]],
    ['الفراغ', 'الذرات تتحرك في الفراغ (الفراغ موجود)', 'اعتقد بعدم وجود الفراغ', [1], [1]],
    ['مكونات المادة', 'ذرات صلبة متجانسة لا تفنى ولا تتجزأ، بأحجام وأشكال مختلفة', 'التراب والنار والهواء والماء', [2, 3], [2]],
    ['حركة الذرات', 'حجم الذرات وشكلها وحركتها يحدد خواص المادة', 'رفض فكرة حركة الذرات في الفراغ', [4], [3]],
    ['التأثير والنتيجة', 'لم تتوفر لديه التجارب الضابطة، ولم يفسر ما يربط الذرات ← رُفضت أفكاره', 'تأثيره الكبير بين الفلاسفة أدى إلى رفض أفكار ديموقريطوس', [6], [4, 5]]
  ],
  items: [
    ['المادة ليست قابلة للانقسام إلى ما لا نهاية', 0], ['المادة تتكون من ذرات تتحرك في الفراغ', 0], ['الذرات صلبة ومتجانسة ولا تفنى ولا تتجزأ', 0],
    ['حجم الذرات وشكلها وحركتها يحدد خواص المادة', 0], ['أنكر وجود الذرات', 1], ['لا يوجد فراغ', 1],
    ['المادة تتكون من التراب والنار والهواء والماء', 1], ['رفض فكرة حركة الذرات في الفراغ', 1]
  ],
  seen: new Set(), mode: -1, picked: null,
  init() {
    const box = $('#duelTopics');
    this.topics.forEach((t, i) => { const b = document.createElement('button'); b.className = 'topic'; b.textContent = t[0]; b.onclick = () => this.show(i); box.appendChild(b); });
    this.buildSort(); this.worlds();
    Nav.on('scene-3', () => gsap.fromTo('#tgFill', { width: 0 }, { width: '100%', duration: 3, ease: 'power2.inOut', delay: .8 }));
  },
  show(i) {
    const t = this.topics[i]; this.mode = i;
    $$('#duelTopics .topic').forEach((b, k) => b.classList.toggle('on', k === i));
    $$('#duelTopics .topic')[i].classList.add('seen');
    ['#claimDem', '#claimAri'].forEach((s, k) => { $(s).textContent = t[1 + k]; gsap.fromTo(s, { rotateX: 90, opacity: 0 }, { rotateX: 0, opacity: 1, duration: .5, delay: k * .15 }); });
    t[4].forEach(f => UI.lit(3, f));
    this.seen.add(i); if (this.seen.size === 5) State.setTask(3, 'topics');
  },
  buildSort() {
    const pool = $('#sortPool'); pool.innerHTML = ''; $$('.sort-col .drop').forEach(d => d.innerHTML = ''); $('#sortRes').textContent = '';
    this.items.map((it, i) => [it, i]).sort(() => Math.random() - .5).forEach(([it, i]) => {
      const c = document.createElement('button'); c.className = 'scard'; c.textContent = it[0]; c.dataset.i = i;
      dragToken(c, {
        onClick: () => { $$('.scard').forEach(x => x.classList.remove('picked')); if (this.picked === c) { this.picked = null; return; } this.picked = c; c.classList.add('picked'); },
        onDrop: tgt => { const col = tgt && tgt.closest('.sort-col'); if (col) this.place(c, +col.dataset.col); }
      });
      pool.appendChild(c);
    });
    $$('.sort-col').forEach(col => col.onclick = e => { if (this.picked && !e.target.closest('.scard')) { this.place(this.picked, +col.dataset.col); } });
  },
  place(c, col) {
    const ok = this.items[c.dataset.i][1] === col;
    c.classList.remove('picked'); this.picked = null;
    if (ok) { c.classList.add('right'); c.disabled = true; $(`.sort-col[data-col="${col}"] .drop`).appendChild(c); gsap.from(c, { scale: 1.2, duration: .4 }); }
    else { c.classList.remove('wrong'); void c.offsetWidth; c.classList.add('wrong'); $('#sortRes').textContent = `✗ «${c.textContent}» ليست من أفكار ${col ? 'أرسطو' : 'ديموقريطوس'}. حاول مجددًا.`; return; }
    const left = $$('#sortPool .scard').length;
    $('#sortRes').textContent = left ? `✓ صحيح! بقي ${left}` : '🎉 صنّفت جميع الأفكار تصنيفًا صحيحًا!';
    if (!left) { State.setTask(3, 'classify'); [0, 1, 2, 3].forEach(f => UI.lit(3, f)); }
  },
  worlds() {
    const d = $('#worldDem').getContext('2d'), a = $('#worldAri').getContext('2d'), W = 420, H = 300;
    const ps = []; for (let i = 0; i < 22; i++) ps.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * 2, vy: (Math.random() - .5) * 2, r: 6 + (i % 3) * 5, h: [210, 30, 120][i % 3] });
    const loop = () => {
      if (Nav.cur === 'scene-3') {
        const t = performance.now() / 1000;
        d.fillStyle = '#03030c'; d.fillRect(0, 0, W, H);
        ps.forEach(p => { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; const g = d.createRadialGradient(p.x - 3, p.y - 3, 1, p.x, p.y, p.r); g.addColorStop(0, '#fff'); g.addColorStop(.4, `hsl(${p.h},80%,65%)`); g.addColorStop(1, `hsl(${p.h},70%,25%)`); d.fillStyle = g; d.beginPath(); d.arc(p.x, p.y, p.r, 0, 7); d.fill(); });
        d.fillStyle = 'rgba(200,210,255,.6)'; d.font = '16px Plex'; d.fillText('ذرات + فراغ', W - 110, 24);
        const cols = [[255, 110, 40], [150, 200, 240], [40, 120, 210], [130, 90, 50]];
        for (let y = 0; y < H; y += 5) for (let x = 0; x < W; x += 5) {
          const v = Math.sin(x / 50 + t) + Math.cos(y / 40 - t * .8) + Math.sin((x + y) / 70 + t * .5);
          const k = Math.floor(((v + 3) / 6) * 4) % 4, c = cols[Math.max(0, k)];
          a.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`; a.fillRect(x, y, 5, 5);
        }
        a.fillStyle = 'rgba(0,0,0,.25)'; a.fillRect(0, 0, W, H);
        a.fillStyle = '#fff'; a.font = '16px Plex'; a.fillText('مادة متصلة بلا فراغ: نار · هواء · ماء · تراب', W - 330, 24);
      }
      requestAnimationFrame(loop);
    }; loop();
  }
};

/* ---------- المحطة 4: مختبر دالتون ---------- */
const St4 = {
  data: {
    portrait: ['جون دالتون (1766–1844م)', 'صورة حفر (ميزوتنت) لتشارلز تيرنر عام 1834 عن لوحة للرسام جيمس لونسديل — صورة تاريخية حقيقية.', 'أعاد دالتون إحياء أفكار ديموقريطوس ومراجعتها، وطرح نظريته الذرية عام 1803م، فبدأت معه الدراسة العلمية للذرة.', [0, 5, 6]],
    flasks: ['أدوات التفاعلات الكيميائية', 'دوارق وأوعية تقطير تمثّل أدوات المختبر في ذلك العصر (رسم توضيحي).', 'اعتمد دالتون على البحث والتجارب العلمية، ودرس العديد من التفاعلات الكيميائية.', [1, 2]],
    balance: ['الميزان', 'أداة قياس الكتلة (رسم توضيحي).', 'حدد دالتون النسب الكتلية للعناصر الداخلة في التفاعلات.', [4]],
    notebook: ['دفتر الملاحظات', 'رسم توضيحي لدفتر مختبر — ليس وثيقة تاريخية.', 'سجّل دالتون ملاحظات وقياسات دقيقة.', [3]],
    book: ['«نظام جديد للفلسفة الكيميائية»', 'A New System of Chemical Philosophy — كتاب دالتون. افتح اللوحة الرابعة منه (1808) لترى رموزه للذرات واتحادها.', 'في هذا الكتاب عرض دالتون رموز العناصر وكيفية اتحاد الذرات بنسب بسيطة.', [5], ['assets/img/dalton-plate4.webp', 'اللوحة الرابعة من كتاب «نظام جديد للفلسفة الكيميائية» — 1808', 'صورة تاريخية حقيقية (ملكية عامة). الدوائر رموز دالتون للعناصر، والمجموعات أسفلها تمثّل اتحاد الذرات.']],
    chart: ['لوحة رموز العناصر', 'قائمة دالتون لرموز العناصر وأوزانها النسبية — وثيقة تاريخية حقيقية.', 'استعمل دالتون رموزًا دائرية للذرات، لكل عنصر رمز مختلف.', [4], ['assets/img/dalton-elements.webp', 'قائمة دالتون لرموز العناصر وأوزانها', 'وثيقة تاريخية (ملكية عامة). كبّر لترى الرموز: Hydrogen، Oxygen، Carbon…']]
  },
  init() {
    $$('#labRoom .obj').forEach(o => o.addEventListener('click', () => this.inspect(o.dataset.obj)));
    $$('#labRoom .obj').forEach(o => State.task(4, o.dataset.obj) && o.classList.add('seen'));
  },
  inspect(k) {
    const d = this.data[k], box = $('#inspect');
    box.hidden = false;
    box.innerHTML = `<button class="x" aria-label="إغلاق">✕</button><h4>${d[0]}</h4><p>${d[1]}</p><div class="fact">${d[2]}</div>${d[4] ? `<button class="btn" id="openView">🔍 افتح وكبّر</button>` : ''}`;
    gsap.fromTo(box, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .4 });
    box.querySelector('.x').onclick = () => box.hidden = true;
    if (d[4]) box.querySelector('#openView').onclick = () => Viewer.open(...d[4]);
    if (k === 'book' || k === 'chart') Viewer.open(...d[4]);
    $(`#labRoom [data-obj="${k}"]`).classList.add('seen');
    d[3].forEach(f => UI.lit(4, f));
    State.setTask(4, k);
  }
};

/* ---------- المحطة 7: تصحيح النظرية ---------- */
const St7 = {
  step: 0,
  init() {
    $$('#corrTabs button').forEach(b => b.onclick = () => { $$('#corrTabs button').forEach(x => x.classList.toggle('on', x === b)); $$('#scene-7 .corr-pane').forEach(p => p.hidden = p.dataset.pane !== b.dataset.ct); });
    const r = $('#morphRange');
    r.oninput = () => { this.t = r.value / 100; if (this.t > .95) { State.setTask(7, 'morph'); UI.lit(7, 0); } };
    $('#morphPlay').onclick = () => { const o = { v: +r.value }; gsap.to(o, { v: o.v > 50 ? 0 : 100, duration: 3, ease: 'power2.inOut', onUpdate: () => { r.value = o.v; r.oninput(); } }); };
    $$('.flip').forEach(f => f.onclick = () => { f.classList.toggle('on'); const n = f.dataset.err; State.setTask(7, 'err' + n); UI.lit(7, n - 1); });
    $$('.cnode').forEach(c => c.onclick = () => this.cyc(+c.dataset.c));
    this.t = 0; this.morph();
  },
  texts: [
    ['تجارب عديدة', 'تُجرى تجارب عديدة تدعم التفسير المقترح.'],
    ['نظرية', 'النظرية تفسير مدعوم بتجارب عديدة — مثل نظرية دالتون الذرية.'],
    ['تنبؤات صحيحة', 'تعد النظرية ناجحة إذا أمكن استعمالها للقيام بتنبؤات صحيحة.'],
    ['بيانات تجريبية جديدة', 'يمكن تعديل النظرية عند ظهور بيانات تجريبية جديدة — كما عُدّلت نظرية دالتون حين اتضح أن الذرة تتكون من جسيمات ذرية.']
  ],
  cyc(i) {
    if (i !== this.step % 4) { toast('اتبع ترتيب الدورة: ابدأ من «' + this.texts[this.step % 4][0] + '»'); return; }
    $$('.cnode')[i].classList.add('on');
    $('#cycleCenter').innerHTML = `<b>${this.texts[i][0]}</b>${this.texts[i][1]}`;
    const arc = $('#cycleArc'), len = arc.getTotalLength();
    this.step++;
    gsap.to(arc, { strokeDashoffset: len * (1 - Math.min(this.step, 4) / 4), duration: .7 });
    UI.lit(7, [2, 2, 4, 3][i]);
    if (this.step === 4) { State.setTask(7, 'cycle'); setTimeout(() => { $('#cycleCenter').innerHTML = `<b>اكتملت الدورة ✓</b>النظرية: تفسير مدعوم بتجارب عديدة · تُعدَّل عند ظهور بيانات جديدة · ناجحة إذا أمكن استعمالها للتنبؤ الصحيح.`; }, 2200); }
  },
  morph() {
    const c = $('#morphCanvas'), x = c.getContext('2d'), W = 640, H = 420;
    const arc = $('#cycleArc'); const len = arc.getTotalLength(); arc.style.strokeDasharray = len; arc.style.strokeDashoffset = len;
    const loop = () => {
      if (Nav.cur === 'scene-7') {
        const t = this.t, tm = performance.now() / 1000; x.clearRect(0, 0, W, H);
        $('.ml.l1').classList.toggle('on', t < .5); $('.ml.l2').classList.toggle('on', t >= .5);
        const cx = W / 2, cy = H / 2, R = 150;
        // كرة دالتون المصمتة
        x.globalAlpha = 1 - t;
        let g = x.createRadialGradient(cx - 50, cy - 50, 10, cx, cy, R); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#a0a6b5'); g.addColorStop(1, '#1a1d26');
        x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * (1 - t * .2), 0, 7); x.fill();
        // سحابة ونواة
        x.globalAlpha = t;
        g = x.createRadialGradient(cx, cy, 10, cx, cy, R * 1.1); g.addColorStop(0, 'rgba(89,225,255,.35)'); g.addColorStop(1, 'rgba(89,225,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R * 1.1, 0, 7); x.fill();
        for (let k = 0; k < 3; k++) { x.save(); x.translate(cx, cy); x.rotate(k * Math.PI / 3 + tm * .1); x.strokeStyle = 'rgba(140,240,255,.5)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(0, 0, R, R * .35, 0, 0, 7); x.stroke();
          const a = tm * (1.5 + k * .4) + k; const ex = Math.cos(a) * R, ey = Math.sin(a) * R * .35; const eg = x.createRadialGradient(ex - 3, ey - 3, 1, ex, ey, 9); eg.addColorStop(0, '#fff'); eg.addColorStop(1, '#0aa6d8'); x.fillStyle = eg; x.shadowColor = '#59e1ff'; x.shadowBlur = 14; x.beginPath(); x.arc(ex, ey, 8, 0, 7); x.fill(); x.restore(); }
        for (let k = 0; k < 9; k++) { const a = k * 2.4, r = k ? 9 + (k % 3) * 5 : 0; const nx = cx + Math.cos(a) * r * t, ny = cy + Math.sin(a) * r * t; const ng = x.createRadialGradient(nx - 3, ny - 3, 1, nx, ny, 11); ng.addColorStop(0, '#fff'); ng.addColorStop(.4, k % 2 ? '#ff8a5a' : '#c9a0ff'); ng.addColorStop(1, k % 2 ? '#5a1208' : '#2d0b52'); x.fillStyle = ng; x.beginPath(); x.arc(nx, ny, 10, 0, 7); x.fill(); }
        x.globalAlpha = 1;
      }
      requestAnimationFrame(loop);
    }; loop();
  }
};
