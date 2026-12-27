(function () {
  'use strict';
  var T = THREE, P = window.PlantKit, PS = window.PlantScenes, box = P.box, cyl = P.cyl;
  function lin(h) { return new T.Color(h).convertSRGBToLinear(); }
  function mat(h, r, m, ex) { var o = { color: lin(h), roughness: r, metalness: m || 0 }; Object.keys(ex || {}).forEach(function (k) { o[k] = ex[k]; }); return new T.MeshStandardMaterial(o); }
  function ns(m) { m.castShadow = false; return m; }
  function floor(w, d, m, x, z, g) { var f = new T.Mesh(new T.PlaneGeometry(w, d), m); f.rotation.x = -Math.PI / 2; f.position.set(x, 0, z); f.receiveShadow = true; g.add(f); return f; }

  var PM = {
    floor: mat(0xE6EAED, 0.55), wall: mat(0xF5F7F9, 0.7), trim: mat(0xDDE3E8, 0.55), white: mat(0xF0F3F5, 0.45, 0.15),
    door: mat(0xD8DFE4, 0.55, 0.3), teal: mat(0x01A592, 0.45, 0.1), acrylic: mat(0xE4F1F4, 0.05, 0.05, { transparent: true, opacity: 0.32, depthWrite: false }),
    sky: new T.MeshBasicMaterial({ color: lin(0xF4FAFB) })
  };
  var QM = {
    floor: mat(0xA9B1B7, 0.62), yard: mat(0xB4BABE, 0.85), wall: mat(0xD3DAE0, 0.7, 0.15), wallLow: mat(0x8E99A1, 0.65, 0.2),
    steel: mat(0x56708A, 0.48, 0.35), tank: mat(0xC2CACF, 0.4, 0.35), smoke: mat(0x4E5A62, 0.2, 0.3, { transparent: true, opacity: 0.6 }), grate: mat(0x5E666B, 0.6, 0.5),
    slab: mat(0x9AA3A9, 0.75), paint: mat(0xC4CBCF, 0.5, 0.15), cab: mat(0x0E7C70, 0.45, 0.2), yellow: mat(0xE1AE24, 0.5, 0.1), dark: mat(0x2D3337, 0.7, 0.2), win: new T.MeshBasicMaterial({ color: lin(0xC9D6DC) })
  };

  PS.pilotShell = function (W, D, H, cx, cz) {
    var g0 = new T.Group(), g = new T.Group(), x0 = cx - W / 2, x1 = cx + W / 2, zb = cz - D / 2, zf = cz + D / 2;
    g0.userData.walls = g; g.name = 'pilot-walls';
    floor(W, D, PM.floor, cx, cz, g0);
    ns(box(W, 0.02, 0.35, PM.teal, cx, 0.005, zf - 0.18, g0)); ns(box(0.35, 0.02, D, PM.teal, x0 + 0.18, 0.005, cz, g0));
    ns(box(W, H, 0.18, PM.wall, cx, 0, zb, g)); ns(box(W, 0.9, 0.22, PM.trim, cx, 0, zb + 0.02, g));
    ns(box(W - 2, 0.9, 0.04, PM.sky, cx, H - 1.6, zb + 0.11, g));
    ns(box(0.18, H, D, PM.wall, x1, 0, cz, g)); ns(box(0.22, 0.9, D, PM.trim, x1 - 0.02, 0, cz, g));
    var dz = cz - D * 0.12, dw = 4.2, dh = 4.0, open = 2.4;
    ns(box(0.06, dh - open, dw, PM.door, x1 - 0.12, open, dz, g)); for (var y = open + 0.25; y < dh; y += 0.25) ns(box(0.02, 0.02, dw, PM.trim, x1 - 0.16, y, dz, g));
    ns(box(0.4, 0.45, dw + 0.5, PM.trim, x1 - 0.32, dh, dz, g)); [-1, 1].forEach(function (s) { ns(box(0.16, dh, 0.16, PM.white, x1 - 0.2, 0, dz + s * (dw / 2 + 0.1), g)); });
    ns(box(0.04, open, dw, PM.sky, x1 - 0.09, 0, dz, g));
    for (var x = x0 + 3; x < x1 - 1; x += W / Math.round(W / 6)) { box(0.16, H, 0.16, PM.white, x, 0, zb + 0.2, g); ns(box(0.12, 0.22, 1.6, PM.white, x, H - 0.22, zb + 0.95, g)); }
    ns(box(W, 0.12, 1.8, PM.trim, cx, H, zb + 0.8, g)); ns(box(0.12, 0.3, 1.8, PM.white, x0, H - 0.18, zb + 0.8, g));
    ns(box(1.8, 0.12, D, PM.trim, x1 - 0.8, H, cz, g));
    return g0;
  };

  PS.prodShell = function (W, D, H, cx, cz, yard) {
    var g0 = new T.Group(), g = g0, ov = new T.Group(), x0 = cx - W / 2, x1 = cx + W / 2, zb = cz - D / 2, zf = cz + D / 2, bay = 10;
    g0.userData.overhead = ov;
    floor(W, D, QM.floor, cx, cz, g);
    var Y = yard, yw = Y.x1 - Y.x0, yd = Y.z1 - Y.z0; [[Y.x0, x0, Y.z0, Y.z1], [x1, Y.x1, Y.z0, Y.z1], [x0, x1, zf, Y.z1], [x0, x1, Y.z0, zb]].forEach(function (r) {
      if (r[1] - r[0] > 0.1 && r[3] - r[2] > 0.1) { var f = floor(r[1] - r[0], r[3] - r[2], QM.yard, (r[0] + r[1]) / 2, (r[2] + r[3]) / 2, g); f.position.y = -0.02; } });
    var gw = new T.Group(); gw.name = 'production-walls'; g0.userData.walls = gw;
    ns(box(W, H, 0.3, QM.wall, cx, 0, zb, gw)); ns(box(W, 2.2, 0.34, QM.wallLow, cx, 0, zb + 0.02, gw));
    [H * 0.45, H * 0.78].forEach(function (y) { ns(box(W - 4, 1.2, 0.04, QM.win, cx, y, zb + 0.18, gw)); });
    for (var rx = x0 + 1.2; rx < x1; rx += 2.4) ns(box(0.08, H - 2.2, 0.06, QM.wallLow, rx, 2.2, zb + 0.17, gw));
    [x0, x1].forEach(function (x) { ns(box(0.3, 1.6, D, QM.wallLow, x, 0, cz, gw)); });
    for (var x = x0; x <= x1 + 0.01; x += bay) {
      [zb + 0.4, zf].forEach(function (z) { box(0.5, H, 0.5, QM.steel, x, 0, z, g); box(0.9, 0.06, 0.9, QM.dark, x, 0, z, g); });
      ns(box(0.4, 0.9, D, QM.steel, x, H - 0.9, cz, ov)); ns(box(0.3, 1.4, 0.3, QM.steel, x, H, cz, ov));
    }
    for (var z = zb + bay; z < zf; z += bay) [x0, x1].forEach(function (xe) { box(0.5, H, 0.5, QM.steel, xe, 0, z, g); });
    [zb + 0.4, zf].forEach(function (z) { ns(box(W, 0.7, 0.4, QM.steel, cx, H - 0.7, z, g)); });
    var cy = H - 3.2; [zb + 1.2, zf - 0.8].forEach(function (z) { ns(box(W - 1, 0.5, 0.4, QM.steel, cx, cy, z, g)); });
    g = ov;
    [cx - W * 0.18, cx + W * 0.3].forEach(function (gx, i) {
      [-0.8, 0.8].forEach(function (s) { box(0.45, 1.0, D - 2, QM.yellow, gx + s, cy + 0.5, cz + 0.2, g); });
      [zb + 1.2, zf - 0.8].forEach(function (z) { box(2.6, 0.6, 0.7, QM.dark, gx, cy + 0.5, z, g); });
      var tz = cz + (i ? -6 : 4); box(2.2, 0.8, 1.8, QM.dark, gx, cy + 1.5, tz, g); cyl(0.03, 4.5, QM.dark, gx, cy - 3.0, tz, g, null, null, 6); box(0.5, 0.5, 0.3, QM.yellow, gx, cy - 3.5, tz, g);
    });
    return g0;
  };

  PS.restyle = function (root, map, skip) {
    root.traverse(function (o) {
      if (!o.isMesh || o.userData.overlay) return;
      for (var q = o; q; q = q.parent) { if (skip && skip(q)) return; }
      if (Array.isArray(o.material)) o.material = o.material.map(function (m) { return map.get(m) || m; });
      else if (map.has(o.material)) o.material = map.get(o.material);
    });
  };
  PS.PM = PM; PS.QM = QM; PS.mat = mat;
})();
