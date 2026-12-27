window.LabBay = (function () {
  'use strict';
  var LA = window.LabApparatus, K = LA.kit, T = K.T, M = K.M, C = K.C;
  var box = K.box, cyl = K.cyl, rod = K.rod, port = K.port, tube = K.tube, lamp = K.lamp;
  var BYP = 0x8E97B8, IN = [-0.05, 0.345, 0.07], OUT = [0.05, 0.345, 0.07];
  var collarIn = K.tubeM(C.feedH), collarOut = K.tubeM(C.retH), blank = new T.MeshStandardMaterial({ color: 0xF0C419, roughness: 0.5 });

  function dock(p, x) {
    var g = new T.Group(); g.position.set(x, 0.03, 0); p.add(g);
    box(0.38, 0.014, 0.34, M.drivePlate, g, 0, 0, 0);
    [[-0.16, -0.14], [0.16, -0.14], [-0.16, 0.14], [0.16, 0.14]].forEach(function (q) { cyl(0.006, 0.016, M.steel, g, q[0], 0.014, q[1]); });
    box(0.06, 0.012, 0.012, M.dark, g, 0, 0.014, 0.165);
    return g;
  }
  function iface(g) {
    box(0.16, 0.024, 0.024, M.dark, g, 0, 0.3, 0.07);
    rod([0, 0.04, 0.07], [0, 0.3, 0.07], 0.006, M.steel, g);
    port(g, IN[0], 0.32, IN[2]); port(g, OUT[0], 0.32, OUT[2]);
    cyl(0.012, 0.006, collarIn, g, IN[0], 0.322, IN[2]); cyl(0.012, 0.006, collarOut, g, OUT[0], 0.322, OUT[2]);
  }
  function edModule() {
    var g = new T.Group();
    K.stack(g, -0.02, 0.045, -0.04, 0.16, 0.24, 12);
    box(0.07, 0.13, 0.09, M.panel, g, 0.13, 0.045, -0.04); box(0.04, 0.016, 0.002, M.lcd, g, 0.13, 0.15, 0.006).castShadow = false; lamp(g, 0.145, 0.12, 0.007, 7);
    box(0.01, 0.05, 0.02, M.cap, g, -0.11, 0.2, 0.02); box(0.01, 0.05, 0.02, M.dark, g, 0.07, 0.2, 0.02);
    tube(g, [[IN[0], 0.31, IN[2]], [-0.07, 0.27, 0.06], [-0.07, 0.22, 0.04]], C.feedH, 7, 0.004);
    tube(g, [[0.03, 0.22, 0.04], [0.04, 0.27, 0.06], [OUT[0], 0.31, OUT[2]]], C.retH, 7, 0.004);
    iface(g); return g;
  }
  function rdxModule() {
    var g = new T.Group(), v = new T.Group(); v.position.set(-0.08, 0.045, -0.04); g.add(v);
    var sh = cyl(0.055, 0.25, M.glass, v, 0, 0, 0); sh.castShadow = false; sh.renderOrder = 2;
    cyl(0.051, 0.16, K.liquid(0xC9E4DE), v, 0, 0.005, 0);
    K.mesh(new T.TorusGeometry(0.06, 0.005, 6, 24), M.drivePlate, v, 0, 0.2, 0).rotation.x = Math.PI / 2;
    rod([0, 0.2, -0.06], [0, 0.27, -0.12], 0.004, M.steel, v); box(0.016, 0.3, 0.016, M.alu, v, 0, 0, -0.13);
    cyl(0.06, 0.016, M.steel, v, 0, 0.25, 0); K.drive(v, 0, 0.266, 0, 8); K.shaft(v, 0, 0.27, 0.03, 0, 0.034);
    var cs = new T.Group(); cs.position.set(0.1, 0.045, -0.05); g.add(cs); K.stack(cs, 0, 0, 0, 0.1, 0.17, 8).rotation.y = Math.PI / 2;
    tube(g, [[-0.03, 0.12, -0.04], [0.02, 0.08, 0.04], [0.09, 0.1, 0.04]], C.carA, 8, 0.004);
    tube(g, [[0.11, 0.2, -0.02], [0.03, 0.27, -0.06], [-0.07, 0.28, -0.04]], C.carA, 8, 0.004);
    tube(g, [[IN[0], 0.31, IN[2]], [-0.06, 0.29, 0.0], [-0.09, 0.3, -0.04]], C.feedH, 8, 0.004);
    tube(g, [[0.12, 0.14, 0.02], [0.08, 0.24, 0.07], [OUT[0], 0.31, OUT[2]]], C.retH, 8, 0.004);
    iface(g); return g;
  }
  function openSlot(p, x) {
    var g = new T.Group(); g.position.set(x, 0.045, 0); p.add(g);
    [[-0.17, 0, 0.36, 0.012], [0.17, 0, 0.36, 0.012]].forEach(function (q) { box(q[3], 0.004, q[2], blank, g, q[0], 0, 0); });
    [-0.17, 0.17].forEach(function (z) { box(0.34, 0.004, 0.012, blank, g, 0, 0, z * 0.95); });
    rod([0, 0, 0.07], [0, 0.29, 0.07], 0.006, M.steel, g); box(0.16, 0.024, 0.024, M.dark, g, 0, 0.29, 0.07);
    cyl(0.014, 0.02, blank, g, IN[0], 0.31, IN[2]); cyl(0.014, 0.02, blank, g, OUT[0], 0.31, OUT[2]);
    return g;
  }
  function plate(p, code, name, x, y, z, s) { var pl = window.LabModules.plate(code, name); pl.scale.setScalar(s || 0.42); pl.position.set(x, y, z); p.add(pl); return pl; }

  function bay() {
    var g = new T.Group(), P = 0.46, N = 5, len = (N - 1) * P + 0.86, sx = [], kinds = ['ed', 'rdx', 'ed', 'rdx', 'open'];
    var yF = 0.5, zF = -0.15, yR = 0.58, zR = -0.21, yB = 0.66, zB = -0.18;
    for (var i = 0; i < N; i++) sx.push(-len / 2 + 0.43 + i * P);
    box(len, 0.03, 0.5, M.steel, g, 0, 0, -0.02);
    for (var x = -len / 2 + 0.03; x <= len / 2; x += (len - 0.06) / 3) box(0.035, 0.74, 0.035, M.alu, g, x, 0.03, -0.24);
    box(len, 0.03, 0.035, M.alu, g, 0, 0.74, -0.24);
    rod([-len / 2 + 0.12, yF, zF], [len / 2 - 0.04, yF, zF], 0.012, K.tubeM(C.feedH), g);
    rod([-len / 2 + 0.04, yR, zR], [len / 2 - 0.12, yR, zR], 0.012, K.tubeM(C.retH), g);
    rod([-len / 2 + 0.06, yB, zB], [len / 2 - 0.06, yB, zB], 0.01, K.tubeM(BYP), g);
    for (x = -len / 2 + 0.2; x < len / 2; x += 0.5) [[yF, zF], [yR, zR], [yB, zB]].forEach(function (q) { rod([x, q[0], q[1]], [x, 0.74, -0.24], 0.003, M.steel, g); box(0.028, 0.02, 0.028, M.steel, g, x, q[0] - 0.01, q[1]); });

    var use = { feed: [['parallel', 'mixed', 'serial'], ['parallel', 'mixed'], ['parallel'], ['parallel']], ret: [['parallel'], ['parallel'], ['parallel', 'mixed'], ['parallel', 'mixed', 'serial']],
      byIn: [['mixed'], ['mixed'], [], []], byOut: [[], [], ['mixed'], ['mixed']] };
    var fTap = [], rTap = [], bTap = [];
    sx.forEach(function (x0, i) {
      dock(g, x0);
      var f = [x0 - 0.07, yF - 0.035, zF + 0.02], r = [x0 + 0.07, yR - 0.035, zR + 0.03], b = [x0, yB - 0.035, zB + 0.03];
      box(0.034, 0.05, 0.04, M.steel, g, f[0], yF - 0.025, zF); box(0.03, 0.008, 0.008, M.cap, g, f[0], yF + 0.03, zF + 0.025);
      box(0.034, 0.05, 0.04, M.steel, g, r[0], yR - 0.025, zR); box(0.03, 0.008, 0.008, M.cap, g, r[0], yR + 0.03, zR + 0.025);
      box(0.03, 0.04, 0.034, M.steel, g, b[0], yB - 0.02, zB);
      if (i < 4) { lamp(g, f[0], yF + 0.005, zF + 0.022, null).userData.routes = use.feed[i]; lamp(g, r[0], yR + 0.005, zR + 0.022, null).userData.routes = use.ret[i];
        lamp(g, b[0], yB + 0.01, zB + 0.02, null).userData.routes = use.byIn[i].concat(use.byOut[i]); }
      fTap.push(f); rTap.push(r); bTap.push(b);
      if (kinds[i] === 'open') { openSlot(g, x0); plate(g, '+', 'Open slot', x0, 0.06, 0.215, 0.36).rotation.x = -0.6; return; }
      var m = kinds[i] === 'ed' ? edModule() : rdxModule(); m.position.set(x0, 0.045, 0); g.add(m);
      plate(m, kinds[i] === 'ed' ? 'ED' : 'RDX', kinds[i] === 'ed' ? 'ED module' : 'RDX module', 0, 0.012, 0.215, 0.36).rotation.x = -0.6;
      if (i === 0) m.userData.unitSlot = 'mod-ed'; if (i === 1) m.userData.unitSlot = 'mod-rdx';
      g.userData['slot' + i] = m;
    });
    function at(i, q) { return [sx[i] + q[0], 0.045 + q[1], q[2]]; }
    function seg(grp, a, b, hex, lift) { tube(grp, [a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + (lift || 0.06), (a[2] + b[2]) / 2 + 0.03], b], hex, 7, 0.0065); }
    function grp(name) { var r = new T.Group(); r.name = 'route-' + name; g.add(r); K.addRoute(r); return r; }
    var par = grp('parallel'), ser = grp('serial'), mix = grp('mixed');
    [[par, 'P', 'Parallel route'], [ser, 'S', 'Serial route'], [mix, 'M', 'Mixed route']].forEach(function (q) { plate(q[0], q[1], q[2], sx[4] + 0.12, 0.2, 0.21, 0.4); });
    for (i = 0; i < 4; i++) { seg(par, fTap[i], at(i, IN), C.feedH, 0.02); seg(par, at(i, OUT), rTap[i], C.retH, 0.02); }
    seg(ser, fTap[0], at(0, IN), C.feedH, 0.02);
    for (i = 0; i < 3; i++) tube(ser, [at(i, OUT), [(sx[i] + sx[i + 1]) / 2, 0.47, 0.16], at(i + 1, IN)], C.process, 7, 0.0065);
    seg(ser, at(3, OUT), rTap[3], C.retH, 0.02);
    [0, 1].forEach(function (j) { seg(mix, fTap[j], at(j, IN), C.feedH, 0.02); seg(mix, at(j, OUT), bTap[j], BYP, 0.04); });
    [2, 3].forEach(function (j) { seg(mix, bTap[j], at(j, IN), BYP, 0.02); seg(mix, at(j, OUT), rTap[j], C.retH, 0.02); });

    var xi = -len / 2 + 0.07; box(0.07, 0.11, 0.07, M.panel, g, xi, yF - 0.06, zF);
    port(g, xi - 0.035, yF - 0.02, zF + 0.02, '-x'); port(g, xi - 0.035, yF + 0.025, zF + 0.02, '-x');
    lamp(g, xi + 0.02, yF + 0.02, zF + 0.037, 15); lamp(g, xi + 0.02, yF - 0.02, zF + 0.037, 19);
    rod([xi + 0.035, yF, zF], [-len / 2 + 0.12, yF, zF], 0.012, K.tubeM(C.feedH), g);

    var xo = len / 2 - 0.07; box(0.07, 0.11, 0.07, M.panel, g, xo, yR - 0.06, zR);
    port(g, xo + 0.035, yR - 0.02, zR + 0.02, 'x'); port(g, xo + 0.035, yR + 0.025, zR + 0.02, 'x');
    lamp(g, xo - 0.02, yR + 0.02, zR + 0.037, 16); lamp(g, xo - 0.02, yR - 0.02, zR + 0.037, 17);

    box(0.13, 0.12, 0.03, M.panel, g, sx[4] + 0.12, 0.05, 0.2);
    ['serial', 'parallel', 'mixed'].forEach(function (nm, k) { lamp(g, sx[4] + 0.08 + k * 0.04, 0.13, 0.217, null).userData.route = nm; });
    g.userData.ports = { inA: [xi - 0.065, yF + 0.025, zF + 0.02], inB: [xi - 0.065, yF - 0.02, zF + 0.02], outA: [xo + 0.065, yR + 0.025, zR + 0.02], outB: [xo + 0.065, yR - 0.02, zR + 0.02] };
    g.userData.len = len;
    return g;
  }

  function clm() {
    var g = new T.Group(), V = C.yout, white = M.white, stripe = K.tubeM(V);
    box(0.64, 0.14, 0.4, white, g, 0, 0, 0); box(0.64, 0.012, 0.402, stripe, g, 0, 0.12, 0);
    box(0.2, 0.07, 0.004, M.panel, g, 0.17, 0.035, 0.2); box(0.11, 0.045, 0.002, M.lcd, g, 0.15, 0.048, 0.203).castShadow = false;
    lamp(g, 0.24, 0.07, 0.204, 11); lamp(g, 0.26, 0.07, 0.204, 11);
    var tw = new T.Group(); tw.position.set(-0.17, 0.14, -0.04); g.add(tw);
    box(0.012, 0.56, 0.26, white, tw, -0.12, 0, 0); box(0.012, 0.56, 0.26, white, tw, 0.12, 0, 0); box(0.25, 0.56, 0.012, white, tw, 0, 0, -0.125);
    box(0.26, 0.05, 0.27, white, tw, 0, 0.56, 0); box(0.26, 0.008, 0.27, stripe, tw, 0, 0.58, 0);
    var win = box(0.23, 0.52, 0.006, M.acrylic, tw, 0, 0.02, 0.13); win.renderOrder = 3;
    box(0.008, 0.52, 0.012, M.dark, tw, 0.115, 0.02, 0.13); box(0.006, 0.12, 0.01, M.steel, tw, 0.1, 0.22, 0.138);
    [-0.045, 0.045].forEach(function (cx, k) {
      var col = cyl(0.022, 0.42, M.glass, tw, cx, 0.06, 0.02); col.castShadow = false; col.renderOrder = 2;
      cyl(0.019, 0.3, K.liquid(0xD7CDEA), tw, cx, 0.08, 0.02); cyl(0.019, 0.05 + k * 0.03, K.liquid(0x6E5A9A), tw, cx, 0.24 - k * 0.06, 0.02);
      cyl(0.026, 0.02, M.drivePlate, tw, cx, 0.05, 0.02); cyl(0.026, 0.02, M.drivePlate, tw, cx, 0.47, 0.02);
    });
    [0.12, 0.36].forEach(function (y) { box(0.2, 0.014, 0.014, M.alu, tw, 0, y, -0.02); });

    var vp = new T.Group(); vp.position.set(0.1, 0.14, 0.05); g.add(vp);
    box(0.16, 0.3, 0.05, M.panel, vp, 0, 0, -0.08);
    var head = cyl(0.058, 0.035, M.alu, vp, 0, 0.17, -0.04); head.rotation.x = Math.PI / 2; head.position.set(0, 0.17, -0.035);
    var knob = cyl(0.022, 0.03, M.dark, vp, 0, 0.17, -0.01); knob.rotation.x = Math.PI / 2; knob.position.set(0, 0.17, -0.01);
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3, px = Math.cos(a) * 0.044, py = 0.17 + Math.sin(a) * 0.044;
      var pt = cyl(0.006, 0.02, M.steel, vp, px, py, -0.005); pt.rotation.x = Math.PI / 2; pt.position.set(px, py, -0.005); }
    lamp(vp, 0, 0.245, -0.03, 11);
    var car = K.carousel(10, new T.MeshStandardMaterial({ color: 0x7E64B2, roughness: 0.5 })); car.position.set(0.23, 0.14, 0.08); g.add(car);
    var VY = 0.31 + 0.14, VZ = 0.045;
    tube(g, [[-0.3, 0.2, 0.12], [-0.26, 0.18, 0.2], [0.0, 0.2, 0.21], [0.056, VY - 0.03, VZ]], C.yin, 11, 0.004);
    tube(g, [[0.07, VY + 0.04, VZ], [0.04, 0.78, 0.06], [-0.215, 0.78, -0.02], [-0.215, 0.71, -0.02]], C.yin, 11, 0.004);
    tube(g, [[-0.215, 0.2, -0.02], [-0.21, 0.165, 0.05], [0.0, 0.17, 0.12], [0.06, VY - 0.045, VZ]], C.yout, 11, 0.004);
    tube(g, [[0.144, VY, VZ], [0.2, 0.36, 0.1], [0.23, 0.26, 0.1], [0.23, 0.215, 0.08]], C.yout, 11, 0.004);
    tube(g, [[0.3, 0.2, 0.06], [0.33, 0.2, 0.06]], C.yout, 11, 0.004);
    return g;
  }
  return { bay: bay, clm: clm };
})();
