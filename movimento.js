// Le animazioni del sito di Nexus, poche e semplici (GSAP + ScrollTrigger, scorrimento morbido con Lenis):
// il titolo che compare, le forme di palline che cambiano mentre scorri (forme.js), i riquadri che entrano.
// Le librerie sono copiate in /lib (nessuna richiesta a siti esterni). Se mancano, o se chi visita preferisce meno
// movimento (niente classe "movimento" su <html>), la pagina resta ferma e si legge tutta lo stesso.
// Regole del movimento (durate, curve) in DESIGN.md → "Movimento".
(() => {
  const radice = document.documentElement;
  const { gsap, ScrollTrigger, Lenis } = window;
  if (!radice.classList.contains("movimento") || !gsap || !ScrollTrigger) { radice.classList.remove("movimento"); return; }
  gsap.registerPlugin(ScrollTrigger);
  radice.classList.add("gsap-pronto");

  // le curve e le durate del design system
  const CURVA = "expo.out", LENTA = 1.2, MEDIA = 0.8;

  // ---------- scorrimento morbido ----------
  if (Lenis) {
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, anchors: { offset: -72 } });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  // ---------- prima schermata: il titolo entra lettera per lettera; scorrendo il disco "risucchia" tutto ----------
  const apertura = document.querySelector("[data-scena='apertura']");
  if (apertura) {
    const titolo = apertura.querySelector(".titolo-apertura");
    titolo.setAttribute("aria-label", titolo.textContent.trim());
    // ogni lettera in un suo <span> (le parole restano intere per andare a capo)
    titolo.querySelectorAll(".riga").forEach((riga) => {
      riga.setAttribute("aria-hidden", "true");
      riga.innerHTML = riga.textContent.split(" ").map((parola) =>
        `<span style="display:inline-block;white-space:nowrap">${[...parola].map((c) => `<span class="lettera">${c}</span>`).join("")}</span>`).join(" ");
    });
    const lettere = titolo.querySelectorAll(".lettera");
    const entra = () => {
      gsap.from(lettere, { yPercent: 110, rotate: () => gsap.utils.random(-25, 25), autoAlpha: 0, duration: LENTA, ease: CURVA, stagger: 0.035 });
      gsap.from(apertura.querySelectorAll(".etichetta, .sotto, .azioni"), { y: 16, autoAlpha: 0, duration: MEDIA, ease: CURVA, stagger: 0.08, delay: 0.5 });
    };
    document.fonts?.ready ? document.fonts.ready.then(entra) : entra();
    // la prima schermata resta ferma mentre il buco nero cresce e si mangia il testo
    const gabbia = apertura.querySelector(".gabbia");
    gsap.timeline({ scrollTrigger: { trigger: apertura, start: "top top", end: "+=100%", pin: true, pinSpacing: false, scrub: 0.6,
        onUpdate: (st) => { window.__risucchio = st.progress; } } })
      .to(gabbia, { scale: 0.2, rotate: -8, autoAlpha: 0, ease: "power2.in", duration: 0.75 }, 0)
      .to({}, { duration: 0.25 });
  }

  // ---------- il nastro: le parole giganti scorrono da sole, e piu' veloci quando scorri la pagina ----------
  const righe = gsap.utils.toArray(".nastro-riga");
  if (righe.length) {
    const piste = righe.map((r) => ({ el: r.querySelector(".nastro-pista"), verso: +r.dataset.verso, x: 0 }));
    let spinta = 0, siVede = false;
    // le larghezze si misurano solo quando cambiano (leggerle a ogni fotogramma rallentava tutta la pagina)
    const misura = () => piste.forEach((p) => { p.meta = p.el.scrollWidth / 2; });
    misura(); addEventListener("resize", misura); document.fonts?.ready.then(misura);
    new IntersectionObserver(([v]) => { siVede = v.isIntersecting; }).observe(document.querySelector(".nastro"));
    ScrollTrigger.create({ trigger: ".nastro", start: "top bottom", end: "bottom top",
      onUpdate: (st) => { spinta = gsap.utils.clamp(-25, 25, st.getVelocity() / 120); } });
    gsap.ticker.add((_, dt) => {
      if (!siVede) return;
      spinta *= 0.92;
      for (const p of piste) {
        const meta = p.meta;
        p.x += p.verso * (0.06 + Math.abs(spinta) * 0.05) * dt * (spinta < 0 ? -1 : 1);
        if (p.x <= -meta) p.x += meta; if (p.x > 0) p.x -= meta;
        p.el.style.transform = `translate3d(${p.x}px,0,0)`;
      }
    });
  }

  // ---------- l'app: resta ferma e le palline cambiano forma, con la spiegazione sotto ----------
  const scena = document.querySelector("[data-scena='app']");
  if (scena) {
    const giro = { n: 0 }, passi = [...scena.querySelectorAll(".app-passo")];
    gsap.set(passi, { autoAlpha: 0, y: 26 });
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut" },
      scrollTrigger: { trigger: scena, start: "top top", end: () => "+=" + innerHeight * 2.4, pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true } });
    tl.to(passi[0], { autoAlpha: 1, y: 0, duration: 0.4 });
    for (let i = 1; i < passi.length; i++) {
      tl.to(passi[i - 1], { autoAlpha: 0, y: -20, duration: 0.35 }, "+=0.45")
        .to(giro, { n: i, duration: 0.8, ease: "none", onUpdate: () => { window.__forma = giro.n; } }, "<")
        .to(passi[i], { autoAlpha: 1, y: 0, duration: 0.4 }, "-=0.4");
    }
    tl.to({}, { duration: 0.4 });
  }

  // ---------- le card dei modi: entrano appena spuntano dal fondo dello schermo, svelte e a coppie ----------
  gsap.set(".modo", { autoAlpha: 0, y: 30 });
  ScrollTrigger.batch(".modo", { start: "top bottom-=40", once: true,
    onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.5, ease: CURVA, stagger: 0.06, overwrite: true }) });

  // le misure cambiano quando arrivano font e immagini: si ricalcola
  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
