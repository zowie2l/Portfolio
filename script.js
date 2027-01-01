const navLinks = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll("main section[id]");
const previewImages = document.querySelectorAll(".certificate-card img, .portfolio-project-card:not([data-category='web-design']) img");
const webDesignStacks = document.querySelectorAll(".card-stack");
const seePhotosButtons = document.querySelectorAll(".see-photos-btn");
const imageViewer = document.querySelector("#imageViewer");
const viewerImage = document.querySelector("#viewerImage");
const viewerCounter = document.querySelector("#viewerCounter");
const closeViewer = document.querySelector(".image-viewer-close");
const viewerPrev = document.querySelector(".image-viewer-prev");
const viewerNext = document.querySelector(".image-viewer-next");
const filterButtons = document.querySelectorAll(".project-filter button");
const projectCards = document.querySelectorAll(".portfolio-project-card");
const emptyState = document.querySelector(".empty-project-state");

function rotateStack(stack) {
  const first = stack.firstElementChild;
  stack.appendChild(first);
  updateStack(stack);
}

function updateStack(stack) {
  const cards = [...stack.children];

  cards.forEach((card, index) => {
    card.style.zIndex = cards.length - index;
    card.style.transform = `
      translate(${-15 * index}px,${15 * index}px)
      rotate(${-4 * index}deg)
      scale(${1 - index * 0.04})
    `;
    card.style.opacity = 1 - index * 0.1;
  });
}

webDesignStacks.forEach((stack) => {
  updateStack(stack);

  stack.addEventListener("click", () => {
    rotateStack(stack);
  });
});

/* ===========================
   IMAGE VIEWER (single photos + galleries)
   =========================== */

let currentGallery = [];
let currentGalleryIndex = 0;

function showGalleryImage(index) {
  if (!currentGallery.length) return;

  currentGalleryIndex = (index + currentGallery.length) % currentGallery.length;
  const item = currentGallery[currentGalleryIndex];

  viewerImage.src = item.src;
  viewerImage.alt = item.alt;

  const isGallery = currentGallery.length > 1;
  viewerPrev.style.display = isGallery ? "flex" : "none";
  viewerNext.style.display = isGallery ? "flex" : "none";

  if (isGallery) {
    viewerCounter.textContent = `${currentGalleryIndex + 1} / ${currentGallery.length}`;
    viewerCounter.style.display = "inline-flex";
  } else {
    viewerCounter.style.display = "none";
  }
}

function openImageViewer(images, startIndex = 0) {
  currentGallery = images;
  showGalleryImage(startIndex);
  imageViewer.classList.add("show");
  imageViewer.setAttribute("aria-hidden", "false");
}

function hideImageViewer() {
  imageViewer.classList.remove("show");
  imageViewer.setAttribute("aria-hidden", "true");
  viewerImage.src = "";
  currentGallery = [];
  currentGalleryIndex = 0;
}

// Single-image preview (embedded system project shots + certificates)
previewImages.forEach((image) => {
  image.addEventListener("click", () => {
    openImageViewer([{ src: image.src, alt: image.alt }], 0);
  });
});

// "See Photos" button on web design cards opens the full gallery for that project
seePhotosButtons.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    const projectImageCard = button.closest(".project-image-card");
    const stackImages = Array.from(projectImageCard.querySelectorAll(".stack-item"));
    const images = stackImages.map((img) => ({ src: img.src, alt: img.alt }));
    openImageViewer(images, 0);
  });
});

viewerPrev.addEventListener("click", (event) => {
  event.stopPropagation();
  showGalleryImage(currentGalleryIndex - 1);
});

viewerNext.addEventListener("click", (event) => {
  event.stopPropagation();
  showGalleryImage(currentGalleryIndex + 1);
});

closeViewer.addEventListener("click", hideImageViewer);

imageViewer.addEventListener("click", (event) => {
  if (event.target === imageViewer) {
    hideImageViewer();
  }
});

document.addEventListener("keydown", (event) => {
  if (!imageViewer.classList.contains("show")) return;

  if (event.key === "Escape") {
    hideImageViewer();
  } else if (event.key === "ArrowLeft") {
    showGalleryImage(currentGalleryIndex - 1);
  } else if (event.key === "ArrowRight") {
    showGalleryImage(currentGalleryIndex + 1);
  }
});

