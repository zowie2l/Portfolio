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
      card.style.transition = "none";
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
        `perspective(1000px) translateY(${maxLift}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;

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

    if (!reduceMotion && hero && scrollY < hero.offsetHeight + 200) {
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

  // --- Text decode effect for section labels ---
  const glyphs = "01<>/\\[]{}#*+=-_";

  function decode(el) {
    if (!el.dataset.text) el.dataset.text = el.textContent;
    const finalText = el.dataset.text;
    const duration = 700;
    const start = performance.now();

    function frame(now) {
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

  // --- Observer: reveal with a stagger between siblings that enter together ---
  function reveal(el, delay) {
    el.style.setProperty("--reveal-delay", `${delay}ms`);
    el.classList.add("is-visible");

    // Hand transitions back to the element's own hover styles once it's in
    setTimeout(() => {
      el.classList.remove("reveal", "reveal-left", "reveal-right", "reveal-scale", "reveal-pop");
      el.style.removeProperty("--reveal-delay");
    }, delay + 1700);
  }

  const observer = new IntersectionObserver((entries) => {
    const batchCount = new Map();

    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry) => {
        const el = entry.target;
        const parent = el.parentElement;
        const order = batchCount.get(parent) || 0;
        batchCount.set(parent, order + 1);

        const step = el.classList.contains("reveal-pop") ? 45 : 110;
        const delay = Math.min(order, 8) * step + Number(el.dataset.revealDelay || 0);
        reveal(el, delay);
        observer.unobserve(el);

        if (el.classList.contains("section-label")) {
          setTimeout(() => decode(el), delay);

          // The heading starts fully clipped (invisible to the observer),
          // so it follows its label in instead of being observed itself.
          const heading = el.nextElementSibling;
          if (heading && heading.matches("h2.reveal")) {
            reveal(heading, delay + 140);
          }
        }
      });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  document.querySelectorAll(".reveal:not(h2)").forEach((el) => observer.observe(el));

  // --- Re-animate project cards when switching the filter ---
  document.querySelectorAll(".project-filter button").forEach((button) => {
    button.addEventListener("click", () => {
      let index = 0;
      document.querySelectorAll(".portfolio-project-card").forEach((card) => {
        card.classList.remove("filter-in");
        if (card.classList.contains("hidden") || card.classList.contains("reveal")) return;
        void card.offsetWidth; // restart the animation
        card.style.setProperty("--filter-delay", `${Math.min(index, 8) * 70}ms`);
        card.classList.add("filter-in");
        index += 1;
      });
    });
  });
})();
