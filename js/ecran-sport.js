// Sport : séance du jour, voyage, minutes par semaine, séances et programme.
(() => {
  const { el, ligne, feuille, message, dialogue, choixJours, date: dateLisible } = Interface;
  const TYPES = { marche: "Marche", course: "Course", velo: "Vélo", etirements: "Étirements", yoga: "Yoga", mobilite: "Mobilité" };
  const JOURS = ["lun.", "mar.", "mer.", "jeu.", "ven.", "sam.", "dim."];
  const ETAPES = Contenu.etapes;
  let semaineChoisie = null;

  const distance = (d) => `${d.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} km`;
  const minutes = (m) => `${m} minute${m > 1 ? "s" : ""}`;
  const resume = (s) => [Logique.texteDuree(s.duree), s.distance && distance(s.distance)].filter(Boolean).join(", ");
  const position = () => {
    const total = Logique.minutesTotales(Donnees.lister("seances"));
    return Logique.positionVoyage(total - (Donnees.lire("reglages", "voyage")?.depart ?? 0), ETAPES);
  };

  const ouvrirEtape = (i, cle, arrivee = false) => {
    const p = position();
    feuille(ETAPES[i].nom, "bleu", () => [
      arrivee && el("p", { class: "duree" }, "Nouvelle étape atteinte"),
      i <= p.etape
        ? el("p", { class: "recit" }, ETAPES[i].texte)
        : el("p", {}, `Encore ${minutes(ETAPES[i].minutes - ETAPES[p.etape].minutes - (p.fini ? 0 : ETAPES[p.etape + 1].minutes - ETAPES[p.etape].minutes - p.reste))} d'effort avant d'y arriver. Le récit t'attend sur place.`),
    ].filter(Boolean), cle);
  };

  // Enregistre une séance et annonce une étape si on vient d'y arriver.
  // remplace : ancienne fiche à retirer, quand la séance change de jour.
  const enregistrer = (id, champs, remplace = null) => {
    const avant = position().etape;
    if (remplace) Donnees.supprimer("seances", remplace);
    Donnees.modifier("seances", id, champs);
    const apres = position().etape;
    if (apres > avant) ouvrirEtape(apres, `etape-${apres}`, true);
    else message("Séance notée.");
  };

  const choixType = (valeur) => el("select", { "aria-label": "Activité" },
    Object.entries(TYPES).map(([id, nom]) => el("option", { value: id, selected: id === valeur }, nom)));
  const champDuree = (valeur) => el("input", { type: "text", inputmode: "numeric", maxlength: 4, value: valeur });
  const lireDuree = (champ) => {
    const d = /^\d+$/.test(champ.value.trim()) ? Number(champ.value) : 0;
    return Logique.dureeValide(d) ? d : null;
  };

  // Fenêtre avec Annuler, Enregistrer et parfois Supprimer. valider renvoie un texte d'erreur, ou rien.
  const formulaire = (titre, champs, valider, supprimer) => {
    const erreur = el("p", { class: "erreur", role: "alert" });
    const d = dialogue(titre, el("div", { class: "formulaire" }, champs, erreur), [
      supprimer && el("button", { type: "button", class: "lien danger", onclick: () => { d.close(); supprimer(); } }, "Supprimer"),
      el("button", { type: "button", class: "lien", onclick: () => d.close() }, "Annuler"),
      el("button", { type: "button", class: "bouton", onclick: () => {
        const r = valider();
        if (typeof r === "string") { erreur.textContent = r; return; }
        d.close();
        r();
      } }, "Enregistrer"),
    ].filter(Boolean), "bleu");
  };

  const idHasard = () => "s" + Array.from(crypto.getRandomValues(new Uint8Array(8)), (o) => o.toString(16).padStart(2, "0")).join("");

  // base : séance à modifier (avec id) ou valeurs proposées.
  const editerSeance = (base, aujourdhui, existe = false) => {
    const type = choixType(base.type);
    const jour = el("input", { type: "date", max: aujourdhui, value: base.date });
    const duree = champDuree(base.duree);
    const km = el("input", { type: "text", inputmode: "decimal", maxlength: 7, value: base.distance ? String(base.distance).replace(".", ",") : "" });
    const zoneKm = el("label", {}, "Distance en km (facultatif)", km);
    const montrer = () => { zoneKm.hidden = !Logique.AVEC_DISTANCE.includes(type.value); };
    type.addEventListener("change", montrer);
    montrer();
    formulaire(existe ? "Modifier la séance" : "Noter une séance", [
      el("label", {}, "Activité", type), el("label", {}, "Jour", jour), el("label", {}, "Durée en minutes", duree), zoneKm,
    ], () => {
      const d = lireDuree(duree);
      if (!Logique.dateValide(jour.value) || jour.value > aujourdhui) return "Choisis un jour, aujourd'hui ou avant.";
      if (!d) return "Indique une durée en minutes, de 1 à 1440.";
      const k = zoneKm.hidden ? null : Logique.lireDistance(km.value);
      if (k === undefined) return "Indique une distance comme 2,5, ou laisse vide.";
      const nom = type.value === base.type && base.nom ? base.nom : TYPES[type.value];
      // Une fiche du programme est liée à son jour : si le jour change, elle devient une séance libre.
      const memeJour = base.id && jour.value === base.date;
      return () => enregistrer(memeJour ? base.id : idHasard(), { nom, type: type.value, date: jour.value, duree: d, distance: k }, existe && !memeJour ? base.id : null);
    }, existe && (() => {
      const { id, ...fiche } = base;
      Donnees.supprimer("seances", id);
      message("Séance supprimée.", { texte: "Annuler", action: () => Donnees.modifier("seances", id, fiche) });
    }));
  };

  const editerProgramme = (p, programme) => {
    const nom = el("input", { type: "text", maxlength: 60, value: p?.nom ?? "", placeholder: "Une sortie toute simple" });
    const type = choixType(p?.type ?? "marche");
    const duree = champDuree(p?.duree ?? 15);
    const jours = choixJours(p?.jours ?? []);
    formulaire(p ? "Modifier le programme" : "Ajouter au programme", [
      el("label", {}, "Nom", nom), el("label", {}, "Activité", type), el("label", {}, "Durée en minutes", duree), jours.element,
    ], () => {
      const d = lireDuree(duree);
      if (!nom.value.trim()) return "Donne un nom à cette séance.";
      if (!d) return "Indique une durée en minutes, de 1 à 1440.";
      if (!jours.valeur().length) return "Choisis au moins un jour.";
      const champs = { nom: nom.value.trim(), type: type.value, duree: d, jours: jours.valeur() };
      if (!p) champs.ordre = Math.max(-1, ...programme.map((x) => x.ordre ?? 0)) + 1;
      return () => Donnees.modifier("programme", p?.id ?? idHasard(), champs);
    }, p && (() => {
      const { id, ...fiche } = p;
      Donnees.supprimer("programme", id);
      message("Retirée du programme. Tes séances faites sont gardées.", { texte: "Annuler", action: () => Donnees.modifier("programme", id, fiche) });
    }));
  };

  // Les séances prévues ce jour, avec leur séance faite s'il y en a une.
  const prevues = (date) => Logique.habitudesDuJour(Donnees.lister("programme"), date)
    .map((p) => ({ ...p, faite: Donnees.lire("seances", `${date}-${p.id}`) }));

  const seanceDuJour = (aujourdhui, programme) => {
    const liste = prevues(aujourdhui);
    const premiere = programme[0];
    return el("section", {},
      el("div", { class: "titre" }, el("h2", {}, "Séance du jour")),
      liste.length
        ? liste.map((p) => el("div", { class: "carte seance" },
            el("div", {}, el("h3", {}, p.nom), el("p", { class: "discret" }, p.faite ? `Faite, ${resume(p.faite)}` : Logique.texteDuree(p.duree))),
            el("div", { class: "boutons" },
              p.faite
                ? el("button", { type: "button", class: "bouton second", "data-cle": `faire-${p.id}`, onclick: () => editerSeance({ ...p.faite, id: `${aujourdhui}-${p.id}` }, aujourdhui, true) }, "Modifier")
                : [el("button", { type: "button", class: "bouton", "data-cle": `faire-${p.id}`, onclick: () => enregistrer(`${aujourdhui}-${p.id}`, { nom: p.nom, type: p.type, duree: p.duree, date: aujourdhui }) }, "C'est fait"),
                   el("button", { type: "button", class: "bouton second", "data-cle": `ajuster-${p.id}`, "aria-label": `Ajuster ${p.nom}`, onclick: () => editerSeance({ id: `${aujourdhui}-${p.id}`, nom: p.nom, type: p.type, duree: p.duree, date: aujourdhui }, aujourdhui) }, "Ajuster")])))
        : el("div", { class: "carte seance" }, el("p", {}, "Rien de prévu aujourd'hui. Le repos fait partie du voyage.")),
      el("button", {
        type: "button", class: "lien", "data-cle": "noter",
        onclick: () => editerSeance({ type: premiere?.type ?? "marche", duree: premiere?.duree ?? 15, date: aujourdhui }, aujourdhui),
      }, liste.length ? "Noter une autre séance" : "Noter une séance"));
  };

  const voyage = () => {
    const p = position();
    const suivante = ETAPES[p.etape + 1];
    return el("section", {},
      el("div", { class: "titre" }, el("h2", {}, "Le voyage")),
      CarteVoyage.carteVoyage({ etapes: ETAPES, position: p, choisir: ouvrirEtape }),
      p.fini
        ? el("div", { class: "note" }, el("p", {}, "Tu as terminé le voyage."),
            el("button", {
              type: "button", class: "lien", "data-cle": "repartir",
              onclick: () => {
                Donnees.modifier("reglages", "voyage", { depart: Logique.minutesTotales(Donnees.lister("seances")) });
                message("Nouveau départ depuis la Comté. Tes séances sont gardées.");
              },
            }, "Repartir de la Comté"))
        : el("p", { class: "note" }, el("strong", {}, `Prochaine étape : ${suivante.nom}.`), ` Encore ${minutes(p.reste)} d'effort.`));
  };

  const graphique = (seances, aujourdhui) => {
    const semaines = Logique.minutesParSemaine(seances, aujourdhui, 8);
    const max = Math.max(...semaines.map((s) => s.minutes));
    if (!semaines.some((s) => s.lundi === semaineChoisie)) semaineChoisie = semaines.at(-1).lundi;
    const nomSemaine = (s, i) => i === 7 ? "Cette semaine" : `Semaine du ${Logique.versDate(s.lundi).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}`;
    const lecture = el("p", { class: "lecture", "aria-live": "polite" });
    const barres = semaines.map((s, i) => el("button", {
      type: "button", class: "barre-semaine", "data-cle": `semaine-${s.lundi}`, "aria-label": `${nomSemaine(s, i)} : ${minutes(s.minutes)}`,
      onclick: () => { semaineChoisie = s.lundi; choisir(); },
    }, el("span", { class: "tige", style: `height:${max ? Math.round((s.minutes / max) * 100) : 0}%` })));
    const choisir = () => {
      const i = semaines.findIndex((s) => s.lundi === semaineChoisie);
      barres.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
      lecture.replaceChildren(el("strong", {}, minutes(semaines[i].minutes)), el("span", { class: "discret" }, nomSemaine(semaines[i], i)));
    };
    choisir();
    return el("section", { class: "carte" }, el("h2", {}, "Minutes par semaine"), lecture,
      el("div", { class: "barres", role: "group", "aria-label": "Les 8 dernières semaines" }, barres),
      el("div", { class: "axe", "aria-hidden": "true" }, el("span", {}, "Il y a 7 semaines"), el("span", {}, "Cette semaine")));
  };

  const recentes = (seances, aujourdhui) => el("section", {},
    el("div", { class: "titre" }, el("h2", {}, "Séances récentes")),
    el("div", { class: "groupe" }, seances.length
      ? seances.slice(0, 5).map((s) => ligne({
          cle: `seance-${s.id}`, titre: s.nom, detail: dateLisible(s.date, { weekday: "long", day: "numeric", month: "long" }), valeur: resume(s),
          ouvre: true, onclick: () => editerSeance(s, aujourdhui, true),
        }))
      : el("p", { class: "vide" }, "Tes séances apparaîtront ici.")));

  const monProgramme = (programme) => el("section", {},
    el("div", { class: "titre" }, el("h2", {}, "Mon programme")),
    el("div", { class: "groupe" }, programme.length
      ? programme.map((p) => ligne({
          cle: `programme-${p.id}`, titre: p.nom, detail: p.jours.length === 7 ? "Tous les jours" : p.jours.map((j) => JOURS[j - 1]).join(", "),
          valeur: Logique.texteDuree(p.duree), ouvre: true, onclick: () => editerProgramme(p, programme),
        }))
      : el("p", { class: "vide" }, "Aucune séance prévue.")),
    el("button", { type: "button", class: "lien", "data-cle": "ajouter-programme", onclick: () => editerProgramme(null, programme) }, "Ajouter une séance au programme"));

  const afficher = ({ aujourdhui }) => {
    const programme = Logique.trier(Donnees.lister("programme"));
    const seances = Donnees.lister("seances").sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
    return [
      el("header", { class: "entete" }, el("h1", {}, "Sport")),
      el("div", { class: "colonnes" },
        el("div", {}, seanceDuJour(aujourdhui, programme), voyage()),
        el("div", {}, graphique(seances, aujourdhui), recentes(seances, aujourdhui), monProgramme(programme))),
    ];
  };

  globalThis.EcranSport = { afficher, prevues };
})();
