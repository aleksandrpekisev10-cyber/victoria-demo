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
      update();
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
    meal.value = cat;
    update();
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

function today() {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
date.min = today();
const meal = $("#meal"),
  money = (v) => v.toLocaleString("ru-RU") + " ₽",
  floor = $("#floor"),
  hint = $("#hint");
Object.keys(venue.menu).forEach((name, i) =>
  meal.add(new Option(name + " · " + money(venue.rates[i]), name)),
);
let seats = Array(48).fill(0),
  active = 0,
  picked = -1,
  positions = [],
  last = 0,
  tick;
const tables = [],
  places = [];
const range = (n) => Array.from({ length: n }, (_, i) => i);
function balance() {
  seats.fill(0);
  picked = -1;
  const n = last,
    k = Math.ceil(n / 8);
  for (let i = 0; i < n; i++) seats[(i % k) * 8 + Math.floor(i / k)] = i + 1;
  render();
}
function render() {
  tables.forEach((b, i) => {
    const group = seats.slice(i * 8, i * 8 + 8),
      n = group.filter(Boolean).length;
    b.setAttribute("aria-pressed", i === active);
    b.setAttribute("aria-label", "Стол " + (i + 1) + ", занято " + n + " из 8");
    b.querySelector("small").textContent = n + "/8";
    b.querySelectorAll("i").forEach((dot, j) =>
      dot.classList.toggle("used", !!group[j]),
    );
  });
  $("#occupancy").textContent =
    "Рассажено " + last + " · свободно " + (48 - last);
  $("#desk").textContent = "Стол " + (active + 1);
  places.forEach((b, j) => {
    let ix = active * 8 + j,
      g = seats[ix];
    b.textContent = g ? "№ " + g : "+";
    b.setAttribute(
      "aria-label",
      "Место " + (j + 1) + (g ? ", гость " + g : ", свободно"),
    );
    b.setAttribute("aria-pressed", picked === ix);
  });
  hint.textContent =
    picked < 0
      ? "Номер на месте — номер гостя."
      : "Гость № " +
        seats[picked] +
        " · выберите место для переноса или обмена.";
}
function move(i, x, y) {
  x = Math.min(86, Math.max(14, x));
  y = Math.min(81, Math.max(19, y));
  if (
    positions.some(
      ([a, b], j) => j !== i && Math.hypot(a - x, (b - y) * 1.13) < 26,
    )
  )
    return false;
  positions[i] = [x, y];
  Object.assign(tables[i].style, { left: x + "%", top: y + "%" });
  return true;
}
function reset() {
  positions = [];
  tables.forEach((b, i) =>
    move(i, 25 + 50 * (i % 2), 21 + 29 * Math.floor(i / 2)),
  );
}
function shift(i, k) {
  const [x, y] = positions[i],
    d = [
      [-3, 0],
      [0, -3],
      [0, 3],
      [3, 0],
    ][k];
  if (!move(i, x + d[0], y + d[1]))
    hint.textContent = "Рядом другой стол. Выберите другое направление.";
}
range(6).forEach((i) => {
  const b = make("button", "");
  b.className = "round";
  b.append(make("b", i + 1), make("small", ""));
  range(8).forEach((j) => {
    const dot = make("i", "");
    dot.style.setProperty("--angle", j * 45 + "deg");
    b.append(dot);
  });
  tables.push(b);
  floor.append(b);
  b.onclick = () => {
    active = i;
    render();
  };
  b.onkeydown = (e) => {
    const k = ["ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"].indexOf(
      e.key,
    );
    if (k >= 0) {
      e.preventDefault();
      active = i;
      render();
      shift(i, k);
    }
  };
  b.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    active = i;
    render();
    b.setPointerCapture(e.pointerId);
    let [x, y] = positions[i],
      r = floor.getBoundingClientRect(),
      sx = e.clientX,
      sy = e.clientY;
    b.onpointermove = (t) => {
      if (b.hasPointerCapture(t.pointerId))
        move(
          i,
          x + (100 * (t.clientX - sx)) / r.width,
          y + (100 * (t.clientY - sy)) / r.height,
        );
    };
    b.onlostpointercapture = () => (b.onpointermove = null);
  };
});
range(8).forEach((j) => {
  let b = make("button", "");
  places.push(b);
  $("#places").append(b);
  b.onclick = () => {
    let ix = active * 8 + j;
    if (picked < 0) {
      if (!seats[ix]) {
        hint.textContent = "Сначала выберите гостя на занятом месте.";
        return;
      }
      picked = ix;
    } else {
      [seats[picked], seats[ix]] = [seats[ix], seats[picked]];
      picked = -1;
    }
    render();
    enter(b, 0, 4);
  };
});
document
  .querySelectorAll(".arrows button")
  .forEach((b, i) => (b.onclick = () => shift(active, i)));
