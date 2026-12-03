// ============================================================================
// WRAPPED (2024 - 2026) - MOTOR DE STORIES
// ============================================================================

(function () {
  const D = window.WRAPPED_DATA;
  const audio = new window.WrappedAudioController(D.music);

  const storyContainer = document.getElementById("story-container");
  const ambientBg = document.getElementById("ambient-bg");
  const slidesViewport = document.getElementById("slides-viewport");
  const progressBarsEl = document.getElementById("progress-bars");
  const storyHud = document.getElementById("story-hud");
  const trackLabel = document.getElementById("track-label");
  const eqBars = document.getElementById("eq-bars");

  const btnPause = document.getElementById("btn-pause");
  const iconPause = document.getElementById("icon-pause");
  const btnMute = document.getElementById("btn-mute");
  const iconMute = document.getElementById("icon-mute");
  const btnOverview = document.getElementById("btn-overview");

  const desktopPrev = document.getElementById("desktop-prev");
  const desktopNext = document.getElementById("desktop-next");
  const tapLeft = document.getElementById("tap-left");
  const tapRight = document.getElementById("tap-right");

  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");

  trackLabel.textContent = D.music.trackTitle;

  let currentIndex = 0;
  let isPaused = false;
  let hasStarted = false;
  let slideElapsed = 0;
  let tickTimer = null;
  const SLIDE_DURATION_MS = 8500;
  const TICK_MS = 50;

  function renderPhoto(photoObj, tiltClass) {
    const ratioStyle = photoObj.ratio ? `style="aspect-ratio:${photoObj.ratio};"` : "";
    const posStyle = photoObj.position ? `style="object-position:${photoObj.position};"` : "";
    return `
      <div class="photo-card ${tiltClass || ""}" ${ratioStyle}>
        <img
          src="${photoObj.src}"
          alt="${photoObj.caption}"
          ${posStyle}
          onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';"
        />
        <div class="photo-placeholder" style="display:none;">
          <i class="${photoObj.icon}"></i>
          <span class="ph-label">${photoObj.label}</span>
          <span class="ph-path">${photoObj.src}</span>
        </div>
        <span class="photo-tag">${photoObj.caption}</span>
      </div>
    `;
  }

  const SLIDES = [
    // 1. PORTADA
    {
      id: "intro",
      theme: "intro",
      anim: "zoom-pop",
      autoAdvance: false,
      render: () => `
        <div class="slide-content" data-anim="zoom-pop">
          <span class="kicker"><i class="fa-solid fa-heart"></i> ${D.couple.period}</span>
          <h1 class="hero-title">${D.couple.partnerB} &amp; ${D.couple.partnerA}</h1>
          <p class="lead-copy">${D.couple.durationLabel}, contados cita por cita para ti.</p>
          ${renderPhoto(D.photos.cover, "tilt-left")}
          <button id="btn-start-wrapped" class="primary-btn">
            <i class="fa-solid fa-play"></i> Ver nuestro resumen
          </button>
        </div>
      `,
      onMount: () => {
        const startBtn = document.getElementById("btn-start-wrapped");
        if (startBtn) {
          startBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            hasStarted = true;
            audio.start();
            storyHud.classList.remove("intro-hidden");
            goToSlide(1);
          });
        }
      }
    },

    // 2. HORAS JUNTOS
    {
      id: "hours",
      theme: "hours",
      anim: "slide-right",
      autoAdvance: true,
      render: () => `
        <div class="slide-content" data-anim="slide-right">
          <span class="kicker"><i class="fa-solid fa-clock"></i> Tiempo juntos</span>
          <div class="big-stat"><span data-count-to="${D.totals.hoursTogether}">0</span>h</div>
          <p class="lead-copy">
            Son <strong>${D.totals.daysEquivalent} días completos</strong> contigo. Casi 4 meses sin separarnos.
          </p>
          <div class="bars-stack">
            ${D.yearlyHours
              .map(
                (y) => `
              <div class="bar-item">
                <div class="bar-top">
                  <span>${y.year}</span>
                  <span>${y.hours} • ${y.sub}</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill" style="width:${y.pct}%;"></div>
                </div>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `
    },

    // 3. CITAS REALES
    {
      id: "dates",
      theme: "dates",
      anim: "zoom-pop",
      autoAdvance: true,
      render: () => `
        <div class="slide-content" data-anim="zoom-pop">
          <span class="kicker"><i class="fa-solid fa-calendar-check"></i> Más de lo que anoté</span>
          <h2 class="slide-title">No fueron ${D.totals.numberedDates} citas.<br/>Fueron ${D.totals.realDates}.</h2>
          <p class="lead-copy">
            Muchas de nuestras salidas las anoté simplemente como "Casa", "Cine" o mandados.
          </p>
          <div class="duo-grid">
            <div class="stat-tile">
              <span class="num" data-count-to="${D.totals.realDates}">0</span>
              <span class="txt">Salidas reales juntos</span>
            </div>
            <div class="stat-tile">
              <span class="num" data-count-to="${D.totals.events}">0</span>
              <span class="txt">Eventos en calendario</span>
            </div>
          </div>
          <div class="pill-row">
            <span class="tag-pill">2024: 1 salida</span>
            <span class="tag-pill">2025: 56 salidas</span>
            <span class="tag-pill">2026: 44 salidas</span>
          </div>
        </div>
      `
    },

    // 4. 2024
    {
      id: "y2024",
      theme: "y2024",
      anim: "tilt-in",
      autoAdvance: true,
      render: () => `
        <div class="slide-content" data-anim="tilt-in">
          <span class="kicker"><i class="fa-solid fa-sun"></i> 2024 • El inicio</span>
          <h2 class="slide-title">28 de noviembre.<br/>Ahí empezó todo.</h2>
          ${renderPhoto(D.photos.origin2024, "tilt-right")}
          <ul class="clean-bullets">
            ${D.yearHighlights.y2024
              .map((txt) => `<li><i class="fa-solid fa-check"></i><span>${txt}</span></li>`)
              .join("")}
          </ul>
        </div>
      `
    },

    // 5. 2025
    {
      id: "y2025",
      theme: "y2025",
      anim: "slide-up",
      autoAdvance: true,
      render: () => `
        <div class="slide-content" data-anim="slide-up">
          <span class="kicker"><i class="fa-solid fa-house"></i> 2025 • 82 eventos</span>
          <h2 class="slide-title">De la uni a armar nuestro cuarto.</h2>
          ${renderPhoto(D.photos.year2025, "tilt-left")}
          <ul class="clean-bullets">
            ${D.yearHighlights.y2025
              .map((txt) => `<li><i class="fa-solid fa-check"></i><span>${txt}</span></li>`)
              .join("")}
          </ul>
        </div>
      `
    },

    // 6. 2026
    {
      id: "y2026",
      theme: "y2026",
      anim: "slide-right",
      autoAdvance: true,
      render: () => `
        <div class="slide-content" data-anim="slide-right">
          <span class="kicker"><i class="fa-solid fa-gamepad"></i> 2026 • 66 eventos</span>
          <h2 class="slide-title">Nuestro hogar.</h2>
          ${renderPhoto(D.photos.year2026, "tilt-right")}
          <ul class="clean-bullets">
            ${D.yearHighlights.y2026
              .map((txt) => `<li><i class="fa-solid fa-check"></i><span>${txt}</span></li>`)
              .join("")}
          </ul>
        </div>
      `
    },

    // 7. SERIES & CINE
    {
      id: "series",
      theme: "series",
      anim: "slide-up",
      autoAdvance: true,
      render: () => `
        <div class="slide-content" data-anim="slide-up">
          <span class="kicker"><i class="fa-solid fa-tv"></i> Lo que más vimos</span>
          <h2 class="slide-title">Nuestros maratones</h2>
          <div class="rank-rows">
            ${D.topSeries
              .map(
                (s) => `
              <div class="rank-row">
                <span class="rank-idx">${s.rank}</span>
                <span class="rank-name">${s.title}</span>
                <span class="rank-count">${s.sessions}</span>
              </div>
            `
              )
              .join("")}
          </div>
          <button id="btn-open-movies" class="primary-btn">
            <i class="fa-solid fa-film"></i> Las ${D.totals.moviesInTheater} películas en cine
          </button>
        </div>
      `,
      onMount: () => {
        const btn = document.getElementById("btn-open-movies");
        if (btn) {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            openMoviesModal();
          });
        }
      }
    },

    // 8. COMIDAS
    {
      id: "foods",
      theme: "foods",
      anim: "zoom-pop",
      autoAdvance: true,
      render: () => `
        <div class="slide-content" data-anim="zoom-pop">
          <span class="kicker"><i class="fa-solid fa-utensils"></i> Antojos</span>
          <h2 class="slide-title">Lo que nunca faltó</h2>
          <div class="rank-rows">
            ${D.topFoods
              .map(
                (f) => `
              <div class="rank-row">
                <span class="rank-idx"><i class="${f.icon}"></i></span>
                <span class="rank-name">${f.name}</span>
                <span class="rank-count">${f.count}</span>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      `
    },

    // 9. RUTINAS Y JUEGOS
    {
      id: "routines",
      theme: "routines",
      anim: "slide-right",
      autoAdvance: true,
      render: () => `
        <div class="slide-content" data-anim="slide-right">
          <span class="kicker"><i class="fa-solid fa-star"></i> Día a día</span>
          <h2 class="slide-title">Nuestra rutina favorita</h2>
          <div class="bento-grid">
            ${D.topRoutines
              .map(
                (r) => `
              <div class="bento-tile">
                <div class="bento-head">
                  <span class="bento-stat">${r.stat}</span>
                  <i class="${r.icon}"></i>
                </div>
                <span class="bento-label">${r.label}</span>
              </div>
            `
              )
              .join("")}
          </div>
          <div class="pill-row">
            ${D.topGames.map((g) => `<span class="tag-pill">${g}</span>`).join("")}
          </div>
        </div>
      `
    },

    // 10. DETALLES Y MICRO-CITAS
    {
      id: "details",
      theme: "details",
      anim: "tilt-in",
      autoAdvance: true,
      render: () => `
        <div class="slide-content" data-anim="tilt-in">
          <span class="kicker"><i class="fa-solid fa-heart"></i> Cositas tuyas y nuestras</span>
          <h2 class="slide-title">Cualquier vuelta se volvía cita contigo</h2>
          <div class="bento-grid">
            ${D.detailsList
              .map(
                (d) => `
              <div class="bento-tile stacked">
                <i class="${d.icon}" style="font-size:1.35rem; color:var(--accent);"></i>
                <span class="bento-stat">${d.val}</span>
                <span class="bento-label">${d.label}</span>
              </div>
            `
              )
              .join("")}
          </div>
          <div class="pill-row">
            ${D.microDates.map((m) => `<span class="tag-pill">${m.title}: ${m.sub}</span>`).join("")}
          </div>
        </div>
      `
    },

    // 11. PREMIOS
    {
      id: "awards",
      theme: "awards",
      anim: "slide-up",
      autoAdvance: false,
      render: () => `
        <div class="slide-content" data-anim="slide-up">
          <span class="kicker"><i class="fa-solid fa-trophy"></i> Premios</span>
          <h2 class="slide-title">Nuestros momentos clave</h2>
          <div class="award-filters" id="award-filters">
            <button class="filter-chip active" data-year="all">Todos</button>
            <button class="filter-chip" data-year="2024">2024</button>
            <button class="filter-chip" data-year="2025">2025</button>
            <button class="filter-chip" data-year="2026">2026</button>
          </div>
          <div class="interactive-scroll" id="awards-list">
            ${renderAwards("all")}
          </div>
        </div>
      `,
      onMount: () => {
        const filters = document.getElementById("award-filters");
        const list = document.getElementById("awards-list");
        if (!filters || !list) return;

        filters.addEventListener("click", (e) => {
          const btn = e.target.closest(".filter-chip");
          if (!btn) return;
          e.stopPropagation();
          filters.querySelectorAll(".filter-chip").forEach((c) => c.classList.remove("active"));
          btn.classList.add("active");
          list.innerHTML = renderAwards(btn.dataset.year);
        });
      }
    },

    // 12. TARJETA FINAL
    {
      id: "final",
      theme: "final",
      anim: "zoom-pop",
      autoAdvance: false,
      render: () => `
        <div class="slide-content" data-anim="zoom-pop">
          <span class="kicker"><i class="fa-solid fa-award"></i> Para ti, ${D.couple.partnerB}</span>
          <div class="poster-card">
            <div class="poster-head">
              <div>
                <div style="font-family:var(--font-display); font-weight:800; font-size:1.55rem;">${D.couple.partnerB} &amp; ${D.couple.partnerA}</div>
                <div style="font-size:0.88rem; opacity:0.75;">${D.couple.period}</div>
              </div>
              <i class="fa-solid fa-heart" style="font-size:1.7rem; color:#1ed760;"></i>
            </div>

            <div class="duo-grid">
              <div class="stat-tile">
                <span class="num">2,822h</span>
                <span class="txt">117.6 días juntos</span>
              </div>
              <div class="stat-tile">
                <span class="num">101</span>
                <span class="txt">Citas reales</span>
              </div>
            </div>

            <div class="poster-lines">
              <div><strong>Top serie:</strong> Modern Family (24)</div>
              <div><strong>Top comida:</strong> Pizza (20) y Hamburguesas (17)</div>
              <div><strong>Cine:</strong> 31 películas en sala</div>
              <div><strong>Racha récord:</strong> 8 días seguidos juntos</div>
            </div>
          </div>

          <button id="btn-download-card" class="primary-btn">
            <i class="fa-solid fa-download"></i> Guardar tarjeta
          </button>
          <button id="btn-restart" class="secondary-btn">
            <i class="fa-solid fa-rotate-left"></i> Ver de nuevo
          </button>
        </div>
      `,
      onMount: () => {
        const dlBtn = document.getElementById("btn-download-card");
        const restartBtn = document.getElementById("btn-restart");
        if (dlBtn) {
          dlBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            downloadSummaryCard();
          });
        }
        if (restartBtn) {
          restartBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            goToSlide(0);
          });
        }
      }
    }
  ];

  function renderAwards(year) {
    const list = year === "all" ? D.awards : D.awards.filter((a) => a.year === year);
    return list
      .map(
        (a) => `
      <div class="award-row">
        <div class="award-ico"><i class="${a.icon}"></i></div>
        <div class="award-text">
          <div class="award-name">${a.title}</div>
          <div class="award-sub">${a.sub}</div>
        </div>
        <span class="award-yr">${a.year}</span>
      </div>
    `
      )
      .join("");
  }

  function buildProgressBars() {
    progressBarsEl.innerHTML = SLIDES.map(
      (_, i) => `<div class="progress-segment" data-idx="${i}"><div class="progress-fill"></div></div>`
    ).join("");
  }

  function updateProgressBars() {
    const segments = progressBarsEl.querySelectorAll(".progress-segment");
    segments.forEach((seg, idx) => {
      const fill = seg.querySelector(".progress-fill");
      seg.classList.remove("done");
      if (idx < currentIndex) {
        seg.classList.add("done");
        fill.style.width = "100%";
      } else if (idx === currentIndex) {
        const pct = SLIDES[currentIndex].autoAdvance
          ? Math.min(100, (slideElapsed / SLIDE_DURATION_MS) * 100)
          : 100;
        fill.style.width = `${pct}%`;
      } else {
        fill.style.width = "0%";
      }
    });
  }

  function animateCounters() {
    const counters = slidesViewport.querySelectorAll("[data-count-to]");
    counters.forEach((el) => {
      const target = parseInt(el.dataset.countTo, 10);
      if (isNaN(target)) return;
      const duration = 850;
      const start = performance.now();

      function frame(now) {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased).toLocaleString("es-MX");
        if (progress < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  function goToSlide(index) {
    if (index < 0) index = 0;
    if (index >= SLIDES.length) index = SLIDES.length - 1;

    currentIndex = index;
    slideElapsed = 0;

    const slide = SLIDES[currentIndex];
    storyContainer.dataset.theme = slide.theme;
    ambientBg.style.background = getComputedStyle(storyContainer).getPropertyValue("--bg-color");

    if (currentIndex === 0 && !hasStarted) {
      storyHud.classList.add("intro-hidden");
    } else {
      storyHud.classList.remove("intro-hidden");
    }

    slidesViewport.innerHTML = slide.render();
    slidesViewport.scrollTop = 0;
    animateCounters();
    if (slide.onMount) slide.onMount();

    desktopPrev.disabled = currentIndex === 0;
    desktopNext.disabled = currentIndex === SLIDES.length - 1;

    updateProgressBars();
  }

  function nextSlide() {
    if (currentIndex < SLIDES.length - 1) {
      if (!hasStarted) {
        hasStarted = true;
        audio.start();
      }
      goToSlide(currentIndex + 1);
    }
  }

  function prevSlide() {
    if (currentIndex > 0) goToSlide(currentIndex - 1);
  }

  function startTicker() {
    if (tickTimer) clearInterval(tickTimer);
    tickTimer = setInterval(() => {
      if (isPaused || !modalBackdrop.classList.contains("hidden")) return;
      const slide = SLIDES[currentIndex];
      if (!slide.autoAdvance) return;

      slideElapsed += TICK_MS;
      updateProgressBars();

      if (slideElapsed >= SLIDE_DURATION_MS) {
        nextSlide();
      }
    }, TICK_MS);
  }

  function setPaused(paused) {
    isPaused = paused;
    iconPause.className = isPaused ? "fa-solid fa-play" : "fa-solid fa-pause";
    eqBars.classList.toggle("paused", isPaused);
  }

  function openMoviesModal() {
    modalTitle.textContent = `${D.totals.moviesInTheater} Películas en Cine`;
    modalBody.innerHTML = `
      <div>
        <h3 style="font-size:1rem; margin-bottom:8px; color:#fb7185;">2025 (16)</h3>
        <div class="pill-row">
          ${D.movies2025.map((m) => `<span class="tag-pill">${m}</span>`).join("")}
        </div>
      </div>
      <div>
        <h3 style="font-size:1rem; margin-bottom:8px; color:#38bdf8;">2026 (15)</h3>
        <div class="pill-row">
          ${D.movies2026.map((m) => `<span class="tag-pill">${m}</span>`).join("")}
        </div>
      </div>
      <div>
        <h3 style="font-size:1rem; margin-bottom:8px; color:#facc15;">En casa</h3>
        <div class="pill-row">
          ${D.homeMovies.map((m) => `<span class="tag-pill">${m}</span>`).join("")}
        </div>
      </div>
    `;
    modalBackdrop.classList.remove("hidden");
  }

  function openOverviewModal() {
    modalTitle.textContent = "Todo nuestro Wrapped";
    modalBody.innerHTML = `
      <div class="bento-grid">
        <div class="stat-tile">
          <span class="num">${D.totals.hoursTogether.toLocaleString("es-MX")}h</span>
          <span class="txt">${D.totals.daysEquivalent} días juntos</span>
        </div>
        <div class="stat-tile">
          <span class="num">${D.totals.realDates}</span>
          <span class="txt">Citas reales</span>
        </div>
      </div>
      <div>
        <h3 style="font-size:1rem; margin-bottom:8px;">Ir a una pantalla</h3>
        <div class="pill-row">
          ${SLIDES.map((s, idx) => `<button class="filter-chip modal-jump" data-jump="${idx}">${idx + 1}. ${s.id}</button>`).join("")}
        </div>
      </div>
    `;

    modalBody.querySelectorAll(".modal-jump").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.jump, 10);
        modalBackdrop.classList.add("hidden");
        if (!hasStarted && idx > 0) {
          hasStarted = true;
          audio.start();
        }
        goToSlide(idx);
      });
    });

    modalBackdrop.classList.remove("hidden");
  }

  function downloadSummaryCard() {
    const canvas = document.getElementById("share-canvas");
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;

    ctx.fillStyle = "#0b0f0c";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#1ed760";
    ctx.beginPath();
    ctx.arc(920, 220, 260, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0b0f0c";
    ctx.beginPath();
    ctx.arc(920, 220, 140, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1ed760";
    ctx.font = "bold 38px sans-serif";
    ctx.fillText("2024 – 2026", 84, 150);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 104px sans-serif";
    ctx.fillText(`${D.couple.partnerB} & ${D.couple.partnerA}`, 84, 275);

    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = "500 38px sans-serif";
    ctx.fillText(D.couple.period, 84, 340);

    const blocks = [
      { label: "TIEMPO JUNTOS", val: "2,822 hrs (117.6 días)" },
      { label: "CITAS REALES", val: "101 salidas • 149 eventos" },
      { label: "TOP SERIES", val: "Modern Family • La Ley y el Orden • One Piece" },
      { label: "TOP ANTOJOS", val: "Pizza (20) • Hamburguesas (17) • Carl's Jr. (15)" },
      { label: "CINE", val: "31 películas en sala" },
      { label: "RACHA RÉCORD", val: "8 días seguidos juntos" }
    ];

    let y = 470;
    blocks.forEach((b) => {
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.beginPath();
      ctx.roundRect(84, y, W - 168, 175, 28);
      ctx.fill();

      ctx.fillStyle = "#1ed760";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText(b.label, 128, y + 62);

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 40px sans-serif";
      ctx.fillText(b.val, 128, y + 125);
      y += 210;
    });

    const link = document.createElement("a");
    link.download = "mil-y-alexis-wrapped.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  btnPause.addEventListener("click", (e) => {
    e.stopPropagation();
    setPaused(!isPaused);
  });

  btnMute.addEventListener("click", (e) => {
    e.stopPropagation();
    const muted = audio.toggleMute();
    iconMute.className = muted ? "fa-solid fa-volume-xmark" : "fa-solid fa-volume-high";
  });

  btnOverview.addEventListener("click", (e) => {
    e.stopPropagation();
    openOverviewModal();
  });

  modalClose.addEventListener("click", () => modalBackdrop.classList.add("hidden"));
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) modalBackdrop.classList.add("hidden");
  });

  desktopPrev.addEventListener("click", prevSlide);
  desktopNext.addEventListener("click", nextSlide);
  tapLeft.addEventListener("click", prevSlide);
  tapRight.addEventListener("click", nextSlide);

  window.addEventListener("keydown", (e) => {
    if (!modalBackdrop.classList.contains("hidden")) {
      if (e.key === "Escape") modalBackdrop.classList.add("hidden");
      return;
    }
    if (e.key === "ArrowRight") nextSlide();
    if (e.key === "ArrowLeft") prevSlide();
    if (e.key === " ") {
      e.preventDefault();
      setPaused(!isPaused);
    }
  });

  let touchStartX = 0;
  let touchStartY = 0;
  storyContainer.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].clientX;
    touchStartY = e.changedTouches[0].clientY;
  }, { passive: true });

  storyContainer.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  }, { passive: true });

  buildProgressBars();
  goToSlide(0);
  startTicker();
})();
