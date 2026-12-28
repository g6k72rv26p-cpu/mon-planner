// Écran d'accueil : la journée affichée (aujourd'hui, ou un jour passé à compléter).
(() => {
  const { el, icone, choixVisages, caseACocher, ligne, feuille, message, date: dateLisible, SOMMEIL, HUMEURS } = Interface;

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

  const lireJour = (date) => Donnees.lire("jours", date) ?? {};

  const caseHabitude = (date, jour, h) => caseACocher({
    cle: `habitude-${h.id}`, texte: h.nom, cochee: Logique.estCochee(jour, h.id),
    basculer: (oui) => Donnees.modifier("jours", date, { [`habitudes.${h.id}`]: oui ? true : null }),
  });

  const semaine = (date, aujourdhui, allerAuJour) =>
    el("div", { class: "bande", role: "group", "aria-label": "Choisir un jour" },
      Logique.semaineAutour(date, aujourdhui).map((d) => {
        const reussie = Logique.journeeReussie(lireJour(d));
        const nom = dateLisible(d, { weekday: "long", day: "numeric", month: "long" });
        return el("button", {
          type: "button", class: "date", "data-cle": `jour-${d}`, disabled: d > aujourdhui,
          "aria-current": d === date ? "date" : null,
          "aria-label": nom + (reussie ? ", journée réussie" : ""),
          onclick: () => allerAuJour(d),
        },
          el("span", {}, dateLisible(d, { weekday: "short" }).toLowerCase()),
          el("span", { class: "numero" }, String(Number(d.slice(8)))),
          el("span", { class: "reussie" }, reussie && icone("coche")));
      }));

  const entete = (date, aujourdhui, allerAuJour) => {
    const suivante = Logique.ajouterJours(date, 7);
    const derniere = Logique.semaineAutour(date, aujourdhui).includes(aujourdhui);
    return el("header", {},
      el("h1", {}, date === aujourdhui ? "Aujourd'hui" : dateLisible(date, { weekday: "long" })),
      el("div", { class: "sous-titre" },
        el("p", { class: "discret" }, dateLisible(date, date === aujourdhui
          ? { weekday: "long", day: "numeric", month: "long" }
          : { day: "numeric", month: "long", year: "numeric" })),
        el("div", { class: "fleches" },
          date !== aujourdhui && el("button", { type: "button", class: "lien", "data-cle": "retour", "aria-label": "Revenir à aujourd'hui", onclick: () => allerAuJour(aujourdhui) }, "Aujourd'hui"),
          el("button", { type: "button", class: "fleche", "aria-label": "Semaine précédente", "data-cle": "avant", onclick: () => allerAuJour(Logique.ajouterJours(date, -7)) }, icone("gauche")),
          el("button", { type: "button", class: "fleche", "aria-label": "Semaine suivante", "data-cle": "apres", disabled: derniere, onclick: () => allerAuJour(suivante > aujourdhui ? aujourdhui : suivante) }, icone("droite")))),
      semaine(date, aujourdhui, allerAuJour));
  };

  const ouvrirSommeil = (date) => feuille("Sommeil", "indigo", () => {
    const s = { ...lireJour(date).sommeil };
    const duree = el("p", { class: "duree", "aria-live": "polite" });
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
    return [
      choixVisages({
        nom: "Comment as-tu dormi ?", cle: "ressenti", options: SOMMEIL, valeur: s.ressenti,
        choisir: (v) => Donnees.modifier("jours", date, { "sommeil.ressenti": v }),
      }),
      el("div", { class: "heures" }, heure("coucher", "Coucher"), heure("lever", "Lever")),
      duree,
    ];
  }, "ouvrir-sommeil");

  const ouvrirJournal = (date) => feuille("Journal", "orange", () => {
    enregistrerJournal();
    const jour = lireJour(date);
    return [
      choixVisages({
        nom: "Humeur du jour", cle: "humeur", options: HUMEURS, valeur: jour.humeur,
        choisir: (v) => Donnees.modifier("jours", date, { humeur: v }),
      }),
      el("textarea", {
        rows: 5, "aria-label": "Journal du jour", placeholder: "Une ligne suffit, si tu en as envie.",
        "data-cle": "journal", value: jour.journal ?? "",
        oninput: (e) => {
          enAttente = { date, texte: e.target.value };
          clearTimeout(minuterie);
          minuterie = setTimeout(enregistrerJournal, 400);
        },
        onblur: enregistrerJournal,
      }),
    ];
  }, "ouvrir-journal");

  const maJournee = (date, jour, aujourdhui) => {
    const s = jour.sommeil ?? {};
    const nuit = Logique.texteDuree(Logique.dureeSommeil(s.coucher, s.lever)) || (s.ressenti && SOMMEIL[s.ressenti - 1][0]);
    const journal = (jour.humeur && HUMEURS[jour.humeur - 1][0]) || (jour.journal && "Écrit");
    return el("section", {},
      el("div", { class: "titre large" }, el("h2", {}, "Ma journée")),
      el("div", { class: "groupe" },
        date === aujourdhui && EcranSport.prevues(date).map((p) => ligne({
          cle: `seance-du-jour-${p.id}`, ic: "sport", teinte: "bleu", titre: "Séance du jour", detail: p.nom,
          valeur: p.faite ? "Faite" : Logique.texteDuree(p.duree), ouvre: "page", onclick: () => { location.hash = "sport"; },
        })),
        ligne({ cle: "ouvrir-sommeil", ic: "lune", teinte: "indigo", titre: "Sommeil", valeur: nuit || "À noter", ouvre: true, onclick: () => ouvrirSommeil(date) }),
        ligne({ cle: "ouvrir-journal", ic: "crayon", teinte: "orange", titre: "Journal", valeur: journal || "À écrire", ouvre: true, onclick: () => ouvrirJournal(date) })));
  };

  const lienSuivi = () => el("a", { class: "lien suivi", href: "#habitudes", "data-cle": "suivi" }, "Suivi", icone("droite"));

  const mauvaisJour = (date, jour, habitudes) => {
    const m = jour.mauvaisJour;
    const h = habitudes.find((x) => x.id === m.habitude);
    return el("section", {},
      el("div", { class: "titre" }, el("h2", {}, "Journée réussie"), lienSuivi()),
      el("p", { class: "note" }, "Le reste peut attendre. Si tu en as l'énergie, juste ceci :"),
      el("div", { class: "groupe" },
        h && caseHabitude(date, jour, h),
        caseACocher({
          cle: "petite-action", texte: m.action, cochee: m.actionFaite === true,
          basculer: (oui) => Donnees.modifier("jours", date, { "mauvaisJour.actionFaite": oui }),
        })),
      el("button", {
        type: "button", class: "lien", "data-cle": "mauvais-jour",
        onclick: () => Donnees.modifier("jours", date, { mauvaisJour: null }),
      }, "Revenir à la journée normale"));
  };

  const habitudesDuJour = (date, jour, toutes) => {
    const prevues = Logique.habitudesDuJour(toutes, date);
    return el("section", {},
      el("div", { class: "titre" }, el("h2", {}, "Habitudes"),
        lienSuivi()),
      el("div", { class: "groupe" },
        prevues.length
          ? prevues.map((h) => caseHabitude(date, jour, h))
          : el("p", { class: "vide" }, "Rien de prévu ce jour-là. Profite.")),
      el("div", { class: "groupe" }, ligne({
        cle: "mauvais-jour", ic: "feuille", teinte: "rose", titre: "Mauvais jour", detail: "Alléger la journée, sans rien perdre",
        onclick: () => {
          const m = Logique.preparerMauvaisJour(toutes, jour, date, Contenu.petitesActions);
          Donnees.modifier("jours", date, { mauvaisJour: m });
          scrollTo(0, 0);
          message("C'est noté. Cette journée compte comme réussie.");
        },
      })));
  };

  const afficher = ({ date, aujourdhui, allerAuJour }) => {
    enregistrerJournal();
    const jour = lireJour(date);
    const toutes = Donnees.lister("habitudes");
    return [
      el("div", { class: "flottant" },
        el("a", { class: "verre rondverre", href: "#reglages", "aria-label": "Réglages", "data-cle": "reglages" }, icone("reglages"))),
      entete(date, aujourdhui, allerAuJour),
      el("div", { class: "colonnes" },
        jour.mauvaisJour ? mauvaisJour(date, jour, toutes) : habitudesDuJour(date, jour, toutes),
        maJournee(date, jour, aujourdhui)),
    ];
  };

  globalThis.EcranAujourdhui = { afficher, enregistrerJournal };
})();
