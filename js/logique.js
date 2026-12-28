// Règles de calcul, sans affichage ni stockage. Testées dans tests/logique.test.js.
// Les dates sont des textes « 2026-12-28 », toujours à l'heure locale.
(() => {
  const deux = (n) => String(n).padStart(2, "0");
  const versTexte = (d) => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
  // Midi évite tout décalage aux changements d'heure.
  const versDate = (texte) => {
    const [a, m, j] = texte.split("-").map(Number);
    return new Date(a, m - 1, j, 12);
  };
  const ajouterJours = (texte, n) => {
    const d = versDate(texte);
    d.setDate(d.getDate() + n);
    return versTexte(d);
  };
  const ajouterMois = (mois, n) => {
    const [a, m] = mois.split("-").map(Number);
    return versTexte(new Date(a, m - 1 + n, 1, 12)).slice(0, 7);
  };
  // 1 = lundi … 7 = dimanche
  const jourSemaine = (texte) => versDate(texte).getDay() || 7;
  // Les 7 jours affichés en haut : aujourd'hui au milieu, puis de 7 en 7 vers le passé.
  const semaineAutour = (date, aujourdhui) => {
    const ecart = Math.round((versDate(date) - versDate(aujourdhui)) / 86400000);
    const debut = ajouterJours(aujourdhui, Math.floor((ecart + 3) / 7) * 7 - 3);
    return Array.from({ length: 7 }, (_, i) => ajouterJours(debut, i));
  };
  const joursDuMois = (mois) => {
    const [a, m] = mois.split("-").map(Number);
    const total = new Date(a, m, 0, 12).getDate();
    return Array.from({ length: total }, (_, i) => `${mois}-${deux(i + 1)}`);
  };
  const dateValide = (t) =>
    typeof t === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t) && versTexte(versDate(t)) === t;
  const heureValide = (t) => typeof t === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);

  // Durée en minutes ; passe minuit si besoin. null si une heure manque.
  const dureeSommeil = (coucher, lever) => {
    if (!heureValide(coucher) || !heureValide(lever) || coucher === lever) return null;
    const minutes = (h) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3));
    return (minutes(lever) - minutes(coucher) + 1440) % 1440;
  };
  const texteDuree = (min) =>
    min === null ? "" : min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? " " + deux(min % 60) : ""}`;

  const trier = (habitudes) =>
    [...habitudes].sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0) || a.id.localeCompare(b.id));
  const habitudesDuJour = (habitudes, date) =>
    trier(habitudes).filter((h) => !h.masquee && h.jours.includes(jourSemaine(date)));

  const estCochee = (jour, id) => jour?.habitudes?.[id] === true;
  const nombreDeFois = (jours, id) => jours.filter((j) => estCochee(j, id)).length;
  // Une journée est réussie dès qu'une habitude est cochée, ou en « Mauvais jour ».
  const journeeReussie = (jour) =>
    Boolean(jour?.mauvaisJour) || Object.values(jour?.habitudes ?? {}).includes(true);

  // Garde une habitude déjà cochée si possible, sinon la première de la liste.
  const preparerMauvaisJour = (habitudes, jour, date, actions) => {
    const prevues = habitudesDuJour(habitudes, date);
    const gardee = prevues.find((h) => estCochee(jour, h.id)) ?? prevues[0];
    const numero = Math.round(versDate(date).getTime() / 86400000);
    return { habitude: gardee?.id ?? null, action: actions[numero % actions.length], actionFaite: false };
  };

  // --- Export / import ---
  const COLLECTIONS = ["reglages", "habitudes", "jours", "elements", "seances", "recettes", "repas", "courses"];
  const FORMAT = "mon-planner";
  const estObjet = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  const idValide = (id) => /^[A-Za-z0-9_-]{1,64}$/.test(id) && id !== "__proto__";

  const habitudeValide = (h) =>
    typeof h.nom === "string" && h.nom.trim() !== "" && Array.isArray(h.jours) &&
    h.jours.every((j) => Number.isInteger(j) && j >= 1 && j <= 7);
  const absentOu = (v, test) => v === undefined || test(v);
  const niveau = (max) => (v) => Number.isInteger(v) && v >= 1 && v <= max;
  const jourValide = (j) =>
    absentOu(j.habitudes, estObjet) &&
    absentOu(j.journal, (v) => typeof v === "string") &&
    absentOu(j.humeur, niveau(5)) &&
    absentOu(j.sommeil, (s) => estObjet(s) && absentOu(s.coucher, heureValide) &&
      absentOu(s.lever, heureValide) && absentOu(s.ressenti, niveau(3))) &&
    absentOu(j.mauvaisJour, (m) => estObjet(m) && typeof m.action === "string");

  const creerExport = (donnees, quand) => ({ format: FORMAT, version: 1, exporteLe: quand, donnees });

  // Renvoie les données si TOUT est correct, sinon lève une erreur lisible.
  const lireExport = (texte) => {
    let f;
    try { f = JSON.parse(texte); } catch { throw new Error("Ce fichier n'est pas un export lisible."); }
    if (!estObjet(f) || f.format !== FORMAT || !estObjet(f.donnees)) {
      throw new Error("Ce fichier ne vient pas de cette application.");
    }
    if (f.version !== 1) throw new Error("Cet export vient d'une autre version de l'application.");
    for (const [collection, fiches] of Object.entries(f.donnees)) {
      if (!COLLECTIONS.includes(collection) || !estObjet(fiches)) {
        throw new Error(`Partie inconnue dans le fichier : ${collection}.`);
      }
      for (const [id, fiche] of Object.entries(fiches)) {
        const correct = idValide(id) && estObjet(fiche) &&
          (collection !== "habitudes" || habitudeValide(fiche)) &&
          (collection !== "jours" || (dateValide(id) && jourValide(fiche)));
        if (!correct) throw new Error(`Une fiche est abîmée dans le fichier (${collection}, ${id}).`);
      }
    }
    return f.donnees;
  };

  globalThis.Logique = {
    versTexte, versDate, ajouterJours, ajouterMois, jourSemaine, semaineAutour, joursDuMois, dateValide,
    dureeSommeil, texteDuree, trier, habitudesDuJour, estCochee, nombreDeFois, journeeReussie,
    preparerMauvaisJour, COLLECTIONS, creerExport, lireExport,
  };
})();
