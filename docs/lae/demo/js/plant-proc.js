(function () {
  'use strict';
  var T = THREE, P = window.PlantKit, M = P.M, L7 = window.PlantLAE, C = L7.C, V = T.Vector3, box = P.box, cyl = P.cyl, tube = P.tube, dome = P.dome;
  function p3(x, y, z) { return new V(x, y, z); }
  var MIX = new T.MeshStandardMaterial({ color: new T.Color(0xD6C493).convertSRGBToLinear(), roughness: 0.7, transparent: true, opacity: 0.9 });
  function om(hex) { return new T.MeshStandardMaterial({ color: new T.Color(hex).convertSRGBToLinear(), roughness: 0.25 }); }
  var SL = om(0xD8D2C4), SH = om(0xA7B0B8), SM = om(0xC9B27A), SC = om(0xB5D6D0);
  function tm(hex) { return new T.MeshStandardMaterial({ color: new T.Color(hex).convertSRGBToLinear(), roughness: 0.2, transparent: true, opacity: 0.85 }); }
  var NU = tm(0xD8D2C4), NL = tm(0xA7B0B8);
  var TUB = new T.MeshStandardMaterial({ color: new T.Color(0x8A6F52).convertSRGBToLinear(), roughness: 0.7 });

  function nozzle(g, x, y, z, dir, r, len) {
    len = len || 0.2; var s = dir.charAt(0) === '-' ? -1 : 1, a = dir.replace('-', '');
    if (a === 'y') { cyl(r, len, M.steel, x, y, z, g, null, null, 10); cyl(r * 1.7, 0.03, M.steel, x, y + len, z, g, null, null, 12); return p3(x, y + len + 0.03, z); }
    var cx = x + (a === 'x' ? s * len / 2 : 0), cz = z + (a === 'z' ? s * len / 2 : 0), tx = x + (a === 'x' ? s * len : 0), tz = z + (a === 'z' ? s * len : 0);
    cyl(r, len, M.steel, cx, y, cz, g, a, null, 10); cyl(r * 1.7, 0.03, M.steel, tx, y, tz, g, a, null, 12);
    return p3(tx, y, tz);
  }

  function sight(g, x, y, z, w, h, kind, band) {
    box(w + 0.07, h + 0.07, 0.025, M.frame, x, y - 0.035, z + 0.012, g); box(w, h, 0.012, M.dark, x, y, z + 0.028, g);
    var zl = z + 0.036, t = 0.012;
    if (kind === 'mix') box(w, h * 0.74, t, SM, x, y, zl, g);
    else if (kind === 'band') { box(w, h * 0.9, t, SC, x, y, zl, g); box(w, h * 0.16, t + 0.004, band || C.clm, x, y + h * 0.42, zl, g); }
    else { var fh = kind === 'full' ? 0.5 : 0.42, fl = kind === 'full' ? 0.5 : 0.32;
      box(w, h * fh, t, SH, x, y, zl, g); box(w, h * fl, t, SL, x, y + h * fh, zl, g); box(w, 0.016, t + 0.004, M.dark, x, y + h * fh - 0.008, zl, g); }
  }

  function mixerSettler(n, o) {
    o = o || {}; var g = new T.Group(), p = o.pitch || 1.25, sw = o.sw || p - 0.2, sh = o.sh || 0.75, sd = o.sd || 1.45, ra = o.raise || 0.8, mr = o.mr || 0.33, mh = o.mh || 1.0;
    var glass = o.view === 'glass', len = n * p, zm = -(mr + 0.18), k = sw, fr = 0.05 * Math.max(1, k * 0.7), pr = 0.035 * Math.max(1, k * 0.75);
    [sd * 0.15, sd * 0.85, zm].forEach(function (z) { box(len + 0.1, 0.12, 0.1 * Math.max(1, k * 0.6), M.frame, 0, ra - 0.12, z, g);
      for (var q = 0; q <= n; q += 2) { var lx = -len / 2 + 0.08 + (len - 0.16) * Math.min(q, n) / n; box(0.09 * Math.max(1, k * 0.6), ra - 0.12, 0.09 * Math.max(1, k * 0.6), M.frame, lx, 0, z, g); } });
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + p * (i + 0.5), yt = ra + sh;
      if (glass) {
        box(sw, 0.04, sd, M.steel, x, ra, sd / 2, g); box(sw - 0.03, sh, sd - 0.03, C.glass, x, ra + 0.04, sd / 2, g);
        box(sw - 0.09, sh * 0.42, sd - 0.09, NL, x, ra + 0.045, sd / 2, g); box(sw - 0.09, sh * 0.3, sd - 0.09, NU, x, ra + 0.045 + sh * 0.42, sd / 2, g);
        box(sw - 0.085, 0.012, sd - 0.085, M.dark, x, ra + 0.04 + sh * 0.42, sd / 2, g);
        [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(fr, sh + 0.04, fr, M.frame, x + a * (sw / 2 - fr / 2), ra, sd / 2 + b * (sd / 2 - fr / 2), g); }); });
        box(sw + 0.03, 0.05, sd + 0.03, M.steel, x, yt + 0.04, sd / 2, g); yt += 0.09;
      } else {
        box(sw, sh, sd, M.tank, x, ra, sd / 2, g); box(sw + 0.04, 0.07, sd + 0.04, M.steel, x, ra + sh * 0.48, sd / 2, g); box(sw + 0.06, 0.07, sd + 0.06, M.steel, x, yt, sd / 2, g); yt += 0.07;
        cyl(0.3, 0.1, M.steel, x - sw * 0.2, yt, sd * 0.6, g, null, null, 18); cyl(0.33, 0.035, M.dark, x - sw * 0.2, yt + 0.1, sd * 0.6, g, null, null, 18);
        sight(g, x, ra + sh * 0.22, sd, sw * 0.5, sh * 0.6, 'phases');
      }
      nozzle(g, x + sw * 0.3, yt, sd * 0.3, 'y', pr * 0.8, 0.14);

      if (glass) { cyl(mr, mh, C.glass, x, ra + 0.04, zm, g, null, null, 22); cyl(mr - 0.03, mh * 0.72, MIX, x, ra + 0.045, zm, g, null, null, 20);
        cyl(mr + 0.03, 0.04, M.steel, x, ra, zm, g, null, null, 22); cyl(mr + 0.03, 0.05, M.steel, x, ra + 0.04 + mh, zm, g, null, null, 22);
        var imp = new T.Group(); imp.position.set(x, 0, zm); imp.userData.pivot = true; imp.userData.spin = 'pilot'; g.add(imp); L7.spinners.push(imp);
        cyl(0.018, mh * 0.7, M.steel, 0, ra + mh * 0.35, 0, imp, null, null, 6); box(mr * 0.9, 0.03, 0.06, M.steel, 0, ra + mh * 0.35, 0, imp); box(0.06, 0.03, mr * 0.9, M.steel, 0, ra + mh * 0.35, 0, imp); }
      else { cyl(mr, mh, M.tank, x, ra, zm, g, null, null, 22); dome(mr, M.tank, ra + mh, false, g, x, zm); cyl(mr * 1.01, 0.06, M.steel, x, ra + mh * 0.5, zm, g, null, null, 22);
        sight(g, x, ra + mh * 0.3, zm + mr - 0.02, mr * 0.34, mh * 0.42, 'mix'); }
      var dy = ra + mh + (glass ? 0.09 : mr * 0.33); cyl(mr * 0.3, 0.12, M.frame, x, dy, zm, g, null, null, 10); cyl(mr * 0.34, mr * 0.9, M.motor, x, dy + 0.12, zm, g, null, null, 14); cyl(mr * 0.36, 0.04, M.dark, x, dy + 0.12 + mr * 0.9, zm, g, null, null, 14);
      tube([x, ra + sh * 0.55, zm + mr - 0.02], [x, ra + sh * 0.55, 0.02], pr * 1.2, M.steel, g, 8);
      if (i < n - 1) {
        tube([x + sw * 0.36, ra + sh * 0.56, 0.02], [x + p - mr * 0.72, ra + sh * 0.56, zm + mr * 0.68], pr, M.belt, g, 6);
        tube([x + p - sw * 0.36, ra + sh * 0.44, 0.02], [x + mr * 0.72, ra + sh * 0.44, zm + mr * 0.68], pr, M.belt, g, 6);
      }
      if (o.taps) { var tp = L7.samplePoint(null, o.taps); tp.position.set(x + sw * (glass ? 0.3 : 0.38), ra + Math.max(0.42 * o.taps, sh * 0.2), sd + 0.05); g.add(tp); }
    }
    var x0 = -len / 2 + p / 2, xn = len / 2 - p / 2;
    g.userData.in = nozzle(g, x0 - mr + 0.02, ra + mh * 0.7, zm, '-x', pr * 1.3, 0.22);

    var eb = Math.max(0.12, sw * 0.12), yo = ra + sh * 0.5;
    [[x0 - sw / 2 - eb / 2, -1], [xn + sw / 2 + eb / 2, 1]].forEach(function (q) { box(eb, sh * 0.7, sd * 0.34, M.steel, q[0], ra + sh * 0.15, sd * 0.5, g); });
    g.userData.heavy = nozzle(g, x0 - sw / 2 - eb, yo, sd * 0.5, '-x', pr * 1.3, 0.22);
    g.userData.light = nozzle(g, xn + sw / 2 + eb, yo, sd * 0.5, 'x', pr * 1.3, 0.22);
    if (o.walk) {
      var ww = o.ww || 0.6, zw = zm - mr - 0.1 - ww / 2, wk = P.platform(len + 0.4, ww, o.walk, { rails: o.stairs ? 'ne' : 'n' }); wk.position.set(0, 0, zw); g.add(wk);
      if (o.stairs) { var sf = P.stairs(o.walk, ww - 0.1); sf.position.set(-len / 2 - 0.2 - sf.userData.run, 0, zw); g.add(sf); }
      else [1, 2].forEach(function (q) { box(0.3, 0.04, ww, M.grate, -len / 2 - 0.2 - 0.3 * (q - 0.5), o.walk * (3 - q) / 3 - 0.04, zw, g); box(0.04, o.walk * (3 - q) / 3, ww, M.frame, -len / 2 - 0.2 - 0.3 * (q - 0.5), 0, zw, g); });
      g.userData.walkZ = zw;
    }
    g.userData.len = len; g.userData.top = ra + mh + mr * 1.6; return g;
  }

  function columnSkid(n, o) {
    o = o || {}; var g = new T.Group(), r = o.r || 0.42, h = o.h || 4.0, ba = o.base || 0.9, p = 2 * r + 0.5, W = n * p + 0.4, zc = 0.25, top = ba + h, zf = zc + r + 0.28, zp = zc - r - 0.65, yd = ba + h * 0.7, pr = r * 0.13;
    [-1, 1].forEach(function (a) { [zp - 0.58, 1.0].forEach(function (z) { box(0.14, top + 0.75, 0.14, M.frame, a * (W / 2 - 0.07), 0, z, g); }); box(0.12, 0.14, 1.58 - zp, M.frame, a * (W / 2 - 0.07), top + 0.61, (zp - 0.58 + 1.0) / 2, g); });
    [zp - 0.58, 1.0].forEach(function (z) { box(W, 0.14, 0.12, M.frame, 0, top + 0.61, z, g); }); box(W, 0.12, 0.12, M.frame, 0, yd - 0.3, 1.0, g);
    for (var i = 0; i < n; i++) {
      var x = -W / 2 + 0.2 + p * (i + 0.5);
      cyl(r * 0.92, ba, M.paint, x, 0, zc, g, null, null, 20); cyl(r, h, M.tank, x, ba, zc, g, null, null, 24); dome(r, M.tank, top, false, g, x, zc);
      [0.2, 0.7].forEach(function (q) { cyl(r * 1.012, 0.06, M.steel, x, ba + h * q, zc, g, null, null, 24); });
      box(0.1, 0.1, 1.0 - zc - r + 0.05, M.frame, x, yd - 0.3, (zc + r + 1.0) / 2, g);
      sight(g, x, ba + h * 0.28, zc + r - 0.03, r * 0.36, h * 0.4, 'band');
      var tn = nozzle(g, x, top + r * 0.33, zc, 'y', pr, 0.22); tube([tn.x, tn.y, tn.z], [x, top + 0.48, zc], pr, M.steel, g, 8);
      nozzle(g, x, ba + 0.22, zc + r - 0.02, 'z', pr, 0.3);
    }
    cyl(pr * 1.15, W + 0.3, M.steel, 0, top + 0.48, zc, g, 'x', null, 10); cyl(pr * 1.15, W + 0.3, M.steel, 0, ba + 0.22, zf, g, 'x', null, 10);
    [-0.25, 0.25].forEach(function (q) { P.valve([q * W, ba + 0.22, zf], [1, 0, 0], pr * 1.15, g); });
    [-W / 2, 0, W / 2].forEach(function (x) { box(0.07, ba + 0.14, 0.07, M.frame, x * 0.9, 0, zf, g); });
    box(0.9, 1.7, 0.5, M.panelDark, -W / 2 + 0.65, 0, 1.3, g); box(0.5, 0.32, 0.02, M.screen, -W / 2 + 0.65, 1.15, 1.56, g);
    var pf = P.platform(W, 1.0, yd, { rails: 'nw' }); pf.position.set(0, 0, zp); g.add(pf);
    var ld = P.ladder(yd, true); ld.position.set(W / 2 + 0.07, 0, zp); ld.rotation.y = Math.PI / 2; g.add(ld);
    g.userData.in = p3(-W / 2 - 0.15, top + 0.48, zc); cyl(pr * 2, 0.03, M.steel, -W / 2 - 0.15, top + 0.48, zc, g, 'x', null, 12);
    g.userData.out = p3(W / 2 + 0.15, ba + 0.22, zf); cyl(pr * 2, 0.03, M.steel, W / 2 + 0.15, ba + 0.22, zf, g, 'x', null, 12);
    g.userData.W = W; g.userData.top = top + 0.75; return g;
  }

  function groupBattery(n, o) {
    o = o || {}; var g = new T.Group(), r = o.r || 0.24, h = o.h || 1.6, ba = o.base || 0.55, cr = o.cr || 0.33, ch = o.chh || 0.45, p = o.pitch || 0.85, len = n * p, yc = ba + h, pr = Math.max(0.03, r * 0.11), zr = r + 0.14;
    [-1, 1].forEach(function (s) { box(len + 0.2, 0.1, 0.1, M.frame, 0, ba + h * 0.55, s * zr, g); box(len + 0.2, 0.1, 0.1, M.frame, 0, 0.12, s * zr, g);
      for (var q = 0; q <= n; q += 2) box(0.1, ba + h * 0.55, 0.1, M.frame, -len / 2 - 0.05 + (len + 0.1) * Math.min(q, n) / n, 0, s * zr, g); });
    for (var i = 0; i < n; i++) {
      var x = -len / 2 + p * (i + 0.5);
      cyl(r * 0.3, ba * 0.55, M.tank, x, ba * 0.45, 0, g, null, r, 18); cyl(r, h, M.tank, x, ba, 0, g, null, null, 22); cyl(pr, ba * 0.3, M.steel, x, ba * 0.15, 0, g, null, null, 8); cyl(pr * 1.6, 0.03, M.steel, x, ba * 0.15, 0, g, null, null, 10);
      box(2 * r + 0.12, 0.06, 2 * zr, M.frame, x, ba + h * 0.55 + 0.1, 0, g);
      cyl(cr, ch, M.tank, x, yc, 0, g, null, null, 24); cyl(cr * 1.02, 0.05, M.steel, x, yc + ch, 0, g, null, null, 24); cyl(r, 0.1, M.tank, x, yc - 0.1, 0, g, null, cr, 22);
      cyl(cr * 0.2, 0.1, M.frame, x, yc + ch + 0.05, 0, g, null, null, 10); cyl(cr * 0.24, cr * 0.7, M.motor, x, yc + ch + 0.15, 0, g, null, null, 14);
      sight(g, x, ba + h * 0.12, r - 0.03, r * 0.42, h * 0.7, 'full'); sight(g, x, yc + ch * 0.2, cr - 0.03, cr * 0.4, ch * 0.5, 'mix');
      if (i < n - 1) { tube([x + cr * 0.95, yc + ch * 0.6, cr * 0.2], [x + p - cr * 0.95, yc + ch * 0.4, cr * 0.2], pr, M.belt, g, 6); tube([x + r * 0.95, ba + h * 0.1, -r * 0.2], [x + p - r * 0.95, ba + h * 0.1, -r * 0.2], pr, M.belt, g, 6); }
    }
    var xf = -len / 2 + p * (Math.floor(n / 2) + 0.5), x0 = -len / 2 + p / 2, xn = len / 2 - p / 2, zb = -(cr + 0.25), yb = yc - 0.3;
    g.userData.in = nozzle(g, xf, yc + ch + 0.05, cr * 0.6, 'y', pr * 1.2, 0.16);
    g.userData.outA = nozzle(g, xn + r - 0.02, ba + 0.25, 0, 'x', pr * 1.2, 0.3);
    tube([x0, yc + 0.1, -cr + 0.02], [x0, yc + 0.1, zb], pr * 1.2, C.B, g, 8); tube([x0, yc + 0.1, zb], [x0, yb, zb], pr * 1.2, C.B, g, 8); P.ball(pr * 1.4, C.B, x0, yc + 0.1, zb, g); P.ball(pr * 1.4, C.B, x0, yb, zb, g);
    cyl(pr * 1.2, xn - x0 + p / 2 + 0.15, C.B, (x0 + len / 2 + 0.15) / 2, yb, zb, g, 'x', null, 10); cyl(pr * 2.1, 0.03, M.steel, len / 2 + 0.15, yb, zb, g, 'x', null, 12);
    for (var k2 = 0; k2 <= n; k2 += 2) { var hx = -len / 2 + p / 2 + (len - p) * Math.min(k2, n) / n; box(0.05, 0.05, Math.abs(zb) - zr + 0.05, M.frame, hx + 0.2, yb - pr * 1.2 - 0.05, (zb - zr) / 2, g); box(0.05, yb - ba - h * 0.55, 0.05, M.frame, hx + 0.2, ba + h * 0.55, -zr, g); }
    g.userData.outB = p3(len / 2 + 0.15, yb, zb);
    if (o.walk) { var ww = o.ww || 0.6, zw = zb - 0.2 - ww / 2, pf = P.platform(len + 0.2, ww, o.walk, { rails: 'ne' }); pf.position.set(0, 0, zw); g.add(pf);
      var ld = P.ladder(o.walk, o.walk > 3); ld.position.set(-len / 2 - 0.17, 0, zw); ld.rotation.y = -Math.PI / 2; g.add(ld); }
    g.userData.len = len; g.userData.top = yc + ch + cr; return g;
  }

  function tubs(g, x, y, z, nx, nz, d) {
    d = d || 0.2; for (var i = 0; i < nx; i++) for (var j = 0; j < (nz || 1); j++) { var tx = x + (i - (nx - 1) / 2) * d, tz = z + (j - ((nz || 1) - 1) / 2) * d;
      cyl(d * 0.36, d * 0.6, C.white, tx, y, tz, g, null, null, 10); cyl(d * 0.39, d * 0.14, TUB, tx, y + d * 0.6, tz, g, null, null, 10); }
  }

  function solidStation(code) {
    var g = new T.Group(); box(1.1, 0.06, 0.6, M.steel, 0, 0.86, 0, g); [-1, 1].forEach(function (a) { [-1, 1].forEach(function (b) { box(0.05, 0.86, 0.05, M.frame, a * 0.5, 0, b * 0.25, g); }); });
    box(1.1, 0.04, 0.6, M.steel, 0, 0.3, 0, g); tubs(g, -0.1, 0.92, 0, 4, 2); tubs(g, 0, 0.34, 0, 4, 2); box(1.14, 0.05, 0.64, TUB, 0, 1.5, 0, g); [-1, 1].forEach(function (a) { box(0.04, 0.6, 0.04, M.frame, a * 0.53, 0.92, -0.27, g); });
    if (code) L7.putPlate(g, code, 'Retained solid samples', 1.1, 0, 1.75, 0.3, '#7A5F45');
    return g;
  }

  function qcLab(w, d, o) {
    o = o || {}; var g = P.room(w, d, 3.2, { desks: 0 }), zs = o.solidZ == null ? -0.6 : o.solidZ, xs = o.solX == null ? -w * 0.25 : o.solX, xp = w * 0.08, zb = -d / 2;
    g.children.slice().forEach(function (c) { if (c.position.y >= 3.19) g.remove(c); });
    box(0.1, 1.0, d * 0.62, M.panel, xp, 0, zb + d * 0.31, g); box(0.04, 1.1, d * 0.62, M.glass, xp, 1.0, zb + d * 0.31, g); box(0.12, 0.06, d * 0.62, M.panelDark, xp, 2.1, zb + d * 0.31, g);

    box(0.9, 0.7, 0.5, M.yellow, xs, 0.95, zb + 0.05, g); box(0.6, 0.45, 0.04, M.glass, xs, 1.07, zb - 0.2, g); box(1.0, 0.95, 0.6, C.white, xs, 0, zb + 0.5, g);
    for (var r = 0; r < 2; r++) for (var c2 = 0; c2 < 5; c2++) { cyl(0.035, 0.13, C.glass, xs - 0.3 + c2 * 0.15, 0.97, zb + 0.6 + r * 0.14, g, null, null, 8); cyl(0.028, 0.075, C.liq, xs - 0.3 + c2 * 0.15, 0.975, zb + 0.6 + r * 0.14, g, null, null, 8); }
    var x0 = -w / 2 + 0.25;
    box(1.2, 0.9, 0.65, C.white, x0 + 0.7, 0, zb + 0.55, g); box(1.0, 1.15, 0.6, M.glass, x0 + 0.7, 0.9, zb + 0.55, g); box(1.24, 0.1, 0.69, M.paint, x0 + 0.7, 2.05, zb + 0.55, g); cyl(0.12, 1.0, M.steel, x0 + 0.7, 2.15, zb + 0.5, g, null, null, 10);
    var bl = Math.max(1.6, d - 3.2);
    box(0.7, 0.9, bl, C.white, x0 + 0.4, 0, 0.5, g); box(0.72, 0.04, bl + 0.02, M.dark, x0 + 0.4, 0.9, 0.5, g);
    [-0.3, 0.3].forEach(function (q) { box(0.45, 0.42, 0.5, M.paint, x0 + 0.4, 0.94, 0.5 + q * bl, g); box(0.02, 0.24, 0.32, M.screen, x0 + 0.64, 1.03, 0.5 + q * bl, g); });
    for (var b = 0; b < 4; b++) { cyl(0.035, 0.13, C.glass, x0 + 0.4, 0.94, 0.5 - 0.22 + b * 0.15, g, null, null, 8); cyl(0.028, 0.075, C.liq, x0 + 0.4, 0.945, 0.5 - 0.22 + b * 0.15, g, null, null, 8); }
    L7.putPlate(g, 'SOL', 'Solution QC · liquid samples', Math.min(2.4, w * 0.28), (x0 + xp) / 2 + 0.3, 2.55, zb + 0.2, '#C9961E');

    var x1 = w / 2 - 0.25;
    box(0.5, 0.75, 0.8, TUB, x1 + 0.1, 0.9, zs, g); box(0.04, 0.5, 0.55, M.glass, x1 + 0.3, 1.0, zs, g); box(0.7, 0.9, 1.3, C.white, x1 - 0.4, 0, zs, g); box(0.72, 0.04, 1.32, M.dark, x1 - 0.4, 0.9, zs, g);
    tubs(g, x1 - 0.4, 0.94, zs, 2, 4);
    box(1.3, 0.9, 0.65, C.white, xp + 1.0, 0, zb + 0.55, g); box(1.2, 0.8, 0.6, M.panelDark, xp + 1.0, 0.9, zb + 0.55, g); box(0.7, 0.4, 0.02, M.glass, xp + 1.0, 1.1, zb + 0.86, g);
    if (w > 9) { box(1.1, 1.5, 0.9, M.paint, xp + 2.9, 0, zb + 0.7, g); box(0.5, 0.3, 0.02, M.screen, xp + 2.9, 1.0, zb + 1.16, g); }
    box(1.0, 1.5, 0.9, M.paint, (xp + x1) / 2 + 0.1, 0, d / 2 - 1.3, g); box(0.5, 0.3, 0.02, M.screen, (xp + x1) / 2 + 0.1, 1.0, d / 2 - 0.84, g);
    box(0.45, 1.6, 1.4, M.frame, x1 - 0.15, 0, d / 2 - 1.2, g); [0.35, 0.8, 1.25].forEach(function (y) { tubs(g, x1 - 0.2, y + 0.3, d / 2 - 1.2, 1, 5, 0.22); });
    L7.putPlate(g, 'SLD', 'Solid QC · retained solids', Math.min(2.4, w * 0.28), (xp + x1) / 2, 2.55, zb + 0.2, '#7A5F45');
    g.userData.solIn = p3(xs, 1.3, zb - 0.25); g.userData.solidIn = p3(w / 2 + 0.1, 1.0, zs);
    return g;
  }

  L7.nozzle = nozzle; L7.sight = sight; L7.mixerSettler = mixerSettler; L7.columnSkid = columnSkid; L7.groupBattery = groupBattery;
  L7.tubs = tubs; L7.solidStation = solidStation; L7.qcLab = qcLab; L7.TUB = TUB;
})();
