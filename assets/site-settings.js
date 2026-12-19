/* GameHubStar site settings: gear button + panel (language / theme / links).
   Shared by homepage SPA shell and every static page.

   Language switching is IN-PLACE: picking a language keeps the exact same
   page, layout and category UI — only UI text changes (dictionary +
   DOM text-node replacement + MutationObserver for SPA-rendered content).
   The choice is saved in localStorage (gamehubstar-lang) and restored on
   refresh. Game names and article body text are never translated (exact
   whole-string matches against the UI dictionary only).
   Exception (Neon 2026-12-19 language defense): switching language
   first checks <head> for <link rel="alternate" hreflang="{code}">;
   only when that link exists does it navigate (to its href, e.g.
   /game/{id} <-> /es/game/{id}); without one it stays and translates
   the UI shell in place -- it NEVER guesses a translated URL. The
   /es.html landing page still exists for SEO but the switcher no
   longer sends anyone there.

   Device filter (Neon 2026-12-19): gear segmented control stored in
   localStorage key ghs_device_filter (auto/all/mobile/desktop,
   permanent). It ONLY filters static list cards carrying
   data-touch/data-orientation (CSS hiding; the static HTML always
   keeps every <a href> for SEO) -- it never changes the player gate
   or fullscreen. auto resolves through THE device formula, identical
   in player-v2.js: isMobileMode = matchMedia('(pointer: coarse)')
   .matches, innerWidth<768 only when matchMedia is unavailable, no
   UA. SPA-rendered lists are still governed by the bundle's own
   device filter (bundle cannot be rebuilt; see
   neon-plan/spa-source-closeout.md) -- static pages go first.

   Adding a language later = one row in LANGUAGES + one STR entry + one
   I18N dictionary below. No other code changes. */
