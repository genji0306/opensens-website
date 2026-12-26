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
  var f = d.getElementById('reg'), M = JSON.parse(f.getAttribute('data-msg')), n = d.getElementById('n'), c = d.getElementById('c'), done = d.getElementById('done'), txt = d.getElementById('txt'), copy = d.getElementById('copy');
  function mark(el, bad) { d.getElementById('e-' + el.id).hidden = !bad; el.setAttribute('aria-invalid', bad ? 'true' : 'false'); return bad; }
  n.addEventListener('input', function () { if (n.value.trim()) mark(n, false); }); c.addEventListener('change', function () { if (c.checked) mark(c, false); });
  f.addEventListener('submit', function (e) {
    e.preventDefault(); var a = mark(n, !n.value.trim()), b = mark(c, !c.checked); if (a || b) { done.hidden = true; (a ? n : c).focus(); return; }
    var x = d.getElementById('m').value.trim(), body = [M.m_hi, '', M.m_body, '', M.m_name + ': ' + n.value.trim(), M.m_lab + ': ' + d.getElementById('l').value].concat(x ? [M.m_msg + ': ' + x] : [], ['', M.m_ok]).join('\n');
    txt.textContent = body; done.hidden = false; copy.textContent = M.f_copy;
    location.href = 'mailto:steve@opensens.io?subject=' + encodeURIComponent(M.m_subj) + '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
  });
  copy.addEventListener('click', function () { var ok = function () { copy.textContent = M.f_copied; }, sel = function () { var r = d.createRange(); r.selectNodeContents(txt); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }; if (navigator.clipboard) navigator.clipboard.writeText(txt.textContent).then(ok, sel); else sel(); });
}());
