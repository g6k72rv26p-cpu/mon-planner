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
test("ingrédients : lus comme on les écrit", () => {
  const lu = (t) => { const i = L.lireIngredient(t); return [i.quantite, i.unite, i.nom]; };
  assert.deepEqual(lu("200 g de riz"), [200, "g", "riz"]);
  assert.deepEqual(lu("1,5 kg de pommes"), [1500, "g", "pommes"]);
  assert.deepEqual(lu("20 cl de crème"), [200, "ml", "crème"]);
  assert.deepEqual(lu("1 l d'eau"), [1000, "ml", "eau"]);
  assert.deepEqual(lu("2 c. à soupe d'huile d'olive"), [2, "c. à soupe", "huile d'olive"]);
  assert.deepEqual(lu("1 cuillère à café de cumin"), [1, "c. à café", "cumin"]);
  assert.deepEqual(lu("1/2 concombre"), [0.5, "", "concombre"]);
  assert.deepEqual(lu("2 gousses d'ail"), [2, "", "gousses d'ail"]);
  assert.deepEqual(lu("2 lardons"), [2, "", "lardons"]);
  assert.deepEqual(lu("200g de farine"), [200, "g", "farine"]);
  assert.deepEqual(lu("Sel et poivre"), [null, "", "Sel et poivre"]);
  assert.deepEqual(lu("1/0 citron")[0], null);
});
test("quantités : affichage lisible, pièces entières pour les achats", () => {
  assert.equal(L.texteQuantite(1500, "g"), "1,5 kg");
  assert.equal(L.texteQuantite(333.3, "g"), "333 g");
  assert.equal(L.texteQuantite(200, "ml"), "200 ml");
  assert.equal(L.texteQuantite(1.5, ""), "1,5");
  assert.equal(L.texteQuantite(1.5, "", true), "2");
  assert.equal(L.texteQuantite(null, ""), "");
});
test("courses : additionne, adapte aux personnes, garde ce qui est pris", () => {
  const recettes = [
    { id: "a", nom: "A", personnes: 2, ingredients: ["200 g de riz", "1 oignon", "Sel"] },
    { id: "b", nom: "B", personnes: 2, ingredients: ["100 g de riz", "2 oignons"] }];
  const repas = [
    { id: "1", recette: "a", personnes: 4 }, { id: "2", recette: "b", personnes: 2 }, { id: "3", nom: "Restes" }, { id: "4", recette: "supprimee", personnes: 2 }];
  const court = (l) => l.map((x) => [x.nom, x.quantite, x.unite, x.repas.join()]);
  assert.deepEqual(court(L.listeCourses(repas, recettes).aPrendre), [["riz", 500, "g", "1,2"], ["oignon", 4, "", "1,2"]]);
  const cle = L.listeCourses(repas, recettes).aPrendre[0].cle;
  repas[0].achetes = { [cle]: true };
  const apres = L.listeCourses(repas, recettes);
  assert.deepEqual(court(apres.aPrendre).find(([n]) => n === "riz"), ["riz", 100, "g", "2"]);
  assert.deepEqual(court(apres.pris), [["riz", 400, "g", "1"]]);
  assert.match(cle, /^[a-z0-9-]+$/);
});
test("export : recettes, repas et courses vérifiés", () => {
  const essai = (donnees) => L.lireExport(JSON.stringify(L.creerExport(donnees, "x")));
  const r = { nom: "Riz", duree: 15, personnes: 2, ingredients: ["200 g de riz"], etapes: ["Cuire."] };
  const m = { date: "2026-12-28", moment: "soir", nom: "Riz", recette: "a", personnes: 2, achetes: { "riz-g": true } };
  const bon = { recettes: { a: r }, repas: { "2026-12-28-soir": m }, courses: { c: { nom: "Pain", pris: true } } };
  assert.deepEqual(essai(bon), bon);
  assert.throws(() => essai({ recettes: { a: { ...r, ingredients: [3] } } }));
  assert.throws(() => essai({ recettes: { a: { ...r, personnes: 0 } } }));
  assert.throws(() => essai({ repas: { "2026-12-29-soir": m } }));
  assert.throws(() => essai({ repas: { "2026-12-28-soir": { ...m, moment: "gouter" } } }));
  assert.throws(() => essai({ courses: { c: {} } }));
});
test("contenu : recettes de départ complètes", () => {
  const { recettesDeDepart, rayons } = globalThis.Contenu;
  assert.equal(new Set(recettesDeDepart.map((r) => r.id)).size, recettesDeDepart.length);
  L.lireExport(JSON.stringify(L.creerExport({ recettes: Object.fromEntries(recettesDeDepart.map(({ id, ...r }) => [id, r])) }, "x")));
  const aAcheter = recettesDeDepart.flatMap((r) => r.ingredients).map(L.lireIngredient).filter((i) => i.quantite !== null);
  const sansRayon = aAcheter.filter((i) => L.rayon(i.nom, rayons) === "Autres").map((i) => i.nom);
  assert.deepEqual(sansRayon, []);
});
test("contenu : 20 recettes à l'Airfryer, 30 minutes au plus, peu de lactose", () => {
  const { recettesDeDepart, anciennesRecettes } = globalThis.Contenu;
  assert.equal(recettesDeDepart.length, 20);
  for (const r of recettesDeDepart) {
    assert.ok(r.duree <= 30 && r.personnes === 2 && !(r.id in anciennesRecettes), r.nom);
    assert.ok(r.etapes.some((e) => /Zones? 1.*°C, \d+ minutes/.test(e)), r.nom);
    assert.ok(!r.etapes.some((e) => /tiroir|secoue/i.test(e)), r.nom); // bacs en verre
    for (const [, t] of r.etapes.join(" ").matchAll(/Air Fry, (\d+) °C/g)) assert.ok(Number(t) <= 200, r.nom);
    // Aucune cuisson ne dépasse la durée annoncée
    for (const [, n] of r.etapes.join(" ").matchAll(/°C, (\d+) minutes/g)) assert.ok(Number(n) < r.duree, r.nom);
    for (const i of r.ingredients) assert.ok(!/mozzarella|feta|ricotta|\blait\b|beurre/i.test(i) && (!/crème|yaourt/i.test(i) || /soja|coco/.test(i)), i);
    if (r.ingredients.some((i) => /comté|parmesan|emmental/.test(i))) assert.ok(r.etapes.some((e) => e.startsWith("Encore moins de lactose")), r.nom);
  }
});
test("montants : lus en centimes, sans arrondi caché", () => {
  assert.equal(L.lireMontant("12,50"), 1250);
  assert.equal(L.lireMontant(" 1 234,5 € "), 123450);
  assert.equal(L.lireMontant("1\u202f200"), 120000);
  assert.equal(L.lireMontant("0.29"), 29);
  assert.equal(L.lireMontant("1,1"), 110);
  for (const faux of ["", "0", "-5", "abc", "1,234", "1.234,50", "12,", "9999999999"]) assert.equal(L.lireMontant(faux), null, faux);
  const lu = (c) => L.texteMontant(c).replace(/\s/g, " ");
  assert.equal(lu(123450), "1 234,50 €");
  assert.equal(lu(60000), "600 €");
  assert.equal(lu(29), "0,29 €");
});
test("mois de budget : suit le jour de paie, même le 31", () => {
  assert.deepEqual(L.periodeBudget("2026-12-28", 28), { debut: "2026-12-28", fin: "2027-01-28" });
  assert.deepEqual(L.periodeBudget("2026-12-27", 28), { debut: "2026-11-28", fin: "2026-12-28" });
  assert.deepEqual(L.periodeBudget("2027-02-27", 31), { debut: "2027-01-31", fin: "2027-02-28" });
  assert.deepEqual(L.periodeBudget("2027-02-28", 31), { debut: "2027-02-28", fin: "2027-03-31" });
  assert.deepEqual(L.periodeBudget("2026-12-28", 1, -1), { debut: "2026-11-01", fin: "2026-12-01" });
});
test("reste à dépenser : revenus, charges, épargne, versements et retraits", () => {
  const base = { lignes: [{ type: "revenu", montant: 200000 }, { type: "charge", montant: 90000 }], epargne: 10000, versements: [],
    depenses: [{ date: "2026-12-28", montant: 5000 }, { date: "2026-12-27", montant: 99900 }] };
  const periode = { debut: "2026-12-28", fin: "2027-01-28" };
  const reste = (v = []) => L.bilanBudget({ ...base, versements: v }, periode).reste;
  const v = (montant, date = "2026-12-29") => ({ date, montant });
  assert.equal(reste(), 95000);
  assert.equal(reste([v(6000)]), 95000); // déjà compté dans l'épargne prévue
  assert.equal(reste([v(15000)]), 90000); // 50 € de plus que prévu
  assert.equal(reste([v(-3000)]), 98000); // un retrait revient dans le budget
  assert.equal(reste([v(50000, "2026-12-01")]), 95000);
  assert.equal(L.bilanBudget(base, periode).depense, 5000);
  assert.equal(L.parJour(95000, 31), 3000);
  assert.equal(L.parJour(500, 31), 16);
  assert.equal(L.parJour(-500, 31), 0);
});
test("catégories : totaux du plus grand au plus petit", () => {
  assert.deepEqual(L.parCategorie([{ categorie: "a", montant: 100 }, { categorie: "b", montant: 300 }, { categorie: "a", montant: 50 }]),
    [{ categorie: "b", montant: 300 }, { categorie: "a", montant: 150 }]);
});
test("export : finances vérifiées", () => {
  const essai = (donnees) => L.lireExport(JSON.stringify(L.creerExport(donnees, "x")));
  const bon = {
    reglages: { budget: { jourPaie: 28, epargne: 10000 } }, budget: { a: { type: "revenu", nom: "Salaire", montant: 200000 } },
    depenses: { b: { date: "2026-12-28", montant: 1250, categorie: "courses" } },
    projets: { c: { nom: "Vacances", but: 80000 } }, versements: { d: { projet: "c", date: "2026-12-28", montant: -500 } } };
  assert.deepEqual(essai(bon), bon);
  assert.throws(() => essai({ reglages: { budget: { jourPaie: 32 } } }));
  assert.throws(() => essai({ budget: { a: { type: "autre", nom: "x", montant: 1 } } }));
  assert.throws(() => essai({ depenses: { b: { date: "2026-12-28", montant: 12.5, categorie: "courses" } } }));
  assert.throws(() => essai({ projets: { c: { nom: "x", but: 0 } } }));
  assert.throws(() => essai({ versements: { d: { projet: "c", date: "2026-12-28", montant: 0 } } }));
});
test("calendrier : événement lisible par un iPhone", () => {
  const f = (e) => L.fichierCalendrier({ titre: "Dentiste", date: "2026-12-29", ...e }, "x", new Date("2026-12-28T07:00:00.123Z"));
  const a = f({ heure_debut: "14:30", lieu: "12, rue des Lilas; étage 2", notes: "Carte\nvitale\\", rappel_minutes: 30 });
  assert.match(a, /^BEGIN:VCALENDAR\r\nVERSION:2.0\r\n/);
  assert.match(a, /DTSTAMP:20261228T070000Z\r\nDTSTART:20261229T143000\r\nDTEND:20261229T153000\r\nSUMMARY:Dentiste\r\n/);
  assert.ok(a.includes("LOCATION:12\\, rue des Lilas\\; étage 2\r\n"));
  assert.ok(a.includes("DESCRIPTION:Carte\\nvitale\\\\\r\n"));
  assert.ok(a.includes("TRIGGER:-PT30M\r\n"));
  assert.match(f({ heure_debut: "23:30" }), /DTEND:20261230T003000/);
  assert.match(f({}), /DTSTART;VALUE=DATE:20261229\r\nDTEND;VALUE=DATE:20261230/);
  const long = f({ titre: "é".repeat(150) });
  assert.ok(long.split("\r\n").every((l) => Buffer.byteLength(l) <= 75));
  assert.ok(long.replaceAll("\r\n ", "").includes(`SUMMARY:${"é".repeat(150)}`));
});
