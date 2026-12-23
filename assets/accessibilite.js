/* Paramètres d'affichage (accessibilité) — WhitePaw
   Les choix sont enregistrés dans ce navigateur uniquement (localStorage). */
(function () {
  var KEY = 'whitepaw-affichage';
  var OPTIONS = ['zoom', 'contrast', 'dys', 'links', 'calm'];
  var root = document.documentElement;

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(prefs) {
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) {}
  }
  function apply(prefs) {
    OPTIONS.forEach(function (o) { root.classList.toggle('a11y-' + o, !!prefs[o]); });
  }

  // Appliqué tout de suite, avant l'affichage de la page
  var prefs = load();
  apply(prefs);

  var en = (root.lang || '').slice(0, 2) === 'en';
  var T = en ? {
    open: 'Accessibility', title: 'Display settings',
    intro: 'Adjust the display to your needs. Your choices are kept on this device.',
    zoom: 'Larger text', contrast: 'Higher contrast', dys: 'Easier-to-read font (dyslexia)',
    links: 'Underline all links', calm: 'Reduce animations',
    reset: 'Reset', close: 'Close'
  } : {
    open: 'Accessibilité', title: "Paramètres d'affichage",
    intro: "Adaptez l'affichage à vos besoins. Vos choix sont gardés sur cet appareil.",
    zoom: 'Agrandir le texte', contrast: 'Contraste renforcé', dys: 'Police plus lisible (dyslexie)',
    links: 'Souligner tous les liens', calm: 'Réduire les animations',
    reset: 'Réinitialiser', close: 'Fermer'
  };

  function build() {
    var icon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="6.5" r="1.8" fill="currentColor"/><path d="M6.5 9.5l5.5 1 5.5-1M12 10.5v4l-3 4.5M12 14.5l3 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'a11y-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-controls', 'a11y-panel');
    btn.innerHTML = icon + '<span>' + T.open + '</span>';

    var panel = document.createElement('div');
    panel.id = 'a11y-panel';
    panel.className = 'a11y-panel';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', 'a11y-titre');
    panel.hidden = true;

    var html = '<h2 id="a11y-titre">' + T.title + '</h2><p>' + T.intro + '</p><fieldset><legend>' + T.title + '</legend>';
    OPTIONS.forEach(function (o) {
      html += '<label><input type="checkbox" data-option="' + o + '"' + (prefs[o] ? ' checked' : '') + '> ' + T[o] + '</label>';
    });
    html += '</fieldset><div class="a11y-actions"><button type="button" data-action="reset">' + T.reset + '</button><button type="button" data-action="close">' + T.close + '</button></div>';
    panel.innerHTML = html;

    function setOpen(open) {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (open) { panel.querySelector('input').focus(); } else { btn.focus(); }
    }

    btn.addEventListener('click', function () { setOpen(panel.hidden); });
    panel.addEventListener('change', function (e) {
      var o = e.target.getAttribute('data-option');
      if (!o) return;
      prefs[o] = e.target.checked;
      apply(prefs); save(prefs);
    });
    panel.addEventListener('click', function (e) {
      var a = e.target.getAttribute('data-action');
      if (a === 'close') setOpen(false);
      if (a === 'reset') {
        prefs = {}; apply(prefs); save(prefs);
        panel.querySelectorAll('input').forEach(function (i) { i.checked = false; });
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) setOpen(false);
    });

    document.body.appendChild(panel);
    document.body.appendChild(btn);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
