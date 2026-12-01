// Gli effetti del sito di Nexus: il buco nero (WebGL), la demo "Provalo qui", il tour che resta fermo mentre scorri,
// le mini-animazioni, la luce che segue il cursore e la versione dell'app. Tutto parte solo quando si vede, e chi
// preferisce meno movimento vede una versione ferma. I testi cambiano con <html lang>.
(() => {
  const radice = document.documentElement;
  const EN = radice.lang === "en";
  const piano = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  // Esegue f quando l'elemento entra (true) o esce (false) dallo schermo.
  const quandoVisibile = (el, f, margine = "0px") => {
    if (!el) return;
    if (!("IntersectionObserver" in window)) return f(true);
    new IntersectionObserver(([v]) => f(v.isIntersecting), { rootMargin: margine }).observe(el);
  };

  // ============================================================
  //  BUCO NERO (WebGL): disco, anello di luce, luce piegata dietro, stelle.
  //  Si disegna a risoluzione ridotta e si ferma quando non si vede.
  // ============================================================
  const tela = document.getElementById("disco");
  const apertura = document.querySelector(".apertura");
  const gl = tela && tela.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true, powerPreference: "low-power" });
  if (!gl) apertura?.classList.add("senza-gl");
  else {
    const vs = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const fs = `precision mediump float;
uniform vec2 R;uniform float T,S,P,K;uniform vec2 M;uniform vec3 A,B,C;uniform float L;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p*=2.03;a*=.5;}return v;}
vec3 pal(float t){t=fract(t);return t<.3333?mix(A,B,t*3.):t<.6666?mix(B,C,(t-.3333)*3.):mix(C,A,(t-.6666)*3.);}
void main(){
  vec2 uv=(gl_FragCoord.xy-vec2(.5*R.x,R.y-P))/K; uv-=M*.025;
  float r0=.075*(1.+S*.5), r=length(uv), la=atan(uv.y,uv.x);
  vec2 q=uv-uv/max(r,1e-4)*(r0*r0*1.8/max(r,r0*.6));
  vec2 sp=q*55.; float st=h(floor(sp));
  float stella=st>.986?smoothstep(.14,0.,length(fract(sp)-.5))*(.55+.45*sin(T*1.7+st*60.)):0.;
  float tilt=.2; vec2 e=vec2(uv.x,uv.y/tilt); float er=length(e), ea=atan(e.y,e.x);
  float banda=smoothstep(r0*1.25,r0*1.8,er)*smoothstep(r0*6.,r0*2.2,er);
  float tur=fbm(vec2(ea*2.5+T*.32-er*7.,er*13.-T*.45));
  float dop=.55+.6*(.5-.5*cos(ea));
  float disco=banda*(.25+tur)*dop;
  vec3 dc=pal(ea/6.2832+T*.025)*disco*1.5;
  float lr=smoothstep(r0*1.2,r0*1.45,r)*smoothstep(r0*2.7,r0*1.55,r);
  float lt=fbm(vec2(la*2.5-T*.28,r*18.));
  float lente=lr*(.25+lt)*smoothstep(-.015,.05,uv.y)*.95;
  vec3 lc=pal(la/6.2832+.5+T*.025)*lente;
  float anello=exp(-pow((r-r0*1.1)/(r0*.07),2.));
  vec3 ac=pal(la/6.2832+T*.04)*anello*1.7;
  float alone=exp(-(r-r0)/(r0*1.4))*.22*step(r0,r);
  vec3 alc=pal(T*.02+.2)*alone;
  float orizzonte=smoothstep(r0*1.04,r0*.97,r);
  float davanti=uv.y<0.?1.:1.-orizzonte;
  vec3 col=(vec3(stella*(1.-L*.85))+lc+alc)*(1.-orizzonte)+dc*davanti+ac;
  float a=clamp(max(max(col.r,col.g),col.b),0.,1.);
  a=max(a,orizzonte);
  col+=vec3(.012,.012,.02)*orizzonte;
  gl_FragColor=vec4(col,a)*(1.-S*.85);
}`;
    const shader = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) apertura?.classList.add("senza-gl");
    else {
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const pos = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
      const u = Object.fromEntries(["R", "T", "S", "M", "A", "B", "C", "L", "P", "K"].map((k) => [k, gl.getUniformLocation(prog, k)]));
      // i colori arrivano dal tema (--iri-a/b/c), riletti solo quando il tema cambia
      const rgb = (v) => { const d = document.createElement("i"); d.style.color = v; document.body.append(d);
        const m = getComputedStyle(d).color.match(/\d+(\.\d+)?/g).map(Number); d.remove(); return m.slice(0, 3).map((x) => x / 255); };
      const colori = () => { const c = getComputedStyle(radice);
        ["A", "B", "C"].forEach((k, i) => gl.uniform3fv(u[k], rgb(c.getPropertyValue(["--iri-a", "--iri-b", "--iri-c"][i]).trim())));
        gl.uniform1f(u.L, radice.dataset.theme === "light" ? 1 : 0); };
      colori();
      new MutationObserver(() => { colori(); if (fermo) requestAnimationFrame(disegna); }).observe(radice, { attributes: true, attributeFilter: ["data-theme"] });
      // Leggerezza: si disegna a risoluzione ridotta e a 30 fotogrammi al secondo; se il PC o il telefono fatica
      // (si misura da solo) abbassa la qualita', e se fatica ancora resta fermo come un'immagine.
      // Senza una vera scheda grafica (disegno "software") parte gia' fermo.
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const software = /swiftshader|llvmpipe|software|basic render/i.test(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "");
      let fermo = piano || software;
      let scala = Math.min(devicePixelRatio || 1, 1.5) * (innerWidth < 700 ? 0.42 : 0.55);
      let mx = 0, my = 0, tx = 0, ty = 0, visibile = false, giro = false, ultimo = 0, misure = [];
      if (fine) addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
      const t0 = performance.now();
      function disegna(adesso) {
        giro = false;
        if (!fermo && adesso - ultimo < 31) { giro = true; requestAnimationFrame(disegna); return; }
        const inizio = performance.now(); ultimo = adesso;
        const w = Math.round(tela.clientWidth * scala), h = Math.round(tela.clientHeight * scala);
        if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; gl.viewport(0, 0, w, h); }
        mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
        const s = Math.min(1, Math.max(0, scrollY / (apertura.offsetHeight || 1)));
        const stretto = innerWidth < 700; gl.uniform1f(u.P, (stretto ? 150 : 185) * scala); gl.uniform1f(u.K, (stretto ? 30 : 44) * scala / 0.075);
        gl.uniform2f(u.R, w, h); gl.uniform1f(u.T, fermo ? 4 : (adesso - t0) / 1000); gl.uniform1f(u.S, s); gl.uniform2f(u.M, mx, -my);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (!fermo) {
          gl.finish(); misure.push(performance.now() - inizio);
          if (misure.length === 20) {
            const media = misure.reduce((a, b) => a + b) / misure.length; misure = [];
            if (media > 12 && scala > 0.3) scala *= 0.7;       // fatica: meno pixel
            else if (media > 12) fermo = true;                  // fatica ancora: resta fermo
          }
        }
        if (!fermo && visibile && !document.hidden) { giro = true; requestAnimationFrame(disegna); }
      }
      const avvia = () => { if (!giro && visibile && !document.hidden) { giro = true; requestAnimationFrame(disegna); } };
      // parte dopo il caricamento della pagina, per non rallentare la prima apertura
      const parti = () => quandoVisibile(tela, (v) => { visibile = v; if (fermo) requestAnimationFrame(disegna); else avvia(); });
      if (document.readyState === "complete") setTimeout(parti, 150); else addEventListener("load", () => setTimeout(parti, 150), { once: true });
      document.addEventListener("visibilitychange", avvia);
      addEventListener("resize", () => { if (fermo) requestAnimationFrame(disegna); }, { passive: true });
    }
  }

  // ============================================================
  //  PROVALO QUI: una finestra di Nexus con risposte preparate (niente server).
  // ============================================================
  const demo = document.querySelector(".demo");
  if (demo) {
    const D = EN ? {
      locale: { stato: "Ollama · all local", modello: "qwen3.5:9b", proposte: ["Plan my week of study", "Explain black holes simply", "What's for dinner with eggs and courgettes?"] },
      cloud: { stato: "Cloud · Gemini, Groq", modello: "gemini-flash", proposte: ["Write a cover letter for a café job", "Summarise the French Revolution", "Translate “good luck” into Japanese"] },
      code: { stato: "Code · qwen3-coder", modello: "qwen3-coder", proposte: ["Make me a snake game", "Build a page for my band", "Make a to-do list app"] },
      ciao: "Good evening! What shall we work on?", pensa: "Thinking…", tu: "You", nexus: "Nexus",
      generica: { locale: "This is a little demo in your browser, so my answers are ready-made. In the real Nexus the model on **your PC** would answer this, even without internet. Try one of the suggestions below!",
        cloud: "This is a demo, so the answer is ready-made. In the real Nexus a big model in the **cloud** would answer, and if a service runs out of messages Nexus moves to the next one.",
        code: "In the real Nexus, Code would now create the files in the folder you choose. Try “Make me a snake game” to see how it works!" },
      cambio: "Gemini · limit reached → Groq takes over",
      azioni: ["Writing index.html", "Writing game.js", "Writing style.css"], todo: ["Create the game page", "Choose the colours", "Add the score"],
      domanda: "What style do you want for the game?", scelte: ["Retro", "Modern"], fatto: (s) => `Done! Your snake game is ready in a **${s.toLowerCase()}** style: arrow keys to move, the score in the top corner. Open index.html in the browser to play.`,
      demoNota: "Demo: ready-made answers",
    } : {
      locale: { stato: "Ollama · tutto in locale", modello: "qwen3.5:9b", proposte: ["Organizzami la settimana di studio", "Spiegami i buchi neri in modo semplice", "Cosa cucino con uova e zucchine?"] },
      cloud: { stato: "Cloud · Gemini, Groq", modello: "gemini-flash", proposte: ["Scrivi una lettera per lavorare in un bar", "Riassumi la Rivoluzione francese", "Come si dice “buona fortuna” in giapponese?"] },
      code: { stato: "Code · qwen3-coder", modello: "qwen3-coder", proposte: ["Creami il gioco del serpente", "Fai una pagina per la mia band", "Fai un'app per la lista della spesa"] },
      ciao: "Buonasera! Su cosa lavoriamo?", pensa: "Ci penso…", tu: "Tu", nexus: "Nexus",
      generica: { locale: "Questa è una piccola demo nel browser, quindi le risposte sono preparate. Nel Nexus vero qui risponderebbe il modello **sul tuo PC**, anche senza internet. Prova una delle proposte qui sotto!",
        cloud: "È una demo, quindi la risposta è preparata. Nel Nexus vero risponderebbe un modello enorme nel **cloud**, e se un servizio finisce i messaggi Nexus passa al prossimo.",
        code: "Nel Nexus vero, Code creerebbe adesso i file nella cartella che scegli tu. Prova “Creami il gioco del serpente” per vedere come lavora!" },
      cambio: "Gemini · limite raggiunto → risponde Groq",
      azioni: ["Scrivo index.html", "Scrivo gioco.js", "Scrivo stile.css"], todo: ["Creare la pagina del gioco", "Scegliere i colori", "Aggiungere il punteggio"],
      domanda: "Che stile vuoi per il gioco?", scelte: ["Retrò", "Moderno"], fatto: (s) => `Fatto! Il gioco del serpente è pronto in stile **${s.toLowerCase()}**: frecce per muoverti, il punteggio in alto. Apri index.html nel browser per giocare.`,
      demoNota: "Demo: risposte preparate",
    };
    // le risposte preparate: si sceglie quella con piu' parole in comune con la domanda
    const R = EN ? [
      [["week", "study", "plan"], "Here's a calm plan for your week:\n\n- **Mon–Tue**: maths, 45 minutes plus a 10-minute break\n- **Wed**: history, with a one-page summary\n- **Thu**: English, 20 new words\n- **Fri**: quick review of everything\n\nWant me to put it in your reminders?"],
      [["black", "hole", "holes"], "A black hole is a place where gravity is so strong that **not even light can escape**. It forms when a huge star collapses on itself.\n\nAround it, gas spins very fast and glows: that's the bright ring you see in photos. Like the one at the top of this page!"],
      [["dinner", "eggs", "courgettes", "cook"], "A **courgette omelette**, ready in 15 minutes:\n\n1. Slice 2 courgettes and cook them in a pan with oil and salt\n2. Beat 4 eggs with a little parmesan\n3. Pour over the courgettes, cover, low heat for 8 minutes\n\nEnjoy!"],
      [["letter", "cover", "café", "job"], "**Dear Café Aurora team,**\n\nI'd love to join you as a waiter. I'm friendly, quick on my feet and happy to work weekends. I've helped at local events and I enjoy talking with people.\n\nI'd be glad to come in for a trial shift.\n\nBest wishes,\nGiulia"],
      [["french", "revolution", "summarise"], "**The French Revolution (1789–1799)** in three steps:\n\n1. **Crisis**: debt, hunger and an unfair tax system\n2. **Revolt**: the storming of the Bastille and the Declaration of the Rights of Man\n3. **Change**: the end of the monarchy, the Terror, then Napoleon\n\nWant 10 quiz questions?"],
      [["japanese", "luck", "translate"], "“Good luck” in Japanese is **頑張って** (*ganbatte*). It literally means “do your best”, and it's what friends say before an exam or a match."],
    ] : [
      [["settimana", "studio", "organizzami"], "Ecco una settimana tranquilla:\n\n- **Lun–Mar**: matematica, 45 minuti più 10 di pausa\n- **Mer**: storia, con un riassunto di una pagina\n- **Gio**: inglese, 20 parole nuove\n- **Ven**: ripasso veloce di tutto\n\nVuoi che te lo metta nei promemoria?"],
      [["buchi", "neri", "buco", "nero"], "Un buco nero è un posto dove la gravità è così forte che **neanche la luce riesce a scappare**. Nasce quando una stella enorme collassa su se stessa.\n\nIntorno, il gas gira velocissimo e si illumina: è l'anello luminoso che vedi nelle foto. Come quello in cima a questa pagina!"],
      [["cucino", "uova", "zucchine", "cena"], "Una **frittata di zucchine**, pronta in 15 minuti:\n\n1. Taglia 2 zucchine a rondelle e cuocile in padella con olio e sale\n2. Sbatti 4 uova con un po' di parmigiano\n3. Versa sulle zucchine, coperchio, fuoco basso per 8 minuti\n\nBuon appetito!"],
      [["lettera", "lavorare", "bar"], "**Gentile staff del Bar Aurora,**\n\nmi piacerebbe lavorare con voi come cameriera. Sono gentile, veloce e disponibile anche nel fine settimana. Ho già dato una mano a feste e sagre del paese e mi piace stare con le persone.\n\nSarei felice di fare una prova.\n\nCordiali saluti,\nGiulia"],
      [["rivoluzione", "francese", "riassumi"], "**La Rivoluzione francese (1789–1799)** in tre passi:\n\n1. **Crisi**: debiti, fame e tasse ingiuste\n2. **Rivolta**: la presa della Bastiglia e la Dichiarazione dei diritti dell'uomo\n3. **Cambiamento**: la fine della monarchia, il Terrore, poi Napoleone\n\nVuoi 10 domande per ripassare?"],
      [["giapponese", "fortuna"], "“Buona fortuna” in giapponese si dice **頑張って** (*ganbatte*). Vuol dire “fai del tuo meglio”, ed è quello che si dicono gli amici prima di un esame o di una partita."],
    ];
    const conv = demo.querySelector(".demo-conv"), campo = demo.querySelector(".demo-casella textarea"), modulo = demo.querySelector(".demo-casella");
    const proposte = demo.querySelector(".demo-proposte"), stato = demo.querySelector(".demo-stato"), modello = demo.querySelector(".demo-modello");
    const linguette = [...demo.querySelectorAll("[data-sezione]")];
    let sezione = "locale", occupato = false;
    const pulisci = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const md = (t) => pulisci(t).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>")
      .split("\n\n").map((b) => /^(- |\d\. )/.test(b) ? `<${b.startsWith("- ") ? "ul" : "ol"}>${b.split("\n").map((l) => `<li>${l.replace(/^(- |\d\. )/, "")}</li>`).join("")}</${b.startsWith("- ") ? "ul" : "ol"}>` : `<p>${b.replace(/\n/g, "<br>")}</p>`).join("");
    const attesa = (ms) => new Promise((r) => setTimeout(r, piano ? 0 : ms));
    const giu = () => conv.scrollTo({ top: conv.scrollHeight, behavior: piano ? "auto" : "smooth" });
    const bolla = (cls, html) => { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; conv.append(d); giu(); return d; };
    // il testo arriva a pezzi, come nell'app
    const scrivi = async (el, testo) => {
      const parole = testo.split(/(\s+)/);
      for (let i = 1; i <= parole.length; i += 3) { el.innerHTML = md(parole.slice(0, i).join("")); if (i % 12 === 1) giu(); await attesa(38); }
      el.innerHTML = md(testo); giu();
    };
    const mostraProposte = () => {
      proposte.innerHTML = D[sezione].proposte.map((p) => `<button type="button">${pulisci(p)}</button>`).join("");
      stato.textContent = D[sezione].stato; modello.textContent = D[sezione].modello;
    };
    const cambia = (s) => {
      if (occupato || s === sezione) return; sezione = s; demo.dataset.vista = s;
      linguette.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.sezione === s)));
      conv.innerHTML = ""; bolla("demo-saluto", `<span>${pulisci(D.ciao)}</span>`); mostraProposte();
    };
    linguette.forEach((b) => b.addEventListener("click", () => cambia(b.dataset.sezione)));
    const trova = (testo) => {
      const parole = testo.toLowerCase().split(/[^a-zà-ùéè0-9]+/i);
      let meglio = null, punti = 0;
      for (const [chiavi, risposta] of R) { const p = chiavi.filter((k) => parole.includes(k)).length; if (p > punti) { punti = p; meglio = risposta; } }
      return meglio;
    };
    const manda = async (testo) => {
      testo = testo.trim(); if (!testo || occupato) return;
      occupato = true; demo.classList.add("pensa"); campo.value = ""; proposte.innerHTML = "";
      conv.querySelector(".demo-saluto")?.remove();
      bolla("demo-tu", pulisci(testo));
      const r = bolla("demo-r", `<span class="demo-autore">${D.nexus} · ${pulisci(D[sezione].modello)}</span><div class="demo-testo"><span class="demo-punti"><i></i><i></i><i></i></span></div>`);
      const corpo = r.querySelector(".demo-testo");
      await attesa(700);
      if (sezione === "code" && !/band|app|lista|list/i.test(testo) && /serpente|snake|gioco|game/i.test(testo)) {
        corpo.innerHTML = `<div class="demo-azioni"></div><ul class="demo-todo">${D.todo.map((t) => `<li>${pulisci(t)}</li>`).join("")}</ul>`;
        const az = corpo.querySelector(".demo-azioni"), voci = corpo.querySelectorAll(".demo-todo li");
        for (let i = 0; i < D.azioni.length; i++) { az.insertAdjacentHTML("beforeend", `<span>${pulisci(D.azioni[i])}</span>`); giu(); await attesa(450); }
        voci[0].className = "fatta"; voci[1].className = "ora"; await attesa(400);
        const dom = bolla("demo-domanda", `<strong>${pulisci(D.domanda)}</strong><div>${D.scelte.map((s) => `<button type="button">${pulisci(s)}</button>`).join("")}</div>`);
        const scelta = await new Promise((ok) => dom.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => ok(b.textContent), { once: true })));
        dom.querySelectorAll("button").forEach((b) => { b.disabled = true; if (b.textContent === scelta) b.classList.add("scelta"); });
        voci[1].className = "fatta"; voci[2].className = "ora"; await attesa(500); voci[2].className = "fatta";
        const fine = bolla("demo-r", `<span class="demo-autore">${D.nexus} · ${pulisci(D[sezione].modello)}</span><div class="demo-testo"></div>`);
        await scrivi(fine.querySelector(".demo-testo"), D.fatto(scelta));
      } else {
        if (sezione === "cloud") { corpo.insertAdjacentHTML("beforebegin", `<span class="demo-cambio">${pulisci(D.cambio)}</span>`); await attesa(500); }
        const risposta = (sezione !== "code" && trova(testo)) || D.generica[sezione];
        await scrivi(corpo, risposta);
      }
      occupato = false; demo.classList.remove("pensa"); mostraProposte();
    };
    proposte.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) manda(b.textContent); });
    modulo.addEventListener("submit", (e) => { e.preventDefault(); manda(campo.value); });
    campo.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); manda(campo.value); } });
    cambia("locale"); sezione = "locale"; demo.dataset.vista = "locale";
    conv.innerHTML = ""; bolla("demo-saluto", `<span>${pulisci(D.ciao)}</span>`); mostraProposte();
  }

  // ============================================================
  //  TOUR: lo schermo resta fermo, i passi scorrono e cambiano la schermata.
  // ============================================================
  const tour = document.querySelector(".tour");
  if (tour && "IntersectionObserver" in window) {
    const passi = [...tour.querySelectorAll(".tour-passo")], foto = [...tour.querySelectorAll(".tour-schermo img")], punti = [...tour.querySelectorAll(".tour-punti i")];
    const attiva = (i) => { passi.forEach((p, j) => p.classList.toggle("attivo", j === i)); foto.forEach((f, j) => f.classList.toggle("attiva", j === i)); punti.forEach((p, j) => p.classList.toggle("attivo", j === i)); };
    const io = new IntersectionObserver((voci) => voci.forEach((v) => { if (v.isIntersecting) attiva(passi.indexOf(v.target)); }), { rootMargin: "-45% 0px -45% 0px" });
    passi.forEach((p) => io.observe(p));
    attiva(0);
  }

  // ============================================================
  //  MINI-ANIMAZIONI: girano solo quando sono sullo schermo.
  // ============================================================
  document.querySelectorAll("[data-anima]").forEach((el) => quandoVisibile(el, (v) => el.classList.toggle("gira", v && !piano), "-10% 0px"));

  // ============================================================
  //  LUCE CHE SEGUE IL CURSORE e BOTTONI MAGNETICI (solo con il mouse)
  // ============================================================
  if (fine && !piano) {
    const luce = document.createElement("div"); luce.className = "luce-cursore"; luce.setAttribute("aria-hidden", "true"); document.body.append(luce);
    let lx = innerWidth / 2, ly = innerHeight / 2, cx = lx, cy = ly, va = false;
    addEventListener("pointermove", (e) => { lx = e.clientX; ly = e.clientY; if (!va) { va = true; requestAnimationFrame(segui); } }, { passive: true });
    function segui() {
      cx += (lx - cx) * 0.18; cy += (ly - cy) * 0.18;
      luce.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      va = Math.abs(lx - cx) + Math.abs(ly - cy) > 0.5; if (va) requestAnimationFrame(segui);
    }
    document.querySelectorAll(".bottone.pieno, .lingua, .tema").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect();
        b.style.translate = `${((e.clientX - r.left) / r.width - 0.5) * 8}px ${((e.clientY - r.top) / r.height - 0.5) * 6}px`; });
      b.addEventListener("pointerleave", () => { b.style.translate = ""; });
    });
  }

  // ============================================================
  //  VERSIONE DELL'APP: letta dall'ultima release su GitHub (con quella scritta nella pagina come riserva)
  // ============================================================
  const versione = document.getElementById("versione");
  if (versione) {
    const metti = (v) => { if (/^\d+\.\d+(\.\d+)?$/.test(v)) versione.textContent = v; };
    let salvata = null; try { salvata = sessionStorage.getItem("nexus-versione"); } catch {}
    if (salvata) metti(salvata);
    else fetch("https://api.github.com/repos/sasvi31-1-1/nexus-ai/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? r.json() : null)).then((d) => { const v = String(d?.tag_name ?? "").replace(/^[^\d]*/, ""); metti(v); try { sessionStorage.setItem("nexus-versione", v); } catch {} })
      .catch(() => {});
  }
})();
