// Roadmap ad albero. I nodi vengono da roadmap.json: ognuno dichiara in `requires` da quali nodi dipende,
// e la posizione si calcola da sola. Un nodo "corso" punta alla cartella di un sito Lectio (path/),
// da cui si leggono capitoli, parti e progressi (localStorage, stessa origine).

const NODE_W = 210;
const PART_W = 190;
const GAP_X = 34;
const GAP_Y = 96;
const NODE_H = 64;

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const state = {
  nodes: [],            // nodi di roadmap.json
  courses: new Map(),   // id -> { manifest, config, slug }
  open: new Set(),      // corsi aperti nell'albero
  view: { x: 0, y: 0, k: 1 },
};

async function loadJSON(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

function progressOf(id) {
  const c = state.courses.get(id);
  if (!c) return { seen: 0, total: 0, watched: {}, last: null };
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(`${c.slug}_progress_v1`)) || {}; } catch {}
  const watched = saved.watched || {};
  let seen = 0, total = 0;
  for (const l of c.manifest.lessons) {
    const n = l.scenes_count || 0;
    total += n;
    seen += Math.min(n, (watched[l.id] || []).length);
  }
  return { seen, total, watched, last: saved.lastLessonId ? saved : null };
}

// ---------- layout ----------

function graph() {
  // Nodi visibili: quelli di roadmap.json più le parti dei corsi aperti, figlie del corso.
  const out = state.nodes.map((n) => ({ ...n, w: NODE_W, type: "node" }));
  for (const id of state.open) {
    const c = state.courses.get(id);
    if (!c) continue;
    // Le parti formano un percorso: ognuna dipende dalla precedente, la prima dal corso.
    let prev = id;
    for (const p of c.manifest.parts) {
      const lessons = c.manifest.lessons.filter((l) => l.part === p.id);
      out.push({ id: `${id}/${p.id}`, title: p.title, label: p.label, requires: [prev], w: PART_W, type: "part", course: id, part: p.id, lessons });
      prev = `${id}/${p.id}`;
    }
  }
  return out;
}

function layout(nodes) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const depth = new Map();
  const d = (n) => {
    if (depth.has(n.id)) return depth.get(n.id);
    depth.set(n.id, 0);
    const reqs = (n.requires || []).map((r) => byId.get(r)).filter(Boolean);
    const v = reqs.length ? 1 + Math.max(...reqs.map(d)) : 0;
    depth.set(n.id, v);
    return v;
  };
  nodes.forEach(d);

  const layers = [];
  for (const n of nodes) (layers[depth.get(n.id)] ||= []).push(n);

  const pos = new Map();
  let y = 0;
  for (const layer of layers) {
    if (!layer) continue;
    // ordina per posizione media dei genitori (baricentro), poi centra la riga
    layer.sort((a, b) => bary(a, pos) - bary(b, pos));
    const gap = (n) => (n.type === "part" ? GAP_X * 2 : GAP_X * 3);
    const width = layer.reduce((s, n) => s + n.w + gap(n), 0) - gap(layer[layer.length - 1]);
    // se ogni nodo ha un solo genitore si allinea sotto di lui; altrimenti la riga si centra
    let x = layer.every((n) => (n.requires || []).length === 1) ? -Infinity : -width / 2;
    for (const n of layer) {
      // un figlio unico sta esattamente sotto il genitore
      const parents = (n.requires || []).map((r) => pos.get(r)).filter(Boolean);
      const want = parents.length === 1 ? parents[0].x + parents[0].w / 2 - n.w / 2 : x;
      const px = Math.max(x, want);
      pos.set(n.id, { x: px, y, w: n.w });
      x = px + n.w + gap(n);
    }
    y += NODE_H + (layer.some((n) => n.type === "part") ? 30 : GAP_Y);
  }
  return pos;
}

function bary(n, pos) {
  const xs = (n.requires || []).map((r) => pos.get(r)).filter(Boolean).map((p) => p.x);
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
}

// ---------- disegno ----------

