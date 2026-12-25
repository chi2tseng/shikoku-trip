(() => {
  const zoom = document.getElementById("zoom");
  const big = zoom.querySelector(".big");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TILE = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
  let live = null;

  // Hide a place name when it would cover another pin or name.
  const tidy = (el) => {
    const box = (n) => n.getBoundingClientRect();
    const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    const frame = box(el), taken = [...el.querySelectorAll(".pin i")].map(box);
    el.querySelectorAll(".pin").forEach((p) => {
      const own = box(p.querySelector("i")), lab = p.querySelector("span");
      const free = () => { const r = box(lab); return r.left > frame.left && r.right < frame.right && r.top > frame.top && r.bottom < frame.bottom && !taken.some((t) => !(t.left === own.left && t.top === own.top) && hit(r, t)); };
      p.classList.remove("hide", "dn");
      if (!free()) { p.classList.add("dn"); if (!free()) { p.classList.add("hide"); return; } }
      taken.push(box(lab));
    });
  };

  // Map with numbered stops; the route draws itself again and again.
  const draw = (el, m, active) => {
    const map = L.map(el, { zoomControl: active, dragging: active, scrollWheelZoom: active, doubleClickZoom: active, touchZoom: active, boxZoom: false, keyboard: active, attributionControl: active, zoomSnap: 0.25, fadeAnimation: false });
    L.tileLayer(TILE, { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    const pad = el.clientWidth < 420 ? 34 : 48;
    map.fitBounds(L.latLngBounds(m.f || m.p.map((p) => [p[0], p[1]]).concat(...m.l)), { padding: [pad, pad], maxZoom: 16 });
    m.l.forEach((l) => {
      L.polyline(l, { color: "#fff", weight: 8, opacity: 0.85, className: "rt" }).addTo(map);
      L.polyline(l, { color: "#7fa3c4", weight: 5, opacity: 1, className: "rt" }).addTo(map);
      const r = L.polyline(l, { color: "#1d3557", weight: 5, opacity: 1, className: "rt go", noClip: true, smoothFactor: 0 }).addTo(map);
      const e = r.getElement(); if (e) e.setAttribute("pathLength", 1);
    });
    m.p.forEach((p, i) => {
      const s = document.createElement("div"); s.className = "pin";
      const n = document.createElement("i"), t = document.createElement("span");
      n.textContent = i + 1; t.textContent = p[2]; s.append(n, t);
      L.marker([p[0], p[1]], { icon: L.divIcon({ html: s, className: "", iconSize: [0, 0] }), interactive: false, keyboard: false }).addTo(map);
    });
    const again = () => requestAnimationFrame(() => tidy(el));
    map.on("zoomend", again); again();
    return map;
  };

  const show = (btn) => {
    zoom.classList.add("on", "pinned"); zoom.setAttribute("aria-hidden", "false");
    if (live) live.remove();
    live = draw(big, window.MAPS[btn.dataset.map], true);
  };
  const hide = () => {
    zoom.classList.remove("on", "pinned"); zoom.setAttribute("aria-hidden", "true");
    if (live) { live.remove(); live = null; }
  };
  const start = (btn) => { if (btn.dataset.on) return; btn.dataset.on = 1; draw(btn.querySelector(".lmap"), window.MAPS[btn.dataset.map], false); };
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { start(e.target); io.unobserve(e.target); } }), { rootMargin: "300px" }) : null;
  document.querySelectorAll(".map-btn").forEach((btn) => {
    if (io) io.observe(btn); else start(btn);
    btn.addEventListener("click", () => show(btn));
  });
  zoom.addEventListener("click", (ev) => { if (!big.contains(ev.target)) hide(); });
  addEventListener("keydown", (ev) => { if (ev.key === "Escape") hide(); });

  // A photo that cannot load is taken out instead of leaving a broken frame.
  const gone = (img) => {
    const car = img.closest(".car");
    if (!car) { const d = document.createElement("div"); d.className = "noimg"; img.replaceWith(d); return; }
    img.closest("li").remove();
    const n = car.querySelectorAll("li").length;
    if (!n) { (car.closest(".box") || car).remove(); return; }
    car.dataset.n = n;
    car.dispatchEvent(new Event("recount"));
  };
  // Load photos a few at a time as they come near the screen, and try again when the photo site says "too many".
  const queue = [];
  let busy = 0, blocked = false;
  document.addEventListener("securitypolicyviolation", (e) => { if (/^img/.test(e.effectiveDirective)) blocked = true; });
  const pump = () => {
    while (busy < 3 && queue.length) {
      const img = queue.shift(); busy++;
      const done = () => { img.onload = img.onerror = null; busy--; setTimeout(pump, 150); };
      img.onload = () => { img.classList.add("in"); done(); };
      img.onerror = () => {
        const t = img.t = (img.t || 0) + 1; done();
        setTimeout(() => { if (blocked || t > 6) gone(img); else { queue.push(img); pump(); } }, blocked ? 0 : 1500 * t);
      };
      img.removeAttribute("src");
      img.srcset = img.dataset.srcset; img.src = img.dataset.src;
    }
  };
  const near = new IntersectionObserver((es) => {
    es.forEach((e) => { if (!e.isIntersecting) return; near.unobserve(e.target); e.target.querySelectorAll("img[data-ph]").forEach((i, n) => (n ? queue.push(i) : queue.unshift(i))); });
    pump();
  }, { rootMargin: "700px 0px" });
  new Set([...document.querySelectorAll("img[data-ph]")].map((i) => i.closest(".car") || i.parentElement)).forEach((n) => near.observe(n));

  // Photo carousel with arrows.
  document.querySelectorAll(".car").forEach((car) => {
    const track = car.querySelector(".car-track");
    const prev = car.querySelector(".car-prev");
    const next = car.querySelector(".car-next");
    const count = car.querySelector(".car-count");
    const num = () => +car.dataset.n;
    if (!prev) return;
    const idx = () => Math.round(track.scrollLeft / track.clientWidth);
    const update = () => {
      const i = idx();
      prev.disabled = i <= 0;
      next.disabled = i >= num() - 1;
      count.textContent = `${i + 1} / ${num()}`;
    };
    const go = (d) => track.scrollTo({ left: (idx() + d) * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));
    car.addEventListener("recount", update);
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    update();
  });

  // To-do list remembered on this device.
  const KEY = "sendai-2027-todo";
  let done = {};
  try { done = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
  document.querySelectorAll(".todo input").forEach((box) => {
    box.checked = !!done[box.dataset.i];
    box.addEventListener("change", () => {
      done[box.dataset.i] = box.checked;
      try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {}
    });
  });

  // During the trip: mark what comes next on today's page.
  const pg = document.querySelector(".day-page");
  if (pg) {
    const now = new Date();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    if (pg.dataset.iso === iso) {
      const hm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      let marked = false;
      pg.querySelectorAll(".stop").forEach((s) => {
        if (s.dataset.t < hm) s.classList.add("past");
        else if (!marked) { s.classList.add("next-up"); marked = true; if (!location.hash) s.scrollIntoView(); }
      });
    }
  }
})();

// days-nav scroll: keep today's pill visible on narrow screens
(() => {
  const nav = document.querySelector(".days-nav");
  const cur = nav && nav.querySelector('[aria-current="page"]');
  if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
})();
