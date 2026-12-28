// Écran d'accueil : la journée affichée (aujourd'hui, ou un jour passé à compléter).
(() => {
  const { el, icone, choixVisages, caseACocher, message, date: dateLisible, SOMMEIL, HUMEURS } = Interface;

  // Le journal s'enregistre tout seul, peu après la frappe.
  let enAttente = null;
  let minuterie;
  const enregistrerJournal = () => {
    clearTimeout(minuterie);
    if (!enAttente) return;
    const { date, texte } = enAttente;
    enAttente = null;
    Donnees.modifier("jours", date, { journal: texte === "" ? null : texte }, { silencieux: true });
  };

  const carteHabitudes = (date, jour, habitudes) =>
    el("section", { class: "carte" },
      el("h2", {}, "Habitudes"),
      habitudes.length
        ? habitudes.map((h) => caseACocher({
            cle: `habitude-${h.id}`, texte: h.nom, cochee: Logique.estCochee(jour, h.id),
            basculer: (oui) => Donnees.modifier("jours", date, { [`habitudes.${h.id}`]: oui ? true : null }),
          }))
        : el("p", { class: "discret" }, "Rien de prévu ce jour-là. Profite."));

  const carteSommeil = (date, jour) => {
    const s = { ...jour.sommeil };
    const duree = el("span", { class: "duree", "aria-live": "polite" });
    const montrerDuree = () => { duree.textContent = Logique.texteDuree(Logique.dureeSommeil(s.coucher, s.lever)); };
    const heure = (champ, texte) =>
      el("label", {}, texte, el("input", {
        type: "time", value: s[champ] ?? "", "data-cle": `sommeil-${champ}`,
        oninput: (e) => {
          s[champ] = e.target.value;
          Donnees.modifier("jours", date, { [`sommeil.${champ}`]: e.target.value || null }, { silencieux: true });
          montrerDuree();
        },
      }));
    montrerDuree();
    return el("section", { class: "carte" },
      el("h2", {}, "Sommeil", duree),
      choixVisages({
        nom: "Comment as-tu dormi ?", cle: "ressenti", options: SOMMEIL, valeur: jour.sommeil?.ressenti,
        choisir: (v) => Donnees.modifier("jours", date, { "sommeil.ressenti": v }),
      }),
      el("div", { class: "heures" }, heure("coucher", "Coucher"), heure("lever", "Lever")));
  };

  const carteJournal = (date, jour) =>
    el("section", { class: "carte" },
      el("h2", {}, "Journal"),
      choixVisages({
        nom: "Humeur du jour", cle: "humeur", options: HUMEURS, valeur: jour.humeur,
        choisir: (v) => Donnees.modifier("jours", date, { humeur: v }),
      }),
      el("textarea", {
        rows: 3, "aria-label": "Journal du jour", placeholder: "Une ligne suffit, si tu en as envie.",
        "data-cle": "journal", value: jour.journal ?? "",
        oninput: (e) => {
          enAttente = { date, texte: e.target.value };
          clearTimeout(minuterie);
          minuterie = setTimeout(enregistrerJournal, 400);
        },
        onblur: enregistrerJournal,
      }));

  const carteMauvaisJour = (date, jour, habitudes) => {
    const m = jour.mauvaisJour;
    const h = habitudes.find((x) => x.id === m.habitude);
    return el("section", { class: "carte douce" },
      el("h2", {}, icone("feuille"), "Journée réussie"),
      el("p", {}, "Le reste peut attendre. Si tu en as l'énergie, juste ceci :"),
      h && caseACocher({
        cle: `habitude-${h.id}`, texte: h.nom, cochee: Logique.estCochee(jour, h.id),
        basculer: (oui) => Donnees.modifier("jours", date, { [`habitudes.${h.id}`]: oui ? true : null }),
      }),
      caseACocher({
        cle: "petite-action", texte: m.action, cochee: m.actionFaite === true,
        basculer: (oui) => Donnees.modifier("jours", date, { "mauvaisJour.actionFaite": oui }),
      }),
      el("button", {
        type: "button", class: "lien", "data-cle": "mauvais-jour",
        onclick: () => Donnees.modifier("jours", date, { mauvaisJour: null }),
      }, "Revenir à la journée normale"));
  };

  const afficher = ({ date, aujourdhui, allerAuJour }) => {
    enregistrerJournal();
    const jour = Donnees.lire("jours", date) ?? {};
    const toutes = Donnees.lister("habitudes");
    const prevues = Logique.habitudesDuJour(toutes, date);
    const mauvais = Boolean(jour.mauvaisJour);

    const entete = el("header", { class: "entete" },
      el("div", {},
        el("h1", {}, date === aujourdhui ? "Aujourd'hui" : dateLisible(date, { weekday: "long" })),
        el("p", { class: "discret" }, dateLisible(date, date === aujourdhui
          ? { weekday: "long", day: "numeric", month: "long" }
          : { day: "numeric", month: "long", year: "numeric" }))),
      el("div", { class: "fleches" },
        date !== aujourdhui && el("button", { type: "button", class: "lien", "data-cle": "retour", onclick: () => allerAuJour(aujourdhui) }, "Aujourd'hui"),
        el("button", { type: "button", class: "rondbouton", "aria-label": "Jour précédent", "data-cle": "avant", onclick: () => allerAuJour(Logique.ajouterJours(date, -1)) }, icone("gauche")),
        el("button", { type: "button", class: "rondbouton", "aria-label": "Jour suivant", "data-cle": "apres", disabled: date >= aujourdhui, onclick: () => allerAuJour(Logique.ajouterJours(date, 1)) }, icone("droite"))));

    if (mauvais) {
      return [entete, el("div", { class: "colonne" },
        carteMauvaisJour(date, jour, toutes),
        el("details", { "data-cle": "reste" },
          el("summary", {}, "Sommeil et journal, si tu veux"),
          el("div", { class: "cartes" }, carteSommeil(date, jour), carteJournal(date, jour))))];
    }
    return [entete,
      el("div", { class: "cartes" }, carteHabitudes(date, jour, prevues), carteSommeil(date, jour), carteJournal(date, jour)),
      el("button", {
        type: "button", class: "bouton mauvais", "data-cle": "mauvais-jour",
        onclick: () => {
          const m = Logique.preparerMauvaisJour(toutes, jour, date, Contenu.petitesActions);
          Donnees.modifier("jours", date, { mauvaisJour: m });
          scrollTo(0, 0);
          message("C'est noté. Cette journée compte comme réussie.");
        },
      }, icone("feuille"), "Mauvais jour")];
  };

  globalThis.EcranAujourdhui = { afficher, enregistrerJournal };
})();
