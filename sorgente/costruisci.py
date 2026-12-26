#!/usr/bin/env python3
"""Costruisce le pagine del sito di Nexus: index.html (inglese, la pagina principale) e it/index.html (italiano).

Una fonte sola per tutte e due le lingue:
- qui c'e' la struttura della pagina, con i testi accanto: T("italiano", "english");
- in sezioni/ ci sono le sezioni lunghe di testo, un file per lingua (nome.it.html e nome.en.html).

Si lancia dalla cartella del sito:   python3 sorgente/costruisci.py
Non modificare a mano index.html e it/index.html: si riscrivono ogni volta.
Componenti e regole di stile sono descritti in DESIGN.md (e si vedono su /design/).
"""
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent
SITO = "https://solproix-95.github.io"
VERSIONE = "0.9.25"   # riserva: nella pagina si aggiorna da sola dall'ultima release su GitHub


# impronta di un file: cambia quando cambia il file, cosi' il browser riscarica la versione nuova invece di usare la vecchia
import hashlib
def v(nome: str) -> str:
    return "/" + nome + "?v=" + hashlib.sha1((RADICE / nome).read_bytes()).hexdigest()[:8]


def pagina(lang: str) -> str:
    EN = lang == "en"
    T = lambda it, en: en if EN else it
    img = "/img/en/" if EN else "/img/"
    sez = lambda nome: (RADICE / "sorgente" / "sezioni" / f"{nome}.{lang}.html").read_text()

    # dati strutturati per Google: dicono che "Nexus IA" / "Nexus AI" e' questa app (e non un altro Nexus)
    import json
    dati_strutturati = json.dumps([
        {"@context": "https://schema.org", "@type": "SoftwareApplication",
         "name": "Nexus", "alternateName": ["Nexus IA", "Nexus AI"],
         "url": SITO + T("/it/", "/"), "inLanguage": lang,
         "applicationCategory": "UtilitiesApplication", "operatingSystem": "Windows",
         "softwareVersion": VERSIONE,
         "description": T("App per usare l'intelligenza artificiale sul proprio computer, anche senza internet, con i modelli nel cloud quando serve e Code per creare programmi e siti.",
                          "App to use AI on your own computer, even without internet, with cloud models when needed and Code to build programs and websites."),
         "image": SITO + img + "anteprima.jpg",
         "author": {"@type": "Organization", "name": "Nexus", "email": "team.nexus.ia@gmail.com"}},
        {"@context": "https://schema.org", "@type": "WebSite", "name": "Nexus IA", "alternateName": ["Nexus AI", "Nexus"],
         "url": SITO + "/"},
    ], ensure_ascii=False).replace("</", "<\\/")
    testa = f'''<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- Pagina generata da sorgente/costruisci.py: non modificarla a mano. -->
<meta name="description" content="{T("Nexus: l'IA sul tuo PC. Modelli locali anche senza internet, modelli nel cloud quando serve e Code per creare programmi, siti e giochi. Iscriviti alla beta.", "Nexus: the AI on your PC. Local models that work even offline, cloud models when you need them, and Code to build programs, websites and games. Join the beta.")}">
<title>{T("Nexus IA — L'IA sul tuo PC", "Nexus AI — The AI on your PC")}</title>
<link rel="canonical" href="{SITO}{T("/it/", "/")}">
<link rel="alternate" hreflang="en" href="{SITO}/">
<link rel="alternate" hreflang="it" href="{SITO}/it/">
<link rel="alternate" hreflang="x-default" href="{SITO}/">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITO}{T("/it/", "/")}">
<meta property="og:title" content="{T("Nexus — L'IA sul tuo PC", "Nexus — The AI on your PC")}">
<meta property="og:description" content="{T("I modelli di IA sul tuo computer, anche senza internet, quelli nel cloud quando serve e Code per creare programmi e siti. Iscriviti alla beta.", "AI models on your computer, even without internet, cloud models when you need them, and Code to build programs and websites. Join the beta.")}">
<meta property="og:image" content="{SITO}{img}anteprima.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="{T("it_IT", "en_GB")}">
<meta property="og:locale:alternate" content="{T("en_GB", "it_IT")}">
<meta property="og:site_name" content="Nexus">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{dati_strutturati}</script>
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
<link rel="stylesheet" href="{v("stile.css")}">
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
        '<a href="#app">Come funziona</a><a href="#funzioni">Funzioni</a><a href="#domande">Domande</a>',
        '<a href="#app">How it works</a><a href="#funzioni">Features</a><a href="#domande">FAQ</a>')
    testata = f'''
