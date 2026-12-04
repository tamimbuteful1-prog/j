/* ===== المراجعة (جدول المقارنة) + الاختبار من 20 درجة ===== */
const Review = {
  init() {
    const c = L.compare, imgs = ['assets/img/democritus.webp', 'assets/img/aristotle.webp', 'assets/img/dalton.webp'];
    $('#rvTable').innerHTML = `<thead><tr><th>وجه المقارنة</th>${c.cols.map((h, i) => `<th><img src="${imgs[i]}" alt="">${h}</th>`).join('')}</tr></thead>
      <tbody>${c.rows.map(r => `<tr><th>${r.k}</th>${r.v.map(v => `<td class="cell">${v}</td>`).join('')}</tr>`).join('')}</tbody>`;
    $('#rvHide').onchange = e => { $('#rvTable').classList.toggle('hide', e.target.checked); $$('#rvTable td').forEach(t => t.classList.remove('shown')); };
    $('#rvTable').addEventListener('click', e => { const td = e.target.closest('td.cell'); if (td) td.classList.add('shown'); });
    $('#rvReveal').onclick = () => $$('#rvTable td').forEach(t => t.classList.add('shown'));
    $('#rvCopy').onclick = () => copyText(c.rows.map(r => `${r.k}:\n` + r.v.map((v, i) => `  - ${c.cols[i]}: ${v}`).join('\n')).join('\n\n'));
    $('#rvMap').addEventListener('click', () => setTimeout(() => { L.stations.forEach(s => Map3.toggle(s.id, true)); Map3.fit(); }, 400));
    $('#sumGrid').innerHTML = L.stations.map(s => `<div class="sum-card" style="--nc:${ERA_COLOR[s.era]}"><h4>${s.id}. ${s.title} <small style="font-size:13px;color:var(--muted)">${s.eraLabel}</small></h4>
      ${s.table ? `<div class="mini-table">${s.table.map(r => `<b>${r[0]}</b><span>${r[1]}</span>`).join('')}</div>` : ''}<ol>${s.facts.map(f => `<li>${f}</li>`).join('')}</ol></div>`).join('');
    $('#sumCopy').onclick = () => copyText(`${L.title} (${L.code})\n\n` + L.stations.map(stationText).join('\n\n'));
    $('#creditList').innerHTML = L.credits.map(c => `<li>${c.what} — ${c.who} — <b>${c.lic}</b> — <a href="${c.src}" target="_blank" rel="noopener">المصدر</a></li>`).join('');
  }
};

