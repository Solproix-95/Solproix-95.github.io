// Migliorie del sito di Nexus, ispirate alle tendenze web 2026: barra di avanzamento
// della lettura, titoli le cui parole entrano una alla volta (tipografia cinetica),
// bottoni magnetici, luce che segue il cursore sulle card e leggero inclinamento 3D
// della demo. Tutto è miglioramento progressivo: se questo file non parte, il sito
// resta com'era. Colori e font non cambiano: restano quelli del design system
// (stile.css, DESIGN.md). Chi preferisce meno movimento (prefers-reduced-motion)
// non vede alcun effetto in più.
(() => {
  const radice = document.documentElement;

  // il foglio di stile delle migliorie (nessuna richiesta a siti esterni, è sul sito)
  const foglio = document.createElement("link");
  foglio.rel = "stylesheet";
  foglio.href = "/migliorie.css";
  document.head.append(foglio);

  // la luce del bottone nasce dove clicchi (le coordinate finiscono in --x e --y, usate da migliorie.css)
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".bottone, .demo-proposte button, .demo-linguette button");
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--x", ((e.clientX - r.left) / r.width) * 100 + "%");
    b.style.setProperty("--y", ((e.clientY - r.top) / r.height) * 100 + "%");
  }, { passive: true });

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const fine = matchMedia("(pointer: fine)").matches;

  // ---------- 1. barra di avanzamento della lettura ----------
  // nei browser nuovi la anima il CSS da solo (animation-timeline: scroll()); questo è solo il ripiego
  if (!CSS.supports("animation-timeline: scroll()")) {
    const barra = document.createElement("div");
    barra.className = "avanzamento";
    barra.setAttribute("aria-hidden", "true");
    document.body.append(barra);
    const aggiorna = () => {
      const massimo = radice.scrollHeight - innerHeight;
      barra.style.transform = `scaleX(${massimo > 0 ? scrollY / massimo : 0})`;
    };
    addEventListener("scroll", aggiorna, { passive: true });
    addEventListener("resize", aggiorna);
    aggiorna();
  }

  // ---------- 2. titoli delle sezioni: le parole entrano una alla volta ----------
  // ogni parola viene avvolta in due span (maschera + parola): il testo resta vero,
  // selezionabile e leggibile dai motori di ricerca. Il serif interno resta com'è.
  const avvolgiParole = (nodo) => {
    [...nodo.childNodes].forEach((figlio) => {
      if (figlio.nodeType === Node.TEXT_NODE) {
        const pezzi = document.createDocumentFragment();
        figlio.textContent.split(/(\s+)/).forEach((pezzo) => {
          if (!pezzo) return;
          if (/^\s+$/.test(pezzo)) { pezzi.append(document.createTextNode(pezzo)); return; }
          const maschera = document.createElement("span");
          maschera.className = "parola";
          const dentro = document.createElement("span");
          dentro.className = "parola-dentro";
          dentro.textContent = pezzo;
          maschera.append(dentro);
          pezzi.append(maschera);
        });
        nodo.replaceChild(pezzi, figlio);
      } else if (figlio.nodeType === Node.ELEMENT_NODE) avvolgiParole(figlio);
    });
  };
  document.querySelectorAll(".titolo-grande, .testa-sezione h2").forEach((t) => {
    avvolgiParole(t);
    t.querySelectorAll(".parola-dentro").forEach((p, i) => p.style.setProperty("--i", i));
    const accendi = () => t.classList.add("titolo-vivo");
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([v], oss) => { if (v.isIntersecting) { accendi(); oss.disconnect(); } },
        { rootMargin: "0px 0px -10%" }).observe(t);
    } else accendi();
  });

  if (!fine) return;

  // ---------- 3. bottoni magnetici (solo mouse o pennino) ----------
  document.querySelectorAll(".bottone").forEach((b) => {
    b.addEventListener("pointerenter", () => { b.style.transition = ""; });
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      const y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      b.style.transform = `translate(${(x * 5).toFixed(1)}px, ${(y * 4).toFixed(1)}px)`;
    });
    b.addEventListener("pointerleave", () => {
      b.style.transition = "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)";
      b.style.transform = "";
    });
  });

  // ---------- 4. luce che segue il cursore sulle card delle funzioni ----------
  document.querySelectorAll(".celle .cella").forEach((c) => {
    const luce = document.createElement("span");
    luce.className = "cella-luce";
    luce.setAttribute("aria-hidden", "true");
    c.append(luce);
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      luce.style.setProperty("--mx", `${e.clientX - r.left}px`);
      luce.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  // ---------- 5. la demo si inclina leggermente verso il cursore ----------
  const demo = document.querySelector(".demo");
  if (demo) {
    let pronta = false;
    const attiva = () => {
      if (pronta) return;
      pronta = true;
      demo.addEventListener("pointermove", (e) => {
        const r = demo.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        demo.style.transform = `perspective(1200px) rotateX(${(-y * 2.5).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg)`;
      });
      demo.addEventListener("pointerleave", () => {
        demo.style.transition = "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
        demo.style.transform = "";
        setTimeout(() => { demo.style.transition = ""; }, 500);
      });
    };
    // parte solo dopo l'eventuale animazione d'ingresso, per non disturbarla
    demo.addEventListener("animationend", attiva, { once: true });
    setTimeout(attiva, 2500);
  }
})();
