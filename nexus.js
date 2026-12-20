// Il codice del sito di Nexus, uguale per la pagina italiana e quella inglese: i testi cambiano con <html lang>.
(() => {
  const radice = document.documentElement;
  const EN = radice.lang === "en";
  const TESTI = EN ? {
    dentro: "✓ You're in! We've sent you an email: if you can't see it, check Promotions or Spam.",
    gia: "✓ You're already on the waitlist, no need to sign up again!", giaTasto: "✓ Already signed up", iscritto: "✓ Signed up",
    attimo: "One moment…", riprova: "Try again", errore: "Oops, that didn't work. Check your connection and try again in a moment.",
    copiata: "✓ Copied", selezionata: "Selected: press Ctrl+C", copia: "Copy", numeri: "en-GB",
  } : {
    dentro: "✓ Sei dentro! Ti abbiamo mandato un'email: se non la vedi, guarda in Promozioni o Spam.",
    gia: "✓ Sei già nella lista d'attesa, non serve iscriversi di nuovo!", giaTasto: "✓ Già iscritto", iscritto: "✓ Iscritto",
    attimo: "Un attimo…", riprova: "Riprova", errore: "Ops, non è andata. Controlla la connessione e riprova tra poco.",
    copiata: "✓ Copiata", selezionata: "Selezionata: premi Ctrl+C", copia: "Copia", numeri: "it-IT",
  };
  const piano = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tastoTema = document.getElementById("tema"), sistemaChiaro = matchMedia("(prefers-color-scheme: light)");
  let salvato = null;
  try { salvato = localStorage.getItem("nexus-tema"); } catch {}
  radice.dataset.theme = salvato || (sistemaChiaro.matches ? "light" : "dark");
  sistemaChiaro.addEventListener?.("change", (e) => { if (!salvato) radice.dataset.theme = e.matches ? "light" : "dark"; });
  tastoTema.addEventListener("click", () => {
    const prossimo = radice.dataset.theme === "light" ? "dark" : "light";
    salvato = prossimo;
    try { localStorage.setItem("nexus-tema", prossimo); } catch {}
    const cambia = () => { radice.dataset.theme = prossimo; };
    if (piano) return cambia();
    if (document.startViewTransition) {
      const b = tastoTema.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
      const fine = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(cambia).ready.then(() => radice.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${fine}px at ${x}px ${y}px)`] },
        { duration: 800, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
    } else {
      radice.classList.add("sfuma"); cambia();
      setTimeout(() => radice.classList.remove("sfuma"), 700);
    }
  });

  // ============================================================
  //  LISTA D'ATTESA + CONTATORE ISCRITTI UNICI
  //  Le istruzioni complete sono in CONTATORE.md.
  // ============================================================
  // MailerLite: le iscrizioni vanno nella lista e parte da sola l'email di benvenuto.
  // I due numeri si leggono nel codice del modulo su MailerLite: assets.mailerlite.com/jsonp/ACCOUNT/forms/MODULO/subscribe
  // Finche' sono vuoti si usa solo Formspree, come prima.
  const MAILERLITE_ACCOUNT = "2766212";
  const MAILERLITE_MODULO = "203141249530594456";
  const mailerliteAttivo = !!(MAILERLITE_ACCOUNT && MAILERLITE_MODULO);

  // Manda l'email a MailerLite. true = arrivata, false = non e' andata (si riprova).
  const iscriviMailerlite = async (email) => {
    const url = `https://assets.mailerlite.com/jsonp/${MAILERLITE_ACCOUNT}/forms/${MAILERLITE_MODULO}/subscribe`;
    const dati = new FormData();
    dati.append("fields[email]", email);
    dati.append("ml-submit", "1");
    dati.append("anticsrf", "true");
    try {
      const r = await fetch(url, { method: "POST", body: dati, headers: { Accept: "application/json" } });
      if (!r.ok) return false;
      const d = await r.json().catch(() => ({ success: true }));
      return d.success !== false;
    } catch {
      // Il browser non ha potuto leggere la risposta. Può essere CORS (la richiesta è arrivata)
      // oppure la rete o un blocco pubblicità (non è arrivata): si riprova in modalità "no-cors",
      // che fallisce solo se la richiesta non parte proprio. In quel caso entra in gioco Formspree.
      try { await fetch(url, { method: "POST", body: dati, mode: "no-cors" }); return true; }
      catch { return false; }
    }
  };

  // Formspree fa da riserva: si usa solo se MailerLite non risponde (o non e' configurato).
  // Metti true se vuoi ANCHE ricevere da Formspree un'email per ogni nuovo iscritto
  // (attenzione: il piano base di Formspree ha un limite di invii al mese).
  const AVVISO_FORMSPREE = false;

  // Contatore: compila i due valori di Firebase (vedi CONTATORE.md). Finche' sono vuoti resta nascosto.
  const FIREBASE_PROJECT_ID = "";
  const FIREBASE_API_KEY = "";
  // Il numero compare solo da questa quota in su: "3 persone iscritte" farebbe l'effetto contrario.
  const SOGLIA_CONTATORE = 50;
  const contatoreAttivo = !!(FIREBASE_PROJECT_ID && FIREBASE_API_KEY);
  const FS_BASE = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents`;

  const salvaLocale = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const leggiLocale = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

  // ID anonimo e uguale per la stessa email (maiuscole/spazi ignorati): evita i doppioni
  const impronta = async (email) => {
    const dati = new TextEncoder().encode("nexus|" + email.trim().toLowerCase());
    const h = await crypto.subtle.digest("SHA-256", dati);
    return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  // Registra l'email: "nuovo" | "esistente" | "errore"
  const registraUnico = async (email) => {
    if (!contatoreAttivo) return "nuovo";
    try {
      const id = await impronta(email);
      const r = await fetch(`${FS_BASE}/iscritti?documentId=${id}&key=${FIREBASE_API_KEY}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields: { creato: { timestampValue: new Date().toISOString() } } })
      });
      if (r.ok) return "nuovo";
      if (r.status === 409) return "esistente";
      return "errore";
    } catch { return "errore"; }
  };

  const leggiConteggio = async () => {
    const r = await fetch(`${FS_BASE}:runAggregationQuery?key=${FIREBASE_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ structuredAggregationQuery: {
        structuredQuery: { from: [{ collectionId: "iscritti" }] },
        aggregations: [{ alias: "totale", count: {} }] } })
    });
    const d = await r.json();
    return parseInt(d[0].result.aggregateFields.totale.integerValue, 10) || 0;
  };

  const sezioneContatore = document.getElementById("contatore");
  const numeroEl = document.getElementById("numero-iscritti");
  let valoreMostrato = 0;
  const animaNumero = (a, b) => {
    if (piano || a === b) { numeroEl.textContent = b.toLocaleString(TESTI.numeri); valoreMostrato = b; return; }
    const t0 = performance.now(), durata = 1400;
    const passo = (t) => {
      const p = Math.min(1, (t - t0) / durata), e = 1 - Math.pow(1 - p, 3);
      numeroEl.textContent = Math.round(a + (b - a) * e).toLocaleString(TESTI.numeri);
      if (p < 1) requestAnimationFrame(passo); else valoreMostrato = b;
    };
    requestAnimationFrame(passo);
  };
  const aggiornaContatore = async () => {
    if (!contatoreAttivo) return;
    try {
      const n = await leggiConteggio();
      if (n < SOGLIA_CONTATORE) return;
      sezioneContatore.classList.add("pronto");
      animaNumero(valoreMostrato, n);
    } catch {}
  };
  aggiornaContatore();
  if (contatoreAttivo) setInterval(() => { if (!document.hidden) aggiornaContatore(); }, 60000);

  // Stato "iscritto": campo bloccato + bottone che si illumina
  const mostraIscritto = (form, esito, email, giaIscritto) => {
    const campo = form.querySelector("input[type=email]");
    const tasto = form.querySelector("button");
    if (email) campo.value = email;
    campo.disabled = true;
    tasto.disabled = true;
    tasto.classList.add("iscritto");
    tasto.textContent = giaIscritto ? TESTI.giaTasto : TESTI.iscritto;
    esito.textContent = giaIscritto ? TESTI.gia : TESTI.dentro;
    esito.classList.add("visibile");
  };

  const forms = [["form-hero", "esito-hero"], ["form-sezione", "esito-sezione"]]
    .map(([f, e]) => [document.getElementById(f), document.getElementById(e)]).filter(([f, e]) => f && e);

  const iscrittoSuTutti = (email, giaIscritto) => forms.forEach(([f, e]) => mostraIscritto(f, e, email, giaIscritto));

  // Già iscritto da questo browser: mostra subito lo stato illuminato
  if (leggiLocale("nexus_iscritto") === "true") iscrittoSuTutti(leggiLocale("nexus_email") || "", true);

  forms.forEach(([form, esito]) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const campo = form.querySelector("input[type=email]");
      const tasto = form.querySelector("button");
      const email = campo.value.trim();
      if (!email) return;
      tasto.disabled = true; tasto.textContent = TESTI.attimo;

      const stato = await registraUnico(email);

      if (stato === "esistente") {
        // Email già in lista: non la reinvio e non la conto due volte
        salvaLocale("nexus_iscritto", "true"); salvaLocale("nexus_email", email);
        iscrittoSuTutti(email, true);
        return;
      }

      // Email nuova (o contatore non attivo): prima MailerLite, Formspree solo come riserva
      // (o sempre, se AVVISO_FORMSPREE e' true)
      let andata = mailerliteAttivo ? await iscriviMailerlite(email) : false;
      if (!andata || AVVISO_FORMSPREE) {
        try {
          const r = await fetch(form.action, { method: form.method, body: new FormData(form), headers: { Accept: "application/json" } });
          andata = andata || r.ok;
        } catch {}
      }
      if (!andata) {
        tasto.disabled = false; tasto.textContent = TESTI.riprova;
        esito.textContent = TESTI.errore;
        esito.classList.add("visibile");
        return;
      }
      salvaLocale("nexus_iscritto", "true"); salvaLocale("nexus_email", email);
      iscrittoSuTutti(email, false);
      aggiornaContatore();
    });
  });

  const tela = document.getElementById("disco");
  if (tela) {
  const ctx = tela.getContext("2d");
  let caso = 11;
  const r = () => ((caso = (caso * 16807) % 2147483647) / 2147483647);
  const particelle = Array.from({ length: innerWidth < 700 ? 300 : 520 }, () => ({ a: r() * Math.PI * 2, d: 0.2 + r() ** 0.7 * 0.8, v: 0.18 + r() * 0.5,
    g: 0.5 + r() * 1.7, l: 0.3 + r() * 0.7, t: r(), x: 0, y: 0, ox: 0, oy: 0, vx: 0, vy: 0 }));
  let mx = 0, my = 0, tx = 0, ty = 0;
  // il puntatore: sposta un po' tutto il disco e allontana le particelle vicine
  let px = -9999, py = -9999;
  addEventListener("pointermove", (e) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2;
    const b = tela.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; });
  // "risucchio" (0 → 1) lo scrive movimento.js mentre scorri la prima schermata: il disco gira piu' veloce,
  // si gira verso di te, le particelle cadono dentro e il cerchio cresce fino a coprire lo schermo
  let giro = 0, prima = 0;

  // giocare col disco (solo nella prima schermata, non sul modulo e sui link):
  // - clic veloce: un'onda d'urto spara via le palline dal punto del clic, poi tornano al loro posto;
  // - tieni premuto: il buco nero le aspira e si gonfia; lasci, ed esplodono fuori;
  // - scrivendo l'email il disco accelera; quando premi il tasto fa un lampo e le risucchia (ti "prende" nella lista)
  let presa = 0, tenendo = false, giu = 0, gx = 0, gy = 0, mosso = 0, carica = 0, lampo = 0;
  const onde = [];
  let centroX = innerWidth / 2, centroY = innerHeight * 0.42, telaX = 0, telaY = 0;   // dove sta il buco nero sullo schermo (lo aggiorna disegna)
  const apertura = tela.closest(".apertura");
  const interattivo = (el) => el.closest("input, button, a, form, label");
  apertura?.addEventListener("pointerdown", (e) => {
    if (piano || e.button > 0 || interattivo(e.target)) return;
    const b = tela.getBoundingClientRect();
    tenendo = true; giu = performance.now(); gx = e.clientX - b.left; gy = e.clientY - b.top; mosso = 0;
  });
  addEventListener("pointermove", (e) => { if (tenendo) mosso += Math.abs(e.movementX || 0) + Math.abs(e.movementY || 0); });
  const lascia = () => {
    if (!tenendo) return;
    tenendo = false;
    if (performance.now() - giu < 260 && mosso < 12) onde.push({ x: gx, y: gy, f: 42, centro: false });
    else if (presa > 0.15) onde.push({ f: 10 + 26 * presa, centro: true });
  };
  addEventListener("pointerup", lascia);
  addEventListener("pointercancel", () => { tenendo = false; });
  addEventListener("scroll", () => { if (tenendo && performance.now() - giu < 300) tenendo = false; }, { passive: true });
  document.querySelectorAll(".apertura .campo-email").forEach((c) => c.addEventListener("input", () => { carica = Math.min(1, carica + 0.18); }));
  document.querySelectorAll(".apertura form").forEach((f) => f.addEventListener("submit", () => { lampo = 1; }));
  const inizio = performance.now();
  // i colori si rileggono solo durante un cambio di tema (anche quello sfumato), non a ogni fotogramma
  let palette = [], fondo = "", rileggiFino = 0;
  const aggiornaPalette = () => { const c = getComputedStyle(radice);
    palette = ["--iri-a", "--iri-b", "--iri-c", "--testo"].map((k) => c.getPropertyValue(k).trim());
    fondo = c.getPropertyValue("--notte").trim(); };
  aggiornaPalette();
  let visibile = true, inCorso = false;
  const avvia = () => { if (!inCorso && visibile && !document.hidden) { inCorso = true; requestAnimationFrame(disegna); } };
  new MutationObserver(() => { rileggiFino = performance.now() + 900; aggiornaPalette(); if (piano) requestAnimationFrame(disegna); })
    .observe(radice, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: light)").addEventListener?.("change", aggiornaPalette);
  if ("IntersectionObserver" in window) new IntersectionObserver(([v]) => { visibile = v.isIntersecting; avvia(); }).observe(tela);
  document.addEventListener("visibilitychange", avvia);
  function disegna(adesso) {
    inCorso = false;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = tela.clientWidth, h = tela.clientHeight;
    if (tela.width !== Math.round(w * dpr)) { tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (adesso < rileggiFino) aggiornaPalette();
    const t = piano ? 4 : Math.max(0, (adesso - inizio) / 1000);
    const s = piano ? 0 : Math.min(1, Math.max(0, window.__risucchio || 0)), s3 = s * s * s;
    const tenuto = tenendo && adesso - giu > 160;
    presa += ((tenuto ? 1 : 0) - presa) * (tenuto ? 0.035 : 0.2);
    carica *= 0.985; lampo *= 0.965;
    const aspira = Math.max(presa, lampo * 0.9);
    giro += Math.min(0.05, Math.max(0, t - prima)) * (1 + 9 * s * s + 6 * aspira + 4 * carica); prima = t;
    mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
    const arrivo = piano ? 1 : Math.min(1, t / 2.2), stringi = 1 + 1.6 * (1 - arrivo) ** 3;
    const cx = w / 2 + mx * 18 * (1 - s), cy = h * (0.42 + 0.08 * s) + my * 10 * (1 - s), rx = Math.min(w * 0.62, 760), ry = rx * (0.17 + my * 0.02 + 0.55 * s);
    const vicino = 130;
    { const bb = tela.getBoundingClientRect(); telaX = bb.left; telaY = bb.top; centroX = bb.left + cx; centroY = bb.top + cy; }
    const scuro = (fondo.startsWith("#") ? parseInt(fondo.slice(1, 3), 16) : +(fondo.match(/\d+/) || [255])[0]) < 60;
    ctx.globalCompositeOperation = scuro ? "lighter" : "source-over";
    // le onde d'urto: una spinta alle palline, piu' forte vicino al punto di partenza
    for (const o of onde.splice(0)) {
      const ox = o.centro ? cx : o.x, oy = o.centro ? cy : o.y, raggioOnda = o.centro ? 9999 : 520;
      for (const p of particelle) {
        const dx = p.x - ox, dy = p.y - oy, dist = Math.hypot(dx, dy) || 1;
        if (dist > raggioOnda) continue;
        const f = o.centro ? o.f * (0.6 + p.t * 0.8) : o.f * (1 - dist / raggioOnda) ** 1.4;
        p.vx += (dx / dist) * f; p.vy += (dy / dist) * f;
      }
    }
    for (const p of particelle) {
      const ang = p.a + (piano ? t : giro) * p.v * (1.25 - p.d) * 0.9 + (1 - arrivo) * 3;
      const d = p.d * stringi * (1 - 0.7 * s) * (1 - 0.7 * aspira);
      let x = cx + Math.cos(ang) * rx * d, y = cy + Math.sin(ang) * ry * d;
      const dx = x - px, dy = y - py, q = dx * dx + dy * dy;
      if (q < vicino * vicino && q > 0.01) { const dist = Math.sqrt(q), f = (1 - dist / vicino) ** 2 * 46; x += (dx / dist) * f; y += (dy / dist) * f; }
      // la molla che riporta ogni pallina sul disco dopo una spinta
      p.vx = (p.vx - p.ox * 0.035) * 0.9; p.vy = (p.vy - p.oy * 0.035) * 0.9; p.ox += p.vx; p.oy += p.vy;
      x += p.ox; y += p.oy; p.x = x; p.y = y;
      if (p.attesa) continue;   // un posto tenuto per una scintilla che sta ancora arrivando
      const dietro = Math.sin(ang) < 0;
      ctx.globalAlpha = Math.max(0, Math.min(1, arrivo * (0.35 + p.l * 0.65) * (dietro ? 0.5 : 1) * (1.35 - p.d * 0.7)));
      ctx.fillStyle = p.colore !== undefined ? palette[p.colore] : p.d < 0.36 ? palette[3] : palette[Math.floor(p.t * 2.999)];
      ctx.beginPath(); ctx.arc(x, y, p.g * (dietro ? 0.9 : 1.25), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    const respiro = 0.5 + 0.5 * Math.sin(t * 1.2), raggio = (26 + 3 * respiro + 16 * presa + 12 * lampo + 4 * carica) * arrivo + s3 * Math.hypot(w, h);
    ctx.globalAlpha = 1;
    const anello = ctx.createLinearGradient(cx - raggio, cy - raggio, cx + raggio, cy + raggio);
    anello.addColorStop(0, palette[0]); anello.addColorStop(0.5, palette[1]); anello.addColorStop(1, palette[2]);
    ctx.shadowColor = palette[1]; ctx.shadowBlur = 26 + 14 * respiro + 30 * presa + 60 * lampo + 20 * carica;
    ctx.fillStyle = fondo;
    ctx.strokeStyle = anello; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, raggio, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    if (!piano) avvia();
  }
  if (piano) requestAnimationFrame(disegna); else avvia();

  // ---------- le scintille: cliccando in qualsiasi punto del sito nascono delle palline che restano li';
  // quando torni su alla prima schermata volano tutte verso il buco nero e ci cadono dentro ----------
  if (!piano && apertura) {
    const strato = document.createElement("canvas");
    strato.setAttribute("aria-hidden", "true");
    strato.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8";
    document.body.append(strato);
    const c2 = strato.getContext("2d");
    const scintille = [];
    let gira = false, ultimoScroll = scrollY;
    const muovi = () => { if (!gira && scintille.length) { gira = true; requestAnimationFrame(passo); } };
    document.addEventListener("click", (e) => {
      if (e.target.closest("a, button, input, textarea, select, label, summary, .apertura") || getSelection()?.toString()) return;
      if (!scintille.length) ultimoScroll = scrollY;
      const quante = 8 + Math.floor(Math.random() * 5);
      for (let i = 0; i < quante && scintille.length < 160; i++) {
        const ang = Math.random() * Math.PI * 2, vel = 1.5 + Math.random() * 5;
        scintille.push({ x: e.clientX, y: e.clientY + scrollY, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
          g: 1 + Math.random() * 1.8, c: Math.floor(Math.random() * 4), fase: Math.random() * 6.28, raggio: Math.sqrt(Math.random()), quota: 0.2 + Math.random() * 0.55 });
      }
      muovi();
    });
    addEventListener("scroll", muovi, { passive: true });
    // un posto nuovo sul disco, del colore della scintilla; oltre un certo numero si riusano i posti piu' vecchi
    const aggiunte = [];
    // ogni colore ha la sua zona del disco (un quarto di giro); le scintille dello stesso colore si mettono in fila li',
    // alla stessa distanza dei loro simili (le bianche vicino al centro, come quelle del disco)
    function postoSulDisco(colore, k, n) {
      let q;
      if (aggiunte.length >= 260) { q = aggiunte.shift(); }
      else { q = { a: 0, d: 0, v: 0, g: 0, l: 0, t: 0, x: centroX - telaX, y: centroY - telaY, ox: 0, oy: 0, vx: 0, vy: 0 }; particelle.push(q); }
      const d = colore === 3 ? 0.24 + Math.random() * 0.1 : 0.45 + Math.random() * 0.45;
      Object.assign(q, { a: colore * Math.PI / 2 + (k / Math.max(1, n)) * Math.PI * 0.45, d, v: 0.3,
        g: 0.8 + Math.random() * 1.4, l: 0.7 + Math.random() * 0.3, colore, attesa: 1 });
      aggiunte.push(q);
      return q;
    }
    // le palline hanno quattro momenti: ferme nella pagina dove le hai create; "binario" quando risali: scorrono lungo i
    // bordi di scritte e riquadri (salgono un lato, in cima saltano al bordo di sotto del pezzo sopra), solo mentre
    // scorri; "sale" se sopra non c'e' piu' niente (restano con te); "disco" quando torni alla prima schermata: in fila,
    // per colore, ognuna va al suo posto sul disco
    const curva = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    // i bordi: i rettangoli delle cose della pagina (in coordinate della pagina), un po' allargati
    let bordi = [], bordiQuando = -1e9;
    function prendiBordi(adesso) {
      if (adesso - bordiQuando < 600) return;
      bordiQuando = adesso;
      const m = 9;
      bordi = [...document.querySelectorAll("main h2, main h3, main p, main li, main .modo, main table, main img, main .bottone, main summary, main input, footer p")]
        .filter((el) => !el.closest(".apertura, .nastro"))
        .map((el) => el.getBoundingClientRect())
        .filter((r) => r.width > 24 && r.height > 8)
        .map((r) => ({ x: r.left - m, y: r.top + scrollY - m, w: r.width + 2 * m, h: r.height + 2 * m }));
    }
    // un punto del bordo: t parte dall'angolo in alto a sinistra e gira in senso orario
    function punto(r, t) {
      const P = 2 * (r.w + r.h); t = ((t % P) + P) % P;
      if (t < r.w) return [r.x + t, r.y];
      if (t < r.w + r.h) return [r.x + r.w, r.y + t - r.w];
      if (t < 2 * r.w + r.h) return [r.x + r.w - (t - r.w - r.h), r.y + r.h];
      return [r.x, r.y + r.h - (t - 2 * r.w - r.h)];
    }
    // sale il lato piu' vicino: sul lato sinistro in senso orario (fino all'angolo in alto a sinistra),
    // sul destro al contrario (fino all'angolo in alto a destra); da sotto si va verso il lato piu' vicino
    function saliSu(p, r, px, py) {
      const x = Math.max(r.x, Math.min(r.x + r.w, px)), y = Math.max(r.y, Math.min(r.y + r.h, py));
      const d = [y - r.y, r.x + r.w - x, r.y + r.h - y, x - r.x], lato = d.indexOf(Math.min(...d));
      if (lato === 0) return false;
      const P = 2 * (r.w + r.h);
      if (lato === 1) { p.t = r.w + (y - r.y); p.dir = -1; p.fine = r.w; }
      else if (lato === 3) { p.t = 2 * r.w + r.h + (r.y + r.h - y); p.dir = 1; p.fine = P; }
      else { p.t = r.w + r.h + (r.x + r.w - x); const sx = x < r.x + r.w / 2; p.dir = sx ? 1 : -1; p.fine = sx ? P : r.w; }
      p.r = r; p.modo = "binario";
      return true;
    }
    // salta al pezzo sopra: quello il cui bordo di sotto e' piu' vicino all'angolo dove e' arrivata
    function salta(p, cx, cy) {
      let meglio = null, voto = 1e9;
      for (const r of bordi) {
        // solo pezzi il cui bordo di sotto e' sullo schermo: niente salti fuori vista
        if (r === p.r || r.y + r.h > cy - 2 || r.y + r.h - scrollY < innerHeight * p.quota * 0.6) continue;
        const dx = cx < r.x ? r.x - cx : cx > r.x + r.w ? cx - r.x - r.w : 0, v = (cy - r.y - r.h) + dx * 0.7;
        if (v < voto) { voto = v; meglio = r; }
      }
      if (!meglio) { if (!bordi.some((r) => r.y + r.h < cy - 2)) p.modo = "sale"; return; }
      saliSu(p, meglio, Math.max(meglio.x, Math.min(meglio.x + meglio.w, cx)), meglio.y + meglio.h);
    }
    function entraNelBinario(p) {
      let meglio = null, dist = 1e9;
      for (const r of bordi) {
        const dx = Math.max(r.x - p.x, 0, p.x - r.x - r.w), dy = Math.max(r.y - p.y, 0, p.y - r.y - r.h), d = Math.hypot(dx, dy);
        if (d < dist) { dist = d; meglio = r; }
      }
      p.sx = p.x; p.sy = p.y - scrollY; p.svx = 0; p.svy = 0;
      if (!meglio) { p.modo = "sale"; return; }
      if (!saliSu(p, meglio, p.x, p.y)) salta(p, p.x, meglio.y);
    }
    function portaACasa(adesso, h) {
      const via = scintille.filter((p) => p.modo !== "disco");
      if (!via.length) return;
      via.forEach((p) => { if (!p.modo) { p.sx = p.x; p.sy = p.y - scrollY; } p.sy = Math.max(-160, Math.min(h + 160, p.sy)); });
      via.sort((a, b) => a.c - b.c || a.sy - b.sy);
      const quanti = [0, 0, 0, 0], totali = [0, 0, 0, 0];
      via.forEach((p) => totali[p.c]++);
      via.forEach((p, k) => { p.modo = "disco"; p.parte = adesso + k * 22; p.ax = p.sx; p.ay = p.sy; p.posto = postoSulDisco(p.c, quanti[p.c]++, totali[p.c]); });
    }
    // ogni pallina tira verso un punto (con una molla morbida): cosi' la strada e' sempre fluida
    const tira = (p, tx, ty, forza, attrito) => { p.svx = (p.svx + (tx - p.sx) * forza) * attrito; p.svy = (p.svy + (ty - p.sy) * forza) * attrito; p.sx += p.svx; p.sy += p.svy; };
    function passo(adesso) {
      gira = false;
      const dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
      if (strato.width !== Math.round(w * dpr) || strato.height !== Math.round(h * dpr)) { strato.width = Math.round(w * dpr); strato.height = Math.round(h * dpr); }
      c2.setTransform(dpr, 0, 0, dpr, 0, 0);
      c2.clearRect(0, 0, w, h);
      const scuro = (fondo.startsWith("#") ? parseInt(fondo.slice(1, 3), 16) : +(fondo.match(/\d+/) || [255])[0]) < 60;
      c2.globalCompositeOperation = scuro ? "lighter" : "source-over";
      // a casa quando la prima schermata e' tornata (il buco nero non e' piu' gonfio)
      const casa = (window.__risucchio || 0) < 0.3;
      const mosso = scrollY - ultimoScroll; ultimoScroll = scrollY;
      if (mosso < 0) prendiBordi(adesso);
      if (casa) portaACasa(adesso, h);
      for (let i = scintille.length - 1; i >= 0; i--) {
        const p = scintille[i];
        let sx, sy;
        if (!p.modo && mosso < 0) entraNelBinario(p);
        if (p.modo === "binario") {
          // avanza lungo il bordo solo mentre risali (piu' svelta della pagina, cosi' resta sullo schermo)
          // non scappa in alto: avanza solo se il suo punto e' ancora nella parte bassa dello schermo
          if (mosso < 0 && punto(p.r, p.t)[1] - scrollY > h * p.quota) {
            p.t += p.dir * -mosso * 1.3;
            if ((p.dir > 0 && p.t >= p.fine) || (p.dir < 0 && p.t <= p.fine)) {
              const [cx, cy] = punto(p.r, p.fine);
              salta(p, cx, cy);
            }
          }
          if (p.modo === "binario") {
            const [tx, ty] = punto(p.r, p.t);
            tira(p, tx, ty - scrollY, 0.16, 0.62);
          }
          sx = p.sx; sy = p.sy;
        } else if (p.modo === "sale") {
          sx = p.sx; sy = p.sy;
        } else if (p.modo === "disco") {
          if (adesso < p.parte) { sx = p.ax; sy = p.ay; }
          else {
            const t = Math.min(1, (adesso - p.parte) / 1100), e = curva(t), q = p.posto;
            if (t >= 1) { q.attesa = 0; scintille.splice(i, 1); continue; }
            sx = p.ax + (telaX + q.x - p.ax) * e; sy = p.ay + (telaY + q.y - p.ay) * e;
          }
        } else {
          // ferma dove e' nata, con un piccolo galleggiare
          p.vx *= 0.92; p.vy *= 0.92; p.x += p.vx; p.y += p.vy;
          sx = p.x + Math.sin(adesso / 900 + p.fase) * 3; sy = p.y - scrollY + Math.cos(adesso / 1100 + p.fase) * 3;
        }
        if (sy < -20 || sy > h + 20) continue;
        c2.globalAlpha = 0.85;
        c2.fillStyle = palette[p.c];
        c2.beginPath(); c2.arc(sx, sy, p.g, 0, Math.PI * 2); c2.fill();
      }
      c2.globalAlpha = 1; c2.globalCompositeOperation = "source-over";
      // si continua a disegnare finche' ci sono scintille (in pagina ferma basta muoverle quando galleggiano)
      if (scintille.length) muovi();
    }
  }

  }

  if (!piano && "IntersectionObserver" in window) {
    const sotto = [...document.querySelectorAll(".entra")].filter((el) => el.getBoundingClientRect().top > innerHeight);
    radice.classList.add("pronto");
    document.querySelectorAll(".entra").forEach((el) => { if (!sotto.includes(el)) el.classList.add("vista"); });
    const osserva = new IntersectionObserver((voci) => voci.forEach((v) => {
      if (v.isIntersecting) { v.target.classList.add("vista"); osserva.unobserve(v.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    sotto.forEach((el, i) => { el.style.setProperty("--ritardo", `${(i % 3) * 70}ms`); osserva.observe(el); });
  }

  const voci = new Map([...document.querySelectorAll(".voci a")].map((a) => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window) {
    const spia = new IntersectionObserver((es) => es.forEach((e) => {
      const a = voci.get(e.target.id); if (!a) return;
      a.classList.toggle("attiva", e.isIntersecting);
      if (e.isIntersecting) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    }), { rootMargin: "-45% 0px -50% 0px" });
    voci.forEach((_, id) => { const sez = document.getElementById(id); if (sez) spia.observe(sez); });
  }

  // Copia l'email dei contatti (niente mailto: senza un programma di posta apriva app a caso)
  const copia = document.getElementById("copia");
  copia?.addEventListener("click", async () => {
    const testo = document.getElementById("indirizzo").textContent.trim();
    let ok = false;
    try { await navigator.clipboard.writeText(testo); ok = true; } catch {
      const r = document.createRange(); r.selectNodeContents(document.getElementById("indirizzo"));
      getSelection().removeAllRanges(); getSelection().addRange(r); ok = document.execCommand?.("copy");
    }
    copia.textContent = ok ? TESTI.copiata : TESTI.selezionata;
    setTimeout(() => { copia.textContent = TESTI.copia; }, 2200);
  });

  const testata = document.querySelector(".testata");
  const scorri = () => testata.classList.toggle("scesa", scrollY > 8);
  addEventListener("scroll", scorri, { passive: true }); scorri();

  document.querySelectorAll("details").forEach((d) => {
    const titolo = d.querySelector("summary"); let anim = null;
    titolo.addEventListener("click", (e) => {
      if (piano || !d.animate) return;
      e.preventDefault();
      const da = d.offsetHeight, apri = !d.open || d.dataset.chiudendo;
      if (anim) anim.cancel();
      d.style.overflow = "hidden";
      let a;
      if (apri) { d.open = true; delete d.dataset.chiudendo; a = d.offsetHeight; }
      else { d.dataset.chiudendo = "1"; a = titolo.offsetHeight + (d.offsetHeight - d.clientHeight); }
      anim = d.animate({ height: [`${da}px`, `${a}px`] }, { duration: 380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      anim.onfinish = () => { if (!apri) { d.open = false; delete d.dataset.chiudendo; } d.style.overflow = ""; anim = null; };
    });
  });

  // Versione dell'app: letta dall'ultima release su GitHub (con quella scritta nella pagina come riserva)
  const versione = document.getElementById("versione");
  if (versione) {
    const metti = (v) => { if (/^\d+\.\d+(\.\d+)?$/.test(v)) versione.textContent = v; };
    let salvata = null; try { salvata = sessionStorage.getItem("nexus-versione"); } catch {}
    if (salvata) metti(salvata);
    else fetch("https://api.github.com/repos/sasvi31-1-1/nexus-ai/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? r.json() : null)).then((d) => { const v = String(d?.tag_name ?? "").replace(/^[^\d]*/, ""); metti(v); try { sessionStorage.setItem("nexus-versione", v); } catch {} })
      .catch(() => {});
  }
})();
