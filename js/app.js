/* Orquestador Principal — San Valentín Pro Max */
(function () {
  const cfg = window.VALENTINE_CONFIG;
  if (!cfg) return;

  // Fallback artístico SVG offline si no hay internet o falla un link de imagen
  const FALLBACK_IMG =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'>` +
      `<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>` +
      `<stop offset='0%' stop-color='#3c1224'/><stop offset='100%' stop-color='#190710'/></linearGradient></defs>` +
      `<rect width='800' height='600' fill='url(#g)'/>` +
      `<circle cx='400' cy='300' r='160' fill='rgba(243,213,165,0.08)'/>` +
      `<path d='M400 385c-8-6-92-62-92-122 0-31 24-54 53-54 18 0 33 9 39 24 6-15 21-24 39-24 29 0 53 23 53 54 0 60-84 116-92 122z' fill='#e8a2b2' opacity='0.82'/>` +
      `<text x='400' y='455' text-anchor='middle' fill='#f3d5a5' font-family='Georgia,serif' font-style='italic' font-size='26'>Nuestro recuerdo</text>` +
      `</svg>`
    );

  function safeImg(el, url, alt) {
    if (!el) return;
    el.alt = alt || "Recuerdo romántico";
    el.loading = "lazy";
    el.onerror = () => {
      el.onerror = null;
      el.src = FALLBACK_IMG;
    };
    el.src = url || FALLBACK_IMG;
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ---- Tema y Demo Switcher ----
  function applyTheme(name) {
    const valid = ["midnight-rose", "ivory-blush", "starlight-indigo"];
    const t = valid.includes(name) ? name : "midnight-rose";
    document.documentElement.setAttribute("data-theme", t);
    document.querySelectorAll(".theme-dot").forEach((d) => {
      d.classList.toggle("active", d.getAttribute("data-set-theme") === t);
    });
    if (window.RomanticFX && typeof window.RomanticFX.refreshTheme === "function") {
      window.RomanticFX.refreshTheme();
    }
  }

  function initTheme() {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("tema");
    applyTheme(fromUrl || cfg.tema || "midnight-rose");
    const switcher = document.getElementById("theme-switcher");
    if (!cfg.demoMode) {
      switcher?.classList.add("hidden");
      return;
    }
    switcher?.classList.remove("hidden");
    switcher?.querySelectorAll(".theme-dot").forEach((btn) => {
      btn.addEventListener("click", () => applyTheme(btn.getAttribute("data-set-theme")));
    });
  }

  // ---- Ocultar módulos desactivados en config.js ----
  function applyModules() {
    const m = cfg.modulos || {};
    const map = {
      contador: "sec-contador",
      carta: "sec-carta",
      historia: "sec-historia",
      razones: "sec-razones",
      sobresEmergencia: "sec-sobres",
      juegos: "sec-juegos",
      cupones: "sec-cupones",
      preguntaFinal: "sec-pregunta",
      botonTarjetaQR: "open-qr-btn"
    };
    Object.entries(map).forEach(([key, id]) => {
      if (m[key] === false) {
        document.getElementById(id)?.classList.add("hidden");
      }
    });
  }

  // ---- Populate Hero & Intro ----
  function populateIdentity() {
    document.title = cfg.tituloPestana || `${cfg.pareja.de} & ${cfg.pareja.para}`;
    const setTxt = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };

    setTxt("intro-to", `Para: ${cfg.pareja.nombreCompletoPara || cfg.pareja.para}`);
    setTxt("intro-seal-text", cfg.pareja.inicialesSello || `${cfg.pareja.de[0]} & ${cfg.pareja.para[0]}`);
    setTxt("intro-letter-names", `${cfg.pareja.de} & ${cfg.pareja.para}`);
    setTxt("hero-edition", cfg.edicion || "14 DE FEBRERO");
    setTxt("hero-de", cfg.pareja.de);
    setTxt("hero-para", cfg.pareja.para);
    setTxt("hero-sub", cfg.pareja.subtituloHero);
    setTxt("footer-phrase", cfg.pareja.frasePie);
    setTxt("footer-names", `${cfg.pareja.de} & ${cfg.pareja.para} • ${cfg.pareja.ciudad || ""}`);

    const intro = document.getElementById("intro-overlay");
    if (intro && cfg.pareja.fotoFondoSobre) {
      intro.style.backgroundImage = `url('${cfg.pareja.fotoFondoSobre}')`;
    }
    safeImg(document.getElementById("hero-photo"), cfg.pareja.fotoHero, `${cfg.pareja.de} y ${cfg.pareja.para}`);
  }

  // ---- Intro Envelope Opening ----
  function initIntro() {
    const overlay = document.getElementById("intro-overlay");
    const envBtn = document.getElementById("envelope-btn");
    if (!overlay || !cfg.modulos || cfg.modulos.sobreIntro === false) {
      overlay?.classList.add("hidden");
      document.body.classList.remove("locked-intro");
      return;
    }
    document.body.classList.add("locked-intro");
    let opened = false;
    envBtn?.addEventListener("click", () => {
      if (opened) return;
      opened = true;
      envBtn.classList.add("is-opening");
      const r = envBtn.getBoundingClientRect();
      if (window.RomanticFX) {
        window.RomanticFX.launchBurst(r.left + r.width / 2, r.top + r.height / 2, 56);
      }
      if (window.MusicPlayer && cfg.modulos.musica !== false) {
        window.MusicPlayer.play();
      }
      setTimeout(() => {
        overlay.classList.add("is-hidden");
        document.body.classList.remove("locked-intro");
      }, 1150);
    });
  }

  // ---- Live Love Counter ----
  function initCounter() {
    if (cfg.modulos && cfg.modulos.contador === false) return;
    const start = new Date(cfg.pareja.fechaInicio);
    if (Number.isNaN(start.getTime())) return;

    const yEl = document.getElementById("cnt-years");
    const dEl = document.getElementById("cnt-days");
    const hEl = document.getElementById("cnt-hours");
    const sEl = document.getElementById("cnt-secs");
    const statDays = document.getElementById("stat-total-days");
    const statBeats = document.getElementById("stat-beats");
    const statNext = document.getElementById("stat-next-anniv");

    function update() {
      const now = new Date();
      let diffMs = Math.max(0, now - start);
      const totalSecs = Math.floor(diffMs / 1000);
      const totalDays = Math.floor(totalSecs / 86400);
      const years = Math.floor(totalDays / 365);
      const remDays = totalDays % 365;
      const hours = Math.floor((totalSecs % 86400) / 3600);
      const mins = Math.floor((totalSecs % 3600) / 60);
      const secs = totalSecs % 60;

      if (yEl) yEl.textContent = years;
      if (dEl) dEl.textContent = remDays;
      if (hEl) hEl.textContent = `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
      if (sEl) sEl.textContent = String(secs).padStart(2, "0");

      if (statDays) statDays.textContent = totalDays.toLocaleString("es-BO");
      if (statBeats) statBeats.textContent = (totalSecs * 1.2).toLocaleString("es-BO", { maximumFractionDigits: 0 });

      // Next anniversary countdown
      let nextAnniv = new Date(now.getFullYear(), start.getMonth(), start.getDate());
      if (nextAnniv < now) nextAnniv.setFullYear(now.getFullYear() + 1);
      const daysTo = Math.ceil((nextAnniv - now) / 86400000);
      if (statNext) statNext.textContent = daysTo === 0 ? "¡Es hoy!" : `${daysTo} días`;
    }

    update();
    setInterval(update, 1000);
  }

  // ---- Typewriter Love Letter ----
  function initLetter() {
    if (cfg.modulos && cfg.modulos.carta === false) return;
    const data = cfg.carta || {};
    document.getElementById("letter-greeting").textContent = data.titulo || "";
    document.getElementById("letter-date").textContent = data.fechaEtiqueta || "";
    document.getElementById("letter-signature").textContent = data.firma || "";
    document.getElementById("letter-ps").textContent = data.posdata || "";

    const bodyEl = document.getElementById("letter-body");
    const skipBtn = document.getElementById("letter-skip-btn");
    const replayBtn = document.getElementById("letter-replay-btn");
    const paragraphs = data.parrafos || [];

    let timer = null;
    let started = false;

    function renderFull() {
      if (timer) { clearInterval(timer); timer = null; }
      bodyEl.innerHTML = paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
      skipBtn?.classList.add("hidden");
    }

    function startTyping() {
      if (timer) clearInterval(timer);
      skipBtn?.classList.remove("hidden");
      bodyEl.innerHTML = "";
      let pIdx = 0;
      let cIdx = 0;
      const nodes = paragraphs.map(() => {
        const p = document.createElement("p");
        bodyEl.appendChild(p);
        return p;
      });
      const caret = document.createElement("span");
      caret.className = "type-cursor";

      timer = setInterval(() => {
        if (pIdx >= paragraphs.length) {
          caret.remove();
          clearInterval(timer);
          timer = null;
          skipBtn?.classList.add("hidden");
          return;
        }
        const txt = paragraphs[pIdx];
        cIdx += 2;
        nodes[pIdx].textContent = txt.slice(0, cIdx);
        nodes[pIdx].appendChild(caret);
        if (cIdx >= txt.length) {
          nodes[pIdx].textContent = txt;
          pIdx++;
          cIdx = 0;
        }
      }, 28);
    }

    skipBtn?.addEventListener("click", renderFull);
    replayBtn?.addEventListener("click", startTyping);

    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !started) {
        started = true;
        startTyping();
      }
    }, { threshold: 0.25 });
    obs.observe(document.getElementById("sec-carta"));
  }

  // ---- Timeline, Gallery & Lightbox ----
  const lightboxItems = [];
  let lbIndex = 0;

  function openLightbox(idx) {
    if (!lightboxItems.length) return;
    lbIndex = (idx + lightboxItems.length) % lightboxItems.length;
    const item = lightboxItems[lbIndex];
    const modal = document.getElementById("lightbox-modal");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-caption");
    safeImg(img, item.foto, item.titulo);
    cap.textContent = item.titulo;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    const modal = document.getElementById("lightbox-modal");
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  function initStoryAndGallery() {
    if (cfg.modulos && cfg.modulos.historia === false) return;
    const tl = document.getElementById("timeline-list");
    const gal = document.getElementById("gallery-grid");

    (cfg.historia || []).forEach((h) => {
      const idx = lightboxItems.length;
      lightboxItems.push({ foto: h.foto, titulo: `${h.fecha} — ${h.titulo}` });
      const row = document.createElement("article");
      row.className = "timeline-item reveal";
      row.innerHTML = `
        <div class="tl-media">
          <div class="polaroid" style="--tilt: ${h.inclinacion || 0}deg" data-lb="${idx}">
            <img alt="${esc(h.titulo)}" loading="lazy"/>
            <div class="polaroid-caption">${esc(h.lugar)}</div>
          </div>
        </div>
        <div class="tl-copy">
          <span class="tl-date">${esc(h.fecha)}</span>
          <div class="tl-place">♥ ${esc(h.lugar)}</div>
          <h3 class="tl-title">${esc(h.titulo)}</h3>
          <p class="tl-text">${esc(h.texto)}</p>
        </div>
      `;
      safeImg(row.querySelector("img"), h.foto, h.titulo);
      row.querySelector(".polaroid").addEventListener("click", () => openLightbox(idx));
      tl.appendChild(row);
    });

    (cfg.galeria || []).forEach((g, i) => {
      const idx = lightboxItems.length;
      lightboxItems.push({ foto: g.foto, titulo: g.pie });
      const tilt = ((i % 2 === 0 ? -1 : 1) * (1.2 + (i % 3) * 0.7)).toFixed(1);
      const card = document.createElement("figure");
      card.className = "polaroid reveal";
      card.style.setProperty("--tilt", `${tilt}deg`);
      card.innerHTML = `<img alt="${esc(g.pie)}" loading="lazy"/><figcaption class="polaroid-caption">${esc(g.pie)}</figcaption>`;
      safeImg(card.querySelector("img"), g.foto, g.pie);
      card.addEventListener("click", () => openLightbox(idx));
      gal.appendChild(card);
    });

    document.getElementById("lb-close")?.addEventListener("click", closeLightbox);
    document.getElementById("lb-prev")?.addEventListener("click", () => openLightbox(lbIndex - 1));
    document.getElementById("lb-next")?.addEventListener("click", () => openLightbox(lbIndex + 1));
    document.getElementById("lightbox-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "lightbox-modal") closeLightbox();
    });
    window.addEventListener("keydown", (e) => {
      const open = document.getElementById("lightbox-modal")?.classList.contains("is-open");
      if (!open) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(lbIndex - 1);
      if (e.key === "ArrowRight") openLightbox(lbIndex + 1);
    });
  }

  // ---- Interactive Reasons Deck ----
  function initReasons() {
    if (cfg.modulos && cfg.modulos.razones === false) return;
    const list = cfg.razones || [];
    if (!list.length) return;
    let idx = 0;

    const card = document.getElementById("reason-card");
    const numEl = document.getElementById("reason-num");
    const titleEl = document.getElementById("reason-title");
    const textEl = document.getElementById("reason-text");
    const countEl = document.getElementById("deck-count");

    function show(newIdx) {
      idx = (newIdx + list.length) % list.length;
      card.classList.add("is-swapping");
      setTimeout(() => {
        const r = list[idx];
        numEl.textContent = `RAZÓN ${r.numero || String(idx + 1).padStart(2, "0")}`;
        titleEl.textContent = r.titulo;
        textEl.textContent = r.texto;
        countEl.textContent = `${idx + 1} / ${list.length}`;
        card.classList.remove("is-swapping");
      }, 190);
    }

    show(0);
    card.addEventListener("click", () => show(idx + 1));
    document.getElementById("deck-next")?.addEventListener("click", () => show(idx + 1));
    document.getElementById("deck-prev")?.addEventListener("click", () => show(idx - 1));
  }

  // ---- Emergency Envelopes ("Ábrelo cuando...") ----
  function initEnvelopes() {
    if (cfg.modulos && cfg.modulos.sobresEmergencia === false) return;
    const grid = document.getElementById("envelopes-grid");
    const modal = document.getElementById("env-modal");
    const photo = document.getElementById("env-modal-photo");
    const tag = document.getElementById("env-modal-label");
    const title = document.getElementById("env-modal-title");
    const msg = document.getElementById("env-modal-msg");
    const quote = document.getElementById("env-modal-quote");

    (cfg.sobresEmergencia || []).forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mini-env reveal";
      btn.innerHTML = `
        <span class="mini-env-icon">${s.icono || "💌"}</span>
        <span class="mini-env-label">${esc(s.etiqueta)}</span>
        <h3 class="mini-env-title">${esc(s.titulo)}</h3>
        <span class="mini-env-cta">Romper sello y leer →</span>
      `;
      btn.addEventListener("click", () => {
        tag.textContent = `${s.etiqueta} ${s.titulo}`;
        title.textContent = s.titulo;
        msg.textContent = s.mensaje;
        quote.textContent = s.cita || "";
        if (s.foto) {
          photo.classList.remove("hidden");
          safeImg(photo, s.foto, s.titulo);
        } else {
          photo.classList.add("hidden");
        }
        modal.classList.add("is-open");
        modal.setAttribute("aria-hidden", "false");
      });
      grid.appendChild(btn);
    });

    const close = () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
    };
    document.getElementById("env-modal-close")?.addEventListener("click", close);
    modal?.addEventListener("click", (e) => { if (e.target === modal) close(); });
  }

  // ---- Redeemable Coupons (saved in localStorage) ----
  function initCoupons() {
    if (cfg.modulos && cfg.modulos.cupones === false) return;
    const grid = document.getElementById("coupons-grid");
    const storageKey = `sv_coupons_${(cfg.pareja.de + "_" + cfg.pareja.para).toLowerCase().replace(/[^a-z0-9]/g, "")}`;
    let redeemed = {};
    try { redeemed = JSON.parse(localStorage.getItem(storageKey) || "{}"); } catch (e) {}

    (cfg.cupones || []).forEach((c) => {
      const card = document.createElement("article");
      card.className = "coupon-card reveal";
      const isDone = Boolean(redeemed[c.id]);
      if (isDone) card.classList.add("is-redeemed");

      card.innerHTML = `
        <div class="coupon-stamp">CANJEADO ✓</div>
        <div>
          <div class="coupon-code">${esc(c.codigo)}</div>
          <h3 class="coupon-title">${esc(c.titulo)}</h3>
          <p class="coupon-desc">${esc(c.descripcion)}</p>
        </div>
        <div class="coupon-foot">
          <span class="coupon-exp">${isDone ? `Canjeado el ${redeemed[c.id]}` : esc(c.vence)}</span>
          <button type="button" class="btn-outline coupon-btn">${isDone ? "Pedir por WhatsApp" : "Canjear cupón"}</button>
        </div>
      `;

      const btn = card.querySelector(".coupon-btn");
      const exp = card.querySelector(".coupon-exp");

      btn.addEventListener("click", () => {
        if (!redeemed[c.id]) {
          const today = new Date().toLocaleDateString("es-BO");
          redeemed[c.id] = today;
          try { localStorage.setItem(storageKey, JSON.stringify(redeemed)); } catch (e) {}
          card.classList.add("is-redeemed");
          exp.textContent = `Canjeado el ${today}`;
          btn.textContent = "Pedir por WhatsApp";
          if (window.RomanticFX) {
            const r = btn.getBoundingClientRect();
            window.RomanticFX.launchBurst(r.left + r.width / 2, r.top + r.height / 2, 34);
          }
          return;
        }
        if (cfg.contacto && cfg.contacto.whatsapp) {
          const txt = `¡Hola ${cfg.pareja.de}! Quiero canjear mi cupón: *${c.titulo}* (${c.codigo}) 💌`;
          window.open(`https://wa.me/${cfg.contacto.whatsapp}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
        }
      });

      grid.appendChild(card);
    });
  }

  // ---- Final Question (Runaway NO Button + Confetti + Reply Box) ----
  function initFinale() {
    if (cfg.modulos && cfg.modulos.preguntaFinal === false) return;
    const p = cfg.preguntaFinal || {};
    document.getElementById("finale-eyebrow").textContent = p.sobretitulo || "PREGUNTA FINAL";
    document.getElementById("finale-question").textContent = p.pregunta || "¿Quieres ser mi San Valentín?";
    document.getElementById("finale-sub").textContent = p.subtexto || "";
    const yesBtn = document.getElementById("btn-yes");
    const noBtn = document.getElementById("btn-no");
    const card = document.getElementById("finale-card");
    yesBtn.textContent = p.textoSi || "¡Sí, acepto!";
    document.getElementById("success-title").textContent = p.tituloExito || "¡Sabía que dirías que sí!";
    document.getElementById("success-msg").textContent = p.mensajeExito || "";

    const replyWrap = document.getElementById("reply-box");
    if (cfg.modulos.buzonWhatsApp === false) replyWrap?.classList.add("hidden");

    const noTexts = p.textosNo || ["No", "¿Segura?", "Piénsalo bien"];
    let noCount = 0;

    function dodgeNo(e) {
      if (e && e.cancelable) e.preventDefault();
      noCount++;
      noBtn.classList.add("is-runaway");
      noBtn.textContent = noTexts[Math.min(noCount, noTexts.length - 1)];
      const bw = noBtn.offsetWidth || 130;
      const bh = noBtn.offsetHeight || 46;
      const pad = 18;
      const maxX = Math.max(pad, window.innerWidth - bw - pad);
      const maxY = Math.max(pad, window.innerHeight - bh - 92);
      noBtn.style.left = `${pad + Math.random() * (maxX - pad)}px`;
      noBtn.style.top = `${pad + Math.random() * (maxY - pad)}px`;
      // Grow Yes button playfully
      const scale = Math.min(1.38, 1 + noCount * 0.06);
      yesBtn.style.transform = `scale(${scale})`;
    }

    noBtn.addEventListener("mouseenter", dodgeNo);
    noBtn.addEventListener("click", dodgeNo);
    noBtn.addEventListener("touchstart", dodgeNo, { passive: false });

    yesBtn.addEventListener("click", () => {
      noBtn.classList.add("hidden");
      card.classList.add("is-accepted");
      if (window.RomanticFX) window.RomanticFX.launchCelebration();
      card.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    document.getElementById("send-reply-btn")?.addEventListener("click", async () => {
      const txtEl = document.getElementById("reply-textarea");
      const statusEl = document.getElementById("reply-status");
      const msg = (txtEl?.value || "").trim() || "¡Sí acepto ser tu San Valentín! Te amo 💖";

      if (cfg.contacto && cfg.contacto.webhookUrl) {
        try {
          await fetch(cfg.contacto.webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              de: cfg.pareja.para,
              para: cfg.pareja.de,
              mensaje: msg,
              fecha: new Date().toISOString()
            })
          });
          if (statusEl) statusEl.textContent = "✓ Guardado en el buzón secreto.";
        } catch (err) {
          // sigue abriendo WhatsApp
        }
      }

      const phone = (cfg.contacto && cfg.contacto.whatsapp) || "";
      if (phone) {
        const waText = `💌 Respuesta de *${cfg.pareja.para}*:\n"${msg}"`;
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(waText)}`, "_blank", "noopener");
        if (statusEl) statusEl.textContent = "Abriendo WhatsApp con tu mensajito... ♥";
      } else if (statusEl) {
        statusEl.textContent = "¡Mensaje guardado con cariño!";
      }
    });
  }

  // ---- Intersection Observer for smooth reveals ----
  function initReveals() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("is-visible"));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach((e) => obs.observe(e));
  }

  // ---- Boot ----
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    applyModules();
    populateIdentity();
    if (window.RomanticFX) window.RomanticFX.init();
    if (window.MusicPlayer) window.MusicPlayer.init(cfg);
    initIntro();
    initCounter();
    initLetter();
    initStoryAndGallery();
    initReasons();
    initEnvelopes();
    if (window.LoveGames) window.LoveGames.init(cfg);
    initCoupons();
    initFinale();
    if (window.QRCardStudio) window.QRCardStudio.init(cfg);
    initReveals();
  });
})();
