// Mobile menu
const mobileToggle = document.querySelector(".mobile-toggle");
const navLinks = document.querySelector(".nav-links");

if (mobileToggle && navLinks) {
  const setOpen = (open) => {
    navLinks.classList.toggle("active", open);
    mobileToggle.setAttribute("aria-expanded", String(open));
    mobileToggle.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  };

  mobileToggle.addEventListener("click", () => setOpen(!navLinks.classList.contains("active")));

  // Close menu when clicking a link
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
}

// Smooth scroll for anchor links (sections set scroll-margin-top for the sticky header)
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const href = this.getAttribute("href");
    if (href !== "#" && document.querySelector(href)) {
      e.preventDefault();
      document.querySelector(href).scrollIntoView({ behavior: "smooth" });
    }
  });
});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Photostrip and backdrop carousels: scroll-snap does the sliding; here we track the centred
// slide, shrink and fade its neighbours, and wire the arrows, keys, WhatsApp link and full-size view
const lightbox = document.getElementById("strip-lightbox");

if (lightbox) {
  const lightboxImg = lightbox.querySelector("img");
  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });
  document.body.classList.add("js-strips");

  document.querySelectorAll(".strip-showcase").forEach((showcase) => {
    const track = showcase.querySelector(".strip-track");
    const slides = [...track.querySelectorAll(".strip-slide")];
    const [prevBtn, nextBtn] = showcase.querySelectorAll(".strip-nav");
    const askLink = showcase.querySelector(".strip-ask");
    let active = -1;
    let frame = 0;

    const centreOf = (el) => el.offsetLeft + el.offsetWidth / 2;

    const update = () => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let closest = 0;
      slides.forEach((slide, i) => {
        const offset = Math.abs(centreOf(slide) - mid);
        if (offset < Math.abs(centreOf(slides[closest]) - mid)) closest = i;
        if (!reduceMotion) {
          const t = Math.min(offset / (slide.offsetWidth + 16), 1.5);
          slide.style.setProperty("--s", (1 - t * 0.14).toFixed(3));
          slide.style.setProperty("--o", (1 - t * 0.4).toFixed(3));
        }
      });
      if (closest !== active) {
        slides[active]?.classList.remove("is-active");
        slides[closest].classList.add("is-active");
        active = closest;
        prevBtn.disabled = active === 0;
        nextBtn.disabled = active === slides.length - 1;
        // Pre-fill WhatsApp with what's on screen; the number tells apart designs that share a name
        const design = `${slides[active].dataset.design} (${String(active + 1).padStart(2, "0")}/${slides.length})`;
        const text = `Hi JomSnap, saya berminat dengan ${showcase.dataset.ask} ${design}`;
        askLink.href = `https://wa.me/601161187310?text=${encodeURIComponent(text)}`;
      }
    };

    const goTo = (i) => {
      const slide = slides[Math.max(0, Math.min(slides.length - 1, i))];
      track.scrollTo({
        left: centreOf(slide) - track.clientWidth / 2,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    };

    track.addEventListener("scroll", () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", () => goTo(active));

    prevBtn.addEventListener("click", () => goTo(active - 1));
    nextBtn.addEventListener("click", () => goTo(active + 1));
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        goTo(active + (e.key === "ArrowRight" ? 1 : -1));
      }
    });

    // Tapping a side slide brings it to the centre; tapping the centred one opens it full size
    slides.forEach((slide, i) => {
      slide.querySelector(".strip-print").addEventListener("click", () => {
        if (i !== active) return goTo(i);
        const img = slide.querySelector("img");
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightbox.showModal();
      });
    });

    update();
  });
}
