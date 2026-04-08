/**
 * script.js — Meera Industries Product Page
 * ─────────────────────────────────────────────────────
 */

(function () {
  "use strict";

  /* ═══════════════════════════════════════════════════
     1. STICKY HEADER
     Shows when user scrolls past the first viewport height,
     hides when scrolling back up.
  ═══════════════════════════════════════════════════ */
  function initStickyHeader() {
    const stickyHeader = document.getElementById("stickyHeader");
    if (!stickyHeader) return;

    let firstFoldHeight = window.innerHeight;
    let lastScrollY = window.scrollY;
    let ticking = false;

    function updateFirstFold() {
      firstFoldHeight = window.innerHeight;
    }

    function handleScroll() {
      const currentScrollY = window.scrollY;
      const scrollingDown = currentScrollY > lastScrollY;

      if (currentScrollY > firstFoldHeight) {
        if (scrollingDown) {
          // Reveal sticky header when scrolling down past first fold
          stickyHeader.classList.add("sticky-header--visible");
          stickyHeader.classList.remove("sticky-header--hidden");
          stickyHeader.setAttribute("aria-hidden", "false");
        } else {
          // Hide sticky header when scrolling back up
          stickyHeader.classList.remove("sticky-header--visible");
          stickyHeader.classList.add("sticky-header--hidden");
          stickyHeader.setAttribute("aria-hidden", "true");
        }
      } else {
        // Above first fold: ensure header stays hidden
        stickyHeader.classList.remove("sticky-header--visible");
        stickyHeader.classList.remove("sticky-header--hidden");
        stickyHeader.setAttribute("aria-hidden", "true");
      }

      lastScrollY = currentScrollY <= 0 ? 0 : currentScrollY;
      ticking = false;
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          requestAnimationFrame(handleScroll);
          ticking = true;
        }
      },
      { passive: true },
    );

    window.addEventListener("resize", updateFirstFold, { passive: true });
  }

  /* ═══════════════════════════════════════════════════
     2. FAQ ACCORDION
  ═══════════════════════════════════════════════════ */
  function initFaqAccordion() {
    const faqItems = document.querySelectorAll(".faqItem");

    faqItems.forEach(function (item) {
      const btn = item.querySelector(".faqQ");
      const answer = item.querySelector(".faqA");
      if (!btn || !answer) return;

      btn.addEventListener("click", function () {
        const isOpen = item.classList.contains("is-open");

        // Close all other items first (accordion behaviour)
        faqItems.forEach(function (other) {
          if (other !== item) {
            other.classList.remove("is-open");
            const otherBtn = other.querySelector(".faqQ");
            const otherAns = other.querySelector(".faqA");
            if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
            if (otherAns) otherAns.hidden = true;
          }
        });

        // Toggle current item
        if (isOpen) {
          item.classList.remove("is-open");
          btn.setAttribute("aria-expanded", "false");
          answer.hidden = true;
        } else {
          item.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
          answer.hidden = false;
        }
      });
    });
  }

  /* ═══════════════════════════════════════════════════
     3. SECTION 1 — PRODUCT IMAGE CAROUSEL
     With mouse-tracking zoom panel beside the carousel.
  ═══════════════════════════════════════════════════ */
  function initProductCarousel() {
    const carousel = document.getElementById("productCarousel");
    const viewport = document.getElementById("carouselViewport");
    const zoomLens = document.getElementById("zoomLens");
    const thumbsContainer = document.getElementById("thumbsContainer");
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    if (!carousel || !viewport) return;

    const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
    const total = slides.length;
    let current = 0;
    let autoTimer;
    const AUTO_INTERVAL = 4500;
    const ZOOM_FACTOR = 2.8;

    /* ── Build thumbnail strip ── */
    slides.forEach(function (slide, i) {
      const srcImg = slide.querySelector("img");
      const thumb = document.createElement("button");
      thumb.className = "carousel-thumb" + (i === 0 ? " active" : "");
      thumb.setAttribute("aria-label", "View image " + (i + 1));
      thumb.innerHTML =
        '<img src="' +
        srcImg.src +
        '" alt="' +
        srcImg.alt +
        '" draggable="false" />';
      thumb.addEventListener("click", function () {
        resetAuto();
        goTo(i);
      });
      thumbsContainer.appendChild(thumb);
    });

    const thumbEls = Array.from(
      thumbsContainer.querySelectorAll(".carousel-thumb"),
    );

    /* ── Slide navigation ── */
    function goTo(index, dir) {
      if (index === current) return;

      const fromIndex = current;
      current = ((index % total) + total) % total;

      const prevSlide = slides[fromIndex];
      const nextSlide = slides[current];

      // Determine animation direction
      const forward = dir !== undefined ? dir > 0 : index > fromIndex;

      prevSlide.classList.add(forward ? "exit-left" : "exit-right");
      nextSlide.classList.add(forward ? "enter-right" : "enter-left");
      nextSlide.classList.add("active");

      // Clean up animation classes after transition
      function cleanup() {
        prevSlide.classList.remove("active", "exit-left", "exit-right");
        nextSlide.classList.remove("enter-right", "enter-left");
      }

      // Use both animationend and a timeout fallback
      prevSlide.addEventListener("animationend", cleanup, { once: true });
      setTimeout(cleanup, 500);

      // Sync thumbnails
      thumbEls.forEach(function (t, i) {
        t.classList.toggle("active", i === current);
      });

      // Update zoom panel image source if zoom is visible
      if (zoomPanelImg) {
        const activeImg = slides[current].querySelector("img");
        if (activeImg) zoomPanelImg.src = activeImg.src;
      }
    }

    function advance() {
      goTo(current + 1, 1);
    }
    function retreat() {
      goTo(current - 1, -1);
    }

    /* ── Navigation button events ── */
    if (prevBtn)
      prevBtn.addEventListener("click", function () {
        resetAuto();
        retreat();
      });
    if (nextBtn)
      nextBtn.addEventListener("click", function () {
        resetAuto();
        advance();
      });

    /* ── Keyboard navigation ── */
    carousel.setAttribute("tabindex", "0");
    carousel.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") {
        resetAuto();
        retreat();
      }
      if (e.key === "ArrowRight") {
        resetAuto();
        advance();
      }
    });

    /* ── Auto-advance ── */
    function startAuto() {
      autoTimer = setInterval(advance, AUTO_INTERVAL);
    }
    function stopAuto() {
      clearInterval(autoTimer);
    }
    function resetAuto() {
      stopAuto();
      startAuto();
    }

    carousel.addEventListener("mouseenter", stopAuto);
    carousel.addEventListener("mouseleave", startAuto);
    startAuto();

    /* ── Touch / swipe ── */
    let touchStartX = 0;
    viewport.addEventListener(
      "touchstart",
      function (e) {
        touchStartX = e.touches[0].clientX;
      },
      { passive: true },
    );
    viewport.addEventListener("touchend", function (e) {
      const delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 40) {
        resetAuto();
        delta < 0 ? advance() : retreat();
      }
    });

    /* ── Zoom panel ── */
    const panel = document.createElement("div");
    panel.className = "zoom-result-panel";
    panel.setAttribute("aria-hidden", "true");

    const zoomPanelImg = document.createElement("img");
    panel.appendChild(zoomPanelImg);
    document.body.appendChild(panel);

    let zoomActive = false;

    viewport.addEventListener("mouseenter", function () {
      const img = slides[current].querySelector("img");
      if (!img) return;
      zoomPanelImg.src = img.src;
      zoomActive = true;
      if (zoomLens) zoomLens.classList.add("visible");
      panel.classList.add("visible");
    });

    viewport.addEventListener("mouseleave", function () {
      zoomActive = false;
      if (zoomLens) zoomLens.classList.remove("visible");
      panel.classList.remove("visible");
    });

    viewport.addEventListener("mousemove", function (e) {
      if (!zoomActive) return;

      const img = slides[current].querySelector("img");
      if (!img || !zoomLens) return;

      const imgRect = img.getBoundingClientRect();
      const viewRect = viewport.getBoundingClientRect();

      // Mouse position clamped to image bounds
      let relX = Math.max(0, Math.min(e.clientX - imgRect.left, imgRect.width));
      let relY = Math.max(0, Math.min(e.clientY - imgRect.top, imgRect.height));

      // Lens size = 1/ZOOM_FACTOR of the image
      const lensW = imgRect.width / ZOOM_FACTOR;
      const lensH = imgRect.height / ZOOM_FACTOR;

      // Center lens on cursor, clamped to image
      let lensX = Math.max(
        0,
        Math.min(relX - lensW / 2, imgRect.width - lensW),
      );
      let lensY = Math.max(
        0,
        Math.min(relY - lensH / 2, imgRect.height - lensH),
      );

      // Position lens relative to the viewport element
      zoomLens.style.left = lensX + imgRect.left - viewRect.left + "px";
      zoomLens.style.top = lensY + imgRect.top - viewRect.top + "px";
      zoomLens.style.width = lensW + "px";
      zoomLens.style.height = lensH + "px";

      // Position panel to the right of the carousel
      const PANEL_SIZE = Math.min(420, window.innerWidth - viewRect.right - 24);
      if (PANEL_SIZE < 80) {
        panel.classList.remove("visible");
        return;
      }

      panel.classList.add("visible");
      panel.style.width = PANEL_SIZE + "px";
      panel.style.height = PANEL_SIZE + "px";
      panel.style.left = viewRect.right + 16 + "px";
      panel.style.top = Math.max(8, viewRect.top) + "px";

      // Pan the zoomed image inside the panel
      const ratioX = lensX / (imgRect.width - lensW);
      const ratioY = lensY / (imgRect.height - lensH);

      const bigW = PANEL_SIZE * ZOOM_FACTOR;
      const bigH = PANEL_SIZE * ZOOM_FACTOR;
      const offsetX = -ratioX * (bigW - PANEL_SIZE);
      const offsetY = -ratioY * (bigH - PANEL_SIZE);

      zoomPanelImg.style.width = bigW + "px";
      zoomPanelImg.style.height = bigH + "px";
      zoomPanelImg.style.transform =
        "translate(" + offsetX + "px, " + offsetY + "px)";
    });
  }

  /* ═══════════════════════════════════════════════════
     4. SECTION 5 — APPLICATION CARDS CAROUSEL
  ═══════════════════════════════════════════════════ */
  function initApplicationCarousel() {
    const container = document.querySelector(".section5img");
    const leftIcon = document.querySelector(".section5btn .fa-arrow-left");
    const rightIcon = document.querySelector(".section5btn .fa-arrow-right");
    if (!container || !leftIcon || !rightIcon) return;

    const CARD_W = 420 + 16; // card width + gap

    /* Wrap Font Awesome <i> icons in proper accessible <button> elements */
    [leftIcon, rightIcon].forEach(function (icon) {
      const isLeft = icon.classList.contains("fa-arrow-left");
      const btn = document.createElement("button");
      btn.className = "sec5-arrow-btn";
      btn.setAttribute("aria-label", isLeft ? "Scroll left" : "Scroll right");
      icon.parentNode.insertBefore(btn, icon);
      btn.appendChild(icon);
      btn.addEventListener("click", function () {
        container.scrollBy({
          left: (isLeft ? -1 : 1) * CARD_W,
          behavior: "smooth",
        });
      });
    });

    /* Update arrow button opacity based on scroll position */
    function updateArrows() {
      const atStart = container.scrollLeft <= 4;
      const atEnd =
        container.scrollLeft + container.clientWidth >=
        container.scrollWidth - 4;
      const btns = container
        .closest(".section5Maindiv")
        .querySelectorAll(".sec5-arrow-btn");
      if (btns[0]) btns[0].style.opacity = atStart ? "0.35" : "1";
      if (btns[1]) btns[1].style.opacity = atEnd ? "0.35" : "1";
    }

    container.addEventListener("scroll", updateArrows, { passive: true });
    updateArrows();

    /* Hover zoom preview card */
    const preview = document.createElement("div");
    preview.className = "sec5-zoom-preview";
    preview.innerHTML =
      '<div class="sec5-zoom-img-wrap">' +
      '<img id="sec5ZoomImg" src="" alt="" draggable="false" />' +
      "</div>" +
      '<div class="sec5-zoom-info">' +
      '<span class="sec5-zoom-badge">View Details</span>' +
      '<h6 id="sec5ZoomTitle"></h6>' +
      '<p id="sec5ZoomDesc"></p>' +
      "</div>";
    document.body.appendChild(preview);

    let previewHideTimer;

    /* Use .app-card (class) instead of #section5img (duplicate id) */
    const cards = Array.from(container.querySelectorAll(".app-card"));

    cards.forEach(function (card) {
      const imgEl = card.querySelector("img");
      const titleEl = card.querySelector("h4");
      const descEl = card.querySelector("p");

      card.style.cursor = "pointer";

      card.addEventListener("mouseenter", function () {
        clearTimeout(previewHideTimer);

        const zImg = document.getElementById("sec5ZoomImg");
        const zTitle = document.getElementById("sec5ZoomTitle");
        const zDesc = document.getElementById("sec5ZoomDesc");

        if (zImg) zImg.src = imgEl ? imgEl.src : "";
        if (zTitle) zTitle.textContent = titleEl ? titleEl.textContent : "";
        if (zDesc) zDesc.textContent = descEl ? descEl.textContent : "";

        // Position preview above the card
        const rect = card.getBoundingClientRect();
        const previewH = 340;
        const previewW = 300;

        let left = rect.left + rect.width / 2 - previewW / 2;
        let top = rect.top - previewH - 14 + window.scrollY;

        // Clamp horizontally inside viewport
        left = Math.max(8, Math.min(left, window.innerWidth - previewW - 8));

        // Flip below card if not enough room above
        if (rect.top < previewH + 20) {
          top = rect.bottom + 14 + window.scrollY;
        }

        preview.style.left = left + "px";
        preview.style.top = top + "px";
        preview.classList.add("visible");
      });

      card.addEventListener("mouseleave", function () {
        previewHideTimer = setTimeout(function () {
          preview.classList.remove("visible");
        }, 120);
      });
    });

    // Keep preview alive when hovering directly on it
    preview.addEventListener("mouseenter", function () {
      clearTimeout(previewHideTimer);
    });
    preview.addEventListener("mouseleave", function () {
      preview.classList.remove("visible");
    });
  }

  /* ═══════════════════════════════════════════════════
     5. SECTION 6 — MANUFACTURING PROCESS TABS
  ═══════════════════════════════════════════════════ */
  function initProcessTabs() {
    const tabsRow = document.getElementById("tabs");
    const stepTitle = document.getElementById("stepTitle");
    const stepDesc = document.getElementById("stepDesc");
    const stepBullets = document.getElementById("stepBullets");
    const stepImage = document.getElementById("stepImage");
    if (!tabsRow) return;

    // Process step data
    const steps = [
      {
        label: "Raw Materials",
        title: "High-Grade Raw Material Selection",
        desc: "We source only PE100-grade HDPE resin with optimal molecular weight distribution, ensuring the highest performance characteristics in the finished pipe.",
        bullets: [
          "PE100 grade material",
          "Optimal molecular weight distribution",
          "Consistent melt flow index",
        ],
        img: "images/Fishnet Manufacturing Image.jpg",
      },
      {
        label: "Extrusion",
        title: "Single-Screw Extrusion Process",
        desc: "Precise temperature-controlled extruders melt and homogenise the HDPE resin, pushing the melt through a precision-engineered die to form the pipe profile.",
        bullets: [
          "Temperature-controlled barrel zones",
          "Computer-controlled screw speed",
          "Real-time melt pressure monitoring",
        ],
        img: "images/Fishnet Manufacturing Image.jpg",
      },
      {
        label: "Sizing & Cooling",
        title: "Vacuum Sizing & Controlled Cooling",
        desc: "Vacuum sizing tanks ensure precise outer diameter while internal pressure maintains perfect roundness and wall thickness uniformity as the pipe is cooled.",
        bullets: [
          "Vacuum calibration sleeve",
          "Multi-stage water cooling",
          "Continuous dimensional gauging",
        ],
        img: "images/Fishnet Manufacturing Image.jpg",
      },
      {
        label: "Testing",
        title: "Rigorous Quality Testing",
        desc: "Every batch undergoes hydrostatic pressure testing, dimensional verification, tensile strength, and impact resistance checks against IS 5984 and ISO 4427 standards.",
        bullets: [
          "Hydrostatic pressure test",
          "Wall thickness measurement",
          "Tensile & impact testing",
        ],
        img: "images/Fishnet Manufacturing Image.jpg",
      },
      {
        label: "Packaging",
        title: "Coiling, Cutting & Packaging",
        desc: "Finished pipes are cut to specified lengths or coiled for smaller diameters, then marked with all mandatory details and packaged ready for dispatch.",
        bullets: [
          "Length or coil options",
          "Mandatory marking per IS/ISO",
          "UV-stabilised outer layer",
        ],
        img: "images/Fishnet Manufacturing Image.jpg",
      },
    ];

    let activeStep = 0;

    function renderStep(index) {
      const s = steps[index];
      if (stepTitle) stepTitle.textContent = s.title;
      if (stepDesc) stepDesc.textContent = s.desc;
      if (stepImage) stepImage.src = s.img;
      if (stepBullets) {
        stepBullets.innerHTML = s.bullets
          .map(function (b) {
            return "<li>" + b + "</li>";
          })
          .join("");
      }

      // Sync active tab button
      Array.from(tabsRow.querySelectorAll(".tab-btn")).forEach(
        function (btn, i) {
          btn.classList.toggle("active", i === index);
        },
      );

      activeStep = index;
    }

    // Build tab buttons
    steps.forEach(function (step, i) {
      const btn = document.createElement("button");
      btn.className = "tab-btn" + (i === 0 ? " active" : "");
      btn.textContent = step.label;
      btn.setAttribute("type", "button");
      btn.addEventListener("click", function () {
        renderStep(i);
      });
      tabsRow.appendChild(btn);
    });

    // Render initial step
    renderStep(0);
  }

  /* ═══════════════════════════════════════════════════
     INIT — Run everything after DOM is ready
  ═══════════════════════════════════════════════════ */
  document.addEventListener("DOMContentLoaded", function () {
    initStickyHeader();
    initFaqAccordion();
    initProductCarousel();
    initApplicationCarousel();
    initProcessTabs();
  });

  /* ═══════════════════════════════════════════════════
     POPUP MODALS — For Datasheet and Quote Request forms
  ═══════════════════════════════════════════════════ */
  document.getElementById("datasheetBtn").onclick = function () {
    document.getElementById("datasheetModal").style.display = "block";
  };

  document.getElementById("quoteBtn").onclick = function () {
    document.getElementById("quoteModal").style.display = "block";
  };

  // Close modals
  document.querySelectorAll(".close").forEach((btn) => {
    btn.onclick = function () {
      document.getElementById(btn.dataset.close).style.display = "none";
    };
  });

  // Close when clicking outside
  window.onclick = function (e) {
    document.querySelectorAll(".modal").forEach((modal) => {
      if (e.target === modal) {
        modal.style.display = "none";
      }
    });
  };
  
})();
