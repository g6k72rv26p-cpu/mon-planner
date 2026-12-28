// Lecture du calendrier et relais. Lancer avec : node --test tests/
process.env.TZ = "Europe/Paris";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const stock = new Map();
globalThis.localStorage = { getItem: (k) => stock.get(k) ?? null, setItem: (k, v) => stock.set(k, v), removeItem: (k) => stock.delete(k) };
globalThis.ICAL = require("../bibliotheque/ical.js");
require("../js/logique.js"); require("../js/agenda.js");
const A = globalThis.Agenda;
const NY = ["BEGIN:VTIMEZONE", "TZID:America/New_York", "BEGIN:DAYLIGHT", "TZOFFSETFROM:-0500", "TZOFFSETTO:-0400", "DTSTART:20070311T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU", "TZNAME:EDT", "END:DAYLIGHT",
  "BEGIN:STANDARD", "TZOFFSETFROM:-0400", "TZOFFSETTO:-0500", "DTSTART:20071104T020000", "RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU", "TZNAME:EST", "END:STANDARD", "END:VTIMEZONE"];
const ev = (...l) => ["BEGIN:VEVENT", ...l, "END:VEVENT"];
const cal = (...l) => ["BEGIN:VCALENDAR", "VERSION:2.0", "X-WR-CALNAME:Perso", ...NY, ...l, "END:VCALENDAR"].join("\r\n");
const relire = async (texte) => {
  A.oublier();
  A.relier("https://agenda.moi.workers.dev/", "c".repeat(24));
  globalThis.fetch = async () => Response.json({ calendriers: [texte], manquants: 0 });
  await A.actualiser(true);
  assert.equal(A.erreur(), "");
};
const resume = (d, f = d) => A.entre(d, f).map((e) => `${e.du}${e.au !== e.du ? ">" + e.au : ""} ${e.journee ? "journée" : e.debut.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} ${e.titre}`);

