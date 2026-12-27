(function () {
  'use strict';
  DLKit.register('furnace', { standard: 'reference', build: function (K, size) {
    var T = THREE, M = K.M, g = new T.Group();
    var W = size.w, D = size.d, H = size.h;
    var FOOT = 0.008, GAP = 0.004, BASE = 0.150;
    var R = 0.150, CH_W = 0.40, CH_D = 2 * R;
    var lowH = H - FOOT - BASE - GAP - GAP - R;
    var seamY = FOOT + BASE + GAP + lowH + GAP / 2, front = D / 2;

    g.add(K.feet(W - 0.04, D - 0.04, 0.014, FOOT));
    g.add(K.rbox(W, BASE, D, 0.016, M.shell(), 0, FOOT, 0));
    g.add(K.rbox(CH_W - 0.01, GAP, CH_D - 0.01, 0.02, M.graphite(), 0, FOOT + BASE, 0));

    var py = FOOT + BASE / 2, zf = front + 0.002;
    g.add(K.panel(0.250, 0.098, 0.0025, 0.008, M.graphite(), -0.150, py, front - 0.0005));
    g.add(K.panel(0.096, 0.062, 0.0014, 0.004, M.rubber(), -0.205, py, zf));
    var scr = new T.Mesh(K.geo('tf-screen', function () { return new T.PlaneGeometry(0.088, 0.054); }), M.screen());
    scr.position.set(-0.205, py, zf + 0.0016); g.add(scr);
    g.add(K.cyl(0.0200, 0.0050, M.rubber(), -0.110, py - 0.008, zf + 0.0025, 'z'));
    g.add(K.cyl(0.0170, 0.0150, M.steel(), -0.110, py - 0.008, zf + 0.0100, 'z'));
    g.add(K.box(0.002, 0.010, 0.0008, M.graphite(), -0.110, py - 0.002, zf + 0.0175));
    g.add(K.panel(0.022, 0.012, 0.002, 0.004, M.shellDark(), -0.062, py + 0.022, zf));
    g.add(K.panel(0.022, 0.012, 0.002, 0.004, M.shellDark(), -0.062, py + 0.002, zf));
    g.add(K.cyl(0.0028, 0.0016, M.led(), -0.062, py - 0.024, zf + 0.0008, 'z'));
    g.add(K.panel(0.030, 0.044, 0.004, 0.005, M.rubber(), 0.055, py, front - 0.001));
    g.add(K.panel(0.020, 0.032, 0.003, 0.003, M.graphite(), 0.055, py, front + 0.003));
    var vent = K.slots(12, 0.0035, 0.070, 0.0105, M.graphite(), false); vent.position.set(0.195, py, front + 0.0004); g.add(vent);

    var y0 = FOOT + BASE + GAP;
    g.add(K.rbox(CH_W, lowH, CH_D, 0.022, M.shell(), 0, y0, 0));
    g.add(K.rbox(CH_W - 0.008, GAP, CH_D - 0.008, 0.02, M.graphite(), 0, y0 + lowH, 0));
    var lidG = K.geo('tf-lid', function () { var c = new T.CylinderGeometry(R, R, CH_W, 56, 1, false, 0, Math.PI); c.rotateZ(Math.PI / 2); return c; });
    g.add(K.mesh(lidG, M.shellDark(), 0, y0 + lowH + GAP, 0));

    [-1, 1].forEach(function (s) { g.add(K.cyl(0.062, 0.014, M.ceramic(), s * (CH_W / 2 + 0.004), seamY, 0, 'x')); });

    var a = 0.62, hy = seamY + R * Math.sin(a), hz = R * Math.cos(a);
    g.add(K.cyl(0.0065, 0.210, M.steel(), 0, hy + 0.014, hz + 0.022, 'x'));
    [-1, 1].forEach(function (s) {
      var st = K.cyl(0.0045, 0.030, M.steel(), s * 0.085, hy + 0.006, hz + 0.010, 'z'); st.rotation.x = -a * 0.6; g.add(st);
      g.add(K.box(0.022, 0.046, 0.007, M.steel(), s * 0.150, seamY - 0.023, R + 0.0005));
      g.add(K.box(0.026, 0.012, 0.010, M.graphite(), s * 0.150, seamY + 0.012, R));
      g.add(K.cyl(0.008, 0.050, M.steel(), s * 0.120, seamY, -R - 0.004, 'x'));
    });

    var CAPL = 0.030;
    g.add(K.cyl(0.0250, W - 2 * CAPL, M.glass(), 0, seamY, 0, 'x'));
    g.add(K.cyl(0.0210, CH_W + 0.02, M.hot(), 0, seamY, 0, 'x'));
    [-1, 1].forEach(function (s) {
      g.add(K.cyl(0.0330, CAPL, M.steel(), s * (W / 2 - CAPL / 2), seamY, 0, 'x'));
      g.add(K.cyl(0.0290, 0.010, M.graphite(), s * (W / 2 - CAPL - 0.005), seamY, 0, 'x'));
      var postH = seamY - 0.030 - (FOOT + BASE);
      g.add(K.box(0.010, postH, 0.040, M.steel(), s * (W / 2 - 0.060), FOOT + BASE, 0));
      g.add(K.cyl(0.0300, 0.012, M.steel(), s * (W / 2 - 0.060), seamY, 0, 'x'));
    });
    return g;
  } });
})();
