(function () {
  'use strict';
  var T = THREE, DM = window.DarklabModels, M = DM.M;
  function add(name, hex, rough, metal, extra) {
    if (M[name]) { return; }
    var p = { color: DM.lin(hex), roughness: rough, metalness: metal || 0 };
    for (var k in extra) { if (extra.hasOwnProperty(k)) { p[k] = extra[k]; } }
    M[name] = new T.MeshStandardMaterial(p);
  }
  add('cylBody', 0x9AA0A1, 0.5, 0.25);
  add('cylShoulder', 0x5E6466, 0.55, 0.2);
  add('strap', 0x2C2F31, 0.92);
  add('glove', 0x232526, 0.8);
  add('powder', 0xE8E3D4, 1);
  add('ceramic', 0xF3F0E7, 0.85);
  add('liner', 0xB9BEC0, 0.35, 0.8);
  add('dial', 0xF7F7F4, 0.5);
  add('window', 0x2A3438, 0.08, 0.1, { transparent: true, opacity: 0.5, depthWrite: false, side: T.DoubleSide });
})();
