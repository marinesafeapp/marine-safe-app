const KEY = "excitement-reset-v1";
const state = load();
const TABS = ["today", "steps", "week", "me"];
let tab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "today";

const COL = [
  ["var(--teal)", "var(--paper)"],
  ["var(--saffron)", "var(--ink)"],
  ["var(--vermilion)", "var(--ink)"],
  ["var(--ink)", "var(--paper)"],
  ["var(--sage)", "var(--ink)"],
  ["var(--teal)", "var(--paper)"],
  ["var(--saffron)", "var(--ink)"]
];
const AREA_COL = { health: "var(--vermilion)", growth: "var(--teal)", relationships: "var(--saffron)", experiences: "var(--ink)", meaning: "var(--sage)" };
const AREA_HEX = { health: "#EF4B24", growth: "#0E4B47", relationships: "#F5B72E", experiences: "#16130F", meaning: "#A9C0A6" };
const JOY_COL = ["var(--saffron)", "var(--sage)", "var(--paper)", "var(--vermilion)"];
const JOY_ROT = ["-1.4deg", "1deg", "-.6deg", "1.5deg"];

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return s; } catch (e) {}
  return { days: {}, northStar: "", priorities: [], joy: [], design: {}, checkins: {}, monthly: {} };
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pad2 = (n) => String(n).padStart(2, "0");
const buzz = (ms = 12) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

function dayKey(d = new Date()) { return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function weekKey(d = new Date()) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
  return `${t.getUTCFullYear()}-W${pad2(Math.ceil(((t - y0) / 864e5 + 1) / 7))}`;
}
function monthKey(d = new Date()) { return dayKey(d).slice(0, 7); }
function day(key = dayKey()) { return (state.days[key] = state.days[key] || { done: {}, notes: {} }); }
function doneCount(key) { const d = state.days[key]; return d ? Object.values(d.done).filter(Boolean).length : 0; }
function shift(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
function streak() {
  let n = 0, d = new Date();
  if (doneCount(dayKey(d)) === 0) d = shift(d, -1);
  while (doneCount(dayKey(d)) > 0) { n++; d = shift(d, -1); }
  return n;
}
function stepStyle(i, extra = "") { return `--c:${COL[i][0]};--on:${COL[i][1]};${extra}`; }

const SUN_MARK = `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="12" r="5.5" fill="#EF4B24"/><path d="M0 14l5-5 4 3.5 4-5.5 7 7v6H0z" fill="currentColor"/></svg>`;
function mast(right) { return `<div class="mast"><b>${SUN_MARK}Excitement Reset</b><span>${right}</span></div>`; }

/* ---------- Today ---------- */
const HEADLINES = [
  "Begin *where you are.*",
  "Good. Now *keep turning.*",
  "Good. Now *keep turning.*",
  "Momentum is *building.*",
  "Momentum is *building.*",
  "Almost *there.*",
  "Almost *there.*",
  "A day designed *on purpose.*"
];
function headlineHTML(n) {
  let k = 0;
  return HEADLINES[n].split("*").map((seg, i) => {
    const html = seg.split(" ").filter(Boolean).map((w) => `<span class="w" style="--k:${k++}">${esc(w)}</span>`).join(" ");
    return i % 2 ? `<em>${html}</em>` : html;
  }).join(" ");
}
function sunY(n) { return 218 - (122 / 7) * n; }

function scene() {
  let rays = "";
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i * Math.PI) / 6, c = Math.cos(a), s = Math.sin(a);
    rays += `<line class="ray" data-ray="${i + 1}" x1="${(c * 58).toFixed(1)}" y1="${(s * 58).toFixed(1)}" x2="${(c * 80).toFixed(1)}" y2="${(s * 80).toFixed(1)}"/>`;
  }
  return `<svg class="scene" viewBox="0 0 390 260" aria-hidden="true">
    <g class="sun" id="sun" style="transform:translate(195px,218px)">
      <circle class="glow" r="46" fill="#EF4B24"/>
      ${rays}
      <circle r="44" fill="#EF4B24"/>
      <circle r="33" fill="none" stroke="#16130F" stroke-width="1.5" opacity=".28"/>
      <circle r="21" fill="none" stroke="#16130F" stroke-width="1.5" opacity=".2"/>
    </g>
    <path d="M0 178L44 140L96 106L168 166L200 174L252 152L304 124L352 158L390 142V260H0Z" fill="#0E4B47"/>
    <path d="M96 106V74" stroke="#16130F" stroke-width="3"/>
    <path d="M96 74L124 82L96 90Z" fill="#16130F"/>
    <path d="M0 204L68 168L128 194L200 174L262 198L330 170L390 192V260H0Z" fill="#16130F"/>
    <text class="lab" x="20" y="212">Steps today</text>
    <text x="20" y="246"><tspan class="cnt" id="cnt">0</tspan><tspan class="cnt-s">/7</tspan></text>
    <text class="lab" x="370" y="212" text-anchor="end">Day streak</text>
    <text x="370" y="246" text-anchor="end"><tspan class="cnt" id="str">0</tspan></text>
  </svg>`;
}

