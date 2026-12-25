# Solproix-95.github.io
Your personal local and cloud IA gestor

Il sito di Nexus, in italiano e in inglese.

- **Le pagine principali si generano**: `python3 sorgente/costruisci.py` scrive `index.html` (inglese, la principale) e `it/index.html` (italiano)
  (tutti i testi nel generatore; solo il contatore in `sorgente/sezioni/`). Non modificarle a mano.
- **Cosa scrivere**: meno si scrive, meglio è. Una frase corta per ogni cosa: il messaggio, non le specifiche. Solo quello che Nexus sa fare in generale. Le piccole novità di ogni versione non vanno sul sito (stanno nell'app):
  a ogni versione si cambia il numero, e i testi solo se cambia davvero una capacità.
- **Design system**: `DESIGN.md` (token, componenti, movimento) e la pagina `/design/` che li mostra dal vivo.
- `stile.css`: token → componenti → sezioni. `nexus.js` (modulo, tema, disco, versione), `movimento.js` (le poche animazioni legate allo scorrimento).
- `lib/`: GSAP 3.13 con ScrollTrigger (licenza gratuita di GreenSock) e Lenis (MIT), copiati qui:
  nessuna richiesta a siti esterni.
- `forme.js`: le palline che formano la finestra, il PC, il foglio e il codice (al posto delle schermate dell'app).
- `privacy.html` (inglese), `it/privacy.html`, `404.html` (bilingue). `en/` rimanda alle pagine nuove (vecchi link).
- `font/`, `img/` e `img/en/` (logo e anteprime per i social), `video/` (il video di presentazione, oggi non in pagina, con il sorgente in `video/sorgente/`).
- `CONTATORE.md` — come accendere il contatore degli iscritti con Firebase.

Per provare il sito sul PC servilo da questa cartella (i percorsi partono dalla radice), per esempio con
`python3 -m http.server`, e apri `http://localhost:8000/`.
