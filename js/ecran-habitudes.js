// Grille du mois, sommeil et journal passés, gestion des habitudes.
(() => {
  const { el, icone, message, dialogue, date: dateLisible, SOMMEIL, HUMEURS } = Interface;
  const INITIALES = ["L", "M", "M", "J", "V", "S", "D"];
  const NOMS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

  const carteMois = (h, mois, fiches, aujourdhui) => {
    const dates = Logique.joursDuMois(mois);
    const total = Logique.nombreDeFois(Object.values(fiches), h.id);
    const courant = mois === aujourdhui.slice(0, 7);
    return el("section", { class: "carte" },
      el("h2", {}, h.nom),
      el("p", { class: "total" }, total ? `${total} fois ce mois-${courant ? "ci" : "là"}` : courant ? "Quand tu veux" : "\u00a0"),
      el("div", { class: "mois" },
        INITIALES.map((i) => el("span", { class: "initiale", "aria-hidden": "true" }, i)),
        dates.map((d, i) => {
          const cochee = Logique.estCochee(fiches[d], h.id);
          return el("button", {
            type: "button", class: `jour${d === aujourdhui ? " ce-jour" : ""}`,
            style: i === 0 ? `grid-column-start:${Logique.jourSemaine(d)}` : null,
            "data-cle": `${h.id}-${d}`, "aria-pressed": String(cochee), disabled: d > aujourdhui,
            "aria-label": `${h.nom}, ${dateLisible(d, { day: "numeric", month: "long" })}`,
            onclick: () => Donnees.modifier("jours", d, { [`habitudes.${h.id}`]: cochee ? null : true }),
          }, String(i + 1));
        })));
  };

  const editer = (h, habitudes) => {
    const nom = el("input", { type: "text", maxlength: 80, value: h?.nom ?? "", placeholder: "Une toute petite habitude" });
    const jours = new Set(h?.jours ?? [1, 2, 3, 4, 5, 6, 7]);
    const erreur = el("p", { class: "discret", role: "alert" });
    const contenu = el("div", { class: "formulaire" },
      el("label", {}, "Nom", nom),
      el("fieldset", {}, el("legend", {}, "Jours"),
        el("div", { class: "semaine" }, NOMS.map((n, i) =>
          el("button", {
            type: "button", class: "jour", "aria-label": n, "aria-pressed": String(jours.has(i + 1)),
            onclick: (e) => {
              if (!jours.delete(i + 1)) jours.add(i + 1);
              e.currentTarget.setAttribute("aria-pressed", String(jours.has(i + 1)));
            },
          }, INITIALES[i])))),
      erreur);
    const enregistrer = () => {
      const texte = nom.value.trim();
      if (!texte) { erreur.textContent = "Donne un petit nom à cette habitude."; nom.focus(); return; }
      if (!jours.size) { erreur.textContent = "Choisis au moins un jour."; return; }
      const id = h?.id ?? "h" + Array.from(crypto.getRandomValues(new Uint8Array(8)), (o) => o.toString(16).padStart(2, "0")).join("");
      const champs = { nom: texte, jours: [...jours].sort() };
      if (!h) champs.ordre = Math.max(-1, ...habitudes.map((x) => x.ordre ?? 0)) + 1;
      d.close();
      Donnees.modifier("habitudes", id, champs);
    };
    nom.addEventListener("keydown", (e) => { if (e.key === "Enter") enregistrer(); });
    const d = dialogue(h ? "Modifier l'habitude" : "Nouvelle habitude", contenu, [
      el("button", { type: "button", class: "lien", onclick: () => d.close() }, "Annuler"),
      el("button", { type: "button", class: "bouton", onclick: enregistrer }, "Enregistrer"),
    ]);
  };

  const deplacer = (visibles, i, sens) => {
    const ordre = [...visibles];
    [ordre[i], ordre[i + sens]] = [ordre[i + sens], ordre[i]];
    ordre.forEach((h, n) => Donnees.modifier("habitudes", h.id, { ordre: n }, { silencieux: n < ordre.length - 1 }));
  };

  const carteGestion = (habitudes) => {
    const visibles = habitudes.filter((h) => !h.masquee);
    const masquees = habitudes.filter((h) => h.masquee);
    return el("section", { class: "carte" },
      el("h2", {}, "Mes habitudes"),
      el("p", { class: "discret" }, "La première de la liste est celle gardée les mauvais jours : mets la plus facile en haut."),
      el("ul", { class: "liste" },
        visibles.map((h, i) => el("li", {},
          el("button", { type: "button", class: "lien nom", "data-cle": `modifier-${h.id}`, onclick: () => editer(h, habitudes) }, h.nom),
          el("button", { type: "button", class: "rondbouton", "aria-label": `Monter ${h.nom}`, "data-cle": `monter-${h.id}`, disabled: i === 0, onclick: () => deplacer(visibles, i, -1) }, icone("haut")),
          el("button", { type: "button", class: "rondbouton", "aria-label": `Descendre ${h.nom}`, "data-cle": `descendre-${h.id}`, disabled: i === visibles.length - 1, onclick: () => deplacer(visibles, i, 1) }, icone("bas")),
          el("button", {
            type: "button", class: "lien", "aria-label": `Masquer ${h.nom}`,
            onclick: () => { Donnees.modifier("habitudes", h.id, { masquee: true }); message("Habitude masquée. Son historique est gardé."); },
          }, "Masquer"))),
        masquees.map((h) => el("li", { class: "masquee" }, el("span", { class: "nom" }, h.nom),
          el("button", { type: "button", class: "lien", "aria-label": `Réafficher ${h.nom}`, onclick: () => Donnees.modifier("habitudes", h.id, { masquee: null }) }, "Réafficher")))),
      el("button", { type: "button", class: "bouton", "data-cle": "ajouter", onclick: () => editer(null, habitudes) }, "Ajouter une habitude"));
  };

  const carteSouvenirs = (fiches, allerAuJour) => {
    const lignes = Object.entries(fiches)
      .filter(([, j]) => j.journal || j.humeur || j.mauvaisJour || Object.keys(j.sommeil ?? {}).length)
      .sort(([a], [b]) => b.localeCompare(a));
    return el("section", { class: "carte" },
      el("h2", {}, "Sommeil et journal"),
      lignes.length
        ? el("ul", { class: "liste souvenirs" }, lignes.map(([d, j]) => {
            const s = j.sommeil ?? {};
            const duree = Logique.texteDuree(Logique.dureeSommeil(s.coucher, s.lever));
            const nuit = [duree, s.ressenti && SOMMEIL[s.ressenti - 1][0].toLowerCase()].filter(Boolean).join(", ");
            const infos = [nuit && `Nuit : ${nuit}`, j.humeur && `Humeur : ${HUMEURS[j.humeur - 1][0].toLowerCase()}`, j.mauvaisJour && "Journée douce"]
              .filter(Boolean).join(" · ");
            return el("li", {}, el("button", { type: "button", class: "souvenir", "data-cle": `souvenir-${d}`, onclick: () => allerAuJour(d) },
              el("strong", {}, dateLisible(d, { weekday: "long", day: "numeric" })),
              infos && el("span", { class: "discret" }, infos),
              j.journal && el("span", { class: "extrait" }, j.journal)));
          }))
        : el("p", { class: "discret" }, "Tes nuits et tes notes du mois apparaîtront ici."));
  };

  const afficher = ({ mois, aujourdhui, allerAuMois, allerAuJour }) => {
    const habitudes = Logique.trier(Donnees.lister("habitudes"));
    const fiches = Object.fromEntries(Donnees.lister("jours").filter((j) => j.id.startsWith(mois + "-")).map((j) => [j.id, j]));
    const montrees = habitudes.filter((h) => !h.masquee || Logique.nombreDeFois(Object.values(fiches), h.id));
    const reussies = Object.values(fiches).filter(Logique.journeeReussie).length;
    return [
      el("header", { class: "entete" },
        el("div", {}, el("h1", {}, "Habitudes"),
          el("p", { class: "discret" }, dateLisible(mois + "-01", { month: "long", year: "numeric" }),
            reussies ? ` · ${reussies} ${reussies > 1 ? "journées réussies" : "journée réussie"}` : "")),
        el("div", { class: "fleches" },
          el("button", { type: "button", class: "rondbouton", "aria-label": "Mois précédent", "data-cle": "avant", onclick: () => allerAuMois(Logique.ajouterMois(mois, -1)) }, icone("gauche")),
          el("button", { type: "button", class: "rondbouton", "aria-label": "Mois suivant", "data-cle": "apres", disabled: mois >= aujourdhui.slice(0, 7), onclick: () => allerAuMois(Logique.ajouterMois(mois, 1)) }, icone("droite")))),
      el("div", { class: "cartes" }, montrees.map((h) => carteMois(h, mois, fiches, aujourdhui)),
        carteSouvenirs(fiches, allerAuJour), carteGestion(habitudes)),
    ];
  };

  globalThis.EcranHabitudes = { afficher };
})();
