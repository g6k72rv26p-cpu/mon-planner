// Lecture et enregistrement. Pour l'instant : dans le navigateur de cet appareil.
// À l'étape 2, seul ce fichier changera pour passer par la base synchronisée.
(() => {
  const PREFIXE = "planner/";
  const cle = (collection, id) => `${PREFIXE}${collection}/${id}`;
  const abonnes = new Set();
  const prevenir = () => abonnes.forEach((f) => f());

  const lire = (collection, id) => {
    const texte = localStorage.getItem(cle(collection, id));
    return texte === null ? null : JSON.parse(texte);
  };

  const cles = () =>
    Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
      .filter((k) => k.startsWith(PREFIXE));

  const lister = (collection) =>
    cles().filter((k) => k.startsWith(`${PREFIXE}${collection}/`))
      .map((k) => ({ ...JSON.parse(localStorage.getItem(k)), id: k.split("/")[2] }));

  // champs : { "sommeil.lever": "07:00" }. Une valeur null efface le champ.
  const modifier = (collection, id, champs, { silencieux = false } = {}) => {
    const fiche = lire(collection, id) ?? {};
    for (const [chemin, valeur] of Object.entries(champs)) {
      const parties = chemin.split(".");
      const dernier = parties.pop();
      let cible = fiche;
      for (const p of parties) cible = cible[p] ??= {};
      if (valeur === null) delete cible[dernier];
      else cible[dernier] = valeur;
    }
    localStorage.setItem(cle(collection, id), JSON.stringify(fiche));
    if (!silencieux) prevenir();
  };

  const supprimer = (collection, id) => {
    localStorage.removeItem(cle(collection, id));
    prevenir();
  };

  const toutLire = () => {
    const tout = {};
    for (const k of cles().sort()) {
      const [, collection, id] = k.split("/");
      (tout[collection] ??= {})[id] = JSON.parse(localStorage.getItem(k));
    }
    return tout;
  };

  // Remplace tout. En cas d'échec, remet exactement l'état d'avant.
  const toutRemplacer = (donnees) => {
    const avant = cles().map((k) => [k, localStorage.getItem(k)]);
    const vider = () => cles().forEach((k) => localStorage.removeItem(k));
    try {
      vider();
      for (const [collection, fiches] of Object.entries(donnees)) {
        for (const [id, fiche] of Object.entries(fiches)) {
          localStorage.setItem(cle(collection, id), JSON.stringify(fiche));
        }
      }
    } catch (erreur) {
      vider();
      avant.forEach(([k, v]) => localStorage.setItem(k, v));
      throw erreur;
    }
    prevenir();
  };

  const premiereOuverture = () => {
    if (cles().length === 0) {
      Contenu.habitudesDeDepart.forEach((h, i) =>
        modifier("habitudes", h.id, { nom: h.nom, jours: [1, 2, 3, 4, 5, 6, 7], ordre: i }, { silencieux: true }));
    }
    // Une seule fois, même si l'appli était déjà utilisée avant l'arrivée du sport.
    if (!lire("reglages", "sport")?.programmeCree) {
      Contenu.programmeDeDepart.forEach(({ id, ...p }, i) => modifier("programme", id, { ...p, ordre: i }, { silencieux: true }));
      modifier("reglages", "sport", { programmeCree: true }, { silencieux: true });
    }
    if (!lire("reglages", "repas")?.airfryerCree) {
      Contenu.recettesDeDepart.forEach(({ id, ...r }) => modifier("recettes", id, r, { silencieux: true }));
      modifier("reglages", "repas", { recettesCreees: true, airfryerCree: true }, { silencieux: true });
    }
    // Recettes corrigées depuis : mises à jour, sauf celles que tu as modifiées ou supprimées.
    for (const { id, ...r } of Contenu.recettesDeDepart) {
      const actuelle = lire("recettes", id);
      if (actuelle && Logique.empreinte(actuelle) === Contenu.recettesAvantCrispi[id]) modifier("recettes", id, r, { silencieux: true });
    }
    // Les anciennes recettes jamais modifiées s'en vont. Celle d'un repas encore à venir attend que ce repas soit passé.
    const aujourdhui = Logique.versTexte(new Date());
    const prevues = new Set(lister("repas").filter((m) => m.date >= aujourdhui).map((m) => m.recette));
    for (const [id, empreinte] of Object.entries(Contenu.anciennesRecettes)) {
      const r = lire("recettes", id);
      if (r && !prevues.has(id) && Logique.empreinte(r) === empreinte) localStorage.removeItem(cle("recettes", id));
    }
    // Départ des défis et de l'histoire. Les niveaux, eux, comptent tout ce qui est déjà noté.
    if (!lire("reglages", "jeu")) {
      modifier("reglages", "jeu", { depart: Logique.versTexte(new Date()), graine: crypto.getRandomValues(new Uint32Array(1))[0] }, { silencieux: true });
    }
  };

  // Un autre onglet du même navigateur a changé quelque chose.
  addEventListener("storage", (e) => { if (e.key === null || e.key.startsWith(PREFIXE)) prevenir(); });

  globalThis.Donnees = {
    lire, lister, modifier, supprimer, toutLire, toutRemplacer, premiereOuverture, prevenir,
    abonner: (f) => { abonnes.add(f); return () => abonnes.delete(f); },
  };
})();
