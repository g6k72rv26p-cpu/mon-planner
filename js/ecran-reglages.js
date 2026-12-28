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

  const afficher = () => {
    const champ = el("input", { type: "file", accept: ".json,application/json", hidden: true, id: "fichier-import", onchange: (e) => importer(e.target) });
    return [
      el("a", { class: "lien retour", href: "#aujourdhui", "data-cle": "retour" }, icone("gauche"), "Aujourd'hui"),
      el("header", { class: "entete" }, el("h1", {}, "Réglages")),
      el("section", { class: "carte colonne" },
        el("h2", {}, "Mes données"),
        el("p", {}, "Pour l'instant, tout est enregistré dans ce navigateur, sur cet appareil. Vider les données du navigateur les effacerait : pense à l'export."),
        el("div", { class: "boutons" },
          el("button", { type: "button", class: "bouton", "data-cle": "exporter", onclick: exporter }, "Exporter"),
          el("button", { type: "button", class: "bouton second", "data-cle": "importer", onclick: () => champ.click() }, "Importer"), champ)),
    ];
  };

  globalThis.EcranReglages = { afficher };
})();
