// Anteprima: il disco di particelle di Nexus in 3D vero (Three.js), con la camera che si muove mentre scorri e
// la finestra dell'app che fluttua nello spazio. Solo per la pagina /anteprima/: il sito vero non lo usa ancora.
import * as THREE from "/lib/three.module.min.js";

const radice = document.documentElement;
// l'anteprima è pensata solo al buio: si blocca il tema scuro e si nasconde il tasto
radice.dataset.theme = "dark";
document.getElementById("tema")?.remove();
const tela = document.getElementById("spazio");
const piano = matchMedia("(prefers-reduced-motion: reduce)").matches;
const stretto = () => innerWidth < 861;

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: false, alpha: true, powerPreference: "high-performance" }); }
catch { radice.classList.add("senza-3d"); }

if (renderer) {
  radice.classList.add("tre-pronto");
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  const scena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 120);
  scena.add(camera);

  // ---------- il disco: punti che girano più veloci vicino al centro, nei colori di Nexus ----------
  const disco = new THREE.Group();
  scena.add(disco);
  const N = stretto() ? 7000 : 16000;
  const raggio = new Float32Array(N), angolo = new Float32Array(N), altezza = new Float32Array(N), vel = new Float32Array(N), dim = new Float32Array(N), colore = new Float32Array(N * 3);
  const PAL = [new THREE.Color("#ff5f86"), new THREE.Color("#ffb46a"), new THREE.Color("#6fd3ff"), new THREE.Color("#ece9e3")];
  let seme = 7; const rnd = () => ((seme = (seme * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < N; i++) {
    const r = 1.3 + Math.pow(rnd(), 1.5) * 6.5;
    raggio[i] = r; angolo[i] = rnd() * Math.PI * 2;
    altezza[i] = (rnd() - 0.5) * 0.06 * r * (rnd() < 0.08 ? 4 : 1);
    vel[i] = 0.55 / Math.pow(r, 1.5);
    dim[i] = 0.5 + rnd() * 1.1;
    const c = r < 1.55 && rnd() < 0.6 ? PAL[3] : PAL[Math.floor(rnd() * 3)];
    colore.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  for (const [nome, dati, n] of [["aRaggio", raggio, 1], ["aAngolo", angolo, 1], ["aAltezza", altezza, 1], ["aVel", vel, 1], ["aDim", dim, 1], ["aColore", colore, 3]])
    geo.setAttribute(nome, new THREE.BufferAttribute(dati, n));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 8);
  const uni = { uTempo: { value: 0 }, uScala: { value: 1 }, uLuce: { value: 1 } };
  const punti = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aRaggio, aAngolo, aAltezza, aVel, aDim; attribute vec3 aColore;
      uniform float uTempo, uScala; varying vec3 vColore; varying float vVicino;
      void main() {
        float a = aAngolo + uTempo * aVel;
        vec4 mv = modelViewMatrix * vec4(cos(a) * aRaggio, aAltezza, sin(a) * aRaggio, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aDim * uScala / -mv.z;
        vColore = aColore; vVicino = smoothstep(5.0, 1.3, aRaggio);
      }`,
    fragmentShader: `
      uniform float uLuce; varying vec3 vColore; varying float vVicino;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vColore * (0.5 + vVicino * 0.55) * uLuce, a * (0.28 + vVicino * 0.42) * uLuce);
      }`,
  }));
  disco.add(punti);

  // orizzonte: una sfera nera che copre i punti dietro
  const orizzonte = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: 0x030305 }));
  disco.add(orizzonte);
  // anello di luce: sottile, con l'arcobaleno che gira intorno
  const anello = new THREE.Mesh(new THREE.TorusGeometry(1.07, 0.018, 12, 160), new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float uTempo, uLuce; varying vec2 vUv;
      vec3 pal(float t){ t = fract(t); vec3 a = vec3(1.0,0.37,0.53), b = vec3(1.0,0.71,0.42), c = vec3(0.44,0.83,1.0);
        return t < 0.333 ? mix(a,b,t*3.0) : t < 0.666 ? mix(b,c,(t-0.333)*3.0) : mix(c,a,(t-0.666)*3.0); }
      void main(){ gl_FragColor = vec4(pal(vUv.x + uTempo * 0.03) * 1.6 * uLuce, uLuce); }`,
  }));
  anello.lookAt(0, 0, 1); disco.add(anello);
  // alone morbido dietro l'anello
  const t = document.createElement("canvas"); t.width = t.height = 128;
  const g = t.getContext("2d"), rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, "rgba(255,180,106,0.35)"); rg.addColorStop(0.35, "rgba(255,95,134,0.10)"); rg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
  const alone = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(t), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  alone.scale.set(4.2, 4.2, 1); alone.renderOrder = -1; disco.add(alone);
  disco.rotation.x = 0.16;

  // ---------- la finestra dell'app: due piani che si scambiano le schermate ----------
  const caricatore = new THREE.TextureLoader();
  const nomi = [...document.querySelectorAll(".app3d-foto img")].map((i) => i.currentSrc || i.src);
  const texture = nomi.map((n) => { const tx = caricatore.load(n); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx; });
  const finestra = new THREE.Group(); camera.add(finestra);
  const piani = [0, 1].map(() => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.025), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false }));
    m.renderOrder = 10; finestra.add(m); return m;
  });
  const cornice = new THREE.Mesh(new THREE.PlaneGeometry(1.63, 1.055), new THREE.MeshBasicMaterial({ color: 0x26252c, transparent: true, opacity: 0, depthTest: false }));
  cornice.position.z = -0.002; cornice.renderOrder = 9; finestra.add(cornice);

  // ---------- scorrimento: dove siamo nella pagina ----------
  const sezApp = document.querySelector(".app3d"), passi = [...document.querySelectorAll(".app3d-passo")];
  const apertura = document.querySelector(".apertura"), fondo = document.querySelector("#lista-attesa");
  const tra = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const liscia = (x) => x * x * (3 - 2 * x);
  const mix = (a, b, p) => a + (b - a) * p;
  let mx = 0, my = 0, tmx = 0, tmy = 0, passoMostrato = -1;
  addEventListener("pointermove", (e) => { tmx = e.clientX / innerWidth - 0.5; tmy = e.clientY / innerHeight - 0.5; }, { passive: true });

  const misura = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    uni.uScala.value = (stretto() ? 22 : 30) * renderer.getPixelRatio();
    // la finestra sta a destra su schermi larghi, sotto il testo sui telefoni
    if (stretto()) { finestra.position.set(0, -0.62, -4); finestra.scale.setScalar(Math.min(1.25, camera.aspect * 1.9)); finestra.rotation.set(0, 0, 0); }
    else { finestra.position.set(0.95 * Math.min(camera.aspect, 2) * 0.62, -0.05, -4); finestra.scale.setScalar(1.35); finestra.rotation.set(-0.04, -0.28, 0); }
  };
  misura(); addEventListener("resize", misura, { passive: true });

  const posa = new THREE.Vector3(), guarda = new THREE.Vector3(), posaLiscia = new THREE.Vector3(0, 0.9, 14), guardaLiscia = new THREE.Vector3(0, -1.6, 0);
  const t0 = performance.now();
  let visibile = !document.hidden;
  document.addEventListener("visibilitychange", () => { visibile = !document.hidden; if (visibile) requestAnimationFrame(giro); });

  function giro(adesso) {
    const h = innerHeight;
    const pA = tra(0, apertura.offsetHeight, scrollY);                                   // prima schermata
    const r = sezApp.getBoundingClientRect(), pApp = tra(0, r.height - h, -r.top);      // la scena dell'app
    const pFine = tra(fondo.offsetTop - h, fondo.offsetTop, scrollY);                  // verso la lista d'attesa

    // camera: il disco sta in alto sopra il titolo; scorrendo la camera sale e lo guarda dall'alto.
    // Mentre ci sono le schermate il disco si allontana e si spegne, per non disturbare i testi; torna alla fine.
    const su = liscia(pA), ritorno = liscia(pFine);
    // si allontana appena la scena delle schermate arriva, e resta lontano fino alla lista d'attesa
    const indietro = r.bottom > h * 0.5 ? liscia(tra(h, h * 0.2, r.top)) : 1 - ritorno;
    posa.set(0, mix(0.9, 2.0, su), mix(14, 13, su) + indietro * 7);
    guarda.set(0, mix(mix(-1.6, -6.0, su), -2.2, indietro), 0);
    mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
    posa.x += mx * 0.8; posa.y -= my * 0.4;
    posaLiscia.lerp(posa, 0.07); guardaLiscia.lerp(guarda, 0.07);
    camera.position.copy(posaLiscia); camera.lookAt(guardaLiscia);
    uni.uLuce.value = mix(1, 0.32, indietro);
    const dentroApp = r.top < h * 0.6 && r.bottom > h * 0.4;

    // schermate: quale passo (0-3) e quanto è avanti
    const nf = Math.max(1, texture.length);
    const f = Math.min(nf - 0.001, Math.max(0, (pApp - 0.08) / 0.84) * nf);
    const i = Math.floor(f), dentro = f - i;
    const visibileFin = dentroApp ? liscia(tra(0, 0.06, pApp)) * (1 - liscia(tra(0.94, 1, pApp))) : 0;
    const scambio = liscia(tra(0.82, 1, dentro));
    piani[0].material.map = texture[i]; piani[1].material.map = texture[Math.min(i + 1, nf - 1)];
    piani[0].material.opacity = visibileFin * (1 - scambio); piani[1].material.opacity = visibileFin * scambio;
    piani.forEach((p) => (p.material.needsUpdate = p.material.map !== p.userData.m, p.userData.m = p.material.map));
    cornice.material.opacity = visibileFin;
    finestra.position.y += ((stretto() ? -0.62 : -0.05) + Math.sin(adesso / 1600) * 0.025 - finestra.position.y) * 0.1;
    const passo = Math.min(passi.length - 1, Math.round(f - 0.4 < 0 ? 0 : f - 0.4));
    if (passo !== passoMostrato) { passi.forEach((p, k) => p.classList.toggle("attivo", k === passo)); passoMostrato = passo; }

    uni.uTempo.value = piano ? 6 : (adesso - t0) / 1000;
    renderer.render(scena, camera);
    if (visibile && !piano) requestAnimationFrame(giro);
  }
  requestAnimationFrame(giro);
  if (piano) addEventListener("scroll", () => requestAnimationFrame(giro), { passive: true });
}
