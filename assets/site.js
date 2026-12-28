(() => {
  const zoom = document.getElementById("zoom");
  const zimg = zoom.querySelector("img");
  const zvid = document.createElement("video");
  zvid.muted = true; zvid.playsInline = true; zvid.loop = true; zvid.setAttribute("playsinline", ""); zvid.hidden = true;
  zoom.insertBefore(zvid, zimg);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Map: tap opens a bigger copy that plays the route.
  const show = (btn) => {
    const still = btn.querySelector("img");
    if (reduce || !btn.dataset.vid) { zimg.alt = still.alt; zimg.src = still.currentSrc || still.src; zimg.hidden = false; zvid.hidden = true; }
    else { zvid.poster = still.currentSrc || still.src; zvid.src = btn.dataset.vid; zvid.hidden = false; zimg.hidden = true; zvid.currentTime = 0; zvid.play().catch(() => {}); }
    zoom.classList.add("on", "pinned");
    zoom.setAttribute("aria-hidden", "false");
  };
  const hide = () => {
    zoom.classList.remove("on", "pinned");
    zoom.setAttribute("aria-hidden", "true");
    zvid.pause(); zvid.removeAttribute("src"); zvid.load();
  };
  // Map plays by itself (as a small video) once it scrolls into view.
  const attach = (btn) => {
    let v = btn.querySelector("video");
    if (!v) {
      const img = btn.querySelector("img");
      v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "none";
      v.poster = img.currentSrc || img.src; v.src = btn.dataset.vid; v.setAttribute("aria-hidden", "true");
      v.width = img.width; v.height = img.height;
      img.hidden = true; btn.insertBefore(v, img);
    }
    return v;
  };
  const io = !reduce && "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.target.dataset.vid) return;
      if (e.isIntersecting) attach(e.target).play().catch(() => {});
      else { const v = e.target.querySelector("video"); if (v) v.pause(); }
    });
  }, { threshold: 0.4 }) : null;
  document.querySelectorAll(".map-btn").forEach((btn) => {
    if (io) io.observe(btn);
    btn.addEventListener("click", () => show(btn));
  });
  zoom.addEventListener("click", hide);
  addEventListener("keydown", (ev) => { if (ev.key === "Escape") hide(); });

  // Photo carousel with arrows.
  document.querySelectorAll(".car").forEach((car) => {
    const track = car.querySelector(".car-track");
    const prev = car.querySelector(".car-prev");
    const next = car.querySelector(".car-next");
    const count = car.querySelector(".car-count");
    const n = +car.dataset.n;
    if (!prev) return;
    const idx = () => Math.round(track.scrollLeft / track.clientWidth);
    const update = () => {
      const i = idx();
      prev.disabled = i <= 0;
      next.disabled = i >= n - 1;
      count.textContent = `${i + 1} / ${n}`;
    };
    const go = (d) => track.scrollTo({ left: (idx() + d) * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
    prev.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    update();
  });

  // To-do list remembered on this device.
  const KEY = "shikoku-2027-todo";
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

// Day route map (GSI tiles, numbered stops in visiting order)
(() => {
  const el = document.querySelector(".route");
  if (!el || !window.L) return;
  const d = JSON.parse(el.querySelector("script").textContent);
  const touch = matchMedia("(pointer: coarse)").matches;
  const map = L.map(el, { scrollWheelZoom: false, dragging: !touch });
  L.tileLayer("https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html">国土地理院</a> · 路線 © OpenStreetMap' }).addTo(map);
  L.polyline(d.line, { color: "#e06a1b", weight: 4, opacity: 0.9, dashArray: d.dash ? "2 8" : null }).addTo(map);
  d.pins.forEach(([n, a, b], i) => L.marker([a, b], { icon: L.divIcon({ className: "", html: `<div class="pin">${i + 1}</div>`, iconSize: [26, 26] }), title: n }).addTo(map).bindTooltip(n, { direction: "top", offset: [0, -12] }));
  map.fitBounds(L.latLngBounds(d.pins.map((p) => [p[1], p[2]])), { padding: [34, 34] });
})();
