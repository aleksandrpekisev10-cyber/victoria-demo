"use strict";
const $ = (s) => document.querySelector(s),
  make = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
function enter(el, delay = 0, dist = 20) {
  if (!reduce.matches && window.Motion)
    Motion.animate(
      el,
      {
        opacity: [0, 1],
        transform: ["translateY(" + dist + "px)", "translateY(0px)"],
      },
      { duration: 0.52, delay, ease: [0.2, 0.72, 0.24, 1] },
    );
}
document
  .querySelectorAll(".copy .label,h1,.orn,.tag span,.tag i")
  .forEach((el, i) => enter(el, i * 0.08));
const observer = new IntersectionObserver((entries) =>
  entries.forEach((e) => {
    if (e.isIntersecting) {
      enter(e.target, 0, 32);
      observer.unobserve(e.target);
    }
  }),
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
let frame;
function scrollArt() {
  frame = 0;
  const art = $(".illustration img");
  art.style.setProperty(
    "--y",
    (reduce.matches ? 50 : 50 + Math.min(25, scrollY * 0.04)) + "%",
  );
  art.style.transform = reduce.matches
    ? "none"
    : "translateY(" + Math.min(60, scrollY * 0.09) + "px)";
}
addEventListener(
  "scroll",
  () => {
    if (!frame) frame = requestAnimationFrame(scrollArt);
  },
  { passive: true },
);
reduce.addEventListener("change", scrollArt);
const burger = $(".burger"),
  nav = $("nav");
function toggle(on) {
  nav.classList.toggle("active", on);
  burger.setAttribute("aria-expanded", on);
}
burger.onclick = () => toggle(!nav.matches(".active"));
document.addEventListener("click", (e) => {
  if (!burger.contains(e.target)) toggle(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.matches(".active")) {
    toggle(false);
    burger.focus();
  }
});
const modal = $("dialog"),
  body = $("#body"),
  controls = $("#controls");
$("#close").onclick = () => modal.close();
function show(title, photo = false) {
  $("#title").textContent = title;
  modal.classList.toggle("photo", photo);
  controls.hidden = !photo;
  if (!modal.open) {
    modal.showModal();
    enter(modal);
  }
}
const choice = $("#event"),
  count = $("#count"),
  date = $("#date");
venue.events.forEach(([name, desc], i) => {
  choice.add(new Option(name, name));
  const btn = make("button", name);
  btn.className = "event";
  btn.onclick = () => {
    const link = make("a", "Выбрать дату");
    link.href = "#plan";
    link.className = "cta";
    link.onclick = () => {
      choice.selectedIndex = i;
      modal.close();
    };
    body.replaceChildren(make("p", desc), link);
    show(name);
  };
  $("#occasions").append(btn);
});
const dishes = $("#dishes");
for (const [cat, items] of Object.entries(venue.menu)) {
  const b = make("button", cat);
  b.onclick = () => {
    for (const t of $(".tabs").children)
      t.setAttribute("aria-pressed", t === b);
    dishes.replaceChildren();
    items.forEach(([item, text], i) => {
      const d = make("details", ""),
        p = make("p", text);
      d.append(make("summary", item), p);
      d.open = !i;
      d.ontoggle = () => {
        if (d.open) enter(p, 0, 7);
      };
      dishes.append(d);
      enter(d, i * 0.05, 10);
    });
  };
  $(".tabs").append(b);
}
$(".tabs button").click();
function today() {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
date.min = today();
const sum = $("#sum");
function update() {
  const n = count.valueAsNumber,
    price = venue.pricePerGuest;
  count.setCustomValidity(
    Number.isSafeInteger(n) && n >= 1 ? "" : "Укажите целое число гостей от 1",
  );
  $("#minus").disabled = n <= 1;
  sum.textContent = !count.validity.valid
    ? "Проверьте число гостей"
    : Number.isFinite(price) && price > 0 && Number.isSafeInteger(n * price)
      ? "По тарифу на гостя — " + (n * price).toLocaleString("ru-RU") + " ₽"
      : "Стоимость и вместимость уточните у зала";
}
count.oninput = update;
function step(delta) {
  count.value = Math.max(1, Math.trunc(Number(count.value) || 0) + delta);
  update();
  enter(count, 0, delta * 5);
}
$("#minus").onclick = () => step(-1);
$("#plus").onclick = () => step(1);
update();
$("#view").onclick = () => {
  date.min = today();
  update();
  if (!date.reportValidity() || !count.reportValidity()) return;
  const when = new Date(date.value + "T12:00:00").toLocaleDateString("ru-RU", {
    dateStyle: "long",
  });
  const edit = make("button", "Изменить план");
  edit.className = "line";
  edit.onclick = () => modal.close();
  body.replaceChildren(
    make("p", when + " · Гостей — " + count.value),
    make("p", sum.textContent),
    make("p", "Это ваш черновик. Дата не забронирована."),
    edit,
  );
  show(choice.value);
};
let photos = venue.photos,
  idx = 0,
  start;
function display(i, source) {
  idx = (i + photos.length) % photos.length;
  const img = new Image();
  img.src = photos[idx].src;
  img.alt = photos[idx].alt;
  body.replaceChildren(img);
  show(idx + 1 + " / " + photos.length, true);
  controls.hidden = photos.length === 1;
  img.onload = () => {
    if (!source || reduce.matches) return;
    const b = source.getBoundingClientRect(),
      r = img.getBoundingClientRect();
    img.animate(
      [
        {
          transform:
            "translate(" +
            (b.x + b.width / 2 - r.x - r.width / 2) +
            "px," +
            (b.y + b.height / 2 - r.y - r.height / 2) +
            "px) scale(" +
            b.width / r.width +
            ")",
        },
        { transform: "none" },
      ],
      { duration: 420, easing: "cubic-bezier(.2,.72,.24,1)" },
    );
  };
  if (!source) enter(img, 0, 5);
}
controls.firstElementChild.onclick = () => display(idx - 1);
controls.lastElementChild.onclick = () => display(idx + 1);
modal.onkeydown = (e) => {
  if (modal.matches(".photo") && ["ArrowLeft", "ArrowRight"].includes(e.key))
    display(idx + (e.key === "ArrowRight" ? 1 : -1));
};
body.ontouchstart = (e) => (start = e.touches[0].clientX);
body.ontouchend = (e) => {
  let dx = e.changedTouches[0].clientX - start;
  if (modal.matches(".photo") && Math.abs(dx) > 50)
    display(idx + (dx < 0 ? 1 : -1));
};
function gallery() {
  $("#gallery").replaceChildren();
  photos.forEach(({ src, alt }, i) => {
    const b = make("button", ""),
      img = new Image();
    img.alt = alt;
    img.src = src;
    img.loading = "lazy";
    b.append(img);
    b.onclick = () => display(i, img);
    $("#gallery").append(b);
    observer.observe(b);
  });
}
gallery();

let current = 0;
const cover = $(".illustration img");
function go(n) {
  current = (n + photos.length) % photos.length;
  cover.src = photos[current].src;
  cover.alt = photos[current].alt;
  $(".slider span").textContent = "0" + (current + 1) + " / 07";
  if (!reduce.matches)
    cover.animate(
      [
        { opacity: 0.35, scale: "1.04" },
        { opacity: 1, scale: "1" },
      ],
      { duration: 420 },
    );
}
$("#prev").onclick = () => go(current - 1);
$("#next").onclick = () => go(current + 1);
$("#album").onclick = () => display(0);
cover.ontouchstart = (e) => (start = e.touches[0].clientX);
cover.ontouchend = (e) => {
  let dx = e.changedTouches[0].clientX - start;
  if (Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1));
};
document.querySelectorAll(".event").forEach((el, i) => {
  const swap = () => {
    const pic = $(".eventlayout img"),
      photo = photos[[4, 1, 6][i]];
    if (!pic.src.endsWith(photo.src)) {
      pic.src = photo.src;
      pic.alt = photo.alt;
      enter(pic, 0, 9);
    }
  };
  el.onmouseenter = el.onfocus = swap;
  el.addEventListener("click", () => {
    swap();
    body.prepend($(".eventlayout img").cloneNode());
  });
});
