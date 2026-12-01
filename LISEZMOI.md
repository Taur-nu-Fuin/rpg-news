# Sorties JdR — publication via Nextcloud (app Raw)

Version de la page compatible avec une CSP stricte : aucun script ni style en ligne, aucune police externe.
Le dossier publié doit contenir **4 fichiers côte à côte** :

```
index.html   app.js   style.css   sorties.txt
```

Seul `sorties.txt` change à chaque mise à jour du planning.

## Mise en place

1. **Installer l'app** « Raw » (`files_sharing_raw`) depuis l'App Store Nextcloud (compte admin, Nextcloud 32 ou plus).
2. **Créer un dossier** (par ex. `Sorties-JdR`) et y déposer les 4 fichiers.
3. **Partager le dossier par lien public**, sans mot de passe (l'app Raw ignore le mot de passe : la page sera publique pour qui a le lien).
4. Dans la barre latérale du partage, **activer le lien « raw »**, puis menu ⋯ → CSP → **Personnalisé**, et coller :

```
default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; font-src 'self' data:; base-uri 'none'; form-action 'none'
```

   Si l'éditeur impose un `sandbox`, utiliser plutôt :

```
sandbox allow-scripts allow-same-origin; default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; font-src 'self' data:; base-uri 'none'; form-action 'none'
```

   (`allow-same-origin` est indispensable : sans lui, la page ne peut pas lire `sorties.txt`.)
   Si l'app refuse `base-uri` ou `form-action`, les retirer : les directives indispensables sont `script-src`, `style-src` et `connect-src`.

5. **Ouvrir** `https://<votre-nextcloud>/raw/<jeton>/index.html`.
   Garder `/index.html` à la fin de l'adresse : sans lui, les chemins relatifs (`app.js`, `style.css`, `sorties.txt`) pointent au mauvais endroit.

## Mise à jour

Remplacer `sorties.txt` dans le dossier (synchro Nextcloud ou dépôt web).
La page revalide `sorties.txt` à chaque ouverture ; `app.js` et `style.css` peuvent rester en cache environ 5 minutes.

## Si la page reste vide

- Bandeau « Chargement des données… » figé et police à empattements : la CSP par défaut de Raw est toujours active (étape 4).
- Message « Fichier sorties.txt introuvable » : `sorties.txt` absent du dossier, ou `sandbox` sans `allow-same-origin`.
- Dans tous les cas, la console du navigateur (F12) indique la directive CSP en cause.

Testé dans Chrome avec les deux CSP ci-dessus : affichage, frise, filtres et navigation fonctionnent, sans aucune violation CSP.
