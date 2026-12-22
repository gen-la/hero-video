/* Nordsite – all interaktivitet för sajten. Inga beroenden. */
(function () {
  "use strict";
  const doc = document.documentElement;
  doc.classList.remove("no-js");

  /* Öppnad direkt från disk (file://)? Mappar som "branding/" öppnar inte index.html
     automatiskt där, så vi pekar om länkarna. På en riktig webbserver görs inget. */
  if (location.protocol === "file:") {
    document.querySelectorAll("a[href]").forEach((a) => {
      const h = a.getAttribute("href");
      if (/^(https?:|mailto:|tel:|#)/.test(h)) return;
      const [path, hash] = h.split("#");
      if (path === "" || path.endsWith("/")) a.setAttribute("href", (path || "./") + "index.html" + (hash ? "#" + hash : ""));
    });
  }

  /* Bild saknas lokalt (innan hamta-bilder körts)? Visa originalet från nordsite.se. */
  document.querySelectorAll("img[data-remote]").forEach((img) => {
    const swap = () => { if (img.src !== img.dataset.remote) img.src = img.dataset.remote; };
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener("error", swap, { once: true });
  });

  /* Header blir solid vid scroll */
  const header = document.querySelector("[data-header]");
  const onScroll = () => header && header.classList.toggle("is-scrolled", window.scrollY > 30);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobilmeny */
  const toggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  const setNav = (open) => {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle && toggle.addEventListener("click", () => setNav(toggle.getAttribute("aria-expanded") !== "true"));

  /* Tjänster-menyn */
  const megaItem = document.querySelector(".has-mega");
  const megaBtn = document.querySelector("[data-mega-toggle]");
  const setMega = (open) => {
    if (!megaItem) return;
    megaItem.classList.toggle("open", open);
    megaBtn.setAttribute("aria-expanded", String(open));
  };
  if (megaItem) {
    megaBtn.addEventListener("click", (e) => { e.stopPropagation(); setMega(!megaItem.classList.contains("open")); });
    const hover = window.matchMedia("(hover: hover) and (min-width: 901px)");
    let t;
    megaItem.addEventListener("mouseenter", () => { if (hover.matches) { clearTimeout(t); setMega(true); } });
    megaItem.addEventListener("mouseleave", () => { if (hover.matches) t = setTimeout(() => setMega(false), 180); });
    document.addEventListener("click", (e) => { if (!megaItem.contains(e.target) && window.innerWidth > 900) setMega(false); });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (megaItem && megaItem.classList.contains("open")) { setMega(false); megaBtn.focus(); }
    if (nav && nav.classList.contains("open")) { setNav(false); toggle.focus(); }
  });
  nav && nav.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });

  /* Mjuk inladdning av sektioner */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* Stjärnhimmel i startsidans hero */
  const canvas = document.querySelector("[data-stars]");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stars = [], w = 0, h = 0, raf = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w * h) / 4200);
      stars = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        r: Math.random() * 1.3 + 0.3, a: Math.random(), s: Math.random() * 0.015 + 0.004,
        v: Math.random() * 0.08 + 0.01,
      }));
      if (still) draw(false);
    };
    const draw = (move) => {
      ctx.clearRect(0, 0, w, h);
      for (const st of stars) {
        if (move) {
          st.a += st.s; st.y -= st.v;
          if (st.y < -2) { st.y = h + 2; st.x = Math.random() * w; }
        }
        const alpha = 0.35 + Math.abs(Math.sin(st.a)) * 0.65;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const loop = () => { draw(true); raf = requestAnimationFrame(loop); };
    resize();
    window.addEventListener("resize", () => { cancelAnimationFrame(raf); resize(); if (!still) loop(); });
    if (!still) {
      // pausa när hero inte syns
      new IntersectionObserver(([en]) => {
        cancelAnimationFrame(raf);
        if (en.isIntersecting) loop();
      }).observe(canvas);
    }
  }

  /* Kontaktformulär: utan server öppnas besökarens e-postprogram med ifyllt meddelande. */
  const form = document.querySelector("[data-contact-form]");
  if (form) {
    const status = form.querySelector("[data-form-status]");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      form.querySelectorAll("input, textarea").forEach((f) => {
        const valid = f.value.trim() !== "" && f.checkValidity();
        f.closest(".field").classList.toggle("invalid", !valid);
        f.setAttribute("aria-invalid", String(!valid));
        if (!valid) ok = false;
      });
      if (!ok) {
        status.textContent = "Fyll i alla fält med en giltig e-postadress.";
        status.classList.add("error");
        return;
      }
      status.classList.remove("error");
      const d = new FormData(form);
      const subject = `Förfrågan från ${d.get("namn")}`;
      const body = `${d.get("meddelande")}\n\n— ${d.get("namn")}\n${d.get("epost")}`;
      window.location.href = `mailto:info@nordsite.se?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = "Ditt e-postprogram öppnas med meddelandet. Tryck skicka där, så återkommer vi.";
    });
  }

  /* Google-karta laddas först vid klick (inga tredjepartscookies innan dess) */
  const map = document.querySelector("[data-map]");
  if (map) {
    map.querySelector("[data-map-load]").addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = map.dataset.src;
      f.title = "Karta: Kolfallsgatan 5, Linköping";
      f.loading = "lazy";
      f.referrerPolicy = "no-referrer-when-downgrade";
      map.replaceChildren(f);
      map.classList.add("loaded");
    });
  }
})();