function render() {
  const nodes = graph();
  const pos = layout(nodes);
  const box = $("nodes");
  const old = new Set([...box.children].map((el) => el.dataset.id));
  box.innerHTML = "";

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of nodes) {
    const p = pos.get(n.id);
    minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
    maxX = Math.max(maxX, p.x + n.w); maxY = Math.max(maxY, p.y + NODE_H);
  }
  const pad = 60;
  const off = { x: pad - minX, y: pad - minY };
  state.bounds = { w: maxX - minX + 2 * pad, h: maxY - minY + 2 * pad };

  for (const n of nodes) {
    const p = pos.get(n.id);
    const el = document.createElement("div");
    el.className = `node${n.type === "part" ? " part" : ""}${state.open.has(n.id) ? " open" : ""}${old.has(n.id) ? "" : " entering"}`;
    el.dataset.id = n.id;
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.style.left = `${p.x + off.x}px`;
    el.style.top = `${p.y + off.y}px`;
    el.style.width = `${n.w}px`;

    let seen = 0, total = 0, meta = "";
    if (n.type === "part") {
      const pr = progressOf(n.course);
      for (const l of n.lessons) { total += l.scenes_count || 0; seen += Math.min(l.scenes_count || 0, (pr.watched[l.id] || []).length); }
      meta = `${n.label} · ${n.lessons.length} capitoli`;
    } else if (n.kind === "corso") {
      const pr = progressOf(n.id);
      seen = pr.seen; total = pr.total;
      const c = state.courses.get(n.id);
      meta = c ? `${c.manifest.lessons.length} capitoli` : "non raggiungibile";
    }
    el.innerHTML = `${esc(n.title)}<span class="meta">${esc(meta)}</span><span class="bar"><i style="width:${total ? (100 * seen) / total : 0}%"></i></span>`;
    el.addEventListener("click", () => onNode(n));
    el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onNode(n); } });
    box.appendChild(el);
    if (!old.has(n.id)) requestAnimationFrame(() => el.classList.remove("entering"));
  }

  const svg = $("edges");
  svg.setAttribute("width", state.bounds.w);
  svg.setAttribute("height", state.bounds.h);
  const byId = new Map(nodes.map((n) => [n.id, n]));
  svg.innerHTML = nodes.flatMap((n) => (n.requires || []).filter((r) => byId.has(r)).map((r) => {
    const a = pos.get(r), b = pos.get(n.id), pa = byId.get(r);
    const x1 = a.x + off.x + pa.w / 2, y1 = a.y + off.y + NODE_H;
    const x2 = b.x + off.x + n.w / 2, y2 = b.y + off.y;
    const my = (y1 + y2) / 2;
    return `<path class="${n.type === "part" ? "soft" : ""}" d="M${x1} ${y1} C${x1} ${my}, ${x2} ${my}, ${x2} ${y2}"/>`;
  })).join("");
}

function onNode(n) {
  if (n.type === "part") return openDrawer(n.course, n.part);
  if (n.kind === "corso") {
    if (!state.courses.has(n.id)) return;
    const wasOpen = state.open.has(n.id);
    wasOpen ? state.open.delete(n.id) : state.open.add(n.id);
    render();
    fit(true);
    if (!wasOpen) openDrawer(n.id);
    return;
  }
  if (n.href) location.href = n.href;
}

// ---------- pannello ----------

function openDrawer(id, partId) {
  const c = state.courses.get(id);
  const node = state.nodes.find((n) => n.id === id);
  const pr = progressOf(id);
  const base = node.path;
  const min = c.manifest.lessons.reduce((s, l) => s + (l.duration_min || 0), 0);
  const course = c.manifest.course || {};

  let html = `<h2>${esc(node.title)}</h2>
    <p class="count">(${pr.seen} / ${pr.total} scene)</p>
    <p class="lead">${esc(course.university || "")}${course.professor ? ` · ${esc(course.professor)}` : ""} · circa ${Math.round(min / 6) / 10} ore</p>
    ${node.external ? `<p class="lead">${esc(node.external)}</p>` : ""}
    <div class="actions">
      <a class="btn" href="${esc(base)}">Apri il corso</a>${node.external ? "" : `
      <a class="ghost" href="${esc(base)}ripasso.html">Ripasso</a>
      <a class="ghost" href="${esc(base)}ripasso.html#laboratori">Laboratori</a>`}
    </div>`;
  for (const p of c.manifest.parts) {
    const lessons = c.manifest.lessons.filter((l) => l.part === p.id);
    html += `<h3 id="part-${esc(p.id)}">${esc(p.label)} · <b>${esc(p.title)}</b></h3><ul class="chapters">`;
    for (const l of lessons) {
      const n = (pr.watched[l.id] || []).length, tot = l.scenes_count || 1;
      const cls = n >= tot ? "full" : n > 0 ? "half" : "";
      html += `<li><a href="${esc(base)}lesson.html?id=${encodeURIComponent(l.id)}">
        <span class="check ${cls}" title="${n}/${tot} scene"></span>
        <span class="num">${String(l.chapter).padStart(2, "0")}</span>
        <span class="title">${esc(l.title)}<span class="summary">${esc(l.summary || "")}</span></span>
        <span class="min">${l.duration_min || "?"} min</span></a></li>`;
    }
    html += `</ul>`;
  }
  $("drawer-body").innerHTML = html;
  $("drawer").classList.add("open");
  $("drawer").setAttribute("aria-hidden", "false");
  $("drawer-backdrop").hidden = false;
  $("drawer").scrollTop = 0;
  if (partId) {
    const h = document.getElementById(`part-${partId}`);
    if (h) { h.scrollIntoView({ block: "start" }); h.classList.add("flash"); }
  }
}

function closeDrawer() {
  $("drawer").classList.remove("open");
  $("drawer").setAttribute("aria-hidden", "true");
  $("drawer-backdrop").hidden = true;
}

// ---------- pannello laterale ----------

