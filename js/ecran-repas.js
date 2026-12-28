// Repas : la semaine, le carnet de recettes et la liste de courses.
(() => {
  const { el, icone, ligne, feuille, message, dialogue, caseACocher, idHasard, date: dateLisible } = Interface;
  const VUES = [["semaine", "Semaine"], ["recettes", "Recettes"], ["courses", "Courses"]];
  const MOMENTS = { midi: "Midi", soir: "Soir" };
  const PERSONNES = 2; // nombre proposé par défaut
  const SEMAINES = 4; // cette semaine et les trois suivantes
  let vue = "semaine";
  let decalage = 0;

  const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const personnes = (n) => `${n} personne${n > 1 ? "s" : ""}`;
  const jourCourt = (d) => dateLisible(d, { day: "numeric", month: "long" });
  const nomDuJour = (d, aujourdhui) => d === aujourdhui ? "Aujourd'hui" : d === Logique.ajouterJours(aujourdhui, 1) ? "Demain"
    : dateLisible(d, { weekday: "long", day: "numeric", month: "long" });
  const lister = () => Donnees.lister("recettes").sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  const joursAffiches = (aujourdhui) => Array.from({ length: 7 }, (_, i) => Logique.ajouterJours(aujourdhui, decalage * 7 + i));
  const redessiner = () => Donnees.prevenir();

  // --- Une recette ---
  const contenuRecette = (r, n, changer) => [
    el("div", { class: "personnes" },
      el("button", { type: "button", class: "rondbouton", "aria-label": "Une personne de moins", "data-cle": "moins", disabled: n <= 1, onclick: () => changer(n - 1) }, "−"),
      el("span", { "aria-live": "polite" }, personnes(n)),
      el("button", { type: "button", class: "rondbouton", "aria-label": "Une personne de plus", "data-cle": "plus", disabled: n >= 20, onclick: () => changer(n + 1) }, "+"),
      el("span", { class: "discret" }, Logique.texteDuree(r.duree))),
    el("h3", {}, "Ingrédients"),
    el("ul", { class: "ingredients" }, r.ingredients.map(Logique.lireIngredient).map((i) => el("li", {},
      el("span", { class: "nom" }, majuscule(i.nom)),
      el("span", { class: "discret" }, i.quantite === null ? "" : Logique.texteQuantite(i.quantite * n / r.personnes, i.unite))))),
    r.etapes.length > 0 && el("h3", {}, "Étapes"),
    r.etapes.length > 0 && el("ol", { class: "etapes" }, r.etapes.map((e) => el("li", {}, e))),
  ].filter(Boolean);

  const lignes = (texte) => texte.split("\n").map((l) => l.trim()).filter(Boolean);

  const editerRecette = (r) => {
    const nom = el("input", { type: "text", maxlength: 80, value: r?.nom ?? "" });
    const nombre = (valeur) => el("input", { type: "text", inputmode: "numeric", maxlength: 4, value: valeur });
    const duree = nombre(r?.duree ?? 20);
    const pour = nombre(r?.personnes ?? PERSONNES);
    const ingredients = el("textarea", { rows: 6, placeholder: "200 g de riz\n2 œufs\nSel", value: (r?.ingredients ?? []).join("\n") });
    const etapes = el("textarea", { rows: 5, value: (r?.etapes ?? []).join("\n") });
    const erreur = el("p", { class: "erreur", role: "alert" });
    const entier = (champ) => /^\d+$/.test(champ.value.trim()) ? Number(champ.value) : 0;
    const enregistrer = () => {
      if (!nom.value.trim()) { erreur.textContent = "Donne un nom à cette recette."; return; }
      if (!Logique.dureeValide(entier(duree))) { erreur.textContent = "Indique une durée en minutes, de 1 à 1440."; return; }
      if (!Logique.personnesValides(entier(pour))) { erreur.textContent = "Indique un nombre de personnes, de 1 à 20."; return; }
      if (!lignes(ingredients.value).length) { erreur.textContent = "Ajoute au moins un ingrédient."; return; }
      d.close();
      Donnees.modifier("recettes", r?.id ?? idHasard(), {
        nom: nom.value.trim(), duree: entier(duree), personnes: entier(pour), ingredients: lignes(ingredients.value), etapes: lignes(etapes.value),
      });
    };
    const d = dialogue(r ? "Modifier la recette" : "Nouvelle recette", el("div", { class: "formulaire" },
      el("label", {}, "Nom", nom),
      el("div", { class: "heures" }, el("label", {}, "Durée en minutes", duree), el("label", {}, "Pour combien de personnes", pour)),
      el("label", {}, "Ingrédients, un par ligne", ingredients),
      el("p", { class: "discret aide" }, "Sans quantité, un ingrédient est considéré au placard : il n'entre pas dans les courses."),
      el("label", {}, "Étapes, une par ligne (facultatif)", etapes), erreur), [
      r && el("button", { type: "button", class: "lien danger", onclick: () => {
        const { id, ...fiche } = r;
        d.close();
        Donnees.supprimer("recettes", id);
        message("Recette supprimée.", { texte: "Annuler", action: () => Donnees.modifier("recettes", id, fiche) });
      } }, "Supprimer"),
      el("button", { type: "button", class: "lien", onclick: () => d.close() }, "Annuler"),
      el("button", { type: "button", class: "bouton", onclick: enregistrer }, "Enregistrer"),
    ].filter(Boolean), "or");
  };

  const ouvrirRecette = (id) => {
    let n = Donnees.lire("recettes", id).personnes;
    const d = feuille(Donnees.lire("recettes", id).nom, "or", () => {
      const r = Donnees.lire("recettes", id);
      return r ? [
        ...contenuRecette(r, n, (v) => { n = v; redessiner(); }),
        el("div", { class: "boutons" }, el("button", { type: "button", class: "bouton second", onclick: () => { d.close(); editerRecette({ ...r, id }); } }, "Modifier la recette")),
      ] : [];
    }, `recette-${id}`);
  };

  // --- Un repas de la semaine ---
  const retirer = (id) => {
    const fiche = Donnees.lire("repas", id);
    Donnees.supprimer("repas", id);
    message("Repas retiré.", { texte: "Annuler", action: () => Donnees.modifier("repas", id, fiche) });
  };

  const choisirPlat = (date, moment, titre) => {
    const id = `${date}-${moment}`;
    const actuel = Donnees.lire("repas", id);
    // Un nouveau plat remplace tout : ses ingrédients ne sont pas encore pris.
    const prevoir = (champs) => {
      d.close();
      Donnees.modifier("repas", id, { date, moment, personnes: actuel?.personnes ?? PERSONNES, recette: null, achetes: null, cuisine: null, ...champs });
    };
    const autre = el("input", { type: "text", maxlength: 80, placeholder: "Restes, restaurant…", "data-cle": "autre", value: actuel && !actuel.recette ? actuel.nom : "" });
    const valider = () => { if (autre.value.trim()) prevoir({ nom: autre.value.trim() }); };
    autre.addEventListener("keydown", (e) => { if (e.key === "Enter") valider(); });
    const d = feuille(titre, "or", () => [
      el("div", { class: "ajout" }, el("label", {}, "Autre chose", autre), el("button", { type: "button", class: "bouton second", onclick: valider }, "Prévoir")),
      el("div", { class: "groupe interieur" }, lister().map((r) => ligne({
        cle: `plat-${r.id}`, titre: r.nom, valeur: Logique.texteDuree(r.duree), onclick: () => prevoir({ nom: r.nom, recette: r.id }),
      }))),
      actuel && el("button", { type: "button", class: "lien", onclick: () => { d.close(); retirer(id); } }, "Retirer ce repas"),
    ].filter(Boolean), `repas-${id}`);
  };

  const caseCuisine = (id, m, texte) => caseACocher({
    cle: `cuisine-${id}`, texte, cochee: m.cuisine === true, basculer: (oui) => Donnees.modifier("repas", id, { cuisine: oui ? true : null }),
  });
  // Pour l'écran Jour : les plats prévus ce jour-là, à cocher une fois cuisinés.
  const aCuisiner = (date) => Logique.MOMENTS.map((moment) => [`${date}-${moment}`, Donnees.lire("repas", `${date}-${moment}`)])
    .filter(([, m]) => m?.recette).map(([id, m]) => caseCuisine(id, m, `${MOMENTS[m.moment]}, cuisiner : ${m.nom}`));

  const ouvrirRepas = (date, moment, titre) => {
    const id = `${date}-${moment}`;
    const repas = Donnees.lire("repas", id);
    if (!repas?.recette || !Donnees.lire("recettes", repas.recette)) { choisirPlat(date, moment, titre); return; }
    const d = feuille(repas.nom, "or", () => {
      const m = Donnees.lire("repas", id);
      const r = m && Donnees.lire("recettes", m.recette);
      return r ? [
        el("p", { class: "discret" }, titre),
        // Changer les quantités remet les ingrédients dans la liste de courses.
        date <= Logique.versTexte(new Date()) && el("div", { class: "groupe interieur" }, caseCuisine(id, m, "Je l'ai cuisiné")),
        ...contenuRecette(r, m.personnes, (v) => Donnees.modifier("repas", id, { personnes: v, achetes: null })),
        el("div", { class: "boutons" },
          el("button", { type: "button", class: "bouton second", onclick: () => { d.close(); choisirPlat(date, moment, titre); } }, "Changer de plat"),
          el("button", { type: "button", class: "lien", onclick: () => { d.close(); retirer(id); } }, "Retirer")),
      ].filter(Boolean) : [];
    }, `repas-${id}`);
  };

  // --- Les trois vues ---
  const periode = (jours) => el("div", { class: "sous-titre" },
    el("p", { class: "discret" }, `Du ${jourCourt(jours[0])} au ${jourCourt(jours[6])}`),
    el("div", { class: "fleches" },
      el("button", { type: "button", class: "fleche", "aria-label": "7 jours précédents", "data-cle": "avant", disabled: decalage === 0, onclick: () => { decalage -= 1; redessiner(); } }, icone("gauche")),
      el("button", { type: "button", class: "fleche", "aria-label": "7 jours suivants", "data-cle": "apres", disabled: decalage === SEMAINES - 1, onclick: () => { decalage += 1; redessiner(); } }, icone("droite"))));

  const vueSemaine = (aujourdhui) => {
    const jours = joursAffiches(aujourdhui);
    return [periode(jours), el("div", { class: "semaine-repas" }, jours.map((d) => el("section", {},
      el("h2", { class: "jour-repas" }, nomDuJour(d, aujourdhui)),
      el("div", { class: "groupe" }, Object.entries(MOMENTS).map(([moment, nom]) => {
        const m = Donnees.lire("repas", `${d}-${moment}`);
        const titre = `${nom}, ${nomDuJour(d, aujourdhui).toLowerCase()}`;
        return ligne({
          cle: `repas-${d}-${moment}`, titre: m ? m.nom : nom, detail: m && (m.recette ? `${nom}, ${personnes(m.personnes)}` : nom),
          valeur: m ? null : "Choisir", ouvre: true, onclick: () => ouvrirRepas(d, moment, titre),
        });
      })))))];
  };

  const vueRecettes = () => {
    const recettes = lister();
    return [
      el("p", { class: "note" }, Contenu.noteCuisson),
      el("div", { class: "groupe" }, recettes.length
        ? recettes.map((r) => ligne({ cle: `recette-${r.id}`, titre: r.nom, detail: personnes(r.personnes), valeur: Logique.texteDuree(r.duree), ouvre: true, onclick: () => ouvrirRecette(r.id) }))
        : el("p", { class: "vide" }, "Ton carnet est vide. Ajoute un plat que tu aimes.")),
      el("button", { type: "button", class: "bouton", "data-cle": "nouvelle-recette", onclick: () => editerRecette(null) }, "Ajouter une recette"),
    ];
  };

  const vueCourses = (aujourdhui) => {
    const jours = joursAffiches(aujourdhui);
    const repas = Donnees.lister("repas").filter((m) => jours.includes(m.date));
    const { aPrendre, pris } = Logique.listeCourses(repas, Donnees.lister("recettes"));
    const ajoutes = Donnees.lister("courses").sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

    // Cocher un ingrédient le note sur chaque repas concerné.
    const noter = (a, oui) => a.repas.forEach((id, i) =>
      Donnees.modifier("repas", id, { [`achetes.${a.cle}`]: oui ? true : null }, { silencieux: i < a.repas.length - 1 }));
    const caseIngredient = (cochee) => (a) => ({
      rayon: Logique.rayon(a.nom, Contenu.rayons), nom: a.nom,
      element: caseACocher({ cle: `${cochee ? "pris" : "course"}-${a.cle}`, texte: majuscule(a.nom), cochee, valeur: Logique.texteQuantite(a.quantite, a.unite, true), basculer: (oui) => noter(a, oui) }),
    });
    const caseAjoutee = (a) => ({
      rayon: Logique.rayon(a.nom, Contenu.rayons), nom: a.nom,
      element: caseACocher({ cle: `ajout-${a.id}`, texte: majuscule(a.nom), cochee: a.pris === true, basculer: (oui) => Donnees.modifier("courses", a.id, { pris: oui ? true : null }) }),
    });
    const restants = [...aPrendre.map(caseIngredient(false)), ...ajoutes.filter((a) => !a.pris).map(caseAjoutee)];
    const faits = [...pris.map(caseIngredient(true)), ...ajoutes.filter((a) => a.pris).map(caseAjoutee)];

    const champ = el("input", { type: "text", maxlength: 80, placeholder: "Pain, savon…", "data-cle": "champ-course" });
    const ajouter = () => {
      const nom = champ.value.trim();
      if (!nom) return;
      champ.value = "";
      Donnees.modifier("courses", idHasard(), { nom });
      document.querySelector('[data-cle="champ-course"]').focus();
    };
    champ.addEventListener("keydown", (e) => { if (e.key === "Enter") ajouter(); });

    const rayons = [...Contenu.rayons.map(([titre]) => titre), "Autres"]
      .map((titre) => [titre, restants.filter((x) => x.rayon === titre).sort((a, b) => a.nom.localeCompare(b.nom, "fr"))])
      .filter(([, articles]) => articles.length);
    return [
      periode(jours),
      el("div", { class: "carte ajout" }, el("label", {}, "Ajouter un article", champ), el("button", { type: "button", class: "bouton second", onclick: ajouter }, "Ajouter")),
      rayons.length
        ? el("div", { class: "semaine-repas" }, rayons.map(([titre, articles]) => el("section", {},
            el("h2", { class: "jour-repas" }, titre), el("div", { class: "groupe" }, articles.map((x) => x.element)))))
        : el("div", { class: "groupe" }, el("p", { class: "vide" }, faits.length ? "Tout est pris." : "Rien à acheter. Les ingrédients des repas prévus arriveront ici.")),
      faits.length > 0 && el("section", {},
        el("h2", { class: "jour-repas" }, "Déjà pris"), el("div", { class: "groupe" }, faits.map((x) => x.element)),
        ajoutes.some((a) => a.pris) && el("button", {
          type: "button", class: "lien", "data-cle": "effacer-pris",
          onclick: () => {
            const retires = ajoutes.filter((a) => a.pris);
            retires.forEach((a) => Donnees.supprimer("courses", a.id));
            message("Articles effacés.", { texte: "Annuler", action: () => retires.forEach(({ id, ...fiche }) => Donnees.modifier("courses", id, fiche)) });
          },
        }, "Effacer mes articles pris")),
    ].filter(Boolean);
  };

  const afficher = ({ aujourdhui }) => [
    el("header", { class: "entete" }, el("h1", {}, "Festin")),
    el("div", { class: "segments", role: "group", "aria-label": "Choisir la vue" }, VUES.map(([id, nom]) =>
      el("button", { type: "button", "aria-pressed": String(vue === id), "data-cle": `vue-${id}`, onclick: () => { vue = id; redessiner(); } }, nom))),
    ...{ semaine: vueSemaine, recettes: vueRecettes, courses: vueCourses }[vue](aujourdhui),
  ];

  // Toucher l'onglet ramène à la semaine en cours.
  const revenir = () => { vue = "semaine"; decalage = 0; };

  globalThis.EcranRepas = { afficher, aCuisiner, revenir };
})();
