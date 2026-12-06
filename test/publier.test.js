const test = require('node:test');
const assert = require('node:assert/strict');
const { extractNotes, notesSince } = require('../publier.js');

const CHANGELOG = `# Journal des changements

<!-- dernier commit : abc -->

## 1.2.2 — 2026-12-05

- Donjons : le bot passe les écrans « Suivant » (f9953f4)

## 1.2.1 — 2026-12-05

- Mode Quêtes : quête principale d'abord (2eef4ce)
- Lancer-Claude.bat : trouve Claude Code (b5336af)
`;

test('extractNotes : seulement la section demandée, sans les hash de commit', () => {
  assert.deepEqual(extractNotes(CHANGELOG, '1.2.2'), ['- Donjons : le bot passe les écrans « Suivant »']);
  assert.deepEqual(extractNotes(CHANGELOG, '1.2.1'), [
    "- Mode Quêtes : quête principale d'abord",
    '- Lancer-Claude.bat : trouve Claude Code',
  ]);
  assert.deepEqual(extractNotes(CHANGELOG, '1.2'), [], 'pas de correspondance partielle');
  assert.deepEqual(extractNotes(CHANGELOG.replace(/\n/g, '\r\n'), '1.2.2').length, 1, 'fins de ligne Windows');
  assert.deepEqual(extractNotes('', '1.0.0'), []);
});

test('notesSince : toutes les versions après la dernière publiée, la plus récente d’abord', () => {
  const log = [
    '## 1.2.10 — 2026-12-06', '', '- Dix (ccc0010)', '',
    '## 1.2.9 — 2026-12-06', '', '- Neuf (ccc0009)', '',
    '## 1.2.2 — 2026-12-05', '', '- Deux (ccc0002)', '',
    '## 1.2.1 — 2026-12-05', '', '- Un (ccc0001)', '',
  ].join('\n');
  assert.deepEqual(notesSince(log, '1.2.1', '1.2.10'), ['- Dix', '- Neuf', '- Deux']);
  assert.deepEqual(notesSince(log, '1.2.2', '1.2.9'), ['- Neuf'], '1.2.10 > 1.2.9 : comparaison nombre par nombre');
  assert.deepEqual(notesSince(log, '1.2.10', '1.2.10'), [], 'rien de neuf');
  assert.deepEqual(notesSince(log, null, '1.2.2'), ['- Deux'], 'sans version publiée : la version seule');
});
