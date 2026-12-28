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
const ETAPES = [{ minutes: 0 }, { minutes: 30 }, { minutes: 80 }];
test("voyage : avance avec les minutes, s'arrête à la fin", () => {
  assert.deepEqual(L.positionVoyage(0, ETAPES), { etape: 0, part: 0, reste: 30, fini: false });
  assert.deepEqual(L.positionVoyage(15, ETAPES), { etape: 0, part: 0.5, reste: 15, fini: false });
  assert.deepEqual(L.positionVoyage(30, ETAPES), { etape: 1, part: 0, reste: 50, fini: false });
  assert.deepEqual(L.positionVoyage(500, ETAPES), { etape: 2, part: 0, reste: 0, fini: true });
  assert.equal(L.positionVoyage(-5, ETAPES).etape, 0);
});
test("sport : minutes par semaine, du lundi au dimanche", () => {
  const s = [{ date: "2026-12-28", duree: 15 }, { date: "2026-12-27", duree: 10 }, { date: "2026-12-21", duree: 20 }, { date: "2026-01-01", duree: 99 }];
  assert.deepEqual(L.minutesParSemaine(s, "2026-12-30", 3), [
    { lundi: "2026-12-14", minutes: 0 }, { lundi: "2026-12-21", minutes: 30 }, { lundi: "2026-12-28", minutes: 15 }]);
  assert.equal(L.minutesTotales(s), 144);
});
test("sport : distance avec virgule ou point", () => {
  assert.equal(L.lireDistance("2,5"), 2.5);
  assert.equal(L.lireDistance(" 3.25 "), 3.25);
  assert.equal(L.lireDistance(""), null);
  for (const faux of ["abc", "-2", "0", "1,2,3", "9999"]) assert.equal(L.lireDistance(faux), undefined);
});
test("export : programme et séances vérifiés", () => {
  const essai = (donnees) => L.lireExport(JSON.stringify(L.creerExport(donnees, "x")));
  const p = { nom: "Marche", type: "marche", duree: 15, jours: [1, 4] };
  const s = { nom: "Marche", type: "marche", duree: 15, date: "2026-12-28", distance: 1.2 };
  assert.deepEqual(essai({ programme: { a: p }, seances: { b: s } }), { programme: { a: p }, seances: { b: s } });
  assert.throws(() => essai({ programme: { a: { ...p, type: "natation" } } }));
  assert.throws(() => essai({ seances: { b: { ...s, duree: 0 } } }));
  assert.throws(() => essai({ seances: { b: { ...s, date: "2026-02-30" } } }));
  assert.throws(() => essai({ seances: { b: { ...s, distance: "2" } } }));
  assert.throws(() => essai({ reglages: { voyage: { depart: "x" } } }));
});
test("contenu : étapes du voyage dans l'ordre, programme valide", () => {
  require("../js/contenu.js");
  const { etapes, programmeDeDepart } = globalThis.Contenu;
  assert.equal(etapes[0].minutes, 0);
  etapes.forEach((e, i) => { assert.ok(e.nom && e.texte); if (i) assert.ok(e.minutes > etapes[i - 1].minutes); });
  assert.ok(programmeDeDepart.every((p) => L.TYPES_SPORT.includes(p.type)));
});
