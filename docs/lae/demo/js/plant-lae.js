window.PlantLAE = (function () {
  'use strict';
  var T = THREE, P = window.PlantKit, M = P.M, V = T.Vector3, box = P.box, cyl = P.cyl, tube = P.tube, ball = P.ball;
  function lin(h) { return new T.Color(h).convertSRGBToLinear(); }
  function mat(h, r, m, ex) { var o = { color: lin(h), roughness: r, metalness: m || 0 }; Object.keys(ex || {}).forEach(function (k) { o[k] = ex[k]; }); return new T.MeshStandardMaterial(o); }

  var C = {
    light: mat(0xE3B93C, 0.45, 0.2), heavy: mat(0x6FA8D6, 0.4, 0.3), A: mat(0xD8A54F, 0.42, 0.25), B: mat(0x7DBB62, 0.45, 0.2),
    clm: mat(0x8E6FC4, 0.45, 0.15), feed: mat(0x4F86D0, 0.4, 0.35), ret: mat(0xE0863A, 0.42, 0.3), byp: mat(0x8E97B8, 0.4, 0.45),
    route: mat(0x01A592, 0.35, 0.15, { emissive: lin(0x01A592), emissiveIntensity: 0.35 }), white: mat(0xF1F2EF, 0.5, 0.05),
    glass: mat(0xD7E6EC, 0.06, 0.1, { transparent: true, opacity: 0.28, depthWrite: false }), liqL: mat(0xEBD9A0, 0.2, 0, { transparent: true, opacity: 0.85 }),
    liqH: mat(0xA9C8E2, 0.2, 0, { transparent: true, opacity: 0.85 }), liq: mat(0xC9E4DE, 0.2, 0, { transparent: true, opacity: 0.8 }),
    plateD: mat(0x4C565B, 0.55, 0.3), plateL: mat(0xC9CED0, 0.5, 0.2), dock: mat(0x6B7478, 0.6, 0.5), copper: mat(0xB87A4B, 0.4, 0.7)
  };
  function p3(x, y, z) { return new V(x, y, z); }

  var plateCache = {};
  function plate(code, text, w, col) {
    var key = code + '|' + text + '|' + (col || '');
    if (!plateCache[key]) {
      var c = document.createElement('canvas'), H = 96, W = text ? Math.round(H * 5.2) : H * 1.4; c.width = W; c.height = H; var g = c.getContext('2d');
      g.fillStyle = '#f7f8f6'; g.fillRect(0, 0, W, H); g.fillStyle = col || '#018D7D'; g.fillRect(0, 0, text ? H * 1.4 : W, H);
      g.fillStyle = '#fff'; g.font = '700 ' + Math.round(H * (code.length > 3 ? 0.36 : 0.5)) + 'px system-ui, -apple-system, "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(code, (text ? H * 1.4 : W) / 2, H * 0.54);
      if (text) { g.fillStyle = '#1b2422'; g.textAlign = 'left'; g.font = '600 ' + Math.round(H * 0.34) + 'px system-ui, -apple-system, "Segoe UI", Arial, sans-serif'; g.fillText(text, H * 1.6, H * 0.55); }
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; plateCache[key] = { tex: t, r: W / H };
    }
    var pc = plateCache[key], m = new T.Mesh(new T.PlaneGeometry(w, w / pc.r), new T.MeshBasicMaterial({ map: pc.tex, toneMapped: false }));
    m.userData.overlay = true; m.raycast = function () {}; return m;
  }
  function putPlate(g, code, text, w, x, y, z, col) { var p = plate(code, text, w, col); p.position.set(x, y, z); g.add(p); return p; }

  function mill(s) {
    s = s || 1; var g = new T.Group();
    box(1.3 * s, 1.7 * s, 1.0 * s, C.white, 0, 0, 0, g); box(1.32 * s, 0.12 * s, 1.02 * s, M.panelDark, 0, 0, 0, g);
    box(0.6 * s, 0.5 * s, 0.02, M.glass, -0.2 * s, 0.9 * s, 0.51 * s, g); box(0.25 * s, 0.35 * s, 0.03, M.screen, 0.38 * s, 1.05 * s, 0.51 * s, g);
    P.pyramid(0.6 * s, 0.5 * s, M.steel, 0, 1.7 * s, 0, g, 0.2 * s);
    g.userData.in = p3(0, 2.2 * s, 0); g.userData.out = p3(0.65 * s, 0.4 * s, 0); return g;
  }

  function sxBank(n, s, o) {
    o = o || {}; s = s || 1; var g = new T.Group(), pitch = 0.95 * s, len = n * pitch, raise = 0.55 * s, sh = (o.closed ? 0.8 : 0.45) * s, sd = 1.25 * s;
    var body = o.sight ? C.glass : o.closed ? M.tank : M.paint;
    box(len + 0.5 * s, 0.04, 2.1 * s, M.steel, 0, 0.02, -0.1 * s, g);
    [-1, 1].forEach(function (k) { box(len + 0.2 * s, 0.1, 0.1, M.frame, 0, raise - 0.1, k * 0.7 * s - 0.25 * s, g); });
    for (var q = 0; q <= n; q += 2) [-1, 1].forEach(function (k) { box(0.08, raise - 0.1, 0.08, M.frame, -len / 2 + Math.min(q, n) * pitch, 0, k * 0.7 * s - 0.25 * s, g); });
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + pitch * (i + 0.5);
      box(0.82 * s, sh, sd, body, x, raise, -0.3 * s, g);
      if (o.closed) { box(0.86 * s, 0.05 * s, sd + 0.04 * s, M.steel, x, raise + sh, -0.3 * s, g); cyl(0.16 * s, 0.12 * s, M.steel, x, raise + sh + 0.05 * s, -0.55 * s, g, null, null, 16);
        cyl(0.05 * s, 0.25 * s, C.glass, x + 0.3 * s, raise + sh * 0.3, 0.35 * s, g, 'z', null, 10); }
      else {
        if (o.sight) [-1, 1].forEach(function (k) { box(0.04 * s, sh, 0.04 * s, M.frame, x + k * 0.41 * s, raise, 0.33 * s, g); });
        box(0.7 * s, 0.02, sd - 0.12 * s, C.glass, x, raise + sh, -0.3 * s, g);
        box(0.66 * s, sh * 0.45, sd - 0.16 * s, C.liqH, x, raise + 0.03, -0.3 * s, g); box(0.66 * s, sh * 0.32, sd - 0.16 * s, C.liqL, x, raise + 0.03 + sh * 0.45, -0.3 * s, g);
        box(0.66 * s, 0.012, sd - 0.16 * s, M.dark, x, raise + 0.03 + sh * 0.45, -0.3 * s, g);
      }
      box(0.46 * s, 0.62 * s, 0.46 * s, M.paint, x - 0.12 * s, raise, 0.58 * s, g); box(0.24 * s, 0.24 * s, 0.015, M.glass, x - 0.12 * s, raise + 0.22 * s, 0.81 * s, g);
      cyl(0.08 * s, 0.24 * s, M.motor, x - 0.12 * s, raise + 0.62 * s, 0.58 * s, g, null, null, 12); cyl(0.085 * s, 0.03, M.dark, x - 0.12 * s, raise + 0.86 * s, 0.58 * s, g, null, null, 12);
      tube([x + 0.14 * s, raise + sh * 0.8, 0.35 * s], [x + 0.14 * s, raise + sh * 0.8, 0.12 * s], 0.025 * s, M.steel, g, 6);
      if (i < n - 1) { cyl(0.03 * s, pitch - 0.8 * s, M.steel, x + pitch / 2, raise + sh * 0.85, -0.75 * s, g, 'x', null, 6); cyl(0.03 * s, pitch - 0.8 * s, M.steel, x + pitch / 2, raise + 0.1 * s, -0.55 * s, g, 'x', null, 6); }
    }
    cyl(0.05 * s, len, C.light, 0, raise + sh + 0.18 * s, -1.0 * s, g, 'x', null, 10); cyl(0.05 * s, len, C.heavy, 0, raise - 0.18 * s, -1.0 * s, g, 'x', null, 10);
    for (var j = 0; j < n; j++) { var xx = -len / 2 + pitch * (j + 0.5); tube([xx, raise + sh + 0.18 * s, -1.0 * s], [xx, raise + sh, -0.85 * s], 0.02 * s, C.light, g, 5); }
    if (o.closed) {
      var wk = P.platform(len + 0.4 * s, 0.9 * s, raise + sh + 0.35 * s, { rails: 'ns', legs: false }); wk.position.set(0, 0, -1.55 * s); g.add(wk);
      for (var q2 = 0; q2 <= n; q2 += 2) { var sx2 = -len / 2 + Math.min(q2, n) * pitch; box(0.1 * s, raise + sh + 0.3 * s, 0.1 * s, M.frame, sx2, 0, -1.95 * s, g); box(0.1 * s, 0.08 * s, 0.9 * s, M.frame, sx2, raise + sh + 0.22 * s, -1.55 * s, g);
        box(0.06 * s, raise - 0.18 * s, 0.06 * s, M.frame, sx2, 0, -1.0 * s, g); }
    }
    g.userData.len = len;
    g.userData.in = p3(-len / 2 - 0.1 * s, raise + 0.5 * s, 0.58 * s);
    g.userData.light = p3(len / 2, raise + sh + 0.18 * s, -1.0 * s); g.userData.heavy = p3(-len / 2, raise - 0.18 * s, -1.0 * s);
    return g;
  }

  function clm(nCol, s) {
    s = s || 1; var g = new T.Group(), w = (0.55 * nCol + 0.9) * s, H = 2.3 * s;
    box(w, 0.95 * s, 1.1 * s, C.white, 0, 0, 0, g); box(w + 0.01, 0.07 * s, 1.11 * s, C.clm, 0, 0.78 * s, 0, g); box(w + 0.02, 0.08, 1.12 * s, M.dark, 0, 0, 0, g);
    var tw = 0.55 * nCol * s, tx = -w / 2 + 0.15 * s + tw / 2;
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.05 * s, H, 0.05 * s, M.frame, tx + a * tw / 2, 0.95 * s, b * 0.4 * s, g); }); });
    box(tw + 0.05 * s, 0.08 * s, 0.85 * s, C.white, tx, 0.95 * s + H, 0, g); box(tw + 0.06 * s, 0.05 * s, 0.86 * s, C.clm, tx, 0.95 * s + H - 0.06 * s, 0, g);
    box(tw, H - 0.1 * s, 0.015, C.glass, tx, 1.0 * s, 0.42 * s, g); box(0.015, H - 0.1 * s, 0.8 * s, C.glass, tx - tw / 2, 1.0 * s, 0, g);
    for (var i = 0; i < nCol; i++) {
      var cx = tx - tw / 2 + 0.55 * s * (i + 0.5);
      cyl(0.11 * s, H * 0.78, C.glass, cx, 1.18 * s, 0.05 * s, g, null, null, 16); cyl(0.085 * s, H * 0.5, C.liq, cx, 1.25 * s, 0.05 * s, g, null, null, 14);
      cyl(0.088 * s, H * 0.12, C.clm, cx, 1.25 * s + H * (0.12 + 0.1 * (i % 2)), 0.05 * s, g, null, null, 14);
      [1.13 * s, 1.18 * s + H * 0.78].forEach(function (y) { cyl(0.13 * s, 0.07 * s, M.steel, cx, y, 0.05 * s, g, null, null, 14); });
      tube([cx, 0.98 * s + H * 0.78 + 0.25 * s, 0.05 * s], [cx, 0.95 * s + H, 0.05 * s], 0.018 * s, M.steel, g, 5);
    }
    var vx = w / 2 - 0.4 * s;
    cyl(0.2 * s, 0.1 * s, M.dark, vx, 1.45 * s, 0.5 * s, g, 'z', null, 24); cyl(0.07 * s, 0.14 * s, M.steel, vx, 1.45 * s, 0.56 * s, g, 'z', null, 12);
    for (var k = 0; k < 6; k++) { var a = k / 6 * Math.PI * 2; cyl(0.02 * s, 0.08 * s, M.steel, vx + Math.cos(a) * 0.15 * s, 1.45 * s + Math.sin(a) * 0.15 * s, 0.58 * s, g, 'z', null, 6); }
    box(0.5 * s, 0.9 * s, 0.5 * s, C.white, vx, 0.95 * s, 0.15 * s, g); box(0.3 * s, 0.22 * s, 0.02, M.screen, vx, 1.65 * s, 0.41 * s, g);
    var cr = new T.Group(); cyl(0.28 * s, 0.05 * s, M.frame, 0, 0, 0, cr, null, null, 24);
    for (var q = 0; q < 10; q++) { var b2 = q / 10 * Math.PI * 2; cyl(0.03 * s, 0.14 * s, C.glass, Math.cos(b2) * 0.22 * s, 0.05 * s, Math.sin(b2) * 0.22 * s, cr, null, null, 8); }
    cr.position.set(w / 2 + 0.38 * s, 0.55 * s, 0.2 * s); box(0.7 * s, 0.55 * s, 0.7 * s, C.white, w / 2 + 0.38 * s, 0, 0.2 * s, g); g.add(cr);
    g.userData.in = p3(-w / 2 + 0.2 * s, 0.95 * s + H + 0.05, 0.05 * s); g.userData.out = p3(w / 2 - 0.2 * s, 0.95 * s, -0.3 * s);
    return g;
  }

  function groupRack(n, s) {
    s = s || 1; var g = new T.Group(), pitch = 0.62 * s, len = n * pitch, ch = 1.5 * s, top = 0.4 * s + ch;
    box(len + 0.4 * s, 0.04, 1.3 * s, M.steel, 0, 0.02, 0, g);
    [-0.35, 0.35].forEach(function (z) { box(len + 0.2 * s, 0.08, 0.08, M.frame, 0, top - 0.05, z * s, g); box(len + 0.2 * s, 0.08, 0.08, M.frame, 0, 0.35 * s, z * s, g);
      [-1, 1].forEach(function (e) { box(0.08, top + 0.4 * s, 0.08, M.frame, e * (len / 2 + 0.06 * s), 0, z * s, g); }); });
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + pitch * (i + 0.5);
      cyl(0.17 * s, ch, M.tank, x, 0.4 * s, 0, g, null, null, 18); box(0.05 * s, ch * 0.8, 0.02, C.glass, x, 0.5 * s, 0.17 * s, g);
      box(0.045 * s, ch * 0.42, 0.012, C.liqH, x, 0.52 * s, 0.172 * s, g); box(0.045 * s, ch * 0.3, 0.012, C.liqL, x, 0.52 * s + ch * 0.42, 0.172 * s, g);
      box(0.42 * s, 0.38 * s, 0.42 * s, M.paint, x, top, 0, g); cyl(0.07 * s, 0.22 * s, M.motor, x, top + 0.38 * s, 0, g, null, null, 12);
      if (i < n - 1) { tube([x + 0.21 * s, top + 0.3 * s, 0.12 * s], [x + pitch - 0.21 * s, top + 0.2 * s, 0.12 * s], 0.022 * s, M.steel, g, 5); tube([x + 0.17 * s, 0.6 * s, -0.08 * s], [x + pitch - 0.17 * s, 0.6 * s, -0.08 * s], 0.022 * s, M.steel, g, 5); }
    }
    cyl(0.055 * s, len * 0.5, C.A, len * 0.25, 0.25 * s, 0.45 * s, g, 'x', null, 10); cyl(0.055 * s, len * 0.5, C.B, -len * 0.25, top + 0.55 * s, -0.45 * s, g, 'x', null, 10);
    tube([len / 2 - pitch / 2, 0.4 * s, 0.1 * s], [len / 2 - pitch / 2, 0.25 * s, 0.45 * s], 0.03 * s, C.A, g, 6); tube([-len / 2 + pitch / 2, top + 0.38 * s, -0.1 * s], [-len / 2 + pitch / 2, top + 0.55 * s, -0.45 * s], 0.03 * s, C.B, g, 6);
    g.userData.len = len; g.userData.in = p3(0, top + 0.6 * s, 0); g.userData.outA = p3(len / 2, 0.25 * s, 0.45 * s); g.userData.outB = p3(-len / 2, top + 0.55 * s, -0.45 * s);
    return g;
  }

  function receiver(r, h, band, code, s) {
    s = s || 1; var g = new T.Group(), leg = 0.45 * s;
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.06 * s, leg, 0.06 * s, M.frame, a * r * 0.6, 0, b * r * 0.6, g); }); });
    cyl(r, h, M.tank, 0, leg, 0, g, null, null, 22); P.dome(r, M.tank, leg + h, false, g); P.dome(r, M.tank, leg, true, g);
    cyl(r * 1.01, h * 0.16, band, 0, leg + h * 0.62, 0, g, null, null, 22); cyl(0.04 * s, 0.18 * s, M.steel, 0, leg + h + r * 0.3, 0, g, null, null, 8);
    if (code) putPlate(g, code, null, 0.32 * s, 0, leg + h * 0.36, r + 0.01, band.color.getStyle());
    g.userData.in = p3(0, leg + h + r * 0.3 + 0.18 * s, 0); return g;
  }

  function dock(g, s) {
    box(1.7 * s, 0.1, 1.5 * s, C.dock, 0, 0, 0, g);
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.2 * s, 0.012, 0.06 * s, M.yellow, a * 0.7 * s, 0.1, b * 0.68 * s, g); }); });
    box(1.3 * s, 0.12 * s, 0.12 * s, M.frame, 0, 0.95 * s, -0.62 * s, g); [-0.7, -0.62].forEach(function (z) { box(0.08 * s, 0.95 * s, 0.08 * s, M.frame, z === -0.7 ? -0.6 * s : 0.6 * s, 0.1, -0.62 * s, g); });
    [[C.feed, -0.35], [C.ret, 0], [C.byp, 0.35]].forEach(function (c) { cyl(0.05 * s, 0.14 * s, c[0], c[1] * s, 1.01 * s, -0.54 * s, g, 'z', null, 10); });
  }
  function ed(s) {
    s = s || 1; var g = new T.Group(); dock(g, s);
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.07 * s, 1.35 * s, 0.07 * s, M.frame, a * 0.62 * s, 0.1, b * 0.5 * s, g); }); });
    box(1.32 * s, 0.07 * s, 1.07 * s, M.frame, 0, 1.45 * s, 0, g);
    var n = 14, x0 = -0.42 * s, dx = 0.84 * s / n;
    box(0.08 * s, 0.85 * s, 0.75 * s, M.frame, x0 - 0.05 * s, 0.35 * s, 0, g); box(0.08 * s, 0.85 * s, 0.75 * s, M.frame, -x0 + 0.05 * s, 0.35 * s, 0, g);
    for (var i = 0; i < n; i++) box(dx * 0.82, 0.75 * s, 0.68 * s, i % 2 ? C.plateD : C.plateL, x0 + dx * (i + 0.5), 0.4 * s, 0, g);
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { cyl(0.022 * s, 1.02 * s, M.steel, 0, 0.42 * s + (b > 0 ? 0.72 : 0.05) * s, a * 0.33 * s, g, 'x', null, 8); }); });
    box(0.36 * s, 1.1 * s, 0.32 * s, M.panelDark, 0.62 * s, 0.1, 0.52 * s, g); box(0.2 * s, 0.14 * s, 0.01, M.screen, 0.62 * s, 0.95 * s, 0.685 * s, g);
    tube([0.45 * s, 0.9 * s, 0.4 * s], [0.3 * s, 0.95 * s, 0.2 * s], 0.025 * s, C.copper, g, 5);
    [[-0.35, -0.47], [0, 0.47]].forEach(function (h) { tube([h[0] * s, 1.01 * s, -0.47 * s], [h[1] * s, 0.9 * s, -0.3 * s], 0.03 * s, M.belt, g, 6); cyl(0.04 * s, 0.06 * s, M.steel, h[1] * s, 0.86 * s, -0.3 * s, g, null, null, 8); });
    return g;
  }
  function rdx(s) {
    s = s || 1; var g = new T.Group(); dock(g, s);
    box(0.95 * s, 0.4 * s, 0.95 * s, M.frame, -0.25 * s, 0.1, 0.05 * s, g);
    cyl(0.36 * s, 0.85 * s, C.glass, -0.25 * s, 0.5 * s, 0.05 * s, g, null, null, 28); cyl(0.34 * s, 0.55 * s, C.liq, -0.25 * s, 0.52 * s, 0.05 * s, g, null, null, 24);
    cyl(0.38 * s, 0.05 * s, M.steel, -0.25 * s, 1.35 * s, 0.05 * s, g, null, null, 28); cyl(0.38 * s, 0.04 * s, M.steel, -0.25 * s, 0.48 * s, 0.05 * s, g, null, null, 28);
    cyl(0.09 * s, 0.3 * s, M.motor, -0.25 * s, 1.4 * s, 0.05 * s, g, null, null, 14); cyl(0.025 * s, 0.8 * s, M.steel, -0.25 * s, 0.62 * s, 0.05 * s, g, null, null, 8); cyl(0.06 * s, 0.05 * s, M.steel, -0.25 * s, 1.38 * s, 0.05 * s, g, null, null, 10);
    box(0.34 * s, 0.03 * s, 0.07 * s, M.steel, -0.25 * s, 0.66 * s, 0.05 * s, g);
    box(0.45 * s, 0.8 * s, 0.6 * s, M.panelDark, 0.45 * s, 0.1, 0.1 * s, g);
    for (var i = 0; i < 6; i++) box(0.012, 0.62 * s, 0.5 * s, C.copper, 0.3 * s + i * 0.06 * s, 0.2 * s, 0.1 * s, g);
    box(0.47 * s, 0.05, 0.62 * s, M.steel, 0.45 * s, 0.9 * s, 0.1 * s, g);
    tube([0.1 * s, 0.9 * s, 0.05 * s], [0.22 * s, 0.8 * s, 0.1 * s], 0.025 * s, M.belt, g, 5);
    [[-0.35, -0.25, 1.4], [0, 0.45, 0.95]].forEach(function (h) { tube([h[0] * s, 1.01 * s, -0.47 * s], [h[1] * s, h[2] * s, -0.2 * s], 0.03 * s, M.belt, g, 6); cyl(0.04 * s, 0.06 * s, M.steel, h[1] * s, h[2] * s - 0.03 * s, -0.2 * s, g, null, null, 8); });
    return g;
  }

  function edP(s) {
    s = s || 1; var g = new T.Group(); dock(g, s);
    box(1.5 * s, 1.5 * s, 1.15 * s, M.paint, -0.05 * s, 0.1, 0.05 * s, g);
    for (var i = 0; i < 6; i++) box(1.2 * s, 0.03 * s, 0.01, M.dark, -0.05 * s, 0.4 * s + i * 0.16 * s, 0.63 * s, g);
    box(0.03 * s, 0.3 * s, 0.04 * s, M.steel, 0.6 * s, 0.9 * s, 0.64 * s, g); box(0.3 * s, 0.18 * s, 0.01, M.screen, -0.45 * s, 1.35 * s, 0.63 * s, g);
    box(0.5 * s, 1.75 * s, 0.5 * s, M.panelDark, 0.95 * s, 0.1, -0.2 * s, g);
    [[-0.35, -0.6], [0, 0.4]].forEach(function (h) { tube([h[0] * s, 1.01 * s, -0.47 * s], [h[1] * s, 1.6 * s, -0.4 * s], 0.035 * s, M.belt, g, 6); });
    return g;
  }
  function rdxP(s) {
    s = s || 1; var g = new T.Group(); dock(g, s);
    cyl(0.5 * s, 1.1 * s, M.tank, -0.25 * s, 0.35 * s, 0.05 * s, g, null, null, 28); P.dome(0.5 * s, M.tank, 1.45 * s, false, g); g.children[g.children.length - 1].position.x = -0.25 * s; g.children[g.children.length - 1].position.z = 0.05 * s;
    cyl(0.52 * s, 0.18 * s, M.steel, -0.25 * s, 0.75 * s, 0.05 * s, g, null, null, 28);
    [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.06 * s, 0.35 * s, 0.06 * s, M.frame, -0.25 * s + a * 0.36 * s, 0.1, 0.05 * s + b * 0.36 * s, g); }); });
    box(0.3 * s, 0.25 * s, 0.3 * s, M.motor, -0.25 * s, 1.85 * s, 0.05 * s, g); cyl(0.1 * s, 0.3 * s, M.motor, -0.25 * s, 2.1 * s, 0.05 * s, g, null, null, 14);
    box(0.55 * s, 1.5 * s, 0.7 * s, M.panelDark, 0.55 * s, 0.1, 0.05 * s, g);
    [[-0.35, -0.25, 1.95], [0, 0.55, 1.6]].forEach(function (h) { tube([h[0] * s, 1.01 * s, -0.47 * s], [h[1] * s, h[2] * s, -0.25 * s], 0.035 * s, M.belt, g, 6); });
    return g;
  }
  function openSlot(s) {
    s = s || 1; var g = new T.Group(); dock(g, s);
    [-0.35, 0, 0.35].forEach(function (x) { cyl(0.06 * s, 0.05 * s, M.yellow, x * s, 1.01 * s, -0.46 * s, g, 'z', null, 10); });
    return g;
  }

  var routes = [], routeName = 'parallel', streams = [], streamName = 'A';
  var spinners = [];
  var lit = true;
  function shown(r) { return r.name === 'stream-' + streamName && lit; }
  function addStream(r) { r.userData.pivot = true; streams.push(r); r.visible = shown(r); return r; }
  function setStream(n) { streamName = n; streams.forEach(function (r) { r.visible = shown(r); }); }
  function setLit(on) { lit = !!on; streams.forEach(function (r) { r.visible = shown(r); }); if (window.RouteGhost) RouteGhost.apply(routes, lit); }
  function bay(kinds, s, code, o) {
    o = o || {}; s = s || 1; var g = new T.Group(), n = kinds.length, pitch = 2.15 * s, len = n * pitch, x0 = -len / 2 + pitch / 2, zb = -1.0 * s;
    var yF = 2.35 * s, yR = 2.05 * s, yB = 1.75 * s, zF = zb - 0.15 * s, zR = zb - 0.32 * s, zB = zb - 0.49 * s, hr = 0.065 * s;
    box(len + 2.6 * s, 0.05, 3.3 * s, M.panelDark, 0, 0, -0.1 * s, g);
    for (var i = 0; i <= n; i++) { var px = -len / 2 + i * pitch; box(0.14 * s, 2.95 * s, 0.14 * s, M.frame, px, 0.05, zb - 0.6 * s, g); }
    box(len + 0.14 * s, 0.16 * s, 0.14 * s, M.frame, 0, 2.95 * s, zb - 0.6 * s, g); box(len + 0.14 * s, 0.1 * s, 1.0 * s, M.frame, 0, 3.0 * s, zb - 0.15 * s, g);
    cyl(hr, len + 1.8 * s, C.feed, 0.1 * s, yF, zF, g, 'x', null, 12); cyl(hr, len + 1.8 * s, C.ret, 0.1 * s, yR, zR, g, 'x', null, 12); cyl(hr, len + 1.4 * s, C.byp, 0, yB, zB, g, 'x', null, 12);
    var slots = [];
    kinds.forEach(function (k, i) {
      var x = x0 + i * pitch, m = k === 'ed' ? (o.prod ? edP(s) : ed(s)) : k === 'rdx' ? (o.prod ? rdxP(s) : rdx(s)) : openSlot(s);
      m.position.set(x, 0.05, 0.1 * s); m.name = 'slot-' + (i + 1); g.add(m); slots.push(x);
      [[-0.35, yF, zF, C.feed], [0, yR, zR, C.ret], [0.35, yB, zB, C.byp]].forEach(function (h) {
        var tx = x + h[0] * s, tz = 0.1 * s - 0.6 * s;
        P.pipe([[tx, h[1], h[2]], [tx, h[1] - 0.25 * s, h[2]], [tx, 1.06 * s + 0.05, h[2]], [tx, 1.06 * s + 0.05, tz]], 0.03 * s, g, { mat: h[3], flange: false, valves: [1] });
      });
      putPlate(g, k === 'ed' ? 'ED' : k === 'rdx' ? 'RDX' : '+', k === 'ed' ? 'ED module' : k === 'rdx' ? 'RDX module' : 'Open slot', 1.5 * s, x, 2.62 * s, zb - 0.52 * s);
    });

    for (var hp = 0; hp <= n; hp++) { var hx = -len / 2 + hp * pitch; box(0.05 * s, 0.6 * s, 0.05 * s, M.frame, hx, yB, zb - 0.32 * s, g); box(0.05 * s, 0.05 * s, 0.55 * s, M.frame, hx, 2.95 * s, zb - 0.32 * s, g);
      [[yF, zF], [yR, zR], [yB, zB]].forEach(function (c) { box(0.09 * s, 0.03 * s, 0.16 * s, M.steel, hx, c[0] - hr - 0.03 * s, c[1], g); box(0.03 * s, 2.95 * s - c[0] + hr, 0.03 * s, M.frame, hx, c[0] - hr, c[1], g); }); }
    if (o.prod) {
      for (var fp = 0; fp <= n; fp += 2) box(0.14 * s, 3.6 * s, 0.14 * s, M.frame, -len / 2 + Math.min(fp, n) * pitch, 0.05, 1.35 * s, g);
      box(len + 0.3 * s, 0.22 * s, 0.12 * s, M.yellow, 0, 3.5 * s, 0.35 * s, g); [0, 1].forEach(function (k) { box(0.14 * s, 0.1 * s, 1.2 * s, M.frame, -len / 2 + k * len, 3.62 * s, 0.75 * s, g); });
      for (var mp = 2; mp < n; mp += 2) box(0.12 * s, 0.1 * s, 1.2 * s, M.frame, -len / 2 + mp * pitch, 3.62 * s, 0.75 * s, g);
      var tr = x0 + pitch; box(0.4 * s, 0.25 * s, 0.3 * s, M.motor, tr, 3.25 * s, 0.35 * s, g); tube([tr, 3.25 * s, 0.35 * s], [tr, 2.4 * s, 0.35 * s], 0.012 * s, M.dark, g, 4); box(0.18 * s, 0.12 * s, 0.1 * s, M.yellow, tr, 2.3 * s, 0.35 * s, g);
      putPlate(g, 'M', 'Maintenance hoist · module exchange', 1.6 * s, x0 + pitch * 2, 3.86 * s, 0.42 * s);
    }

    var ix = -len / 2 - 0.9 * s; box(0.5 * s, 0.5 * s, 0.4 * s, M.paint, ix, yF - 0.25 * s, zF, g);
    tube([ix - 0.25 * s, yF, zF - 0.1 * s], [ix - 0.9 * s, yF, zF - 0.1 * s], hr, C.A, g, 10); tube([ix - 0.25 * s, yF - 0.15 * s, zF + 0.1 * s], [ix - 0.9 * s, yF - 0.15 * s, zF + 0.1 * s], hr, C.B, g, 10);
    putPlate(g, 'IN', 'Inlet selector · A or B', 1.2 * s, ix - 0.1 * s, yF + 0.5 * s, zF + 0.21 * s);

    var ox = len / 2 + 0.9 * s; box(0.5 * s, 0.5 * s, 0.4 * s, M.paint, ox, yR - 0.25 * s, zR, g);
    tube([ox + 0.25 * s, yR, zR - 0.1 * s], [ox + 0.9 * s, yR, zR - 0.1 * s], hr, C.A, g, 10); tube([ox + 0.25 * s, yR - 0.15 * s, zR + 0.1 * s], [ox + 0.9 * s, yR - 0.15 * s, zR + 0.1 * s], hr, C.B, g, 10);
    putPlate(g, 'OUT', 'Outlet diverter · A or B', 1.2 * s, ox + 0.1 * s, yF + 0.5 * s, zF + 0.21 * s);
    [ix, ox].forEach(function (x) { box(0.1 * s, yF - 0.5 * s, 0.1 * s, M.frame, x, 0, x < 0 ? zF : zR, g); });

    var act = []; kinds.forEach(function (k, i) { if (k !== 'open') act.push(i); });

    var zj = 0.98 * s; box(len - pitch * 0.4, 0.16 * s, 0.32 * s, M.panelDark, 0, 0.02, zj, g); box(len - pitch * 0.4, 0.02, 0.36 * s, M.grate, 0, 0.18 * s, zj, g);
    act.forEach(function (i) { [-0.45, 0.45].forEach(function (d) { cyl(0.04 * s, zj - 0.8 * s, M.steel, slots[i] + d * s, 0.55 * s, (0.8 * s + zj) / 2, g, 'z', null, 8); cyl(0.07 * s, 0.03 * s, M.steel, slots[i] + d * s, 0.55 * s, 0.8 * s, g, 'z', null, 10);
      tube([slots[i] + d * s, 0.55 * s, zj], [slots[i] + d * s, 0.18 * s, zj], 0.03 * s, M.belt, g, 6); }); });
    function grp(name, label) { var r = new T.Group(); r.name = 'route-' + name; r.userData.pivot = true; r.visible = name === routeName; g.add(r); routes.push(r);
      putPlate(r, label[0], label + ' route · illustrative', 2.0 * s, 0, 3.55 * s, zb - 0.1 * s); return r; }
    var rr = hr * 2.3;
    function drop(r, i, which) { var x = slots[i] + (which === 'F' ? -0.35 : 0) * s, y = which === 'F' ? yF : yR, z = which === 'F' ? zF : zR; tube([x, y, z], [x, 1.1 * s, z], rr * 0.55, C.route, r, 8); tube([x, 1.1 * s, z], [x, 1.1 * s, -0.5 * s], rr * 0.55, C.route, r, 8); }
    function hdr(r, a, b, which) { var y = which === 'F' ? yF : yR, z = which === 'F' ? zF : zR; tube([a, y, z], [b, y, z], rr, C.route, r, 10); }
    function jump(r, i, j) {
      var a = slots[i] + 0.45 * s, b = slots[j] - 0.45 * s, y = 0.22 * s, z = zj;
      [[a, 0.55 * s, z], [a, y, z], [b, y, z], [b, 0.55 * s, z]].reduce(function (p, q) { tube(p, q, rr * 0.55, C.route, r, 8); ball(rr * 0.6, C.route, q[0], q[1], q[2], r); return q; });
    }
    var par = grp('parallel', 'Parallel'), ser = grp('serial', 'Serial'), mix = grp('mixed', 'Mixed');
    hdr(par, ix, slots[act[act.length - 1]], 'F'); hdr(par, slots[act[0]], ox, 'R'); act.forEach(function (i) { drop(par, i, 'F'); drop(par, i, 'R'); });
    hdr(ser, ix, slots[act[0]] - 0.35 * s, 'F'); drop(ser, act[0], 'F'); for (var q = 0; q < act.length - 1; q++) jump(ser, act[q], act[q + 1]); drop(ser, act[act.length - 1], 'R'); hdr(ser, slots[act[act.length - 1]], ox, 'R');
    var half = Math.max(1, Math.floor(act.length / 2));
    hdr(mix, ix, slots[act[half - 1]] - 0.35 * s, 'F'); for (var m2 = 0; m2 < half; m2++) { drop(mix, act[m2], 'F'); jump(mix, act[m2], act[half]); }
    for (var m3 = half; m3 < act.length - 1; m3++) jump(mix, act[m3], act[m3 + 1]); drop(mix, act[act.length - 1], 'R'); hdr(mix, slots[act[act.length - 1]], ox, 'R');
    [['A', -0.1, yF, ix - 0.25 * s, ix - 0.9 * s, zF], ['B', 0.1, yF - 0.15 * s, ix - 0.25 * s, ix - 0.9 * s, zF], ['A', -0.1, yR, ox + 0.25 * s, ox + 0.9 * s, zR], ['B', 0.1, yR - 0.15 * s, ox + 0.25 * s, ox + 0.9 * s, zR]].forEach(function (q) {
      var sg = g.getObjectByName('stream-' + q[0]) || addStream(Object.assign(new T.Group(), { name: 'stream-' + q[0] })); if (!sg.parent) g.add(sg);
      tube([q[3], q[2], q[5] + q[1] * s], [q[4], q[2], q[5] + q[1] * s], hr * 1.45, C.route, sg, 10); });
    [par, ser, mix, g.getObjectByName('stream-A'), g.getObjectByName('stream-B')].forEach(function (r) { window.DarklabModels.Set3.merge(r); });
    g.userData.inA = p3(ix - 0.9 * s, yF, zF - 0.1 * s); g.userData.inB = p3(ix - 0.9 * s, yF - 0.15 * s, zF + 0.1 * s);
    g.userData.slots = slots; g.userData.slotZ = 0.1 * s; g.userData.outA = p3(ox + 0.9 * s, yR, zR - 0.1 * s); g.userData.outB = p3(ox + 0.9 * s, yR - 0.15 * s, zR + 0.1 * s); g.userData.len = len;
    return g;
  }
  function setRoute(n) { routeName = n; routes.forEach(function (r) { r.visible = r.name === 'route-' + n; }); }

  function samplePoint(code, s) {
    s = s || 1; var g = new T.Group();
    box(0.09 * s, 0.07 * s, 0.07 * s, M.dark, 0, 0, 0, g); cyl(0.012 * s, 0.22 * s, M.steel, 0, -0.22 * s, 0, g, null, null, 6);
    box(0.12 * s, 0.03 * s, 0.12 * s, M.frame, 0, -0.32 * s, 0, g); cyl(0.04 * s, 0.13 * s, C.glass, 0, -0.29 * s, 0, g, null, null, 10); cyl(0.034 * s, 0.07 * s, C.liq, 0, -0.29 * s, 0, g, null, null, 10); cyl(0.042 * s, 0.025 * s, M.yellow, 0, -0.16 * s, 0, g, null, null, 10);
    if (code) putPlate(g, code, null, 0.16 * s, 0, 0.12 * s, 0.05 * s, '#C9961E');
    return g;
  }

  function dripTray(w, d) { var g = new T.Group(); box(w, 0.03, d, M.steel, 0, 0, 0, g); [-1, 1].forEach(function (k) { box(w, 0.1, 0.05, M.yellow, 0, 0, k * d / 2, g); box(0.05, 0.1, d, M.yellow, k * w / 2, 0, 0, g); }); return g; }
  return { C: C, plate: plate, putPlate: putPlate, mill: mill, sxBank: sxBank, clm: clm, groupRack: groupRack, receiver: receiver, ed: ed, rdx: rdx, openSlot: openSlot,
    bay: bay, edP: edP, rdxP: rdxP, setRoute: setRoute, route: function () { return routeName; }, samplePoint: samplePoint, dripTray: dripTray,
    addStream: addStream, setStream: setStream, setLit: setLit, lit: function () { return lit; }, stream: function () { return streamName; },
    spinners: spinners, spin: function (scene) { spinners.forEach(function (o) { if (o.userData.spin === scene) o.rotation.y += 0.35; }); return spinners.length; } };
})();
