// Banco de problemas · capa de animaciones al estilo del portafolio.
//
// Este archivo solo añade movimiento y navegación visual: no toca datos ni
// estado de la app. Los enlaces del menú y del pie disparan los botones reales
// de app.js (`data-ir`), así que toda la lógica sigue en un solo sitio.
//
//   · Navbar fija que se difumina al hacer scroll.
//   · Menú a pantalla completa con enlaces escalonados.
//   · Hero con texto que sube línea a línea y un carrusel infinito de asignaturas.
//   · Entrada escalonada de tarjetas nuevas (asignaturas, temas, problemas).
//   · Revelado al hacer scroll ([data-reveal], línea de tiempo, pie).
// Todo se desactiva con prefers-reduced-motion.
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

  document.documentElement.classList.add('js-anim');

  /* ---------- Navbar ---------- */
  const header = $('#site-header');
  // Se agrupa en un fotograma: no se consulta el scroll en cada evento.
  let scrollPendiente = false;
  const alScroll = () => {
    if (scrollPendiente) return;
    scrollPendiente = true;
    requestAnimationFrame(() => {
      scrollPendiente = false;
      if (header) header.classList.toggle('scrolled', window.scrollY > 50);
    });
  };
  window.addEventListener('scroll', alScroll, { passive: true });
  alScroll();

  /* ---------- Menú a pantalla completa ---------- */
  const menu = $('#menu-overlay');
  const btnMenu = $('#btn-menu');
  let focoPrevio = null;

  function menuAbierto() { return menu && menu.classList.contains('abierto'); }
  function abrirMenu(abrir) {
    if (!menu || !btnMenu) return;
    menu.classList.toggle('abierto', abrir);
    header.classList.toggle('menu-abierto', abrir);
    menu.setAttribute('aria-hidden', abrir ? 'false' : 'true');
    menu.inert = !abrir;
    btnMenu.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    btnMenu.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
    document.body.style.overflow = abrir ? 'hidden' : '';
    if (abrir) {
      focoPrevio = document.activeElement;
      setTimeout(() => {
        const primero = $$('.menu-links a', menu).find((a) => a.offsetParent !== null);
        if (primero) primero.focus({ preventScroll: true });
      }, 200);
    } else if (focoPrevio && document.contains(focoPrevio)) {
      focoPrevio.focus({ preventScroll: true });
    }
  }
  if (menu) menu.inert = true;
  if (btnMenu) btnMenu.addEventListener('click', () => abrirMenu(!menuAbierto()));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuAbierto()) { e.preventDefault(); abrirMenu(false); }
  });
  $$('[data-cerrar-menu]').forEach((n) => n.addEventListener('click', () => abrirMenu(false)));

  /* ---------- Acciones de navegación (data-ir) ---------- */
  const VISTAS = ['vista-asignaturas', 'vista-temas', 'vista-problemas', 'vista-estudio'];
  const VOLVER = { 'vista-temas': '#btn-volver-asig', 'vista-problemas': '#btn-volver', 'vista-estudio': '#btn-volver-estudio' };
  const vistaActual = () => VISTAS.find((id) => { const s = document.getElementById(id); return s && !s.hidden; });

  // Sube por los botones «volver» de la app hasta llegar al inicio.
  async function irAlInicio() {
    for (let i = 0; i < 4; i++) {
      const v = vistaActual();
      if (!v || v === 'vista-asignaturas') return true;
      const b = $(VOLVER[v]);
      if (!b) return false;
      b.click();
      await esperar(20);
      if (vistaActual() === v) return false;
    }
    return vistaActual() === 'vista-asignaturas';
  }
  function desplazarA(sel) {
    const destino = sel ? $(sel) : null;
    const comportamiento = sinMovimiento.matches ? 'auto' : 'smooth';
    if (destino) destino.scrollIntoView({ behavior: comportamiento, block: 'start' });
    else window.scrollTo({ top: 0, behavior: comportamiento });
  }
  const pulsar = (sel) => { const b = $(sel); if (b) b.click(); };

  const ACCIONES = {
    inicio: async () => { await irAlInicio(); desplazarA(null); },
    asignaturas: async () => { await irAlInicio(); desplazarA('#seccion-asignaturas'); },
    'como-funciona': async () => { await irAlInicio(); desplazarA('#como-funciona'); },
    estadisticas: () => pulsar('#btn-estadisticas'),
    exportar: () => pulsar('#btn-exportar-todo'),
    importar: () => pulsar('#btn-importar-respaldo'),
    papelera: () => pulsar('#btn-papelera-asig'),
    tema: () => pulsar('#theme-toggle'),
  };
  // Las que abren un diálogo o un selector de archivos se ejecutan en el mismo
  // clic (el navegador exige un gesto del usuario para abrir el selector).
  const INMEDIATAS = new Set(['estadisticas', 'exportar', 'importar', 'papelera', 'tema']);

  document.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-ir]');
    if (!a) return;
    const accion = ACCIONES[a.dataset.ir];
    if (!accion) return;
    e.preventDefault();
    const estabaAbierto = menuAbierto();
    if (estabaAbierto) abrirMenu(false);
    if (INMEDIATAS.has(a.dataset.ir)) { accion(); return; }
    if (estabaAbierto) await esperar(sinMovimiento.matches ? 0 : 320);
    accion();
  });

  /* ---------- Revelado al hacer scroll ---------- */
  const revelar = 'IntersectionObserver' in window
    ? new IntersectionObserver((entradas, obs) => {
        for (const en of entradas) {
          if (!en.isIntersecting) continue;
          en.target.classList.add('visible');
          obs.unobserve(en.target);
        }
      }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' })
    : null;
  $$('[data-reveal], .timeline, .pie-tarjeta').forEach((n) => {
    if (revelar) revelar.observe(n); else n.classList.add('visible');
  });

  /* ---------- Hero: entrada del texto ---------- */
  const hero = $('#hero');
  requestAnimationFrame(() => requestAnimationFrame(() => hero && hero.classList.add('listo')));
  const anio = $('#pie-anio');
  if (anio) anio.textContent = String(new Date().getFullYear());

  /* ---------- Entrada escalonada de tarjetas ---------- */
  // Solo se anima lo que aparece por primera vez en la vista actual: al
  // escribir en el buscador o al recibir datos de la nube, las tarjetas ya
  // vistas no vuelven a «saltar».
  const CONTENEDORES = ['#grid-asignaturas', '#grid-temas', '#lista', '#resultados-banco-lista', '#resultados-asig-lista'];
  const vistos = new Map();
  const claveDe = (n) => (
    (n.querySelector('.card-asig-nombre, .problema-enunciado') || n).textContent || ''
  ).trim().slice(0, 160);

  function animarNuevos(cont) {
    if (!vistos.has(cont)) vistos.set(cont, new Set());
    const set = vistos.get(cont);
    let i = 0;
    for (const n of cont.children) {
      if (!(n instanceof HTMLElement) || n.classList.contains('vacio')) continue;
      const k = n.className + '|' + claveDe(n);
      if (set.has(k)) continue;
      set.add(k);
      if (sinMovimiento.matches) continue;
      n.style.setProperty('--i', String(Math.min(i++, 14)));
      n.classList.add('entra-card');
      n.addEventListener('animationend', () => n.classList.remove('entra-card'), { once: true });
    }
  }
  const obsTarjetas = new MutationObserver((muts) => {
    const tocados = new Set(muts.map((m) => m.target));
    tocados.forEach(animarNuevos);
  });
  CONTENEDORES.forEach((sel) => {
    const c = $(sel);
    if (!c) return;
    animarNuevos(c);
    obsTarjetas.observe(c, { childList: true });
  });
  // Al cambiar de vista se olvida lo visto: entrar a un tema vuelve a animar.
  const marcarModoEstudio = () => {
    const est = document.getElementById('vista-estudio');
    document.body.classList.toggle('modo-estudio', !!est && !est.hidden);
  };
  const obsVistas = new MutationObserver(() => { vistos.clear(); marcarModoEstudio(); });
  marcarModoEstudio();
  const banner = document.getElementById('banner-acceso');
  if (banner) {
    const marcarBanner = () => document.body.classList.toggle('con-banner', !banner.hidden);
    new MutationObserver(marcarBanner).observe(banner, { attributes: true, attributeFilter: ['hidden'] });
    marcarBanner();
  }
  VISTAS.forEach((id) => {
    const s = document.getElementById(id);
    if (s) obsVistas.observe(s, { attributes: true, attributeFilter: ['hidden'] });
  });

  /* ---------- Luz que sigue al cursor sobre las tarjetas ---------- */
  // Un halo fijo que se desplaza con transform (lo mueve el compositor, sin
  // recalcular estilos ni repintar tarjetas). Solo con ratón y sin reducción de movimiento.
  const SELECTOR_LUZ = '.card-asig, .problema, .timeline-panel';
  const luz = document.createElement('div');
  luz.className = 'luz-cursor';
  luz.setAttribute('aria-hidden', 'true');
  document.body.appendChild(luz);
  let px = 0, py = 0, sobre = false, luzPendiente = false;
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || sinMovimiento.matches) return;
    px = e.clientX; py = e.clientY;
    sobre = e.target instanceof Element && !!e.target.closest(SELECTOR_LUZ);
    if (luzPendiente) return;
    luzPendiente = true;
    requestAnimationFrame(() => {
      luzPendiente = false;
      luz.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      luz.classList.toggle('activa', sobre);
    });
  }, { passive: true });
  document.addEventListener('pointerleave', () => luz.classList.remove('activa'));

  /* ---------- Modo estudio: Esc para salir ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const vista = document.getElementById('vista-estudio');
    if (!vista || vista.hidden || document.querySelector('dialog[open]')) return;
    const opciones = vista.querySelector('.estudio-opciones[open]');
    if (opciones) { opciones.open = false; return; }   // primero cierra el menú de opciones
    const salir = document.getElementById('btn-volver-estudio');
    if (salir) salir.click();
  });
  // Cerrar «Opciones» al hacer clic fuera
  document.addEventListener('click', (e) => {
    const abierto = document.querySelector('.estudio-opciones[open]');
    if (abierto && !abierto.contains(e.target)) abierto.open = false;
  });

  /* ---------- Carrusel infinito de asignaturas (hero) ---------- */
  const grid = $('#grid-asignaturas');
  const carrusel = $('#hero-carrusel');
  const pista = $('#hero-pista');
  const GLIFOS = ['∫', 'Σ', '∂', 'σ', 'τ', 'λ', 'Δ', '∇', 'π', 'θ', 'ε', 'Ω', 'μ', 'φ'];
  let firmaCarrusel = '';

  function fichaCarrusel(dato, idx, copia) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'hero-item';
    b.dataset.idx = String(dato.idx);
    if (copia) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
    else b.setAttribute('aria-label', 'Abrir ' + dato.nombre);

    const fondo = document.createElement('span');
    fondo.className = 'hero-item-fondo';
    fondo.setAttribute('aria-hidden', 'true');
    const glifo = document.createElement('span');
    glifo.className = 'hero-item-glifo';
    glifo.textContent = GLIFOS[dato.idx % GLIFOS.length];
    fondo.appendChild(glifo);

    const num = document.createElement('span');
    num.className = 'hero-item-num';
    num.textContent = '[ ' + String(dato.idx + 1).padStart(2, '0') + ' ]';

    const desc = document.createElement('span');
    desc.className = 'hero-item-desc';
    desc.textContent = dato.desc;

    const pie = document.createElement('span');
    pie.className = 'hero-item-pie';
    const nombre = document.createElement('span');
    nombre.className = 'hero-item-chip';
    nombre.textContent = dato.nombre;
    const etq = document.createElement('span');
    etq.className = 'hero-item-chip';
    etq.textContent = '#asignatura';
    pie.append(nombre, etq);

    b.append(fondo, num, desc, pie);
    return b;
  }

  function construirCarrusel() {
    if (!grid || !pista || !carrusel) return;
    const tarjetas = $$('.card-asig', grid);
    if (!tarjetas.length) {
      const vacio = !!grid.querySelector('.vacio');
      carrusel.dataset.estado = vacio ? 'vacio' : 'cargando';
      if (firmaCarrusel !== carrusel.dataset.estado) {
        firmaCarrusel = carrusel.dataset.estado;
        pista.replaceChildren();
        if (!vacio) {
          for (let i = 0; i < 6; i++) {
            const s = document.createElement('span');
            s.className = 'hero-item hero-item-esqueleto';
            s.setAttribute('aria-hidden', 'true');
            pista.appendChild(s);
          }
        }
      }
      return;
    }
    const datos = tarjetas.map((t, idx) => ({
      idx,
      nombre: (t.querySelector('.card-asig-nombre') || {}).textContent || '',
      desc: (t.querySelector('.card-asig-desc') || {}).textContent || '',
    }));
    const firma = JSON.stringify(datos);
    if (firma === firmaCarrusel) return;
    firmaCarrusel = firma;
    carrusel.dataset.estado = 'listo';

    // Repite la lista hasta llenar la pista y la duplica para un bucle sin costuras.
    const base = [];
    while (base.length < 7) base.push(...datos);
    const frag = document.createDocumentFragment();
    base.forEach((d, i) => frag.appendChild(fichaCarrusel(d, i, i >= datos.length)));
    base.forEach((d, i) => frag.appendChild(fichaCarrusel(d, i, true)));
    pista.replaceChildren(frag);
    pista.style.setProperty('--duracion', Math.max(28, base.length * 6) + 's');
  }
  if (pista) {
    pista.addEventListener('click', (e) => {
      const item = e.target.closest('.hero-item[data-idx]');
      if (!item) return;
      const t = $$('.card-asig', grid)[Number(item.dataset.idx)];
      const abrir = t && t.querySelector('.btn-abrir');
      if (abrir) abrir.click();
    });
  }
  if (grid) {
    construirCarrusel();
    let carruselPendiente = false;
    new MutationObserver(() => {
      if (carruselPendiente) return;
      carruselPendiente = true;
      requestAnimationFrame(() => { carruselPendiente = false; construirCarrusel(); });
    }).observe(grid, { childList: true, subtree: true, characterData: true });
  }
  // ---------- Pétalos de oxalis por todo el fondo ----------
  // Posiciones pseudoaleatorias pero fijas (misma semilla → mismo dibujo en cada visita).
  function sembrar(capa, n, semilla) {
    if (!capa || capa.childElementCount) return;
    let s = semilla;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const tipos = ['foliolo', 'foliolo', 'foliolo', 'hoja', 'petalo', 'petalo', 'flor'];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const tipo = tipos[Math.floor(rnd() * tipos.length)];
      const base = tipo === 'hoja' ? 46 : tipo === 'foliolo' ? 26 : tipo === 'flor' ? 22 : 12;
      const el = document.createElement('span');
      el.className = 'petalo p-' + tipo;
      const v = {
        '--x': (rnd() * 100).toFixed(1) + '%',
        '--y': (rnd() * 100).toFixed(1) + '%',
        '--t': Math.round(base * (0.6 + rnd() * 0.9)) + 'px',
        '--r': Math.round(rnd() * 360) + 'deg',
        '--o': (0.22 + rnd() * 0.38).toFixed(2),
        '--dx': Math.round(rnd() * 60 - 30) + 'px',
        '--dy': Math.round(rnd() * 50 + 10) + 'px',
        '--dr': Math.round(rnd() * 120 - 60) + 'deg',
        '--d': Math.round(14 + rnd() * 16) + 's',
        '--retraso': -Math.round(rnd() * 30) + 's',
      };
      for (const k in v) el.style.setProperty(k, v[k]);
      frag.appendChild(el);
    }
    capa.appendChild(frag);
  }
  const pocos = window.matchMedia('(max-width: 700px)').matches;
  sembrar(document.querySelector('.petalos-hero'), pocos ? 14 : 26, 7919);
  sembrar(document.querySelector('.petalos-pagina'), pocos ? 16 : 30, 104729);

  // El carrusel solo se anima mientras el hero está en pantalla
  if (hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => hero.classList.toggle('pausado', !en.isIntersecting)).observe(hero);
  }
})();
