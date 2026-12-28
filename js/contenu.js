// Textes de départ. Tu peux modifier ce fichier sans toucher au reste :
// garde seulement les guillemets et les virgules.
globalThis.Contenu = {
  // Habitudes créées à la toute première ouverture.
  // (Ensuite, elles se modifient dans l'application.)
  habitudesDeDepart: [
    { id: "eau", nom: "Boire un verre d'eau au réveil" },
    { id: "bouger", nom: "Bouger 5 minutes" },
    { id: "journal", nom: "Écrire une ligne de journal" },
  ],

  // Petites actions proposées par le bouton « Mauvais jour ».
  petitesActions: [
    "Faire 3 minutes d'étirements doux, debout",
    "Ouvrir la fenêtre et respirer une minute",
    "Ranger un seul objet",
    "Écouter une chanson que tu aimes",
    "Te passer de l'eau fraîche sur le visage",
  ],

  // Programme de sport créé une seule fois. (Ensuite, il se modifie dans l'application.)
  // type : marche, course, velo, etirements, yoga ou mobilite. jours : 1 = lundi … 7 = dimanche.
  programmeDeDepart: [
    { id: "marche", nom: "Marche tranquille", type: "marche", duree: 15, jours: [1, 4] },
    { id: "etirements", nom: "Étirements doux", type: "etirements", duree: 10, jours: [6] },
  ],

  // Le voyage : minutes de sport depuis le départ, place sur la carte (x de 0 à 360, y de 0 à 480) et texte.
  // Avec 40 minutes par semaine, le trajet complet dure environ 6 mois.
  etapes: [
    { nom: "La Comté", minutes: 0, x: 50, y: 78, texte: "La porte ronde se referme derrière toi. Le chemin est long, mais il commence comme tous les autres : par un pas dans l'herbe." },
    { nom: "Bree", minutes: 30, x: 134, y: 52, texte: "Une auberge, un feu, des voix qui se mêlent. Tu as quitté les terres connues, et tu tiens déjà ta première halte." },
    { nom: "Mont Venteux", minutes: 80, x: 218, y: 84, texte: "Du sommet, on voit tout le chemin parcouru. Le vent souffle fort, et tu restes debout." },
    { nom: "Fondcombe", minutes: 150, x: 308, y: 60, nomEnHaut: true, texte: "La vallée s'ouvre au bruit de l'eau. Ici, le repos fait partie du voyage. Prends-le sans compter." },
    { nom: "Moria", minutes: 230, x: 268, y: 158, texte: "Il fait noir sous la montagne et l'on avance à tâtons. Peu importe la vitesse : chaque marche franchie est derrière toi." },
    { nom: "Lothlórien", minutes: 320, x: 172, y: 182, texte: "Après l'ombre, la lumière dorée des grands arbres. Le temps ralentit, le souffle aussi." },
    { nom: "Argonath", minutes: 410, x: 72, y: 168, nomEnHaut: true, texte: "Deux géants de pierre gardent le fleuve. La barque glisse entre eux, et tu te sens à ta place." },
    { nom: "Amon Hen", minutes: 500, x: 56, y: 272, texte: "Sur cette colline, il faut choisir sa route. Tu as déjà choisi : continuer, à ta façon." },
    { nom: "Marais des Morts", minutes: 590, x: 152, y: 294, texte: "Le sol se dérobe et la brume colle aux jambes. On avance lentement ici, et c'est très bien ainsi." },
    { nom: "Porte Noire", minutes: 690, x: 262, y: 272, nomEnHaut: true, texte: "Le passage est fermé. Ce n'est pas un échec : il existe toujours un autre chemin, et tu vas le trouver." },
    { nom: "Ithilien", minutes: 800, x: 306, y: 366, texte: "Du thym, des sources, un peu de soleil. Même près de l'ombre, il reste des jardins." },
    { nom: "Cirith Ungol", minutes: 920, x: 196, y: 392, nomEnHaut: true, texte: "L'escalier est raide et la nuit épaisse. Tu connais tes forces maintenant. Une marche, puis la suivante." },
    { nom: "Montagne du Destin", minutes: 1040, x: 78, y: 408, texte: "Tu y es. Des centaines de petites minutes t'ont porté jusqu'ici. Pose ton fardeau, regarde l'horizon et respire." },
  ],

  // Recettes créées une seule fois. (Ensuite, elles se modifient dans l'application.)
  // Sans quantité, un ingrédient est considéré au placard : il n'entre pas dans les courses.
  recettesDeDepart: [
    { id: "pates-thon", nom: "Pâtes à la tomate et au thon", duree: 15, personnes: 2,
      ingredients: ["200 g de pâtes", "1 boîte de thon", "400 g de tomates concassées", "1 oignon", "Huile d'olive", "Sel et poivre"],
      etapes: ["Fais cuire les pâtes dans l'eau bouillante salée.", "Pendant ce temps, fais dorer l'oignon émincé dans un peu d'huile, 5 minutes.", "Ajoute les tomates et laisse mijoter 8 minutes.", "Ajoute le thon égoutté, puis mélange avec les pâtes."] },
    { id: "omelette-champignons", nom: "Omelette aux champignons", duree: 15, personnes: 2,
      ingredients: ["5 œufs", "250 g de champignons", "50 g de fromage râpé", "1 salade verte", "Beurre", "Sel et poivre"],
      etapes: ["Fais dorer les champignons en lamelles dans un peu de beurre, 6 minutes.", "Bats les œufs avec le sel et le poivre, puis verse-les dans la poêle.", "Ajoute le fromage et laisse prendre à feu doux.", "Sers avec la salade."] },
    { id: "poulet-riz", nom: "Poulet, riz et courgettes", duree: 25, personnes: 2,
      ingredients: ["2 filets de poulet", "150 g de riz", "2 courgettes", "1 citron", "Huile d'olive", "Sel et poivre"],
      etapes: ["Fais cuire le riz.", "Coupe le poulet et les courgettes en dés.", "Fais cuire le poulet à la poêle 8 à 10 minutes : il ne doit plus être rose à cœur.", "Ajoute les courgettes et poursuis 7 minutes.", "Arrose de jus de citron et sers avec le riz."] },
    { id: "saumon-haricots", nom: "Saumon au four et haricots verts", duree: 25, personnes: 2,
      ingredients: ["2 pavés de saumon", "300 g de haricots verts", "300 g de pommes de terre", "1 citron", "Huile d'olive", "Sel et poivre"],
      etapes: ["Préchauffe le four à 200 °C.", "Fais cuire les pommes de terre en petits morceaux et les haricots dans l'eau bouillante, 12 à 15 minutes.", "Pose le saumon dans un plat avec un filet d'huile et enfourne 12 à 15 minutes.", "Sers avec le citron."] },
    { id: "croque-salade", nom: "Croque-monsieur et salade", duree: 15, personnes: 2,
      ingredients: ["8 tranches de pain de mie", "4 tranches de jambon", "100 g de fromage râpé", "1 salade verte", "Beurre"],
      etapes: ["Beurre légèrement l'extérieur du pain.", "Garnis de jambon et de fromage, puis referme.", "Fais dorer à la poêle, 3 à 4 minutes de chaque côté.", "Sers avec la salade."] },
    { id: "soupe-lentilles", nom: "Soupe de lentilles corail", duree: 25, personnes: 2,
      ingredients: ["150 g de lentilles corail", "2 carottes", "1 oignon", "20 cl de lait de coco", "Curry", "Huile d'olive", "Sel"],
      etapes: ["Fais revenir l'oignon et les carottes en petits dés, 5 minutes.", "Ajoute les lentilles rincées, une cuillère à café de curry et 60 cl d'eau.", "Laisse cuire 15 minutes à feu doux.", "Ajoute le lait de coco, sale, puis mixe si tu préfères."] },
    { id: "riz-saute", nom: "Riz sauté aux légumes et aux œufs", duree: 20, personnes: 2,
      ingredients: ["150 g de riz", "3 œufs", "1 carotte", "150 g de petits pois surgelés", "1 oignon", "Sauce soja", "Huile"],
      etapes: ["Fais cuire le riz.", "Fais sauter l'oignon, la carotte râpée et les petits pois, 6 minutes.", "Pousse les légumes sur le côté et brouille les œufs dans la poêle.", "Ajoute le riz et un peu de sauce soja, puis mélange 2 minutes."] },
    { id: "galettes", nom: "Galettes jambon, œuf et fromage", duree: 15, personnes: 2,
      ingredients: ["4 galettes de sarrasin", "4 tranches de jambon", "4 œufs", "100 g de fromage râpé", "Beurre"],
      etapes: ["Fais chauffer une galette dans une poêle beurrée.", "Casse un œuf au centre et laisse prendre le blanc.", "Ajoute le jambon et le fromage, puis replie les bords.", "Recommence avec les autres galettes."] },
    { id: "salade-pois-chiches", nom: "Salade de pois chiches et feta", duree: 10, personnes: 2,
      ingredients: ["1 boîte de pois chiches", "100 g de feta", "1 concombre", "200 g de tomates cerises", "1 citron", "Huile d'olive", "Sel et poivre"],
      etapes: ["Rince et égoutte les pois chiches.", "Coupe le concombre et les tomates.", "Mélange avec la feta émiettée, le jus de citron et un filet d'huile."] },
    { id: "gnocchis", nom: "Gnocchis poêlés, tomates et mozzarella", duree: 15, personnes: 2,
      ingredients: ["400 g de gnocchis", "250 g de tomates cerises", "1 boule de mozzarella", "1 gousse d'ail", "Huile d'olive", "Sel et poivre"],
      etapes: ["Fais dorer les gnocchis dans un peu d'huile, 6 minutes.", "Ajoute l'ail haché et les tomates coupées en deux, 5 minutes.", "Ajoute la mozzarella en morceaux et laisse fondre hors du feu."] },
  ],

  // Mots qui rangent la liste de courses par rayon. Le reste va dans « Autres ».
  rayons: [
    ["Fruits et légumes", ["oignon", "champignon", "salade", "courgette", "citron", "haricots verts", "pommes de terre", "carotte", "concombre", "tomate", "tomates cerises", "ail", "pomme", "banane", "poireau", "poivron", "aubergine", "brocoli", "chou", "épinard", "avocat", "herbes", "persil", "basilic", "gingembre", "orange", "poire", "fraise", "courge", "potiron", "radis", "betterave", "navet", "céleri", "fenouil"]],
    ["Viande et poisson", ["poulet", "jambon", "saumon", "boeuf", "porc", "dinde", "lardon", "saucisse", "cabillaud", "crevette", "steak", "poisson", "viande"]],
    ["Frais", ["oeuf", "fromage", "feta", "mozzarella", "beurre", "lait", "crème", "yaourt", "gnocchi", "galette", "tofu", "comté", "parmesan", "chèvre", "pâte brisée", "pâte feuilletée"]],
    ["Épicerie", ["pâtes", "riz", "thon", "tomates concassées", "lentille", "lait de coco", "pois chiches", "farine", "sucre", "semoule", "quinoa", "haricots rouges", "sauce", "huile", "vinaigre", "moutarde", "concentré", "bouillon", "chocolat", "miel", "café", "thé", "épices", "curry", "cumin", "nouilles", "boulgour", "maïs", "olive"]],
    ["Pain", ["pain", "pain de mie", "baguette", "tortilla", "wrap", "brioche"]],
    ["Surgelés", ["surgelé", "surgelée", "glace"]],
  ],

  // Catégories de dépenses. Le premier mot de chaque ligne est enregistré : change seulement le second.
  categories: [
    ["courses", "Courses"], ["sorties", "Restaurants et sorties"], ["transport", "Transport"], ["maison", "Maison"], ["sante", "Santé"],
    ["loisirs", "Loisirs"], ["vetements", "Vêtements"], ["cadeaux", "Cadeaux"], ["autre", "Autre"],
  ],
};