/* ===========================
   PROJECT FILTER
   =========================== */

function applyProjectFilter(filter) {
  let visibleCount = 0;

  projectCards.forEach((card) => {
    const category = card.dataset.category;
    const isVisible = category === filter;
    card.classList.toggle("hidden", !isVisible);
    if (isVisible) {
      visibleCount += 1;
    }
  });

  emptyState.classList.toggle("show", visibleCount === 0);
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.toggle("active", btn === button));
    applyProjectFilter(button.dataset.filter);
  });
});

applyProjectFilter("embedded-system");

/* ===========================
   NAV + SCROLL
   =========================== */

function updateActiveNavLink() {
  let currentSection = "";

  sections.forEach((section) => {
    const sectionTop = section.offsetTop - 120;

    if (window.scrollY >= sectionTop) {
      currentSection = section.getAttribute("id");
    }
  });

  navLinks.forEach((link) => {
    const isActive = link.getAttribute("href") === `#${currentSection}`;
    link.classList.toggle("active", isActive);
  });
}

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

function resetScrollOnLoad() {
  if (!window.location.hash) {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }
}

window.addEventListener("pageshow", () => {
  if (!window.location.hash) {
    resetScrollOnLoad();
    setTimeout(resetScrollOnLoad, 0);
    requestAnimationFrame(resetScrollOnLoad);
    setTimeout(resetScrollOnLoad, 100);
  }
});

window.addEventListener("scroll", updateActiveNavLink);
window.addEventListener("load", () => {
  if (!window.location.hash) {
    resetScrollOnLoad();
    setTimeout(resetScrollOnLoad, 0);
    requestAnimationFrame(resetScrollOnLoad);
    setTimeout(resetScrollOnLoad, 100);
  }
  updateActiveNavLink();
});

/* ===========================
   3D TILT EFFECT FOR PROJECT CARDS
   =========================== */

const tiltCards = document.querySelectorAll(".portfolio-project-card");
const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (supportsHover) {
  const maxTilt = 10; // degrees
  const maxLift = -8; // px
  const resetTransition = "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)";

  tiltCards.forEach((card) => {
    const cardImage = card.querySelector("img");

    card.addEventListener("mouseenter", () => {
      clearTimeout(card.tiltResetTimer);
      card.style.transition = "opacity 0.6s ease, border-color 0.2s ease, box-shadow 0.3s ease";
    });

    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((centerY - y) / centerY) * maxTilt;
      const rotateY = ((x - centerX) / centerX) * maxTilt;

      card.style.transform =
        `perspective(1000px) translateY(${maxLift}px) rotateX(calc(var(--lean, 0deg) * 0.4 + ${rotateX}deg)) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;

      if (cardImage) {
        cardImage.style.transform = `translateZ(24px) scale(1.05)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      card.style.transition = resetTransition;
      card.style.transform = "";
      if (cardImage) {
        cardImage.style.transform = "";
      }
      // Hand transitions back to the stylesheet once the card has settled
      clearTimeout(card.tiltResetTimer);
      card.tiltResetTimer = setTimeout(() => {
        card.style.transition = "";
      }, 550);
    });
  });
}

/* ===========================
   MOBILE MENU (hamburger)
   =========================== */

const siteHeader = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");

