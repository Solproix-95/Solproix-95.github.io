#!/usr/bin/env python3
"""Costruisce le pagine del sito di Nexus: index.html (italiano) ed en/index.html (inglese).

Una fonte sola per tutte e due le lingue:
- qui c'e' la struttura della pagina, con i testi accanto: T("italiano", "english");
- in sezioni/ ci sono le sezioni lunghe di testo, un file per lingua (nome.it.html e nome.en.html).

Si lancia dalla cartella del sito:   python3 sorgente/costruisci.py
Non modificare a mano index.html ed en/index.html: si riscrivono ogni volta.
Componenti e regole di stile sono descritti in DESIGN.md (e si vedono su /design/).
"""
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
SITO = "https://solproix-95.github.io"
VERSIONE = "0.8.8"   # riserva: nella pagina si aggiorna da sola dall'ultima release su GitHub


def pagina(lang: str) -> str:
    EN = lang == "en"
    T = lambda it, en: en if EN else it
    img = "/img/en/" if EN else "/img/"
    sez = lambda nome: (RADICE / "sorgente" / "sezioni" / f"{nome}.{lang}.html").read_text()

    testa = f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Pagina generata da sorgente/costruisci.py: non modificarla a mano. -->
<meta name="description" content="{T("Nexus: l'IA sul tuo PC, in italiano. Modelli locali anche senza internet, modelli nel cloud quando serve e Code per creare programmi, siti e giochi. Iscriviti alla beta.", "Nexus: the AI on your PC. Local models that work even offline, cloud models when you need them, and Code to build programs, websites and games. Join the beta.")}">
<title>{T("Nexus IA — L'IA sul tuo PC, in italiano", "Nexus AI — The AI on your PC")}</title>
<link rel="canonical" href="{SITO}{T("/", "/en/")}">
<link rel="alternate" hreflang="it" href="{SITO}/">
<link rel="alternate" hreflang="en" href="{SITO}/en/">
<link rel="alternate" hreflang="x-default" href="{SITO}/">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITO}{T("/", "/en/")}">
<meta property="og:title" content="{T("Nexus — L'IA sul tuo PC, in italiano", "Nexus — The AI on your PC")}">
<meta property="og:description" content="{T("I modelli di IA sul tuo computer, anche senza internet, quelli nel cloud quando serve e Code per creare programmi e siti. Iscriviti alla beta.", "AI models on your computer, even without internet, cloud models when you need them, and Code to build programs and websites. Join the beta.")}">
<meta property="og:image" content="{SITO}{img}anteprima.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{T("it_IT", "en_GB")}">
<meta property="og:locale:alternate" content="{T("en_GB", "it_IT")}">
<meta property="og:site_name" content="Nexus">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/logo.png">
<link rel="apple-touch-icon" href="/img/logo.png">
<meta name="theme-color" content="#07070a" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#f3f2ee" media="(prefers-color-scheme: light)">
<link rel="preload" href="/font/bricolage.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/font/geist.woff2" as="font" type="font/woff2" crossorigin>
<script>
  // il tema scelto si applica prima che la pagina compaia (niente lampo chiaro → scuro); "movimento" accende le animazioni
  try {{ const t = localStorage.getItem("nexus-tema"); if (t) document.documentElement.dataset.theme = t; }} catch {{}}
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) document.documentElement.classList.add("movimento");
</script>
<link rel="stylesheet" href="/stile.css">
</head>
<body>

<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <linearGradient id="iridescenza" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="var(--iri-a)" /><stop offset="0.5" stop-color="var(--iri-b)" /><stop offset="1" stop-color="var(--iri-c)" />
    </linearGradient>
  </defs>
</svg>
'''

    voci = T(
        '<a href="#prova">Provalo</a><a href="#app">Come funziona</a><a href="#code">Code</a><a href="#funzioni">Funzioni</a><a href="#confronto">Confronto</a><a href="#lista-attesa">Lista d\'attesa</a><a href="#domande">Domande</a>',
        '<a href="#prova">Try it</a><a href="#app">How it works</a><a href="#code">Code</a><a href="#funzioni">Features</a><a href="#confronto">Compare</a><a href="#lista-attesa">Waitlist</a><a href="#domande">FAQ</a>')
    testata = f'''
