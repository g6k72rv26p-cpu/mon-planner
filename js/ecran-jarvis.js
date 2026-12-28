// La feuille de Jarvis : conversation, cartes à confirmer et champ de saisie.
// Les réponses de l'IA sont toujours affichées comme du texte, jamais comme du HTML.
(() => {
  const { el, icone, feuille } = Interface;
  const EXEMPLES = ["Propose-moi trois dîners simples cette semaine", "J'ai dépensé 12,50 € au marché", "Ajoute un rendez-vous dentiste mardi à 14 h 30"];
  let arret = null; // présent pendant une demande
  let fenetre = null;

  const fil = el("div", { class: "fil", role: "log", "aria-label": "Conversation avec Jarvis" });
  const champ = el("textarea", { rows: 1, maxlength: 2000, "aria-label": "Ta demande", placeholder: "Demande à Jarvis…", "data-cle": "jarvis-champ" });
  const bouton = el("button", { type: "button", class: "rondbouton envoyer", "data-cle": "jarvis-envoyer", onclick: () => arret ? arret.abort() : envoyer() });
  const saisie = el("div", { class: "saisie" }, champ, bouton);

  const enBas = () => { if (fenetre) fenetre.scrollTop = fenetre.scrollHeight; };
  const ajouter = (element) => { fil.append(element); enBas(); return element; };
  const peindreBouton = () => {
    bouton.replaceChildren(icone(arret ? "arret" : "envoyer"));
    bouton.setAttribute("aria-label", arret ? "Arrêter" : "Envoyer");
  };

  // Affiche une carte et attend la réponse. Arrêter la demande revient à refuser.
  const demander = (carte, signal) => new Promise((fini) => {
    const boutons = el("div", { class: "boutons" });
    const repondre = (oui) => {
      signal.removeEventListener("abort", refuser);
      boutons.replaceWith(el("p", { class: "etat" }, oui ? carte.fait : "Refusé"));
      champ.focus({ preventScroll: true });
      fini(oui);
    };
    const refuser = () => repondre(false);
    boutons.append(
      el("button", { type: "button", class: "bouton", onclick: () => repondre(true) }, carte.oui),
      el("button", { type: "button", class: "bouton second", onclick: refuser }, carte.non));
    signal.addEventListener("abort", refuser);
    ajouter(el("section", { class: "proposition", "aria-label": carte.titre },
      el("h3", {}, carte.titre), el("ul", {}, carte.lignes.map((l) => el("li", {}, l))), boutons));
  });

  // Ouvre l'événement dans le calendrier, et laisse un lien au cas où rien ne se passe.
  const montrer = (contenu) => {
    const adresse = URL.createObjectURL(new Blob([contenu], { type: "text/calendar;charset=utf-8" }));
    ajouter(el("a", { class: "lien", href: adresse, download: "evenement.ics" }, "Rouvrir l'événement")).click();
  };

  const envoyer = async () => {
    const question = champ.value.trim();
    if (!question || arret) return;
    fil.querySelector(".accueil")?.remove();
    champ.value = "";
    const controle = arret = new AbortController();
    const { signal } = controle;
    peindreBouton();
    ajouter(el("p", { class: "bulle moi" }, question));
    const attente = el("p", { class: "discret attente", role: "status" }, "Jarvis réfléchit…");
    ajouter(attente);
    let agi = false;
    try {
      await Jarvis.demander(question, {
        aujourdhui: Logique.versTexte(new Date()), signal,
        dire: (t) => { ajouter(el("p", { class: "bulle" }, t)); ajouter(attente); },
        demander: async (carte) => {
          attente.remove();
          const oui = await demander(carte, signal);
          agi ||= oui;
          if (!signal.aborted) ajouter(attente);
          return oui;
        },
        montrer,
      });
    } catch (e) {
      if (controle.abandonne) return; // une nouvelle conversation a commencé
      ajouter(el("p", { class: "erreur", role: "alert" }, e.name === "AbortError" ? "Demande arrêtée." : e.message));
      // Si rien n'a été fait, la demande revient dans le champ pour réessayer.
      if (!agi && !champ.value) champ.value = question;
      if (!["AbortError", "Error"].includes(e.name)) throw e;
    } finally {
      attente.remove();
      if (arret === controle) arret = null;
      peindreBouton();
      enBas();
    }
  };
  champ.addEventListener("keydown", (e) => {
    // Sur ordinateur, Entrée envoie ; sur téléphone, elle va à la ligne.
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && matchMedia("(hover: hover)").matches) { e.preventDefault(); envoyer(); }
  });

  const accueil = () => el("div", { class: "accueil" },
    el("p", {}, "Je peux lire ton planner, prévoir des repas, compléter tes courses, noter une dépense ou préparer un événement. Tu confirmes chaque action."),
    EXEMPLES.map((x) => el("button", { type: "button", class: "pastille", onclick: () => { champ.value = x; champ.focus(); } }, x)));

  const recommencer = () => {
    if (arret) {
      arret.abandonne = true;
      arret.abort();
      arret = null;
      peindreBouton();
    }
    Jarvis.oublier();
    fil.replaceChildren(accueil());
  };

  const ouvrir = () => {
    if (!fil.childElementCount) recommencer();
    peindreBouton();
    fenetre = feuille("Jarvis", "prune", () => Jarvis.cle()
      ? [el("button", { type: "button", class: "lien nouvelle", "data-cle": "jarvis-nouvelle", onclick: recommencer }, "Nouvelle conversation"), fil, saisie]
      : [el("p", {}, "Jarvis a besoin d'une clé d'accès pour répondre. Elle s'ajoute une seule fois sur cet appareil."),
         el("div", { class: "boutons" }, el("button", { type: "button", class: "bouton", onclick: () => { fenetre.close(); location.hash = "reglages"; } }, "Ouvrir Réglages"))], "jarvis");
    fenetre.classList.add("conversation");
    fenetre.addEventListener("close", () => { fenetre = null; });
    enBas();
  };

  globalThis.EcranJarvis = { ouvrir, recommencer };
})();
