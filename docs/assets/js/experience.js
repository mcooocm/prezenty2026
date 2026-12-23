/**
 * EXPERIENCE.JS — Interaktywny silnik stron prezentowych
 * Obsługuje:
 * 1. Świąteczne intro + wyciąganie prawdziwego korka wina (Rusałka) lub wystrzał kapsla piwa (Ukiel)
 * 2. Zdrapkę HTML5 Canvas (touch + mouse)
 * 3. Karty ekipy z obrotem 3D + automatyczny fallback awatarów
 * 4. Mini-grę tematyczną: Szybkie mieszanie zupy (Rusałka) / Nalewak krafta (Ukiel)
 * 5. Holograficzny Złoty Bilet 3D
 */

(function () {
  const personId = document.body.dataset.person;
  const cfg = window.GIFT_CONFIG;
  if (!cfg || !personId || !cfg.people[personId]) {
    document.body.innerHTML = "<p style='padding:24px;color:#fff'>Nie znaleziono konfiguracji dla tej osoby.</p>";
    return;
  }

  const person = cfg.people[personId];
  const eventData = cfg.events[person.eventId];
  const crew = Object.values(cfg.people).filter((p) => p.eventId === person.eventId);

  document.title = `🎄 ${person.name} — Świąteczna niespodzianka!`;

  /* ========================================================================
     SOUND ENGINE (Web Audio API)
     ======================================================================== */
  let soundEnabled = true;
  let audioCtx = null;

  function getAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, duration = 0.14, type = "sine", vol = 0.08) {
    const ctx = getAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  function playPop() {
    const ctx = getAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(620, ctx.currentTime + 0.07);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  }

  function playFanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => playTone(f, 0.24, "triangle", 0.09), idx * 75);
    });
  }

  function vibrate(pattern) {
    if (navigator.vibrate) {
      try { navigator.vibrate(pattern); } catch (_) {}
    }
  }

  /* ========================================================================
     CONFETTI ENGINE
     ======================================================================== */
  const confettiCanvas = document.createElement("canvas");
  confettiCanvas.id = "confetti-canvas";
  document.body.appendChild(confettiCanvas);
  const cCtx = confettiCanvas.getContext("2d");
  let confettiPieces = [];
  let confettiAnimId = null;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener("resize", resizeConfetti);

  function launchConfetti(count = 85) {
    const colors = eventData.theme === "rusalka"
      ? ["#FFB703", "#E76F51", "#52B788", "#FFF8EE", "#FF6B6B"]
      : ["#F59E0B", "#84CC16", "#FBBF24", "#FFFBEB", "#FB923C"];

    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.45,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 14 - 4,
        size: Math.random() * 8 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        life: 1
      });
    }
    if (!confettiAnimId) animateConfetti();
  }

  function animateConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.life -= 0.011;

      cCtx.save();
      cCtx.globalAlpha = Math.max(0, p.life);
      cCtx.translate(p.x, p.y);
      cCtx.rotate(p.rot);
      cCtx.fillStyle = p.color;
      cCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      cCtx.restore();
    });
    confettiPieces = confettiPieces.filter((p) => p.life > 0 && p.y < confettiCanvas.height + 30);
    if (confettiPieces.length > 0) {
      confettiAnimId = requestAnimationFrame(animateConfetti);
    } else {
      confettiAnimId = null;
      cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* ========================================================================
     SVG GENERATORS: REAL BEER BOTTLE CAP & REAL WINE CORK
     ======================================================================== */
  function buildBeerCapSVG() {
    // 21 crimped teeth around the edge, just like a real crown bottle cap!
    const teeth = 21;
    const cx = 100, cy = 100, rOuter = 90, rInner = 80;
    let d = "";
    for (let i = 0; i < teeth * 2; i++) {
      const angle = (i * Math.PI) / teeth;
      const r = i % 2 === 0 ? rOuter : rInner;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1);
    }
    d += "Z";

    return `
      <svg class="cap-svg" viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <radialGradient id="capMetal" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FDE68A" />
            <stop offset="48%" stop-color="#D97706" />
            <stop offset="85%" stop-color="#92400E" />
            <stop offset="100%" stop-color="#451A03" />
          </radialGradient>
          <radialGradient id="capCenter" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stop-color="#292524" />
            <stop offset="100%" stop-color="#0C0A09" />
          </radialGradient>
        </defs>
        <path d="${d}" fill="url(#capMetal)" stroke="#451A03" stroke-width="2.5" stroke-linejoin="round" />
        <circle cx="100" cy="100" r="71" fill="url(#capCenter)" stroke="#FBBF24" stroke-width="3" />
        <circle cx="100" cy="100" r="61" fill="none" stroke="rgba(251,191,36,0.45)" stroke-width="1.5" stroke-dasharray="4 4" />
        <text x="100" y="74" text-anchor="middle" fill="#FBBF24" font-family="'JetBrains Mono', monospace" font-size="11" font-weight="800" letter-spacing="2">CRAFT</text>
        <text x="100" y="109" text-anchor="middle" font-size="34">🍺</text>
        <text x="100" y="136" text-anchor="middle" fill="#FEF3C7" font-family="'Bricolage Grotesque', sans-serif" font-size="13" font-weight="800" letter-spacing="1">OTWÓRZ!</text>
      </svg>
    `;
  }

  function buildWineCorkSVG() {
    return `
      <svg class="cork-svg" viewBox="0 0 160 195" aria-hidden="true">
        <defs>
          <linearGradient id="corkWood" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#B07D4F" />
            <stop offset="32%" stop-color="#E2BA8A" />
            <stop offset="68%" stop-color="#C89664" />
            <stop offset="100%" stop-color="#8C5B32" />
          </linearGradient>
          <linearGradient id="bottleGlass" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#0B2E1E" />
            <stop offset="30%" stop-color="#1E5C3E" />
            <stop offset="55%" stop-color="#0E3824" />
            <stop offset="100%" stop-color="#061A11" />
          </linearGradient>
          <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#B45309" />
            <stop offset="40%" stop-color="#FDE68A" />
            <stop offset="75%" stop-color="#D97706" />
            <stop offset="100%" stop-color="#78350F" />
          </linearGradient>
        </defs>

        <!-- Moving natural wine cork -->
        <g class="cork-stopper" id="cork-stopper">
          <rect x="52" y="24" width="56" height="74" rx="7" fill="url(#corkWood)" stroke="#6B4220" stroke-width="2" />
          <ellipse cx="80" cy="24" rx="28" ry="6.5" fill="#EAC89E" stroke="#6B4220" stroke-width="1.8" />
          <!-- Cork pores & vineyard stamp -->
          <circle cx="64" cy="40" r="1.8" fill="#7A4D27" opacity="0.55" />
          <circle cx="94" cy="48" r="2.2" fill="#7A4D27" opacity="0.5" />
          <circle cx="70" cy="64" r="1.5" fill="#7A4D27" opacity="0.5" />
          <circle cx="91" cy="70" r="1.8" fill="#7A4D27" opacity="0.45" />
          <line x1="60" y1="53" x2="100" y2="53" stroke="#6B4220" stroke-width="1.2" opacity="0.65" />
          <text x="80" y="67" text-anchor="middle" fill="#5A3416" font-family="'JetBrains Mono', monospace" font-size="9.5" font-weight="800" letter-spacing="1.2">VINO</text>
          <line x1="60" y1="73" x2="100" y2="73" stroke="#6B4220" stroke-width="1.2" opacity="0.65" />
        </g>

        <!-- Wine bottle neck + lip + festive gold collar -->
        <path d="M44 92 C44 86 116 86 116 92 L116 102 C116 106 111 107 111 112 L114 152 C116 168 128 178 134 190 L26 190 C32 178 44 168 46 152 L49 112 C49 107 44 106 44 102 Z" fill="url(#bottleGlass)" stroke="rgba(255,255,255,0.22)" stroke-width="2" />
        <rect x="44" y="90" width="72" height="12" rx="5" fill="#174A32" stroke="rgba(255,255,255,0.25)" stroke-width="1.5" />
        <rect x="47" y="122" width="66" height="18" rx="2" fill="url(#goldFoil)" />
        <text x="80" y="135" text-anchor="middle" fill="#3B1A08" font-family="'Bricolage Grotesque', sans-serif" font-size="10.5" font-weight="800">OTWÓRZ!</text>
        <!-- Glass highlight -->
        <path d="M58 108 L56 150 C55 162 48 172 43 182" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="4" stroke-linecap="round" />
      </svg>
    `;
  }

  function buildSnowMarkup() {
    const flakes = Array.from({ length: 18 }, (_, i) => {
      const left = ((i * 19 + 7) % 96) + "%";
      const dur = (6 + (i % 6) * 1.4).toFixed(1) + "s";
      const delay = (-(i * 0.7)).toFixed(1) + "s";
      const sz = (10 + (i % 4) * 4) + "px";
      const drift = (i % 2 === 0 ? 22 : -22) + "px";
      const op = (0.35 + (i % 4) * 0.15).toFixed(2);
      return `<span class="snowflake" style="--x:${left};--dur:${dur};--delay:${delay};--sz:${sz};--drift:${drift};--op:${op};">❄</span>`;
    }).join("");

    const bulbColors = ["#ffd166", "#ef476f", "#52b788", "#ffb703", "#fff3b0", "#ef476f", "#52b788", "#ffd166"];
    const bulbs = bulbColors.map((c, idx) =>
      `<span class="festive-bulb" style="--bulb-color:${c};--bdelay:${(idx * 0.28).toFixed(2)}s;"></span>`
    ).join("");

    return `
      <div class="festive-lights" aria-hidden="true">${bulbs}</div>
      <div class="snow-layer" aria-hidden="true">${flakes}</div>
    `;
  }

  /* ========================================================================
     RENDER APP MARKUP
     ======================================================================== */
  const app = document.getElementById("app");
  app.innerHTML = `
    <div class="top-hud">
      <div class="hud-pill">🎄 Dla: ${person.name}</div>
      <button class="sound-btn" id="sound-toggle" aria-label="Dźwięk">🔊</button>
    </div>

    <nav class="chapter-nav" id="chapter-nav" aria-label="Rozdziały">
      <button class="chapter-dot active" data-target="scene-1" aria-label="Start"></button>
      <button class="chapter-dot" data-target="scene-2" aria-label="Zdrapka"></button>
      <button class="chapter-dot" data-target="scene-3" aria-label="Ekipa"></button>
      <button class="chapter-dot" data-target="scene-4" aria-label="Zabawa"></button>
      <button class="chapter-dot" data-target="scene-5" aria-label="Bilet"></button>
    </nav>

    <!-- SCENE 1: FESTIVE INTRO + REAL WINE CORK / BEER CAP -->
    <section class="scene scene-1" id="scene-1">
      ${buildSnowMarkup()}
      <div class="bg-orb" style="width:240px;height:240px;background:var(--accent-primary);top:-60px;right:-60px;"></div>
      <div class="bg-orb" style="width:200px;height:200px;background:var(--accent-secondary);bottom:-40px;left:-60px;"></div>

      <span class="kicker">${eventData.festiveKicker}</span>
      <h1 class="display-title">${person.greeting}</h1>
      <p class="lead-copy">${person.envelopeLine}</p>

      <div class="seal-stage" id="seal-stage">
        <svg class="seal-ring" viewBox="0 0 210 210">
          <circle class="track" cx="105" cy="105" r="95"></circle>
          <circle class="progress" id="seal-progress" cx="105" cy="105" r="95"></circle>
        </svg>
        <button class="seal-trigger" id="seal-btn" type="button" aria-label="${eventData.sealHint}">
          ${eventData.theme === "rusalka" ? buildWineCorkSVG() : buildBeerCapSVG()}
        </button>
      </div>

      <p class="seal-hint-caption">${eventData.sealHint}</p>
      <div class="date-chip">📅 ${cfg.dateLabel}</div>
      <button class="tiny-link" id="seal-skip">lub stuknij tutaj, żeby otworzyć od razu</button>
    </section>

    <!-- SCENE 2: INTERACTIVE SCRATCH-OFF -->
    <section class="scene scene-2 locked" id="scene-2">
      <span class="kicker">✨ Krok 1 z 4</span>
      <h2 class="display-title">Co się szykuje?</h2>
      <p class="lead-copy">${eventData.scratchHint} — bez podglądania!</p>

      <div class="scratch-wrapper" id="scratch-wrapper">
        <div class="scratch-underneath">
          <span class="scratch-badge">${eventData.scratchBadge}</span>
          <h3 class="scratch-reveal-title">${eventData.revealTitle}</h3>
          <p class="scratch-reveal-sub">${eventData.revealSubtitle}</p>
          <div class="scratch-reveal-date">📅 ${cfg.dateLabel}</div>
        </div>
        <canvas class="scratch-canvas" id="scratch-canvas"></canvas>
      </div>

      <div class="scratch-progress-bar">
        <div class="scratch-progress-fill" id="scratch-fill"></div>
      </div>

      <button class="btn-funky hidden-cta" id="to-scene-3">Zobacz, z kim się bawisz! 👇</button>
      <button class="tiny-link" id="scratch-skip">Odkryj od razu</button>
    </section>

    <!-- SCENE 3: CREW CARDS (NO ROULETTE) -->
    <section class="scene scene-3 locked" id="scene-3">
      <span class="kicker">🤝 Krok 2 z 4</span>
      <h2 class="display-title">${eventData.crewTitle}</h2>
      <p class="lead-copy">${eventData.crewSubtitle}</p>

      <div class="crew-grid" id="crew-grid"></div>

      <button class="btn-funky" id="to-scene-4">Wejdź w klimat miejsca 👇</button>
    </section>

    <!-- SCENE 4: THEME MINI-TOY + VENUE HIGHLIGHTS -->
    <section class="scene scene-4 locked" id="scene-4">
      <span class="kicker">🔥 Krok 3 z 4</span>
      <h2 class="display-title">${eventData.toy.title}</h2>
      <p class="lead-copy">${eventData.toy.subtitle}</p>

      <div class="toy-stage" id="toy-stage"></div>

      <div class="highlights-list">
        ${eventData.highlights.map((h) => `
          <div class="highlight-item">
            <span class="highlight-icon">${h.icon}</span>
            <div>
              <div class="highlight-title">${h.title}</div>
              <div class="highlight-desc">${h.desc}</div>
            </div>
          </div>
        `).join("")}
      </div>

      <button class="btn-funky hidden-cta" id="to-scene-5">Odbierz swój Złoty Bilet 🎟️</button>
      <button class="tiny-link" id="toy-skip">Przejdź od razu do biletu</button>
    </section>

    <!-- SCENE 5: HOLOGRAPHIC VIP TICKET (NO CALENDAR BUTTON) -->
    <section class="scene scene-5 locked" id="scene-5">
      <span class="kicker">🎟️ Krok 4 z 4 • Wszystko gotowe</span>
      <h2 class="display-title">Twój Złoty Bilet</h2>
      <p class="lead-copy">Porusz palcem po bilecie — i do zobaczenia w kwietniu!</p>

      <div class="ticket-wrap" id="ticket-wrap">
        <div class="vip-ticket" id="vip-ticket">
          <div class="ticket-tag">${eventData.ticketTag}</div>
          <h3 class="ticket-title">${eventData.shortTitle}</h3>
          <div class="ticket-venue">📍 ${eventData.venueName} • ${eventData.city}</div>

          <hr class="ticket-divider" />

          <div class="ticket-grid">
            <div>
              <div class="ticket-field-label">Dla kogo</div>
              <div class="ticket-field-val">${person.name}</div>
            </div>
            <div>
              <div class="ticket-field-label">Termin</div>
              <div class="ticket-field-val">${cfg.dateLabel}</div>
            </div>
            <div>
              <div class="ticket-field-label">Skład</div>
              <div class="ticket-field-val">${crew.map((c) => c.name).join(", ")}</div>
            </div>
            <div>
              <div class="ticket-field-label">Adres</div>
              <div class="ticket-field-val" style="font-size:0.8rem;line-height:1.25;">${eventData.address}</div>
            </div>
          </div>

          <div class="ticket-note">„${person.personalNote}”</div>
        </div>
      </div>

      <div class="ticket-actions">
        <a class="btn-funky secondary" href="${eventData.mapsUrl}" target="_blank" rel="noopener">📍 Mapa</a>
        <a class="btn-funky secondary" href="${eventData.website}" target="_blank" rel="noopener">🌐 Strona</a>
        <button class="btn-funky full-span" id="confetti-again">🎉 Wystrzel konfetti jeszcze raz!</button>
      </div>

      <p class="footer-sign">${eventData.ticketFooter}</p>
    </section>

    <button class="scroll-cue" id="scroll-cue" type="button" aria-label="Przesuń niżej">
      <span>Przesuń niżej</span>
      <span class="scroll-cue-arrow">↓</span>
    </button>
  `;

  /* ========================================================================
     SOUND TOGGLE & CHAPTER NAVIGATION
     ======================================================================== */
  const soundBtn = document.getElementById("sound-toggle");
  soundBtn.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? "🔊" : "🔇";
    if (soundEnabled) playTone(660, 0.08);
  });

  const unlockedScenes = new Set(["scene-1"]);
  const chapterNav = document.getElementById("chapter-nav");
  const scrollCue = document.getElementById("scroll-cue");

  function updateScrollCue() {
    const remaining = document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
    scrollCue.classList.toggle("visible", remaining > 65);
  }

  scrollCue.addEventListener("click", () => {
    window.scrollBy({ top: Math.round(window.innerHeight * 0.72), behavior: "smooth" });
  });

  window.addEventListener("scroll", updateScrollCue, { passive: true });
  window.addEventListener("resize", updateScrollCue, { passive: true });
  setTimeout(updateScrollCue, 250);

  function unlockScene(sceneId) {
    const el = document.getElementById(sceneId);
    if (!el) return;
    if (!unlockedScenes.has(sceneId)) {
      el.classList.remove("locked");
      el.classList.add("entering");
      unlockedScenes.add(sceneId);
    }
    chapterNav.classList.add("visible");
    setTimeout(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      setTimeout(updateScrollCue, 450);
    }, 60);
  }

  document.querySelectorAll(".chapter-dot").forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = dot.dataset.target;
      if (unlockedScenes.has(target)) {
        document.getElementById(target).scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          document.querySelectorAll(".chapter-dot").forEach((d) => {
            d.classList.toggle("active", d.dataset.target === entry.target.id);
          });
        }
      });
    },
    { threshold: 0.45 }
  );
  document.querySelectorAll(".scene").forEach((s) => observer.observe(s));

  /* ========================================================================
     SCENE 1: HOLD-TO-POP WINE CORK / BEER CAP
     ======================================================================== */
  const sealBtn = document.getElementById("seal-btn");
  const sealProgress = document.getElementById("seal-progress");
  const CIRCUMFERENCE = 2 * Math.PI * 95;
  let holdFrame = null;
  let holdStart = 0;
  let sealOpened = false;
  const HOLD_DURATION = 1150;

  function openSeal() {
    if (sealOpened) return;
    sealOpened = true;
    cancelAnimationFrame(holdFrame);
    sealBtn.classList.remove("holding");
    sealBtn.classList.add("popped");
    sealProgress.style.strokeDashoffset = 0;
    vibrate([40, 30, 80]);
    playPop();
    setTimeout(playFanfare, 90);
    launchConfetti(95);
    setTimeout(() => {
      unlockScene("scene-2");
      setTimeout(initScratchCard, 120);
    }, 280);
  }

  function startHold(e) {
    if (sealOpened) return;
    e.preventDefault();
    sealBtn.classList.add("holding");
    holdStart = performance.now();
    playTone(240, 0.12, "sine", 0.05);
    vibrate(15);

    function tick(now) {
      const elapsed = now - holdStart;
      const pct = Math.min(1, elapsed / HOLD_DURATION);
      sealProgress.style.strokeDashoffset = CIRCUMFERENCE * (1 - pct);
      sealBtn.style.setProperty("--pull", pct.toFixed(3));
      if (pct >= 1) {
        openSeal();
      } else {
        holdFrame = requestAnimationFrame(tick);
      }
    }
    holdFrame = requestAnimationFrame(tick);
  }

  function cancelHold() {
    if (sealOpened) return;
    cancelAnimationFrame(holdFrame);
    sealBtn.classList.remove("holding");
    sealBtn.style.setProperty("--pull", 0);
    sealProgress.style.strokeDashoffset = CIRCUMFERENCE;
  }

  sealBtn.addEventListener("pointerdown", startHold);
  sealBtn.addEventListener("pointerup", cancelHold);
  sealBtn.addEventListener("pointerleave", cancelHold);
  sealBtn.addEventListener("pointercancel", cancelHold);
  sealBtn.addEventListener("contextmenu", (e) => e.preventDefault());
  document.getElementById("seal-skip").addEventListener("click", openSeal);

  /* ========================================================================
     SCENE 2: SCRATCH-OFF CANVAS
     ======================================================================== */
  let scratchInitialized = false;
  let scratchDone = false;

  function initScratchCard() {
    if (scratchInitialized) return;
    scratchInitialized = true;

    const canvas = document.getElementById("scratch-canvas");
    const wrapper = document.getElementById("scratch-wrapper");
    const fillBar = document.getElementById("scratch-fill");
    const ctaBtn = document.getElementById("to-scene-3");
    const skipBtn = document.getElementById("scratch-skip");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    const rect = wrapper.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    if (eventData.theme === "rusalka") {
      grad.addColorStop(0, "#E76F51");
      grad.addColorStop(0.5, "#FFB703");
      grad.addColorStop(1, "#D64933");
    } else {
      grad.addColorStop(0, "#B45309");
      grad.addColorStop(0.5, "#F59E0B");
      grad.addColorStop(1, "#78350F");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 14;
    for (let i = -rect.height; i < rect.width + rect.height; i += 34) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + rect.height, rect.height);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(18, 16, 14, 0.85)";
    ctx.font = "800 22px 'Bricolage Grotesque', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ ZDRAP TUTAJ ✨", rect.width / 2, rect.height / 2 - 8);
    ctx.font = "700 13px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Potrzyj palcem po ekranie", rect.width / 2, rect.height / 2 + 20);

    let isDrawing = false;
    let strokeCount = 0;

    function finishScratch() {
      if (scratchDone) return;
      scratchDone = true;
      canvas.classList.add("cleared");
      fillBar.style.width = "100%";
      ctaBtn.classList.add("ready", "pulse");
      skipBtn.style.display = "none";
      vibrate([30, 40, 60]);
      playFanfare();
      launchConfetti(80);
      setTimeout(updateScrollCue, 120);
    }

    function scratchAt(clientX, clientY) {
      const bounds = canvas.getBoundingClientRect();
      const x = clientX - bounds.left;
      const y = clientY - bounds.top;

      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.fill();

      strokeCount++;
      if (strokeCount % 6 === 0) {
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let cleared = 0;
        const step = 32;
        for (let i = 3; i < img.length; i += 4 * step) {
          if (img[i] < 128) cleared++;
        }
        const total = img.length / (4 * step);
        const pct = Math.min(100, Math.round((cleared / total) * 100));
        fillBar.style.width = Math.min(100, pct * 2.1) + "%";
        if (pct >= 42) {
          finishScratch();
        }
      }
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (scratchDone) return;
      isDrawing = true;
      canvas.setPointerCapture(e.pointerId);
      scratchAt(e.clientX, e.clientY);
      playTone(420, 0.05, "sine", 0.03);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!isDrawing || scratchDone) return;
      scratchAt(e.clientX, e.clientY);
    });

    canvas.addEventListener("pointerup", () => { isDrawing = false; });
    canvas.addEventListener("pointercancel", () => { isDrawing = false; });

    skipBtn.addEventListener("click", finishScratch);
    ctaBtn.addEventListener("click", () => {
      playTone(587, 0.1);
      unlockScene("scene-3");
    });
  }

  /* ========================================================================
     SCENE 3: CREW CARDS
     ======================================================================== */
  const crewGrid = document.getElementById("crew-grid");
  crew.forEach((member) => {
    const isMe = member.id === person.id;
    const initials = member.name.slice(0, 2).toUpperCase();
    const wrap = document.createElement("div");
    wrap.className = "crew-card-wrap";
    wrap.innerHTML = `
      <div class="crew-card">
        <div class="crew-face crew-front">
          <div class="crew-photo-box" style="background: linear-gradient(135deg, ${member.avatarColor[0]}, ${member.avatarColor[1]});">
            ${isMe ? '<span class="you-tag">TO TY! ⭐</span>' : ''}
            <span class="flip-hint-icon">↻</span>
            <img src="${member.photo}" alt="${member.name}" loading="lazy" />
          </div>
          <div class="crew-front-footer">
            <div class="crew-name">${member.name}</div>
            <div class="crew-badge">${member.badge}</div>
          </div>
        </div>
        <div class="crew-face crew-back">
          <div class="crew-back-top">${member.name}</div>
          <div class="crew-back-text">${member.funFact}</div>
          <div class="crew-back-tap">↻ stuknij, aby wrócić</div>
        </div>
      </div>
    `;

    const img = wrap.querySelector("img");
    const basePhoto = member.photo.replace(/\.(jpg|jpeg|png|webp)$/i, "");
    const photoCandidates = Array.from(
      new Set([member.photo, `${basePhoto}.png`, `${basePhoto}.jpg`, `${basePhoto}.jpeg`, `${basePhoto}.webp`])
    );
    let candidateIdx = 0;

    img.addEventListener("error", () => {
      candidateIdx++;
      if (candidateIdx < photoCandidates.length) {
        img.src = photoCandidates[candidateIdx];
      } else {
        img.remove();
        const fb = document.createElement("div");
        fb.className = "crew-avatar-fallback";
        fb.innerHTML = `${initials}<span>${member.name}</span>`;
        wrap.querySelector(".crew-photo-box").appendChild(fb);
      }
    });

    wrap.addEventListener("click", () => {
      wrap.querySelector(".crew-card").classList.toggle("flipped");
      playTone(520, 0.08, "triangle", 0.05);
      vibrate(10);
    });
    crewGrid.appendChild(wrap);
  });

  document.getElementById("to-scene-4").addEventListener("click", () => {
    playTone(620, 0.1);
    unlockScene("scene-4");
  });

  /* ========================================================================
     SCENE 4: THEME-SPECIFIC INTERACTIVE MINI-TOY
     ======================================================================== */
  const toyStage = document.getElementById("toy-stage");
  const toScene5Btn = document.getElementById("to-scene-5");
  const toySkipBtn = document.getElementById("toy-skip");

  function completeToy() {
    toScene5Btn.classList.add("ready", "pulse");
    toySkipBtn.style.display = "none";
    playFanfare();
    launchConfetti(70);
    vibrate([25, 30, 50]);
    setTimeout(updateScrollCue, 120);
  }

  if (eventData.theme === "rusalka") {
    // FAST SOUP STIRRING GAME!
    toyStage.innerHTML = `
      <div class="soup-arena" id="soup-arena">
        <div class="soup-pot">
          <div class="soup-liquid">
            <div class="soup-swirl" id="soup-swirl"></div>
          </div>
          <div class="wooden-spoon" id="wooden-spoon"></div>
        </div>
      </div>
      <div class="soup-meter-bar">
        <div class="soup-meter-fill" id="soup-meter-fill"></div>
      </div>
      <div class="pot-meter-text" id="pot-meter">Kręć palcem kółka w garnku! 🥄</div>
    `;

    const arena = document.getElementById("soup-arena");
    const swirlEl = document.getElementById("soup-swirl");
    const spoonEl = document.getElementById("wooden-spoon");
    const fillEl = document.getElementById("soup-meter-fill");
    const statusEl = document.getElementById("pot-meter");

    let stirring = false;
    let progress = 0;
    let swirlAngle = 0;
    let lastX = null;
    let lastY = null;
    let soupDone = false;
    let toneCooldown = 0;

    function updateSoupUI() {
      fillEl.style.width = Math.min(100, progress) + "%";
      swirlEl.style.transform = `rotate(${swirlAngle}deg)`;
      if (soupDone) return;
      if (progress < 25) {
        statusEl.textContent = "Mieszaj szybciej, bo się przypali! 🔥";
      } else if (progress < 60) {
        statusEl.textContent = "O tak! Już pachnie ziołami w całym Poznaniu! 🌿";
      } else if (progress < 99) {
        statusEl.textContent = "Jeszcze chwilka — idealna konsystencja! 👩‍🍳";
      }
    }

    function moveSpoon(clientX, clientY) {
      const rect = arena.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const maxR = 66;
      const distFromCenter = Math.hypot(dx, dy);
      if (distFromCenter > maxR) {
        dx = (dx / distFromCenter) * maxR;
        dy = (dy / distFromCenter) * maxR;
      }
      spoonEl.style.transform = `translate(${dx}px, ${dy}px)`;

      if (lastX !== null && lastY !== null) {
        const moveDist = Math.hypot(clientX - lastX, clientY - lastY);
        if (moveDist > 2) {
          swirlAngle += moveDist * 1.65;
          progress = Math.min(100, progress + moveDist * 0.095);
          toneCooldown++;
          if (toneCooldown % 10 === 0) {
            playTone(320 + progress * 4, 0.05, "sine", 0.035);
          }
          if (progress >= 100 && !soupDone) {
            soupDone = true;
            statusEl.textContent = "Mistrzowskie mieszanie! Szef kuchni bije brawo! 👏✨";
            completeToy();
          }
          updateSoupUI();
        }
      }
      lastX = clientX;
      lastY = clientY;
    }

    arena.addEventListener("pointerdown", (e) => {
      if (soupDone) return;
      stirring = true;
      arena.setPointerCapture(e.pointerId);
      lastX = e.clientX;
      lastY = e.clientY;
      moveSpoon(e.clientX, e.clientY);
    });

    arena.addEventListener("pointermove", (e) => {
      if (!stirring || soupDone) return;
      moveSpoon(e.clientX, e.clientY);
    });

    const endStir = () => {
      stirring = false;
      lastX = null;
      lastY = null;
    };
    arena.addEventListener("pointerup", endStir);
    arena.addEventListener("pointercancel", endStir);
  } else {
    // BROWAR UKIEL: Hold-to-Pour Craft Beer Tap!
    toyStage.innerHTML = `
      <div class="beer-glass-wrap">
        <div class="beer-stream" id="beer-stream"></div>
        <div class="beer-glass">
          <div class="sweet-zone"><span class="sweet-zone-label">IDEAŁ</span></div>
          <div class="beer-liquid" id="beer-liquid">
            <div class="beer-foam"></div>
          </div>
        </div>
      </div>
      <div class="pour-status" id="pour-status">Przytrzymaj przycisk i nalej do zielonej strefy!</div>
      <div class="pour-controls">
        <button class="btn-funky pour-btn" id="pour-btn" type="button">🍺 Przytrzymaj, by nalać</button>
        <button class="btn-funky secondary" id="pour-reset" type="button" style="display:none;">↺ Jeszcze raz</button>
      </div>
    `;

    const liquidEl = document.getElementById("beer-liquid");
    const streamEl = document.getElementById("beer-stream");
    const statusEl = document.getElementById("pour-status");
    const pourBtn = document.getElementById("pour-btn");
    const resetBtn = document.getElementById("pour-reset");

    let level = 0;
    let pouring = false;
    let pourRaf = null;
    let won = false;

    function updatePour() {
      if (!pouring) return;
      level = Math.min(100, level + 0.85);
      liquidEl.style.height = level + "%";
      liquidEl.classList.add("has-beer");
      if (level >= 100) {
        stopPour();
      } else {
        pourRaf = requestAnimationFrame(updatePour);
      }
    }

    function startPour(e) {
      if (won) return;
      e.preventDefault();
      if (level >= 98) level = 0;
      pouring = true;
      streamEl.classList.add("pouring");
      statusEl.textContent = "Leje się złocisty kraft… 🍺";
      playTone(220, 0.14, "sine", 0.05);
      pourRaf = requestAnimationFrame(updatePour);
    }

    function stopPour() {
      if (!pouring) return;
      pouring = false;
      cancelAnimationFrame(pourRaf);
      streamEl.classList.remove("pouring");

      if (level >= eventData.toy.targetMin && level <= eventData.toy.targetMax) {
        won = true;
        statusEl.textContent = "Mistrzowskie nalanie! Piwowar z Ukiela bije brawo! 👏";
        pourBtn.style.display = "none";
        resetBtn.style.display = "none";
        completeToy();
      } else if (level < eventData.toy.targetMin) {
        statusEl.textContent = "Jeszcze ciut mało — dolej odrobinę! 👇";
        playTone(300, 0.1);
      } else {
        statusEl.textContent = "Oho, piana po sam sufit! Spróbuj jeszcze raz 😄";
        playTone(180, 0.16, "sawtooth", 0.05);
        resetBtn.style.display = "inline-flex";
      }
    }

    pourBtn.addEventListener("pointerdown", startPour);
    pourBtn.addEventListener("pointerup", stopPour);
    pourBtn.addEventListener("pointerleave", stopPour);
    pourBtn.addEventListener("pointercancel", stopPour);
    pourBtn.addEventListener("contextmenu", (e) => e.preventDefault());

    resetBtn.addEventListener("click", () => {
      level = 0;
      liquidEl.style.height = "0%";
      liquidEl.classList.remove("has-beer");
      resetBtn.style.display = "none";
      statusEl.textContent = "Drugie podejście — celuj w zieloną strefę!";
    });
  }

  toScene5Btn.addEventListener("click", () => {
    playTone(680, 0.12);
    unlockScene("scene-5");
    setTimeout(() => launchConfetti(60), 300);
  });
  toySkipBtn.addEventListener("click", () => {
    unlockScene("scene-5");
  });

  /* ========================================================================
     SCENE 5: 3D HOLOGRAPHIC TICKET
     ======================================================================== */
  const ticket = document.getElementById("vip-ticket");
  const ticketWrap = document.getElementById("ticket-wrap");

  function handleTicketMove(clientX, clientY) {
    const rect = ticketWrap.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width - 0.5;
    const y = (clientY - rect.top) / rect.height - 0.5;
    ticket.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 14}deg)`;
    ticket.style.setProperty("--sheen-x", `${x * 80}%`);
  }

  ticketWrap.addEventListener("pointermove", (e) => handleTicketMove(e.clientX, e.clientY));
  ticketWrap.addEventListener("pointerleave", () => {
    ticket.style.transform = "rotateY(0deg) rotateX(0deg)";
    ticket.style.setProperty("--sheen-x", "-30%");
  });

  document.getElementById("confetti-again").addEventListener("click", () => {
    playFanfare();
    launchConfetti(110);
    vibrate([25, 30, 50]);
  });
})();