function setMenuOpen(open) {
  siteHeader.classList.toggle("nav-open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

navToggle.addEventListener("click", () => {
  setMenuOpen(!siteHeader.classList.contains("nav-open"));
});

// Tapping a link jumps to the section and closes the menu
navLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

// Close when tapping outside the menu or pressing Escape
document.addEventListener("click", (event) => {
  if (siteHeader.classList.contains("nav-open") && !siteHeader.contains(event.target)) {
    setMenuOpen(false);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuOpen(false);
  }
});

// Reset when the screen gets wide enough for the full menu
window.addEventListener("resize", () => {
  if (window.innerWidth > 900) {
    setMenuOpen(false);
  }
});

/* ===========================
   PROJECT DETAILS BUTTON LABEL
   "View Details" when closed, "Hide Details" when open
   =========================== */

document.querySelectorAll(".portfolio-project-card details").forEach((details) => {
  const summary = details.querySelector("summary");

  details.addEventListener("toggle", () => {
    summary.textContent = details.open ? "Hide Details" : "View Details";
  });
});

/* ===========================
   SCROLL TRANSITIONS
   Reveal-on-scroll, progress bar, header shrink, hero parallax,
   and a short "decode" effect on the section labels.
   =========================== */

(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- Progress bar + header shrink + hero parallax (one rAF-throttled handler) ---
  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.prepend(progressBar);

  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  let ticking = false;

  function onScrollFrame() {
    const scrollY = window.scrollY;
    const maxScroll = root.scrollHeight - window.innerHeight;
    progressBar.style.setProperty("--scroll-progress", maxScroll > 0 ? scrollY / maxScroll : 0);
    header.classList.toggle("is-scrolled", scrollY > 24);

    if (!reduceMotion && hero && window.innerWidth >= 700 && scrollY < hero.offsetHeight + 200) {
      hero.style.setProperty("--hero-text-shift", `${scrollY * 0.18}px`);
      hero.style.setProperty("--hero-panel-shift", `${scrollY * 0.08}px`);
      hero.style.setProperty("--hero-bg-shift", `${scrollY * 0.3}px`);
    }

    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScrollFrame);
    }
  }, { passive: true });
  window.addEventListener("resize", onScrollFrame);
  onScrollFrame();

  if (reduceMotion || !("IntersectionObserver" in window)) return;

  // --- Mark what should animate in (keeps the HTML untouched) ---
  function mark(selector, variant = "", extraDelay = 0) {
    document.querySelectorAll(selector).forEach((el) => {
      el.classList.add("reveal");
      if (variant) el.classList.add(variant);
      if (extraDelay) el.dataset.revealDelay = extraDelay;
    });
  }

  mark(".hero-text > *");
  mark(".hero-panel", "reveal-scale", 350);
  mark(".section .section-label");
  mark(".section h2");
  mark(".section-copy > p, .contact-section > div:first-child > p:not(.section-label)");
  mark(".feature-card, .skills-layout > div, .certificate-card, .project-filter");
  mark(".pill-list li", "reveal-pop", 200);
  mark(".timeline-item", "reveal-left");
  mark(".experience-item", "reveal-left");
  mark(".portfolio-project-card", "reveal-scale");
  mark(".tools-marquee:nth-child(1)", "reveal-left");
  mark(".tools-marquee:nth-child(2)", "reveal-right");
  mark(".contact-card", "reveal-right");

  root.classList.add("js-reveal");

  // --- Remember scroll direction so things enter from the right side ---
  let lastScrollY = window.scrollY;
  window.addEventListener("scroll", () => {
    const y = window.scrollY;
    if (Math.abs(y - lastScrollY) > 2) {
      root.classList.toggle("is-scrolling-up", y < lastScrollY);
      lastScrollY = y;
    }
  }, { passive: true });

  // --- Text decode effect for section labels ---
  const glyphs = "01<>/\\[]{}#*+=-_";

  function decode(el) {
    if (!el.dataset.text) el.dataset.text = el.textContent;
    const finalText = el.dataset.text;
    const runId = (Number(el.dataset.decodeRun) || 0) + 1;
    el.dataset.decodeRun = runId;
    const duration = 700;
    const start = performance.now();

    function frame(now) {
      if (Number(el.dataset.decodeRun) !== runId) return; // a newer run took over
      const progress = Math.min((now - start) / duration, 1);
      const settled = Math.floor(progress * finalText.length);
      let output = finalText.slice(0, settled);

      for (let i = settled; i < finalText.length; i += 1) {
        output += finalText[i] === " " ? " " : glyphs[Math.floor(Math.random() * glyphs.length)];
      }

      el.textContent = output;
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  // --- Observer: animate in on enter, reset on leave, so it replays every time ---
  const decodeTimers = new WeakMap();

  function show(el, delay) {
    el.style.setProperty("--reveal-delay", `${delay}ms`);
    el.classList.add("is-visible");
  }

  function hide(el) {
    el.style.setProperty("--reveal-delay", "0ms");
    el.classList.remove("is-visible");
  }

  const observer = new IntersectionObserver((entries) => {
    const batchCount = new Map();

    entries.forEach((entry) => {
      const el = entry.target;
      const isLabel = el.classList.contains("section-label");
      const heading = isLabel && el.nextElementSibling && el.nextElementSibling.matches("h2.reveal")
        ? el.nextElementSibling
        : null;

      // Fully off screen: reset so it animates again next time
      if (!entry.isIntersecting) {
        hide(el);
        if (heading) hide(heading);
        if (isLabel) clearTimeout(decodeTimers.get(el));
        return;
      }

      if (entry.intersectionRatio < 0.12 || el.classList.contains("is-visible")) return;

      const parent = el.parentElement;
      const order = batchCount.get(parent) || 0;
      batchCount.set(parent, order + 1);

      const step = el.classList.contains("reveal-pop") ? 45 : 110;
      const delay = Math.min(order, 8) * step + Number(el.dataset.revealDelay || 0);
      show(el, delay);

      if (isLabel) {
        clearTimeout(decodeTimers.get(el));
        decodeTimers.set(el, setTimeout(() => decode(el), delay));
        // The heading starts fully clipped (invisible to the observer),
        // so it follows its label in instead of being observed itself.
        if (heading) show(heading, delay + 140);
      }
    });
  }, { threshold: [0, 0.12] });

  document.querySelectorAll(".reveal:not(h2)").forEach((el) => observer.observe(el));
})();

