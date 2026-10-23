/* Lumen Softworks visual effects.
   Cursor glow, card spotlights, tilt, magnetic
   buttons and a scroll progress bar. Loaded after main.js on every page.
   Everything here is decoration: the site works the same without it. */
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, on: false };
  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; }, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.on = false; });

  /* ---------- Scroll progress bar ---------- */
  const bar = document.createElement("div");
  bar.className = "scroll-bar";
  document.body.appendChild(bar);
  const progress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  };
  addEventListener("scroll", progress, { passive: true }); progress();

  /* ---------- Hero headline letter reveal ---------- */
  $$(".hero__heading, .page-hero h1").forEach((h) => {
    let i = 0;
    const split = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((word) => {
          if (!word.trim()) { frag.appendChild(document.createTextNode(word)); return; }
          const w = document.createElement("span");
          w.className = "char-word";
          [...word].forEach((c) => {
            const s = document.createElement("span");
            s.className = "char";
            s.textContent = c;
            s.style.transitionDelay = `${0.15 + i++ * 0.025}s`;
            w.appendChild(s);
          });
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") split(n);
    });
    split(h);
    h.classList.add("is-split");
    // Wait for the loader (if any) before playing
    const loader = document.querySelector(".site-loader");
    const play = () => setTimeout(() => h.classList.add("is-played"), 30);
    if (loader && !loader.classList.contains("is-done")) {
      new MutationObserver((_, ob) => { if (loader.classList.contains("is-done")) { ob.disconnect(); play(); } })
        .observe(loader, { attributes: true });
    } else play();
  });

  /* ---------- Gold text: one glint per phrase, phrases in turn ---------- */
  // --w: the phrase width the highlight crosses; --gl: highlight width, about
  // two letters wide; --gx: each split letter's offset so one highlight runs
  // across them all. Headings glint first, just after their letters land;
  // other gold labels follow at staggered moments.
  $$(".gold-text").forEach((g, i) => {
    const lead = g.closest(".hero__heading, .page-hero h1");
    g.style.setProperty("--gd", `${lead ? 1.5 : 2.6 + ((i * 1.7) % 5.6)}s`);
  });
  const syncGold = () => $$(".gold-text").forEach((g) => {
    const box = g.getBoundingClientRect();
    const size = parseFloat(getComputedStyle(g).fontSize) || 16;
    g.style.setProperty("--w", `${Math.round(box.width)}px`);
    g.style.setProperty("--gl", `${Math.round(Math.max(60, size * 2.2))}px`);
    $$(".char", g).forEach((c) => c.style.setProperty("--gx", `${Math.round(c.getBoundingClientRect().left - box.left)}px`));
  });
  syncGold();
  document.fonts && document.fonts.ready.then(syncGold);
  addEventListener("load", syncGold);
  addEventListener("resize", syncGold);

  /* ---------- Card spotlight (glow follows the cursor) ---------- */
  const spotSel = ".panel, .metric, .process__card, .game-tile, .effect-card, .value-card, .product, .verify-card, .form, .split__media";
  const addSpots = () => $$(spotSel).forEach((el) => {
    if (el.dataset.spot) return;
    el.dataset.spot = "1";
    el.classList.add("has-spot");
    const s = document.createElement("span");
    s.className = "spot";
    el.appendChild(s);
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
  if (fine) { addSpots(); setTimeout(addSpots, 800); }

  if (reduce) return; // everything below is motion

  /* ---------- 3D tilt ---------- */
  if (fine) $$(".game-tile, .product, .effect-card, .metric").forEach((el) => {
    el.classList.add("tilt");
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${-py * 8}deg) rotateY(${px * 10}deg) translateY(-4px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });

  /* ---------- Magnetic buttons ---------- */
  if (fine) $$(".btn, .arrow").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });

  /* ---------- Cursor glow ---------- */
  if (fine) {
    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    document.body.appendChild(glow);
    let gx = mouse.x, gy = mouse.y;
    const follow = () => {
      gx += (mouse.x - gx) * 0.12; gy += (mouse.y - gy) * 0.12;
      glow.style.transform = `translate(${gx}px, ${gy}px)`;
      glow.style.opacity = mouse.on ? 1 : 0;
      requestAnimationFrame(follow);
    };
    follow();
  }

  /* ---------- Hero: logo parallax ---------- */
  const mark = document.querySelector(".hero__mark");
  if (mark) {
    let mx = 0, my = 0;
    const loop = () => {
      const tx = mouse.on ? (mouse.x / innerWidth - 0.5) : 0, ty = mouse.on ? (mouse.y / innerHeight - 0.5) : 0;
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      mark.style.setProperty("--px", `${mx * -30}px`);
      mark.style.setProperty("--py", `${my * -24 + scrollY * 0.25}px`);
      mark.style.setProperty("--rx", `${my * 10}deg`);
      mark.style.setProperty("--ry", `${mx * -14}deg`);
      requestAnimationFrame(loop);
    };
    loop();
  }
})();