function viewToday() {
  const key = dayKey(), d = day(key), now = new Date();
  const bars = [...Array(14)].map((_, i) => {
    const c = doneCount(dayKey(shift(now, i - 13)));
    const cls = i === 13 ? "t" : c === 0 ? "z" : "";
    return `<i class="${cls}" style="--i:${i};height:${c === 0 ? 4 : 8 + (c / 7) * 92}%" title="${c}/7"></i>`;
  }).join("");
  const rows = STEPS.map((s, i) => {
    const on = !!d.done[s.n], note = d.notes[s.n] || "";
    return `<article class="row ${on ? "done" : ""} ${note ? "has-note" : ""}" data-row="${s.n}" style="${stepStyle(i)}">
      <div class="num" aria-hidden="true">${pad2(s.n)}</div>
      <div class="main" role="button" tabindex="0" data-expand="${s.n}" aria-label="Add a note for ${esc(s.short)}">
        <h3>${esc(s.short)}</h3>
        <p class="daily">${esc(s.daily)}</p>
        <p class="pv">${esc(note)}</p>
        <span class="hint">+ Add a note</span>
        <div class="nb"><div><input class="note" data-note="${s.n}" placeholder="${esc(s.prompt)}" value="${esc(note)}" maxlength="140" aria-label="${esc(s.prompt)}"></div></div>
      </div>
      <button class="box" data-toggle="${s.n}" aria-pressed="${on}" aria-label="Mark ${esc(s.short)} done"><svg viewBox="0 0 24 24"><path pathLength="1" d="M4 12.5l5 5L20 6.5"/></svg></button>
    </article>`;
  }).join("");
  return `
    <section class="hero" id="hero">
      ${mast(now.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" }))}
      <h2 class="headline" id="headline">${headlineHTML(0)}</h2>
      ${scene()}
    </section>
    <div class="ticker" aria-hidden="true"><div id="tick"></div></div>
    <section class="strip">
      <div class="top"><p class="kick">Last 14 days</p><p class="kick">Today in red</p></div>
      <div class="bars14">${bars}</div>
    </section>
    <section class="seven">
      <p class="kick"><span>The seven, in order</span><span>Tap to tick</span></p>
      ${rows}
    </section>`;
}

let headKey = -1, tickKey = "";
function paintToday() {
  const hero = $("#hero");
  if (!hero) return;
  const key = dayKey(), d = day(key);
  const n = doneCount(key);
  hero.style.setProperty("--p", n / 7);
  hero.classList.toggle("full", n === 7);
  $("#sun").style.transform = `translate(195px, ${sunY(n)}px)`;
  $$(".ray").forEach((r) => {
    const on = !!d.done[r.dataset.ray];
    r.style.setProperty("--d", on ? ".35s" : "0s");
    r.classList.toggle("on", on);
  });
  $("#cnt").textContent = n;
  $("#str").textContent = streak();
  if (headKey !== n) { headKey = n; $("#headline").innerHTML = headlineHTML(n); }
  const t = n === 7 ? "A day designed on purpose" : state.northStar ? `North Star \u2014 ${state.northStar}` : "Set your North Star in Mine";
  if (tickKey !== t) {
    tickKey = t;
    $("#tick").innerHTML = `<span>${esc(t)}</span>`.repeat(6);
  }
}

