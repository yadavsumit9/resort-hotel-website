"use strict";
(() => {
  const $ = (s, el = document) => el.querySelector(s),
    $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const cfg = window.property;
  const panel = $("#panel"),
    content = $("#content"),
    form = $("#inquiry"),
    rail = $("#rail");
  const sections = $$(".chapter");
  const copy = window.localized || {};
  let lang = "en",
    media = null,
    slidesTimer,
    origin,
    type = "stay";
  const norm = (s) => s.trim().replace(/\s+/g, " ");
  const tr = (s) =>
    lang === "en" ? s : copy[norm(s)]?.[lang === "hi" ? 0 : 1] || s;
  const make = (tag, txt, cl) => {
    const el = document.createElement(tag);
    if (txt != null) el.textContent = txt;
    if (cl) el.className = cl;
    return el;
  };
  const btn = (txt, handler, cl) => {
    const el = make("button", tr(txt), cl);
    el.type = "button";
    el.onclick = handler;
    return el;
  };
  const external = (text, url) => {
    const a = make("a", tr(text), "button");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    return a;
  };
  const menuNames = [
    "Home",
    "About the property",
    "Rooms & cottages",
    "Room inclusions",
    "Guest services",
    "Day pass",
    "Dining",
    "Private dinner",
    "Pool & activities",
    "Nature & trekking",
    "Birdwatching",
    "Evening bonfire",
    "Nearby outings",
    "Seasons & packing",
    "Events",
    "Lawns & terraces",
    "Function hall",
    "Photo shoots",
    "Team outings",
    "Gallery",
    "Resort tour",
    "Google reviews",
    "Booking partners",
    "Location",
    "FAQs",
    "Booking enquiry",
    "Contact",
  ];
  const helperNames = [
    "Our hosts",
    "Morning rounds",
    "In the kitchen",
    "Wedding day",
    "After sunset",
  ];
  const gallery = $$('[data-action="photo"]').map((el) => [
    $("img", el).src,
    norm($("span", el).textContent),
  ]);
  const reels = $$('[data-action="reel"]').map((el, i) => [
    $("img", el).src,
    helperNames[i],
  ]);
  const tour = [
    "y0",
    "1",
    "cottage",
    "room",
    "y1",
    "day",
    "orchard",
    "night",
  ].map((id, i) => [
    "photos/" + id + ".webp",
    [
      "About the property",
      "Morning rounds",
      "Garden Cottage",
      "Courtyard Room",
      "The Verandah",
      "Pool & activities",
      "Garden terrace",
      "Pool at dusk",
    ][i],
  ]);
  // Only translated content is replaced. Input elements and guest drafts stay mounted.
  const texts = [],
    heads = [],
    labels = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode,
      el = node.parentElement;
    if (
      !norm(node.data) ||
      el.closest(
        "script,style,svg:not(.atlas),dialog,.lang,h2,.prompt,#party,#current",
      )
    )
      continue;
    texts.push([node, node.data]);
  }
  for (const el of $$("h2,.prompt"))
    heads.push([el, Array.from(el.childNodes), norm(el.textContent)]);
  for (const el of $$("[aria-label]"))
    labels.push([el, el.getAttribute("aria-label")]);
  function setLang(code) {
    const anchor =
      sections.filter((el) => el.getBoundingClientRect().top < 100).at(-1) ||
      sections[0];
    const before = anchor.getBoundingClientRect().top;
    lang = code;
    document.documentElement.lang = code === "en" ? "en-IN" : code;
    for (const [node, s] of texts)
      node.data = code === "en" ? s : s.replace(/\S[\s\S]*\S|\S/, tr(norm(s)));
    for (const [el, nodes, s] of heads) {
      if (code === "en") el.replaceChildren(...nodes);
      else el.textContent = tr(s);
    }
    for (const [el, s] of labels) el.setAttribute("aria-label", tr(s));
    for (const el of $$(".lang"))
      el.firstChild.data = { en: "EN", hi: "हिं", mr: "म" }[code] + " ";
    $$(".reelshots button").forEach((el, i) =>
      el.setAttribute("aria-label", tr(helperNames[i])),
    );
    $("#error").textContent = "";
    renderType(type);
    partyLabel();
    updateRail();
    if (anchor !== sections[0])
      window.scrollBy({
        top: anchor.getBoundingClientRect().top - before,
        behavior: "instant",
      });
    try {
      localStorage.setItem("aamvera.language", code);
    } catch {}
  }
  let lastFocus;
  function close() {
    if (panel.open) panel.close();
    clearInterval(slidesTimer);
    media = null;
    content.replaceChildren();
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }
  panel.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  panel.addEventListener("click", (e) => {
    if (e.target === panel) close();
  });
  function modal(title, cls = "") {
    if (!panel.open) lastFocus = document.activeElement;
    clearInterval(slidesTimer);
    media = null;
    content.replaceChildren();
    panel.className = cls;
    if (!cls.includes("media")) {
      content.append(make("p", cfg.name, "eyebrow"));
      const h = make("h2", tr(title));
      h.id = "panel-title";
      content.append(h);
    }
    if (!panel.open) panel.showModal();
    $(".close").focus();
    panel.scrollTop = 0;
  }
  function jump(id) {
    close();
    const el = document.getElementById(id);
    if (!el) return;
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "start" });
  }
  function info(title, body, cta, id) {
    modal(title);
    content.append(make("p", tr(body)));
    if (id) {
      const actions = make("div", null, "actions");
      actions.append(btn(cta, () => jump(id), "button"));
      content.append(actions);
    }
  }
  function menu() {
    modal("Explore Aamvera", "menu");
    const list = make("div", null, "options");
    for (const i of [
      0, 2, 4, 5, 6, 8, 9, 12, 14, 16, 19, 20, 21, 22, 23, 24, 25, 26,
    ]) {
      const link = make("a", tr(menuNames[i]));
      link.href = "#" + sections[i].id;
      link.addEventListener("click", () => close());
      list.append(link);
    }
    content.append(list);
  }
  function languagePanel() {
    modal("Choose language");
    const list = make("div", null, "options");
    for (const [code, title] of Object.entries({
      en: "English",
      hi: "हिंदी",
      mr: "मराठी",
    }))
      list.append(
        btn(title + (code === lang ? " ✓" : ""), () => {
          close();
          setLang(code);
        }),
      );
    content.append(list);
  }
  function showMedia(mode, index = 0) {
    const list = { tour, gallery, reels }[mode];
    modal("", mode === "reels" ? "media portrait" : "media");
    if (mode === "tour" && cfg.tour) {
      const video = make("video");
      video.controls = true;
      video.playsInline = true;
      video.src = cfg.tour;
      video.id = "panel-title";
      content.append(video);
      video.play().catch(() => {});
      return;
    }
    const img = make("img"),
      bar = make("div", null, "bar"),
      head = make("h2"),
      counter = make("small");
    head.id = "panel-title";
    const play = btn("Ⅱ", toggle),
      back = btn("←", () => step(-1)),
      next = btn("→", () => step(1));
    back.setAttribute("aria-label", tr("Previous"));
    next.setAttribute("aria-label", tr("Next"));
    let playing = false;
    function draw() {
      const [url, name] = list[index];
      img.src = url;
      img.alt = tr(name);
      head.textContent = tr(name);
      counter.textContent = index + 1 + " / " + list.length;
    }
    function toggle() {
      playing = !playing;
      clearInterval(slidesTimer);
      if (playing)
        slidesTimer = setInterval(() => {
          index = (index + 1) % list.length;
          draw();
        }, 3600);
      play.textContent = playing ? "Ⅱ" : "▶";
      play.setAttribute("aria-label", tr(playing ? "Pause" : "Play"));
    }
    function step(delta) {
      if (playing) toggle();
      index = (index + delta + list.length) % list.length;
      draw();
    }
    media = { step };
    img.addEventListener(
      "touchstart",
      (e) => (origin = e.changedTouches[0].clientX),
      { passive: true },
    );
    img.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - origin;
        if (Math.abs(dx) > 55) step(dx < 0 ? 1 : -1);
      },
      { passive: true },
    );
    bar.append(head, counter, back, play, next);
    content.append(img, bar);
    draw();
    play.textContent = "▶";
    play.setAttribute("aria-label", tr("Play"));
    if (
      mode === "tour" &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      toggle();
  }
  document.addEventListener("keydown", (e) => {
    if (!panel.open || !media) return;
    if (e.key === "ArrowLeft") media.step(-1);
    if (e.key === "ArrowRight") media.step(1);
  });
  const choices = {
    stay: [
      "Room preference",
      {
        any: "Any room",
        cottage: "Garden Cottage",
        courtyard: "Courtyard Room",
        packages: "Overnight packages",
      },
    ],
    day: ["Day pass", { day: "Day pass" }],
    dine: [
      "Meal",
      {
        breakfast: "Breakfast",
        lunch: "Lunch",
        dinner: "Dinner",
        private: "Private poolside dinner",
      },
    ],
    activity: [
      "Activity",
      {
        trek: "Guided trek",
        birds: "Birdwatching",
        fire: "Evening bonfire",
        outing: "Nearby outings",
        yoga: "Sunrise yoga",
        cycling: "Cycling",
        other: "Other",
      },
    ],
    event: [
      "Occasion",
      {
        wedding: "Wedding",
        lawn: "Orchard lawn",
        terrace: "Garden terrace",
        hall: "Function hall",
        shoot: "Photo shoots",
        team: "Team outings",
        family: "Family occasions",
        other: "Other",
      },
    ],
  };
  const drafts = {},
    counts = { adults: 2, children: 0, rooms: 1 };
  const localDate = () =>
    new Intl.DateTimeFormat("sv-SE", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      year: "numeric",
      month: "2-digit",
    }).format(new Date());
  function nextDay(date) {
    let dt = new Date(date + "T00:00:00Z");
    dt.setUTCDate(dt.getUTCDate() + 1);
    return dt.toISOString().slice(0, 10);
  }
  const numberSpec = {
    adults: ["Adults", 1, 99],
    children: ["Children", 0, 99],
    rooms: ["Rooms", 1, 99],
    guests: ["Guests", 1, 5000],
  };
  function numberField(k, value, prefix) {
    const [name, min, max] = numberSpec[k],
      label = make("label", null, "field"),
      input = make("input");
    Object.assign(input, {
      type: "number",
      inputMode: "numeric",
      value,
      min,
      max,
      step: 1,
      id: prefix + (k === "rooms" ? "roomCount" : k),
      required: true,
    });
    label.append(make("span", tr(name)), input);
    return label;
  }
  function partyLabel() {
    $("#party").textContent =
      +counts.adults +
      +counts.children +
      " " +
      tr("Guests") +
      " · " +
      counts.rooms +
      " " +
      tr("Rooms");
  }
  function editParty() {
    modal("Guests & rooms");
    const group = make("div", null, "partyform");
    Object.keys(counts).forEach((k) =>
      group.append(numberField(k, counts[k], "quick-")),
    );
    const actions = make("div", null, "actions");
    actions.append(
      btn(
        "Apply",
        () => {
          for (const input of $$("input", group))
            if (!input.reportValidity()) return;
          for (const k of Object.keys(counts)) {
            counts[k] = +$("#quick-" + (k === "rooms" ? "roomCount" : k)).value;
            if (type === "stay")
              $("#" + (k === "rooms" ? "roomCount" : k)).value = counts[k];
            else if (drafts.stay)
              drafts.stay[k === "rooms" ? "roomCount" : k] = String(counts[k]);
          }
          partyLabel();
          close();
        },
        "button",
      ),
    );
    content.append(group, actions);
  }
  let started = false;
  function saveDraft() {
    if (!started) return;
    const values = {};
    for (const input of $$("input,select,textarea", form))
      values[input.id] =
        input.type === "checkbox" ? input.checked : input.value;
    drafts[type] = values;
  }
  function limits() {
    const today = localDate();
    $("#arrival").min = $("#date").min = today;
    for (const [a, b] of [
      ["arrival", "departure"],
      ["date", "checkout"],
    ]) {
      const first = $("#" + a).value;
      $("#" + b).min = nextDay(
        first >= today && first < "9999-12-31" ? first : today,
      );
    }
    $("#date").disabled = $("#flex").checked;
    $("#checkout").disabled = type !== "stay" || $("#flex").checked;
  }
  function renderType(target, preferred) {
    saveDraft();
    type = target;
    started = true;
    const d = drafts[type] || {};
    const stay = type === "stay";
    const [heading, list] = choices[type];
    for (const tab of $$(".ftypes button"))
      tab.setAttribute("aria-pressed", String(type === tab.dataset.type));
    $("#error").textContent = "";
    $("#date-label").textContent = tr(stay ? "Check-in" : "Visit date");
    $("#leave").hidden = !stay;
    $("#preference").textContent = tr(heading);
    $("#choose").hidden = type === "day";
    $("#option").replaceChildren(
      ...Object.entries(list).map(([v, label]) => new Option(tr(label), v)),
    );
    $("#option").value = preferred || d.option || Object.keys(list)[0];
    $("#date").value = d.date ?? (stay ? $("#arrival").value : "");
    $("#checkout").value = stay ? (d.checkout ?? $("#departure").value) : "";
    $("#flex").checked = d.flex || false;
    $("#notes").value = d.notes ?? "";
    const fields = stay ? Object.keys(counts) : ["guests"];
    $("#partyFields").replaceChildren(
      ...fields.map((k) =>
        numberField(
          k,
          d[k === "rooms" ? "roomCount" : k] ?? counts[k] ?? 2,
          "",
        ),
      ),
    );
    limits();
  }
  function syncDates(source) {
    const fromQuick = source === "arrival" || source === "departure";
    if (!fromQuick && type !== "stay") {
      limits();
      return;
    }
    const a = $(fromQuick ? "#arrival" : "#date"),
      b = $(fromQuick ? "#departure" : "#checkout");
    if (
      (source === "date" || source === "arrival") &&
      b.value &&
      b.value <= a.value
    )
      b.value = "";
    if (fromQuick && type !== "stay") {
      drafts.stay = {
        ...drafts.stay,
        date: a.value,
        checkout: b.value,
        flex: false,
      };
    } else {
      $(fromQuick ? "#date" : "#arrival").value = a.value;
      $(fromQuick ? "#checkout" : "#departure").value = b.value;
      if (fromQuick) $("#flex").checked = false;
    }
    limits();
  }
  for (const id of ["arrival", "departure", "date", "checkout"])
    $("#" + id).onchange = () => syncDates(id);
  $("#flex").onchange = limits;
  form.addEventListener("input", (e) => {
    $("#error").textContent = "";
    if (
      type === "stay" &&
      ["adults", "children", "roomCount"].includes(e.target.id) &&
      e.target.validity.valid
    ) {
      counts[e.target.id === "roomCount" ? "rooms" : e.target.id] =
        +e.target.value;
      partyLabel();
    }
  });
  function review(e) {
    e.preventDefault();
    limits();
    const fail = (el, msg) => {
      $("#error").textContent = tr(msg);
      el.focus();
    };
    const name = $("#guest").value.trim();
    if (!name) return fail($("#guest"), "Please enter your name.");
    const stay = type === "stay",
      start = $("#date"),
      end = $("#checkout"),
      flex = $("#flex").checked;
    if (!flex && !start.checkValidity())
      return fail(start, "Choose today or a future date.");
    if (stay && !flex && !end.checkValidity())
      return fail(end, "Check-out must be after check-in.");
    const party = $$("#partyFields input");
    for (const n of party)
      if (!n.checkValidity()) return fail(n, "Check your guest count.");
    if (stay && +$("#roomCount").value > +$("#adults").value)
      return fail($("#roomCount"), "Choose at least one adult per room.");
    const dateStr = (v) =>
      new Intl.DateTimeFormat(lang + "-IN", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }).format(new Date(v + "T00:00:00Z"));
    const lines = [
      tr("Hello") + " " + cfg.name + "!",
      tr("Name") + " — " + name,
      tr("Visit") + " — " + $(".ftypes [aria-pressed=true]").textContent,
    ];
    if (type !== "day")
      lines.push(
        $("#preference").textContent +
          " — " +
          $("#option").selectedOptions[0].textContent,
      );
    lines.push(
      flex
        ? tr("My dates are flexible")
        : tr(stay ? "Check-in" : "Visit date") + " — " + dateStr(start.value),
    );
    if (stay && !flex) lines.push(tr("Check-out") + " — " + dateStr(end.value));
    for (const input of party)
      lines.push(
        tr(numberSpec[input.id === "roomCount" ? "rooms" : input.id][0]) +
          " — " +
          input.value,
      );
    if ($("#notes").value.trim())
      lines.push(tr("Requests") + " — " + $("#notes").value.trim());
    lines.push(tr("Please confirm availability and the total price."));
    const text = lines.join("\n");
    modal("Review your enquiry");
    const msg = make("div", text, "draft");
    const actions = make("div", null, "actions");
    const direct = !cfg.demo && /^\d{7,15}$/.test(cfg.whatsapp);
    content.append(
      msg,
      make(
        "p",
        tr(
          direct
            ? "Send the message in WhatsApp. Our team will reply."
            : "Demo only. No message has been sent. Choose your own recipient in WhatsApp.",
        ),
      ),
    );
    const wa =
      "https://wa.me/" +
      (direct ? cfg.whatsapp : "") +
      "?text=" +
      encodeURIComponent(text);
    const copyButton = btn("Copy message", async () => {
      try {
        await navigator.clipboard.writeText(text);
        copyButton.textContent = tr("Copied");
      } catch {
        const range = document.createRange();
        range.selectNodeContents(msg);
        const sel = getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        copyButton.textContent = tr("Select and copy");
      }
    });
    actions.append(
      external(direct ? "Continue to WhatsApp" : "Share via WhatsApp", wa),
      copyButton,
      btn("Edit", close),
    );
    content.append(actions);
  }
  form.onsubmit = review;
  function openDestination(key) {
    if (key === "whatsapp" && !cfg.whatsapp) {
      jump("enquire");
      $("#guest").focus({ preventScroll: true });
      return;
    }
    let dest = cfg.links[key];
    if (key === "email" && cfg.email) dest = "mailto:" + cfg.email;
    if (key === "call" && cfg.phone) dest = "tel:" + cfg.phone;
    if (key === "whatsapp" && cfg.whatsapp)
      dest = "https://wa.me/" + cfg.whatsapp;
    if (dest && /^(https:\/\/|tel:|mailto:)/.test(dest)) {
      if (dest.startsWith("https:"))
        window.open(dest, "_blank", "noopener,noreferrer");
      else location.href = dest;
      return;
    }
    const title = key.startsWith("mmt")
      ? "MakeMyTrip"
      : key.startsWith("goibibo")
        ? "Goibibo"
        : key === "instagram"
          ? "Instagram"
          : ["google", "write"].includes(key)
            ? "Google reviews"
            : "Contact reception";
    info(
      title,
      "The property has not supplied this contact or listing. You can still explore the demo.",
      key === "instagram" ? "Resort tour" : "Booking enquiry",
      key === "instagram" ? "films" : "enquire",
    );
  }
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest(
      "[data-action],[data-type],[data-enquire]",
    );
    if (!trigger) return;
    if (trigger.dataset.type) {
      renderType(trigger.dataset.type);
      return;
    }
    if (trigger.dataset.enquire) {
      renderType(...trigger.dataset.enquire.split(":"));
      return;
    }
    const key = trigger.dataset.action;
    switch (key) {
      case "menu":
        menu();
        break;
      case "languages":
        languagePanel();
        break;
      case "close":
        close();
        break;
      case "party":
        editParty();
        break;
      case "tour":
        showMedia("tour");
        break;
      case "photo":
        showMedia("gallery", $$("[data-action=photo]").indexOf(trigger));
        break;
      case "reel": {
        const n = $$("[data-action=reel]").indexOf(trigger);
        if (cfg.reels[n] && /^https:\/\//.test(cfg.reels[n]))
          window.open(cfg.reels[n], "_blank", "noopener,noreferrer");
        else showMedia("reels", n);
        break;
      }
      case "demo":
        info(
          "Demo property",
          "This is a design preview. Photos, services, prices and locations are illustrative. No reservations or payments are accepted.",
          "Explore rooms",
          "rooms",
        );
        break;
      case "privacy":
        info(
          "Privacy",
          "The form stays in this browser tab. We remember only your language on this device. A message is shared with WhatsApp only when you choose to open it. External sites have their own policies.",
        );
        break;
      case "terms":
        info(
          "Stay policies",
          "Requests are subject to availability. Confirm dates, total charges and cancellation terms with the property. For a partner booking, check your original itinerary.",
          "FAQs",
          "faq",
        );
        break;
      default:
        openDestination(key);
    }
  });
  function updateRail() {
    const i = Math.max(
      0,
      sections.findLastIndex(
        (el) => el.getBoundingClientRect().top <= innerHeight * 0.32,
      ),
    );
    const shown =
      scrollY > $(".mainphoto").offsetHeight &&
      $("#enquire").getBoundingClientRect().top > 90;
    rail.hidden = !shown;
    if (shown) {
      const txt = tr(menuNames[i]);
      if ($("#current").textContent !== txt) $("#current").textContent = txt;
      $("progress", rail).value =
        scrollY /
        Math.max(1, document.documentElement.scrollHeight - innerHeight);
    }
  }
  let pending = false;
  function tick() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        updateRail();
      });
    }
  }
  addEventListener("scroll", tick, { passive: true });
  addEventListener("resize", tick);
  if (!cfg.demo) $(".preview").hidden = true;
  let code = "en";
  try {
    code = localStorage.getItem("aamvera.language") || "en";
  } catch {}
  setLang(["hi", "mr"].includes(code) ? code : "en");
  if (
    "IntersectionObserver" in window &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.body.classList.add("motion");
    const io = new IntersectionObserver(
      (entries) => {
        for (const item of entries)
          if (item.isIntersecting) {
            item.target.classList.add("enter");
            io.unobserve(item.target);
          }
      },
      { threshold: 0, rootMargin: "0px 0px -3% 0px" },
    );
    $$(
      ".chapter:not(.start) h2,.chapter .scene,.chapter .pair article,.chapter .rooms article,.chapter .mosaic,.chapter .reelshots,.chapter .venues,.chapter .activitylist,.chapter .form",
    ).forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) io.observe(el);
    });
  }
})();
