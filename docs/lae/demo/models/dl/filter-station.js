(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, Set3 = DM.Set3;
  DM.filterStation = function (opts) {
    opts = opts || {};
    var W = 460, D = 140, H = 343, fx = -165, px = 110;
    var g = DM.base({
      slug: 'filter-station', deviceClass: 'vacuum filter set with vacuum pump', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});

    DM.mesh(DM.lathe('s3flask', [[0, 0], [62, 0], [65, 4], [65, 22], [22, 150], [22, 176]], 48), M.glass, fx, 0, 0, g).castShadow = false;
    DM.mesh(DM.lathe('s3filtrate', [[0, 2], [62, 2], [62, 22], [50, 58], [0, 58]], 40), M.liquid, fx, 0, 0, g).castShadow = false;
    S.ax(g, M.glass, 5, 30, fx + 40, 140, 0, 'x', 12).castShadow = false;
    S.ax(g, M.rubber, 23, 14, fx, 181, 0, 'y', 24);
    S.ax(g, M.glassEdge, 30, 26, fx, 201, 0, 'y', 32);
    S.ax(g, M.alu, 36, 10, fx, 218, 0, 'y', 32);
    DM.block(g, M.alu, 14, 8, 30, fx + 40, 214, 0, 2);
    DM.mesh(DM.cyl(38, 38, 120, 32, true), M.glass, fx, 283, 0, g).castShadow = false;
    S.ax(g, M.sample, 36, 30, fx, 240, 0, 'y', 32).castShadow = false;

    DM.block(g, M.dark, 240, 14, D, px, 0, 0, 3);
    S.ax(g, M.grey, 52, 130, px - 45, 68, 0, 'x', 32);
    S.ax(g, M.dark, 54, 14, px - 103, 68, 0, 'x', 32);
    DM.block(g, M.shell, 80, 116, 124, px + 72, 14, 0, 8);
    DM.block(g, M.darker, 82, 4, 100, px + 72, 96, 0, 0);
    [-32, 32].forEach(function (z) { S.ax(g, M.steel, 6, 14, px + 72, 137, z, 'y', 12); });
    [-70, 20].forEach(function (x) { DM.block(g, M.dark, 10, 34, 10, px + x, 122, 0, 2); });
    DM.block(g, M.dark, 110, 10, 22, px - 25, 150, 0, 4);
    DM.tubeAlong(g, [[fx + 55, 140, 0], [fx + 100, 150, 10], [px + 20, 190, 40], [px + 72, 170, 32], [px + 72, 144, 32]], 4, M.tube);
    S.port(g, 'slurry-in', [fx, H, 0], 'y+', 30);
    S.port(g, 'pump-exhaust', [px + 72, 144, -32], 'y+', 7);
    S.port(g, 'power', [px - 110, 68, 0], 'x-', 10);
    return Set3.done(g, opts);
  };
  DM.register({ order: 47, fn: 'filterStation', label: 'Filter station' });
})();
