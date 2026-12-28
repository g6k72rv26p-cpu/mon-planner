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

  // --- Sport ---
  const TYPES_SPORT = ["marche", "course", "velo", "etirements", "yoga", "mobilite"];
  const AVEC_DISTANCE = ["marche", "course", "velo"];
  const minutesTotales = (seances) => seances.reduce((total, s) => total + s.duree, 0);
  // etape : dernière étape atteinte ; part : avancée vers la suivante, de 0 à 1.
  const positionVoyage = (minutes, etapes) => {
    const m = Math.max(0, minutes);
    const etape = etapes.findLastIndex((e) => e.minutes <= m);
    const suivante = etapes[etape + 1];
    if (!suivante) return { etape, part: 0, reste: 0, fini: true };
    const debut = etapes[etape].minutes;
    return { etape, part: (m - debut) / (suivante.minutes - debut), reste: suivante.minutes - m, fini: false };
  };
  const minutesParSemaine = (seances, aujourdhui, nombre) => {
    const lundi = ajouterJours(aujourdhui, 1 - jourSemaine(aujourdhui));
    return Array.from({ length: nombre }, (_, i) => {
      const debut = ajouterJours(lundi, (i - nombre + 1) * 7);
      const fin = ajouterJours(debut, 7);
      return { lundi: debut, minutes: minutesTotales(seances.filter((s) => s.date >= debut && s.date < fin)) };
    });
  };
  // null : champ vide ; undefined : texte incorrect.
  const lireDistance = (texte) => {
    const t = texte.trim().replace(",", ".");
    if (t === "") return null;
    const n = Number(t);
    return /^\d+(\.\d+)?$/.test(t) && n > 0 && n <= 1000 ? n : undefined;
  };
  const dureeValide = (d) => Number.isInteger(d) && d >= 1 && d <= 1440;

  // --- Repas ---
  // Résume une recette en un nombre, pour savoir si elle a été modifiée.
  const empreinte = (r) => {
    let h = 2166136261;
    for (const c of JSON.stringify([r.nom, r.duree, r.personnes, r.ingredients, r.etapes])) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  };
  const MOMENTS = ["midi", "soir"];
  // Chaque unité reconnue, ramenée à une unité de base.
  const UNITES = [
    [/^kg$/i, "g", 1000], [/^g(rammes?)?$/i, "g", 1], [/^ml$/i, "ml", 1], [/^cl$/i, "ml", 10], [/^l(itres?)?$/i, "ml", 1000],
    [/soupe$/i, "c. à soupe", 1], [/café$/i, "c. à café", 1],
  ];
  const LIGNE = /^(\d+\/\d+|\d+(?:[.,]\d+)?)\s*(?:(kg|grammes?|g|ml|cl|litres?|l|(?:c\.|cs|cuill[eè]res?)\s*à\s*(?:soupe|café))(?=\s|$))?\s*(.+)$/i;
  // « 200 g de riz » donne { quantite: 200, unite: "g", nom: "riz" }. Sans quantité : null.
  const lireIngredient = (ligne) => {
    const texte = ligne.trim().replace(/’/g, "'").replace(/^½/, "1/2");
    const m = LIGNE.exec(texte);
    const sansQuantite = { quantite: null, unite: "", nom: texte };
    if (!m) return sansQuantite;
    const [haut, bas = 1] = m[1].replace(",", ".").split("/").map(Number);
    const nombre = haut / bas;
    if (!Number.isFinite(nombre) || nombre <= 0) return sansQuantite;
    if (!m[2]) return { quantite: nombre, unite: "", nom: m[3] };
    const [, unite, facteur] = UNITES.find(([forme]) => forme.test(m[2]));
    return { quantite: nombre * facteur, unite, nom: m[3].replace(/^(de |d')/i, "") };
  };
  // Sans accents, majuscules ni pluriels : « Oignons » et « oignon » sont le même article.
  const simplifier = (texte) => texte.toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/).filter(Boolean).map((mot) => mot.length > 3 ? mot.replace(/[sx]$/, "") : mot).join("-");
  const cleIngredient = ({ nom, unite }) => [simplifier(nom), simplifier(unite)].filter(Boolean).join("-") || "article";
  const nombreLisible = (v, decimales) => v.toLocaleString("fr-FR", { maximumFractionDigits: decimales });
  // achat : on n'achète pas une moitié d'oignon.
  const texteQuantite = (quantite, unite, achat = false) => {
    if (quantite === null) return "";
    if (unite === "g" || unite === "ml") {
      return quantite >= 1000 ? `${nombreLisible(quantite / 1000, 2)} ${unite === "g" ? "kg" : "l"}` : `${nombreLisible(Math.max(1, quantite), 0)} ${unite}`;
    }
    const v = achat && !unite ? Math.ceil(quantite - 1e-9) : quantite;
    return [nombreLisible(v, 1), unite].filter(Boolean).join(" ");
  };
  // Additionne les ingrédients des repas. Ce qui est déjà pris est noté sur chaque repas,
  // donc un plat ajouté plus tard ne redemande que ce qui lui manque.
  const listeCourses = (repas, recettes) => {
    const aPrendre = new Map(), pris = new Map();
    for (const m of repas) {
      const r = recettes.find((x) => x.id === m.recette);
      for (const i of (r?.ingredients ?? []).map(lireIngredient)) {
        if (i.quantite === null) continue;
        const cle = cleIngredient(i);
        const liste = m.achetes?.[cle] ? pris : aPrendre;
        const ligne = liste.get(cle) ?? { cle, nom: i.nom, quantite: 0, unite: i.unite, repas: [] };
        ligne.quantite += i.quantite * m.personnes / r.personnes;
        if (!ligne.repas.includes(m.id)) ligne.repas.push(m.id);
        liste.set(cle, ligne);
      }
    }
    return { aPrendre: [...aPrendre.values()], pris: [...pris.values()] };
  };
  // rayons : [["Fruits et légumes", ["oignon", …]], …]. Le mot-clé le plus long l'emporte.
  const rayon = (nom, rayons) => {
    const cherche = `-${simplifier(nom)}-`;
    let meilleur = ["Autres", 0];
    for (const [titre, mots] of rayons) {
      for (const mot of mots.map(simplifier)) if (cherche.includes(`-${mot}-`) && mot.length > meilleur[1]) meilleur = [titre, mot.length];
    }
    return meilleur[0];
  };

  // --- Finances : toujours en centimes entiers ---
  const MONTANT_MAX = 100000000;
  // « 1 234,50 € » donne 123450. null si ce n'est pas un montant.
  const lireMontant = (texte) => {
    const m = /^(\d+)(?:[.,](\d{1,2}))?€?$/.exec(texte.replace(/\s/g, ""));
    const centimes = m ? Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0")) : 0;
    return centimes >= 1 && centimes <= MONTANT_MAX ? centimes : null;
  };
  const texteMontant = (centimes) => (centimes / 100).toLocaleString("fr-FR", {
    style: "currency", currency: "EUR", minimumFractionDigits: centimes % 100 ? 2 : 0, maximumFractionDigits: 2,
  });
  const joursEntre = (a, b) => Math.round((versDate(b) - versDate(a)) / 86400000);
  // Mois de budget contenant la date, décalé de n mois. fin est le premier jour du suivant.
  const periodeBudget = (date, jourPaie, n = 0) => {
    const debutDe = (mois) => { const jours = joursDuMois(mois); return jours[Math.min(jourPaie, jours.length) - 1]; };
    const mois = date.slice(0, 7);
    const premier = ajouterMois(mois, n - (date < debutDe(mois) ? 1 : 0));
    return { debut: debutDe(premier), fin: debutDe(ajouterMois(premier, 1)) };
  };
  const totalMontants = (liste) => liste.reduce((t, x) => t + x.montant, 0);
  // Les versements ne comptent qu'au-delà de l'épargne prévue ; un retrait revient dans le budget.
  const bilanBudget = ({ lignes, epargne, depenses, versements }, { debut, fin }) => {
    const dedans = (x) => x.date >= debut && x.date < fin;
    const revenus = totalMontants(lignes.filter((l) => l.type === "revenu"));
    const charges = totalMontants(lignes.filter((l) => l.type === "charge"));
    const depense = totalMontants(depenses.filter(dedans));
    const verse = totalMontants(versements.filter((v) => dedans(v) && v.montant > 0));
    const retire = -totalMontants(versements.filter((v) => dedans(v) && v.montant < 0));
    return { revenus, charges, depense, reste: revenus - charges - Math.max(epargne, verse) + retire - depense };
  };
  // Arrondi vers le bas, à l'euro dès qu'on dépasse 1 €.
  const parJour = (reste, jours) => {
    const c = Math.max(0, Math.floor(reste / jours));
    return c >= 100 ? c - c % 100 : c;
  };
  const parCategorie = (depenses) => {
    const totaux = new Map();
    for (const d of depenses) totaux.set(d.categorie, (totaux.get(d.categorie) ?? 0) + d.montant);
    return [...totaux].map(([categorie, montant]) => ({ categorie, montant })).sort((a, b) => b.montant - a.montant || a.categorie.localeCompare(b.categorie));
  };

  // --- Calendrier : un événement au format iCalendar, à l'heure locale du téléphone ---
  const fichierCalendrier = (e, id, maintenant) => {
    const propre = (t) => t.trim().replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n").replace(/[\x00-\x1f]/g, " ");
    const jour = (d) => d.replaceAll("-", "");
    const instant = (d, h) => `${jour(d)}T${h.replace(":", "")}00`;
    let quand;
    if (e.heure_debut) {
      const h = Number(e.heure_debut.slice(0, 2)) + 1;
      const fin = e.heure_fin ? instant(e.date, e.heure_fin)
        : instant(h > 23 ? ajouterJours(e.date, 1) : e.date, `${deux(h % 24)}:${e.heure_debut.slice(3)}`);
      quand = [`DTSTART:${instant(e.date, e.heure_debut)}`, `DTEND:${fin}`];
    } else quand = [`DTSTART;VALUE=DATE:${jour(e.date)}`, `DTEND;VALUE=DATE:${jour(ajouterJours(e.date, 1))}`];
    const titre = propre(e.titre);
    const lignes = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Mon planner//FR", "BEGIN:VEVENT", `UID:${id}@mon-planner`,
      `DTSTAMP:${maintenant.toISOString().replace(/[-:]|\.\d+/g, "")}`, ...quand, `SUMMARY:${titre}`,
      e.lieu?.trim() && `LOCATION:${propre(e.lieu)}`, e.notes?.trim() && `DESCRIPTION:${propre(e.notes)}`,
      ...(e.rappel_minutes === undefined ? [] : ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${titre}`, `TRIGGER:-PT${e.rappel_minutes}M`, "END:VALARM"]),
      "END:VEVENT", "END:VCALENDAR"].filter(Boolean);
    // Une ligne ne dépasse pas 75 octets : la suite commence par une espace.
    const octets = (t) => new TextEncoder().encode(t).length;
    const plier = (ligne) => {
      const morceaux = [""];
      for (const c of ligne) {
        if (octets(morceaux.at(-1) + c) > 74) morceaux.push("");
        morceaux[morceaux.length - 1] += c;
      }
      return morceaux.join("\r\n ");
    };
    return lignes.map(plier).join("\r\n") + "\r\n";
  };

  // --- Export / import ---
  const COLLECTIONS = ["reglages", "habitudes", "jours", "elements", "programme", "seances", "recettes", "repas", "courses",
    "budget", "depenses", "projets", "versements"];
  const FORMAT = "mon-planner";
  const estObjet = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  const idValide = (id) => /^[A-Za-z0-9_-]{1,64}$/.test(id) && id !== "__proto__";

  const habitudeValide = (h) =>
    typeof h.nom === "string" && h.nom.trim() !== "" && Array.isArray(h.jours) &&
    h.jours.every((j) => Number.isInteger(j) && j >= 1 && j <= 7);
  const sportValide = (s) => typeof s.nom === "string" && s.nom.trim() !== "" && TYPES_SPORT.includes(s.type) && dureeValide(s.duree);
  const COMPETENCES = ["endurance", "force", "festin", "repos", "volonte", "sagesse"];
  const programmeValide = (p) => sportValide(p) && habitudeValide(p);
  const texteRempli = (t) => typeof t === "string" && t.trim() !== "";
  const personnesValides = (n) => Number.isInteger(n) && n >= 1 && n <= 20;
  const recetteValide = (r) => texteRempli(r.nom) && dureeValide(r.duree) && personnesValides(r.personnes) &&
    [r.ingredients, r.etapes].every((l) => Array.isArray(l) && l.every(texteRempli));
  const repasValide = (m, id) => dateValide(m.date) && MOMENTS.includes(m.moment) && id === `${m.date}-${m.moment}` &&
    texteRempli(m.nom) && personnesValides(m.personnes) && absentOu(m.recette, texteRempli) && absentOu(m.achetes, estObjet) && absentOu(m.cuisine, (c) => c === true);
  const montantValide = (m) => Number.isInteger(m) && m >= 1 && m <= MONTANT_MAX;
  const FINANCES = {
    budget: (l) => ["revenu", "charge"].includes(l.type) && texteRempli(l.nom) && montantValide(l.montant),
    depenses: (d) => dateValide(d.date) && montantValide(d.montant) && texteRempli(d.categorie) && absentOu(d.nom, texteRempli),
    projets: (p) => texteRempli(p.nom) && montantValide(p.but),
    versements: (v) => texteRempli(v.projet) && dateValide(v.date) && montantValide(Math.abs(v.montant)),
  };
  const reglageBudgetValide = (r) => absentOu(r.jourPaie, (j) => Number.isInteger(j) && j >= 1 && j <= 31) && absentOu(r.epargne, montantValide);
  const absentOu = (v, test) => v === undefined || test(v);
  const niveau = (max) => (v) => Number.isInteger(v) && v >= 1 && v <= max;
  const seanceValide = (s) => sportValide(s) && dateValide(s.date) &&
    absentOu(s.distance, (d) => typeof d === "number" && d > 0 && d <= 1000);
  const jourValide = (j) =>
    absentOu(j.habitudes, estObjet) &&
    absentOu(j.journal, (v) => typeof v === "string") &&
    absentOu(j.humeur, niveau(5)) && absentOu(j.gue, dateValide) &&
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
          (collection !== "habitudes" || (habitudeValide(fiche) && absentOu(fiche.competence, (c) => COMPETENCES.includes(c)))) &&
          (collection !== "reglages" || id !== "jeu" || (dateValide(fiche.depart) && Number.isInteger(fiche.graine))) &&
          (collection !== "programme" || programmeValide(fiche)) &&
          (collection !== "recettes" || recetteValide(fiche)) &&
          (collection !== "repas" || repasValide(fiche, id)) &&
          (collection !== "courses" || texteRempli(fiche.nom)) &&
          (FINANCES[collection]?.(fiche) ?? true) &&
          (collection !== "reglages" || id !== "budget" || reglageBudgetValide(fiche)) &&
          (collection !== "seances" || seanceValide(fiche)) &&
          (collection !== "reglages" || id !== "voyage" || absentOu(fiche.depart, (d) => Number.isInteger(d) && d >= 0)) &&
          (collection !== "jours" || (dateValide(id) && jourValide(fiche)));
        if (!correct) throw new Error(`Une fiche est abîmée dans le fichier (${collection}, ${id}).`);
      }
    }
    return f.donnees;
  };

  globalThis.Logique = {
    versTexte, versDate, ajouterJours, ajouterMois, jourSemaine, semaineAutour, joursDuMois, dateValide,
    dureeSommeil, texteDuree, trier, habitudesDuJour, estCochee, nombreDeFois, journeeReussie,
    preparerMauvaisJour, TYPES_SPORT, AVEC_DISTANCE, minutesTotales, positionVoyage,
    minutesParSemaine, lireDistance, dureeValide, MOMENTS, lireIngredient,
    cleIngredient, texteQuantite, listeCourses, rayon, personnesValides,
    lireMontant, texteMontant, joursEntre, periodeBudget, bilanBudget, parJour, parCategorie, fichierCalendrier,
    heureValide, recetteValide, empreinte, COLLECTIONS, creerExport, lireExport,
  };
})();
