(() => {
  const strip = document.querySelector(".highlights");
  const gallery = document.querySelector(".mosaic");
  const slides = Array.from(gallery.children);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  function show(delta) {
    const size = slides.length;
    current = (current + delta + size) % size;
    slides.forEach((slide, i) => {
      const index = (i - current + size) % size;
      const place = index > size / 2 ? index - size : index;
      slide.dataset.place = place;
      slide.inert = Math.abs(place) > 2;
      slide.querySelector("button").tabIndex = place === 0 ? 0 : -1;
    });
  }
  show(0);
  document.querySelectorAll(".stepper button").forEach((btn) =>
    btn.addEventListener("click", () => {
      const dir = Number(btn.dataset.step);
      if (btn.closest("#gallery")) return show(dir);
      const unit = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
      const limit = strip.scrollWidth - strip.clientWidth;
      const left =
        dir === 1 && strip.scrollLeft >= limit - 2
          ? 0
          : dir === -1 && strip.scrollLeft < 2
            ? limit
            : strip.scrollLeft + dir * unit;
      strip.scrollTo({ left, behavior: reduce.matches ? "instant" : "smooth" });
    }),
  );
  let start;
  gallery.addEventListener("touchstart", (e) => (start = e.touches[0]), {
    passive: true,
  });
  gallery.addEventListener(
    "touchend",
    (e) => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      if (
        Math.abs(dx) > 48 &&
        Math.abs(dx) >
          Math.abs(e.changedTouches[0].clientY - start.clientY) * 1.5
      )
        show(dx < 0 ? 1 : -1);
      start = null;
    },
    { passive: true },
  );
  if (!window.property.demo) document.querySelector(".notes-grid").remove();
  if (!reduce.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            const el = entry.target;
            if (!el.matches(":focus-within"))
              el.animate(
                [
                  { opacity: 0.4, transform: "translateY(14px)" },
                  { opacity: 1, transform: "none" },
                ],
                { duration: 440, easing: "ease-out" },
              );
            observer.unobserve(el);
          }
      },
      { rootMargin: "0px 0px 40px" },
    );
    document
      .querySelectorAll(
        "#escape .headrow,#escape .welcome,#escape .packs,#escape .quotes,#escape .stay-heading,#escape .venues,#escape .filmintro,#escape .reelshots",
      )
      .forEach((el) => observer.observe(el));
  }
})();

(() => {
  const photos = document.querySelector("#stay-photo");
  const choices = [...document.querySelectorAll("#included .benefits button")];
  const caption = photos.querySelector(".photo-name");
  const count = photos.querySelector(".photo-index");
  const images = [...photos.querySelectorAll("img")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let selected = 0;
  function update() {
    caption.textContent = choices[selected].textContent.trim();
    count.textContent = String(selected + 1).padStart(2, "0") + " / 06";
  }
  function select(i) {
    if (i === selected) return;
    choices[selected].setAttribute("aria-pressed", "false");
    images[selected].classList.remove("current");
    selected = i;
    choices[i].setAttribute("aria-pressed", "true");
    images[i].classList.add("current");
    update();
    if (!reduce.matches)
      caption.animate(
        [
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 300, easing: "ease-out" },
      );
  }
  choices.forEach((choice, i) => {
    choice.onclick = () => select(i);
    choice.onpointerenter = (e) => {
      if (e.pointerType === "mouse") select(i);
    };
    choice.onfocus = () => {
      if (choice.matches(":focus-visible")) select(i);
    };
  });
  new MutationObserver(update).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  update();
})();
