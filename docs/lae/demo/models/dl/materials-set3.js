(function () {
  'use strict';
  var DM = window.DarklabModels, M = DM.M, T = THREE;
  if (!M.amberGlass) {
    M.amberGlass = new T.MeshPhysicalMaterial({ color: DM.lin(0x8A5A2B), roughness: 0.12, metalness: 0, transparent: true, opacity: 0.72, side: T.DoubleSide });
  }
})();
