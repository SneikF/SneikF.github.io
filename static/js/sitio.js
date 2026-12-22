/* Tema claro/oscuro, menú flotante y visor de imágenes. Sin dependencias. */
/* =====================================================================
   sitio.js: todo lo que se mueve en el blog (Guía §15).
   Partes (busca el título con Ctrl+F):
     Tema            → lámpara claro/oscuro (partials/nav.html, lampara.html)
     Idioma          → botón ES/EN conserva la altura de la página (partials/nav.html)
     Menú flotante   → botón ☰               (partials/menu-flotante.html)
     Secuencias      → fila circular ‹ ›     (fotos/single.html, Guía §6)
     Muro            → nueve fotos por página (partials/muro.html, Guía §6)
     Microcuentos    → hoja regada           (microcuentos/list.html, Guía §4)
     Anuario         → abre el mes actual    (partials/anuario.html, Guía §6)
     Visor           → foto en grande        (partials/visor.html, Guía §6 «El visor»)
   La apariencia de todo esto está en style.css; aquí solo está el comportamiento.
   Las líneas que empiezan con // y los bloques entre barra-asterisco son comentarios.
   ===================================================================== */
// Todo va dentro de una función que se ejecuta sola, para no chocar con otros scripts.
(function () {
  var raiz = document.documentElement;

  /* ---------- Tema ----------
     Guarda «claro» u «oscuro» en el atributo data-tema de <html>; style.css cambia los
     colores según ese atributo. La elección se recuerda en localStorage (en el navegador
     de cada visitante) y head.html la aplica antes de pintar la página. */
  var COLORES = ['--papel', '--grafito', '--grafito-fuerte', '--tenue', '--trazo', '--codigo', '--luz'];
  function coloresAhora() {
    var estilo = getComputedStyle(raiz), c = {};
    COLORES.forEach(function (v) { c[v] = estilo.getPropertyValue(v).trim(); });
    return c;
  }
  /* Si el cambio de color venía de la página anterior (head.html), se suelta en el tono en
     que va, para que el cambio nuevo empiece desde ahí y no de golpe. */
  function soltarCambioHeredado() {
    var heredado = raiz.getAnimations().filter(function (a) { return a.id === 'cambio-tema'; });
    if (!heredado.length) return;
    var c = coloresAhora();
    raiz.style.transition = 'none';
    COLORES.forEach(function (v) { raiz.style.setProperty(v, c[v]); });
    heredado.forEach(function (a) { a.cancel(); });
    coloresAhora();                 /* obliga al navegador a tomar nota de esos tonos */
    raiz.style.transition = '';
    coloresAhora();
    COLORES.forEach(function (v) { raiz.style.removeProperty(v); });
  }
  /* Al irse a otra página a mitad del cambio (por ejemplo, al tocar también ES/EN), se guardan
     los tonos que faltan por recorrer; head.html los sigue en la página nueva. */
  window.addEventListener('pagehide', function () {
    try {
      var activas = raiz.getAnimations().filter(function (a) { return a.playState === 'running'; });
      var falta = 0, PASOS = 24;
      activas = activas.map(function (a) {
        var ahora = a.currentTime || 0, fin = a.effect.getComputedTiming().endTime;
        falta = Math.max(falta, fin - ahora);
        return { a: a, ahora: ahora, fin: fin };
      });
      if (falta < 50) return;
      var pasos = [];
      for (var i = 0; i <= PASOS; i++) {
        activas.forEach(function (x) { x.a.currentTime = Math.min(x.fin - 1, x.ahora + falta * i / PASOS); });
        pasos.push(coloresAhora());
      }
      activas.forEach(function (x) { x.a.currentTime = x.ahora; });
      sessionStorage.setItem('cambioTema', JSON.stringify({ pasos: pasos, falta: falta, t: Date.now() }));
    } catch (e) {}
  });
  /* El cordón de la lámpara: en cada clic se jala hacia abajo, se suelta y rebota un poco.
     JALON = cuánto baja (el dibujo mide 34 de alto) · HILO = largo del hilo en reposo */
  var JALON = 5.5, HILO = 7.3;
  function jalarCordon(boton) {
    var hilo = boton.querySelector('.l-cordon path'), bola = boton.querySelector('.l-cordon circle');
    if (!hilo || !hilo.animate) return;
    var recorrido = [[0, 0], [JALON, 0.35], [-1.2, 0.68], [0.5, 0.86], [0, 1]];   /* [bajada, momento] */
    function pasos(f) {
      return recorrido.map(function (r) { return { transform: f(r[0]), offset: r[1], easing: 'ease-in-out' }; });
    }
    hilo.animate(pasos(function (y) { return 'scaleY(' + (1 + y / HILO) + ')'; }), 700);
    bola.animate(pasos(function (y) { return 'translateY(' + y + 'px)'; }), 700);
  }
  document.querySelectorAll('.boton-tema').forEach(function (boton) {
    boton.addEventListener('click', function () {
      // Si nunca se eligió, el tema actual es el del sistema operativo
      var actual = raiz.dataset.tema || (matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro');
      var nuevo = actual === 'oscuro' ? 'claro' : 'oscuro';
      jalarCordon(boton);
      soltarCambioHeredado();
      raiz.dataset.tema = nuevo;
      try { localStorage.setItem('tema', nuevo); } catch (e) {}
    });
  });

  /* ---------- Idioma: cambiar sin volver al inicio ----------
     El botón ES/EN lleva a la misma página en el otro idioma. Antes de irse se guarda qué
     tan abajo estabas (como proporción: 0 = arriba, 1 = al final) y la página nueva se abre
     a esa misma altura. Además, al acercar el mouse al botón, la otra versión se carga en
     segundo plano para que el cambio sea casi instantáneo. */
  var CLAVE_IDIOMA = 'posicionIdioma';
  document.querySelectorAll('a.idioma').forEach(function (a) {
    var precargada = false;
    function precargar() {
      if (precargada) return;
      precargada = true;
      var l = document.createElement('link');
      l.rel = 'prefetch'; l.href = a.href;
      document.head.appendChild(l);
    }
    a.addEventListener('mouseenter', precargar);
    a.addEventListener('focus', precargar);
    a.addEventListener('touchstart', precargar, { passive: true });
    a.addEventListener('click', function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      try {
        sessionStorage.setItem(CLAVE_IDIOMA, JSON.stringify({ p: max > 0 ? window.scrollY / max : 0, t: Date.now() }));
      } catch (e) {}
    });
  });
  (function restaurarPosicion() {
    var g = null;
    try { g = JSON.parse(sessionStorage.getItem(CLAVE_IDIOMA) || 'null'); sessionStorage.removeItem(CLAVE_IDIOMA); } catch (e) {}
    if (!g || Date.now() - g.t > 10000) { raiz.classList.remove('cambiando-idioma', 'trazando-idioma'); return; }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    function ir() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo(0, Math.round(g.p * Math.max(0, max)));
    }
    ir();
    raiz.classList.remove('cambiando-idioma');
    window.addEventListener('load', ir);   /* de nuevo cuando terminan de cargar las fotos */
  })();

  /* ---------- Cambio de página: desvanecer y aparecer poco a poco ----------
     Al tocar un enlace del blog (las pestañas del menú, tu nombre, una entrada…), el
     contenido se desvanece y después se abre la página nueva, donde las cosas van
     apareciendo una tras otra, de arriba abajo. La barra de arriba se queda quieta.
     Todo se mide con --cambio-pagina (bloque 1 de style.css): con 20s, el desvanecido
     dura unos 9 s y la aparición unos 20 s.
       SALIDA   = parte de --cambio-pagina que dura el desvanecido (0.45)
       ESCALON  = parte que se reparte entre las cosas que aparecen una tras otra (0.5)
       CADA_UNA = parte que tarda en aparecer cada cosa (0.5)
       MAX_ESCALONES = después de tantas, las demás aparecen junto con la última */
  var SALIDA = 0.45, ESCALON = 0.5, CADA_UNA = 0.5, MAX_ESCALONES = 12;
  function segundos(variable) { return parseFloat(getComputedStyle(raiz).getPropertyValue(variable)) || 0.9; }
  function duracionCambio() { return segundos('--cambio-pagina'); }
  /* Qué se considera «una cosa» que aparece: se entra en los contenedores y se toman sus
     partes (párrafos, títulos, fotos, portadas…). No se tocan las cosas que ya son
     invisibles a propósito (fotos ocultas, microcuentos, portadas ocultas). */
  var CONTENEDORES = 'article, section, .contenido, .laminas, .albumes, .anuario, .lista, .fila-laminas, .con-fotos-ocultas';
  function partesDe(el, lista) {
    Array.prototype.forEach.call(el.children, function (h) {
      if (/^(SCRIPT|STYLE|TEMPLATE)$/.test(h.tagName) || h.id === 'visor') return;
      if (h.matches(CONTENEDORES)) partesDe(h, lista);
      else if (parseFloat(getComputedStyle(h).opacity) > 0.05) lista.push(h);
    });
    return lista;
  }
  (function aparecer() {
    var main = document.querySelector('body > main');
    if (!main) { raiz.classList.remove('llegando'); return; }
    /* La portada, si es lo primero que se abre, aparece más rápido (clase puesta en head.html) */
    var d = raiz.classList.contains('primera-vez') ? segundos('--primera-vez') : duracionCambio();
    var partes = partesDe(main, []);
    var n = Math.min(partes.length - 1, MAX_ESCALONES) || 1;
    partes.forEach(function (el, i) {
      var espera = d * ESCALON * Math.min(i, MAX_ESCALONES) / n;
      el.style.animation = 'aparecer-pagina ' + (d * CADA_UNA) + 's ease-in-out ' + espera + 's backwards';
      el.addEventListener('animationend', function fin(e) {
        if (e.target === el) { el.style.animation = ''; el.removeEventListener('animationend', fin); }
      });
    });
    raiz.classList.remove('llegando');
  })();
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;                       /* enlaces a otros sitios: normal */
    if (url.pathname === location.pathname && url.hash) return;      /* saltos dentro de la página */
    if (/\.(jpe?g|png|svg|pdf|xml)$/i.test(url.pathname)) return;     /* archivos */
    e.preventDefault();
    if (a.matches('.idioma') && !raiz.classList.contains('saliendo')) {
      /* El trazo a lápiz del idioma (style.css «Idioma»). Si aún se estaba dibujando, se
         borra desde donde iba. */
      document.querySelectorAll('.id-actual .id-mascara').forEach(function (p) { p.style.strokeDashoffset = getComputedStyle(p).strokeDashoffset; });
      raiz.classList.remove('trazando-idioma');
      raiz.classList.add('saliendo-idioma');
    }
    raiz.classList.add('saliendo');
    setTimeout(function () { location.href = url.href; }, duracionCambio() * SALIDA * 1000);
  });
  /* Al volver con «Atrás», la página puede venir de la memoria del navegador: se muestra */
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    raiz.classList.remove('saliendo', 'llegando', 'saliendo-idioma');
    document.querySelectorAll('.id-actual .id-mascara').forEach(function (p) { p.style.strokeDashoffset = ''; });
  });
  /* Cuando el trazo del idioma ya se cerró, se quita la clase para que no se repita */
  if (raiz.classList.contains('trazando-idioma')) {
    setTimeout(function () { raiz.classList.remove('trazando-idioma'); }, duracionCambio() * (1 + SALIDA) * 1000);
  }

  /* ---------- Menú flotante (aparece al bajar) ----------
     Cuando bajas más que la altura de la barra superior, el body recibe la clase
     «desplazado» y style.css muestra el botón ☰. */
  var cabecera = document.querySelector('header.sitio');
  var botonMenu = document.querySelector('.menu-boton');
  var panel = document.getElementById('menu-flotante');

  function alDesplazar() {
    var abajo = window.scrollY > (cabecera ? cabecera.offsetHeight : 0);
    document.body.classList.toggle('desplazado', abajo);
    if (!abajo) cerrarMenu();
  }
  function cerrarMenu() {
    if (!panel) return;
    panel.hidden = true;
    botonMenu.setAttribute('aria-expanded', 'false');
  }
  if (botonMenu && panel) {
    botonMenu.addEventListener('click', function () {
      var abrir = panel.hidden;
      panel.hidden = !abrir;
      botonMenu.setAttribute('aria-expanded', String(abrir));
    });
    // Un clic fuera del panel lo cierra
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !panel.contains(e.target) && !botonMenu.contains(e.target)) cerrarMenu();
    });
    window.addEventListener('scroll', alDesplazar, { passive: true });
    alDesplazar();
  }

  /* ---------- Secuencias: fila circular de fotos con botones ‹ › ----------
     No tiene fin: después de la última vuelve la primera. Se logra moviendo la foto
     que sale por un lado al otro extremo de la fila. */
  document.querySelectorAll('.secuencia').forEach(function (sec) {
    var pista = sec.querySelector('.secuencia-pista');
    var botones = sec.querySelectorAll('.secuencia-boton');
    var ocupado = false;
    sec.classList.add('activa');
    // Cuánto se corre la fila en un paso: la distancia entre una foto y la siguiente (en px)
    function paso() {
      var f = pista.children;
      return f.length > 1 ? f[1].offsetLeft - f[0].offsetLeft : 0;
    }
    // Hace un cambio de golpe, sin la transición de 0.5 s definida en style.css
    function sinAnimacion(fn) {
      pista.style.transition = 'none';
      fn();
      void pista.offsetWidth;          /* aplica el cambio antes de volver a animar */
      pista.style.transition = '';
    }
    // dir = 1 (botón ›) o -1 (botón ‹). «ocupado» evita clics dobles durante la animación.
    // Los 500 ms deben coincidir con  transition: transform 0.5s  de .secuencia-pista.
    function avanzar(dir) {
      if (ocupado || pista.children.length < 2) return;
      ocupado = true;
      var d = paso();
      if (dir > 0) {
        /* la primera foto sale por la izquierda y pasa al final */
        pista.style.transform = 'translateX(' + (-d) + 'px)';
        setTimeout(function () {
          sinAnimacion(function () {
            pista.appendChild(pista.firstElementChild);
            pista.style.transform = 'translateX(0)';
          });
          ocupado = false;
        }, 500);
      } else {
        /* la última foto pasa al principio y entra por la izquierda */
        sinAnimacion(function () {
          pista.insertBefore(pista.lastElementChild, pista.firstElementChild);
          pista.style.transform = 'translateX(' + (-d) + 'px)';
        });
        pista.style.transform = 'translateX(0)';
        setTimeout(function () { ocupado = false; }, 500);
      }
    }
    botones.forEach(function (b) {
      b.addEventListener('click', function () { avanzar(Number(b.dataset.paso)); });
    });

    /* Ampliar: al tocar una foto, la misma fila crece hasta ocupar el ancho de la ventana
       (clase «ampliada», style.css bloque 13). Se cierra con otro clic en cualquier parte,
       con ✕ o con Esc. Las flechas (y ← → del teclado) solo si la página tiene
       pasar_fotos: true, que partials/visor.html deja escrito en data-pasar. */
    var equis = sec.querySelector('.secuencia-cerrar');
    if (!equis) return;
    var CRECER = 700;   /* lo que tarda en crecer o volver, en milésimas de segundo */
    var ventana = sec.querySelector('.secuencia-ventana'), bloque = sec.parentElement, foco = null;
    var caja = document.getElementById('visor');
    var pasar = !!caja && caja.hasAttribute('data-pasar');
    sec.classList.toggle('con-flechas', pasar);
    function ampliar(si) {
      var antes = ventana.getBoundingClientRect();
      if (si) { bloque.style.minHeight = bloque.offsetHeight + 'px'; foco = document.activeElement; }   /* guarda su lugar en la página */
      sec.classList.toggle('ampliada', si);
      document.body.style.overflow = si ? 'hidden' : '';
      if (si) { sec.setAttribute('role', 'dialog'); sec.setAttribute('aria-modal', 'true'); equis.focus({ preventScroll: true }); }
      else {
        bloque.style.minHeight = ''; sec.removeAttribute('role'); sec.removeAttribute('aria-modal');
        if (foco) foco.focus({ preventScroll: true });
      }
      /* La fila parte del tamaño y el lugar que tenía y llega a los nuevos */
      var d = ventana.getBoundingClientRect();
      if (!ventana.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      ventana.animate([
        { transformOrigin: '0 0', transform: 'translate(' + (antes.left - d.left) + 'px,' + (antes.top - d.top) + 'px) scale(' + antes.width / d.width + ')' },
        { transformOrigin: '0 0', transform: 'none' }
      ], { duration: CRECER, easing: 'ease-in-out' });
      if (si) sec.animate([{ backgroundColor: 'transparent', backgroundImage: 'none' }, {}], { duration: CRECER / 2 });
    }
    sec.addEventListener('click', function (e) {
      if (e.target.closest('.secuencia-boton')) return;
      var abierta = sec.classList.contains('ampliada');
      if (e.target.closest('a.ampliable')) e.preventDefault();
      if (abierta || e.target.closest('a.ampliable')) ampliar(!abierta);
    });
    document.addEventListener('keydown', function (e) {
      if (!sec.classList.contains('ampliada')) return;
      if (e.key === 'Escape') ampliar(false);
      else if (pasar && e.key === 'ArrowRight') avanzar(1);
      else if (pasar && e.key === 'ArrowLeft') avanzar(-1);
    });
  });

  /* ---------- Trípticos: tres fotos a la vez y flechas ↑ ↓ ----------
     Los trípticos están uno debajo de otro, como en una tira vertical:
       ↓ (botón o teclado): la tira sube; el actual sale por arriba y el siguiente entra por abajo.
       ↑: la tira baja; el actual sale por abajo y el anterior entra por arriba.
     Los dos se mueven a la vez y se funden un poco (el que sale se apaga, el que entra se enciende).
     No tiene fin: después del último vuelve el primero. Las flechas no se mueven: la cuadrícula
     de style.css (13c) deja las fotos siempre en el mismo lugar.
     Los que no se ven llevan la clase «oculto» (invisibles, pero ocupan su lugar).
     Dura lo mismo que el cambio de página: --cambio-pagina (bloque 1 de style.css), con la
     misma curva (ease-in-out). */
  document.querySelectorAll('section.triptico').forEach(function (tri) {
    var grupos = Array.prototype.slice.call(tri.querySelectorAll('.triptico-grupo'));
    var ventana = tri.querySelector('.triptico-ventana');
    var actual = 0, ocupado = false;
    tri.classList.add('activa');
    if (grupos.length < 2) { tri.querySelectorAll('.triptico-boton').forEach(function (b) { b.hidden = true; }); return; }
    function ir(dir) {
      if (ocupado) return;
      var sale = grupos[actual];
      actual = (actual + dir + grupos.length) % grupos.length;
      var entra = grupos[actual];
      sale.classList.remove('actual'); entra.classList.add('actual');
      entra.classList.remove('oculto');
      if (!entra.animate) { sale.classList.add('oculto'); return; }
      ocupado = true;
      ventana.classList.add('moviendo');   /* recorta lo que queda fuera (style.css, 13c) */
      var T = duracionCambio() * 1000;     /* en ms */
      /* Distancia: el alto de la tira más un poco de aire, para que no se toquen */
      var h = ventana.offsetHeight + 40;
      var opc = { duration: T, easing: 'ease-in-out' };
      /* fill: 'forwards' deja al que sale invisible hasta ponerle «oculto» (sin parpadeo) */
      var va = sale.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(' + (-dir * h) + 'px)', opacity: 0 }], { duration: T, easing: 'ease-in-out', fill: 'forwards' });
      entra.animate([{ transform: 'translateY(' + (dir * h) + 'px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], opc)
        .onfinish = function () { sale.classList.add('oculto'); va.cancel(); ventana.classList.remove('moviendo'); ocupado = false; };
    }
    tri.querySelectorAll('.triptico-boton').forEach(function (b) {
      b.addEventListener('click', function () { ir(Number(b.dataset.paso)); });
    });
    /* ↑ ↓ del teclado cuando el tríptico se ve en la pantalla (no si se escribe en un campo) */
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      if (e.target.closest('input, textarea, select, [contenteditable]')) return;
      var r = tri.getBoundingClientRect();
      if (r.top > innerHeight * 0.3 || r.bottom < innerHeight * 0.7) return;
      e.preventDefault();
      ir(e.key === 'ArrowDown' ? 1 : -1);
    });
  });

  /* ---------- Muro: nueve (o seis) fotos por página ----------
     Las fotos de todas las páginas comparten los mismos lugares de la cuadrícula. Al pasar de
     página, la foto nueva aparece encima de la anterior, en su sitio, una tras otra.
       FUNDIDO = lo que tarda cada foto en ms (igual que en style.css, bloque 13b)
       ESCALA  = ms entre una foto y la siguiente */
  document.querySelectorAll('.muro').forEach(function (muro) {
    var FUNDIDO = 1600, ESCALA = 110;
    var rejilla = muro.querySelector('.muro-fotos'), cuenta = muro.querySelector('.muro-cuenta');
    var fotos = Array.prototype.slice.call(rejilla.children);
    var celular = matchMedia('(max-width: 48rem)');
    var por, pagina = 0, capa = 1, actuales = [], relojes = [];
    function paginas() { return Math.ceil(fotos.length / por); }
    function quitar(f) { f.classList.remove('puesta', 'visible'); f.style.zIndex = ''; }
    function cargar(p) {   /* deja listas las fotos de una página, antes de que se pidan */
      fotos.slice(p * por, p * por + por).forEach(function (f) { f.querySelector('img').loading = 'eager'; });
    }
    function cambiar(lugar, nueva) {
      var vieja = actuales[lugar];
      if (vieja === nueva) return;
      actuales[lugar] = nueva;
      if (nueva) {
        quitar(nueva);
        nueva.style.zIndex = ++capa;
        nueva.classList.add('puesta');
        void nueva.offsetWidth;           /* empieza invisible y de ahí se funde */
        nueva.classList.add('visible');
      } else if (vieja) vieja.classList.remove('visible');
      setTimeout(function () {            /* ya tapadas, se quitan las que quedaron debajo */
        fotos.forEach(function (f, i) { if (i % por === lugar && f !== actuales[lugar]) quitar(f); });
      }, FUNDIDO + 50);
    }
    function ir(p) {
      var n = paginas();
      pagina = (p + n) % n;               /* después de la última vuelve la primera */
      cuenta.textContent = (pagina + 1) + ' / ' + n;
      relojes.forEach(clearTimeout); relojes = [];
      cargar(pagina);
      for (var j = 0; j < por; j++) (function (j, pedida) {
        relojes.push(setTimeout(function () {
          var nueva = fotos[pedida * por + j] || null;
          var lista = nueva ? nueva.querySelector('img').decode().catch(function () {}) : Promise.resolve();
          lista.then(function () { if (pagina === pedida) cambiar(j, nueva); });
        }, j * ESCALA));
      })(j, pagina);
      cargar((pagina + 1) % n); cargar((pagina - 1 + n) % n);
    }
    function armar() {
      var primera = por ? pagina * por : 0;   /* al girar el celular se sigue en las mismas fotos */
      por = celular.matches ? 6 : Number(muro.dataset.por) || 9;
      var columnas = celular.matches ? 2 : 3;
      relojes.forEach(clearTimeout);
      rejilla.querySelectorAll('.muro-hueco').forEach(function (h) { h.remove(); });
      function ubicar(el, i) { el.style.gridArea = (Math.floor(i / columnas) + 1) + ' / ' + (i % columnas + 1); }
      fotos.forEach(function (f, i) { quitar(f); ubicar(f, i % por); });
      for (var i = 0; i < por; i++) {       /* guardan el espacio cuando la última página no se llena */
        var h = document.createElement('span');
        h.className = 'muro-hueco'; h.setAttribute('aria-hidden', 'true');
        ubicar(h, i); rejilla.appendChild(h);
      }
      pagina = Math.floor(primera / por);
      actuales = fotos.slice(pagina * por, pagina * por + por);
      actuales.forEach(function (f) { f.classList.add('puesta', 'visible'); });
      cuenta.textContent = (pagina + 1) + ' / ' + paginas();
      cargar((pagina + 1) % paginas());
      muro.querySelector('.muro-pie').hidden = paginas() < 2;
    }
    muro.classList.add('activo');
    armar();
    celular.addEventListener('change', armar);
    muro.querySelectorAll('[data-paso]').forEach(function (b) {
      b.addEventListener('click', function () { ir(pagina + Number(b.dataset.paso)); });
    });
    /* Lo usa el visor al cerrarse: deja el muro en la página de la última foto vista */
    muro.mostrarFoto = function (i) { var p = Math.floor(i / por); if (p !== pagina) ir(p); };
  });

  /* ---------- Microcuentos regados ----------
     Reparte los microcuentos por la hoja sin filas: cada uno con un ancho y una posición
     horizontal al azar, y empezando un poco más abajo que el anterior (el orden se
     conserva: el más reciente queda al final). Nunca se tapan entre sí.
     El azar es «fijo»: depende del lugar de cada microcuento, así que la hoja se ve igual
     cada vez que se abre, hasta que agregas uno nuevo. Para que cambie en cada visita,
     cambia la función azar por:  function azar() { return Math.random(); }
     Rangos (en rem; 1rem = 16 px):
       ANCHO_MIN, ANCHO_MAX  → ancho de cada microcuento
       BAJA_MIN, BAJA_MAX    → cuánto más abajo empieza cada uno que el anterior
       MARGEN                → espacio libre mínimo alrededor de cada uno  */
  var ANCHO_MIN = 11, ANCHO_MAX = 21, BAJA_MIN = 3, BAJA_MAX = 13, MARGEN = 2;
  function azar(n) { var x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); }  /* 0 a 1 */
  document.querySelectorAll('.microcuentos-hoja').forEach(function (hoja) {
    var piezas = Array.prototype.slice.call(hoja.querySelectorAll('.microcuento'));
    if (!piezas.length) return;
    hoja.classList.add('regada');
    function regar() {
      var rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      var ancho = hoja.clientWidth, m = MARGEN * rem;
      var puestas = [];   /* rectángulos ya ocupados */
      var fondo = 0, yAnterior = 0;
      function choca(x, y, w, h) {
        return puestas.some(function (c) {
          return x < c.x + c.w + m && x + w + m > c.x && y < c.y + c.h + m && y + h + m > c.y;
        });
      }
      piezas.forEach(function (p, i) {
        var w = Math.min(ancho, (ANCHO_MIN + azar(i * 7 + 1) * (ANCHO_MAX - ANCHO_MIN)) * rem);
        p.style.width = w + 'px';
        var h = p.offsetHeight;
        /* altura de partida: un poco más abajo que el anterior */
        var y = i === 0 ? azar(3) * 3 * rem
                        : yAnterior + (BAJA_MIN + azar(i * 7 + 2) * (BAJA_MAX - BAJA_MIN)) * rem;
        /* prueba hasta 16 lugares al azar en esa altura; si todos chocan, baja un poco y repite */
        var x = 0, k = 0, libre = false;
        while (!libre) {
          for (var intento = 0; intento < 16 && !libre; intento++, k++) {
            x = azar(i * 131 + k + 5) * Math.max(0, ancho - w);
            libre = !choca(x, y, w, h);
          }
          if (!libre) y += 1.5 * rem;
        }
        p.style.left = x + 'px';
        p.style.top = y + 'px';
        puestas.push({ x: x, y: y, w: w, h: h });
        yAnterior = y;
        fondo = Math.max(fondo, y + h);
      });
      hoja.style.height = (fondo + 4 * rem) + 'px';
    }
    regar();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(regar);   /* cuando llega la letra */
    window.addEventListener('load', regar);     /* cuando cargan las imágenes */
    /* las imágenes cargan al acercarse (loading="lazy"): al llegar cada una cambia el alto
       de su microcuento, así que se vuelve a regar */
    hoja.querySelectorAll('img').forEach(function (img) {
      if (!img.complete) img.addEventListener('load', regar);
    });
    window.addEventListener('resize', regar);   /* si cambia el ancho de la ventana */
  });

  /* ---------- Anuario: solo se abre la ventana del mes actual ----------
     Busca la casilla cuyo data-mes es el mes de hoy (según el reloj del visitante), le
     pone la clase «mes-actual» (style.css la pinta a color y la deja correrse), el foco
     con Tab y el enlace a la foto grande para el visor. Las demás quedan cerradas.
     Va antes del visor para que este encuentre ese enlace. */
  var mesHoy = new Date().getMonth() + 1;   /* 1 = enero … 12 = diciembre */
  /* Reloj de los meses (portada y título del Anuario): los meses están desordenados, así que la
     aguja gira hasta donde esté escrito el de hoy (x, y de su <text>; el centro es 100, 100) */
  document.querySelectorAll('.reloj-meses').forEach(function (reloj) {
    var aguja = reloj.querySelector('.aguja-mes'), nombre = reloj.querySelector('[data-mes="' + mesHoy + '"]');
    if (!aguja || !nombre) return;
    var x = nombre.getAttribute('x') - 100, y = 100 - nombre.getAttribute('y');
    aguja.style.transform = 'rotate(' + Math.round(Math.atan2(x, y) * 180 / Math.PI) + 'deg)';
    nombre.classList.add('mes-de-hoy');
  });
  document.querySelectorAll('.anuario-casilla[data-mes="' + mesHoy + '"]').forEach(function (casilla) {
    casilla.classList.add('mes-actual');
    casilla.tabIndex = 0;
    var a = casilla.querySelector('.anuario-foto');
    if (a && a.dataset.grande) { a.href = a.dataset.grande; a.classList.add('ampliable'); }
  });

  /* ---------- Visor de imágenes ----------
     Toda imagen dentro de un enlace con clase «ampliable» abre el visor al hacer clic.
     El visor muestra la versión grande SIN firma (data-limpia del enlace). La firmada (el
     href) es la que se descarga con el botón y la que se copia o guarda: al hacer clic
     derecho, al mantener el dedo encima o al arrastrar la foto, el visor la cambia por la
     firmada, y vuelve a la limpia cuando el mouse sale de la foto. */
  var visor = document.getElementById('visor');
  if (!visor) return;
  var lienzo = visor.querySelector('.visor-lienzo');
  var foto = lienzo.querySelector('.visor-principal');
  var descargar = visor.querySelector('.visor-descargar');   /* «Descargar» de la barra de arriba */
  var firmada = '', limpia = '';   /* las dos versiones de la foto abierta */
  var zoom = 100;      /* qué tan acercada está la foto: 100 = entera, 400 = cuatro veces */
  var anchoBase = 0;   /* ancho de la foto entera en pantalla (al 100 %) */
  var textoVisor = visor.querySelector('.visor-texto');      /* texto de la foto, debajo de ella */
  var grupo = [];   /* imágenes entre las que se navega (toda la página o una secuencia) */
  var enlaces = Array.prototype.slice.call(document.querySelectorAll('a.ampliable'))
    .filter(function (a) { return !a.closest('.secuencia:not(.una)'); });   /* las filas de tres se amplían solas («Secuencias») */
  var indice = -1;
  var ultimoFoco = null;

  // Abre (o cambia) la foto del visor. a = el enlace de la foto; conZoom = abrir ya acercada.
  // Se puede pasar a otras fotos solo si la página tiene  pasar_fotos: true  en su encabezado
  // (PASAR). Entonces, si la foto es de una secuencia, se navega solo entre las de esa secuencia.
  var PASAR = visor.hasAttribute('data-pasar');
  function abrir(a, conZoom) {
    var sec = PASAR && a.closest('.secuencia, .muro'), muro = PASAR && a.closest('.muro');
    if (muro && !visor.hidden) fundirFoto();
    grupo = !PASAR ? [a] : sec ? Array.prototype.slice.call(sec.querySelectorAll('a.ampliable')) : enlaces;
    indice = grupo.indexOf(a);
    var img = a.querySelector('img');
    /* El paso de gris a color sigue donde iba: el de la foto de la página al abrir el visor,
       o el de la foto anterior del visor al pasar a otra (ver seguirColor, abajo). */
    seguirColor(visor.hidden ? img : foto);
    firmada = a.href;
    limpia = a.dataset.limpia || a.href;
    foto.src = limpia;                          /* en el visor, sin firma */
    if (firmada !== limpia) { var pre = new Image(); pre.src = firmada; }   /* lista para copiar */
    if (descargar) descargar.href = firmada;    /* descarga la foto abierta (con firma) */
    foto.alt = img ? img.alt : a.textContent.trim();
    /* Si la foto tiene su texto debajo (secuencia de una foto), se muestra también en el visor */
    var pie = a.closest('figure') && a.closest('figure').querySelector('.diapositiva-texto');
    if (textoVisor) {
      textoVisor.innerHTML = pie ? pie.innerHTML : '';
      textoVisor.hidden = !(pie && pie.textContent.trim());
      visor.classList.toggle('con-texto', !textoVisor.hidden);
    }
    pararZoom(); ponerZoom(conZoom ? 200 : 100);
    visor.classList.toggle('una-sola', grupo.length < 2);
    /* En un muro, las miniaturas de las fotos vecinas van abajo */
    visor.classList.toggle('modo-miniaturas', !!muro);
    if (muro) ponerMiniaturas();
    if (visor.hidden) {
      ultimoFoco = document.activeElement;
      visor.hidden = false;
      document.body.style.overflow = 'hidden';
      visor.querySelector('[data-accion="cerrar"]').focus();
    }
  }
  // Muro: al pasar de foto, la anterior se desvanece encima de la nueva cuando esta ya cargó
  function fundirFoto() {
    lienzo.querySelectorAll('.visor-fantasma').forEach(function (v) { v.remove(); });
    if (zoom > 100 || !foto.animate) return;
    var r = foto.getBoundingClientRect(), f = new Image();
    f.src = foto.src; f.alt = ''; f.className = 'visor-fantasma';
    f.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
    lienzo.appendChild(f);
    setTimeout(function () {
      foto.decode().catch(function () {}).then(function () {
        f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1400, easing: 'ease-in-out', fill: 'forwards' }).onfinish = function () { f.remove(); };
      });
    }, 0);
  }
  // Muro: «4 / 48» y las miniaturas de las fotos vecinas (4 a cada lado; 2 en el celular)
  function ponerMiniaturas() {
    var caja = visor.querySelector('.visor-miniaturas'), n = grupo.length;
    var lado = Math.min(window.innerWidth < 768 ? 2 : 4, Math.floor((n - 1) / 2));
    visor.querySelector('.visor-cuenta').textContent = (indice + 1) + ' / ' + n;
    caja.textContent = '';
    for (var k = -lado; k <= lado; k++) {
      var i = (indice + k + n) % n, b = document.createElement('button'), im = new Image();
      b.type = 'button'; b.dataset.indice = i; b.setAttribute('aria-label', (i + 1) + ' / ' + n);
      if (!k) { b.className = 'actual'; b.setAttribute('aria-current', 'true'); }
      im.src = grupo[i].querySelector('img').src; im.alt = '';
      b.appendChild(im); caja.appendChild(b);
    }
  }
  // Cierra el visor y devuelve el foco a donde estaba
  function cerrar() {
    /* La foto de la página (la última que se vio en el visor) sigue el gris a color
       desde donde iba en el visor */
    var origen = grupo[indice] && grupo[indice].querySelector('img');
    if (origen && foto.getAttribute('src')) seguirColor(foto, origen);
    if (document.fullscreenElement) document.exitFullscreen();
    visor.hidden = true;
    pararZoom(); ponerZoom(100);
    foto.removeAttribute('src');
    var muro = grupo[indice] && grupo[indice].closest('.muro');
    if (muro && muro.mostrarFoto) muro.mostrarFoto(indice);
    lienzo.querySelectorAll('.visor-fantasma').forEach(function (v) { v.remove(); });
    visor.classList.remove('modo-miniaturas');
    document.body.style.overflow = '';
    if (ultimoFoco) ultimoFoco.focus();
  }
  // Acerca o aleja la foto: z va de 100 (la foto entera) a 400 (cuatro veces).
  // Botones − y + de arriba: de 25 en 25. Rueda del mouse sobre la foto: poco a poco,
  // hacia donde está el mouse. Un clic en la foto: de 100 a 200 y de vuelta.
  // Teclas + y −. Acercada, la foto se mueve arrastrándola. (style.css: .visor.ampliado)
  // px, py = punto de la foto (0 a 1) que debe quedar en cx, cy (punto de la pantalla).
  var PASO = 25, MAXIMO = 400;
  function ponerZoom(z, px, py, cx, cy) {
    z = Math.max(100, Math.min(MAXIMO, z));
    if (cx === undefined) { cx = lienzo.clientWidth / 2; cy = lienzo.clientHeight / 2; }
    if (px === undefined) {   /* por defecto, lo que está en el centro de la pantalla */
      var r = foto.getBoundingClientRect();
      px = r.width ? (cx - r.left) / r.width : 0.5;
      py = r.height ? (cy - r.top) / r.height : 0.5;
    }
    zoom = z;
    if (z <= 100) { visor.classList.remove('ampliado'); foto.style.width = ''; return; }
    if (!visor.classList.contains('ampliado')) anchoBase = foto.getBoundingClientRect().width;
    visor.classList.add('ampliado');
    foto.style.width = (anchoBase * z / 100) + 'px';
    lienzo.scrollLeft = foto.offsetLeft + foto.offsetWidth * px - cx;
    lienzo.scrollTop = foto.offsetTop + foto.offsetHeight * py - cy;
  }
  // Zoom suave: en vez de saltar, la foto crece o se achica poco a poco hasta el valor
  // pedido (cada cuadro recorre SUAVIDAD de lo que falta: más bajo = más lento y suave).
  var SUAVIDAD = 0.16, animacion = null, destino = null;
  function zoomSuave(z, px, py, cx, cy) {
    z = Math.max(100, Math.min(MAXIMO, z));
    if (cx === undefined) { cx = lienzo.clientWidth / 2; cy = lienzo.clientHeight / 2; }
    if (px === undefined) {
      var r = foto.getBoundingClientRect();
      px = r.width ? (cx - r.left) / r.width : 0.5;
      py = r.height ? (cy - r.top) / r.height : 0.5;
    }
    destino = { z: z, px: px, py: py, cx: cx, cy: cy };
    if (!animacion) animacion = requestAnimationFrame(pasoZoom);
  }
  function pasoZoom() {
    var d = destino;
    var z = zoom + (d.z - zoom) * SUAVIDAD;
    if (Math.abs(d.z - z) < 0.4) z = d.z;
    ponerZoom(z, d.px, d.py, d.cx, d.cy);
    animacion = z !== d.z ? requestAnimationFrame(pasoZoom) : null;
  }
  function pararZoom() { if (animacion) cancelAnimationFrame(animacion); animacion = null; destino = null; }
  function alternarZoom(evento) {
    var actual = destino ? destino.z : zoom;
    if (actual > 100) { zoomSuave(100); return; }
    var r = foto.getBoundingClientRect();
    if (evento && evento.target === foto) zoomSuave(200, (evento.clientX - r.left) / r.width, (evento.clientY - r.top) / r.height, evento.clientX, evento.clientY);
    else zoomSuave(200);
  }
  // Rueda del mouse (o dos dedos en el panel táctil): acerca o aleja de forma continua,
  // hacia el punto donde está el mouse. 0.0018 = sensibilidad (más alto = más rápido).
  lienzo.addEventListener('wheel', function (e) {
    if (visor.hidden) return;
    e.preventDefault();
    var r = foto.getBoundingClientRect();
    var actual = destino ? destino.z : zoom;
    var factor = Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0018));
    zoomSuave(actual * factor, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, e.clientX, e.clientY);
  }, { passive: false });
  // Arrastrar la foto acercada para moverla (un arrastre no cuenta como clic)
  var arrastre = null;
  foto.addEventListener('mousedown', function (e) {
    if (e.button !== 0 || zoom <= 100) return;
    e.preventDefault();
    arrastre = { x: e.clientX, y: e.clientY, sl: lienzo.scrollLeft, st: lienzo.scrollTop, movio: false };
  });
  document.addEventListener('mousemove', function (e) {
    if (!arrastre) return;
    var dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) arrastre.movio = true;
    lienzo.scrollLeft = arrastre.sl - dx; lienzo.scrollTop = arrastre.st - dy;
  });
  document.addEventListener('mouseup', function () {
    if (arrastre && arrastre.movio) { foto.dataset.arrastrada = '1'; setTimeout(function () { delete foto.dataset.arrastrada; }, 0); }
    arrastre = null;
  });

  // Entra o sale de pantalla completa (tecla f)
  function pantallaCompleta() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (visor.requestFullscreen) visor.requestFullscreen();
  }
  // paso = 1 siguiente, -1 anterior. El % hace que después de la última vuelva la primera.
  function mover(paso) {
    if (grupo.length < 2) return;
    abrir(grupo[(indice + paso + grupo.length) % grupo.length], false);   /* da la vuelta */
  }

  // Gris a color sin saltos: la foto del visor empieza con el mismo gris que tenía la foto
  // de donde viene (a medio camino si el cambio iba en curso) y sigue desde ahí, al mismo
  // ritmo (--gris-a-color, bloque 1 de style.css): hacia el color si el mouse está encima,
  // hacia el gris si no. Ni se reinicia ni salta de una vez al color.
  // destino = la foto que sigue el cambio (por defecto, la del visor); desde = de dónde se
  // toma el punto de partida. Sirve también al cerrar: la foto de la página sigue desde
  // el gris que tenía la del visor.
  function seguirColor(desde, destino) {
    var el = destino || foto;
    var f = desde ? getComputedStyle(desde).filter : '';
    var m = /grayscale\(([\d.]+)\)/.exec(f);
    var gris = f === 'none' || !f ? 0 : (m ? parseFloat(m[1]) : 1);
    var dur = parseFloat(getComputedStyle(raiz).getPropertyValue('--gris-a-color')) || 1;
    el.style.transition = 'none';
    el.style.filter = 'grayscale(' + gris + ') contrast(' + (1 + 0.05 * gris) + ')';
    void el.offsetWidth;   /* el navegador toma ese punto de partida */
    if (!el.dataset.sigueColor) {   /* pasada la primera vez, vuelve al ritmo normal de style.css */
      el.dataset.sigueColor = '1';
      el.addEventListener('transitionend', function (e) { if (e.propertyName === 'filter') el.style.transition = ''; });
      el.addEventListener('mouseenter', function () { if (el.style.transition) el.style.transition = ''; });
    }
    requestAnimationFrame(function () {
      /* en un muro, la foto ampliada pasa sola a color */
      var haciaColor = el.matches(':hover') || (el === foto && visor.classList.contains('modo-miniaturas'));
      var falta = haciaColor ? gris : 1 - gris;   /* lo que le queda por recorrer */
      el.style.transition = 'filter ' + Math.max(0.05, falta * dur) + 's linear';
      el.style.filter = '';                       /* la regla de style.css decide el destino */
    });
  }

  // Copiar o guardar la foto: se cambia por la versión firmada antes de que aparezca el
  // menú del clic derecho (o al mantener el dedo encima en el celular) y al arrastrarla.
  function ponerFirmada() { if (firmada && foto.getAttribute('src') !== firmada) foto.src = firmada; }
  function ponerLimpia() { if (limpia && foto.getAttribute('src') !== limpia) foto.src = limpia; }
  foto.addEventListener('mousedown', function (e) { if (e.button === 2) ponerFirmada(); });
  foto.addEventListener('contextmenu', ponerFirmada);
  foto.addEventListener('touchstart', function () { setTimeout(ponerFirmada, 350); }, { passive: true });
  foto.addEventListener('dragstart', function (e) {
    ponerFirmada();
    if (e.dataTransfer && firmada) {
      e.dataTransfer.setData('text/uri-list', new URL(firmada, location.href).href);
      e.dataTransfer.setData('DownloadURL', 'image/jpeg:' + firmada.split('/').pop() + ':' + new URL(firmada, location.href).href);
    }
  });
  foto.addEventListener('mouseleave', ponerLimpia);

  enlaces.forEach(function (a, i) {
    a.addEventListener('click', function (e) { e.preventDefault(); abrir(a, false); });
  });

  // Un solo «oyente» para todos los clics dentro del visor: mira en qué se hizo clic.
  // Los botones se reconocen por su data-accion (definido en partials/visor.html).
  visor.addEventListener('click', function (e) {
    var boton = e.target.closest('[data-accion]');
    if (boton) {
      var accion = boton.dataset.accion;
      if (accion === 'cerrar') cerrar();
      else if (accion === 'acercar') zoomSuave((destino ? destino.z : zoom) + PASO);
      else if (accion === 'alejar') zoomSuave((destino ? destino.z : zoom) - PASO);
      else if (accion === 'pantalla') pantallaCompleta();
      else if (accion === 'anterior') mover(-1);
      else if (accion === 'siguiente') mover(1);
    } else if (e.target === foto) {
      if (!foto.dataset.arrastrada) alternarZoom(e);
    } else if (e.target.closest('[data-indice]')) {
      abrir(grupo[Number(e.target.closest('[data-indice]').dataset.indice)], false);   /* miniatura */
    } else if (e.target === lienzo) {
      cerrar();               /* clic en el fondo oscuro */
    }
  });

  // Atajos de teclado (solo con el visor abierto). Para agregar uno, copia una línea
  // else if y cambia la tecla (e.key) y la acción.
  document.addEventListener('keydown', function (e) {
    if (visor.hidden) return;
    if (e.key === 'Escape' && !document.fullscreenElement) cerrar();
    else if (e.key === 'ArrowRight') mover(1);
    else if (e.key === 'ArrowLeft') mover(-1);
    else if (e.key === '+' || e.key === '=') zoomSuave((destino ? destino.z : zoom) + PASO);
    else if (e.key === '-') zoomSuave((destino ? destino.z : zoom) - PASO);
    else if (e.key === 'f') pantallaCompleta();
  });
})();
