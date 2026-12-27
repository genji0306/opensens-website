window.PlantKit = (function () {
  'use strict';
  var T = THREE, V = T.Vector3, KM = window.DLKit.M, UP = new V(0, 1, 0), ZA = new V(0, 0, 1);
  function lin(hex) { return new T.Color(hex).convertSRGBToLinear(); }
  function mat(hex, rough, metal, extra) {
    var o = { color: lin(hex), roughness: rough, metalness: metal || 0, envMapIntensity: metal > 0.5 ? 1 : 0.5 };
    Object.keys(extra || {}).forEach(function (k) { o[k] = extra[k]; });
    return new T.MeshStandardMaterial(o);
  }
  var M = {
    concrete: mat(0xC3C7C1, 0.72), panel: mat(0xE9EBE7, 0.85), panelDark: mat(0xC4C8C3, 0.8),
    paint: mat(0xD9DDD8, 0.45, 0.1), frame: mat(0xA9AFB2, 0.45, 0.7), tank: mat(0xC3C9CB, 0.3, 0.85),
    steel: KM.steel(), dark: KM.graphite(), glass: KM.glass(), bag: mat(0xF3F2EC, 0.95), pallet: mat(0xB9A88A, 0.9),
    sky: new T.MeshBasicMaterial({ color: 0xFFFFFF }), window: new T.MeshBasicMaterial({ color: lin(0xE4F0F2) }),
    line: mat(0x9DB0B8, 0.34, 0.6), carrier: mat(0xB9BDB8, 0.85), kiln: mat(0xD3D6D2, 0.45, 0.5), motor: mat(0x7F8A8E, 0.5, 0.35),
    yellow: mat(0xE3B53E, 0.55, 0.1), teal: mat(0x01A592, 0.45, 0.1), grate: mat(0x8F969A, 0.6, 0.6), belt: mat(0x3B4144, 0.9),
    screen: KM.screen()
  };
  var G = {};
  function cached(k, f) { return G[k] || (G[k] = f()); }
  function sh(o, m, p) { o.castShadow = !m.transparent; o.receiveShadow = true; if (p) p.add(o); return o; }
  function v(p) { return p.isVector3 ? p : new V(p[0], p[1], p[2]); }

  function box(w, h, d, m, x, y, z, p) {
    var o = new T.Mesh(cached('b' + [w, h, d], function () { return new T.BoxGeometry(w, h, d); }), m);
    o.position.set(x || 0, (y || 0) + h / 2, z || 0); return sh(o, m, p);
  }
  function cyl(r, h, m, x, y, z, p, axis, rTop, seg) {
    var o = new T.Mesh(cached('c' + [r, h, rTop, seg], function () { return new T.CylinderGeometry(rTop == null ? r : rTop, r, h, seg || 24); }), m);
    if (axis === 'x') { o.rotation.z = -Math.PI / 2; o.position.set(x || 0, y || 0, z || 0); }
    else if (axis === 'z') { o.rotation.x = Math.PI / 2; o.position.set(x || 0, y || 0, z || 0); }
    else o.position.set(x || 0, (y || 0) + h / 2, z || 0);
    return sh(o, m, p);
  }
  function dome(r, m, y, flip, p, x, z, k) {
    var o = new T.Mesh(cached('d' + r, function () { return new T.SphereGeometry(r, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2); }), m);
    o.scale.y = k || 0.35; o.position.set(x || 0, y, z || 0); if (flip) o.rotation.x = Math.PI; return sh(o, m, p);
  }
  function ball(r, m, x, y, z, p) {
    var o = new T.Mesh(cached('s' + r, function () { return new T.SphereGeometry(r, 10, 8); }), m); o.position.set(x, y, z); return sh(o, m, p);
  }
  function torus(R, r, m, x, y, z, p, axis, arc) {
    var o = new T.Mesh(cached('t' + [R, r, arc], function () { return new T.TorusGeometry(R, r, 8, 28, arc || Math.PI * 2); }), m);
    o.position.set(x, y, z); if (axis === 'x') o.rotation.y = Math.PI / 2; else if (axis === 'y') o.rotation.x = Math.PI / 2; return sh(o, m, p);
  }
  function pyramid(w, h, m, x, y, z, p, wBot) {
    var o = new T.Mesh(new T.CylinderGeometry(w * 0.7071, (wBot || 0.16) * 0.7071, h, 4), m);
    o.rotation.y = Math.PI / 4; o.position.set(x || 0, (y || 0) + h / 2, z || 0); return sh(o, m, p);
  }
  function tube(a, b, r, m, p, seg, rTop) {
    a = v(a); b = v(b); var d = new V().subVectors(b, a), len = d.length();
    var o = new T.Mesh(new T.CylinderGeometry(rTop == null ? r : rTop, r, len, seg || 8), m);
    o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); return sh(o, m, p);
  }
  function bar(a, b, t, m, p, t2) {
    a = v(a); b = v(b); var d = new V().subVectors(b, a), len = d.length();
    var o = new T.Mesh(new T.BoxGeometry(t, len, t2 || t), m);
    o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize()); return sh(o, m, p);
  }

  function flange(at, dir, r, p, m) { var a = v(at), d = v(dir).clone().normalize(); tube(a.clone().addScaledVector(d, -r * 0.3), a.clone().addScaledVector(d, r * 0.3), r * 1.75, m || M.steel, p, 12); }
  function valve(at, dir, r, p) {
    var a = v(at), d = v(dir).clone().normalize(), stem = Math.abs(d.y) > 0.8 ? new V(0, 0, 1) : new V(0, 1, 0);
    ball(r * 1.7, M.paint, a.x, a.y, a.z, p);
    [-1, 1].forEach(function (s) { flange(a.clone().addScaledVector(d, s * r * 1.9), d, r, p); });
    var tip = a.clone().addScaledVector(stem, r * 4.2); tube(a, tip, r * 0.4, M.steel, p, 6);
    var w = new T.Mesh(cached('hw' + r, function () { return new T.TorusGeometry(r * 2.3, r * 0.32, 6, 14); }), M.teal);
    w.position.copy(tip); w.quaternion.setFromUnitVectors(ZA, stem); sh(w, M.teal, p);
  }
  function pipe(pts, r, p, o) {
    o = o || {}; pts = pts.map(v); var m = o.mat || M.steel, n = pts.length;
    for (var i = 0; i < n - 1; i++) { tube(pts[i], pts[i + 1], r, m, p, o.seg || 8); if (i > 0) ball(r * 1.15, m, pts[i].x, pts[i].y, pts[i].z, p); }
    if (o.flange !== false) { flange(pts[0], new V().subVectors(pts[1], pts[0]), r, p, m); flange(pts[n - 1], new V().subVectors(pts[n - 1], pts[n - 2]), r, p, m); }
    (o.valves || []).forEach(function (k) { k = Math.min(k, n - 2); valve(pts[k].clone().lerp(pts[k + 1], 0.5), new V().subVectors(pts[k + 1], pts[k]), r, p); });
    return p;
  }

  function handrail(len, p, x, y, z, along) {
    var g = new T.Group(), n = Math.max(1, Math.ceil(len / 1.6));
    for (var i = 0; i <= n; i++) box(0.04, 1.08, 0.04, M.frame, -len / 2 + len * i / n, 0, 0, g);
    box(len, 0.045, 0.045, M.frame, 0, 1.06, 0, g); box(len, 0.03, 0.03, M.frame, 0, 0.55, 0, g); box(len, 0.1, 0.012, M.yellow, 0, 0, 0, g);
    g.position.set(x || 0, y || 0, z || 0); if (along === 'z') g.rotation.y = Math.PI / 2; if (p) p.add(g); return g;
  }

  function platform(w, d, h, o) {
    o = o || {}; var g = new T.Group(), rails = o.rails || '';
    box(w, 0.05, d, M.grate, 0, h - 0.05, 0, g);
    [-1, 1].forEach(function (s) { box(w, 0.16, 0.08, M.frame, 0, h - 0.21, s * (d / 2 - 0.04), g); box(0.08, 0.16, d, M.frame, s * (w / 2 - 0.04), h - 0.21, 0, g); });
    if (o.legs !== false) {
      var nx = Math.max(1, Math.ceil(w / 4)), nz = Math.max(1, Math.ceil(d / 4));
      for (var i = 0; i <= nx; i++) for (var j = 0; j <= nz; j++) {
        if (i > 0 && i < nx && j > 0 && j < nz) continue;
        box(0.12, h - 0.2, 0.12, M.frame, -w / 2 + 0.06 + (w - 0.12) * i / nx, 0, -d / 2 + 0.06 + (d - 0.12) * j / nz, g);
      }
    }
    if (rails.indexOf('n') >= 0) handrail(w, g, 0, h, -d / 2 + 0.03); if (rails.indexOf('s') >= 0) handrail(w, g, 0, h, d / 2 - 0.03);
    if (rails.indexOf('w') >= 0) handrail(d, g, -w / 2 + 0.03, h, 0, 'z'); if (rails.indexOf('e') >= 0) handrail(d, g, w / 2 - 0.03, h, 0, 'z');
    return g;
  }

  function stairs(h, w) {
    w = w || 0.9; var g = new T.Group(), n = Math.round(h / 0.19), rise = h / n, going = 0.27, run = n * going;
    for (var i = 0; i < n; i++) box(going + 0.02, 0.035, w, M.grate, (i + 0.5) * going, (i + 1) * rise - 0.035, 0, g);
    [-1, 1].forEach(function (s) {
      var z = s * (w / 2 + 0.03);
      bar([0, 0.02, z], [run, h - 0.02, z], 0.06, M.frame, g, 0.2);
      bar([0, 1.02, z], [run, h + 1.02, z], 0.045, M.frame, g); bar([0, 0.55, z], [run, h + 0.55, z], 0.03, M.frame, g);
      for (var k = 0; k <= n; k += 4) box(0.04, 1.04, 0.04, M.frame, Math.min(k, n) * going, Math.min(k, n) * rise, z, g);
      box(0.04, 1.04, 0.04, M.frame, run, h, z, g);
    });
    g.userData.run = run; return g;
  }
  function ladder(h, cage) {
    var g = new T.Group();
    [-0.22, 0.22].forEach(function (x) { box(0.04, h + 1.0, 0.04, M.frame, x, 0, 0, g); });
    for (var y = 0.3; y < h; y += 0.3) box(0.44, 0.025, 0.025, M.frame, 0, y, 0, g);
    if (cage && h > 3) { for (var c = 2.3; c <= h + 0.9; c += 0.9) torus(0.36, 0.018, M.frame, 0, c, 0, g, 'y', Math.PI); [-0.36, 0, 0.36].forEach(function (x) { box(0.03, h - 1.4, 0.012, M.frame, x, 2.3, x ? 0 : 0.36, g); }); }
    return g;
  }
  function cableTray(len, y) {
    var g = new T.Group();
    box(len, 0.02, 0.4, M.frame, 0, y, 0, g); [-0.2, 0.2].forEach(function (z) { box(len, 0.09, 0.02, M.frame, 0, y, z, g); });
    for (var x = -len / 2 + 1; x < len / 2; x += 3) [-0.22, 0.22].forEach(function (z) { box(0.02, 0.9, 0.02, M.frame, x, y, z, g); });
    return g;
  }

  function pipeRack(len, h, w, o) {
    o = o || {}; var g = new T.Group(), n = Math.max(2, Math.round(len / 6) + 1);
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + len * i / (n - 1);
      [-1, 1].forEach(function (s) { box(0.2, h + 0.5, 0.2, M.frame, x, 0, s * w / 2, g); box(0.34, 0.03, 0.34, M.frame, x, 0, s * w / 2, g); });
      box(0.16, 0.2, w, M.frame, x, h - 0.2, 0, g); if (o.tiers > 1) box(0.16, 0.2, w, M.frame, x, h - 1.3, 0, g);
    }
    [-1, 1].forEach(function (s) { box(len, 0.12, 0.12, M.frame, 0, h + 0.38, s * w / 2, g); });
    (o.pipes || []).forEach(function (r, k, all) { var z = -w / 2 + 0.25 + (w - 0.5) * (all.length > 1 ? k / (all.length - 1) : 0.5); cyl(r, len, M.steel, 0, h + r, z, g, 'x', null, 10); });
    if (o.tray) { var tr = cableTray(len, h - 1.1); g.add(tr); }
    return g;
  }
  function bollard(p, x, z) { var g = new T.Group(); cyl(0.07, 0.95, M.yellow, 0, 0, 0, g, null, null, 10); cyl(0.11, 0.03, M.dark, 0, 0, 0, g, null, null, 10); ball(0.07, M.yellow, 0, 0.95, 0, g); g.position.set(x || 0, 0, z || 0); if (p) p.add(g); return g; }
  function carrier() { return window.AMR.build(); }
  function forklift() {
    var g = new T.Group();
    box(1.5, 0.55, 1.05, M.yellow, -0.1, 0.25, 0, g); box(0.5, 0.75, 1.05, M.motor, -0.75, 0.3, 0, g);
    [[-0.6, 0.28], [0.45, 0.33]].forEach(function (w) { [-1, 1].forEach(function (s) { cyl(w[1], 0.22, M.dark, w[0], w[1], s * 0.5, g, 'z', null, 16); }); });
    [-1, 1].forEach(function (s) { box(0.07, 2.2, 0.1, M.frame, 0.72, 0.1, s * 0.36, g); box(1.1, 0.045, 0.11, M.frame, 1.3, 0.08, s * 0.26, g); box(0.05, 1.5, 0.05, M.dark, -0.55, 0.8, s * 0.46, g); box(0.05, 1.45, 0.05, M.dark, 0.35, 0.8, s * 0.46, g); });
    box(0.07, 0.07, 0.8, M.frame, 0.72, 2.25, 0, g); box(0.06, 0.5, 0.85, M.frame, 0.78, 0.15, 0, g);
    box(1.05, 0.05, 1.0, M.dark, -0.1, 2.28, 0, g); box(0.45, 0.1, 0.45, M.dark, -0.25, 0.8, 0, g); box(0.1, 0.5, 0.45, M.dark, -0.47, 0.85, 0, g);
    cyl(0.16, 0.03, M.dark, 0.2, 1.1, 0, g, 'x', null, 12);
    return g;
  }

  function bags(nx, nz, levels) {
    var g = new T.Group();
    for (var i = 0; i < nx; i++) for (var j = 0; j < nz; j++) for (var l = 0; l < (levels || 1); l++) {
      var x = (i - (nx - 1) / 2) * 1.3, z = (j - (nz - 1) / 2) * 1.3, y = l * 1.22;
      box(1.15, 0.14, 1.15, M.pallet, x, y, z, g); box(0.95, 1.0, 0.95, M.bag, x, y + 0.14, z, g);
      [-1, 1].forEach(function (s) { box(0.06, 0.08, 0.03, M.bag, x + s * 0.4, y + 1.14, z, g); });
    }
    return g;
  }
  function palletRack(bays, levels) {
    var g = new T.Group(), bw = 2.8, lh = 1.75, len = bays * bw;
    for (var i = 0; i <= bays; i++) [-0.5, 0.5].forEach(function (z) { box(0.1, levels * lh + 0.4, 0.1, M.frame, -len / 2 + i * bw, 0, z, g); });
    for (var l = 1; l < levels; l++) [-0.5, 0.5].forEach(function (z) { box(len, 0.12, 0.06, M.yellow, 0, l * lh - 0.12, z, g); });
    for (var b = 0; b < bays; b++) for (var k = 0; k < levels; k++) [-0.65, 0.65].forEach(function (dx, q) {
      if ((b * 3 + k * 2 + q) % 7 === 5) return;
      var x = -len / 2 + (b + 0.5) * bw + dx, y = k * lh; box(1.1, 0.12, 1.1, M.pallet, x, y, 0, g); box(0.95, 1.0, 0.95, M.bag, x, y + 0.12, 0, g);
    });
    return g;
  }

  function room(w, d, h, o) {
    o = o || {}; var g = new T.Group(), t = 0.12;
    box(w, 0.06, d, M.panelDark, 0, 0, 0, g);
    [[w, 0, d / 2 - t / 2, 0], [w, 0, -d / 2 + t / 2, 0], [d, -w / 2 + t / 2, 0, 1], [d, w / 2 - t / 2, 0, 1]].forEach(function (s, k) {
      var wall = new T.Group(), L = s[0], solid = k === 1;
      box(L, solid ? h : 1.0, t, M.panel, 0, 0, 0, wall);
      if (!solid) {
        box(L, h - 2.15, t, M.panel, 0, 2.15, 0, wall); box(L - 0.3, 1.15, 0.03, M.glass, 0, 1.0, 0, wall);
        for (var x = -L / 2; x <= L / 2 + 0.01; x += L / Math.max(1, Math.round(L / 1.6))) box(0.07, 1.15, t, M.panelDark, Math.max(-L / 2 + 0.035, Math.min(L / 2 - 0.035, x)), 1.0, 0, wall);
      }
      wall.position.set(s[1], 0, s[2]); if (s[3]) wall.rotation.y = Math.PI / 2; g.add(wall);
    });
    box(0.95, 2.1, 0.05, M.panelDark, w / 2 - 0.9, 0, d / 2 + 0.01, g); box(0.04, 0.3, 0.04, M.steel, w / 2 - 1.25, 0.95, d / 2 + 0.05, g);
    box(w + 0.3, 0.14, d + 0.3, M.panelDark, 0, h, 0, g);
    box(1.4, 0.6, 0.9, M.paint, -w / 4, h + 0.14, 0, g); cyl(0.32, 0.04, M.dark, -w / 4, h + 0.74, 0, g, null, null, 16);
    if (o.desks) for (var i = 0; i < o.desks; i++) {
      var x = -w / 2 + 1.2 + i * 1.9; if (x > w / 2 - 2) break;
      box(1.6, 0.05, 0.7, M.paint, x, 0.72, -d / 2 + 0.6, g); box(0.05, 0.72, 0.6, M.frame, x - 0.7, 0, -d / 2 + 0.6, g); box(0.05, 0.72, 0.6, M.frame, x + 0.7, 0, -d / 2 + 0.6, g);
      if (o.screens) { var scr2 = box(0.9, 0.5, 0.02, M.screen, x, 0.95, -d / 2 + 0.4, g); scr2.castShadow = false; }
      else { box(0.5, 0.45, 0.45, M.paint, x - 0.3, 0.77, -d / 2 + 0.55, g); box(0.3, 0.2, 0.3, M.panelDark, x + 0.4, 0.77, -d / 2 + 0.55, g); }
    }
    return g;
  }
  function mcc(n) {
    var g = new T.Group(), w = 0.8;
    box(n * w + 0.1, 0.1, 0.65, M.dark, 0, 0, 0, g);
    for (var i = 0; i < n; i++) { var x = (i - (n - 1) / 2) * w; box(w - 0.02, 2.1, 0.6, M.panelDark, x, 0.1, 0, g); box(w - 0.1, 1.9, 0.02, M.paint, x, 0.2, 0.305, g); box(0.03, 0.3, 0.03, M.steel, x + w / 2 - 0.1, 1.0, 0.33, g); box(0.2, 0.12, 0.02, M.dark, x - 0.15, 1.75, 0.32, g); }
    return g;
  }

  function bund(w, d, h) {
    var g = new T.Group(); h = h || 0.6;
    box(w, 0.04, d, M.panelDark, 0, 0, 0, g);
    [-1, 1].forEach(function (s) { box(w, h, 0.2, M.concrete, 0, 0, s * (d / 2 - 0.1), g); box(0.2, h, d, M.concrete, s * (w / 2 - 0.1), 0, 0, g); });
    [-1, 1].forEach(function (s) { box(0.8, 0.04, 0.3, M.grate, w / 2 - 1.2, h * 0.5, d / 2 - 0.1 + s * 0.42, g); }); box(0.8, 0.04, 0.34, M.grate, w / 2 - 1.2, h, d / 2 - 0.1, g);
    return g;
  }

  function hall(W, D, H, bay, o) {
    o = o || {}; var g = new T.Group(), fl = new T.Mesh(new T.PlaneGeometry(W, D), M.concrete), ns = function (m) { m.castShadow = false; return m; };
    fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
    ns(box(W, H, 0.2, M.panel, 0, 0, -D / 2, g)); ns(box(W, 1.2, 0.24, M.panelDark, 0, 0, -D / 2 + 0.02, g));
    ns(box(W - 1, 1.3, 0.04, M.window, 0, H - 3.4, -D / 2 + 0.13, g));
    [-1, 1].forEach(function (s) { ns(box(0.24, 1.2, D, M.panelDark, s * (W / 2 - 0.02), 0, 0, g)); ns(box(0.3, 0.06, D, M.frame, s * (W / 2 - 0.02), 1.2, 0, g)); });
    for (var x = -W / 2 + bay; x < W / 2 - 0.1; x += bay) {
      box(0.3, H, 0.3, M.frame, x, 0, -D / 2 + 0.3, g); ns(box(0.04, 1.3, 0.06, M.frame, x, H - 3.4, -D / 2 + 0.16, g));
      ns(box(0.25, 0.5, 2.2, M.frame, x, H - 0.6, -D / 2 + 1.3, g));
      var sk = new T.Mesh(cached('sk' + D, function () { return new T.PlaneGeometry(1.6, D * 0.8); }), M.sky); sk.rotation.x = Math.PI / 2; sk.position.set(x - bay / 2, H - 0.02, 0); g.add(sk);
    }
    ns(box(W, 0.4, 0.3, M.frame, 0, H - 0.4, -D / 2 + 0.3, g));
    for (var z = -D / 2 + bay; z < D / 2 - 0.1; z += bay) [-1, 1].forEach(function (s) { box(0.3, 1.5, 0.3, M.frame, s * (W / 2 - 0.3), 0, z, g); });
    (o.doors || []).forEach(function (dx) {
      ns(box(4.6, 5, 0.1, M.panelDark, dx, 0, -D / 2 + 0.14, g)); for (var y = 0.5; y < 5; y += 0.5) ns(box(4.6, 0.03, 0.02, M.frame, dx, y, -D / 2 + 0.2, g));
      ns(box(5, 0.25, 0.3, M.frame, dx, 5, -D / 2 + 0.2, g));
    });
    if (o.crane != null) {
      var cy = H - 2.7;
      [-1, 1].forEach(function (s) { ns(box(W - 1, 0.3, 0.3, M.frame, 0, cy, s * (D / 2 - 0.55), g)); });
      [-1, 1].forEach(function (s) { box(0.35, 0.7, D - 0.9, M.yellow, o.crane + s * 0.7, cy + 0.3, 0, g); box(2.2, 0.4, 0.5, M.motor, o.crane, cy + 0.3, s * (D / 2 - 0.55), g); });
      var cz = o.craneZ || 0; box(1.5, 0.45, 1.2, M.motor, o.crane, cy + 1.0, cz, g);
      cyl(0.015, 2.2, M.dark, o.crane, cy - 1.9, cz, g, null, null, 6); box(0.3, 0.35, 0.16, M.yellow, o.crane, cy - 2.25, cz, g);
    }
    return g;
  }

  return { M: M, V: V, box: box, cyl: cyl, dome: dome, ball: ball, torus: torus, pyramid: pyramid, tube: tube, bar: bar, pipe: pipe, valve: valve, flange: flange,
    handrail: handrail, platform: platform, stairs: stairs, ladder: ladder, cableTray: cableTray, pipeRack: pipeRack, bollard: bollard, carrier: carrier,
    forklift: forklift, bags: bags, palletRack: palletRack, room: room, mcc: mcc, bund: bund, hall: hall };
})();
