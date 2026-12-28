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

  const EMOJIS = { jour: "🏡", sentier: "🥾", festin: "🍲", bourse: "💰", reglages: "⚙️", jarvis: "🧙‍♂️", pluie: "🌧️", lune: "🌙", livre: "📕",
    heros: "⚔️", calendrier: "🕰️", serie: "🔥", auberge: "🛏️", gue: "🌊", marmite: "🍳" };
  const emoji = (texte) => el("span", { class: "emoji", "aria-hidden": "true" }, texte);

  const TRACES = {
    envoyer: '<path d="M12 19.500v-15M5.500 11 12 4.500 18.500 11"/>',
    arret: '<rect x="6" y="6" width="12" height="12" rx="2.500" fill="currentColor"/>',
    gauche: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
    droite: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
    haut: '<path d="M5.5 14.5 12 8l6.5 6.5"/>',
    bas: '<path d="M5.5 9.5 12 16l6.5-6.5"/>',
    coche: '<path d="m5.5 12.5 4.3 4.3 8.7-9.3"/>',
  };

  const svg = (trace) => {
    const e = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    e.setAttribute("viewBox", "0 0 24 24");
    e.setAttribute("aria-hidden", "true");
    e.innerHTML = trace; // tracés fixes ci-dessus uniquement
    return e;
  };
  const icone = (nom) => EMOJIS[nom] ? emoji(EMOJIS[nom]) : svg(TRACES[nom]);

  // Rangée de visages : un geste pour choisir, un second pour effacer.
  const choixVisages = ({ nom, cle, options, valeur, choisir }) =>
    el("div", { class: "visages", role: "group", "aria-label": nom },
      options.map(([texte, visage], i) =>
        el("button", {
          type: "button", class: "visage", "data-cle": `${cle}-${i + 1}`,
          "aria-pressed": String(valeur === i + 1),
          onclick: () => choisir(valeur === i + 1 ? null : i + 1),
        }, emoji(visage), el("span", {}, texte))));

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

  // Ligne d'avancée, à lire seulement : nom, précision, valeur et jauge.
  const avancee = ({ ic, titre, detail, valeur, part }) => el("div", { class: "ligne categorie avancee" },
    ic && emoji(ic), el("span", { class: "nom" }, titre, detail && el("span", { class: "detail" }, detail)), el("span", { class: "valeur" }, valeur),
    el("span", { class: "jauge" }, el("span", { style: `width:${Math.round(Math.min(1, part) * 100)}%` })));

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

  const SOMMEIL = [["Mal", "😣"], ["Moyen", "😐"], ["Bien", "😊"]];
  const HUMEURS = [["Difficile", "😣"], ["Bof", "😕"], ["Ça va", "🙂"], ["Bien", "😊"], ["Très bien", "😄"]];

  globalThis.Interface = { el, svg, icone, INITIALES, choixJours, choixVisages, caseACocher, idHasard, message, dialogue, formulaire, ligne, avancee, feuille, date, SOMMEIL, HUMEURS };
})();
