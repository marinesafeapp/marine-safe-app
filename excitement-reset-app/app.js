const KEY = "excitement-reset-v1";

const state = load();
let tab = location.hash.replace("#", "") || "today";
let openStep = null;

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s) return s;
  } catch (e) {}
  return { days: {}, northStar: "", priorities: [], joy: [], design: {}, checkins: {}, monthly: {} };
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const icon = (path) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;

function dayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dn = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - dn);
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-W${String(Math.ceil(((t - y0) / 864e5 + 1) / 7)).padStart(2, "0")}`;
}
function monthKey(d = new Date()) { return dayKey(d).slice(0, 7); }
function day(key = dayKey()) {
  return (state.days[key] = state.days[key] || { done: {}, notes: {} });
}
function doneCount(key) {
  const d = state.days[key];
  return d ? Object.values(d.done).filter(Boolean).length : 0;
}
function shift(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function streak() {
  let n = 0;
  let d = new Date();
  if (doneCount(dayKey(d)) === 0) d = shift(d, -1);
  while (doneCount(dayKey(d)) > 0) { n++; d = shift(d, -1); }
  return n;
}

function ring(done, total, size = 84) {
  const r = size / 2 - 7, c = 2 * Math.PI * r, pct = total ? done / total : 0;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
    <text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" class="ring-t">${done}/${total}</text>
  </svg>`;
}

/* ---------- Today ---------- */
function viewToday() {
  const key = dayKey(), d = day(key), done = doneCount(key);
  const now = new Date();
  const dots = [...Array(14)].map((_, i) => {
    const k = dayKey(shift(now, i - 13));
    const c = doneCount(k);
    return `<span class="dot l${c === 0 ? 0 : c < 4 ? 1 : c < 7 ? 2 : 3}" title="${k}: ${c}/7"></span>`;
  }).join("");
  const quote = QUOTES[now.getDate() % QUOTES.length];

  return `
    <section class="hero card">
      ${ring(done, 7)}
      <div>
        <p class="date">${now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" })}</p>
        <p class="quote">${esc(quote)}</p>
        <p class="meta"><b>${streak()}</b> day streak</p>
      </div>
    </section>
    <div class="dots" aria-label="Last 14 days">${dots}</div>
    ${state.northStar ? `<section class="north"><span>Your North Star</span><p>${esc(state.northStar)}</p></section>` : `<section class="north empty"><span>Your North Star</span><p>Not set yet. <a href="#me">Choose your direction</a></p></section>`}
    <div class="list">
      ${STEPS.map((s) => {
        const on = !!d.done[s.n];
        return `<article class="step ${on ? "done" : ""}">
          <button class="check" data-toggle="${s.n}" aria-pressed="${on}" aria-label="Mark step ${s.n} done">
            <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
          </button>
          <div class="body">
            <h3><span class="num">${s.n}</span>${esc(s.short)}</h3>
            <p>${esc(s.daily)}</p>
            <input class="note" data-note="${s.n}" placeholder="${esc(s.prompt)}" value="${esc(d.notes[s.n] || "")}" maxlength="140">
          </div>
        </article>`;
      }).join("")}
    </div>
    ${done === 7 ? `<p class="win">All seven done. That's a day designed on purpose.</p>` : ""}`;
}