<header class="testata">
  <div class="gabbia">
    <a class="marchio" href="#inizio"><img src="/img/logo.webp" width="28" height="28" alt="">Nexus</a>
    <nav class="voci" aria-label="{T("Sezioni", "Sections")}">
      {voci}
    </nav>
    {T('<a class="lingua" href="/" hreflang="en" lang="en" title="Versione inglese">IT</a>', '<a class="lingua" href="/it/" hreflang="it" lang="it" title="Versione italiana">EN</a>')}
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
        <p class="consenso">{T("Iscrivendoti ricevi email su Nexus: l'invito alla beta e le novità. Niente spam, ti cancelli quando vuoi con un clic.", "By signing up you'll get emails about Nexus: your beta invite and news. No spam, unsubscribe any time in one click.")} <a href="{T("/it/privacy.html", "/privacy.html")}">Privacy</a>.</p>'''

    apertura = f'''
<main id="inizio">
  <section class="apertura" data-scena="apertura">
    <canvas id="disco" aria-hidden="true"></canvas>
    <div class="gabbia">
      <span class="etichetta">{T("Beta privata", "Private beta")} · Windows · v<span id="versione">{VERSIONE}</span></span>
      <h1 class="titolo-apertura"><span class="riga">{T("La tua IA.", "Your AI.")}</span><span class="riga serif">{T("Sul tuo PC.", "On your PC.")}</span></h1>
      <p class="sotto">{T("L'intelligenza artificiale sul tuo computer, anche senza internet.", "Artificial intelligence on your own computer, even without internet.")}</p>
      <div class="azioni">
        {modulo("hero", T("Unisciti", "Join"))}
      </div>
    </div>
  </section>
'''

    passi = [
        ("benvenuto", T("01 · Si apre", "01 · It opens"), T("Pronto in un attimo.", "Ready in a moment."),
         T("La installi e parti. Al resto pensa Nexus.", "Install it and go. Nexus handles the rest.")),
        ("risposta", T("02 · Chiedi", "02 · Ask"), T("Risponde il tuo PC.", "Your PC answers."),
         T("Scrivi come in qualsiasi chat, anche offline.", "Write as in any chat, even offline.")),
        ("creazione", T("03 · Crea", "03 · Create"), T("Chiedi un file, eccolo.", "Ask for a file, here it is."),
         T("Word, Excel, PowerPoint, PDF e pagine web.", "Word, Excel, PowerPoint, PDFs and web pages.")),
        ("code", T("04 · Costruisci", "04 · Build"), T("Code: programmi, siti, giochi.", "Code: programs, websites, games."),
         T("Descrivi cosa vuoi, Code lo costruisce.", "Describe what you want, Code builds it.")),
    ]
    # le forme di palline le disegna forme.js: una tela per passo (con il movimento se ne usa una sola, la prima)
    forme = '<canvas class="app-forma" aria-hidden="true"></canvas>' * len(passi)
    didascalie = "".join(f'''
          <div class="app-passo"><span class="etichetta">{e}</span><h3>{h}</h3><p>{p}</p></div>''' for _, e, h, p in passi)
    app = f'''
  <section class="app-scena" id="app" data-scena="app">
    <div class="gabbia app-testa">
      <span class="etichetta">{T("Come funziona", "How it works")}</span>
      <h2 class="titolo-grande">{T('Apri, chiedi, <span class="serif">crea.</span>', 'Open, ask, <span class="serif">create.</span>')}</h2>
    </div>
    <div class="app-palco">
      <div class="app-finestra">{forme}</div>
      <div class="app-passi" aria-live="polite">{didascalie}
      </div>
    </div>
  </section>
