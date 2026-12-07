const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { resolveLinks, PAGES, GROUPES } = require('../construire.js');
const { captureName } = require('../captures/capturer.js');

const RACINE = path.join(__dirname, '..');
const lire = (id) => fs.readFileSync(path.join(RACINE, 'contenu', `${id}.html`), 'utf8');
const FRAGMENTS = ['accueil', 'wiki-index', ...PAGES.map((p) => p.id)];

test('resolveLinks : pages du wiki, ancres et fichiers du site', () => {
  const html = '<a href="@combat#ravitaillement">x</a><a href="@/wiki/index.html">y</a><img src="@/images/a.png">';
  assert.equal(
    resolveLinks(html, '../'),
    '<a href="../wiki/combat.html#ravitaillement">x</a><a href="../wiki/index.html">y</a><img src="../images/a.png">'
  );
});

test('resolveLinks : une page inconnue arrête la construction', () => {
  assert.throws(() => resolveLinks('<a href="@nimporte">x</a>', ''), /page inconnue : @nimporte/);
});

test('captureName : nom de fichier sans accents', () => {
  assert.equal(captureName('upkeep', 'Hôtel des Ventes'), 'upkeep-hotel-des-ventes');
  assert.equal(captureName('pro', 'Claude Code'), 'pro-claude-code');
  assert.equal(captureName('home'), 'home');
});

test('chaque page du wiki a un fragment et appartient à un groupe', () => {
  const groupees = GROUPES.flatMap((g) => g.pages.map((p) => p.id));
  for (const p of PAGES) {
    assert.ok(fs.existsSync(path.join(RACINE, 'contenu', `${p.id}.html`)), `contenu/${p.id}.html manquant`);
    assert.ok(groupees.includes(p.id), `${p.id} absent du sommaire`);
  }
});

test('les liens internes visent des ancres et des images qui existent', () => {
  for (const id of FRAGMENTS) {
    const html = lire(id);
    for (const [, cible, ancre] of html.matchAll(/href="@([a-z0-9-]+)#([^"]+)"/g)) {
      assert.match(lire(cible), new RegExp(`id="${ancre}"`), `${id} : ancre #${ancre} absente de ${cible}`);
    }
    for (const [, fichier] of html.matchAll(/(?:src|href)="@\/([^"#]+)"/g)) {
      assert.ok(fs.existsSync(path.join(RACINE, fichier)), `${id} : ${fichier} introuvable`);
    }
  }
});

test('la visite guidee de l accueil vise des captures qui existent', () => {
  const html = lire('accueil');
  const images = [...html.matchAll(/data-img="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(images.length, 7);
  for (const f of images) assert.ok(fs.existsSync(path.join(RACINE, f)), `${f} introuvable`);
});
