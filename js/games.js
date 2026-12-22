/* Rincón Interactivo: Atrapa los Corazones + Trivia + Raspadita Digital (Edición Mejorada) */
(function (global) {
  function initTabs() {
    const btns = document.querySelectorAll(".game-tab-btn");
    const panels = document.querySelectorAll(".game-panel");
    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        btns.forEach((b) => b.classList.toggle("active", b === btn));
        panels.forEach((p) => p.classList.toggle("active", p.id === target));
        if (target === "tab-scratch" && scratchState.needsInit) {
          initScratchSurface();
        }
      });
    });
  }

  /* ---- 1. ATRAPA LOS CORAZONES (Canvas 60fps táctil + ratón + combo + partículas) ---- */
  function initCatchGame(cfg) {
    const canvas = document.getElementById("hearts-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const wrap = document.getElementById("catch-wrap");
    const startBtn = document.getElementById("catch-start-btn");
    const scoreEl = document.getElementById("catch-score");
    const comboEl = document.getElementById("catch-combo");
    const timeEl = document.getElementById("catch-time");
    const overlay = document.getElementById("catch-overlay");
    const overlayTitle = document.getElementById("catch-overlay-title");
    const overlaySub = document.getElementById("catch-overlay-sub");

    const goal = (cfg.juegos && cfg.juegos.metaCorazones) || 10;
    const rewardMsg = (cfg.juegos && cfg.juegos.mensajePremioJuego) || "¡Ganaste mi corazón!";
    const W = canvas.width;
    const H = canvas.height;

    let running = false;
    let rafId = null;
    let score = 0;
    let combo = 0;
    let timeLeft = 30;
    let lastTs = 0;
    let spawnTimer = 0;
    let secondTimer = 0;
    let basketX = W / 2;
    let basketSquish = 0;
    const basketW = 86;
    let items = [];
    let pops = [];
    let miniSparks = [];

    const bgStars = Array.from({ length: 18 }, () => ({
      x: Math.random() * W,
      y: Math.random() * (H * 0.72),
      r: 0.9 + Math.random() * 1.5,
      p: Math.random() * Math.PI * 2
    }));

    function drawMiniHeart(x, y, s, color) {
      ctx.save();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.35);
      ctx.bezierCurveTo(x, y, x - s * 0.55, y, x - s * 0.55, y + s * 0.38);
      ctx.bezierCurveTo(x - s * 0.55, y + s * 0.72, x, y + s * 0.95, x, y + s * 1.1);
      ctx.bezierCurveTo(x, y + s * 0.95, x + s * 0.55, y + s * 0.72, x + s * 0.55, y + s * 0.38);
      ctx.bezierCurveTo(x + s * 0.55, y, x, y, x, y + s * 0.35);
      ctx.fill();
      ctx.restore();
    }

    function spawnMiniBurst(x, y, color, count = 10) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 1.2 + Math.random() * 2.8;
        miniSparks.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 1.1,
          r: 1.5 + Math.random() * 2.2,
          color,
          life: 1
        });
      }
    }

    function updateComboUI() {
      if (!comboEl) return;
      comboEl.textContent = combo >= 2 ? `🔥 Racha x${combo}` : "";
    }

    function setPointerX(clientX) {
      const rect = canvas.getBoundingClientRect();
      const rel = ((clientX - rect.left) / rect.width) * W;
      basketX = Math.max(basketW / 2 + 8, Math.min(W - basketW / 2 - 8, rel));
    }

    canvas.addEventListener("pointermove", (e) => { if (running) setPointerX(e.clientX); });
    canvas.addEventListener("pointerdown", (e) => { if (running) setPointerX(e.clientX); });
    canvas.addEventListener("touchmove", (e) => {
      if (running && e.touches[0]) {
        e.preventDefault();
        setPointerX(e.touches[0].clientX);
      }
    }, { passive: false });

    function spawnItem() {
      const isBad = Math.random() < 0.18;
      const isGold = !isBad && Math.random() < 0.25;
      items.push({
        x: 28 + Math.random() * (W - 56),
        y: -24,
        vy: 1.9 + Math.random() * 1.9,
        sway: Math.random() * Math.PI * 2,
        size: isGold ? 24 : 20,
        type: isBad ? "bad" : (isGold ? "gold" : "rose")
      });
    }

    function drawFrame() {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "rgba(25, 10, 18, 0.94)");
      grad.addColorStop(1, "rgba(44, 15, 29, 0.97)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Soft twinkling sky stars
      const tNow = performance.now() * 0.002;
      for (const s of bgStars) {
        ctx.save();
        ctx.globalAlpha = 0.12 + 0.25 * (0.5 + 0.5 * Math.sin(tNow + s.p));
        ctx.fillStyle = "#f3d5a5";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Items
      for (const it of items) {
        const swayX = it.x + Math.sin(it.sway) * 8;
        if (it.type === "gold") {
          ctx.save();
          ctx.shadowColor = "rgba(243, 213, 165, 0.85)";
          ctx.shadowBlur = 16;
          drawMiniHeart(swayX, it.y, it.size, "#f6d699");
          ctx.restore();
        } else if (it.type === "rose") {
          ctx.save();
          ctx.shadowColor = "rgba(225, 60, 107, 0.72)";
          ctx.shadowBlur = 12;
          drawMiniHeart(swayX, it.y, it.size, "#e84877");
          ctx.restore();
        } else {
          ctx.save();
          ctx.font = "22px serif";
          ctx.textAlign = "center";
          ctx.fillText("💔", swayX, it.y + 18);
          ctx.restore();
        }
      }

      // Mini catch sparks
      for (let i = miniSparks.length - 1; i >= 0; i--) {
        const sp = miniSparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.12;
        sp.life -= 0.035;
        if (sp.life <= 0) { miniSparks.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Floating pops
      for (let i = pops.length - 1; i >= 0; i--) {
        const p = pops[i];
        p.y -= 1.3;
        p.life -= 0.03;
        if (p.life <= 0) { pops.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.font = "700 14px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }

      // Velvet basket with elastic squish
      basketSquish *= 0.82;
      const bw = basketW + basketSquish * 12;
      const bh = 18 - basketSquish * 3.5;
      const by = H - 36 + basketSquish * 2;
      const bg = ctx.createLinearGradient(basketX - bw / 2, by, basketX + bw / 2, by + bh);
      bg.addColorStop(0, "#f3d5a5");
      bg.addColorStop(0.5, "#e8a2b2");
      bg.addColorStop(1, "#f3d5a5");
      ctx.save();
      ctx.shadowColor = "rgba(243, 213, 165, 0.32)";
      ctx.shadowBlur = 12;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(basketX - bw / 2, by, bw, bh, 9);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = "rgba(255,255,255,0.34)";
      ctx.beginPath();
      ctx.roundRect(basketX - bw / 2 + 6, by + 3, bw - 12, 4, 2);
      ctx.fill();
    }

    function finish(won) {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      overlay.classList.remove("hidden");
      if (won) {
        overlayTitle.textContent = "🎉 ¡Premio Desbloqueado!";
        overlaySub.textContent = rewardMsg;
        startBtn.textContent = "Jugar otra vez";
        if (global.RomanticFX) {
          const r = canvas.getBoundingClientRect();
          global.RomanticFX.launchBurst(r.left + r.width / 2, r.top + r.height / 2, 60);
        }
      } else {
        overlayTitle.textContent = "Casi lo logras 🥺";
        overlaySub.textContent = `Atrapaste ${score} de ${goal}. ¡Un intento más para desbloquear tu sorpresa!`;
        startBtn.textContent = "Intentar de nuevo";
      }
    }

    function step(ts) {
      if (!running) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(48, ts - lastTs);
      lastTs = ts;

      spawnTimer += dt;
      if (spawnTimer > 560) {
        spawnTimer = 0;
        spawnItem();
      }
      secondTimer += dt;
      if (secondTimer >= 1000) {
        secondTimer -= 1000;
        timeLeft = Math.max(0, timeLeft - 1);
        if (timeEl) timeEl.textContent = timeLeft + "s";
        if (timeLeft === 0 && score < goal) {
          finish(false);
          return;
        }
      }

      const by = H - 36;
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.vy * (dt / 16.6);
        it.sway += 0.04;
        const swayX = it.x + Math.sin(it.sway) * 8;
        const caught =
          it.y + it.size * 0.9 >= by &&
          it.y <= by + 24 &&
          Math.abs(swayX - basketX) <= basketW / 2 + 14;
        if (caught) {
          if (it.type === "bad") {
            score = Math.max(0, score - 1);
            combo = 0;
            updateComboUI();
            pops.push({ x: swayX, y: by - 8, text: "-1", color: "#ff8c9f", life: 1 });
            spawnMiniBurst(swayX, by, "#ff6b81", 8);
            wrap?.classList.remove("is-hit");
            void wrap?.offsetWidth;
            wrap?.classList.add("is-hit");
          } else {
            combo++;
            const pts = it.type === "gold" ? 2 : 1;
            score += pts;
            basketSquish = 1;
            updateComboUI();
            const color = it.type === "gold" ? "#f6d699" : "#ff9eb8";
            pops.push({
              x: swayX,
              y: by - 8,
              text: "+" + pts + (it.type === "gold" ? " ✨" : " ♥"),
              color,
              life: 1
            });
            spawnMiniBurst(swayX, by, color, it.type === "gold" ? 14 : 9);
          }
          if (scoreEl) scoreEl.textContent = `${score} / ${goal}`;
          items.splice(i, 1);
          if (score >= goal) {
            drawFrame();
            finish(true);
            return;
          }
          continue;
        }
        if (it.y > H + 30) {
          if (it.type !== "bad") {
            combo = 0;
            updateComboUI();
          }
          items.splice(i, 1);
        }
      }

      drawFrame();
      rafId = requestAnimationFrame(step);
    }

    drawFrame();
    if (scoreEl) scoreEl.textContent = `0 / ${goal}`;

    startBtn?.addEventListener("click", () => {
      score = 0;
      combo = 0;
      timeLeft = 30;
      items = [];
      pops = [];
      miniSparks = [];
      lastTs = 0;
      spawnTimer = 0;
      secondTimer = 0;
      updateComboUI();
      if (scoreEl) scoreEl.textContent = `0 / ${goal}`;
      if (timeEl) timeEl.textContent = `${timeLeft}s`;
      overlay.classList.add("hidden");
      running = true;
      rafId = requestAnimationFrame(step);
    });
  }

  /* ---- 2. TRIVIA DE PAREJA ---- */
  function initTrivia(cfg) {
    const wrap = document.getElementById("trivia-container");
    if (!wrap || !cfg.juegos || !cfg.juegos.trivia || !cfg.juegos.trivia.length) return;
    const questions = cfg.juegos.trivia;
    let qIdx = 0;
    let hits = 0;

    function render() {
      if (qIdx >= questions.length) {
        const pct = Math.round((hits / questions.length) * 100);
        const msg = pct === 100
          ? "¡Almas gemelas confirmadas al 100%! Conoces cada detalle de nuestra historia."
          : pct >= 50
            ? "¡Muy bien, mi amor! Mereces un premio dulce por conocernos tan bonito."
            : "Parece que necesitamos más citas urgentes para seguir sumando recuerdos. ♥";
        wrap.innerHTML = `
          <div class="trivia-result">
            <div class="trivia-progress" style="width:100%"><div class="trivia-progress-fill" style="width:100%"></div></div>
            <div class="trivia-badge">${hits} / ${questions.length}</div>
            <h4>Compatibilidad: ${pct}%</h4>
            <p>${msg}</p>
            <button type="button" class="btn-outline" id="trivia-restart">Jugar otra vez</button>
          </div>`;
        wrap.querySelector("#trivia-restart")?.addEventListener("click", () => {
          qIdx = 0; hits = 0; render();
        });
        if (pct >= 75 && global.RomanticFX) {
          const r = wrap.getBoundingClientRect();
          global.RomanticFX.launchBurst(r.left + r.width / 2, r.top + r.height / 2, 48);
        }
        return;
      }
      const q = questions[qIdx];
      const progPct = (qIdx / questions.length) * 100;
      wrap.innerHTML = `
        <div class="trivia-progress"><div class="trivia-progress-fill" style="width:${progPct}%"></div></div>
        <div class="trivia-step">Pregunta ${qIdx + 1} de ${questions.length}</div>
        <h4 class="trivia-question">${q.pregunta}</h4>
        <div class="trivia-options">
          ${q.opciones.map((op, i) => `<button type="button" class="trivia-opt" data-idx="${i}">${op}</button>`).join("")}
        </div>
        <div class="trivia-feedback" id="trivia-feedback"></div>
      `;
      const fb = wrap.querySelector("#trivia-feedback");
      const opts = wrap.querySelectorAll(".trivia-opt");
      opts.forEach((btn) => {
        btn.addEventListener("click", () => {
          if (wrap.dataset.locked === "1") return;
          wrap.dataset.locked = "1";
          const chosen = Number(btn.getAttribute("data-idx"));
          if (chosen === q.correcta) {
            hits++;
            btn.classList.add("is-correct");
            fb.textContent = "💖 " + q.nota;
            if (global.RomanticFX) {
              const r = btn.getBoundingClientRect();
              global.RomanticFX.launchBurst(r.left + r.width / 2, r.top + r.height / 2, 18);
            }
          } else {
            btn.classList.add("is-wrong");
            opts[q.correcta]?.classList.add("is-correct");
            fb.textContent = "🥺 " + q.nota;
          }
          setTimeout(() => {
            wrap.dataset.locked = "0";
            qIdx++;
            render();
          }, 1500);
        });
      });
    }
    render();
  }

  /* ---- 3. RASPADITA DIGITAL METÁLICA (Canvas scratch-off + porcentaje + chispas) ---- */
  const scratchState = { needsInit: true, revealed: false };

  function initScratchSurface() {
    const canvas = document.getElementById("scratch-canvas");
    const pctEl = document.getElementById("scratch-pct");
    const shimmerEl = document.getElementById("scratch-shimmer");
    if (!canvas) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.width < 10) {
      scratchState.needsInit = true;
      return;
    }
    scratchState.needsInit = false;
    scratchState.revealed = false;
    canvas.classList.remove("is-cleared");
    shimmerEl?.classList.remove("is-hidden");
    if (pctEl) pctEl.textContent = "0%";

    const w = Math.max(260, Math.round(rect.width));
    const h = Math.max(170, Math.round(rect.height));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    // Brushed rose-gold metallic foil
    ctx.globalCompositeOperation = "source-over";
    const foil = ctx.createLinearGradient(0, 0, w, h);
    foil.addColorStop(0, "#d8b07b");
    foil.addColorStop(0.28, "#f7e0b7");
    foil.addColorStop(0.55, "#c58f65");
    foil.addColorStop(0.8, "#f1cfbe");
    foil.addColorStop(1, "#aa7353");
    ctx.fillStyle = foil;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmer lines
    ctx.strokeStyle = "rgba(255,255,255,0.24)";
    ctx.lineWidth = 1;
    for (let i = -h; i < w + h; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - h, h);
      ctx.stroke();
    }

    // Inner delicate border
    ctx.strokeStyle = "rgba(77, 35, 24, 0.25)";
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Center prompt
    ctx.fillStyle = "#4d2318";
    ctx.font = "600 18px 'Playfair Display', Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ Raspa aquí con tu dedo ✨", w / 2, h / 2 - 4);
    ctx.font = "500 12px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Tu sorpresa te espera debajo", w / 2, h / 2 + 19);

    let scratching = false;
    let checkCounter = 0;

    function scratchAt(clientX, clientY) {
      if (scratchState.revealed) return;
      shimmerEl?.classList.add("is-hidden");
      const r = canvas.getBoundingClientRect();
      const x = ((clientX - r.left) / r.width) * w;
      const y = ((clientY - r.top) / r.height) * h;
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 27, 0, Math.PI * 2);
      ctx.fill();
      if (checkCounter % 4 === 0 && global.RomanticFX && global.RomanticFX.launchSparkle) {
        global.RomanticFX.launchSparkle(clientX, clientY, 2);
      }
      checkCounter++;
      if (checkCounter % 6 === 0) {
        const data = ctx.getImageData(0, 0, w, h).data;
        let cleared = 0;
        const step = 32;
        for (let i = 3; i < data.length; i += 4 * step) {
          if (data[i] < 128) cleared++;
        }
        const totalSamples = Math.ceil(data.length / (4 * step));
        const ratio = cleared / totalSamples;
        if (pctEl) pctEl.textContent = `${Math.min(100, Math.round(ratio * 100))}%`;
        if (ratio > 0.42) {
          scratchState.revealed = true;
          if (pctEl) pctEl.textContent = "100%";
          canvas.classList.add("is-cleared");
          if (global.RomanticFX) {
            global.RomanticFX.launchBurst(r.left + r.width / 2, r.top + r.height / 2, 56);
          }
        }
      }
    }

    canvas.onpointerdown = (e) => { scratching = true; scratchAt(e.clientX, e.clientY); };
    canvas.onpointermove = (e) => { if (scratching) scratchAt(e.clientX, e.clientY); };
    window.addEventListener("pointerup", () => { scratching = false; });
    canvas.ontouchstart = (e) => {
      if (e.touches[0]) { scratching = true; scratchAt(e.touches[0].clientX, e.touches[0].clientY); }
    };
    canvas.ontouchmove = (e) => {
      if (scratching && e.touches[0]) {
        e.preventDefault();
        scratchAt(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    canvas.ontouchend = () => { scratching = false; };
  }

  function initScratch(cfg) {
    const data = (cfg.juegos && cfg.juegos.raspadita) || {};
    const tEl = document.getElementById("scratch-title");
    const dEl = document.getElementById("scratch-desc");
    const cEl = document.getElementById("scratch-code");
    if (tEl && data.titulo) tEl.textContent = data.titulo;
    if (dEl && data.detalle) dEl.textContent = data.detalle;
    if (cEl && data.codigo) cEl.textContent = data.codigo;
    document.getElementById("scratch-reset-btn")?.addEventListener("click", () => {
      initScratchSurface();
    });
  }

  function init(cfg) {
    if (!cfg || !cfg.modulos || !cfg.modulos.juegos) return;
    initTabs();
    initCatchGame(cfg);
    initTrivia(cfg);
    initScratch(cfg);
  }

  global.LoveGames = { init };
})(window);
