/* GameHubStar site settings: gear button + panel (language / theme / links).
   Shared by homepage SPA shell and every static page.

   Language switching is IN-PLACE: picking a language keeps the exact same
   page, layout and category UI — only UI text changes (dictionary +
   DOM text-node replacement + MutationObserver for SPA-rendered content).
   The choice is saved in localStorage (gamehubstar-lang) and restored on
   refresh. Game names and article body text are never translated (exact
   whole-string matches against the UI dictionary only).
   Exception: on a game page, switching to a language that has a real
   translated page for that game navigates to it (/game/{id} <->
   /es/game/{id}); without one it stays and translates the UI shell.
   The /es.html landing page still exists for SEO but the switcher no
   longer sends anyone there.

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
         gamehubstar-d1/es_pages.json by generate_es_pages.py. */
      gameIds: ["1042", "13251", "17030", "17376", "19040", "20339", "22019", "26323", "6646", "7295", "12915", "14610", "16985", "18592", "26104", "35960", "36265", "3918", "5081", "8665", "12301", "22804", "26819", "29193", "29837", "33507", "33537", "34564", "36857", "37588", "17449", "24330", "32949", "35223", "37312", "33634", "27099", "25751", "37463", "27396", "23574", "12625", "35800", "17403", "14777", "38556", "12075", "23739", "33977", "35032", "39004", "36575", "35976", "32668", "18238", "14065", "30142", "33185", "30603", "38946", "78", "6907", "27245", "5619", "1265"] }
  ];

  /* Settings-panel labels per language. */
  var STR = {
    en: { settings: 'Settings', language: 'Language', appearance: 'Appearance',
          light: 'Light', dark: 'Dark', links: 'More', account: 'Account',
          signIn: 'Sign in / Register', myGames: 'My Games', deviceFilter: 'Device filter',
          allGames: 'All Games', about: 'About', faq: 'FAQ',
          contact: 'Contact', privacy: 'Privacy', terms: 'Terms' },
    es: { settings: 'Configuración', language: 'Idioma', appearance: 'Apariencia',
          light: 'Claro', dark: 'Oscuro', links: 'Más', account: 'Cuenta',
          signIn: 'Iniciar sesión / Registrarse', myGames: 'Mis juegos', deviceFilter: 'Filtro de dispositivo',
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
    + '@media (prefers-reduced-motion:reduce){.ghs-gear,.ghs-panel,.ghs-backdrop,.ghs-row{transition:none}}';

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
  function syncTriggerRows() {
    panel.querySelectorAll('[data-trigger]').forEach(function (row) {
      row.style.display = document.querySelector(row.dataset.trigger) ? '' : 'none';
    });
  }

  /* Pick a language: save preference, then either navigate to the real
     translated game page (only on game pages that have one) or translate
     the current page in place. Never goes to a language landing page. */
  function setLanguage(code) {
    var L = langByCode(code);
    if (!L) return;
    try { localStorage.setItem('gamehubstar-lang', code); } catch (e) {}
    var p = location.pathname.replace(/\.html$/, '');
    var m = p.match(/^(?:\/[a-z]{2})?\/game\/([^/]+)$/);
    if (m && pageLang().code !== code) {
      var id = m[1];
      if (!L.prefix) { location.href = '/game/' + id; return; }
      if (L.gameIds && L.gameIds.indexOf(id) !== -1) {
        location.href = L.prefix + '/game/' + id; return;
      }
      /* no translated page for this game: stay, translate UI shell */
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
      + '<button type="button" class="ghs-row" data-trigger=".device-filter-trigger">🎛 ' + t.deviceFilter + '</button>'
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

    /* Restore saved language: translate UI in place (SPA content that
       renders later is caught by the MutationObserver). */
    if (dict()) applyI18n();
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