<header class="testata">
  <div class="gabbia">
    <a class="marchio" href="#inizio"><img src="/img/logo.webp" width="28" height="28" alt="">Nexus</a>
    <nav class="voci" aria-label="{T("Sezioni", "Sections")}">
      {voci}
    </nav>
    {T('<a class="lingua" href="/en/" hreflang="en" lang="en" title="English version">EN</a>', '<a class="lingua" href="/" hreflang="it" lang="it" title="Versione italiana">IT</a>')}
    <button class="tema" id="tema" type="button" aria-label="{T("Cambia tema", "Change theme")}">
      <svg class="luna" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
      <svg class="sole" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/></svg>
    </button>
    <a class="bottone pieno piccolo" href="#lista-attesa">{T("Unisciti", "Join")}</a>
  </div>
</header>
'''

    modulo = lambda id_, testo: f'''<form class="waitlist-form" id="form-{id_}" action="https://formspree.io/f/mjyyjkvr" method="POST">
          <input type="email" name="email" class="campo-email" placeholder="{T("Inserisci la tua email...", "Enter your email...")}" required aria-label="{T("Indirizzo email per la lista d'attesa", "Email address for the waitlist")}">
          <button type="submit" class="bottone pieno">{testo}</button>
        </form>
        <div class="esito-waitlist" id="esito-{id_}">{T("✓ Sei dentro! Ti abbiamo mandato un'email: se non la vedi, guarda in Promozioni o Spam.", "✓ You're in! We've sent you an email: if you can't see it, check Promotions or Spam.")}</div>
        <p class="consenso">{T("Iscrivendoti ricevi email su Nexus: l'invito alla beta e le novità. Niente spam, ti cancelli quando vuoi con un clic.", "By signing up you'll get emails about Nexus: your beta invite and news. No spam, unsubscribe any time in one click.")} <a href="{T("/privacy.html", "/en/privacy.html")}">Privacy</a>.</p>'''

    apertura = f'''
<main id="inizio">
  <section class="apertura" data-scena="apertura">
    <canvas id="disco" aria-hidden="true"></canvas>
    <div class="gabbia">
      <span class="etichetta">{T("Beta privata · per Windows", "Private beta · for Windows")} · v<span id="versione">{VERSIONE}</span></span>
      <h1 class="titolo-apertura"><span class="riga">{T("La tua IA.", "Your AI.")}</span><span class="riga serif">{T("Sul tuo PC.", "On your PC.")}</span></h1>
      <p class="sotto">{T("Nexus fa girare i modelli sul tuo computer, anche senza internet. Quando ti serve più potenza passi al cloud con un clic, e con Code ti costruisce programmi, siti e giochi.", "Nexus runs AI models on your own computer, even without internet. When you need more power, switch to the cloud in one click, and with Code it builds programs, websites and games for you.")}</p>
      <div class="azioni">
        {modulo("hero", T("Unisciti", "Join"))}
      </div>
      <p class="garanzie"><span>{T("Accesso anticipato", "Early access")}</span><span>{T("Niente spam", "No spam")}</span><span>{T("I tuoi dati restano tuoi", "Your data stays yours")}</span></p>
    </div>
    <span class="scendi" aria-hidden="true">{T("Scorri", "Scroll")}</span>
  </section>
