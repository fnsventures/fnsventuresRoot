/* F & S Ventures — interactions
   Everything is progressive: the site is fully usable without this file. */
(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-ready");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------------------------------------------------------------- Theme */
  const storage = {
    get(key) {
      try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); } catch { /* private mode */ }
    },
  };

  function currentTheme() {
    const explicit = root.getAttribute("data-theme");
    if (explicit) return explicit;
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  function syncThemeButtons() {
    const theme = currentTheme();
    $$(".theme-toggle").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(theme === "light"));
      btn.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
    });
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f7f4ee" : "#060a14");
  }

  // Resolve the theme up front so the toggle icons are correct.
  root.setAttribute("data-theme", currentTheme());
  syncThemeButtons();

  $$(".theme-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = currentTheme() === "light" ? "dark" : "light";
      const apply = () => {
        root.setAttribute("data-theme", next);
        storage.set("fns-theme", next);
        syncThemeButtons();
      };
      if (document.startViewTransition && !reduceMotion) {
        document.startViewTransition(apply);
      } else {
        apply();
      }
    });
  });

  /* ------------------------------------------------------- Mobile menu */
  const menuToggle = $(".menu-toggle");
  const nav = $(".nav");

  function setMenuOpen(open) {
    if (!menuToggle || !nav) return;
    nav.classList.toggle("is-open", open);
    menuToggle.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
    if (open) {
      const first = $("a", nav);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 120);
    }
  }

  if (menuToggle && nav) {
    $$(".nav-list li", nav).forEach((li, i) => li.style.setProperty("--i", i));

    menuToggle.addEventListener("click", () => setMenuOpen(!nav.classList.contains("is-open")));
    $$("a", nav).forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));

    document.addEventListener("keydown", (event) => {
      if (!nav.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuToggle.focus();
        return;
      }
      // Focus trap: cycle between menu links and the toggle button
      if (event.key === "Tab") {
        const focusables = [...$$("a, button", nav), menuToggle];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    window.matchMedia("(min-width: 961px)").addEventListener("change", (e) => {
      if (e.matches) setMenuOpen(false);
    });
  }

  /* ------------------------------------------- Header, progress, to-top */
  const header = $(".site-header");
  const progress = $(".scroll-progress");
  const toTop = $(".back-to-top");
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.setProperty("--progress", max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);
    }
    if (toTop) toTop.classList.toggle("is-visible", y > window.innerHeight * 0.9);
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* --------------------------------- Nav indicator pill + scroll-spy */
  const navList = $(".nav-list");
  const indicator = $(".nav-indicator");
  const navLinks = navList ? $$("a", navList) : [];

  function moveIndicator(link) {
    if (!indicator || !navList) return;
    if (!link) {
      indicator.classList.remove("is-ready");
      return;
    }
    const listRect = navList.getBoundingClientRect();
    const rect = link.getBoundingClientRect();
    indicator.style.width = `${rect.width}px`;
    indicator.style.transform = `translateX(${rect.left - listRect.left}px)`;
    indicator.classList.add("is-ready");
  }

  const activeLink = () =>
    navLinks.find((a) => a.classList.contains("is-active")) ||
    navLinks.find((a) => a.getAttribute("aria-current") === "page");

  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => moveIndicator(link));
    link.addEventListener("focus", () => moveIndicator(link));
  });
  if (navList) navList.addEventListener("mouseleave", () => moveIndicator(activeLink()));
  window.addEventListener("resize", () => moveIndicator(activeLink()));
  if (document.fonts) document.fonts.ready.then(() => moveIndicator(activeLink()));

  // Scroll-spy for in-page anchors (home page)
  const spyTargets = navLinks
    .map((link) => {
      const hash = link.hash;
      if (!hash || link.pathname !== location.pathname) return null;
      const section = document.getElementById(hash.slice(1));
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if (spyTargets.length && "IntersectionObserver" in window) {
    const visible = new Map();
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => visible.set(entry.target, entry.isIntersecting));
      let current = null;
      spyTargets.forEach(({ link, section }) => {
        if (visible.get(section)) current = link;
      });
      navLinks.forEach((a) => a.classList.toggle("is-active", a === current));
      moveIndicator(current);
    }, { rootMargin: "-45% 0px -50% 0px" });
    spyTargets.forEach(({ section }) => spy.observe(section));
  } else {
    moveIndicator(activeLink());
  }

  /* --------------------------------------------- Split-text headline */
  $$("[data-split]").forEach((el) => {
    let index = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(" "));
              return;
            }
            const word = document.createElement("span");
            word.className = "word";
            const inner = document.createElement("span");
            inner.className = "word-inner";
            inner.style.setProperty("--wi", index++);
            inner.textContent = part;
            word.appendChild(inner);
            frag.appendChild(word);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      });
    };
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    walk(el);
    $$(".word", el).forEach((w) => w.setAttribute("aria-hidden", "true"));
    el.classList.add("is-split");
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("is-in")));
  });

  /* ------------------------------------------------- Reveal on scroll */
  const reveals = $$(".reveal");
  const roadmap = $(".roadmap");

  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;
    const suffix = el.dataset.suffix || "";
    const duration = 1600;
    const start = performance.now();
    const render = (value) => {
      el.innerHTML = `${Math.round(value)}${suffix ? `<sup>${suffix}</sup>` : ""}`;
    };
    if (reduceMotion) return render(target);
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      render(target * (1 - Math.pow(1 - t, 4)));
      if (t < 1) requestAnimationFrame(step);
    };
    render(0);
    requestAnimationFrame(step);
  }

  const counters = $$("[data-count]");

  const revealAll = () => {
    reveals.forEach((el) => el.classList.add("is-visible"));
    if (roadmap) roadmap.classList.add("is-visible");
  };

  // Above-the-fold content reveals immediately; never wait on an observer.
  const vh = window.innerHeight;
  reveals.forEach((el) => {
    if (el.getBoundingClientRect().top < vh) el.classList.add("is-visible");
  });
  // Failsafe: if anything prevents the observer from firing, show everything.
  window.addEventListener("load", () => setTimeout(revealAll, 4000), { once: true });
  window.addEventListener("beforeprint", revealAll);

  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.hasAttribute("data-count")) countUp(el);
        else el.classList.add("is-visible");
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach((el) => io.observe(el));
    counters.forEach((el) => io.observe(el));
    if (roadmap) io.observe(roadmap);
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
    counters.forEach(countUp);
    if (roadmap) roadmap.classList.add("is-visible");
  }

  /* --------------------------------- Pointer effects (fine pointers) */
  if (finePointer && !reduceMotion) {
    // Card spotlight
    $$("[data-spotlight]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });

    // Subtle 3D tilt
    $$("[data-tilt]").forEach((el) => {
      const max = parseFloat(el.dataset.tilt) || 6;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ry", `${(px * max).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${(-py * max).toFixed(2)}deg`);
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--ry", "0deg");
        el.style.setProperty("--rx", "0deg");
      });
    });

    // Magnetic buttons
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--tx", `${((e.clientX - r.left) / r.width - 0.5) * 12}px`);
        el.style.setProperty("--ty", `${((e.clientY - r.top) / r.height - 0.5) * 10}px`);
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--tx", "0px");
        el.style.setProperty("--ty", "0px");
      });
    });

    // Hero grid follows the cursor
    $$(".hero, .launch, .page-hero").forEach((hero) => {
      const hot = $(".grid-lines--hot", hero);
      if (!hot) return;
      hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        hot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        hot.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
  }

  /* ------------------------------------------------------ Lightbox */
  const lightbox = $(".lightbox");
  const galleryItems = $$(".collage-item");

  if (lightbox && galleryItems.length && typeof lightbox.showModal === "function") {
    const lbImg = $("img", lightbox);
    const lbTitle = $("figcaption strong", lightbox);
    const lbText = $("figcaption span", lightbox);
    const lbCount = $(".lb-count", lightbox);
    let index = 0;

    const show = (i) => {
      index = (i + galleryItems.length) % galleryItems.length;
      const item = galleryItems[index];
      const img = $("img", item);
      const full = item.dataset.full || img.currentSrc || img.src;
      lbImg.classList.remove("is-swapping");
      void lbImg.offsetWidth;
      lbImg.src = full;
      lbImg.alt = img.alt;
      lbImg.classList.add("is-swapping");
      lbTitle.textContent = $("figcaption strong", item)?.textContent.trim() || "";
      lbText.textContent = $("figcaption span", item)?.textContent.replace(/\s+/g, " ").trim() || "";
      lbCount.textContent = `${String(index + 1).padStart(2, "0")} / ${String(galleryItems.length).padStart(2, "0")}`;
    };

    galleryItems.forEach((item, i) => {
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", `View photo: ${$("figcaption strong", item)?.textContent.trim() || "photo"}`);
      const open = () => {
        show(i);
        lightbox.showModal();
        document.body.classList.add("menu-open");
      };
      item.addEventListener("click", open);
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });

    $(".lb-prev", lightbox).addEventListener("click", () => show(index - 1));
    $(".lb-next", lightbox).addEventListener("click", () => show(index + 1));
    $(".lb-close", lightbox).addEventListener("click", () => lightbox.close());
    lightbox.addEventListener("close", () => {
      document.body.classList.remove("menu-open");
      galleryItems[index].focus({ preventScroll: true });
    });
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });

    let touchX = null;
    lightbox.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend", (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

  /* ------------------------------------------------------- Forms
     The site is static (GitHub Pages), so enquiries are handed to the
     visitor's own email or WhatsApp app — nothing is sent to a third party. */
  const CONTACT_EMAIL = "official@fnsventures.in";
  const WHATSAPP = "919668913299";

  function composeEnquiry(form) {
    const data = new FormData(form);
    const name = (data.get("name") || "").toString().trim();
    const topic = (data.get("topic") || "General enquiry").toString();
    const lines = [
      `Name: ${name}`,
      data.get("email") ? `Email: ${data.get("email")}` : "",
      data.get("phone") ? `Phone: ${data.get("phone")}` : "",
      `Topic: ${topic}`,
      "",
      (data.get("message") || "").toString().trim(),
    ].filter((line, i, arr) => line !== "" || arr[i - 1] !== "");
    return { subject: `${topic} — ${name || "Website enquiry"}`, body: lines.join("\n") };
  }

  $$("form[data-enquiry]").forEach((form) => {
    const status = $(".form-status", form);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const via = e.submitter?.value || "email";
      const { subject, body } = composeEnquiry(form);
      const url = via === "whatsapp"
        ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`
        : `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (via === "whatsapp") window.open(url, "_blank", "noopener");
      else window.location.href = url;
      if (status) status.textContent = via === "whatsapp"
        ? "Opening WhatsApp with your message…"
        : "Opening your email app with your message…";
    });
  });

  $$("form[data-notify]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const email = new FormData(form).get("email");
      const venture = form.dataset.notify;
      const subject = `Notify me: ${venture} launch`;
      const body = `Please notify me when ${venture} launches.\n\nMy email: ${email}`;
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      const note = form.nextElementSibling;
      if (note && note.classList.contains("form-status")) {
        note.textContent = "Thanks! Your email app will open to confirm the request.";
      }
    });
  });

  /* ------------------------------------------------------- Footer year */
  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
