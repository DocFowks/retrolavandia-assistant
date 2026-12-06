#!/usr/bin/env node
/**
 * Construit le site : l'accueil (index.html) et les pages du wiki (wiki/*.html) à partir des
 * fragments de contenu/, dans un gabarit commun (en-tête, sommaire, pied de page).
 *
 *   node construire.js
 *
 * Pour ajouter une page : un fragment contenu/<page>.html, puis une ligne dans PAGES.
 * Liens internes dans les fragments : href="@<page>" (remplacé par le bon chemin).
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = __dirname;

/** Pages du wiki, dans l'ordre du sommaire. */
const GROUPES = [
  {
    titre: 'Commencer',
    pages: [
      { id: 'installer', titre: 'Installer et mettre à jour', icone: 'telecharger', resume: 'Chrome, Edge, Brave ou Opera, en quatre étapes.' },
      { id: 'premiers-pas', titre: 'Premiers pas', icone: 'lanterne', resume: 'Le panneau, le choix du mode et la touche F8.' },
    ],
  },
  {
    titre: 'Les modes',
    pages: [
      { id: 'combat', titre: 'Combat', icone: 'epee', resume: 'Placement, sorts, défis, capture et Pokéballs.' },
      { id: 'recolte', titre: 'Récolte', icone: 'pousse', resume: 'Ressources, patrouille et métiers de récolte.' },
      { id: 'farm', titre: 'Farm', icone: 'etoile', resume: 'Choisir les groupes, survivre, changer de carte.' },
      { id: 'quetes', titre: 'Quêtes', icone: 'parchemin', resume: 'L’histoire principale d’abord, donjons compris.' },
      { id: 'donjons', titre: 'Donjons', icone: 'cle', resume: 'Entrée, clés, passeur et salles enchaînées.' },
      { id: 'songes', titre: 'Songes infinis', icone: 'lune', resume: 'Portails, faveurs et marché du Gobelin.' },
      { id: 'gladiatrool', titre: 'Gladiatrool', icone: 'bouclier', resume: 'Paliers, Incarnation, toniques et jetons.' },
      { id: 'metiers', titre: 'Métiers', icone: 'marteau', resume: 'Fabriquer chez le maître du métier.' },
      { id: 'sequence', titre: 'Séquence', icone: 'sequence', resume: 'Enchaîner plusieurs modes tout seul.' },
    ],
  },
  {
    titre: 'Réglages et outils',
    pages: [
      { id: 'entretien', titre: 'Entretien et équipe', icone: 'coffre', resume: 'Almanax, coffre, HDV, équipe et sorts.' },
      { id: 'pension', titre: 'Pension et thèmes', icone: 'maison', resume: 'Le petit jeu du panneau et ses thèmes.' },
      { id: 'avance', titre: 'Réglages avancés', icone: 'engrenage', resume: 'IA de combat, garde-fous, alertes, profils.' },
      { id: 'journal', titre: 'Journal et situations', icone: 'livre', resume: 'Lire ce que fait le bot et signaler une erreur.' },
      { id: 'claude-code', titre: 'Claude Code', icone: 'bulle', resume: 'Piloter et corriger le bot avec une IA.' },
      { id: 'depannage', titre: 'Dépannage', icone: 'aide', resume: 'Le panneau n’apparaît pas, le bot reste bloqué…' },
    ],
  },
];

const PAGES = GROUPES.flatMap((g) => g.pages);

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Pur : remplace les liens « @page » et « @/chemin » par des chemins relatifs à la page. */
function resolveLinks(html, base) {
  return html
    .replace(/href="@\/([^"]*)"/g, (_, p) => `href="${base}${p}"`)
    .replace(/href="@([a-z0-9-]+)(#[^"]*)?"/g, (_, id, hash = '') => {
      if (!PAGES.some((p) => p.id === id)) throw new Error(`lien vers une page inconnue : @${id}`);
      return `href="${base}wiki/${id}.html${hash}"`;
    })
    .replace(/src="@\/([^"]*)"/g, (_, p) => `src="${base}${p}"`);
}

function head({ titre, description, base }) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titre)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0d0817">
<link rel="icon" href="${base}icon128.png">
<link rel="preload" href="${base}polices/pixelify-sans-normal-400-700-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}polices/polices.css">
<link rel="stylesheet" href="${base}site.css">
</head>`;
}

function barre(base, actif) {
  const lien = (href, texte, id) => `<a href="${href}"${actif === id ? ' aria-current="page"' : ''}>${texte}</a>`;
  return `<header class="barre">
  <a class="marque" href="${base}index.html"><img src="${base}images/icones/lanterne.svg" alt="" width="28" height="28">RL Assistant</a>
  <nav class="barre-liens" aria-label="Site">
    ${lien(`${base}index.html#installer`, 'Installer', 'installer')}
    ${lien(`${base}wiki/index.html`, 'Wiki', 'wiki')}
    <a href="#" data-versions>Versions</a>
  </nav>
  <a class="bouton bouton-petit" href="#" data-telecharger>Télécharger</a>
