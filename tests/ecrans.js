// Parcours complet dans un vrai navigateur, en 390 px et 1440 px.
// Lancer avec : node tests/ecrans.js [dossier-des-captures]
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const page0 = process.env.PAGE || "file://" + path.resolve(__dirname, "../index.html");
const sortie = process.argv[2];

(async () => {
  if (sortie) fs.mkdirSync(sortie, { recursive: true });
  const nav = await chromium.launch();
  // Les deux formats sont indépendants : ils tournent en même temps.
  await Promise.all([[390, 844], [1440, 900]].map(async ([largeur, hauteur]) => {
    const ctx = await nav.newContext({ viewport: { width: largeur, height: hauteur }, locale: "fr-FR", timezoneId: "Europe/Paris", hasTouch: largeur < 500 });
    const p = await ctx.newPage();
    p.setDefaultTimeout(4000);
    const erreurs = [];
    p.on("pageerror", (e) => erreurs.push(e.message));
    p.on("console", (m) => m.type() === "error" && !/status of 40[01]|example\.com/.test(m.text()) && erreurs.push(m.text()));
    await p.clock.install({ time: new Date("2026-12-28T08:00:00+01:00") });
    await p.goto(page0);
    const verifierLargeur = async (nom) => {
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `débordement : ${nom}`);
      const sortis = await p.evaluate(() => [...document.querySelectorAll(".carte, .groupe, #onglets")].flatMap((c) =>
        [...c.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > c.getBoundingClientRect().right).map((e) => e.className || e.tagName)));
      assert.deepEqual(sortis, [], `sort de sa carte : ${nom}`);
      const coupes = await p.evaluate(() => [...document.querySelectorAll("h1, .ligne .nom")].filter((e) => !e.querySelector(".detail") && !e.textContent.includes(" "))
        .filter((e) => { const r = document.createRange(); r.selectNodeContents(e); return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size > 1; }).map((e) => e.textContent));
      assert.deepEqual(coupes, [], `mot coupé : ${nom}`);
      if (sortie) await p.screenshot({ path: `${sortie}/${largeur}-${nom}.png`, fullPage: true });
    };
    const eau = () => p.getByRole("checkbox", { name: "Boire un verre d'eau au réveil" });
    const onglet = (nom) => p.getByRole("navigation", { name: "Navigation principale" }).getByRole("link", { name: nom });
    const ouvrir = (nom) => p.getByRole("button", { name: new RegExp(`^${nom}`) }).click();
    const terminer = () => p.getByRole("button", { name: "Terminé" }).click();
    const coche = async (l) => (await l.getAttribute("aria-checked")) === "true";

    // Les lettres du Sentier viennent du dossier fonts
    assert.deepEqual(await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].map((f) => f.status); }), ["loaded", "loaded"]);

    // Cocher en un geste, puis recharger
    assert.equal(await p.getByRole("checkbox").count(), 3);
    await eau().click();
    await ouvrir("Sommeil");
    await p.getByRole("button", { name: "Bien", exact: true }).click();
    assert.equal(await p.getByRole("button", { name: "Bien", exact: true }).getAttribute("aria-pressed"), "true");
    await p.getByLabel("Coucher").fill("23:15");
    await p.getByLabel("Lever", { exact: true }).fill("06:45");
    assert.equal(await p.locator(".duree").textContent(), "7 h 30");
    await verifierLargeur("feuille-sommeil");
    await terminer();
    await p.locator('[data-cle="ouvrir-sommeil"]', { hasText: "7 h 30" }).waitFor();
    assert.equal(await p.evaluate(() => document.activeElement.dataset.cle), "ouvrir-sommeil");
    await ouvrir("Livre");
    await p.getByRole("button", { name: "Ça va" }).click();
    await p.getByLabel("Page du jour").fill("Première ligne\n<b>et une autre</b> 🌿");
    await p.reload(); // juste après la frappe : rien ne doit se perdre
    assert.ok(await coche(eau()));
    await verifierLargeur("aujourdhui");
    await ouvrir("Livre");
    assert.equal(await p.getByLabel("Page du jour").inputValue(), "Première ligne\n<b>et une autre</b> 🌿");
    await p.keyboard.press("Escape");
    await ouvrir("Sommeil");
    assert.equal(await p.getByLabel("Coucher").inputValue(), "23:15");
    await terminer();

    // Mauvais jour, puis annulation
    await p.getByRole("button", { name: "Mauvais jour" }).click();
    assert.equal(await p.getByRole("checkbox").count(), 2);
    await p.getByRole("heading", { name: "Journée réussie" }).waitFor();
    await p.clock.runFor(5000);
    await verifierLargeur("mauvais-jour");
    await p.getByRole("button", { name: "Revenir à la journée normale" }).click();
    assert.equal(await p.getByRole("checkbox").count(), 3);
    assert.ok(await coche(eau()));

    // Semaine : jours à venir bloqués, semaine d'avant, retour
    assert.ok(await p.getByRole("button", { name: /^Mardi 29 décembre/ }).isDisabled());
    assert.ok(await p.getByRole("button", { name: "Semaine suivante" }).isDisabled());
    await p.getByRole("button", { name: "Semaine précédente" }).click();
    await p.getByRole("button", { name: /^Lundi 21 décembre/ }).waitFor();
    await p.getByRole("button", { name: "Revenir à aujourd'hui" }).click();
    await p.getByRole("button", { name: /^Lundi 28 décembre, journée réussie/ }).waitFor();

    // Jour passé
    await p.getByRole("button", { name: /^Dimanche 27 décembre/ }).click();
    assert.equal(await coche(eau()), false);
    await eau().click();
    await p.getByRole("button", { name: "Mauvais jour" }).click();

    // Grille du mois
    await p.getByRole("link", { name: "Cahier" }).click();
    await p.getByRole("heading", { name: "Cahier", exact: true, level: 1 }).waitFor();
    await p.getByText("2 fois ce mois-ci").waitFor();
    await p.getByRole("button", { name: "Boire un verre d'eau au réveil, 26 décembre" }).click();
    await p.getByText("3 fois ce mois-ci").waitFor();
    await p.getByText("3 journées réussies").waitFor();
    assert.ok(await p.getByRole("button", { name: "Boire un verre d'eau au réveil, 29 décembre" }).isDisabled());

    // Ajout limité au mardi : absent ce lundi
    await p.getByRole("button", { name: "Ajouter une habitude" }).click();
    await p.getByLabel("Nom").fill("Lire 2 pages");
    for (const j of ["Lundi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]) await p.getByRole("button", { name: j, exact: true }).click();
    if (sortie) await p.screenshot({ path: `${sortie}/${largeur}-dialogue.png` });
    await p.getByRole("button", { name: "Enregistrer" }).click();
    await p.getByRole("button", { name: "Monter Bouger 5 minutes" }).click();
    await verifierLargeur("habitudes");
    await onglet("Jour").click();
    await p.getByRole("heading", { name: "Jour", exact: true, level: 1 }).waitFor();
    assert.equal(await p.getByRole("checkbox").count(), 3);
    assert.equal(await p.getByRole("checkbox").first().textContent(), "Bouger 5 minutes");

    // Sport : une séance en un geste, puis arrivée à Bree avec une seconde
    await p.getByRole("button", { name: /^Séance du jour.*Marche tranquille.*15 min/ }).click();
    await p.getByRole("heading", { name: "Sentier", exact: true, level: 1 }).waitFor();
    await p.getByText("Encore 30 minutes d'effort").waitFor();
    await p.getByRole("button", { name: "C'est fait" }).click();
    await p.getByText("Faite, 15 min").waitFor();
    await p.getByText("Encore 15 minutes d'effort").waitFor();
    await verifierLargeur("sport");
    await p.getByRole("button", { name: "Noter une autre séance" }).click();
    await p.getByLabel("Activité").first().selectOption("velo");
    await p.getByLabel("Durée en minutes").fill("beaucoup");
    await p.getByRole("button", { name: "Enregistrer" }).click();
    await p.getByText("Indique une durée en minutes").waitFor();
    await p.getByLabel("Durée en minutes").fill("20");
    await p.getByLabel("Distance").fill("4,5");
    await p.getByLabel("Jour", { exact: true }).fill("2026-12-23");
    await verifierLargeur("noter");
    await p.getByRole("button", { name: "Enregistrer" }).click();
    await p.getByText("Nouvelle étape atteinte").waitFor();
    await p.waitForTimeout(sortie ? 400 : 0);
    await verifierLargeur("arrivee");
    await p.getByRole("button", { name: "Terminé" }).click();
    await p.getByRole("button", { name: "Bree, dernière étape atteinte" }).waitFor();
    await p.getByRole("button", { name: "Semaine du 21 décembre : 20 minutes" }).click();
    await p.locator(".lecture", { hasText: "20 minutes" }).waitFor();
    await p.getByRole("button", { name: /^Fondcombe/ }).click();
    await p.getByText("Encore 115 minutes d'effort").waitFor();
    await terminer();
    // Suppression, puis annulation
    await p.getByRole("button", { name: /^Vélo.*20 min, 4,5 km/ }).click();
    await p.getByRole("button", { name: "Supprimer" }).click();
    await p.getByText("Encore 15 minutes d'effort").waitFor();
    await p.getByRole("button", { name: "Annuler" }).click();
    await p.getByText("Encore 45 minutes d'effort").waitFor();
    // Programme
    await p.getByRole("button", { name: "Ajouter une séance au programme" }).click();
    await p.getByLabel("Nom").fill("Yoga du soir");
    await p.getByLabel("Activité").first().selectOption("yoga");
    await p.getByRole("button", { name: "Mercredi", exact: true }).click();
    await p.getByRole("button", { name: "Enregistrer" }).click();
    await p.getByRole("button", { name: /^Yoga du soir.*mer\./ }).waitFor();
    // Fin du voyage et nouveau départ
    await p.evaluate(() => Donnees.modifier("seances", "long", { nom: "Course", type: "course", duree: 1100, date: "2026-11-02" }));
    await p.getByRole("button", { name: "Repartir de la Comté" }).click();
    await p.getByText("Encore 30 minutes d'effort").waitFor();
    // Déplacer la séance du jour à hier : elle n'est plus faite aujourd'hui, et rien n'est compté deux fois
    const total = () => p.evaluate(() => Logique.minutesTotales(Donnees.lister("seances")));
    const avantDeplacement = await total();
    await p.getByRole("button", { name: "Modifier" }).click();
    await p.getByLabel("Jour", { exact: true }).fill("2026-12-27");
    await p.getByRole("button", { name: "Enregistrer" }).click();
    await p.getByRole("button", { name: "C'est fait" }).waitFor();
    assert.equal(await total(), avantDeplacement);
    await p.getByRole("button", { name: "C'est fait" }).click();
    await onglet("Jour").click();
    await p.getByRole("button", { name: /^Séance du jour.*Faite/ }).waitFor();

    // Repas : prévoir, adapter les quantités, faire les courses
    await onglet("Festin").click();
    await p.getByRole("heading", { name: "Festin", exact: true, level: 1 }).waitFor();
    const caseRepas = (jour, moment) => p.locator(`[data-cle="repas-${jour}-${moment}"]`);
    await caseRepas("2026-12-28", "soir").click();
    await verifierLargeur("choisir-plat");
    await p.locator('[data-cle="plat-af-poulet-courgettes"]').click();
    await caseRepas("2026-12-28", "soir").filter({ hasText: "Soir, 2 personnes" }).click();
    await p.getByRole("button", { name: "Une personne de plus" }).click();
    await p.getByRole("button", { name: "Une personne de plus" }).click();
    await p.locator(".ingredients li", { hasText: "Riz" }).filter({ hasText: "300 g" }).waitFor();
    await verifierLargeur("recette");
    await terminer();
    await caseRepas("2026-12-29", "midi").click();
    await p.getByLabel("Autre chose").fill("Restes");
    await p.getByRole("button", { name: "Prévoir", exact: true }).click();
    await caseRepas("2026-12-29", "midi").filter({ hasText: "Restes" }).waitFor();
    await caseRepas("2026-12-30", "soir").click();
    await p.locator('[data-cle="plat-af-tofu"]').click();
    await caseRepas("2026-12-30", "soir").filter({ hasText: "Tofu croustillant" }).waitFor();
    await verifierLargeur("repas-semaine");
    await p.getByRole("button", { name: "Courses", exact: true }).click();
    const article = (nom) => p.getByRole("checkbox", { name: nom });
    await article("Riz 450 g").click();
    assert.ok(await coche(article("Riz 450 g")));
    await p.getByLabel("Ajouter un article").fill("Savon");
    await p.getByRole("button", { name: "Ajouter", exact: true }).click();
    assert.equal(await p.evaluate(() => document.activeElement.dataset.cle), "champ-course");
    await article("Savon").click();
    await verifierLargeur("courses");
    // Un plat ajouté ensuite ne redemande que ce qui lui manque
    await p.getByRole("button", { name: "Semaine", exact: true }).click();
    await caseRepas("2026-12-31", "midi").click();
    await p.locator('[data-cle="plat-af-poulet-courgettes"]').click();
    await p.getByRole("button", { name: "Courses", exact: true }).click();
    assert.equal(await coche(article("Riz 150 g")), false);
    assert.ok(await coche(article("Riz 450 g")));
    await p.getByRole("button", { name: "Effacer mes articles pris" }).click();
    assert.equal(await article("Savon").count(), 0);
    await p.getByRole("button", { name: "7 jours suivants" }).click();
    await p.getByText("Rien à acheter").waitFor();
    // Carnet
    await p.getByRole("button", { name: "Recettes", exact: true }).click();
    await p.getByRole("button", { name: "Ajouter une recette" }).click();
    await p.getByRole("button", { name: "Enregistrer" }).click();
    await p.getByText("Donne un nom à cette recette").waitFor();
    await p.getByLabel("Nom").fill("Purée maison");
    assert.equal(await p.getByText("Donne un nom à cette recette").count(), 0);
    await p.getByLabel("Ingrédients, un par ligne").fill("1 kg de pommes de terre\n20 cl de lait\nSel");
    await verifierLargeur("nouvelle-recette");
    await p.getByRole("button", { name: "Enregistrer" }).click();
    await p.getByRole("button", { name: /^Purée maison/ }).click();
    await p.locator(".ingredients li", { hasText: "Pommes de terre" }).filter({ hasText: "1 kg" }).waitFor();
    await p.getByRole("button", { name: "Modifier la recette" }).click();
    await p.getByRole("button", { name: "Supprimer" }).click();
    assert.equal(await p.getByRole("button", { name: /^Purée maison/ }).count(), 0);
    await p.getByRole("button", { name: "Annuler" }).click();
    await p.getByRole("button", { name: /^Purée maison/ }).waitFor();
    await verifierLargeur("recettes");

    // Finances : budget, dépenses, catégories, épargne
    await onglet("Bourse").click();
    await p.getByRole("heading", { name: "Bourse", exact: true, level: 1 }).waitFor();
    await p.getByText("Du 1er décembre au 31 décembre").waitFor();
    await verifierLargeur("finances-vide");
    const enregistrer = () => p.getByRole("button", { name: "Enregistrer" }).click();
    const somme = (texte) => p.locator(".somme").getByText(texte, { exact: true }).waitFor();
    await p.locator('[data-cle="budget-paie"]').click();
    await p.getByLabel("Ton mois de budget commence").selectOption("28");
    await enregistrer();
    await p.getByText("Du 28 décembre au 27 janvier").waitFor();
    await p.getByRole("button", { name: "Ajouter mes revenus" }).click();
    const ajouterLigne = async (bouton, nom, montant) => {
      await p.getByRole("button", { name: bouton }).click();
      await p.getByLabel("Nom").fill(nom);
      await p.getByLabel("Montant par mois").fill(montant);
      await p.keyboard.press("Enter");
      await p.getByRole("button", { name: new RegExp(`^${nom}`) }).waitFor();
    };
    await ajouterLigne("Ajouter un revenu", "Salaire", "1 800");
    await terminer();
    await p.locator('[data-cle="budget-charge"]').click();
    await ajouterLigne("Ajouter une charge", "Loyer", "650");
    await ajouterLigne("Ajouter une charge", "Téléphone", "19,99");
    await verifierLargeur("charges");
    await terminer();
    await p.locator('[data-cle="budget-epargne"]').click();
    await p.getByLabel("Montant par mois").fill("100");
    await enregistrer();
    await somme("1 030,01 €");
    await p.getByText("Environ 33 € par jour pendant 31 jours.").waitFor();
    const depenser = async (montant, categorie, jour) => {
      await p.getByRole("button", { name: "Noter une dépense" }).click();
      await p.getByLabel("Montant en euros").fill(montant);
      await p.getByRole("button", { name: categorie, exact: true }).click();
      if (jour) await p.getByLabel("Jour", { exact: true }).fill(jour);
      await enregistrer();
      await p.getByText("Dépense notée.").waitFor();
    };
    await p.getByRole("button", { name: "Noter une dépense" }).click();
    await p.getByLabel("Montant en euros").fill("12,345");
    await enregistrer();
    await p.getByText("Indique un montant comme 12,50.").waitFor();
    await p.waitForTimeout(400);
    await verifierLargeur("noter-depense");
    await p.getByRole("button", { name: "Annuler" }).last().click();
    await depenser("42,30", "Courses");
    await depenser("18", "Transport");
    await depenser("7,70", "Courses");
    await depenser("25", "Loisirs", "2026-12-20"); // mois de budget précédent
    await somme("962,01 €");
    assert.deepEqual(await p.locator('[data-cle^="categorie-"] .nom').allTextContents(), ["Courses", "Transport"]);
    await p.locator('[data-cle="categorie-courses"]').filter({ hasText: "50" }).click();
    assert.equal(await p.locator("dialog .ligne").count(), 2);
    await p.locator("dialog .ligne", { hasText: "7,70" }).click();
    await p.getByRole("button", { name: "Supprimer" }).click();
    await somme("969,71 €");
    await p.getByRole("button", { name: "Annuler" }).click();
    await somme("962,01 €");
    await p.getByRole("button", { name: "Mois de budget précédent" }).click();
    await somme("25 €");
    await p.getByRole("button", { name: "Mois de budget suivant" }).click();
    // Un versement déjà prévu ne change pas le reste ; au-delà, si.
    await p.getByRole("button", { name: "Ajouter un projet" }).click();
    await p.getByLabel("Nom").fill("Vacances");
    await p.getByLabel("But en euros").fill("800");
    await enregistrer();
    await p.getByRole("button", { name: /^Vacances/ }).click();
    const mouvement = async (bouton, montant) => {
      await p.getByRole("button", { name: bouton, exact: true }).click();
      await p.getByLabel("Montant en euros").fill(montant);
      await enregistrer();
    };
    await mouvement("Mettre de côté", "100");
    await somme("962,01 €");
    await mouvement("Mettre de côté", "20");
    await somme("942,01 €");
    await mouvement("Retirer", "500");
    await p.getByText("Ce projet contient 120 €.").waitFor();
    await p.getByLabel("Montant en euros").fill("30");
    await enregistrer();
    await somme("972,01 €");
    await p.getByText("Encore 710 €.").waitFor();
    await verifierLargeur("projet");
    await p.getByRole("button", { name: "Modifier le projet" }).click();
    await p.getByRole("button", { name: "Supprimer" }).click();
    await somme("962,01 €");
    await p.getByRole("button", { name: "Annuler" }).click();
    await somme("972,01 €");
    await p.getByRole("button", { name: /^Vacances.*90 € sur 800 €/ }).waitFor();
    await verifierLargeur("finances");

    // Jarvis, avec une fausse IA : elle répond ce qui est dans la file
    const recues = [];
    const file = [];
    await p.route("https://api.anthropic.com/**", async (route) => {
      recues.push({ entetes: route.request().headers(), corps: route.request().postDataJSON() });
      const r = file.shift();
      await route.fulfill({ status: r.status ?? 200, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: JSON.stringify(r) });
    });
    const parle = (text) => ({ stop_reason: "end_turn", content: [{ type: "thinking", thinking: "", signature: "s" }, { type: "text", text }] });
    let numero = 0;
    const appelle = (...appels) => ({ stop_reason: "tool_use", content: [{ type: "thinking", thinking: "", signature: "s" }, ...appels.map(([name, input]) => ({ type: "tool_use", id: `t${numero += 1}`, name, input }))] });
    const demande = async (texte, ...reponses) => {
      file.push(...reponses);
      await p.getByLabel("Ta demande").fill(texte);
      await p.getByRole("button", { name: "Envoyer" }).click();
    };
    const resultats = () => recues.at(-1).corps.messages.at(-1).content;
    await p.getByRole("button", { name: "Parler à Jarvis" }).click();
    await p.getByRole("button", { name: "Ouvrir Réglages" }).click();
    await p.getByLabel("Clé d'accès").fill("sk-ant-admin01-abcdefghijklmnopqrst");
    await p.getByRole("button", { name: "Enregistrer la clé" }).click();
    await p.getByText("Cette clé n'a pas la bonne forme").waitFor();
    await p.getByLabel("Clé d'accès").fill("sk-ant-api03-cle-de-test-0123456789");
    await p.getByRole("button", { name: "Enregistrer la clé" }).click();
    await p.getByText("Une clé est enregistrée").waitFor();
    await p.getByRole("button", { name: "Parler à Jarvis" }).click();
    await p.waitForTimeout(400);
    await verifierLargeur("jarvis-accueil");
    // La page ne peut rien envoyer ailleurs qu'à l'API
    assert.equal(await p.evaluate(() => fetch("https://example.com/").then(() => "envoyé", () => "bloqué")), "bloqué");
    // Une dépense : rien n'est écrit avant la confirmation
    const nombre = (c) => p.evaluate((x) => Donnees.lister(x).length, c);
    const depensesAvant = await nombre("depenses");
    await demande("12,50 au marché", appelle(["noter_depense", { montant: "12,50", categorie: "courses", note: "Marché", date: "2026-12-28" }]), parle("C'est noté <b>ici</b>."));
    await p.getByRole("heading", { name: "Dépense de 12,50 €" }).waitFor();
    assert.equal(await nombre("depenses"), depensesAvant);
    assert.equal(recues[0].entetes["x-api-key"], "sk-ant-api03-cle-de-test-0123456789");
    assert.equal(recues[0].corps.model, "claude-haiku-5-5");
    assert.match(recues[0].corps.messages[0].content[0].text, /2026-12-28/);
    await p.getByRole("button", { name: "Noter", exact: true }).click();
    await p.getByText("C'est noté <b>ici</b>.").waitFor();
    assert.equal(await nombre("depenses"), depensesAvant + 1);
    assert.equal(recues[1].corps.messages[1].content[0].type, "thinking"); // blocs renvoyés tels quels
    // Lecture privée refusée, puis acceptée ; la demande suivante ne renvoie plus les données
    const prive = () => appelle(["lire_planner", { sujets: ["sommeil", "habitudes"], debut: "2026-12-28", fin: "2026-12-28" }], ["lire_prive", { sujets: ["journal"], debut: "2026-12-28", fin: "2026-12-28" }]);
    await demande("Comment va ma semaine ?", prive(), parle("D'accord, sans le journal."));
    await p.getByRole("heading", { name: "Lire ton livre ?" }).waitFor();
    assert.ok(!JSON.stringify(recues).includes("Première ligne"));
    await p.getByRole("button", { name: "Refuser" }).click();
    await p.getByText("D'accord, sans le journal.").waitFor();
    assert.match(resultats()[0].content, /23:15/);
    assert.equal(resultats()[1].content, "L'utilisateur a refusé.");
    assert.ok(!JSON.stringify(recues).includes("Première ligne") && !/humeur|Ça va/.test(resultats()[0].content));
    await demande("Et avec ?", prive(), parle("Tu as écrit une ligne."));
    await p.getByRole("button", { name: "Autoriser une fois" }).click();
    await p.getByText("Tu as écrit une ligne.").waitFor();
    assert.match(resultats()[1].content, /Première ligne/);
    // Une erreur de l'IA lui est renvoyée ; deux actions dans la même réponse, une seule acceptée
    await demande("Organise demain", appelle(["prevoir_repas", { repas: [{ date: "2026-12-29", moment: "soir", recette_id: "inconnue" }] }]),
      appelle(["prevoir_repas", { repas: [{ date: "2026-12-29", moment: "soir", recette_id: "af-gnocchis" }, { date: "2026-12-29", moment: "midi", nom: "Soupe" }] }], ["ajouter_courses", { articles: ["Basilic", "Éponge"] }]), parle("Voilà."));
    await p.getByText("Mardi 29 décembre, midi : Soupe (remplace Restes)").waitFor();
    assert.ok(!JSON.stringify(recues.at(-1)).includes("Première ligne"));
    assert.equal(resultats()[0].is_error, true);
    await p.waitForTimeout(100);
    await verifierLargeur("jarvis-carte");
    await p.getByRole("button", { name: "Prévoir", exact: true }).click();
    await p.locator(".proposition", { hasText: "Éponge" }).getByRole("button", { name: "Annuler" }).click();
    await p.getByText("Voilà.").waitFor();
    assert.equal(await p.evaluate(() => Donnees.lire("repas", "2026-12-29-soir").recette), "af-gnocchis");
    assert.ok(!(await p.evaluate(() => Donnees.lister("courses").map((c) => c.nom))).includes("Éponge"));
    assert.equal(resultats().length, 2);
    // Événement : un fichier pour le calendrier
    await demande("Dentiste demain 14 h 30", appelle(["creer_evenement", { titre: "Dentiste", date: "2026-12-29", heure_debut: "14:30" }]), parle("Touche Ajouter."));
    const [ics] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Ajouter au calendrier" }).click()]);
    assert.equal(ics.suggestedFilename(), "evenement.ics");
    assert.match(fs.readFileSync(await ics.path(), "utf8"), /DTSTART:20261229T143000/);
    assert.match(recues.at(-2).corps.messages.at(-1).content[0].text, /action refusée/);
    // Panne : message clair et demande gardée ; arrêt pendant une carte
    await p.getByText("Touche Ajouter.").waitFor();
    await demande("Encore", { status: 401, type: "error" });
    await p.getByText("La clé d'accès n'est pas acceptée").waitFor();
    assert.equal(await p.getByLabel("Ta demande").inputValue(), "Encore");
    await demande("Du pain", appelle(["ajouter_courses", { articles: ["Pain perdu"] }], ["ajouter_courses", { articles: ["Pain perdu"] }]));
    await p.getByRole("heading", { name: "Ajouter aux courses" }).last().waitFor();
    await p.getByRole("button", { name: "Arrêter" }).click();
    await p.getByText("Demande arrêtée.").waitFor();
    assert.ok(!(await p.evaluate(() => Donnees.lister("courses").map((c) => c.nom))).includes("Pain perdu"));
    await p.evaluate(() => { document.documentElement.style.fontSize = "34px"; });
    assert.equal(await p.evaluate(() => { const d = document.querySelector("dialog"); const bord = d.getBoundingClientRect().right;
      return d.scrollWidth > d.clientWidth ? [...d.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > bord).map((e) => `${e.tagName}.${e.className} ${e.textContent.slice(0, 40)}`) : 0; }), 0);
    if (sortie) await p.screenshot({ path: `${sortie}/${largeur}-grand-texte-jarvis.png` });
    await p.evaluate(() => { document.documentElement.style.fontSize = ""; });
    await terminer();
    await p.getByRole("button", { name: "Parler à Jarvis" }).click(); // la conversation reste tant que l'appli est ouverte
    await p.getByText("Tu as écrit une ligne.").waitFor();
    await p.getByRole("button", { name: "Nouvelle conversation" }).click();
    assert.equal(await p.locator(".bulle").count(), 0);
    // Recommencer pendant une carte : rien ne traîne dans la nouvelle conversation
    await demande("Du beurre", appelle(["ajouter_courses", { articles: ["Beurre salé"] }]));
    await p.getByRole("heading", { name: "Ajouter aux courses" }).waitFor();
    await p.getByRole("button", { name: "Nouvelle conversation" }).click();
    await demande("Bonjour", parle("Bonjour à toi."));
    await p.getByText("Bonjour à toi.").waitFor();
    assert.equal(recues.at(-1).corps.messages.length, 1);
    assert.equal(await p.locator("dialog .erreur, .proposition").count(), 0);
    await terminer();
    await p.unroute("https://api.anthropic.com/**");

    // La même chose avec une clé Gemini : le service change avec la clé
    recues.length = 0;
    await p.route("https://generativelanguage.googleapis.com/**", async (route) => {
      recues.push({ url: route.request().url(), entetes: route.request().headers(), corps: route.request().postDataJSON() });
      const r = file.shift();
      await route.fulfill({ status: r.error?.code ?? 200, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: JSON.stringify(r) });
    });
    const gemini = (...parts) => ({ candidates: [{ finishReason: "STOP", content: { role: "model", parts } }] });
    await p.evaluate(() => { location.hash = "reglages"; });
    await p.getByRole("button", { name: "Supprimer la clé" }).click();
    assert.equal(await p.evaluate(() => Jarvis.cle()), null);
    await p.getByLabel("Clé d'accès").fill("AIzaSyCleDeTest0123456789abcdefghijklm");
    await p.getByRole("button", { name: "Enregistrer la clé" }).click();
    await p.getByText("IA utilisée : Gemini, de Google").waitFor();
    await p.getByLabel("Modèle").selectOption("gemini-3.5-flash-lite");
    await verifierLargeur("reglages-gemini");
    await p.getByRole("button", { name: "Parler à Jarvis" }).click();
    const signes = [{ text: "je réfléchis", thought: true }, { functionCall: { id: "g1", name: "lire_prive", args: { sujets: ["journal"], debut: "2026-12-28", fin: "2026-12-28" } }, thoughtSignature: "sig" }, { functionCall: { name: "ajouter_courses", args: { articles: ["Miel"] } } }];
    await demande("Lis et ajoute du miel", gemini(...signes), gemini({ text: "C'est " }, { text: "fait." }));
    await p.getByRole("heading", { name: "Lire ton livre ?" }).waitFor();
    assert.ok(!JSON.stringify(recues).includes("Première ligne"));
    await p.getByRole("button", { name: "Refuser" }).click();
    await p.getByRole("button", { name: "Ajouter", exact: true }).click();
    await p.getByText("C'est fait.", { exact: true }).waitFor();
    assert.equal(await p.getByText("je réfléchis").count(), 0);
    assert.ok((await p.evaluate(() => Donnees.lister("courses").map((c) => c.nom))).includes("Miel"));
    assert.match(recues[0].url, /models\/gemini-3\.5-flash-lite:generateContent$/);
    assert.equal(recues[0].entetes["x-goog-api-key"], "AIzaSyCleDeTest0123456789abcdefghijklm");
    assert.equal(recues[0].corps.tools[0].functionDeclarations.length, 7);
    assert.deepEqual(recues[1].corps.contents[1], { role: "model", parts: signes }); // signatures renvoyées telles quelles
    assert.deepEqual(recues[1].corps.contents[2], { role: "user", parts: [
      { functionResponse: { id: "g1", name: "lire_prive", response: { result: "L'utilisateur a refusé." } } },
      { functionResponse: { name: "ajouter_courses", response: { result: "Articles ajoutés." } } }] });
    await demande("Merci", { promptFeedback: { blockReason: "SAFETY" } });
    await p.getByText("Jarvis ne peut pas répondre à cette demande").waitFor();
    assert.deepEqual(recues[2].corps.contents.map((c) => c.role), ["user", "model", "user"]);
    assert.ok(!JSON.stringify(recues[2].corps.contents).includes("functionCall"));
    await demande("Encore", { error: { code: 400, status: "INVALID_ARGUMENT", details: [{ reason: "API_KEY_INVALID" }] } });
    await p.getByText("La clé d'accès n'est pas acceptée").waitFor();
    await terminer();
    await p.unroute("https://generativelanguage.googleapis.com/**");
    await onglet("Jour").click();

    // Export, effacement, import : identique
    await p.getByRole("link", { name: "Réglages" }).click();
    await p.getByRole("heading", { name: "Réglages", exact: true, level: 1 }).waitFor();
    await verifierLargeur("reglages");
    const avant = await p.evaluate(() => Donnees.toutLire());
    const [dl] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Exporter" }).click()]);
    const fichier = await dl.path();
    assert.ok(!/sk-ant|AIza/.test(fs.readFileSync(fichier, "utf8")), "la clé ne doit pas être exportée");
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.locator("#fichier-import").setInputFiles({ name: "abime.json", mimeType: "application/json", buffer: Buffer.from("{oups") });
    await p.getByText("Rien n'a été modifié").waitFor();
    await p.getByRole("button", { name: "D'accord" }).click();
    await p.locator("#fichier-import").setInputFiles({ name: "e.json", mimeType: "application/json", buffer: fs.readFileSync(fichier) });
    await p.getByRole("button", { name: "Remplacer" }).click();
    assert.deepEqual(await p.evaluate(() => Donnees.toutLire()), avant);

    // Texte doublé : rien ne déborde, et les cibles tactiles restent assez grandes
    for (const ecran of ["Bourse", "Festin", "Sentier", "Jour", "Cahier"]) {
      await (ecran === "Cahier" ? p.getByRole("link", { name: "Cahier" }) : onglet(ecran)).click();
      await p.getByRole("heading", { name: ecran, exact: true, level: 1 }).waitFor();
      const petites = await p.evaluate(() => [...document.querySelectorAll("button, a")]
        .filter((e) => { const r = e.getBoundingClientRect(); return r.height < 43.5 || r.width < 40; }).map((e) => `${e.dataset.cle || e.textContent} ${e.getBoundingClientRect().width}x${e.getBoundingClientRect().height}`));
      if (largeur < 500) assert.deepEqual(petites, [], `cibles trop petites : ${ecran}`);
      await p.evaluate(() => { document.documentElement.style.fontSize = "34px"; });
      await verifierLargeur(`grand-texte-${ecran.toLowerCase()}`);
      await p.evaluate(() => { document.documentElement.style.fontSize = ""; });
    }

    // Textes posés sur le dégradé : contraste mesuré sur les pixels, au pire endroit de l'écran
    // Les étoiles, des points isolés d'un pixel, sont retirées de la mesure.
    await p.addStyleTag({ content: "body::after { display: none; }" });
    for (const mode of ["light", "dark"]) {
      await p.emulateMedia({ colorScheme: mode });
      await p.evaluate(() => { document.getElementById("ecran").hidden = document.getElementById("onglets").hidden = document.getElementById("jarvis").hidden = document.getElementById("message").hidden = true; });
      const image = (await p.screenshot()).toString("base64");
      const pires = await p.evaluate(async (donnees) => {
        const lum = (r, v, b) => [r, v, b].map((x) => (x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4).reduce((s, x, i) => s + x * [0.2126, 0.7152, 0.0722][i], 0);
        const img = new Image(); img.src = `data:image/png;base64,${donnees}`; await img.decode();
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
        const g = c.getContext("2d"); g.drawImage(img, 0, 0);
        const px = g.getImageData(0, 0, c.width, c.height).data;
        let min = 1, max = 0;
        for (let i = 0; i < px.length; i += 4 * 7) { const l = lum(px[i], px[i + 1], px[i + 2]); min = Math.min(min, l); max = Math.max(max, l); }
        document.getElementById("ecran").hidden = document.getElementById("onglets").hidden = document.getElementById("jarvis").hidden = document.getElementById("message").hidden = false;
        return Object.fromEntries(["--texte", "--discret", "--sauge", "--bleu", "--or", "--canard", "--prune", "--rose", "--orange", "--indigo"].map((nom) => {
          g.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(nom); g.fillRect(0, 0, 1, 1);
          const t = lum(...g.getImageData(0, 0, 1, 1).data);
          return [nom, Math.min(...[min, max].map((f) => (Math.max(t, f) + 0.05) / (Math.min(t, f) + 0.05)))];
        }));
      }, image);
      if (sortie) console.log(largeur, mode, pires);
      for (const [nom, k] of Object.entries(pires)) assert.ok(k >= 4.5, `contraste ${nom} ${mode} : ${k.toFixed(2)}`);
    }
    await p.emulateMedia({ colorScheme: "light" });

    // Héros : le jeu lit ce qui est déjà noté
    await onglet("Héros").click();
    await p.getByRole("heading", { name: "Défis de la semaine" }).waitFor();
    assert.equal(await p.getByText(/^(Endurance|Force|Festin|Repos|Volonté|Sagesse), niveau \d+$/).count() >= 6, true);
    await p.getByRole("button", { name: /^Prévoir un jour de repos/ }).click();
    await p.getByRole("button", { name: "Enregistrer" }).click();
    await p.getByRole("button", { name: /^Mardi 29 décembre Annuler|^Mardi 29 décembre/ }).waitFor();
    await p.getByRole("button", { name: /^Prévoir un jour de repos/ }).click();
    await p.getByRole("button", { name: "Enregistrer" }).click();
    await p.getByText("Tu as déjà un Gué cette semaine-là.").waitFor();
    await p.getByRole("button", { name: "Annuler", exact: true }).click();
    await p.locator('[data-cle="gue-2026-12-29"]').click();
    assert.equal(await p.locator('[data-cle="gue-2026-12-29"]').count(), 0);
    await p.getByRole("button", { name: "Comment ça marche" }).click();
    await verifierLargeur("regles");
    await terminer();
    await verifierLargeur("heros");

    // Un plat cuisiné et un défi relevé font avancer ; la compétence d'une habitude se choisit
    await onglet("Jour").click();
    await p.evaluate(() => Donnees.modifier("repas", "2026-12-28-soir", { date: "2026-12-28", moment: "soir", personnes: 2, nom: "Gnocchis", recette: "af-gnocchis", cuisine: null }));
    const xpFestin = () => p.evaluate(() => Jeu.calculer({ ...Object.fromEntries(["habitudes", "jours", "seances", "repas"].map((c) => [c, Donnees.lister(c)])), jeu: Donnees.lire("reglages", "jeu") }, "2026-12-28").competences.festin.xp);
    const xpAvant = await xpFestin();
    await p.getByRole("checkbox", { name: "Soir, cuisiner : Gnocchis" }).click();
    assert.ok(await xpFestin() >= xpAvant + 10);

    // Calendrier : relié depuis Réglages, affiché dans Jour, jamais transmis à Jarvis
    let statut = 200;
    const demandesAgenda = [];
    await p.route("https://agenda.moi.workers.dev/**", (route) => {
      demandesAgenda.push(route.request().headers());
      return route.fulfill({ status: statut, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "authorization" }, contentType: "application/json", body: JSON.stringify({ manquants: 0, calendriers: [
        ["BEGIN:VCALENDAR", "VERSION:2.0", "X-WR-CALNAME:Perso", "BEGIN:VEVENT", "UID:1", "DTSTART:20261228T133000Z", "DTEND:20261228T143000Z", "SUMMARY:Dentiste <b>x</b>", "LOCATION:12 rue des Lilas", "END:VEVENT",
          "BEGIN:VEVENT", "UID:2", "DTSTART;VALUE=DATE:20261230", "SUMMARY:Garage", "END:VEVENT", "END:VCALENDAR"].join("\r\n")] }) });
    });
    await p.getByRole("button", { name: /^Relier mon calendrier/ }).click();
    await p.getByLabel("Adresse du relais").fill("https://pirate.com");
    await p.getByRole("button", { name: "Créer un code" }).click();
    assert.equal((await p.getByLabel("Code d'accès").inputValue()).length, 40);
    await p.getByRole("button", { name: "Relier", exact: true }).click();
    await p.getByText("L'adresse du relais commence par").waitFor();
    await verifierLargeur("calendrier-reglages");
    await p.getByLabel("Adresse du relais").fill("https://agenda.moi.workers.dev/");
    await p.getByRole("button", { name: "Relier", exact: true }).click();
    await p.getByText("Calendrier à jour.").waitFor();
    assert.match(demandesAgenda[0].authorization, /^Bearer [0-9a-f]{40}$/);
    await onglet("Jour").click();
    await p.getByRole("button", { name: /Dentiste <b>x<\/b>.*14:30/ }).click();
    await p.getByText("Lundi 28 décembre, de 14:30 à 15:30").waitFor();
    await terminer();
    await p.getByRole("button", { name: "Les 30 prochains jours" }).click();
    await p.getByRole("button", { name: /Garage.*Journée/ }).waitFor();
    await verifierLargeur("a-venir");
    await terminer();
    await verifierLargeur("jour-calendrier");
    statut = 401;
    await p.getByRole("button", { name: "Actualiser les rendez-vous" }).click();
    await p.getByText("Le relais refuse ce code d'accès").waitFor();
    await p.getByRole("button", { name: /Dentiste/ }).waitFor(); // l'ancienne copie reste
    let envoye = "";
    await p.route("https://generativelanguage.googleapis.com/**", (route) => { envoye += route.request().postData(); return route.fulfill({ headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: JSON.stringify({ candidates: [{ finishReason: "STOP", content: { role: "model", parts: [{ text: "Je ne les vois pas." }] } }] }) }); });
    await p.evaluate(async () => { Jarvis.garderCle("AIza" + "x".repeat(35)); await Jarvis.demander("Mes rendez-vous ?", { aujourdhui: "2026-12-28", dire() {}, demander() {}, montrer() {}, signal: new AbortController().signal }); Jarvis.oublierCle(); });
    assert.ok(envoye.length > 100 && !/Dentiste|Lilas|Garage/.test(envoye));
    assert.ok(!(await p.evaluate(() => JSON.stringify(Donnees.toutLire()))).match(/workers\.dev|Dentiste/));
    await p.evaluate(() => { location.hash = "reglages"; });
    await p.getByRole("button", { name: "Délier" }).click();
    assert.equal(await p.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("agenda/")).length), 0);
    await onglet("Jour").click();

    // Transparence réduite : plus de flou (le verre devient opaque)
    const cdp = await ctx.newCDPSession(p);
    const flou = () => p.evaluate(() => getComputedStyle(document.getElementById("onglets")).backdropFilter);
    assert.match(await flou(), /blur/);
    await cdp.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-transparency", value: "reduce" }] });
    assert.equal(await flou(), "none");
    await cdp.send("Emulation.setEmulatedMedia", { features: [] });

    // Passage de minuit, appli ouverte
    await onglet("Jour").click();
    await p.getByRole("heading", { name: "Jour", exact: true, level: 1 }).waitFor();
    await p.clock.setFixedTime(new Date("2026-12-29T00:01:00+01:00"));
    await p.clock.runFor(31000);
    await p.getByText("Mardi 29 décembre").waitFor();
    assert.equal(await p.getByRole("checkbox").and(p.locator('[data-cle^="habitude-"]')).count(), 4);
    assert.equal(await coche(eau()), false);

    if (sortie) { await p.emulateMedia({ colorScheme: "dark" }); await p.screenshot({ path: `${sortie}/${largeur}-sombre.png` }); await ouvrir("Livre"); await p.waitForTimeout(500); await p.screenshot({ path: `${sortie}/${largeur}-sombre-journal.png` }); }
    assert.deepEqual(erreurs, []);
    console.log(`${largeur} px : OK`);
    await ctx.close();
  }));
  await nav.close();
})().catch((e) => { console.error(e); process.exit(1); });
