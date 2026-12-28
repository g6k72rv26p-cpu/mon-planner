// Rendez-vous du calendrier iCloud, en lecture seule, reçus par le relais (dossier relais).
// Ils restent hors de l'export et ne sont jamais transmis à Jarvis.
(() => {
  const CLES = { adresse: "agenda/adresse", code: "agenda/code", copie: "agenda/copie" };
  const RELAIS = /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.workers\.dev$/;
  const ERREURS = {
    401: "Le relais refuse ce code d'accès. Vérifie-le dans Réglages.",
    404: "Le relais ne répond pas à cette adresse. Vérifie-la dans Réglages.",
    500: "Le relais n'est pas fini de régler : il manque CODE ou CALENDRIERS.",
    502: "iCloud n'a pas donné tes calendriers. Vérifie que le lien public est toujours actif.",
  };
  let copie = null; // { quand, calendriers: [texte] }
  let evenements = null; // fiches lues dans la copie
  let erreur = "";
  let enCours = null;
  let dernierEssai = 0;
  let prevenir = () => {};

  const lireCopie = () => {
    if (!copie) try { copie = JSON.parse(localStorage.getItem(CLES.copie)); } catch { /* copie abîmée : on attend la suivante */ }
    return copie;
  };
  const relie = () => Boolean(localStorage.getItem(CLES.adresse) && localStorage.getItem(CLES.code));
  const nettoyer = (adresse) => adresse.trim().toLowerCase().replace(/\/+$/, "");
  const adresseValide = (adresse) => RELAIS.test(nettoyer(adresse));
  const codeValide = (code) => /^[\w-]{20,100}$/.test(code.trim());
  const relier = (adresse, code) => {
    localStorage.setItem(CLES.adresse, nettoyer(adresse));
    localStorage.setItem(CLES.code, code.trim());
  };
  const oublier = () => {
    Object.values(CLES).forEach((c) => localStorage.removeItem(c));
    copie = evenements = null;
    erreur = "";
    dernierEssai = 0;
  };

  const demander = async () => {
    const adresse = localStorage.getItem(CLES.adresse);
    let r, recu;
    try {
      r = await fetch(adresse, { headers: { authorization: `Bearer ${localStorage.getItem(CLES.code)}` }, cache: "no-store", signal: AbortSignal.timeout(20000) });
      recu = await r.json().catch(() => null);
    } catch { throw new Error("Pas de réponse du relais. Vérifie ta connexion."); }
    if (!r.ok || !Array.isArray(recu?.calendriers)) throw new Error(ERREURS[r.status] ?? "Le relais a répondu autre chose que tes calendriers.");
    const nouvelle = { quand: Date.now(), calendriers: recu.calendriers };
    let lus;
    try { lus = lire(nouvelle.calendriers); } catch { throw new Error("Un calendrier reçu est illisible."); }
    if (localStorage.getItem(CLES.adresse) !== adresse) return; // délié entre-temps
    copie = nouvelle;
    evenements = lus;
    erreur = recu.manquants ? `${recu.manquants} calendrier${recu.manquants > 1 ? "s n'ont" : " n'a"} pas répondu.` : "";
    try { localStorage.setItem(CLES.copie, JSON.stringify(copie)); } catch { localStorage.removeItem(CLES.copie); /* trop gros : gardé tant que l'appli est ouverte */ }
  };
  // Sans « forcer », au plus une demande par minute.
  const actualiser = (forcer = false) => {
    if (!relie() || (!forcer && Date.now() - dernierEssai < 60000)) return Promise.resolve();
    dernierEssai = Date.now();
    return enCours ??= demander().catch((e) => { erreur = e.message; }).finally(() => { enCours = null; prevenir(); });
  };

  // --- Lecture du format iCalendar ---
  const lire = (calendriers) => calendriers.flatMap((texte) => {
    const racine = new ICAL.Component(ICAL.parse(texte));
    racine.getAllSubcomponents("vtimezone").forEach((z) => ICAL.TimezoneService.register(z));
    const calendrier = String(racine.getFirstPropertyValue("x-wr-calname") ?? "");
    const fiches = racine.getAllSubcomponents("vevent").map((c) => new ICAL.Event(c));
    // Une occurrence déplacée ou annulée remplace celle de la série.
    const remplacees = new Map();
    for (const f of fiches) if (f.recurrenceId) remplacees.set(f.uid, (remplacees.get(f.uid) ?? new Set()).add(f.recurrenceId.toJSDate().getTime()));
    return fiches.filter((f) => f.component.getFirstPropertyValue("status") !== "CANCELLED" && f.startDate)
      .map((f) => ({ f, calendrier, sauf: f.recurrenceId ? new Set() : remplacees.get(f.uid) ?? new Set() }));
  });

  const jourDe = (t) => t.isDate ? `${t.year}-${String(t.month).padStart(2, "0")}-${String(t.day).padStart(2, "0")}` : Logique.versTexte(t.toJSDate());
  const occurrence = ({ f, calendrier }, debut) => {
    const fin = debut.clone();
    fin.addDuration(f.duration);
    const journee = debut.isDate;
    const du = jourDe(debut);
    // La fin d'une journée entière est le lendemain ; un rendez-vous qui finit à minuit s'arrête la veille.
    const au = journee ? Logique.ajouterJours(jourDe(fin), -1) : Logique.versTexte(new Date(Math.max(debut.toJSDate(), fin.toJSDate() - 1)));
    return { titre: f.summary?.trim() || "Sans titre", lieu: f.location?.trim() || "", notes: f.description?.trim() || "", calendrier, journee,
      du, au: au < du ? du : au, debut: debut.toJSDate(), fin: fin.toJSDate() };
  };
  // Rendez-vous qui touchent la période (deux dates comprises).
  const entre = (premier, dernier) => {
    if (!evenements) try { evenements = lire(lireCopie()?.calendriers ?? []); } catch { evenements = []; }
    const trouves = [];
    const garder = (o) => { if (o.au >= premier && o.du <= dernier) trouves.push(o); };
    for (const e of evenements) {
      if (e.f.recurrenceId || !e.f.isRecurring()) { garder(occurrence(e, e.f.startDate)); continue; }
      const suite = e.f.iterator();
      for (let t = suite.next(), n = 0; t && n < 20000; t = suite.next(), n++) {
        if (jourDe(t) > dernier) break;
        if (!e.sauf.has(t.toJSDate().getTime())) garder(occurrence(e, t));
      }
    }
    return trouves.sort((a, b) => a.du.localeCompare(b.du) || b.journee - a.journee || a.debut - b.debut || a.titre.localeCompare(b.titre, "fr"));
  };

  // À l'ouverture, au retour dans l'appli, au retour du réseau, et toutes les 5 minutes.
  const demarrer = (quandChange) => {
    prevenir = quandChange;
    actualiser();
    setInterval(() => { if (!document.hidden) actualiser(); }, 300000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) actualiser(); });
    addEventListener("online", () => actualiser(true));
  };

  globalThis.Agenda = { relie, relier, oublier, adresseValide, codeValide, actualiser, entre, demarrer, quand: () => lireCopie()?.quand ?? null, erreur: () => erreur };
})();