</header>`;
}

function pied(base) {
  return `<footer class="pied">
  <p>Retro Lavandia Assistant est un projet de fan, sans lien avec les créateurs de Retro Lavandia.
    Les icônes et les nuages sont dessinés pour ce site.</p>
  <p><a href="${base}wiki/index.html">Wiki</a> <a href="#" data-versions>Toutes les versions</a></p>
</footer>
<script src="${base}site.js"></script>
</body>
</html>
`;
}

function sommaire(base, actif) {
  const groupes = GROUPES.map(
    (g) => `<p class="sommaire-groupe">${esc(g.titre)}</p>
    <ul>${g.pages
      .map(
        (p) => `
      <li><a href="${base}wiki/${p.id}.html"${p.id === actif ? ' aria-current="page"' : ''}><img src="${base}images/icones/${p.icone}.svg" alt="" width="20" height="20">${esc(p.titre)}</a></li>`
      )
      .join('')}
    </ul>`
  );
  return `<details class="sommaire" open>
  <summary>Sommaire du wiki</summary>
  <nav aria-label="Wiki">
    <a class="sommaire-accueil${actif === 'index' ? ' actif' : ''}" href="${base}wiki/index.html">Accueil du wiki</a>
    ${groupes.join('\n    ')}
  </nav>
</details>`;
}

/** Page précédente / suivante dans l'ordre du sommaire. */
function voisins(base, id) {
  const i = PAGES.findIndex((p) => p.id === id);
  const prev = PAGES[i - 1];
  const next = PAGES[i + 1];
  const lien = (p, sens) =>
    p ? `<a class="voisin voisin-${sens}" href="${base}wiki/${p.id}.html"><span>${sens === 'prec' ? 'Page précédente' : 'Page suivante'}</span>${esc(p.titre)}</a>` : '<span></span>';
  return `<nav class="voisins" aria-label="Pages voisines">${lien(prev, 'prec')}${lien(next, 'suiv')}</nav>`;
}

function readFragment(name) {
  const file = path.join(ROOT, 'contenu', `${name}.html`);
  if (!fs.existsSync(file)) throw new Error(`fragment manquant : contenu/${name}.html`);
  return fs.readFileSync(file, 'utf8').trim();
}

function pageWiki(p) {
  const base = '../';
  const corps = resolveLinks(readFragment(p.id), base);
  return `${head({ titre: `${p.titre} — Wiki RL Assistant`, description: p.resume, base })}
<body class="page-wiki">
${barre(base, 'wiki')}
<div class="wiki">
${sommaire(base, p.id)}
<main class="article" id="contenu">
  <header class="article-tete">
    <img class="article-icone" src="${base}images/icones/${p.icone}.svg" alt="" width="64" height="64">
    <div>
      <h1>${esc(p.titre)}</h1>
      <p class="article-resume">${esc(p.resume)}</p>
    </div>
  </header>
${corps}
${voisins(base, p.id)}
</main>
</div>
${pied(base)}`;
}

function wikiIndex() {
  const base = '../';
  const groupes = GROUPES.map(
    (g) => `<section class="carte-groupe">
    <h2>${esc(g.titre)}</h2>
    <ul class="liste-pages">${g.pages
      .map(
        (p) => `
      <li><a href="${base}wiki/${p.id}.html"><img src="${base}images/icones/${p.icone}.svg" alt="" width="40" height="40"><strong>${esc(p.titre)}</strong><span>${esc(p.resume)}</span></a></li>`
      )
      .join('')}
    </ul>
  </section>`
  );
  return `${head({ titre: 'Wiki — Retro Lavandia Assistant', description: 'Tout sur Retro Lavandia Assistant : installation, panneau, modes et réglages.', base })}
<body class="page-wiki">
${barre(base, 'wiki')}
<div class="wiki">
${sommaire(base, 'index')}
<main class="article" id="contenu">
  <header class="article-tete">
    <img class="article-icone" src="${base}images/icones/livre.svg" alt="" width="64" height="64">
    <div>
      <h1>Le wiki</h1>
      <p class="article-resume">Tout ce que fait l’assistant, onglet par onglet, avec les réglages qui comptent.</p>
    </div>
  </header>
${resolveLinks(readFragment('wiki-index'), base)}
  ${groupes.join('\n  ')}
</main>
</div>
${pied(base)}`;
}

function accueil() {
  const base = '';
  return `${head({ titre: 'Retro Lavandia Assistant — extension pour Retro Lavandia MMO', description: 'Installer l’extension Retro Lavandia Assistant et apprendre à s’en servir.', base })}
<body class="page-accueil">
${barre(base, 'accueil')}
${resolveLinks(readFragment('accueil'), base)}
${pied(base)}`;
}

function main() {
  fs.mkdirSync(path.join(ROOT, 'wiki'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'index.html'), accueil());
  fs.writeFileSync(path.join(ROOT, 'wiki', 'index.html'), wikiIndex());
  for (const p of PAGES) fs.writeFileSync(path.join(ROOT, 'wiki', `${p.id}.html`), pageWiki(p));
  console.log(`index.html, wiki/index.html et ${PAGES.length} pages du wiki construits.`);
}

if (require.main === module) main();
module.exports = { resolveLinks, PAGES, GROUPES };
