(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");
  const year = document.getElementById("year");
  const themeToggle = document.querySelector("[data-theme-toggle]");
  const themeKey = "me-theme";

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

  const getTheme = () =>
    document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";

  const syncThemeToggle = (theme) => {
    if (!themeToggle) return;
    const next = theme === "dark" ? "light" : "dark";
    themeToggle.setAttribute("aria-label", `Switch to ${next} mode`);
    themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
  };

  const setTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(themeKey, theme);
    syncThemeToggle(theme);
  };

  syncThemeToggle(getTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      setTheme(getTheme() === "dark" ? "light" : "dark");
    });
  }

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
    if (localStorage.getItem(themeKey)) return;
    setTheme(event.matches ? "dark" : "light");
  });

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const scrollToTop = (event) => {
    if (event) event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    history.replaceState(null, "", "#top");
    document.getElementById("top")?.focus({ preventScroll: true });
  };

  document.querySelectorAll('[href="#top"], [data-back-to-top]').forEach((link) => {
    link.addEventListener("click", scrollToTop);
  });

  if (toggle && nav) {
    const closeNav = () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    };

    toggle.addEventListener("click", () => {
      const open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");

  const show = (el) => el.classList.add("is-visible");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(show);
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            show(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const inView = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
      if (inView) {
        show(el);
      } else {
        observer.observe(el);
      }
    });
  }

  /* Contact form (Formspree) — AJAX submit with an inline status message */
  const form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const status = document.getElementById("form-status");
      const button = form.querySelector('button[type="submit"]');
      if (button) button.disabled = true;
      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" },
        });
        if (response.ok) {
          form.reset();
          if (status) {
            status.textContent = "Thanks — your message was sent.";
            status.className = "form-status success";
          }
        } else {
          if (status) {
            status.textContent = "Something went wrong — please email me directly instead.";
            status.className = "form-status error";
          }
        }
      } catch (err) {
        if (status) {
          status.textContent = "Something went wrong — please email me directly instead.";
          status.className = "form-status error";
        }
      }
      if (button) button.disabled = false;
    });
  }

  /* Copy-email button under the contact form */
  const copyBtn = document.querySelector("[data-copy-email]");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-copy-email");
      const original = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = "Copied";
        window.setTimeout(() => {
          copyBtn.textContent = original;
        }, 2000);
      } catch (err) {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  /* Subtle hero parallax — spatial continuity (ui-ux motion guidance) */
  const photo = document.querySelector(".hero-photo");
  const canParallax =
    photo &&
    !reduceMotion &&
    window.matchMedia("(pointer: fine)").matches;

  if (canParallax) {
    let frame = 0;
    let targetX = 0;
    let targetY = 0;

    const render = () => {
      frame = 0;
      photo.style.setProperty("--photo-x", `${targetX.toFixed(2)}px`);
      photo.style.setProperty("--photo-y", `${targetY.toFixed(2)}px`);
    };

    photo.addEventListener("pointermove", (event) => {
      const rect = photo.getBoundingClientRect();
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      targetX = nx * 14;
      targetY = ny * 10;
      if (!frame) frame = requestAnimationFrame(render);
    });

    photo.addEventListener("pointerleave", () => {
      targetX = 0;
      targetY = 0;
      if (!frame) frame = requestAnimationFrame(render);
    });
  }
})();
