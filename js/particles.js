/* Fondo romántico animado: pétalos 3D de seda, bokeh con paralaje, estrellas fugaces, estela dorada y ráfagas de confeti */
(function (global) {
  let canvas, ctx, width, height, animId;
  let bokeh = [], petals = [], sparks = [], bursts = [], trails = [], ripples = [], meteors = [];
  let pointerX = 0, pointerY = 0, targetPX = 0, targetPY = 0;
  let lastTrailTs = 0;
  let meteorTimer = 0;
  let paused = false;
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getPalette() {
    const theme = document.documentElement.getAttribute("data-theme") || "midnight-rose";
    if (theme === "ivory-blush") {
      return {
        bokeh: ["rgba(184, 74, 98, 0.14)", "rgba(196, 154, 92, 0.16)", "rgba(232, 162, 178, 0.22)"],
        petal: ["rgba(184, 74, 98, 0.46)", "rgba(214, 118, 138, 0.40)", "rgba(148, 42, 68, 0.32)"],
        spark: "rgba(186, 132, 62, 0.72)",
        trail: ["#c99a56", "#d97a92", "#a62c4f", "#f3d5a5"],
        meteor: "rgba(184, 74, 98, 0.55)",
        ripple: "rgba(184, 74, 98, 0.36)"
      };
    }
    if (theme === "starlight-indigo") {
      return {
        bokeh: ["rgba(216, 155, 184, 0.14)", "rgba(162, 178, 255, 0.12)", "rgba(242, 227, 198, 0.1)"],
        petal: ["rgba(216, 155, 184, 0.42)", "rgba(242, 227, 198, 0.34)", "rgba(186, 128, 166, 0.38)"],
        spark: "rgba(255, 244, 214, 0.92)",
        trail: ["#fff2cc", "#f2e3c6", "#dfa1bf", "#b7c6ff"],
        meteor: "rgba(255, 245, 214, 0.85)",
        ripple: "rgba(242, 227, 198, 0.38)"
      };
    }
    return {
      bokeh: ["rgba(225, 60, 107, 0.15)", "rgba(243, 213, 165, 0.12)", "rgba(232, 162, 178, 0.11)"],
      petal: ["rgba(209, 52, 95, 0.46)", "rgba(232, 132, 156, 0.36)", "rgba(158, 24, 62, 0.42)"],
      spark: "rgba(252, 229, 186, 0.88)",
      trail: ["#f3d5a5", "#ff9eb8", "#e13c6b", "#fff1d6"],
      meteor: "rgba(252, 229, 186, 0.8)",
      ripple: "rgba(243, 213, 165, 0.36)"
    };
  }

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seed() {
    const isMobile = width < 640;
    const pal = getPalette();
    bokeh = Array.from({ length: isMobile ? 12 : 20 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 40 + Math.random() * 92,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.18,
      depth: 0.4 + (i % 4) * 0.25,
      color: pal.bokeh[Math.floor(Math.random() * pal.bokeh.length)],
      phase: Math.random() * Math.PI * 2
    }));

    petals = Array.from({ length: isMobile ? 15 : 26 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 6 + Math.random() * 9.5,
      vy: 0.42 + Math.random() * 0.72,
      vx: (Math.random() - 0.5) * 0.42,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      flip: Math.random() * Math.PI * 2,
      flipSpeed: 0.018 + Math.random() * 0.024,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.012 + Math.random() * 0.016,
      color: pal.petal[Math.floor(Math.random() * pal.petal.length)]
    }));

    sparks = Array.from({ length: isMobile ? 26 : 48 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.03,
      twinkleStar: Math.random() < 0.24
    }));
  }

  function drawHeartPath(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x, y, x - s * 0.55, y, x - s * 0.55, y + s * 0.38);
    ctx.bezierCurveTo(x - s * 0.55, y + s * 0.72, x, y + s * 0.95, x, y + s * 1.12);
    ctx.bezierCurveTo(x, y + s * 0.95, x + s * 0.55, y + s * 0.72, x + s * 0.55, y + s * 0.38);
    ctx.bezierCurveTo(x + s * 0.55, y, x, y, x, y + s * 0.35);
    ctx.closePath();
  }

  function drawStar(x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const ax = x + Math.cos(a) * r * 2.2;
      const ay = y + Math.sin(a) * r * 2.2;
      const b = a + Math.PI / 4;
      const bx = x + Math.cos(b) * r * 0.55;
      const by = y + Math.sin(b) * r * 0.55;
      if (i === 0) ctx.moveTo(ax, ay);
      else ctx.lineTo(ax, ay);
      ctx.lineTo(bx, by);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawPetal(p) {
    const scaleX = 0.32 + 0.68 * Math.abs(Math.cos(p.flip));
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.scale(scaleX, 1);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.92, -p.size * 0.48, p.size * 0.72, p.size * 0.82, 0, p.size);
    ctx.bezierCurveTo(-p.size * 0.72, p.size * 0.82, -p.size * 0.92, -p.size * 0.48, 0, -p.size);
    ctx.fill();
    // Delicate center highlight vein
    ctx.strokeStyle = "rgba(255, 240, 232, 0.2)";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(0, -p.size * 0.65);
    ctx.lineTo(0, p.size * 0.6);
    ctx.stroke();
    ctx.restore();
  }

  function spawnMeteor() {
    const startX = Math.random() * width * 0.85;
    const startY = Math.random() * height * 0.35;
    const len = 70 + Math.random() * 90;
    const speed = 7 + Math.random() * 5;
    meteors.push({
      x: startX,
      y: startY,
      vx: speed,
      vy: speed * 0.48,
      len,
      life: 1,
      decay: 0.018 + Math.random() * 0.012
    });
  }

  function spawnTrail(x, y, forceCount = 1) {
    if (reducedMotion) return;
    const pal = getPalette();
    for (let i = 0; i < forceCount; i++) {
      if (trails.length > 75) trails.shift();
      trails.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 0.7,
        vy: -0.35 - Math.random() * 0.75,
        r: 1.5 + Math.random() * 2.4,
        life: 1,
        decay: 0.025 + Math.random() * 0.02,
        color: pal.trail[Math.floor(Math.random() * pal.trail.length)],
        isHeart: Math.random() < 0.22
      });
    }
  }

  function spawnRipple(x, y) {
    if (reducedMotion) return;
    ripples.push({ x, y, r: 6, maxR: 58, life: 0.9 });
  }

  function loop() {
    if (paused) return;
    ctx.clearRect(0, 0, width, height);
    const pal = getPalette();

    // Smooth parallax easing
    pointerX += (targetPX - pointerX) * 0.05;
    pointerY += (targetPY - pointerY) * 0.05;

    // Bokeh soft orbs with subtle parallax
    for (const b of bokeh) {
      b.x += b.vx;
      b.y += b.vy;
      b.phase += 0.008;
      if (b.x < -b.r) b.x = width + b.r;
      if (b.x > width + b.r) b.x = -b.r;
      if (b.y < -b.r) b.y = height + b.r;
      if (b.y > height + b.r) b.y = -b.r;
      const bx = b.x + pointerX * 18 * b.depth;
      const by = b.y + pointerY * 14 * b.depth;
      const rad = b.r * (0.9 + 0.1 * Math.sin(b.phase));
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
      g.addColorStop(0, b.color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Starlight sparkles & 4-point glints
    for (const s of sparks) {
      s.phase += s.speed;
      const alpha = 0.16 + 0.68 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pal.spark;
      if (s.twinkleStar) {
        drawStar(s.x, s.y, s.r);
      } else {
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Occasional delicate shooting star
    meteorTimer++;
    if (!reducedMotion && meteorTimer > 340 && meteors.length < 1 && Math.random() < 0.025) {
      meteorTimer = 0;
      spawnMeteor();
    }
    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx;
      m.y += m.vy;
      m.life -= m.decay;
      if (m.life <= 0) { meteors.splice(i, 1); continue; }
      const grad = ctx.createLinearGradient(m.x, m.y, m.x - m.len, m.y - m.len * 0.48);
      grad.addColorStop(0, pal.meteor);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.save();
      ctx.globalAlpha = m.life;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.len, m.y - m.len * 0.48);
      ctx.stroke();
      ctx.restore();
    }

    // Floating 3D tumbling petals
    if (!reducedMotion) {
      for (const p of petals) {
        p.sway += p.swaySpeed;
        p.flip += p.flipSpeed;
        p.x += p.vx + Math.sin(p.sway) * 0.46 + pointerX * 0.14;
        p.y += p.vy;
        p.angle += p.spin;
        if (p.y > height + 24) {
          p.y = -24;
          p.x = Math.random() * width;
        }
        if (p.x < -24) p.x = width + 24;
        if (p.x > width + 24) p.x = -24;
        drawPetal(p);
      }
    }

    // Click ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += (rp.maxR - rp.r) * 0.11;
      rp.life -= 0.032;
      if (rp.life <= 0) { ripples.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = rp.life;
      ctx.strokeStyle = pal.ripple;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Cursor / touch golden stardust trail
    for (let i = trails.length - 1; i >= 0; i--) {
      const tr = trails[i];
      tr.x += tr.vx;
      tr.y += tr.vy;
      tr.life -= tr.decay;
      if (tr.life <= 0) { trails.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = Math.max(0, tr.life * 0.85);
      ctx.fillStyle = tr.color;
      if (tr.isHeart) {
        drawHeartPath(tr.x, tr.y - tr.r * 0.8, tr.r * 2.2);
        ctx.fill();
      } else {
        drawStar(tr.x, tr.y, tr.r * 0.72);
      }
      ctx.restore();
    }

    // Celebration bursts (hearts, stars & gold confetti)
    for (let i = bursts.length - 1; i >= 0; i--) {
      const pt = bursts[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += pt.gravity;
      pt.vx *= 0.988;
      pt.rot += pt.vrot;
      pt.life -= pt.decay;
      if (pt.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.fillStyle = pt.color;
      if (pt.shape === "heart") {
        drawHeartPath(0, -pt.size * 0.5, pt.size);
        ctx.fill();
      } else if (pt.shape === "star") {
        drawStar(0, 0, pt.size * 0.42);
      } else {
        ctx.fillRect(-pt.size * 0.6, -pt.size * 0.24, pt.size * 1.2, pt.size * 0.48);
      }
      ctx.restore();
    }

    animId = requestAnimationFrame(loop);
  }

  function launchBurst(originX, originY, count = 48) {
    const colors = ["#f3d5a5", "#e8a2b2", "#e13c6b", "#ff7597", "#fff1d6", "#be1847"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 6.9;
      const roll = Math.random();
      bursts.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.7,
        gravity: 0.14 + Math.random() * 0.08,
        size: 6 + Math.random() * 8.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.19,
        life: 1,
        decay: 0.008 + Math.random() * 0.009,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: roll < 0.46 ? "heart" : (roll < 0.72 ? "confetti" : "star")
      });
    }
  }

  function launchSparkle(originX, originY, count = 6) {
    spawnTrail(originX, originY, count);
  }

  function launchCelebration() {
    const cx = width * 0.5;
    const cy = height * 0.42;
    launchBurst(cx, cy, 76);
    setTimeout(() => launchBurst(width * 0.2, height * 0.34, 48), 260);
    setTimeout(() => launchBurst(width * 0.8, height * 0.34, 48), 500);
    setTimeout(() => launchBurst(cx, height * 0.24, 62), 860);
    setTimeout(() => launchBurst(width * 0.32, height * 0.28, 36), 1240);
    setTimeout(() => launchBurst(width * 0.68, height * 0.28, 36), 1460);
  }

  function init() {
    canvas = document.getElementById("bg-canvas");
    if (!canvas) return;
    ctx = canvas.getContext("2d");
    resize();
    seed();

    window.addEventListener("resize", () => {
      resize();
      seed();
    });

    window.addEventListener("pointermove", (e) => {
      targetPX = (e.clientX / Math.max(1, width) - 0.5) * 2;
      targetPY = (e.clientY / Math.max(1, height) - 0.5) * 2;
      const now = performance.now();
      if (now - lastTrailTs > 36) {
        lastTrailTs = now;
        spawnTrail(e.clientX, e.clientY, 1);
      }
    }, { passive: true });

    window.addEventListener("pointerdown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (["INPUT", "TEXTAREA", "SELECT", "CANVAS"].includes(tag)) return;
      spawnRipple(e.clientX, e.clientY);
      spawnTrail(e.clientX, e.clientY, 4);
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        paused = true;
        if (animId) cancelAnimationFrame(animId);
      } else {
        paused = false;
        loop();
      }
    });

    loop();
  }

  global.RomanticFX = { init, refreshTheme: seed, launchBurst, launchSparkle, launchCelebration };
})(window);
