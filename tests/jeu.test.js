// Règles du jeu. Lancer avec : node --test tests/
const { test } = require("node:test");
const assert = require("node:assert/strict");
require("../js/logique.js"); require("../js/contenu-jeu.js"); require("../js/jeu.js");
const L = globalThis.Logique, J = globalThis.Jeu;
const plus = (d, n) => L.ajouterJours(d, n);
const LUNDI = "2026-01-05";
const calc = (d, aujourdhui, depart = LUNDI) => J.calculer({ habitudes: [{ id: "h", competence: "force" }, { id: "eau" }], jours: [], seances: [], repas: [], jeu: { depart, graine: 7 }, ...d }, aujourdhui);
const coches = (debut, n, sauf = []) => Array.from({ length: n }, (_, i) => i).filter((i) => !sauf.includes(i)).map((i) => ({ id: plus(debut, i), habitudes: { h: true } }));

test("rien de noté : villageois, aucune série, pas de reproche", () => {
  const e = calc({}, plus(LUNDI, 30));
  assert.deepEqual([e.niveau, e.rang, e.serie, e.xpJour, e.auberge, e.reprise], [1, 0, 0, 0, 1, false]);
  assert.equal(e.defis.length, 3);
});
test("XP : chaque source va dans sa compétence, avec un plafond", () => {
  const e = calc({ jours: [{ id: LUNDI, habitudes: { h: true, eau: true, inconnue: true }, journal: "Une page assez longue.", sommeil: { coucher: "23:00", lever: "07:00" } }],
    seances: [{ date: LUNDI, type: "course", duree: 90 }, { date: LUNDI, type: "velo", duree: 90 }, { date: LUNDI, type: "yoga", duree: 2 }],
    repas: [{ date: LUNDI, cuisine: true }, { date: LUNDI }] }, LUNDI);
  const xp = Object.fromEntries(Object.entries(e.competences).map(([k, c]) => [k, c.xp]));
  assert.equal(xp.force, 10);
  assert.equal(xp.festin, 15);
  assert.equal(xp.sagesse, 10);
  assert.equal(xp.endurance, 30 + e.defis.filter((d) => d.jour && d.competence === "endurance").length * 10);
  assert.equal(e.xpJour, 80);
});
test("série : l'auberge couvre un jour manqué, puis la série repart", () => {
  assert.equal(calc({ jours: coches(LUNDI, 4) }, plus(LUNDI, 4)).serie, 4); // aujourd'hui pas encore fait
  const un = calc({ jours: coches(LUNDI, 5, [2]) }, plus(LUNDI, 4));
  assert.deepEqual([un.serie, un.auberge, [...un.nuitsAuberge]], [4, 0, [plus(LUNDI, 2)]]);
  const deux = calc({ jours: coches(LUNDI, 6, [2, 3]) }, plus(LUNDI, 5));
  assert.deepEqual([deux.serie, deux.record], [2, 2]);
  assert.equal(calc({ jours: coches(LUNDI, 14) }, plus(LUNDI, 13)).auberge, 3);
});
test("mauvais jour et Gué comptent ; un Gué doit être prévu la veille, un par semaine", () => {
  const e = calc({ jours: [{ id: LUNDI, mauvaisJour: { action: "x" } }, { id: plus(LUNDI, 1), gue: LUNDI }, { id: plus(LUNDI, 2), gue: plus(LUNDI, 2) }, { id: plus(LUNDI, 3), gue: LUNDI }] }, plus(LUNDI, 3));
  assert.deepEqual([...e.gues], [plus(LUNDI, 1)]);
  assert.deepEqual([...e.reussies].sort(), [LUNDI, plus(LUNDI, 1)]);
});
test("niveau : il faut 5 journées réussies sur 7, et l'XP n'est pas perdue", () => {
  const seances = (n) => Array.from({ length: n }, (_, i) => ({ date: plus(LUNDI, i), type: "marche", duree: 60 }));
  assert.equal(calc({ seances: seances(4) }, plus(LUNDI, 3)).competences.endurance.niveau, 1);
  const e = calc({ seances: seances(5) }, plus(LUNDI, 4));
  assert.equal(e.competences.endurance.niveau, 2);
  assert.ok(e.competences.endurance.xp >= 40);
  assert.ok(e.equipement.includes("baton"));
  assert.ok(e.annonces.includes("Endurance passe au niveau 2."));
});
test("reprise douce après 3 jours sans rien", () => {
  assert.equal(calc({ jours: coches(LUNDI, 1) }, plus(LUNDI, 3)).reprise, false);
  assert.equal(calc({ jours: coches(LUNDI, 1) }, plus(LUNDI, 4)).reprise, true);
});
test("défis : stables dans la semaine, de familles différentes, sans effet avant le départ", () => {
  for (let i = 0; i < 40; i++) {
    const d = J.tirerDefis(3, plus(LUNDI, i * 7));
    assert.deepEqual(d, J.tirerDefis(3, plus(LUNDI, i * 7)));
    assert.equal(new Set(d.map((x) => x.famille)).size, 3);
  }
  const avant = calc({ seances: [{ date: plus(LUNDI, -10), type: "marche", duree: 300 }] }, LUNDI);
  assert.ok(avant.defis.every((d) => d.fait === 0) && avant.chapitres[0].quetes.every((q) => q.fait === 0));
});
test("chapitres : un par mois, les quêtes restent ouvertes", () => {
  const pages = Array.from({ length: 5 }, (_, i) => ({ id: plus("2026-02-10", i), journal: "Une page assez longue." }));
  const e = calc({ jours: pages }, "2026-02-20");
  assert.deepEqual(e.chapitres.map((c) => c.ouvert), [true, true, false, false, false, false]);
  assert.equal(e.chapitres[1].ouverture, "2026-02-01");
  assert.equal(e.chapitres[0].quetes[2].jour, "2026-02-14");
});
test("deux ans de journées se calculent vite", () => {
  const t = performance.now();
  calc({ jours: coches(LUNDI, 730) }, plus(LUNDI, 729));
  assert.ok(performance.now() - t < 400);
});
