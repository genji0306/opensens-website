(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2, Set3 = DM.Set3, T = THREE;
  DM.centrifuge = function (opts) {
    opts = opts || {};
    var W = 320, D = 400, H = 240, F = 10, y1 = 160, zf = D / 2, cz = -10;
    var g = DM.base({
      slug: 'centrifuge-bench', deviceClass: 'bench centrifuge (six tubes)', size_mm: [W, D, H],
      sizeSource: '', evidenceLevel: '',
      note: ''});
    DM.feet(g, W, D - 30, F, 34);
    DM.block(g, M.shell, W, y1 - F, 380, 0, F, cz, 24);
    DM.block(g, M.shellWarm, 290, 70, 20, 0, 24, zf - 10, 6);
    S.screen(g, 70, 30, -70, 60, zf);
    [0, 30, 60].forEach(function (x) { S.btn(g, 8, 20 + x, 60, zf, M.panel, 2); });
    S.led(g, 2.5, 115, 60, zf);
    S.ax(g, M.darker, 132, 2, 0, y1, cz, 'y', 48);
    S.ax(g, M.alu, 100, 30, 0, y1 + 16, cz, 'y', 48, 62);
    S.ax(g, M.steel, 16, 10, 0, y1 + 36, cz, 'y', 6);
    for (var i = 0; i < 6; i++) {
      var a = i * Math.PI / 3;
      S.ax(g, M.cap, 13, 12, Math.cos(a) * 70, y1 + 30, cz + Math.sin(a) * 70, 'y', 16);
    }
    var piv = new T.Group(); piv.position.set(0, y1, -zf); g.add(piv);
    DM.block(piv, M.shellWarm, W, H - y1, 380, 0, 0, 190, 30);
    S.ax(piv, M.window, 46, 1, 0, H - y1 - 0.4, 190, 'y', 32).castShadow = false;
    DM.mesh(DM.rbox(70, 14, 8, 3), M.grey, 0, 22, 382, piv);
    Set3.pivot(piv);
    if (opts.open) { piv.rotation.x = -1.15; }
    S.port(g, 'power', [100, 70, -zf], 'z-', 12);
    return Set3.done(g, opts);
  };
  DM.register({ order: 46, fn: 'centrifuge', label: 'Centrifuge', openable: true });
})();
