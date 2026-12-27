(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, Set3 = DM.Set3;

  DM.syringePumpModule = function (opts) {
    opts = opts || {};
    var W = 56, D = 310, H = 130, B = 96, zf = D / 2;
    var g = DM.base({
      slug: 'syringe-pump-module', deviceClass: 'syringe pump module (slim, one syringe)', size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    DM.block(g, M.shell, W, B, D, 0, 0, 0, 4);
    DM.mesh(DM.rbox(W - 8, B - 14, 1, 0.5), M.panel, 0, B / 2, zf - 0.6, g).castShadow = false;
    S.led(g, 2.2, 0, B - 22, zf);
    DM.block(g, M.alu, 44, 4, 250, 0, B, -10, 0);
    DM.block(g, M.dark, 42, 34, 18, 0, B, -112, 2);
    DM.block(g, M.dark, 42, 26, 14, 0, B, 20, 2);
    DM.block(g, M.dark, 42, 26, 14, 0, B, 118, 2);
    S.ax(g, M.steel, 2.5, 96, 0, B + 16, -55, 'z', 12);
    S.ax(g, M.glass, 9, 104, 0, B + 16, 62, 'z', 24).castShadow = false;
    S.ax(g, M.liquid, 7.4, 60, 0, B + 16, 82, 'z', 20).castShadow = false;
    S.ax(g, M.steel, 3, 14, 0, B + 16, 132, 'z', 12);
    S.port(g, 'liquid-out', [0, B + 16, 139], 'z+', 5);
    S.port(g, 'power-data', [0, 40, -zf], 'z-', 8);
    return Set3.done(g, opts);
  };

  DM.peristalticPump = function (opts) {
    opts = opts || {};
    var W = 180, D = 220, H = 160, F = 8, zb = 70;
    var g = DM.base({
      slug: 'peristaltic-pump', deviceClass: 'peristaltic pump (four channels)', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.feet(g, W, D - 40, F, 22);
    DM.block(g, M.shell, W, H - F, 180, 0, F, -20, 8);
    DM.block(g, M.dark, 116, 92, 40, 28, 34, 90, 6);
    [-1.5, -0.5, 0.5, 1.5].forEach(function (i) {
      DM.block(g, M.panel, 22, 9, 36, 28 + i * 27, 126, 90, 2);
      S.ax(g, M.steel, 9, 1.2, 28 + i * 27, 80, 109.4, 'z', 16);
    });
    S.screen(g, 40, 28, -62, 112, zb);
    [-74, -62, -50].forEach(function (x) { S.btn(g, 4.5, x, 78, zb, M.panel, 1.5); });
    S.led(g, 2, -62, 56, zb);
    S.port(g, 'tubes-in', [0, 135, 90], 'y+', 12);
    S.port(g, 'tubes-out', [56, 135, 90], 'y+', 12);
    S.port(g, 'power-data', [0, 60, -D / 2], 'z-', 10);
    return Set3.done(g, opts);
  };

  DM.register({ order: 41, fn: 'syringePumpModule', label: 'Syringe pump module' });
  DM.register({ order: 42, fn: 'peristalticPump', label: 'Peristaltic pump' });
})();
