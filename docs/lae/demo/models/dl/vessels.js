(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, Set3 = DM.Set3;

  DM.receiverBottle = function (opts) {
    opts = opts || {};
    var g = DM.base({
      slug: 'receiver-bottle-amber', deviceClass: 'receiver bottle (amber glass, two-port cap)', size_mm: [50, 50, 105],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.mesh(DM.lathe('s3bottle', [[0, 0], [23, 0], [25, 2], [25, 60], [22, 70], [14, 80], [14, 84]], 48), M.amberGlass, 0, 0, 0, g).castShadow = false;
    S.ax(g, M.liquid, 23, 30, 0, 17, 0, 'y', 32).castShadow = false;
    S.ax(g, M.cap, 17, 16, 0, 92, 0, 'y', 32);
    [-7, 7].forEach(function (x) { S.ax(g, M.steel, 2.5, 5, x, 102.5, 0, 'y', 12); });
    S.port(g, 'liquid-in', [-7, 105, 0], 'y+', 4);
    S.port(g, 'vent', [7, 105, 0], 'y+', 4);
    return Set3.done(g, opts);
  };

  DM.wasteCanister = function (opts) {
    opts = opts || {};
    var W = 190, D = 150, H = 300;
    var g = DM.base({
      slug: 'waste-canister-5l', deviceClass: 'waste canister (5 litre, ported cap)', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.block(g, M.ptfe, W, 250, D, 0, 0, 0, 18);
    DM.block(g, M.ptfe, 84, 22, 30, -42, 246, 0, 8);
    DM.block(g, M.darker, 60, 6, 31, -42, 250, 0, 2);
    S.ax(g, M.ptfe, 30, 22, 50, 259, 0, 'y', 32);
    S.ax(g, M.dark, 36, 24, 50, 282, 0, 'y', 32);
    [-12, 12].forEach(function (x) { S.ax(g, M.steel, 4, 6, 50 + x, 297, 0, 'y', 12); });
    DM.mesh(DM.box(10, 170, 0.6), M.glassEdge, 60, 125, D / 2 - 0.3, g).castShadow = false;
    S.port(g, 'waste-in', [38, H, 0], 'y+', 6);
    S.port(g, 'vent-filter', [62, H, 0], 'y+', 6);
    return Set3.done(g, opts);
  };

  DM.quartzBoat = function (opts) {
    opts = opts || {};
    var L = 80, W = 32, H = 14, t = 1.6;
    var g = DM.base({
      slug: 'quartz-boat', deviceClass: 'boat (quartz glass)', size_mm: [L, W, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    var q = function (w, h, d, x, y, z) { DM.mesh(DM.box(w, h, d), M.quartz, x, y, z, g).castShadow = false; };
    q(L - 2 * t, t, W - 2 * t, 0, t / 2, 0);
    q(L, H, t, 0, H / 2, W / 2 - t / 2); q(L, H, t, 0, H / 2, -W / 2 + t / 2);
    q(t, H, W - 2 * t, L / 2 - t / 2, H / 2, 0); q(t, H, W - 2 * t, -L / 2 + t / 2, H / 2, 0);
    DM.mesh(DM.box(L - 8, 5, W - 6), M.powder, 0, t + 2.5, 0, g);
    return Set3.done(g, opts);
  };

  DM.register({ order: 44, fn: 'receiverBottle', label: 'Receiver bottle' });
  DM.register({ order: 45, fn: 'wasteCanister', label: 'Waste canister' });
  DM.register({ order: 52, fn: 'quartzBoat', label: 'Quartz boat' });
})();
