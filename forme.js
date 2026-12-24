// Le forme di palline al posto delle schermate: la finestra di Nexus, il PC che risponde, il foglio, il codice.
// Sono sempre le stesse palline (in 2D): scorrendo, ognuna va dal suo posto nella forma di prima al suo posto in quella
// dopo. A che punto siamo lo dice movimento.js (window.__forma, da 0 a 3).
// All'inizio sono le palline del disco attorno al buco nero: si staccano dai due flussi una per una e vanno al loro posto
// (finche' viaggiano si disegnano su una tela larga quanto lo schermo).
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
  let tinte = [], tempo = 0, prima = 0, pronte = false, quadro = 0, visibile = false, gira = false;
  const mouse = { x: -999, y: -999 };
  const timbri = [0, 1, 2, 3].map(() => { const c = document.createElement("canvas"); c.width = c.height = 16; return c; });
  const leggiTinte = () => { const s = getComputedStyle(radice); tinte = ["--iri-a", "--iri-b", "--iri-c", "--testo"].map((k) => s.getPropertyValue(k).trim());
    tinte.forEach((t, i) => { const g = timbri[i].getContext("2d"); g.clearRect(0, 0, 16, 16); g.fillStyle = t; g.beginPath(); g.arc(8, 8, 7.5, 0, TAU); g.fill(); }); };

  // la tela larga quanto lo schermo, solo per il viaggio dal buco nero alla prima forma
  const volo = viva ? document.createElement("canvas") : null;
  if (volo) { volo.setAttribute("aria-hidden", "true"); volo.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:7"; document.body.append(volo); }
  const scena = finestra.closest(".app-scena");
  // a che punto e' il viaggio: 0 = tutte sul disco, 1 = la sezione e' arrivata in cima e la forma e' fatta.
  // Su certi schermi la sezione si ferma a una frazione di pixel dalla cima: due pixel di margine, senno' resta "in viaggio"
  function viaggio() {
    const y = scena.getBoundingClientRect().top;
    if (y <= 2 || window.__forma > 0) return 1;
    return limita(1 - (y - 2) / Math.max(1, y + scrollY - innerHeight * 0.04));
  }
  // quello che si vede segue lo scorrimento ma non corre mai: anche con un colpo di rotella partono una alla volta
  let vista = viva ? viaggio() : 1;
  const PARTENZE = 0.5, TRAGITTO = 0.46;

  // chi parte quando: si guarda dove sono ora le palline del disco e si srotolano i due flussi, seguendo il giro
  function mettiInFila() {
    const d = window.__disco; if (!d) return false;
    const M = Math.min(d.palline.length, innerWidth < 700 ? 300 : 520), fila = [];
    for (let k = 0; k < M; k++) { const q = d.palline[k], a = Math.atan2((d.y + q.y - d.cy) / d.piatto, d.x + q.x - d.cx);
      fila.push([k, ((a % Math.PI) + Math.PI) % Math.PI]); }
    fila.sort((x, y) => y[1] - x[1]);
    const giri = Math.ceil(N / M);
    palline.forEach((p) => { const [k] = fila[p.i % M]; p.k = k; p.k0 = p.i < M ? p.i : -1; p.fila = (p.i % M + Math.floor(p.i / M) / giri) / M; });
    return true;
  }

  // disegna su una tela il punto n del percorso (0 = prima forma, 1.5 = a meta' tra la seconda e la terza);
  // con v minore di 1 le palline stanno ancora arrivando dal disco, e "tela" e' quella larga quanto lo schermo
  function disegna(tela, n, v = 1) {
    const dpr = Math.min(devicePixelRatio || 1, 2), box = tela.getBoundingClientRect(), w = box.width, h = box.height,
      posto = v < 1 ? tele[0].getBoundingClientRect() : box, d = window.__disco;
    if (!w || !h) return;
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
    const ctx = tela.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const lato = Math.min(finestra.clientWidth || w, posto.height) * (viva ? 0.78 : 0.92), k = Math.min(3, Math.floor(n)), t = n - k, gruppi = [[], [], [], []];
    for (const p of palline) {
      const [x1, y1] = forme[k][p.i], e = morbida(limita(t * 1.5 - p.ritardo * 0.5));
      let x = x1, y = y1;
      if (e > 0 && k < 3) {
        const [x2, y2] = forme[k + 1][p.i], arco = Math.sin(e * Math.PI) * 0.2;
        x += (x2 - x1) * e + Math.cos(p.giro + e * 4) * arco; y += (y2 - y1) * e + Math.sin(p.giro + e * 4) * arco;
      }
      x = posto.left - box.left + posto.width / 2 + x * lato; y = posto.top - box.top + posto.height / 2 + y * lato;
      let tinta = colore(p.i);
      if (v < 1) {
        const u = limita((v - p.fila * PARTENZE) / TRAGITTO), q = d.palline[p.k];
        if (p.k0 >= 0) q.via = u > 0;
        if (!u) continue;
        // parte dal suo posto sul disco nella direzione in cui stava girando, poi curva verso la forma
        const x0 = d.x + q.x, y0 = d.y + q.y, dx = x0 - d.cx, dy = y0 - d.cy;
        const x1c = x0 + dx * 0.35 - dy / d.piatto * 0.75, y1c = y0 + dy * 0.6 + dx * d.piatto * 1.6 + h * 0.06, f = morbida(u), g = 1 - f;
        // la forma si costruisce sullo schermo anche se la sezione sta ancora salendo da sotto
        const su = Math.max(0, posto.top + posto.height / 2 - h * 0.78) * g;
        x = g * g * x0 + 2 * f * g * x1c + f * f * x; y = g * g * y0 + 2 * f * g * y1c + f * f * (y - su);
        if (u < 0.5 && q.tinta !== undefined) tinta = q.tinta;
      }
      if (viva) {
        x += Math.sin(tempo * 1.1 + p.giro) * 1.3; y += Math.cos(tempo * 0.9 + p.giro) * 1.3;
        const dx = x + p.ox - (mouse.x - box.left), dy = y + p.oy - (mouse.y - box.top), dist = Math.hypot(dx, dy) || 1;
        if (dist < 80) { const f = (1 - dist / 80) * 2.4; p.vx += dx / dist * f; p.vy += dy / dist * f; }
        p.vx = (p.vx - p.ox * 0.05) * 0.86; p.vy = (p.vy - p.oy * 0.05) * 0.86; p.ox += p.vx; p.oy += p.vy;
      }
      gruppi[tinta].push(x + p.ox, y + p.oy, p.r);
    }
    // ogni pallina e' un timbro gia' pronto (un cerchietto per colore): molto piu' leggero che disegnare 1700 cerchi
    gruppi.forEach((g, c) => {
      ctx.globalAlpha = c === 3 ? 0.85 : 1;
      for (let i = 0; i < g.length; i += 3) { const r = g[i + 2]; ctx.drawImage(timbri[c], g[i] - r, g[i + 1] - r, r * 2, r * 2); }
    });
  }

  // il giro di disegno: gira solo quando la sezione si vede
  function passo(ora) {
    gira = false;
    const dt = Math.min(0.05, (ora - prima) / 1000 || 0); prima = ora; tempo += dt;
    if (quadro++ % 12 === 0) leggiTinte();
    const meta = viaggio(), eraFerma = vista === 0;
    vista += Math.max(-dt / 1.5, Math.min(dt / 1.9, meta - vista));
    if (vista > 0 && (eraFerma || !pronte)) pronte = mettiInFila();
    if (vista < 1 && pronte) { disegna(volo, window.__forma || 0, vista); pulisci(tele[0]); }
    else { pulisci(volo); disegna(tele[0], window.__forma || 0); }
    muovi();
  }
  const pulisci = (t) => { if (t.width > 1) t.width = 1; };
  const muovi = () => {
    if (gira) return;
    const meta = viaggio();
    if (visibile || meta !== vista || (vista > 0 && vista < 1)) { gira = true; requestAnimationFrame(passo); }
    else if (!vista) pulisci(volo);
  };
  const ferme = () => { leggiTinte(); tele.forEach((t, i) => disegna(t, i)); };

  if (viva) {
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { mouse.x = e.clientX; mouse.y = e.clientY; } }, { passive: true });
    addEventListener("scroll", muovi, { passive: true });
    new IntersectionObserver(([v]) => { visibile = v.isIntersecting; muovi(); }).observe(finestra);
  } else {
    ferme(); addEventListener("resize", ferme);
    new MutationObserver(() => setTimeout(ferme, 700)).observe(radice, { attributes: true, attributeFilter: ["data-theme"] });
  }
})();
