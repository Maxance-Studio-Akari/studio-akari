/* Studio Akari — interactions communes à toutes les pages :
   menu mobile, barre de progression, apparitions au défilement,
   scènes lumineuses d'attente des images, projecteur, vidéos et visionneuse photo. */
(function () {
  'use strict';

  window.__akari = true;
  var root = document.documentElement;
  var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- En-tête : menu mobile ---------- */

  function initMenu() {
    var toggle = document.querySelector('.menu-toggle');
    var menu = document.getElementById('menu-mobile');
    if (!toggle || !menu) return;

    function setOpen(open) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Fermer' : 'Menu';
      toggle.closest('.site-header').classList.toggle('is-open', open);
    }
    toggle.addEventListener('click', function () { setOpen(menu.hidden); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setOpen(false); toggle.focus(); }
    });
    var wide = window.matchMedia('(min-width: 900px)');
    var onWide = function () { if (wide.matches) setOpen(false); };
    if (wide.addEventListener) wide.addEventListener('change', onWide);
  }

  /* ---------- En-tête : progression de lecture ---------- */

  function initProgress() {
    var bar = document.querySelector('.scroll-progress');
    if (!bar) return;
    var raf = 0;
    function update() {
      raf = 0;
      var max = root.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(update); }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------- Apparitions au défilement ---------- */

  var EASE = 'cubic-bezier(.16,1,.3,1)';
  var REVEAL = {
    up: { kf: [{ opacity: 0, transform: 'translateY(44px)', filter: 'blur(10px)' }, { opacity: 1, transform: 'translateY(0px)', filter: 'blur(0px)' }], d: 1100 },
    blur: { kf: [{ opacity: 0, transform: 'translateY(18px) scale(1.02)', filter: 'blur(16px)' }, { opacity: 1, transform: 'translateY(0px) scale(1)', filter: 'blur(0px)' }], d: 1300 },
    rise: { kf: [{ opacity: 0, transform: 'translateY(105%)', filter: 'blur(8px)' }, { opacity: 1, transform: 'translateY(0%)', filter: 'blur(0px)' }], d: 1200 },
    fade: { kf: [{ opacity: 0 }, { opacity: 1 }], d: 900 },
    line: { kf: [{ opacity: 1, transform: 'scaleX(0)', transformOrigin: 'left center' }, { opacity: 1, transform: 'scaleX(1)', transformOrigin: 'left center' }], d: 1000 },
    clip: { kf: [{ opacity: 1, clipPath: 'inset(100% 0% 0% 0%)', filter: 'blur(12px)' }, { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', filter: 'blur(0px)' }], d: 1400, ease: 'cubic-bezier(.77,0,.18,1)' }
  };

  var reveal = { observe: function () {} };

  function initReveal() {
    var supported = 'IntersectionObserver' in window && !!Element.prototype.animate;
    if (!root.classList.contains('motion') || !supported) {
      root.classList.remove('motion');
      return;
    }

    function done(el) { el.classList.add('is-revealed'); }

    function play(el) {
      var R = REVEAL[el.getAttribute('data-reveal')] || REVEAL.up;
      var anim = el.animate(R.kf, {
        duration: R.d,
        delay: +(el.getAttribute('data-delay') || 0),
        easing: R.ease || EASE,
        fill: 'both'
      });
      anim.onfinish = function () { done(el); anim.cancel(); };
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { io.unobserve(en.target); play(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    // Dans une zone [data-intro] (haut de l'accueil), tout s'anime dès le chargement :
    // les éléments posés en bas de l'écran (« Défiler », carte) n'attendent pas un défilement.
    document.querySelectorAll('[data-reveal]').forEach(function (el) {
      if (el.closest('[data-intro]')) play(el);
      else io.observe(el);
    });

    reveal.observe = function (el) {
      el.classList.remove('is-revealed');
      io.observe(el);
    };
  }

  /* ---------- Scènes lumineuses (affichées tant que la photo n'est pas chargée) ---------- */

  var NONE = 'rgba(0,0,0,0)';
  function GOLD(a) { return 'rgba(214,184,107,' + a + ')'; }
  function CREAM(a) { return 'rgba(246,231,189,' + a + ')'; }

  function A(style, kids) {
    var d = document.createElement('div');
    d.style.position = 'absolute';
    Object.keys(style).forEach(function (k) {
      var v = style[k];
      if (typeof v === 'number') v = v + 'px';
      if (k.indexOf('--') === 0) d.style.setProperty(k, v);
      else d.style[k] = v;
    });
    [].concat(kids || []).forEach(function add(c) {
      if (Array.isArray(c)) c.forEach(add);
      else if (c) d.appendChild(c);
    });
    return d;
  }
  function frame(bg, kids, extra) {
    return A(Object.assign({ inset: 0, overflow: 'hidden', background: bg }, extra || {}), kids);
  }
  function rng(seed) {
    var s = seed;
    return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }
  function dust(n, seed, x, y, w, h) {
    var r = rng(seed), out = [];
    for (var i = 0; i < n; i++) {
      var sz = 1.5 + r() * 2.5;
      out.push(A({
        left: (x + r() * w) + '%', top: (y + r() * h) + '%', width: sz, height: sz, borderRadius: '50%',
        background: CREAM(0.5 + r() * 0.4), boxShadow: '0 0 ' + (6 + sz * 2) + 'px ' + CREAM(0.7),
        '--dx': (r() * 30 - 15) + 'px', '--dy': (-12 - r() * 36) + 'px',
        animation: 'akariFloat ' + (6 + r() * 8) + 's ease-in-out ' + (-r() * 8) + 's infinite alternate'
      }));
    }
    return out;
  }
  function corners(inset, size, color) {
    return ['tl', 'tr', 'bl', 'br'].map(function (c) {
      var st = { width: size, height: size };
      st[c[0] === 't' ? 'top' : 'bottom'] = inset;
      st[c[1] === 'l' ? 'left' : 'right'] = inset;
      st[c[0] === 't' ? 'borderTop' : 'borderBottom'] = '1.5px solid ' + color;
      st[c[1] === 'l' ? 'borderLeft' : 'borderRight'] = '1.5px solid ' + color;
      return A(st);
    });
  }
  function panes(bg) {
    return [0, 1, 2, 3].map(function () {
      var p = document.createElement('div');
      p.style.background = bg;
      return p;
    });
  }

  var SCENES = {
    beam: function () {
      return frame('radial-gradient(120% 100% at 72% 0%, #3b3123 0%, #1d1a16 48%, #121212 100%)', [
        A({ inset: 0, animation: 'akariSlide 14s ease-in-out infinite alternate' }, [0, 1, 2, 3].map(function (i) {
          return A({ top: '-30%', left: (34 + i * 14) + '%', width: (8 + (i % 2) * 9) + '%', height: '170%', transform: 'rotate(' + (22 + i * 4) + 'deg)', transformOrigin: 'top center', background: 'linear-gradient(180deg, ' + CREAM(0.5 - i * 0.07) + ' 0%, ' + GOLD(0.14) + ' 55%, ' + NONE + ' 85%)', filter: 'blur(' + (20 + i * 8) + 'px)', animation: 'akariPulse ' + (5 + i * 1.7) + 's ease-in-out ' + (-i) + 's infinite alternate' });
        })),
        A({ top: '-22%', right: '2%', width: '44%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(circle, ' + CREAM(0.75) + ' 0%, ' + GOLD(0.25) + ' 30%, ' + NONE + ' 65%)', filter: 'blur(18px)', animation: 'akariBreath 7s ease-in-out infinite alternate' }),
        A({ left: 0, right: 0, top: '76%', height: 1, background: 'linear-gradient(90deg, ' + NONE + ', ' + CREAM(0.55) + ' 60%, ' + NONE + ')' }),
        dust(26, 7, 25, 5, 70, 70)
      ]);
    },
    softbox: function () {
      return frame('radial-gradient(90% 70% at 55% 100%, #2b251c 0%, #171513 55%, #111111 100%)', [
        A({ left: '50%', top: '12%', width: '40%', height: '46%', transform: 'translateX(-50%) perspective(700px) rotateY(-16deg)', borderRadius: 4, background: 'linear-gradient(180deg, #FFF9EA 0%, #F4E3B8 55%, #D6B86B 100%)', boxShadow: '0 0 80px 24px ' + CREAM(0.32) + ', 0 0 260px 90px ' + GOLD(0.16), animation: 'akariGlow 6s ease-in-out infinite alternate' }, A({ inset: '7%', border: '1px solid ' + GOLD(0.35) })),
        A({ left: 'calc(50% - 1px)', top: '58%', width: 3, height: '34%', background: 'linear-gradient(180deg, #3a342b, #1b1916)' }),
        A({ left: '18%', right: '18%', bottom: '2%', height: '16%', borderRadius: '50%', background: 'radial-gradient(50% 50% at 50% 50%, ' + GOLD(0.32) + ', ' + NONE + ')', filter: 'blur(16px)' }),
        dust(14, 3, 20, 8, 60, 70)
      ]);
    },
    rim: function () {
      return frame('radial-gradient(70% 60% at 50% 60%, #241f19 0%, #131211 72%)', [
        [12, 80].map(function (l, i) {
          return A({ left: l + '%', top: '8%', width: '8%', height: '70%', borderRadius: 3, background: 'linear-gradient(180deg, #FFF9EA, #EBD49A)', boxShadow: '0 0 50px 12px ' + CREAM(0.3) + ', 0 0 180px 60px ' + GOLD(0.13), animation: 'akariGlow ' + (5 + i) + 's ease-in-out infinite alternate' });
        }),
        A({ left: '20%', right: '20%', top: '30%', bottom: '10%', borderRadius: '50%', background: 'radial-gradient(50% 50% at 50% 50%, ' + GOLD(0.12) + ', ' + NONE + ')', filter: 'blur(30px)' }),
        dust(10, 9, 25, 15, 50, 60)
      ]);
    },
    flare: function (o) {
      return frame('linear-gradient(180deg, #111111 0%, #1c1914 52%, #111111 100%)', [
        A({ left: '-10%', right: '-10%', top: '50%', height: 80, marginTop: -40, background: 'linear-gradient(90deg, ' + NONE + ', ' + GOLD(0.38) + ' 50%, ' + NONE + ')', filter: 'blur(24px)', animation: 'akariSlide 10s ease-in-out infinite alternate' }),
        A({ left: '-10%', right: '-10%', top: '50%', height: 2, marginTop: -1, background: 'linear-gradient(90deg, ' + NONE + ', ' + CREAM(0.95) + ' 50%, ' + NONE + ')', animation: 'akariSlide 10s ease-in-out infinite alternate' }),
        A({ left: '50%', top: '50%', width: 200, height: 200, margin: '-100px 0 0 -100px', borderRadius: '50%', background: 'radial-gradient(circle, #FFF6DD 0%, ' + CREAM(0.5) + ' 16%, ' + GOLD(0.12) + ' 45%, ' + NONE + ' 70%)', animation: 'akariBreath 4s ease-in-out infinite alternate' }),
        o.hud ? corners('7%', 22, 'rgba(255,255,255,0.55)') : null,
        o.letterbox ? A({ left: 0, right: 0, top: 0, height: '11%', background: '#0B0B0B' }) : null,
        o.letterbox ? A({ left: 0, right: 0, bottom: 0, height: '11%', background: '#0B0B0B' }) : null
      ]);
    },
    bokeh: function (o) {
      var r = rng(o.seed || 11), kids = [];
      for (var i = 0; i < (o.n || 14); i++) {
        var s = 30 + r() * 150, a = 0.1 + r() * 0.32, c = r() > 0.5 ? CREAM : GOLD;
        kids.push(A({ left: (r() * 110 - 10) + '%', top: (r() * 110 - 10) + '%', width: s, height: s, borderRadius: '50%', background: 'radial-gradient(circle, ' + c(a) + ' 0%, ' + c(a * 0.7) + ' 58%, ' + c(Math.min(1, a * 1.3)) + ' 66%, ' + NONE + ' 70%)', filter: 'blur(' + (1 + r() * 5) + 'px)', '--dx': (r() * 40 - 20) + 'px', '--dy': (r() * 40 - 20) + 'px', animation: 'akariFloat ' + (8 + r() * 10) + 's ease-in-out ' + (-r() * 10) + 's infinite alternate' }));
      }
      if (o.af) kids.push(A({ left: '50%', top: '50%', width: '24%', aspectRatio: '1', transform: 'translate(-50%,-50%)' }, corners(0, 16, '#D6B86B')));
      return frame('radial-gradient(100% 80% at 40% 40%, #2a2318 0%, #161412 60%, #101010 100%)', kids);
    },
    window: function (o) {
      var grid = { display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr' };
      return frame('linear-gradient(180deg, #211d18 0%, #1a1814 60%, #121110 60.3%, #0f0e0d 100%)', [
        A(Object.assign({ left: '12%', top: '10%', width: '32%', height: '42%', gap: 6, background: '#211d18', boxShadow: '0 0 90px 30px ' + CREAM(0.28) + ', 0 0 240px 100px ' + GOLD(0.13) }, grid), panes('linear-gradient(160deg, #FFF8E8, #F2DFAE)')),
        A(Object.assign({ left: '44%', top: '66%', width: '44%', height: '26%', transform: 'skewX(-40deg)', gap: 10, filter: 'blur(4px)', animation: 'akariGlow 9s ease-in-out infinite alternate' }, grid), panes('linear-gradient(160deg, ' + CREAM(0.6) + ', ' + GOLD(0.22) + ')')),
        dust(18, o.flip ? 13 : 5, 20, 15, 60, 70)
      ], o.flip ? { transform: 'scaleX(-1)' } : null);
    },
    aerial: function () {
      return frame('radial-gradient(80% 80% at 50% 50%, #221f1a 0%, #141312 72%)', [
        A({ inset: 0, backgroundImage: 'linear-gradient(' + GOLD(0.07) + ' 1px, transparent 1px), linear-gradient(90deg, ' + GOLD(0.07) + ' 1px, transparent 1px)', backgroundSize: '44px 44px' }),
        A({ inset: '-25%', animation: 'akariSpin 120s linear infinite' }, [0, 1, 2, 3, 4, 5, 6].map(function (i) {
          return A({ left: '50%', top: '50%', width: (14 + i * 12) + '%', aspectRatio: '1.25', transform: 'translate(-50%,-50%) rotate(' + (i * 9) + 'deg)', borderRadius: '47% 53% 50% 50% / 52% 46% 54% 48%', border: '1px solid ' + GOLD(0.5 - i * 0.055) });
        })),
        A({ left: '50%', top: '50%', width: 12, height: 12, margin: -6, borderRadius: '50%', background: '#D6B86B', boxShadow: '0 0 0 6px ' + GOLD(0.18) + ', 0 0 30px ' + GOLD(0.6), animation: 'akariBreath 2.4s ease-in-out infinite alternate' }),
        corners('6%', 20, 'rgba(255,255,255,0.5)')
      ]);
    },
    spot: function () {
      return frame('radial-gradient(70% 60% at 50% 28%, #262119 0%, #121212 72%)', [
        A({ left: '20%', right: '20%', top: '70%', height: '16%', borderRadius: '50%', background: 'radial-gradient(50% 50% at 50% 50%, ' + GOLD(0.42) + ', ' + NONE + ')', filter: 'blur(8px)' }),
        A({ left: '38%', width: '24%', top: '62%', height: '16%', background: 'linear-gradient(90deg, #241f18, #4a3f2e 45%, #241f18)' }),
        A({ left: '50%', top: '62%', width: '14%', aspectRatio: '1', transform: 'translate(-50%, -96%)' }, A({ inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 36% 30%, #FFF6DD 0%, #E9CF8C 18%, #C79B47 45%, #5b4520 80%, #2a2014 100%)', boxShadow: '0 0 60px ' + GOLD(0.3), '--dx': '0px', '--dy': '-12px', animation: 'akariFloat 5s ease-in-out infinite alternate' }))
      ]);
    }
  };

  function buildScene(el) {
    if (!el || el.firstChild) return;
    var make = SCENES[el.getAttribute('data-scene')];
    if (!make) return;
    el.appendChild(make({
      hud: el.hasAttribute('data-hud'),
      letterbox: el.hasAttribute('data-letterbox'),
      af: el.hasAttribute('data-af'),
      flip: el.hasAttribute('data-flip'),
      seed: +el.getAttribute('data-seed') || 0,
      n: +el.getAttribute('data-n') || 0
    }));
  }

  function initMedia() {
    document.querySelectorAll('.media').forEach(function (fig) {
      var img = fig.querySelector('img');
      var scene = fig.querySelector('[data-scene]');
      if (!img) { buildScene(scene); return; }

      function loaded() {
        img.classList.add('is-loaded');
        // La photo couvre la scène : on la retire une fois le fondu terminé.
        if (scene) setTimeout(function () { scene.remove(); }, 700);
      }
      function failed() {
        // Photo indisponible : la scène lumineuse reste affichée à sa place.
        img.hidden = true;
        buildScene(scene);
      }

      if (img.complete) {
        if (img.naturalWidth) loaded(); else failed();
        return;
      }
      buildScene(scene);
      img.addEventListener('load', loaded, { once: true });
      img.addEventListener('error', failed, { once: true });
    });
  }

  /* ---------- Projecteur qui suit la souris ---------- */

  function initSpotlight() {
    if (!window.matchMedia || !matchMedia('(pointer: fine)').matches) return;
    document.querySelectorAll('[data-spotlight]').forEach(function (sec) {
      var spot = sec.querySelector('.spotlight');
      if (!spot) return;
      sec.addEventListener('mousemove', function (e) {
        var r = sec.getBoundingClientRect();
        spot.style.left = (e.clientX - r.left) + 'px';
        spot.style.top = (e.clientY - r.top) + 'px';
      });
    });
  }

  /* ---------- Vidéos : vignette légère, lecture au clic, une seule à la fois ---------- */

  function initReels() {
    var videos = document.querySelectorAll('.reel__video');
    videos.forEach(function (video) {
      var reel = video.closest('.reel');
      var btn = reel.querySelector('.reel__play');
      if (!btn) return;
      // La vignette et le bouton doré remplacent les commandes du navigateur jusqu'à la lecture ;
      // le fichier vidéo n'est téléchargé qu'au clic (preload="none").
      video.controls = false;
      btn.addEventListener('click', function () {
        reel.classList.add('is-playing');
        video.controls = true;
        var p = video.play();
        if (p && p.catch) p.catch(function () { reel.classList.remove('is-playing'); });
      });
      video.addEventListener('play', function () {
        reel.classList.add('is-playing');
        video.controls = true;
        videos.forEach(function (other) { if (other !== video) other.pause(); });
      });
      // En fin de lecture, on revient à la vignette
      video.addEventListener('ended', function () {
        reel.classList.remove('is-playing');
        video.controls = false;
        video.currentTime = 0;
      });
    });
  }

  /* ---------- Accueil : carrousel des visites filmées ---------- */
  // La vidéo choisie passe au centre ; un extrait muet tourne en boucle sur la vignette
  // (pas d'extrait si l'appareil demande moins d'animations ou d'économiser les données).
  // La vidéo complète, avec le son, ne se charge qu'au toucher du bouton de lecture.

  /* ---------- Vidéo d'ambiance du premier écran (accueil) ----------
     Film sans son, en boucle, chargé seulement si le visiteur n'a demandé ni moins
     d'animations ni l'économie de données ; sinon l'image fixe reste affichée.
     Version recadrée en hauteur pour téléphone, mise en pause hors de l'écran,
     bouton pause / lecture pour le visiteur. */
  function initHeroVideo() {
    var film = document.querySelector('[data-hero-video]');
    var toggle = document.querySelector('[data-hero-toggle]');
    if (!film || !film.play) return;
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    if (reduced || saveData) return;
    var wrap = film.parentNode;
    var portrait = window.matchMedia && matchMedia('(orientation: portrait) and (max-width: 1023.98px)').matches;
    var userPaused = false, visible = true;

    film.muted = true;
    film.src = (portrait && film.getAttribute('data-src-portrait')) || film.getAttribute('data-src');
    film.addEventListener('playing', function () {
      wrap.classList.add('is-playing');
      if (toggle) toggle.hidden = false;
    });
    function play() { var pr = film.play(); if (pr && pr.catch) pr.catch(function () {}); }
    function setPaused(paused) {
      userPaused = paused;
      if (toggle) {
        toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
        toggle.setAttribute('aria-label', paused ? "Relancer la vidéo d'ambiance" : "Mettre en pause la vidéo d'ambiance");
      }
      if (paused) film.pause(); else if (visible) play();
    }
    if (toggle) {
      toggle.setAttribute('aria-pressed', 'false');
      toggle.addEventListener('click', function () { setPaused(!userPaused); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (!visible) film.pause(); else if (!userPaused) play();
      }, { threshold: 0.05 }).observe(wrap);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) film.pause(); else if (visible && !userPaused) play();
    });
    play();
  }

  function initShowcase() {
    var root = document.querySelector('[data-showcase]');
    if (!root) return;
    var slides = Array.prototype.slice.call(root.querySelectorAll('.showcase__slide'));
    var panels = root.querySelectorAll('.showcase__panel');
    var dots = Array.prototype.slice.call(root.querySelectorAll('.showcase__dot'));
    var status = root.querySelector('[data-showcase-status]');
    var stage = root.querySelector('.showcase__stage');
    var n = slides.length, current = 0, inView = !('IntersectionObserver' in window);
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    var loops = !reduced && !saveData;

    function loopOf(slide) { return slide.querySelector('.reel__loop'); }
    function stopLoop(slide) {
      var l = loopOf(slide);
      if (!l) return;
      l.pause();
      l.classList.remove('is-on');
    }
    function startLoop(slide) {
      var l = loopOf(slide);
      if (!l || !loops || !inView || slide.querySelector('.reel.is-playing')) return;
      if (!l.getAttribute('src')) l.src = l.getAttribute('data-src');
      var p = l.play();
      if (p && p.catch) p.catch(function () {});
    }
    function stopVideo(slide) {
      var video = slide.querySelector('.reel__video');
      if (!video.paused) video.pause();
      slide.querySelector('.reel').classList.remove('is-playing');
      video.controls = false;
    }

    function go(i, announce) {
      i = (i + n) % n;
      if (i !== current) { stopVideo(slides[current]); stopLoop(slides[current]); }
      current = i;
      slides.forEach(function (slide, k) {
        var pos = (k - current + n) % n;
        if (pos > n / 2) pos -= n;                 // à gauche ou à droite de la vidéo choisie
        slide.setAttribute('data-pos', pos);
        slide.classList.toggle('is-active', pos === 0);
        var reel = slide.querySelector('.reel');
        if (pos === 0) reel.removeAttribute('inert'); else reel.setAttribute('inert', '');
      });
      panels.forEach(function (p, k) { p.classList.toggle('is-active', k === current); });
      dots.forEach(function (d, k) {
        if (k === current) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      if (announce && status) status.textContent = slides[current].getAttribute('aria-label');
      startLoop(slides[current]);
    }

    slides.forEach(function (slide, i) {
      var l = loopOf(slide);
      if (l) l.addEventListener('playing', function () { if (i === current) l.classList.add('is-on'); });
      var video = slide.querySelector('.reel__video');
      video.addEventListener('play', function () { stopLoop(slide); });
      video.addEventListener('ended', function () { if (i === current) startLoop(slide); });
      slide.querySelector('.showcase__pick').addEventListener('click', function () { go(i, true); });
    });
    root.querySelectorAll('[data-step]').forEach(function (b) {
      b.addEventListener('click', function () { go(current + Number(b.getAttribute('data-step')), true); });
    });
    dots.forEach(function (d) {
      d.addEventListener('click', function () { go(Number(d.getAttribute('data-goto')), true); });
    });
    // Flèches du clavier (sauf dans le lecteur vidéo, qui s'en sert pour avancer)
    root.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.target.tagName === 'VIDEO' || e.target.closest('.showcase__info')) return;
      e.preventDefault();
      go(current + (e.key === 'ArrowRight' ? 1 : -1), true);
      if (e.target.classList.contains('showcase__dot')) dots[current].focus();
    });
    // Balayage au doigt (sauf sur une vidéo en cours de lecture)
    var sx = null, sy = 0;
    stage.addEventListener('touchstart', function (e) {
      sx = e.target.closest('.reel.is-playing') ? null : e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) go(current + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
    // Les extraits ne tournent que lorsque le carrousel est à l'écran
    if (!inView) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) startLoop(slides[current]); else stopLoop(slides[current]);
      }, { threshold: 0.25 }).observe(stage);
    }
    go(0);
  }

  /* ---------- Nos prestations : le menu suit la lecture ---------- */

  function initCatalogue() {
    var nav = document.querySelector('[data-catalogue-nav]');
    var cat = document.querySelector('.catalogue');
    if (!nav || !cat) return;
    var famLinks = Array.prototype.slice.call(nav.querySelectorAll('.catalogue__link[data-spy]'));
    var subLinks = Array.prototype.slice.call(nav.querySelectorAll('.catalogue__sub [data-spy]'));
    var items = Array.prototype.slice.call(nav.querySelectorAll('.catalogue__item'));
    var current, currentSub, ticking = false;

    function target(a) { return document.getElementById(a.getAttribute('data-spy')); }
    function passed(a, line) { var t = target(a); return !!t && t.getBoundingClientRect().top <= line; }
    function mark(list, active) {
      list.forEach(function (a) {
        if (a === active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    // Sur téléphone, la pastille active reste visible dans la barre de choix
    function keepVisible(a) {
      if (nav.scrollWidth <= nav.clientWidth + 1) return;
      var r = a.getBoundingClientRect(), n = nav.getBoundingClientRect();
      if (r.left < n.left + 12 || r.right > n.right - 12) {
        nav.scrollTo({ left: nav.scrollLeft + r.left - n.left - 16, behavior: reduced ? 'auto' : 'smooth' });
      }
    }
    function update() {
      ticking = false;
      var header = parseFloat(getComputedStyle(root).getPropertyValue('--header-h')) || 76;
      var bar = nav.offsetHeight < 100 ? nav.offsetHeight : 0;   // barre de choix (téléphone)
      var line = header + bar + Math.min(innerHeight * 0.3, 220);
      var fam = null, sub = null;
      if (cat.getBoundingClientRect().bottom > line) {
        famLinks.forEach(function (a) { if (passed(a, line)) fam = a; });
      }
      if (fam) {
        fam.parentNode.querySelectorAll('.catalogue__sub [data-spy]').forEach(function (a) { if (passed(a, line)) sub = a; });
      }
      if (fam !== current) {
        current = fam;
        mark(famLinks, fam);
        items.forEach(function (li) { li.classList.toggle('is-open', !!fam && li.contains(fam)); });
        if (fam) keepVisible(fam);
        else if (nav.scrollLeft > 0 && cat.getBoundingClientRect().top > line) nav.scrollTo({ left: 0, behavior: reduced ? 'auto' : 'smooth' });
      }
      if (sub !== currentSub) { currentSub = sub; mark(subLinks, sub); }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    update();
  }

  /* ---------- Visionneuse des photos de reportage ---------- */

  function initLightbox() {
    var box = document.querySelector('.lightbox');
    var galleries = document.querySelectorAll('[data-gallery]');
    if (!box || !galleries.length || typeof box.showModal !== 'function') return; // sans <dialog>, les photos restent visibles en vignettes
    var img = box.querySelector('.lightbox__img');
    var title = box.querySelector('.lightbox__title');
    var count = box.querySelector('.lightbox__count');
    var shots = [], index = 0, opener = null;

    function show(i) {
      index = (i + shots.length) % shots.length;
      var s = shots[index], thumb = s.querySelector('img');
      img.src = s.getAttribute('data-full');
      img.alt = thumb ? thumb.alt : '';
      count.textContent = (index + 1) + ' / ' + shots.length;
    }

    galleries.forEach(function (gallery) {
      var list = Array.prototype.slice.call(gallery.querySelectorAll('[data-full]'));
      list.forEach(function (btn, i) {
        btn.addEventListener('click', function () {
          shots = list;
          opener = btn;
          title.textContent = gallery.getAttribute('data-title') || '';
          show(i);
          box.showModal();
        });
      });
    });

    box.querySelector('.lightbox__prev').addEventListener('click', function () { show(index - 1); });
    box.querySelector('.lightbox__next').addEventListener('click', function () { show(index + 1); });
    box.querySelector('.lightbox__close').addEventListener('click', function () { box.close(); });
    box.addEventListener('click', function (e) { if (e.target === box) box.close(); });  // clic sur le fond
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    });
    box.addEventListener('close', function () {
      img.src = 'data:,';
      if (opener) opener.focus();
    });

    // Balayage au doigt sur mobile
    var startX = null;
    img.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    img.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    });
  }

  function init() {
    initMenu();
    initProgress();
    initReveal();
    initMedia();
    if (!reduced) initSpotlight();
    initHeroVideo();
    initReels();
    initShowcase();
    initCatalogue();
    initLightbox();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
