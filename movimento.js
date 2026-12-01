// Le animazioni legate allo scorrimento del sito di Nexus (GSAP + ScrollTrigger + SplitText, scorrimento morbido con Lenis).
// Le librerie sono copiate in /lib (nessuna richiesta a siti esterni). Se mancano, o se chi visita preferisce meno
// movimento (niente classe "movimento" su <html>), la pagina resta ferma e si legge tutta lo stesso.
// Regole del movimento (durate, curve) in DESIGN.md → "Movimento".
(() => {
  const radice = document.documentElement;
  const { gsap, ScrollTrigger, SplitText, Lenis } = window;
  if (!radice.classList.contains("movimento") || !gsap || !ScrollTrigger) { radice.classList.remove("movimento"); return; }
  gsap.registerPlugin(ScrollTrigger, ...(SplitText ? [SplitText] : []));
  radice.classList.add("gsap-pronto");

  // le curve e le durate del design system
  const CURVA = "expo.out", LENTA = 1.2, MEDIA = 0.8;

  // ---------- scorrimento morbido ----------
  if (Lenis) {
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -72 } });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  const mm = gsap.matchMedia();

  // ---------- prima schermata: il titolo entra lettera per lettera, poi si allontana scorrendo ----------
  const apertura = document.querySelector("[data-scena='apertura']");
  if (apertura) {
    const righe = apertura.querySelectorAll(".titolo-apertura .riga");
    const entra = () => {
      if (SplitText) {
        // il titolo intero resta leggibile per i lettori di schermo; le lettere divise sono solo grafica
        const h1 = apertura.querySelector(".titolo-apertura");
        h1.setAttribute("aria-label", [...righe].map((r) => r.textContent.trim()).join(" "));
        righe.forEach((r) => r.setAttribute("aria-hidden", "true"));
        const sp = SplitText.create(righe, { type: "chars", mask: "chars", aria: "none" });
        gsap.from(sp.chars, { yPercent: 115, duration: LENTA, ease: CURVA, stagger: 0.028, delay: 0.1 });
      } else gsap.from(righe, { y: 40, autoAlpha: 0, duration: LENTA, ease: CURVA, stagger: 0.12 });
      gsap.from(apertura.querySelectorAll(".etichetta, .sotto, .azioni, .garanzie, .scendi"), { y: 24, autoAlpha: 0, duration: MEDIA, ease: CURVA, stagger: 0.08, delay: 0.45 });
    };
    document.fonts?.ready ? document.fonts.ready.then(entra) : entra();
    gsap.to(apertura.querySelector(".gabbia"), { yPercent: -12, autoAlpha: 0.15, ease: "none",
      scrollTrigger: { trigger: apertura, start: "top top", end: "bottom top", scrub: true } });
    gsap.to("#disco", { scale: 1.35, ease: "none", scrollTrigger: { trigger: apertura, start: "top top", end: "bottom top", scrub: true } });
  }

  // ---------- l'app: si raddrizza in 3D, poi (ferma) scorre tra le schermate ----------
  const scena = document.querySelector("[data-scena='app']");
  if (scena) {
    const finestra = scena.querySelector(".app-finestra");
    const foto = [...scena.querySelectorAll(".app-foto")], passi = [...scena.querySelectorAll(".app-passo")];
    gsap.set(foto.slice(1), { autoAlpha: 0 });
    gsap.set(passi, { autoAlpha: 0, y: 26 });
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut" },
      scrollTrigger: { trigger: scena, start: "top top", end: () => "+=" + innerHeight * 3.4, pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true } });
    tl.fromTo(finestra, { rotateX: 32, scale: 0.74, yPercent: 12 }, { rotateX: 0, scale: 1, yPercent: 0, duration: 1.2, ease: "power2.out" })
      .to(passi[0], { autoAlpha: 1, y: 0, duration: 0.4 }, "-=0.35");
    for (let i = 1; i < foto.length; i++) {
      tl.to(passi[i - 1], { autoAlpha: 0, y: -20, duration: 0.35 }, "+=0.45")
        .fromTo(foto[i], { autoAlpha: 0, scale: 1.04 }, { autoAlpha: 1, scale: 1, duration: 0.6 }, "<")
        .to(passi[i], { autoAlpha: 1, y: 0, duration: 0.4 }, "-=0.25");
    }
    tl.to({}, { duration: 0.4 });
  }

  // ---------- manifesto: le parole si accendono mentre scorri ----------
  const manifesto = document.querySelector("[data-scena='manifesto'] .manifesto-testo");
  if (manifesto && SplitText) {
    // le parole passano dal grigio (--tenue, leggibile) al bianco (--testo): giusto in tutti e due i temi
    const sp = SplitText.create(manifesto, { type: "words", aria: "none" });
    gsap.fromTo(sp.words, { "--accesa": 0 }, { "--accesa": 1, ease: "none", stagger: 0.1,
      scrollTrigger: { trigger: manifesto, start: "top 80%", end: "bottom 40%", scrub: true } });
  }

  // ---------- Locale, Cloud e Code scorrono in orizzontale (solo su schermi larghi) ----------
  const modi = document.querySelector("[data-scena='modi']");
  if (modi) mm.add("(min-width: 861px)", () => {
    const binario = modi.querySelector(".modi-binario");
    const quanto = () => Math.max(0, binario.scrollWidth - innerWidth);
    const tw = gsap.to(binario, { x: () => -quanto(), ease: "none",
      scrollTrigger: { trigger: modi, start: "top top", end: () => "+=" + quanto(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 } });
    modi.querySelectorAll(".modo").forEach((m) => gsap.from(m.querySelectorAll("h3, p, .elenco li"), { y: 30, autoAlpha: 0, stagger: 0.05, duration: MEDIA, ease: CURVA,
      scrollTrigger: { trigger: m, containerAnimation: tw, start: "left 80%" } }));
  });

  // ---------- la striscia dei modelli si piega con la velocità dello scorrimento ----------
  const striscia = document.querySelector(".striscia");
  if (striscia) {
    const piega = gsap.quickTo(striscia, "skewX", { duration: 0.5, ease: "power3" });
    ScrollTrigger.create({ onUpdate: (s) => piega(gsap.utils.clamp(-8, 8, s.getVelocity() / -260)) });
  }

  // ---------- le celle entrano a gruppi ----------
  gsap.utils.toArray(".celle").forEach((g) => gsap.from(g.querySelectorAll(".cella"), { y: 50, autoAlpha: 0, duration: MEDIA, ease: CURVA, stagger: 0.07,
    scrollTrigger: { trigger: g, start: "top 85%" } }));

  // le misure cambiano quando arrivano font e immagini: si ricalcola
  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
