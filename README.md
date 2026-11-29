# Solproix-95.github.io
Your personal local and cloud IA gestor

Il sito di Nexus, in italiano e in inglese.

- `index.html` (italiano) e `en/index.html` (inglese): la pagina principale. Stessa struttura, testi diversi.
- `privacy.html`, `en/privacy.html`, `404.html` (bilingue, per gli indirizzi sbagliati).
- `stile.css` e `nexus.js`: stili e codice in comune a tutte le pagine (i testi del codice cambiano con `<html lang>`).
- `font/` — i caratteri, ospitati qui invece che su Google Fonts.
- `img/` (italiano) e `img/en/` (inglese) — schermate dell'app vera (Nexus 0.8.7), con le versioni da 720 px per i telefoni.
- `video/nexus.mp4` e `video/nexus-en.mp4` (con le copertine) — il video di presentazione. Il sorgente è in `video/sorgente/`:
  apri `scena.html?anteprima` (aggiungi `&lingua=en` per l'inglese) per vederlo girare, oppure rigeneralo con
  `node video/sorgente/render.js` (inglese: `LINGUA=en node video/sorgente/render.js`; serve Playwright con Chromium e ffmpeg).
- `CONTATORE.md` — come accendere il contatore degli iscritti con Firebase.

I percorsi di immagini, stili e codice partono dalla radice (`/img/...`): per provare il sito sul PC servilo da questa
cartella, per esempio con `python3 -m http.server`, e apri `http://localhost:8000/`.
