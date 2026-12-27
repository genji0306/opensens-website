(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, T = THREE;

  DM.feedBottle = function (opts) {
    opts = opts || {};
    var R = 35, H = 138;
    var g = DM.base({
      slug: 'feed-bottle',
      deviceClass: 'feed bottle (liquid reservoir)',
      size_mm: [70, 70, H],
      sizeSource: '',
      evidenceLevel: '',
      note: ''});

    var prof = [[0, 0.5], [30, 0.5], [33.6, 1.4], [R, 4], [R, 86], [33.8, 93], [29.5, 101], [22, 107],
      [16.5, 111], [15.5, 113], [15.5, 121], [16.6, 122], [16.6, 125], [15.5, 126]];
    var glass = DM.mesh(DM.lathe('bottleOuter70', prof, 56), M.glass, 0, 0, 0, g);
    glass.renderOrder = 2;
    DM.mesh(DM.cyl(R - 0.8, R - 2.5, 4, 48), M.glassEdge, 0, 2.5, 0, g).castShadow = false;

    DM.mesh(DM.torus(R - 0.4, 0.5, 56), M.glassEdge, 0, 86, 0, g).rotation.x = Math.PI / 2;

    var lh = 62;
    var liq = DM.mesh(DM.cyl(R - 1.6, R - 1.6, lh, 48), M.liquid, 0, 4 + lh / 2, 0, g);
    liq.renderOrder = 1; liq.castShadow = false;
    DM.mesh(DM.torus(R - 2.2, 0.6, 48), M.glassEdge, 0, 4 + lh, 0, g).rotation.x = Math.PI / 2;

    for (var i = 1; i <= 6; i++) {
      var y = 12 + i * 11, long = i % 2 === 0;
      DM.mesh(DM.box(long ? 11 : 6, 0.7, 0.3), M.white, long ? 0 : 2.5, y, R + 0.2, g).castShadow = false;
    }

    var frost = new T.Mesh(DM.cached('bottleLabel70', function () {
      return new T.CylinderGeometry(R + 0.25, R + 0.25, 30, 32, 1, true, -0.55, 1.1);
    }), M.label);
    frost.position.set(0, 44, 0);
    frost.rotation.y = 0.95;
    g.add(frost);

    var capY = 116, capH = 18;
    DM.mesh(DM.cyl(19, 19, capH, 40), M.cap, 0, capY + capH / 2, 0, g);
    for (var k = 0; k < 20; k++) {
      var a = k / 20 * Math.PI * 2;
      var rib = DM.mesh(DM.box(1.2, capH - 3, 1), M.cap, Math.cos(a) * 19.2, capY + capH / 2, Math.sin(a) * 19.2, g);
      rib.rotation.y = -a; rib.castShadow = false;
    }
    DM.mesh(DM.cyl(14, 14, 1.5, 32), M.panel, 0, capY + capH + 0.75, 0, g);
    var top = capY + capH + 1.5;
    DM.post(g, M.panel, 3.6, H - top, -6.5, top, 0, 6);
    DM.post(g, M.panel, 3.6, H - top, 6.5, top, 0, 6);

    DM.addPort(g, g, 'liquid-out', [-6.5, H, 0], 'y+', 4.5, 0);
    DM.addPort(g, g, 'gas-in', [6.5, H, 0], 'y+', 4.5, 0);
    DM.tubeAlong(g, [[-6.5, top, 0], [-6.5, 90, 0], [-7.5, 30, 1.5], [-9, 6, 3]], 1.1, M.ptfe, 20);
    DM.tubeAlong(g, [[-6.5, H, 0], [-6.5, H + 10, 0], [-12, H + 18, -5], [-22, H + 21, -10]], 1.1, M.tube);
    DM.tubeAlong(g, [[6.5, H, 0], [6.5, H + 8, 0], [12, H + 15, -5], [22, H + 18, -10]], 1.1, M.tube);

    if (opts.showPorts === false) { DM.setPortsVisible(g, false); }
    return g;
  };

  DM.register({ order: 1, fn: 'feedBottle', label: 'Feed bottle' });
})();
