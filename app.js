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
      e.target.classList.remove("waiting");
      enter(e.target, 0, 24);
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
    : "translateY(" + Math.min(20, scrollY * 0.03) + "px)";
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
    const num = meal.selectedIndex,
      picture = $("#menuPhoto"),
      photo = venue.photos[[2, 5, 6][num]];
    picture.src = photo.src;
    picture.alt = photo.alt;
    $("#pageMenu").textContent = "0" + (num + 1) + " / 03";
    $("#menuName").textContent = cat;
    if (!reduce.matches) {
      picture.getAnimations().forEach((a) => a.cancel());
      picture.animate(
        [
          { clipPath: "inset(0 90% 0 0)", scale: 1.13 },
          { clipPath: "inset(0)", scale: 1 },
        ],
        { duration: 680, easing: "cubic-bezier(.16,.76,.22,1)" },
      );
      enter($("#menuName"), 0, 12);
    }
    update();
    dishes.replaceChildren();
    items.forEach(([item, text], i) => {
      const d = make("details", ""),
        p = make("p", text);
      d.append(make("summary", item), p);
      d.open = true;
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
  range = $("#range"),
  floor = $("#floor"),
  who = $("#who"),
  where = $("#where"),
  hint = $("#hint");
const money = (v) => v.toLocaleString("ru-RU") + " ₽",
  people = (n) =>
    n +
    " " +
    (n % 10 === 1 && n !== 11
      ? "гость"
      : n % 10 >= 2 && n % 10 <= 4 && (n < 12 || n > 14)
        ? "гостя"
        : "гостей");
Object.keys(venue.menu).forEach((name, i) =>
  meal.add(new Option(name + " · " + money(venue.rates[i]) + " / чел.", name)),
);
let syncModel, queuedModel;
function requestModel() {
  if (!queuedModel)
    queuedModel = requestAnimationFrame(() => {
      queuedModel = 0;
      $("#modelcount").textContent = $("#occupancy").textContent;
      syncModel?.(coords);
    });
}
let n = 0,
  groups = [],
  active = 0,
  coords = [],
  framePrice,
  shown = 0,
  total = 0;
const layouts = [
  [],
  [[50, 50]],
  [
    [30, 50],
    [70, 50],
  ],
  [
    [50, 26],
    [28, 68],
    [72, 68],
  ],
  [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  [
    [20, 21],
    [80, 21],
    [50, 50],
    [20, 79],
    [80, 79],
  ],
  [
    [26, 19],
    [74, 19],
    [26, 50],
    [74, 50],
    [26, 81],
    [74, 81],
  ],
];
function arrange() {
  coords = layouts[groups.length].map((p) => p.slice());
  tables.forEach((b, i) => {
    if (coords[i]) position(i);
  });
}
function position(i) {
  requestModel();
  const b = tables[i];
  b.style.left = coords[i][0] + "%";
  b.style.top = coords[i][1] + "%";
}
function relocate(i, x, y) {
  x = Math.max(15, Math.min(85, x));
  y = Math.max(18, Math.min(82, y));
  if (
    coords.some(
      ([a, b], j) => i !== j && Math.hypot(a - x, (b - y) * 1.12) < 29,
    )
  )
    return;
  coords[i] = [x, y];
  position(i);
}
const tables = Array.from({ length: 6 }, (_, i) => {
  const b = make("button", "");
  b.className = "round";
  b.append(make("b", i + 1), make("small", ""));
  for (let j = 0; j < 8; j++) {
    const dot = make("i", "");
    dot.style.setProperty("--a", j * 45 + "deg");
    b.append(dot);
  }
  floor.append(b);
  b.onclick = () => {
    active = i;
    render();
  };
  b.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    b.setPointerCapture(e.pointerId);
    active = i;
    render();
    b.classList.add("dragging");
    let [x, y] = coords[i],
      r = floor.getBoundingClientRect();
    b.onpointermove = (t) => {
      if (t.pointerId === e.pointerId)
        relocate(
          i,
          x + (100 * (t.clientX - e.clientX)) / r.width,
          y + (100 * (t.clientY - e.clientY)) / r.height,
        );
    };
    b.onlostpointercapture = () => {
      b.onpointermove = null;
      b.classList.remove("dragging");
    };
  };
  b.onkeydown = (e) => {
    let k = ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].indexOf(e.key);
    if (k < 0) return;
    e.preventDefault();
    let [x, y] = coords[i];
    relocate(i, x + [-3, 0, 3, 0][k], y + [0, -3, 0, 3][k]);
  };
  return b;
});
function populate() {
  groups = Array.from({ length: Math.ceil(n / 8) }, () => []);
  for (let g = 1; g <= n; g++) groups[(g - 1) % groups.length].push(g);
  active = Math.min(active, groups.length - 1);
  arrange();
  render();
}
function target() {
  const dest = groups[+where.value],
    swap = dest?.length === 8 || groups[active].length === 1;
  $("#move").textContent = swap
    ? "Поменять с гостем № " + dest[0] + " ⇄"
    : "Пересадить гостя →";
}
function render() {
  requestModel();
  hint.textContent = "";
  tables.forEach((b, i) => {
    let g = groups[i];
    b.hidden = !g;
    if (!g) return;
    b.setAttribute("aria-pressed", i === active);
    b.setAttribute("aria-label", "Стол " + (i + 1) + ", " + people(g.length));
    b.querySelector("small").textContent = g.length + " из 8";
    b.querySelectorAll("i").forEach((d, j) =>
      d.classList.toggle("used", j < g.length),
    );
  });
  const group = groups[active];
  $("#occupancy").textContent =
    people(n) +
    " · " +
    groups.length +
    " " +
    ["", "стол", "стола", "стола", "стола", "столов", "столов"][groups.length];
  $("#desk").textContent =
    "Стол " + (active + 1) + " · " + people(group.length);
  $("#transfer").hidden = groups.length === 1;
  who.replaceChildren();
  where.replaceChildren();
  group.forEach((g) => who.add(new Option("Гость № " + g, g)));
  groups.forEach((g, i) => {
    if (i !== active)
      where.add(new Option("Стол " + (i + 1) + " · " + g.length + " из 8", i));
  });
  if (groups.length > 1) target();
  else hint.textContent = "Все гости за одним столом.";
}
where.onchange = target;
$("#move").onclick = () => {
  const g = +who.value,
    to = +where.value,
    source = groups[active],
    dest = groups[to],
    index = source.indexOf(g);
  if (index < 0 || !dest) return;
  let swapped = 0;
  if (dest.length === 8 || source.length === 1) {
    swapped = dest[0];
    source[index] = swapped;
    dest[0] = g;
  } else {
    source.splice(index, 1);
    dest.push(g);
  }
  active = to;
  render();
  who.value = g;
  hint.textContent = swapped
    ? "Гости № " + g + " и № " + swapped + " поменялись местами."
    : "Гость № " + g + " теперь за столом " + (to + 1) + ".";
  enter(hint, 0, 6);
};
$("#reset").onclick = () => {
  arrange();
  hint.textContent = "Столы выровнены.";
};
$("#auto").onclick = () => {
  let saved = coords;
  populate();
  coords = saved;
  coords.forEach((_, i) => position(i));
  hint.textContent = "Гости распределены поровну.";
};
for (const v of [1, 12, 24, 36, 48]) {
  const b = make("button", v);
  b.setAttribute("aria-label", people(v));
  b.onclick = () => {
    count.value = v;
    update();
  };
  $("#marks").append(b);
}
function update() {
  let num = count.valueAsNumber,
    ok = count.validity.valid && Number.isInteger(num);
  $(".warning").textContent = ok ? "" : "Введите целое число от 1 до 48.";
  $(".bill").classList.toggle("invalid", !ok);
  $("#view").disabled = !ok;
  cancelAnimationFrame(framePrice);
  if (!ok) {
    $("#sum").textContent = "—";
    $("#formula").textContent = "Проверьте число гостей";
    $("#structure").textContent = "";
    return;
  }
  range.value = num;
  range.style.setProperty("--fill", ((num - 1) / 47) * 100 + "%");
  for (let b of $("#marks").children)
    b.setAttribute("aria-pressed", +b.textContent === num);
  if (n !== num) {
    let old = n;
    n = num;
    if (Math.ceil(n / 8) !== groups.length) populate();
    else {
      groups = groups.map((g) => g.filter((x) => x <= n));
      for (let x = old + 1; x <= n; x++)
        groups.reduce((a, b) => (a.length <= b.length ? a : b)).push(x);
      if (groups.some((g) => !g.length)) populate();
      else render();
    }
  }
  date.classList.toggle("blank", !date.value);
  const rate = venue.rates[meal.selectedIndex];
  $("#chosen").textContent = "Меню «" + meal.value + "»";
  $("#rate").textContent = money(rate) + " на гостя · пример";
  $("#occasion").textContent = choice.value;
  $("#when").textContent = date.value
    ? new Date(date.value + "T12:00:00").toLocaleDateString("ru-RU", {
        dateStyle: "long",
      })
    : "Дата не выбрана";
  $("#formula").textContent = people(n) + " × " + money(rate);
  $("#structure").textContent = $("#occupancy").textContent;
  total = n * rate;
  const from = shown,
    start = performance.now();
  function paint(t) {
    const p =
      reduce.matches || from === total
        ? 1
        : Math.min(1, Math.max(0, (t - start) / 260));
    shown = Math.round(from + (total - from) * (1 - (1 - p) ** 3));
    $("#sum").textContent = money(shown);
    if (p < 1) framePrice = requestAnimationFrame(paint);
  }
  paint(start);
}
range.oninput = () => {
  count.value = range.value;
  update();
};
count.oninput = choice.onchange = date.onchange = update;
count.onblur = () => {
  if (!count.validity.valid) {
    count.value = n;
    update();
  }
};
meal.onchange = () => $(".tabs").children[meal.selectedIndex].click();
$(".tabs").children[1].click();
$("#view").onclick = () => {
  date.min = today();
  if (!date.reportValidity() || !count.reportValidity()) return;
  body.replaceChildren(
    make("p", choice.value + " · " + $("#when").textContent),
    make(
      "p",
      meal.value + " · " + $("#formula").textContent + " = " + money(total),
    ),
  );
  groups.forEach((g, i) =>
    body.append(make("p", "Стол " + (i + 1) + " · гости № " + g.join(", "))),
  );
  body.append(
    make(
      "small",
      "Демо · Меню, цены и вместимость вымышлены. Бронь не создаётся.",
    ),
  );
  const exportBtn = make("button", "Сохранить план ↓");
  exportBtn.className = "cta";
  exportBtn.onclick = () => {
    const link = make("a", "");
    link.href = URL.createObjectURL(
      new Blob(
        [
          "Виктория · Давыдово\n" +
            Array.from(
              body.querySelectorAll("p,small"),
              (el) => el.textContent,
            ).join("\n"),
        ],
        { type: "text/plain;charset=utf-8" },
      ),
    );
    link.download = "Виктория — план банкета.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  };
  body.append(exportBtn);
  show("Ваш банкет");
};
document.querySelectorAll("#faq details").forEach(
  (d) =>
    (d.ontoggle = () => {
      if (d.open) enter(d.querySelector("p"), 0, 8);
    }),
);
document
  .querySelectorAll(".sheet,.bill,.inspector,#floor,#faq details,.event")
  .forEach((el) => observer.observe(el));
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
  [1, 2, 5, 3, 4, 6, 0].forEach((i) => {
    const { src, alt } = photos[i];
    const b = make("button", ""),
      img = new Image();
    img.alt = alt;
    img.src = src;
    img.loading = "lazy";
    b.append(
      img,
      make(
        "span",
        [
          "Огни зала",
          "Интерьер",
          "Сервировка",
          "У камина",
          "Круглый стол",
          "Праздничное меню",
          "Новый год",
        ][i],
      ),
    );
    b.onclick = () => display(i, img);
    $("#gallery").append(b);
    b.classList.add("waiting");
    observer.observe(b);
  });
}
gallery();
const reel = $("#gallery");
for (const [id, direction] of [
  ["#gprev", -1],
  ["#gnext", 1],
])
  $(id).onclick = () => {
    const step = reel.children[1].offsetLeft - reel.children[0].offsetLeft,
      edge = reel.scrollWidth - reel.clientWidth;
    reel.scrollTo({
      left:
        direction > 0 && reel.scrollLeft > edge - 3
          ? 0
          : direction < 0 && reel.scrollLeft < 3
            ? edge
            : reel.scrollLeft + direction * step,
      behavior: reduce.matches ? "instant" : "smooth",
    });
  };
new IntersectionObserver(([e]) =>
  $(".quick").classList.toggle("visible", !e.isIntersecting),
).observe($(".hero"));

let current = 0;
const cover = $(".illustration img");
function go(n) {
  current = (n + photos.length) % photos.length;
  cover.src = photos[current].src;
  cover.alt = photos[current].alt;
  $(".triptych > img:first-child").src = photos[(current + 6) % 7].src;
  $(".triptych > img:last-child").src = photos[(current + 1) % 7].src;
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
function flip(delta) {
  $(".tabs").children[(meal.selectedIndex + delta + 3) % 3].click();
}
$("#backMenu").onclick = () => flip(-1);
$("#nextMenu").onclick = () => flip(1);
let slideStart;
$(".platter").onpointerdown = (e) => {
  slideStart = e.clientX;
  if (e.target.tagName === "IMG") e.target.setPointerCapture(e.pointerId);
};
$(".platter").onpointerup = (e) => {
  let dx = e.clientX - slideStart;
  if (Math.abs(dx) > 44) flip(dx < 0 ? 1 : -1);
};
new IntersectionObserver(
  ([entry], obs) => {
    if (!entry.isIntersecting) return;
    obs.disconnect();
    import("./hall.js?v=7")
      .then((module) => {
        syncModel = module.mount($("#viewport"), coords);
        $("#views").hidden = false;
      })
      .catch(() => {
        $("#fallback").hidden = false;
      });
  },
  { rootMargin: "450px" },
).observe($("#model"));
const dates = $(".days"),
  cal = $("#calendar");
let month;
const iso = (d) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
function drawCalendar() {
  const year = month.getFullYear(),
    m = month.getMonth();
  dates.replaceChildren();
  $(".month span").textContent = month.toLocaleDateString("ru-RU", {
    month: "long",
    year: "numeric",
  });
  $("#earlier").disabled = iso(month).slice(0, 7) <= today().slice(0, 7);
  for (const name of ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"])
    dates.append(make("small", name));
  for (let i = 1; i <= new Date(year, m + 1, 0).getDate(); i++) {
    const day = new Date(year, m, i),
      v = iso(day),
      button = make("button", i);
    if (i === 1) button.style.gridColumn = String(((day.getDay() + 6) % 7) + 1);
    button.disabled = v < today();
    button.setAttribute(
      "aria-label",
      day.toLocaleDateString("ru-RU", { dateStyle: "long" }),
    );
    button.setAttribute("aria-pressed", date.value === v);
    button.onclick = () => {
      date.value = v;
      date.min = today();
      update();
      cal.open = false;
      $("#calendar summary").focus({ preventScroll: true });
    };
    dates.append(button);
  }
}
function openCal() {
  month = new Date((date.value || today()).slice(0, 7) + "-01T12:00:00");
  drawCalendar();
}
cal.ontoggle = () => {
  if (cal.open) openCal();
};
date.addEventListener("change", () => {
  if (cal.open) openCal();
});
$("#earlier").onclick = () => {
  month.setMonth(month.getMonth() - 1);
  drawCalendar();
};
$("#later").onclick = () => {
  month.setMonth(month.getMonth() + 1);
  drawCalendar();
};