(function () {
  'use strict';
  if (window.__ghsSettings) return; window.__ghsSettings = true;

  /* ---- Language config (extend here) ---- */
  var LANGUAGES = [
    { code: 'en', label: 'English', prefix: '' },
    { code: 'es', label: 'Español', prefix: '/es',
      /* Game ids that have a Spanish page. Synced from
         gamehubstar-d1/es_pages.json by generate_es_pages.py.
         Registry mirror only: navigation is decided by the head
         hreflang link, never by this list (language defense). */
      gameIds: ["1042", "13251", "17030", "17376", "19040", "20339", "22019", "26323", "6646", "7295", "12915", "14610", "16985", "18592", "26104", "35960", "36265", "3918", "5081", "8665", "12301", "22804", "26819", "29193", "29837", "33507", "33537", "34564", "36857", "37588", "17449", "24330", "32949", "35223", "37312", "33634", "27099", "25751", "37463", "27396", "23574", "12625", "35800", "17403", "14777", "38556", "12075", "23739", "33977", "35032", "39004", "36575", "35976", "32668", "18238", "14065", "30142", "33185", "30603", "38946", "78", "6907", "27245", "5619", "1265"] }
  ];

  /* Settings-panel labels per language. */
  var STR = {
    en: { settings: 'Settings', language: 'Language', appearance: 'Appearance',
          light: 'Light', dark: 'Dark', links: 'More', account: 'Account',
          signIn: 'Sign in / Register', myGames: 'My Games', deviceFilter: 'Device filter',
          filterAuto: 'Auto', filterAll: 'All', filterMobile: 'Mobile', filterDesktop: 'Desktop',
          showAll: 'Show all games',
          allGames: 'All Games', about: 'About', faq: 'FAQ',
          contact: 'Contact', privacy: 'Privacy', terms: 'Terms' },
    es: { settings: 'Configuración', language: 'Idioma', appearance: 'Apariencia',
          light: 'Claro', dark: 'Oscuro', links: 'Más', account: 'Cuenta',
          signIn: 'Iniciar sesión / Registrarse', myGames: 'Mis juegos', deviceFilter: 'Filtro de dispositivo',
          filterAuto: 'Auto', filterAll: 'Todos', filterMobile: 'Móvil', filterDesktop: 'PC',
          showAll: 'Mostrar todos los juegos',
          allGames: 'Todos los juegos', about: 'Nosotros', faq: 'Preguntas frecuentes',
          contact: 'Contacto', privacy: 'Privacidad', terms: 'Términos' }
  };

  /* ---- UI translation dictionaries (extend here) ----
     Keys are exact English UI strings as rendered on the site (nav,
     categories, section titles, buttons, footer, placeholders).
     Game titles / body copy are intentionally absent. */
  var I18N = {
    es: {
      /* nav / sidebar / drawer */
      'Home': 'Inicio',
      'Recently Played': 'Jugados recientemente',
      'Favorites': 'Favoritos',
      'New Games': 'Juegos nuevos',
      'Trending': 'Tendencias',
      'Recently Updated': 'Actualizados recientemente',
      'Editor Picks': 'Selección del editor',
      "Editor's Picks": 'Selección del editor',
      'Top Rated': 'Mejor valorados',
      'Collections': 'Colecciones',
      'Special Collections': 'Colecciones especiales',
      'All Games': 'Todos los juegos',
      'New': 'Nuevos',
      'Hot': 'Populares',
      'Updated': 'Actualizados',
      'Originals': 'Originales',
      'Leaderboard': 'Clasificación',
      'My Games': 'Mis juegos',
      'Sign in': 'Iniciar sesión',
      'Sign in / Register': 'Iniciar sesión / Registrarse',
      /* categories */
      'Action': 'Acción',
      'Adventure': 'Aventura',
      'Board': 'Mesa',
      'Card': 'Cartas',
      'Driving': 'Conducción',
      'Multiplayer': 'Multijugador',
      'Puzzle': 'Rompecabezas',
      'Shooting': 'Disparos',
      'Simulation': 'Simulación',
      'Sports': 'Deportes',
      'Strategy': 'Estrategia',
      'Word': 'Palabras',
      'Racing': 'Carreras',
      'Action Games': 'Juegos de acción',
      'Adventure Games': 'Juegos de aventura',
      'Arcade Games': 'Juegos arcade',
      'Board Games': 'Juegos de mesa',
      'Card Games': 'Juegos de cartas',
      'Clicker Games': 'Juegos clicker',
      'Driving Games': 'Juegos de conducción',
      '.io Games': 'Juegos .io',
      'IO Games': 'Juegos IO',
      'Multiplayer Games': 'Juegos multijugador',
      'Puzzle Games': 'Juegos de rompecabezas',
      'Shooting Games': 'Juegos de disparos',
      'Simulation Games': 'Juegos de simulación',
      'Sports Games': 'Juegos de deportes',
      'Strategy Games': 'Juegos de estrategia',
      'Trivia Games': 'Juegos de trivia',
      'Word Games': 'Juegos de palabras',
      'Racing Games': 'Juegos de carreras',
      /* homepage sections */
      'Trending Now': 'Tendencias ahora',
      'Trending Games': 'Juegos en tendencia',
      'Fresh Finds': 'Novedades',
      'Popular': 'Populares',
      'Popular Games': 'Juegos populares',
      'Hot Games': 'Juegos populares',
      'Free Games': 'Juegos gratis',
      'View all': 'Ver todo',
      'View All': 'Ver todo',
      'See All': 'Ver todo',
      'See all': 'Ver todo',
      'Load More': 'Cargar más',
      'Load more': 'Cargar más',
      'Show More': 'Mostrar más',
      'Show more': 'Mostrar más',
      'Loading games…': 'Cargando juegos…',
      'Loading games...': 'Cargando juegos...',
      'Loading…': 'Cargando…',
      'Your next adventure starts here.': 'Tu próxima aventura empieza aquí.',
      'Games you play will appear here.': 'Los juegos que juegues aparecerán aquí.',
      'Hi!': '¡Hola!',
      'Meow!': '¡Miau!',
      /* search */
      'Search games and categories': 'Busca juegos y categorías',
      'Search games': 'Buscar juegos',
      'Search': 'Buscar',
      'Open search': 'Abrir búsqueda',
      'Close search': 'Cerrar búsqueda',
      'Toggle navigation': 'Alternar navegación',
      'Game categories': 'Categorías de juegos',
      'Categories': 'Categorías',
      'Browse games': 'Explorar juegos',
      'Site information': 'Información del sitio',
      'Sign in or register': 'Iniciar sesión o registrarse',
      'Switch to night mode': 'Cambiar a modo nocturno',
      'Switch to day mode': 'Cambiar a modo diurno',
      'Open My Games': 'Abrir Mis juegos',
      'No games found': 'No se encontraron juegos',
      'Results': 'Resultados',
      /* game page shell */
      'Play': 'Jugar',
      'Play Now': 'Jugar ahora',
      'Play Next': 'Siguiente juego',
      'Best played sideways.': 'Se juega mejor en horizontal.',
      'Tap if stuck': 'Toca si se atasca',
      'How to Play': 'Cómo jugar',
      'How to play': 'Cómo jugar',
      'Tips': 'Consejos',
      'Strategy tips': 'Consejos de estrategia',
      'Our review': 'Nuestra reseña',
      'Game highlights': 'Lo destacado del juego',
      'Frequently Asked Questions': 'Preguntas frecuentes',
      'Explore more:': 'Explora más:',
      'Fullscreen': 'Pantalla completa',
      'Exit Fullscreen': 'Salir de pantalla completa',
      'Rotate your device': 'Gira tu dispositivo',
      'Share': 'Compartir',
      /* collection / listing pages */
      'DISCOVER SOMETHING NEW': 'DESCUBRE ALGO NUEVO',
      'games': 'juegos',
      'About this collection': 'Acerca de esta colección',
      'Learn the basics quickly, chase a better score, and enjoy one more round.':
        'Aprende lo básico rápido, busca una mejor puntuación y disfruta una partida más.',
      'All Games on GameHubStar': 'Todos los juegos en GameHubStar',
      'Back to homepage': 'Volver a la página principal',
      'Sitemap': 'Mapa del sitio',
      'Browse the collection →': 'Explorar la colección →',
      'Games for School Chromebook': 'Juegos para Chromebook escolar',
      'Games to Play on Your Commute': 'Juegos para tu trayecto',
      'No WiFi Games': 'Juegos sin WiFi',
      'Games for Slow Internet': 'Juegos para internet lento',
      'Quick Games Under 5 Minutes': 'Juegos rápidos de menos de 5 minutos',
      /* footer */
      'A little play, every day.': 'Un poco de juego, cada día.',
      'About': 'Nosotros',
      'Privacy': 'Privacidad',
      'Terms': 'Términos',
      'Copyright': 'Derechos de autor',
      'Contact': 'Contacto',
      'FAQ': 'Preguntas frecuentes',
      'Privacy Policy': 'Política de privacidad',
      'Terms of Service': 'Términos de servicio',
      'Games delivered through GameMonetize': 'Juegos proporcionados por GameMonetize',
      'Games could not be loaded. Please try again.': 'No se pudieron cargar los juegos. Inténtalo de nuevo.',
      'Try again': 'Intentar de nuevo',
      'No games here yet': 'Aún no hay juegos aquí',
      'Favorites, recently played games, and liked games will appear here.':
        'Aquí aparecerán tus favoritos, juegos recientes y juegos que te gusten.',
      /* collection intro lines (exact strings from the bundle) */
      'Pick up where you left off with games saved in this browser’s play history.':
        'Sigue donde lo dejaste con los juegos guardados en el historial de este navegador.',
      'Keep your favorite games together and come back whenever you feel like playing.':
        'Guarda tus juegos favoritos juntos y vuelve cuando quieras jugar.',
      'Jump, dodge, and react quickly in games built around movement and fast decisions.':
        'Salta, esquiva y reacciona rápido en juegos de movimiento y decisiones veloces.',
      'Explore new places, overcome obstacles, and discover what lies around the next corner.':
        'Explora lugares nuevos, supera obstáculos y descubre qué hay tras la próxima esquina.',
      'Take turns, plan your moves, and enjoy board-style challenges at your own pace.':
        'Juega por turnos, planifica tus movimientos y disfruta retos de mesa a tu ritmo.',
      'Match, sort, and plan your next hand in card games with different rules and challenges.':
        'Combina, ordena y planifica tu próxima mano en juegos de cartas con reglas variadas.',
      'Tap or click to make progress, collect rewards, and build momentum through upgrades.':
        'Toca o haz clic para avanzar, recoger recompensas y mejorar sin parar.',
      'Get behind the wheel for races, tricky parking, stunt courses, and open-road adventures.':
        'Ponte al volante para carreras, aparcamientos difíciles, acrobacias y aventuras en carretera.',
      'Discover arena-style games with simple controls, quick rounds, and room to grow.':
        'Descubre juegos de arena con controles simples, partidas rápidas y espacio para crecer.',
      'Spot patterns, connect clues, and think through clever challenges one move at a time.':
        'Detecta patrones, conecta pistas y resuelve retos ingeniosos movimiento a movimiento.',
      'Practice your aim, find a good position, and react to targets in shooting challenges.':
        'Practica tu puntería, busca una buena posición y reacciona ante los objetivos.',
      'Try a new role, build something, or manage everyday tasks in playful virtual worlds.':
        'Prueba un rol nuevo, construye algo o gestiona tareas diarias en mundos virtuales.',
      'Time your moves, practice your technique, and compete in sporting and stunt challenges.':
        'Calcula tus movimientos, practica tu técnica y compite en retos deportivos y acrobáticos.',
      'Plan ahead, manage your resources, and choose the right move for the situation.':
        'Planifica con antelación, gestiona tus recursos y elige el movimiento correcto.',
      'Put your knowledge to the test with questions, guessing games, and curious facts.':
        'Pon a prueba tus conocimientos con preguntas, adivinanzas y datos curiosos.',
      'Find hidden words, rearrange letters, and give your vocabulary a playful workout.':
        'Encuentra palabras ocultas, reordena letras y ejercita tu vocabulario jugando.',
      'Discover games for shared play, from local two-player challenges to online competition.':
        'Descubre juegos para compartir, desde retos locales para dos hasta competencia en línea.',
      'Find a fresh game to try, explore a different style, and discover your next favorite.':
        'Encuentra un juego nuevo, explora otro estilo y descubre tu próximo favorito.',
      'Jump into a lively mix of quick challenges, playful adventures, and score-chasing fun.':
        'Sumérgete en una mezcla animada de retos rápidos, aventuras y caza de puntuaciones.',
      'Revisit a familiar game or find something different in this rotating selection.':
        'Vuelve a un juego conocido o encuentra algo distinto en esta selección rotativa.',
      'Browse GameHubStar’s picks for memorable ideas, enjoyable challenges, and playful surprises.':
        'Explora la selección de GameHubStar: ideas memorables, retos divertidos y sorpresas.',
      'Explore games ordered by GameHubStar’s editorial scores and find a challenge that suits you.':
        'Explora juegos ordenados por la puntuación editorial de GameHubStar y encuentra tu reto.',
      'Free browser games that run great on a school Chromebook — keyboard and mouse ready, no downloads, no sign-up.':
        'Juegos gratuitos de navegador que van genial en un Chromebook escolar: teclado y ratón, sin descargas ni registro.',
      'Quick, one-thumb browser games for the bus, train or subway — short rounds, easy to pause, no download, no sign-up.':
        'Juegos rápidos de navegador con un dedo para el autobús, tren o metro: partidas cortas, fáciles de pausar, sin descargas ni registro.',
      'Free browser games that keep playing when the WiFi drops — single-player, light, and made for one thumb. No download, no sign-up.':
        'Juegos gratuitos que siguen funcionando si se cae el WiFi: para un jugador, ligeros y con un dedo. Sin descargas ni registro.',
      'Free browser games for slow internet — light, single-player puzzles, cards and clickers that load fast and never punish lag. No download, no sign-up.':
        'Juegos gratuitos para internet lento: rompecabezas, cartas y clickers ligeros que cargan rápido. Sin descargas ni registro.',
      'Quick browser games you can finish in under 5 minutes — short rounds, one-tap controls, instant restarts. No download, no sign-up.':
        'Juegos rápidos que puedes terminar en menos de 5 minutos: partidas cortas y reinicio instantáneo. Sin descargas ni registro.',
      'Explore the whole collection, from thoughtful puzzles to fast-paced action and racing.':
        'Explora toda la colección, desde rompecabezas tranquilos hasta acción y carreras veloces.',
      'Browse games matching your search, or try a different title, category, or keyword.':
        'Explora los juegos que coinciden con tu búsqueda o prueba otro título, categoría o palabra clave.',
      /* account / misc buttons */
      'Email': 'Correo electrónico',
      'Password': 'Contraseña',
      'Username': 'Nombre de usuario',
      'Create account': 'Crear cuenta',
      'Forgot password?': '¿Olvidaste tu contraseña?',
      'Log in': 'Iniciar sesión',
      'Register': 'Registrarse',
      'Welcome back': 'Bienvenido de nuevo',
      'Continue': 'Continuar',
      'Cancel': 'Cancelar',
      'Close': 'Cerrar',
      'Back': 'Atrás',
      'Next': 'Siguiente',
      'Previous': 'Anterior',
      'Save': 'Guardar',
      'Delete': 'Eliminar',
      'Profile': 'Perfil',
      'Logout': 'Cerrar sesión',
      'Sign out': 'Cerrar sesión',
      'Level': 'Nivel',
      'Score': 'Puntuación'
    }
  };
  /* "Play {category} games free online" headings on collection pages. */
  (function () {
    var cats = { action: 'acción', adventure: 'aventura', arcade: 'arcade',
      board: 'mesa', card: 'cartas', clicker: 'clicker', driving: 'conducción',
      multiplayer: 'multijugador', puzzle: 'rompecabezas', shooting: 'disparos',
      simulation: 'simulación', sports: 'deportes', strategy: 'estrategia',
      trivia: 'trivia', word: 'palabras', racing: 'carreras' };
    Object.keys(cats).forEach(function (c) {
      I18N.es['Play ' + c + ' games free online'] =
        'Juega gratis a juegos de ' + cats[c] + ' en línea';
    });
  })();

  /* ---- language state ---- */
  function langByCode(code) {
    for (var i = 0; i < LANGUAGES.length; i++)
      if (LANGUAGES[i].code === code) return LANGUAGES[i];
    return null;
  }
  function pageLang() {
    var p = location.pathname.replace(/\.html$/, '');
    for (var i = 0; i < LANGUAGES.length; i++) {
      var pre = LANGUAGES[i].prefix;
      if (pre && (p === pre || p.indexOf(pre + '/') === 0)) return LANGUAGES[i];
    }
    return LANGUAGES[0];
  }
  var pref = null;
  try { pref = localStorage.getItem('gamehubstar-lang'); } catch (e) {}
  var effCode = (pref && langByCode(pref)) ? pref : pageLang().code;

  /* ---- device formula + list filter (Neon 2026-12-19) ----
     THE device formula (identical in player-v2.js; keep in sync):
     coarse pointer decides; innerWidth<768 only when matchMedia is
     unavailable. No UA. The gear filter (ghs_device_filter:
     auto/all/mobile/desktop, localStorage, permanent) only hides
     static cards via CSS -- anchors stay in the DOM for SEO -- and
     never touches the player gate or fullscreen.
     Matrix: mobile = touch_ready 2 pinned first, then -1, hide 0/1;
     desktop = everything except orientation=portrait (unknown shows);
     all = everything with Mobile/PC badges; auto = mobile/desktop by
     isMobileMode(). A "Show all" link under a filtered list switches
     the stored filter to all. */
  function isMobileMode() {
    try {
      var mq = window.matchMedia('(pointer: coarse)');
      if (mq && typeof mq.matches === 'boolean') return mq.matches;
    } catch (e) { /* fall through to width fallback */ }
    return window.innerWidth < 768;
  }
  window.__ghsIsMobileMode = isMobileMode;

  var FILTER_KEY = 'ghs_device_filter';
  var FILTER_VALUES = ['auto', 'all', 'mobile', 'desktop'];
  function deviceFilter() {
    var v = null;
    try { v = localStorage.getItem(FILTER_KEY); } catch (e) {}
    return FILTER_VALUES.indexOf(v) !== -1 ? v : 'auto';
  }
  function setDeviceFilter(v) {
    if (FILTER_VALUES.indexOf(v) === -1) return;
    try { localStorage.setItem(FILTER_KEY, v); } catch (e) {}
    applyDeviceFilter();
    if (panel) syncFilterSeg();
  }
  function effectiveFilter() {
    var v = deviceFilter();
    return v === 'auto' ? (isMobileMode() ? 'mobile' : 'desktop') : v;
  }
  function cardVisible(card, mode) {
    var touch = card.getAttribute('data-touch');
    var orient = card.getAttribute('data-orientation') || 'unknown';
    if (mode === 'mobile') return touch === '2' || touch === '-1';
    if (mode === 'desktop') return orient !== 'portrait';
    return true; /* all: unknown orientation/touch always show */
  }
  var applyingFilter = false;
  function applyDeviceFilter() {
    if (!document.body || applyingFilter) return;
    applyingFilter = true;
    try { applyDeviceFilterInner(); } finally { applyingFilter = false; }
  }
  function applyDeviceFilterInner() {
    var mode = effectiveFilter();
    var cards = document.querySelectorAll('[data-touch][data-orientation]');
    var parents = [];
    cards.forEach(function (card) {
      if (card.dataset.ghsIdx == null && card.parentNode) {
        card.dataset.ghsIdx = String(
          Array.prototype.indexOf.call(card.parentNode.children, card));
      }
      card.classList.toggle('ghs-dev-hidden', !cardVisible(card, mode));
      /* Mobile/PC badge only in "all" mode. */
      var badge = card.querySelector(':scope > .ghs-dev-badge');
      var label = mode === 'all'
        ? (card.getAttribute('data-touch') === '2' ? 'Mobile'
          : (card.getAttribute('data-touch') === '0' ||
             card.getAttribute('data-touch') === '1') ? 'PC' : '')
        : '';
      if (label && !badge) {
        badge = el('span', 'ghs-dev-badge', label);
        card.appendChild(badge);
      } else if (badge && !label) {
        badge.remove();
      } else if (badge && badge.textContent !== label) {
        badge.textContent = label;
      }
      if (card.parentNode && parents.indexOf(card.parentNode) === -1)
        parents.push(card.parentNode);
    });
    parents.forEach(function (parent) {
      var kids = Array.prototype.filter.call(parent.children, function (c) {
        return c.hasAttribute && c.hasAttribute('data-touch');
      });
      /* Mobile: touch=2 pinned first, then -1 (stable). Other modes
         restore the static HTML order. DOM reorder only; the source
         HTML order (SEO) never changes. */
      function rank(c) {
        if (mode !== 'mobile') return 0;
        if (c.getAttribute('data-touch') === '2') return 0;
        if (c.getAttribute('data-touch') === '-1') return 1;
        return 2; /* hidden 0/1 sink last */
      }
      var sorted = kids.slice().sort(function (a, b) {
        if (rank(a) !== rank(b)) return rank(a) - rank(b);
        return Number(a.dataset.ghsIdx || 0) - Number(b.dataset.ghsIdx || 0);
      });
      sorted.forEach(function (c) { parent.appendChild(c); });
      /* "Show all" link under the list while anything is hidden. */
      var hiddenCount = kids.filter(function (c) {
        return c.classList.contains('ghs-dev-hidden');
      }).length;
      var foot = parent.nextElementSibling;
      if (!foot || !foot.classList.contains('ghs-show-all')) foot = null;
      if (hiddenCount > 0 && mode !== 'all') {
        if (!foot) {
          foot = el('p', 'ghs-show-all');
          var link = el('a', '', (STR[effCode] || STR.en).showAll);
          link.href = '#';
          link.addEventListener('click', function (e) {
            e.preventDefault();
            setDeviceFilter('all');
          });
          foot.appendChild(link);
          parent.parentNode.insertBefore(foot, parent.nextSibling);
        }
        foot.hidden = false;
      } else if (foot) {
        foot.hidden = true;
      }
    });
  }

  /* ---- in-place translation engine ---- */
  var origText = new WeakMap();   /* text node -> original English */
  var origAttr = new WeakMap();   /* element -> {attr: original} */
  var touchedNodes = [], touchedEls = [];
  var observer = null, applyQueued = false;

  function dict() { return I18N[effCode] || null; }

  function skipped(node) {
    var el = node.parentElement;
    return !el || el.closest('script,style,noscript,textarea,code,pre,' +
      '[contenteditable],.ghs-panel,.ghs-gear,[data-no-i18n]');
  }
  function translateNode(node, d) {
    var raw = node.nodeValue;
    var core = raw.trim();
    if (!core || core.length > 220) return;
    var hit = d[core];
    if (hit == null || hit === core) return;
    if (!origText.has(node)) { origText.set(node, raw); touchedNodes.push(node); }
    var lead = raw.slice(0, raw.indexOf(core));
    var tail = raw.slice(raw.indexOf(core) + core.length);
    node.nodeValue = lead + hit + tail;
  }
  var ATTRS = ['placeholder', 'title', 'aria-label'];
  function translateAttrs(root, d) {
    var els = root.querySelectorAll('[placeholder],[title],[aria-label]');
    els.forEach(function (el) {
      if (el.closest('.ghs-panel,.ghs-gear')) return;
      ATTRS.forEach(function (a) {
        var v = el.getAttribute(a);
        if (!v) return;
        var hit = d[v.trim()];
        if (hit == null || hit === v.trim()) return;
        var rec = origAttr.get(el);
        if (!rec) { rec = {}; origAttr.set(el, rec); touchedEls.push(el); }
        if (!(a in rec)) rec[a] = v;
        el.setAttribute(a, hit);
      });
    });
  }
  function applyI18n() {
    var d = dict();
    if (!d || !document.body) return;
    if (observer) observer.disconnect();
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var n;
    while (n = walker.nextNode()) if (!skipped(n)) translateNode(n, d);
    translateAttrs(document.body, d);
    startObserver();
  }
  function restoreI18n() {
    if (observer) observer.disconnect();
    touchedNodes.forEach(function (node) {
      if (origText.has(node)) node.nodeValue = origText.get(node);
    });
    touchedNodes = [];
    touchedEls.forEach(function (el) {
      var rec = origAttr.get(el);
      if (rec) Object.keys(rec).forEach(function (a) { el.setAttribute(a, rec[a]); });
    });
    touchedEls = [];
  }
  function startObserver() {
    if (!dict()) return;
    if (!observer) {
      observer = new MutationObserver(function () {
        if (applyQueued) return;
        applyQueued = true;
        setTimeout(function () { applyQueued = false; applyI18n(); }, 60);
      });
    }
    /* Our own writes happen while disconnected (see applyI18n), so this
       only fires for SPA re-renders / lazy-loaded content. */
    observer.observe(document.body,
      { childList: true, subtree: true, characterData: true });
  }

  var css = ''
    /* Top bar stays clean: theme / account / My Games live in the settings
       panel now; only search + gear remain visible. DOM is kept so the
       panel can trigger the original buttons. */
    + '.theme-toggle,.community-account-trigger,.my-games-button{display:none!important}'
    /* Device-filter (three-dot) trigger also lives in the panel now.
       visibility (not display) keeps its popover sibling able to open
       when the panel row clicks the hidden trigger. */
    + '.device-filter-trigger{visibility:hidden!important;pointer-events:none!important}'
    + '.ghs-gear{position:fixed;top:16px;right:16px;z-index:9999;width:44px;height:44px;'
    + 'border-radius:50%;border:2px solid #FF9F1C;background:#FFF8F0;color:#B25E00;cursor:pointer;'
    + 'display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.18);'
    + 'transition:transform .2s ease,background .2s ease;padding:0}'
    + '.ghs-gear:hover{transform:rotate(35deg) scale(1.06);background:#FFE9CC}'
    + '.ghs-gear:active{transform:scale(.94)}'
    + '.ghs-gear svg{width:24px;height:24px;fill:currentColor;pointer-events:none}'
    + 'html[data-theme="dark"] .ghs-gear{background:#232838;color:#FFB84D;border-color:#FF9F1C}'
    + '.ghs-backdrop{position:fixed;inset:0;z-index:10000;background:rgba(30,20,10,.35);'
    + 'opacity:0;pointer-events:none;transition:opacity .2s ease}'
    + '.ghs-backdrop.open{opacity:1;pointer-events:auto}'
    + '.ghs-panel{position:fixed;top:64px;right:10px;z-index:10001;width:min(320px,calc(100vw - 20px));'
    + 'background:#FFF8F0;color:#2D2A26;border:2px solid #FFD9A8;border-radius:20px;'
    + 'box-shadow:0 16px 44px rgba(0,0,0,.25);padding:18px;font-family:Nunito,system-ui,sans-serif;'
    + 'opacity:0;transform:translateY(-10px) scale(.97);transform-origin:top right;pointer-events:none;'
    + 'transition:opacity .2s ease,transform .2s ease;max-height:calc(100dvh - 84px);overflow:auto}'
    + '.ghs-panel.open{opacity:1;transform:none;pointer-events:auto}'
    + 'html[data-theme="dark"] .ghs-panel{background:#232838;color:#F3EFE7;border-color:#3A4258}'
    + '.ghs-panel h2{font-family:"Baloo 2",Nunito,sans-serif;font-size:20px;margin:0 0 12px}'
    + '.ghs-panel h3{font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.65;margin:16px 0 8px}'
    + '.ghs-panel h3:first-of-type{margin-top:0}'
    + '.ghs-row{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;min-height:46px;'
    + 'padding:10px 14px;border-radius:14px;border:2px solid transparent;background:#fff;color:inherit;'
    + 'font:inherit;font-weight:700;font-size:15px;cursor:pointer;text-decoration:none;text-align:left;'
    + 'transition:transform .15s ease,border-color .15s ease;margin-bottom:8px}'
    + 'html[data-theme="dark"] .ghs-row{background:#2C3347}'
    + '.ghs-row:hover{border-color:#FF9F1C}'
    + '.ghs-row:active{transform:scale(.98)}'
    + '.ghs-row .ghs-check{margin-left:auto;color:#F08C00;font-weight:900}'
    + '.ghs-row.current{border-color:#FF9F1C;background:#FFF1DE}'
    + 'html[data-theme="dark"] .ghs-row.current{background:#3A2E1C}'
    + '.ghs-seg{display:flex;background:#F3E7D3;border-radius:999px;padding:4px;gap:4px}'
    + 'html[data-theme="dark"] .ghs-seg{background:#171C29}'
    + '.ghs-seg button{flex:1;min-height:40px;border:0;border-radius:999px;background:transparent;'
    + 'font:inherit;font-weight:800;font-size:14px;color:inherit;cursor:pointer;transition:background .15s ease}'
    + '.ghs-seg button.on{background:#FF9F1C;color:#fff}'
    + '.ghs-links{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
    + '.ghs-links a{display:flex;align-items:center;min-height:44px;padding:8px 12px;border-radius:12px;'
    + 'background:#fff;color:inherit;text-decoration:none;font-weight:700;font-size:14px;'
    + 'transition:border-color .15s ease,transform .15s ease;border:2px solid transparent}'
    + 'html[data-theme="dark"] .ghs-links a{background:#2C3347}'
    + '.ghs-links a:hover{border-color:#FF9F1C}'
    + '.ghs-links a:active{transform:scale(.98)}'
    + '@media (max-width:640px){body.ghs-has-search .ghs-gear{top:42px;right:52px;width:40px;height:40px}'
    + 'body.ghs-has-search .ghs-gear svg{width:21px;height:21px}'
    + 'body.ghs-has-search .ghs-panel{top:92px}}'
    + '@media (prefers-reduced-motion:reduce){.ghs-gear,.ghs-panel,.ghs-backdrop,.ghs-row{transition:none}}'
    /* Device filter: CSS hiding only, anchors stay in DOM for SEO. */
    + '.ghs-dev-hidden{display:none!important}'
    + '.ghs-dev-badge{display:inline-block;margin-left:8px;padding:1px 8px;border-radius:999px;'
    + 'background:#FFF1DE;color:#B25E00;font-size:11px;font-weight:800;vertical-align:middle}'
    + 'html[data-theme="dark"] .ghs-dev-badge{background:#3A2E1C;color:#FFB84D}'
    + '.ghs-show-all{margin:10px 0;text-align:center}'
    + '.ghs-show-all a{color:#B25E00;font-weight:800}';

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  var gear, backdrop, panel;

  function setOpen(open) {
    panel.classList.toggle('open', open);
    backdrop.classList.toggle('open', open);
    gear.setAttribute('aria-expanded', String(open));
    if (open) syncTheme();
  }
  function syncTheme() {
    var dark = document.documentElement.dataset.theme === 'dark';
    panel.querySelectorAll('[data-theme-set]').forEach(function (b) {
      b.classList.toggle('on', (b.dataset.themeSet === 'dark') === dark);
    });
  }
  function syncFilterSeg() {
    if (!panel) return;
    var v = deviceFilter();
    panel.querySelectorAll('[data-device-filter]').forEach(function (b) {
      b.classList.toggle('on', b.dataset.deviceFilter === v);
      b.setAttribute('aria-pressed', String(b.dataset.deviceFilter === v));
    });
  }
  function syncTriggerRows() {
    panel.querySelectorAll('[data-trigger]').forEach(function (row) {
      row.style.display = document.querySelector(row.dataset.trigger) ? '' : 'none';
    });
  }

  /* Pick a language (Neon 2026-12-19 language defense): save the
     preference, then check <head> for an alternate link with
     hreflang="{code}". Only if that link exists do we navigate, and
     only to its exact href (same origin). Without it we stay and
     translate the UI in place -- never guess /{code}/... URLs, never
     go to a language landing page. Taking an /es page down must also
     remove the English page's hreflang (generate_es_pages.py --remove
     and the registry-driven injection in generate_game_pages.py), or
     this check would send users to a dead URL. */
  function setLanguage(code) {
    var L = langByCode(code);
    if (!L) return;
    try { localStorage.setItem('gamehubstar-lang', code); } catch (e) {}
    if (pageLang().code !== code) {
      var alt = document.querySelector(
        'link[rel="alternate"][hreflang="' + code + '"]');
      var href = alt && alt.getAttribute('href');
      if (href) {
        try {
          var url = new URL(href, location.href);
          if (url.origin === location.origin &&
              url.pathname !== location.pathname) {
            location.href = url.pathname + url.search;
            return;
          }
        } catch (e) { /* malformed hreflang: stay in place */ }
      }
      /* no hreflang for this language: stay, translate UI shell */
    }
    effCode = code;
    document.documentElement.lang = code;
    renderPanel();
    if (dict()) applyI18n(); else restoreI18n();
  }

  function renderPanel() {
    var t = STR[effCode] || STR.en;
    gear.setAttribute('aria-label', t.settings);
    panel.setAttribute('aria-label', t.settings);
    var cur = langByCode(effCode) || LANGUAGES[0];
    var html = '<h2>⚙ ' + t.settings + '</h2>'
      + '<h3>' + t.language + '</h3>'
      + '<button type="button" class="ghs-row" id="ghs-lang-toggle" aria-expanded="false" aria-haspopup="listbox">🌐 '
      + cur.label + '<span class="ghs-check" id="ghs-lang-chevron">▾</span></button>'
      + '<div id="ghs-lang-list" role="listbox" style="display:none;max-height:240px;overflow-y:auto;margin-top:6px">';
    LANGUAGES.forEach(function (L) {
      var isCur = L.code === effCode;
      html += '<button type="button" class="ghs-row' + (isCur ? ' current' : '')
        + '" data-lang="' + L.code + '" lang="' + L.code + '" role="option" aria-selected="' + isCur + '">' + L.label
        + (isCur ? '<span class="ghs-check">✓</span>' : '') + '</button>';
    });
    html += '</div>';
    html += '<h3>' + t.appearance + '</h3>'
      + '<div class="ghs-seg" role="group" aria-label="' + t.appearance + '">'
      + '<button type="button" data-theme-set="light">☀ ' + t.light + '</button>'
      + '<button type="button" data-theme-set="dark">🌙 ' + t.dark + '</button></div>'
      + '<h3>' + t.account + '</h3>'
      + '<button type="button" class="ghs-row" data-trigger=".community-account-trigger">👤 ' + t.signIn + '</button>'
      + '<button type="button" class="ghs-row" data-trigger=".my-games-button">🎮 ' + t.myGames + '</button>'
      + '<h3>' + t.deviceFilter + '</h3>'
      + '<div class="ghs-seg" role="group" aria-label="' + t.deviceFilter + '">'
      + '<button type="button" data-device-filter="auto">' + t.filterAuto + '</button>'
      + '<button type="button" data-device-filter="all">' + t.filterAll + '</button>'
      + '<button type="button" data-device-filter="mobile">' + t.filterMobile + '</button>'
      + '<button type="button" data-device-filter="desktop">' + t.filterDesktop + '</button></div>'
      + '<h3>' + t.links + '</h3><div class="ghs-links">'
      + '<a href="/games.html">' + t.allGames + '</a>'
      + '<a href="/faq.html">' + t.faq + '</a>'
      + '<a href="/about.html">' + t.about + '</a>'
      + '<a href="/contact.html">' + t.contact + '</a>'
      + '<a href="/privacy.html">' + t.privacy + '</a>'
      + '<a href="/terms.html">' + t.terms + '</a>'
      + '</div>';
    panel.innerHTML = html;

    var langToggle = panel.querySelector('#ghs-lang-toggle');
    var langList = panel.querySelector('#ghs-lang-list');
    if (langToggle && langList) {
      langToggle.addEventListener('click', function () {
        var open = langList.style.display !== 'none';
        langList.style.display = open ? 'none' : 'block';
        langToggle.setAttribute('aria-expanded', String(!open));
        var chev = panel.querySelector('#ghs-lang-chevron');
        if (chev) chev.textContent = open ? '▾' : '▴';
      });
    }
    panel.querySelectorAll('[data-lang]').forEach(function (row) {
      row.addEventListener('click', function () { setLanguage(row.dataset.lang); });
    });
    panel.querySelectorAll('[data-theme-set]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.dataset.themeSet;
        document.documentElement.dataset.theme = v;
        document.documentElement.style.colorScheme = v;
        try { localStorage.setItem('gamehubstar-theme', v); } catch (e) {}
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', v === 'dark' ? '#182131' : '#57b4f9');
        syncTheme();
      });
    });
    panel.querySelectorAll('[data-device-filter]').forEach(function (b) {
      b.addEventListener('click', function () {
        setDeviceFilter(b.dataset.deviceFilter);
      });
    });
    syncFilterSeg();
    /* Panel entries trigger the hidden original top-bar buttons so the
       login / My Games flows stay exactly as the bundle built them. */
    panel.querySelectorAll('[data-trigger]').forEach(function (row) {
      row.addEventListener('click', function () {
        var target = document.querySelector(row.dataset.trigger);
        setOpen(false);
        if (target) setTimeout(function () { target.click(); }, 60);
      });
    });
    syncTheme();
    syncTriggerRows();
  }

  function build() {
    var style = el('style'); style.textContent = css; document.head.appendChild(style);

    gear = el('button', 'ghs-gear',
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>');
    gear.type = 'button';
    gear.setAttribute('aria-haspopup', 'dialog');
    gear.setAttribute('aria-expanded', 'false');

    backdrop = el('div', 'ghs-backdrop');
    panel = el('div', 'ghs-panel');
    panel.setAttribute('role', 'dialog');

    gear.addEventListener('click', function () {
      setOpen(!panel.classList.contains('open'));
    });
    backdrop.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    /* Keep in sync if the bundle's own theme toggle is used. */
    new MutationObserver(syncTheme).observe(document.documentElement,
      { attributes: true, attributeFilter: ['data-theme'] });

    document.body.appendChild(gear);
    document.body.appendChild(backdrop);
    document.body.appendChild(panel);
    renderPanel();
    document.documentElement.lang = effCode;

    /* Hide panel entries whose original button never appears on this page,
       and mark pages that have the mobile search button so the gear can
       sit beside it instead of overlapping. */
    var checks = 0;
    var timer = setInterval(function () {
      if (document.querySelector('.mobile-search-trigger')) {
        document.body.classList.add('ghs-has-search');
      }
      syncTriggerRows();
      if (++checks > 60) clearInterval(timer);
    }, 500);
    /* Keep the gear out of the way while a bundle modal/drawer is open. */
    setInterval(function () {
      var modalOpen = Array.prototype.some.call(
        document.querySelectorAll('[aria-modal="true"],[class*="modal"]'),
        function (e) {
          return !e.classList.contains('ghs-panel') && e.checkVisibility();
        });
      gear.style.visibility = modalOpen ? 'hidden' : '';
    }, 400);

    /* Device filter on static cards; auto re-resolves when the
       pointer type or (fallback) width changes. A light observer
       re-applies when static cards appear late; SPA-rendered lists
       carry no data-touch cards and stay under the bundle's filter. */
    applyDeviceFilter();
    try {
      var coarseMq = window.matchMedia('(pointer: coarse)');
      if (coarseMq.addEventListener)
        coarseMq.addEventListener('change', applyDeviceFilter);
    } catch (e) { /* width fallback below */ }
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(applyDeviceFilter, 150);
    });
    var filterQueued = false;
    new MutationObserver(function (records) {
      if (applyingFilter || filterQueued) return;
      var relevant = records.some(function (r) {
        return Array.prototype.some.call(r.addedNodes, function (n) {
          return n.nodeType === 1 && (n.hasAttribute('data-touch') ||
            (n.querySelector && n.querySelector('[data-touch]')));
        });
      });
      if (!relevant) return;
      filterQueued = true;
      setTimeout(function () { filterQueued = false; applyDeviceFilter(); }, 60);
    }).observe(document.body, { childList: true, subtree: true });

    /* Restore saved language: translate UI in place (SPA content that
       renders later is caught by the MutationObserver). */
    if (dict()) applyI18n();
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
