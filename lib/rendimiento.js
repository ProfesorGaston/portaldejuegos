/* ==========================================================================
   Modo liviano automático — Portal de Juegos del Prof. Gastón
   Mide los cuadros por segundo mientras se juega. Si la computadora no llega
   a mover el juego con fluidez (menos de 40 cuadros por segundo durante
   4 segundos seguidos), apaga los efectos más pesados:
     · las sombras/brillos difusos del canvas (shadowBlur)
     · los desenfoques de fondo de CSS (backdrop-filter)
   El juego sigue igual; solo se ve un poco más simple y anda más fluido.
   Para forzarlo siempre: agregar ?liviano a la dirección del juego.
   ========================================================================== */
(function () {
  'use strict';
  var activo = false;
  function activar() {
    if (activo) return;
    activo = true;
    try {
      var proto = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
      var d = proto && Object.getOwnPropertyDescriptor(proto, 'shadowBlur');
      if (d && d.set && d.configurable) {
        Object.defineProperty(proto, 'shadowBlur', {
          configurable: true, enumerable: d.enumerable, get: d.get,
          set: function () { d.set.call(this, 0); }
        });
      }
    } catch (e) {}
    try {
      var st = document.createElement('style');
      st.textContent = '*,*::before,*::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';
      (document.head || document.documentElement).appendChild(st);
      document.documentElement.classList.add('modo-liviano');
    } catch (e) {}
  }
  if (/[?&]liviano\b/.test(location.search)) { activar(); return; }
  if (!window.requestAnimationFrame) return;
  var n = 0, t0 = 0, lentas = 0, inicio = 0;
  function medir(t) {
    if (!inicio) inicio = t;
    if (document.hidden || t - inicio < 3000) { t0 = t; n = 0; requestAnimationFrame(medir); return; }
    if (!t0) t0 = t;
    n++;
    if (t - t0 >= 2000) {
      var fps = n * 1000 / (t - t0);
      lentas = fps < 40 ? lentas + 1 : 0;
      n = 0; t0 = t;
      if (lentas >= 2) { activar(); return; }
    }
    requestAnimationFrame(medir);
  }
  requestAnimationFrame(medir);
})();
