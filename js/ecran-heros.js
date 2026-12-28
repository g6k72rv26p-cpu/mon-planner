// Héros : rang et avatar, compétences, défis de la semaine, chapitre, Gué et équipement.
(() => {
  const { el, icone, ligne, avancee, feuille, formulaire, message, date: dateLisible } = Interface;
  const C = ContenuJeu;
  const competence = (id) => C.competences.find((c) => c.id === id);
  const jourLong = (d) => dateLisible(d, { weekday: "long", day: "numeric", month: "long" }).toLowerCase();
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

  const portrait = (jeu) => {
    const suivant = C.rangs[jeu.rang + 1];
    return el("section", { class: "carte portrait" }, Avatar(jeu.rang, jeu.equipement),
      el("div", {},
        el("h2", {}, `${C.rangs[jeu.rang].nom}, niveau ${jeu.niveau}`),
        el("p", { class: "discret" }, suivant ? `${suivant.nom} au niveau ${suivant.niveau}.` : "Le plus haut rang. La route continue."),
        el("div", { class: "chiffres" },
          el("span", {}, icone("serie"), ` ${pluriel(jeu.serie, "jour")} de suite`),
          el("span", {}, icone("auberge"), ` ${pluriel(jeu.auberge, "nuit")} à l'auberge`)),
        el("p", { class: "discret" }, jeu.xpJour >= C.plafondJour ? "Ton sac d'XP est plein pour aujourd'hui. Repose-toi." : `${jeu.xpJour} XP aujourd'hui, record de ${pluriel(jeu.record, "jour")} de suite.`)));
  };

  const competences = (jeu) => el("section", {},
    el("div", { class: "titre" }, el("h2", {}, "Compétences")),
    el("div", { class: "groupe" }, C.competences.map(({ id, nom, emoji, aide }) => {
      const c = jeu.competences[id];
      const pret = c.xp >= c.besoin && !jeu.regulier;
      return avancee({ ic: emoji, titre: `${nom}, niveau ${c.niveau}`, detail: pret ? `Prêt à monter : il faut ${C.regularite.jours} journées réussies sur ${C.regularite.sur}` : aide,
        valeur: `${Math.min(c.xp, c.besoin)} / ${c.besoin} XP`, part: c.xp / c.besoin });
    })));

  const objectif = (o) => avancee({ ic: competence(o.competence).emoji, titre: o.nom, detail: o.texte,
    valeur: o.jour ? "Accompli" : `${o.fait} / ${o.but}`, part: o.fait / o.but });

  const defis = (jeu, aujourdhui) => el("section", {},
    el("div", { class: "titre" }, el("h2", {}, "Défis de la semaine")),
    el("p", { class: "note" }, `Jusqu'au ${jourLong(Logique.ajouterJours(Jeu.lundiDe(aujourdhui), 6))}. ${C.xp.defi} XP chacun.`),
    el("div", { class: "groupe" }, jeu.defis.map(objectif)));

  const chapitre = (c) => [el("p", { class: "recit" }, c.texte), el("div", { class: "groupe interieur" }, c.quetes.map(objectif))];
  const histoire = (jeu) => {
    const ouverts = jeu.chapitres.filter((c) => c.ouvert);
    const actuel = ouverts.at(-1);
    const suivant = jeu.chapitres[ouverts.length];
    return el("section", {},
      el("div", { class: "titre" }, el("h2", {}, `${actuel.acte} : ${actuel.lieu}`)),
      el("div", { class: "carte" }, chapitre(actuel),
        suivant && el("p", { class: "discret" }, `Chapitre suivant le ${dateLisible(suivant.ouverture, { day: "numeric", month: "long" }).toLowerCase()}. Ces quêtes resteront ouvertes.`)),
      ouverts.length > 1 && el("div", { class: "groupe apres-carte" }, ouverts.slice(0, -1).reverse().map((c) => ligne({
        cle: `chapitre-${c.acte}`, titre: `${c.acte} : ${c.lieu}`, valeur: c.fini ? "Accompli" : `${c.quetes.filter((q) => q.jour).length} / ${c.quetes.length}`, ouvre: true,
        onclick: () => feuille(c.lieu, "", () => chapitre(c), `chapitre-${c.acte}`),
      }))));
  };

  // Le Gué : un jour de repos choisi à l'avance, qui compte comme une journée réussie.
  const prevoirGue = (aujourdhui, prevus) => {
    const demain = Logique.ajouterJours(aujourdhui, 1);
    const fin = Logique.ajouterJours(aujourdhui, C.gueAvance);
    const jour = el("input", { type: "date", min: demain, max: fin, value: demain });
    formulaire("Prévoir un Gué", "", [
      el("p", {}, "Un vrai jour de repos, décidé à l'avance. Il compte comme une journée réussie, une fois par semaine."),
      el("label", {}, "Jour de repos", jour)], () => {
      const d = jour.value;
      if (!Logique.dateValide(d) || d < demain || d > fin) return `Choisis un jour entre demain et le ${jourLong(fin)}.`;
      if (prevus.some((g) => Jeu.lundiDe(g) === Jeu.lundiDe(d))) return "Tu as déjà un Gué cette semaine-là.";
      return () => { Donnees.modifier("jours", d, { gue: aujourdhui }); message("Gué prévu. Repose-toi vraiment."); };
    });
  };
  const gue = (aujourdhui, jeu) => {
    const prevus = [...jeu.gues].sort();
    const aVenir = prevus.filter((d) => d > aujourdhui);
    return el("section", {},
      el("div", { class: "titre" }, el("h2", {}, "Le Gué")),
      el("div", { class: "groupe" },
        jeu.gues.has(aujourdhui) && el("p", { class: "vide" }, "C'est aujourd'hui ton jour de repos. Il est déjà réussi."),
        aVenir.map((d) => ligne({ cle: `gue-${d}`, ic: "gue", titre: dateLisible(d, { weekday: "long", day: "numeric", month: "long" }), valeur: "Annuler",
          onclick: () => { Donnees.modifier("jours", d, { gue: null }); message("Gué annulé."); } })),
        ligne({ cle: "prevoir-gue", ic: "gue", titre: "Prévoir un jour de repos", detail: "Il protège ta série", ouvre: true, onclick: () => prevoirGue(aujourdhui, prevus) })));
  };

  const equipement = (jeu) => el("section", { class: "carte" }, el("h2", {}, "Équipement"),
    el("ul", { class: "equipement" }, C.equipement.map((e) => el("li", {}, e.nom, el("span", { class: "detail" },
      jeu.equipement.includes(e.id) ? "Gagné" : e.semaines ? "Une semaine aux 3 défis relevés" : `${competence(e.competence).nom}, niveau ${e.niveau}`)))));

  const regles = () => feuille("Comment ça marche", "", () => [
    el("p", {}, "Tu n'as rien de plus à saisir : tout vient de ce que tu notes déjà."),
    el("ul", { class: "etapes" }, [
      `Habitude cochée : ${C.xp.habitude} XP, dans la compétence choisie dans le Cahier.`,
      `Séance : 1 XP par minute, de ${C.seance.min} à ${C.seance.max}.`,
      `Repas cuisiné : ${C.xp.cuisine} XP. Il se coche dans Jour ou dans Festin.`,
      `Page du Livre : ${C.xp.livre} XP, dès ${C.pagesMin} caractères.`,
      `Nuit notée : ${C.xp.nuit} XP, et ${C.xp.longueNuit} de plus à partir de 7 heures.`,
      `Défi relevé : ${C.xp.defi} XP. Quête accomplie : ${C.xp.quete} XP.`,
    ].map((t) => el("li", {}, t))),
    el("p", {}, `On s'arrête à ${C.plafondCompetence} XP par compétence et ${C.plafondJour} XP par jour : la régularité compte plus que l'excès.`),
    el("p", {}, `Une seule action, un « Mauvais jour » ou un Gué suffit pour réussir une journée. Un jour manqué est couvert par une nuit à l'auberge. Tu en gagnes une tous les ${C.auberge.tousLes} jours de suite, ${C.auberge.max} au plus.`),
    el("p", {}, `Pour monter de niveau, il faut ${C.regularite.jours} journées réussies sur les ${C.regularite.sur} dernières. L'XP en trop n'est pas perdue.`),
  ], "regles");

  const afficher = ({ aujourdhui, jeu }) => [
    el("header", { class: "entete" }, el("h1", {}, "Héros"), el("button", { type: "button", class: "lien", "data-cle": "regles", onclick: regles }, "Comment ça marche")),
    el("div", { class: "colonnes" },
      el("div", {}, portrait(jeu), defis(jeu, aujourdhui), histoire(jeu)),
      el("div", {}, competences(jeu), gue(aujourdhui, jeu), equipement(jeu))),
  ];

  globalThis.EcranHeros = { afficher };
})();
