// Garde l'application sur l'appareil pour l'ouvrir hors ligne.
// En ligne, la dernière version est toujours demandée d'abord : rien à changer ici quand on modifie un fichier.
// Un nouveau fichier de l'application doit être ajouté à cette liste (les tests le vérifient).
const CACHE = "mon-planner-2";
const ATTENTE = 3000; // connexion trop lente : au bout de 3 s, on ouvre la copie gardée
let lentJusqua = 0; // on n'attend qu'une fois : les fichiers suivants viennent alors tout de suite de la copie
const FICHIERS = [
  "./", "css/style.css", "fonts/cinzel.woff2", "fonts/alegreya.woff2", "manifest.webmanifest",
  "icones/icone-180.png", "icones/icone-192.png", "icones/icone-512.png",
  "js/contenu.js", "js/logique.js", "js/donnees.js", "js/interface.js", "js/carte-voyage.js",
  "js/ecran-sport.js", "js/ecran-repas.js", "js/ecran-finances.js", "js/ecran-aujourdhui.js", "js/ecran-habitudes.js",
  "js/contenu-jeu.js", "js/jeu.js", "bibliotheque/ical.js", "js/agenda.js", "js/avatar.js", "js/ecran-heros.js",
  "js/jarvis.js", "js/ecran-jarvis.js", "js/ecran-reglages.js", "js/app.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  // D'autres applications partagent cette adresse : on ne touche qu'aux copies de Mon planner.
  e.waitUntil(caches.keys()
    .then((noms) => Promise.all(noms.filter((n) => n.startsWith("mon-planner-") && n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  // Les échanges de Jarvis avec l'API ne passent jamais par ici.
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  const enLigne = fetch(request, { cache: "no-cache" }).then(async (r) => {
    if (r.ok) await (await caches.open(CACHE)).put(request, r.clone());
    return r;
  });
  e.waitUntil(enLigne.catch(() => {}));
  e.respondWith((async () => {
    if (Date.now() > lentJusqua) {
      const lent = new Promise((fini) => setTimeout(() => fini("lent"), ATTENTE));
      const reponse = await Promise.race([enLigne.catch(() => null), lent]);
      if (reponse === "lent") lentJusqua = Date.now() + 10000;
      else if (reponse) return reponse;
    }
    const gardee = await (await caches.open(CACHE)).match(request.mode === "navigate" ? "./" : request, { ignoreSearch: true });
    return gardee ?? enLigne;
  })());
});