const Quiz = {
  init() { this.intro(); },
  intro() {
    const b = State.d.quiz.best;
    $('#quizWrap').innerHTML = `<div class="qz"><div class="qz-card qz-intro">
      <h2 style="font-family:var(--serif);font-size:40px;color:var(--gold2);margin:0">الاختبار النهائي · 20 درجة</h2>
      <p>20 سؤالًا تغطي الدرس كاملًا: اختيار من متعدد · صح وخطأ · مقارنة · تعليل · تطبيق عملي.</p>
      <ul><li>كل سؤال بدرجة واحدة تُحتسب من المحاولة الأولى.</li><li>عند الخطأ يظهر تفسير الإجابة الصحيحة، ثم <b>يُعاد السؤال لاحقًا</b> حتى تتقنه.</li><li>استخدم الأرقام <kbd>1</kbd>–<kbd>4</kbd> للاختيار و<kbd>Enter</kbd> للمتابعة.</li></ul>
      ${b != null ? `<p>أفضل درجة سابقة: <b style="color:var(--gold2)">${b}/20</b></p>` : ''}
      <button class="btn gold" id="qzStart" style="font-size:18px;padding:12px 30px">ابدأ الاختبار</button></div></div>`;
    $('#qzStart').onclick = () => this.start();
  },
  start() {
    this.q = L.quiz.map((q, i) => ({ ...q, i, retry: false }));
    this.queue = [...this.q]; this.score = 0; this.answered = 0; this.wrong = {}; this.firstWrong = new Set();
    this.next();
  },
  next() {
    if (!this.queue.length) return this.end();
    this.cur = this.queue.shift(); this.render();
  },
  render() {
    const q = this.cur, w = $('#quizWrap');
    let body = '';
    if (q.t === 'mcq') body = `<div class="qz-opts">${q.o.map((o, i) => `<button class="qz-opt" data-a="${i}"><kbd>${i + 1}</kbd>${o}</button>`).join('')}</div>`;
    if (q.t === 'tf') body = `<div class="qz-opts tf"><button class="qz-opt" data-a="1">✓ صح</button><button class="qz-opt" data-a="0">✗ خطأ</button></div>`;
    if (q.t === 'num') body = `<div class="qz-num"><input type="number" id="qzNum" inputmode="numeric" aria-label="الإجابة"> <span>${q.unit}</span><button class="btn gold" id="qzSub">تحقّق</button></div>`;
    if (q.t === 'classify') body = `<div class="qz-cls">${q.items.map((it, i) => `<div class="row" data-r="${i}"><span>${it[0]}</span>${q.cols.map((c, k) => `<button data-k="${k}">${c}</button>`).join('')}</div>`).join('')}</div><div style="margin-top:10px"><button class="btn gold" id="qzSub">تحقّق</button></div>`;
    w.innerHTML = `<div class="qz"><div class="qz-top"><h2>الاختبار</h2><span class="qz-score">الدرجة: <b>${this.score}</b>/20</span></div>
      <div class="qz-bar"><i style="width:${this.answered / 20 * 100}%"></i></div>
      <div class="qz-card"><div class="qz-meta"><span>سؤال ${Math.min(this.answered + 1, 20)} من 20</span><span>${q.type}</span><span>المحطة ${q.st}: ${stById(q.st).title}</span>${q.retry ? '<span class="retry">↻ إعادة اختبار المعلومة</span>' : ''}</div>
      <div class="qz-q">${q.q}</div>${body}<div id="qzFb"></div></div></div>`;
    gsap.from('.qz-card', { y: 20, opacity: 0, duration: .35 });
    $$('.qz-opt').forEach(b => b.onclick = () => this.check(+b.dataset.a));
    $$('.qz-cls .row button').forEach(b => b.onclick = () => { $$('button', b.parentNode).forEach(x => x.classList.toggle('on', x === b)); });
    const sub = $('#qzSub'); if (sub) sub.onclick = () => this.check();
    const ni = $('#qzNum'); if (ni) { ni.focus(); ni.onkeydown = e => { if (e.key === 'Enter') { e.stopPropagation(); this.check(); } }; }
  },
  check(a) {
    const q = this.cur; if (this.locked) return;
    let ok;
    if (q.t === 'mcq') ok = a === q.a;
    if (q.t === 'tf') ok = (a === 1) === q.a;
    if (q.t === 'num') { const v = $('#qzNum').value; if (v === '') return toast('اكتب إجابتك أولًا'); ok = +v === q.a; }
    if (q.t === 'classify') {
      const rows = $$('.qz-cls .row'); if (rows.some(r => !$('button.on', r))) return toast('صنّف جميع العبارات أولًا');
      ok = true; rows.forEach((r, i) => { const good = +$('button.on', r).dataset.k === q.items[i][1]; r.classList.add(good ? 'right' : 'wrong'); ok = ok && good; });
    }
    this.locked = true;
    $$('.qz-opt').forEach(b => { b.disabled = true; const v = +b.dataset.a; const right = q.t === 'mcq' ? v === q.a : (v === 1) === q.a; if (right) b.classList.add('right'); else if (v === a) b.classList.add('wrong'); });
    if (!q.retry) { this.answered++; if (ok) this.score++; else this.firstWrong.add(q.i); }
    if (!ok) { this.queue.splice(Math.min(3, this.queue.length), 0, { ...q, retry: true }); this.wrong[q.st] = (this.wrong[q.st] || 0) + 1; }
    $('#qzFb').innerHTML = `<div class="qz-fb ${ok ? 'ok' : 'no'}"><b>${ok ? '✓ إجابة صحيحة' : '✗ إجابة غير صحيحة'}</b>${q.t === 'num' && !ok ? `الإجابة الصحيحة: ${q.a}. ` : ''}${q.x}${!ok ? '<br><small>سيُعاد اختبار هذه المعلومة لاحقًا.</small>' : ''}</div>
      <div class="qz-actions"><span></span><button class="btn gold" id="qzNext">${this.queue.length ? 'التالي ←' : 'النتيجة ←'}</button></div>`;
    $('.qz-score b').textContent = this.score; $('.qz-bar i').style.width = this.answered / 20 * 100 + '%';
    $('#qzNext').onclick = () => { this.locked = false; this.next(); }; $('#qzNext').focus();
  },
  end() {
    const s = this.score; const st = State.d.quiz;
    st.best = Math.max(st.best ?? 0, s); st.mastered = true; State.save(); UI.progress();
    const msg = s === 20 ? 'ممتاز! 20/20 — أتقنت الدرس كاملًا 🏆' : s >= 17 ? 'أداء رائع! راجع المعلومات التي أخطأت فيها لتصل إلى 20/20.' : s >= 12 ? 'جيد — راجع المحطات المقترحة ثم أعد الاختبار.' : 'راجع المحطات ولوح المذاكرة ثم أعد المحاولة.';
    const weak = Object.keys(this.wrong).map(Number);
    $('#quizWrap').innerHTML = `<div class="qz"><div class="qz-card qz-end"><div class="big">${s}<small>/20</small></div><div class="msg">${msg}</div>
      <p style="text-align:center;color:var(--ink2)">أعدتَ اختبار كل معلومة أخطأت فيها حتى أجبت عنها صحيحًا ✓</p>
      ${weak.length ? `<h4>محطات تحتاج إلى مراجعة:</h4><div class="qz-break">${weak.map(id => `<div><span>${id}. ${stById(id).title} (${this.wrong[id]} خطأ)</span><button class="btn small" data-nav="${id}">راجع</button></div>`).join('')}</div>` : ''}
      <div class="qz-actions"><button class="btn" data-go="review">جدول المقارنة</button><button class="btn" data-go="map">الخريطة</button><button class="btn gold" id="qzAgain">أعد الاختبار</button></div></div></div>`;
    $('#qzAgain').onclick = () => this.start();
    if (s === 20) gsap.fromTo('.big', { scale: .3 }, { scale: 1, duration: 1, ease: 'elastic.out(1,.4)' });
  },
  key(k) {
    if (Nav.cur !== 'scene-quiz' || !this.cur) return false;
    if (/^[1-4]$/.test(k)) { const b = $$('.qz-opt')[+k - 1]; if (b && !b.disabled) { b.click(); return true; } }
    if (k === 'Enter') { const n = $('#qzNext'); if (n) { n.click(); return true; } }
    return false;
  }
};
