(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, T = THREE;
  DM.dryingOven = function (opts) {
    opts = opts || {};
    var W = 700, D = 820, H = 720, FOOT = 30, P = 30, t = 55, bh = 660, bd = D - P, bz = -P / 2, zb = D / 2 - P, y0 = FOOT;
    var g = DM.base({
      slug: 'drying-oven', deviceClass: 'drying oven (sample charges)', size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      DM.post(g, M.rubber, 24, FOOT, s[0] * (W / 2 - 70), 0, bz + s[1] * (bd / 2 - 70), 24);
    });

    [-1, 1].forEach(function (s) { DM.mesh(DM.rbox(t, bh, bd, 10), M.shell, s * (W / 2 - t / 2), y0 + bh / 2, bz, g); });
    DM.mesh(DM.rbox(W, t, bd, 10), M.shell, 0, y0 + bh - t / 2, bz, g);
    DM.mesh(DM.rbox(W, t, bd, 10), M.shell, 0, y0 + t / 2, bz, g);
    DM.mesh(DM.rbox(W, bh, t, 10), M.shell, 0, y0 + bh / 2, -D / 2 + t / 2, g);
    var iw = W - 2 * t;
    DM.mesh(DM.box(iw, bh - 2 * t, 2), M.liner, 0, y0 + bh / 2, -D / 2 + t + 1, g).castShadow = false;
    [-1, 1].forEach(function (s) {
      DM.mesh(DM.box(2, bh - 2 * t, bd - t), M.liner, s * (iw / 2 - 1), y0 + bh / 2, bz + t / 2, g).castShadow = false;
    });
    DM.mesh(DM.box(iw, 2, bd - t), M.liner, 0, y0 + t + 1, bz + t / 2, g).castShadow = false;
    [150, 300].forEach(function (y) {
      DM.mesh(DM.box(iw - 6, 5, bd - t - 60), M.metal, 0, y0 + t + y, bz + t / 2 - 10, g);
    });

    var cy = y0 + bh - 50, pf = zb + 14;
    DM.mesh(DM.rbox(W, 100, 14, 5), M.shellWarm, 0, cy, zb + 7, g);
    S.screen(g, 150, 56, -190, cy, pf + 1.6);
    S.knob(g, 22, 12, -40, cy, pf + 12.6);
    [40, 78].forEach(function (x) { S.btn(g, 11, x, cy, pf + 3, M.panel, 3); });
    S.led(g, 4, 130, cy, pf + 2.2);
    DM.mesh(DM.rbox(28, 44, 6, 2), M.darker, 270, cy, pf + 2.5, g);

    var dw = W - 8, dh = 545, dy = y0 + 8 + dh / 2, ww = 280, wh = 220, ds = 22;
    var piv = new T.Group(); piv.position.set(-W / 2 + 4, 0, zb); g.add(piv);
    var sw = (dw - ww) / 2, sh = (dh - wh) / 2;
    DM.mesh(DM.rbox(sw, dh, ds, 4), M.shell, sw / 2, dy, ds / 2, piv);
    DM.mesh(DM.rbox(sw, dh, ds, 4), M.shell, dw - sw / 2, dy, ds / 2, piv);
    DM.mesh(DM.rbox(ww, sh, ds, 4), M.shell, dw / 2, dy + wh / 2 + sh / 2, ds / 2, piv);
    DM.mesh(DM.rbox(ww, sh, ds, 4), M.shell, dw / 2, dy - wh / 2 - sh / 2, ds / 2, piv);
    DM.mesh(DM.box(ww, wh, 6), M.window, dw / 2, dy, ds / 2, piv).castShadow = false;
    DM.mesh(DM.rbox(iw - 10, dh - 70, 3, 1), M.rubber, dw / 2, dy, -1.6, piv).castShadow = false;
    DM.mesh(DM.box(ww + 2, wh + 2, 2.6), M.window, dw / 2, dy, -1.6, piv).castShadow = false;
    S.handle(piv, 280, dw - 46, dy, P, true, 9, 12);
    [150, 430].forEach(function (y) { S.ax(g, M.steel, 8, 60, -W / 2 + 10, y0 + y, zb + 9, 'y', 16); });
    if (opts.open) { piv.rotation.y = -1.9; }

    S.ax(g, M.steel, 45, 30, 180, y0 + bh + 15, -D / 2 + 150, 'y', 32);
    S.ax(g, M.darker, 39, 1, 180, H - 0.4, -D / 2 + 150, 'y', 32).castShadow = false;
    S.port(g, 'exhaust', [180, H, -D / 2 + 150], 'y+', 42);
    S.socket(g, 22, -250, y0 + 150, -D / 2 + 0.6, 'z');
    S.port(g, 'power', [-250, y0 + 150, -D / 2], 'z-', 26);
    return S.finish(g, opts);
  };
  DM.register({ order: 30, fn: 'dryingOven', label: 'Drying oven', openable: true });
})();
