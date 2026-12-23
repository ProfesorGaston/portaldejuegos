/* ==========================================================================
   Controles de cada juego en el celular — Portal del Prof. Gastón
   --------------------------------------------------------------------------
   'Nombre del archivo sin .html': {
     o:    'h' acostado (lo normal) · 'v' parado · 'a' los dos
     h/v:  [ancho, alto] mínimo que necesita el juego; más chico = todo más grande
     izq / der: qué va a cada costado
            'cruz'  cuatro direcciones     'cruz8' también en diagonal
            'lr'    izquierda y derecha    'ud'    arriba y abajo
            [['tecla','Texto'], …]         botones (MOUSE0 y MOUSE2 = clics)
            {c:1,k:[arriba,derecha,abajo,izquierda],b:[botones]}  cruz con botones
     tec:  'abc' teclado de letras siempre visible · 'num' teclado de números
            (si el juego tiene un campo para escribir, aparece solo)
     wasd: la cruz manda W A S D en vez de flechas
     raton / arrastra / mira: el dedo hace de mouse / arrastrar y soltar /
            girar la vista en primera persona (el número es la sensibilidad)
     rep:  cada cuántos milisegundos se repite una tecla apretada (0 = nunca)
     tip:  ayuda que se lee antes de empezar      txc: texto de la cruz
     css / js: retoques que se aplican solo en el celular
   }
   Un juego que no está en la lista funciona igual, con los valores de "base".
   ========================================================================== */
