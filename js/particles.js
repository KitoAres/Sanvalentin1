/* Fondo romántico animado: pétalos de seda, bokeh dorado y ráfagas de confeti */
(function (global) {
  let canvas, ctx, width, height, animId;
  let bokeh = [], petals = [], sparks = [], bursts = [];

  function getPalette() {
    const theme = document.documentElement.getAttribute("data-theme") || "midnight-rose";
    if (theme === "ivory-blush") {
      return {
        bokeh: ["rgba(184, 74, 98, 0.14)", "rgba(196, 154, 92, 0.16)", "rgba(232, 162, 178, 0.2)"],
        petal: ["rgba(184, 74, 98, 0.48)", "rgba(214, 118, 138, 0.42)", "rgba(148, 42, 68, 0.36)"],
        spark: "rgba(190, 140, 72, 0.7)"
      };
    }
    if (theme === "starlight-indigo") {
      return {
        bokeh: ["rgba(216, 155, 184, 0.13)", "rgba(162, 178, 255, 0.11)", "rgba(242, 227, 198, 0.1)"],
        petal: ["rgba(216, 155, 184, 0.4)", "rgba(242, 227, 198, 0.32)", "rgba(186, 128, 166, 0.38)"],
        spark: "rgba(255, 244, 214, 0.9)"
      };
    }
    return {
      bokeh: ["rgba(225, 60, 107, 0.14)", "rgba(243, 213, 165, 0.12)", "rgba(232, 162, 178, 0.11)"],
      petal: ["rgba(209, 52, 95, 0.46)", "rgba(232, 132, 156, 0.36)", "rgba(158, 24, 62, 0.42)"],
      spark: "rgba(252, 229, 186, 0.85)"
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
    bokeh = Array.from({ length: isMobile ? 12 : 20 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 36 + Math.random() * 88,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.18,
      color: pal.bokeh[Math.floor(Math.random() * pal.bokeh.length)],
      phase: Math.random() * Math.PI * 2
    }));

    petals = Array.from({ length: isMobile ? 14 : 24 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 6 + Math.random() * 9,
      vy: 0.4 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.45,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.012 + Math.random() * 0.016,
      color: pal.petal[Math.floor(Math.random() * pal.petal.length)]
    }));

    sparks = Array.from({ length: isMobile ? 22 : 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.8 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.03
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

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.5, p.size * 0.7, p.size * 0.8, 0, p.size);
    ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.8, -p.size * 0.9, -p.size * 0.5, 0, -p.size);
    ctx.fill();
    ctx.restore();
  }

  function loop() {
    ctx.clearRect(0, 0, width, height);
    const pal = getPalette();

    // Bokeh soft orbs
    for (const b of bokeh) {
      b.x += b.vx;
      b.y += b.vy;
      b.phase += 0.008;
      if (b.x < -b.r) b.x = width + b.r;
      if (b.x > width + b.r) b.x = -b.r;
      if (b.y < -b.r) b.y = height + b.r;
      if (b.y > height + b.r) b.y = -b.r;
      const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * (0.9 + 0.1 * Math.sin(b.phase)));
      g.addColorStop(0, b.color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Starlight sparkles
    for (const s of sparks) {
      s.phase += s.speed;
      const alpha = 0.18 + 0.65 * (0.5 + 0.5 * Math.sin(s.phase));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pal.spark;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating petals
    for (const p of petals) {
      p.sway += p.swaySpeed;
      p.x += p.vx + Math.sin(p.sway) * 0.42;
      p.y += p.vy;
      p.angle += p.spin;
      if (p.y > height + 20) {
        p.y = -20;
        p.x = Math.random() * width;
      }
      if (p.x < -20) p.x = width + 20;
      if (p.x > width + 20) p.x = -20;
      drawPetal(p);
    }

    // Celebration bursts (hearts & gold confetti)
    for (let i = bursts.length - 1; i >= 0; i--) {
      const pt = bursts[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += pt.gravity;
      pt.vx *= 0.99;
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
      } else {
        ctx.fillRect(-pt.size * 0.6, -pt.size * 0.25, pt.size * 1.2, pt.size * 0.5);
      }
      ctx.restore();
    }

    animId = requestAnimationFrame(loop);
  }

  function launchBurst(originX, originY, count = 48) {
    const colors = ["#f3d5a5", "#e8a2b2", "#e13c6b", "#ff7597", "#fff1d6", "#be1847"];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 6.8;
      bursts.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        gravity: 0.14 + Math.random() * 0.08,
        size: 6 + Math.random() * 8,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.18,
        life: 1,
        decay: 0.008 + Math.random() * 0.009,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: Math.random() < 0.55 ? "heart" : "confetti"
      });
    }
  }

  function launchCelebration() {
    const cx = width * 0.5;
    const cy = height * 0.42;
    launchBurst(cx, cy, 70);
    setTimeout(() => launchBurst(width * 0.22, height * 0.35, 42), 280);
    setTimeout(() => launchBurst(width * 0.78, height * 0.35, 42), 520);
    setTimeout(() => launchBurst(cx, height * 0.26, 55), 880);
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
    loop();
  }

  global.RomanticFX = { init, refreshTheme: seed, launchBurst, launchCelebration };
})(window);
