(() => {
  const root = document.querySelector(".ratings"),
    cfg = window.property;
  const get = (s) => root.querySelector(s),
    track = get(".ratings-track"),
    view = get(".ratings-window");
  const items = window.reviewPlatforms
    .map((p, index) => ({ ...p, index, url: cfg.links[p.key] }))
    .filter((p) => cfg.demo || /^https:\/\//.test(p.url));
  if (!items.length) return;
  root.hidden = false;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = motion.matches,
    hover = false,
    visible = false,
    drag = null,
    suppress = false,
    offset = 0,
    step = 0,
    frame = 0,
    last = 0;
  const lang = (en, hi, mr) =>
    ({ hi, mr })[document.documentElement.lang] || en;
  function render() {
    const accent = document.createElement("em");
    accent.textContent = lang("our guests.", "की पसंद", "पसंती");
    get("h2").replaceChildren(
      lang("Loved by ", "मेहमानों ", "पाहुण्यांची "),
      accent,
    );
    track.replaceChildren();
    for (const p of items) {
      const a = document.createElement("a");
      a.className = "rating";
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.draggable = false;
      const verified = /^https:\/\//.test(p.url);
      a.href = verified
        ? p.url
        : "https://www.google.com/search?q=" +
          encodeURIComponent(
            (p.key === "google" ? "" : "site:" + p.domain + " ") +
              cfg.name +
              " reviews",
          );
      const score = verified && !cfg.demo ? p.score : null;
      const rated = Number.isFinite(score) && score > 0 && score <= p.scale;
      const action = verified
        ? lang("Open listing", "विवरण खोलें", "तपशील उघडा")
        : lang("Search for reviews", "समीक्षाएँ खोजें", "अभिप्राय शोधा");
      a.title = action + " · " + p.name;
      a.setAttribute(
        "aria-label",
        [p.name, rated ? score + "/" + p.scale : "", action]
          .filter(Boolean)
          .join(", "),
      );
      a.style.setProperty("--logo", p.index * 25 + "%");
      a.innerHTML = '<span class="rating-logo"></span>';
      if (rated) {
        a.innerHTML +=
          '<span class="rating-score"><span class="rating-stars">' +
          "<i></i>".repeat(5) +
          "</span>" +
          score.toFixed(1) +
          " / " +
          p.scale +
          "</span>";
      }
      a.querySelectorAll(".rating-stars i").forEach((star, i) =>
        star.style.setProperty(
          "--amount",
          Math.min(100, Math.max(0, ((score * 5) / p.scale - i) * 100)) + "%",
        ),
      );
      track.append(a);
    }
    // Keep one keyboard-accessible set. Copies fill the seam during swipes.
    for (let n = 0; n < Math.ceil(5 / items.length); n++)
      for (const a of Array.from(track.children).slice(0, items.length)) {
        const copy = a.cloneNode(true);
        copy.tabIndex = -1;
        copy.setAttribute("aria-hidden", "true");
        track.append(copy);
      }
    measure();
  }
  function paint() {
    const length = items.length * step;
    if (!length) return;
    offset = ((offset % length) + length) % length;
    track.style.transform = "translate3d(" + -offset + "px,0,0)";
  }
  function measure() {
    const width = track.firstElementChild.getBoundingClientRect().width;
    offset = step ? (offset / step) * width : 0;
    step = width;
    paint();
  }
  // Move 24 CSS pixels per second. Cap long frames to avoid jumps after a stall.
  function tick(now) {
    offset += Math.max(0, Math.min(now - last, 50)) * 0.024;
    last = now;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (
      visible &&
      !paused &&
      !hover &&
      !drag &&
      !document.hidden &&
      !track.matches(":has(:focus-visible)") &&
      !document.querySelector("dialog[open]")
    ) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  view.onpointerenter = (e) => {
    hover = e.pointerType === "mouse";
    sync();
  };
  view.onpointerleave = () => {
    hover = false;
    sync();
  };
  view.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    suppress = false;
    drag = { x: e.clientX, from: offset };
    sync();
  };
  view.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return;
    const dx = e.clientX - drag.x;
    if (!suppress && Math.abs(dx) < 7) return;
    suppress = true;
    view.setPointerCapture(e.pointerId);
    offset = drag.from - dx;
    paint();
  };
  window.addEventListener("pointerup", endDrag);
  view.onpointercancel = endDrag;
  function endDrag() {
    if (!drag) return;
    drag = null;
    sync();
  }
  view.addEventListener(
    "click",
    (e) => {
      if (suppress && e.detail) e.preventDefault();
      suppress = false;
    },
    true,
  );
  track.onfocusin = (e) => {
    if (e.target.matches(":focus-visible")) {
      view.scrollLeft = 0;
      const index = Array.from(track.children).indexOf(e.target);
      const columns = Math.round(view.clientWidth / step);
      offset = Math.max(0, Math.min(index, items.length - columns)) * step;
      paint();
    }
    sync();
  };
  track.onfocusout = () => requestAnimationFrame(sync);
  motion.onchange = () => {
    paused = motion.matches;
    sync();
  };
  document.addEventListener("visibilitychange", sync);
  render();
  new ResizeObserver(measure).observe(view);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  }).observe(view);
  new MutationObserver(render).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  new MutationObserver(sync).observe(document.querySelector("dialog"), {
    attributes: true,
    attributeFilter: ["open"],
  });
})();