window.CONTROLES = {
  base: { o: 'h', h: [960, 720], v: [960, 720] },

  /* ---------- Lengua ---------- */
  'Lluvia de letras': { h: [760, 560], tec: 'abc', mayus: 1, rep: 0 },
  'Constructor de palabras': { h: [760, 520], v: [560, 700], o: 'a' },
  'Carreras de teclado': { h: [760, 560], tec: 'abc', mayus: 1, rep: 0 },
  'regla ortografica': { h: [900, 560], der: 'lr', txc: 'Cambiá de carril con las flechas', rep: 0 },
  'Laboratorio de Clasificación': { h: [900, 560], tip: 'Mantené apretada la pantalla para volar' },
  'archery': { h: [900, 560], tip: 'Arrastrá para apuntar y soltá para tirar' },
  'cave_runner': { h: [900, 560], der: 'lr', izq: [['ArrowUp', 'Saltar']], txc: 'Cambiá de carril con las flechas', rep: 0 },
  'Mazmorra_Gramatical': { h: [900, 600] },
  'sintaxis_quest': { h: [860, 620], v: [560, 760], o: 'a' },
  'Mecanografia_Motorizada': { h: [820, 600], tec: 'abc', rep: 0 },
  'diario_escolar': { h: [820, 520], v: [560, 760], o: 'a' },
  'Corredor_de_Palabras': { h: [960, 600], izq: { c: 1, b: [['l', 'Lupa']], m: 4, t: 'Cambiá de vía, saltá y agachate con la cruz' }, rep: 0, css: '#tactil{display:none!important}' },
  'pronombres': { der: 'ud', txc: 'Subí y bajá con las flechas o con el dedo' },

  /* ---------- Conocimiento del Mundo ---------- */
  'orden': { h: [780, 560], css: '.ilustracion-marco div{font-size:62px;line-height:1}' },
  'mision galactica': { h: [720, 520], css: '.nodo-planeta,.tarjeta-holo{font-size:50px!important;line-height:1}' },
  'La hormiga': { h: [900, 640], tip: 'Tocá el lugar adonde tiene que ir la hormiga' },

  /* ---------- Matemática ---------- */
  'pizzeria': { h: [900, 600], izq: 'cruz8', der: [[' ', 'Atender']], txc: 'Caminá con la cruz' },
  'Math Invaders': { h: [640, 700], izq: 'lr', der: [[' ', 'Disparar']] },
  'Pacman de sumas': { h: [480, 640], izq: 'cruz', rep: 0, css: '#controls,.controls,.dpad{display:none!important}' },
  'Flappy fractions': { h: [480, 640], v: [420, 700], o: 'a', tip: 'Tocá la pantalla para volar' },
  'tablas-x': { h: [900, 520], izq: 'lr', der: [[' ', 'Saltar']], rep: 0, css: '#bl,#br,#bj{display:none!important}' },
  'Raninga': { h: [900, 560], izq: 'lr', der: [[' ', 'Saltar'], ['r', 'Otra vez']], rep: 0, css: '#bl,#br,#bj{display:none!important}' },
  'Funky_combinado': { h: [900, 520], izq: [['ArrowLeft', '◀'], ['ArrowDown', '▼']], der: [['ArrowUp', '▲'], ['ArrowRight', '▶']], rep: 0, tip: 'Apretá la flecha justo cuando la nota llega arriba' },
  'prop': { h: [700, 580], v: [480, 700], o: 'a' },
  'El_Banco': { h: [860, 560] },
  'La_balanza': { h: [700, 600], max: 1.600 },
  'Construccion_del_hogar': { h: [900, 640] },
  'Taller_de_Colores': { sinzoom: 1, tip: 'Pintá con el dedo. Con dos dedos agrandás el dibujo' },
  'raft-math': { h: [900, 600] },

  /* ---------- Informática ---------- */
  'Infiltracion-digital': { h: [760, 560], tec: 'abc' },
  'El infiltrado': { h: [900, 620] },
  'caja_fuerte': { h: [860, 640], tec: 'num', simb: ['*', '#'], extra: ['A', 'D'], tip: 'El teclado de la derecha reemplaza al teclado de Arduino',
    // en el celular no hay cable USB: se hace pasar por el Arduino para que el juego arranque
    js: function (W) { Object.defineProperty(W.navigator, 'serial', { configurable: true, value: { getPorts: function () { return Promise.resolve([{ open: function () { return Promise.resolve(); }, readable: new W.ReadableStream({}) }]); } } }); } },
  'tetris arduino': { h: [620, 700], izq: { c: 1, m: 4, b: [['c', 'Guardar']], t: 'Mové y girá la pieza con la cruz' }, rep: 90 },
  'coche_secuenciador': { h: [900, 640], arrastra: 1, tip: 'Tocá o arrastrá los bloques' },
  'penales': { h: [640, 520], v: [660, 760], o: 'a' },
  'tata y titi': { h: [640, 560], v: [400, 640], o: 'a', arrastra: 1, tip: 'Arrastrá las piezas con el dedo' },
  '10.4': { h: [960, 600], izq: 'cruz8', wasd: 1, mira: 1.6, der: [['MOUSE0', 'Disparar'], ['MOUSE2', 'Apuntar'], ['Shift', 'Esquivar'], ['q', 'Escudo'], ['e', 'Curar'], ['Escape', 'Pausa']], tip: 'Girá la vista arrastrando el dedo', sinzoom: 1 },
  'hell zombi': { h: [900, 560], izq: 'cruz8', wasd: 1, mira: 1.8, der: [['MOUSE0', 'Disparar'], ['f', 'Entrar'], ['1', '1'], ['2', '2'], ['3', '3']], tip: 'Girá la vista arrastrando el dedo', sinzoom: 1 },
  'anda sin parar': { h: [420, 670], izq: 'lr', der: [['ArrowUp', 'Nitro']] },
  'Fut 1vs1 fin': { h: [900, 560], izq: { c: 1, k: ['w', 'd', 's', 'a'], b: [[' ', 'Patear']], t: 'Jugador 1: cruz de la izquierda' }, der: { c: 1, b: [['l', 'Patear']], t: 'Jugador 2: cruz de la derecha' }, sinzoom: 1 },
  'Drift': { h: [960, 600], izq: { c: 1, m: 'lr', k: ['w', 'd', 's', 'a'], b: [['Shift', 'Turbo'], [' ', 'Derrape']], t: 'Doblá con las flechas' }, der: [['w', 'Acelerar'], ['s', 'Freno'], ['Escape', 'Pausa']], css: '#touch-controls{display:none!important}' },
  'procesadordetexto': { h: [960, 560] },
  'Valle_Algarrobo': { h: [960, 600], izq: 'cruz8', der: [[' ', 'Usar'], ['q', 'Cambiar'], ['e', 'Mochila'], ['m', 'Mapa'], ['j', 'Diario'], ['Escape', 'Cerrar']], tip: 'También podés tocar el lugar adonde querés ir' }
};
