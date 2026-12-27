(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, Set3 = DM.Set3;

  DM.extractionArm = function (opts) {
    opts = opts || {};
    var W = 800, D = 240, H = 610, R = 37.5, cx = -340, hx = 280, yj = 560;
    var g = DM.base({
      slug: 'extraction-arm-bench', deviceClass: 'bench extraction arm', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.block(g, M.dark, 120, 20, 120, cx, 0, 0, 4);
    S.ax(g, M.dark, 46, 30, cx, 35, 0, 'y', 32);
    S.ax(g, M.ptfe, R, 470, cx, 285, 0, 'y', 32);
    S.ax(g, M.ptfe, R, 520, (cx + hx) / 2, yj, 0, 'x', 32);
    S.ax(g, M.ptfe, R, 130, hx, 455, 0, 'y', 32);
    [cx, hx].forEach(function (x) {
      S.ax(g, M.dark, 50, 92, x, yj, 0, 'z', 32);
      S.ax(g, M.steel, 14, 96, x, yj, 0, 'z', 6);
    });
    S.ax(g, M.dark, 42, 12, hx, 396, 0, 'y', 32);
    S.ax(g, M.glass, 120, 100, hx, 340, 0, 'y', 32, R).castShadow = false;
    DM.mesh(DM.torus(118.5, 1.5, 48), M.glassEdge, hx, 291.5, 0, g).rotation.x = Math.PI / 2;
    S.port(g, 'duct-out', [cx, 300, -R], 'z-', 34);
    S.port(g, 'capture', [hx, 290, 0], 'y-', 60);
    return Set3.done(g, opts);
  };

  DM.exhaustFan = function (opts) {
    opts = opts || {};
    var W = 300, D = 260, H = 330, ax = -20, ay = 160;
    var g = DM.base({
      slug: 'exhaust-fan-small', deviceClass: 'small exhaust fan (centrifugal, plastic housing)', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.block(g, M.dark, W, 10, 240, 0, 0, 0, 2);
    DM.block(g, M.dark, 200, 24, 86, ax, 10, 5, 2);
    DM.block(g, M.dark, 96, 96, 70, ax, 10, -85, 2);
    S.ax(g, M.ptfe, 130, 90, ax, ay, 5, 'z', 48);
    S.ax(g, M.ptfe, 50, 80, ax, ay, 90, 'z', 32);
    S.ax(g, M.darker, 44, 1, ax, ay, 129.6, 'z', 32).castShadow = false;
    S.ax(g, M.grey, 60, 90, ax, ay, -85, 'z', 32);
    S.ax(g, M.dark, 62, 10, ax, ay, -122, 'z', 32);
    DM.block(g, M.ptfe, 80, 150, 80, 110, 180, 5, 3);
    DM.mesh(DM.box(68, 1, 68), M.darker, 110, H - 0.4, 5, g).castShadow = false;
    S.port(g, 'air-in', [ax, ay, D / 2], 'z+', 46);
    S.port(g, 'air-out', [110, H, 5], 'y+', 34);
    S.port(g, 'power', [ax, ay, -D / 2], 'z-', 12);
    return Set3.done(g, opts);
  };

  DM.register({ order: 50, fn: 'extractionArm', label: 'Extraction arm' });
  DM.register({ order: 51, fn: 'exhaustFan', label: 'Exhaust fan' });
})();
