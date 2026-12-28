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
};
