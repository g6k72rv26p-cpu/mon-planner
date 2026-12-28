// Relais Cloudflare : lit tes calendriers iCloud publics et les donne à Mon planner.
// À coller tel quel dans un Worker. N'écris JAMAIS tes liens ni ton code ici : ce dossier est public.
// Ils se mettent dans Cloudflare, en « Secret » :
//   CALENDRIERS : tes liens webcal://…, un par ligne
//   CODE : le code d'accès créé dans Réglages de Mon planner
const APPLICATION = "https://g6k72rv26p-cpu.github.io";
const JOURS_GARDES = 60; // rendez-vous passés plus anciens : laissés de côté

const empreinte = async (texte) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texte)));
const identiques = async (a, b) => {
  const [x, y] = await Promise.all([empreinte(a), empreinte(b)]);
  return x.reduce((ecart, octet, i) => ecart | (octet ^ y[i]), 0) === 0;
};

const adresses = (lien) => {
  const u = new URL(lien.replace(/^webcals?:/i, "https:"));
  if (u.protocol !== "https:" || !u.hostname.endsWith(".icloud.com")) throw new Error("lien non iCloud");
  return [u.href, u.href.replace("-caldav.icloud.com", "-calendars.icloud.com")].filter((a, i, t) => t.indexOf(a) === i);
};
const alleger = (texte, limite) => texte.replace(/BEGIN:VEVENT[\s\S]*?END:VEVENT\r?\n?/g, (v) => {
  const debut = /^DTSTART[^:\r\n]*:(\d{8})/m.exec(v)?.[1];
  return debut && debut < limite && !/^(RRULE|RDATE|RECURRENCE-ID)/m.test(v) ? "" : v;
});
const lireCalendrier = async (lien, limite) => {
  for (const adresse of adresses(lien)) {
    const r = await fetch(adresse, { headers: { accept: "text/calendar" } }).catch(() => null);
    const texte = r?.ok ? await r.text() : "";
    if (texte.trimStart().startsWith("BEGIN:VCALENDAR")) return alleger(texte, limite);
  }
  throw new Error("calendrier illisible");
};

export default {
  async fetch(requete, env) {
    const entetes = { "access-control-allow-origin": APPLICATION, "access-control-allow-headers": "authorization", "access-control-max-age": "86400",
      vary: "origin", "cache-control": "no-store", "content-type": "application/json; charset=utf-8" };
    const repondre = (statut, corps) => new Response(corps && JSON.stringify(corps), { status: statut, headers: entetes });
    if (requete.method === "OPTIONS") return repondre(204);
    if (requete.method !== "GET") return repondre(405, { erreur: "lecture seule" });
    const liens = (env.CALENDRIERS ?? "").split(/\s+/).filter(Boolean);
    if (!env.CODE || env.CODE.length < 20 || !liens.length) return repondre(500, { erreur: "CODE ou CALENDRIERS manquant" });
    if (!await identiques(requete.headers.get("authorization") ?? "", `Bearer ${env.CODE.trim()}`)) return repondre(401, { erreur: "code refusé" });
    const limite = new Date(Date.now() - JOURS_GARDES * 86400000).toISOString().slice(0, 10).replaceAll("-", "");
    const lus = await Promise.allSettled(liens.map((l) => lireCalendrier(l, limite)));
    const calendriers = lus.filter((l) => l.status === "fulfilled").map((l) => l.value);
    if (!calendriers.length) return repondre(502, { erreur: "aucun calendrier lisible" });
    return repondre(200, { calendriers, manquants: liens.length - calendriers.length });
  },
};