/* ===========================
   3D PROJECT GALLERY
   Cards lean back in 3D depending on where they sit on screen,
   and a light glare follows the mouse on hover.
   =========================== */

(() => {
  const cards = document.querySelectorAll(".portfolio-project-card");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const maxLean = 14; // degrees
  let ticking = false;

  function updateLean() {
    ticking = false;
    if (document.documentElement.classList.contains("has-gallery3d")) return;
    const viewH = window.innerHeight;

    cards.forEach((card) => {
      if (card.classList.contains("hidden")) return;
      const rect = card.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > viewH + 100) return;

      // -1 at the top of the screen, 0 in the middle, 1 at the bottom
      const offset = (rect.top + rect.height / 2 - viewH / 2) / (viewH / 2);
      const lean = Math.max(-1, Math.min(1, offset)) * maxLean;
      card.style.setProperty("--lean", `${lean.toFixed(2)}deg`);
    });

    ticking = false;
  }

  if (!reduceMotion) {
    const requestLean = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateLean);
      }
    };

    window.addEventListener("scroll", requestLean, { passive: true });
    window.addEventListener("resize", requestLean);
    document.querySelectorAll(".project-filter button").forEach((button) => {
      button.addEventListener("click", () => requestAnimationFrame(updateLean));
    });
    updateLean();
  }

  // Glare that follows the cursor
  cards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--glare-x", `${((event.clientX - rect.left) / rect.width) * 100}%`);
      card.style.setProperty("--glare-y", `${((event.clientY - rect.top) / rect.height) * 100}%`);
    });
  });
})();

/* ===========================
   3D SCENES
   1) Projects: cards float in 3D space and scrolling flies you through them.
   2) Tools: tiles line the walls of a corridor you walk down as you scroll.
   The original grid and marquee stay in the HTML as the fallback
   (no JS, or "reduce motion" turned on).
   =========================== */

