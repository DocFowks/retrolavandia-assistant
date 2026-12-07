#!/usr/bin/env node
/**
 * Dessine les illustrations pixel du site (icônes du wiki, nuages et étoiles de l'accueil) en SVG.
 *
 *   node illustrations/dessiner.js
 *
 * Chaque icône est une grille 16 × 16 de lettres (une lettre = une couleur de PALETTE, « . » =
 * vide). Les couleurs reprennent celles du logo du jeu : or, orange, cramoisi, liseré turquoise,
 * nuages mauves, contour nuit. Les nuages sont tirés d'une graine fixe : même dessin à chaque fois.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const PALETTE = {
  k: '#1b0f26', // contour nuit
  g: '#ffd24a', // or
  o: '#ff8f3a', // orange
  r: '#d8344f', // cramoisi
  d: '#8e1f3a', // cramoisi sombre
  t: '#3cc4c9', // turquoise
  T: '#1f7f8a', // turquoise sombre
  l: '#8f7bb0', // mauve clair
  m: '#5b4a78', // mauve
  M: '#3a2c52', // mauve sombre
  p: '#efe6d2', // parchemin
  P: '#c9b98f', // parchemin ombré
  s: '#c8c3d4', // acier
  S: '#6f6880', // acier sombre
  n: '#9a6338', // bois
  N: '#5e3b21', // bois sombre
  e: '#86d16f', // vert
  E: '#3f8a3a', // vert sombre
  w: '#ffffff',
};

const ICONES = {
  telecharger: [
    '.....kkkkkk.....',
    '.....kggggk.....',
    '.....kgoogk.....',
    '.....kgoogk.....',
    '.....kgoogk.....',
    '..kkkkgoogkkkk..',
    '..kgggoooooggk..',
    '...kgooooooogk..',
    '....kgorrrrok...',
    '.....kgrrrrk....',
    '......kgrrk.....',
    '.kk....kkk....kk',
    '.ktk..........kt',
    '.kTtkkkkkkkkkktT',
    '..kTTTTTTTTTTTTk',
    '...kkkkkkkkkkkk.',
  ],
  lanterne: [
    '......kkkk......',
    '.....kSSSSk.....',
    '......kssk......',
    '....kkkkkkkk....',
    '...kSssssssSk...',
    '...kkkkkkkkkk...',
    '...kgk.kk.kgk...',
    '...kgkkggkkgk...',
    '...kgkgwggkgk...',
    '...kgkgggokgk...',
    '...kgkkookkgk...',
    '...kgk.kk.kgk...',
    '...kkkkkkkkkk...',
    '...kSssssssSk...',
    '....kkkkkkkk....',
    '................',
  ],
  epee: [
    '............kkk.',
    '...........kwsk.',
    '..........kwsSk.',
    '.........kwsSk..',
    '........kwsSk...',
    '.......kwsSk....',
    '..kk..kwsSk.....',
    '..kgkkwsSk......',
    '...kgksSk.......',
    '....kgkk........',
    '...kgkgk........',
    '..kNkkgok.......',
    '.kNnk.kok.......',
    'kNnk...k........',
    'kgk.............',
    '.k..............',
  ],
  pousse: [
    '................',
    '.........kkkk...',
    '.......kkeeeek..',
    '......keeeeeEk..',
    '.kkk.keeeeeEk...',
    'keeekkeeeeEk....',
    'keeeeekeEEk.....',
    '.kEeeekkkk......',
    '..kEEek.........',
    '...kkEk.........',
    '.....kEk........',
    '......kEk.......',
    '......kEk.......',
    '.....kNNNk......',
    '....kNnnnNk.....',
    '....kkkkkkk.....',
  ],
  etoile: [
    '.......kk.......',
    '......kggk......',
    '......kggk......',
    '.....kgggok.....',
    'kkkkkkggggokkkkk',
    'kgggggggwgggoook',
    '.kggggggggggook.',
    '..kogggggggook..',
    '...kooggggook...',
    '...kogggggook...',
    '..kogggkkgggok..',
    '..kogk....kgok..',
    '.kook......kook.',
    '.kok........kok.',
    '.kk..........kk.',
    '................',
  ],
  parchemin: [
    '..kkkkkkkkkkkk..',
    '.kpppppppppppPk.',
    '.kPkkkkkkkkkkPk.',
    '..kppppppppppk..',
    '..kpSSSSSSSppk..',
    '..kppppppppppk..',
    '..kpSSSSSSppPk..',
    '..kppppppppppk..',
    '..kpSSSSSSSppk..',
    '..kppppppprrpk..',
    '..kpSSSSprddrk..',
    '..kppppppkrrk...',
    '.kkkkkkkkkkdk...',
    '.kpppppppppPk...',
    '.kPkkkkkkkkPk...',
    '..kkkkkkkkkk....',
  ],
  cle: [
    '................',
    '...kkkk.........',
    '..kggggk........',
    '.kgokkogk.......',
    '.kgk..kgk.......',
    '.kgk..kgk.......',
    '.kgokkogk.......',
    '..kggggokkkkkkk.',
    '...kkkkgoooooogk',
    '.......kkkkkgook',
    '...........kgok.',
    '...........kgk..',
    '..........kgok..',
    '..........kkkk..',
    '................',
    '................',
  ],
  lune: [
    '.....kkkkk......',
    '...kkgggk.......',
    '..kgggok........',
    '.kgggok.........',
    '.kggok.......k..',
    'kgggok......ktk.',
    'kggok........k..',
    'kggok...........',
    'kggok...........',
    'kgggok.......k..',
    '.kgggok.....ktk.',
    '.kggggokk....k..',
    '..kggggoookkk...',
    '...kkgggggggok..',
    '.....kkkkkkkk...',
    '................',
  ],
  casque: [
    '................',
    '.....kkkkkk.....',
    '...kksssssSkk...',
    '..kswsssssSSSk..',
    '.kswssssssSSSSk.',
    '.kssssssssSSSSk.',
    '.kssssssssSSSSk.',
    '.kkkkkkkkkkkkkk.',
    '.kgggggggggggok.',
    '.kkkkkkkkkkkkkk.',
    '.kssk.kkkk.kSSk.',
    '.kssk.kttk.kSSk.',
    '.kssk..kk..kSSk.',
    '.ksSk......kSSk.',
    '..kk........kk..',
    '................',
  ],
  bouclier: [
    '.kkkkkkkkkkkkkk.',
    '.kggggggggggggk.',
    '.kgrrrrrggrrrgk.',
    '.kgrrrrrggrrrgk.',
    '.kgrrrrrggrrrgk.',
    '.kgggggggggggok.',
    '.kgrrrrrggrrrok.',
    '.kgrrrrrggrrrok.',
    '..kgrrrrggrrok..',
    '..kgdrrrggrdok..',
    '...kgddrggdok...',
    '....kgddggok....',
    '.....kgggok.....',
    '......kgok......',
    '.......kk.......',
    '................',
  ],
  marteau: [
    '...kkkkkkkk.....',
    '..kssssssSSk....',
    '.kwssssssSSSk...',
    '.ksssssssSSSk...',
    '.kkkkkkkkkkk....',
    '......knNk......',
    '......knNk......',
    '......knNk......',
    '......knNk......',
    '......knNk......',
    '......knNk......',
    '......knNk......',
    '......knNk......',
    '......kgok......',
    '......kkkk......',
    '................',
  ],
  sequence: [
    '.....kkkkkk.....',
    '...kktttttTkk...',
    '..ktTkkkkkkTtk..',
    '.ktTk......kk...',
    '.ktk.....kkkkk..',
    'ktTk......kgok..',
    'ktk........kk...',
    'ktk.............',
    '.............ktk',
    '...kk........ktk',
    '..kgok......kTtk',
    '..kkkkk.....ktk.',
    '...kk......kTtk.',
    '..ktTkkkkkkTtk..',
    '...kkTtttttkk...',
    '.....kkkkkk.....',
  ],
  coffre: [
    '..kkkkkkkkkkkk..',
    '.knnnnnnnnnnnNk.',
    'knnnnnnnnnnnnnNk',
    'kNNNNNNNNNNNNNNk',
    'kkkkkkkkkkkkkkkk',
    'kgggggkkkkgggggk',
    'knnnnnkggknnnnNk',
    'knnnnnkgokknnnNk',
    'knnnnnkkkknnnnNk',
    'knnnnnnnnnnnnnNk',
    'kgggggggggggggok',
    'knnnnnnnnnnnnnNk',
    'kNNNNNNNNNNNNNNk',
    'kkkkkkkkkkkkkkkk',
    '................',
    '................',
  ],
  maison: [
    '.......kk.......',
    '......krrk......',
    '.....krrrrk.....',
    '....krrddrrk....',
    '...krrddddrrk...',
    '..krrddddddrrk..',
    '.krrrrrrrrrrrrk.',
    'kkkkkkkkkkkkkkkk',
    '.knnnnnnnnnnnNk.',
    '.knkkkknnkkkknk.',
    '.knkggknnkNNknk.',
    '.knkgoknnkNNknk.',
    '.knkkkknnkNNknk.',
    '.knnnnnnnkNNkNk.',
    'kkkkkkkkkkkkkkkk',
    '.lm.lm......E.E.',
  ],
  engrenage: [
    '......kkkk......',
    '..kk..kssk..kk..',
    '.kssk.kssk.kssk.',
    '.ksskkssssksssk.',
    '..kssssssssssk..',
    '..ksssskkksssk..',
    'kkksssk...ksskkk',
    'kssssk.....kSSSk',
    'kssssk.....kSSSk',
    'kkksssk...kSSkkk',
    '..ksssskkkSSSk..',
    '..kssSSSSSSSSk..',
    '.ksSSkSSSSkSSSk.',
    '.kSSk.kSSk.kSSk.',
    '..kk..kSSk..kk..',
    '......kkkk......',
  ],
  bulle: [
    '..kkkkkkkkkkkk..',
    '.kttttttttttttk.',
    'ktttttttttttttTk',
    'kttkkttkkttkkttk',
    'kttkkttkkttkkTTk',
    'ktttttttttttTTTk',
    'kTtttttttttTTTTk',
    '.kTTTTTTTTTTTTk.',
    '..kkkkTTkkkkkk..',
    '......kTTk......',
    '.......kTk......',
    '........kk......',
    '................',
    '................',
    '................',
    '................',
  ],
  livre: [
    '.kkkkkk..kkkkkk.',
    'kppppppkkppppppk',
    'kpSSSSppppSSSSpk',
    'kppppppkkppppppk',
    'kpSSSSppppSSSSpk',
    'kppppppkkppppppk',
    'kpSSSppppppSSSpk',
    'kppppppkkppppppk',
    'kpSSSSppppSSSSpk',
    'kppppppkkppppppk',
    'kPPPPPPkkPPPPPPk',
    'kkkkkkrrrrkkkkkk',
    '......krdk......',
    '......krdk......',
    '......kk.k......',
    '................',
  ],
  aide: [
    '....kkkkkkk.....',
    '...kgggggggk....',
    '..kggokkkoggk...',
    '..kgok...kogk...',
    '..kkk....kogk...',
    '........kogk....',
    '.......kogk.....',
    '......kogk......',
    '......kgok......',
    '......kkkk......',
    '................',
    '......kkkk......',
    '......kgok......',
    '......kook......',
    '......kkkk......',
    '................',
  ],
};

/** Pur : SVG d'une grille de lettres (un rectangle par case colorée, contours nets). */
function gridToSvg(rows, cell = 1) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const rects = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = row[x];
      if (c === '.' || c === ' ') continue;
      const fill = PALETTE[c];
      if (!fill) throw new Error(`couleur inconnue « ${c} » (ligne ${y + 1})`);
      rects.push(`<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="${fill}"/>`);
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w * cell} ${h * cell}" shape-rendering="crispEdges">${rects.join('')}</svg>\n`;
}

