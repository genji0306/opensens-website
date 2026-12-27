(function () {
  'use strict';
  var P = window.PlantKit, T = THREE, V = P.V, M = P.M, box = P.box, cyl = P.cyl, dome = P.dome, tube = P.tube, bar = P.bar, pyramid = P.pyramid, torus = P.torus;
  function v3(x, y, z) { return new V(x, y, z); }
  function ringPosts(g, r, y, n, hgt) { for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2; box(0.035, hgt, 0.035, M.frame, Math.cos(a) * r, y, Math.sin(a) * r, g); } }

  function skid(w, d, o) {
    o = o || {}; var g = new T.Group(), h = 0.2;
    [-1, 1].forEach(function (s) { box(w, h, 0.14, M.frame, 0, 0, s * (d / 2 - 0.07), g); box(0.14, h, d, M.frame, s * (w / 2 - 0.07), 0, 0, g); });
    for (var x = -w / 2 + 0.8; x < w / 2 - 0.4; x += 0.9) box(0.08, h - 0.02, d - 0.2, M.frame, x, 0, 0, g);
    box(w - 0.04, 0.015, d - 0.04, M.grate, 0, h, 0, g);
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.16, 0.12, 0.03, M.yellow, sx * (w / 2 - 0.25), h * 0.3, sz * (d / 2 + 0.015), g); }); });
    if (o.frame) {
      var H = o.frame, x1 = w / 2 - 0.06, z1 = d / 2 - 0.06;
      [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.1, H, 0.1, M.frame, sx * x1, h, sz * z1, g); }); box(0.1, 0.1, d, M.frame, sx * x1, h + H - 0.1, 0, g); });
      [-1, 1].forEach(function (sz) { box(w, 0.1, 0.1, M.frame, 0, h + H - 0.1, sz * z1, g); });
      box(w, 0.08, 0.08, M.frame, 0, h + H * 0.5, -z1, g);
      bar([-x1, h, -z1], [-x1 + Math.min(H, w / 2), h + H * 0.5, -z1], 0.06, M.frame, g); bar([x1, h, -z1], [x1 - Math.min(H, w / 2), h + H * 0.5, -z1], 0.06, M.frame, g);
    }
    g.userData.deck = h + 0.015; return g;
  }

  function tank(r, h, o) {
    o = o || {}; var g = new T.Group(), leg = o.leg == null ? 0.6 : o.leg, top = leg + h, k = 0.35, f = Math.max(0.75, Math.min(1.6, r));
    function ty(q) { return top + k * Math.sqrt(Math.max(0, r * r - q * q)); }
    cyl(r, h, M.tank, 0, leg, 0, g); dome(r, M.tank, top, false, g); dome(r, M.tank, leg, true, g);
    [0.22, 0.78].forEach(function (q) { cyl(r * 1.008, 0.05, M.steel, 0, leg + h * q, 0, g); });
    if (o.skirt) cyl(r * 0.97, leg, M.paint, 0, 0, 0, g);
    else for (var i = 0; i < 4; i++) { var a = i * Math.PI / 2 + Math.PI / 4, lx = Math.cos(a) * r * 0.93, lz = Math.sin(a) * r * 0.93; box(0.12 * f, leg + 0.3, 0.12 * f, M.frame, lx, 0, lz, g); box(0.28 * f, 0.03, 0.28 * f, M.frame, lx, 0, lz, g); }
    var by = Math.max(0.12, leg - k * r - 0.22);
    cyl(0.07 * f, leg - k * r - by + 0.05, M.steel, 0, by, 0, g, null, null, 10); cyl(0.12 * f, 0.03, M.steel, 0, by, 0, g, null, null, 12);
    var mq = r * 0.55; cyl(0.28 * f, 0.16, M.tank, -mq, ty(mq) - 0.06, 0, g, null, null, 16); cyl(0.31 * f, 0.04, M.dark, -mq, ty(mq) + 0.1, 0, g, null, null, 16);
    [[0.5, -0.45], [0.15, 0.62]].forEach(function (n) { var q = Math.hypot(n[0], n[1]) * r; cyl(0.06 * f, 0.24, M.steel, n[0] * r, ty(q) - 0.04, n[1] * r, g, null, null, 10); cyl(0.1 * f, 0.03, M.steel, n[0] * r, ty(q) + 0.2, n[1] * r, g, null, null, 12); });
    cyl(0.07 * f, 0.3, M.steel, 0, leg + 0.3, r + 0.08, g, 'z', null, 10); cyl(0.12 * f, 0.03, M.steel, 0, leg + 0.3, r + 0.23, g, 'z', null, 12);
    if (o.drive) {
      var y0 = ty(0) - 0.03; cyl(0.2 * f, 0.26, M.frame, 0, y0, 0, g, null, null, 12); box(0.42 * f, 0.3 * f, 0.36 * f, M.paint, 0, y0 + 0.26, 0, g);
      cyl(0.16 * f, 0.5 * f, M.motor, 0, y0 + 0.26 + 0.3 * f, 0, g, null, null, 16); cyl(0.17 * f, 0.08, M.dark, 0, y0 + 0.26 + 0.8 * f, 0, g, null, null, 16);
    }
    var gx = r * 0.76; box(0.035, h * 0.7, 0.035, M.glass, gx, leg + h * 0.15, gx, g);
    [0.15, 0.85].forEach(function (q) { box(0.12, 0.03, 0.03, M.steel, gx - 0.05, leg + h * q, gx - 0.05, g); });
    if (o.ladder) { var l = P.ladder(ty(r * 0.9) + 0.1, true); l.rotation.y = -Math.PI / 2; l.position.set(-(r + 0.07), 0, 0); g.add(l); }
    if (o.rail) { var ry = ty(r * 0.88); torus(r * 0.88, 0.022, M.frame, 0, ry + 1.0, 0, g, 'y'); torus(r * 0.88, 0.015, M.frame, 0, ry + 0.5, 0, g, 'y'); ringPosts(g, r * 0.88, ry - 0.05, 8, 1.05); }
    g.userData.top = ty(0); g.userData.inlet = v3(0.5 * r, ty(0.67 * r) + 0.22, -0.45 * r); g.userData.outlet = v3(0, by, 0); g.userData.side = v3(0, leg + 0.3, r + 0.24);
    return g;
  }

  function flatTank(r, h) {
    var g = new T.Group();
    cyl(r + 0.15, 0.15, M.concrete, 0, 0, 0, g); cyl(r, h, M.tank, 0, 0.15, 0, g); cyl(r, 0.3, M.tank, 0, 0.15 + h, 0, g, null, 0.25);
    [0.3, 0.6, 0.98].forEach(function (q) { cyl(r * 1.008, 0.05, M.steel, 0, 0.15 + h * q, 0, g); });
    cyl(0.08, 0.35, M.steel, 0, h + 0.42, 0, g, null, null, 10); cyl(0.14, 0.05, M.steel, 0, h + 0.77, 0, g, null, null, 10);
    cyl(0.3, 0.14, M.tank, 0, 0.95, r + 0.02, g, 'z', null, 16); cyl(0.33, 0.04, M.dark, 0, 0.95, r + 0.1, g, 'z', null, 16);
    cyl(0.08, 0.3, M.steel, r * 0.6, 0.45, r * 0.8 + 0.1, g, 'z', null, 10); cyl(0.13, 0.03, M.steel, r * 0.6, 0.45, r * 0.8 + 0.25, g, 'z', null, 12);
    box(0.05, h * 0.8, 0.03, M.glass, -r * 0.72, 0.3, r * 0.72, g);
    var l = P.ladder(h + 0.3, true); l.rotation.y = -Math.PI / 2; l.position.set(-(r + 0.07), 0, 0); g.add(l);
    torus(r * 0.94, 0.02, M.frame, 0, h + 1.2, 0, g, 'y'); ringPosts(g, r * 0.94, h + 0.15, 8, 1.05);
    g.userData.outlet = v3(r * 0.6, 0.45, r * 0.8 + 0.27); g.userData.top = v3(0, h + 0.8, 0);
    return g;
  }

  function pump(s) {
    s = s || 1; var g = new T.Group();
    box(1.25, 0.12, 0.55, M.concrete, 0.05, 0, 0, g); box(1.12, 0.05, 0.44, M.frame, 0.05, 0.12, 0, g);
    cyl(0.21, 0.15, M.paint, -0.3, 0.42, 0, g, 'x', null, 20); cyl(0.07, 0.2, M.steel, -0.47, 0.42, 0, g, 'x', null, 10); cyl(0.12, 0.03, M.steel, -0.58, 0.42, 0, g, 'x', null, 12);
    cyl(0.06, 0.26, M.steel, -0.3, 0.58, 0, g, null, null, 10); cyl(0.105, 0.03, M.steel, -0.3, 0.83, 0, g, null, null, 12);
    cyl(0.09, 0.22, M.paint, -0.12, 0.42, 0, g, 'x', null, 12); box(0.17, 0.2, 0.2, M.yellow, 0.07, 0.3, 0, g); box(0.12, 0.25, 0.3, M.frame, -0.14, 0.17, 0, g);
    cyl(0.16, 0.46, M.motor, 0.39, 0.42, 0, g, 'x', null, 16); cyl(0.168, 0.09, M.dark, 0.66, 0.42, 0, g, 'x', null, 16); box(0.3, 0.26, 0.34, M.motor, 0.39, 0.17, 0, g); box(0.13, 0.09, 0.13, M.dark, 0.36, 0.57, 0, g);
    g.scale.setScalar(s); g.userData.suction = v3(-0.6 * s, 0.42 * s, 0); g.userData.discharge = v3(-0.3 * s, 0.86 * s, 0);
    return g;
  }

  function stageBank(n, cw, ch, cd, o) {
    o = o || {}; var g = new T.Group(), raise = o.raise == null ? 0.5 : o.raise, pitch = cw * 1.14, len = pitch * n, hy = raise + ch * 1.5, hz = cd * 0.3, hr = cw * 0.075;
    [-1, 1].forEach(function (s) { box(len + 0.3, 0.14, 0.12, M.frame, 0, raise - 0.14, s * cd * 0.36, g); });
    for (var q = 0; q <= n; q += 3) [-1, 1].forEach(function (s) { box(0.1, raise - 0.14, 0.1, M.frame, -len / 2 + pitch * Math.min(q, n), 0, s * cd * 0.36, g); });
    box(len + 0.5, 0.04, cd + 0.5, M.steel, 0, 0.02, 0, g);
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + pitch * (i + 0.5);
      box(cw, ch, cd, M.paint, x, raise, 0, g); box(cw + 0.03, 0.05, cd + 0.03, M.panelDark, x, raise + ch, 0, g);
      box(cw * 0.5, ch * 0.24, 0.012, M.glass, x, raise + ch * 0.48, cd / 2 + 0.007, g);
      cyl(cw * 0.11, 0.12, M.frame, x, raise + ch + 0.05, -cd * 0.18, g, null, null, 10); cyl(cw * 0.15, ch * 0.3, M.motor, x, raise + ch + 0.17, -cd * 0.18, g, null, null, 12);
      cyl(cw * 0.16, 0.04, M.dark, x, raise + ch * 1.3 + 0.17, -cd * 0.18, g, null, null, 12);
      tube([x, hy, hz], [x, raise + ch + 0.05, hz], hr * 0.6, M.steel, g, 6);
      cyl(hr * 0.7, 0.2, M.steel, x, raise + ch * 0.2, -cd / 2 - 0.08, g, 'z', null, 6);
      if (i < n - 1) { cyl(cw * 0.06, pitch - cw + 0.04, M.steel, x + pitch / 2, raise + ch * 0.25, cd * 0.3, g, 'x', null, 8); cyl(cw * 0.06, pitch - cw + 0.04, M.steel, x + pitch / 2, raise + ch * 0.75, -cd * 0.36, g, 'x', null, 8); }
    }
    cyl(hr, len, M.steel, 0, hy, hz, g, 'x', null, 10); cyl(hr, len, M.steel, 0, raise + ch * 0.2, -cd / 2 - 0.18, g, 'x', null, 10);
    g.userData.len = len; g.userData.top = raise + ch * 1.3 + 0.21; g.userData.header = v3(len / 2, hy, hz); g.userData.hr = hr;
    return g;
  }

  function filterPress(len, o) {
    o = o || {}; var g = new T.Group(), raise = o.raise || 0, s = o.s || 1, pz = s, x1 = len * 0.2, yb = raise + pz * 0.25;
    if (raise) {
      [-1, 1].forEach(function (sz) { box(len + 0.2, 0.16, 0.14, M.frame, 0, raise - 0.16, sz * pz * 0.5, g); [-1, 1].forEach(function (sx) { box(0.14, raise - 0.16, 0.14, M.frame, sx * (len / 2 - 0.1), 0, sz * pz * 0.5, g); }); });
      [-1, 1].forEach(function (sx) { box(0.1, 0.1, pz, M.frame, sx * (len / 2 - 0.1), raise * 0.5, 0, g); });
      pyramid(pz * 1.15, Math.min(0.9, raise * 0.5), M.paint, -len * 0.14, raise - 0.16 - Math.min(0.9, raise * 0.5), 0, g, 0.3);
    }
    box(0.3, pz * 1.5, pz * 1.25, M.paint, -len / 2 + 0.15, raise, 0, g); box(0.3, pz * 1.5, pz * 1.25, M.paint, len / 2 - 0.15, raise, 0, g);
    [-1, 1].forEach(function (sz) { box(len - 0.3, 0.14, 0.1, M.frame, 0, raise + pz * 0.95, sz * pz * 0.6, g); });
    for (var x = -len / 2 + 0.36; x < x1; x += 0.075) box(0.05, pz, pz, M.panelDark, x, yb, 0, g);
    box(0.12, pz * 1.06, pz * 1.06, M.paint, x1 + 0.08, yb - 0.03, 0, g);
    var rl = len / 2 - 0.3 - (x1 + 0.14); cyl(0.07 * s, rl, M.steel, x1 + 0.14 + rl / 2, yb + pz * 0.5, 0, g, 'x', null, 12); cyl(0.15 * s, Math.min(0.7, rl * 0.5), M.motor, len / 2 - 0.3 - Math.min(0.7, rl * 0.5) / 2, yb + pz * 0.5, 0, g, 'x', null, 14);
    cyl(0.08 * s, 0.26, M.steel, -len / 2 - 0.12, yb + pz * 0.5, 0, g, 'x', null, 10); cyl(0.14 * s, 0.03, M.steel, -len / 2 - 0.25, yb + pz * 0.5, 0, g, 'x', null, 12);
    box(len * 0.62, 0.1, 0.18, M.steel, -len * 0.14, raise + pz * 0.1, pz * 0.64, g); box(0.5, 0.6, 0.4, M.paint, len / 2 - 0.3, raise + pz * 1.5, 0, g);
    g.userData.feed = v3(-len / 2 - 0.27, yb + pz * 0.5, 0); g.userData.cake = v3(-len * 0.14, raise ? raise - 0.16 - Math.min(0.9, raise * 0.5) : 0.2, 0); g.userData.top = raise + pz * 1.5;
    return g;
  }

  function dryer(w, h, d) {
    var g = new T.Group(), n = Math.max(2, Math.round(w / 1.3)), dw = w / n;
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.12, 0.5, 0.12, M.frame, sx * (w / 2 - 0.15), 0, sz * (d / 2 - 0.15), g); }); });
    box(w, h, d, M.paint, 0, 0.5, 0, g); box(w + 0.06, 0.08, d + 0.06, M.panelDark, 0, 0.5 + h, 0, g);
    for (var i = 0; i < n; i++) { var x = -w / 2 + dw * (i + 0.5); box(dw - 0.12, h * 0.72, 0.04, M.panel, x, 0.5 + h * 0.14, d / 2 + 0.02, g); box(0.03, h * 0.3, 0.04, M.steel, x + dw * 0.32, 0.5 + h * 0.35, d / 2 + 0.06, g); }
    pyramid(Math.min(1.0, d * 0.6), 0.6, M.paint, -w * 0.32, 0.58 + h, 0, g, 0.3);
    cyl(0.2, 0.6, M.steel, w * 0.3, 0.58 + h, 0, g, null, null, 12); cyl(0.26, 0.03, M.steel, w * 0.3, 1.18 + h, 0, g, null, null, 12);
    cyl(0.4, 0.3, M.paint, w / 2 + 0.36, 1.0, 0, g, 'z', null, 20); box(0.3, 0.45, 0.28, M.paint, w / 2 + 0.12, 0.78, 0, g); cyl(0.14, 0.42, M.motor, w / 2 + 0.36, 1.0, 0.38, g, 'z', null, 12); box(0.7, 0.5, 0.5, M.frame, w / 2 + 0.36, 0, 0.1, g);
    g.userData.inlet = v3(-w * 0.32, 1.18 + h, 0); g.userData.outlet = v3(w / 2, 0.75, -d * 0.2); g.userData.exhaust = v3(w * 0.3, 1.21 + h, 0);
    return g;
  }

  function kiln(len, r, o) {
    o = o || {}; var g = new T.Group(), drum = new T.Group(), y0 = r + (o.lift || 1.5), sl = 0.035;
    function yc(x) { return y0 - sl * x; }
    cyl(r, len, M.kiln, 0, 0, 0, drum, 'x', null, 32);
    for (var hx = -len / 2 + 0.6; hx < len / 2 - 0.3; hx += Math.max(1.2, r * 2)) cyl(r * 1.012, 0.05, M.steel, hx, 0, 0, drum, 'x', null, 32);
    [-0.3, 0.3].forEach(function (f) { cyl(r + 0.13, 0.28, M.steel, f * len, 0, 0, drum, 'x', null, 32); });
    cyl(r + 0.24, 0.16, M.dark, 0.06 * len, 0, 0, drum, 'x', null, 32);
    [-0.5, 0.5].forEach(function (f) { cyl(r + 0.05, 0.12, M.steel, f * len, 0, 0, drum, 'x', null, 32); });
    drum.position.y = y0; drum.rotation.z = -sl; g.add(drum);
    var rr = Math.min(0.24, r * 0.3), ca = Math.cos(0.55), sa = Math.sin(0.55);
    [-0.3, 0.3].forEach(function (f) {
      var x = f * len, yk = yc(x), ry = yk - (r + 0.13 + rr) * ca, rz = (r + 0.13 + rr) * sa, pt = ry - rr - 0.18;
      box(1.3, Math.max(0.2, pt - 0.14), r * 2.7, M.concrete, x, 0, 0, g); box(1.1, 0.14, r * 2.5, M.frame, x, Math.max(0.2, pt - 0.14), 0, g);
      [-1, 1].forEach(function (s) { cyl(rr, 0.36, M.steel, x, ry, s * rz, g, 'x', null, 16); [-1, 1].forEach(function (e) { box(0.14, rr + 0.2, rr * 1.6, M.motor, x + e * 0.28, pt, s * rz, g); }); });
    });
    var gx = 0.06 * len, gy = yc(gx) - (r + 0.24 + 0.2) * Math.cos(1.0), gz = (r + 0.24 + 0.2) * Math.sin(1.0);
    cyl(0.2, 0.2, M.dark, gx, gy, gz, g, 'x', null, 14); box(0.7, 0.55, 0.6, M.paint, gx + 0.75, gy - 0.3, gz + 0.1, g); cyl(0.2, 0.6, M.motor, gx + 1.45, gy, gz + 0.1, g, 'x', null, 16);
    box(2.6, Math.max(0.15, gy - 0.3), 1.1, M.concrete, gx + 0.7, 0, gz + 0.1, g);
    var hs = r * 2.8, fx = -len / 2 - 0.5, fy = yc(-len / 2) - hs / 2, dx = len / 2 + 0.55, dy = yc(len / 2) - hs / 2;
    box(1.3, hs, hs, M.panel, fx, fy, 0, g); box(1.5, hs, hs, M.panel, dx, dy, 0, g);
    [[fx, fy, 1.3], [dx, dy, 1.5]].forEach(function (h2) { [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.12, h2[1], 0.12, M.frame, h2[0] + sx * (h2[2] / 2 - 0.1), 0, sz * (hs / 2 - 0.1), g); }); }); });
    cyl(r * 0.38, 0.5, M.steel, fx - 0.1, fy + hs, 0, g, null, null, 14);
    pyramid(hs * 0.7, 0.5, M.paint, fx + 0.1, fy + hs, -hs * 0.2 + 0.0, g, 0.3).position.z = hs * 0.28;
    cyl(0.13, 1.1, M.steel, dx + 1.2, dy + hs / 2, 0, g, 'x', null, 12); cyl(0.3, 0.22, M.paint, dx + 1.8, dy + hs / 2 - 0.45, 0.35, g, 'z', null, 16); cyl(0.12, 0.35, M.motor, dx + 1.8, dy + hs / 2 - 0.45, 0.65, g, 'z', null, 12);
    box(0.5, Math.max(0.1, dy + hs / 2 - 0.75), 0.5, M.frame, dx + 1.8, 0, 0.35, g);
    pyramid(hs * 0.6, Math.min(0.8, dy - 0.3), M.paint, dx, dy - Math.min(0.8, dy - 0.3), 0, g, 0.3);
    g.userData.feed = v3(fx + 0.1, fy + hs + 0.5, hs * 0.28); g.userData.exhaust = v3(fx - 0.1, fy + hs + 0.5, 0); g.userData.discharge = v3(dx, dy - Math.min(0.8, dy - 0.3), 0); g.userData.top = y0 + r + 0.3;
    return g;
  }

  function bagUnloader() {
    var g = new T.Group(), H = 4.0, a = 0.85;
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.12, H, 0.12, M.frame, sx * a, 0, sz * a, g); }); box(0.1, 0.12, a * 2, M.frame, sx * a, H - 0.12, 0, g); box(0.1, 0.1, a * 2, M.frame, sx * a, 2.05, 0, g); });
    [-1, 1].forEach(function (sz) { box(a * 2, 0.12, 0.1, M.frame, 0, H - 0.12, sz * a, g); box(a * 2, 0.1, 0.1, M.frame, 0, 2.05, sz * a, g); });
    box(0.16, 0.22, a * 2 + 0.9, M.yellow, 0, H, 0.3, g); box(0.4, 0.3, 0.4, M.motor, 0, H - 0.32, 0, g);
    box(1.0, 1.15, 1.0, M.bag, 0, 2.3, 0, g); [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { tube([sx * 0.45, 3.45, sz * 0.45], [sx * 0.12, H - 0.3, sz * 0.12], 0.015, M.bag, g, 5); }); });
    cyl(0.2, 0.25, M.bag, 0, 2.08, 0, g, null, null, 10); pyramid(1.5, 1.0, M.paint, 0, 1.08, 0, g, 0.3); box(1.52, 0.1, 1.52, M.paint, 0, 2.04, 0, g);
    cyl(0.13, 0.25, M.steel, 0, 0.85, 0, g, null, null, 10);
    g.userData.outlet = v3(0, 0.85, 0); return g;
  }

  function bagFiller() {
    var g = new T.Group(), H = 4.3, a = 0.85;
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { box(0.12, H, 0.12, M.frame, sx * a, 0, sz * a, g); }); box(0.1, 0.12, a * 2, M.frame, sx * a, 2.55, 0, g); });
    [-1, 1].forEach(function (sz) { box(a * 2, 0.12, 0.1, M.frame, 0, 2.55, sz * a, g); });
    box(1.4, 0.85, 1.4, M.paint, 0, 3.45, 0, g); pyramid(1.4, 0.8, M.paint, 0, 2.65, 0, g, 0.4); cyl(0.2, 0.4, M.steel, 0, 2.28, 0, g, null, null, 12); cyl(0.3, 0.06, M.dark, 0, 2.22, 0, g, null, null, 12);
    rollerTable(1.9, g, 0, 0); box(1.15, 0.14, 1.15, M.pallet, 0, 0.45, 0, g); box(0.95, 1.05, 0.95, M.bag, 0, 0.59, 0, g);
    [-1, 1].forEach(function (sx) { [-1, 1].forEach(function (sz) { tube([sx * 0.42, 1.64, sz * 0.42], [sx * 0.25, 2.24, sz * 0.25], 0.015, M.bag, g, 5); }); });
    box(0.35, 0.5, 0.08, M.panelDark, a + 0.1, 1.2, a, g);
    g.userData.inlet = v3(0, 4.3, 0); return g;
  }
  function rollerTable(len, p, x, z) {
    var g = new T.Group();
    [-0.6, 0.6].forEach(function (s) { box(len, 0.1, 0.05, M.frame, 0, 0.33, s, g); for (var lx = -len / 2 + 0.15; lx <= len / 2; lx += Math.max(1.2, (len - 0.3) / Math.max(1, Math.round(len / 1.5)))) box(0.06, 0.33, 0.06, M.frame, lx, 0, s, g); });
    for (var rx = -len / 2 + 0.1; rx < len / 2; rx += 0.2) cyl(0.04, 1.15, M.steel, rx, 0.41, 0, g, 'z', null, 8);
    g.position.set(x || 0, 0, z || 0); if (p) p.add(g); return g;
  }

  function silo(r, h, leg) {
    var g = new T.Group(), ch = r * 1.25;
    cyl(r, h, M.tank, 0, leg, 0, g); cyl(0.22, ch, M.tank, 0, leg - ch, 0, g, null, r); cyl(r, 0.3, M.tank, 0, leg + h, 0, g, null, 0.3);
    cyl(r + 0.08, 0.22, M.frame, 0, leg - 0.12, 0, g); [0.35, 0.7].forEach(function (q) { cyl(r * 1.008, 0.05, M.steel, 0, leg + h * q, 0, g); });
    for (var i = 0; i < 4; i++) {
      var a = i * Math.PI / 2 + Math.PI / 4, b = a + Math.PI / 2, lx = Math.cos(a) * (r + 0.02), lz = Math.sin(a) * (r + 0.02), nx = Math.cos(b) * (r + 0.02), nz = Math.sin(b) * (r + 0.02);
      box(0.2, leg, 0.2, M.frame, lx, 0, lz, g); box(0.4, 0.03, 0.4, M.frame, lx, 0, lz, g);
      bar([lx, leg * 0.5, lz], [nx, leg * 0.5, nz], 0.1, M.frame, g); bar([lx, 0.2, lz], [nx, leg * 0.5, nz], 0.06, M.frame, g);
    }
    cyl(0.2, 0.3, M.steel, 0, leg - ch - 0.3, 0, g, null, null, 12); box(0.5, 0.12, 0.5, M.dark, 0, leg - ch - 0.12, 0, g);
    box(0.9, 0.9, 0.9, M.paint, r * 0.4, leg + h + 0.2, 0, g); cyl(0.12, 0.3, M.steel, r * 0.4, leg + h + 1.1, 0, g, null, null, 10);
    torus(r * 0.95, 0.022, M.frame, 0, leg + h + 1.05, 0, g, 'y'); ringPosts(g, r * 0.95, leg + h, 10, 1.05);
    var l = P.ladder(leg + h + 0.1, true); l.rotation.y = -Math.PI / 2; l.position.set(-(r + 0.3), 0, 0); g.add(l);
    g.userData.outlet = v3(0, leg - ch - 0.3, 0); g.userData.inlet = v3(-r * 0.35, leg + h + 0.25, 0); g.userData.top = leg + h + 1.4;
    return g;
  }

  function elevator(h) {
    var g = new T.Group();
    box(0.95, 0.8, 0.75, M.paint, 0, 0, 0, g); box(0.7, h - 0.8, 0.5, M.paint, 0, 0.8, 0, g); box(1.05, 0.95, 0.75, M.paint, 0, h, 0, g);
    for (var y = 2.6; y < h; y += 2.2) box(0.76, 0.06, 0.56, M.frame, 0, y, 0, g);
    box(0.32, 0.32, 0.3, M.paint, 0, h + 0.3, 0.52, g); cyl(0.13, 0.42, M.motor, 0.35, h + 0.46, 0.55, g, 'x', null, 12);
    tube([0.5, h + 0.35, 0], [1.25, h - 0.45, 0], 0.2, M.paint, g, 10); tube([-0.95, 1.25, 0], [-0.38, 0.6, 0], 0.18, M.paint, g, 10);
    box(0.4, 0.5, 0.03, M.panelDark, 0, 1.3, 0.265, g);
    g.userData.inlet = v3(-0.95, 1.25, 0); g.userData.outlet = v3(1.25, h - 0.45, 0); return g;
  }

  function screw(a, b, r, p) {
    a = a.isVector3 ? a : v3(a[0], a[1], a[2]); b = b.isVector3 ? b : v3(b[0], b[1], b[2]);
    var g = new T.Group(), d = new V().subVectors(b, a), len = d.length(); d.normalize();
    tube(a.clone().addScaledVector(d, -r * 1.2), b.clone().addScaledVector(d, r * 1.2), r, M.paint, g, 12);
    [a.clone().addScaledVector(d, -r * 1.2), b.clone().addScaledVector(d, r * 1.2)].forEach(function (e) { P.flange(e, d, r * 0.68, g, M.frame); });
    for (var s = 1.2; s < len - 0.4; s += 1.5) P.flange(a.clone().addScaledVector(d, s), d, r * 0.62, g, M.frame);
    var e1 = b.clone().addScaledVector(d, r * 1.2), e2 = e1.clone().addScaledVector(d, 0.3), e3 = e2.clone().addScaledVector(d, 0.5);
    tube(e1, e2, r * 0.85, M.paint, g, 10); tube(e2, e3, r * 0.75, M.motor, g, 12);
    tube(a, a.clone().add(v3(0, r * 2.2, 0)), r * 0.8, M.paint, g, 10); tube(b, b.clone().add(v3(0, -r * 2.4, 0)), r * 0.8, M.paint, g, 10);
    [0.3, 0.72].forEach(function (t) { var q = a.clone().lerp(b, t); if (q.y - r > 0.5) { box(0.08, q.y - r, 0.08, M.frame, q.x, 0, q.z, g); box(0.3, 0.03, 0.3, M.frame, q.x, 0, q.z, g); } });
    if (p) p.add(g); return g;
  }

  function conveyor(a, b, w, p) {
    a = a.isVector3 ? a : v3(a[0], a[1], a[2]); b = b.isVector3 ? b : v3(b[0], b[1], b[2]);
    var g = new T.Group(), L = Math.hypot(b.x - a.x, b.z - a.z), A = [0, a.y, 0], B = [L, b.y, 0];
    function y(x) { return a.y + (b.y - a.y) * x / L; }
    bar([A[0], A[1] - 0.03, 0], [B[0], B[1] - 0.03, 0], 0.04, M.belt, g, w); bar([A[0], A[1] - 0.3, 0], [B[0], B[1] - 0.3, 0], 0.02, M.belt, g, w);
    [-1, 1].forEach(function (s) { var z = s * (w / 2 + 0.05); bar([0, a.y - 0.14, z], [L, b.y - 0.14, z], 0.2, M.frame, g, 0.05); });
    cyl(0.15, w, M.steel, 0, a.y - 0.16, 0, g, 'z', null, 14); cyl(0.15, w, M.steel, L, b.y - 0.16, 0, g, 'z', null, 14);
    for (var ix = 0.8; ix < L - 0.4; ix += 1.0) cyl(0.045, w + 0.06, M.steel, ix, y(ix) - 0.09, 0, g, 'z', null, 8);
    var n = Math.max(1, Math.round(L / 3));
    for (var k = 0; k <= n; k++) { var x = 0.3 + (L - 0.6) * k / n, h = y(x) - 0.24; if (h < 0.15) continue; [-1, 1].forEach(function (s) { box(0.08, h, 0.08, M.frame, x, 0, s * (w / 2 + 0.05), g); }); box(0.06, 0.06, w + 0.1, M.frame, x, h * 0.5, 0, g); }
    box(0.3, 0.3, 0.26, M.paint, L, b.y - 0.3, w / 2 + 0.24, g); cyl(0.13, 0.4, M.motor, L, b.y - 0.16, w / 2 + 0.55, g, 'z', null, 12);
    g.position.set(a.x, 0, a.z); g.rotation.y = Math.atan2(-(b.z - a.z), b.x - a.x); if (p) p.add(g); return g;
  }

  function scrubber(r, h, o) {
    o = o || {}; var g = new T.Group(), st = o.stack || 4, y1 = 0.5 + h;
    cyl(r * 0.96, 0.5, M.paint, 0, 0, 0, g); cyl(r, h, M.tank, 0, 0.5, 0, g); cyl(r, r * 0.9, M.tank, 0, y1, 0, g, null, r * 0.42);
    [0.3, 0.55, 0.8].forEach(function (q) { cyl(r * 1.01, 0.06, M.steel, 0, 0.5 + h * q, 0, g); });
    [0.42, 0.68].forEach(function (q) { cyl(0.26, 0.14, M.tank, 0, 0.5 + h * q, r + 0.02, g, 'z', null, 14); cyl(0.29, 0.04, M.dark, 0, 0.5 + h * q, r + 0.1, g, 'z', null, 14); });
    cyl(r * 0.42, st, M.tank, 0, y1 + r * 0.9, 0, g, null, null, 16); cyl(r * 0.46, 0.08, M.steel, 0, y1 + r * 0.9 + st - 0.08, 0, g, null, null, 16);
    for (var sy = y1 + r * 0.9 + 2.5; sy < y1 + r * 0.9 + st - 0.5; sy += 2.5) cyl(r * 0.44, 0.05, M.steel, 0, sy, 0, g, null, null, 16);
    var fx = -(r + 1.2); cyl(0.5, 0.36, M.paint, fx, 1.0, 0, g, 'z', null, 20); box(1.0, 0.5, 0.7, M.frame, fx, 0, 0, g); cyl(0.16, 0.46, M.motor, fx, 1.0, 0.45, g, 'z', null, 12);
    cyl(r * 0.4, 0.75, M.steel, -(r + 0.34), 1.05, 0, g, 'x', null, 12); cyl(0.26, 0.5, M.steel, fx, 1.45, 0, g, null, null, 12);
    var pm = pump(0.9); pm.position.set(r + 0.9, 0, 0.5); pm.rotation.y = Math.PI / 2; g.add(pm);
    P.pipe([[r + 0.9, 0.78, 0.77], [r + 0.9, 0.5 + h * 0.86, 0.77], [r + 0.9, 0.5 + h * 0.86, 0], [r - 0.02, 0.5 + h * 0.86, 0]], 0.05, g);
    P.pipe([[r - 0.05, 0.75, 0], [r + 0.9, 0.75, 0], [r + 0.9, 0.38, 0], [r + 0.9, 0.38, -0.04]], 0.05, g, { flange: false });
    var l = P.ladder(0.5 + h, true); l.rotation.y = Math.PI; l.position.set(r * 0.5, 0, -(r + 0.05)); g.add(l);
    g.userData.inlet = v3(fx, 1.97, 0); g.userData.top = y1 + r * 0.9 + st; return g;
  }

  function utilitySkid(n) {
    var w = 2.6 * n + 3.6, g = skid(w, 2.6), x = -w / 2 + 1.5;
    for (var i = 0; i < n; i++, x += 2.6) {
      box(2.2, 1.7, 1.7, M.paint, x, 0.22, 0, g); box(2.0, 0.9, 0.03, M.panelDark, x, 0.75, 0.86, g);
      for (var ly = 0.85; ly < 1.6; ly += 0.14) box(1.9, 0.03, 0.03, M.frame, x, ly, 0.88, g);
      [-0.55, 0.55].forEach(function (dx) { cyl(0.42, 0.12, M.dark, x + dx, 1.92, 0, g, null, null, 18); cyl(0.36, 0.03, M.frame, x + dx, 2.04, 0, g, null, null, 18); });
    }
    box(1.3, 1.4, 1.2, M.paint, x - 0.3, 0.22, -0.1, g); box(0.5, 0.4, 0.03, M.dark, x - 0.5, 1.0, 0.52, g);
    var rcv = tank(0.42, 1.5, { leg: 0.35 }); rcv.position.set(x + 1.15, 0.22, 0); g.add(rcv);
    P.pipe([[x + 0.35, 1.3, -0.1], [x + 0.75, 1.3, -0.1], [x + 0.75, 1.3, 0]], 0.04, g, { flange: false });
    g.userData.w = w; g.userData.header = v3(-w / 2 + 1.5, 1.92, -0.7); return g;
  }

  var E = { skid: skid, tank: tank, flatTank: flatTank, pump: pump, stageBank: stageBank, filterPress: filterPress, dryer: dryer, kiln: kiln,
    bagUnloader: bagUnloader, bagFiller: bagFiller, rollerTable: rollerTable, silo: silo, elevator: elevator, screw: screw, conveyor: conveyor,
    scrubber: scrubber, utilitySkid: utilitySkid };
  Object.keys(E).forEach(function (k) { P[k] = E[k]; });
})();
