// script.js - Motore della Control Room per Nexus
document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("cr-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  
  let width, height, centerX, centerY;
  let particles = [];
  let currentMode = "default";
  let targetHue = 0;
  let currentHue = 0;
  let time = 0;

  // Colori per le modalità (Hue values)
  const modeColors = {
    default: 0,    // Rosso base
    local: 160,    // Teal
    cloud: 210,    // Azzurro
    code: 35,      // Arancio
    craft: 330     // Rosa
  };

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    centerX = width / 2;
    centerY = height / 2;
    initParticles();
  }

  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.angle = Math.random() * Math.PI * 2;
      this.radius = Math.random() * 250 + 50;
      this.speed = (Math.random() * 0.02 + 0.005) * (Math.random() > 0.5 ? 1 : -1);
      this.size = Math.random() * 2 + 0.5;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.z = Math.random() * 1.5 + 0.5; // Profondità per parallasse
    }
    update(mouseX, mouseY) {
      this.angle += this.speed * (1 / this.z);
      
      // Interazione col mouse
      const dx = mouseX - centerX;
      const dy = mouseY - centerY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      let currentRadius = this.radius;
      if (dist < 200) {
        currentRadius += (200 - dist) * 0.5; // Repulsione
      }

      // Calcola posizione ellittica (effetto disco)
      const x = centerX + Math.cos(this.angle) * currentRadius;
      const y = centerY + Math.sin(this.angle) * currentRadius * 0.25; // Appiattito come un disco

      // Colore basato sulla distanza dal centro e sull'Hue corrente
      const distanceRatio = currentRadius / 300;
      const hue = (currentHue + distanceRatio * 60) % 360;
      
      ctx.beginPath();
      ctx.arc(x, y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${hue}, 80%, 60%, ${this.opacity * (1 - distanceRatio * 0.5)})`;
      ctx.fill();
    }
  }

  function initParticles() {
    particles = [];
    const numParticles = Math.min(width * height / 4000, 400); // Adatta il numero alla dimensione
    for (let i = 0; i < numParticles; i++) {
      particles.push(new Particle());
    }
  }

  let mouseX = centerX;
  let mouseY = centerY;

  window.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });

  function animate() {
    time += 0.01;
    
    // Interpolazione morbida del colore (Hue)
    const target = modeColors[currentMode] || 0;
    let diff = target - currentHue;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    currentHue += diff * 0.05;
    if (currentHue < 0) currentHue += 360;
    if (currentHue >= 360) currentHue -= 360;

    // Sfondo scuro radiale
    ctx.fillStyle = "rgba(5, 5, 7, 0.2)"; // Scia
    ctx.fillRect(0, 0, width, height);
    
    // Disegna il bagliore centrale (Core)
    const pulse = Math.sin(time * 2) * 10;
    const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 80 + pulse);
    gradient.addColorStop(0, `hsla(${currentHue}, 100%, 70%, 0.8)`);
    gradient.addColorStop(0.4, `hsla(${currentHue}, 100%, 50%, 0.3)`);
    gradient.addColorStop(1, `hsla(${currentHue}, 100%, 50%, 0)`);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 100 + pulse, 0, Math.PI * 2);
    ctx.fill();

    // Disegna l'anello del buco nero
    ctx.beginPath();
    ctx.arc(centerX, centerY, 45, 0, Math.PI * 2);
    ctx.strokeStyle = `hsla(${currentHue}, 100%, 80%, 0.9)`;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Disegna le particelle
    particles.forEach(p => p.update(mouseX, mouseY));

    requestAnimationFrame(animate);
  }

  // Gestione dei Tab
  const tabs = document.querySelectorAll('.cr-tab');
  const panels = document.querySelectorAll('.cr-panels [role="tabpanel"]');
  const taglines = document.querySelectorAll('#cr-tagline span');

  function switchMode(mode) {
    currentMode = mode;

    // Aggiorna i Tab
    tabs.forEach(tab => {
      const isActive = tab.dataset.mode === mode;
      tab.setAttribute('aria-selected', isActive);
      tab.setAttribute('tabindex', isActive ? '0' : '-1');
      if (isActive) tab.classList.add('active');
      else tab.classList.remove('active');
    });

    // Aggiorna i Pannelli
    panels.forEach(panel => {
      panel.hidden = panel.id !== `panel-${mode}`;
    });

    // Aggiorna la Tagline
    taglines.forEach(t => {
      t.hidden = t.dataset.mode !== mode;
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => switchMode(tab.dataset.mode));
  });

  // Avvia
  resize();
  window.addEventListener('resize', resize);
  animate();
});
