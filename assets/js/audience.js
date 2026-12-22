/* Studio Akari — mesure d'audience (Google Analytics 4), uniquement avec l'accord du visiteur.

   - Avant l'accord : aucun script Google, aucun cookie, aucune donnée envoyée.
   - Bandeau « Refuser » / « Accepter » (même importance), choix gardé 6 mois puis redemandé.
   - « Gérer les cookies » (pied de page, mentions légales) rouvre le bandeau ; refuser après
     avoir accepté coupe la mesure et efface les cookies _ga.
   - Mesuré en plus des pages vues : clics sur le numéro, l'adresse e-mail, les boutons vers le
     formulaire, et les demandes envoyées. Jamais de prénom, numéro, e-mail ni message.
   Pour changer de propriété Google Analytics : modifier ID ci-dessous. */
(function () {
  'use strict';

  var ID = 'G-RLGWEF6Z59';
  var KEY = 'akari-audience';
  var VALIDITE = 182 * 24 * 3600 * 1000;      // 6 mois
  var COOKIE_MAX = 13 * 30 * 24 * 3600;       // cookies Google Analytics : 13 mois au plus (CNIL)

  // Racine du site, déduite de l'adresse de ce script (la page 404 peut s'afficher à n'importe quelle adresse)
  var me = document.currentScript && document.currentScript.src;
  var ROOT = me ? me.replace(/assets\/js\/audience\.js.*$/, '') : '';

  var loaded = false, banner = null;

  function read() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (v && (v.choix === 'oui' || v.choix === 'non') && Date.now() - v.date < VALIDITE) return v.choix;
    } catch (e) {}
    return null;
  }
  function save(choix) {
    try { localStorage.setItem(KEY, JSON.stringify({ choix: choix, date: Date.now() })); } catch (e) {}
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function start() {
    window['ga-disable-' + ID] = false;
    if (loaded) { gtag('consent', 'update', { analytics_storage: 'granted' }); return; }
    loaded = true;
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: COOKIE_MAX });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  function stop() {
    window['ga-disable-' + ID] = true;
    if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' });
    // Efface les cookies _ga éventuellement déposés (sur le domaine et ses parents)
    var parts = location.hostname.split('.');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga/.test(name)) return;
      document.cookie = name + '=; Max-Age=0; path=/';
      for (var i = 0; i < parts.length - 1; i++) {
        document.cookie = name + '=; Max-Age=0; path=/; domain=.' + parts.slice(i).join('.');
      }
    });
  }

  function track(name, params) {
    if (loaded && !window['ga-disable-' + ID]) gtag('event', name, params || {});
  }

  /* ---------- Bandeau ---------- */

  function closeBanner() {
    if (!banner) return;
    var b = banner;
    banner = null;
    b.classList.remove('is-open');
    setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 400);
  }

  function choose(choix) {
    save(choix);
    if (choix === 'oui') start(); else stop();
    closeBanner();
  }

  function openBanner(fromButton) {
    if (banner) return;
    var current = read();
    banner = document.createElement('section');
    banner.className = 'consent';
    banner.setAttribute('aria-label', 'Cookies de mesure d’audience');
    banner.innerHTML =
      '<p class="consent__title">Mesure d’audience</p>' +
      '<p class="consent__text">Avec votre accord, nous utilisons Google Analytics pour compter les visites et savoir quelles pages vous sont utiles. ' +
      'Pas de publicité, et rien de ce que vous écrivez dans le formulaire n’est transmis. ' +
      '<a href="' + ROOT + 'mentions-legales.html#cookies">En savoir plus</a></p>' +
      (current ? '<p class="consent__current">Votre choix actuel&nbsp;: ' + (current === 'oui' ? 'accepté' : 'refusé') + '.</p>' : '') +
      '<div class="consent__actions">' +
      '<button type="button" class="consent__btn" data-choix="non">Refuser</button>' +
      '<button type="button" class="consent__btn" data-choix="oui">Accepter</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-choix]');
      if (btn) choose(btn.getAttribute('data-choix'));
    });
    // Juste après le lien d'évitement : atteint tout de suite au clavier
    var skip = document.querySelector('.skip-link');
    if (skip && skip.parentNode) skip.parentNode.insertBefore(banner, skip.nextSibling);
    else document.body.appendChild(banner);
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (banner) banner.classList.add('is-open'); }); });
    if (fromButton) banner.querySelector('[data-choix]').focus();
  }

  /* ---------- Actions mesurées (sans données personnelles) ---------- */

  function zone(el) {
    if (el.closest('.mobile-nav')) return 'menu mobile';
    if (el.closest('.site-header')) return 'en-tête';
    if (el.closest('.site-footer')) return 'pied de page';
    if (el.closest('.hero')) return 'premier écran';
    var sec = el.closest('section[id], [id]');
    return sec ? sec.id : 'page';
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (/^tel:/.test(href)) track('clic_telephone', { emplacement: zone(a) });
    else if (/^mailto:/.test(href)) track('clic_email', { emplacement: zone(a) });
    else if (/#contact$/.test(href)) {
      var m = /[?&]projet=([\w-]+)/.exec(href);
      track('clic_contact', { emplacement: zone(a), bouton: a.textContent.replace(/\s+/g, ' ').trim().slice(0, 80), projet: m ? m[1] : '' });
    }
  }, true);

  // Envoyé par contact.js quand Formspree confirme la demande
  document.addEventListener('akari:demande', function (e) {
    var d = e.detail || {};
    track('generate_lead', { projet: d.projet || 'non précisé', mode: d.mode || '' });
  });

  /* ---------- Démarrage ---------- */

  function init() {
    var choix = read();
    if (choix === 'oui') start();
    else if (choix === null) openBanner(false);
    document.querySelectorAll('[data-audience-open]').forEach(function (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () { openBanner(true); });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
