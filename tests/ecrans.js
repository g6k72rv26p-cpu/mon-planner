// Parcours complet dans un vrai navigateur, en 390 px et 1440 px.
// Lancer avec : node tests/ecrans.js [dossier-des-captures]
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const page0 = process.env.PAGE || "file://" + path.resolve(__dirname, "../index.html");
const sortie = process.argv[2];

(async () => {
  const nav = await chromium.launch();
  for (const [largeur, hauteur] of [[390, 844], [1440, 900]]) {
    const ctx = await nav.newContext({ viewport: { width: largeur, height: hauteur }, locale: "fr-FR", timezoneId: "Europe/Paris", hasTouch: largeur < 500 });
    const p = await ctx.newPage();
    const erreurs = [];
    p.on("pageerror", (e) => erreurs.push(e.message));
    p.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
    await p.clock.install({ time: new Date("2026-12-28T08:00:00+01:00") });
    await p.goto(page0);
    const verifierLargeur = async (nom) => {
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `débordement : ${nom}`);
      const sortis = await p.evaluate(() => [...document.querySelectorAll(".carte")].flatMap((c) =>
        [...c.querySelectorAll("*")].filter((e) => e.getBoundingClientRect().right > c.getBoundingClientRect().right).map((e) => e.className || e.tagName)));
      assert.deepEqual(sortis, [], `sort de sa carte : ${nom}`);
      if (sortie) await p.screenshot({ path: `${sortie}/${largeur}-${nom}.png`, fullPage: true });
    };
    const eau = () => p.getByRole("checkbox", { name: "Boire un verre d'eau au réveil" });
    const coche = async (l) => (await l.getAttribute("aria-checked")) === "true";

    // Cocher en un geste, puis recharger
    assert.equal(await p.getByRole("checkbox").count(), 3);
    await eau().click();
    await p.getByRole("button", { name: "Bien", exact: true }).first().click();
    await p.getByLabel("Coucher").fill("23:15");
    await p.getByLabel("Lever", { exact: true }).fill("06:45");
    assert.equal(await p.locator(".duree").textContent(), "7 h 30");
    await p.getByRole("button", { name: "Ça va" }).click();
    await p.getByLabel("Journal du jour").fill("Première ligne\n<b>et une autre</b> 🌿");
    await verifierLargeur("aujourdhui");
    await p.reload(); // juste après la frappe : rien ne doit se perdre
    assert.ok(await coche(eau()));
    assert.equal(await p.getByLabel("Journal du jour").inputValue(), "Première ligne\n<b>et une autre</b> 🌿");
    assert.equal(await p.getByLabel("Coucher").inputValue(), "23:15");

    // Mauvais jour, puis annulation
    await p.getByRole("button", { name: "Mauvais jour" }).click();
    assert.equal(await p.getByRole("checkbox").count(), 2);
    await p.getByRole("heading", { name: "Journée réussie" }).waitFor();
    await p.clock.runFor(5000);
    await verifierLargeur("mauvais-jour");
    await p.getByRole("button", { name: "Revenir à la journée normale" }).click();
    assert.equal(await p.getByRole("checkbox").count(), 3);
    assert.ok(await coche(eau()));

    // Jour passé
    await p.getByRole("button", { name: "Jour précédent" }).click();
    assert.equal(await coche(eau()), false);
    await eau().click();
    await p.getByRole("button", { name: "Mauvais jour" }).click();

    // Grille du mois
    await p.getByRole("link", { name: "Habitudes" }).click();
    await p.getByRole("heading", { name: "Habitudes", exact: true, level: 1 }).waitFor();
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
    await p.getByRole("link", { name: "Aujourd'hui" }).click();
    await p.getByRole("heading", { name: "Aujourd'hui", exact: true, level: 1 }).waitFor();
    assert.equal(await p.getByRole("checkbox").count(), 3);
    assert.equal(await p.getByRole("checkbox").first().textContent(), "Bouger 5 minutes");

    // Export, effacement, import : identique
    await p.getByRole("link", { name: "Réglages" }).click();
    await p.getByRole("heading", { name: "Réglages", exact: true, level: 1 }).waitFor();
    await verifierLargeur("reglages");
    const avant = await p.evaluate(() => Donnees.toutLire());
    const [dl] = await Promise.all([p.waitForEvent("download"), p.getByRole("button", { name: "Exporter" }).click()]);
    const fichier = await dl.path();
    await p.evaluate(() => localStorage.clear());
    await p.reload();
    await p.locator("#fichier-import").setInputFiles({ name: "abime.json", mimeType: "application/json", buffer: Buffer.from("{oups") });
    await p.getByText("Rien n'a été modifié").waitFor();
    await p.getByRole("button", { name: "D'accord" }).click();
    await p.locator("#fichier-import").setInputFiles({ name: "e.json", mimeType: "application/json", buffer: fs.readFileSync(fichier) });
    await p.getByRole("button", { name: "Remplacer" }).click();
    assert.deepEqual(await p.evaluate(() => Donnees.toutLire()), avant);

    // Passage de minuit, appli ouverte
    await p.getByRole("link", { name: "Aujourd'hui" }).click();
    await p.getByRole("heading", { name: "Aujourd'hui", exact: true, level: 1 }).waitFor();
    await p.clock.setFixedTime(new Date("2026-12-29T00:01:00+01:00"));
    await p.clock.runFor(31000);
    await p.getByText("Mardi 29 décembre").waitFor();
    assert.equal(await p.getByRole("checkbox").count(), 4);
    assert.equal(await coche(eau()), false);

    if (sortie) { await p.emulateMedia({ colorScheme: "dark" }); await p.screenshot({ path: `${sortie}/${largeur}-sombre.png`, fullPage: true }); }
    assert.deepEqual(erreurs, []);
    console.log(`${largeur} px : OK`);
    await ctx.close();
  }
  await nav.close();
})().catch((e) => { console.error(e); process.exit(1); });
