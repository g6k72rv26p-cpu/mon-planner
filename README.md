# Mon planner

Application personnelle, en HTML, CSS et JavaScript simples. Rien à installer ni à fabriquer :
ouvre `index.html` dans un navigateur.

## Où modifier quoi
- `js/contenu.js` : habitudes de départ et petites actions des mauvais jours.
- `css/style.css` : couleurs, tout en haut du fichier. L'effet de verre (classe `verre`) est réservé
  à ce qui flotte : barre d'onglets, boutons flottants, feuilles.
- `js/ecran-*.js` : un fichier par écran.
- `js/logique.js` : règles de calcul. `js/donnees.js` : enregistrement.

## Tests
`node --test tests/logique.test.js` puis `node tests/ecrans.js` (demande Playwright).

Ne mets jamais dans ce dossier un export de tes données ni un mot de passe.