(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion || !CSS.supports("transform-style", "preserve-3d")) return;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // How far the page has scrolled through a tall scene: 0 at its top, 1 at its end
  function sceneProgress(scene) {
    const rect = scene.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    return total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
  }

  function hudMarkup(hint) {
    return `
      <div class="scene-hud scene-hud-bottom">
        <span class="scene-hint">${hint}</span>
        <span class="scene-now"><span class="scene-count"></span><strong class="scene-title"></strong></span>
      </div>`;
  }

  const pad = (n) => String(n).padStart(2, "0");

  // Mouse "look around" shared by both scenes
  let lookX = 0;
  let lookY = 0;
  let targetLookX = 0;
  let targetLookY = 0;
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    targetLookX = (event.clientX / window.innerWidth - 0.5) * 2;
    targetLookY = (event.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ---------- 1) FLOATING PROJECT GALLERY ---------- */

  const projectsSection = document.querySelector("#projects");
  const grid = projectsSection.querySelector(".portfolio-project-grid");
  const filterBar = projectsSection.querySelector(".project-filter");

  const projects = [...grid.querySelectorAll(".portfolio-project-card")].map((card) => ({
    category: card.dataset.category,
    title: card.querySelector("h3").textContent.trim(),
    images: [...card.querySelectorAll("img")].map((img) => ({ src: img.src, alt: img.alt })),
    details: card.querySelector("details"),
    url: card.querySelector(".live-preview iframe")?.src,
  }));

  const gallery = document.createElement("div");
  gallery.className = "g3d";
  gallery.innerHTML = `
    <div class="g3d-stage">
      <div class="g3d-world"></div>
      <div class="scene-hud scene-hud-top"></div>
      ${hudMarkup("Scroll to fly through &darr;")}
    </div>`;
  grid.before(gallery);
  gallery.querySelector(".scene-hud-top").append(filterBar);

  const gStage = gallery.querySelector(".g3d-stage");
  const gWorld = gallery.querySelector(".g3d-world");
  const gCount = gallery.querySelector(".scene-count");
  const gTitle = gallery.querySelector(".scene-title");

  // Hand-picked scatter so cards never stack straight down the middle
  const SCATTER = [
    [-0.72, -0.35, 24, -6], [0.62, 0.3, -20, 8], [-0.3, 0.55, 14, -4], [0.82, -0.5, -26, 6],
    [-0.6, 0.12, 18, -8], [0.38, -0.28, -14, 4], [-0.88, 0.45, 28, -6], [0.66, -0.1, -22, 8],
  ];
  const CARD_SPACING = 500;
  let cards = [];
  let galleryCam = 0;

  function layoutGallery() {
    const mobile = window.innerWidth < 700;
    const spreadX = mobile ? window.innerWidth * 0.17 : Math.min(window.innerWidth * 0.34, 540);
    const spreadY = Math.min(window.innerHeight * 0.24, 230);

    cards.forEach((card) => {
      const [x, y, ry, rx] = SCATTER[card.index % SCATTER.length];
      card.x = x * spreadX;
      card.y = y * spreadY;
      card.ry = ry * (mobile ? 0.6 : 1);
      card.rx = rx;
    });
  }

  // Web projects show the real site in a scaled-down frame instead of a photo
  function liveShot(tag, project) {
    const shot = document.createElement(tag);
    shot.className = "live-shot";
    const frame = document.createElement("iframe");
    frame.src = project.url;
    frame.title = `${project.title} live preview`;
    frame.tabIndex = -1;
    shot.append(frame);
    return shot;
  }

  function buildGallery(category) {
    gWorld.innerHTML = "";
    cards = projects
      .filter((project) => project.category === category)
      .map((project, index) => {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "g3d-card";
        el.style.animationDelay = `${-index * 1.7}s`;
        el.setAttribute("aria-label", `Open project: ${project.title}`);

        let media;
        if (project.url) {
          media = liveShot("span", project);
        } else {
          media = document.createElement("img");
          media.src = project.images[0].src;
          media.alt = "";
          media.draggable = false;
        }

        const caption = document.createElement("span");
        caption.className = "g3d-card-caption";
        caption.innerHTML = `<span class="g3d-card-index">${pad(index + 1)}</span><span class="g3d-card-title"></span>`;
        caption.querySelector(".g3d-card-title").textContent = project.title;

        el.append(media, caption);
        el.addEventListener("click", () => openProject(project, el));
        gWorld.append(el);

        return { el, project, index, z: -index * CARD_SPACING - 420 };
      });

    gallery.style.setProperty("--scene-count", cards.length);
    layoutGallery();
    galleryDirty = true;
  }

  let galleryDirty = true;
  let lastLookX = null;
  let lastLookY = null;

  function renderGallery() {
    const travel = Math.max(cards.length - 1, 1) * CARD_SPACING + 220;
    const target = sceneProgress(gallery) * travel;
    const lookMoved = lastLookX === null
      || Math.abs(lookX - lastLookX) > 0.002 || Math.abs(lookY - lastLookY) > 0.002;

    // Nothing changed since the last frame: skip all the DOM work
    if (!galleryDirty && !lookMoved && Math.abs(target - galleryCam) < 0.3) return;
    galleryDirty = false;
    lastLookX = lookX;
    lastLookY = lookY;

    galleryCam = lerp(galleryCam, target, 0.09);
    gStage.style.perspectiveOrigin = `${50 + lookX * 8}% ${50 + lookY * 8}%`;

    let focus = null;
    let focusDistance = Infinity;

    cards.forEach((card) => {
      const z = card.z + galleryCam;
      const opacity = Math.min(clamp((z + 3600) / 1200, 0, 1), clamp((420 - z) / 320, 0, 1));

      card.el.style.transform =
        `translate(-50%, -50%) translate3d(${card.x}px, ${card.y}px, ${z}px) rotateY(${card.ry}deg) rotateX(${card.rx}deg)`;
      card.el.style.opacity = opacity.toFixed(3);
      card.el.style.visibility = opacity < 0.01 ? "hidden" : "visible";
      card.el.style.pointerEvents = opacity > 0.55 ? "auto" : "none";
      card.el.tabIndex = opacity > 0.55 ? 0 : -1;

      const distance = Math.abs(z + 260);
      if (opacity > 0.4 && distance < focusDistance) {
        focusDistance = distance;
        focus = card;
      }
    });

    if (focus) {
      gCount.textContent = `${pad(focus.index + 1)} / ${pad(cards.length)}`;
      gTitle.textContent = focus.project.title;
    }
  }

  filterBar.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      buildGallery(button.dataset.filter);
      const top = gallery.getBoundingClientRect().top + window.scrollY;
      if (window.scrollY > top) window.scrollTo({ top, behavior: "instant" });
      galleryCam = 0;
      galleryDirty = true;
    });
  });

  const activeFilter = filterBar.querySelector("button.active") || filterBar.querySelector("button");
  buildGallery(activeFilter.dataset.filter);

  /* Project detail panel */
  const modal = document.createElement("div");
  modal.className = "g3d-modal";
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = `
    <div class="g3d-modal-panel" role="dialog" aria-modal="true" aria-labelledby="g3dModalTitle">
      <button class="g3d-modal-close" type="button" aria-label="Close project">Close &times;</button>
      <div class="g3d-modal-media">
        <button class="g3d-modal-image" type="button" aria-label="View photo full screen"><img alt=""></button>
        <div class="g3d-modal-thumbs"></div>
      </div>
      <div class="g3d-modal-body">
        <p class="g3d-modal-kicker"></p>
        <h3 id="g3dModalTitle"></h3>
        <div class="g3d-modal-details"></div>
      </div>
    </div>`;
  document.body.append(modal);

  const modalImageButton = modal.querySelector(".g3d-modal-image");
  const modalImage = modalImageButton.querySelector("img");
  const modalThumbs = modal.querySelector(".g3d-modal-thumbs");
  const modalClose = modal.querySelector(".g3d-modal-close");
  let modalProject = null;
  let modalIndex = 0;
  let returnFocus = null;

  function showModalImage(index) {
    modalIndex = index;
    const image = modalProject.images[index];
    modalImage.src = image.src;
    modalImage.alt = image.alt;
    modalThumbs.querySelectorAll("button").forEach((thumb, i) => thumb.classList.toggle("active", i === index));
  }

  function openProject(project, trigger) {
    modalProject = project;
    returnFocus = trigger;

    modal.querySelector(".g3d-modal-kicker").textContent =
      project.category === "web-design" ? "Web Design" : "Embedded System";
    modal.querySelector("h3").textContent = project.title;

    const details = modal.querySelector(".g3d-modal-details");
    details.innerHTML = "";
    const copy = project.details.cloneNode(true);
    copy.querySelector("summary")?.remove();
    details.append(...copy.childNodes);

    modalThumbs.innerHTML = "";
    if (project.images.length > 1) {
      project.images.forEach((image, i) => {
        const thumb = document.createElement("button");
        thumb.type = "button";
        thumb.setAttribute("aria-label", `Show photo ${i + 1}`);
        thumb.innerHTML = `<img src="${image.src}" alt="">`;
        thumb.addEventListener("click", () => showModalImage(i));
        modalThumbs.append(thumb);
      });
    }
    modal.querySelector(".g3d-modal-media > .live-shot")?.remove();
    modalImageButton.hidden = Boolean(project.url);
    if (project.url) {
      const link = liveShot("a", project);
      link.href = project.url;
      link.target = "_blank";
      link.rel = "noreferrer";
      link.setAttribute("aria-label", `Open ${project.title} live demo`);
      modalThumbs.before(link);
    } else {
      showModalImage(0);
    }

    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modalClose.focus({ preventScroll: true });
  }

  function closeProject() {
    if (!modal.classList.contains("show")) return;
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    returnFocus?.focus({ preventScroll: true });
  }

  modalClose.addEventListener("click", closeProject);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeProject();
  });
  modalImageButton.addEventListener("click", () => {
    openImageViewer(modalProject.images, modalIndex);
  });
  // Capture phase, so an open full-screen photo closes first on Escape
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || document.querySelector("#imageViewer.show")) return;
    closeProject();
  }, true);

  /* ---------- 2) TOOLS CORRIDOR ---------- */

  const toolsSection = document.querySelector("#tools");
  const marquee = toolsSection.querySelector(".tools-marquee-group");
  const seen = new Set();
  const toolItems = [...marquee.querySelectorAll(".tool-item")].filter((item) => {
    const name = item.querySelector("span")?.textContent.trim();
    if (!name || seen.has(name)) return false;
    seen.add(name);
    return true;
  });

  const corridor = document.createElement("div");
  corridor.className = "corridor";
  corridor.innerHTML = `
    <div class="corridor-stage">
      <div class="corridor-floor" aria-hidden="true"></div>
      <div class="corridor-world"></div>
      ${hudMarkup("Press &amp; hold to pause")}
    </div>`;
  marquee.after(corridor);
  corridor.style.setProperty("--scene-count", toolItems.length);

  const cStage = corridor.querySelector(".corridor-stage");
  const cWorld = corridor.querySelector(".corridor-world");
  const cFloor = corridor.querySelector(".corridor-floor");
  const cCount = corridor.querySelector(".scene-count");
  const cTitle = corridor.querySelector(".scene-title");
  const TILE_GAP = 330;
  let corridorCam = 0;
  const walls = [];

  toolItems.forEach((item, index) => {
    const tile = document.createElement("div");
    tile.className = "corridor-tile";
    const clone = item.cloneNode(true);

    // Gradients inside cloned SVGs need their own ids to render
    clone.querySelectorAll("[id]").forEach((node) => {
      const oldId = node.id;
      const newId = `${oldId}-corridor`;
      node.id = newId;
      clone.querySelectorAll("[fill], [stroke]").forEach((shape) => {
        ["fill", "stroke"].forEach((attr) => {
          const value = shape.getAttribute(attr);
          if (value === `url(#${oldId})`) shape.setAttribute(attr, `url(#${newId})`);
        });
      });
    });

    tile.append(...clone.childNodes);
    cWorld.append(tile);

    const side = index % 2 === 0 ? -1 : 1;
    const z = -index * TILE_GAP - 260;
    walls.push({ el: tile, side, z, name: item.querySelector("span").textContent.trim(), index, kind: "tile" });

    const bar = document.createElement("span");
    bar.className = "corridor-bar";
    cWorld.append(bar);
    walls.push({ el: bar, side, z: z - TILE_GAP, kind: "bar" });
  });

  // The corridor walks forward on its own in an endless loop.
  // Press and hold anywhere on it to glide to a stop; let go to ease back up.
  const WALK_SPEED = 300; // px per second
  const corridorLength = toolItems.length * TILE_GAP;
  let walkSpeed = WALK_SPEED;
  let targetWalkSpeed = WALK_SPEED;
  let lastCorridorTime = 0;

  function holdCorridor() {
    targetWalkSpeed = 0;
    cStage.classList.add("is-held");
  }

  function releaseCorridor() {
    targetWalkSpeed = WALK_SPEED;
    cStage.classList.remove("is-held");
  }

  cStage.addEventListener("pointerdown", holdCorridor);
  ["pointerup", "pointercancel", "pointerleave"].forEach((type) => {
    cStage.addEventListener(type, releaseCorridor);
  });

  function renderCorridor(now = performance.now()) {
    const dt = lastCorridorTime ? Math.min((now - lastCorridorTime) / 1000, 0.05) : 0;
    lastCorridorTime = now;
    // Smooth, frame-rate independent ease toward the target speed
    walkSpeed = lerp(walkSpeed, targetWalkSpeed, 1 - Math.exp(-dt * 3.2));
    corridorCam = (corridorCam + walkSpeed * dt) % corridorLength;

    const mobile = window.innerWidth < 700;
    const halfWidth = mobile ? window.innerWidth * 0.46 : Math.min(window.innerWidth * 0.34, 540);
    cStage.style.perspectiveOrigin = `${50 + lookX * 10}% ${48 + lookY * 8}%`;
    // Slide the floor along its own plane; wrapping by one grid cell keeps it seamless
    cFloor.style.transform = `perspective(360px) rotateX(70deg) translate3d(0, ${(corridorCam * 0.6) % 90}px, 0)`;

    let focus = null;
    let focusDistance = Infinity;

    walls.forEach((item) => {
      if (mobile && item.kind === "bar") return;
      // Wrap so tiles that pass you reappear at the far end
      const raw = item.z + corridorCam - 520;
      const z = (((raw % corridorLength) + corridorLength) % corridorLength) - corridorLength + 520;
      const opacity = Math.min(clamp((z + 4200) / 1500, 0, 1), clamp((520 - z) / 300, 0, 1));
      const angle = -item.side * 72;

      item.el.style.transform =
        `translate(-50%, -50%) translate3d(${item.side * halfWidth}px, 0, ${z}px) rotateY(${angle}deg)`;
      item.el.style.opacity = opacity.toFixed(3);
      item.el.style.visibility = opacity < 0.01 ? "hidden" : "visible";

      if (item.kind === "tile") {
        const distance = Math.abs(z + 700);
        if (opacity > 0.4 && distance < focusDistance) {
          focusDistance = distance;
          focus = item;
        }
      }
    });

    if (focus) {
      cCount.textContent = `${pad(focus.index + 1)} / ${pad(toolItems.length)}`;
      cTitle.textContent = focus.name;
    }
  }

  /* ---------- Run each scene only while it's on screen ---------- */

  root.classList.add("has-gallery3d", "has-corridor");

  const scenes = [
    { el: gallery, render: renderGallery, visible: false },
    { el: corridor, render: renderCorridor, visible: false },
  ];
  let running = false;

  function loop(now) {
    lookX = lerp(lookX, targetLookX, 0.06);
    lookY = lerp(lookY, targetLookY, 0.06);
    const anyVisible = scenes.some((scene) => scene.visible);
    scenes.forEach((scene) => {
      if (scene.visible) scene.render(now);
    });
    running = anyVisible;
    if (running) requestAnimationFrame(loop);
  }

  const sceneObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const scene = scenes.find((s) => s.el === entry.target);
      scene.visible = entry.isIntersecting;
      // Don't jump ahead for the time it was off screen
      if (scene.el === corridor) lastCorridorTime = 0;
    });
    if (!running && scenes.some((scene) => scene.visible)) {
      running = true;
      requestAnimationFrame(loop);
    }
  }, { rootMargin: "200px 0px" });

  scenes.forEach((scene) => {
    scene.render();
    sceneObserver.observe(scene.el);
  });

  window.addEventListener("resize", () => {
    layoutGallery();
    galleryDirty = true;
    scenes.forEach((scene) => scene.render());
  });
})();
