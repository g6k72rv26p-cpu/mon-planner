// Carte du voyage : dessin original, chemin parcouru et étapes à toucher.
(() => {
  const { el, svg } = Interface;
  const L = 360, H = 480;

  // Chaque trajet est une courbe : départ, point d'appui décalé sur le côté, arrivée.
  const courbe = (a, b, i) => {
    const cote = i % 2 ? -1 : 1;
    return [[a.x, a.y], [(a.x + b.x) / 2 - (b.y - a.y) * 0.18 * cote, (a.y + b.y) / 2 + (b.x - a.x) * 0.18 * cote], [b.x, b.y]];
  };
  const entre = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  // Garde le début de la courbe, jusqu'à la part t.
  const couper = ([a, c, b], t) => {
    const ac = entre(a, c, t);
    return [a, ac, entre(ac, entre(c, b, t), t)];
  };
  const n = (v) => Math.round(v * 10) / 10;
  const trace = ([a, c, b]) => `M${n(a[0])} ${n(a[1])}Q${n(c[0])} ${n(c[1])} ${n(b[0])} ${n(b[1])}`;

  const mont = (x, y, t) => `<path d="M${x - t} ${y}L${x} ${y - t * 1.3}L${x + t} ${y}"/><path class="fin" d="M${x} ${y - t * 1.3}l${t * 0.15} ${t * 0.6}l${t * 0.2} ${t * -0.1}l${t * 0.1} ${t * 0.5}"/>`;
  const arbre = (x, y) => `<path d="M${x} ${y}v-6M${x - 6} ${y - 6}q0-11 6-12q6 1 6 12z"/>`;
  const sapin = (x, y) => `<path d="M${x} ${y}v-4M${x - 5} ${y - 4}l5-13l5 13z"/>`;
  const herbes = (x, y) => `<path d="M${x - 5} ${y}l-2-6M${x} ${y}v-8M${x + 5} ${y}l2-6M${x - 10} ${y + 3}h20"/>`;
  const DECOR = [
    // Collines et maison ronde de la Comté
    '<path d="M10 52q18-26 38-8q16-18 36 4"/><circle cx="40" cy="46" r="5"/>', arbre(94, 100), arbre(18, 108),
    mont(192, 60, 11), sapin(256, 60), sapin(268, 66), sapin(250, 74),
    // Montagnes autour de la Moria
    mont(312, 118, 15), mont(334, 136, 17), mont(300, 148, 11), mont(322, 176, 15), mont(238, 128, 12), mont(340, 206, 12),
    // Bois de Lothlórien
    arbre(142, 158), arbre(156, 150), arbre(188, 150), arbre(204, 160), arbre(172, 142),
    // Fleuve
    '<path d="M108 120q-24 26-2 58t-4 54q-10 30 4 52"/><path class="fin" d="M116 124q-22 26-2 56t-4 52"/>',
    sapin(24, 236), sapin(34, 228), sapin(18, 250), herbes(140, 336), herbes(178, 330), herbes(196, 262), herbes(122, 256),
    // Remparts de la Porte Noire
    '<path d="M222 232v-16h7v5h7v-5h7v5h38v-5h7v5h7v-5h7v16"/>', mont(326, 240, 14), mont(342, 280, 12), mont(208, 222, 10),
    arbre(338, 350), arbre(344, 392), arbre(330, 410),
    mont(252, 352, 12), mont(142, 372, 12), mont(244, 430, 14), mont(218, 446, 11), mont(152, 452, 12),
    // Volcan
    '<path d="M26 388L62 340q8 7 18 0L118 388"/><path class="fin" d="M70 344l-5 16l7 9l-4 12M66 330q-9-9 2-15t3-13M78 330q9-8 2-15"/>',
    // Rose des vents
    '<path d="M320 446l5-20l5 20l20 5l-20 5l-5 18l-5-18l-20-5z"/><circle cx="325" cy="451" r="3"/>',
  ].join("");

  // choisir(i, cle) est appelé quand on touche une étape.
  const carteVoyage = ({ etapes, position, choisir }) => {
    const trajets = etapes.slice(1).map((e, i) => courbe(etapes[i], e, i));
    const { etape, part, fini } = position;
    const encours = !fini && part > 0 ? couper(trajets[etape], part) : null;
    const [vx, vy] = encours ? encours[2] : [etapes[etape].x, etapes[etape].y];
    const dessin = svg(`<g class="decor">${DECOR}</g>
      <g class="reste">${trajets.map((t) => `<path d="${trace(t)}"/>`).join("")}</g>
      <g class="fait">${trajets.slice(0, etape).concat(encours ? [encours] : []).map((t) => `<path d="${trace(t)}"/>`).join("")}</g>`);
    dessin.setAttribute("viewBox", `0 0 ${L} ${H}`);
    const place = (x, y) => `left:${n((x / L) * 100)}%;top:${n((y / H) * 100)}%`;
    return el("div", { class: "carte-voyage" }, dessin,
      etapes.map((e, i) => {
        const atteinte = i <= etape;
        return el("button", {
          type: "button", class: `etape${atteinte ? " atteinte" : ""}${e.nomEnHaut ? " haut" : ""}`, style: place(e.x, e.y), "data-cle": `etape-${i}`,
          "aria-label": `${e.nom}, ${i === etape ? "dernière étape atteinte" : atteinte ? "étape atteinte" : "étape à venir"}`,
          onclick: () => choisir(i, `etape-${i}`),
        }, el("span", { class: "point" }), el("span", { class: "lieu" }, e.nom));
      }),
      el("span", { class: "voyageur", style: place(vx, vy), "aria-hidden": "true" }));
  };

  globalThis.CarteVoyage = { carteVoyage };
})();