'''

    passi = [
        ("benvenuto", T("01 · Si apre", "01 · It opens"), T("Pronto in un attimo.", "Ready in a moment."),
         T("Il buco nero, il saluto e la casella: nient'altro. Nexus ha già trovato i modelli sul tuo PC.", "The black hole, the greeting and the message box: nothing else. Nexus has already found the models on your PC.")),
        ("risposta", T("02 · Chiedi", "02 · Ask"), T("Risponde il tuo PC.", "Your PC answers."),
         T("Il testo arriva a pezzi, come nelle chat che conosci, ma il modello gira sul tuo computer. Anche senza internet.", "The text streams in like the chats you know, but the model runs on your computer. Even without internet.")),
        ("creazione", T("03 · Crea", "03 · Create"), T("Pagine e documenti, con l'anteprima.", "Pages and documents, with a preview."),
         T("Chiedi una pagina web e a destra la vedi già fatta, con il codice da copiare o salvare. Anche Word e PowerPoint veri.", "Ask for a web page and on the right you see it finished, with the code to copy or save. Real Word and PowerPoint files too.")),
        ("code", T("04 · Costruisci", "04 · Build"), T("Code: programmi, siti, giochi.", "Code: programs, websites, games."),
         T("Scegli una cartella e chiedi un gioco: Code crea i file, ti chiede quando ha un dubbio e a lato spunta la sua lista.", "Pick a folder and ask for a game: Code creates the files, asks you when in doubt and ticks off its list on the side.")),
    ]
    alt = {
        "benvenuto": T("La finestra di Nexus appena aperta: Locale, Cloud e Code in alto a sinistra, il buco nero e il saluto", "The Nexus window just opened: Local, Cloud and Code at the top left, the black hole and the greeting"),
        "risposta": T("Una risposta di Nexus: un piano di studio di tre giorni, scritto dal modello sul PC", "An answer from Nexus: a three-day study plan, written by the model on the PC"),
        "creazione": T("Nexus ha creato la pagina di una pizzeria, con l'anteprima nel pannello a destra", "Nexus has made a page for a pizzeria, with the preview in the panel on the right"),
        "code": T("La sezione Code: le azioni in chat, una domanda con due scelte e la lista delle cose da fare a lato", "The Code section: its actions in the chat, a question with two choices and the to-do list on the side"),
    }
    foto = "".join(f'''
          <img class="app-foto" src="{img}{n}.webp" srcset="{img}{n}-720.webp 720w, {img}{n}.webp 1280w" sizes="(max-width: 860px) 100vw, 1100px" width="1280" height="820" {'fetchpriority="high"' if i == 0 else 'loading="lazy"'} alt="{alt[n]}">''' for i, (n, *_) in enumerate(passi))
    didascalie = "".join(f'''
          <div class="app-passo"><span class="etichetta">{e}</span><h3>{h}</h3><p>{p}</p></div>''' for _, e, h, p in passi)
    app = f'''
  <section class="app-scena" id="app" data-scena="app">
    <div class="gabbia app-testa">
      <span class="etichetta">{T("Come funziona", "How it works")}</span>
      <h2 class="titolo-grande">{T('Un\'app. <span class="serif">Tre modi di usarla.</span>', 'One app. <span class="serif">Three ways to use it.</span>')}</h2>
    </div>
    <div class="app-palco">
      <div class="app-finestra bordo-luce">{foto}
      </div>
      <div class="app-passi" aria-live="polite">{didascalie}
      </div>
    </div>
  </section>
'''

    manifesto = f'''
  <section class="manifesto" data-scena="manifesto">
    <div class="gabbia">
      <p class="manifesto-testo">{T(
        "Un'IA che gira sul tuo computer, parla la tua lingua e non ti chiede un abbonamento. Quando serve più potenza passa al cloud. Quando vuoi costruire qualcosa, scrive il codice con te.",
        "An AI that runs on your computer, speaks your language and never asks for a subscription. When you need more power it moves to the cloud. When you want to build something, it writes the code with you.")}</p>
    </div>
  </section>
