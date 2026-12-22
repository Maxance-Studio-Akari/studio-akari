/* Studio Akari — formulaire « Parlons de votre projet » (page Nos prestations).
   - Parcours principal : être rappelé (prénom + téléphone, message facultatif).
   - Parcours alternatif : être contacté par e-mail (prénom + e-mail, téléphone facultatif).
   - Prestation d'origine reprise depuis les boutons (?projet=… ou data-projet) et modifiable.
   - Envoi en arrière-plan à Formspree ; confirmation seulement après une réponse positive,
     champs conservés et nouvelle tentative possible en cas d'échec. */
(function () {
  'use strict';

  var form = document.getElementById('devis-form');
  if (!form) return;
  form.noValidate = true;

  var PHONE = '06 73 02 12 74';
  var PHONE_HREF = 'tel:+33673021274';
  var EMAIL = 'contact@studio-akari.fr';

  // Anciens liens encore en circulation (?service=, ?offre=, ?secteur=, ?formule=) → prestation actuelle
  var LEGACY = {
    service: { video: 'video-immobiliere', photo: 'reportage-photo' },
    offre: { photo: 'reportage-photo', shorts: 'videos-courtes', film: 'film-entreprise' },
    secteur: { immobilier: 'immobilier' },
    formule: { production: 'video-immobiliere', reportage: 'reportage-photo', complete: 'photo-video' }
  };

  var MODES = {
    call: { value: 'Rappel téléphonique', title: 'Être rappelé par Maxance', submit: 'Demander mon rappel',
            toggle: 'Je préfère être contacté par e-mail', subject: 'Demande de rappel' },
    email: { value: 'Réponse par e-mail', title: 'Être contacté par e-mail', submit: 'Envoyer ma demande',
             toggle: 'Je préfère être rappelé', subject: 'Demande par e-mail' }
  };

  var reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var select = form.elements.projet;
  var pill = form.querySelector('[data-projet-pill]');
  var pillLabel = form.querySelector('[data-projet-label]');
  var projetField = form.querySelector('[data-projet-field]');
  var editBtn = form.querySelector('[data-projet-edit]');
  var telLabel = form.querySelector('[data-tel-label]');
  var emailField = form.querySelector('[data-field-email]');
  var toggle = form.querySelector('[data-mode-toggle]');
  var title = form.querySelector('[data-mode-title]');
  var submitBtn = form.querySelector('[data-submit]');
  var statusEl = form.querySelector('[data-form-status]');
  var success = document.querySelector('[data-form-success]');
  var mode = 'call';

  function val(name) { return (form.elements[name].value || '').trim(); }
  function digits(s) { return s.replace(/\D/g, ''); }

  /* ---------- Prestation d'origine ---------- */

  function optionFor(key) {
    return select.querySelector('option[data-key="' + key + '"]');
  }

  function showPill() {
    var label = select.value;
    pillLabel.textContent = label ? label.charAt(0).toLowerCase() + label.slice(1) : '';
    pill.hidden = !label || !projetField.hidden;
  }

  function setProjet(key) {
    var opt = optionFor(key);
    if (!opt) return false;
    select.value = opt.value;
    projetField.hidden = true;
    editBtn.setAttribute('aria-expanded', 'false');
    showPill();
    return true;
  }

  editBtn.addEventListener('click', function () {
    projetField.hidden = false;
    pill.hidden = true;
    editBtn.setAttribute('aria-expanded', 'true');
    select.focus();
  });

  // Boutons des prestations de cette page : on choisit la prestation sans recharger la page
  document.querySelectorAll('[data-projet]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (!setProjet(link.getAttribute('data-projet'))) return;
      e.preventDefault();
      try { history.replaceState(null, '', '?projet=' + link.getAttribute('data-projet') + '#contact'); } catch (err) {}
      document.getElementById('contact').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      form.elements.prenom.focus({ preventScroll: true });
    });
  });

  /* ---------- Mode de réponse ---------- */

  function setMode(m) {
    mode = m;
    var M = MODES[m];
    var email = m === 'email';
    form.elements.mode.value = M.value;
    title.textContent = M.title;
    submitBtn.textContent = M.submit;
    toggle.textContent = M.toggle;
    emailField.hidden = !email;
    form.elements.email.disabled = !email;   // non envoyé en mode rappel
    form.elements.email.required = email;
    form.elements.telephone.required = !email;
    telLabel.textContent = email ? 'Votre numéro de téléphone (facultatif)' : 'Votre numéro de téléphone *';
    setError('telephone', '');
    setError('email', '');
  }
  toggle.addEventListener('click', function () {
    setMode(mode === 'call' ? 'email' : 'call');
    (mode === 'email' ? form.elements.email : form.elements.telephone).focus();
  });

  function readQuery() {
    var q;
    try { q = new URLSearchParams(window.location.search); } catch (e) { return; }
    if (q.get('mode') === 'email') setMode('email');
    if (q.get('projet') && setProjet(q.get('projet'))) return;
    Object.keys(LEGACY).some(function (param) {
      var key = LEGACY[param][q.get(param)];
      return key ? setProjet(key) : false;
    });
  }

  /* ---------- Validation ---------- */

  var ERRORS = { prenom: 'e-prenom', telephone: 'e-tel', email: 'e-email' };

  function setError(name, msg) {
    var el = document.getElementById(ERRORS[name]);
    if (el) el.textContent = msg || '';
    var input = form.elements[name];
    if (msg) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
  form.addEventListener('input', function (e) { if (ERRORS[e.target.name]) setError(e.target.name, ''); });

  function validate() {
    var errors = {};
    var tel = digits(val('telephone'));
    if (!val('prenom')) errors.prenom = 'Indiquez votre prénom.';
    if (mode === 'call' && tel.length < 10) errors.telephone = 'Indiquez un numéro de téléphone pour être rappelé.';
    if (mode === 'email' && tel.length > 0 && tel.length < 10) errors.telephone = 'Ce numéro semble incomplet.';
    if (mode === 'email' && !/^\S+@\S+\.\S+$/.test(val('email'))) errors.email = 'Indiquez une adresse e-mail valide.';
    Object.keys(ERRORS).forEach(function (k) { setError(k, errors[k]); });
    var first = ['prenom', 'telephone', 'email'].filter(function (k) { return errors[k]; })[0];
    if (first) form.elements[first].focus();
    return !first;
  }

  /* ---------- Envoi ---------- */

  function link(href, text) {
    var a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    return a;
  }

  function showFailure() {
    statusEl.textContent = '';
    var p1 = document.createElement('p');
    p1.textContent = 'L’envoi n’a pas abouti. Vos informations sont conservées : vous pouvez réessayer.';
    var retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'btn btn--sm btn--outline form__retry';
    retry.textContent = 'Réessayer l’envoi';
    retry.addEventListener('click', function () {
      if (form.requestSubmit) form.requestSubmit(); else submitBtn.click();
    });
    var p2 = document.createElement('p');
    p2.appendChild(document.createTextNode('Vous pouvez aussi appeler le studio au '));
    p2.appendChild(link(PHONE_HREF, PHONE));
    p2.appendChild(document.createTextNode(' ou écrire à '));
    p2.appendChild(link('mailto:' + EMAIL, EMAIL));
    p2.appendChild(document.createTextNode('.'));
    statusEl.appendChild(p1);
    statusEl.appendChild(retry);
    statusEl.appendChild(p2);
    statusEl.hidden = false;
  }

  function showSuccess() {
    var first = val('prenom');
    success.querySelector('[data-success-title]').textContent = first ? 'C’est noté, ' + first + '.' : 'C’est noté.';
    success.querySelector('[data-success-text]').textContent = mode === 'call'
      ? 'Merci, votre demande de rappel a bien été transmise à Maxance. Il vous appellera au ' + val('telephone') + '.'
      : 'Merci, votre demande a bien été transmise à Maxance. Il vous répondra par e-mail à l’adresse ' + val('email') + '.';
    form.hidden = true;
    success.hidden = false;
    success.focus();
  }

  function payload() {
    var data = new FormData(form);
    var projet = select.value || 'Non précisé';
    data.set('projet', projet);
    data.set('mode', MODES[mode].value);
    data.set('_subject', MODES[mode].subject + ' — ' + projet + ' — ' + val('prenom'));
    if (!val('telephone')) data.delete('telephone');
    if (mode !== 'email' || !val('email')) data.delete('email');
    if (!val('message')) data.delete('message');
    return data;
  }

  var sending = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    statusEl.hidden = true;
    if (!validate()) return;

    // Champ piège rempli : envoi d'un robot, ignoré discrètement.
    if (form.elements._gotcha.value) { showSuccess(); return; }

    var endpoint = (form.getAttribute('data-endpoint') || '').trim();
    if (!endpoint) { showFailure(); return; }

    sending = true;
    var label = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Envoi en cours…';
    fetch(endpoint, { method: 'POST', body: payload(), headers: { Accept: 'application/json' } })
      .then(function (res) {
        if (res.ok) {
          // Pour la mesure d'audience (si le visiteur l'a acceptée) : prestation et mode seulement, jamais les coordonnées
          var opt = select.options[select.selectedIndex];
          try { document.dispatchEvent(new CustomEvent('akari:demande', { detail: { projet: (opt && opt.getAttribute('data-key')) || 'non-precise', mode: mode === 'call' ? 'rappel' : 'email' } })); } catch (err) {}
          return showSuccess();
        }
        return res.json().catch(function () { return {}; }).then(function (body) {
          // Formspree signale une adresse refusée : on l'indique sous le champ.
          var badEmail = (body.errors || []).some(function (er) { return er.field === 'email'; });
          if (badEmail && mode === 'email') {
            setError('email', 'Indiquez une adresse e-mail valide.');
            form.elements.email.focus();
            return;
          }
          throw new Error('HTTP ' + res.status);
        });
      })
      .catch(showFailure)
      .then(function () {
        sending = false;
        submitBtn.disabled = false;
        submitBtn.textContent = label;
      });
  });

  success.querySelector('[data-form-reset]').addEventListener('click', function () {
    var keep = select.value;
    form.reset();
    select.value = keep;
    showPill();
    Object.keys(ERRORS).forEach(function (k) { setError(k, ''); });
    setMode(mode);
    statusEl.hidden = true;
    success.hidden = true;
    form.hidden = false;
    form.elements.prenom.focus();
  });

  setMode('call');
  readQuery();
})();
