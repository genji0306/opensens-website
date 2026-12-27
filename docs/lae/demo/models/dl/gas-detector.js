(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2;
  DM.gasDetector = function (opts) {
    opts = opts || {};
    var compact = opts.variant === 'compact';
    var W = compact ? 80 : 130, D = compact ? 35.5 : 81, H = compact ? 120 : 209, zf = D / 2;
    var g = DM.base({
      slug: compact ? 'gas-detector-compact' : 'gas-detector-sensor-below',
      deviceClass: compact ? 'fixed gas detector (compact wall monitor)' : 'fixed gas detector (sensor below housing)',
      size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    g.userData.wallMounted = true;
    if (compact) {
      DM.block(g, M.shell, W, H, D - 1.6, 0, 0, -0.8, 5);
      DM.mesh(DM.rbox(W - 12, H - 14, 0.8, 0.4), M.shellWarm, 0, H / 2, zf - 1.2, g).castShadow = false;
      S.screen(g, 44, 22, 0, 86, zf);
      [-14, 0, 14].forEach(function (x) { S.led(g, 2.2, x, 60, zf); });
      DM.vents(g, 7, 2.4, 20, 6, 0, 30, zf - 1.1, 1.2);
      S.btn(g, 3.4, 26, 106, zf, M.panel, 1.4);
      S.socket(g, 5, 22, 0.6, -4, 'y');
      S.port(g, 'power-signal', [22, 0, -4], 'y-', 6);
    } else {
      var hy = 59, hh = H - hy;
      DM.block(g, M.shell, W, hh, D - 2, 0, hy, -1, 7);
      DM.mesh(DM.rbox(W - 18, hh - 18, 1, 0.5), M.shellWarm, 0, hy + hh / 2, zf - 1.5, g).castShadow = false;
      S.screen(g, 66, 34, 0, hy + 106, zf);
      [-24, 0, 24].forEach(function (x) { S.led(g, 3, x, hy + 68, zf); });
      DM.vents(g, 9, 3, 24, 7, 0, hy + 34, zf - 1.4, 1.2);

      S.ax(g, M.dark, 24, 14, 0, 52, 6, 'y', 32);
      S.ax(g, M.alu, 21, 40, 0, 25, 6, 'y', 32);
      S.ax(g, M.darker, 17, 5, 0, 2.5, 6, 'y', 32);
      S.ax(g, M.dark, 7, 14, 42, 52, -12, 'y', 6);
      S.port(g, 'gas-sensing-face', [0, 0, 6], 'y-', 12);
      S.port(g, 'power-signal', [42, 45, -12], 'y-', 6);
    }
    return S.finish(g, opts);
  };
  DM.gasDetectorCompact = function (opts) { opts = opts || {}; opts.variant = 'compact'; return DM.gasDetector(opts); };
  DM.register({ order: 26, fn: 'gasDetector', label: 'Gas detector, sensor below' });
  DM.register({ order: 27, fn: 'gasDetectorCompact', label: 'Gas detector, compact' });
})();