/** Générateur pseudo-aléatoire à graine (mulberry32) : nuages identiques à chaque génération. */
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pur : banc de nuages pixel (grille w × h) façon logo : longues traînées mauves gonflées de
 * quelques bosses, crête claire, ventre sombre souligné d'un liseré turquoise, contour nuit.
 */
function cloudBank(w, h, seed) {
  const rand = rng(seed);
  const solid = Array.from({ length: h }, () => new Array(w).fill(false));
  const fill = (x, y) => {
    if (y >= 1 && y < h - 1 && x >= 1 && x < w - 1) solid[y][x] = true;
  };
  const streaks = Math.max(3, Math.round(w / 16));
  for (let i = 0; i < streaks; i++) {
    const len = 18 + Math.floor(rand() * 34);
    const x0 = Math.floor(rand() * (w - len / 2)) - 4;
    const cy = Math.floor(h * 0.35 + rand() * (h * 0.6 - 3));
    const thick = 1 + Math.floor(rand() * 3);
    for (let x = 0; x < len; x++) {
      const taper = Math.min(x, len - 1 - x);
      const half = Math.min(thick, Math.floor(taper / 2));
      for (let dy = -half; dy <= half; dy++) fill(x0 + x, cy + dy);
    }
    const bumps = 1 + Math.floor(rand() * 3);
    for (let j = 0; j < bumps; j++) {
      const bx = x0 + 4 + rand() * (len - 8);
      const r = 2 + rand() * 3.5;
      for (let y = Math.floor(cy - 2 * r); y <= cy; y++) {
        for (let x = Math.floor(bx - 2 * r); x <= bx + 2 * r; x++) {
          const dx = (x + 0.5 - bx) / 1.5;
          const dy = y + 0.5 - (cy - r * 0.6);
          if (dx * dx + dy * dy <= r * r) fill(x, y);
        }
      }
    }
  }
  const at = (x, y) => y >= 0 && y < h && x >= 0 && x < w && solid[y][x];
  const rows = [];
  for (let y = 0; y < h; y++) {
    let row = '';
    for (let x = 0; x < w; x++) {
      if (!at(x, y)) {
        const edge = at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1);
        row += edge ? (at(x, y - 1) && !at(x, y + 1) ? 't' : 'k') : '.';
        continue;
      }
      if (!at(x, y - 1)) row += 'l';
      else if (!at(x, y + 1)) row += 'M';
      else row += 'm';
    }
    rows.push(row);
  }
  return rows;
}

