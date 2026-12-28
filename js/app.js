// Assemble les écrans et les redessine quand une donnée change.
(() => {
  const { el, icone, message } = Interface;
  // Un module n'apparaît ici que lorsqu'il fonctionne (5 onglets au plus).
  // Le Cahier (habitudes) et les Réglages s'ouvrent depuis Jour.
  const ONGLETS = [["aujourdhui", "Jour", "jour"], ["sport", "Sentier", "sentier"], ["repas", "Festin", "festin"],
    ["finances", "Bourse", "bourse"]];
  const ECRANS = ["aujourdhui", "habitudes", "sport", "repas", "finances", "reglages"];
  const maintenant = () => Logique.versTexte(new Date());

  let aujourdhui = maintenant();
  let date = aujourdhui;
  let mois = aujourdhui.slice(0, 7);
  const ecranActuel = () => ECRANS.find((id) => id === location.hash.slice(1)) ?? "aujourdhui";

  const allerAuJour = (d) => {
    date = d;
    if (ecranActuel() === "aujourdhui") dessiner();
    else location.hash = "aujourdhui";
  };
  const allerAuMois = (m) => { mois = m; dessiner(); };

  const dessiner = () => {
    EcranAujourdhui.enregistrerJournal();
    const zone = document.getElementById("ecran");
    const ecran = ecranActuel();
    const cleActive = document.activeElement?.dataset?.cle;

    const contenu = {
      aujourdhui: () => EcranAujourdhui.afficher({ date, aujourdhui, allerAuJour }),
      habitudes: () => EcranHabitudes.afficher({ mois, aujourdhui, allerAuMois, allerAuJour }),
      sport: () => EcranSport.afficher({ aujourdhui }),
      repas: () => EcranRepas.afficher({ aujourdhui }),
      finances: () => EcranFinances.afficher({ aujourdhui }),
      reglages: () => EcranReglages.afficher(),
    }[ecran]();
    zone.replaceChildren(...contenu);
    zone.dataset.ecran = ecran;

    document.getElementById("onglets").replaceChildren(el("p", {}, "Mon planner"), ...ONGLETS.map(([id, texte, ic]) =>
      el("a", {
        href: `#${id}`, "data-cle": `onglet-${id}`, // Les écrans sans onglet s'ouvrent depuis Jour, qui reste donc allumé.
        "aria-current": id === ecran ? "page" : id === "aujourdhui" && !ONGLETS.some(([o]) => o === ecran) ? "true" : null,
        // Toucher l'onglet ramène toujours au jour ou au mois en cours.
        onclick: () => {
          if (id === "aujourdhui") date = aujourdhui;
          if (id === "repas") EcranRepas.revenir();
          if (id === "finances") EcranFinances.revenir();
          if (id === ecranActuel()) dessiner();
        },
      }, icone(ic), texte)));

    if (cleActive) document.querySelector(`[data-cle="${CSS.escape(cleActive)}"]`)?.focus({ preventScroll: true });
  };

  // L'appli peut rester ouverte toute la nuit : on passe au nouveau jour.
  const verifierJour = () => {
    const jour = maintenant();
    if (jour === aujourdhui) return;
    if (date === aujourdhui) date = jour;
    if (mois === aujourdhui.slice(0, 7)) mois = jour.slice(0, 7);
    aujourdhui = jour;
    dessiner();
  };

  addEventListener("hashchange", () => { dessiner(); scrollTo(0, 0); });
  addEventListener("pagehide", EcranAujourdhui.enregistrerJournal);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) EcranAujourdhui.enregistrerJournal();
    else verifierJour();
  });
  setInterval(verifierJour, 30000);
  addEventListener("error", (e) => {
    if (e.error?.name === "QuotaExceededError" || e.error?.name === "SecurityError") {
      message("Impossible d'enregistrer sur cet appareil. Vérifie que la navigation privée est désactivée.");
    }
  });

  const jarvis = document.getElementById("jarvis");
  jarvis.append(icone("jarvis"));
  jarvis.addEventListener("click", EcranJarvis.ouvrir);

  Donnees.premiereOuverture();
  Donnees.abonner(dessiner);
  dessiner();

  // En ligne seulement : ouverture hors connexion, et demande au navigateur de ne pas effacer les données.
  if (location.protocol.startsWith("http")) {
    if (!document.querySelector('link[rel="manifest"]')) document.head.append(el("link", { rel: "manifest", href: "manifest.webmanifest" }));
    navigator.serviceWorker?.register("sw.js").catch(() => {});
    navigator.storage?.persist?.().catch(() => {});
  }
})();
