const test = require('node:test');
const assert = require('node:assert/strict');
const { ajouterAncres, indexRecherche, PAGES } = require('../construire.js');
const { normaliser, chercher } = require('../recherche.js');

test('ajouterAncres : un id lisible sur chaque titre qui n’en a pas, sans doublon', () => {
  const html = '<h2>Comment le bot joue</h2><h3 class="x">Réglages</h3><h2 id="rapporter">Rapporter</h2><h3>Réglages</h3>';
  assert.equal(
    ajouterAncres(html),
    '<h2 id="comment-le-bot-joue">Comment le bot joue</h2><h3 class="x" id="reglages">Réglages</h3><h2 id="rapporter">Rapporter</h2><h3 id="reglages-2">Réglages</h3>'
  );
});

test('indexRecherche : une entrée par page et par section, texte sans balises', () => {
  const index = indexRecherche();
  const pages = new Set(index.map((e) => e.page));
  for (const p of PAGES) assert.ok(pages.has(p.id), `${p.id} absent de l’index`);
  const ravit = index.find((e) => e.page === 'combat' && e.ancre === 'ravitaillement');
  assert.ok(ravit, 'section Pokéballs et ravitaillement indexée');
  assert.match(ravit.texte, /Artisan Spectral/);
  assert.doesNotMatch(ravit.texte, /<|&nbsp;/);
  assert.ok(index.every((e) => e.titre && e.page), 'chaque entrée a un titre');
});

test('normaliser : sans accents, sans majuscules, apostrophes unifiées', () => {
  assert.equal(normaliser('Pokéballs À l’Atelier'), "pokeballs a l'atelier");
});

const INDEX = [
  { page: 'combat', titre: 'Combat', section: '', ancre: '', texte: 'Le combat est le cœur de l’assistant.' },
  { page: 'combat', titre: 'Combat', section: 'Pokéballs et ravitaillement', ancre: 'ravitaillement', texte: 'Il faut le métier Artisan Spectral pour refaire des Balls.' },
  { page: 'farm', titre: 'Farm', section: 'Choisir les groupes', ancre: 'choisir-les-groupes', texte: 'Le bot évite les groupes trop forts et capture parfois une Ball.' },
];

test('chercher : tous les mots doivent être trouvés, accents ignorés', () => {
  const r = chercher(INDEX, 'pokeball artisan');
  assert.equal(r.length, 1);
  assert.equal(r[0].page, 'combat');
  assert.equal(r[0].ancre, 'ravitaillement');
  assert.deepEqual(chercher(INDEX, 'pokeball dragon'), []);
  assert.deepEqual(chercher(INDEX, ' '), []);
});

test('chercher : titre et section passent avant le texte, extrait autour du mot', () => {
  const r = chercher(INDEX, 'ball');
  assert.equal(r[0].ancre, 'ravitaillement', 'le mot est dans le titre de la section');
  assert.match(r[1].extrait, /Ball/);
  assert.ok(r[1].extrait.length <= 160);
  assert.equal(chercher(INDEX, 'groupes', 1).length, 1, 'nombre de résultats limité');
});
