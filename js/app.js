/* Orquestador Principal — San Valentín Pro Max (Edición Mejorada) */
(function () {
  const cfg = window.VALENTINE_CONFIG;
  if (!cfg) return;

  const coupleSlug = `${cfg.pareja.de}_${cfg.pareja.para}`.toLowerCase().replace(/[^a-z0-9]/g, "");
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  function readStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeStore(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {}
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
        document.querySelector(`.chapter-dot[data-section="${id}"]`)?.classList.add("hidden");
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

    const sealInitials = cfg.pareja.inicialesSello || `${cfg.pareja.de[0]} & ${cfg.pareja.para[0]}`;
    setTxt("intro-to", `Para: ${cfg.pareja.nombreCompletoPara || cfg.pareja.para}`);
    setTxt("intro-seal-text", sealInitials);
    setTxt("letter-mini-seal", "♥");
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

  // ---- Subtle 3D Tilt on Hero Photo Arch ----
  function initHeroTilt() {
    if (reducedMotion) return;
    const wrap = document.getElementById("hero-arch-wrap");
    const arch = document.getElementById("hero-arch");
    if (!wrap || !arch) return;
    wrap.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = wrap.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      arch.style.transform = `rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateY(-2px)`;
    });
    wrap.addEventListener("pointerleave", () => {
      arch.style.transform = "rotateY(0deg) rotateX(0deg) translateY(0)";
    });
  }

  // ---- Romantic Infinite Marquee Ribbon ----
  function initMarquee() {
    const track = document.getElementById("love-marquee-track");
    if (!track) return;
    const items = (Array.isArray(cfg.frasesMarquesina) && cfg.frasesMarquesina.length)
      ? cfg.frasesMarquesina
      : [
          "Tu risa favorita",
          "Cada amanecer contigo",
          "Nuestros cafés eternos",
          "Tu mano en la mía",
          "Por mil capítulos más",
          "Mi lugar seguro eres tú",
          "Eligiéndonos cada día"
        ];
    const rowHtml = items
      .map((txt) => `<span class="marquee-item">${esc(txt)}<span class="marquee-sep">♥</span></span>`)
      .join("");
    // Duplicate seamlessly so the infinite scroll never jumps
    track.innerHTML = rowHtml + rowHtml;
  }

  // ---- Reading Progress Bar, Chapter Dots & Timeline Spine ----
  function initScrollChrome() {
    const bar = document.getElementById("scroll-progress-bar");
    const spine = document.getElementById("timeline-spine-fill");
    const tl = document.getElementById("timeline-list");
    const dots = Array.from(document.querySelectorAll(".chapter-dot"));

    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      if (bar) {
        bar.style.width = `${Math.min(100, (scrollTop / maxScroll) * 100).toFixed(2)}%`;
      }
      if (spine && tl) {
        const r = tl.getBoundingClientRect();
        const trigger = window.innerHeight * 0.65;
        const progress = Math.max(0, Math.min(1, (trigger - r.top) / Math.max(1, r.height)));
        spine.style.height = `${(progress * 100).toFixed(2)}%`;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if ("IntersectionObserver" in window && dots.length) {
      const sectionIds = dots.map((d) => d.getAttribute("data-section"));
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            dots.forEach((d) => d.classList.toggle("active", d.getAttribute("data-section") === id));
          }
        });
      }, { rootMargin: "-35% 0px -45% 0px" });
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) obs.observe(el);
      });
    }
  }

  // ---- Intro Envelope Opening ----
  function initIntro() {
    const overlay = document.getElementById("intro-overlay");
    const envBtn = document.getElementById("envelope-btn");
    if (!overlay || !cfg.modulos || cfg.modulos.sobreIntro === false) {
      overlay?.classList.add("hidden");
      document.body.classList.remove("locked-intro");
      document.body.classList.add("intro-ready");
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
        window.RomanticFX.launchBurst(r.left + r.width / 2, r.top + r.height / 2, 68);
        setTimeout(() => window.RomanticFX.launchSparkle(r.left + r.width / 2, r.top + r.height * 0.3, 12), 260);
      }
      if (window.MusicPlayer && cfg.modulos.musica !== false) {
        window.MusicPlayer.play();
      }
      setTimeout(() => {
        overlay.classList.add("is-hidden");
        document.body.classList.remove("locked-intro");
        document.body.classList.add("intro-ready");
      }, 1150);
    });
  }

  // ---- Live Love Counter + Anniversary Progress ----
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
    const annivFill = document.getElementById("anniv-progress-fill");
    const annivPct = document.getElementById("anniv-progress-pct");

    let lastSec = -1;

    function pulseEl(el) {
      if (!el || reducedMotion) return;
      el.classList.remove("is-ticking");
      void el.offsetWidth;
      el.classList.add("is-ticking");
    }

    function update() {
      const now = new Date();
      const diffMs = Math.max(0, now - start);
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
      if (sEl) {
        sEl.textContent = String(secs).padStart(2, "0");
        if (lastSec !== -1 && lastSec !== secs) pulseEl(sEl);
        lastSec = secs;
      }

      if (statDays) statDays.textContent = totalDays.toLocaleString("es-BO");
      if (statBeats) statBeats.textContent = (totalSecs * 1.2).toLocaleString("es-BO", { maximumFractionDigits: 0 });

      // Next anniversary countdown & percentage of year completed
      let nextAnniv = new Date(now.getFullYear(), start.getMonth(), start.getDate());
      if (nextAnniv < now) nextAnniv.setFullYear(now.getFullYear() + 1);
      const prevAnniv = new Date(nextAnniv.getFullYear() - 1, start.getMonth(), start.getDate());
      const pctYear = Math.max(0, Math.min(100, ((now - prevAnniv) / Math.max(1, nextAnniv - prevAnniv)) * 100));
      if (annivFill) annivFill.style.width = `${pctYear.toFixed(1)}%`;
      if (annivPct) annivPct.textContent = `${Math.round(pctYear)}%`;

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

    const sheet = document.getElementById("letter-sheet");
    const bodyEl = document.getElementById("letter-body");
    const skipBtn = document.getElementById("letter-skip-btn");
    const replayBtn = document.getElementById("letter-replay-btn");
    const paragraphs = data.parrafos || [];

    let timer = null;
    let started = false;

    function finishVisual() {
      sheet?.classList.add("is-finished");
      skipBtn?.classList.add("hidden");
    }

    function renderFull() {
      if (timer) { clearInterval(timer); timer = null; }
      bodyEl.innerHTML = paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");
      finishVisual();
    }

    function startTyping() {
      if (timer) clearInterval(timer);
      sheet?.classList.remove("is-finished");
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
          finishVisual();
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
        if (reducedMotion) renderFull();
        else startTyping();
      }
    }, { threshold: 0.25 });
    obs.observe(document.getElementById("sec-carta"));
  }

  // ---- Timeline, Gallery & Lightbox ----
  const lightboxItems = [];
  let lbIndex = 0;

  function openLightbox(idx, animate = false) {
    if (!lightboxItems.length) return;
    lbIndex = (idx + lightboxItems.length) % lightboxItems.length;
    const item = lightboxItems[lbIndex];
    const modal = document.getElementById("lightbox-modal");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-caption");
    const counter = document.getElementById("lb-counter");

    const swap = () => {
      safeImg(img, item.foto, item.titulo);
      cap.textContent = item.titulo;
      if (counter) counter.textContent = `${lbIndex + 1} / ${lightboxItems.length}`;
      img.classList.remove("is-switching");
    };

    if (animate && modal.classList.contains("is-open")) {
      img.classList.add("is-switching");
      setTimeout(swap, 150);
    } else {
      swap();
    }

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
            <div class="polaroid-photo-wrap">
              <img alt="${esc(h.titulo)}" loading="lazy"/>
            </div>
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
      card.innerHTML = `<div class="polaroid-photo-wrap"><img alt="${esc(g.pie)}" loading="lazy"/></div><figcaption class="polaroid-caption">${esc(g.pie)}</figcaption>`;
      safeImg(card.querySelector("img"), g.foto, g.pie);
      card.addEventListener("click", () => openLightbox(idx));
      gal.appendChild(card);
    });

    document.getElementById("lb-close")?.addEventListener("click", closeLightbox);
    document.getElementById("lb-prev")?.addEventListener("click", () => openLightbox(lbIndex - 1, true));
    document.getElementById("lb-next")?.addEventListener("click", () => openLightbox(lbIndex + 1, true));
    const lbModal = document.getElementById("lightbox-modal");
    lbModal?.addEventListener("click", (e) => {
      if (e.target.id === "lightbox-modal") closeLightbox();
    });

    // Swipe navigation on mobile lightbox
    let touchStartX = 0;
    lbModal?.addEventListener("touchstart", (e) => {
      if (e.touches[0]) touchStartX = e.touches[0].clientX;
    }, { passive: true });
    lbModal?.addEventListener("touchend", (e) => {
      if (!e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 48) {
        if (dx < 0) openLightbox(lbIndex + 1, true);
        else openLightbox(lbIndex - 1, true);
      }
    }, { passive: true });
  }

  // ---- Interactive Reasons Deck (Swipe, Dots, Shuffle & Favorites) ----
  function initReasons() {
    if (cfg.modulos && cfg.modulos.razones === false) return;
    const list = cfg.razones || [];
    if (!list.length) return;
    let idx = 0;

    const favKey = `sv_fav_reasons_${coupleSlug}`;
    let favs = readStore(favKey, {});

    const card = document.getElementById("reason-card");
    const numEl = document.getElementById("reason-num");
    const titleEl = document.getElementById("reason-title");
    const textEl = document.getElementById("reason-text");
    const countEl = document.getElementById("deck-count");
    const dotsWrap = document.getElementById("deck-dots");
    const favBtn = document.getElementById("reason-fav-btn");
    const favSummary = document.getElementById("deck-fav-summary");

    function updateFavSummary() {
      const totalFav = Object.values(favs).filter(Boolean).length;
      if (favSummary) {
        favSummary.textContent = totalFav > 0
          ? `♥ ${totalFav} ${totalFav === 1 ? "razón guardada como favorita" : "razones guardadas como favoritas"}`
          : "";
      }
    }

    function renderDots() {
      if (!dotsWrap) return;
      dotsWrap.innerHTML = "";
      list.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "deck-dot";
        if (i === idx) dot.classList.add("active");
        if (favs[i]) dot.classList.add("has-fav");
        dot.setAttribute("aria-label", `Ver razón ${i + 1}`);
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          show(i, i >= idx ? "next" : "prev");
        });
        dotsWrap.appendChild(dot);
      });
    }

    function show(newIdx, dir = "next") {
      idx = (newIdx + list.length) % list.length;
      const cls = dir === "prev" ? "is-swapping-prev" : "is-swapping";
      card.classList.add(cls);
      setTimeout(() => {
        const r = list[idx];
        numEl.textContent = `RAZÓN ${r.numero || String(idx + 1).padStart(2, "0")}`;
        titleEl.textContent = r.titulo;
        textEl.textContent = r.texto;
        countEl.textContent = `${idx + 1} / ${list.length}`;
        favBtn?.classList.toggle("is-fav", Boolean(favs[idx]));
        renderDots();
        updateFavSummary();
        card.classList.remove("is-swapping", "is-swapping-prev");
      }, 170);
    }

    favBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      favs[idx] = !favs[idx];
      writeStore(favKey, favs);
      favBtn.classList.toggle("is-fav", Boolean(favs[idx]));
      renderDots();
      updateFavSummary();
      if (favs[idx] && window.RomanticFX) {
        const r = favBtn.getBoundingClientRect();
        window.RomanticFX.launchBurst(r.left + r.width / 2, r.top + r.height / 2, 16);
      }
    });

    // Click card (excluding favorite button)
    card.addEventListener("click", (e) => {
      if (e.target.closest("#reason-fav-btn")) return;
      show(idx + 1, "next");
    });

    // Keyboard accessibility
    card.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        show(idx + 1, "next");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        show(idx - 1, "prev");
      }
    });

    // Touch / drag swipe support
    let sx = 0;
    card.addEventListener("touchstart", (e) => {
      if (e.touches[0]) sx = e.touches[0].clientX;
    }, { passive: true });
    card.addEventListener("touchend", (e) => {
      if (!e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 46) {
        if (dx < 0) show(idx + 1, "next");
        else show(idx - 1, "prev");
      }
    }, { passive: true });

    document.getElementById("deck-next")?.addEventListener("click", () => show(idx + 1, "next"));
    document.getElementById("deck-prev")?.addEventListener("click", () => show(idx - 1, "prev"));
    document.getElementById("deck-shuffle")?.addEventListener("click", () => {
      if (list.length < 2) return;
      let next = idx;
      while (next === idx) next = Math.floor(Math.random() * list.length);
      show(next, "next");
    });

    show(0, "next");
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

    const openKey = `sv_opened_env_${coupleSlug}`;
    const openedMap = readStore(openKey, {});

    (cfg.sobresEmergencia || []).forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "mini-env reveal";
      const isOpened = Boolean(openedMap[s.id]);
      if (isOpened) btn.classList.add("is-opened");
      btn.innerHTML = `
        <span class="mini-env-icon">${s.icono || "💌"}</span>
        <span class="mini-env-label">${esc(s.etiqueta)}</span>
        <h3 class="mini-env-title">${esc(s.titulo)}</h3>
        <span class="mini-env-cta">${isOpened ? "Volver a leer →" : "Romper sello y leer →"}</span>
        <span class="mini-env-opened-badge">${isOpened ? "Leído ✓" : ""}</span>
      `;
      btn.addEventListener("click", () => {
        const firstTime = !openedMap[s.id];
        if (firstTime) {
          openedMap[s.id] = true;
          writeStore(openKey, openedMap);
          btn.classList.add("is-opened");
          btn.querySelector(".mini-env-cta").textContent = "Volver a leer →";
          btn.querySelector(".mini-env-opened-badge").textContent = "Leído ✓";
          if (window.RomanticFX) {
            const r = btn.getBoundingClientRect();
            window.RomanticFX.launchBurst(r.left + r.width / 2, r.top + r.height / 2, 26);
          }
        }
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
    const countTxt = document.getElementById("coupons-count-text");
    const miniFill = document.getElementById("coupons-mini-fill");
    const storageKey = `sv_coupons_${coupleSlug}`;
    const redeemed = readStore(storageKey, {});
    const list = cfg.cupones || [];

    function updateSummary() {
      const done = list.filter((c) => redeemed[c.id]).length;
      if (countTxt) countTxt.textContent = `${done} / ${list.length} canjeados`;
      if (miniFill) miniFill.style.width = `${list.length ? (done / list.length) * 100 : 0}%`;
    }

    list.forEach((c) => {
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
          writeStore(storageKey, redeemed);
          card.classList.add("is-redeemed");
          exp.textContent = `Canjeado el ${today}`;
          btn.textContent = "Pedir por WhatsApp";
          updateSummary();
          if (window.RomanticFX) {
            const r = btn.getBoundingClientRect();
            window.RomanticFX.launchBurst(r.left + r.width / 2, r.top + r.height / 2, 36);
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

    updateSummary();
  }

  // ---- Final Question (Runaway NO Button + Quick Chips + Confetti + Reply Box) ----
  function initFinale() {
    if (cfg.modulos && cfg.modulos.preguntaFinal === false) return;
    const p = cfg.preguntaFinal || {};
    document.getElementById("finale-eyebrow").textContent = p.sobretitulo || "PREGUNTA FINAL";
    document.getElementById("finale-question").textContent = p.pregunta || "¿Quieres ser mi San Valentín?";
    document.getElementById("finale-sub").textContent = p.subtexto || "";
    const yesBtn = document.getElementById("btn-yes");
    const noBtn = document.getElementById("btn-no");
    const card = document.getElementById("finale-card");
    const replyText = document.getElementById("reply-textarea");
    yesBtn.textContent = p.textoSi || "¡Sí, acepto!";
    document.getElementById("success-title").textContent = p.tituloExito || "¡Sabía que dirías que sí!";
    document.getElementById("success-msg").textContent = p.mensajeExito || "";

    const replyWrap = document.getElementById("reply-box");
    if (cfg.modulos.buzonWhatsApp === false) replyWrap?.classList.add("hidden");

    // Quick reply chips
    document.querySelectorAll(".reply-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        if (!replyText) return;
        replyText.value = chip.getAttribute("data-msg") || chip.textContent;
        replyText.focus();
        if (window.RomanticFX) {
          const r = chip.getBoundingClientRect();
          window.RomanticFX.launchSparkle(r.left + r.width / 2, r.top + r.height / 2, 6);
        }
      });
    });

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
      const scale = Math.min(1.42, 1 + noCount * 0.06);
      yesBtn.style.transform = `scale(${scale})`;
      if (window.RomanticFX) {
        const yr = yesBtn.getBoundingClientRect();
        window.RomanticFX.launchSparkle(yr.left + yr.width / 2, yr.top + yr.height / 2, 5);
      }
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
      const statusEl = document.getElementById("reply-status");
      const msg = (replyText?.value || "").trim() || "¡Sí acepto ser tu San Valentín! Te amo 💖";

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

  // ---- Floating "Send Love" Heart Burst FAB ----
  function initLoveFab() {
    const fab = document.getElementById("love-fab");
    const badge = document.getElementById("love-fab-count");
    if (!fab) return;
    const key = `sv_love_taps_${coupleSlug}`;
    let count = Number(localStorage.getItem(key) || 0) || 0;
    if (badge) badge.textContent = count > 99 ? "99+" : String(count);

    fab.addEventListener("click", () => {
      count++;
      try { localStorage.setItem(key, String(count)); } catch (e) {}
      if (badge) badge.textContent = count > 99 ? "99+" : String(count);
      fab.classList.remove("is-pop");
      void fab.offsetWidth;
      fab.classList.add("is-pop");
      setTimeout(() => fab.classList.remove("is-pop"), 220);

      if (window.RomanticFX) {
        const r = fab.getBoundingClientRect();
        window.RomanticFX.launchBurst(r.left + r.width / 2, r.top + r.height / 2, count % 10 === 0 ? 44 : 20);
      }
    });
  }

  // ---- Global Keyboard Shortcuts (Escape closes all modals) ----
  function initGlobalKeys() {
    window.addEventListener("keydown", (e) => {
      const lbOpen = document.getElementById("lightbox-modal")?.classList.contains("is-open");
      if (lbOpen) {
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") openLightbox(lbIndex - 1, true);
        if (e.key === "ArrowRight") openLightbox(lbIndex + 1, true);
        return;
      }
      if (e.key === "Escape") {
        ["env-modal", "qr-modal"].forEach((id) => {
          const m = document.getElementById(id);
          if (m && m.classList.contains("is-open")) {
            m.classList.remove("is-open");
            m.setAttribute("aria-hidden", "true");
          }
        });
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
    initHeroTilt();
    initMarquee();
    initCounter();
    initLetter();
    initStoryAndGallery();
    initReasons();
    initEnvelopes();
    if (window.LoveGames) window.LoveGames.init(cfg);
    initCoupons();
    initFinale();
    if (window.QRCardStudio) window.QRCardStudio.init(cfg);
    initLoveFab();
    initScrollChrome();
    initGlobalKeys();
    initReveals();
  });
})();
