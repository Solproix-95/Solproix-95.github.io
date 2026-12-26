// Le forme di palline al posto delle schermate: la finestra di Nexus, il PC che risponde, il foglio, il codice.
// Sono sempre le stesse palline (in 2D): scorrendo, ognuna va dal suo posto nella forma di prima al suo posto in quella
// dopo. A che punto siamo lo dice movimento.js (window.__forma, da 0 a 3).
// All'inizio sono le palline del disco attorno al buco nero: si staccano dai due flussi una per una e vanno al loro posto
// (finche' viaggiano si disegnano su una tela larga quanto lo schermo).
// Dopo l'ultima forma scendono con te: un fiume ai lati del testo, che cambia sponda tra una sezione e l'altra, e in fondo
// torna a girare attorno al buco nero del finale.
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
  const palline = Array.from({ length: N }, (_, i) => ({ i, r: 0.9 + Math.random() * 1.4, ritardo: Math.random(), giro: Math.random() * TAU, ox: 0, oy: 0, vx: 0, vy: 0,
    ordine: Math.random(), ordine2: Math.random(), largo: Math.random() + Math.random() - 1, alto: Math.random() + Math.random() - 1, orbita: 1.12 + Math.random() ** 1.5 * 1.7 }));
  // pochi colori: una pallina su cinque, le altre del colore del testo
  const colore = (i) => (i % 5 ? 3 : (i / 5) % 3);
  let tinte = [], tempo = 0, prima = 0, lentezza = 0.016, quante = N, morbidezza = 1, pronte = false, quadro = 0, visibile = false, gira = false;
  const mouse = { x: -999, y: -999 };
  const timbri = [0, 1, 2, 3].map(() => { const c = document.createElement("canvas"); c.width = c.height = 16; return c; });
  const leggiTinte = () => { const s = getComputedStyle(radice); tinte = ["--iri-a", "--iri-b", "--iri-c", "--testo"].map((k) => s.getPropertyValue(k).trim());
    tinte.forEach((t, i) => { const g = timbri[i].getContext("2d"); g.clearRect(0, 0, 16, 16); g.fillStyle = t; g.beginPath(); g.arc(8, 8, 7.5, 0, TAU); g.fill(); }); };

  // la tela larga quanto lo schermo, solo per il viaggio dal buco nero alla prima forma
  const volo = viva ? document.createElement("canvas") : null;
  if (volo) { volo.setAttribute("aria-hidden", "true"); volo.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:7"; document.body.append(volo); }
  const scena = finestra.closest(".app-scena"), nastro = document.querySelector(".nastro");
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

  // ---------- la discesa ----------
  const fine = document.getElementById("fine"), buco = document.querySelector(".fine-buco");
  // il letto del fiume, in coordinate della pagina: punti [x, y] e la strada fatta fin li' (s)
  let letto = [], strada = [], misura = "", sponda = 8;
  function scavaLetto() {
    const chiave = innerWidth + "x" + document.documentElement.scrollHeight;
    if (!fine || chiave === misura) return;
    misura = chiave;
    const W = document.documentElement.clientWidth, margine = (W - Math.min(1180, W - 32)) / 2, qui = Math.max(9, margine * 0.45);
    sponda = Math.max(4, Math.min(46, margine * 0.34));
    const giu = (el) => el.getBoundingClientRect().top + scrollY;
    const inizio = scena.closest(".pin-spacer") || scena;
    let el = inizio, x = W - qui, y = giu(inizio) + inizio.offsetHeight; letto = [[x, y - innerHeight * 0.6]];
    let destra = true;
    while ((el = el.nextElementSibling) && el !== fine) {
      const su = giu(el), sotto = su + el.offsetHeight;
      if (el.offsetHeight < 80) continue;
      // lungo la sezione, con qualche curva
      for (let yy = su + 50; yy < sotto - 50; yy += 40) letto.push([(destra ? W - qui : qui) + Math.sin(yy * 0.009) * sponda * 0.5, yy]);
      // tra una sezione e l'altra passa dall'altra parte
      const da = destra ? W - qui : qui, a = W - da;
      for (let i = 0; i <= 24; i++) letto.push([da + (a - da) * morbida(i / 24), sotto - 46 + 92 * i / 24]);
      destra = !destra;
    }
    letto.push([destra ? W - qui : qui, giu(fine) + innerHeight * 0.5]);
    let s = 0; strada = letto.map((p, i) => (i ? (s += Math.hypot(p[0] - letto[i - 1][0], p[1] - letto[i - 1][1])) : 0));
  }
  // cerca nel letto: dove cade il valore v (dell'altezza o della strada) e quanto manca al punto dopo
  function cerca(leggi, v) {
    let a = 0, b = letto.length - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (leggi(m) <= v) a = m; else b = m; }
    return [a, limita((v - leggi(a)) / Math.max(1e-6, leggi(b) - leggi(a)))];
  }
  const tra = (lista, [i, t], k) => (k === undefined ? lista[i] + (lista[i + 1] - lista[i]) * t : lista[i][k] + (lista[i + 1][k] - lista[i][k]) * t);
  // quanto sono uscite dall'ultima forma (giu) e quanto sono arrivate al buco nero in fondo (arrivo), da 0 a 1
  let giu = 0, arrivo = 0;
  const metaGiu = () => { if (!fine) return 0; const y = scena.getBoundingClientRect().top; return y < -2 ? limita((-y - 2) / (innerHeight * 0.75)) : 0; };
  // conta dove sta il buco nero, non la sezione: cominciano appena spunta, e sono gia' tutte attorno PRIMA che arrivi al centro
  const metaArrivo = () => { if (!fine) return 0; const r = buco.getBoundingClientRect(); return limita((innerHeight * 1.35 - (r.top + r.height / 2)) / (innerHeight * 0.5)); };
  // si avvicina alla meta frenando dolcemente alla fine, e mai piu' svelto di "passo"
  const insegui = (ora, meta, passo, dt) => { const d = (meta - ora) * (1 - Math.exp(-dt * 7)); return Math.abs(meta - ora) < 0.0015 ? meta : ora + Math.max(-passo, Math.min(passo, d)); };

  // disegna su una tela il punto n del percorso (0 = prima forma, 1.5 = a meta' tra la seconda e la terza);
  // con v minore di 1 le palline stanno ancora arrivando dal disco, e "tela" e' quella larga quanto lo schermo
  function disegna(tela, n, v = 1) {
    const dpr = Math.min(devicePixelRatio || 1, v === 1 && giu > 0 ? 1.5 : 2), box = tela.getBoundingClientRect(), w = box.width, h = box.height,
      posto = v < 1 || giu > 0 ? tele[0].getBoundingClientRect() : box, d = window.__disco, scende = v === 1 && giu > 0;
    if (!w || !h) return;
    let s0 = 0, s1 = 0, b = null;
    // dove comincia la pagina che sale sopra il buco nero
    const bordo = v < 1 ? Math.min(h, (nastro || scena).getBoundingClientRect().top) : h;
    if (scende) {
      // il pezzo di fiume che si vede adesso
      s0 = tra(strada, cerca((i) => letto[i][1], scrollY + box.top - 60)); s1 = tra(strada, cerca((i) => letto[i][1], scrollY + box.top + h + 60));
      if (arrivo) { const r = buco.getBoundingClientRect(); b = { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, r: r.width / 2, su: fine.getBoundingClientRect().top - box.top }; }
    }
    const W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; }
    const ctx = tela.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const lato = Math.min(finestra.clientWidth || w, posto.height) * (viva ? 0.78 : 0.92), k = Math.min(3, Math.floor(n)), t = n - k, gruppi = [[], [], [], []];
    for (const p of palline) {
      if (p.i >= quante) continue;   // dispositivo lento: se ne disegnano meno
      const [x1, y1] = forme[k][p.i], e = morbida(limita(t * 1.5 - p.ritardo * 0.5));
      let x = x1, y = y1;
      if (e > 0 && k < 3) {
        const [x2, y2] = forme[k + 1][p.i], arco = Math.sin(e * Math.PI) * 0.2;
        x += (x2 - x1) * e + Math.cos(p.giro + e * 4) * arco; y += (y2 - y1) * e + Math.sin(p.giro + e * 4) * arco;
      }
      x = posto.left - box.left + posto.width / 2 + x * lato; y = posto.top - box.top + posto.height / 2 + y * lato;
      let tinta = colore(p.i), dentro = false;
      if (v < 1) {
        const u = limita((v - p.fila * PARTENZE) / TRAGITTO), q = d.palline[p.k];
        if (p.k0 >= 0) q.via = u > 0;
        if (!u) { p.lx = undefined; continue; }
        // parte dal suo posto sul disco (sempre fuori dal cerchio), scende di fianco al buco nero e solo sotto curva verso la forma
        const x0 = d.x + q.x, y0 = d.y + q.y, dx = x0 - d.cx, dy = y0 - d.cy;
        const x1c = x0 + dx * 0.12, y1c = Math.max(y0 + h * 0.12, bordo + h * 0.05), f = morbida(u), g = 1 - f;
        // la forma si costruisce sullo schermo anche se la sezione sta ancora salendo da sotto
        const su = Math.max(0, posto.top + posto.height / 2 - h * 0.78) * g;
        x = g * g * x0 + 2 * f * g * x1c + f * f * x; y = g * g * y0 + 2 * f * g * y1c + f * f * (y - su);
        // mai dentro il cerchio: finche' si vede (sopra la pagina che sale) gli scorre attorno
        const cx = x - d.cx, cy = y - d.cy, lontana = Math.hypot(cx, cy) || 1, giro = d.raggio * (1.03 + p.ritardo * 0.1);
        if (d.raggio > 40 && lontana < giro && y < bordo) { x = d.cx + cx / lontana * giro; y = d.cy + cy / lontana * giro; }
        if (u < 0.5 && q.tinta !== undefined) tinta = q.tinta;
      }
      let sulBinario = false, fy = null;
      if (scende) {
        // la corrente: ognuna ha il suo punto del fiume, che scorre piano anche da fermi
        const u = morbida(limita(giu * 1.9 - p.ordine * 0.9));
        if (u > 0) {
          // il binario: l'inerzia vale solo LUNGO il percorso (p.s = la strada fatta). Anche se la pagina corre e il dispositivo
          // e' lento, una pallina puo' restare un po' indietro ma mai uscire di lato, sopra il testo
          const f = (p.ordine2 + tempo * 0.035) % 1, meta = s0 + (s1 - s0) * f;
          if (p.s === undefined || Math.abs(f - p.f0) > 0.5) p.s = meta;
          else p.s = Math.max(s0, Math.min(s1, p.s + (meta - p.s) * Math.min(1, morbidezza * (1.25 - p.r * 0.2))));
          p.f0 = f;
          const c = cerca((i) => strada[i], p.s), fx = tra(letto, c, 0) - box.left + p.largo * sponda;
          fy = tra(letto, c, 1) - scrollY - box.top + p.alto * sponda;
          // entra nel binario di fianco e poi scende: non attraversa i titoli
          const ux = morbida(Math.min(1, u * 1.7)), uy = morbida(limita((u - 0.3) / 0.7));
          x += (fx - x) * ux; y += (fy - y) * uy;
          sulBinario = u === 1;
        } else p.s = undefined;
        // lascia il binario solo quando e' gia' dentro la sezione finale
        const esce = b && fy !== null ? Math.max(limita((fy - b.su) / (innerHeight * 0.2)), limita((innerHeight * 0.66 - b.su - box.top) / (innerHeight * 0.3))) : 0;
        const z = b ? Math.min(morbida(limita(arrivo * 1.9 - p.ordine * 0.9)), esce) : 0;
        if (z > 0) sulBinario = false;
        if (z > 0) {
          // il disco attorno al buco nero del finale: chi passa davanti o dietro alla casella non si disegna
          const stretto = w < 700, orbita = stretto ? 1.08 + (p.orbita - 1.12) * 0.32 : p.orbita;   // sul telefono il disco sta stretto attorno al cerchio
          const a = p.giro + tempo * 0.5 / p.orbita, ox = Math.cos(a) * orbita * b.r, oy = Math.sin(a) * orbita * b.r * (stretto ? 0.92 : 0.32);
          x += (b.x + ox * 0.97 + oy * 0.24 - x) * z; y += (b.y + oy * 0.97 - ox * 0.24 - y) * z;
          dentro = Math.hypot(x - b.x, y - b.y) < b.r + 4;
        }
      }
      if (viva) {
        // l'inerzia: ogni pallina insegue il suo posto (sullo schermo) invece di starci incollata, le piccole piu' svelte
        const X = x + box.left, Y = y + box.top;
        if (p.lx === undefined || sulBinario) { p.lx = X; p.ly = Y; }
        else { const m = Math.min(1, morbidezza * (1.25 - p.r * 0.2)); p.lx += (X - p.lx) * m; p.ly += (Y - p.ly) * m;
          // e comunque mai troppo lontana dal suo posto
          const qx = p.lx - X, qy = p.ly - Y, q = Math.hypot(qx, qy), max = scende ? 36 : 90; if (q > max) { p.lx = X + qx * max / q; p.ly = Y + qy * max / q; } }
        x = p.lx - box.left; y = p.ly - box.top;
        if (dentro || (b && arrivo > 0.5 && Math.hypot(x - b.x, y - b.y) < b.r + 3)) continue;
        x += Math.sin(tempo * 1.1 + p.giro) * 1.3; y += Math.cos(tempo * 0.9 + p.giro) * 1.3;
        const dx = x + p.ox - (mouse.x - box.left), dy = y + p.oy - (mouse.y - box.top), dist = Math.hypot(dx, dy) || 1;
        if (dist < 80) { const f = (1 - dist / 80) * 2.4; p.vx += dx / dist * f; p.vy += dy / dist * f; }
        p.vx = (p.vx - p.ox * 0.05) * 0.86; p.vy = (p.vy - p.oy * 0.05) * 0.86; p.ox += p.vx; p.oy += p.vy;
      }
      gruppi[tinta].push(x + p.ox, y + p.oy, p.r);
      // dove si vede adesso sullo schermo, e le palline dei clic che si sono unite a lei
      p.sx = x + p.ox + box.left; p.sy = y + p.oy + box.top; p.visto = quadro;
      if (p.amiche) for (const q of p.amiche) gruppi[q.c].push(x + p.ox + q.dx, y + p.oy + q.dy, q.r);
    }
    // ogni pallina e' un timbro gia' pronto (un cerchietto per colore): molto piu' leggero che disegnare 1700 cerchi
    gruppi.forEach((g, c) => {
      ctx.globalAlpha = c === 3 ? 0.85 : 1;
      for (let i = 0; i < g.length; i += 3) { const r = g[i + 2]; ctx.drawImage(timbri[c], g[i] - r, g[i + 1] - r, r * 2, r * 2); }
    });
  }

  // ---------- il flusso, per le palline dei clic (nexus.js): trova chi passa li' vicino e ci si unisce ----------
  const unite = [];
  if (viva) window.__flusso = {
    // una delle palline del flusso piu' vicine a un punto dello schermo (non sempre la stessa); null se il flusso non c'e'
    vicina(x, y) {
      if (!vista || !gira) return null;
      const c = palline.filter((p) => p.visto >= quadro - 1 && p.sy > 0 && p.sy < innerHeight).map((p) => [Math.hypot(p.sx - x, p.sy - y), p]).sort((a, b) => a[0] - b[0]).slice(0, 36);
      return c.length ? c[Math.floor(Math.random() * c.length)][1] : null;
    },
    siVede: (p) => gira && p.visto >= quadro - 1,
    // da qui in poi la pallina del clic viaggia con lei; oltre 240 se ne vanno le piu' vecchie
    unisci(p, c, r) {
      (p.amiche ||= []).push({ c, r, dx: (Math.random() - 0.5) * 12, dy: (Math.random() - 0.5) * 12 }); unite.push(p);
      if (unite.length > 240) unite.shift().amiche.shift();
    },
  };

  // il giro di disegno: gira solo quando la sezione si vede
  function passo(ora) {
    gira = false;
    const passato = (ora - prima) / 1000 || 0, dt = Math.min(0.1, passato); prima = ora; tempo += dt;
    // se i fotogrammi arrivano lenti (telefono o PC debole) si disegnano meno palline, fino a trovare il passo giusto
    if (passato < 0.25) { lentezza += (passato - lentezza) * 0.04; if (lentezza > 0.024 && quadro > 90 && quante > 420) { quante = Math.max(420, Math.round(quante * 0.8)); lentezza = 0.016; } }
    if (quadro++ % 12 === 0) leggiTinte();
    const meta = viaggio(), eraFerma = vista === 0;
    // se si salta piu' in basso di colpo (dal menu), il viaggio iniziale e' gia' passato: il fiume c'e' subito
    vista = metaGiu() === 1 ? 1 : insegui(vista, meta, dt / 1.7, dt);
    morbidezza = 1 - Math.exp(-dt * 11);
    if (vista > 0 && (eraFerma || !pronte)) pronte = mettiInFila();
    if (quadro % 30 === 1) scavaLetto();
    giu = letto.length ? insegui(giu, metaGiu(), dt / 1.1, dt) : 0; arrivo = insegui(arrivo, metaArrivo(), dt / 0.8, dt);
    // la garanzia: anche scorrendo di corsa, quando il buco nero e' quasi al centro ci sono gia' tutte
    if (fine) { const q = buco.getBoundingClientRect(); arrivo = Math.max(arrivo, limita((innerHeight * 1.02 - (q.top + q.height / 2)) / (innerHeight * 0.38))); }
    // le sezioni di partenza e di arrivo non si vedono: niente viaggi a meta' pagina, sono gia' sul binario
    if (letto.length && scena.getBoundingClientRect().bottom < 0) giu = 1;
    if (fine && fine.getBoundingClientRect().top > innerHeight) arrivo = 0;
    if (volo) attacca(vista === 1 && giu > 0);
    if ((vista < 1 && pronte) || giu > 0) { disegna(volo, window.__forma || 0, vista); pulisci(tele[0]); }
    else { pulisci(volo); disegna(tele[0], window.__forma || 0); }
    muovi();
  }
  // Lungo la pagina la tela e' attaccata alla pagina, non allo schermo: se il telefono scorre prima che il disegno sia
  // pronto, le palline si spostano insieme al testo invece di finirci sopra. Un po' di margine sopra e sotto copre la corsa.
  let attaccata = false;
  const margineTela = matchMedia("(pointer: coarse)").matches ? 0.35 : 0.08;
  function attacca(si) {
    if (si !== attaccata) { attaccata = si; volo.style.position = si ? "absolute" : "fixed"; volo.style.inset = si ? "0 auto auto 0" : "0"; if (!si) { volo.style.transform = ""; volo.style.height = "100%"; } }
    if (!si) return;
    const m = Math.round(innerHeight * margineTela), alta = innerHeight + 2 * m;
    volo.style.height = alta + "px";
    volo.style.transform = `translateY(${Math.max(0, Math.min(document.body.offsetHeight - alta, Math.round(scrollY) - m))}px)`;
  }
  const pulisci = (t) => { if (t.width > 1) t.width = 1; };
  // si disegna subito dopo lo scorrimento morbido, nello stesso fotogramma: palline e pagina si muovono insieme
  // (un ascoltatore fisso: aggiungerne uno a ogni fotogramma bloccherebbe la pagina)
  let daFare = false;
  const battito = window.gsap?.ticker;
  if (viva && battito) battito.add(() => { if (daFare) { daFare = false; passo(performance.now()); } });
  const prossimo = () => { if (battito) daFare = true; else requestAnimationFrame(passo); };
  const muovi = () => {
    if (gira) return;
    const meta = viaggio();
    if (visibile || giu > 0 || metaGiu() > 0 || meta !== vista || (vista > 0 && vista < 1)) { gira = true; prossimo(); }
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
