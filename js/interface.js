// Petits outils d'affichage partagés par les écrans.
(() => {
  // Crée un élément. Le texte est toujours inséré comme du texte, jamais comme du HTML.
  const el = (balise, attributs = {}, ...enfants) => {
    const e = document.createElement(balise);
    for (const [nom, valeur] of Object.entries(attributs)) {
      if (valeur === null || valeur === undefined || valeur === false) continue;
      if (nom.startsWith("on")) e.addEventListener(nom.slice(2), valeur);
      else if (nom === "value") e.value = valeur;
      else e.setAttribute(nom, valeur === true ? "" : valeur);
    }
    e.append(...enfants.flat().filter((x) => x !== null && x !== undefined && x !== false));
    return e;
  };

  const TRACES = {
    soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    grille: '<rect x="3.5" y="4.5" width="17" height="16" rx="4"/><path d="M3.5 9.5h17M8.5 2.5v4M15.5 2.5v4M9 15l2 2 4-4"/>',
    reglages: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    lune: '<path d="M20 14.5A8.500 8.500 0 1 1 9.500 4a6.800 6.800 0 0 0 10.500 10.500Z"/>',
    sport: '<path d="M3 9.500v5M6.500 6.500v11M17.500 6.500v11M21 9.500v5M6.500 12h11"/>',
    repas: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21v-7M17 14c-2.500 0-3-2-3-5s1.200-6 3-6z"/>',
    finances: '<path d="M18 7V5.500A1.500 1.500 0 0 0 16.500 4H6a2.500 2.500 0 0 0 0 5h12.500A1.500 1.500 0 0 1 20 10.500V18a2 2 0 0 1-2 2H6a2.500 2.500 0 0 1-2.500-2.500v-11M16 14.500h.5"/>',
    jarvis: '<path d="M12 3.500c.6 4.700 2.800 7 7.500 7.500-4.700.6-6.900 2.800-7.500 7.500-.6-4.700-2.800-6.900-7.500-7.500 4.700-.5 6.900-2.800 7.500-7.500ZM19 16.500v4M17 18.500h4"/>',
    envoyer: '<path d="M12 19.500v-15M5.500 11 12 4.500 18.500 11"/>',
    arret: '<rect x="6" y="6" width="12" height="12" rx="2.500" fill="currentColor"/>',
    crayon: '<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19 4 20ZM13 20h7"/>',
    gauche: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    droite: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
    haut: '<path d="M5.5 14.5 12 8l6.5 6.5"/>',
    bas: '<path d="M5.5 9.5 12 16l6.5-6.5"/>',
    coche: '<path d="m5.5 12.5 4.3 4.3 8.7-9.3"/>',
    feuille: '<path d="M5 19c0-9 5-14 15-14 0 10-5 14-11 14-2 0-4-1-4-3M5 19c2-5 5-7.500 9-9"/>',
  };
  // Les bouches vont de « bof » à « très bien ».
  const BOUCHES = ["M8 16.500q4-3 8 0", "M8.500 15.800q3.500-1.300 7 0", "M8.500 15.300h7", "M8.500 14.800q3.500 2 7 0", "M8 14q4 4.500 8 0"];

  const svg = (trace) => {
    const e = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    e.setAttribute("viewBox", "0 0 24 24");
    e.setAttribute("aria-hidden", "true");
    e.innerHTML = trace; // tracés fixes ci-dessus uniquement
    return e;
  };
  const icone = (nom) => svg(TRACES[nom]);
  const visage = (n) => svg(`<circle cx="12" cy="12" r="9.500"/><path d="M9 9.500v.6M15 9.500v.6"/><path d="${BOUCHES[n]}"/>`);

  // Rangée de visages : un geste pour choisir, un second pour effacer.
  const choixVisages = ({ nom, cle, options, valeur, choisir }) =>
    el("div", { class: "visages", role: "group", "aria-label": nom },
      options.map(([texte, bouche], i) =>
        el("button", {
          type: "button", class: "visage", "data-cle": `${cle}-${i + 1}`,
          "aria-pressed": String(valeur === i + 1),
          onclick: () => choisir(valeur === i + 1 ? null : i + 1),
        }, visage(bouche), el("span", {}, texte))));

  const caseACocher = ({ cle, texte, cochee, valeur, basculer }) =>
    el("button", {
      type: "button", class: "coche", role: "checkbox", "data-cle": cle,
      "aria-checked": String(cochee), onclick: () => basculer(!cochee),
    }, el("span", { class: "rond" }, icone("coche")), el("span", { class: "nom" }, texte), valeur && el("span", { class: "valeur" }, valeur));

  const idHasard = () => "i" + Array.from(crypto.getRandomValues(new Uint8Array(8)), (o) => o.toString(16).padStart(2, "0")).join("");

  // Sept boutons ronds, du lundi au dimanche.
  const INITIALES = ["L", "M", "M", "J", "V", "S", "D"];
  const NOMS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  const choixJours = (depart) => {
    const jours = new Set(depart);
    const element = el("fieldset", {}, el("legend", {}, "Jours"),
      el("div", { class: "semaine" }, NOMS.map((nom, i) =>
        el("button", {
          type: "button", class: "jour", "aria-label": nom, "aria-pressed": String(jours.has(i + 1)),
          onclick: (e) => {
            if (!jours.delete(i + 1)) jours.add(i + 1);
            e.currentTarget.setAttribute("aria-pressed", String(jours.has(i + 1)));
          },
        }, INITIALES[i]))));
    return { element, valeur: () => [...jours].sort() };
  };

  let minuterie;
  // bouton (facultatif) : { texte, action }, par exemple pour annuler.
  const message = (texte, bouton) => {
    const zone = document.getElementById("message");
    zone.replaceChildren(texte, ...(bouton ? [el("button", {
      type: "button", onclick: () => { zone.classList.remove("visible"); bouton.action(); },
    }, bouton.texte)] : []));
    zone.classList.add("visible");
    clearTimeout(minuterie);
    minuterie = setTimeout(() => zone.classList.remove("visible"), bouton ? 8000 : 4000);
  };

  const dialogue = (titre, contenu, boutons, teinte = "") => {
    const d = el("dialog", { class: teinte, "aria-label": titre }, el("h2", {}, titre), contenu, el("div", { class: "boutons" }, boutons));
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    // Dès qu'on corrige un champ, l'ancienne erreur disparaît.
    d.addEventListener("input", () => { const e = d.querySelector(".erreur"); if (e) e.textContent = ""; });
    d.showModal();
    return d;
  };

  // Fenêtre avec Annuler, Enregistrer et parfois Supprimer.
  // valider renvoie un texte d'erreur, ou l'action à faire une fois la fenêtre fermée.
  const formulaire = (titre, teinte, champs, valider, supprimer) => {
    const erreur = el("p", { class: "erreur", role: "alert" });
    const enregistrer = () => {
      const r = valider();
      if (typeof r === "string") { erreur.textContent = r; return; }
      d.close();
      r();
    };
    const d = dialogue(titre, el("div", { class: "formulaire" }, champs, erreur), [
      supprimer && el("button", { type: "button", class: "lien danger", onclick: () => { d.close(); supprimer(); } }, "Supprimer"),
      el("button", { type: "button", class: "lien", onclick: () => d.close() }, "Annuler"),
      el("button", { type: "button", class: "bouton", onclick: enregistrer }, "Enregistrer"),
    ].filter(Boolean), teinte);
    d.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) { e.preventDefault(); enregistrer(); } });
  };

  // Ligne d'une liste : icône, titre, précision et valeur éventuelles.
  const ligne = ({ cle, ic, teinte = "", titre, detail, valeur, ouvre, onclick }) =>
    el("button", { type: "button", class: `ligne ${teinte}`, "data-cle": cle, "aria-haspopup": ouvre === true ? "dialog" : null, onclick },
      ic && icone(ic),
      el("span", { class: "nom" }, titre, detail && el("span", { class: "detail" }, detail)),
      valeur && el("span", { class: "valeur" }, valeur),
      ouvre && el("span", { class: "chevron" }, icone("droite")));

  // Feuille qui se redessine quand une donnée change. Tout s'enregistre au fur et à mesure.
  const feuille = (titre, teinte, construire, retour) => {
    const corps = el("div", { class: "formulaire" });
    const d = el("dialog", { class: `feuille ${teinte}`, "aria-label": titre },
      el("div", { class: "barre" }, el("h2", {}, titre),
        el("button", { type: "button", class: "lien", onclick: () => d.close() }, "Terminé")),
      corps);
    const dessiner = () => {
      const cle = corps.contains(document.activeElement) ? document.activeElement.dataset.cle : null;
      corps.replaceChildren(...construire());
      if (cle) corps.querySelector(`[data-cle="${CSS.escape(cle)}"]`)?.focus({ preventScroll: true });
    };
    const desabonner = Donnees.abonner(dessiner);
    // Toucher à côté de la feuille la ferme.
    d.addEventListener("click", (e) => {
      const r = d.getBoundingClientRect();
      if (e.target === d && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) d.close();
    });
    d.addEventListener("close", () => {
      desabonner();
      d.remove();
      Donnees.prevenir();
      document.querySelector(`[data-cle="${CSS.escape(retour)}"]`)?.focus({ preventScroll: true });
    });
    dessiner();
    document.body.append(d);
    d.showModal();
    return d;
  };

  const date = (texte, options) => {
    // En français, le premier jour du mois s'écrit « 1er ».
    const t = Logique.versDate(texte).toLocaleDateString("fr-FR", options).replace(/(^|\s)1(?=\s)/, (_, avant) => `${avant}1er`);
    return t.charAt(0).toUpperCase() + t.slice(1);
  };

  const SOMMEIL = [["Mal", 0], ["Moyen", 2], ["Bien", 4]];
  const HUMEURS = [["Difficile", 0], ["Bof", 1], ["Ça va", 2], ["Bien", 3], ["Très bien", 4]];

  globalThis.Interface = { el, svg, icone, INITIALES, choixJours, choixVisages, caseACocher, idHasard, message, dialogue, formulaire, ligne, feuille, date, SOMMEIL, HUMEURS };
})();
