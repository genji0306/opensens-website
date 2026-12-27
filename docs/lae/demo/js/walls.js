// Hide / show walls: each scene registers its wall objects (wall panels, their glow and wall-hung light washes).
// Equipment, benches, floors and floor lighting are never registered, so they always stay visible.
window.LAEWalls = (function () {
  'use strict';
  var list = [], shown = true;
  function add(o) { if (o && list.indexOf(o) < 0) { o.userData.wallToggle = true; o.userData.mergeRoot = true; list.push(o); o.visible = shown; } return o; }
  function set(on) {
    shown = !!on;
    list.forEach(function (o) { o.visible = shown; });
    if (window.Stage) { if (Stage.shadows) Stage.shadows(); Stage.invalidate(); }
    return shown;
  }
  return { add: add, set: set, shown: function () { return shown; }, count: function () { return list.length; } };
})();
