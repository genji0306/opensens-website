window.LabAnalytics = (function () {
  'use strict';
  var K = window.LabApparatus.kit, T = K.T, M = K.M, box = K.box, cyl = K.cyl, rod = K.rod, tube = K.tube;
  var std = function (h, r, m) { return new T.MeshStandardMaterial({ color: new T.Color(h).convertSRGBToLinear(), roughness: r, metalness: m || 0 }); };
  var shell = std(0xE9ECEA, 0.5), grey = std(0x5B6469, 0.45, 0.3), black = std(0x1F2427, 0.5);
  function screen(g, w, h, x, y, z) { var s = box(w, h, 0.004, M.lcd, g, x, y, z); s.castShadow = false; return s; }

  function handoff() {
    var g = new T.Group();
    box(0.34, 0.02, 0.3, M.steel, g, 0, 0, 0);
    [-1, 1].forEach(function (s) { box(0.02, 0.5, 0.02, M.alu, g, s * 0.14, 0.02, -0.11); box(0.02, 0.5, 0.02, M.alu, g, s * 0.14, 0.02, 0.11); });
    box(0.3, 0.02, 0.26, M.alu, g, 0, 0.5, 0);
    var hop = K.mesh(new T.CylinderGeometry(0.1, 0.03, 0.16, 20, 1, true), (function () { var m = M.steel.clone(); m.side = T.DoubleSide; return m; })(), g, 0, 0.44, 0);
    box(0.09, 0.025, 0.09, grey, g, 0, 0.33, 0); box(0.05, 0.02, 0.02, std(0xF0C419, 0.5), g, 0.07, 0.335, 0);
    cyl(0.026, 0.05, M.steel, g, 0, 0.28, 0);
    K.lamp(g, -0.1, 0.52, 0.12, 2);
    return g;
  }

  function sampleLoop() {
    var g = new T.Group();
    box(0.3, 0.02, 0.26, M.steel, g, 0, 0, 0);
    box(0.12, 0.12, 0.1, grey, g, -0.07, 0.02, 0);
    cyl(0.04, 0.03, M.white, g, -0.07, 0.14, 0, null, 24);
    for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; cyl(0.006, 0.02, M.fitting, g, -0.07 + Math.cos(a) * 0.03, 0.17, Math.sin(a) * 0.03); }
    var loop = new T.CatmullRomCurve3([[-0.05, 0.18, 0.02], [0.02, 0.24, 0.07], [0.1, 0.2, 0.03], [0.06, 0.16, -0.05], [-0.04, 0.18, -0.03]].map(function (q) { return new T.Vector3().fromArray(q); }), true);
    K.mesh(new T.TubeGeometry(loop, 40, 0.004, 8, true), K.tubeM(0x01A592), g);
    var p = window.LabApparatus.pump(18); p.position.set(0.09, 0.02, 0.06); p.scale.setScalar(0.8); g.add(p);
    K.lamp(g, -0.12, 0.1, 0.051, 18);
    return g;
  }
  function flowCell(g, x, y, z) {
    box(0.03, 0.05, 0.02, M.glass, g, x, y, z); box(0.022, 0.04, 0.012, K.liquidM(0x01A592, 0.55), g, x, y + 0.005, z);
    cyl(0.005, 0.015, M.fitting, g, x, y + 0.05, z); cyl(0.005, 0.015, M.fitting, g, x, y - 0.015, z);
  }

  function uvvis() {
    var g = new T.Group(); box(0.42, 0.16, 0.3, shell, g, 0, 0, 0); box(0.14, 0.12, 0.22, M.acrylic, g, 0.06, 0.16, 0);
    flowCell(g, 0.06, 0.18, 0); box(0.08, 0.06, 0.08, grey, g, -0.15, 0.16, 0);
    screen(g, 0.12, 0.05, -0.12, 0.06, 0.151); return g;
  }

  function raman() {
    var g = new T.Group(); box(0.3, 0.14, 0.26, shell, g, 0, 0, 0); screen(g, 0.1, 0.045, -0.06, 0.05, 0.131);
    box(0.08, 0.1, 0.08, black, g, 0.2, 0, 0.02); flowCell(g, 0.2, 0.1, 0.02);
    tube(g, [[0.1, 0.1, 0.05], [0.16, 0.2, 0.09], [0.2, 0.17, 0.04]], 0xF0C419, 0, 0.004);
    return g;
  }

  function edxrf() {
    var g = new T.Group(); box(0.4, 0.2, 0.34, shell, g, 0, 0, 0); var lid = box(0.22, 0.03, 0.2, grey, g, 0.05, 0.2, 0);
    for (var i = 0; i < 4; i++) cyl(0.016, 0.012, M.white, g, -0.13, 0.2, -0.09 + i * 0.06); screen(g, 0.14, 0.06, -0.08, 0.08, 0.171);
    box(0.4, 0.008, 0.02, std(0xF0C419, 0.5), g, 0, 0.17, 0.165); return g;
  }

  function semEds() {
    var g = new T.Group(); box(0.62, 0.7, 0.5, std(0x3A4448, 0.5, 0.2), g, 0, 0, 0);
    box(0.5, 0.24, 0.44, shell, g, -0.02, 0.7, 0);
    cyl(0.07, 0.34, M.white, g, -0.04, 0.94, -0.02); cyl(0.05, 0.06, grey, g, -0.04, 1.28, -0.02);
    rod([0.05, 1.0, 0.06], [0.16, 0.92, 0.14], 0.022, grey, g); cyl(0.03, 0.05, black, g, 0.17, 0.86, 0.15);
    box(0.18, 0.05, 0.02, std(0x01A592, 0.4), g, -0.02, 0.78, 0.225); screen(g, 0.2, 0.12, 0.12, 0.5, 0.252);
    return g;
  }

  function assayBox() {
    var g = new T.Group(); box(0.24, 0.14, 0.18, std(0xF2F3F0, 0.6), g, 0, 0, 0); box(0.24, 0.02, 0.18, std(0xD8332B, 0.5), g, 0, 0.14, 0);
    for (var i = 0; i < 3; i++) cyl(0.012, 0.06, M.glass, g, -0.06 + i * 0.06, 0.16, 0); return g;
  }
  function waste() { var g = new T.Group(); cyl(0.07, 0.24, std(0xD9DDD8, 0.6), g, 0, 0, 0); cyl(0.025, 0.03, std(0xF0C419, 0.5), g, 0, 0.24, 0); box(0.1, 0.05, 0.002, std(0xF0C419, 0.5), g, 0, 0.1, 0.071); return g; }
  return { handoff: handoff, sampleLoop: sampleLoop, uvvis: uvvis, raman: raman, edxrf: edxrf, semEds: semEds, assayBox: assayBox, waste: waste };
})();
