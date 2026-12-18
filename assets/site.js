(() => {
  const zoom = document.getElementById("zoom");
  const zimg = zoom.querySelector("img");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Map: click/tap opens a bigger copy.
  const show = (btn, pinned) => {
    const still = btn.querySelector("img");
    zimg.alt = still.alt;
    zimg.src = reduce ? still.src : btn.dataset.gif + "?t=" + Date.now(); // restart the GIF each time
    zoom.classList.add("on");
    zoom.classList.toggle("pinned", pinned);
    zoom.setAttribute("aria-hidden", "false");
  };
  const hide = () => {
    zoom.classList.remove("on", "pinned");
    zoom.setAttribute("aria-hidden", "true");
  };
  // Map plays by itself once it scrolls into view; no enlarging on hover.
  const io = !reduce && "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const img = e.target.querySelector("img");
      if (!img.dataset.still) img.dataset.still = img.getAttribute("src");
      if (e.isIntersecting) { if (!img.dataset.playing) { img.dataset.playing = "1"; img.src = e.target.dataset.gif; } }
      else if (img.dataset.playing) { delete img.dataset.playing; img.src = img.dataset.still; }
    });
  }, { threshold: 0.4 }) : null;
  document.querySelectorAll(".map-btn").forEach((btn) => {
    if (io) io.observe(btn);
    btn.addEventListener("click", () => show(btn, true));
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