'''

    modi_dati = [
        ("locale", T("Locale", "Local"), T("Niente esce dal computer.", "Nothing leaves your computer."),
         T("L'IA gira sul tuo PC, anche offline.", "The AI runs on your PC, even offline."),
         ["Ollama", "LM Studio", "Jan"]),
        ("cloud", "Cloud", T("Modelli enormi, quando servono.", "Huge models, when you need them."),
         T("Quando il PC non basta, usi i modelli più potenti.", "When your PC isn't enough, use the most powerful models."),
         ["Gemini", "OpenAI", "Mistral", "NVIDIA", "OpenRouter"]),
        ("code", "Code", T("Scrive programmi e siti.", "It writes programs and websites."),
         T("Lavora sui tuoi file, in locale e su GitHub, con tutti i modelli.", "Works on your files, locally and on GitHub, with every model."),
         [T("Programmi", "Programs"), T("Siti", "Websites"), T("Giochi", "Games")]),
        ("craft", "Craft", T("I tuoi file, con l'IA accanto.", "Your files, with AI beside you."),
         T("Apri i tuoi documenti e scrivi insieme all'IA.", "Open your documents and write together with the AI."),
         ["Word", "Excel", "PowerPoint", "PDF", T("Foto", "Photos"), T("Codice", "Code")]),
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
        <span class="etichetta">{T("Quattro modi, un'app", "Four ways, one app")}</span>
        <h2 class="titolo-grande">{T('Locale, cloud, Code <span class="serif">e Craft.</span>', 'Local, cloud, Code <span class="serif">and Craft.</span>')}</h2>
      </div>{pannelli}
    </div>
  </section>
'''


    voci_funzioni = [
        (T("Sceglie il modello", "It picks the model"), T("Quello giusto per ogni domanda.", "The right one for every question.")),
        (T("Detta a voce", "Voice typing"), T("Tu parli, lui scrive.", "You talk, it types.")),
        (T("Crea file", "It makes files"), T("Pronti da usare, direttamente dalla chat.", "Ready to use, straight from the chat.")),
        (T("Si ricorda di te", "It remembers you"), T("Solo quello che vuoi tu.", "Only what you want it to.")),
        (T("Cerca online", "It searches the web"), T("E ti dice da dove viene.", "And tells you where it comes from.")),
        (T("Progetti", "Projects"), T("Chat e file, insieme.", "Chats and files, together.")),
    ]
    elenco_funzioni = "".join(f"""
          <div><dt>{t}</dt><dd>{d}</dd></div>""" for t, d in voci_funzioni)
    funzioni = f"""
  <section class="sezione" id="funzioni">
    <div class="gabbia">
      <div class="testa-sezione entra">
        <span class="etichetta">{T("Cosa sa fare", "What it can do")}</span>
        <h2>{T('Le cose <span class="serif">da sapere.</span>', 'What you <span class="serif">need to know.</span>')}</h2>
      </div>
      <dl class="lista-funzioni entra">{elenco_funzioni}
      </dl>
    </div>
  </section>
"""

    righe = [
        (T("Funziona senza internet", "Works without internet"), ("si", T("Sì", "Yes")), ("no", "No"), ("si", T("Sì", "Yes"))),
        (T("Le chat restano sul tuo PC", "Chats stay on your PC"), ("si", T("Sì", "Yes")), ("no", "No"), ("si", T("Sì", "Yes"))),
        (T("Modelli enormi nel cloud", "Huge models in the cloud"), ("si", T("Sì", "Yes")), ("si", T("Sì", "Yes")), ("no", T("Di solito no", "Usually not"))),
        (T("Crea programmi e siti nella tua cartella", "Builds programs and websites in your folder"), ("si", T("Sì", "Yes")), ("forse", T("Dipende", "Depends")), ("no", T("Di solito no", "Usually not"))),
        (T("Senza abbonamento mensile", "No monthly subscription"), ("si", T("Sì, acquisto singolo", "Yes, one-time purchase")), ("no", T("Non per i modelli migliori", "Not for the best models")), ("si", T("Di solito sì", "Usually yes"))),
    ]
    colonne = ["Nexus", T("Chatbot nel browser", "Browser chatbots"), T("App solo locali", "Local-only apps")]
    def cella_tab(i, c):
        cls = ' class="nostro"' if i == 0 else ""
        return f'<td{cls} data-col="{colonne[i]}"><span class="{c[0]}">{c[1]}</span></td>'
    tr = "".join("\n            <tr><th scope=\"row\">" + r[0] + "</th>" + "".join(cella_tab(i, c) for i, c in enumerate(r[1:])) + "</tr>" for r in righe)
    confronto = f"""
  <section class="sezione" id="confronto">
    <div class="gabbia">
      <div class="testa-sezione entra">
        <span class="etichetta">{T("Confronto", "Compare")}</span>
        <h2>{T('Il meglio <span class="serif">dei due mondi.</span>', 'The best <span class="serif">of both worlds.</span>')}</h2>
      </div>
      <div class="tabella-scorre entra">
        <table class="confronto">
          <thead><tr><th scope="col"><span class="sr">{T("Caratteristica", "Feature")}</span></th><th scope="col" class="nostro">Nexus</th><th scope="col">{colonne[1]}</th><th scope="col">{colonne[2]}</th></tr></thead>
          <tbody>{tr}
          </tbody>
        </table>
      </div>
    </div>
  </section>
"""

    lista = f"""
  <section class="sezione" id="lista-attesa">
    <div class="gabbia">
      <div class="testa-sezione entra">
        <span class="etichetta">{T("Lista d'attesa", "Waitlist")}</span>
        <h2>{T('Entra <span class="serif">nella beta.</span>', 'Join <span class="serif">the beta.</span>')}</h2>
      </div>
      <div class="iscrizione">
        <div class="entra">
          {modulo("sezione", T("Unisciti", "Join"))}
        </div>
        <div class="entra">
          <span class="etichetta">{T("A che punto siamo", "Where we are")}</span>
          <ol class="marcia">
            <li class="ora"><span class="quando">{T("Adesso", "Now")}</span><strong>{T("Beta privata · versione 0.9.25", "Private beta · version 0.9.25")}</strong><p>{T("Per Windows. Mac e Linux con la 1.0.", "For Windows. Mac and Linux with 1.0.")}</p></li>
            <li><span class="quando">{T("Poi", "Then")}</span><strong>{T("Versione 1.0", "Version 1.0")}</strong><p>{T("Un acquisto singolo di pochi euro, senza abbonamento.", "A one-time purchase of a few euros, no subscription.")}</p></li>
          </ol>
        </div>
      </div>
    </div>
  </section>
"""

    domande_dati = [
        (T("Quando potrò scaricare Nexus?", "When can I download Nexus?"), T("Adesso: iscriviti e ti arriva l'invito per email.", "Now: sign up and your invite arrives by email.")),
        (T("Che computer serve?", "What computer do I need?"), T("Un PC con Windows. Con 16 GB di memoria va bene, con meno c'è il cloud.", "A Windows PC. 16 GB of memory is plenty, with less there's the cloud.")),
        (T("Serve internet?", "Do I need internet?"), T("No. Serve solo per il cloud, le ricerche, i download e gli aggiornamenti.", "No. Only for the cloud, web search, downloads and updates.")),
        (T("Dove finiscono le mie chat?", "Where do my chats go?"), T("Restano sul tuo PC. Se usi il cloud, i messaggi vanno solo al servizio che scegli.", "They stay on your PC. If you use the cloud, messages only go to the service you choose.")),
        (T("C'è in inglese?", "Is it in Italian too?"), T("Sì, tutto.", "Yes, all of it.")),
        (T("Quanto costerà?", "How much will it cost?"), T("Pochi euro, una volta sola. Niente abbonamenti.", "A few euros, once. No subscriptions.")),
    ]
    voci_domande = "".join("\n        <details><summary>" + d + "</summary><p>" + r + "</p></details>" for d, r in domande_dati)
    domande = f"""
  <section class="sezione" id="domande">
    <div class="gabbia">
      <div class="testa-sezione entra"><span class="etichetta">{T("Domande", "FAQ")}</span><h2>{T('Domande <span class="serif">frequenti.</span>', 'Frequently <span class="serif">asked.</span>')}</h2></div>
      <div class="domande">{voci_domande}
      </div>
    </div>
  </section>
"""

    piede = f'''
</main>

<footer class="piede">
  <div class="gabbia">
    <div class="piede-marchio">
      <a class="marchio" href="#inizio"><img src="/img/logo.webp" width="28" height="28" alt="">Nexus</a>
      <p>{T("L'IA sul tuo PC. Locale quando vuoi, cloud quando serve.", "The AI on your PC. Local when you want, cloud when you need it.")}</p>
    </div>
    <nav class="piede-voci" aria-label="{T("Piè di pagina", "Footer")}">
      <a href="#lista-attesa">{T("Lista d'attesa", "Waitlist")}</a>
      <a href="#domande">{T("Domande", "FAQ")}</a>
      <a href="{T("/it/privacy.html", "/privacy.html")}">Privacy</a>
      {T('<a href="/" hreflang="en" lang="en">English</a>', '<a href="/it/" hreflang="it" lang="it">Italiano</a>')}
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
<script src="/lib/lenis.min.js" defer></script>
<script src="{v("nexus.js")}" defer></script>
<script src="{v("movimento.js")}" defer></script>
<script src="{v("forme.js")}" defer></script>
</body>
</html>
'''
    # il nastro: due righe di parole giganti che scorrono (solo decorazione: le stesse cose sono scritte sotto)
    nomi = ["Ollama", "LM Studio", "NVIDIA", "Groq", "Gemini", "OpenRouter", "Mistral", "DeepSeek", "Anthropic"]
    modi4 = [T("Locale", "Local"), "Cloud", "Code", "Craft"]
    riga_n = lambda parole: "".join(f"<span>{x}</span><i>✦</i>" for x in parole)
    nastro = f'''
  <div class="nastro" aria-hidden="true">
    <div class="nastro-riga" data-verso="-1"><div class="nastro-pista">{riga_n(nomi) * 2}</div></div>
    <div class="nastro-riga serif" data-verso="1"><div class="nastro-pista">{riga_n(modi4) * 4}</div></div>
  </div>
'''
    # il finale: le palline tornano a girare attorno a un buco nero, con dentro la casella dell'email
    modulo_fine, sep, sotto_fine = modulo("fine", T("Unisciti", "Join")).partition('<div class="esito-waitlist"')
    fine = f'''
  <section class="fine" id="fine">
    <div class="fine-buco">
      <h2>{T('Entra <span class="serif">nella beta.</span>', 'Join <span class="serif">the beta.</span>')}</h2>
      {modulo_fine}
    </div>
    <div class="fine-sotto">{sep}{sotto_fine}</div>
  </section>
'''

    corpo = apertura + nastro + app + modi + funzioni + confronto + lista + "\n" + sez("contatore") + domande + fine
    return testa + testata + corpo + piede


if __name__ == "__main__":
    # l'inglese e' la pagina principale (/), l'italiano sta in /it/
    for lang, file in [("en", "index.html"), ("it", "it/index.html")]:
        (RADICE / file).write_text(pagina(lang))
        print("scritto", file)
