(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M;

  DM.vialRack = function (opts) {
    opts = opts || {};
    var W = 210, D = 110, H = 95;
    var g = DM.base({
      slug: 'vial-rack-4x8',
      deviceClass: 'vial rack (32 positions)',
      size_mm: [W, D, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});

    var cols = 8, rows = 4, px = 24, pz = 24, vr = 8.5, vh = 82;

    DM.mesh(DM.rbox(W, 4, D, 1.5), M.white, 0, 2, 0, g);
    DM.mesh(DM.rbox(W, 4, D, 1.5), M.white, 0, 30, 0, g);
    DM.mesh(DM.rbox(W, 5, D, 1.5), M.white, 0, 58, 0, g);
    [-1, 1].forEach(function (s) {
      DM.mesh(DM.rbox(5, 60, D, 1.5), M.white, s * (W / 2 - 2.5), 30, 0, g);
    });

    for (var i = 0; i < cols; i++) {
      for (var j = 0; j < rows; j++) {
        var x = -(cols - 1) * px / 2 + i * px, z = -(rows - 1) * pz / 2 + j * pz;
        DM.mesh(DM.torus(vr + 0.8, 0.7, 24), M.panel, x, 60.6, z, g).rotation.x = Math.PI / 2;
        var empty = (i === 6 && j === 1) || (i === 7) || (i === 5 && j === 3);
        if (empty) {
          DM.mesh(DM.cyl(vr + 0.2, vr + 0.2, 0.4, 20), M.darker, x, 60.7, z, g).castShadow = false;
        } else {
          DM.vial(g, x, 4, z, vr, vh + 9, i < 4 ? 0.55 - j * 0.07 : 0.3, true);
        }
      }
    }

    DM.mesh(DM.box(120, 8, 0.6), M.panel, 0, 58, D / 2 + 0.3, g).castShadow = false;

    if (opts.showPorts === false) { DM.setPortsVisible(g, false); }
    return g;
  };

  DM.register({ order: 11, fn: 'vialRack', label: 'Vial rack' });
})();
