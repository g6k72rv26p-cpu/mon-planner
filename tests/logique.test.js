// Lancer avec : node --test tests/logique.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
require("../js/logique.js");
const L = globalThis.Logique;
const TOUS = [1, 2, 3, 4, 5, 6, 7];

test("dates : changements de mois, d'année et d'heure", () => {
  assert.equal(L.ajouterJours("2026-12-31", 1), "2027-01-01");
  assert.equal(L.ajouterJours("2026-03-28", 2), "2026-03-30");
  assert.equal(L.ajouterJours("2026-10-26", -2), "2026-10-24");
  assert.equal(L.ajouterMois("2026-01", -1), "2025-12");
  assert.equal(L.joursDuMois("2028-02").length, 29);
  assert.equal(L.jourSemaine("2026-12-28"), 1);
  assert.equal(L.jourSemaine("2026-12-27"), 7);
  assert.equal(L.dateValide("2026-02-30"), false);
});
test("sommeil : passe minuit, reste vide si une heure manque", () => {
  assert.equal(L.texteDuree(L.dureeSommeil("23:15", "06:45")), "7 h 30");
  assert.equal(L.texteDuree(L.dureeSommeil("00:30", "07:30")), "7 h");
  assert.equal(L.dureeSommeil("23:00", ""), null);
});
test("habitudes : jours prévus, ordre et masquage", () => {
  const h = [{ id: "a", jours: TOUS, ordre: 2 }, { id: "b", jours: [1], ordre: 1 }, { id: "c", jours: TOUS, ordre: 0, masquee: true }];
  assert.deepEqual(L.habitudesDuJour(h, "2026-12-28").map((x) => x.id), ["b", "a"]);
  assert.deepEqual(L.habitudesDuJour(h, "2026-12-29").map((x) => x.id), ["a"]);
});
test("mauvais jour : garde l'habitude déjà cochée et compte comme réussi", () => {
  const h = [{ id: "a", jours: TOUS, ordre: 0 }, { id: "b", jours: TOUS, ordre: 1 }];
  assert.equal(L.preparerMauvaisJour(h, {}, "2026-12-28", ["x"]).habitude, "a");
  assert.equal(L.preparerMauvaisJour(h, { habitudes: { b: true } }, "2026-12-28", ["x"]).habitude, "b");
  assert.equal(L.preparerMauvaisJour([], {}, "2026-12-28", ["x"]).habitude, null);
  assert.equal(L.journeeReussie({ mauvaisJour: { action: "x" } }), true);
  assert.equal(L.journeeReussie({}), false);
});
test("export : relu à l'identique ; fichiers abîmés refusés", () => {
  const d = { habitudes: { a: { nom: "É « test »", jours: TOUS } }, jours: { "2026-12-28": { habitudes: { a: true }, journal: "ligne 1\nligne 2 🌿" } } };
  assert.deepEqual(L.lireExport(JSON.stringify(L.creerExport(d, "x"))), d);
  const refuse = (donnees) => assert.throws(() => L.lireExport(JSON.stringify(L.creerExport(donnees, "x"))));
  assert.throws(() => L.lireExport("pas du json"));
  assert.throws(() => L.lireExport("{}"));
  refuse({ inconnu: {} });
  refuse({ jours: { "2026-02-30": {} } });
  refuse({ jours: { "2026-02-20": { humeur: 9 } } });
  refuse({ habitudes: { a: { nom: "x" } } });
});
test("semaine : aujourd'hui au milieu, stable quand on choisit un autre jour", () => {
  const a = "2026-12-28";
  const s = L.semaineAutour(a, a);
  assert.equal(s.length, 7);
  assert.deepEqual([s[0], s[3], s[6]], ["2026-12-25", a, "2026-12-31"]);
  assert.deepEqual(L.semaineAutour("2026-12-25", a), s);
  assert.equal(L.semaineAutour("2026-12-24", a)[6], "2026-12-24");
  assert.equal(L.semaineAutour("2026-12-18", a)[0], "2026-12-18");
  assert.equal(L.semaineAutour("2026-03-28", "2026-03-30")[3], "2026-03-30"); // changement d'heure
});