/* ---------- Method ---------- */
function viewSteps() {
  return `
    <header class="page" style="--c:var(--vermilion);--on:var(--ink)">
      ${mast("N\u00B002 \u2014 The method")}
      <h1>Seven moves, <em>one direction.</em></h1>
      <p class="lead">Reconnect with what matters. Design intentional days. Build a life you can't wait to live.</p>
      <div class="stairs">
        ${STEPS.map((s, i) => `<button style="${stepStyle(i, `--h:${40 + s.n * 14}px;--i:${i}`)}" data-jump="${s.n}" aria-label="Go to step ${s.n}">${s.n}</button>`).join("")}
        <svg class="flag" viewBox="0 0 56 34" aria-hidden="true"><path d="M28 34V2" stroke="#16130F" stroke-width="3"/><path d="M28 2L52 10L28 18Z" fill="#16130F"/></svg>
      </div>
    </header>
    ${STEPS.map((s, i) => `
      <article class="blk" id="blk${s.n}" style="${stepStyle(i)}">
        <button class="bh" data-fw="${s.n}" aria-expanded="false">
          <span class="bn">${s.n}</span><span class="bt">${esc(s.name)}</span><span class="pm" aria-hidden="true"></span>
        </button>
        <div class="bx"><div><div class="in">
          <ol>${s.actions.map((a) => `<li>${esc(a)}</li>`).join("")}</ol>
          <div class="tip">
            <p class="kick">Expert tip</p>
            <dl><dt>Insight</dt><dd>${esc(s.tip.insight)}</dd><dt>Mistake</dt><dd>${esc(s.tip.mistake)}</dd><dt>Shortcut</dt><dd>${esc(s.tip.shortcut)}</dd></dl>
          </div>
        </div></div></div>
      </article>`).join("")}`;
}

/* ---------- Week ---------- */
function ringSvg(vals) {
  return `<svg viewBox="0 0 260 260" role="img" aria-label="Life areas">${AREAS.map((a, i) => {
    const r = 118 - i * 21, c = 2 * Math.PI * r, v = (vals[a.key] || 0) / 10;
    return `<circle class="tr" cx="130" cy="130" r="${r}"/>
      <circle class="fg" data-ring="${a.key}" cx="130" cy="130" r="${r}" stroke="${AREA_HEX[a.key]}" stroke-dasharray="${c}" style="stroke-dashoffset:${c * (1 - v)}" transform="rotate(-90 130 130)"/>`;
  }).join("")}</svg>`;
}
function avg(vals) {
  const s = AREAS.reduce((a, x) => a + (vals[x.key] || 0), 0);
  return s ? (Math.round((s / 5) * 10) / 10).toString() : "\u2013";
}
function viewWeek() {
  const wk = weekKey(), cur = (state.checkins[wk] = state.checkins[wk] || {});
  const prevKey = Object.keys(state.checkins).filter((k) => k < wk).sort().pop();
  const prev = prevKey ? state.checkins[prevKey] : null;
  const days = [...Array(7)].map((_, i) => { const d = shift(new Date(), i - 6); return { d, c: doneCount(dayKey(d)) }; });
  const total = days.reduce((a, b) => a + b.c, 0);
  const m = (state.monthly[monthKey()] = state.monthly[monthKey()] || {});
  return `
    <header class="page" style="--c:var(--teal);--on:var(--paper)">
      ${mast("N\u00B003 \u2014 " + wk.slice(5))}
      <h1>How was <em>this week?</em></h1>
      <p class="lead">Two honest minutes. Measure what matters, then adjust what isn't working.</p>
    </header>
    <section class="sec">
      <p class="kick">01 \u2014 Weekly check-in</p>
      <h2>Five areas, one to ten.</h2>
      <div class="ringbox"><div id="ringsvg">${ringSvg(cur)}</div><div class="mid"><b id="avg">${avg(cur)}</b><span>Average</span></div></div>
      ${AREAS.map((a) => `<div class="mrow" style="--c:${AREA_COL[a.key]}">
        <div class="mh"><span class="ml"><i></i>${a.label}</span><span>${prev && prev[a.key] ? `<small>Last ${prev[a.key]}</small>` : ""}<span class="mv" id="mv-${a.key}">${cur[a.key] || "\u2013"}</span></span></div>
        <div class="meter" data-area="${a.key}" role="slider" tabindex="0" aria-label="${a.label}" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${cur[a.key] || 0}">${[...Array(10)].map((_, i) => `<i class="${i < (cur[a.key] || 0) ? "on" : ""}" style="--i:${i}"></i>`).join("")}</div>
      </div>`).join("")}
    </section>
    <section class="sec">
      <p class="kick">02 \u2014 Consistency</p>
      <h2>${total} of 49 steps.</h2>
      <p class="sub">Track consistency, not intensity. The last seven days:</p>
      <div class="cols">${days.map((w, i) => `<div class="${i === 6 ? "t" : ""}"><i style="--i:${i};height:calc((100% - 22px) * ${Math.max(w.c / 7, 0.04)})"></i>${w.d.toLocaleDateString("en-GB", { weekday: "narrow" })}</div>`).join("")}</div>
    </section>
    <section class="sec">
      <p class="kick">03 \u2014 Monthly review</p>
      <h2>Reflect. Learn. Adapt. Elevate.</h2>
      <p class="sub">Set it, and don't forget it.</p>
      ${[["reflect", "A \u2014 Reflect", "What stood out this month?"], ["learn", "B \u2014 Learn", "What did it teach me?"], ["adapt", "C \u2014 Adapt", "What will I change?"], ["elevate", "D \u2014 Elevate", "What standard am I raising?"]].map(([k, l, q]) => `<label class="pl"><span class="kick">${l}</span><textarea data-monthly="${k}" rows="1" placeholder="${q}">${esc(m[k] || "")}</textarea></label>`).join("")}
    </section>`;
}
function setArea(key, v) {
  const wk = weekKey();
  state.checkins[wk] = state.checkins[wk] || {};
  state.checkins[wk][key] = v; save();
  const meter = $(`.meter[data-area="${key}"]`);
  meter.setAttribute("aria-valuenow", v);
  $$("i", meter).forEach((el, i) => el.classList.toggle("on", i < v));
  $(`#mv-${key}`).textContent = v || "\u2013";
  const ring = $(`[data-ring="${key}"]`), r = +ring.getAttribute("r");
  ring.style.strokeDashoffset = 2 * Math.PI * r * (1 - v / 10);
  $("#avg").textContent = avg(state.checkins[wk]);
}

