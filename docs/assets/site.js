(function () {
  'use strict';
  var d = document, root = d.documentElement, $ = function (s) { return Array.prototype.slice.call(d.querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), saver = navigator.connection && navigator.connection.saveData;
  var tall = matchMedia('(max-width: 800px)'), auto = !calm.matches && !saver, stopped = {};
  if ('IntersectionObserver' in window) root.classList.add('js');

  // Loops load and play only while on screen. Reduced motion or data saver keeps the still image until Play is pressed.
  function shown(v) { return v.offsetParent !== null; }
  function start(v) { if (!v.src) { if (!v.hasAttribute('data-src')) return; v.src = v.getAttribute('data-src'); } var p = v.play(); if (p) p.catch(function () { sync(); }); }
  function wants(v) { return stopped[v.id] === undefined ? auto : !stopped[v.id]; }
  var seen = {}, videos = $('video');
  function update(v) { if (seen[v.id] && shown(v) && wants(v)) start(v); else v.pause(); }
  var buttons = $('.pp').map(function (b) {
    var vs = b.getAttribute('data-for').split(' ').map(function (i) { return d.getElementById(i); });
    b.hidden = false;
    b.addEventListener('click', function () { var off = !wants(vs[0]); vs.forEach(function (v) { stopped[v.id] = !off; update(v); }); sync(); });
    return { b: b, vs: vs };
  });
  function sync() { buttons.forEach(function (x) { var on = wants(x.vs[0]); x.b.hidden = !x.vs.some(function (v) { return shown(v) && v.hasAttribute('data-src'); }); x.b.classList.toggle('off', !on); x.b.setAttribute('aria-label', x.b.getAttribute(on ? 'data-pause' : 'data-play')); }); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; update(e.target); }); }, { rootMargin: '15% 0px' });
    videos.forEach(function (v) { io.observe(v); });
    var ro = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }); }, { threshold: .12 });
    $('.lab').forEach(function (l) { ro.observe(l); });
  } else videos.forEach(function (v) { seen[v.id] = true; update(v); });
  // A film that cannot load goes back to its still image, and its button goes away.
  videos.forEach(function (v) { v.addEventListener('error', function () { if (!v.hasAttribute('data-src')) return; v.removeAttribute('data-src'); v.removeAttribute('src'); v.classList.remove('live'); v.load(); sync(); });
    // The still picture stays on top until the film is really moving.
    v.addEventListener('timeupdate', function () { if (v.currentTime > 0) v.classList.add('live'); }); });
  d.addEventListener('visibilitychange', function () { videos.forEach(function (v) { if (d.hidden) v.pause(); else update(v); }); });
  sync();

  // Station names follow the rendered camera; the lit station matches the film.
  var pins = d.querySelector('.pins'), T = { w: JSON.parse(pins.getAttribute('data-hero')), t: JSON.parse(pins.getAttribute('data-tall')) };
  var OFF = { w: [[0, -.02], 0, 0, 0, 0], t: [[.03, .32], 0, [-.05, .272], 0, 0] }, li = $('.pins li'), stage = d.getElementById('stage'), hv = d.getElementById('hero'), hm = d.getElementById('herom'), bar = d.querySelector('.bar'), last = -1;
  function place() {
    var m = tall.matches, v = m ? hm : hv, tr = m ? T.t : T.w, dur = v.duration || 12.5, q = (v.currentTime / dur) % 1 * tr.length, i = Math.floor(q), k = q - i, a = tr[i % tr.length], b = tr[(i + 1) % tr.length];
    var w = stage.clientWidth, h = stage.clientHeight;
    li.forEach(function (n, j) { var o = (m ? OFF.t : OFF.w)[j] || [0, 0]; n.style.transform = 'translate(' + ((a[j][0] + (b[j][0] - a[j][0]) * k + o[0]) * w).toFixed(1) + 'px,' + ((a[j][1] + (b[j][1] - a[j][1]) * k + o[1]) * h).toFixed(1) + 'px)'; });
    var s = Math.floor(v.currentTime / dur * 5) % 5; if (s !== last) { last = s; li.forEach(function (n, j) { n.classList.toggle('act', j === s); }); }
  }
  (function tick() { if (!d.hidden && scrollY < innerHeight * 1.6) { place(); if (!calm.matches && !tall.matches) stage.style.transform = 'translateY(' + (scrollY * .10).toFixed(1) + 'px)'; } requestAnimationFrame(tick); })();
  place(); pins.classList.add('on');
  function onscroll() { bar.classList.toggle('on', scrollY > 8); } addEventListener('scroll', onscroll, { passive: true }); onscroll();
  tall.addEventListener('change', function () { videos.forEach(update); sync(); });

  // The other language opens at the section being read.
  var lang = d.getElementById('lang'), base = lang.getAttribute('href');
  lang.addEventListener('click', function () { var id = ''; $('section[id],article[id]').forEach(function (s) { if (s.getBoundingClientRect().top < innerHeight * .45) id = s.id; }); lang.setAttribute('href', base + (id && scrollY > 200 ? '#' + id : '')); });

  // Registration: composes an email on this device. Nothing is sent or stored by the page.
  var f = d.getElementById('reg'), M = JSON.parse(f.getAttribute('data-msg')), el = function (i) { return d.getElementById(i); }, c = el('c'), done = el('done'), txt = el('txt'), copy = el('copy');
  var need = ['n', 'e', 'r', 'xa', 'xl', 'u', 'w'].map(el), LIMIT = 1900; // longer links are cut off by some email apps
  function val(i) { return el(i).value.trim(); }
  function ok(x) { return x.id === 'e' ? /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(x.value.trim()) && x.validity.valid : x === c ? c.checked : !!x.value.trim(); }
  function mark(x, bad) { el('e-' + x.id).hidden = !bad; x.setAttribute('aria-invalid', bad ? 'true' : 'false'); return bad; }
  need.concat(c).forEach(function (x) { ['input', 'change'].forEach(function (t) { x.addEventListener(t, function () { if (ok(x)) mark(x, false); }); }); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var bad = need.concat(c).filter(function (x) { return mark(x, !ok(x)); }); if (bad.length) { done.hidden = true; bad[0].focus(); return; }
    var rows = [[M.m_name, 'n'], [M.m_mail, 'e'], [M.m_lab, 'l'], [M.m_field, 'r'], [M.m_xai, 'xa'], [M.m_xlab, 'xl'], [M.m_use, 'u'], [M.m_need, 'w'], [M.m_other, 'm']].filter(function (r) { return val(r[1]); }).map(function (r) { return r[0] + ': ' + val(r[1]); });
    var body = [M.m_hi, '', M.m_body, ''].concat(rows, ['', M.m_ok]).join('\n'), link = function (b) { return 'mailto:steve@opensens.io?subject=' + encodeURIComponent(M.m_subj) + '&body=' + encodeURIComponent(b.replace(/\r?\n/g, '\r\n')); };
    var href = link(body), long = href.length > LIMIT; if (long) href = link([M.m_hi, '', M.m_paste].join('\n'));
    txt.textContent = body; el('ready').hidden = long; el('long').hidden = !long; done.hidden = false; copy.textContent = M.f_copy;
    location.href = href;
  });
  copy.addEventListener('click', function () { var ok = function () { copy.textContent = M.f_copied; }, sel = function () { var r = d.createRange(); r.selectNodeContents(txt); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }; if (navigator.clipboard) navigator.clipboard.writeText(txt.textContent).then(ok, sel); else sel(); });
}());
