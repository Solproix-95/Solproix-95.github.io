# Solproix-95.github.io
Your personal local and cloud IA gestor

Il sito di Nexus, in italiano e in inglese.

- **Le pagine principali si generano**: `python3 sorgente/costruisci.py` scrive `index.html` ed `en/index.html`
  (struttura e testi brevi nel generatore, sezioni lunghe in `sorgente/sezioni/`). Non modificarle a mano.
- **Design system**: `DESIGN.md` (token, componenti, movimento) e la pagina `/design/` che li mostra dal vivo.
- `stile.css`: token → componenti → sezioni. `nexus.js` (modulo, tema, disco, video), `effetti.js` (demo, mini-animazioni,
  cursore, versione), `movimento.js` (scene legate allo scorrimento).
- `lib/`: GSAP 3.13 con ScrollTrigger e SplitText (licenza gratuita di GreenSock) e Lenis (MIT), copiati qui:
  nessuna richiesta a siti esterni.
- `privacy.html`, `en/privacy.html`, `404.html` (bilingue).
- `font/`, `img/` e `img/en/` (schermate dell'app vera), `video/` (con il sorgente in `video/sorgente/`).
- `CONTATORE.md` — come accendere il contatore degli iscritti con Firebase.

Per provare il sito sul PC servilo da questa cartella (i percorsi partono dalla radice), per esempio con
`python3 -m http.server`, e apri `http://localhost:8000/`.
