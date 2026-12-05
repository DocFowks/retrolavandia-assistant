/**
 * Script commun du site : liens de téléchargement vers la dernière version, informations de
 * version et nouveautés lues dans les Releases GitHub, boutons « Copier », sommaire du wiki
 * replié sur petit écran. Le dépôt est déduit de l'adresse (propriétaire.github.io/dépôt).
 */
(function () {
  'use strict';

  var ASSET = 'retrolavandia-assistant.zip';
  var host = location.hostname;
  var owner = /\.github\.io$/.test(host) ? host.split('.')[0] : null;
  var repo = location.pathname.split('/').filter(Boolean)[0] || null;
  var base = owner && repo ? 'https://github.com/' + owner + '/' + repo : null;

  function all(sel) {
    return Array.prototype.slice.call(document.querySelectorAll(sel));
  }

  // Liens de téléchargement et page des versions
  all('[data-telecharger]').forEach(function (a) {
    a.href = base ? base + '/releases/latest/download/' + ASSET : 'https://github.com/';
  });
  all('[data-versions]').forEach(function (a) {
    a.href = base ? base + '/releases' : 'https://github.com/';
  });

  // Version et nouveautés
  var versionEls = all('[data-version]');
  var notesEls = all('[data-notes]');
  function setVersion(nodes) {
    versionEls.forEach(function (el) {
      el.replaceChildren.apply(el, nodes.map(function (n) { return n.cloneNode(true); }));
      el.classList.add('pret');
    });
  }
  function versionsLink(text) {
    var a = document.createElement('a');
    a.href = base ? base + '/releases' : 'https://github.com/';
    a.textContent = text;
    return a;
  }

  if (versionEls.length || notesEls.length) {
    if (!base) {
      setVersion([document.createTextNode('Version : visible une fois le site publié')]);
      notesEls.forEach(function (el) { el.textContent = 'Les nouveautés s’affichent une fois le site publié.'; });
    } else {
      fetch('https://api.github.com/repos/' + owner + '/' + repo + '/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' },
      })
        .then(function (r) {
          if (!r.ok) throw new Error(String(r.status));
          return r.json();
        })
        .then(function (rel) {
          var asset = (rel.assets || []).find(function (x) { return x.name === ASSET; });
          var date = rel.published_at
            ? new Date(rel.published_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
            : '';
          var strong = document.createElement('strong');
          strong.textContent = 'Version ' + String(rel.tag_name || '').replace(/^v/, '');
          var rest = (date ? ', publiée le ' + date : '') + (asset ? ', ' + Math.round(asset.size / 1024) + ' Ko' : '');
          setVersion([strong, document.createTextNode(rest)]);

          var lines = String(rel.body || '')
            .split('\n')
            .map(function (l) { return l.trim(); })
            .filter(function (l) { return l.indexOf('- ') === 0; })
            .map(function (l) { return l.slice(2).replace(/\s*\([0-9a-f]{7}\)$/, ''); });
          notesEls.forEach(function (el) {
            if (!lines.length) {
              el.replaceChildren(versionsLink('Voir les notes de version'));
              return;
            }
            var ul = document.createElement('ul');
            lines.forEach(function (l) {
              var li = document.createElement('li');
              li.textContent = l;
              ul.appendChild(li);
            });
            el.replaceChildren(ul);
          });
        })
        .catch(function () {
          // GitHub indisponible ou limite de requêtes : le bouton de téléchargement marche quand même.
          setVersion([versionsLink('Voir la dernière version')]);
          notesEls.forEach(function (el) { el.replaceChildren(versionsLink('Voir les notes de version sur GitHub')); });
        });
    }
  }

  // Boutons « Copier »
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button[data-copier]');
    if (!b) return;
    var cible = document.getElementById(b.getAttribute('data-copier'));
    if (!cible) return;
    var libelle = b.textContent;
    var fini = function (texte) {
      b.textContent = texte;
      b.classList.add('copie');
      setTimeout(function () { b.textContent = libelle; b.classList.remove('copie'); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(cible.textContent.trim()).then(function () { fini('Copié'); }, function () { fini('Copie impossible'); });
    } else {
      fini('Copie impossible');
    }
  });

  // Sommaire du wiki : ouvert sur grand écran, replié sur téléphone
  var sommaire = document.querySelector('details.sommaire');
  if (sommaire && window.matchMedia) {
    var mq = window.matchMedia('(min-width: 960px)');
    var sync = function () { sommaire.open = mq.matches; };
    sync();
    if (mq.addEventListener) mq.addEventListener('change', sync);
  }
})();