/* ---------- Mine ---------- */
function viewMe() {
  const pri = state.priorities;
  return `
    <header class="page" style="--c:var(--sage);--on:var(--ink)">
      ${mast("N\u00B004 \u2014 Yours")}
      <h1>Make it <em>yours.</em></h1>
      <p class="lead">The things Today points back to: your direction, your priorities, your joys.</p>
    </header>
    <section class="north">
      <p class="kick">01 \u2014 Your North Star</p>
      <textarea data-north rows="3" maxlength="160" placeholder="A calm, healthy, adventurous life with time for the people I love.">${esc(state.northStar)}</textarea>
    </section>
    <section class="sec">
      <p class="kick">02 \u2014 Core priorities \u00B7 ${pri.length} of 5</p>
      <h2>Choose three to five.</h2>
      <p class="sub">Say no to everything else.</p>
      ${pri.length ? `<ol class="pri">${pri.map((p, i) => `<li style="--i:${i}"><span>${esc(p)}</span><button class="x" data-del="pri:${i}" aria-label="Remove ${esc(p)}">\u00D7</button></li>`).join("")}</ol>` : ""}
      ${pri.length < 5 ? `<form class="add" data-add="pri"><input placeholder="Add a priority" maxlength="60" required aria-label="Add a priority"><button>Add</button></form>` : ""}
    </section>
    <section class="sec">
      <p class="kick">03 \u2014 Joy list</p>
      <h2>What makes you feel alive?</h2>
      <p class="sub">Joy is data, not a luxury. Schedule one this week.</p>
      <ul class="joys">${state.joy.map((p, i) => `<li style="--i:${i};--c:${JOY_COL[i % 4]};--r:${JOY_ROT[i % 4]}">${esc(p)}<button class="x" data-del="joy:${i}" aria-label="Remove ${esc(p)}">\u00D7</button></li>`).join("")}</ul>
      <form class="add" data-add="joy"><input placeholder="Something that lights you up" maxlength="80" required aria-label="Add a joy"><button>Add</button></form>
    </section>
    <section class="sec">
      <p class="kick">04 \u2014 Life design</p>
      <h2>One goal per area.</h2>
      <p class="sub">Progress over perfect.</p>
      ${DESIGN_AREAS.map((a) => `<label class="dz"><span class="kick">${a.label}</span><input class="line" data-design="${a.key}" value="${esc(state.design[a.key] || "")}" placeholder="\u2026" maxlength="100"></label>`).join("")}
      <p class="foot"><button class="link" data-reset>Reset all data</button></p>
    </section>`;
}

/* ---------- Shell ---------- */
const VIEWS = { today: viewToday, steps: viewSteps, week: viewWeek, me: viewMe };