function renderStats() {
  let seen = 0, total = 0;
  const rows = [];
  let last = null;
  for (const n of state.nodes.filter((x) => x.kind === "corso" && state.courses.has(x.id))) {
    const pr = progressOf(n.id);
    seen += pr.seen; total += pr.total;
    rows.push(`<li><b>${esc(n.title)}</b><span>${pr.seen}/${pr.total}</span></li>`);
    if (pr.last && (!last || pr.last.lastUpdated > last.saved.lastUpdated)) last = { node: n, saved: pr.last };
  }
  $("course-stats").innerHTML = rows.join("");
  $("ring-n").textContent = seen;
  $("ring-of").textContent = `/${total}`;
  const C = 2 * Math.PI * 50;
  const fg = $("ring-fg");
  fg.style.strokeDasharray = C;
  fg.style.strokeDashoffset = C * (1 - (total ? seen / total : 0));

  const box = $("resume");
  if (last) {
    const c = state.courses.get(last.node.id);
    const l = c.manifest.lessons.find((x) => x.id === last.saved.lastLessonId);
    if (l) {
      box.hidden = false;
      box.innerHTML = `<a href="${esc(last.node.path)}lesson.html?id=${encodeURIComponent(l.id)}&scena=${(last.saved.lastSceneIdx || 0) + 1}">
        <small>Riprendi · ${esc(last.node.title)}</small><strong>Cap. ${l.chapter} · ${esc(l.title)}</strong><span class="btn">Riprendi da qui</span></a>`;
    }
  }
}

// ---------- pan e zoom ----------

function apply() {
  const { x, y, k } = state.view;
  $("world").style.transform = `translate(${x}px, ${y}px) scale(${k})`;
  $("viewport").style.backgroundPosition = `${x}px ${y}px`;
  $("viewport").style.backgroundSize = `${22 * k}px ${22 * k}px`;
}

function fit(animate) {
  const vp = $("viewport").getBoundingClientRect();
  const { w, h } = state.bounds;
  // sul telefono l'albero non si rimpicciolisce troppo: meglio scorrere che non leggere
  const k = Math.max(vp.width < 600 ? 0.6 : 0.35, Math.min(1.25, Math.min(vp.width / w, vp.height / h)));
  state.view = { k, x: (vp.width - w * k) / 2, y: Math.max(10, (vp.height - h * k) / 2) };
  const world = $("world");
  world.style.transition = animate ? "transform .35s ease" : "none";
  apply();
  if (animate) setTimeout(() => (world.style.transition = "none"), 380);
}

function zoomAt(f, cx, cy) {
  const v = state.view;
  const k = Math.max(0.25, Math.min(2.5, v.k * f));
  v.x = cx - ((cx - v.x) * k) / v.k;
  v.y = cy - ((cy - v.y) * k) / v.k;
  v.k = k;
  apply();
}

function setupPanZoom() {
  const vp = $("viewport");
  let drag = null;
  vp.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".node")) return;
    drag = { x: e.clientX, y: e.clientY, vx: state.view.x, vy: state.view.y };
    vp.setPointerCapture(e.pointerId);
    vp.classList.add("dragging");
  });
  vp.addEventListener("pointermove", (e) => {
    if (!drag) return;
    state.view.x = drag.vx + e.clientX - drag.x;
    state.view.y = drag.vy + e.clientY - drag.y;
    apply();
  });
  const end = () => { drag = null; vp.classList.remove("dragging"); };
  vp.addEventListener("pointerup", end);
  vp.addEventListener("pointercancel", end);
  vp.addEventListener("wheel", (e) => {
    e.preventDefault();
    const r = vp.getBoundingClientRect();
    zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  const center = () => { const r = vp.getBoundingClientRect(); return [r.width / 2, r.height / 2]; };
  $("zoom-in").onclick = () => zoomAt(1.2, ...center());
  $("zoom-out").onclick = () => zoomAt(1 / 1.2, ...center());
  $("zoom-fit").onclick = () => fit(true);
  window.addEventListener("resize", () => fit(false));
}

// ---------- avvio ----------

async function main() {
  const data = await loadJSON("roadmap.json");
  $("brand-title").textContent = data.title;
  $("brand-sub").textContent = data.subtitle || "";
  state.nodes = data.nodes;

  await Promise.all(state.nodes.filter((n) => n.kind === "corso").map(async (n) => {
    try {
      const [manifest, config] = await Promise.all([loadJSON(`${n.path}lessons/manifest.json`), loadJSON(`${n.path}course.config.json`).catch(() => ({}))]);
      const slug = String(config.slug || manifest.course?.code || n.id).replace(/[^a-z0-9_-]+/gi, "_").toLowerCase();
      state.courses.set(n.id, { manifest, config, slug });
    } catch (err) {
      console.warn(`Corso ${n.id} non raggiungibile`, err);
    }
  }));

  setupPanZoom();
  render();
  fit(false);
  renderStats();

  $("drawer-close").onclick = closeDrawer;
  $("drawer-backdrop").onclick = closeDrawer;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
  // Tornando dalla lezione con «indietro», i progressi possono essere cambiati.
  window.addEventListener("pageshow", () => { render(); renderStats(); });
}

main();