/** Pur : ciel d'étoiles pixel (croix or et turquoise) sur une grille w × h. */
function starField(w, h, count, seed) {
  const rand = rng(seed);
  const rows = Array.from({ length: h }, () => new Array(w).fill('.'));
  for (let i = 0; i < count; i++) {
    const x = 1 + Math.floor(rand() * (w - 2));
    const y = 1 + Math.floor(rand() * (h - 2));
    const c = rand() < 0.7 ? 'g' : 't';
    rows[y][x] = c;
    if (rand() < 0.35) {
      rows[y - 1][x] = rows[y + 1][x] = rows[y][x - 1] = rows[y][x + 1] = c === 'g' ? 'o' : 'T';
    }
  }
  return rows.map((r) => r.join(''));
}

function main() {
  const root = path.join(__dirname, '..', 'images');
  const icons = path.join(root, 'icones');
  fs.mkdirSync(icons, { recursive: true });
  for (const [name, rows] of Object.entries(ICONES)) {
    if (rows.length !== 16 || rows.some((r) => r.length !== 16)) throw new Error(`icône ${name} : grille 16 × 16 attendue`);
    fs.writeFileSync(path.join(icons, `${name}.svg`), gridToSvg(rows));
  }
  fs.writeFileSync(path.join(root, 'nuages-avant.svg'), gridToSvg(cloudBank(160, 22, 7)));
  fs.writeFileSync(path.join(root, 'nuages-arriere.svg'), gridToSvg(cloudBank(160, 30, 42)));
  fs.writeFileSync(path.join(root, 'etoiles.svg'), gridToSvg(starField(160, 60, 46, 3)));
  console.log(`${Object.keys(ICONES).length} icônes, nuages et étoiles écrits dans ${path.relative(process.cwd(), root)}`);
}

if (require.main === module) main();
module.exports = { gridToSvg, cloudBank, starField, PALETTE, ICONES };