'''

    modi_dati = [
        ("locale", T("Locale", "Local"), T("Niente esce dal computer.", "Nothing leaves your computer."),
         T("Nexus trova da solo i server che hai già, anche su un altro PC di casa. Se sono spenti c'è il tasto Accendi, e se mancano Installa. Funziona anche senza internet.", "Nexus finds the servers you already have on its own, even on another PC at home. If they're off there's a Start button, and if they're missing, Install. It works without internet too."),
         ["Ollama", "LM Studio", "Jan", "llama.cpp", "vLLM", "KoboldCpp"]),
        ("cloud", "Cloud", T("Modelli enormi, quando servono.", "Huge models, when you need them."),
         T("Colleghi i servizi che vuoi, nell'ordine che vuoi. Se uno raggiunge il limite passa al prossimo; se non risponde nessuno risponde il PC, e c'è scritto.", "Connect the services you want, in the order you want. If one hits its limit Nexus moves to the next; if none answers, your PC does, and it tells you."),
         ["NVIDIA", "Groq", "Gemini", "Cerebras", "Mistral", "OpenRouter", "DeepSeek", "OpenAI"]),
        ("code", "Code", T("Costruisce con te.", "It builds with you."),
         T("Gli chiedi un programma, un sito o un gioco e lui crea i file nella cartella che scegli tu. Se ha un dubbio ti chiede, e tu decidi cosa passa.", "Ask for a program, a website or a game and it creates the files in the folder you choose. When in doubt it asks you, and you decide what goes through."),
         ["Claude Code", "Ollama", "OpenRouter"]),
    ]
    pannelli = "".join(f'''
        <article class="modo modo-{k}">
          <span class="modo-numero">0{i + 1}</span>
          <span class="etichetta">{nome}</span>
          <h3>{h}</h3>
          <p>{p}</p>
          <ul class="elenco">{"".join(f"<li>{c}</li>" for c in chips)}</ul>
        </article>''' for i, (k, nome, h, p, chips) in enumerate(modi_dati))
    modi = f'''
  <section class="modi" id="due-mondi" data-scena="modi">
    <div class="modi-binario">
      <div class="modi-intro">
        <span class="etichetta">{T("Tre modi, un'app", "Three ways, one app")}</span>
        <h2 class="titolo-grande">{T('Locale, cloud <span class="serif">e Code.</span>', 'Local, cloud <span class="serif">and Code.</span>')}</h2>
        <p>{T("Tre tasti in cima alla barra. Memoria e appunti sono gli stessi dappertutto.", "Three buttons at the top of the sidebar. Memory and notes are the same everywhere.")}</p>
      </div>{pannelli}
    </div>
  </section>
'''

    modelli = "".join(f"<span>{m}</span>" for m in ["qwen 3.5", "gemma 3", "llama 3.2", "deepseek", "kimi k2", "gemini flash", "gpt-oss", "qwen coder", "mistral", "glm", "nemotron"])
    striscia = f'''
  <div class="striscia" aria-hidden="true">
    <div class="nastro">
      {modelli}
      {modelli}
    </div>
  </div>
'''

    piede = f'''
</main>

<footer class="piede">
  <div class="gabbia">
    <div class="piede-marchio">
      <a class="marchio" href="#inizio"><img src="/img/logo.webp" width="28" height="28" alt="">Nexus</a>
      <p>{T("L'IA sul tuo PC, in italiano. Locale quando vuoi, cloud quando serve.", "The AI on your PC. Local when you want, cloud when you need it.")}</p>
    </div>
    <nav class="piede-voci" aria-label="{T("Piè di pagina", "Footer")}">
      <a href="#lista-attesa">{T("Lista d'attesa", "Waitlist")}</a>
      <a href="#domande">{T("Domande", "FAQ")}</a>
      <a href="{T("/privacy.html", "/en/privacy.html")}">Privacy</a>
      {T('<a href="/en/" hreflang="en" lang="en">English</a>', '<a href="/" hreflang="it" lang="it">Italiano</a>')}
    </nav>
    <div class="contatto">
      <span class="etichetta">{T("Scrivici", "Write to us")}</span>
      <span class="indirizzo" id="indirizzo">team.nexus.ia@gmail.com</span>
      <button type="button" class="copia" id="copia" aria-describedby="indirizzo">{T("Copia", "Copy")}</button>
    </div>
    <span class="etichetta piede-fondo">© 2026 Nexus · {T("fatto in Italia", "made in Italy")}</span>
  </div>
</footer>

<script src="/lib/gsap.min.js" defer></script>
<script src="/lib/ScrollTrigger.min.js" defer></script>
<script src="/lib/SplitText.min.js" defer></script>
<script src="/lib/lenis.min.js" defer></script>
<script src="/nexus.js" defer></script>
<script src="/effetti.js" defer></script>
<script src="/movimento.js" defer></script>
</body>
</html>
'''
    corpo = (apertura + app + manifesto + modi + "\n" + sez("prova") + "\n" + sez("code") + striscia + "\n"
             + sez("funzioni") + "\n" + sez("film") + "\n" + sez("confronto") + "\n" + sez("inizia") + "\n"
             + sez("lista-attesa") + "\n" + sez("domande") + sez("contatore"))
    return testa + testata + corpo + piede


if __name__ == "__main__":
    for lang, file in [("it", "index.html"), ("en", "en/index.html")]:
        (RADICE / file).write_text(pagina(lang))
        print("scritto", file)
