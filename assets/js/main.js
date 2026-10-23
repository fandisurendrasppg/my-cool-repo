/* Lumen Softworks shared site script.
   Builds the header, footer and contact block on every page, then wires up
   animations and the page-specific widgets. Data comes from config.js. */
(function () {
  const D = window.LUMEN;
  const S = D.studio;
  // Relative path back to the site root ("" on the home page, "../" in sub-folders).
  // Keeps links working on both username.github.io and username.github.io/repo-name.
  const ROOT = document.body.dataset.root || "";
  const page = document.body.dataset.page || "home";

  const NAV = [
    ["home", "Home", ""],
    ["about", "About Us", "about/"],
    ["careers", "Careers", "careers/"],
    ["merch", "Merch", "merch/"],
    ["verify", "Verify Outreach", "verify/"],
    ["privacy", "Privacy Policy", "privacy/"]
  ];
  const href = (p) => ROOT + p || "./";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const art = (src, alt) => src ? `<img src="${ROOT + esc(src)}" alt="${esc(alt)}" loading="lazy">` : `<div class="ph" role="img" aria-label="${esc(alt)}"></div>`;
  const fmt = (n) => Number(n).toLocaleString("en-US");
  const compact = (n) => Number(n).toLocaleString("en-US", { notation: "compact", maximumFractionDigits: 1 }) + (n >= 1e6 ? "+" : "");
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const mount = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; return el; };

  /* ---------- Loader ---------- */
  const loader = document.createElement("div");
  loader.className = "site-loader";
  loader.innerHTML = `<div class="site-loader__inner"><img src="${ROOT}assets/img/logo.png" alt=""><span>${esc(S.short)}</span></div>`;
  if (!sessionStorageGet("lumen-seen")) {
    document.body.prepend(loader);
    window.addEventListener("load", () => setTimeout(() => loader.classList.add("is-done"), 700));
    setTimeout(() => loader.classList.add("is-done"), 3000); // never get stuck
    sessionStorageSet("lumen-seen", "1");
  }
  function sessionStorageGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sessionStorageSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  /* ---------- Header ---------- */
  const links = NAV.map(([k, label, p]) => `<a href="${href(p)}"${k === page ? ' class="is-active" aria-current="page"' : ""}>${label}</a>`).join("");
  mount("site-header", `
    <header class="header">
      <div class="container header__row">
        <a class="brand" href="${href("")}" aria-label="${esc(S.name)} home"><img src="${ROOT}assets/img/logo.png" alt=""><span>${esc(S.short)}</span></a>
        <nav class="topnav" aria-label="Main">${links}</nav>
        <div class="header__right">
          <a class="btn btn--gold" href="${href("contact/")}">Contact</a>
          <button class="menu-toggle" aria-label="Open menu" aria-expanded="false"><i></i><i></i><i></i></button>
        </div>
      </div>
    </header>
    <nav class="mobile-menu" aria-label="Mobile">${links}<a class="btn btn--gold" href="${href("contact/")}">Contact</a></nav>`);
  const header = $(".header");
  const toggle = $(".menu-toggle");
  toggle && toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    toggle.setAttribute("aria-expanded", open);
  });
  const onScroll = () => header && header.classList.toggle("is-scrolled", scrollY > 20);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---------- Contact block (any page with #site-contact) ---------- */
  mount("site-contact", `
    <section class="contact-block" id="contact">
      <div class="container contact-grid">
        <div class="reveal">
          <span class="eyebrow">Get in touch</span>
          <h2 class="wide" style="margin-top:14px">Let's make something <span class="gold-text">bright.</span></h2>
          <p>Got a game, a community or an idea that deserves more players? Tell us a little about it and the ${esc(S.name)} team will get back to you.</p>
        </div>
        <form class="form reveal" novalidate>
          <div class="field"><label for="f-name">FULL NAME</label><input id="f-name" name="name" required autocomplete="name"></div>
          <div class="field"><label for="f-contact">EMAIL OR DISCORD</label><input id="f-contact" name="contact" required></div>
          <div class="field"><label for="f-studio">COMPANY OR STUDIO</label><input id="f-studio" name="studio"></div>
          <div class="field"><label for="f-game">GAME OR WEBSITE</label><input id="f-game" name="game"></div>
          <div class="field"><label for="f-type">WHAT CAN WE HELP WITH?</label>
            <select id="f-type" name="type" required>
              <option value="">Select an enquiry type</option>
              <option>Game partnership</option><option>Development</option><option>LiveOps &amp; growth</option>
              <option>Advertising</option><option>Careers</option><option>Something else</option>
            </select></div>
          <div class="field"><label for="f-budget">PROJECT BUDGET</label>
            <select id="f-budget" name="budget">
              <option value="">Select a range</option><option>Under $1k</option><option>$1k to $10k</option>
              <option>$10k to $50k</option><option>$50k+</option><option>Not sure yet</option>
            </select></div>
          <div class="field field--full"><label for="f-msg">THE OPPORTUNITY</label><textarea id="f-msg" name="message" required></textarea></div>
          <button class="btn btn--gold" type="submit">Send enquiry</button>
          <p class="form__status" role="status"></p>
        </form>
      </div>
    </section>`);
  const form = $("#site-contact form");
  form && form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $(".form__status", form);
    if (!form.checkValidity()) { status.textContent = "Please fill in your name, contact, enquiry type and message."; return; }
    const data = Object.fromEntries(new FormData(form));
    const btn = $("button[type=submit]", form);
    // No endpoint set (GitHub Pages can't receive posts): open the visitor's email
    // app with the enquiry filled in, rather than pretending it was sent.
    if (!D.formEndpoint) {
      const body = [`Name: ${data.name}`, `Reply to: ${data.contact}`, `Company or studio: ${data.studio || "-"}`,
        `Game or website: ${data.game || "-"}`, `Budget: ${data.budget || "-"}`, "", data.message].join("\n");
      location.href = `mailto:${S.email}?subject=${encodeURIComponent(`${data.type}: ${data.name}`)}&body=${encodeURIComponent(body)}`;
      status.textContent = `Your email app should open with your message ready to send. If it doesn't, email us at ${S.email}.`;
      return;
    }
    btn.disabled = true;
    status.textContent = "Sending...";
    try {
      const r = await fetch(D.formEndpoint, { method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (!r.ok) throw 0;
      form.reset(); status.textContent = "Thanks! Your enquiry is on its way to the team.";
    } catch (err) { status.textContent = `Something went wrong. Email us at ${S.email} instead.`; }
    btn.disabled = false;
  });

  /* ---------- Footer ---------- */
  mount("site-footer", `
    <footer class="footer">
      <div class="container">
        <div class="footer__row">
          <a class="brand" href="${href("")}"><img src="${ROOT}assets/img/logo.png" alt=""><span>${esc(S.name.toUpperCase())}</span></a>
          <nav class="footer__nav" aria-label="Footer">${NAV.map(([, l, p]) => `<a href="${href(p)}">${l}</a>`).join("")}<a href="${href("contact/")}">Contact</a></nav>
        </div>
        <div class="footer__meta">
          <span>© ${S.year} ${esc(S.name)}. Not affiliated with Roblox Corporation.</span>
        </div>
      </div>
    </footer>`);

  /* ---------- Home: games carousel ---------- */
  const track = mount("games-track", D.games.map((g) => `
    <a class="game-tile" href="${esc(g.url)}" ${g.url.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>
      ${art(g.image, g.name)}
      <div class="game-tile__meta"><h3>${esc(g.name)}</h3><p>${g.visits ? `${compact(g.visits)} VISITS` : `${fmt(g.players)} PEAK PLAYERS`}</p></div>
    </a>`).join(""));
  $$("[data-scroll]").forEach((b) => b.addEventListener("click", () => {
    const t = document.getElementById(b.dataset.target);
    t.scrollBy({ left: Number(b.dataset.scroll) * (t.clientWidth * 0.8), behavior: "smooth" });
  }));

  /* ---------- Home: stats ---------- */
  mount("stats-grid", D.stats.map((s) => `
    <div class="stat reveal"><div class="stat__num wide gold-text" data-count="${s.value}" data-dec="${s.decimals || 0}" data-suffix="${esc(s.suffix)}">0${esc(s.suffix)}</div>
    <div class="stat__label eyebrow">${esc(s.label)}</div></div>`).join(""));

  /* ---------- Home: partners marquee (list doubled for a seamless loop) ---------- */
  // Logos are drawn as a mask so they take the strip's colour (grey, gold on hover).
  const pItems = D.partners.map((p) => {
    const { name, logo, size } = typeof p === "string" ? { name: p } : p;
    if (!logo) return `<span class="marquee__item">${esc(name)}</span>`;
    // Full URL, because a url() inside a CSS variable resolves against the stylesheet's folder
    return `<span class="marquee__item"><span class="marquee__logo${size ? ` marquee__logo--${esc(size)}` : ""}" style="--logo:url('${esc(new URL(ROOT + logo, location.href).href)}')" role="img" aria-label="${esc(name)}"></span></span>`;
  }).join("");
  mount("partners-marquee", pItems + pItems);

  /* ---------- Home: stacked tiles fan ---------- */
  const stack = mount("stack", D.games.concat(D.games).slice(0, 5).map((g) => `<div class="stack__card">${art(g.image, g.name)}</div>`).join(""));
  if (stack) {
    const cards = $$(".stack__card", stack);
    const fan = () => cards.forEach((c, i) => {
      const o = i - (cards.length - 1) / 2;
      c.style.transform = `translate(-50%,-50%) translateX(${o * 22}%) rotate(${o * 7}deg) translateY(${Math.abs(o) * 6}%)`;
      c.style.zIndex = 10 - Math.abs(o);
    });
    new IntersectionObserver((es, ob) => es.forEach((e) => { if (e.isIntersecting) { fan(); ob.disconnect(); } }), { threshold: .3 }).observe(stack);
  }

  /* ---------- Home: process slider ---------- */
  const proc = mount("process-track", D.process.map((p, i) => `
    <article class="process__card"><span class="process__seq">${String(i + 1).padStart(2, "0")}</span><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></article>`).join(""));
  if (proc) {
    let idx = 0;
    const cards = $$(".process__card", proc);
    const pos = $(".process__pos");
    const go = (d) => {
      idx = (idx + d + cards.length) % cards.length;
      const step = cards[0].offsetWidth + 24;
      const max = proc.scrollWidth - proc.clientWidth;
      cards.forEach((c, i) => { c.style.transform = `translateX(${-Math.min(idx * step, max)}px)`; c.classList.toggle("is-current", i === idx); });
      pos.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
    };
    $$("[data-proc]").forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.proc))));
    addEventListener("resize", () => go(0));
    go(0);
  }

  /* ---------- Statement word-by-word light up ---------- */
  $$(".statement p").forEach((p) => {
    p.innerHTML = p.innerHTML.split(/(\s+|<[^>]+>)/).map((t) => (!t.trim() || t.startsWith("<")) ? t : `<span class="word">${t}</span>`).join("");
    const words = $$(".word", p);
    const light = () => {
      const r = p.getBoundingClientRect();
      const prog = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
      words.forEach((w, i) => w.classList.toggle("is-lit", i / words.length < prog));
    };
    addEventListener("scroll", light, { passive: true }); light();
  });

  /* ---------- Merch ---------- */
  mount("merch-grid", D.merch.map((m, mi) => {
    const imgs = m.images.length ? m.images : [""];
    return `<article class="product reveal">
      <div class="product__media" data-i="0">
        ${imgs.map((src, i) => {
          const shown = i === 0 ? " is-shown" : "";
          return src
            ? `<img class="${shown.trim()}" src="${ROOT + esc(src)}" alt="${esc(m.name)}" loading="lazy" data-slide="${i}">`
            : `<div class="ph${shown}" data-slide="${i}"></div>`;
        }).join("")}
        ${imgs.length > 1 ? `<span class="product__count">1 / ${imgs.length}</span><div class="product__nav"><button class="arrow" data-m="-1" aria-label="Previous image"><span class="chev chev--l"></span></button><button class="arrow" data-m="1" aria-label="Next image"><span class="chev"></span></button></div>` : ""}
      </div>
      <div class="product__body">
        <span class="eyebrow">${esc(m.category)}</span>
        <div class="product__top"><h3>${esc(m.name)}</h3><span class="product__price">${esc(m.price)}</span></div>
        <p>${esc(m.text)}</p>
        <span class="product__ship">WORLDWIDE SHIPPING</span>
        <a class="btn btn--outline" href="${href("contact/")}">Get launch updates</a>
      </div></article>`;
  }).join(""));
  $$(".product__media").forEach((media) => {
    const slides = $$("[data-slide]", media);
    $$("[data-m]", media).forEach((b) => b.addEventListener("click", () => {
      const i = (Number(media.dataset.i) + Number(b.dataset.m) + slides.length) % slides.length;
      media.dataset.i = i;
      slides.forEach((s, j) => s.classList.toggle("is-shown", j === i));
      $(".product__count", media).textContent = `${i + 1} / ${slides.length}`;
    }));
  });

  /* ---------- Verify outreach ---------- */
  // Live profile data comes from Lanyard (api.lanyard.rest), which only knows
  // members who have joined discord.gg/lanyard. Anyone else falls back to the
  // name, role and avatar set in config.js. Only verified team IDs are looked up,
  // so IDs of unknown accounts never leave the visitor's browser.
  const vForm = $("#verify-form");
  let vToken = 0;
  const STATUS = { online: "Online", idle: "Idle", dnd: "Do not disturb", offline: "Offline" };
  const created = (id) => new Date(Number((BigInt(id) >> 22n) + 1420070400000n));
  const defaultAvatar = (id) => `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(id) >> 22n) % 6n)}.png`;
  const activityText = (p) => {
    if (p.listening_to_spotify && p.spotify) return `Listening to ${p.spotify.song} by ${p.spotify.artist}`;
    const a = (p.activities || []).find((x) => x.type !== 4);
    const custom = (p.activities || []).find((x) => x.type === 4 && x.state);
    if (a) return `${["Playing", "Streaming", "Listening to", "Watching", "", "Competing in"][a.type] || "Playing"} ${a.name}`;
    return custom ? custom.state : "";
  };
  const profileCard = (m, live) => {
    const u = live && live.discord_user;
    const avatar = u && u.avatar
      ? `https://cdn.discordapp.com/avatars/${m.id}/${u.avatar}.${u.avatar.startsWith("a_") ? "gif" : "png"}?size=256`
      : m.avatar ? (/^https?:/.test(m.avatar) ? m.avatar : ROOT + m.avatar) : defaultAvatar(m.id);
    const display = (u && (u.global_name || u.username)) || m.name;
    const handle = (u && u.username) || m.username;
    const status = live ? live.discord_status : "";
    const act = live ? activityText(live) : "";
    const since = created(m.id).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    // Banner: Lanyard KV "banner" key (set by the member with .set banner <url>),
    // then the member's banner in config.js, then the studio banner (teamBanner),
    // then plain gold. A "#hex" value is a solid colour.
    const b = (live && live.kv && live.kv.banner) || m.banner || D.teamBanner || "";
    const bannerStyle = /^#[0-9a-f]{3,8}$/i.test(b) ? `background:${b}`
      : b ? `background-image:url('${esc(/^https?:/.test(b) ? b : ROOT + b)}');background-size:cover;background-position:center`
      : "";
    return `<div class="dprofile">
      <div class="dprofile__banner${b ? " has-banner" : ""}"${bannerStyle ? ` style="${bannerStyle}"` : ""}></div>
      <div class="dprofile__head">
        <div class="dprofile__avatar"><img src="${esc(avatar)}" alt="" onerror="this.src='${defaultAvatar(m.id)}'">${status ? `<span class="dprofile__dot dprofile__dot--${esc(status)}" title="${STATUS[status] || ""}"></span>` : ""}</div>
        <span class="dprofile__badge">&#10003; Verified</span>
      </div>
      <div class="dprofile__body">
        <h3>${esc(display)}</h3>
        ${handle ? `<p class="dprofile__handle">@${esc(handle)}</p>` : ""}
        ${act ? `<p class="dprofile__activity">${esc(act)}</p>` : ""}
        <dl class="dprofile__facts">
          <div><dt>ROLE</dt><dd>${esc(m.role)} at ${esc(S.name)}</dd></div>
          <div><dt>DISCORD MEMBER SINCE</dt><dd>${since}</dd></div>
          ${status ? `<div><dt>STATUS</dt><dd>${STATUS[status] || esc(status)}</dd></div>` : ""}
          <div><dt>USER ID</dt><dd>${esc(m.id)}</dd></div>
        </dl>
      </div>
    </div>`;
  };
  vForm && vForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = $("#discord-id").value.trim();
    const out = $("#verify-result");
    const token = ++vToken;
    out.className = "verify-result";
    if (!/^\d{15,21}$/.test(id)) { out.classList.add("is-bad"); out.innerHTML = "That doesn't look like a Discord user ID. IDs are 15 to 21 digits long."; return; }
    const m = D.team.find((t) => t.id === id);
    if (!m) {
      out.classList.add("is-bad");
      out.innerHTML = `<strong>Not verified.</strong> This account isn't on our team list. Don't share details or download anything, and report it to us on Discord.`;
      return;
    }
    out.classList.add("is-ok", "is-profile");
    out.innerHTML = profileCard(m, null);
    try {
      const r = await fetch(`https://api.lanyard.rest/v1/users/${id}`);
      const j = await r.json();
      if (token === vToken && j.success) out.innerHTML = profileCard(m, j.data);
    } catch (err) { /* keep the config-based card */ }
  });

  /* ---------- Counters + reveal on scroll ---------- */
  const count = (el) => {
    const end = Number(el.dataset.count), dec = Number(el.dataset.dec), suf = el.dataset.suffix, t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / 1800), v = end * (1 - Math.pow(1 - p, 3));
      el.textContent = v.toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("is-in");
    $$("[data-count]", e.target).forEach(count);
    io.unobserve(e.target);
  }), { threshold: .15 });
  $$(".reveal").forEach((el) => io.observe(el));
})();
