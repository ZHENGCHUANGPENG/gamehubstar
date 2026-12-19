/* GameHubStar player-v2 (2026-12-19 gray rollout, 20 games).
   Click-to-Play: the iframe is created synchronously inside the Play
   click handler (no await / setTimeout before insertion), so the user
   gesture is preserved for autoplay/fullscreen permissions.
   GA4 events: play_clicked (once per session, in-memory lock),
   game_loaded_15s, broken_reported.
   Broken reports POST to the existing worker endpoint
   POST https://api.gamehubstar.com/api/feedback (type "loading"). */
(function () {
  'use strict';

  var section = document.querySelector('[data-ghs-pv2]');
  var configEl = document.getElementById('ghs-pv2-config');
  if (!section || !configEl) return;

  var cfg;
  try { cfg = JSON.parse(configEl.textContent); } catch (e) { return; }

  /* Only run on this game's own page. If the SPA navigates elsewhere the
     route watcher below tears player-v2 down and restores the SPA shell. */
  var ownPath = '/game/' + cfg.gameId;
  if (location.pathname !== ownPath) { section.remove(); return; }

  var stage = section.querySelector('.ghs-pv2-stage');
  var cover = section.querySelector('.ghs-pv2-cover');
  var playBtn = section.querySelector('.ghs-pv2-play');
  var skeleton = section.querySelector('.ghs-pv2-skeleton');
  var slot = section.querySelector('.ghs-pv2-frame-slot');
  var expandBtn = section.querySelector('.ghs-pv2-expand');
  var closeBtn = section.querySelector('.ghs-pv2-close');
  var timeoutBar = section.querySelector('.ghs-pv2-timeout');
  var reloadBtn = section.querySelector('.ghs-pv2-reload');
  var reportBtn = section.querySelector('.ghs-pv2-report');
  var phoneOnly = section.querySelector('.ghs-pv2-phoneonly');
  if (!stage || !playBtn || !slot) return;

  document.body.classList.add('ghs-pv2-active');

  var started = false;
  var iframe = null;
  var playClickedSent = false; /* in-memory lock: once per session */
  var loadStartAt = 0;
  var loadedAt = 0;
  var loadMs = null;
  var reloaded = false;
  var reported = false;
  var reloadTimes = [];
  var timeoutTimer = null;
  var loaded15Timer = null;
  var nonce = Math.random().toString(36).slice(2) + Date.now().toString(36);

  function ga(name, params) {
    var p = {
      game_id: cfg.gameId,
      game_source: cfg.source,
      touch_ready: cfg.touchReady,
      orientation: cfg.orientation
    };
    if (params) for (var k in params) p[k] = params[k];
    try {
      if (typeof window.gtag === 'function') window.gtag('event', name, p);
      else { window.dataLayer = window.dataLayer || []; window.dataLayer.push(['event', name, p]); }
    } catch (e) { /* analytics must never break play */ }
  }

  /* Move player-v2 in front of the legacy SPA player shell once React
     renders it (the shell is hidden by CSS). Never move after Play was
     pressed: reparenting an iframe reloads the game. */
  var relocated = false;
  function relocate() {
    if (relocated) return true;
    var shell = document.querySelector('.player-shell');
    if (!shell || !shell.parentNode) return false;
    if (!started) shell.parentNode.insertBefore(section, shell);
    relocated = true;
    return true;
  }
  if (!relocate()) {
    var mo = new MutationObserver(function () { if (relocate()) mo.disconnect(); });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 30000);
  }

  /* SPA route watcher: leaving this game restores the legacy player. */
  var routeTimer = setInterval(function () {
    if (location.pathname === ownPath) return;
    clearInterval(routeTimer);
    document.body.classList.remove('ghs-pv2-active');
    document.body.classList.remove('ghs-pv2-scroll-lock');
    section.remove();
  }, 500);

  /* Portrait games stay phone-only on desktop (standing site rule). */
  var desktopPointer = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
  function applyPortraitGate() {
    var gated = cfg.orientation === 'portrait' && desktopPointer.matches && !started;
    playBtn.hidden = gated;
    if (phoneOnly) phoneOnly.hidden = !gated;
  }
  applyPortraitGate();
  if (desktopPointer.addEventListener) desktopPointer.addEventListener('change', applyPortraitGate);

  function buildIframe() {
    var f = document.createElement('iframe');
    f.src = atob(cfg.srcB64);
    f.title = cfg.title + ' - Play Free Online';
    f.loading = 'eager';
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-pointer-lock allow-modals allow-orientation-lock allow-presentation');
    f.setAttribute('allow', 'autoplay; fullscreen; accelerometer; gyroscope; gamepad; clipboard-write; web-share');
    f.setAttribute('allowfullscreen', '');
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.addEventListener('load', onIframeLoad);
    return f;
  }

  function armTimeoutBar() {
    clearTimeout(timeoutTimer);
    timeoutTimer = setTimeout(function () {
      if (!loadedAt && timeoutBar) timeoutBar.hidden = false;
    }, 15000);
  }

  function onIframeLoad() {
    loadedAt = Date.now();
    loadMs = loadedAt - loadStartAt;
    if (skeleton) skeleton.hidden = true;
    if (timeoutBar) timeoutBar.hidden = true;
    clearTimeout(timeoutTimer);
    clearTimeout(loaded15Timer);
    loaded15Timer = setTimeout(function () {
      if (reloaded || reported) return;
      if (document.visibilityState !== 'visible') return;
      ga('game_loaded_15s', {
        load_ms: loadMs,
        iframe_focused: document.activeElement === iframe
      });
    }, 15000);
  }

  function startGame() {
    /* Synchronous insertion inside the click handler: no await, no
       setTimeout before the iframe hits the DOM. */
    iframe = buildIframe();
    slot.appendChild(iframe);
    loadStartAt = Date.now();
    loadedAt = 0;
    if (cover) cover.hidden = true;
    playBtn.hidden = true;
    if (phoneOnly) phoneOnly.hidden = true;
    if (skeleton) skeleton.hidden = false;
    if (expandBtn) expandBtn.hidden = false;
    armTimeoutBar();
  }

  playBtn.addEventListener('click', function () {
    if (started) return;
    started = true;
    if (!playClickedSent) {
      playClickedSent = true;
      ga('play_clicked');
    }
    startGame();
  });

  function reportBroken(reason) {
    if (reported) return;
    reported = true;
    ga('broken_reported', { reason: reason, reload_count: reloadTimes.length, load_ms: loadMs });
    if (reportBtn) { reportBtn.disabled = true; reportBtn.textContent = 'Thanks, reported'; }
    var payload = {
      game_id: cfg.gameId,
      type: 'loading',
      description: JSON.stringify({
        source: 'player-v2',
        reason: reason,
        reload_count: reloadTimes.length,
        load_ms: loadMs,
        orientation: cfg.orientation,
        touch_ready: cfg.touchReady,
        ua: navigator.userAgent.slice(0, 200),
        /* anti-spam fields: honeypot stays empty, elapsed time since the
           Play click and a per-session nonce let the worker rate-limit */
        hp: '',
        elapsed_ms: loadStartAt ? Date.now() - loadStartAt : 0,
        nonce: nonce,
        ts: Date.now()
      }).slice(0, 1000),
      page_url: location.href
    };
    try {
      fetch('https://api.gamehubstar.com/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      }).catch(function () { /* report is best-effort */ });
    } catch (e) { /* ignore */ }
  }

  if (reloadBtn) reloadBtn.addEventListener('click', function () {
    var now = Date.now();
    reloadTimes = reloadTimes.filter(function (t) { return now - t < 60000; });
    reloadTimes.push(now);
    reloaded = true;
    if (timeoutBar) timeoutBar.hidden = true;
    if (iframe) iframe.remove();
    startGame();
    if (reloadTimes.length >= 2) reportBroken('double_reload_60s');
  });

  if (reportBtn) reportBtn.addEventListener('click', function () {
    reportBroken('report_button');
  });

  /* Fullscreen: native where available, iOS pseudo-fullscreen otherwise. */
  var isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function enterPseudo() {
    stage.classList.add('ghs-pv2-pseudo');
    document.body.classList.add('ghs-pv2-scroll-lock');
    if (closeBtn) closeBtn.hidden = false;
    if (expandBtn) expandBtn.hidden = true;
  }
  function exitPseudo() {
    stage.classList.remove('ghs-pv2-pseudo');
    document.body.classList.remove('ghs-pv2-scroll-lock');
    if (closeBtn) closeBtn.hidden = true;
    if (expandBtn && started) expandBtn.hidden = false;
  }

  if (expandBtn) expandBtn.addEventListener('click', function () {
    if (!isIOS && stage.requestFullscreen) {
      var p = stage.requestFullscreen();
      if (p && p.catch) p.catch(enterPseudo);
      if (closeBtn) closeBtn.hidden = false;
    } else {
      enterPseudo();
    }
  });

  if (closeBtn) closeBtn.addEventListener('click', function () {
    if (stage.classList.contains('ghs-pv2-pseudo')) exitPseudo();
    else if (document.fullscreenElement) document.exitFullscreen();
  });

  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && !stage.classList.contains('ghs-pv2-pseudo')) {
      if (closeBtn) closeBtn.hidden = true;
    }
  });
})();
