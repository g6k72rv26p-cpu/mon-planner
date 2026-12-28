# Mon planner

Application personnelle, en HTML, CSS et JavaScript simples. Rien à installer ni à fabriquer :
ouvre `index.html` dans un navigateur.

## Où modifier quoi
- `js/contenu.js` : habitudes et programme de sport de départ, petites actions des mauvais jours,
  étapes et textes du voyage, recettes de départ, rayons des courses et catégories de dépenses.
- `css/style.css` : couleurs, tout en haut du fichier. L'effet de verre (classe `verre`) est réservé
  à ce qui flotte : barre d'onglets, boutons flottants, feuilles.
- `js/ecran-*.js` : un fichier par écran. `js/carte-voyage.js` : dessin de la carte de l'écran Sentier.
  À l'écran, Aujourd'hui s'appelle « Jour », Habitudes « Cahier », le journal « Livre », Sport « Sentier », Repas « Festin » et Finances « Bourse ».
- `js/interface.js` : emojis et petites icônes, en haut du fichier.
- `fonts/` : lettres Cinzel et Alegreya, sous licence libre OFL (textes joints).
- `js/logique.js` : règles de calcul. `js/donnees.js` : enregistrement.

## En ligne
Application publiée par GitHub Pages depuis la branche `main` : https://g6k72rv26p-cpu.github.io/mon-planner/
Une modification de `main` est en ligne une ou deux minutes plus tard. `sw.js` permet l'ouverture hors connexion.
Le code est public, tes données non : elles restent dans le navigateur de chaque appareil.

## Le jeu
`js/contenu-jeu.js` : XP, rangs, équipement, défis et histoire (textes et chiffres à modifier). `js/jeu.js` : règles, `js/ecran-heros.js` : écran Héros, `js/avatar.js` : dessin.
Rien n'est enregistré à part : tout se recalcule depuis les journées notées. Seuls le jour de départ et le tirage des défis sont gardés.

## Calendrier iCloud
Lecture seule, par un petit relais Cloudflare : voir `relais/LISEZMOI.md`. `js/agenda.js` lit les rendez-vous, avec `bibliotheque/ical.js`
(ical.js 2.2.1, licence MPL 2.0 jointe, fichier non modifié). Les rendez-vous ne vont ni dans l'export, ni vers Jarvis.

## Jarvis
`js/jarvis.js` parle à l'API Gemini ou Claude, selon la clé (consigne, outils, règles d'accord, modèles proposés), `js/ecran-jarvis.js` affiche la conversation.
La clé se colle dans Réglages. Elle reste dans le navigateur : ne l'écris jamais dans un fichier de ce dossier.

## Tests
`node --test tests/*.test.js` puis `node tests/ecrans.js` et `node tests/hors-ligne.js` (demandent Playwright).

Ne mets jamais dans ce dossier un export de tes données ni un mot de passe.
