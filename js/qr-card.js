/* Estudio de Tarjeta QR Imprimible — Funciona 100% offline usando MiniQR */
(function (global) {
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

  function renderCardCanvas(cfg, urlText) {
    const canvas = document.getElementById("qr-card-canvas");
    if (!canvas || !global.MiniQR) return;
    const ctx = canvas.getContext("2d");
    const W = 900;
    const H = 1280;
    canvas.width = W;
    canvas.height = H;

    // Luxury velvet background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#14080f");
    bg.addColorStop(0.45, "#260d1b");
    bg.addColorStop(1, "#12060c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle radial glow
    const glow = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.42, 480);
    glow.addColorStop(0, "rgba(225, 60, 107, 0.24)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Double gold border frame
    ctx.strokeStyle = "rgba(243, 213, 165, 0.65)";
    ctx.lineWidth = 3;
    drawRoundRect(ctx, 44, 44, W - 88, H - 88, 28);
    ctx.stroke();

    ctx.strokeStyle = "rgba(243, 213, 165, 0.28)";
    ctx.lineWidth = 1.5;
    drawRoundRect(ctx, 62, 62, W - 124, H - 124, 20);
    ctx.stroke();

    // Header pill
    const header = (cfg.tarjetaQR && cfg.tarjetaQR.tituloSuperior) || "14 DE FEBRERO • PARA TI";
    ctx.fillStyle = "#f3d5a5";
    ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(header, W / 2, 148);

    // Ornamental line
    ctx.strokeStyle = "rgba(243, 213, 165, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 140, 178);
    ctx.lineTo(W / 2 - 22, 178);
    ctx.moveTo(W / 2 + 22, 178);
    ctx.lineTo(W / 2 + 140, 178);
    ctx.stroke();
    ctx.fillStyle = "#e8a2b2";
    ctx.font = "24px serif";
    ctx.fillText("♥", W / 2, 186);

    // Couple Names
    ctx.fillStyle = "#fff5ea";
    ctx.font = "italic 600 78px 'Playfair Display', Georgia, serif";
    ctx.fillText(`${cfg.pareja.de} & ${cfg.pareja.para}`, W / 2, 288);

    // Short romantic subtitle
    const frase = (cfg.tarjetaQR && cfg.tarjetaQR.frase) || "Escanea este código y abre tu sorpresa.";
    ctx.fillStyle = "rgba(255, 240, 230, 0.85)";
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
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = "#fffdf9";
    drawRoundRect(ctx, cx, cy, cardSize, cardSize, 32);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "rgba(243, 213, 165, 0.85)";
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

      ctx.fillStyle = "#2b0d18";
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
        statusEl.style.color = "#a5f0c5";
      }
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = err.message;
        statusEl.style.color = "#ff9ea9";
      }
    }

    // Bottom keepsake text
    ctx.fillStyle = "#f3d5a5";
    ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("ABRE TU CÁMARA Y ESCANEA AQUÍ", W / 2, 1052);

    ctx.fillStyle = "#e8a2b2";
    ctx.font = "400 58px 'Great Vibes', 'Playfair Display', cursive";
    ctx.fillText((cfg.tarjetaQR && cfg.tarjetaQR.pie) || "Te amo infinito", W / 2, 1138);

    // Small URL preview at bottom
    const cleanUrl = (urlText || "").replace(/^https?:\/\//, "");
    ctx.fillStyle = "rgba(255,240,230,0.48)";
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

    if (!modal || !urlInput) return;

    const defaultUrl = window.location.protocol.startsWith("http")
      ? window.location.href.split("?")[0].split("#")[0]
      : "https://tu-usuario.github.io/mateo-y-sofia/";
    urlInput.value = defaultUrl;

    function openModal() {
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      renderCardCanvas(cfg, urlInput.value);
    }

    function closeModal() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
    }

    openBtn?.addEventListener("click", openModal);
    closeBtn?.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    genBtn?.addEventListener("click", () => renderCardCanvas(cfg, urlInput.value));
    urlInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") renderCardCanvas(cfg, urlInput.value);
    });

    dlBtn?.addEventListener("click", () => {
      const canvas = document.getElementById("qr-card-canvas");
      if (!canvas) return;
      renderCardCanvas(cfg, urlInput.value);
      const link = document.createElement("a");
      const slug = `${cfg.pareja.de}-${cfg.pareja.para}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      link.download = `tarjeta-qr-${slug}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    });

    printBtn?.addEventListener("click", () => {
      renderCardCanvas(cfg, urlInput.value);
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
