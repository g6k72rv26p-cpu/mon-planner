// Le jeu : textes et chiffres. Tout est recalculé depuis tes journées, donc changer un nombre ici ne perd rien.
// Idées, avatar et histoire repris de ton « Sentier de la Comté ».
globalThis.ContenuJeu = {
  xp: { habitude: 5, livre: 10, nuit: 5, longueNuit: 10, cuisine: 10, petiteAction: 5, gue: 8, defi: 10, quete: 15 },
  seance: { min: 5, max: 20 }, // 1 XP par minute, entre ces deux bornes
  plafondCompetence: 30, // par compétence et par jour
  plafondJour: 80,
  pagesMin: 20, // caractères d'une page du Livre pour qu'elle compte
  niveauMax: 30,
  regularite: { jours: 5, sur: 7 }, // journées réussies demandées pour monter de niveau
  auberge: { depart: 1, tousLes: 7, max: 3 },
  absence: 3, // jours sans rien avant le message de reprise
  gueAvance: 13, // on prévoit le Gué au plus 13 jours à l'avance

  competences: [
    { id: "endurance", nom: "Endurance", emoji: "🥾", aide: "Marche, course, vélo" },
    { id: "force", nom: "Force", emoji: "🛡️", aide: "Étirements, yoga, mobilité" },
    { id: "festin", nom: "Festin", emoji: "🍞", aide: "Repas cuisinés" },
    { id: "repos", nom: "Repos", emoji: "🌙", aide: "Nuits notées, le Gué" },
    { id: "volonte", nom: "Volonté", emoji: "✨", aide: "Habitudes" },
    { id: "sagesse", nom: "Sagesse", emoji: "📜", aide: "Pages du Livre" },
  ],
  // Compétence des habitudes de départ. Les autres se choisissent dans le Cahier.
  competenceDepart: { eau: "festin", bouger: "endurance", journal: "sagesse" },

  rangs: [
    { nom: "Villageois", niveau: 1 }, { nom: "Voyageur", niveau: 3 }, { nom: "Éclaireur", niveau: 8 },
    { nom: "Rôdeur", niveau: 15 }, { nom: "Chevalier", niveau: 23 }, { nom: "Héros", niveau: 32 },
  ],
  equipement: [
    { id: "baton", nom: "Bâton de marche", competence: "endurance", niveau: 2 },
    { id: "bottes", nom: "Bottes de coureur", competence: "endurance", niveau: 4 },
    { id: "brassards", nom: "Brassards de cuir", competence: "force", niveau: 2 },
    { id: "bouclier", nom: "Bouclier rond", competence: "force", niveau: 4 },
    { id: "epee", nom: "Épée courte", competence: "force", niveau: 6 },
    { id: "sac", nom: "Sac de voyage", competence: "festin", niveau: 2 },
    { id: "lanterne", nom: "Lanterne", competence: "repos", niveau: 2 },
    { id: "bourse", nom: "Bourse", competence: "volonte", niveau: 2 },
    { id: "broche", nom: "Broche-étoile", competence: "volonte", niveau: 4 },
    { id: "cape", nom: "Cape du sage", competence: "sagesse", niveau: 3 },
    { id: "bonnet", nom: "Écharpe du pèlerin", semaines: 1 },
  ],

  // Trois défis tirés chaque lundi, de familles différentes.
  // mesure : habitudes, cuisines, livre, humeur, nuits, nuits7, minuit, seances, endurance (minutes), force, actifs
  defis: [
    { id: "d01", famille: "festin", competence: "festin", nom: "Cuisiner 2 repas", mesure: "cuisines", but: 2 },
    { id: "d02", famille: "festin", competence: "festin", nom: "Cuisiner 4 repas", mesure: "cuisines", but: 4 },
    { id: "d03", famille: "sentier", competence: "endurance", nom: "30 minutes de marche, course ou vélo", mesure: "endurance", but: 30 },
    { id: "d04", famille: "sentier", competence: "endurance", nom: "45 minutes de marche, course ou vélo", mesure: "endurance", but: 45 },
    { id: "d05", famille: "sentier", competence: "endurance", nom: "2 séances, toutes activités", mesure: "seances", but: 2 },
    { id: "d06", famille: "sentier", competence: "force", nom: "2 séances d'étirements, yoga ou mobilité", mesure: "force", but: 2 },
    { id: "d07", famille: "repos", competence: "repos", nom: "Noter 4 nuits", mesure: "nuits", but: 4 },
    { id: "d08", famille: "repos", competence: "repos", nom: "3 nuits d'au moins 7 heures", mesure: "nuits7", but: 3 },
    { id: "d09", famille: "repos", competence: "repos", nom: "Couché avant minuit, 3 soirs", mesure: "minuit", but: 3 },
    { id: "d10", famille: "livre", competence: "sagesse", nom: "Écrire 2 pages du Livre", mesure: "livre", but: 2 },
    { id: "d11", famille: "livre", competence: "sagesse", nom: "Écrire 3 pages du Livre", mesure: "livre", but: 3 },
    { id: "d12", famille: "livre", competence: "sagesse", nom: "Noter ton humeur 4 jours", mesure: "humeur", but: 4 },
    { id: "d13", famille: "cahier", competence: "volonte", nom: "Cocher 8 cases du Cahier", mesure: "habitudes", but: 8 },
    { id: "d14", famille: "cahier", competence: "volonte", nom: "Cocher 12 cases du Cahier", mesure: "habitudes", but: 12 },
    { id: "d15", famille: "cahier", competence: "volonte", nom: "4 journées réussies", mesure: "actifs", but: 4 },
  ],

  // Un chapitre par mois. Une quête reste ouverte même quand le chapitre suivant arrive.
  chapitres: [
    { acte: "Acte I", lieu: "Les Prés de l'Aube",
      texte: "Le village dort encore quand tu refermes la porte derrière toi. Le sac est léger, les bottes un peu raides. Personne ne te demande d'aller loin aujourd'hui : seulement de sortir, et de revenir un peu plus fort que tu n'es parti. Au bord des prés, quelque chose remue dans les haies.",
      quetes: [
        { id: "c1q1", nom: "Chasser le Grignoteur des Haies", texte: "Il fuit l'odeur d'un vrai repas. Cuisine.", competence: "festin", mesure: "cuisines", but: 6 },
        { id: "c1q2", nom: "Percer la Brume-Paresse", texte: "Elle s'épaissit quand on reste assis. Bouge, même un peu.", competence: "endurance", mesure: "seances", but: 6 },
        { id: "c1q3", nom: "Ouvrir le Livre", texte: "Le voyage commence par un récit. Écris tes premières pages.", competence: "sagesse", mesure: "livre", but: 5 },
      ] },
    { acte: "Acte II", lieu: "La Forêt des Murmures",
      texte: "Sous les grands arbres, la lumière tombe en flaques. Le soir, des silhouettes filent entre les troncs avec des sacs fumants qui sentent trop bon. Et quand la nuit avance, une voix douce te souffle de rester éveillé « encore un peu ». Ici, l'ennemi ne frappe pas : il tente.",
      quetes: [
        { id: "c2q1", nom: "Fermer la porte aux Coursiers de l'Ombre", texte: "Chaque repas cuisiné les fait reculer d'un pas.", competence: "festin", mesure: "cuisines", but: 8 },
        { id: "c2q2", nom: "Dissiper le Spectre de Minuit", texte: "Il se nourrit de tes heures de sommeil. Couche-toi avant lui.", competence: "repos", mesure: "minuit", but: 8 },
        { id: "c2q3", nom: "Tenir le cahier de route", texte: "Un rôdeur note tout. Coche tes cases.", competence: "volonte", mesure: "habitudes", but: 25 },
      ] },
    { acte: "Acte III", lieu: "Les Collines Ventées",
      texte: "Le sentier monte. Le vent pousse dans le dos, puis en plein visage. Sur la crête, un troll de pierre bâille, assis en travers du chemin depuis si longtemps que la mousse lui pousse sur les épaules. Il ne se bat pas. Il attend que tu t'assoies à côté de lui.",
      quetes: [
        { id: "c3q1", nom: "Faire lever le Troll", texte: "Il ne supporte pas les marcheurs. Accumule les minutes.", competence: "endurance", mesure: "endurance", but: 150 },
        { id: "c3q2", nom: "Forger le dos et le ventre", texte: "Étirements, yoga, mobilité : un corps solide pour les côtes.", competence: "force", mesure: "force", but: 6 },
        { id: "c3q3", nom: "Le feu du soir", texte: "Note ton humeur, honnêtement, comme on raconte sa journée au coin du feu.", competence: "sagesse", mesure: "humeur", but: 12 },
      ] },
    { acte: "Acte IV", lieu: "Le Marais des Tentations",
      texte: "L'eau stagnante reflète des lumières sucrées qui dansent juste hors de portée. Chaque feu-follet promet « juste un, ce soir ». Les anciens du marais disent qu'on ne les éteint pas en luttant, mais en regardant ailleurs, vers un repas chaud préparé de ses mains.",
      quetes: [
        { id: "c4q1", nom: "Éteindre les feux-follets", texte: "Une petite habitude après l'autre, ils pâlissent.", competence: "volonte", mesure: "habitudes", but: 35 },
        { id: "c4q2", nom: "La marmite du marais", texte: "La meilleure lanterne contre les tentations.", competence: "festin", mesure: "cuisines", but: 12 },
        { id: "c4q3", nom: "Faire taire l'Écho", texte: "Il faiblit à chaque journée réussie.", competence: "volonte", mesure: "actifs", but: 18 },
      ] },
    { acte: "Acte V", lieu: "Les Monts de Fer",
      texte: "Ici, le froid mord et les nuits sont longues. Les forgerons de la montagne te reçoivent sans un mot, te tendent une couverture et désignent un lit. « D'abord, dors », dit enfin la plus vieille. « Le fer se travaille le jour, mais il se trempe la nuit. »",
      quetes: [
        { id: "c5q1", nom: "Terrasser le Géant de Lassitude", texte: "Il pèse sur les paupières. Des nuits d'au moins 7 heures le font fondre.", competence: "repos", mesure: "nuits7", but: 10 },
        { id: "c5q2", nom: "Le registre des nuits", texte: "Note ton sommeil, nuit après nuit.", competence: "repos", mesure: "nuits", but: 18 },
        { id: "c5q3", nom: "La longue marche", texte: "Des minutes qui s'ajoutent, sans jamais forcer.", competence: "endurance", mesure: "endurance", but: 200 },
      ] },
    { acte: "Acte VI", lieu: "La Citadelle du Couchant",
      texte: "Au bout de six lunes de route, la citadelle se dresse, rouge dans le soir. Dans la grande salle, sur un trône de coussins et de boîtes vides, règne le Roi Glouton, qui n'a jamais quitté son siège. Tu n'as pas besoin d'épée : il suffit de lui montrer, jour après jour, que tu n'as plus besoin de lui.",
      quetes: [
        { id: "c6q1", nom: "Détrôner le Roi Glouton", texte: "La régularité est ton armée.", competence: "volonte", mesure: "actifs", but: 22 },
        { id: "c6q2", nom: "La chronique du voyage", texte: "Un héros connaît son histoire. Remplis le Livre.", competence: "sagesse", mesure: "livre", but: 12 },
        { id: "c6q3", nom: "Trois semaines accomplies", texte: "Relève les 3 défis de la semaine, trois fois.", competence: "volonte", mesure: "semaines", but: 3 },
      ] },
  ],
};
