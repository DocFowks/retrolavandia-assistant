/**
 * Recherche dans le wiki, sans serveur : l'index (wiki/recherche-index.js, construit par
 * construire.js) liste chaque section de chaque page avec son texte. On garde les sections qui
 * contiennent tous les mots tapés, accents et majuscules ignorés, titres d'abord.
 */
(function (racine) {
  'use strict';

  /** Pur : texte comparable (minuscules, sans accents, apostrophes droites, espaces simples). */
  function normaliser(s) {
    return String(s || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[’‘]/g, "'")
      .replace(/œ/g, 'oe')
      .replace(/æ/g, 'ae')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  /** Pur : morceau du texte autour de la première occurrence d'un des mots (160 caractères au plus). */
  function extraire(texte, mots) {
    var norm = normaliser(texte);
    var pos = -1;
    for (var i = 0; i < mots.length; i++) {
      var p = norm.indexOf(mots[i]);
      if (p >= 0 && (pos < 0 || p < pos)) pos = p;
    }
    // normaliser garde la longueur du texte (accents retirés un à un) sauf espaces multiples :
    // on travaille sur le texte aux espaces simplifiés pour garder les positions alignées.
    var simple = String(texte || '').replace(/\s+/g, ' ').trim();
    if (pos < 0) return simple.length > 160 ? simple.slice(0, 157) + '…' : simple;
    var debut = Math.max(0, pos - 50);
    var fin = Math.min(simple.length, debut + 157);
    var morceau = simple.slice(debut, fin);
    return (debut > 0 ? '…' : '') + morceau + (fin < simple.length ? '…' : '');
  }

  /**
   * Pur : sections qui contiennent tous les mots de `requete`, les plus pertinentes d'abord.
   * index : [{ page, titre, section, ancre, texte }] → [{ page, titre, section, ancre, extrait }]
   */
  function chercher(index, requete, max) {
    var mots = normaliser(requete).split(' ').filter(Boolean);
    if (!mots.length) return [];
    var trouves = [];
    (index || []).forEach(function (e, rang) {
      var titre = normaliser(e.titre);
      var section = normaliser(e.section);
      var texte = normaliser(e.texte);
      var score = 0;
      for (var i = 0; i < mots.length; i++) {
        var m = mots[i];
        var dansTitre = titre.indexOf(m) >= 0;
        var dansSection = section.indexOf(m) >= 0;
        var dansTexte = texte.indexOf(m) >= 0;
        if (!dansTitre && !dansSection && !dansTexte) return;
        score += (dansSection ? 6 : 0) + (dansTitre ? 4 : 0) + (dansTexte ? 1 : 0);
      }
      trouves.push({ e: e, score: score, rang: rang });
    });
    trouves.sort(function (a, b) { return b.score - a.score || a.rang - b.rang; });
    return trouves.slice(0, max || 12).map(function (t) {
      return { page: t.e.page, titre: t.e.titre, section: t.e.section, ancre: t.e.ancre, extrait: extraire(t.e.texte, mots) };
    });
  }

  /** Champ de recherche du wiki : résultats sous le champ, Entrée ouvre le premier, Échap ferme. */
  function brancher(doc) {
    var form = doc.querySelector('form[data-recherche]');
    if (!form) return;
    var champ = form.querySelector('input');
    var liste = form.querySelector('[data-resultats]');
    var base = form.getAttribute('data-base') || '';
    var courant = [];

    function lien(r) {
      return base + 'wiki/' + r.page + '.html' + (r.ancre ? '#' + r.ancre : '');
    }
    function vider() {
      liste.replaceChildren();
      liste.hidden = true;
      champ.setAttribute('aria-expanded', 'false');
    }
    function afficher() {
      var q = champ.value;
      courant = chercher(racine.RL_RECHERCHE || [], q, 8);
      liste.replaceChildren();
      if (!normaliser(q)) return vider();
      if (!courant.length) {
        var vide = doc.createElement('li');
        vide.className = 'recherche-vide';
        vide.textContent = 'Aucun résultat pour « ' + q.trim() + ' ».';
        liste.appendChild(vide);
      }
      courant.forEach(function (r) {
        var li = doc.createElement('li');
        var a = doc.createElement('a');
        a.href = lien(r);
        var t = doc.createElement('strong');
        t.textContent = r.section ? r.titre + ' › ' + r.section : r.titre;
        var x = doc.createElement('span');
        x.textContent = r.extrait;
        a.append(t, x);
        li.appendChild(a);
        liste.appendChild(li);
      });
      liste.hidden = false;
      champ.setAttribute('aria-expanded', 'true');
    }

    champ.addEventListener('input', afficher);
    champ.addEventListener('focus', function () { if (champ.value) afficher(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (courant[0]) racine.location.href = lien(courant[0]);
    });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { vider(); champ.blur(); return; }
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var liens = Array.prototype.slice.call(liste.querySelectorAll('a'));
      if (!liens.length) return;
      e.preventDefault();
      var i = liens.indexOf(doc.activeElement);
      var j = e.key === 'ArrowDown' ? i + 1 : i - 1;
      if (j < 0) champ.focus();
      else liens[Math.min(j, liens.length - 1)].focus();
    });
    doc.addEventListener('click', function (e) { if (!form.contains(e.target)) vider(); });
    // « / » place le curseur dans la recherche (hors champ de saisie)
    doc.addEventListener('keydown', function (e) {
      var tag = (doc.activeElement && doc.activeElement.tagName) || '';
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        champ.focus();
      }
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { normaliser: normaliser, chercher: chercher, extraire: extraire };
  } else if (racine.document) {
    brancher(racine.document);
  }
})(typeof window !== 'undefined' ? window : globalThis);