/* ---------- Framework ---------- */
function viewSteps() {
  return `<p class="lead">Reconnect with what matters. Design intentional days. Build a life you can't wait to live.</p>
  <div class="flow">${STEPS.map((s) => `<button class="flow-i" data-open="${s.n}">${icon(s.icon)}<span>${s.n}</span></button>`).join('<i class="arrow">\u2192</i>')}</div>
  <div class="list">
  ${STEPS.map((s) => `
    <article class="fw ${openStep === s.n ? "open" : ""}">
      <button class="fw-head" data-open="${s.n}" aria-expanded="${openStep === s.n}">
        <span class="badge">${s.n}</span>
        <span class="fw-name">${esc(s.name)}</span>
        <svg class="chev" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg>
      </button>
      <div class="fw-body">
        <h4>Action</h4>
        <ul>${s.actions.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
        <div class="tip">
          <h4>Expert tip</h4>
          <p><b>Insight:</b> ${esc(s.tip.insight)}</p>
          <p><b>Mistake:</b> ${esc(s.tip.mistake)}</p>
          <p><b>Shortcut:</b> ${esc(s.tip.shortcut)}</p>
        </div>
      </div>
    </article>`).join("")}
  </div>`;
}

/* ---------- Week ---------- */
function rings(values) {
  const size = 240, cx = size / 2;
  const colors = ["#7a4f31", "#94694a", "#ad8666", "#c4a386", "#d8c0a8"];
  return `<svg class="rings" viewBox="0 0 ${size} ${size}" role="img" aria-label="Life areas">
    ${AREAS.map((a, i) => {
      const r = 108 - i * 19, c = 2 * Math.PI * r, v = (values[a.key] || 0) / 10;
      return `<circle cx="${cx}" cy="${cx}" r="${r}" class="ring-bg" style="stroke-width:12"/>
      <circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${colors[i]}" stroke-width="12" stroke-linecap="round"
        stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v * 0.92)}" transform="rotate(-90 ${cx} ${cx})"/>`;
    }).join("")}
  </svg>`;
}
function viewWeek() {
  const wk = weekKey(), cur = (state.checkins[wk] = state.checkins[wk] || {});
  const prevKey = Object.keys(state.checkins).filter((k) => k < wk).sort().pop();
  const prev = prevKey ? state.checkins[prevKey] : null;
  const week = [...Array(7)].map((_, i) => {
    const d = shift(new Date(), i - 6);
    return { d, c: doneCount(dayKey(d)) };
  });
  const total = week.reduce((a, b) => a + b.c, 0);
  const m = (state.monthly[monthKey()] = state.monthly[monthKey()] || {});
  return `
    <section class="card">
      <h2>Weekly check-in</h2>
      <p class="sub">Rate each area from 1 to 10. Keep it honest, not perfect. Takes two minutes.</p>
      <div class="rings-wrap">${rings(cur)}</div>
      ${AREAS.map((a, i) => `<label class="slider">
        <span>${a.label}${prev && prev[a.key] ? `<em>last: ${prev[a.key]}</em>` : ""}</span>
        <input type="range" min="0" max="10" step="1" data-area="${a.key}" value="${cur[a.key] || 0}">
        <output>${cur[a.key] || "\u2013"}</output>
      </label>`).join("")}
    </section>
    <section class="card">
      <h2>This week's consistency</h2>
      <div class="bars">${week.map((w) => `<div class="bar"><i style="height:${(w.c / 7) * 100}%"></i><span>${w.d.toLocaleDateString(undefined, { weekday: "narrow" })}</span></div>`).join("")}</div>
      <p class="sub">${total} of 49 daily steps completed. Track consistency, not intensity.</p>
    </section>
    <section class="card">
      <h2>Monthly review</h2>
      <p class="sub">Reflect, learn, adapt, elevate. Set it and don't forget it.</p>
      ${[["reflect", "Reflect: what stood out this month?"], ["learn", "Learn: what did it teach me?"], ["adapt", "Adapt: what will I change?"], ["elevate", "Elevate: what standard am I raising?"]].map(([k, p]) => `<textarea class="area" data-monthly="${k}" rows="2" placeholder="${p}">${esc(m[k] || "")}</textarea>`).join("")}
    </section>`;
}

/* ---------- My Life ---------- */
function viewMe() {
  const pri = state.priorities;
  return `
    <section class="card">
      <h2>My North Star</h2>
      <p class="sub">One page. One direction. Meaning, growth, freedom: what are you building toward?</p>
      <textarea class="area" data-north rows="3" placeholder="e.g. A calm, healthy, adventurous life with time for the people I love.">${esc(state.northStar)}</textarea>
    </section>
    <section class="card">
      <h2>Core priorities <small>${pri.length}/5</small></h2>
      <p class="sub">Choose 3\u20135. Say no to the rest.</p>
      <ul class="chips">${pri.map((p, i) => `<li>${esc(p)}<button data-del="pri:${i}" aria-label="Remove">\u00d7</button></li>`).join("")}</ul>
      ${pri.length < 5 ? `<form class="add" data-add="pri"><input placeholder="Add a priority" maxlength="60" required><button>Add</button></form>` : ""}
    </section>
    <section class="card">
      <h2>My Joy List</h2>
      <p class="sub">What makes you feel alive? Schedule one this week.</p>
      <ul class="chips joy">${state.joy.map((p, i) => `<li>${esc(p)}<button data-del="joy:${i}" aria-label="Remove">\u00d7</button></li>`).join("")}</ul>
      <form class="add" data-add="joy"><input placeholder="Add something that lights you up" maxlength="80" required><button>Add</button></form>
    </section>
    <section class="card">
      <h2>My Life Design</h2>
      <p class="sub">One clear goal per area.</p>
      ${DESIGN_AREAS.map((a) => `<label class="field"><span>${a.label}</span><input data-design="${a.key}" value="${esc(state.design[a.key] || "")}" placeholder="My goal for ${a.label.toLowerCase()}" maxlength="100"></label>`).join("")}
    </section>
    <p class="foot"><button class="link" data-reset>Reset all data</button></p>`;
}

/* ---------- Render + events ---------- */
const TITLES = { today: "Today", steps: "The Framework", week: "This Week", me: "My Life" };
const VIEWS = { today: viewToday, steps: viewSteps, week: viewWeek, me: viewMe };

function render(keepScroll = true) {
  if (!VIEWS[tab]) tab = "today";
  const y = window.scrollY;
  $("#title").textContent = TITLES[tab];
  $("#view").innerHTML = VIEWS[tab]();
  document.querySelectorAll(".tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === tab));
  if (keepScroll) window.scrollTo(0, y);
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("button, a");
  if (!t) return;
  if (t.dataset.tab) { go(t.dataset.tab); return; }
  if (t.tagName === "A" && t.getAttribute("href").startsWith("#")) { e.preventDefault(); go(t.getAttribute("href").slice(1)); return; }
  if (t.dataset.toggle) {
    const d = day(), n = t.dataset.toggle;
    d.done[n] = !d.done[n]; save(); render(); return;
  }
  if (t.dataset.open) {
    const n = +t.dataset.open;
    openStep = openStep === n && t.classList.contains("fw-head") ? null : n;
    render();
    if (openStep) document.querySelector(".fw.open")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return;
  }
  if (t.dataset.del) {
    const [k, i] = t.dataset.del.split(":");
    (k === "pri" ? state.priorities : state.joy).splice(+i, 1); save(); render(); return;
  }
  if (t.hasAttribute("data-reset") && confirm("Delete all your progress on this device?")) {
    localStorage.removeItem(KEY); location.reload();
  }
});

document.addEventListener("submit", (e) => {
  const f = e.target.closest("[data-add]");
  if (!f) return;
  e.preventDefault();
  const v = $("input", f).value.trim();
  if (v) (f.dataset.add === "pri" ? state.priorities : state.joy).push(v);
  save(); render();
});

document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.note) { day().notes[t.dataset.note] = t.value; save(); }
  else if (t.dataset.north !== undefined) { state.northStar = t.value; save(); }
  else if (t.dataset.design) { state.design[t.dataset.design] = t.value; save(); }
  else if (t.dataset.monthly) { state.monthly[monthKey()][t.dataset.monthly] = t.value; save(); }
  else if (t.dataset.area) {
    state.checkins[weekKey()][t.dataset.area] = +t.value; save();
    t.nextElementSibling.textContent = t.value === "0" ? "\u2013" : t.value;
    $(".rings-wrap").innerHTML = rings(state.checkins[weekKey()]);
  }
});

function go(next) {
  tab = next;
  history.replaceState(null, "", "#" + next);
  render(false);
  window.scrollTo(0, 0);
}

render(false);
