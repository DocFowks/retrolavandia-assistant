# Retro Lavandia Assistant — site d'installation

Page d'installation de l'extension (GitHub Pages) et téléchargements (Releases).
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
Il faut GitHub CLI (`gh`) connecté. Tests : `node --test test/publier.test.js`.
