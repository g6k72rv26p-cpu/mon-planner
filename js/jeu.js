// Règles du jeu, sans affichage ni stockage. Testées dans tests/jeu.test.js.
// Rien n'est enregistré : XP, niveaux, série, défis et quêtes se recalculent depuis les journées notées.
(() => {
  const C = ContenuJeu;
  const L = Logique;
  const ENDURANCE = L.AVEC_DISTANCE; // marche, course, vélo
  const lundiDe = (d) => L.ajouterJours(d, 1 - L.jourSemaine(d));
  const besoin = (niveau) => 60 + 40 * (niveau - 1); // XP pour passer au niveau suivant

  // Hasard toujours identique pour une même semaine.
  const melange = (texte) => {
    let h = 2166136261;
    for (const c of texte) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    return (h ^ (h >>> 13)) >>> 0;
  };
  const tirerDefis = (graine, lundi) => {
    const ordre = C.defis.map((d) => ({ d, n: melange(`${graine}|${lundi}|${d.id}`) })).sort((a, b) => a.n - b.n).map((x) => x.d);
    return ordre.filter((d, i) => ordre.findIndex((x) => x.famille === d.famille) === i).slice(0, 3);
  };

  const competenceHabitude = (h) => h.competence ?? C.competenceDepart[h.id] ?? "volonte";

  // Un Gué compte s'il a été prévu au moins la veille, une fois par semaine.
  const guesValides = (jours) => {
    const semaines = new Set();
    return new Set(Object.keys(jours).sort().filter((d) => {
      if (!jours[d].gue || !(jours[d].gue < d) || semaines.has(lundiDe(d))) return false;
      return semaines.add(lundiDe(d));
    }));
  };

  // donnees : { habitudes, jours, seances, repas } (listes de fiches avec id), jeu : { depart, graine }.
  const calculer = ({ habitudes, jours: listeJours, seances, repas, jeu }, aujourdhui) => {
    const depart = jeu.depart < aujourdhui ? jeu.depart : aujourdhui;
    const jours = Object.fromEntries(listeJours.map((j) => [j.id, j]));
    const parId = Object.fromEntries(habitudes.map((h) => [h.id, h]));
    const gues = guesValides(jours);
    const gains = {}; // jour -> [{ competence, xp }]
    const mesures = {}; // jour -> { habitudes: 2, … }
    const noter = (d, competence, xp) => (gains[d] ??= []).push({ competence, xp });
    const compter = (d, quoi, n = 1) => { const m = mesures[d] ??= {}; m[quoi] = (m[quoi] ?? 0) + n; };

    for (const [d, j] of Object.entries(jours)) {
      if (d > aujourdhui) continue;
      for (const [id, oui] of Object.entries(j.habitudes ?? {})) {
        if (oui !== true || !parId[id]) continue;
        noter(d, competenceHabitude(parId[id]), C.xp.habitude);
        compter(d, "habitudes");
      }
      if ((j.journal ?? "").trim().length >= C.pagesMin) { noter(d, "sagesse", C.xp.livre); compter(d, "livre"); }
      if (j.humeur) compter(d, "humeur");
      const duree = L.dureeSommeil(j.sommeil?.coucher, j.sommeil?.lever);
      if (duree !== null || j.sommeil?.ressenti) { noter(d, "repos", C.xp.nuit); compter(d, "nuits"); }
      if (duree >= 420) { noter(d, "repos", C.xp.longueNuit); compter(d, "nuits7"); }
      if (duree !== null && j.sommeil.coucher >= "18:00") compter(d, "minuit");
      if (j.mauvaisJour?.actionFaite) noter(d, "volonte", C.xp.petiteAction);
      if (gues.has(d)) noter(d, "repos", C.xp.gue);
    }
    for (const s of seances) {
      if (s.date > aujourdhui) continue;
      const endurance = ENDURANCE.includes(s.type);
      noter(s.date, endurance ? "endurance" : "force", Math.min(C.seance.max, Math.max(C.seance.min, s.duree)));
      compter(s.date, "seances");
      if (endurance) compter(s.date, "endurance", s.duree); else compter(s.date, "force");
    }
    for (const m of repas) if (m.cuisine && m.date <= aujourdhui) { noter(m.date, "festin", C.xp.cuisine); compter(m.date, "cuisines"); }

    // Une seule action suffit. Un « Mauvais jour » ou un Gué compte aussi.
    const reussies = new Set(Object.keys(gains));
    for (const [d, j] of Object.entries(jours)) if (j.mauvaisJour && d <= aujourdhui) reussies.add(d);
    for (const d of reussies) compter(d, "actifs");

    const avancer = ({ mesure, but }, debut, fin) => {
      let total = 0, jour = null;
      for (const d of Object.keys(mesures).sort()) {
        if (d < debut || d > fin) continue;
        total += mesures[d][mesure] ?? 0;
        if (total >= but) { jour = d; break; }
      }
      return { fait: Math.min(total, but), jour };
    };
    const bonus = (d, competence, xp) => (gains[d] ??= []).push({ competence, xp, bonus: true });

    // Défis, depuis la semaine du départ
    let semaines = 0;
    let defis = [];
    for (let lundi = lundiDe(depart); lundi <= aujourdhui; lundi = L.ajouterJours(lundi, 7)) {
      defis = tirerDefis(jeu.graine, lundi).map((d) => ({ ...d, ...avancer(d, lundi < depart ? depart : lundi, L.ajouterJours(lundi, 6)) }));
      for (const d of defis) if (d.jour) bonus(d.jour, d.competence, C.xp.defi);
      if (defis.every((d) => d.jour)) { semaines++; compter(defis.map((d) => d.jour).sort().at(-1), "semaines"); }
    }
    // Chapitres : le premier au départ, les suivants le 1er de chaque mois
    const chapitres = C.chapitres.map((c, i) => {
      const ouverture = i ? `${L.ajouterMois(depart.slice(0, 7), i)}-01` : depart;
      const ouvert = ouverture <= aujourdhui;
      const quetes = c.quetes.map((q) => ({ ...q, ...(ouvert ? avancer(q, ouverture, aujourdhui) : { fait: 0, jour: null }) }));
      for (const q of quetes) if (q.jour) bonus(q.jour, q.competence, C.xp.quete);
      return { ...c, ouverture, ouvert, quetes, fini: quetes.every((q) => q.jour) };
    });

    // Du premier jour noté à aujourd'hui : plafonds, niveaux, série
    const competences = Object.fromEntries(C.competences.map(({ id }) => [id, { niveau: 1, xp: 0 }]));
    const debut = [depart, ...Object.keys(gains), ...reussies].sort()[0];
    let serie = 0, record = 0, auberge = C.auberge.depart, xpJour = 0, dernier = null;
    const nuitsAuberge = new Set();
    const recentes = [];
    for (let d = debut; d <= aujourdhui; d = L.ajouterJours(d, 1)) {
      const parCompetence = {};
      xpJour = 0;
      for (const g of gains[d] ?? []) {
        const deja = parCompetence[g.competence] ?? 0;
        const xp = g.bonus ? g.xp : Math.max(0, Math.min(g.xp, C.plafondCompetence - deja, C.plafondJour - xpJour));
        if (!g.bonus) { parCompetence[g.competence] = deja + xp; xpJour += xp; }
        competences[g.competence].xp += xp;
      }
      const reussie = reussies.has(d);
      recentes.push(reussie);
      if (recentes.length > C.regularite.sur) recentes.shift();
      if (recentes.filter(Boolean).length >= C.regularite.jours) {
        for (const c of Object.values(competences)) while (c.niveau < C.niveauMax && c.xp >= besoin(c.niveau)) c.xp -= besoin(c.niveau++);
      }
      if (reussie) {
        dernier = d;
        serie++;
        if (serie % C.auberge.tousLes === 0) auberge = Math.min(C.auberge.max, auberge + 1);
      } else if (d < aujourdhui && serie > 0) { // la journée en cours n'est jamais comptée comme manquée
        if (auberge > 0) { auberge--; nuitsAuberge.add(d); } else serie = 0;
      }
      record = Math.max(record, serie);
    }
    for (const c of Object.values(competences)) c.besoin = besoin(c.niveau);

    const niveau = 1 + Object.values(competences).reduce((t, c) => t + c.niveau - 1, 0);
    const rang = C.rangs.findLastIndex((r) => r.niveau <= niveau);
    const equipement = C.equipement.filter((e) => e.semaines ? semaines >= e.semaines : competences[e.competence].niveau >= e.niveau).map((e) => e.id);
    const absence = dernier && !reussies.has(aujourdhui) ? L.joursEntre(dernier, aujourdhui) - 1 : 0;
    const nom = (id) => C.competences.find((c) => c.id === id).nom;
    // Ce qui mérite un message quand ça vient d'arriver
    const annonces = [
      ...C.rangs.slice(1, rang + 1).map((r) => `Nouveau rang : ${r.nom}.`),
      ...Object.entries(competences).flatMap(([id, c]) => Array.from({ length: c.niveau - 1 }, (_, i) => `${nom(id)} passe au niveau ${i + 2}.`)),
      ...C.equipement.filter((e) => equipement.includes(e.id)).map((e) => `Équipement gagné : ${e.nom}.`),
      ...chapitres.flatMap((c) => c.quetes).filter((q) => q.jour).map((q) => `Quête accomplie : ${q.nom}.`),
      ...defis.filter((d) => d.jour).map((d) => `Défi relevé : ${d.nom}.`),
    ];
    return { competences, niveau, rang, equipement, serie, record, auberge, nuitsAuberge, reussies, xpJour, defis, chapitres,
      reprise: absence >= C.absence, regulier: recentes.filter(Boolean).length >= C.regularite.jours, gues, annonces };
  };

  globalThis.Jeu = { calculer, tirerDefis, competenceHabitude, lundiDe };
})();
