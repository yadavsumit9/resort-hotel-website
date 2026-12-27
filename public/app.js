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
    "Room amenities",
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
    "Visit enquiry",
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
  // A small, manually controlled strip of stories. Keep the originals in
  // their original order so each story always opens the right media.
  let firstStory = 0;
  const storyCards = $$(".reelshots figure");
  function drawStories() {
    storyCards.forEach((card, position) => {
      const i = (firstStory + position) % reels.length;
      const image = $("img", card);
      if (image.src !== reels[i][0]) image.src = reels[i][0];
      const button = $("button", card);
      button.dataset.story = String(i);
      button.setAttribute("aria-label", tr(helperNames[i]));
      $("figcaption", card).textContent = tr(helperNames[i]);
    });
  }
  for (const b of $$("[data-turn]"))
    b.onclick = () => {
      firstStory =
        (firstStory + Number(b.dataset.turn) + reels.length) % reels.length;
      drawStories();
    };
  function swipe(el, step) {
    let point;
    el.addEventListener(
      "touchstart",
      (e) => {
        point = e.touches.length === 1 ? e.touches[0] : null;
      },
      { passive: true },
    );
    el.addEventListener(
      "touchend",
      (e) => {
        if (!point) return;
        const d = e.changedTouches[0].clientX - point.clientX;
        const y = e.changedTouches[0].clientY - point.clientY;
        if (Math.abs(d) > 52 && Math.abs(d) > 1.7 * Math.abs(y))
          step(d < 0 ? 1 : -1);
        point = null;
      },
      { passive: true },
    );
  }
  swipe($(".reelshots"), (delta) =>
    $('.turn [data-turn="' + delta + '"]').click(),
  );
  swipe($(".mainphoto"), (delta) =>
    $('.pager [data-frame="' + delta + '"]').click(),
  );
  // Pair the day's selectable schedule and activity list with their own photos.
  const hours = $$("[data-hour]"),
    dayPhotos = $$(".daygrid img");
  for (const choice of hours)
    choice.onclick = () => {
      hours.forEach((b, i) => {
        b.setAttribute("aria-pressed", String(b === choice));
        dayPhotos[i].hidden = b !== choice;
      });
      $("#day-caption").textContent = norm(choice.textContent);
    };
  const activities = $$("[data-leisure]"),
    scenes = $$(".leisure .feature img");
  for (const choice of activities)
    choice.onclick = () => {
      const wasOpen = choice.getAttribute("aria-expanded") === "true";
      activities.forEach((b, i) => {
        const selected = b === choice;
        b.setAttribute("aria-expanded", String(selected && !wasOpen));
        document.getElementById(b.getAttribute("aria-controls")).hidden =
          !selected || wasOpen;
        scenes[i].hidden = !selected;
      });
    };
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
        "script,style,svg:not(.atlas),dialog,.lang,h2,.prompt,.pager,.other-photo,.stay-bar,.signaturelink,.mark",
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
      sections
        .filter((el) => !el.hidden && el.getBoundingClientRect().top < 100)
        .at(-1) || sections[0];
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
    drawStories();
    $("#error").textContent = "";
    $("#contact-error").textContent = "";
    renderType(type);
    updateRail();
    if (anchor !== sections[0])
      window.scrollBy({
        top: anchor.getBoundingClientRect().top - before,
        behavior: "instant",
      });
    try {
      localStorage.setItem("paresh.language", code);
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
    modal("Explore Paresh Holiday Resort", "menu");
    const list = make("div", null, "options");
    for (const [title, start, end] of [
      ["Stays", 0, 5],
      ["Food & leisure", 6, 8],
      ["Outdoors", 9, 13],
      ["Events", 14, 18],
      ["Photos & reviews", 19, 22],
      ["Plan your visit", 23, 26],
    ]) {
      const group = make("div");
      group.append(make("h3", tr(title)));
      for (let i = start; i <= end; i++) {
        const link = make("a", tr(menuNames[i]));
        link.href = "#" + sections[i].id;
        link.onclick = (e) => {
          e.preventDefault();
          close();
          navigate(sections[i].id);
        };
        group.append(link);
      }
      list.append(group);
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
        packages: "Ways to stay",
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
  function numberField(k, value) {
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
      id: k === "rooms" ? "roomCount" : k,
      required: true,
    });
    input.setAttribute("aria-describedby", "error");
    label.append(make("span", tr(name)), input);
    return label;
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
    $("#date").min = today;
    const first = $("#date").value;
    $("#checkout").min = nextDay(
      first >= today && first < "9999-12-31" ? first : today,
    );
    $("#date").disabled = $("#flex").checked;
    $("#checkout").disabled = type !== "stay" || $("#flex").checked;
  }
  function dateStr(v) {
    return new Intl.DateTimeFormat(lang + "-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(new Date(v + "T00:00:00Z"));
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
    $("#date").value = d.date || "";
    $("#checkout").value = stay ? d.checkout || "" : "";
    $("#time-wrap").hidden = stay || type === "day";
    $("#visit-time").value = d["visit-time"] || "";
    $$("[aria-invalid]", form).forEach((el) =>
      el.removeAttribute("aria-invalid"),
    );
    $("#flex").checked = d.flex || false;
    $("#notes").value = d.notes ?? "";
    const fields = stay ? Object.keys(counts) : ["guests"];
    $("#partyFields").replaceChildren(
      ...fields.map((k) =>
        numberField(k, d[k === "rooms" ? "roomCount" : k] ?? counts[k] ?? 2),
      ),
    );
    limits();
    updateStayBar();
  }
  // The quick controls edit the same stay draft as the full enquiry.
  // Closing a dialog discards its unapplied edits and leaves other visit types alone.
  function stayValues() {
    if (type !== "stay") return drafts.stay || {};
    return Object.fromEntries(
      ["date", "checkout", "adults", "children", "roomCount", "flex"].map(
        (key) => {
          const input = document.getElementById(key);
          return [key, key === "flex" ? input.checked : input.value];
        },
      ),
    );
  }

  function updateStayBar() {
    const stay = stayValues();
    const shortDate = (v) =>
      new Intl.DateTimeFormat(lang + "-IN", {
        timeZone: "UTC",
        month: "short",
        day: "numeric",
      }).format(new Date(v + "T00:00:00Z"));
    const dates = $("#stay-dates span");
    dates.textContent = stay.flex
      ? tr("Flexible")
      : stay.date && stay.checkout
        ? shortDate(stay.date) + " – " + shortDate(stay.checkout)
        : tr("Check-in – Check-out");
    const count =
      (Number(stay.adults) || counts.adults) + (Number(stay.children) || 0);
    const rooms = Number(stay.roomCount) || counts.rooms;
    $("#stay-party span").textContent =
      count +
      " " +
      tr(count === 1 ? "Guest" : "Guests") +
      " · " +
      rooms +
      " " +
      tr(rooms === 1 ? "Room" : "Rooms");
  }
  function applyStay(values) {
    if (type === "stay") {
      for (const [key, value] of Object.entries(values)) {
        const input = document.getElementById(key);
        if (key === "flex") input.checked = value;
        else input.value = value;
        input.removeAttribute("aria-invalid");
      }
      $("#error").textContent = "";
      limits();
    } else {
      drafts.stay = { ...drafts.stay, ...values };
    }
    updateStayBar();
    close();
  }
  function openStayEditor(title) {
    modal(title, "stay-editor");
    const editor = make("form");
    editor.noValidate = true;
    const fields = make("div", null, "stay-fields");
    const error = make("p");
    error.id = "stay-error";
    error.setAttribute("role", "alert");
    const submit = make("button", tr("Apply"), "button");
    submit.type = "submit";
    editor.append(fields, error, submit);
    content.append(editor);
    const fail = (el, why) => {
      error.textContent = tr(why);
      el.setAttribute("aria-invalid", "true");
      el.focus();
    };
    editor.oninput = () => {
      error.textContent = "";
      $$("[aria-invalid]", editor).forEach((el) =>
        el.removeAttribute("aria-invalid"),
      );
    };
    return { editor, fields, fail };
  }

  $("#stay-dates").onclick = () => {
    const d = stayValues();
    const { editor, fields, fail } = openStayEditor("Choose dates");
    const dateInput = (label, id, value) => {
      const group = make("label", null, "field");
      const input = make("input");
      Object.assign(input, {
        id,
        type: "date",
        value: value || "",
        required: true,
        max: "9999-12-31",
      });
      input.setAttribute("aria-describedby", "stay-error");
      group.append(make("span", tr(label)), input);
      fields.append(group);
      return input;
    };
    const start = dateInput("Check-in", "stay-start", d.date);
    const end = dateInput("Check-out", "stay-end", d.checkout);
    const flexLabel = make("label", null, "flexible");
    const flexible = make("input");
    Object.assign(flexible, {
      type: "checkbox",
      checked: !!d.flex,
      id: "stay-flex",
    });
    flexLabel.append(flexible, make("span", tr("My dates are flexible")));
    fields.append(flexLabel);
    start.max = "9999-12-30";
    const sync = () => {
      start.min = localDate();
      end.min = nextDay(
        start.value >= start.min && start.value <= start.max
          ? start.value
          : start.min,
      );
      start.disabled = end.disabled = flexible.checked;
    };
    sync();
    flexible.onchange = sync;
    start.onchange = () => {
      sync();
      if (end.value && end.value < end.min) end.value = "";
    };
    editor.onsubmit = (e) => {
      e.preventDefault();
      sync();
      if (!start.checkValidity())
        return fail(start, "Choose today or a future date.");
      if (!end.checkValidity())
        return fail(end, "Check-out must be after check-in.");
      applyStay({
        date: start.value,
        checkout: end.value,
        flex: flexible.checked,
      });
    };
    (flexible.checked ? flexible : start).focus();
  };

  $("#stay-party").onclick = () => {
    const d = stayValues(),
      { editor, fields, fail } = openStayEditor("Guests & rooms");
    const values = {};
    for (const [key, initial] of Object.entries(counts)) {
      const field = key === "rooms" ? "roomCount" : key;
      const [name, min, max] = numberSpec[key];
      const row = make("div", null, "count-row");
      const input = make("input");
      Object.assign(input, {
        id: "stay-" + key,
        type: "number",
        inputMode: "numeric",
        min,
        max,
        required: true,
        value: d[field] ?? initial,
      });
      input.setAttribute("aria-describedby", "stay-error");
      values[field] = input;
      const label = make("label", tr(name));
      label.htmlFor = input.id;
      const step = (delta) => {
        const button = btn(delta === 1 ? "+" : "−", () => {
          if (delta === 1) input.stepUp();
          else input.stepDown();
          input.dispatchEvent(new Event("input", { bubbles: true }));
        });
        button.setAttribute(
          "aria-label",
          tr(delta === 1 ? "Increase" : "Decrease") + " " + tr(name),
        );
        return button;
      };
      const less = step(-1),
        more = step(1);
      input.oninput = () => {
        less.disabled = input.valueAsNumber <= min;
        more.disabled = input.valueAsNumber >= max;
      };
      input.oninput();
      row.append(label, less, input, more);
      fields.append(row);
    }
    editor.onsubmit = (e) => {
      e.preventDefault();
      for (const input of Object.values(values))
        if (!input.checkValidity())
          return fail(input, "Check your guest count.");
      if (+values.roomCount.value > +values.adults.value)
        return fail(values.roomCount, "Choose at least one adult per room.");
      applyStay(
        Object.fromEntries(
          Object.entries(values).map(([k, input]) => [k, input.value]),
        ),
      );
    };
  };
  form.addEventListener("input", (e) => {
    if (
      type === "stay" &&
      e.target.matches("#date,#checkout,#flex,#partyFields input")
    )
      updateStayBar();
  });
  $("#date").onchange = () => {
    if ($("#checkout").value && $("#checkout").value <= $("#date").value)
      $("#checkout").value = "";
    limits();
    updateStayBar();
  };
  $("#flex").onchange = () => {
    $("#date").removeAttribute("aria-invalid");
    $("#checkout").removeAttribute("aria-invalid");
    limits();
  };
  form.addEventListener("input", (e) => {
    $("#error").textContent = "";
    e.target.removeAttribute("aria-invalid");
  });
  function review(e) {
    e.preventDefault();
    limits();
    const fail = (el, msg) => {
      $("#error").textContent = tr(msg);
      el.setAttribute("aria-invalid", "true");
      el.focus();
    };
    $$("#inquiry [aria-invalid]").forEach((el) =>
      el.removeAttribute("aria-invalid"),
    );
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
    if (!$("#time-wrap").hidden && !$("#visit-time").checkValidity())
      return fail($("#visit-time"), "Choose a valid time or leave it blank.");
    const party = $$("#partyFields input");
    for (const n of party)
      if (!n.checkValidity()) return fail(n, "Check your guest count.");
    if (stay && +$("#roomCount").value > +$("#adults").value)
      return fail($("#roomCount"), "Choose at least one adult per room.");
    const lines = [
      tr("Hello") + " " + cfg.name + "!",
      tr("Name") + " — " + name,
      tr("Visit") + " — " + norm($(".ftypes [aria-pressed=true]").textContent),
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
    if (!$("#time-wrap").hidden && $("#visit-time").value)
      lines.push(tr("Preferred time") + " — " + $("#visit-time").value);
    for (const input of party)
      lines.push(
        tr(numberSpec[input.id === "roomCount" ? "rooms" : input.id][0]) +
          " — " +
          input.value,
      );
    if ($("#notes").value.trim())
      lines.push(tr("Requests") + " — " + $("#notes").value.trim());
    lines.push(tr("Please let me know what’s available for my visit."));
    present(lines, "Review your enquiry");
  }
  const question = $("#question");
  question.oninput = (e) => {
    $("#contact-error").textContent = "";
    e.target.removeAttribute("aria-invalid");
  };
  for (const el of [$("#from"), $("#question-text")])
    el.setAttribute("aria-describedby", "contact-error");
  question.onsubmit = (e) => {
    e.preventDefault();
    for (const [sel, msg] of [
      ["#from", "Please enter your name."],
      ["#question-text", "Please enter your question."],
    ]) {
      const el = $(sel);
      if (!el.value.trim()) {
        $("#contact-error").textContent = tr(msg);
        el.setAttribute("aria-invalid", "true");
        el.focus();
        return;
      }
    }
    present(
      [
        tr("Hello") + " " + cfg.name + "!",
        tr("Name") + " — " + $("#from").value.trim(),
        tr("Topic") + " — " + $("#topic").value,
        $("#question-text").value.trim(),
      ],
      "Review your question",
    );
  };
  function present(lines, title) {
    const text = lines.join("\n");
    modal(title);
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
  // Keep the original drawing on the page. The larger view can be panned on a phone.
  function openGrounds() {
    modal("On the property", "grounds");
    const viewport = make("div", null, "map-view");
    viewport.tabIndex = 0;
    viewport.setAttribute("aria-label", tr("Illustrative grounds map"));
    viewport.append($(".groundmap .atlas").cloneNode(true));
    content.append(viewport, make("p", tr("Illustrative map")));
    const actions = make("div", null, "actions");
    for (const [key, id] of [
      ["Rooms", "rooms"],
      ["Dining", "dining"],
      ["Pool & activities", "activities"],
      ["Events", "events"],
      ["Contact", "contact"],
    ]) {
      actions.append(btn(key, () => jump(id), "map-route"));
    }
    content.append(actions);
    viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
  }
  function openDestination(key) {
    if (key === "whatsapp" && (cfg.demo || !cfg.whatsapp)) {
      jump("contact");
      $("#from").focus({ preventScroll: true });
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
            : "Contact our team";
    info(
      title,
      key === "instagram"
        ? "The Instagram profile is pending. Explore our photo tour in the meantime."
        : ["call", "email"].includes(key)
          ? "Reception hours are 8 am to 9 pm. Contact details are pending. You can prepare a question below."
          : ["google", "write"].includes(key)
            ? "Google reviews will be available once the property listing is verified."
            : "This partner listing is pending. You can still prepare a direct enquiry.",
      key === "instagram"
        ? "Resort tour"
        : ["call", "email"].includes(key)
          ? "Send a question"
          : "Visit enquiry",
      key === "instagram"
        ? "films"
        : ["call", "email"].includes(key)
          ? "contact"
          : "enquire",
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

      case "grounds":
        openGrounds();
        break;
      case "tour":
        showMedia("tour");
        break;
      case "photo":
        showMedia("gallery", $$("[data-action=photo]").indexOf(trigger));
        break;
      case "reel": {
        const n = Number(trigger.dataset.story);
        if (cfg.reels[n] && /^https:\/\//.test(cfg.reels[n]))
          window.open(cfg.reels[n], "_blank", "noopener,noreferrer");
        else showMedia("reels", n);
        break;
      }
      case "demo":
        info(
          "Demo property",
          "This is a design preview. Photos, services and locations are illustrative. Enquiries here do not confirm a reservation.",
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
          "Please confirm dates and cancellation terms with reception. For a partner booking, check your original itinerary.",
          "FAQs",
          "faq",
        );
        break;
      default:
        openDestination(key);
    }
  });
  // A plain hash is enough to open and share a specific activity or venue.
  function activate(id) {
    const pane = document.getElementById(id);
    const group = pane?.closest(".switcher");
    if (!group || !pane.matches(".chapter")) return;
    for (const el of $$(".chapter", group)) el.hidden = el !== pane;
    for (const a of $$("[data-pane]", group)) {
      a.setAttribute("aria-controls", a.dataset.pane);
      if (a.dataset.pane === id) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
    tick();
  }
  function navigate(id) {
    activate(id);
    if (location.hash !== "#" + id) location.hash = id;
    else jump(id);
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (
      !a ||
      e.defaultPrevented ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    activate(a.hash.slice(1));
    if (a.hash === "#contact" || a.hash === "#enquire") {
      e.preventDefault();
      if (location.hash !== a.hash) {
        try {
          history.pushState(null, "", a.hash);
        } catch {
          location.hash = a.hash;
        }
      }
      const target =
        a.hash === "#enquire" && matchMedia("(max-width:759px)").matches
          ? form
          : $(a.hash);
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: "instant", block: "start" });
      return;
    }
    if (a.dataset.pane) {
      e.preventDefault();
      try {
        history.replaceState(null, "", a.hash);
      } catch {}
      const header = a.closest(".switch-head");
      const y = header.getBoundingClientRect().top;
      if (y < $("#mast").offsetHeight || y > innerHeight * 0.48)
        header.scrollIntoView({ block: "start" });
    }
  });
  let pending = false;
  for (const g of $$(".switcher")) activate($(".chapter", g).id);
  function revealHash() {
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (!el?.closest(".switcher")) return;
    activate(id);
    el.scrollIntoView({ block: "start", behavior: "instant" });
  }
  addEventListener("hashchange", revealHash);
  if (location.hash) requestAnimationFrame(revealHash);
  let frame = 0;
  const pictures = $$(".hero-frames img");
  for (const el of $$("[data-frame]"))
    el.onclick = () => {
      frame = (frame + +el.dataset.frame + pictures.length) % pictures.length;
      pictures[0].classList.toggle("inactive", frame !== 0);
      pictures.forEach((img, i) => img.classList.toggle("active", frame === i));
      $(".pager span").textContent = String(frame + 1).padStart(2, "0");
    };
  for (const fig of $$(".rooms figure")) {
    const images = $$("img", fig);
    fig.onclick = () => {
      for (const img of images) img.hidden = !img.hidden;
      $(".other-photo span", fig).textContent = images[0].hidden
        ? "2 / 2"
        : "1 / 2";
    };
  }
  function updateRail() {
    $("#mast").classList.toggle("scrolled", scrollY > 45);
    rail.hidden = scrollY < 45;
    rail.value =
      scrollY /
      Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const i = sections.findLastIndex(
      (el) => !el.hidden && el.getBoundingClientRect().top <= innerHeight * 0.3,
    );
    const group = i === 2 ? "rooms" : i >= 8 && i <= 13 ? "activities" : "";
    for (const a of $$(".navlinks a")) {
      if (a.hash === "#" + group) a.setAttribute("aria-current", "location");
      else if (a.hasAttribute("aria-current"))
        a.removeAttribute("aria-current");
    }
  }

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
    code = localStorage.getItem("paresh.language") || "en";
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
    $$(".intro").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) io.observe(el);
    });
  }
})();
