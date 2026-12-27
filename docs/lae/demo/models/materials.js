(function () {
  'use strict';
  var T = THREE, K = window.DLKit, KM = K.M;
  var DM = window.DarklabModels = window.DarklabModels || {};
  DM.COLORS = { canvas: 0xF4F5F2, ink: 0x424242, teal: 0x01A592, tealStrong: 0x018475, amber: 0xD99A00, red: 0xC0392B };
  function lin(hex) { return new T.Color(hex).convertSRGBToLinear(); }
  DM.lin = lin;
  function std(hex, rough, metal, extra) {
    var p = { color: lin(hex), roughness: rough, metalness: metal || 0, envMapIntensity: metal > 0.5 ? 1.0 : 0.6 }, k;
    for (k in extra) if (Object.prototype.hasOwnProperty.call(extra, k)) p[k] = extra[k];
    return new T.MeshStandardMaterial(p);
  }
  var M = {};

  M.shell = KM.shell(); M.shellWarm = KM.shellDark(); M.white = KM.shell();
  M.panel = KM.shellDark(); M.label = std(0xD8DBD6, 0.6, 0, { side: T.DoubleSide });
  M.grey = std(0x9DA2A1, 0.55); M.dark = KM.graphite(); M.darker = KM.rubber(); M.rubber = KM.rubber(); M.cap = KM.graphite();
  M.metal = KM.steel(); M.steel = KM.steel(); M.alu = std(0xC4C8CA, 0.42, 0.7);
  M.heat = KM.ceramic();

  M.glass = KM.glass(); M.quartz = KM.glass(); M.leadGlass = KM.smoked();
  M.glassEdge = std(0x6E9198, 0.12, 0, { transparent: true, opacity: 0.75, depthWrite: false });
  M.ptfe = std(0xF4F4EF, 0.55, 0, { transparent: true, opacity: 0.92 });
  M.tube = std(0xDDE3DF, 0.4, 0, { transparent: true, opacity: 0.85 });
  M.liquid = KM.liquid(); M.sample = KM.powder();

  M.lamp = std(0xC9CDC8, 0.35); M.lampOff = M.lamp;
  M.placeholder = std(0xDCDEDB, 0.85); M.placeholderEdge = new T.LineBasicMaterial({ color: lin(0x8A8F8D) });
  M.floor = std(0xBCBFB9, 0.92); M.bench = std(0xCED1CD, 0.75);

  M.tealPort = new T.MeshBasicMaterial({ color: lin(DM.COLORS.teal), transparent: true, opacity: 0.95 });
  M.tealFill = new T.MeshBasicMaterial({ color: lin(DM.COLORS.teal), transparent: true, opacity: 0.18, depthWrite: false, side: T.DoubleSide });
  M.highlight = new T.MeshBasicMaterial({ color: lin(DM.COLORS.teal), transparent: true, opacity: 0.85, side: T.DoubleSide });
  M.shadowCatcher = new T.ShadowMaterial({ opacity: 0.3 });
  M.envSky = new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide });
  M.envPanel = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide });
  DM.M = M;

  DM.displayMaterial = function () { return KM.screen(); };
})();
