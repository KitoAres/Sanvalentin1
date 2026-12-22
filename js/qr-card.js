/* Estudio de Tarjeta QR Imprimible — 3 estilos editoriales y QR 100% offline usando MiniQR */
(function (global) {
  const CARD_THEMES = {
    "midnight-rose": {
      bgStops: ["#14080f", "#260d1b", "#12060c"],
      glow: "rgba(225, 60, 107, 0.25)",
      frame: "rgba(243, 213, 165, 0.68)",
      frameSoft: "rgba(243, 213, 165, 0.28)",
      gold: "#f3d5a5",
      title: "#fff5ea",
      sub: "rgba(255, 240, 230, 0.85)",
      accent: "#e8a2b2",
      qrInk: "#2b0d18",
      qrBg: "#fffdf9",
      url: "rgba(255, 240, 230, 0.48)"
    },
    "ivory-blush": {
      bgStops: ["#fffaf6", "#f7ebe4", "#eedcd4"],
      glow: "rgba(184, 74, 98, 0.14)",
      frame: "rgba(169, 123, 62, 0.65)",
      frameSoft: "rgba(169, 123, 62, 0.28)",
      gold: "#9b6f36",
      title: "#3a1421",
      sub: "rgba(74, 28, 43, 0.82)",
      accent: "#b84a62",
      qrInk: "#3a1421",
      qrBg: "#ffffff",
      url: "rgba(96, 48, 62, 0.56)"
    },
    "starlight-indigo": {
      bgStops: ["#090b17", "#181434", "#0a0c1c"],
      glow: "rgba(199, 91, 145, 0.24)",
      frame: "rgba(242, 227, 198, 0.62)",
      frameSoft: "rgba(223, 161, 191, 0.28)",
      gold: "#f2e3c6",
      title: "#f8f2fa",
      sub: "rgba(235, 226, 244, 0.84)",
      accent: "#dfa1bf",
      qrInk: "#1d1533",
      qrBg: "#faf6f3",
      url: "rgba(225, 214, 240, 0.5)"
    }
  };

  let currentCardTheme = "midnight-rose";

  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapText(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let line = "";
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawCornerFlourish(ctx, x, y, sx, sy, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.quadraticCurveTo(0, 0, 38, 0);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(11, 11, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderCardCanvas(cfg, urlText, themeName) {
    const canvas = document.getElementById("qr-card-canvas");
    if (!canvas || !global.MiniQR) return;
    const pal = CARD_THEMES[themeName] || CARD_THEMES["midnight-rose"];
    const ctx = canvas.getContext("2d");
    const W = 900;
    const H = 1280;
    canvas.width = W;
    canvas.height = H;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, pal.bgStops[0]);
    bg.addColorStop(0.45, pal.bgStops[1]);
    bg.addColorStop(1, pal.bgStops[2]);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial glow
    const glow = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.42, 480);
    glow.addColorStop(0, pal.glow);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Subtle starlight dots for dark themes
    if (themeName !== "ivory-blush") {
      ctx.fillStyle = "rgba(255, 244, 224, 0.22)";
      for (let i = 0; i < 24; i++) {
        const sx = 90 + ((i * 197) % (W - 180));
        const sy = 90 + ((i * 313) % (H - 180));
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3) + 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Double gold border frame
    ctx.strokeStyle = pal.frame;
    ctx.lineWidth = 3;
    drawRoundRect(ctx, 44, 44, W - 88, H - 88, 28);
    ctx.stroke();

    ctx.strokeStyle = pal.frameSoft;
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, 62, 62, W - 124, H - 124, 20);
    ctx.stroke();

    // Corner botanical flourishes
    drawCornerFlourish(ctx, 76, 76, 1, 1, pal.frame);
    drawCornerFlourish(ctx, W - 76, 76, -1, 1, pal.frame);
    drawCornerFlourish(ctx, 76, H - 76, 1, -1, pal.frame);
    drawCornerFlourish(ctx, W - 76, H - 76, -1, -1, pal.frame);

    // Header pill
    const header = (cfg.tarjetaQR && cfg.tarjetaQR.tituloSuperior) || "14 DE FEBRERO • PARA TI";
    ctx.fillStyle = pal.gold;
    ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(header, W / 2, 148);

    // Ornamental line
    ctx.strokeStyle = pal.frame;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, 178);
    ctx.lineTo(W / 2 - 22, 178);
    ctx.moveTo(W / 2 + 22, 178);
    ctx.lineTo(W / 2 + 140, 178);
    ctx.stroke();
    ctx.fillStyle = pal.accent;
    ctx.font = "24px serif";
    ctx.fillText("♥", W / 2, 186);

    // Couple Names
    ctx.fillStyle = pal.title;
    ctx.font = "italic 600 78px 'Playfair Display', Georgia, serif";
    ctx.fillText(`${cfg.pareja.de} & ${cfg.pareja.para}`, W / 2, 288);

    // Short romantic subtitle
    const frase = (cfg.tarjetaQR && cfg.tarjetaQR.frase) || "Escanea este código y abre tu sorpresa.";
    ctx.fillStyle = pal.sub;
    ctx.font = "400 27px 'Plus Jakarta Sans', sans-serif";
    const lines = wrapText(ctx, frase, 650);
    let ly = 358;
    lines.forEach((ln) => {
      ctx.fillText(ln, W / 2, ly);
      ly += 38;
    });

    // White QR pedestal card
    const cardSize = 510;
    const cx = (W - cardSize) / 2;
    const cy = 468;
    ctx.save();
    ctx.shadowColor = themeName === "ivory-blush" ? "rgba(96, 36, 52, 0.18)" : "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = pal.qrBg;
    drawRoundRect(ctx, cx, cy, cardSize, cardSize, 32);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = pal.frame;
    ctx.lineWidth = 3;
    drawRoundRect(ctx, cx + 10, cy + 10, cardSize - 20, cardSize - 20, 24);
    ctx.stroke();

    // Generate & draw crisp QR matrix
    const statusEl = document.getElementById("qr-status-msg");
    try {
      const targetUrl = (urlText || "").trim() || "https://tu-web.github.io/san-valentin/";
      const mat = global.MiniQR.createMatrix(targetUrl);
      const sz = mat.length;
      const qrDraw = 410;
      const pad = 4;
      const cell = qrDraw / (sz + pad * 2);
      const ox = (W - qrDraw) / 2;
      const oy = cy + (cardSize - qrDraw) / 2;

      ctx.fillStyle = pal.qrInk;
      for (let r = 0; r < sz; r++) {
        for (let c = 0; c < sz; c++) {
          if (mat[r][c]) {
            ctx.fillRect(
              Math.floor(ox + (c + pad) * cell),
              Math.floor(oy + (r + pad) * cell),
              Math.ceil(cell),
              Math.ceil(cell)
            );
          }
        }
      }
      if (statusEl) {
        statusEl.textContent = "QR listo para escanear desde cualquier cámara.";
        statusEl.style.color = themeName === "ivory-blush" ? "#2e7d52" : "#a5f0c5";
      }
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = err.message;
        statusEl.style.color = "#ff9ea9";
      }
    }

    // Bottom keepsake text
    ctx.fillStyle = pal.gold;
    ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("ABRE TU CÁMARA Y ESCANEA AQUÍ", W / 2, 1052);

    ctx.fillStyle = pal.accent;
    ctx.font = "400 58px 'Great Vibes', 'Playfair Display', cursive";
    ctx.fillText((cfg.tarjetaQR && cfg.tarjetaQR.pie) || "Te amo infinito", W / 2, 1138);

    // Small URL preview at bottom
    const cleanUrl = (urlText || "").replace(/^https?:\/\//, "");
    ctx.fillStyle = pal.url;
    ctx.font = "400 18px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(cleanUrl.slice(0, 56), W / 2, 1192);
  }

  function init(cfg) {
    const modal = document.getElementById("qr-modal");
    const openBtn = document.getElementById("open-qr-btn");
    const closeBtn = document.getElementById("qr-close-btn");
    const urlInput = document.getElementById("qr-url-input");
    const genBtn = document.getElementById("qr-gen-btn");
    const dlBtn = document.getElementById("qr-download-btn");
    const printBtn = document.getElementById("qr-print-btn");
    const themePills = document.querySelectorAll(".qr-theme-pill");

    if (!modal || !urlInput) return;

    const defaultUrl = window.location.protocol.startsWith("http")
      ? window.location.href.split("?")[0].split("#")[0]
      : "https://tu-usuario.github.io/mateo-y-sofia/";
    urlInput.value = defaultUrl;

    function syncThemePills(t) {
      currentCardTheme = CARD_THEMES[t] ? t : "midnight-rose";
      themePills.forEach((p) => {
        p.classList.toggle("active", p.getAttribute("data-qr-theme") === currentCardTheme);
      });
    }

    function openModal() {
      const pageTheme = document.documentElement.getAttribute("data-theme") || "midnight-rose";
      syncThemePills(pageTheme);
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      renderCardCanvas(cfg, urlInput.value, currentCardTheme);
    }

    function closeModal() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
    }

    themePills.forEach((pill) => {
      pill.addEventListener("click", () => {
        syncThemePills(pill.getAttribute("data-qr-theme"));
        renderCardCanvas(cfg, urlInput.value, currentCardTheme);
      });
    });

    openBtn?.addEventListener("click", openModal);
    closeBtn?.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    genBtn?.addEventListener("click", () => renderCardCanvas(cfg, urlInput.value, currentCardTheme));
    urlInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") renderCardCanvas(cfg, urlInput.value, currentCardTheme);
    });

    dlBtn?.addEventListener("click", () => {
      const canvas = document.getElementById("qr-card-canvas");
      if (!canvas) return;
      renderCardCanvas(cfg, urlInput.value, currentCardTheme);
      const link = document.createElement("a");
      const slug = `${cfg.pareja.de}-${cfg.pareja.para}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      link.download = `tarjeta-qr-${slug}-${currentCardTheme}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    });

    printBtn?.addEventListener("click", () => {
      renderCardCanvas(cfg, urlInput.value, currentCardTheme);
      window.print();
    });

    // Auto-open if URL includes ?tarjeta=1 (great for seller quick-access!)
    const params = new URLSearchParams(window.location.search);
    if (params.get("tarjeta") === "1") {
      setTimeout(openModal, 450);
    }
  }

  global.QRCardStudio = { init };
})(window);