function render(animate) {
  const view = $("#view");
  view.innerHTML = VIEWS[tab]();
  $$(".tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === tab));
  $(".tabs").style.setProperty("--i", TABS.indexOf(tab));
  if (animate) { view.classList.add("enter"); setTimeout(() => view.classList.remove("enter"), 900); }
  if (tab === "today") { headKey = -1; tickKey = ""; requestAnimationFrame(() => requestAnimationFrame(paintToday)); }
}
function go(next) {
  if (!TABS.includes(next)) next = "today";
  tab = next;
  history.replaceState(null, "", "#" + next);
  window.scrollTo(0, 0);
  render(true);
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("button, a, [data-expand]");
  if (!t) return;
  if (t.dataset.tab) return go(t.dataset.tab);
  if (t.dataset.toggle) {
    const n = t.dataset.toggle, d = day();
    d.done[n] = !d.done[n]; save();
    const row = t.closest(".row");
    row.classList.toggle("done", d.done[n]);
    t.setAttribute("aria-pressed", d.done[n]);
    if (d.done[n]) buzz();
    return paintToday();
  }
  if (t.dataset.expand && !e.target.closest("input")) {
    const row = t.closest(".row");
    const open = row.classList.toggle("open");
    if (open) setTimeout(() => $("input", row).focus({ preventScroll: true }), 120);
    return;
  }
  if (t.dataset.fw) {
    const blk = t.closest(".blk"), open = blk.classList.toggle("open");
    t.setAttribute("aria-expanded", open);
    return;
  }
  if (t.dataset.jump) {
    const blk = $(`#blk${t.dataset.jump}`);
    blk.classList.add("open"); $(".bh", blk).setAttribute("aria-expanded", "true");
    blk.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (t.dataset.del) {
    const [k, i] = t.dataset.del.split(":");
    (k === "pri" ? state.priorities : state.joy).splice(+i, 1);
    save(); return render(false);
  }
  if (t.hasAttribute("data-reset") && confirm("Delete all your progress on this device?")) {
    localStorage.removeItem(KEY); location.reload();
  }
});

document.addEventListener("keydown", (e) => {
  const main = e.target.closest("[data-expand]");
  if (main && e.target === main && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); main.click(); }
  const meter = e.target.closest(".meter");
  if (meter && ["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(e.key)) {
    e.preventDefault();
    const v = +meter.getAttribute("aria-valuenow") + (e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 1);
    setArea(meter.dataset.area, Math.max(0, Math.min(10, v)));
  }
});

let dragMeter = null;
function meterValue(meter, x) {
  const r = meter.getBoundingClientRect();
  return Math.max(1, Math.min(10, Math.ceil(((x - r.left) / r.width) * 10)));
}
document.addEventListener("pointerdown", (e) => {
  const m = e.target.closest(".meter");
  if (!m) return;
  dragMeter = m;
  m.setPointerCapture(e.pointerId);
  const v = meterValue(m, e.clientX), cur = +m.getAttribute("aria-valuenow");
  setArea(m.dataset.area, v === 1 && cur === 1 ? 0 : v);
  buzz(6);
});
document.addEventListener("pointermove", (e) => {
  if (dragMeter && e.buttons) {
    const v = meterValue(dragMeter, e.clientX);
    if (v !== +dragMeter.getAttribute("aria-valuenow")) setArea(dragMeter.dataset.area, v);
  }
});
document.addEventListener("pointerup", () => { dragMeter = null; });

document.addEventListener("submit", (e) => {
  const f = e.target.closest("[data-add]");
  if (!f) return;
  e.preventDefault();
  const v = $("input", f).value.trim();
  if (v) (f.dataset.add === "pri" ? state.priorities : state.joy).push(v);
  save(); render(false);
  $(`[data-add="${f.dataset.add}"] input`)?.focus({ preventScroll: true });
});

document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.note) {
    day().notes[t.dataset.note] = t.value; save();
    const row = t.closest(".row");
    $(".pv", row).textContent = t.value;
    row.classList.toggle("has-note", !!t.value.trim());
  } else if (t.dataset.north !== undefined) { state.northStar = t.value; save(); }
  else if (t.dataset.design) { state.design[t.dataset.design] = t.value; save(); }
  else if (t.dataset.monthly) { state.monthly[monthKey()][t.dataset.monthly] = t.value; save(); }
});

render(false);
