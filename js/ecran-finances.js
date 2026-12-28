// Finances : ce qu'il reste, les catégories, l'épargne, les dépenses et le budget.
// Tous les montants sont des nombres entiers de centimes.
(() => {
  const { el, icone, ligne, feuille, formulaire, message, idHasard, date: dateLisible } = Interface;
  const { texteMontant: euros, lireMontant } = Logique;
  const CATEGORIES = Object.fromEntries(Contenu.categories);
  const TEINTE = "canard";
  const ERREUR_MONTANT = "Indique un montant comme 12,50.";
  const TYPES = {
    revenu: { titre: "Revenus", ajouter: "Ajouter un revenu", exemple: "Salaire", vide: "Ce que tu reçois chaque mois." },
    charge: { titre: "Charges fixes", ajouter: "Ajouter une charge", exemple: "Loyer", vide: "Ce qui part chaque mois : loyer, abonnements, assurances." },
  };
  let decalage = 0; // 0 : mois de budget en cours, -1 : le précédent…

  const reglages = () => ({ jourPaie: 1, epargne: 0, ...Donnees.lire("reglages", "budget") });
  const nomCategorie = (id) => CATEGORIES[id] ?? "Autre";
  const jourMois = (d) => dateLisible(d, { day: "numeric", month: "long" });
  const jourLong = (d) => dateLisible(d, { weekday: "long", day: "numeric", month: "long" });
  const recentsDabord = (a, b) => b.date.localeCompare(a.date) || (b.ordre ?? 0) - (a.ordre ?? 0);
  const dans = (liste, { debut, fin }) => liste.filter((x) => x.date >= debut && x.date < fin).sort(recentsDabord);
  const somme = (liste) => liste.reduce((t, x) => t + x.montant, 0);
  const versementsDe = (id) => Donnees.lister("versements").filter((v) => v.projet === id).sort(recentsDabord);

  const champMontant = (centimes) => el("input", {
    type: "text", inputmode: "decimal", autocomplete: "off", maxlength: 14, placeholder: "0,00",
    value: centimes ? (centimes / 100).toFixed(2).replace(".", ",").replace(",00", "") : "",
  });
  const champJour = (valeur, aujourdhui) => el("input", { type: "date", max: aujourdhui, value: valeur });
  const jourCorrect = (champ, aujourdhui) => Logique.dateValide(champ.value) && champ.value <= aujourdhui;

  const supprimerAvecRetour = (collection, id, texte) => {
    const fiche = Donnees.lire(collection, id);
    Donnees.supprimer(collection, id);
    message(texte, { texte: "Annuler", action: () => Donnees.modifier(collection, id, fiche) });
  };

  // --- Dépenses ---
  const choixCategorie = (depart) => {
    let choisie = depart;
    const boutons = Contenu.categories.map(([id, nom]) => el("button", {
      type: "button", class: "pastille", "aria-pressed": String(id === choisie),
      onclick: () => { choisie = id; boutons.forEach((b, i) => b.setAttribute("aria-pressed", String(Contenu.categories[i][0] === id))); },
    }, nom));
    return { element: el("fieldset", {}, el("legend", {}, "Catégorie"), el("div", { class: "pastilles" }, boutons)), valeur: () => choisie };
  };

  const editerDepense = (depense, aujourdhui) => {
    const montant = champMontant(depense?.montant);
    const categorie = choixCategorie(depense ? depense.categorie : null);
    const nom = el("input", { type: "text", maxlength: 60, value: depense?.nom ?? "" });
    const jour = champJour(depense?.date ?? aujourdhui, aujourdhui);
    const f = formulaire(depense ? "Modifier la dépense" : "Noter une dépense", TEINTE, [
      el("label", {}, "Montant en euros", montant), categorie.element,
      el("label", {}, "Note (facultatif)", nom), el("label", {}, "Jour", jour),
    ], () => {
      const m = lireMontant(montant.value);
      if (!m) return ERREUR_MONTANT;
      if (!categorie.valeur()) return "Choisis une catégorie.";
      if (!jourCorrect(jour, aujourdhui)) return "Choisis un jour, aujourd'hui ou avant.";
      return () => {
        Donnees.modifier("depenses", depense?.id ?? idHasard(), {
          montant: m, categorie: categorie.valeur(), nom: nom.value.trim() || null, date: jour.value, ordre: depense?.ordre ?? Date.now(),
        });
        message(depense ? "Dépense modifiée." : "Dépense notée.");
      };
    }, depense && (() => supprimerAvecRetour("depenses", depense.id, "Dépense supprimée.")));
    return f;
  };

  const ligneDepense = (d, aujourdhui, avant = () => {}) => ligne({
    cle: `depense-${d.id}`, titre: d.nom ?? nomCategorie(d.categorie),
    detail: d.nom ? `${nomCategorie(d.categorie)}, ${jourLong(d.date).toLowerCase()}` : jourLong(d.date),
    valeur: euros(d.montant), ouvre: true, onclick: () => { avant(); editerDepense(d, aujourdhui); },
  });

  // Toutes les dépenses du mois de budget, ou celles d'une seule catégorie.
  const ouvrirListe = (titre, cle, periode, aujourdhui, garder = () => true) => {
    const d = feuille(titre, TEINTE, () => {
      const liste = dans(Donnees.lister("depenses"), periode).filter(garder);
      return [
        el("p", { class: "duree" }, euros(somme(liste))),
        el("div", { class: "groupe interieur" }, liste.map((x) => ligneDepense(x, aujourdhui, () => d.close()))),
      ];
    }, cle);
  };

  // --- Budget ---
  const editerLigne = (type, l, fermer) => {
    const nom = el("input", { type: "text", maxlength: 60, placeholder: TYPES[type].exemple, value: l?.nom ?? "" });
    const montant = champMontant(l?.montant);
    formulaire(l ? "Modifier" : TYPES[type].ajouter, TEINTE, [
      el("label", {}, "Nom", nom), el("label", {}, "Montant par mois, en euros", montant),
    ], () => {
      const m = lireMontant(montant.value);
      if (!nom.value.trim()) return "Donne un nom.";
      if (!m) return ERREUR_MONTANT;
      return () => Donnees.modifier("budget", l?.id ?? idHasard(), { type, nom: nom.value.trim(), montant: m });
    }, l && (() => { fermer(); supprimerAvecRetour("budget", l.id, "Ligne supprimée."); }));
  };

  const ouvrirLignes = (type) => {
    const d = feuille(TYPES[type].titre, TEINTE, () => {
      const lignes = Donnees.lister("budget").filter((l) => l.type === type).sort((a, b) => b.montant - a.montant || a.nom.localeCompare(b.nom, "fr"));
      return [
        lignes.length
          ? el("div", { class: "groupe interieur" }, lignes.map((l) => ligne({ cle: `ligne-${l.id}`, titre: l.nom, valeur: euros(l.montant), ouvre: true, onclick: () => editerLigne(type, l, () => d.close()) })))
          : el("p", { class: "discret" }, TYPES[type].vide),
        el("div", { class: "boutons" }, el("button", { type: "button", class: "bouton", "data-cle": "ajouter-ligne", onclick: () => editerLigne(type, null) }, TYPES[type].ajouter)),
      ];
    }, `budget-${type}`);
  };

  const editerPaie = () => {
    const choix = el("select", {}, Array.from({ length: 31 }, (_, i) =>
      el("option", { value: i + 1, selected: reglages().jourPaie === i + 1 }, i ? `Le ${i + 1}` : "Le 1er")));
    formulaire("Jour de paie", TEINTE, [
      el("label", {}, "Ton mois de budget commence", choix),
      el("p", { class: "discret aide" }, "Si le mois est plus court, le dernier jour est utilisé."),
    ], () => () => { decalage = 0; Donnees.modifier("reglages", "budget", { jourPaie: Number(choix.value) }); });
  };

  const editerEpargne = () => {
    const montant = champMontant(reglages().epargne);
    formulaire("Épargne prévue", TEINTE, [
      el("label", {}, "Montant par mois, en euros", montant),
      el("p", { class: "discret aide" }, "Cette somme est retirée d'avance de ce qu'il te reste. Laisse vide pour ne rien prévoir."),
    ], () => {
      const m = lireMontant(montant.value);
      if (!m && !/^0*$/.test(montant.value.trim())) return ERREUR_MONTANT;
      return () => Donnees.modifier("reglages", "budget", { epargne: m });
    });
  };

  // --- Épargne ---
  const editerProjet = (p, fermer) => {
    const nom = el("input", { type: "text", maxlength: 60, placeholder: "Vacances", value: p?.nom ?? "" });
    const but = champMontant(p?.but);
    formulaire(p ? "Modifier le projet" : "Nouveau projet", TEINTE, [
      el("label", {}, "Nom", nom), el("label", {}, "But en euros", but),
    ], () => {
      const m = lireMontant(but.value);
      if (!nom.value.trim()) return "Donne un nom à ce projet.";
      if (!m) return ERREUR_MONTANT;
      return () => { fermer?.(); Donnees.modifier("projets", p?.id ?? idHasard(), { nom: nom.value.trim(), but: m, ordre: p?.ordre ?? Date.now() }); };
    }, p && (() => {
      fermer();
      const { id, ...fiche } = p;
      const verses = versementsDe(id);
      verses.forEach((v) => Donnees.supprimer("versements", v.id));
      Donnees.supprimer("projets", id);
      message("Projet et versements supprimés.", { texte: "Annuler", action: () => {
        verses.forEach(({ id: v, ...reste }) => Donnees.modifier("versements", v, reste, { silencieux: true }));
        Donnees.modifier("projets", id, fiche);
      } });
    }));
  };

  // sens : 1 pour verser, -1 pour retirer.
  const editerVersement = (projet, sens, v, aujourdhui, fermer) => {
    const montant = champMontant(v && Math.abs(v.montant));
    const jour = champJour(v?.date ?? aujourdhui, aujourdhui);
    const autres = somme(versementsDe(projet)) - (v?.montant ?? 0);
    formulaire(v ? (sens > 0 ? "Modifier le versement" : "Modifier le retrait") : sens > 0 ? "Mettre de côté" : "Retirer", TEINTE, [
      el("label", {}, "Montant en euros", montant), el("label", {}, "Jour", jour),
      sens < 0 && el("p", { class: "discret aide" }, "Un retrait revient dans ce qu'il te reste à dépenser."),
    ].filter(Boolean), () => {
      const m = lireMontant(montant.value);
      if (!m) return ERREUR_MONTANT;
      if (!jourCorrect(jour, aujourdhui)) return "Choisis un jour, aujourd'hui ou avant.";
      if (autres + sens * m < 0) return sens < 0 ? `Ce projet contient ${euros(autres)}.` : "Des retraits dépasseraient alors ce que contient le projet.";
      return () => Donnees.modifier("versements", v?.id ?? idHasard(), { projet, montant: sens * m, date: jour.value, ordre: v?.ordre ?? Date.now() });
    }, v && (() => {
      fermer();
      if (autres < 0) message("Ce versement a déjà servi à un retrait. Supprime d'abord le retrait.");
      else supprimerAvecRetour("versements", v.id, sens > 0 ? "Versement supprimé." : "Retrait supprimé.");
    }));
  };

  const jauge = (part) => el("span", { class: "jauge", "aria-hidden": "true" }, el("span", { style: `width:${Math.min(100, Math.max(0, part * 100))}%` }));

  const ouvrirProjet = (id, aujourdhui) => {
    const d = feuille(Donnees.lire("projets", id).nom, TEINTE, () => {
      const p = Donnees.lire("projets", id);
      if (!p) return [];
      const verses = versementsDe(id);
      const total = somme(verses);
      return [
        el("div", {},
          el("p", { class: "lecture" }, el("strong", {}, euros(total)), el("span", { class: "discret" }, `sur ${euros(p.but)}`)),
          jauge(total / p.but),
          el("p", { class: "discret" }, total >= p.but ? "But atteint." : `Encore ${euros(p.but - total)}.`)),
        el("div", { class: "boutons" },
          el("button", { type: "button", class: "bouton", "data-cle": "verser", onclick: () => editerVersement(id, 1, null, aujourdhui) }, "Mettre de côté"),
          total > 0 && el("button", { type: "button", class: "bouton second", "data-cle": "retirer", onclick: () => editerVersement(id, -1, null, aujourdhui) }, "Retirer")),
        verses.length > 0 && el("div", { class: "groupe interieur" }, verses.map((v) => ligne({
          cle: `versement-${v.id}`, titre: v.montant > 0 ? "Versement" : "Retrait", detail: jourLong(v.date),
          valeur: `${v.montant > 0 ? "+" : "−"} ${euros(Math.abs(v.montant))}`, ouvre: true,
          onclick: () => editerVersement(id, Math.sign(v.montant), v, aujourdhui, () => d.close()),
        }))),
        el("button", { type: "button", class: "lien", "data-cle": "modifier-projet", onclick: () => editerProjet({ ...p, id }, () => d.close()) }, "Modifier le projet"),
      ].filter(Boolean);
    }, `projet-${id}`);
  };

  // --- L'écran ---
  const resume = ({ bilan, periode, aujourdhui, enCours, regle }) => {
    const noter = el("button", { type: "button", class: "bouton", "data-cle": "noter-depense", onclick: () => editerDepense(null, aujourdhui) }, "Noter une dépense");
    const bloc = (titre, montant, ...suite) => el("section", { class: "carte resume" },
      el("div", {}, el("h2", {}, titre), montant !== null && el("p", { class: "somme" }, euros(montant)), ...suite));
    if (!enCours) return bloc("Tu as dépensé", bilan.depense);
    let carte;
    if (!regle) {
      carte = bloc("Ce qu'il te reste", null, el("p", { class: "discret" }, "Ajoute tes revenus et tes charges fixes : le reste à dépenser se calcule tout seul."));
      carte.append(el("div", { class: "boutons" },
        el("button", { type: "button", class: "bouton", "data-cle": "commencer-budget", onclick: () => ouvrirLignes("revenu") }, "Ajouter mes revenus"),
        el("button", { type: "button", class: "bouton second", "data-cle": "noter-depense", onclick: () => editerDepense(null, aujourdhui) }, "Noter une dépense")));
      return carte;
    }
    const jours = Logique.joursEntre(aujourdhui, periode.fin);
    carte = bilan.reste >= 0
      ? bloc("Il te reste", bilan.reste, el("p", { class: "discret" }, jours === 1 ? "Pour aujourd'hui, dernier jour avant la paie."
          : `Environ ${euros(Logique.parJour(bilan.reste, jours))} par jour pendant ${jours} jours.`))
      : bloc("Budget dépassé de", -bilan.reste, el("p", { class: "discret" }, `Le prochain mois de budget commence le ${jourMois(periode.fin).toLowerCase()}.`));
    carte.append(el("div", { class: "boutons" }, noter));
    return carte;
  };

  const categories = (depenses, periode, aujourdhui) => {
    const totaux = Logique.parCategorie(depenses);
    return el("section", {},
      el("div", { class: "titre" }, el("h2", {}, "Par catégorie")),
      el("div", { class: "groupe" }, totaux.length
        ? totaux.map(({ categorie, montant }) => el("button", {
            type: "button", class: "ligne categorie", "data-cle": `categorie-${categorie}`, "aria-haspopup": "dialog",
            onclick: () => ouvrirListe(nomCategorie(categorie), `categorie-${categorie}`, periode, aujourdhui, (d) => d.categorie === categorie),
          }, el("span", { class: "nom" }, nomCategorie(categorie)), el("span", { class: "valeur" }, euros(montant)), jauge(montant / totaux[0].montant)))
        : el("p", { class: "vide" }, "Aucune dépense sur cette période.")));
  };

  const epargne = (aujourdhui) => {
    const projets = Logique.trier(Donnees.lister("projets"));
    return el("section", {},
      el("div", { class: "titre" }, el("h2", {}, "Épargne")),
      el("div", { class: "groupe" }, projets.length
        ? projets.map((p) => {
            const total = somme(versementsDe(p.id));
            return el("button", { type: "button", class: "ligne categorie", "data-cle": `projet-${p.id}`, "aria-haspopup": "dialog", onclick: () => ouvrirProjet(p.id, aujourdhui) },
              el("span", { class: "nom" }, p.nom), el("span", { class: "valeur" }, `${euros(total)} sur ${euros(p.but)}`), jauge(total / p.but));
          })
        : el("p", { class: "vide" }, "Un voyage, un vélo, un coussin de sécurité : crée un projet et avance à ton rythme.")),
      el("button", { type: "button", class: "lien", "data-cle": "ajouter-projet", onclick: () => editerProjet(null) }, "Ajouter un projet"));
  };

  const dernieres = (depenses, periode, aujourdhui) => el("section", {},
    el("div", { class: "titre" }, el("h2", {}, "Dépenses")),
    el("div", { class: "groupe" }, depenses.length
      ? depenses.slice(0, 5).map((d) => ligneDepense(d, aujourdhui))
      : el("p", { class: "vide" }, "Tes dépenses apparaîtront ici.")),
    depenses.length > 5 && el("button", { type: "button", class: "lien", "data-cle": "tout-voir", onclick: () => ouvrirListe("Toutes les dépenses", "tout-voir", periode, aujourdhui) }, `Voir les ${depenses.length} dépenses`));

  const monBudget = (bilan, r) => el("section", {},
    el("div", { class: "titre" }, el("h2", {}, "Mon budget")),
    el("div", { class: "groupe" },
      ligne({ cle: "budget-paie", titre: "Jour de paie", valeur: r.jourPaie === 1 ? "Le 1er" : `Le ${r.jourPaie}`, ouvre: true, onclick: editerPaie }),
      ligne({ cle: "budget-revenu", titre: "Revenus", valeur: bilan.revenus ? euros(bilan.revenus) : "À remplir", ouvre: true, onclick: () => ouvrirLignes("revenu") }),
      ligne({ cle: "budget-charge", titre: "Charges fixes", valeur: bilan.charges ? euros(bilan.charges) : "À remplir", ouvre: true, onclick: () => ouvrirLignes("charge") }),
      ligne({ cle: "budget-epargne", titre: "Épargne prévue", valeur: r.epargne ? euros(r.epargne) : "Aucune", ouvre: true, onclick: editerEpargne })));

  const afficher = ({ aujourdhui }) => {
    const r = reglages();
    const periode = Logique.periodeBudget(aujourdhui, r.jourPaie, decalage);
    const toutes = Donnees.lister("depenses");
    const depenses = dans(toutes, periode);
    const lignes = Donnees.lister("budget");
    const bilan = Logique.bilanBudget({ lignes, epargne: r.epargne, depenses: toutes, versements: Donnees.lister("versements") }, periode);
    const enCours = decalage === 0;
    const aller = (n) => () => { decalage += n; Donnees.prevenir(); };
    return [
      el("header", { class: "entete" }, el("h1", {}, "Finances")),
      el("div", { class: "sous-titre periode" },
        el("p", { class: "discret" }, `Du ${jourMois(periode.debut)} au ${jourMois(Logique.ajouterJours(periode.fin, -1))}`),
        el("div", { class: "fleches" },
          el("button", { type: "button", class: "fleche", "aria-label": "Mois de budget précédent", "data-cle": "avant", disabled: !toutes.some((d) => d.date < periode.debut), onclick: aller(-1) }, icone("gauche")),
          el("button", { type: "button", class: "fleche", "aria-label": "Mois de budget suivant", "data-cle": "apres", disabled: enCours, onclick: aller(1) }, icone("droite")))),
      el("div", { class: "colonnes" },
        el("div", {},
          resume({ bilan, periode, aujourdhui, enCours, regle: lignes.some((l) => l.type === "revenu") }),
          categories(depenses, periode, aujourdhui)),
        el("div", {}, enCours && epargne(aujourdhui), dernieres(depenses, periode, aujourdhui), enCours && monBudget(bilan, r))),
    ];
  };

  // Toucher l'onglet ramène au mois de budget en cours.
  const revenir = () => { decalage = 0; };

  globalThis.EcranFinances = { afficher, revenir };
})();
