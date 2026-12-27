(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2;
  DM.balance = function (opts) {
    opts = opts || {};
    var W = 220, D = 340, H = 330, FOOT = 8, zf = D / 2, top = FOOT + 62;
    var g = DM.base({
      slug: 'balance-precision', deviceClass: 'precision balance with draught shield', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.feet(g, W, D, FOOT, 24);
    DM.block(g, M.shell, W, 62, D - 3, 0, FOOT, -1.5, 10);
    DM.block(g, M.panel, W - 1, 7, D - 4, 0, FOOT + 1, -1.5, 3);

    DM.mesh(DM.rbox(W - 26, 44, 1.2, 0.6), M.dark, 0, FOOT + 31, zf - 2.4, g).castShadow = false;
    S.screen(g, 92, 26, -36, FOOT + 31, zf);
    [36, 58, 80].forEach(function (x) { S.btn(g, 7, x, FOOT + 31, zf, M.panel, 1.6); });
    S.ax(g, M.glassEdge, 7, 2, 88, top + 1, zf - 42, 'y', 20);

    var cw = 196, cd = 210, cz = -D / 2 + 8 + cd / 2, ch = 240, cy = top;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      DM.block(g, M.panel, 8, ch, 8, s[0] * (cw / 2 - 4), cy, cz + s[1] * (cd / 2 - 4), 1.5);
    });
    DM.block(g, M.shell, cw, 10, cd, 0, cy + ch, cz, 3);
    [-1, 1].forEach(function (s) {
      DM.mesh(DM.box(cw - 16, ch, 2), M.glass, 0, cy + ch / 2, cz + s * (cd / 2 - 4), g).castShadow = false;
      DM.mesh(DM.box(2, ch, cd - 16), M.glass, s * (cw / 2 - 4), cy + ch / 2, cz, g).castShadow = false;
      DM.mesh(DM.rbox(4, 34, 12, 1.5), M.grey, s * (cw / 2 + 2), cy + 120, cz + 40, g);
    });
    DM.block(g, M.alu, cw - 20, 2, cd - 20, 0, cy, cz, 0);
    S.ax(g, M.steel, 6, 12, 0, cy + 8, cz, 'y', 16);
    S.ax(g, M.metal, 45, 3, 0, cy + 15.5, cz, 'y', 48);
    S.ax(g, M.dark, 10, 10, 0, H - 5, cz + 60, 'y', 24);
    S.socket(g, 8, 50, FOOT + 34, -D / 2 + 0.6, 'z');
    S.port(g, 'power-data', [50, FOOT + 34, -D / 2], 'z-', 9);
    return S.finish(g, opts);
  };
  DM.register({ order: 29, fn: 'balance', label: 'Balance' });
})();
