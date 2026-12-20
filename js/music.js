/* Reproductor Vinilo Flotante — YouTube IFrame API + Respaldo musical ambiental */
(function (global) {
  let tracks = [];
  let currentIdx = 0;
  let ytPlayer = null;
  let ytReady = false;
  let ytFailed = false;
  let isPlaying = false;
  let usingAmbient = false;
  let audioCtx = null;
  let ambientTimer = null;
  let pendingPlay = false;

  const isFileProtocol = window.location.protocol === "file:";

  function updateUI() {
    const root = document.getElementById("music-widget");
    if (!root || !tracks.length) return;
    const track = tracks[currentIdx];
    const titleEl = document.getElementById("music-title");
    const artistEl = document.getElementById("music-artist");
    const discArt = document.getElementById("music-disc-art");
    const playBtn = document.getElementById("music-play-btn");
    const extLink = document.getElementById("music-yt-link");

    if (titleEl) titleEl.textContent = usingAmbient ? track.titulo + " (Melodía suave)" : track.titulo;
    if (artistEl) artistEl.textContent = track.artista;
    if (discArt && track.portada) discArt.style.backgroundImage = `url('${track.portada}')`;
    if (extLink) extLink.href = `https://www.youtube.com/watch?v=${track.youtubeId}`;
    if (playBtn) {
      playBtn.setAttribute("aria-label", isPlaying ? "Pausar música" : "Reproducir música");
      playBtn.innerHTML = isPlaying
        ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>`
        : `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86a1 1 0 0 0-1.5.86z"/></svg>`;
    }
    root.classList.toggle("is-playing", isPlaying);
  }

  // Gentle romantic music-box chords fallback (used if file:// or YouTube blocks embed)
  function startAmbient() {
    stopAmbient();
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
    } catch (e) {
      return;
    }
    const chords = [
      [261.63, 329.63, 392.00, 493.88], // Cmaj7
      [220.00, 261.63, 329.63, 392.00], // Am7
      [174.61, 220.00, 261.63, 329.63], // Fmaj7
      [196.00, 246.94, 293.66, 392.00]  // G6
    ];
    let step = 0;
    function playNote(freq, delay, dur, vol) {
      if (!audioCtx || !isPlaying || !usingAmbient) return;
      const now = audioCtx.currentTime + delay;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }
    function tick() {
      const c = chords[step % chords.length];
      playNote(c[0] * 0.5, 0, 2.5, 0.032);
      c.forEach((f, idx) => playNote(f * 2, idx * 0.28, 1.8, 0.022));
      step++;
    }
    usingAmbient = true;
    isPlaying = true;
    tick();
    ambientTimer = setInterval(tick, 2400);
    updateUI();
  }

  function stopAmbient() {
    if (ambientTimer) {
      clearInterval(ambientTimer);
      ambientTimer = null;
    }
    usingAmbient = false;
  }

  function loadYouTubeAPI() {
    if (isFileProtocol || !tracks.length) {
      ytFailed = true;
      return;
    }
    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prevReady === "function") prevReady();
      createPlayer();
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    tag.onerror = () => {
      ytFailed = true;
      if (pendingPlay) {
        pendingPlay = false;
        startAmbient();
      }
    };
    document.head.appendChild(tag);
  }

  function createPlayer() {
    const holder = document.getElementById("yt-hidden-player");
    if (!holder || !tracks.length) return;
    ytPlayer = new window.YT.Player("yt-hidden-player", {
      height: "180",
      width: "320",
      videoId: tracks[currentIdx].youtubeId,
      playerVars: {
        autoplay: 0,
        controls: 1,
        modestbranding: 1,
        rel: 0,
        playsinline: 1
      },
      events: {
        onReady: () => {
          ytReady = true;
          try { ytPlayer.setVolume(75); } catch (e) {}
          if (pendingPlay) {
            pendingPlay = false;
            play();
          }
        },
        onStateChange: (ev) => {
          if (ev.data === window.YT.PlayerState.PLAYING) {
            stopAmbient();
            isPlaying = true;
            updateUI();
          } else if (ev.data === window.YT.PlayerState.PAUSED) {
            if (!usingAmbient) {
              isPlaying = false;
              updateUI();
            }
          } else if (ev.data === window.YT.PlayerState.ENDED) {
            next(true);
          }
        },
        onError: () => {
          ytFailed = true;
          if (isPlaying || pendingPlay) {
            pendingPlay = false;
            startAmbient();
          }
        }
      }
    });
  }

  function play() {
    if (!tracks.length) return;
    if (ytReady && !ytFailed && ytPlayer && typeof ytPlayer.playVideo === "function") {
      try {
        stopAmbient();
        ytPlayer.playVideo();
        isPlaying = true;
        updateUI();
        return;
      } catch (e) {
        ytFailed = true;
      }
    }
    if (!ytFailed && !ytReady && !isFileProtocol) {
      pendingPlay = true;
      startAmbient();
      return;
    }
    startAmbient();
  }

  function pause() {
    pendingPlay = false;
    stopAmbient();
    if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === "function") {
      try { ytPlayer.pauseVideo(); } catch (e) {}
    }
    isPlaying = false;
    updateUI();
  }

  function toggle() {
    if (isPlaying) pause();
    else play();
  }

  function next(forcePlay) {
    if (!tracks.length) return;
    currentIdx = (currentIdx + 1) % tracks.length;
    const shouldPlay = forcePlay || isPlaying;
    ytFailed = isFileProtocol;
    if (ytReady && !isFileProtocol && ytPlayer && typeof ytPlayer.loadVideoById === "function") {
      try {
        if (shouldPlay) {
          stopAmbient();
          ytPlayer.loadVideoById(tracks[currentIdx].youtubeId);
          isPlaying = true;
        } else {
          ytPlayer.cueVideoById(tracks[currentIdx].youtubeId);
        }
      } catch (e) {
        if (shouldPlay) startAmbient();
      }
    } else if (shouldPlay) {
      startAmbient();
    }
    updateUI();
  }

  function init(config) {
    const widget = document.getElementById("music-widget");
    if (!config || !config.modulos || !config.modulos.musica || !config.musica || !config.musica.length) {
      if (widget) widget.classList.add("hidden");
      return;
    }
    tracks = config.musica;
    updateUI();
    loadYouTubeAPI();

    document.getElementById("music-play-btn")?.addEventListener("click", toggle);
    document.getElementById("music-next-btn")?.addEventListener("click", () => next(isPlaying));
  }

  global.MusicPlayer = { init, play, pause, toggle, next };
})(window);
