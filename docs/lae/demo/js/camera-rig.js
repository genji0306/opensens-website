window.CameraRig = (function () {
  'use strict';
  var T = THREE, V = T.Vector3;
  var views = {}, sections = [], layout = { w: 1, h: 1, mobile: false }, focus = null, reduced = false, idle = true, tw = null;

  function ease(t) { return t * t * (3 - 2 * t); }
  function ease2(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function fit(box, dir, pad, fov) {
    var c = box.getCenter(new V()), vf = T.MathUtils.degToRad(fov || 34), asp = layout.w / layout.h;
    var tH = Math.tan(vf / 2) * asp * (layout.mobile ? 0.9 : 0.58), tV = Math.tan(vf / 2) * (layout.mobile ? 0.4 : 0.78);
    var f = dir.clone().normalize(), right = new V().crossVectors(new V(0, 1, 0), f).normalize(), up = new V().crossVectors(f, right), d = 0, p = new V();
    for (var i = 0; i < 8; i++) {
      p.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(c);
      d = Math.max(d, p.dot(f) + Math.abs(p.dot(right)) / tH, p.dot(f) + Math.abs(p.dot(up)) / tV);
    }
    return { pos: c.clone().addScaledVector(f, d * (pad || 1)), target: c };
  }
  function boxOf(o) {
    o.updateWorldMatrix(true, true); var b = new T.Box3(), v = new V();
    o.traverse(function (m) { var g = m.geometry, pa = g && g.attributes && g.attributes.position; if (!pa) return;
      for (var q = m; q && q !== o.parent; q = q.parent) if (q.userData.overlay || q.name === 'bench-glow') return;
      for (var i = 0; i < pa.count; i++) b.expandByPoint(v.fromBufferAttribute(pa, i).applyMatrix4(m.matrixWorld)); });
    return b;
  }

  var W = null;
  function compute(world) {
    W = world;
    var all = new T.Box3(); Object.keys(world.stages).forEach(function (k) { all.union(boxOf(world.stages[k])); });
    var cas = world.units.filter(function (u) { return u.userData.unitId === 'hx-rack'; })[0], cb = boxOf(cas), cc = cb.getCenter(new V());
    var near = layout.mobile ? 1.9 : 1;
    views.hero = { pos: new V(cc.x - 0.6, cc.y + 0.32, cc.z + 1.45 * near), target: new V(cc.x + 0.42, cc.y - 0.04, cc.z - 0.25), fov: 36 };
    var ac = all.getCenter(new V()), m = layout.mobile ? 1.6 : 1;
    var ob = all.clone(); ob.min.y = 0; ob.max.y = Math.min(ob.max.y, 2.3);
    views.overview = fit(ob, new V(layout.mobile ? 0.12 : 0.26, layout.mobile ? 0.8 : 0.52, 1), layout.mobile ? 1.1 : 0.94, 38); views.overview.fov = 38;
    Object.keys(world.stages).forEach(function (k) {
      var b = boxOf(world.stages[k]); b.min.y = Math.max(b.min.y, 0.6);
      var v = fit(b, world.stages[k].userData.viewDir || new V(0.3, 0.36, 1), 1.12, 34); v.target.y = Math.max(v.target.y, 1.05); v.fov = 34;
      var az = world.stages[k].userData.aisleZ;
      if (az != null && v.pos.z > az) { var d0 = v.pos.distanceTo(v.target), dir = v.pos.clone().sub(v.target).normalize(), d1 = Math.max(1.2, (az - v.target.z) / dir.z);
        v.pos = v.target.clone().addScaledVector(dir, d1); v.fov = Math.min(64, 2 * T.MathUtils.radToDeg(Math.atan(Math.tan(T.MathUtils.degToRad(17)) * d0 / d1))); }
      views[k] = v;
    });
    var sepB = new T.Box3(); ['rackA', 'column', 'rackB'].forEach(function (k) { if (world.stages[k]) sepB.union(boxOf(world.stages[k])); }); sepB.min.y = Math.max(sepB.min.y, 0.6);
    views.sep = fit(sepB, new V(0.42, 0.5, 1), 1.0, 36); views.sep.fov = 36; views.sep.target.y = Math.max(views.sep.target.y, 1.0);
    var lim = world.size.w / 2 - 0.6;
    views.next = { pos: new V(all.max.x + 1.0 * m, 4.6 + 0.8 * (m - 1), ac.z + 5.8 * m), target: new V(ac.x - 1.5, 0.6, ac.z - 0.5), fov: 38 };
    views.next.pos.x = Math.min(views.next.pos.x, lim);
    Object.keys(views).forEach(function (k) { views[k].scene = 'lab'; });
    plantViews(world);
  }
  function tag(v, scene, fov) { v.scene = scene; v.fov = fov || 34; return v; }
  function plantViews(world) {
    function sceneBox(name, line) {
      var b = new T.Box3(); world.units.forEach(function (u) { if (u.userData.scene === name && (!line || u.userData.staged)) b.union(boxOf(u)); }); return b;
    }
    function unitBox(id) { return boxOf(world.units.filter(function (u) { return u.userData.unitId === id; })[0]); }
    var bp = sceneBox('pilot', true), bq = sceneBox('production'), bl = sceneBox('production', true);
    function unitsBox(ids) { var b = new T.Box3(); ids.forEach(function (id) { b.union(unitBox(id)); }); return b; }
    var mob = layout.mobile;
    var rp = boxOf(world.byName.pilot.room), rq = boxOf(world.byName.production.room); rp.max.y = Math.min(rp.max.y, 3); rq.max.y = Math.min(rq.max.y, 6);
    views.pilot = tag(fit(rp, new V(-0.34, mob ? 0.95 : 0.6, 1), mob ? 1.0 : 0.74), 'pilot', 34);
    views['pilot-line'] = tag(fit(unitsBox(['p-prep', 'p-sx', 'p-clm', 'p-grp']), new V(-0.3, 0.85, 1), 0.95), 'pilot', 36);
    views['pilot-bay'] = tag(fit(unitsBox(['p-bay', 'p-recA', 'p-recB']), new V(0.3, 0.95, -0.85), 0.95), 'pilot', 36);
    views['pilot-fin'] = tag(fit(unitsBox(['p-solid', 'p-kiln', 'p-pack', 'p-qc']), new V(-0.45, 0.95, 1), 0.92), 'pilot', 36);
    views.prod = tag(fit(rq, new V(-0.55, mob ? 1.0 : 0.7, 1), mob ? 1.0 : 0.86), 'production', 30);
    views['prod-line'] = tag(fit(unitsBox(['q-prep', 'q-sx', 'q-clm', 'q-grp']), new V(-0.3, 0.85, 1), 0.95), 'production', 36);
    views['prod-bay'] = tag(fit(unitsBox(['q-bay', 'q-recA', 'q-recB']), new V(0.35, 1.05, 0.9), 0.95), 'production', 36);
    views['prod-fin'] = tag(fit(unitsBox(['q-solid', 'q-dryer', 'q-kiln', 'q-pack', 'q-qc']), new V(-0.45, 0.95, 1), 0.92), 'production', 36);
    views.strategy = tag(fit(bq, new V(0.05, 1.8, 0.7), 0.95), 'production');
    views.contact = tag(fit(bq, new V(-0.75, 0.6, 0.95), 0.9), 'production');
  }
  function offsets() {
    var w = layout.w, h = layout.h;
    if (document.body.classList.contains('roomview')) return [0, layout.mobile ? Math.round(h * 0.04) : 0];
    if (layout.mobile) return [0, Math.round(focus ? Math.max(0, h * 0.23 - 60) : h * 0.2)];
    if (!focus) return [Math.round(-w * 0.19), 0];
    var touring = document.body.classList.contains('touring') || document.body.classList.contains('focused') || document.body.classList.contains('roomview'), left = touring ? 0 : Math.min(w * 0.36, 500);
    var free = (left + (w - 340 - 90)) / 2; return [Math.round(w / 2 - free), 0];
  }
  function setLayout(w, h, mobile) {
    layout = { w: w, h: h, mobile: mobile };
    Stage.resize(w, h); offTo = offsets(); offCur = offTo.slice(); Stage.viewOffset(w, h, offCur[0], offCur[1]);
  }

  var offCur = null, offTo = null;
  function reOffset() { offTo = offsets(); if (reduced || !offCur) { offCur = offTo.slice(); Stage.viewOffset(layout.w, layout.h, offCur[0], offCur[1]); } }
  function stepOffset() {
    if (!offTo || !offCur || (offCur[0] === offTo[0] && offCur[1] === offTo[1])) return false;
    for (var i = 0; i < 2; i++) { var d = offTo[i] - offCur[i]; offCur[i] = Math.abs(d) < 1 ? offTo[i] : offCur[i] + d * 0.12; }
    Stage.viewOffset(layout.w, layout.h, Math.round(offCur[0]), Math.round(offCur[1])); return true;
  }
  function setSections(list) { sections = list; }
  function setReduced(on) { reduced = on; }

  function lerpView(a, b, t) {
    return { pos: a.pos.clone().lerp(b.pos, t), target: a.target.clone().lerp(b.target, t), fov: (a.fov || 34) + ((b.fov || 34) - (a.fov || 34)) * t, scene: b.scene };
  }

  function scrollView(y, vh) {
    var i = 0, mid = y + vh * 0.5;
    for (var k = 0; k < sections.length; k++) if (sections[k].top <= (reduced ? mid : y + 1)) i = k;
    var a = views[sections[i].view], nxt = sections[i + 1];
    if (reduced || !nxt) return { v: a, index: i };
    var span = nxt.top - sections[i].top, t = Math.min(1, Math.max(0, (y - sections[i].top) / span));
    var bt = ease(Math.min(1, Math.max(0, (t - 0.3) / 0.7)));
    var b = views[nxt.view];
    if (a.scene !== b.scene) return { v: bt < 0.5 ? a : b, index: i };
    return { v: bt === 0 ? a : lerpView(a, b, bt), index: i };
  }

  function apply(v, now) {
    var cam = Stage.camera, p = v.pos.clone();
    if (idle && !reduced && v === views.hero) { var s = now / 1000; p.x += Math.sin(s * 0.35) * 0.05; p.y += Math.sin(s * 0.5) * 0.015; }
    cam.position.copy(p); if (cam.fov !== v.fov) { cam.fov = v.fov || 34; cam.updateProjectionMatrix(); }
    cam.lookAt(v.target); Stage.invalidate();
  }
  function update(y, vh, now) {
    var s = scrollView(y, vh), v = s.v;
    if (focus) v = focusView();
    if (tw) {
      var t = Math.min(1, (now - tw.t0) / tw.ms), e = ease2(t), lv = lerpView(tw.from, v, e);
      lv.target = tw.from.target.clone().lerp(v.target, ease2(Math.min(1, t * 1.7)));
      v = lv;
      if (tw.arc) {
        var k = Math.sin(Math.PI * e) * tw.arc, back = v.pos.clone().sub(v.target).normalize();
        v.pos.addScaledVector(back, k); v.pos.y += k * 0.35;
      }
      if (t >= 1) tw = null;
    }
    apply(v, now); var gliding = stepOffset();
    var sv = sections[s.index] && sections[s.index].view;
    if (window.__laeOverhead) window.__laeOverhead(!!focus || sv !== 'prod-bay');
    if (window.__laeSigns) window.__laeSigns(!focus && !/^(feed|sep|bay|finish|qc|rackA|column|rackB|pilot-line|pilot-bay|prod-line|prod-bay)$/.test(sv || ''));
    return { index: s.index, scene: s.v.scene, animating: gliding || !!tw || (!reduced && idle && s.v === views.hero) };
  }

  function focusView() {
    var f = focus, d = new V(Math.sin(f.az) * Math.cos(f.el), Math.sin(f.el), Math.cos(f.az) * Math.cos(f.el));
    return { pos: f.target.clone().addScaledVector(d, f.dist), target: f.target, fov: 34 };
  }

  var ray = new T.Raycaster();
  function blocker(o, unit) {
    if (!o.isMesh || o.isSprite || o.userData.overlay || o.userData.partition) return false;
    var m = o.material; if (m && m.transparent && m.opacity < 0.12) return false;
    for (var q = o; q; q = q.parent) { if (!q.visible) return false; if (q === unit || q === unit.userData.host) return false; }
    return true;
  }
  function clearView(f, unit) {
    var best = null; ray.camera = Stage.camera;
    [f.el, 0.55, 0.8, 1.05].some(function (el) {
      var d = new V(Math.sin(f.az) * Math.cos(el), Math.sin(el), Math.cos(f.az) * Math.cos(el));
      ray.set(f.target, d); ray.far = f.dist + 0.3;
      var hit = ray.intersectObjects(Stage.scene.children, true).filter(function (h) { return h.distance > 0.05 && blocker(h.object, unit); })[0];
      if (!hit) { best = { el: el, dist: f.dist }; return true; }
      if (!best || hit.distance > best.hit) best = { el: el, dist: Math.max(1.1, hit.distance - 0.3), hit: hit.distance };
      return false;
    });
    f.el = best.el; f.dist = best.dist;
  }
  function visBox(o) { o.updateWorldMatrix(true, true); var b = new T.Box3(); o.traverseVisible(function (m) { if (m.isMesh) b.expandByObject(m); }); return b.isEmpty() ? boxOf(o) : b; }

  var CAM_HINT = { 'q-recA': { el: 0.78 }, 'q-recB': { el: 0.62 }, 'q-solid': { el: 0.62, azOff: -0.55 }, 'q-ed': { mel: 0.14 }, 'q-rdx': { mel: 0.14 }, 'p-solid': { el: 0.5 },
    'p-clm': { el: 0.5 }, 'q-grp': { el: 0.5, azOff: 0.15 } };
  function focusOn(unit, now, step) {
    var b = visBox(unit), r = b.getBoundingSphere(new T.Sphere()).radius;
    var cam = Stage.camera, from = { pos: cam.position.clone(), target: cam.getWorldDirection(new V()).multiplyScalar(3).add(cam.position), fov: cam.fov };
    var sz = b.getSize(new V()), rr = Math.min(r, Math.max(sz.x, sz.z) * 0.34 + sz.y * 0.16); if (layout.mobile) rr = Math.max(rr, sz.y * 0.42);
    var vf = T.MathUtils.degToRad(34), dist = Math.max(layout.mobile ? 2.2 : 1.8, rr / Math.sin(vf / 2) * (layout.mobile ? 2.5 : layout.w < 1000 ? 1.8 : 1.45));
    var fr = new V(0, 0, 1).applyQuaternion(unit.getWorldQuaternion(new T.Quaternion())), az = Math.atan2(fr.x, fr.z) + (unit.userData.azOff != null ? unit.userData.azOff : 0.38);
    var hint = CAM_HINT[unit.userData.unitId] || {}; if (hint.azOff != null) az = Math.atan2(fr.x, fr.z) + hint.azOff;
    var el0 = layout.mobile && hint.mel != null ? hint.mel : hint.el != null ? hint.el : 0.32;
    var was = focus; uncut(); focus = { target: b.getCenter(new V()), dist: dist, az: az, el: el0 }; clearView(focus, unit); cutaway(unit, focus); focus.home = [focus.az, focus.el, focus.dist];
    if (was && step) from = { pos: cam.position.clone(), target: was.target.clone(), fov: cam.fov };
    reOffset();
    tw = reduced ? null : { from: from, t0: now, ms: step ? 1500 : 900, arc: step ? Math.min(6, Math.max(0.4, from.pos.distanceTo(focus.target) * 0.18)) : 0 };
  }

  var cut = [];
  function cutaway(unit, f) {
    var sc = unit.userData.scene; if (!W || !sc || sc === 'lab') return;
    var d = new V(Math.sin(f.az) * Math.cos(f.el), Math.sin(f.el), Math.cos(f.az) * Math.cos(f.el)), pos = f.target.clone().addScaledVector(d, f.dist);
    var cam = new T.PerspectiveCamera(40, layout.w / layout.h, 0.2, 2000); cam.position.copy(pos); cam.lookAt(f.target); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    var fr = new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)), ub = boxOf(unit);
    W.units.forEach(function (u) {
      if (u === unit || u.userData.scene !== sc || !u.visible || u.userData.proxy) return;
      var b = boxOf(u), c = b.getCenter(new V());
      if (!fr.intersectsBox(b) || ub.intersectsBox(b)) return;
      var along = c.clone().sub(pos).dot(d.clone().negate()), tgt = f.dist;
      if (along > 0 && along < tgt - 1.0 && c.clone().sub(f.target).dot(d) > 0.8) { u.visible = false; if (u.userData.contact) u.userData.contact.visible = false; cut.push(u); }
    });
    if (cut.length && Stage.shadows) Stage.shadows();
  }
  function uncut() { if (!cut.length) return; cut.forEach(function (u) { u.visible = true; if (u.userData.contact) u.userData.contact.visible = true; }); cut = []; if (Stage.shadows) Stage.shadows(); }

  function view(target, dist, az, el, now) {
    var cam = Stage.camera, from = { pos: cam.position.clone(), target: cam.getWorldDirection(new V()).multiplyScalar(3).add(cam.position), fov: cam.fov };
    focus = { target: target.clone(), dist: dist, az: az, el: el }; reOffset();
    tw = reduced ? null : { from: from, t0: now, ms: 1200, arc: 0 };
  }
  function unfocus(now) {
    uncut();
    if (!focus) return;
    var cam = Stage.camera; var from = focusView(); focus = null; reOffset();
    tw = reduced ? null : { from: { pos: cam.position.clone(), target: from.target, fov: cam.fov }, t0: now, ms: 900 };
  }
  function orbit(dx, dy) {
    if (!focus) return;
    focus.az -= dx * 0.008; focus.el = Math.min(1.2, Math.max(0.2, focus.el + dy * 0.006)); Stage.invalidate();
  }

  function zoom(k) {
    if (!focus) return false; if (!focus.d0) focus.d0 = focus.dist;
    focus.dist = Math.min(focus.d0 * 2.2, Math.max(focus.d0 * 0.45, focus.dist * k)); Stage.invalidate(); return true;
  }
  function home() { if (!focus || !focus.home) return false; focus.az = focus.home[0]; focus.el = focus.home[1]; focus.dist = focus.home[2]; Stage.invalidate(); return true; }

  return { boxOf: boxOf,
    view: view, compute: compute, setLayout: setLayout, setSections: setSections, setReduced: setReduced, update: update,
    focusOn: focusOn, unfocus: unfocus, orbit: orbit, zoom: zoom, home: home, focused: function () { return !!focus; },
    focusState: function () { return focus && { az: focus.az, el: focus.el, dist: focus.dist }; },
    setIdle: function (on) { idle = on; }, views: views
  };
})();
