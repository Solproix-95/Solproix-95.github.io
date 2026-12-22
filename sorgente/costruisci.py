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
VERSIONE = "0.9.12"   # riserva: nella pagina si aggiorna da sola dall'ultima release su GitHub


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
      <p class="sotto">{T("Un'app per usare l'intelligenza artificiale sul tuo computer, anche senza internet. Quando serve più potenza passa al cloud; con Code scrive programmi e siti, con Craft i tuoi documenti.", "An app to use AI on your own computer, even without internet. When you need more power it moves to the cloud; with Code it writes programs and websites, with Craft your documents.")}</p>
      <div class="azioni">
        {modulo("hero", T("Unisciti", "Join"))}
      </div>
    </div>
  </section>
'''

    passi = [
        ("benvenuto", T("01 · Si apre", "01 · It opens"), T("Pronto in un attimo.", "Ready in a moment."),
         T("Al primo avvio Nexus cerca i programmi dei modelli (Ollama, LM Studio, Jan): se mancano li installa, poi ti consiglia i modelli adatti al tuo PC.", "On first launch Nexus looks for model programs (Ollama, LM Studio, Jan): if they're missing it installs them, then suggests the models that suit your PC.")),
        ("risposta", T("02 · Chiedi", "02 · Ask"), T("Risponde il tuo PC.", "Your PC answers."),
         T("Scrivi come in qualsiasi chat. In Automatico Nexus sceglie il modello adatto alla domanda; risponde il tuo computer, anche offline.", "Write as in any chat. In Automatic, Nexus picks the right model for the question; your computer answers, even offline.")),
        ("creazione", T("03 · Crea", "03 · Create"), T("Pagine e documenti, con l'anteprima.", "Pages and documents, with a preview."),
         T("Pagine web, documenti Word e presentazioni PowerPoint: li vedi a destra e li salvi con un clic.", "Web pages, Word documents and PowerPoint decks: you see them on the right and save them in one click.")),
        ("code", T("04 · Costruisci", "04 · Build"), T("Code: programmi, siti, giochi.", "Code: programs, websites, games."),
         T("Scegli una cartella e descrivi cosa vuoi: Code crea i file e mostra a lato cosa sta facendo. Prima di qualcosa che non si annulla, ti chiede.", "Pick a folder and describe what you want: Code creates the files and shows on the side what it's doing. Before anything that can't be undone, it asks you.")),
    ]
    alt = {
        "benvenuto": T("La finestra di Nexus appena aperta: Locale, Cloud e Code in alto a sinistra, il buco nero e il saluto", "The Nexus window just opened: Local, Cloud and Code at the top left, the black hole and the greeting"),
        "risposta": T("Una risposta di Nexus: un piano di studio di tre giorni, scritto dal modello sul PC", "An answer from Nexus: a three-day study plan, written by the model on the PC"),
        "creazione": T("Nexus ha creato la pagina di una pizzeria, con l'anteprima nel pannello a destra", "Nexus has made a page for a pizzeria, with the preview in the panel on the right"),
        "code": T("La sezione Code: le azioni in chat, una domanda con due scelte e la lista delle cose da fare a lato", "The Code section: its actions in the chat, a question with two choices and the to-do list on the side"),
    }
    foto = "".join(f'''
          <img class="app-foto" src="{img}{n}-1280.webp" srcset="{img}{n}-720.webp 720w, {img}{n}-1280.webp 1280w, {img}{n}.webp 2560w" sizes="(max-width: 860px) 100vw, 75vw" width="1280" height="820" draggable="false" {'fetchpriority="high"' if i == 0 else 'loading="lazy"'} alt="{alt[n]}">''' for i, (n, *_) in enumerate(passi))
    didascalie = "".join(f'''
          <div class="app-passo"><span class="etichetta">{e}</span><h3>{h}</h3><p>{p}</p></div>''' for _, e, h, p in passi)
    app = f'''
  <section class="app-scena" id="app" data-scena="app">
    <div class="gabbia app-testa">
      <span class="etichetta">{T("Come funziona", "How it works")}</span>
      <h2 class="titolo-grande">{T('Apri, chiedi, <span class="serif">crea.</span>', 'Open, ask, <span class="serif">create.</span>')}</h2>
    </div>
    <div class="app-palco">
      <div class="app-finestra">{foto}
      </div>
      <div class="app-passi" aria-live="polite">{didascalie}
      </div>
    </div>
  </section>
