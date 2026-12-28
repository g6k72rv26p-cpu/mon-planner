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

  const semaine = (date, aujourdhui, jeu, allerAuJour) =>
    el("div", { class: "bande", role: "group", "aria-label": "Choisir un jour" },
      Logique.semaineAutour(date, aujourdhui).map((d) => {
        const reussie = jeu.reussies.has(d);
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

  const entete = (date, aujourdhui, jeu, allerAuJour) => {
    const suivante = Logique.ajouterJours(date, 7);
    const derniere = Logique.semaineAutour(date, aujourdhui).includes(aujourdhui);
    return el("header", {},
      el("h1", {}, date === aujourdhui ? "Jour" : dateLisible(date, { weekday: "long" })),
      el("div", { class: "sous-titre" },
        el("p", { class: "discret" }, dateLisible(date, date === aujourdhui
          ? { weekday: "long", day: "numeric", month: "long" }
          : { day: "numeric", month: "long", year: "numeric" })),
        el("div", { class: "fleches" },
          date !== aujourdhui && el("button", { type: "button", class: "lien", "data-cle": "retour", "aria-label": "Revenir à aujourd'hui", onclick: () => allerAuJour(aujourdhui) }, "Aujourd'hui"),
          el("button", { type: "button", class: "fleche", "aria-label": "Semaine précédente", "data-cle": "avant", onclick: () => allerAuJour(Logique.ajouterJours(date, -7)) }, icone("gauche")),
          el("button", { type: "button", class: "fleche", "aria-label": "Semaine suivante", "data-cle": "apres", disabled: derniere, onclick: () => allerAuJour(suivante > aujourdhui ? aujourdhui : suivante) }, icone("droite")))),
      semaine(date, aujourdhui, jeu, allerAuJour));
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

  const ouvrirJournal = (date) => feuille("Livre", "orange", () => {
    enregistrerJournal();
    const jour = lireJour(date);
    return [
      choixVisages({
        nom: "Humeur du jour", cle: "humeur", options: HUMEURS, valeur: jour.humeur,
        choisir: (v) => Donnees.modifier("jours", date, { humeur: v }),
      }),
      el("textarea", {
        rows: 5, "aria-label": "Page du jour", placeholder: "Une ligne suffit, si tu en as envie.",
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
      el("div", { class: "titre" }, el("h2", {}, "Ma journée")),
      el("div", { class: "groupe" },
        date === aujourdhui && EcranSport.prevues(date).map((p) => ligne({
          cle: `seance-du-jour-${p.id}`, ic: "sentier", teinte: "bleu", titre: "Séance du jour", detail: p.nom,
          valeur: p.faite ? "Faite" : Logique.texteDuree(p.duree), ouvre: "page", onclick: () => { location.hash = "sport"; },
        })),
        EcranRepas.aCuisiner(date),
        ligne({ cle: "ouvrir-sommeil", ic: "lune", teinte: "indigo", titre: "Sommeil", valeur: nuit || "À noter", ouvre: true, onclick: () => ouvrirSommeil(date) }),
        ligne({ cle: "ouvrir-journal", ic: "livre", teinte: "orange", titre: "Livre", valeur: journal || "À écrire", ouvre: true, onclick: () => ouvrirJournal(date) })));
  };

  const lienSuivi = () => el("a", { class: "lien suivi", href: "#habitudes", "data-cle": "suivi" }, "Cahier", icone("droite"));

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
        cle: "mauvais-jour", ic: "pluie", teinte: "rose", titre: "Mauvais jour", detail: "Alléger la journée, sans rien perdre",
        onclick: () => {
          const m = Logique.preparerMauvaisJour(toutes, jour, date, Contenu.petitesActions);
          Donnees.modifier("jours", date, { mauvaisJour: m });
          scrollTo(0, 0);
          message("C'est noté. Cette journée compte comme réussie.");
        },
      })));
  };

  // --- Rendez-vous iCloud, en lecture seule ---
  const heure = (d) => d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const heureLe = (r, jour) => r.journee || (r.du < jour && r.au > jour) ? "Journée" : r.du < jour ? `Jusqu'à ${heure(r.fin)}` : heure(r.debut);
  const ouvrirRendezVous = (r, cle) => feuille(r.titre, "bleu", () => {
    const jour = (d) => dateLisible(d, { weekday: "long", day: "numeric", month: "long" });
    const quand = r.journee ? (r.du === r.au ? `${jour(r.du)}, toute la journée` : `Du ${jour(r.du).toLowerCase()} au ${jour(r.au).toLowerCase()}`)
      : r.du === r.au ? `${jour(r.du)}, de ${heure(r.debut)} à ${heure(r.fin)}` : `Du ${jour(r.du).toLowerCase()}, ${heure(r.debut)}, au ${jour(r.au).toLowerCase()}, ${heure(r.fin)}`;
    return [el("p", { class: "duree" }, quand), r.lieu && el("p", { class: "long" }, r.lieu), r.notes && el("p", { class: "long" }, r.notes),
      el("p", { class: "discret" }, `${r.calendrier ? `Calendrier « ${r.calendrier} ». ` : ""}Pour le modifier, ouvre l'app Calendrier.`)].filter(Boolean);
  }, cle);
  const ligneRendezVous = (r, jour, cle) => ligne({ cle, ic: "calendrier", teinte: "bleu", titre: r.titre, detail: r.lieu.split("\n")[0], valeur: heureLe(r, jour), ouvre: true, onclick: () => ouvrirRendezVous(r, cle) });
  const ouvrirAVenir = (aujourdhui) => feuille("Les 30 prochains jours", "bleu", () => {
    const jours = Array.from({ length: 30 }, (_, i) => Logique.ajouterJours(aujourdhui, i + 1));
    const tous = Agenda.entre(jours[0], jours[29]);
    const remplis = jours.map((d) => [d, tous.filter((r) => r.du <= d && r.au >= d)]).filter(([, l]) => l.length);
    return remplis.length ? remplis.map(([d, liste]) => el("section", {},
      el("h3", { class: "jour-agenda" }, d === jours[0] ? "Demain" : dateLisible(d, { weekday: "long", day: "numeric", month: "long" })),
      el("div", { class: "groupe interieur" }, liste.map((r, i) => ligneRendezVous(r, d, `a-venir-${d}-${i}`)))))
      : [el("p", {}, "Rien de prévu dans ton calendrier.")];
  }, "a-venir");
  const rendezVous = (date, aujourdhui) => {
    const relie = Agenda.relie();
    const liste = relie ? Agenda.entre(date, date) : [];
    const quand = Agenda.quand();
    const recu = quand && new Date(quand);
    const misAJour = recu ? `Mis à jour ${Logique.versTexte(recu) === aujourdhui ? "" : `le ${dateLisible(Logique.versTexte(recu), { day: "numeric", month: "long" })} `}à ${heure(recu)}` : "Première lecture en cours…";
    return el("section", { id: "rendez-vous", "data-date": date },
      el("div", { class: "titre" }, el("h2", {}, "Rendez-vous"),
        relie && el("button", { type: "button", class: "lien", "data-cle": "actualiser", "aria-label": "Actualiser les rendez-vous", onclick: (e) => { e.currentTarget.textContent = "Lecture…"; Agenda.actualiser(true); } }, "Actualiser")),
      el("div", { class: "groupe" }, relie
        ? [liste.length ? liste.map((r, i) => ligneRendezVous(r, date, `rendez-vous-${i}`)) : quand && el("p", { class: "vide" }, "Aucun rendez-vous."),
           date === aujourdhui && ligne({ cle: "a-venir", titre: "Les 30 prochains jours", ouvre: true, onclick: () => ouvrirAVenir(aujourdhui) })].flat()
        : ligne({ cle: "relier", ic: "calendrier", teinte: "bleu", titre: "Relier mon calendrier", detail: "Pour voir tes rendez-vous iCloud ici", ouvre: "page", onclick: () => { location.hash = "reglages"; } })),
      relie && el("p", { class: "note", role: "status" }, Agenda.erreur() ? `${Agenda.erreur()} ${recu ? `${misAJour}.` : ""}` : `${misAJour}.`));
  };
  // Ne redessine que cette partie : le reste de l'écran ne bouge pas pendant qu'on écrit.
  const redessinerRendezVous = (aujourdhui) => {
    const zone = document.getElementById("rendez-vous");
    if (!zone) return;
    const cle = zone.contains(document.activeElement) ? document.activeElement.dataset.cle : null;
    zone.replaceWith(rendezVous(zone.dataset.date, aujourdhui));
    if (cle) document.querySelector(`#rendez-vous [data-cle="${CSS.escape(cle)}"]`)?.focus({ preventScroll: true });
  };

  // Résumé du héros, ou un mot de bienvenue après une absence. Jamais de reproche.
  const resumeHeros = (jeu) => {
    const rang = ContenuJeu.rangs[jeu.rang].nom;
    const texte = jeu.reprise ? "La route t'a attendu. Une seule petite action suffit."
      : [jeu.serie ? `${jeu.serie} jour${jeu.serie > 1 ? "s" : ""} de suite` : "La route commence ici", `${jeu.xpJour} XP aujourd'hui`].join(", ");
    return el("a", { class: "carte heros", href: "#heros", "data-cle": "heros" }, Avatar(jeu.rang, jeu.equipement),
      el("span", { class: "nom" }, el("strong", {}, jeu.reprise ? "Bon retour" : `${rang}, niveau ${jeu.niveau}`), el("span", { class: "detail" }, texte)),
      el("span", { class: "chevron" }, icone("droite")));
  };

  const afficher = ({ date, aujourdhui, jeu, allerAuJour }) => {
    enregistrerJournal();
    const jour = lireJour(date);
    const toutes = Donnees.lister("habitudes");
    return [
      el("div", { class: "flottant" },
        el("a", { class: "verre rondverre", href: "#reglages", "aria-label": "Réglages", "data-cle": "reglages" }, icone("reglages"))),
      entete(date, aujourdhui, jeu, allerAuJour),
      el("div", { class: "colonnes" },
        el("div", {}, date === aujourdhui && resumeHeros(jeu), rendezVous(date, aujourdhui)),
        el("div", {}, jour.mauvaisJour ? mauvaisJour(date, jour, toutes) : habitudesDuJour(date, jour, toutes), maJournee(date, jour, aujourdhui))),
    ];
  };

  globalThis.EcranAujourdhui = { afficher, redessinerRendezVous, enregistrerJournal };
})();
