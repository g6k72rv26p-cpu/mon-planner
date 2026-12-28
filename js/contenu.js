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
  // Pensées pour un Ninja CRISPi DualZone (deux bacs en verre de 3,8 L) : le plat est toujours à l'Airfryer, riz ou pâtes à part, 30 minutes au plus, peu de lactose.
  noteCuisson: "Avec ton CRISPi, les bacs en verre sont brûlants : protège tes mains. Pas de liquide froid dans un bac chaud, ni de bac chaud sous l'eau froide.",
  recettesDeDepart: [
    { id: "af-poulet-potatoes", nom: "Poulet au paprika et potatoes", duree: 30, personnes: 2,
      ingredients: ["2 filets de poulet", "500 g de pommes de terre", "1 citron", "Paprika", "Huile d'olive", "Sel et poivre"],
      etapes: ["Coupe les pommes de terre en quartiers fins, sèche-les, puis mélange-les avec un peu d'huile, de sel et de paprika.", "Coupe chaque filet en deux dans l'épaisseur. Huile, sale et ajoute du paprika.", "Zone 1, pommes de terre : Air Fry, 200 °C, 22 minutes. Zone 2, poulet : Air Fry, 200 °C, 13 minutes. Touche SYNC pour finir en même temps.", "À mi-cuisson, remue les pommes de terre et retourne le poulet.", "Vérifie que le poulet n'est plus rose à cœur, puis sers avec le citron."] },
    { id: "af-poulet-courgettes", nom: "Poulet au citron, courgettes et riz", duree: 25, personnes: 2,
      ingredients: ["2 filets de poulet", "2 courgettes", "150 g de riz", "1 citron", "Herbes de Provence", "Huile d'olive", "Sel et poivre"],
      etapes: ["Fais cuire le riz à la casserole.", "Coupe le poulet en gros dés et les courgettes en demi-rondelles. Mélange chacun avec un peu d'huile, de sel et d'herbes.", "Zone 1, poulet : Air Fry, 190 °C, 12 minutes. Zone 2, courgettes : Air Fry, 200 °C, 12 minutes. Touche SYNC.", "Remue les deux bacs à mi-cuisson.", "Vérifie que le poulet n'est plus rose à cœur, arrose de citron et sers avec le riz."] },
    { id: "af-nuggets", nom: "Nuggets maison et bâtonnets de carottes", duree: 30, personnes: 2,
      ingredients: ["2 filets de poulet", "1 œuf", "80 g de chapelure", "4 carottes", "Paprika", "Huile d'olive", "Sel et poivre"],
      etapes: ["Coupe les carottes en bâtonnets fins et mélange-les avec un peu d'huile et de sel.", "Coupe le poulet en morceaux. Passe-les dans l'œuf battu, puis dans la chapelure salée avec du paprika. Ajoute un filet d'huile.", "Zone 1, nuggets sans les superposer : Air Fry, 200 °C, 11 minutes. Zone 2, carottes : Air Fry, 200 °C, 16 minutes. Touche SYNC.", "À mi-cuisson, retourne les nuggets et remue les carottes.", "Ouvre le plus gros nugget : il ne doit plus être rose à cœur."] },
    { id: "af-dinde-poivrons", nom: "Dinde aux poivrons et semoule", duree: 25, personnes: 2,
      ingredients: ["300 g d'escalopes de dinde", "2 poivrons", "1 oignon", "120 g de semoule", "Cumin", "Huile d'olive", "Sel et poivre"],
      etapes: ["Coupe la dinde en dés, les poivrons en lanières et l'oignon en quartiers.", "Mélange le tout avec un peu d'huile, de cumin et de sel, en gardant la dinde à part.", "Zone 1, dinde : Air Fry, 190 °C, 11 minutes. Zone 2, légumes : Air Fry, 200 °C, 14 minutes. Touche SYNC.", "Pendant ce temps, couvre la semoule d'eau bouillante salée et laisse gonfler 5 minutes.", "Remue les deux bacs à mi-cuisson. La dinde ne doit plus être rose à cœur."] },
    { id: "af-poulet-chou-fleur", nom: "Poulet au curry et chou-fleur", duree: 30, personnes: 2,
      ingredients: ["2 filets de poulet", "400 g de chou-fleur", "100 g de yaourt de coco", "Curry", "Huile d'olive", "Sel et poivre"],
      etapes: ["Coupe le poulet en dés. Mélange-le avec la moitié du yaourt de coco, du curry et du sel.", "Coupe le chou-fleur en petits bouquets et mélange-les avec un peu d'huile, de curry et de sel.", "Zone 1, poulet : Air Fry, 190 °C, 13 minutes. Zone 2, chou-fleur : Air Fry, 190 °C, 15 minutes. Touche SYNC.", "Remue les deux bacs à mi-cuisson.", "Vérifie que le poulet n'est plus rose à cœur, puis sers avec le reste du yaourt."] },
    { id: "af-saumon-haricots", nom: "Saumon et haricots verts à l'ail", duree: 20, personnes: 2,
      ingredients: ["2 pavés de saumon", "300 g de haricots verts", "1 gousse d'ail", "1 citron", "Huile d'olive", "Sel et poivre"],
      etapes: ["Équeute les haricots et mélange-les avec un peu d'huile, l'ail haché et du sel.", "Huile et sale le saumon.", "Zone 1, saumon côté peau en dessous : Air Fry, 200 °C, 9 minutes. Zone 2, haricots : Air Fry, 200 °C, 10 minutes. Touche SYNC.", "Remue les haricots à mi-cuisson.", "Le saumon est prêt quand il se défait à la fourchette. Sers avec le citron."] },
    { id: "af-saumon-soja", nom: "Saumon soja et miel, brocoli et riz", duree: 25, personnes: 2,
      ingredients: ["2 pavés de saumon", "300 g de brocoli", "150 g de riz", "Sauce soja", "Miel", "Huile"],
      etapes: ["Fais cuire le riz à la casserole.", "Mélange deux cuillères de sauce soja et une de miel, puis badigeonne le saumon.", "Coupe le brocoli en petits bouquets et mélange-les avec un peu d'huile et une cuillère d'eau.", "Zone 1, saumon : Air Fry, 200 °C, 9 minutes. Zone 2, brocoli : Air Fry, 200 °C, 9 minutes. Touche SYNC.", "Sers sur le riz avec un peu de sauce soja."] },
    { id: "af-cabillaud", nom: "Cabillaud pané et brocoli", duree: 25, personnes: 2,
      ingredients: ["2 dos de cabillaud", "1 œuf", "60 g de chapelure", "300 g de brocoli", "1 citron", "Huile d'olive", "Sel et poivre"],
      etapes: ["Sèche bien le poisson et sale-le. Passe-le dans l'œuf battu, puis dans la chapelure. Ajoute un filet d'huile.", "Coupe le brocoli en petits bouquets et mélange-les avec un peu d'huile, de sel et une cuillère d'eau.", "Zone 1, poisson : Air Fry, 200 °C, 12 minutes. Zone 2, brocoli : Air Fry, 200 °C, 9 minutes. Touche SYNC.", "Retourne le poisson délicatement à mi-cuisson.", "Il est prêt quand il se défait en feuilles blanches. Sers avec le citron."] },
    { id: "af-crevettes", nom: "Crevettes à l'ail, courgettes et pâtes", duree: 20, personnes: 2,
      ingredients: ["250 g de crevettes crues décortiquées", "2 courgettes", "180 g de pâtes", "2 gousses d'ail", "1 citron", "Persil", "Huile d'olive", "Sel et poivre"],
      etapes: ["Fais cuire les pâtes à la casserole.", "Coupe les courgettes en petits dés. Mélange-les avec un peu d'huile et de sel.", "Mélange les crevettes avec l'ail haché, un peu d'huile et du sel.", "Zone 1, crevettes : Air Fry, 200 °C, 7 minutes. Zone 2, courgettes : Air Fry, 200 °C, 12 minutes. Touche SYNC.", "Les crevettes doivent être roses et fermes. Mélange tout avec le citron et le persil."] },
    { id: "af-boulettes", nom: "Boulettes de bœuf, tomates et pâtes", duree: 30, personnes: 2,
      ingredients: ["300 g de bœuf haché", "1 œuf", "30 g de chapelure", "300 g de tomates cerises", "180 g de pâtes", "1 gousse d'ail", "Huile d'olive", "Sel et poivre"],
      etapes: ["Mélange le bœuf, l'œuf, la chapelure, du sel et du poivre. Forme une douzaine de petites boulettes.", "Mélange les tomates avec l'ail haché, un peu d'huile et du sel.", "Zone 1, boulettes : Air Fry, 190 °C, 12 minutes. Zone 2, tomates : Roast, 180 °C, 12 minutes. Touche SYNC.", "Pendant ce temps, fais cuire les pâtes à la casserole. Remue les boulettes à mi-cuisson.", "Vérifie que les boulettes sont cuites à cœur. Écrase les tomates et mélange le tout avec les pâtes."] },
    { id: "af-burgers", nom: "Burgers maison et potatoes", duree: 30, personnes: 2,
      ingredients: ["2 steaks hachés", "2 pains à burger", "500 g de pommes de terre", "2 tranches de comté", "1 tomate", "1 salade verte", "Huile d'olive", "Sel et poivre"],
      etapes: ["Coupe les pommes de terre en quartiers fins, sèche-les et mélange-les avec un peu d'huile et de sel.", "Zone 1, steaks : Air Fry, 190 °C, 12 minutes. Zone 2, pommes de terre : Air Fry, 200 °C, 22 minutes. Touche SYNC.", "À mi-cuisson, retourne les steaks et remue les pommes de terre.", "Vérifie que les steaks sont cuits à cœur. Hors cuisson, pose le comté dessus et laisse-le fondre 1 minute dans le bac encore chaud, appareil éteint.", "Monte les burgers avec la tomate et la salade.", "Encore moins de lactose : remplace le comté par un fromage végétal."] },
    { id: "af-saucisses", nom: "Saucisses, poivrons et pommes de terre", duree: 30, personnes: 2,
      ingredients: ["4 saucisses", "400 g de pommes de terre", "2 poivrons", "1 oignon", "Moutarde", "Huile d'olive", "Sel et poivre"],
      etapes: ["Coupe les pommes de terre en dés de 2 cm, les poivrons en lanières et l'oignon en quartiers.", "Mélange les légumes avec un peu d'huile et de sel.", "Zone 1, saucisses : Air Fry, 180 °C, 14 minutes. Zone 2, légumes : Air Fry, 200 °C, 20 minutes. Touche SYNC.", "À mi-cuisson, retourne les saucisses et remue les légumes.", "Vérifie que les saucisses sont cuites à cœur, puis sers avec la moutarde."] },
    { id: "af-porc-carottes", nom: "Filet mignon de porc et carottes au miel", duree: 30, personnes: 2,
      ingredients: ["300 g de filet mignon de porc", "4 carottes", "Miel", "Moutarde", "Thym", "Huile d'olive", "Sel et poivre"],
      etapes: ["Coupe les carottes en rondelles fines. Mélange-les avec un peu d'huile, une cuillère de miel, du thym et du sel.", "Coupe le porc en tranches de 2 cm et enrobe-les d'un peu de moutarde et d'huile.", "Zone 1, porc : Air Fry, 190 °C, 11 minutes. Zone 2, carottes : Air Fry, 180 °C, 17 minutes. Touche SYNC.", "À mi-cuisson, retourne le porc et remue les carottes.", "Vérifie que le porc est cuit à cœur, puis laisse-le reposer 2 minutes."] },
    { id: "af-croques", nom: "Croque-monsieur au comté et salade", duree: 15, personnes: 2,
      ingredients: ["4 tranches de pain de mie", "2 tranches de jambon", "80 g de comté râpé", "1 salade verte", "Moutarde", "Huile d'olive"],
      etapes: ["Badigeonne l'extérieur du pain d'un peu d'huile et l'intérieur de moutarde.", "Garnis de jambon et de comté, puis referme. Fixe chaque croque avec un pic en bois.", "Zones 1 et 2, un croque dans chaque bac : Air Fry, 180 °C, 8 minutes. Touche MATCH pour copier le réglage.", "Retourne-les à mi-cuisson. Retire les pics et sers avec la salade.", "Encore moins de lactose : remplace le comté par un fromage végétal."] },
    { id: "af-gnocchis", nom: "Gnocchis croustillants et tomates rôties", duree: 20, personnes: 2,
      ingredients: ["400 g de gnocchis", "300 g de tomates cerises", "1 gousse d'ail", "30 g de parmesan", "Basilic", "Huile d'olive", "Sel et poivre"],
      etapes: ["Mélange les gnocchis avec un peu d'huile et de sel, sans les cuire à l'eau.", "Mélange les tomates avec l'ail haché, un peu d'huile et du sel.", "Zone 1, gnocchis : Air Fry, 200 °C, 13 minutes. Zone 2, tomates : Roast, 180 °C, 12 minutes. Touche SYNC.", "Remue les gnocchis deux fois pendant la cuisson.", "Mélange le tout avec le parmesan et le basilic.", "Encore moins de lactose : remplace le parmesan par de la levure maltée."] },
    { id: "af-falafels", nom: "Falafels, crudités et pain pita", duree: 25, personnes: 2,
      ingredients: ["1 boîte de pois chiches", "1 oignon", "30 g de farine", "2 pains pita", "1 concombre", "2 tomates", "100 g de yaourt de soja", "Persil", "Cumin", "Huile d'olive", "Sel et poivre"],
      etapes: ["Rince et sèche bien les pois chiches. Mixe-les grossièrement avec la moitié de l'oignon, le persil, le cumin, la farine et du sel.", "Forme huit petites galettes et badigeonne-les d'huile.", "Zone 1, falafels : Air Fry, 200 °C, 13 minutes. Zone 2, pains pita : Air Fry, 160 °C, 3 minutes. Touche SYNC.", "Retourne les falafels à mi-cuisson. Pendant ce temps, coupe les crudités et sale le yaourt.", "Garnis les pains avec les falafels, les crudités et le yaourt."] },
    { id: "af-tofu", nom: "Tofu croustillant, brocoli et riz", duree: 25, personnes: 2,
      ingredients: ["200 g de tofu ferme", "300 g de brocoli", "150 g de riz", "20 g de fécule de maïs", "Sauce soja", "Huile"],
      etapes: ["Fais cuire le riz à la casserole.", "Presse le tofu dans un torchon et coupe-le en dés. Mélange-le avec un peu de sauce soja et d'huile, puis avec la fécule.", "Coupe le brocoli en petits bouquets et mélange-les avec un peu d'huile et une cuillère d'eau.", "Zone 1, tofu : Air Fry, 200 °C, 14 minutes. Zone 2, brocoli : Air Fry, 200 °C, 9 minutes. Touche SYNC.", "Remue les deux bacs à mi-cuisson. Sers sur le riz avec de la sauce soja."] },
    { id: "af-oeufs-cocotte", nom: "Œufs cocotte, champignons et mouillettes", duree: 20, personnes: 2,
      ingredients: ["4 œufs", "250 g de champignons", "10 cl de crème de soja", "4 tranches de pain", "Ciboulette", "Huile d'olive", "Sel et poivre"],
      etapes: ["Coupe les champignons en lamelles et mélange-les avec un peu d'huile et de sel.", "Zone 1, champignons : Air Fry, 190 °C, 7 minutes.", "Répartis-les dans deux ramequins adaptés au four, assez petits pour tenir dans un bac. Ajoute la crème de soja et deux œufs dans chacun.", "Zone 1, ramequins : Bake, 160 °C, 9 minutes. Zone 2, pain en bâtonnets : Air Fry, 180 °C, 4 minutes. Touche SYNC.", "Le blanc doit être pris. Sinon, poursuis 1 à 2 minutes. Sors les ramequins avec des gants."] },
    { id: "af-aubergines", nom: "Aubergines gratinées au comté et semoule", duree: 30, personnes: 2,
      ingredients: ["2 aubergines", "20 cl de coulis de tomate", "60 g de comté râpé", "120 g de semoule", "Origan", "Huile d'olive", "Sel et poivre"],
      etapes: ["Coupe les aubergines en rondelles de 1 cm. Badigeonne-les d'huile et sale-les.", "Zones 1 et 2, aubergines réparties dans les deux bacs : Air Fry, 200 °C, 14 minutes. Touche MATCH. Retourne-les à mi-cuisson.", "Pendant ce temps, couvre la semoule d'eau bouillante salée et laisse gonfler 5 minutes.", "Réchauffe le coulis à la casserole. Mets-en un peu, avec de l'origan et du comté, sur chaque rondelle, puis remets 3 minutes en Air Fry à 180 °C.", "Sers avec la semoule et le reste du coulis.", "Encore moins de lactose : remplace le comté par un fromage végétal."] },
    { id: "af-quesadillas", nom: "Quesadillas aux haricots rouges et maïs", duree: 20, personnes: 2,
      ingredients: ["4 tortillas de blé", "1 boîte de haricots rouges", "100 g de maïs", "80 g d'emmental râpé", "1 avocat", "1 citron", "Cumin", "Huile d'olive", "Sel et poivre"],
      etapes: ["Rince les haricots et écrase-les à la fourchette avec le maïs, le cumin et du sel.", "Étale sur une moitié de chaque tortilla, ajoute l'emmental et replie. Fixe avec un pic en bois et badigeonne d'huile.", "Zones 1 et 2, deux quesadillas par bac : Air Fry, 180 °C, 7 minutes. Touche MATCH pour copier le réglage.", "Retourne-les à mi-cuisson. Pendant ce temps, écrase l'avocat avec le citron et du sel.", "Retire les pics et sers avec l'avocat.", "Encore moins de lactose : remplace l'emmental par un fromage végétal."] },
  ],
  // Première version de ces recettes : remplacée dans le carnet si elle n'a jamais été modifiée.
  recettesAvantCrispi: { "af-poulet-potatoes": 1497937755, "af-poulet-courgettes": 3396522308, "af-nuggets": 3946468146, "af-dinde-poivrons": 3550374949, "af-poulet-chou-fleur": 2447595817, "af-saumon-haricots": 882906657, "af-saumon-soja": 2821389001, "af-cabillaud": 2536174729, "af-crevettes": 4105248641, "af-boulettes": 1528891786, "af-burgers": 663721031, "af-saucisses": 2307045092, "af-porc-carottes": 2323843822, "af-croques": 414551691, "af-gnocchis": 703798216, "af-falafels": 1739051208, "af-tofu": 1191130869, "af-oeufs-cocotte": 2481669655, "af-aubergines": 379182461, "af-quesadillas": 288128954 },
  // Recettes d'avant l'Airfryer : celles qui n'ont jamais été modifiées sont retirées du carnet.
  anciennesRecettes: { "pates-thon": 2303707290, "omelette-champignons": 2889016879, "poulet-riz": 3271231175, "saumon-haricots": 2230520773, "croque-salade": 627283742, "soupe-lentilles": 359117160, "riz-saute": 2632954799, "galettes": 4267477657, "salade-pois-chiches": 1339641100, "gnocchis": 1403308768 },

  // Mots qui rangent la liste de courses par rayon. Le reste va dans « Autres ».
  rayons: [
    ["Fruits et légumes", ["oignon", "champignon", "salade", "courgette", "citron", "haricots verts", "pommes de terre", "carotte", "concombre", "tomate", "tomates cerises", "ail", "pomme", "banane", "poireau", "poivron", "aubergine", "brocoli", "chou", "épinard", "avocat", "herbes", "persil", "basilic", "gingembre", "orange", "poire", "fraise", "courge", "potiron", "radis", "chou-fleur", "ciboulette", "betterave", "navet", "céleri", "fenouil"]],
    ["Viande et poisson", ["poulet", "jambon", "saumon", "boeuf", "porc", "dinde", "lardon", "saucisse", "cabillaud", "crevette", "steak", "poisson", "viande", "escalope", "filet mignon"]],
    ["Frais", ["oeuf", "fromage", "feta", "mozzarella", "beurre", "lait", "crème", "yaourt", "gnocchi", "galette", "tofu", "comté", "parmesan", "chèvre", "emmental", "pâte brisée", "pâte feuilletée"]],
    ["Épicerie", ["pâtes", "riz", "thon", "tomates concassées", "lentille", "lait de coco", "pois chiches", "farine", "sucre", "semoule", "quinoa", "haricots rouges", "chapelure", "coulis", "fécule", "sauce", "huile", "vinaigre", "moutarde", "concentré", "bouillon", "chocolat", "miel", "café", "thé", "épices", "curry", "cumin", "nouilles", "boulgour", "maïs", "olive"]],
    ["Pain", ["pain", "pain de mie", "pains pita", "pains à burger", "baguette", "tortilla", "wrap", "brioche"]],
    ["Surgelés", ["surgelé", "surgelée", "glace"]],
  ],

  // Catégories de dépenses. Le premier mot de chaque ligne est enregistré : change seulement le second.
  categories: [
    ["courses", "Courses"], ["sorties", "Restaurants et sorties"], ["transport", "Transport"], ["maison", "Maison"], ["sante", "Santé"],
    ["loisirs", "Loisirs"], ["vetements", "Vêtements"], ["cadeaux", "Cadeaux"], ["autre", "Autre"],
  ],
};