'''

    modi_dati = [
        ("locale", T("Locale", "Local"), T("Niente esce dal computer.", "Nothing leaves your computer."),
         T("I modelli girano sul computer, anche offline. Li scarichi scrivendo il nome; Nexus avvisa se sono troppo grandi per il tuo PC.", "Models run on your computer, even offline. Download one by typing its name; Nexus warns you if it's too big for your PC."),
         ["Ollama", "LM Studio", "Jan", "llama.cpp", "vLLM", "KoboldCpp"]),
        ("cloud", "Cloud", T("Modelli enormi, quando servono.", "Huge models, when you need them."),
         T("Incolli la chiave di un servizio. Se uno raggiunge il limite passa al prossimo; se non risponde nessuno, risponde il PC.", "Paste a service's key. If one hits its limit Nexus moves to the next; if none answers, your PC does."),
         ["NVIDIA", "Groq", "Gemini", "Cerebras", "Mistral", "OpenRouter", "DeepSeek", "OpenAI"]),
        ("code", "Code", T("Scrive programmi e siti.", "It writes programs and websites."),
         T("Descrivi un programma, un sito o un gioco: crea i file nella cartella che scegli, salva una copia prima di ogni modifica, chiede prima di ciò che non si annulla e la volta dopo riprende da dove era rimasto.", "Describe a program, a website or a game: it creates the files in the folder you choose, saves a copy before every edit, asks before anything that can't be undone and next time picks up where it left off."),
         [T("niente da installare", "nothing to install"), "Ollama", T("tutti i servizi cloud", "every cloud service")]),
        ("craft", "Craft", T("I tuoi file, con l'IA accanto.", "Your files, with AI beside you."),
         T("Word, Excel con oltre 680 formule, PowerPoint con Presenta, PDF da annotare e firmare, e codice come in VS Code con il terminale vero. L'IA scrive nel file mentre guardi, e ogni modifica si annulla.", "Word, Excel with 680+ formulas, PowerPoint with Present, PDFs to annotate and sign, and code like VS Code with a real terminal. The AI writes in the file while you watch, and every change can be undone."),
         ["Word", "Excel", "PowerPoint", "PDF", T("Codice", "Code")]),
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
        (T("Sceglie il modello", "It picks the model"), T("In Automatico usa il modello adatto alla domanda (foto, codice, ragionamento), preferendo quello già acceso.", "In Automatic it uses the right model for the question (photo, code, reasoning), preferring the one already running.")),
        (T("Gestisce i modelli sul PC", "It manages models on your PC"), T("Vedi quelli scaricati e quanto pesano, li elimini, ne aggiungi uno scrivendo il nome.", "See your downloaded models and their size, delete them, add one by typing its name.")),
        (T("Ricorda e impara", "It remembers and learns"), T("La memoria tiene ciò che vuoi che sappia di te; negli appunti si segna gli errori da non ripetere.", "Memory keeps what you want it to know about you; in its notes it writes down mistakes not to repeat.")),
        (T("Progetti", "Projects"), T("Raggruppano le chat; con una cartella o un repository di GitHub, Nexus lavora lì con il tuo permesso.", "They group chats; with a folder or a GitHub repository, Nexus works there with your permission.")),
        (T("Internet e collegamenti", "Web and connections"), T("Cerca online citando le fonti, e legge GitHub e Notion dopo che accedi.", "It searches the web citing sources, and reads GitHub and Notion once you sign in.")),
        (T("Chat lunghe", "Long chats"), T("Quando la chat diventa lunga, il modello la riassume da solo e tiene a mente quello che serve, anche quelli piccoli.", "When a chat gets long, the model summarizes it on its own and keeps what matters in mind, small ones too.")),
        (T("Schermo diviso", "Split screen"), T("Trascina una chat o Craft verso destra e si apre accanto: leggi e scrivi in tutte e due.", "Drag a chat or Craft to the right and it opens alongside: read and write in both.")),
        (T("Leggero sul PC", "Light on your PC"), T("Ai modelli sul computer dà istruzioni brevi: rispondono più in fretta e restano sul punto.", "It gives models on your computer short instructions: they answer faster and stay on point.")),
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
            <li class="ora"><span class="quando">{T("Adesso", "Now")}</span><strong>{T("Beta privata · versione 0.9.12", "Private beta · version 0.9.12")}</strong><p>{T("Per Windows; Mac e Linux arrivano con la 1.0. Ti arriva un'email con il codice d'invito e il link per scaricarla; gli aggiornamenti arrivano da soli.", "For Windows; Mac and Linux arrive with 1.0. You get an email with your invite code and the download link; updates install themselves.")}</p></li>
            <li><span class="quando">{T("Poi", "Then")}</span><strong>{T("Versione 1.0", "Version 1.0")}</strong><p>{T("Un acquisto singolo di pochi euro, senza abbonamento.", "A one-time purchase of a few euros, no subscription.")}</p></li>
          </ol>
        </div>
      </div>
    </div>
  </section>
"""

    domande_dati = [
        (T("Quando potrò scaricare Nexus?", "When can I download Nexus?"), T("La beta privata è già partita: iscriviti e ti arriva un'email con il codice d'invito e il link per scaricarla.", "The private beta has already started: sign up and you'll get an email with your invite code and the download link.")),
        (T("Che computer serve?", "What computer do I need?"), T("Windows (Mac e Linux arrivano con la 1.0). Con 16 GB di RAM girano bene modelli fino a 9 miliardi di parametri; con meno si usano modelli più piccoli, oppure il cloud. Nexus ti dice quali vanno bene.", "Windows (Mac and Linux arrive with 1.0). With 16 GB of RAM, models up to 9 billion parameters run well; with less you use smaller models, or the cloud. Nexus tells you which ones fit.")),
        (T("Serve internet?", "Do I need internet?"), T("No, in Locale Nexus funziona anche offline. Internet serve per il Cloud, per cercare online, per scaricare i modelli e per gli aggiornamenti.", "No, in Local Nexus works offline. You need internet for Cloud, web search, downloading models and updates.")),
        (T("Dove finiscono le mie chat?", "Where do my chats go?"), T("Nella cartella di Nexus sul tuo PC. Nexus non ha un server suo e non raccoglie statistiche. In Locale i messaggi non lasciano il computer; in Cloud e in Code vanno solo al servizio che hai scelto.", "Into the Nexus folder on your PC. Nexus has no server of its own and collects no statistics. In Local your messages never leave the computer; in Cloud and Code they only go to the service you chose.")),
        (T("C'è in inglese?", "Is it in Italian too?"), T("Sì: l'interfaccia è in italiano e in inglese, e i modelli rispondono nella lingua in cui scrivi.", "Yes: the interface is in English and Italian, and the models answer in the language you write in.")),
        (T("Quanto costerà?", "How much will it cost?"), T("Pochi euro, una volta sola, con gli aggiornamenti compresi. Niente abbonamenti e niente pubblicità.", "A few euros, once, with updates included. No subscriptions and no ads.")),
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
    corpo = apertura + nastro + app + modi + funzioni + confronto + lista + domande + "\n" + sez("contatore")
    return testa + testata + corpo + piede


if __name__ == "__main__":
    # l'inglese e' la pagina principale (/), l'italiano sta in /it/
    for lang, file in [("en", "index.html"), ("it", "it/index.html")]:
        (RADICE / file).write_text(pagina(lang))
        print("scritto", file)
