/* GameHubStar player-v2 full version (2026-12-19d, gray rollout 20 games;
   mode=all full rollout armed in player_v2_graylist.json, gate 2026-12-26).
   Device gates (Neon 2026-12-19): ONE device formula, identical in
   site-settings.js -- isMobileMode = matchMedia('(pointer: coarse)')
   .matches, innerWidth<768 only when matchMedia is unavailable, no UA.
   Desktop hard-gates ONLY orientation=portrait; mobile soft-hints ONLY
   touch_ready 0/1 (or -1 + strong keyboard keywords), Play never locked.
   orientation unknown/both/landscape always passes. Fullscreen lives in
   the toolbar below the stage (Reload/Report/Fullscreen), never floating.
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
  var closeBtn = section.querySelector('.ghs-pv2-close');
  var timeoutBar = section.querySelector('.ghs-pv2-timeout');
  var toolbar = section.querySelector('.ghs-pv2-toolbar');
  var reloadBtns = section.querySelectorAll('.ghs-pv2-reload');
  var reportBtns = section.querySelectorAll('.ghs-pv2-report');
  var fsBtns = section.querySelectorAll('.ghs-pv2-fs');
  var touchHint = section.querySelector('.ghs-pv2-touch-hint');
  var touchAlts = section.querySelector('.ghs-pv2-touch-alts');
  var phoneOnly = section.querySelector('.ghs-pv2-phoneonly');
  var desktopAlts = section.querySelector('.ghs-pv2-desktop-alts');
  if (!stage || !playBtn || !slot) return;

  /* Soft-hint copy (Neon 2026-12-19): point mobile users at a desktop
     keyboard, or a Bluetooth keyboard/gamepad paired with the phone.
     Set here so gray-rollout pages and future generated pages agree. */
  if (touchHint) {
    touchHint.textContent = 'Desktop keyboard recommended (or connect a ' +
      'Bluetooth keyboard/gamepad). Touch controls may not work well on ' +
      'this one \u2014 you can still try, or pick a touch-friendly game below.';
  }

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
    if (!shell || !shell.parentNode) {
      /* Desktop portrait: legacy gate never renders .player-shell, so
         park inside the detail column as soon as it exists instead of
         overlapping the hero at #root top (BUG-2, 2026-12-19). */
      if (!started && !isMobileMode() && cfg.orientation === 'portrait') {
        var host = document.querySelector('main.detail-main .detail-primary, main.detail-main');
        if (host) { host.insertBefore(section, host.firstChild); relocated = true; return true; }
      }
      return false;
    }
    if (!started) shell.parentNode.insertBefore(section, shell);
    relocated = true;
    return true;
  }
  if (!relocate()) {
    var mo = new MutationObserver(function () { if (relocate()) mo.disconnect(); });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () {
      mo.disconnect();
      /* Desktop portrait pages may never render .player-shell (legacy gate);
         park the section inside the detail layout instead of body level. */
      if (!relocated && !started) {
        var host = document.querySelector('#game-player, main.detail-main, main, #root');
        if (host && section.parentNode !== host) host.insertBefore(section, host.firstChild);
        relocated = true;
      }
    }, 8000);
  }

  /* SPA route watcher: leaving this game restores the legacy player. */
  var routeTimer = setInterval(function () {
    if (location.pathname === ownPath) {
      /* React re-render can wipe the relocated section (desktop portrait
         detail column); re-insert it instead of losing the player. */
      if (!started && !section.isConnected) { relocated = false; if (!relocate()) document.body.appendChild(section); }
      return;
    }
    clearInterval(routeTimer);
    exitPseudo(true);
    document.body.classList.remove('ghs-pv2-active');
    document.body.classList.remove('ghs-pv2-scroll-lock');
    document.body.classList.remove('ghs-pv2-fs');
    section.remove();
  }, 500);

  /* THE device formula (identical in site-settings.js; keep in sync):
     coarse pointer decides; innerWidth<768 is only the fallback when
     matchMedia is unavailable. No UA, no touch-point heuristics. */
  function isMobileMode() {
    try {
      var mq = window.matchMedia('(pointer: coarse)');
      if (mq && typeof mq.matches === 'boolean') return mq.matches;
    } catch (e) { /* fall through to width fallback */ }
    return window.innerWidth < 768;
  }
  window.__ghsIsMobileMode = isMobileMode;

  /* PlayerGate, absorbed into player-v2 (Neon 2026-12-19):
     - Desktop: hard gate ONLY for orientation=portrait -- Play hidden,
       "open on your phone" prompt + 4 same-category desktop cards.
       landscape/both/unknown always pass.
     - Mobile: soft hint ONLY for touch_ready 0/1, or -1 (unverified)
       with strong keyboard-only keywords in controls -- hint + 4
       touch_ready=2 alternatives, Play stays fully usable.
     The gear device filter never touches this gate. */
  function applyGates() {
    var mobile = isMobileMode();
    var gated = !mobile && cfg.orientation === 'portrait' && !started;
    if (!started) { playBtn.hidden = gated; playBtn.disabled = gated; }
    section.classList.toggle('ghs-pv2-gated', gated);
    if (phoneOnly) phoneOnly.hidden = !gated;
    if (desktopAlts) desktopAlts.hidden = !gated;
    var hint = mobile && (cfg.touchReady === 0 || cfg.touchReady === 1 ||
      (cfg.touchReady === -1 && cfg.strongKeyboard === true));
    if (touchHint) touchHint.hidden = !hint;
    if (touchAlts) touchAlts.hidden = !hint;
  }
  applyGates();
  try {
    var coarseMq = window.matchMedia('(pointer: coarse)');
    if (coarseMq.addEventListener) coarseMq.addEventListener('change', applyGates);
  } catch (e) { /* width fallback re-evaluates on resize below */ }
  window.addEventListener('resize', applyGates);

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
    if (desktopAlts) desktopAlts.hidden = true;
    if (skeleton) skeleton.hidden = false;
    if (toolbar) toolbar.hidden = false;
    armTimeoutBar();
  }

  playBtn.addEventListener('click', function () {
    if (started) return;
    /* Defense in depth: re-check the desktop portrait hard gate at click
       time so it can never be clicked through. */
    if (!isMobileMode() && cfg.orientation === 'portrait') { applyGates(); return; }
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
    reportBtns.forEach(function (b) { b.disabled = true; b.textContent = 'Thanks, reported'; });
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

  reloadBtns.forEach(function (reloadBtn) { reloadBtn.addEventListener('click', function () {
    var now = Date.now();
    reloadTimes = reloadTimes.filter(function (t) { return now - t < 60000; });
    reloadTimes.push(now);
    reloaded = true;
    if (timeoutBar) timeoutBar.hidden = true;
    if (iframe) iframe.remove();
    startGame();
    if (reloadTimes.length >= 2) reportBroken('double_reload_60s');
  }); });

  reportBtns.forEach(function (reportBtn) { reportBtn.addEventListener('click', function () {
    reportBroken('report_button');
  }); });

  /* Fullscreen (Neon 2026-12-19): the button lives in the toolbar
     below the stage next to Reload/Report -- never floating over the
     game. requestFullscreen first; iOS (no element fullscreen on
     iPhone Safari) gets pseudo-fullscreen: fixed inset 0, 100dvh,
     z-index 9999, body scroll locked. The iOS UA check exists ONLY
     to pick pseudo-fullscreen; it never feeds device gating.
     Exit X is 36px, opacity .55, pinned inside the safe area.
     orientation.lock is best-effort (silent try/catch). Pseudo mode
     pushes a history state so the back button exits fullscreen first
     instead of leaving the page. */
  var isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var pseudoPushed = false;

  function lockOrientation() {
    try {
      if (screen.orientation && screen.orientation.lock) {
        var p = screen.orientation.lock(
          cfg.orientation === 'portrait' ? 'portrait' : 'landscape');
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) { /* unsupported: stay silent */ }
  }
  function unlockOrientation() {
    try {
      if (screen.orientation && screen.orientation.unlock)
        screen.orientation.unlock();
    } catch (e) { /* silent */ }
  }

  function enterPseudo() {
    if (stage.classList.contains('ghs-pv2-pseudo')) return;
    stage.classList.add('ghs-pv2-pseudo');
    document.body.classList.add('ghs-pv2-scroll-lock');
    document.body.classList.add('ghs-pv2-fs'); /* hides the site topbar */
    if (closeBtn) closeBtn.hidden = false;
    try {
      history.pushState({ ghsPv2Fs: 1 }, '');
      pseudoPushed = true;
    } catch (e) { pseudoPushed = false; }
    lockOrientation();
  }
  function exitPseudo(fromPopstate) {
    if (!stage.classList.contains('ghs-pv2-pseudo')) return;
    stage.classList.remove('ghs-pv2-pseudo');
    document.body.classList.remove('ghs-pv2-scroll-lock');
    document.body.classList.remove('ghs-pv2-fs');
    if (closeBtn) closeBtn.hidden = true;
    unlockOrientation();
    if (pseudoPushed && !fromPopstate) {
      /* Consume the state we pushed so back-stack stays clean; the
         resulting popstate finds pseudo already off and no-ops. */
      pseudoPushed = false;
      try { history.back(); } catch (e) { /* ignore */ }
    } else {
      pseudoPushed = false;
    }
  }
  window.addEventListener('popstate', function () {
    if (stage.classList.contains('ghs-pv2-pseudo')) exitPseudo(true);
  });

  function enterFullscreen() {
    if (!isIOS && stage.requestFullscreen) {
      document.body.classList.add('ghs-pv2-fs');
      var p;
      try { p = stage.requestFullscreen(); } catch (e) { p = null; }
      if (p && p.then) {
        p.then(function () {
          if (closeBtn) closeBtn.hidden = false;
          lockOrientation();
        }).catch(function () { enterPseudo(); });
      } else {
        if (closeBtn) closeBtn.hidden = false;
        lockOrientation();
      }
    } else {
      enterPseudo();
    }
  }
  fsBtns.forEach(function (b) { b.addEventListener('click', enterFullscreen); });

  if (closeBtn) closeBtn.addEventListener('click', function () {
    if (stage.classList.contains('ghs-pv2-pseudo')) exitPseudo(false);
    else if (document.fullscreenElement) document.exitFullscreen();
  });

  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && !stage.classList.contains('ghs-pv2-pseudo')) {
      if (closeBtn) closeBtn.hidden = true;
      document.body.classList.remove('ghs-pv2-fs');
      unlockOrientation();
    }
  });
})();
