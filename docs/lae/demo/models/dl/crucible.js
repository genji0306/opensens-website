(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, S = DM.Set2;
  DM.crucible = function (opts) {
    opts = opts || {};
    var R = 25, H = 62, fill = opts.fill === undefined ? 0.4 : opts.fill;
    var g = DM.base({
      slug: 'crucible-quartz', deviceClass: 'crucible (quartz glass)', size_mm: [2 * R, 2 * R, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});
    var wall = DM.mesh(DM.lathe('crucible', [[0, 0], [21, 0], [25, 4], [25, 62], [22.8, 62], [22.8, 6], [19, 3.2], [0, 3.2]], 48), M.quartz, 0, 0, 0, g);
    wall.castShadow = false;
    var rim = DM.mesh(DM.torus(23.9, 1.1, 48), M.glassEdge, 0, 60.9, 0, g); rim.rotation.x = Math.PI / 2; rim.castShadow = false;
    S.ax(g, M.glassEdge, 20, 1.2, 0, 1.2, 0, 'y', 48);
    if (fill > 0) {
      var fh = (H - 8) * fill;
      S.ax(g, M.powder, 22.2, fh, 0, 3.4 + fh / 2, 0, 'y', 40);
      var heap = DM.mesh(DM.sphere(20, 24), M.powder, 0, 3.4 + fh, 0, g); heap.scale.y = 0.16;
    }
    return S.finish(g, opts);
  };
  DM.register({ order: 28, fn: 'crucible', label: 'Crucible' });
})();
