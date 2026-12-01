# Design system di Nexus (sito)

Un posto solo per le regole visive del sito. Gli stili sono in `stile.css` (in quest'ordine: **token → base e
componenti → sezioni con movimento**) e si vedono dal vivo su [`/design/`](https://solproix-95.github.io/design/).
Sono gli stessi dell'app (`nexus/src/lib/ui/tema.css` in `local-ai`): se cambia uno, si allinea l'altro.

## Principi
1. **Scuro e caldo, con un arcobaleno solo.** Fondo quasi nero, testo color carta, e un'unica sfumatura
   rosa → arancio → azzurro (`--iri-a/b/c`) per le cose che contano: anelli, bordi di luce, numeri grandi.
2. **Tipografia grande, parole semplici.** Titoli enormi in Bricolage, una parola in corsivo Instrument Serif
   per dare voce, testo in Geist, etichette in Geist Mono maiuscolo.
3. **Il movimento racconta, non decora.** Ogni animazione mostra come funziona Nexus (l'app che si apre, le schermate,
   i tre modi). Si muovono solo `transform` e `opacity`; chi chiede meno movimento vede tutto fermo.
4. **Leggero.** Niente librerie caricate da altri siti, niente React: HTML, CSS e poche librerie copiate in `/lib`.
5. **Chiaro e scuro tutti e due curati.** Ogni colore è un token che cambia con il tema.

## Token
| Gruppo | Token | Uso |
|---|---|---|
| Colori | `--notte` `--pannello` `--linea` `--testo` `--tenue` | fondo, riquadri, bordi, testo, testo secondario |
| | `--tasto` `--tasto-testo` | bottone pieno |
| | `--iri-a` `--iri-b` `--iri-c` | l'arcobaleno (solo accenti) |
| | `--arancio-testo` | arancio leggibile per testi piccoli (più scuro nel tema chiaro) |
| | `--vetro` | barra in alto semitrasparente |
| Caratteri | `--display` (Bricolage) `--accento-serif` (Instrument Serif corsivo) `--corpo` (Geist) `--mono` (Geist Mono) | |
| Scala | `--t-mega` (titolo della prima schermata) `--t-titolo` (titoli di scena) `--t-sezione` (titoli di sezione) `--t-cella` `--t-grande` `--t-corpo` `--t-piccolo` `--t-etichetta` | dimensioni fluide con `clamp()` |
| Spazi | `--s-1` 8 · `--s-2` 16 · `--s-3` 24 · `--s-4` 32 · `--s-6` 48 · `--s-9` 72 · `--s-12` 96 px | margini e distanze |
| Forme | `--r-piccolo` 8 · `--r-medio` 12 · `--r-grande` 14 · `--r-pillola` | angoli |
| Ombre | `--ombra-finestra` | finestre dell'app |
| Movimento | `--morbido` (curva) · `--d-veloce` 0,25 s · `--d-media` 0,8 s · `--d-lenta` 1,2 s | in GSAP: `expo.out`, `MEDIA` e `LENTA` in `movimento.js` |
| Misure | `--gabbia` 1180 px | larghezza massima dei contenuti |

## Componenti
| Classe | Cos'è |
|---|---|
| `.gabbia` | contenitore centrato, largo al massimo `--gabbia`, con 16 px ai lati |
| `.etichetta` | testo piccolo in mono maiuscolo, sopra i titoli |
| `.serif` | la parola in corsivo dentro un titolo (`<h2>Locale <span class="serif">e Code.</span></h2>`) |
| `.titolo-grande`, `.testa-sezione` | titolo di scena / titolo di sezione con etichetta e sottotitolo |
| `.bottone.pieno` (`.piccolo`) | bottone principale; magnetico al passaggio del mouse |
| `.celle` + `.cella` (`.larga`) | la griglia a riquadri (`--colonne: 2` o `3`); `.larga` occupa due colonne |
| `.elenco li` | pillole con i nomi (servizi, modelli); `.altro` tratteggiata |
| `.incluso li` | elenco con il "+" arancio |
| `.si` `.no` `.forse` | segni della tabella di confronto |
| `.bordo-luce` | linea continua arcobaleno che gira attorno a una finestra |
| `.mini` | riquadro di una mini-animazione: gira solo quando si vede (`data-anima` → `.gira`) |
| `.demo` | la finestra finta di Nexus di "Provalo qui" |
| `.waitlist-form` + `.esito-waitlist` + `.consenso` | il modulo della lista d'attesa |
| `.lingua`, `.tema` | tasti IT/EN e chiaro/scuro |

## Movimento (`movimento.js`)
- **Librerie:** GSAP 3.13 con ScrollTrigger e SplitText, Lenis per lo scorrimento morbido. Copiate in `/lib`.
- **Scene** (attributo `data-scena`): `apertura` (titolo lettera per lettera, poi si allontana), `app` (la finestra si
  raddrizza in 3D e, ferma, scorre le schermate), `manifesto` (parole che si accendono), `modi` (Locale/Cloud/Code in
  orizzontale, solo da 861 px in su).
- **Accensione:** la classe `movimento` su `<html>` (messa subito, se non è chiesto meno movimento) e `gsap-pronto`
  (quando GSAP è caricato). Senza, le scene sono fermi elenchi leggibili.
- **Regole:** durate 0,8–1,2 s con `expo.out` per le entrate; `scrub` per quello che segue lo scorrimento; mai animare
  `width`, `height` o `filter` durante lo scorrimento.

## Pagine e generatore
`index.html` ed `en/index.html` si generano con `python3 sorgente/costruisci.py`: struttura e testi brevi stanno lì
(`T("italiano", "english")`), le sezioni lunghe in `sorgente/sezioni/nome.it.html` e `nome.en.html`.
Non si modificano a mano le due pagine generate.
