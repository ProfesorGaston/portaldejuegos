/* ==========================================================================
   Calidad 3D adaptable — Portal de Juegos del Prof. Gastón
   Se carga DESPUÉS de three.min.js y ANTES del código del juego.
   Ajusta automáticamente los juegos 3D (Archery, Cave Runner, Travesía…)
   a la potencia de cada computadora:

   Nivel 2 (alta)  : como el juego original.
   Nivel 1 (media) : sin antialiasing, resolución ×1, sombras simples.
   Nivel 0 (baja)  : además materiales livianos (Lambert en vez de PBR),
                     sin sombras, menos luces puntuales y resolución 75 %.

   - Si la PC dibuja el 3D sin placa de video (SwiftShader/llvmpipe) arranca en baja.
   - Mientras se juega mide los cuadros por segundo: si van lentos baja la
     calidad en el momento (resolución y sombras) y lo recuerda para la próxima.
   - Si en baja/media anda sobrado, la próxima vez prueba un nivel más.
   - Forzar: agregar ?liviano (baja) o ?calidad=2 a la dirección.
   ========================================================================== */
(function () {
  'use strict';
  var T = window.THREE; if (!T) return;
  var KEY = 'pj3d_calidad_' + (location.pathname.split('/').pop() || 'juego');
  function leer() { try { var v = localStorage.getItem(KEY); return v === null ? null : +v; } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(KEY, String(v)); } catch (e) {} }
  function gpuPorSoftware() {
    try {
      var c = document.createElement('canvas'), gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!gl) return true;
      var ext = gl.getExtension('WEBGL_debug_renderer_info'), r = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
      var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
      return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(r);
    } catch (e) { return false; }
  }
  var q = location.search, nivel = leer();
  if (/[?&]liviano\b/.test(q)) nivel = 0;
  else if (/[?&]calidad=(\d)/.test(q)) nivel = +RegExp.$1;
  else if (nivel === null || isNaN(nivel)) nivel = gpuPorSoftware() ? 0 : 2;
  nivel = Math.max(0, Math.min(2, nivel));
  window.CALIDAD_3D = nivel;

  /* ---------- materiales livianos en nivel 0 ---------- */
  if (nivel === 0) {
    var QUITAR = ['roughness', 'metalness', 'roughnessMap', 'metalnessMap', 'envMapIntensity', 'normalMap', 'normalScale', 'flatShading', 'clearcoat', 'bumpMap', 'bumpScale', 'displacementMap'];
    var Liviano = function (p) {
      var o = {}; if (p) for (var k in p) if (QUITAR.indexOf(k) < 0) o[k] = p[k];
      return new T.MeshLambertMaterial(o);
    };
    Liviano.prototype = T.MeshLambertMaterial.prototype;
    T.MeshStandardMaterial = Liviano;
    T.MeshPhysicalMaterial = Liviano;
    /* Luces puntuales: se mantienen las 2 primeras, el resto pasa a ser un objeto vacío compatible */
    var PL = T.PointLight, creadas = 0;
    var LuzPunto = function (c, i, d, dec) {
      creadas++;
      if (creadas <= 2) return new PL(c, i, d, dec);
      var o = new T.Object3D(); o.color = new T.Color(c); o.intensity = i || 1; o.distance = d || 0; o.decay = dec || 1;
      o.shadow = { mapSize: { width: 0, height: 0, set: function () {} }, camera: {} }; o.castShadow = false; return o;
    };
    LuzPunto.prototype = PL.prototype; T.PointLight = LuzPunto;
  }

  /* ---------- renderer ---------- */
  var R = T.WebGLRenderer;
  var Renderer = function (p) {
    p = Object.assign({}, p || {});
    if (nivel < 2) p.antialias = false;
    p.powerPreference = 'high-performance';
    var r = new R(p); instalar(r); return r;
  };
  Renderer.prototype = R.prototype;
  T.WebGLRenderer = Renderer;

  function instalar(r) {
    var setPR = r.setPixelRatio.bind(r), pedido = window.devicePixelRatio || 1;
    var TOPE = [0.75, 1, 1.5];
    var factor = 1;
    function aplicar() { setPR(Math.max(0.5, Math.min(pedido, TOPE[nivel]) * factor)); }
    r.setPixelRatio = function (v) { pedido = v || 1; aplicar(); };
    aplicar();
    if (nivel === 0) {
      try { Object.defineProperty(r.shadowMap, 'enabled', { get: function () { return false; }, set: function () {}, configurable: true }); } catch (e) {}
    } else if (nivel === 1) {
      try { Object.defineProperty(r.shadowMap, 'type', { get: function () { return T.BasicShadowMap; }, set: function () {}, configurable: true }); } catch (e) {}
    }
    /* medición de fluidez mientras se juega */
    var render = r.render.bind(r), n = 0, t0 = 0, lentas = 0, sobradas = 0, inicio = performance.now();
    r.render = function (s, c) {
      render(s, c);
      var t = performance.now();
      if (t - inicio < 4000 || document.hidden) { t0 = t; n = 0; return; }
      n++;
      if (t - t0 >= 2500) {
        var fps = n * 1000 / (t - t0); n = 0; t0 = t;
        if (fps < 30) { lentas++; sobradas = 0; } else if (fps > 56) { sobradas++; lentas = 0; } else { lentas = 0; sobradas = 0; }
        if (lentas >= 2) {
          lentas = 0;
          if (factor > 0.6) { factor = Math.max(0.55, factor - 0.2); aplicar(); }   /* baja resolución en el momento */
          if (nivel > 0) { guardar(nivel - 1); }                                     /* y la próxima vez arranca más liviano */
          try { if (r.shadowMap.enabled && factor <= 0.8) r.shadowMap.enabled = false; } catch (e) {}
        }
        if (sobradas >= 4 && nivel < 2 && factor === 1) { sobradas = 0; guardar(nivel + 1); }
      }
    };
  }
})();