test("heure, fuseau, journée entière, texte échappé", async () => {
  await relire(cal(
    ...ev("UID:1", "DTSTART:20261228T133000Z", "DTEND:20261228T143000Z", "SUMMARY:Dentiste\\, étage 2", "LOCATION:Rue des Li", " las"),
    ...ev("UID:2", "DTSTART;TZID=America/New_York:20261228T090000", "DTEND;TZID=America/New_York:20261228T100000", "SUMMARY:Appel"),
    ...ev("UID:3", "DTSTART;VALUE=DATE:20261228", "DTEND;VALUE=DATE:20261231", "SUMMARY:Congés"),
    ...ev("UID:4", "DTSTART;VALUE=DATE:20261227", "SUMMARY:Hier"),
    ...ev("UID:5", "DTSTART:20261227T220000Z", "DTEND:20261227T230000Z", "SUMMARY:Finit à minuit"),
    ...ev("UID:6", "DTSTART:20261228T080000Z", "SUMMARY:Annulé", "STATUS:CANCELLED")));
  assert.deepEqual(resume("2026-12-28"), ["2026-12-28>2026-12-30 journée Congés", "2026-12-28 14:30 Dentiste, étage 2", "2026-12-28 15:00 Appel"]);
  assert.equal(A.entre("2026-12-28", "2026-12-28")[1].lieu, "Rue des Lilas");
  assert.equal(A.entre("2026-12-28", "2026-12-28")[1].calendrier, "Perso");
  assert.deepEqual(resume("2026-12-30"), ["2026-12-28>2026-12-30 journée Congés"]);
});
test("répétitions : semaine, exception, déplacement, annulation, dernier vendredi", async () => {
  await relire(cal(
    ...ev("UID:s", "DTSTART;TZID=America/New_York:20260105T120000", "DURATION:PT1H", "RRULE:FREQ=WEEKLY;BYDAY=MO", "EXDATE;TZID=America/New_York:20260309T120000", "SUMMARY:Yoga"),
    ...ev("UID:s", "RECURRENCE-ID;TZID=America/New_York:20260302T120000", "DTSTART;TZID=America/New_York:20260303T120000", "DURATION:PT1H", "SUMMARY:Yoga déplacé"),
    ...ev("UID:s", "RECURRENCE-ID;TZID=America/New_York:20260323T120000", "DTSTART;TZID=America/New_York:20260323T120000", "DURATION:PT1H", "STATUS:CANCELLED", "SUMMARY:Yoga"),
    ...ev("UID:m", "DTSTART;VALUE=DATE:20260130", "RRULE:FREQ=MONTHLY;BYDAY=-1FR", "SUMMARY:Loyer")));
  // Le 16 mars, New York est déjà à l'heure d'été, pas Paris.
  assert.deepEqual(resume("2026-03-01", "2026-03-31"), ["2026-03-03 18:00 Yoga déplacé", "2026-03-16 17:00 Yoga", "2026-03-27 journée Loyer", "2026-03-30 18:00 Yoga"]);
});
test("panne : l'ancienne copie reste, le message est clair", async () => {
  await relire(cal(...ev("UID:1", "DTSTART:20261228T133000Z", "SUMMARY:Dentiste")));
  globalThis.fetch = async () => new Response("{}", { status: 401 });
  await A.actualiser(true);
  assert.match(A.erreur(), /code d'accès/);
  globalThis.fetch = async () => Response.json({ calendriers: ["abîmé"] });
  await A.actualiser(true);
  assert.notEqual(A.erreur(), "");
  assert.equal(A.entre("2026-12-28", "2026-12-28").length, 1);
});
test("adresse et code du relais", () => {
  for (const a of ["https://agenda.moi.workers.dev/", " https://Agenda.moi.workers.dev"]) assert.ok(A.adresseValide(a));
  for (const a of ["http://a.workers.dev", "https://workers.dev.pirate.com", "https://a.workers.dev/x", "https://pirate.com#.workers.dev"]) assert.ok(!A.adresseValide(a), a);
  assert.ok(!A.codeValide("court"));
});
test("relais : code exigé, iCloud seulement, vieux rendez-vous retirés", async () => {
  const { default: relais } = await import("../relais/calendrier.mjs");
  const CODE = "c".repeat(24);
  const vus = [];
  const texte = cal(...ev("UID:v", "DTSTART:20200101T100000Z", "SUMMARY:Vieux"), ...ev("UID:r", "DTSTART:20200101T100000Z", "RRULE:FREQ=DAILY", "SUMMARY:Série"));
  globalThis.fetch = async (a) => { vus.push(a); return a.includes("-calendars.") ? new Response(texte) : new Response("", { status: 404 }); };
  const appel = (env, code = CODE, method = "GET") => relais.fetch(new Request("https://x.workers.dev/", { method, headers: { authorization: `Bearer ${code}` } }), { CODE, CALENDRIERS: "webcal://p01-caldav.icloud.com/published/2/abc", ...env });
  assert.equal((await appel({}, "faux")).status, 401);
  assert.equal((await appel({ CODE: "" }, "")).status, 500);
  assert.equal((await appel({ CALENDRIERS: "https://pirate.com/icloud.com" })).status, 502);
  assert.equal(vus.length, 0);
  assert.equal((await appel({}, "", "OPTIONS")).status, 204);
  const r = await appel({ CALENDRIERS: "webcal://p01-caldav.icloud.com/published/2/abc\nhttps://pirate.com/x" });
  assert.equal(r.headers.get("access-control-allow-origin"), "https://g6k72rv26p-cpu.github.io");
  const { calendriers, manquants } = await r.json();
  assert.equal(manquants, 1);
  assert.ok(calendriers[0].includes("Série") && !calendriers[0].includes("Vieux") && calendriers[0].includes("VTIMEZONE"));
  assert.deepEqual(vus, ["https://p01-caldav.icloud.com/published/2/abc", "https://p01-calendars.icloud.com/published/2/abc"]);
});
