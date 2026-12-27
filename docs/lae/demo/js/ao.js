window.AO = (function () {
  'use strict';
  var T = THREE, sceneOff = false, rt = null, quad = null, qscene = null, qcam = null, depthMat = null, hideList = [], on = true, radius = 0.3, strength = 0.9, scale = 1;

  var frag = [
    'precision highp float;',
    'uniform sampler2D tDepth; uniform mat4 projInv; uniform vec2 res; uniform float radius; uniform float strength; uniform float cnear; uniform float cfar;',
    'varying vec2 vUv;',
    'float depthAt(vec2 uv) { return texture2D(tDepth, uv).x; }',
    'vec3 viewPos(vec2 uv, float d) { vec4 c = vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); vec4 v = projInv * c; return v.xyz / v.w; }',
    'float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    'void main() {',
    '  float d = depthAt(vUv); if (d >= 0.99999) { gl_FragColor = vec4(1.0); return; }',
    '  vec3 P = viewPos(vUv, d);',
    '  vec2 px = 1.0 / res;',
    '  vec3 Px = viewPos(vUv + vec2(px.x, 0.0), depthAt(vUv + vec2(px.x, 0.0))) - P;',
    '  vec3 Py = viewPos(vUv + vec2(0.0, px.y), depthAt(vUv + vec2(0.0, px.y))) - P;',
    '  vec3 N = normalize(cross(Px, Py));',
    '  float rScreen = clamp(radius / max(0.1, -P.z) * 1.6, 2.0 * px.x, 0.03);',
    '  float occ = 0.0; float a0 = 0.6;',
    '  for (int i = 0; i < 12; i++) {',
    '    float fi = float(i) + 0.5; float a = a0 + fi * 2.39996; float r = sqrt(fi / 12.0) * rScreen;',
    '    vec2 suv = vUv + vec2(cos(a), sin(a)) * r * vec2(res.y / res.x, 1.0);',
    '    float sd = depthAt(suv); if (sd >= 0.99999) continue;',
    '    vec3 S = viewPos(suv, sd) - P; float l = length(S);',
    '    float w = 1.0 - smoothstep(radius * 0.4, radius * 1.0, l);',
    '    occ += max(0.0, dot(N, S / max(l, 1e-4)) - 0.22) * w;',
    '  }',
    '  occ = clamp(occ / 12.0 * strength * 2.4, 0.0, 0.6);',
    '  gl_FragColor = vec4(vec3(1.0 - occ), 1.0);',
    '}'
  ].join('\n');

  function init(renderer) {
    if (!renderer.capabilities.isWebGL2) { on = false; return false; }
    rt = new T.WebGLRenderTarget(4, 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true });
    rt.depthTexture = new T.DepthTexture(4, 4); rt.depthTexture.type = T.FloatType;
    depthMat = new T.MeshBasicMaterial({ colorWrite: false });
    var mat = new T.ShaderMaterial({
      uniforms: { tDepth: { value: rt.depthTexture }, projInv: { value: new T.Matrix4() }, res: { value: new T.Vector2(4, 4) }, radius: { value: radius }, strength: { value: strength }, cnear: { value: 0.05 }, cfar: { value: 1500 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: frag, depthTest: false, depthWrite: false, transparent: true,
      blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.DstColorFactor, blendDst: T.ZeroFactor
    });
    mat.toneMapped = false;
    quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
    qscene = new T.Scene(); qscene.add(quad); qcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    return true;
  }

  function collect(root) {
    hideList = [];
    root.traverse(function (o) {
      if (o.isLine || o.isLineSegments || o.isSprite || o.isPoints || (o.userData && o.userData.overlay)) { hideList.push(o); return; }
      if (o.isMesh && o.material && (Array.isArray(o.material) ? o.material.some(function (m) { return m.transparent; }) : o.material.transparent)) hideList.push(o);
    });
  }
  function setSize(w, h) { if (!rt) return; scale = w * h > 4200000 ? 0.5 : 1; var W = Math.max(1, Math.round(w * scale)), H = Math.max(1, Math.round(h * scale)); rt.setSize(W, H); quad.material.uniforms.res.value.set(W, H); }
  function setLook(r, s) { radius = r; strength = s; if (quad) { quad.material.uniforms.radius.value = r; quad.material.uniforms.strength.value = s; } }
  function render(renderer, scene, camera, worldRoot) {
    if (!on || !rt || sceneOff) return;
    var vis = [], kids = scene.children, bg = scene.background, fog = scene.fog, ov = scene.overrideMaterial, ac = renderer.autoClear;
    kids.forEach(function (c) { if (c !== worldRoot && c.visible && !c.isLight) { vis.push(c); c.visible = false; } });
    var hidden = hideList.filter(function (o) { if (o.visible) { o.visible = false; return true; } return false; });
    scene.background = null; scene.fog = null; scene.overrideMaterial = depthMat;
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
    scene.overrideMaterial = ov; scene.background = bg; scene.fog = fog;
    hidden.forEach(function (o) { o.visible = true; }); vis.forEach(function (c) { c.visible = true; });
    quad.material.uniforms.projInv.value.copy(camera.projectionMatrixInverse);
    renderer.autoClear = false; renderer.render(qscene, qcam); renderer.autoClear = ac;
  }
  return { init: init, collect: collect, setSize: setSize, setLook: setLook, render: render, setOn: function (v) { on = v && !!rt; }, setSceneOff: function (v) { sceneOff = !!v; }, isOn: function () { return on; } };
})();
