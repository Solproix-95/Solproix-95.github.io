// Migliorie del sito di Nexus: carica il foglio di stile delle migliorie e aggiunge
// il puntatore luminoso sui bottoni (la luce segue il punto del clic).
// Tutto è un miglioramento progressivo: se questo file non parte, il sito resta com'era.
// Chi preferisce meno movimento (prefers-reduced-motion) non vede alcun effetto in più.
(() => {
  // il foglio di stile delle migliorie (nessuna richiesta a siti esterni, è sul sito)
  const foglio = document.createElement("link");
  foglio.rel = "stylesheet";
  foglio.href = "/migliorie.css";
  document.head.append(foglio);

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // la luce del bottone nasce dove clicchi (le coordinate finiscono in --x e --y, usate da migliorie.css)
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".bottone, .demo-proposte button, .demo-linguette button");
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--x", ((e.clientX - r.left) / r.width) * 100 + "%");
    b.style.setProperty("--y", ((e.clientY - r.top) / r.height) * 100 + "%");
  }, { passive: true });
})();
