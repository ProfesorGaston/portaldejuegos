/* ==========================================================================
   Modo celular — Portal de Juegos del Prof. Gastón
   Lo carga jugar.html adentro de cada juego. Adapta el dedo a lo que el juego
   espera (mouse, arrastrar y soltar, campos de texto). Los archivos de los
   juegos no se modifican.
   ========================================================================== */
(function () {
  'use strict';
  var W = window, D = document, P = null;
  try { if (W.parent !== W && W.parent.CELU) P = W.parent.CELU; } catch (e) {}
  if (!P) return; // fuera de jugar.html no hace nada
  W.enCelular = true;
  var C = P.cfg || {};

  // nitidez: el juego se dibuja a la escala real en que se ve
  try { Object.defineProperty(W, 'devicePixelRatio', { configurable: true, get: function () { return P.nitidez(); } }); } catch (e) {}
  // los textos no se agrandan solos, no se selecciona ni se abre el menú del dedo largo
  var st = D.createElement('style');
  st.textContent = 'html{-webkit-text-size-adjust:100%!important;text-size-adjust:100%!important;overscroll-behavior:none;-webkit-tap-highlight-color:transparent}' +
    'body{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;overscroll-behavior:none}' +
    'input,textarea,[contenteditable]{-webkit-user-select:text;user-select:text}canvas{touch-action:none}' + (C.fijo ? 'html,body{touch-action:none}' : '') + (C.css || '');
  (D.head || D.documentElement).appendChild(st);
  W.requestFullscreen = W.requestFullscreen; // sin cambios: la pantalla completa la maneja la página de afuera
  try { Element.prototype.requestFullscreen = function () { P.completa(); return Promise.resolve(); }; } catch (e) {}

  // ---------- campos de texto: teclado propio, no el del sistema
  if (C.t !== 'sistema') {
    var campo = function (e) { return e && e.matches && e.matches('input:not([type]),input[type=text],input[type=search],input[type=number],input[type=tel],input[type=password],textarea,[contenteditable=true],[contenteditable=""]'); };
    var prepara = function (r) { if (campo(r)) r.setAttribute('inputmode', 'none'); if (r.querySelectorAll) r.querySelectorAll('input,textarea,[contenteditable]').forEach(function (e) { if (campo(e) && e.getAttribute('inputmode') !== 'none') { if (/num|dec/.test(e.getAttribute('inputmode') || '') || e.type === 'number' || e.type === 'tel') e.dataset.num = 1; e.setAttribute('inputmode', 'none'); } }); };
    D.addEventListener('DOMContentLoaded', function () { prepara(D.body); new MutationObserver(function (L) { L.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) prepara(n); }); }); }).observe(D.body, { childList: true, subtree: true }); });
    D.addEventListener('focusin', function (e) { if (campo(e.target) && !e.target.readOnly && !e.target.disabled) P.foco(e.target, e.target.type === 'number' || e.target.dataset.num ? 'num' : 'abc'); });
    D.addEventListener('focusout', function (e) { if (campo(e.target)) P.foco(null); });
  }

  // ---------- el dedo hace de mouse (juegos que solo escuchan al mouse)
  if (C.raton) {
    var ult = null, manda = function (t, x, el, bt) { (el || D.body).dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: W, clientX: x.clientX, clientY: x.clientY, screenX: x.screenX, screenY: x.screenY, button: 0, buttons: bt })); };
    var en = function (x) { return D.elementFromPoint(x.clientX, x.clientY) || D.body; };
    D.addEventListener('touchstart', function (e) { if (e.touches.length > 1) return; ult = e.changedTouches[0]; manda('mousemove', ult, en(ult), 0); manda('mousedown', ult, en(ult), 1); }, { passive: true, capture: true });
    D.addEventListener('touchmove', function (e) { if (!ult) return; ult = e.changedTouches[0]; manda('mousemove', ult, en(ult), 1); if (!e.target.closest('.desliza') && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });
    D.addEventListener('touchend', function (e) { if (!ult) return; manda('mouseup', e.changedTouches[0], en(e.changedTouches[0]), 0); ult = null; }, { passive: true, capture: true });
    // el navegador repite mousedown/mouseup después del toque: se descartan los propios de él
    ['mousedown', 'mouseup', 'mousemove'].forEach(function (t) { W.addEventListener(t, function (e) { if (e.isTrusted) e.stopImmediatePropagation(); }, true); });
  }

  // ---------- arrastrar y soltar de HTML5, que en el celular no existe
  if (C.arrastra) {
    var a = null;
    var dt = function () { var d = {}; return { data: d, effectAllowed: 'all', dropEffect: 'move', files: [], items: [], get types() { return Object.keys(d); }, setData: function (k, v) { d[k] = String(v); }, getData: function (k) { return d[k] || d['text/plain'] || d.text || ''; }, clearData: function () { for (var k in d) delete d[k]; }, setDragImage: function () {} }; };
    var ev = function (t, el, x) { var e = new MouseEvent(t, { bubbles: true, cancelable: true, view: W, clientX: x.clientX, clientY: x.clientY }); Object.defineProperty(e, 'dataTransfer', { value: a.dt }); return el.dispatchEvent(e); };
    D.addEventListener('touchstart', function (e) { var el = e.target.closest && e.target.closest('[draggable=true]'); if (!el || e.touches.length > 1) return; var x = e.touches[0]; a = { el: el, x: x.clientX, y: x.clientY, dt: dt(), on: 0, sobre: null }; }, { passive: true, capture: true });
    D.addEventListener('touchmove', function (e) {
      if (!a) return; var x = e.touches[0]; e.preventDefault();
      if (!a.on) { if (Math.hypot(x.clientX - a.x, x.clientY - a.y) < 8) return; a.on = 1; ev('dragstart', a.el, x); var r = a.el.getBoundingClientRect(); a.g = a.el.cloneNode(true); a.g.style.cssText += ';position:fixed;z-index:99999;pointer-events:none;opacity:.85;margin:0;width:' + r.width + 'px;height:' + r.height + 'px;left:0;top:0'; a.dx = a.x - r.left; a.dy = a.y - r.top; D.body.appendChild(a.g); }
      a.g.style.transform = 'translate(' + (x.clientX - a.dx) + 'px,' + (x.clientY - a.dy) + 'px) scale(1.06)';
      var s = D.elementFromPoint(x.clientX, x.clientY); if (s !== a.sobre) { if (a.sobre) ev('dragleave', a.sobre, x); if (s) ev('dragenter', s, x); a.sobre = s; } if (s) ev('dragover', s, x);
    }, { passive: false, capture: true });
    var fin = function (e) { if (!a) return; var x = e.changedTouches[0]; if (a.on) { a.g.remove(); if (a.sobre) ev('drop', a.sobre, x); ev('dragend', a.el, x); if (e.cancelable) e.preventDefault(); } a = null; };
    D.addEventListener('touchend', fin, { passive: false, capture: true }); D.addEventListener('touchcancel', fin, { passive: false, capture: true });
  }

  // ---------- juegos en primera persona: simula el mouse capturado
  if (C.mira) {
    var cap = null; Object.defineProperty(D, 'pointerLockElement', { configurable: true, get: function () { return cap; } });
    Element.prototype.requestPointerLock = function () { cap = this; D.dispatchEvent(new Event('pointerlockchange')); return Promise.resolve(); };
    D.exitPointerLock = function () { cap = null; D.dispatchEvent(new Event('pointerlockchange')); };
    W.celuMira = function (dx, dy) { var e = new MouseEvent('mousemove', { bubbles: true, view: W }); Object.defineProperty(e, 'movementX', { value: dx }); Object.defineProperty(e, 'movementY', { value: dy }); (cap || D.body).dispatchEvent(e); };
    var id = null, px, py, lugar = function (e) { return e.target.closest && e.target.closest('button,a,input,select,[onclick]'); };
    D.addEventListener('touchstart', function (e) { if (id !== null || lugar(e)) return; var x = e.changedTouches[0]; id = x.identifier; px = x.clientX; py = x.clientY; }, { passive: true, capture: true });
    D.addEventListener('touchmove', function (e) { for (var i = 0; i < e.changedTouches.length; i++) { var x = e.changedTouches[i]; if (x.identifier === id) { var k = C.mira; if (cap) W.celuMira((x.clientX - px) * k, (x.clientY - py) * k); px = x.clientX; py = x.clientY; if (e.cancelable) e.preventDefault(); } } }, { passive: false, capture: true });
    var suelta = function (e) { for (var i = 0; i < e.changedTouches.length; i++) if (e.changedTouches[i].identifier === id) id = null; }; D.addEventListener('touchend', suelta, true); D.addEventListener('touchcancel', suelta, true);
  }

  // ---------- pellizcar con dos dedos agranda la pantalla
  var pz = 0; if (!C.sinzoom) {
    var dos = function (e) { var a = e.touches[0], b = e.touches[1]; return [a.screenX, a.screenY, b.screenX, b.screenY]; };
    D.addEventListener('touchstart', function (e) { if (e.touches.length === 2) { pz = 1; P.pellizco(0, dos(e)); } }, { passive: true, capture: true });
    D.addEventListener('touchmove', function (e) { if (pz && e.touches.length === 2) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); P.pellizco(1, dos(e)); } }, { passive: false, capture: true });
    D.addEventListener('touchend', function (e) { if (pz && e.touches.length < 2) { pz = 0; P.pellizco(2); } }, true);
    D.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  }
  if (C.js) D.addEventListener('DOMContentLoaded', function () { try { C.js(W, D); } catch (e) { console.error(e); } });
})();
