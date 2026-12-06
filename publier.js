#!/usr/bin/env node
/**
 * Publie une version de l'extension sur la page Releases de ce dépôt.
 *
 *   node publier.js <dossier-du-bot> [--essai]
 *   (ou variable d'environnement RLBOT_DIR à la place du dossier)
 *
 * Lit la version dans <dossier-du-bot>/manifest.json, prend le paquet
 * dist/retrolavandia-assistant-<version>.zip (créé par `node tools/empaqueter.js --bump`)
 * et les notes de cette version dans CHANGELOG.md, puis crée la Release « v<version> » avec
 * deux fichiers : le zip numéroté et une copie nommée retrolavandia-assistant.zip, que le
 * bouton du site télécharge toujours (lien « latest »).
 *
 * --essai : affiche ce qui serait publié, sans rien envoyer.
 * Nécessite GitHub CLI (`gh`) connecté. Ne touche jamais au dossier cle/ du bot.
 */
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const STABLE_NAME = 'retrolavandia-assistant.zip';

/** Pur : lignes de notes de la section « ## <version> » du CHANGELOG (sans les hash de commit). */
function extractNotes(changelog, version) {
  const lines = String(changelog || '').split(/\r?\n/);
  const start = lines.findIndex((l) => l.startsWith(`## ${version} `) || l.trim() === `## ${version}`);
  if (start < 0) return [];
  const out = [];
  for (const l of lines.slice(start + 1)) {
    if (l.startsWith('## ')) break;
    if (l.startsWith('- ')) out.push(l.replace(/\s*\([0-9a-f]{7}\)\s*$/, ''));
  }
  return out;
}

function compareVersions(a, b) {
  const pa = String(a).split('.').map(Number);
  const pb = String(b).split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d < 0 ? -1 : 1;
  }
  return 0;
}

/**
 * Pur : notes de toutes les versions depuis `after` (exclue) jusqu'à `upTo` (incluse),
 * la plus récente d'abord. Sans `after` (aucune Release) : les notes de `upTo` seules.
 */
function notesSince(changelog, after, upTo) {
  if (!after) return extractNotes(changelog, upTo);
  const versions = [...String(changelog || '').matchAll(/^## (\d+\.\d+\.\d+)\b/gm)].map((m) => m[1]);
  return versions
    .filter((v) => compareVersions(v, after) > 0 && compareVersions(v, upTo) <= 0)
    .sort((a, b) => compareVersions(b, a))
    .flatMap((v) => extractNotes(changelog, v));
}

/** Dernière version publiée (Release « latest »), ou null. */
function lastPublished() {
  try {
    const tag = gh(['release', 'view', '--json', 'tagName', '-q', '.tagName'], { quiet: true }).trim();
    return /^v?\d+\.\d+\.\d+$/.test(tag) ? tag.replace(/^v/, '') : null;
  } catch {
    return null;
  }
}

function fail(msg) {
  console.error(`Erreur : ${msg}`);
  process.exit(1);
}

function gh(args, opts = {}) {
  return execFileSync('gh', args, { cwd: __dirname, encoding: 'utf8', stdio: opts.quiet ? 'pipe' : 'inherit' });
}

function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--essai');
  const botDir = args.find((a) => !a.startsWith('--')) || process.env.RLBOT_DIR;
  if (!botDir) fail('indique le dossier du bot : node publier.js <dossier-du-bot> (ou RLBOT_DIR).');

  const manifestPath = path.join(botDir, 'manifest.json');
  if (!fs.existsSync(manifestPath)) fail(`manifest.json introuvable dans ${botDir}`);
  const version = JSON.parse(fs.readFileSync(manifestPath, 'utf8')).version;
  if (!/^\d+\.\d+\.\d+$/.test(version || '')) fail(`version illisible dans manifest.json : ${version}`);

  const zip = path.join(botDir, 'dist', `retrolavandia-assistant-${version}.zip`);
  if (!fs.existsSync(zip)) fail(`paquet absent : ${zip}. Lance d'abord « node tools/empaqueter.js » dans le bot.`);

  const changelogPath = path.join(botDir, 'CHANGELOG.md');
  const previous = lastPublished();
  const notes = fs.existsSync(changelogPath) ? notesSince(fs.readFileSync(changelogPath, 'utf8'), previous, version) : [];
  const body = notes.length ? notes.join('\n') : `- Version ${version}`;
  const tag = `v${version}`;

  console.log(`Dernière publiée : ${previous ? `v${previous}` : 'aucune'}`);
  console.log(`Version : ${tag}\nPaquet  : ${zip} (${Math.round(fs.statSync(zip).size / 1024)} Ko)\nNotes   :\n${body}`);
  if (dryRun) {
    console.log('\n(essai : rien n’a été publié)');
    return;
  }

  try {
    gh(['release', 'view', tag], { quiet: true });
    fail(`la Release ${tag} existe déjà. Monte la version du bot avant de republier.`);
  } catch (e) {
    if (e.status === undefined) throw e; // gh absent : execFileSync lève sans code de sortie
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rlbot-release-'));
  try {
    const stable = path.join(tmp, STABLE_NAME);
    const notesFile = path.join(tmp, 'notes.md');
    fs.copyFileSync(zip, stable);
    fs.writeFileSync(notesFile, body + '\n', 'utf8');
    gh(['release', 'create', tag, zip, stable, '--title', `Version ${version}`, '--notes-file', notesFile, '--latest']);
    console.log(`\nPubliée : ${tag}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (require.main === module) main();
module.exports = { extractNotes, notesSince };
