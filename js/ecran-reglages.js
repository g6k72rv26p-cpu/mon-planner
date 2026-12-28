// Export et import de toutes les données.
(() => {
  const { el, icone, message, dialogue } = Interface;

  const exporter = () => {
    EcranAujourdhui.enregistrerJournal();
    const contenu = JSON.stringify(Logique.creerExport(Donnees.toutLire(), new Date().toISOString()), null, 2);
    const adresse = URL.createObjectURL(new Blob([contenu], { type: "application/json" }));
    const lien = el("a", { href: adresse, download: `mon-planner-${Logique.versTexte(new Date())}.json` });
    document.body.append(lien);
    lien.click();
    lien.remove();
    setTimeout(() => URL.revokeObjectURL(adresse), 60000);
    message("Export prêt. Garde ce fichier en lieu sûr.");
  };

  const importer = async (champ) => {
    const fichier = champ.files[0];
    champ.value = "";
    if (!fichier) return;
    let donnees;
    try { donnees = Logique.lireExport(await fichier.text()); } catch (e) {
      const d = dialogue("Import impossible", el("p", {}, `${e.message} Rien n'a été modifié.`),
        el("button", { type: "button", class: "bouton", onclick: () => d.close() }, "D'accord"));
      return;
    }
    const nombre = (c) => Object.keys(donnees[c] ?? {}).length;
    const d = dialogue("Remplacer tes données ?",
      el("p", {}, `Le fichier contient ${nombre("habitudes")} habitude(s) et ${nombre("jours")} journée(s). Il remplacera tout ce qui est sur cet appareil. En cas de doute, fais d'abord un export.`), [
        el("button", { type: "button", class: "lien", onclick: () => d.close() }, "Annuler"),
        el("button", {
          type: "button", class: "bouton",
          onclick: () => {
            d.close();
            try { Donnees.toutRemplacer(donnees); Donnees.premiereOuverture(); message("Import terminé."); }
            catch { message("L'import n'a pas abouti. Tes données d'avant sont intactes."); }
          },
        }, "Remplacer"),
      ]);
  };

  const jarvis = () => {
    const presente = Boolean(Jarvis.cle());
    const cle = el("input", { type: "password", autocomplete: "off", spellcheck: "false", placeholder: "Clé Gemini ou Claude" });
    const erreur = el("p", { class: "erreur", role: "alert" });
    const enregistrer = () => {
      const texte = cle.value.trim();
      if (!Jarvis.cleValide(texte)) { erreur.textContent = "Cette clé n'a pas la bonne forme. Une clé Gemini commence par AIza ou AQ., une clé Claude par sk-ant-."; return; }
      Jarvis.garderCle(texte);
      Donnees.prevenir();
      message("Clé enregistrée sur cet appareil.");
    };
    cle.addEventListener("input", () => { erreur.textContent = ""; });
    return el("section", { class: "carte colonne prune" },
      el("h2", {}, "Jarvis"),
      el("p", {}, "Tes demandes et les données utiles pour y répondre sont envoyées à l'IA dont tu donnes la clé. Ton livre, ton humeur et ta bourse ne sont lus qu'avec ton accord, à chaque demande."),
      presente
        ? [el("p", {}, `Une clé est enregistrée sur cet appareil. IA utilisée : ${Jarvis.service()?.nom ?? "inconnue"}.`),
           el("label", {}, "Modèle", el("select", { "data-cle": "modele-jarvis", onchange: (e) => Donnees.modifier("reglages", "jarvis", { modele: e.target.value }) },
             Jarvis.modeles().map(([id, nom]) => el("option", { value: id, selected: id === Jarvis.modele() }, nom)))),
           el("button", { type: "button", class: "lien danger", "data-cle": "oublier-cle", onclick: () => {
             EcranJarvis.recommencer();
             Jarvis.oublierCle();
             Donnees.prevenir();
             message("Clé supprimée de cet appareil.");
           } }, "Supprimer la clé")]
        : [el("ol", { class: "etapes" },
             el("li", {}, "Pour Gemini, crée une clé sur aistudio.google.com. Pour Claude, sur platform.claude.com, avec un petit crédit."),
             el("li", {}, "Si le compte est payant, fixe une limite de dépense mensuelle."),
             el("li", {}, "Réserve cette clé à Mon planner, puis colle-la ici.")),
           el("label", {}, "Clé d'accès", cle), erreur,
           el("p", { class: "discret" }, "Avec l'offre gratuite de Gemini, hors Espace économique européen, Suisse et Royaume-Uni, Google peut réutiliser tes demandes et les faire relire."),
           el("p", { class: "discret" }, "La clé reste dans ce navigateur et n'entre jamais dans l'export. Une personne qui a accès à ton navigateur peut la lire : n'en mets pas sur un appareil partagé."),
           el("div", { class: "boutons" }, el("button", { type: "button", class: "bouton", "data-cle": "garder-cle", onclick: enregistrer }, "Enregistrer la clé"))]);
  };

  const afficher = () => {
    const champ = el("input", { type: "file", accept: ".json,application/json", hidden: true, id: "fichier-import", onchange: (e) => importer(e.target) });
    return [
      el("a", { class: "lien retour", href: "#aujourdhui", "data-cle": "retour" }, icone("gauche"), "Jour"),
      el("header", { class: "entete" }, el("h1", {}, "Réglages")),
      el("div", { class: "cartes" }, el("section", { class: "carte colonne" },
        el("h2", {}, "Mes données"),
        el("p", {}, "Pour l'instant, tout est enregistré dans ce navigateur, sur cet appareil. Vider les données du navigateur les effacerait : pense à l'export."),
        el("div", { class: "boutons" },
          el("button", { type: "button", class: "bouton", "data-cle": "exporter", onclick: exporter }, "Exporter"),
          el("button", { type: "button", class: "bouton second", "data-cle": "importer", onclick: () => champ.click() }, "Importer"), champ)), jarvis()),
    ];
  };

  globalThis.EcranReglages = { afficher };
})();
