/**
 * Visite guidée de l'accueil : sept tableaux animés (une scène en pixels à gauche, la vraie
 * capture du panneau à droite) qui présentent toute l'extension en une minute.
 *
 * Les textes et les captures viennent du HTML (boutons des étapes) ; ce script ne fait que
 * dessiner et animer. Lecture automatique quand la section est visible, bouton Pause, étapes
 * cliquables. Si le système demande moins d'animations : pas de lecture automatique, chaque
 * tableau s'affiche directement dans son état final.
 */
(function () {
  'use strict';

  var racine = document.querySelector('[data-visite]');
  if (!racine || !('animate' in Element.prototype)) return;

  var NS = 'http://www.w3.org/2000/svg';
  var DUREE = 7000; // durée d'un tableau (ms)
  var TUILE = 20; // la scène fait 16 × 10 tuiles de 20 unités
  var ICONES = racine.getAttribute('data-icones') || 'images/icones/';
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var svg = racine.querySelector('.v-monde svg');
  var calque = svg.querySelector('[data-calque]');
  var img = racine.querySelector('[data-v-img]');
  var titre = racine.querySelector('[data-v-titre]');
  var texte = racine.querySelector('[data-v-texte]');
  var boutons = Array.prototype.slice.call(document.querySelectorAll('[data-v-etape]'));
  var pause = document.querySelector('[data-v-pause]');

  var COUL = {
    or: '#ffd24a',
    orClair: '#ffe58f',
    orange: '#ff8f3a',
    cramoisi: '#d8344f',
    turquoise: '#3cc4c9',
    parchemin: '#efe6d2',
    brume: '#b9aecb',
    contour: '#1b0f26',
    mauve: '#5b4a78',
    mauveClair: '#8f7bb0',
  };

  // ---------- Outils de dessin ----------

  function s(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    (parent || calque).appendChild(n);
    return n;
  }
  /** Centre de la tuile (colonne, ligne). */
  function c(col, ligne) {
    return [col * TUILE + TUILE / 2, ligne * TUILE + TUILE / 2];
  }
  function pos(p) {
    return 'translate(' + p[0] + 'px, ' + p[1] + 'px)';
  }

  var anims = [];
  /** Animation suivie (annulée au changement de tableau). */
  function anim(n, images, duree, delai, easing, remplissage) {
    var a = n.animate(images, {
      duration: duree,
      delay: delai || 0,
      fill: remplissage || 'both',
      easing: easing || 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
    anims.push(a);
    return a;
  }
  /** Groupe placé en p (coordonnées de la scène). */
  function groupe(p, parent) {
    var g = s('g', {}, parent);
    g.style.transform = pos(p);
    return g;
  }
  /** Apparition par grossissement, au temps t. */
  function surgit(n, p, t) {
    anim(n, [{ transform: pos(p) + ' scale(0)', opacity: 0 }, { transform: pos(p) + ' scale(1.25)', opacity: 1, offset: 0.7 }, { transform: pos(p) + ' scale(1)', opacity: 1 }], 420, t);
  }
  function disparait(n, p, t) {
    anim(n, [{ transform: pos(p) + ' scale(1)', opacity: 1 }, { transform: pos(p) + ' scale(0.2)', opacity: 0 }], 320, t, 'ease-in', 'forwards');
  }
  /** Déplacement le long d'une suite de points, de t à t + duree. */
  function marche(n, points, t, duree) {
    var images = points.map(function (p) { return { transform: pos(p) }; });
    anim(n, images, duree, t, 'linear', 'forwards'); // avant le départ, il reste où il est
  }
  /** Pion : le Veilleur (or), un monstre (cramoisi)… */
  function pion(p, couleur, parent) {
    var g = groupe(p, parent);
    s('rect', { x: -7, y: -7, width: 14, height: 14, fill: couleur, stroke: COUL.contour, 'stroke-width': 2 }, g);
    s('rect', { x: -3, y: -3, width: 2, height: 3, fill: COUL.contour }, g);
    s('rect', { x: 2, y: -3, width: 2, height: 3, fill: COUL.contour }, g);
    return g;
  }
  function heros(p) {
    var g = pion(p, COUL.or);
    s('rect', { x: -9, y: -9, width: 18, height: 18, fill: 'none', stroke: COUL.turquoise, 'stroke-width': 1.5 }, g);
    return g;
  }
  function icone(nom, p, taille) {
    var g = groupe(p);
    var t = taille || 18;
    s('image', { href: ICONES + nom + '.svg', x: -t / 2, y: -t / 2, width: t, height: t }, g);
    return g;
  }
  function mot(txt, p, opts) {
    opts = opts || {};
    var g = groupe(p);
    var t = s('text', {
      x: 0,
      y: 0,
      'text-anchor': opts.ancre || 'middle',
      'font-size': opts.taille || 9,
      fill: opts.couleur || COUL.parchemin,
      stroke: COUL.contour,
      'stroke-width': 2.5,
      'paint-order': 'stroke',
    }, g);
    t.textContent = txt;
    return g;
  }
  /** Texte qui monte et s'efface (gain, dégâts…). */
  function bulle(txt, p, t, couleur) {
    var g = mot(txt, p, { couleur: couleur || COUL.orClair });
    anim(g, [
      { transform: pos(p), opacity: 0 },
      { transform: pos([p[0], p[1] - 6]), opacity: 1, offset: 0.2 },
      { transform: pos([p[0], p[1] - 22]), opacity: 0 },
    ], 1300, t, 'ease-out');
    return g;
  }
  function eclair(p, t) {
    var g = icone('epee', p, 20);
    anim(g, [
      { transform: pos(p) + ' scale(0) rotate(-40deg)', opacity: 0 },
      { transform: pos(p) + ' scale(1.4) rotate(0deg)', opacity: 1, offset: 0.4 },
      { transform: pos(p) + ' scale(1) rotate(10deg)', opacity: 0 },
    ], 520, t);
  }
  function tir(de, vers, t) {
    var g = groupe(de);
    s('rect', { x: -3, y: -3, width: 6, height: 6, fill: COUL.orClair, stroke: COUL.contour, 'stroke-width': 1 }, g);
    anim(g, [{ transform: pos(de), opacity: 1 }, { transform: pos(vers), opacity: 1, offset: 0.95 }, { transform: pos(vers), opacity: 0 }], 380, t, 'ease-in');
  }
  function apparait(n, t, duree) {
    anim(n, [{ opacity: 0 }, { opacity: 1 }], duree || 300, t);
  }
  function efface(n, t, duree) {
    anim(n, [{ opacity: 1 }, { opacity: 0 }], duree || 300, t, 'ease', 'forwards');
  }
  /** Barre de vie au-dessus d'un pion, qui descend aux temps donnés. */
  function barreVie(p, paliers) {
    var g = groupe([p[0] - 9, p[1] - 14]);
    s('rect', { x: 0, y: 0, width: 18, height: 3, fill: COUL.contour }, g);
    var vie = s('rect', { x: 0, y: 0, width: 18, height: 3, fill: '#5fd17a' }, g);
    vie.style.transformOrigin = '0 0';
    var avant = 1;
    paliers.forEach(function (pal) {
      anim(vie, [{ transform: 'scaleX(' + avant + ')' }, { transform: 'scaleX(' + pal[1] + ')' }], 300, pal[0]);
      avant = pal[1];
    });
    return g;
  }

  // ---------- Les sept tableaux ----------

  var TABLEAUX = [
    // 1. Ouverture
    function () {
      var centre = [160, 86];
      var halo = s('circle', { cx: centre[0], cy: centre[1], r: 34, fill: COUL.or, opacity: 0 });
      anim(halo, [{ opacity: 0, r: 20 }, { opacity: 0.22, r: 46 }, { opacity: 0.1, r: 40 }], 1600, 200);
      var lant = icone('lanterne', centre, 40);
      surgit(lant, centre, 200);
      var h = heros(c(8, 7));
      surgit(h, c(8, 7), 1300);
      var chip = mot('Mode Quêtes · Démarrer', [160, 176], { taille: 10, couleur: COUL.turquoise });
      apparait(chip, 2000, 400);
      marche(h, [c(8, 7), c(11, 7), c(11, 5), c(14, 5), c(17, 5)], 3200, 3000);
    },

    // 2. Farm
    function () {
      var g1 = [c(7, 3), c(8, 3), c(7, 4)];
      var g2 = [c(12, 7), c(13, 7), c(13, 6)];
      var m1 = g1.map(function (p, i) { var m = pion(p, COUL.cramoisi); surgit(m, p, 150 + i * 90); return m; });
      var m2 = g2.map(function (p, i) { var m = pion(p, COUL.cramoisi); surgit(m, p, 350 + i * 90); return m; });
      var h = heros(c(2, 6));
      surgit(h, c(2, 6), 0);
      marche(h, [c(2, 6), c(4, 6), c(4, 4), c(6, 4)], 900, 1400);
      eclair(c(7, 3.5), 2400);
      m1.forEach(function (m, i) { disparait(m, g1[i], 2750 + i * 60); });
      bulle('+1 240 XP', c(7, 3), 2850);
      bulle('+ butin', c(8, 4), 3100, COUL.turquoise);
      bulle('Soin : PV 100 %', c(6, 5), 3500, '#5fd17a');
      marche(h, [c(6, 4), c(9, 4), c(9, 7), c(11, 7)], 4000, 1400);
      eclair(c(12, 6.5), 5450);
      m2.forEach(function (m, i) { disparait(m, g2[i], 5800 + i * 60); });
      bulle('+ butin', c(12, 6), 5900, COUL.turquoise);
    },

    // 3. Looter un objet
    function () {
      var barre = groupe([40, 12]);
      s('rect', { x: 0, y: 0, width: 240, height: 24, fill: COUL.contour, stroke: COUL.mauveClair, 'stroke-width': 2 }, barre);
      s('image', { href: ICONES + 'coffre.svg', x: 6, y: 4, width: 16, height: 16 }, barre);
      apparait(barre, 100, 300);
      var nom = 'Faux menton';
      for (var i = 1; i <= nom.length; i++) {
        var lettre = mot(nom.slice(0, i), [70, 29], { ancre: 'start', taille: 11, couleur: COUL.orClair });
        anim(lettre, [{ opacity: 0 }, { opacity: 1, offset: 0.01 }, { opacity: 1, offset: 0.99 }, { opacity: i === nom.length ? 1 : 0 }], i === nom.length ? 10 : 140, 400 + i * 130);
      }
      var cibles = [[c(3, 6), 'vibrava 1 %'], [c(9, 4), 'vibrava 1 %'], [c(13, 7), 'altaria 0,5 %']];
      cibles.forEach(function (x, j) {
        var g = groupe(x[0]);
        s('rect', { x: -6, y: -6, width: 12, height: 12, fill: COUL.cramoisi, stroke: COUL.contour, 'stroke-width': 2, transform: 'rotate(45)' }, g);
        surgit(g, x[0], 2200 + j * 280);
        var l = mot(x[1], [x[0][0], x[0][1] - 12], { taille: 8, couleur: COUL.brume });
        apparait(l, 2350 + j * 280);
      });
      var h = heros(c(1, 9));
      surgit(h, c(1, 9), 0);
      marche(h, [c(1, 9), c(1, 8), c(6, 8), c(6, 5), c(8, 5)], 3400, 1800);
      eclair(c(9, 4), 5300);
      var avant = mot('Faux menton 0/6', [306, 190], { ancre: 'end', taille: 10 });
      var apres = mot('Faux menton 1/6', [306, 190], { ancre: 'end', taille: 10, couleur: COUL.or });
      apparait(avant, 2200);
      efface(avant, 5700, 150);
      apparait(apres, 5750, 150);
      bulle('+1 Faux menton', c(9, 3), 5700);
    },

    // 4. Récolte
    function () {
      var pousses = [[c(3, 3), true], [c(6, 6), true], [c(9, 2), false], [c(10, 7), true], [c(13, 4), true], [c(14, 8), false]];
      var ns = pousses.map(function (x, i) {
        var g = icone('pousse', x[0], 18);
        if (!x[1]) g.setAttribute('opacity', '0.35');
        surgit(g, x[0], 100 + i * 80);
        if (!x[1]) apparait(mot('niv. 40', [x[0][0], x[0][1] + 16], { taille: 7, couleur: COUL.brume }), 700);
        return g;
      });
      var h = heros(c(1, 5));
      surgit(h, c(1, 5), 0);
      var t = 900;
      var route = [[c(1, 5), c(3, 5), c(3, 4)], [c(3, 4), c(6, 4), c(6, 5)], [c(6, 5), c(10, 5), c(10, 6)], [c(10, 6), c(13, 6), c(13, 5)]];
      var cibles = [0, 1, 3, 4];
      route.forEach(function (r, i) {
        marche(h, r, t, 700);
        var k = cibles[i];
        disparait(ns[k], pousses[k][0], t + 750);
        bulle('+1', pousses[k][0], t + 750);
        t += 1050;
      });
      var fleche = mot('Plus rien à récolter → carte suivante', [160, 192], { taille: 9, couleur: COUL.turquoise });
      apparait(fleche, 5300);
      marche(h, [c(13, 5), c(17, 5)], 5700, 900);
    },

    // 5. Combat
    function () {
      for (var col = 2; col <= 13; col++) {
        for (var lig = 2; lig <= 8; lig++) {
          var cel = s('rect', { x: col * TUILE + 1, y: lig * TUILE + 1, width: TUILE - 2, height: TUILE - 2, fill: 'none', stroke: COUL.mauveClair, 'stroke-width': 1, opacity: 0 });
          anim(cel, [{ opacity: 0 }, { opacity: 0.35 }], 250, (col + lig) * 22);
        }
      }
      var hp = c(5, 5);
      var h = heros(hp);
      surgit(h, hp, 300);
      var e1 = c(10, 4);
      var e2p = [c(11, 7), c(8, 7), c(5, 7)];
      var m1 = pion(e1, COUL.cramoisi);
      surgit(m1, e1, 350);
      var v1 = barreVie(e1, [[1800, 0.45], [2900, 0]]);
      apparait(v1, 350);
      var m2 = pion(e2p[0], COUL.cramoisi);
      surgit(m2, e2p[0], 450);
      var coffre = icone('coffre', c(2, 2), 18);
      surgit(coffre, c(2, 2), 900);
      bulle('Coffre Animé : loin des ennemis', c(4, 2), 950, COUL.or);
      tir(hp, e1, 1450);
      bulle('-640', e1, 1800, COUL.orange);
      tir(hp, e1, 2550);
      bulle('-720', e1, 2900, COUL.orange);
      disparait(m1, e1, 3000);
      efface(v1, 3000);
      marche(m2, [e2p[0], e2p[1], c(8, 4), c(5, 3)], 3400, 1100);
      bulle('!', c(4, 2), 4300, COUL.cramoisi);
      tir(hp, c(5, 3), 4700);
      bulle('Il protège le coffre : -900', c(6, 3), 5050, COUL.orange);
      disparait(m2, c(5, 3), 5300);
      marche(h, [hp, c(4, 5), c(4, 6)], 5800, 600);
      bulle('repli', c(4, 6), 6300, COUL.turquoise);
    },

    // 6. Quêtes
    function () {
      var etapes = [[c(2, 7), 'Mairesse'], [c(6, 3), 'Traîneau'], [c(10, 7), 'Boss'], [c(14, 3), 'Mairesse']];
      var pts = etapes.map(function (e) { return e[0].join(','); }).join(' ');
      var chemin = s('polyline', { points: pts, fill: 'none', stroke: COUL.mauveClair, 'stroke-width': 2, 'stroke-dasharray': '4 4' });
      apparait(chemin, 100, 500);
      etapes.forEach(function (e, i) {
        var g = groupe(e[0]);
        s('rect', { x: -9, y: -9, width: 18, height: 18, fill: COUL.contour, stroke: i === 2 ? COUL.cramoisi : COUL.mauveClair, 'stroke-width': 2 }, g);
        surgit(g, e[0], 200 + i * 120);
        apparait(mot(e[1], [e[0][0], e[0][1] + 22], { taille: 8, couleur: COUL.brume }), 400 + i * 120);
      });
      var h = heros(etapes[0][0]);
      surgit(h, etapes[0][0], 300);
      var t = 900;
      etapes.forEach(function (e, i) {
        if (i > 0) {
          marche(h, [etapes[i - 1][0], e[0]], t, 1000);
          t += 1050;
        }
        if (i === 2) {
          eclair(e[0], t);
          t += 400;
        }
        var ok = mot('✓', [e[0][0] + 10, e[0][1] - 8], { taille: 13, couleur: '#5fd17a' });
        apparait(ok, t, 200);
        t += 300;
      });
      bulle('Quête terminée !', [160, 70], t + 100, COUL.or);
    },

    // 7. Et le reste
    function () {
      var centre = [160, 92];
      var lant = icone('lanterne', centre, 32);
      surgit(lant, centre, 100);
      var autour = [['casque', 'Donjons'], ['lune', 'Songes'], ['bouclier', 'Gladiatrool'], ['enclume', 'Forgemagie'], ['marteau', 'Métiers'], ['parchemin', 'Journal']];
      autour.forEach(function (x, i) {
        var ang = -Math.PI / 2 + (i * 2 * Math.PI) / autour.length;
        var p = [Math.round(centre[0] + Math.cos(ang) * 92), Math.round(centre[1] + Math.sin(ang) * 62)];
        surgit(icone(x[0], p, 22), p, 500 + i * 420);
        apparait(mot(x[1], [p[0], p[1] + 21], { taille: 8 }), 650 + i * 420);
      });
      var fin = mot('Gratuit, sans compte', [160, 194], { taille: 11, couleur: COUL.or });
      apparait(fin, 3600, 500);
    },
  ];

  // ---------- Lecture ----------

  var actuel = -1;
  var enLecture = false;
  var minuteur = null;
  var progression = null;
  var debut = 0;
  var reste = DUREE;

  function vider() {
    anims.forEach(function (a) { a.cancel(); });
    anims = [];
    while (calque.firstChild) calque.removeChild(calque.firstChild);
  }

  function changerCapture(src, alt) {
    if (img.getAttribute('src') === src) return;
    if (calme) {
      img.src = src;
      img.alt = alt;
      return;
    }
    img.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(8px)' }], { duration: 180, easing: 'ease-in' }).onfinish = function () {
      img.src = src;
      img.alt = alt;
      img.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    };
  }

  function montrer(i) {
    actuel = i;
    var b = boutons[i];
    boutons.forEach(function (x, j) {
      x.classList.toggle('actif', j === i);
      x.setAttribute('aria-current', j === i ? 'step' : 'false');
    });
    titre.textContent = b.getAttribute('data-titre');
    texte.textContent = b.getAttribute('data-texte');
    changerCapture(b.getAttribute('data-img'), b.getAttribute('data-alt') || '');
    vider();
    TABLEAUX[i]();
    if (calme || !enLecture) {
      anims.forEach(function (a) { a.finish(); });
    }
    reste = DUREE;
    lancerMinuteur();
  }

  function barreDe(i) {
    return boutons[i].querySelector('.v-jauge');
  }

  function lancerMinuteur() {
    clearTimeout(minuteur);
    if (progression) progression.cancel();
    boutons.forEach(function (_, j) { barreDe(j).style.transform = 'scaleX(' + (j < actuel ? 1 : 0) + ')'; });
    if (!enLecture || calme) {
      barreDe(actuel).style.transform = 'scaleX(1)';
      return;
    }
    var fait = 1 - reste / DUREE;
    progression = barreDe(actuel).animate([{ transform: 'scaleX(' + fait + ')' }, { transform: 'scaleX(1)' }], { duration: reste, easing: 'linear', fill: 'forwards' });
    debut = performance.now();
    minuteur = setTimeout(function () { montrer((actuel + 1) % TABLEAUX.length); }, reste);
  }

  function jouer() {
    if (calme || enLecture) return;
    enLecture = true;
    anims.forEach(function (a) { if (a.playState === 'paused') a.play(); });
    if (progression && progression.playState === 'paused') progression.play();
    clearTimeout(minuteur);
    debut = performance.now();
    minuteur = setTimeout(function () { montrer((actuel + 1) % TABLEAUX.length); }, reste);
    if (!progression || progression.playState === 'finished' || progression.playState === 'idle') lancerMinuteur();
    majPause();
  }

  function suspendre() {
    if (!enLecture) return;
    enLecture = false;
    clearTimeout(minuteur);
    reste = Math.max(200, reste - (performance.now() - debut));
    anims.forEach(function (a) { if (a.playState === 'running') a.pause(); });
    if (progression) progression.pause();
    majPause();
  }

  function majPause() {
    if (!pause) return;
    pause.textContent = enLecture ? 'Pause' : 'Lecture';
    pause.setAttribute('aria-pressed', enLecture ? 'false' : 'true');
  }

  boutons.forEach(function (b, i) {
    b.addEventListener('click', function () {
      montrer(i); // en pause : le tableau s'affiche directement dans son état final
    });
  });

  var voulu = !calme; // l'utilisateur veut la lecture (Pause la coupe)
  var visible = false;
  if (pause) {
    if (calme) pause.hidden = true;
    pause.addEventListener('click', function () {
      voulu = !enLecture;
      if (enLecture) suspendre();
      else jouer();
    });
  }

  // Arrêt sur image pour vérifier un tableau : index.html?visite=5,2500 (tableau 5, à 2,5 s)
  var arret = /^(\d),(\d+)$/.exec(new URLSearchParams(location.search).get('visite') || '');
  if (arret) {
    calme = true;
    montrer(Math.min(TABLEAUX.length, +arret[1]) - 1);
    anims.forEach(function (a) { a.pause(); a.currentTime = +arret[2]; });
    racine.classList.add('pret');
    return;
  }

  montrer(0);
  racine.classList.add('pret');

  if (!calme && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entrees) {
      visible = entrees[0].isIntersecting;
      if (visible && voulu) {
        if (!enLecture && actuel === 0 && reste === DUREE) {
          enLecture = true;
          montrer(0); // rejoue le premier tableau depuis le début
          majPause();
        } else {
          jouer();
        }
      } else if (!visible) {
        suspendre();
      }
    }, { threshold: 0.45 }).observe(racine);
  }
  majPause();
})();
