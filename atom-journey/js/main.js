/* ===== التهيئة ولوحة المفاتيح ===== */
(function () {
  State.load();
  UI.buildNotes();
  FX.init(); Parallax.init(); Viewer.init();
  Map3.build();
  St1.init(); St2.init(); St3.init(); St4.init(); St5.init(); St6.init(); St7.init();
  Review.init(); Quiz.init();
  // إعادة رسم علامات المهام والحقائق المكتملة
  L.stations.forEach(s => UI.refreshTasks(s.id));
  $$('#elArena .element').forEach(b => State.task(1, b.dataset.el) && b.classList.add('seen'));
  UI.progress();
  Nav.on('scene-5', () => St5.open(St5.cur));
  Nav.on('scene-map', () => gsap.to('#vignette', { opacity: 1, duration: .4 }));

  const help = $('#helpModal');
  $('#btnHelp').onclick = () => help.hidden = false;
  $('#helpClose').onclick = () => help.hidden = true;
  $('#resetAll').onclick = () => { if (confirm('مسح كل التقدم المحفوظ؟')) State.reset(); };
  const full = () => { if (!document.fullscreenElement) (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement).catch?.(() => toast('ملء الشاشة غير متاح هنا')); else document.exitFullscreen(); };
  $('#btnFull').onclick = full;
  setTimeout(() => $('#mapHint') && gsap.to('#mapHint', { opacity: .55, duration: 1, delay: 8 }), 100);

  addEventListener('keydown', e => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!help.hidden) { if (e.key === 'Escape') help.hidden = true; return; }
    if (!$('#viewer').hidden) { if (e.key === 'Escape') Viewer.close(); if (e.key === '+' || e.key === '=') Viewer.zoom(1.25); if (e.key === '-') Viewer.zoom(.8); return; }
    if (Quiz.key(e.key)) { e.preventDefault(); return; }
    const k = e.key, cur = Nav.cur, st = $('#' + cur).dataset.st;
    if (k === 'Escape' || k === 'm' || k === 'M') { Nav.toMap(); return; }
    if (k === 'f' || k === 'F') return full();
    if (k === '?') { help.hidden = false; return; }
    if (k === 'r' || k === 'R') return Nav.go('review');
    if (k === 'q' || k === 'Q') return Nav.go('quiz');
    if (/^[1-7]$/.test(k) && cur !== 'scene-quiz') return Nav.station(+k);
    if (cur === 'scene-map') {
      const P = 120;
      if (k === 'ArrowLeft') Map3.pan(P, 0); else if (k === 'ArrowRight') Map3.pan(-P, 0);
      else if (k === 'ArrowUp') Map3.pan(0, P); else if (k === 'ArrowDown') Map3.pan(0, -P);
      else if (k === '+' || k === '=') Map3.zoomAt(1.2); else if (k === '-') Map3.zoomAt(.83);
      else if (k === '0') Map3.fit(); else if (k === 'e' || k === 'E') Map3.toggleAll(); else return;
      e.preventDefault(); return;
    }
    if (st) {
      if (k === 'ArrowLeft') { e.preventDefault(); +st < 7 ? Nav.station(+st + 1) : Nav.go('review'); }
      if (k === 'ArrowRight') { e.preventDefault(); +st > 1 ? Nav.station(+st - 1) : Nav.toMap(); }
    }
  });
})();
