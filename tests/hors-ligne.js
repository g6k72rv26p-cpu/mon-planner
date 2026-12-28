// Sert l'application comme GitHub Pages, sous /mon-planner/, puis coupe le réseau.
// Lancer avec : node tests/hors-ligne.js
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const racine = path.resolve(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".png": "image/png", ".webmanifest": "application/manifest+json" };

(async () => {
  let ajout = ""; // simule une mise à jour en ligne
  let lent = false;
  const serveur = http.createServer((q, r) => {
    const nom = new URL(q.url, "http://x").pathname.replace(/^\/mon-planner\//, "") || "index.html";
    const fichier = path.join(racine, nom);
    if (lent) return; // connexion qui ne répond plus
    if (!q.url.startsWith("/mon-planner/") || !fichier.startsWith(racine + path.sep) || !fs.existsSync(fichier)) { r.writeHead(404).end(); return; }
    r.writeHead(200, { "content-type": TYPES[path.extname(fichier)] ?? "text/plain" });
    r.end(nom === "js/app.js" ? fs.readFileSync(fichier, "utf8") + ajout : fs.readFileSync(fichier));
  });
  await new Promise((f) => serveur.listen(0, "127.0.0.1", f));
  const adresse = `http://127.0.0.1:${serveur.address().port}/mon-planner/`;
  const nav = await chromium.launch();
  try {
    // Tout ce que la page charge est dans la copie hors ligne
    const liste = fs.readFileSync(path.join(racine, "sw.js"), "utf8");
    const page = fs.readFileSync(path.join(racine, "index.html"), "utf8");
    for (const [, f] of page.matchAll(/(?:src|href)="([^"]+)"/g)) assert.ok(liste.includes(`"${f}"`), `${f} manque dans sw.js`);

    const ctx = await nav.newContext({ viewport: { width: 390, height: 844 }, locale: "fr-FR" });
    const p = await ctx.newPage();
    p.setDefaultTimeout(8000);
    const erreurs = [];
    p.on("pageerror", (e) => erreurs.push(e.message));
    p.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
    await p.goto(adresse);
    await p.evaluate(async () => { const c = await caches.open("autre-application"); await c.put("x", new Response("a")); await navigator.serviceWorker.ready; });
    await p.waitForFunction(() => navigator.serviceWorker.controller);
    const fiche = await p.evaluate(async () => (await (await caches.match("manifest.webmanifest")).json()));
    for (const i of fiche.icons) assert.ok(fs.existsSync(path.join(racine, i.src)), i.src);
    await p.getByRole("checkbox").first().click();

    // Mise à jour : visible dès la première ouverture en ligne
    ajout = "\ndocument.documentElement.dataset.version = '2';";
    await p.reload();
    assert.equal(await p.evaluate(() => document.documentElement.dataset.version), "2");
    assert.deepEqual(erreurs, []);

    // Connexion bloquée, puis serveur coupé : l'application s'ouvre avec les données et les bonnes lettres
    for (const panne of ["lente", "coupée"]) {
      lent = true;
      if (panne === "coupée") { serveur.closeAllConnections(); await new Promise((f) => serveur.close(f)); }
      await p.goto(`${adresse}#repas`);
      const debut = Date.now();
      await p.reload();
      assert.ok(Date.now() - debut < 5000, `ouverture trop longue, connexion ${panne}`);
      await p.getByRole("heading", { name: "Festin", level: 1 }).waitFor();
      await p.getByRole("link", { name: "Jour" }).click();
      assert.equal(await p.getByRole("checkbox").first().getAttribute("aria-checked"), "true", panne);
      assert.equal(await p.evaluate(() => document.documentElement.dataset.version), "2", panne);
      assert.ok(await p.evaluate(async () => { await document.fonts.ready; return document.fonts.check("16px Cinzel"); }));
    }
    assert.ok(await p.evaluate(() => caches.has("autre-application")), "les copies des autres applications sont gardées");
    console.log("Hors ligne : OK");
  } finally {
    await nav.close();
    serveur.closeAllConnections();
    serveur.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
