// Le animazioni del sito di Nexus, poche e semplici (GSAP + ScrollTrigger, scorrimento morbido con Lenis):
// il titolo che compare, le schermate dell'app che cambiano mentre scorri, i riquadri che entrano.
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
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -72 } });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
  }

  // ---------- prima schermata: il titolo compare, poi si allontana scorrendo ----------
  const apertura = document.querySelector("[data-scena='apertura']");
  if (apertura) {
    const righe = apertura.querySelectorAll(".titolo-apertura .riga");
    const entra = () => {
      gsap.from(righe, { yPercent: 30, autoAlpha: 0, duration: LENTA, ease: CURVA, stagger: 0.12 });
      gsap.from(apertura.querySelectorAll(".etichetta, .sotto, .azioni"), { y: 16, autoAlpha: 0, duration: MEDIA, ease: CURVA, stagger: 0.08, delay: 0.3 });
    };
    document.fonts?.ready ? document.fonts.ready.then(entra) : entra();
    gsap.to(apertura.querySelector(".gabbia"), { yPercent: -12, autoAlpha: 0.15, ease: "none",
      scrollTrigger: { trigger: apertura, start: "top top", end: "bottom top", scrub: true } });
  }

  // ---------- l'app: resta ferma e scorre tra le schermate, con la spiegazione sotto ----------
  const scena = document.querySelector("[data-scena='app']");
  if (scena) {
    const foto = [...scena.querySelectorAll(".app-foto")], passi = [...scena.querySelectorAll(".app-passo")];
    gsap.set(foto.slice(1), { autoAlpha: 0 });
    gsap.set(passi, { autoAlpha: 0, y: 26 });
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut" },
      scrollTrigger: { trigger: scena, start: "top top", end: () => "+=" + innerHeight * 2.4, pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true } });
    tl.to(passi[0], { autoAlpha: 1, y: 0, duration: 0.4 });
    for (let i = 1; i < foto.length; i++) {
      tl.to(passi[i - 1], { autoAlpha: 0, y: -20, duration: 0.35 }, "+=0.45")
        .to(foto[i], { autoAlpha: 1, duration: 0.5 }, "<")
        .to(passi[i], { autoAlpha: 1, y: 0, duration: 0.4 }, "-=0.25");
    }
    tl.to({}, { duration: 0.4 });
  }

  // ---------- le celle entrano a gruppi ----------
  gsap.utils.toArray(".celle").forEach((g) => gsap.from(g.querySelectorAll(".cella"), { y: 24, autoAlpha: 0, duration: MEDIA, ease: CURVA, stagger: 0.07,
    scrollTrigger: { trigger: g, start: "top 85%" } }));

  // ---------- le card dei tre modi entrano con un taglio che si apre ----------
  gsap.utils.toArray(".modo").forEach((m, i) => {
    gsap.from(m, { clipPath: "polygon(0 100%, 100% 100%, 100% 100%, 0 100%)", autoAlpha: 0, y: 24,
      duration: MEDIA, ease: CURVA, delay: i * 0.08,
      scrollTrigger: { trigger: m, start: "top 85%" } });
  });

  // le misure cambiano quando arrivano font e immagini: si ricalcola
  addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
