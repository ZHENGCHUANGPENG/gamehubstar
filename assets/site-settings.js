/* GameHubStar site settings: gear button + panel (language / theme / links).
   Shared by homepage SPA shell and every static page. UI is identical in
   every language; only the panel labels change.
   Adding a language later = add one row to LANGUAGES below (+ ship its
   pages and register game ids in that row's gameIds set). */
(function () {
  'use strict';
  if (window.__ghsSettings) return; window.__ghsSettings = true;

  /* ---- Language config (extend here) ---- */
  var LANGUAGES = [
    { code: 'en', label: 'English', prefix: '', home: '/' },
    { code: 'es', label: 'Español', prefix: '/es', home: '/es.html',
      /* Game ids that have a Spanish page. Synced from
         gamehubstar-d1/es_pages.json by generate_es_pages.py. */
      gameIds: ["1042","13251","17030","17376","19040","20339","22019","26323","6646","7295","12915","14610","16985","18592","26104","35960","36265","3918","5081","8665","12301","22804","26819","29193","29837","33507","33537","34564","36857","37588","17449","24330","32949","35223","37312"] }
  ];

  var STR = {
    en: { settings: 'Settings', language: 'Language', appearance: 'Appearance',
          light: 'Light', dark: 'Dark', links: 'More', account: 'Account',
          signIn: 'Sign in / Register', myGames: 'My Games',
          allGames: 'All Games', about: 'About', faq: 'FAQ',
          contact: 'Contact', privacy: 'Privacy', terms: 'Terms' },
    es: { settings: 'Configuración', language: 'Idioma', appearance: 'Apariencia',
          light: 'Claro', dark: 'Oscuro', links: 'Más', account: 'Cuenta',
          signIn: 'Iniciar sesión / Registrarse', myGames: 'Mis juegos',
          allGames: 'Todos los juegos', about: 'Nosotros', faq: 'Preguntas frecuentes',
          contact: 'Contacto', privacy: 'Privacidad', terms: 'Términos' }
  };

  var path = location.pathname.replace(/\.html$/, '');
  function currentLang() {
    for (var i = 0; i < LANGUAGES.length; i++) {
      var p = LANGUAGES[i].prefix;
      if (p && (path === p || path.indexOf(p + '/') === 0)) return LANGUAGES[i];
    }
    return LANGUAGES[0];
  }
  var cur = currentLang();
  var t = STR[cur.code] || STR.en;

  /* Target URL for switching to lang L from the current page. */
  function switchUrl(L) {
    var m = path.match(/^(?:\/[a-z]{2})?\/game\/([^/]+)$/);
    if (m) {
      var id = m[1];
      if (!L.prefix) return '/game/' + id;
      if (L.gameIds && L.gameIds.indexOf(id) !== -1) return L.prefix + '/game/' + id;
      return L.home; /* no translated page yet -> language landing, never 404 */
    }
    return L.home;
  }

  var css = ''
    /* Top bar stays clean: theme / account / My Games live in the settings
       panel now; only search + gear remain visible. DOM is kept so the
       panel can trigger the original buttons. */
    + '.theme-toggle,.community-account-trigger,.my-games-button{display:none!important}'
    + '.ghs-gear{position:fixed;top:16px;right:16px;z-index:999;width:44px;height:44px;'
    + 'border-radius:50%;border:2px solid #FF9F1C;background:#FFF8F0;color:#B25E00;cursor:pointer;'
    + 'display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.18);'
    + 'transition:transform .2s ease,background .2s ease;padding:0}'
    + '.ghs-gear:hover{transform:rotate(35deg) scale(1.06);background:#FFE9CC}'
    + '.ghs-gear:active{transform:scale(.94)}'
    + '.ghs-gear svg{width:24px;height:24px;fill:currentColor;pointer-events:none}'
    + 'html[data-theme="dark"] .ghs-gear{background:#232838;color:#FFB84D;border-color:#FF9F1C}'
    + '.ghs-backdrop{position:fixed;inset:0;z-index:1000;background:rgba(30,20,10,.35);'
    + 'opacity:0;pointer-events:none;transition:opacity .2s ease}'
    + '.ghs-backdrop.open{opacity:1;pointer-events:auto}'
    + '.ghs-panel{position:fixed;top:64px;right:10px;z-index:1001;width:min(320px,calc(100vw - 20px));'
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

  function build() {
    var style = el('style'); style.textContent = css; document.head.appendChild(style);

    var gear = el('button', 'ghs-gear',
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.14 12.94c.04-.3.06-.61.06-.94s-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>');
    gear.type = 'button';
    gear.setAttribute('aria-label', t.settings);
    gear.setAttribute('aria-haspopup', 'dialog');
    gear.setAttribute('aria-expanded', 'false');

    var backdrop = el('div', 'ghs-backdrop');
    var panel = el('div', 'ghs-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', t.settings);

    var html = '<h2>⚙ ' + t.settings + '</h2>'
      + '<h3>' + t.language + '</h3>';
    LANGUAGES.forEach(function (L) {
      var isCur = L.code === cur.code;
      html += '<a class="ghs-row' + (isCur ? ' current' : '') + '" href="' + switchUrl(L)
        + '" hreflang="' + L.code + '" lang="' + L.code + '">🌐 ' + L.label
        + (isCur ? '<span class="ghs-check">✓</span>' : '') + '</a>';
    });
    html += '<h3>' + t.appearance + '</h3>'
      + '<div class="ghs-seg" role="group" aria-label="' + t.appearance + '">'
      + '<button type="button" data-theme-set="light">☀ ' + t.light + '</button>'
      + '<button type="button" data-theme-set="dark">🌙 ' + t.dark + '</button></div>'
      + '<h3>' + t.account + '</h3>'
      + '<button type="button" class="ghs-row" data-trigger=".community-account-trigger">👤 ' + t.signIn + '</button>'
      + '<button type="button" class="ghs-row" data-trigger=".my-games-button">🎮 ' + t.myGames + '</button>'
      + '<h3>' + t.links + '</h3><div class="ghs-links">'
      + '<a href="/games.html">' + t.allGames + '</a>'
      + '<a href="/faq.html">' + t.faq + '</a>'
      + '<a href="/about.html">' + t.about + '</a>'
      + '<a href="/contact.html">' + t.contact + '</a>'
      + '<a href="/privacy.html">' + t.privacy + '</a>'
      + '<a href="/terms.html">' + t.terms + '</a>'
      + '</div>';
    panel.innerHTML = html;

    function syncTheme() {
      var dark = document.documentElement.dataset.theme === 'dark';
      panel.querySelectorAll('[data-theme-set]').forEach(function (b) {
        b.classList.toggle('on', (b.dataset.themeSet === 'dark') === dark);
      });
    }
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
    syncTheme();
    /* Keep in sync if the bundle's own theme toggle is used. */
    new MutationObserver(syncTheme).observe(document.documentElement,
      { attributes: true, attributeFilter: ['data-theme'] });

    function setOpen(open) {
      panel.classList.toggle('open', open);
      backdrop.classList.toggle('open', open);
      gear.setAttribute('aria-expanded', String(open));
      if (open) syncTheme();
    }
    gear.addEventListener('click', function () {
      setOpen(!panel.classList.contains('open'));
    });
    backdrop.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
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
    /* Hide panel entries whose original button never appears on this page,
       and mark pages that have the mobile search button so the gear can
       sit beside it instead of overlapping. */
    var checks = 0;
    var timer = setInterval(function () {
      if (document.querySelector('.mobile-search-trigger')) {
        document.body.classList.add('ghs-has-search');
      }
      panel.querySelectorAll('[data-trigger]').forEach(function (row) {
        row.style.display = document.querySelector(row.dataset.trigger) ? '' : 'none';
      });
      if (++checks > 20) clearInterval(timer);
    }, 500);
    /* Keep the gear out of the way while a bundle modal/drawer is open. */
    setInterval(function () {
      var modalOpen = Array.prototype.some.call(
        document.querySelectorAll('[role="dialog"],[class*="modal"],[class*="drawer"],[class*="overlay"]'),
        function (e) {
          return !e.classList.contains('ghs-panel') && e.checkVisibility();
        });
      gear.style.visibility = modalOpen ? 'hidden' : '';
    }, 400);

    document.body.appendChild(gear);
    document.body.appendChild(backdrop);
    document.body.appendChild(panel);
  }

  if (document.body) build();
  else document.addEventListener('DOMContentLoaded', build);
})();
