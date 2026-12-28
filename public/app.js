"use strict";
(() => {
  const $ = (s, el = document) => el.querySelector(s),
    $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const cfg = window.property;
  const copy = window.localized || {};
  Object.assign(copy, {
    "Explore the resort": ["रिसॉर्ट देखें", "रिसॉर्ट पाहा"],
    "One resort, many ways to spend the day": [
      "एक रिसॉर्ट, दिन बिताने के कई तरीके",
      "एक रिसॉर्ट, दिवस घालवण्याचे अनेक पर्याय",
    ],
    "View gallery": ["तस्वीरें देखें", "फोटो पाहा"],
    "About Paresh": ["परेश के बारे में", "परेश विषयी"],
    "Overnight stays": ["रात का ठहराव", "मुक्काम"],
    Facilities: ["सुविधाएँ", "सोयीसुविधा"],
    "During your stay": ["आपके ठहराव के दौरान", "मुक्कामादरम्यान"],
    Celebrations: ["समारोह", "समारंभ"],
    "Things to do": ["गतिविधियाँ", "उपक्रम"],
    "Getting here": ["कैसे पहुँचें", "कसे पोहोचाल"],
    Enquiries: ["पूछताछ", "चौकशी"],
    "After sunset": ["सूर्यास्त के बाद", "सूर्यास्तानंतर"],
    "When to visit": ["कब आएँ", "कधी यावे"],
    "In the hills": ["पहाड़ियों में", "डोंगरांमध्ये"],
    "Through the lens": ["तस्वीरों में", "छायाचित्रांतून"],
    "Still have a question?": ["कोई और सवाल है?", "आणखी काही प्रश्न आहेत का?"],
    "Sample guest notes": [
      "अतिथि संदेश के नमूने",
      "पाहुण्यांच्या अभिप्रायांचे नमुने",
    ],
    "Memories from the resort": ["रिसॉर्ट की यादें", "रिसॉर्टच्या आठवणी"],
    "Wedding weekend": ["शादी का उत्सव", "लग्नसोहळा"],
    "We had tea on the cottage verandah every morning. That quiet hour was my favourite part of the trip.":
      [
        "हर सुबह कॉटेज के बरामदे में चाय पी। सुकून का वह एक घंटा मुझे सबसे ज़्यादा पसंद आया।",
        "रोज सकाळी कॉटेजच्या ओसरीवर चहा घेतला. तो निवांत तास मला सगळ्यात जास्त आवडला.",
      ],
    "The kids went straight from lunch to the carrom board. We still had time for a walk before leaving.":
      [
        "खाने के बाद बच्चे कैरम खेलने लगे। लौटने से पहले हम टहलने भी गए।",
        "जेवण झाल्याबरोबर मुलं कॅरम खेळायला गेली. निघण्याआधी आम्ही फेरफटकाही मारला.",
      ],
    "We had our ceremony under the trees and dinner on the terrace. Our grandparents could walk back to their rooms.":
      [
        "पेड़ों के नीचे शादी हुई और छत पर भोजन हुआ। दादा-दादी पैदल ही कमरे तक लौट सके।",
        "झाडांखाली लग्न झालं आणि गच्चीवर जेवण. आजी-आजोबांना खोलीपर्यंत सहज चालत जाता आलं.",
      ],
  });
  const panel = $("#panel"),
    content = $("#content"),
    form = $("#inquiry"),
    rail = $("#rail");
  const sections = $$(".chapter");
  copy["Contact Now"] = ["संपर्क करें", "संपर्क साधा"];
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
  const menuIds = [
    "home",
    "about",
    "rooms",
    "included",
    "services",
    "day-pass",
    "dining",
    "dinner",
    "activities",
    "trekking",
    "birdwatching",
    "bonfire",
    "nearby",
    "seasons",
    "events",
    "lawns",
    "hall",
    "photography",
    "teams",
    "gallery",
    "films",
    "reviews",
    "partners",
    "directions",
    "faq",
    "enquire",
    "contact",
  ];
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
        "script,style,svg:not(.atlas),dialog,.lang,h2,.prompt,.pager,.other-photo,.signaturelink,.mark",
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
  const icons = {
    bed: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8" />\n  <path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4" />\n  <path d="M12 4v6" />\n  <path d="M2 18h20" />\n</svg>',
    food: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />\n  <path d="M7 2v20" />\n  <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7" />\n</svg>',
    trees:
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0" />\n  <path d="M7 16v6" />\n  <path d="M13 19v3" />\n  <path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5" />\n</svg>',
    events:
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2.015a3 3 0 0 1 .836 3.216" />\n  <path d="M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2" />\n  <path d="M15 2h.01" />\n  <path d="M21 16h.01" />\n  <path d="M22 11.764a3 3 0 0 0-4.246.247" />\n  <path d="M22 7h.01" />\n  <path d="M3.828 15.828 8.13 20.13" />\n  <path d="m5.46 11.462 7.001 7" />\n  <path d="M6 3h.01" />\n  <path d="M6.591 8.465a1 1 0 0 1 1.585-.249l7.595 7.454a1 1 0 0 1-.341 1.646l-12.134 4.68A1 1 0 0 1 2 20.713L6.54 8.579z" />\n</svg>',
    photos:
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z" />\n  <circle cx="12" cy="13" r="3" />\n</svg>',
    plan: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v3" />\n  <path d="M16 2v3" />\n  <rect x="3" y="3" width="18" height="18" rx="2" />\n  <path d="M3 9h18" />\n  <path d="M8 13h.01" />\n  <path d="M12 13h.01" />\n  <path d="M16 13h.01" />\n  <path d="M8 17h.01" />\n  <path d="M12 17h.01" />\n  <path d="M16 17h.01" />\n</svg>',
    right:
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6" />\n</svg>',
    arrow:
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10" />\n  <path d="M7 17 17 7" />\n</svg>',
  };
  function menu() {
    modal("Explore the resort", "menu");
    const mobile = matchMedia("(max-width: 850px)");
    const bar = make("div", null, "resort-brand");
    const wordmark = $("#mast .mark").cloneNode(true);
    wordmark.removeAttribute("href");
    wordmark.removeAttribute("aria-label");
    bar.append(wordmark);
    $(".eyebrow", content).replaceWith(bar);
    const title = $("#panel-title");
    const area = make("div", null, "menu-body");
    const list = make("nav", null, "options resort-list");
    list.setAttribute("aria-labelledby", title.id);
    const art = make("div", null, "menu-art");
    art.setAttribute("aria-hidden", "true");
    const footer = make("div", null, "menu-bottom");
    const contact = make("a", tr("Contact Now"), "menu-contact");
    contact.href = "#question";
    contact.insertAdjacentHTML("beforeend", icons.arrow);
    contact.onclick = (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      close();
      $(".hero-contact").click();
    };
    footer.append(contact);
    area.append(title, list);
    content.append(area, footer, art);
    const groups = [
      ["Stays", 0, 5, "bed", "cottage", "Garden Cottage"],
      ["Food & leisure", 6, 8, "food", "lunch", "Dining at The Verandah"],
      ["Outdoors", 9, 13, "trees", "n10", "Nature & trekking"],
      ["Events", 14, 18, "events", "y2", "Outdoor receptions"],
      ["Photos & reviews", 19, 22, "photos", "night", "Pool at dusk"],
      ["Plan your visit", 23, 26, "plan", "mulshi", "Mulshi Lake"],
    ];
    let selected = mobile.matches ? -1 : 0,
      hoverTimer;
    function select(index) {
      clearTimeout(hoverTimer);
      selected = index;
      Array.from(list.children).forEach((row, i) => {
        const active = i === index;
        row.firstElementChild.setAttribute("aria-expanded", String(active));
        row.lastElementChild.hidden = !active;
        art.children[i].classList.toggle("shown", i === Math.max(0, index));
      });
    }
    groups.forEach(([name, start, end, icon, src, caption], index) => {
      const group = make("div", null, "resort-group");
      group.style.setProperty("--i", index);
      const button = make("button", null, "category");
      button.type = "button";
      button.innerHTML = icons[icon];
      button.append(make("span", tr(name)));
      button.insertAdjacentHTML("beforeend", icons.right);
      const links = make("div", null, "destinations");
      links.id = "destinations-" + index;
      button.setAttribute("aria-controls", links.id);
      group.append(button, links);
      const photo = make("figure");
      const image = make("img");
      image.alt = "";
      image.decoding = "async";
      image.src = "photos/" + src + ".webp";
      const label = make("figcaption");
      label.append(
        make("small", "0" + (index + 1) + " / 06"),
        make("span", tr(caption)),
      );
      photo.append(image, label);
      art.append(photo);
      button.onclick = () => {
        select(mobile.matches && index === selected ? -1 : index);
        if (mobile.matches) {
          const top =
            button.getBoundingClientRect().top -
            area.getBoundingClientRect().top;
          if (
            top < 0 ||
            top + links.offsetHeight + button.offsetHeight > area.clientHeight
          )
            area.scrollTop += top;
        }
      };
      button.onpointerenter = (e) => {
        if (
          !mobile.matches &&
          e.pointerType === "mouse" &&
          !list.querySelector("a:focus-visible")
        ) {
          clearTimeout(hoverTimer);
          hoverTimer = setTimeout(() => select(index), 105);
        }
      };
      button.onpointerleave = () => clearTimeout(hoverTimer);
      button.onfocus = () => {
        if (!mobile.matches && button.matches(":focus-visible")) select(index);
      };
      button.onkeydown = (e) => {
        if (["ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          list.children[
            (index + (e.key === "ArrowDown" ? 1 : -1) + groups.length) %
              groups.length
          ].firstElementChild.focus();
        }
      };
      for (let i = start; i <= end; i++) {
        const link = make("a", tr(menuNames[i]));
        link.href = menuIds[i] === "films" ? "#tour" : "#" + menuIds[i];
        link.insertAdjacentHTML("beforeend", icons.arrow);
        if (link.hash === location.hash)
          link.setAttribute("aria-current", "location");
        link.onclick = (e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          const id = link.hash.slice(1);
          close();
          navigate(id);
        };
        links.append(link);
      }
      list.append(group);
    });
    select(selected);
    const adapt = () => select(Math.max(0, selected));
    mobile.addEventListener("change", adapt);
    panel.addEventListener(
      "close",
      () => {
        clearTimeout(hoverTimer);
        mobile.removeEventListener("change", adapt);
      },
      { once: true },
    );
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
  }
  $("#date").onchange = () => {
    if ($("#checkout").value && $("#checkout").value <= $("#date").value)
      $("#checkout").value = "";
    limits();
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
    if (
      a.hash === "#contact" ||
      a.hash === "#enquire" ||
      a.hash === "#question"
    ) {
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
      const smooth =
        a.hash === "#question" &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({
        behavior: smooth ? "smooth" : "instant",
        block: "start",
      });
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
    const group =
      sections[i]?.id === "rooms"
        ? "rooms"
        : [
              "activities",
              "trekking",
              "birdwatching",
              "bonfire",
              "nearby",
              "seasons",
            ].includes(sections[i]?.id)
          ? "activities"
          : "";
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
