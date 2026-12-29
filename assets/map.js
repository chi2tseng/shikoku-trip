// 每天的路線圖:乾淨底圖 + 真實道路
(() => {
  const LL = (p) => [p[2], p[1]], line = (c, m) => ({ type: "Feature", properties: { m }, geometry: { type: "LineString", coordinates: c } });
  const dec = (s) => { const o = []; let i = 0, a = 0, b = 0; const n = () => { let r = 0, h = 0, c; do { c = s.charCodeAt(i++) - 63; r |= (c & 31) << h; h += 5; } while (c >= 32); return r & 1 ? ~(r >> 1) : r >> 1; }; while (i < s.length) { a += n(); b += n(); o.push([b / 1e5, a / 1e5]); } return o; };
  let RT; const routes = () => RT || (RT = fetch("assets/dayroutes.json?v=1").then((r) => r.json()).catch(() => ({})));
  window.dayMap = (el, first) => {
    const touch = matchMedia("(pointer: coarse)").matches;
    const map = new maplibregl.Map({ container: el, style: "assets/map.json", center: [first.pins[0][2], first.pins[0][1]], zoom: 8, maxZoom: 17, scrollZoom: false, dragPan: !touch, dragRotate: false, pitchWithRotate: false, touchPitch: false, maxPitch: 0, fadeDuration: 0, attributionControl: false, localIdeographFontFamily: '"Hiragino Sans","Yu Gothic UI","Noto Sans JP","Microsoft JhengHei",sans-serif' });
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");
    map.addControl(new maplibregl.AttributionControl({ compact: true, customAttribution: "路線 OSRM" }), "bottom-left");
    const at = el.querySelector(".maplibregl-ctrl-attrib"); if (at) { at.classList.remove("maplibregl-compact-show"); at.removeAttribute("open"); }
    let N = [], ready = false, cur = first;
    // 太近的站推開;名字放不下就不寫
    const place = () => {
      const hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
      N.forEach((n) => { const p = map.project(n.ll); n.x = n.x0 = p.x; n.y = n.y0 = p.y; });
      for (let k = 0; k < 40; k++) { let mv = 0; for (let a = 0; a < N.length; a++) for (let b = a + 1; b < N.length; b++) { let x = N[b].x - N[a].x, y = N[b].y - N[a].y, l = Math.hypot(x, y); if (l < 32) { if (l < 1) { x = 1; y = 0.35; l = 1.06; } const m = (32 - l) / l / 2 + 0.01; N[a].x -= x * m; N[a].y -= y * m; N[b].x += x * m; N[b].y += y * m; mv = 1; } } if (!mv) break; }
      const used = []; N.forEach((n) => { const w = n.n.length * 13.5 + 8, b = [n.x - w / 2, n.y + 16, w, 20], ok = used.every((q) => !hit(b, q)) && N.every((q) => q === n || !hit(b, [q.x - 16, q.y - 16, 32, 32])); if (ok) used.push(b); n.e.classList.toggle("qt", !ok); n.m.setOffset([n.x - n.x0, n.y - n.y0]); });
    };
    const draw = async () => {
      N.forEach((n) => n.m.remove()); const d = cur, b = new maplibregl.LngLatBounds();
      N = d.pins.map((p, i) => { const e = document.createElement("div"); e.className = "sta"; if (p[3]) e.style.setProperty("--k", p[3]); e.innerHTML = `<i>${i + 1}</i><span></span>`; e.lastChild.textContent = p[0]; b.extend(LL(p)); return { n: p[0], ll: LL(p), e, m: new maplibregl.Marker({ element: e }).setLngLat(LL(p)).addTo(map) }; });
      const r = await routes(); if (d !== cur) return;
      const L = d.legs || r[d.pins.map((p) => p[1].toFixed(4) + "," + p[2].toFixed(4)).join(";")];
      const f = L && L.length ? L.map(([m, s]) => line(typeof s === "string" ? dec(s) : s, m)) : d.line && d.line.length ? [line(d.line.map((p) => [p[1], p[0]]), "c")] : [];
      map.getSource("r").setData({ type: "FeatureCollection", features: f });
      map.fitBounds(b, { padding: { top: 40, left: 56, right: 64, bottom: 56 }, maxZoom: 15, duration: 0 }); place();
    };
    let raf = 0; map.on("zoom", () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; place(); }); });
    map.on("load", () => {
      map.addSource("r", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
      const J = { "line-join": "round", "line-cap": "round" }, W = (a, b) => ["interpolate", ["linear"], ["zoom"], 8, a, 14, b], F = (m) => ["==", ["get", "m"], m];
      map.addLayer({ id: "b", type: "line", source: "r", layout: J, paint: { "line-color": "#fff", "line-width": W(7, 11) } });
      map.addLayer({ id: "c", type: "line", source: "r", filter: F("c"), layout: J, paint: { "line-color": "#0079a8", "line-width": W(4, 6) } });
      map.addLayer({ id: "f", type: "line", source: "r", filter: F("f"), layout: J, paint: { "line-color": "#0079a8", "line-width": W(3, 5), "line-dasharray": [0.1, 1.8] } });
      map.addLayer({ id: "t", type: "line", source: "r", filter: F("t"), paint: { "line-color": "#0079a8", "line-width": W(4, 6), "line-dasharray": [2.4, 1] } });
      ready = true; draw();
    });
    return { set(d) { cur = d; if (ready) draw(); } };
  };
  window.onView = (el, f) => { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.disconnect(); f(); } }), { rootMargin: "300px" }); io.observe(el); };
})();
