#!/usr/bin/env node
/**
 * Photographie le panneau de l'extension, onglet par onglet, hors du jeu.
 *
 *   node captures/capturer.js <dossier-du-bot> [dossier-de-sortie]
 *   (ou RLBOT_DIR ; sortie par défaut : images/panneau ; navigateur : NAVIGATEUR=chemin)
 *
 * Charge les vrais scripts de l'extension (ordre du manifest, sans main.js qui attend le jeu)
 * et sa feuille de style dans une page locale, ajoute les données d'exemple de
 * donnees-exemple.js, puis Edge ou Chrome sans fenêtre prend une image par onglet.
 * Une erreur JavaScript dans la page est signalée et arrête le script.
 */
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

/** Captures : onglet, et section à amener en haut (titre tel qu'affiché dans le panneau). */
const CAPTURES = [
  ['home'], ['combat'], ['combat', 'Pokéballs'], ['gather'], ['farm'], ['quests'],
  ['gladia'], ['gladia', 'Réglages'], ['dungeon'], ['dungeon', 'Songes infinis'], ['craft'],
  ['fm'], ['fm', 'Concasseur'],
  ['upkeep'], ['upkeep', 'Hôtel des Ventes'],
  ['pro'], ['pro', 'Séquence'], ['pro', 'Garde-fous'], ['pro', 'Alertes'], ['pro', 'Claude Code'],
  ['pro', 'Raccourcis clavier'], ['pension'], ['pension', 'Teintes'], ['logs'],
];

/**
 * Grand format : nom du fichier, onglet (vide = écran d'accueil du thème), thème. Le panneau
 * est pris en taille « large » (780 × 680).
 */
const GRANDES = [
  ['grand-atelier', 'home', 'atelier'],
  ['grand-grimoire', 'quests', 'grimoire'],
  ['grand-terminal', 'combat', 'terminal'],
  ['grand-jardin', '', 'jardin'],
  ['grand-vitrail', 'pension', 'vitrail'],
];
const GRAND_W = 812;
const GRAND_H = 712;
const GRAND_SCALE = 2; // ×2 : net sur les écrans haute densité (×1,5 était flou)

/** Pur : nom de fichier d'une capture (« pro-claude-code »). */
function captureName(tab, section) {
  const slug = (section || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return slug ? `${tab}-${slug}` : tab;
}
const WIDTH = 384;
const HEIGHT = 600;
const SCALE = 2;

function fail(msg) {
  console.error(`Erreur : ${msg}`);
  process.exit(1);
}

/** Premier navigateur Chromium trouvé (NAVIGATEUR, puis Edge et Chrome aux emplacements habituels). */
function findBrowser() {
  const env = process.env;
  const candidates = [
    env.NAVIGATEUR,
    path.join(env['PROGRAMFILES(X86)'] || '', 'Microsoft/Edge/Application/msedge.exe'),
    path.join(env.PROGRAMFILES || '', 'Microsoft/Edge/Application/msedge.exe'),
    path.join(env.PROGRAMFILES || '', 'Google/Chrome/Application/chrome.exe'),
    path.join(env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ];
  return candidates.find((p) => p && fs.existsSync(p)) || null;
}

/** Pur : page HTML qui charge les scripts de l'extension puis les données d'exemple. */
function buildPage({ css, scripts, sample }) {
  const tags = scripts.map((s) => `<script src="${s}"></script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8">
<link rel="stylesheet" href="${css}">
<style>
  html, body { margin: 0; background: #07050c; }
  #rlbot-panel { top: 16px !important; left: 16px !important; right: auto !important; }
  #erreurs { position: fixed; bottom: 0; left: 0; right: 0; color: #f66; font: 12px monospace; }
</style>
<script>
  window.__erreurs = [];
  window.addEventListener('error', (e) => {
    window.__erreurs.push(String(e.message) + ' @ ' + (e.filename || '').split('/').pop() + ':' + e.lineno);
  });
</script>
</head><body>
${tags}
<script src="${sample}"></script>
<script>
  try {
    const [tab, section, skin, size] = decodeURIComponent(location.hash.slice(1)).split('~');
    if (skin) RLBot.pension.get().skins.active = skin;
    if (size) RLBot.config.panelSize = size;
    RLBot.goals?.tick?.(RLBot.bridge, RLBot.config, Date.now());
    RLBot.ui.init();
    const btn = tab && document.querySelector('#rlbot-panel [data-tab="' + tab + '"]');
    if (btn) btn.click();
    if (section) {
      const body = document.querySelector('#rlbot-panel .rlb-body');
      const own = (n) => [...n.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').replace(/^[−-]\s*/, '').trim();
      const target = [...body.querySelectorAll('*')].find((n) => own(n) === section);
      if (!target) throw new Error('section introuvable : ' + section);
      body.scrollTop = target.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 8;
    }
  } catch (e) {
    window.__erreurs.push(String(e && e.stack || e));
  }
  const box = document.createElement('pre');
  box.id = 'erreurs';
  box.textContent = window.__erreurs.join('\\n');
  if (window.__erreurs.length) box.setAttribute('data-erreur', '1');
  document.body.appendChild(box);
</script>
</body></html>`;
}

function main() {
  const args = process.argv.slice(2);
  const botDir = path.resolve(args[0] || process.env.RLBOT_DIR || fail('indique le dossier du bot.'));
  const outDir = path.resolve(args[1] || path.join(__dirname, '..', 'images', 'panneau'));
  const manifestPath = path.join(botDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) fail(`manifest.json introuvable dans ${botDir}`);
  const browser = findBrowser() || fail('aucun navigateur Edge/Chrome trouvé (variable NAVIGATEUR).');

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const main = manifest.content_scripts.find((c) => c.world === 'MAIN') || manifest.content_scripts[0];
  const url = (p) => pathToFileURL(path.join(botDir, p)).href;
  const html = buildPage({
    css: url((main.css && main.css[0]) || 'styles/ui.css'),
    scripts: main.js.filter((s) => !/(^|\/)main\.js$/.test(s)).map(url),
    sample: pathToFileURL(path.join(__dirname, 'donnees-exemple.js')).href,
  });

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rlbot-captures-'));
  const page = path.join(tmp, 'panneau.html');
  fs.writeFileSync(page, html, 'utf8');
  fs.mkdirSync(outDir, { recursive: true });

  const common = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
    `--user-data-dir=${path.join(tmp, 'profil')}`, '--virtual-time-budget=3000'];
  try {
    const shoot = (name, hash, w, h, scale) => {
      const target = `${pathToFileURL(page).href}#${encodeURIComponent(hash)}`;
      const dom = execFileSync(browser, [...common, `--window-size=${w},${h}`, '--dump-dom', target], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
      const err = dom.match(/<pre id="erreurs" data-erreur="1">([\s\S]*?)<\/pre>/);
      if (err) fail(`capture ${name} : ${err[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')}`);
      const file = path.join(outDir, `${name}.png`);
      execFileSync(browser, [...common, `--window-size=${w},${h}`, `--force-device-scale-factor=${scale}`,
        `--screenshot=${file}`, target], { stdio: 'ignore' });
      console.log(`${name.padEnd(24)} → ${path.relative(process.cwd(), file)}`);
    };
    for (const [tab, section] of CAPTURES) shoot(captureName(tab, section), `${tab}~${section || ''}~~compact`, WIDTH, HEIGHT, SCALE);
    for (const [name, tab, skin] of GRANDES) shoot(name, `${tab}~~${skin}~large`, GRAND_W, GRAND_H, GRAND_SCALE);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (require.main === module) main();
module.exports = { buildPage, captureName, CAPTURES, GRANDES };
