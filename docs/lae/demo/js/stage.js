window.Stage = (function () {
  'use strict';
  var T = THREE;
  var renderer, scene, camera, env, key, hemi, fill, rim, world, dirty = true, tweens = [], darkOn = false, explodeK = 0;
  var BG = { plant: new T.Color(0xE4E7E2), dark: new T.Color(0x0C1113) };

  function environment() {
    var s = new T.Scene();
    function grey(v, side) { var m = new T.MeshBasicMaterial({ side: side }); m.color.setScalar(v); return m; }
    s.add(new T.Mesh(new T.BoxGeometry(10, 6, 10), grey(0.2, T.BackSide)));
    var fl = new T.Mesh(new T.PlaneGeometry(10, 10), grey(0.08, T.DoubleSide)); fl.rotation.x = -Math.PI / 2; fl.position.y = -2.9; s.add(fl);
    function panel(w, h, x, y, z, ry, rx, v) { var p = new T.Mesh(new T.PlaneGeometry(w, h), grey(v, T.DoubleSide)); p.position.set(x, y, z); p.rotation.set(rx || 0, ry || 0, 0); s.add(p); }
    [-1.8, 0, 1.8].forEach(function (z) { panel(6, 0.5, 0, 2.95, z, 0, Math.PI / 2, 4.2); });
    panel(3, 2.5, 4.9, 0.6, 1, -Math.PI / 2, 0, 2.2); panel(2, 1.6, -4.9, 0.6, 1.5, Math.PI / 2, 0, 0.9); panel(6, 0.25, 0, 0.2, -4.9, 0, 0, 1.4);
    var pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.035); pm.dispose();
    return rt.texture;
  }

  function init(canvas, opts) {
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
    } catch (e) { return false; }
    if (!renderer.getContext()) return false;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.mobile ? 1.25 : 2));
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.86;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
    scene = new T.Scene(); scene.background = BG.plant.clone(); scene.fog = new T.Fog(BG.plant.getHex(), 16, 42);
    env = environment(); scene.environment = env;
    hemi = new T.HemisphereLight(0xffffff, 0xd2d6cf, 0.34); scene.add(hemi);
    fill = new T.DirectionalLight(0xdbe6ff, 0.3); scene.add(fill); scene.add(fill.target);
    rim = new T.DirectionalLight(0xffffff, 0.5); scene.add(rim); scene.add(rim.target);
    key = new T.DirectionalLight(0xfffaf2, 1.6); key.position.set(-2.5, 10, 4.5); key.castShadow = true;
    var sz = opts.mobile ? 1024 : 4096; key.shadow.mapSize.set(sz, sz);
    var c = key.shadow.camera; c.left = -10; c.right = 10; c.top = 7; c.bottom = -7; c.near = 1; c.far = 30;
    key.shadow.bias = -0.0003; key.shadow.normalBias = 0.018; key.shadow.radius = 4;
    scene.add(key); scene.add(key.target);
    camera = new T.PerspectiveCamera(34, 1, 0.05, 1500);
    if (window.AO) AO.init(renderer);
    return true;
  }

  var current = null;
  function focusScene(sc) {
    if (!sc || sc === current) return; current = sc;
    world.scenes.forEach(function (s) { s.root.visible = s === sc; });
    var c = sc.root.position.clone().add(new T.Vector3(sc.cx || 0, 0, sc.z0 || 0)), e = sc.size.w * 0.55;
    key.position.set(c.x - e * 0.45, e * 0.8 + 5, c.z + e * 0.5); key.target.position.copy(c);
    fill.position.set(c.x + e * 0.6, e * 0.4 + 2, c.z + e * 0.9); fill.target.position.copy(c);
    rim.position.set(c.x + e * 0.2, e * 0.6 + 3, c.z - e * 0.9); rim.target.position.copy(c);
    applyLook();
    camera.near = { lab: 0.05, pilot: 0.2, production: 0.35 }[sc.name] || 0.05; camera.far = { lab: 300, pilot: 900, production: 1500 }[sc.name] || 1500; camera.updateProjectionMatrix();
    if (window.AO && AO.setSceneOff) AO.setSceneOff(sc.name === 'lab');
    if (window.AO) AO.setLook({ lab: 0.3, pilot: 0.6, production: 1.3 }[sc.name] || 0.3, 0.9);
    key.shadow.radius = sc.name === 'lab' ? 9 : 7;
    var cam = key.shadow.camera; cam.left = -e; cam.right = e; cam.top = e * 0.7; cam.bottom = -e * 0.7; cam.far = e * 4 + 30; cam.updateProjectionMatrix();
    scene.fog.near = sc.size.w * 3; scene.fog.far = sc.size.w * 10;
    renderer.shadowMap.needsUpdate = true; dirty = true;
  }
  var backdrop = null, heroAO = false, heroHide = null;
  function makeBackdrop() {
    var u = world.units.filter(function (q) { return q.userData.unitId === 'hx-rack'; })[0]; if (!u) return null;
    var b = new T.Box3().setFromObject(u), c = document.createElement('canvas'); c.width = 4; c.height = 256; var g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#F7F9FA'); gr.addColorStop(0.7, '#EEF2F4'); gr.addColorStop(1, '#E6EBEE'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
    var m = new T.Mesh(new T.PlaneGeometry(9, 4.2), new T.MeshBasicMaterial({ map: t, fog: false, toneMapped: false }));
    m.position.set((b.min.x + b.max.x) / 2 + 1.2, b.min.y + 1.0, b.min.z - 0.012); m.userData.overlay = true; m.raycast = function () {}; m.visible = false; scene.add(m); return m;
  }
  function heroFog(on) {
    if (!current || current.name !== 'lab') on = false;
    if (on && !backdrop) backdrop = makeBackdrop();
    if (backdrop && backdrop.visible !== on) { backdrop.visible = on; dirty = true; }
    if (!heroHide) { heroHide = []; world.root.traverse(function (o) { if (o.userData.heroHide) heroHide.push(o); }); }
    heroHide.forEach(function (o) { if (o.visible === on) { o.visible = !on; dirty = true; } });
    if (window.AO) { if (on && AO.isOn()) { AO.setOn(false); dirty = true; } else if (!on && heroAO) { AO.setOn(true); dirty = true; } heroAO = on; }
  }
  function applyLook() { if (window.Look && current) { var L = Look.apply(current.name, darkOn, { renderer: renderer, scene: scene, hemi: hemi, key: key, fill: fill, rim: rim }); if (edgeMat) edgeMat.opacity = L.edges; } }
  function setWorld(w) { world = w; scene.add(w.root); w.root.updateMatrixWorld(true); if (window.Contact) Contact.add(w); if (window.Look) Look.prepare(w); if (window.AO) AO.collect(w.root); renderer.shadowMap.needsUpdate = true; dirty = true; }
  function resize(w, h) { renderer.setSize(w, h, false); if (window.AO) { var db = renderer.getDrawingBufferSize(new T.Vector2()); AO.setSize(db.x, db.y); } camera.aspect = w / h; camera.updateProjectionMatrix(); dirty = true; }
  function viewOffset(w, h, dx, dy) {
    if (dx || dy) camera.setViewOffset(w, h, dx, dy, w, h); else camera.clearViewOffset();
    dirty = true;
  }

  function tween(ms, step, done) {
    var t0 = performance.now();
    if (ms <= 0) { step(1); if (done) done(); dirty = true; return; }
    tweens.push({ t0: t0, ms: ms, step: step, done: done });
  }
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function tick(now) {
    if (!tweens.length) return false;
    tweens = tweens.filter(function (tw) {
      var t = Math.min(1, (now - tw.t0) / tw.ms); tw.step(ease(t));
      if (t >= 1) { if (tw.done) tw.done(); return false; }
      return true;
    });
    dirty = true; return true;
  }
  function render(now) {
    var moving = tick(now);
    if (moving && explodeK > 0 && explodeK < 1) renderer.shadowMap.needsUpdate = true;
    if (!dirty) return false;
    renderer.render(scene, camera); if (window.AO) AO.render(renderer, scene, camera, world && world.root); dirty = false; return true;
  }

  var parts = null;
  function collectParts() {
    parts = [];
    world.units.forEach(function (u) {
      if (u.parent && u.parent.userData && hasUnitAncestor(u.parent)) return;
      u.updateMatrixWorld(true);
      var cw = new T.Box3().setFromObject(u).getCenter(new T.Vector3()), meshes = [];
      u.traverse(function (o) { if (o.isMesh) meshes.push(o); });
      var entry = { unit: u, y0: u.position.y, items: [] };
      meshes.forEach(function (m) {
        if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
        var c = m.geometry.boundingBox.getCenter(new T.Vector3()).applyMatrix4(m.matrix), cp = m.parent.worldToLocal(cw.clone());
        var d = c.sub(cp); d.y = Math.max(d.y, 0) * 1.4;
        entry.items.push({ m: m, p0: m.position.clone(), d: d.multiplyScalar(0.9) });
      });
      parts.push(entry);
    });
  }
  function hasUnitAncestor(o) { for (var p = o; p; p = p.parent) if (p.userData && p.userData.unitId) return true; return false; }
  function applyExplode(k) {
    explodeK = k;
    parts.forEach(function (e) {
      e.unit.position.y = e.y0 + 0.3 * k;
      e.items.forEach(function (it) { it.m.position.copy(it.p0).addScaledVector(it.d, k); });
    });
  }
  var explodeTo = 0, explodeTw = null, explodeEnd = null;
  function explode(on, ms) {
    if (!parts) collectParts();
    var from = explodeK, to = on ? 1 : 0; explodeTo = to;
    if (explodeTw) { tweens = tweens.filter(function (q) { return q !== explodeTw; }); explodeTw = null; }
    tween(ms, function (t) { applyExplode(from + (to - from) * t); }, function () { applyExplode(to); explodeTw = null; renderer.shadowMap.needsUpdate = true; if (explodeEnd) explodeEnd(to); });
    if (ms > 0) explodeTw = tweens[tweens.length - 1];
  }

  var edges = false, edgeMat = null;
  function lit() {
    var list = []; world.scenes.forEach(function (sc) { sc.root.children.forEach(function (c) { if (c !== sc.room) list.push(c); }); }); return list;
  }
  function buildEdges() {
    edges = true;
    var lm = edgeMat = new T.LineBasicMaterial({ color: 0x2FD6C1, transparent: true, opacity: 0.38, depthWrite: false }), cache = new Map();
    lit().forEach(function (c) {
      c.traverse(function (o) {
        if (!o.isMesh || o.isInstancedMesh || o.userData.edge || o.userData.overlay) return;
        var eg = cache.get(o.geometry); if (!eg) { eg = new T.EdgesGeometry(o.geometry, 28); cache.set(o.geometry, eg); }
        var l = new T.LineSegments(eg, lm); l.visible = false; l.renderOrder = 3; l.raycast = function () {};
        o.add(l); o.userData.edge = l;
      });
    });
    if (window.AO) AO.collect(world.root);
  }
  function dark(on) {
    if (!edges) buildEdges();
    darkOn = on;
    lit().forEach(function (u) { u.traverse(function (o) { if (o.isMesh && o.userData.edge) o.userData.edge.visible = on; }); });
    applyLook();
    if (window.Flow) window.Flow.setDark(on);
    renderer.shadowMap.needsUpdate = true; dirty = true;
  }

  var ray = new T.Raycaster(), ndc = new T.Vector2(); ray.params.Line.threshold = 0.002;
  function pick(x, y, w, h) {
    ndc.set(x / w * 2 - 1, -(y / h) * 2 + 1); ray.setFromCamera(ndc, camera);
    var hits = ray.intersectObjects(world.units, true);
    for (var i = 0; i < hits.length; i++) {
      var shown = true; for (var q = hits[i].object; q; q = q.parent) if (!q.visible) shown = false; if (!shown) continue;
      for (var o = hits[i].object; o; o = o.parent) if (o.userData.unitId) return o;
    }
    return null;
  }
  function project(v3, w, h) {
    var v = v3.clone().project(camera);
    return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, front: v.z < 1 };
  }

  return {
    init: init, setWorld: setWorld, focusScene: focusScene, heroFog: heroFog, resize: resize, viewOffset: viewOffset, render: render, tween: tween,
    explode: explode, dark: dark, pick: pick, project: project,
    get camera() { return camera; }, get scene() { return scene; }, get renderer() { return renderer; },
    invalidate: function () { dirty = true; }, shadows: function () { renderer.shadowMap.needsUpdate = true; dirty = true; },
    isDark: function () { return darkOn; }, isExploded: function () { return explodeK > 0.5; }, explodeTarget: function () { return explodeTo === 1; }, explodeMoving: function () { return !!explodeTw; }, onExplodeEnd: function (fn) { explodeEnd = fn; }
  };
})();
