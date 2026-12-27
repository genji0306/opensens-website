(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, T = THREE;

  function syringe(g, x0, len, r, y, z) {

    var barrel = DM.mesh(DM.cyl(r, r, len, 40, true), M.glass, x0 + len / 2, y, z, g);
    barrel.rotation.z = Math.PI / 2; barrel.castShadow = false;
    var wall = DM.mesh(DM.cyl(r - 0.9, r - 0.9, len - 2, 40, true), M.glassEdge, x0 + len / 2, y, z, g);
    wall.rotation.z = Math.PI / 2; wall.castShadow = false;

    var lq = len * 0.6;
    var liq = DM.mesh(DM.cyl(r - 1.2, r - 1.2, lq, 32), M.liquid, x0 + 3 + lq / 2, y, z, g);
    liq.rotation.z = Math.PI / 2; liq.castShadow = false;

    var seal = DM.mesh(DM.cyl(r - 1, r - 1, 5, 32), M.rubber, x0 + 3 + lq + 2.5, y, z, g);
    seal.rotation.z = Math.PI / 2;

    for (var i = 0; i <= 10; i++) {
      var tk = DM.mesh(DM.box(0.5, 0.4, i % 5 === 0 ? 7 : 4), M.dark, x0 + 6 + i * (len - 12) / 10, y + r + 0.15, z + 2, g);
      tk.castShadow = false;
    }

    var cone = DM.mesh(DM.cyl(r * 0.35, r, 8, 32), M.glassEdge, x0 - 4, y, z, g);
    cone.rotation.z = Math.PI / 2;
    var hub = DM.mesh(DM.cyl(3, 3, 7, 6), M.steel, x0 - 11, y, z, g);
    hub.rotation.z = Math.PI / 2;

    DM.mesh(DM.rbox(3, r * 2 + 16, r * 2 + 4, 1), M.glassEdge, x0 + len + 1.5, y, z, g).castShadow = false;

    var rodLen = len * 0.4 + 26;
    var rod = DM.mesh(DM.box(rodLen, 6, 6), M.white, x0 + 3 + lq + 5 + rodLen / 2, y, z, g);
    rod.rotation.x = Math.PI / 4;
    var thumb = DM.mesh(DM.cyl(r, r, 3, 32), M.white, x0 + 3 + lq + 5 + rodLen + 1.5, y, z, g);
    thumb.rotation.z = Math.PI / 2;
    return x0 + 3 + lq + 5 + rodLen + 3;
  }

  DM.dosingPump = function (opts) {
    opts = opts || {};
    var W = 240, D = 208, H = 124, FOOT = 4;
    var g = DM.base({
      slug: 'dosing-pump-syringe',
      deviceClass: 'dosing pump (syringe drive)',
      size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    DM.feet(g, W, D, FOOT, 22);

    var baseH = 66, top = FOOT + baseH;
    DM.mesh(DM.rbox(W, baseH, D, 8), M.shell, 0, FOOT + baseH / 2, 0, g);
    DM.mesh(DM.rbox(W + 0.6, 8, D + 0.6, 3), M.panel, 0, FOOT + 4, 0, g);

    var fz = D / 2 + 0.4, py = FOOT + 36;
    DM.mesh(DM.rbox(112, 46, 1.6, 0.8), M.shellWarm, 56, py, fz, g);
    DM.display(g, 58, 26, ['DOSING', 'READY'], 36, py + 4, fz + 0.6);
    [[78, py + 12], [92, py + 12], [78, py], [92, py], [78, py - 12], [92, py - 12]].forEach(function (p) {
      DM.button(g, 3.8, p[0], p[1], fz + 0.8, M.white);
    });
    DM.lamp(g, 2.1, 12, py - 15, fz + 0.6);

    DM.vents(g, 9, 3, 20, 7, -66, FOOT + 32, D / 2 + 0.2, 1.4);

    var deckY = top, deckH = 6, dTop = deckY + deckH, sy = dTop + 20, sz = -14;
    DM.mesh(DM.rbox(W - 20, deckH, 132, 3), M.dark, 0, deckY + deckH / 2, sz, g);

    [-68, -28].forEach(function (x) {
      DM.mesh(DM.rbox(14, 14, 34, 2), M.dark, x, dTop + 7, sz, g);
    });

    DM.mesh(DM.rbox(34, 5, 36, 2), M.alu, -48, sy + 13.5, sz, g);
    DM.post(g, M.steel, 1.6, 31, -62, dTop, sz + 13, 12);
    DM.post(g, M.steel, 1.6, 31, -34, dTop, sz + 13, 12);
    DM.post(g, M.dark, 6.5, 6, -48, sy + 16, sz, 20);
    var rodEnd = syringe(g, -92, 88, 11, sy, sz);

    [sz - 20, sz + 20].forEach(function (z) {
      var rodG = DM.mesh(DM.cyl(2.8, 2.8, 110, 16), M.metal, 52, sy - 5, z, g);
      rodG.rotation.z = Math.PI / 2;
    });
    var screw = DM.mesh(DM.cyl(3.6, 3.6, 110, 12), M.steel, 52, sy - 9, sz, g);
    screw.rotation.z = Math.PI / 2;

    var px = rodEnd + 8;
    DM.mesh(DM.rbox(16, 46, 58, 3), M.shellWarm, px, dTop + 23, sz, g);
    DM.mesh(DM.rbox(6, 26, 26, 1.5), M.dark, px - 9, sy, sz, g);

    DM.mesh(DM.rbox(24, 44, 64, 4), M.shellWarm, 106, dTop + 22, sz, g);
    DM.mesh(DM.rbox(26, 26, 36, 4), M.grey, 106, dTop + 13, sz + 48, g);

    DM.addPort(g, g, 'liquid-out', [-106.5, sy, sz], 'x-', 6.5, 3);
    DM.tubeAlong(g, [[-110, sy, sz], [-117, sy - 2, sz], [-122, sy - 12, sz + 8], [-124, sy - 22, sz + 20]], 1.5, M.tube);

    var sock = DM.mesh(DM.rbox(22, 12, 4, 1.2), M.dark, 66, FOOT + 36, -D / 2 - 1, g);
    sock.castShadow = false;
    DM.addPort(g, g, 'power-data', [66, FOOT + 36, -D / 2 - 3], 'z-', 6, 0);

    if (opts.showPorts === false) { DM.setPortsVisible(g, false); }
    return g;
  };

  DM.register({ order: 3, fn: 'dosingPump', label: 'Dosing pump' });
})();
