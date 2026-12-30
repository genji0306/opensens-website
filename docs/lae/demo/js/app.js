(function () {
  'use strict';
  var T = THREE, D = window.LAE_DATA, doc = document, root = doc.documentElement;
  var canvas = doc.getElementById('gl'), pinLayer = doc.getElementById('pins'), card = doc.getElementById('card');
  var mqMobile = window.matchMedia('(max-width: 760px)'), mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var motionPref = null, world = null, sections = [], current = -1, selected = null, ring = null, lastFocus = null, selectedId = null, stats = { frames: 0, ms: 0 };

  function reduced() { return motionPref == null ? mqReduce.matches : !motionPref; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function phaseOf(info) { return info && info.phase ? D.phases.filter(function (p) { return p.id === info.phase; })[0] : null; }
  var SEP = { rackA: 1, column: 1, rackB: 1 };

  function unitButtons(test) {
    return Object.keys(D.units).filter(function (k) { return test(D.units[k]); })
      .map(function (k) { return '<li><button type="button" data-unit="' + k + '">' + esc(D.units[k].name) + '</button></li>'; }).join('');
  }

  function visibleIn(info, view) {
    if (info.views && info.views.indexOf(view) >= 0) return true;
    if (info.scene === 'pilot' || info.scene === 'production') {
      var pre = info.scene === 'pilot' ? 'pilot' : 'prod'; if (view.indexOf(pre) !== 0) return false;
      var sub = view.slice(pre.length), st = info.stage, mod = /-(ed|rdx)$/.test(info.id || '');
      if (sub === '') return /-(prep|sx|bay|solid|qc)$/.test(info.id || '');
      if (sub === '-line') return st === 'feed' || !!SEP[st];
      if (sub === '-bay') return st === 'bay';
      return !mod;
    }
    if (view === 'sep') return !!SEP[info.stage];
    return info.stage === view;
  }

  function fillText() {
    doc.getElementById('hero-title').textContent = D.hero.title;
    doc.getElementById('hero-claim').textContent = D.hero.claim;
    doc.querySelectorAll('a.cta').forEach(function (a) { a.href = D.cta.href; });
    D.phases.forEach(function (p) {
      var el = doc.querySelector('[data-phase="' + p.id + '"] .panel'); if (!el) return;
      el.querySelector('h2').textContent = p.name;
      el.querySelector('.body').textContent = p.text;
      var ul = el.querySelector('.units'); if (ul) ul.innerHTML = unitButtons(function (u) { return u.scene === 'lab' && u.phase === p.id && u.stage !== 'bay'; });
    });
    var bu = doc.querySelector('#lab-bay .units'); if (bu) bu.innerHTML = unitButtons(function (u) { return u.scene === 'lab' && u.stage === 'bay'; });
    var rv = doc.querySelector('#lab .room-views'); if (rv && !rv.dataset.on) { rv.dataset.on = 1; rv.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { roomView(b.dataset.room); }); }); }
    ['pilot', 'production'].forEach(function (k) {
      doc.querySelectorAll('[data-units="' + k + '"]').forEach(function (el) { el.innerHTML = unitButtons(function (u) { return u.scene === k; }); });
    });
    doc.getElementById('fallback-list').innerHTML = D.phases.map(function (p) { return '<li><b>' + esc(p.name) + '</b> ' + esc(p.text) + '</li>'; }).join('');
  }

  var pins = [];
  function makePins() {
    world.units.forEach(function (u) {
      var id = u.userData.unitId, info = D.units[id], p_nm; if (!info) return;
      var b = doc.createElement('button'); b.type = 'button'; b.className = 'pin'; b.dataset.unit = id;
      b.setAttribute('aria-label', info.name + ', open details'); var nm = info.short || info.name; p_nm = nm;
      b.innerHTML = '<span class="dot"></span><span class="name">' + esc(nm) + '</span>';
      pinLayer.appendChild(b); pins.push({ el: b, obj: u, info: info, label: p_nm });
    });
    var PH = [['feed', 'feed', 'Feed preparation'], ['rackB', 'sep', 'Extraction and separation'], ['bay', 'bay', 'Modular ED / RDX bay'], ['finish', 'finish', 'Recovery and finishing'], ['qc', 'qc', 'Quality control']];
    PH.forEach(function (q) {
      var obj = world.stages[q[0]]; if (!obj) return; var b = doc.createElement('button');
      b.type = 'button'; b.className = 'pin pin-stage'; b.dataset.goto = q[1];
      var first = Object.keys(D.units).filter(function (k) { return D.units[k].scene === 'lab' && D.units[k].stage === q[0]; })[0]; if (first) b.dataset.first = first; b.setAttribute('aria-label', q[2] + ', go to this part of the Lab');
      b.innerHTML = '<span class="num" aria-hidden="true"></span><span class="name">' + esc(q[2]) + '</span>';
      pinLayer.appendChild(b); pins.push({ el: b, obj: obj, info: null, label: q[2] });
    });
  }
  function placePins() {
    var view = sections[current] ? sections[current].view : 'hero', w = canvas.clientWidth, h = canvas.clientHeight;
    var pe = sections[current] && sections[current].el.querySelector('.panel'), panel = pe ? pe.getBoundingClientRect() : null;
    if (panel && (panel.bottom < 0 || panel.top > h)) panel = null;
    var cr = card.hidden ? null : card.getBoundingClientRect();
    var keep = [].map.call(doc.querySelectorAll('.tools, .rail'), function (e) { return e.getBoundingClientRect(); }).filter(function (r) { return r.width && r.height; });
    var hdr = doc.querySelector('header.top'), hdrB = hdr ? hdr.getBoundingClientRect().bottom : 60;
    pins.forEach(function (p) {
      var show = !CameraRig.focused() && !roomOn && (p.info ? view !== 'overview' && visibleIn(p.info, view) : view === 'overview');
      if (selected && p.obj === selected) show = true;
      if (!show) { p.el.hidden = true; return; }
      var b = p.info ? new T.Box3().setFromObject(p.obj) : CameraRig.boxOf(p.obj), c = b.getCenter(new T.Vector3()); c.y = b.max.y + 0.04;
      var s = Stage.project(c, w, h), ymin = p.info ? Math.max(w < 760 ? 112 : 140, /^(pilot|prod)/.test(view) ? hdrB + 72 : 0) : 90;
      if (s.front && s.y < ymin) { c.y = (b.min.y + b.max.y) / 2; s = Stage.project(c, w, h); }
      p.el.hidden = !s.front || s.x < 0 || s.x > w - 40 || s.y < ymin || s.y > h;
      if (!p.el.hidden && panel && s.x > panel.left - 8 && s.x < panel.right + 8 && s.y > panel.top - 60 && s.y < panel.bottom + 8) p.el.hidden = true;
      var kr = keep.filter(function (r) { return s.x > r.left - 64 && s.x < r.right + 24 && s.y > r.top - 40 && s.y < r.bottom + 44; })[0];
      if (!p.el.hidden && kr) { if (p.info) p.el.hidden = true; else s = { x: kr.left - 72, y: s.y, front: true }; }
      if (!p.el.hidden && cr && s.x > cr.left - 8 && s.x < cr.right + 8 && s.y > cr.top - 60 && s.y < cr.bottom + 8) p.el.hidden = true;
      p.el.style.transform = 'translate(' + Math.round(s.x) + 'px,' + Math.round(s.y) + 'px)';
      p.el.classList.toggle('pin-flip', s.x > w - 260);
      p.sx = s.x; p.sy = s.y;
    });

    var shown = pins.filter(function (p) { return !p.el.hidden && p.info; }).sort(function (a, b) { return a.sy - b.sy; }), boxes = [];
    shown.forEach(function (p) {
      var n = p.el.querySelector('.name'), wd = ((p.label || p.info.name).length * 6.6 + 40), flip = p.el.classList.contains('pin-flip');
      var bx = { x0: flip ? p.sx - wd : p.sx - 12, x1: flip ? p.sx + 12 : p.sx + wd, y0: p.sy - 70, y1: p.sy - 34 };
      var hit = boxes.some(function (o) { return bx.x0 < o.x1 && bx.x1 > o.x0 && bx.y0 < o.y1 && bx.y1 > o.y0; });
      p.el.classList.toggle('pin-quiet', hit && !(selected && p.obj === selected)); if (!hit) boxes.push(bx);
    });
    var stg = pins.filter(function (p) { return !p.el.hidden && !p.info; }).sort(function (a, b) { return a.sy - b.sy; }), sb = [];
    var dots = stg.map(function (q) { return { q: q, x0: q.sx - 10, x1: q.sx + 10, y0: q.sy - 9, y1: q.sy + 9 }; }), blocks = keep.concat(panel ? [panel] : [], cr ? [cr] : []);
    function clash(b, me) { return dots.some(function (o) { return o.q !== me && b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0; }) || sb.some(function (o) { return b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0; }) || (blocks.some(function (r) { return b.x1 > r.left - 8 && b.x0 < r.right + 8 && b.y1 > r.top - 8 && b.y0 < r.bottom + 8; })); }
    stg.forEach(function (p) {
      var wd = p.label.length * 7.0 + 26, right = { x0: p.sx + 12, x1: p.sx + wd, y0: p.sy - 9, y1: p.sy + 9 }, left = { x0: p.sx - wd, x1: p.sx - 12, y0: p.sy - 9, y1: p.sy + 9 };
      var useLeft = clash(right, p) && !clash(left, p), quiet = clash(right, p) && clash(left, p);
      p.el.classList.toggle('pin-flip', useLeft); p.el.classList.toggle('pin-quiet', quiet);
      sb.push(quiet ? { x0: p.sx - 11, x1: p.sx + 11, y0: p.sy - 13, y1: p.sy + 13 } : useLeft ? left : right);
    });
  }

  function makeRing(b) {
    var w = b.max.x - b.min.x + 0.06, d = b.max.z - b.min.z + 0.06, sh = new T.Shape(), hole = new T.Path(), t = 0.014;
    sh.moveTo(-w / 2, -d / 2); sh.lineTo(w / 2, -d / 2); sh.lineTo(w / 2, d / 2); sh.lineTo(-w / 2, d / 2);
    hole.moveTo(-w / 2 + t, -d / 2 + t); hole.lineTo(-w / 2 + t, d / 2 - t); hole.lineTo(w / 2 - t, d / 2 - t); hole.lineTo(w / 2 - t, -d / 2 + t); sh.holes.push(hole);
    var m = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: 0x01A592, depthTest: false, transparent: true }));
    m.rotation.x = -Math.PI / 2; m.renderOrder = 10; m.position.set((b.min.x + b.max.x) / 2, b.min.y + 0.004, (b.min.z + b.max.z) / 2);
    return m;
  }

  var signs = null;
  function showSigns(on) {
    if (!world) return;
    if (!signs) { signs = []; world.root.traverse(function (o) { if (o.userData.sign) signs.push(o); }); }
    var plant = signs.filter(function (o) { return o.getWorldPosition(new THREE.Vector3()).x > 40; });
    if (!plant.length || plant.every(function (o) { return o.visible === on; })) return;
    plant.forEach(function (o) { o.visible = on; }); Stage.shadows();
  }
  window.__laeSigns = showSigns;

  var plates = null;
  function showPlates(keep) {
    if (!plates) { plates = []; world.root.traverse(function (o) { if (o.userData.plate) plates.push(o); }); }
    plates.forEach(function (p) { var mine = false; for (var q = p.parent; q; q = q.parent) if (q === keep) mine = true; p.visible = !keep || mine; });
  }

  var SCALE = {
    lab: 'Lab · proof of concept on the bench: glassware you can see into, one illustrative timeline, no equipment control.',
    pilot: 'Pilot · a process-validation skid line: framed skids, sampling and quality-control points, service access.',
    production: 'Production · a continuous plant: long equipment trains, walkways, stairs, pipe racks and maintenance access.'
  };
  var optState = { route: 'parallel', stream: 'A' };
  var STREAM_NOTE = {
    A: 'Shown now: Group A. Lit from the Group A feed at the inlet selector, through the bay, to the outlet diverter and into the Group A receivers only. The Group B branch stays unlit.',
    B: 'Shown now: Group B. Lit from the Group B feed at the inlet selector, through the bay, to the outlet diverter and into the Group B receivers only. The Group A branch stays unlit.' };
  function ioText(info) {
    var id = info.id || '', g = optState.stream, o = g === 'A' ? 'B' : 'A', base = SCALE[info.scene] || '';
    if (!/(-bay|-ed|-rdx|-recA|-recB|branch-[ab]-receivers)$/.test(id)) return base;
    if (window.PlantLAE && PlantLAE.lit && !PlantLAE.lit()) return base + ' Selected: Group ' + g + ' stream; highlight hidden now (Process flow is off or the view is exploded).';
    if (/-rec[AB]$/.test(id)) { var mine = id.slice(-1); return base + (mine === g ? ' Shown now: lit, receiving the Group ' + g + ' stream.' : ' Shown now: not lit; the Group ' + g + ' stream is selected.'); }
    return base + ' Shown now: Group ' + g + ' stream, lit to the Group ' + g + ' receivers; Group ' + o + ' branch not lit.';
  }
  function setStream(v) { optState.stream = v; if (window.PlantLAE) PlantLAE.setStream(v);
    doc.querySelectorAll('[data-stream]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.stream === v); });
    doc.querySelectorAll('.stream-note').forEach(function (n) { var off = window.PlantLAE && PlantLAE.lit && !PlantLAE.lit();
      n.textContent = off ? 'Selected: Group ' + v + '. Highlight hidden now: Process flow is off (or the view is exploded), so no stream is lit. The bay route stays as a faint dashed diagram.' : STREAM_NOTE[v]; });
    if (!card.hidden && selected) { var si = D.units[selected.userData.unitId]; if (si) card.querySelector('.io').textContent = ioText(si); } }
  function setRoute(v) { optState.route = v; LabApparatus.setRoute(v); if (window.PlantLAE) PlantLAE.setRoute(v);
    doc.querySelectorAll('[data-route]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.route === v); }); }
  function setOptions(info) {
    var box = card.querySelector('.opts'); if (!box) { box = doc.createElement('div'); box.className = 'opts'; card.querySelector('.role').after(box); }
    var o = info.options; box.hidden = !o; if (!o) { box.innerHTML = ''; return; }
    box.innerHTML = '<span>' + esc(o.label) + ':</span>' + o.choices.map(function (c) { return '<button type="button" data-opt="' + c[0] + '" aria-pressed="' + (optState[o.set] === c[0]) + '">' + esc(c[1]) + '</button>'; }).join('');
    box.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () {
      optState[o.set] = b.dataset.opt; setRoute(b.dataset.opt);
      box.querySelectorAll('button').forEach(function (q) { q.setAttribute('aria-pressed', q === b); }); Stage.shadows && Stage.shadows(); kick(); }); });
  }

  function roomView(kind) {
    var lab = world.byName.lab, b = CameraRig.boxOf(lab.root), c = b.getCenter(new T.Vector3()), sz = b.getSize(new T.Vector3());
    if (selected) closeCard(); doc.body.classList.add('roomview');
    var span = Math.max(sz.x, sz.z), mob = window.innerWidth < 760;
    if (kind === 'top') CameraRig.view(new T.Vector3(c.x, 0.9, c.z + 0.3), span * (mob ? 3.7 : 2.05), 0, 1.5, performance.now());
    else CameraRig.view(new T.Vector3(c.x, 1.1, c.z), span * (mob ? 3.0 : 1.35), 0, 0.22, performance.now());
    roomOn = true; doc.body.classList.add('roomview'); exitBtn().hidden = false; exitBtn().textContent = (kind === 'top' ? 'Top' : 'Front') + ' view · back to the Lab'; kick();
  }
  var exitEl = null;
  function exitBtn() {
    if (!exitEl) { exitEl = doc.createElement('button'); exitEl.type = 'button'; exitEl.className = 'room-exit'; exitEl.hidden = true; doc.body.appendChild(exitEl);
      exitEl.addEventListener('click', function () { leaveRoom(performance.now()); }); }
    return exitEl;
  }
  function leaveRoom(now) { roomOn = false; doc.body.classList.remove('roomview'); exitBtn().hidden = true; CameraRig.unfocus(now); kick(); }
  var roomOn = false;
  window.__laeRoom = roomView;
  window.__laeOpt = function (set, v) { var b = card.querySelector('.opts button[data-opt="' + v + '"]'); if (b && !card.hidden) { b.click(); return; } optState[set] = v; if (set === 'stream') setStream(v); else setRoute(v); Stage.shadows && Stage.shadows(); kick(); };
  function select(id, from) {
    var u = world.units.filter(function (x) { return x.userData.unitId === id; })[0], info = D.units[id]; if (!u || !info) return; syncRail(id);
    if (ring) { Stage.scene.remove(ring); ring.geometry.dispose(); }
    var ph = phaseOf(info);
    selected = u; var ub = new T.Box3().setFromObject(u); ring = makeRing(ub); Stage.scene.add(ring);
    var where = { lab: 'Lab', pilot: 'Pilot', production: 'Production' }[info.scene];
    card.querySelector('.kicker').textContent = where + ' · ' + (ph ? ph.name : info.scene === 'lab' ? 'Lab services' : 'Plant services');
    setOptions(info);
    card.querySelector('.io').textContent = ioText(info);
    card.querySelector('.ev .tag').textContent = info.evidence || '';
    card.querySelector('h3').textContent = info.name;
    card.querySelector('.role').textContent = info.role;
    card.querySelector('.size').textContent = 'Generic equipment drawing for illustration. Not an LAE design.';
    card.hidden = false; lastFocus = from || doc.activeElement; selectedId = id; doc.body.classList.add('focused');
    showPlates(u); if (window.AO) AO.setOn(false);
    CameraRig.focusOn(u, performance.now(), !!tour); if (!tour) card.querySelector('.close').focus();
    kick();
  }

  var tour = null, DWELL = 5200;
  function stepLabel(id) { var ph = phaseOf(D.units[id]); return ph ? ph.name : 'Services'; }
  function syncRail(id) {
    var u = id && D.units[id], el = u && doc.querySelector('.rail a[data-scene="' + u.scene + '"]');
    doc.querySelectorAll('.rail a').forEach(function (a) { a.classList.toggle('tour-at', !!el && a === el); });
  }
  function tourShow() {
    clearTimeout(tour.timer); var id = tour.ids[tour.i];
    select(id, doc.getElementById('t-tour'));
    var nav = card.querySelector('.tour-nav'); nav.hidden = false;
    card.querySelector('.tour-n').textContent = 'Walk-through · ' + stepLabel(id);
    card.querySelector('.tour-steps').innerHTML = tour.ids.map(function (k, i) {
      var gap = i > 0 && stepLabel(k) !== stepLabel(tour.ids[i - 1]);
      return '<i class="' + (i < tour.i ? 'done' : i === tour.i ? 'at' : '') + (gap ? ' gap' : '') + '"></i>';
    }).join('');
    var pb = card.querySelector('[data-tour="pause"]'), rd = reduced(); setPressed(pb, tour.paused, ['Pause', 'Play']);
    pb.hidden = false; pb.disabled = rd; pb.setAttribute('aria-disabled', rd ? 'true' : 'false'); if (rd) pb.removeAttribute('aria-pressed'); var why = card.querySelector('.tour-why'); if (why) why.hidden = !rd;
    if (rd) { pb.textContent = 'Auto-play off'; pb.title = 'Not available while Motion is off: steps advance only with Next, Prev or the arrow keys.'; } else pb.removeAttribute('title');
    syncRail(id);
    if (!reduced() && !tour.paused && tour.i < tour.ids.length - 1) tour.timer = setTimeout(function () { tourStep(1); }, DWELL);
  }
  function tourStep(d) { if (!tour) return; tour.i = Math.min(tour.ids.length - 1, Math.max(0, tour.i + d)); tourShow(); }
  function tourGo(i) { if (!tour) return; tour.i = i; tourShow(); }
  function tourPause() { if (!tour || reduced()) return; tour.paused = !tour.paused; tourShow(); }
  function tourStart() {
    var scene = (world.byName[lastScene] || {}).name || 'lab';
    var ids = (D.tour[scene] || []).filter(function (k) { return D.units[k] && world.units.some(function (u) { return u.userData.unitId === k; }); });
    if (!ids.length) return;
    tour = { ids: ids, i: 0, timer: 0, paused: false }; doc.body.classList.add('touring'); setPressed(doc.getElementById('t-tour'), true, ['Walk through', 'Stop walk']); tourShow();
  }
  function tourStop() {
    if (!tour) return; clearTimeout(tour.timer); tour = null; syncRail(null); doc.body.classList.remove('touring');
    card.querySelector('.tour-nav').hidden = true; setPressed(doc.getElementById('t-tour'), false, ['Walk through', 'Stop walk']);
  }

  function closeCard() { doc.body.classList.remove('focused');
    if (card.hidden) return;
    tourStop();
    card.hidden = true; selected = null;
    if (ring) { Stage.scene.remove(ring); ring.geometry.dispose(); ring = null; }
    showPlates(null); syncRail(null); if (window.AO) AO.setOn(true);
    CameraRig.unfocus(performance.now());
    var back = lastFocus, uid = selectedId, t0 = performance.now();
    function shown(el) { return el && doc.contains(el) && !el.hidden && el.getClientRects().length > 0; }
    function target(late) {
      if (shown(back)) return back;
      var pin = uid && pinLayer.querySelector('.pin[data-unit="' + uid + '"]:not([hidden])'); if (shown(pin)) return pin;
      if (!late) return null;
      var sec = sections[current] && sections[current].el, btn = sec && uid && sec.querySelector('[data-unit="' + uid + '"]'); return shown(btn) ? btn : null;
    }
    var set = null;
    (function refocus() {
      var a = doc.activeElement, idle = !a || a === doc.body || card.contains(a) || !shown(a) || a === set, el = target(performance.now() - t0 > 2500);
      if (!idle) return;
      if (el && el !== a && el.focus) { el.focus({ preventScroll: true }); set = el; }
      if (performance.now() - t0 < 4500 && card.hidden) setTimeout(refocus, 60);
    })();
    kick();
  }

  function camCmd(c) { var ok = c === 'in' ? CameraRig.zoom(1 / 1.2) : c === 'out' ? CameraRig.zoom(1.2) : c === 'home' ? CameraRig.home() : (CameraRig.orbit(c === 'left' ? 40 : -40, 0), CameraRig.focused()); kick(); return ok; }

  function setPressed(btn, on, labels) { btn.setAttribute('aria-pressed', on ? 'true' : 'false'); if (labels) btn.textContent = on ? labels[1] : labels[0]; }
  function wireControls() {
    var bFlow = doc.getElementById('t-flow'), bDark = doc.getElementById('t-dark'), bExp = doc.getElementById('t-explode'), bMotion = doc.getElementById('t-motion'), bReset = doc.getElementById('t-reset');
    function syncFlow() { var on = flowOn && !Stage.explodeTarget() && !Stage.explodeMoving() && !exploding;
      Flow.setOn(on); LabApparatus.setFlow(on); if (window.PlantLAE && PlantLAE.setLit) PlantLAE.setLit(on); if (Stage.shadows) Stage.shadows(); doc.querySelectorAll('.stream-note').length && setStream(optState.stream); }
    Stage.onExplodeEnd(function () { syncFlow(); kick(); });
    bFlow.addEventListener('click', function () { flowOn = !flowOn; setPressed(bFlow, flowOn); syncFlow(); kick(); });
    bDark.addEventListener('click', function () { var on = !Stage.isDark(); dissolve(); Stage.dark(on); setPressed(bDark, on); root.classList.toggle('dark', on); kick(); });
    bExp.addEventListener('click', function () { var on = !Stage.explodeTarget(); exploding = on; Stage.explode(on, reduced() ? 0 : 1100); setPressed(bExp, on, ['Explode', 'Reassemble']); syncFlow(); if (ring) closeCard(); kick(); });
    bMotion.addEventListener('click', function () { motionPref = reduced(); applyMotion(); });
    var bWalls = doc.getElementById('t-walls');
    function setWalls(on) { LAEWalls.set(on); bWalls.setAttribute('aria-pressed', on ? 'false' : 'true'); bWalls.textContent = on ? 'Hide walls' : 'Show walls'; kick(); }
    bWalls.addEventListener('click', function () { setWalls(!LAEWalls.shown()); });
    bReset.addEventListener('click', function () {
      tourStop(); closeCard(); setWalls(true); Stage.explode(false, 0); setPressed(bExp, false, ['Explode', 'Reassemble']); exploding = false; syncFlow();
      if (Stage.isDark()) { Stage.dark(false); setPressed(bDark, false); root.classList.remove('dark'); }
      window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); kick();
    });
    doc.getElementById('t-tour').addEventListener('click', function () { if (tour) closeCard(); else tourStart(); });
    doc.addEventListener('click', function (e) {
      var tb = e.target.closest('[data-tour]');
      if (tb) {
        var a = tb.dataset.tour;
        if (a === 'stop') closeCard(); else if (a === 'pause') tourPause(); else if (a === 'reset') tourGo(0); else tourStep(a === 'next' ? 1 : -1);
        return;
      }
      var cb = e.target.closest('[data-cam]'); if (cb) { camCmd(cb.dataset.cam); return; }
      var rp = e.target.closest('[data-route]'); if (rp) { window.__laeOpt('route', rp.dataset.route); return; }
      var sp = e.target.closest('[data-stream]'); if (sp) { window.__laeOpt('stream', sp.dataset.stream); return; }
      var t = e.target.closest('[data-unit],[data-goto],.close'); if (!t) return;
      if (t.classList.contains('close')) return closeCard();
      if (tour && t.dataset.unit) tourStop();
      if (t.dataset.goto) { var s = doc.querySelector('[data-view="' + t.dataset.goto + '"]'); s.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' }); var first = t.dataset.first; if (first) setTimeout(function () { select(first, t); }, reduced() ? 400 : 1400); return; }
      select(t.dataset.unit, t);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeCard(); if (roomOn) leaveRoom(performance.now()); }
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '');
      var mod = e.ctrlKey || e.metaKey || e.altKey;
      if (!typing && !mod && !roomOn && CameraRig.focused() && (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_')) { e.preventDefault(); camCmd(e.key === '-' || e.key === '_' ? 'out' : 'in'); }
      if (!typing && !mod && !roomOn && !tour && CameraRig.focused() && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !(e.target && e.target.closest && e.target.closest('.celltab'))) { e.preventDefault(); camCmd(e.key === 'ArrowRight' ? 'right' : 'left'); }
      if (tour && !(e.ctrlKey || e.metaKey || e.altKey) && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); tourStep(e.key === 'ArrowRight' ? 1 : -1); }
      if (tour && e.key === ' ' && e.target === doc.body) { e.preventDefault(); tourPause(); }
    });
    canvas.addEventListener('wheel', function (e) { if (!CameraRig.focused() || roomOn || e.ctrlKey) return; e.preventDefault(); CameraRig.zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1); kick(); }, { passive: false });
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; });
    window.addEventListener('pointermove', function (e) {
      if (!drag || !CameraRig.focused()) return;
      CameraRig.orbit(e.clientX - drag.x, e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; kick();
    });
    window.addEventListener('pointerup', function (e) {
      if (drag && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5 && e.target === canvas) {
        var r = canvas.getBoundingClientRect(), u = Stage.pick(e.clientX - r.left, e.clientY - r.top, r.width, r.height);
        if (u) select(u.userData.unitId, canvas); else closeCard();
      }
      drag = null;
    });
  }
  function applyMotion() {
    var r = reduced(); root.classList.toggle('reduced', r); CameraRig.setReduced(r);
    var b = doc.getElementById('t-motion'); b.textContent = r ? 'Motion off' : 'Motion on'; b.setAttribute('aria-pressed', r ? 'false' : 'true');
    if (tour) { clearTimeout(tour.timer); if (r) tour.paused = false; tourShow(); }
    kick();
  }

  function measure() {
    var mobile = mqMobile.matches;
    CameraRig.setLayout(canvas.clientWidth, canvas.clientHeight, mobile);
    CameraRig.compute(world);
    sections = Array.prototype.map.call(doc.querySelectorAll('section[data-view]'), function (el) { return { view: el.dataset.view, top: el.offsetTop, el: el }; });
    CameraRig.setSections(sections); kick();
  }
  var lastScene = null, cutTimer = 0, SCENE_NAME = { lab: 'Lab · bench scale', pilot: 'Pilot · skid scale', production: 'Production · plant scale' };
  function sceneCut(name) {
    var f = doc.getElementById('cut'), chip = doc.getElementById('scene-chip');
    chip.textContent = SCENE_NAME[name] || ''; chip.classList.add('on'); clearTimeout(cutTimer);
    cutTimer = setTimeout(function () { chip.classList.remove('on'); }, 1800);
    if (reduced()) return;
    f.classList.remove('fade'); void f.offsetWidth; f.classList.add('fade');
  }
  function dissolve() { if (reduced()) return; var f = doc.getElementById('cut'); f.classList.remove('fade'); void f.offsetWidth; f.classList.add('fade'); }
  var running = false, flowOn = true, exploding = false, flowAt = 0;
  var nearSigns = null, sp = new T.Vector3();
  function hideNearSigns() {
    if (!nearSigns || !nearSigns.length) { nearSigns = []; Stage.scene.traverse(function (o) { if (o.userData.nearHide) nearSigns.push(o); }); }
    var v = sections[current] ? sections[current].view : 'hero', wide = (v === 'overview' || roomOn) && !CameraRig.focused();
    nearSigns.forEach(function (s) { s.visible = wide; });
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(loop); } }
  function loop(now) {
    var st = CameraRig.update(window.scrollY, window.innerHeight, now);
    if (st.index !== current) {
      current = st.index; doc.body.dataset.view = sections[current].view;
      var jr = sections[current].el.dataset.journey || ''; doc.querySelectorAll('.rail a').forEach(function (a) { a.toggleAttribute('aria-current', a.dataset.scene === jr); if (a.dataset.scene === jr) a.setAttribute('aria-current', 'step'); });
      var su = selected && D.units[selected.userData.unitId], sv = sections[current].view;
      if (su && !((su.scene === 'pilot' && sv.indexOf('pilot') === 0) || (su.scene === 'production' && sv.indexOf('prod') === 0) || visibleIn(su, sv))) closeCard();
      if (roomOn) leaveRoom(now);
    }
    hideNearSigns();
    if (st.scene !== lastScene) { if (lastScene) sceneCut(st.scene); lastScene = st.scene; }
    Stage.focusScene(world.byName[st.scene]); if (Stage.heroFog) Stage.heroFog(sections[st.index] && sections[st.index].view === 'hero' && !CameraRig.focused());
    var anim = !exploding && !reduced(), moving = flowOn && anim;
    if (anim && now - flowAt > 30) { flowAt = now; Flow.tick(now, !moving); if (window.RouteGhost) RouteGhost.tick(now, !moving); LabApparatus.tick(now, false); if (st.scene === 'pilot' && window.PlantLAE && PlantLAE.spin) PlantLAE.spin('pilot'); Stage.invalidate(); }
    else if (!anim) { Flow.tick(now, true); if (LabApparatus.tick(now, true)) Stage.invalidate(); }
    if (window.AMR && AMR.tick(now, anim && st.scene === 'lab')) Stage.invalidate();
    var t0 = performance.now(), drew = Stage.render(now); if (drew) { stats.frames++; stats.ms += performance.now() - t0; placePins(); }
    if (st.animating || drew || anim) requestAnimationFrame(loop); else running = false;
  }

  function assembleWorld(lab, pilot, prod) {
    lab.name = 'lab'; lab.room = lab.root.children[0]; lab.z0 = -1.6;
    var root = new T.Group(), scenes = [lab, pilot, prod], units = [], byName = {};
    scenes.forEach(function (sc) {
      root.add(sc.root); byName[sc.name] = sc;
      sc.units.forEach(function (u) { u.traverse(function (o) { if (o.userData.unitId) { o.userData.scene = sc.name; o.userData.staged = !!(D.units[o.userData.unitId] || {}).stage; } }); units.push(u); });
    });
    return { root: root, scenes: scenes, byName: byName, units: units, stages: lab.stages, size: lab.size };
  }
  function buildWorld() { return assembleWorld(LabScene.build(), PlantScenes.pilot(new T.Vector3(80,0,0)), PlantScenes.production(new T.Vector3(240,0,0))); }
  function progress(message) { var label=doc.getElementById('load-3d'); if(label) label.textContent=message; }
  function yieldUI() { return new Promise(function(resolve) { setTimeout(resolve, 0); }); }
  async function buildWorldMobile() {
    progress('Loading Lab 3D…'); await yieldUI(); var lab=LabScene.build();
    progress('Loading Pilot 3D…'); await yieldUI(); var pilot=PlantScenes.pilot(new T.Vector3(80,0,0));
    progress('Loading Production 3D…'); await yieldUI(); var prod=PlantScenes.production(new T.Vector3(240,0,0));
    progress('Preparing interactive 3D…'); await yieldUI(); return assembleWorld(lab,pilot,prod);
  }
  async function start() {
    fillText();
    var mobile = mqMobile.matches;
    if (mobile) { window.AO = null; } // Keep full geometry; skip expensive screen-space AO on small devices.
    canvas.addEventListener('webglcontextlost', function () { root.classList.add('static-mode', 'no-webgl'); root.classList.remove('ready','loading3d'); });
    try {
    if (!window.THREE || !Stage.init(canvas, { mobile: mobile })) { root.classList.add('static-mode', 'no-webgl'); root.classList.remove('loading3d'); return; }
    world = mobile ? await buildWorldMobile() : buildWorld(); Stage.setWorld(world); if (window.RouteGhost) { var rg0 = []; world.root.traverse(function (o) { if (/^route-/.test(o.name)) rg0.push(o); }); RouteGhost.apply(rg0, true); }
    if (window.StaticMerge && world.byName.lab) { var dy = LabApparatus.dynamic(); StaticMerge.apply(world.byName.lab.units, { skip: new Set(dy.skip), own: new Set(dy.own) }, world.byName.lab.root, world.root); }
    makePins(); wireControls(); applyMotion(); setRoute(optState.route); setStream(optState.stream); measure();
    window.addEventListener('resize', measure); mqMobile.addEventListener('change', measure);
    mqReduce.addEventListener('change', function () { if (motionPref == null) applyMotion(); });
    window.addEventListener('scroll', kick, { passive: true });
    window.__lae = { stats: stats, camCmd: camCmd, select: select, close: closeCard, tour: function () { tourStart(); return tour && tour.ids; }, tourStep: tourStep, tourGo: tourGo, tourPause: tourPause, setDwell: function (ms) { DWELL = ms; }, tourState: function () { return tour && { i: tour.i, n: tour.ids.length, id: tour.ids[tour.i], paused: tour.paused }; }, world: world, renderer: Stage.renderer };
    root.classList.remove('loading3d'); root.classList.add('ready');
    } catch (error) { console.error('LAE 3D initialization failed', error); root.classList.add('static-mode', 'no-webgl'); root.classList.remove('ready','loading3d'); }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
