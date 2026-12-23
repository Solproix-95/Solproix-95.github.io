// Le forme di palline al posto delle schermate: la finestra di Nexus, il PC che risponde, il foglio, il codice.
// Sono sempre le stesse palline (in 2D): scorrendo, ognuna va dal suo posto nella forma di prima al suo posto in quella
// dopo. A che punto siamo lo dice movimento.js (window.__forma, da 0 a 3).
// Senza movimento (niente "gsap-pronto") ogni passo ha la sua forma ferma, disegnata una volta.
(() => {
  const finestra = document.querySelector(".app-finestra");
  if (!finestra) return;
  const radice = document.documentElement, viva = radice.classList.contains("gsap-pronto");
  const tele = [...finestra.querySelectorAll(".app-forma")];
  const N = innerWidth < 861 ? 900 : 1700, TAU = Math.PI * 2;
  const morbida = (t) => t * t * (3 - 2 * t), limita = (t) => Math.max(0, Math.min(1, t));

  // una forma: si disegna di nascosto in un quadrato 400x400 e si prendono N punti a caso dal disegno (da -0.5 a 0.5)
  function forma(disegna) {
    const c = document.createElement("canvas"); c.width = c.height = 400;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.lineWidth = 9; g.lineCap = g.lineJoin = "round"; disegna(g);
    const d = g.getImageData(0, 0, 400, 400).data, pieni = [];
    for (let i = 0; i < 160000; i++) if (d[i * 4 + 3] > 120) pieni.push(i);
    return Array.from({ length: N }, () => { const i = pieni[Math.floor(Math.random() * pieni.length)];
      return [(i % 400 + Math.random()) / 400 - 0.5, (Math.floor(i / 400) + Math.random()) / 400 - 0.5]; });
  }
  const linea = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  // rettangolo con gli angoli tondi (scritto a mano: Safari 15 non ha roundRect)
  const riquadro = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const forme = [
    forma((g) => {   // la finestra di Nexus: barra, buco nero, casella
      g.lineWidth = 8; riquadro(g, 5, 60, 390, 280, 20); g.stroke(); linea(g, [110, 64], [110, 336]);
      for (const [y, x] of [[95, 85], [130, 75], [160, 85], [190, 65]]) linea(g, [30, y], [x, y]);
      g.beginPath(); g.arc(252, 160, 40, 0, TAU); g.stroke();
      riquadro(g, 145, 265, 215, 45, 14); g.stroke();
    }),
    forma((g) => {   // il PC con la risposta dentro
      riquadro(g, 50, 70, 300, 210, 16); g.stroke(); riquadro(g, 10, 296, 380, 18, 9); g.fill();
      riquadro(g, 100, 105, 200, 110, 22); g.stroke(); linea(g, [130, 215], [120, 246], [165, 217]);
      linea(g, [132, 142], [268, 142]); linea(g, [132, 176], [220, 176]);
    }),
    forma((g) => {   // il foglio
      linea(g, [250, 25], [80, 25], [80, 375], [320, 375], [320, 95], [250, 25], [250, 95], [320, 95]);
      g.lineWidth = 16; linea(g, [120, 130], [215, 130]); g.lineWidth = 9;
      for (const [y, x] of [[180, 280], [215, 265], [250, 280], [285, 240], [320, 180]]) linea(g, [120, y], [x, y]);
    }),
    forma((g) => { g.lineWidth = 26; linea(g, [120, 100], [30, 200], [120, 300]); linea(g, [280, 100], [370, 200], [280, 300]); linea(g, [235, 70], [165, 330]); }),
  ];
  const palline = Array.from({ length: N }, (_, i) => ({ i, r: 0.9 + Math.random() * 1.4, ritardo: Math.random(), giro: Math.random() * TAU, ox: 0, oy: 0, vx: 0, vy: 0 }));
  // pochi colori: una pallina su cinque, le altre del colore del testo
  const colore = (i) => (i % 5 ? 3 : (i / 5) % 3);
  let tinte = [], tempo = 0, prima = 0, quadro = 0, visibile = false, gira = false;
  const mouse = { x: -999, y: -999 };
  const leggiTinte = () => { const s = getComputedStyle(radice); tinte = ["--iri-a", "--iri-b", "--iri-c", "--testo"].map((k) => s.getPropertyValue(k).trim()); };

  // disegna su una tela il punto n del percorso (0 = prima forma, 1.5 = a meta' tra la seconda e la terza)
  function disegna(tela, n) {
    const dpr = Math.min(devicePixelRatio || 1, 2), box = tela.getBoundingClientRect(), w = box.width, h = box.height;
    if (!w || !h) return;
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
    const ctx = tela.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const lato = Math.min(finestra.clientWidth || w, h) * (viva ? 0.78 : 0.92), k = Math.min(3, Math.floor(n)), t = n - k, gruppi = [[], [], [], []];
    for (const p of palline) {
      const [x1, y1] = forme[k][p.i], e = morbida(limita(t * 1.5 - p.ritardo * 0.5));
      let x = x1, y = y1;
      if (e > 0 && k < 3) {
        const [x2, y2] = forme[k + 1][p.i], arco = Math.sin(e * Math.PI) * 0.2;
        x += (x2 - x1) * e + Math.cos(p.giro + e * 4) * arco; y += (y2 - y1) * e + Math.sin(p.giro + e * 4) * arco;
      }
      x = w / 2 + x * lato; y = h / 2 + y * lato;
      if (viva) {
        x += Math.sin(tempo * 1.1 + p.giro) * 1.3; y += Math.cos(tempo * 0.9 + p.giro) * 1.3;
        const dx = x + p.ox - (mouse.x - box.left), dy = y + p.oy - (mouse.y - box.top), dist = Math.hypot(dx, dy) || 1;
        if (dist < 80) { const f = (1 - dist / 80) * 2.4; p.vx += dx / dist * f; p.vy += dy / dist * f; }
        p.vx = (p.vx - p.ox * 0.05) * 0.86; p.vy = (p.vy - p.oy * 0.05) * 0.86; p.ox += p.vx; p.oy += p.vy;
      }
      gruppi[colore(p.i)].push(x + p.ox, y + p.oy, p.r);
    }
    gruppi.forEach((g, c) => {
      ctx.fillStyle = tinte[c]; ctx.globalAlpha = c === 3 ? 0.85 : 1; ctx.beginPath();
      for (let i = 0; i < g.length; i += 3) { ctx.moveTo(g[i] + g[i + 2], g[i + 1]); ctx.arc(g[i], g[i + 1], g[i + 2], 0, TAU); }
      ctx.fill();
    });
  }

  // il giro di disegno: gira solo quando la sezione si vede
  function passo(ora) {
    gira = false;
    const dt = Math.min(0.05, (ora - prima) / 1000 || 0); prima = ora; tempo += dt;
    if (quadro++ % 12 === 0) leggiTinte();
    disegna(tele[0], window.__forma || 0);
    muovi();
  }
  const muovi = () => { if (visibile && !gira) { gira = true; requestAnimationFrame(passo); } };
  const ferme = () => { leggiTinte(); tele.forEach((t, i) => disegna(t, i)); };

  if (viva) {
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mouse.x = e.clientX; mouse.y = e.clientY; } }, { passive: true });
    new IntersectionObserver(([v]) => { visibile = v.isIntersecting; muovi(); }).observe(finestra);
  } else {
    ferme(); addEventListener("resize", ferme);
    new MutationObserver(() => setTimeout(ferme, 700)).observe(radice, { attributes: true, attributeFilter: ["data-theme"] });
  }
})();