$("#auto").onclick = balance;
$("#reset").onclick = reset;
reset();
let total = 0;
function update() {
  const n = count.valueAsNumber,
    ok = Number.isInteger(n) && n >= 1 && n <= 48;
  count.setCustomValidity(ok ? "" : "Укажите от 1 до 48 гостей");
  $("#minus").disabled = n <= 1;
  $("#plus").disabled = n >= 48;
  const rate = venue.rates[meal.selectedIndex],
    sum = $("#sum");
  $("#rate").textContent = money(rate) + " на гостя · пример";
  cancelAnimationFrame(tick);
  $("#view").disabled = !ok;
  if (!ok) {
    sum.textContent = "От 1 до 48 гостей";
    $("#formula").textContent = "";
    $("#recap").textContent =
      "Проверьте количество гостей. Схема показывает последний корректный план.";
    return;
  }
  if (n !== last) {
    if (!last) {
      last = n;
      balance();
    } else {
      seats = seats.map((g) => (g > n ? 0 : g));
      for (let g = last + 1; g <= n; g++) seats[seats.indexOf(0)] = g;
      last = n;
      picked = -1;
      render();
    }
  }
  let from = total;
  total = n * rate;
  $("#formula").textContent = n + " × " + money(rate);
  const start = performance.now();
  function paint(t) {
    let p = reduce.matches ? 1 : Math.min(1, (t - start) / 340);
    sum.textContent = money(
      Math.round(from + (total - from) * (1 - (1 - p) ** 3)),
    );
    if (p < 1) tick = requestAnimationFrame(paint);
  }
  paint(start);
  $("#recap").textContent =
    choice.value +
    " · " +
    (date.value
      ? date.value.split("-").reverse().join(".")
      : "Дата не выбрана") +
    " · " +
    n +
    " чел. · " +
    meal.value +
    " · " +
    money(total) +
    " (вымышленная цена)";
}
count.oninput = choice.onchange = date.onchange = update;
meal.onchange = () => $(".tabs").children[meal.selectedIndex].click();
$("#minus").onclick = () => step(-1);
$("#plus").onclick = () => step(1);
function step(d) {
  count.value = Math.min(48, Math.max(1, Math.trunc(+count.value || 0) + d));
  update();
  enter(count, 0, d * 5);
}
$(".tabs").children[1].click();
$("#view").onclick = () => {
  date.min = today();
  update();
  if (!date.reportValidity() || !count.reportValidity()) return;
  body.replaceChildren(make("p", $("#recap").textContent));
  tables.forEach((_, i) => {
    let g = seats.slice(i * 8, i * 8 + 8).filter(Boolean);
    if (g.length)
      body.append(make("p", "Стол " + (i + 1) + " · гости № " + g.join(", ")));
  });
  body.append(
    make("p", "Демо · Схема и цены вымышлены. Дата не забронирована."),
  );
  show("Ваш план");
};
document.querySelectorAll("#faq details").forEach(
  (d) =>
    (d.ontoggle = () => {
      if (d.open) enter(d.querySelector("p"), 0, 8);
    }),
);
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
      photo = photos[[1, 4, 0, 6, 3][i]];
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
