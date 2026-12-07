/* =========================================================
   EduRise — 100 Seats landing page
   Everything you might need to change lives in CONFIG.
   ========================================================= */
(function () {
  "use strict";

  const CONFIG = {
    // Checkout. The giving-level cards link here. The Donate buttons scroll to the giving levels.
    donateUrl: "https://edurise.madinah.com/donation-form/gaza/#donate",
    // If the checkout can pre-fill an amount from the URL, put the parameter name here (e.g. "amount").
    amountParam: "",

    // Fundraising maths
    goal: 20800,          // USD
    seatPrice: 208,       // USD per seat (4 years of lessons)
    seats: 100,

    // Progress. Edit data/progress.json, or let the platform print
    // <script>window.EDURISE_PROGRESS = { raised: 1300, supporters: 3 }</script> before this file.
    progressUrl: "data/progress.json",
    raised: 1300,         // fallback if progressUrl can't be read
    supporters: 3,

    // FAQ "Facebook page" link. Leave empty to show the words without a link.
    facebookUrl: "",

    // Videos. YouTube: give the id. Google Drive: give the file id.
    videos: {
      yahia:    { type: "drive",   id: "1XNmfHT_9SZ-stnsl9lWvdYPcFSz7Qqwd", vertical: true, title: "Yahia introduces his EduRise fundraiser" },
      film:     { type: "youtube", id: "Uh4jQBc7tQ0", title: "Education in Palestine: What the next year and decade could hold — Fawwaz Aminuddin" },
      chambers: { type: "youtube", id: "6IFv08KRCWc", vertical: true, title: "Yusuf Chambers, iERA Co-Founder" },
      shibly:   { type: "youtube", id: "9Z6HzYRSYM8", vertical: true, title: "Hassan Shibly, Esq., Muslim Legal" },
      vawda:    { type: "youtube", id: "9elRQY6Y3Os", vertical: true, title: "Khalid Vawda, Social Intifada" },
    },
  };

  // Without IntersectionObserver the CSS safety net keeps every section visible.
  if (!("IntersectionObserver" in window)) return;
  document.documentElement.classList.add("js-on");

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const usd = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- entrance ---------- */
  const go = () => root.classList.add("ready");
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]).then(go);
  } else go();

  /* ---------- header ---------- */
  const nav = $("[data-nav]");
  const onNav = () => nav && nav.classList.toggle("is-solid", window.scrollY > 24);
  onNav();
  window.addEventListener("scroll", onNav, { passive: true });

  /* ---------- donate links ---------- */
  const donateHref = (amount) => {
    if (!CONFIG.donateUrl) return "#give";
    if (!amount || !CONFIG.amountParam) return CONFIG.donateUrl;
    const u = new URL(CONFIG.donateUrl, location.href);
    u.searchParams.set(CONFIG.amountParam, amount);
    return u.toString();
  };
  $$("[data-donate][data-amount]").forEach((a) => { a.href = donateHref(a.dataset.amount); });

  /* ---------- facebook link ---------- */
  $$("[data-facebook]").forEach((a) => {
    if (CONFIG.facebookUrl) { a.href = CONFIG.facebookUrl; a.target = "_blank"; a.rel = "noopener"; }
    else a.replaceWith(document.createTextNode(a.textContent));
  });

  /* ---------- reveal on scroll ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); revealIO.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  $$("[data-reveal], .ledger").forEach((el) => revealIO.observe(el));

  /* ---------- progress, bars and the 100 seats ---------- */
  const seatWrap = $("[data-seats]");
  const seatEls = [];
  if (seatWrap) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < CONFIG.seats; i++) { const s = document.createElement("i"); seatEls.push(s); frag.appendChild(s); }
    seatWrap.appendChild(frag);
  }
  let seatsShown = 0;
  let seatsTarget = 0;
  let seatsVisible = false;
  let seatTimer = 0;

  const fillSeats = () => {
    clearTimeout(seatTimer);
    const markNext = () => seatEls.forEach((s, i) => s.classList.toggle("next", i === seatsTarget && seatsTarget < CONFIG.seats));
    seatEls.forEach((s) => s.classList.remove("next"));
    if (reduced || !seatsVisible) {
      if (reduced) { seatEls.forEach((s, i) => s.classList.toggle("on", i < seatsTarget)); seatsShown = seatsTarget; markNext(); }
      return;
    }
    const step = () => {
      if (seatsShown < seatsTarget) {
        const s = seatEls[seatsShown++];
        s.classList.remove("next"); s.classList.add("on", "pop");
        setTimeout(() => s.classList.remove("pop"), 260);
        seatTimer = setTimeout(step, Math.max(24, 140 - seatsTarget * 2));
      } else if (seatsShown > seatsTarget) {
        seatEls[--seatsShown].classList.remove("on");
        seatTimer = setTimeout(step, 20);
      } else {
        markNext();
      }
    };
    step();
  };

  const render = (raised, supporters) => {
    raised = Math.max(0, Number(raised) || 0);
    const pct = CONFIG.goal ? (raised / CONFIG.goal) * 100 : 0;
    const pctTxt = (Math.round(pct * 100) / 100).toLocaleString("en-US", { maximumFractionDigits: 2 }) + "%";
    seatsTarget = clamp(Math.floor(raised / CONFIG.seatPrice), 0, CONFIG.seats);
    $$("[data-raised]").forEach((el) => (el.textContent = usd(raised)));
    $$("[data-goal]").forEach((el) => (el.textContent = usd(CONFIG.goal)));
    $$("[data-pct]").forEach((el) => (el.textContent = pctTxt));
    $$("[data-seats-funded]").forEach((el) => (el.textContent = seatsTarget));
    if (supporters != null) $$("[data-supporters]").forEach((el) => (el.textContent = Number(supporters).toLocaleString("en-US")));
    $$("[data-bar]").forEach((b) => {
      b.style.setProperty("--p", clamp(pct, 0, 100) + "%");
      if (b.getAttribute("role") === "progressbar") {
        b.setAttribute("aria-valuenow", String(Math.round(clamp(pct, 0, 100))));
        b.setAttribute("aria-valuetext", usd(raised) + " raised of " + usd(CONFIG.goal));
      }
    });
    fillSeats();
  };

  const barIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); barIO.unobserve(e.target); } });
  }, { threshold: 0.2 });
  $$("[data-bar]").forEach((b) => barIO.observe(b));
  if (seatWrap) {
    new IntersectionObserver((entries, io) => {
      if (entries[0].isIntersecting) { seatsVisible = true; setTimeout(fillSeats, 250); io.disconnect(); }
    }, { threshold: 0.3 }).observe(seatWrap);
  }

  const pre = window.EDURISE_PROGRESS;
  render(pre ? pre.raised : CONFIG.raised, pre ? pre.supporters : CONFIG.supporters);
  const pull = async () => {
    if (pre || !CONFIG.progressUrl) return;
    try {
      const r = await fetch(CONFIG.progressUrl + (CONFIG.progressUrl.includes("?") ? "&" : "?") + "t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return;
      const d = await r.json();
      if (typeof d.raised === "number") render(d.raised, d.supporters);
    } catch (_) { /* keep fallback */ }
  };
  pull();
  setInterval(pull, 60000);

  /* ---------- count-up numbers ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target;
      const to = Number(el.dataset.count);
      const sfx = el.dataset.suffix || "";
      const fmt = (v) => (el.dataset.format === "int" ? Math.round(v).toLocaleString("en-US") : String(Math.round(v))) + sfx;
      if (reduced) { el.textContent = fmt(to); return; }
      const dur = to > 100 ? 1800 : 1000;
      const t0 = performance.now();
      const tick = (t) => {
        const p = clamp((t - t0) / dur, 0, 1);
        const eased = 1 - Math.pow(2, -10 * p);
        el.textContent = fmt(p >= 1 ? to : to * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = fmt(0);
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- word-by-word reading highlight ---------- */
  const wordBlocks = $$("[data-words]").map((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    words.forEach((w, i) => {
      const s = document.createElement("span");
      s.className = "w";
      s.textContent = w;
      el.appendChild(s);
      if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return { el, spans: $$(".w", el) };
  });

  /* ---------- parallax ---------- */
  const parallax = $$("[data-parallax]").map((el) => ({ el, k: Number(el.dataset.parallax) || 0 }));

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const vh = window.innerHeight;
      wordBlocks.forEach(({ el, spans }) => {
        if (reduced) { spans.forEach((s) => s.classList.add("on")); return; }
        const r = el.getBoundingClientRect();
        const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3), 0, 1);
        const n = Math.round(p * spans.length);
        spans.forEach((s, i) => s.classList.toggle("on", i < n));
      });
      if (!reduced) {
        parallax.forEach(({ el, k }) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -200 || r.top > vh + 200) return;
          const off = (r.top + r.height / 2 - vh / 2) * k;
          el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
        });
      }
    });
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------- marquee ---------- */
  $$("[data-marquee]").forEach((track) => {
    const row = track.firstElementChild;
    if (!row) return;
    const clone = row.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    track.appendChild(clone);
    const setDur = () => track.style.setProperty("--marquee-dur", Math.max(30, row.offsetWidth / 45) + "s");
    setDur();
    window.addEventListener("resize", setDur);
    if (!reduced) track.classList.add("is-running");
    const btn = track.parentElement.querySelector("[data-marquee-toggle]");
    if (btn) btn.addEventListener("click", () => {
      const paused = track.classList.toggle("is-paused");
      btn.setAttribute("aria-pressed", String(paused));
      btn.setAttribute("aria-label", paused ? "Play the moving text" : "Pause the moving text");
    });
  });

  /* ---------- children rail arrows ---------- */
  const rail = $("[data-rail]");
  const prev = $("[data-rail-prev]");
  const next = $("[data-rail-next]");
  if (rail && prev && next) {
    const stepSize = () => { const c = rail.querySelector(".kid"); return c ? c.getBoundingClientRect().width + 16 : 320; };
    prev.addEventListener("click", () => rail.scrollBy({ left: -stepSize(), behavior: reduced ? "auto" : "smooth" }));
    next.addEventListener("click", () => rail.scrollBy({ left: stepSize(), behavior: reduced ? "auto" : "smooth" }));
    const upd = () => {
      prev.disabled = rail.scrollLeft < 8;
      next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
    };
    rail.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    upd();
  }

  /* ---------- media dialog (video + images) ---------- */
  const modal = $("[data-modal]");
  const stage = $("[data-modal-stage]");
  const cap = $("[data-modal-cap]");
  let lastFocus = null;
  const openModal = (build, caption) => {
    if (!modal) return;
    lastFocus = document.activeElement;
    stage.className = "modal__stage";
    stage.innerHTML = "";
    build(stage);
    cap.textContent = caption || "";
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
    document.body.style.overflow = "hidden";
  };
  const cleanup = () => {
    stage.innerHTML = "";
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  };
  const closeModal = () => {
    if (!modal) return;
    if (modal.open && typeof modal.close === "function") modal.close();
    else { modal.removeAttribute("open"); cleanup(); }
  };
  if (modal) {
    modal.addEventListener("close", cleanup);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.hasAttribute("open") && typeof modal.showModal !== "function") closeModal(); });
    $("[data-modal-close]").addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  }

  const embedUrl = (v) => v.type === "drive"
    ? `https://drive.google.com/file/d/${v.id}/preview`
    : `https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1&modestbranding=1`;

  $$("[data-video]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const v = CONFIG.videos[btn.dataset.video];
      if (!v) return;
      openModal((st) => {
        if (v.vertical) st.classList.add("is-vertical");
        const f = document.createElement("iframe");
        f.src = embedUrl(v);
        f.title = v.title;
        f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        f.allowFullscreen = true;
        st.appendChild(f);
      }, v.title);
    });
  });

  $$("[data-lightbox]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const img = btn.querySelector("img");
      openModal((st) => {
        st.classList.add("is-image");
        const i = document.createElement("img");
        i.src = btn.dataset.lightbox;
        i.alt = img ? img.alt : "";
        st.appendChild(i);
      }, btn.dataset.caption);
    });
  });

  /* ---------- share ---------- */
  const pageUrl = location.origin + location.pathname;
  const shareText = "100 Seats. 100 Dreams. 100 Futures We Cannot Give Up On. Help fill 100 seats in a new EduRise school in Gaza:";
  const shareLinks = {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(shareText + " " + pageUrl)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`,
    x: `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`,
  };
  const shareMsg = $("[data-share-msg]");
  $$("[data-share]").forEach((b) => {
    const k = b.dataset.share;
    if (shareLinks[k]) { b.href = shareLinks[k]; return; }
    if (k === "copy") {
      b.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(pageUrl); if (shareMsg) shareMsg.textContent = "Link copied. JazakAllahu khayran for sharing."; }
        catch (_) { if (shareMsg) shareMsg.textContent = pageUrl; }
      });
    }
  });

  /* ---------- sticky mobile donate bar ---------- */
  const dock = $("[data-dock]");
  if (dock) {
    const hero = $(".hero");
    const blockers = [$("#give"), $(".close"), $(".foot")].filter(Boolean);
    let pastHero = false;
    const blocked = new Set();
    const upd = () => {
      const show = pastHero && blocked.size === 0;
      dock.classList.toggle("show", show);
      root.classList.toggle("dock-on", show);
      dock.setAttribute("aria-hidden", show ? "false" : "true");
      $$("a", dock).forEach((a) => (a.tabIndex = show ? 0 : -1));
    };
    new IntersectionObserver((es) => { pastHero = !es[0].isIntersecting; upd(); }, { rootMargin: "0px 0px -40% 0px" }).observe(hero);
    const bio = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? blocked.add(e.target) : blocked.delete(e.target)));
      upd();
    });
    blockers.forEach((b) => bio.observe(b));
  }

  /* ---------- CTA ripple ---------- */
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn--cta");
    if (!b || reduced) return;
    const r = b.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement("span");
    s.className = "ripple";
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    b.appendChild(s);
    setTimeout(() => s.remove(), 700);
  });
})();
