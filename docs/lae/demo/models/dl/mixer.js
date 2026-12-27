(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M;

  DM.mixer = function (opts) {
    opts = opts || {};
    var W = 140, D = 90, H = 70;
    var g = DM.base({
      slug: 'mixer-chip-holder',
      deviceClass: 'mixer (two-inlet mixing chip in holder)',
      size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});

    DM.feet(g, W, D, 3, 12);
    DM.mesh(DM.rbox(W, 8, D, 3), M.dark, 0, 3 + 4, 0, g);

    var sy = 11, sh = 32;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      DM.post(g, M.metal, 4, sh, s[0] * (W / 2 - 14), sy, s[1] * (D / 2 - 14), 20);
    });

    var ly = sy + sh;
    DM.mesh(DM.rbox(W - 8, 6, D - 8, 2), M.alu, 0, ly + 3, 0, g);

    var cy = ly + 6;
    DM.mesh(DM.rbox(100, 4, 60, 0.6), M.glassEdge, 0, cy + 2, 0, g).castShadow = false;
    var pts = [], rows = 6;
    for (var i = 0; i < rows; i++) {
      var z = -18 + i * 7.2, xa = i % 2 === 0 ? -34 : 34, xb = -xa;
      pts.push([xa, cy + 2.2, z], [xb, cy + 2.2, z]);
    }
    DM.tubeAlong(g, pts, 0.9, M.liquid, 220).castShadow = false;

    DM.tubeAlong(g, [[-44, cy + 2.2, -26], [-38, cy + 2.2, -20], [-34, cy + 2.2, -18]], 0.9, M.liquid).castShadow = false;
    DM.tubeAlong(g, [[-44, cy + 2.2, -10], [-38, cy + 2.2, -16], [-34, cy + 2.2, -18]], 0.9, M.liquid).castShadow = false;

    var uy = cy + 4;
    DM.mesh(DM.rbox(W - 8, 6, 14, 2), M.alu, 0, uy + 3, D / 2 - 11, g);
    DM.mesh(DM.rbox(W - 8, 6, 14, 2), M.alu, 0, uy + 3, -(D / 2 - 11), g);
    DM.mesh(DM.rbox(24, 6, D - 36, 2), M.alu, -(W / 2 - 16), uy + 3, 0, g);
    DM.mesh(DM.rbox(24, 6, D - 36, 2), M.alu, W / 2 - 16, uy + 3, 0, g);

    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      DM.post(g, M.dark, 6, 7, s[0] * (W / 2 - 14), uy + 6, s[1] * (D / 2 - 14), 16);
    });

    var fy = uy + 6;
    DM.addPort(g, g, 'inlet-A', [-(W / 2 - 16), fy, -12], 'y+', 5, 4);
    DM.addPort(g, g, 'inlet-B', [-(W / 2 - 16), fy, 12], 'y+', 5, 4);
    DM.addPort(g, g, 'outlet', [W / 2 - 16, fy, 0], 'y+', 5, 4);
    DM.tubeAlong(g, [[-(W / 2 - 16), fy + 4, -12], [-(W / 2 - 16), fy + 14, -12], [-W / 2 - 4, fy + 18, -22]], 1.6, M.tube);
    DM.tubeAlong(g, [[-(W / 2 - 16), fy + 4, 12], [-(W / 2 - 16), fy + 14, 12], [-W / 2 - 4, fy + 18, 22]], 1.6, M.tube);
    DM.tubeAlong(g, [[W / 2 - 16, fy + 4, 0], [W / 2 - 16, fy + 14, 0], [W / 2 + 4, fy + 18, 0]], 1.6, M.tube);

    if (opts.showPorts === false) { DM.setPortsVisible(g, false); }
    return g;
  };

  DM.register({ order: 6, fn: 'mixer', label: 'Mixer' });
})();
