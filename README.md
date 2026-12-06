# Retro Lavandia Assistant — site d'installation

Page d'installation et wiki de l'extension (GitHub Pages), téléchargements (Releases).
Le code de l'extension vit dans un autre dépôt, privé : ici, il n'y a que la page et les paquets.

Pour installer l'extension : ouvre la page GitHub Pages de ce dépôt et suis les quatre étapes.

## Publier une nouvelle version

Dans le dossier du bot, une fois la version montée (`node tools/empaqueter.js --bump`) :

```
node publier.js "<dossier-du-bot>" --essai   # vérifier
node publier.js "<dossier-du-bot>"           # publier
```

Le script crée la Release `v<version>` avec le zip numéroté et une copie
`retrolavandia-assistant.zip` : le bouton du site pointe toujours vers la dernière.
Il faut GitHub CLI (`gh`) connecté.

## Modifier le site et le wiki

Les pages sont générées : on modifie `contenu/*.html` (un fragment par page), `site.css` ou la
liste des pages dans `construire.js`, puis on reconstruit. Ne pas modifier `index.html` ni
`wiki/` à la main.

```
node construire.js                                   # index.html et wiki/*.html
node captures/capturer.js "<dossier-du-bot>"         # captures du panneau (Edge ou Chrome)
node illustrations/dessiner.js                       # icônes, nuages et étoiles en pixel art
node --test test/construire.test.js test/publier.test.js test/recherche.test.js
```

Dans les fragments, `href="@combat#ravitaillement"` vise une page du wiki et `@/images/…` un
fichier du site ; les tests vérifient que chaque lien, ancre et image existe.
Chaque titre h2/h3 reçoit une ancre à la construction, et `wiki/recherche-index.js` (généré) liste
le texte de chaque section pour la barre de recherche du wiki (`recherche.js`, sans serveur).
Les captures chargent les vrais scripts du panneau avec les données de
`captures/donnees-exemple.js` : à relancer quand le panneau change.
Polices : Pixelify Sans et Atkinson Hyperlegible (licence SIL OFL), hébergées dans `polices/`.
