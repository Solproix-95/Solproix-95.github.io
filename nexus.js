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
  const ctx = tela.getContext("2d");
  let caso = 11;
  const r = () => ((caso = (caso * 16807) % 2147483647) / 2147483647);
  const particelle = Array.from({ length: innerWidth < 700 ? 300 : 520 }, () => ({ a: r() * Math.PI * 2, d: 0.2 + r() ** 0.7 * 0.8, v: 0.18 + r() * 0.5,
    g: 0.5 + r() * 1.7, l: 0.3 + r() * 0.7, t: r() }));
  let mx = 0, my = 0, tx = 0, ty = 0;
  addEventListener("pointermove", (e) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2; });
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
    mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
    const arrivo = piano ? 1 : Math.min(1, t / 2.2), stringi = 1 + 1.6 * (1 - arrivo) ** 3;
    const cx = w / 2 + mx * 18, cy = h * 0.42 + my * 10, rx = Math.min(w * 0.62, 760), ry = rx * (0.17 + my * 0.02);
    for (const p of particelle) {
      const ang = p.a + t * p.v * (1.25 - p.d) * 0.9 + (1 - arrivo) * 3;
      const d = p.d * stringi;
      const x = cx + Math.cos(ang) * rx * d, y = cy + Math.sin(ang) * ry * d;
      const dietro = Math.sin(ang) < 0;
      ctx.globalAlpha = Math.max(0, Math.min(1, arrivo * p.l * (dietro ? 0.28 : 0.75) * (1.15 - p.d)));
      ctx.fillStyle = p.d < 0.36 ? palette[3] : palette[Math.floor(p.t * 2.999)];
      ctx.beginPath(); ctx.arc(x, y, p.g * (dietro ? 0.75 : 1), 0, Math.PI * 2); ctx.fill();
    }
    const respiro = 0.5 + 0.5 * Math.sin(t * 1.2), raggio = (26 + 3 * respiro) * arrivo;
    ctx.globalAlpha = 1;
    const anello = ctx.createLinearGradient(cx - raggio, cy - raggio, cx + raggio, cy + raggio);
    anello.addColorStop(0, palette[0]); anello.addColorStop(0.5, palette[1]); anello.addColorStop(1, palette[2]);
    ctx.shadowColor = palette[1]; ctx.shadowBlur = 26 + 14 * respiro;
    ctx.fillStyle = fondo;
    ctx.strokeStyle = anello; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, raggio, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    if (!piano) avvia();
  }
  if (piano) requestAnimationFrame(disegna); else avvia();

  const arco = document.getElementById("arco"), pianeta = document.getElementById("pianeta"), percento = document.getElementById("percento");
  let orbitaVisibile = false, orbitaInCorso = false;
  const avviaOrbita = () => { if (!orbitaInCorso && orbitaVisibile && !document.hidden) { orbitaInCorso = true; requestAnimationFrame(orbita); } };
  function orbita(adesso) {
    orbitaInCorso = false;
    const f = piano ? 0.35 : 0.12 + 0.6 * (0.5 - 0.5 * Math.cos(adesso / 2600));
    arco.setAttribute("stroke-dashoffset", (276.5 * (1 - f)).toFixed(1));
    const ang = -Math.PI / 2 + f * Math.PI * 2;
    pianeta.setAttribute("cx", (60 + 44 * Math.cos(ang)).toFixed(1)); pianeta.setAttribute("cy", (60 + 44 * Math.sin(ang)).toFixed(1));
    percento.textContent = `${Math.round(f * 100)}%`;
    if (!piano) avviaOrbita();
  }
  if (piano || !("IntersectionObserver" in window)) { orbitaVisibile = true; requestAnimationFrame(orbita); }
  else {
    new IntersectionObserver(([v]) => { orbitaVisibile = v.isIntersecting; avviaOrbita(); }).observe(arco.ownerSVGElement);
    document.addEventListener("visibilitychange", avviaOrbita);
  }

  // Video: parte da solo (muto) quando entra nello schermo e si ferma quando esce.
  // Se chi visita preferisce meno animazioni, resta fermo finché non preme play.
  const video = document.getElementById("video-nexus");
  if (video && !piano && "IntersectionObserver" in window) {
    let toccato = false;
    video.addEventListener("pause", () => { if (!video.dataset.auto) toccato = true; delete video.dataset.auto; });
    new IntersectionObserver(([v]) => {
      if (v.isIntersecting && !toccato) video.play().catch(() => {});
      else if (!v.isIntersecting && !video.paused) { video.dataset.auto = "1"; video.pause(); }
    }, { threshold: 0.45 }).observe(video);
  }

  document.querySelectorAll(".cella").forEach((c) => c.addEventListener("pointermove", (e) => {
    const b = c.getBoundingClientRect();
    c.style.setProperty("--x", `${e.clientX - b.left}px`); c.style.setProperty("--y", `${e.clientY - b.top}px`);
  }));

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
})();
