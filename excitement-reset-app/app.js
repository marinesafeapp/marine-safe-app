const KEY = "excitement-reset-v1";
const state = load();
const TABS = ["today", "steps", "week", "me"];
let tab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "today";
let focus = null;
let methodN = 1;
let summaryOpen = false;
let resetArmed = false;

const COL = ["#ff5a36", "#ffc53d", "#e7b84a", "#3ee0c3", "#ff8a5b", "#ffe08a", "#ff5a36"];
const AREA_COL = { health: "#ff5a36", growth: "#3ee0c3", relationships: "#ffc53d", experiences: "#ff8a5b", meaning: "#e7b84a" };
const AREA_HEX = AREA_COL;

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
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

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
function ensureFocus() {
  if (focus === null) focus = 1;
}

const LIFT = "This brings you closer";
const STAR = `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.2l2.1 6.2H18.6l-5.2 3.8 2 6.3L10 13.8 4.6 17.5l2-6.3L1.4 7.4h6.5z"/></svg>`;
function mast(right) {
  return `<div class="mast"><b>${STAR}Excitement Reset</b><span>${right}</span></div>`;
}
const CHECK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M4 12.5l5 5L20 6.5"/></svg>`;

function syncSky() {
  const app = $(".app");
  if (!app) return;
  const n = doneCount(dayKey());
  app.style.setProperty("--p", n / 7);
  app.classList.toggle("full", n === 7);
  const step = tab === "today" ? (focus || 1) : methodN;
  if (step) app.style.setProperty("--c", COL[step - 1]);
}

function sparks(n) {
  if (n === 2 && state.joy.length) return { label: "From your joy list", items: state.joy.slice(0, 3) };
  if (n === 3 && state.priorities.length) return { label: "A priority to aim at", items: state.priorities.slice(0, 3) };
  if (n === 4) {
    const goals = DESIGN_AREAS.map((a) => state.design[a.key]).filter(Boolean);
    if (goals.length) return { label: "From your life design", items: goals.slice(0, 3) };
  }
  return { label: "Need a spark? Tap one", items: STEPS[n - 1].examples.slice(0, 3) };
}

function pips(current) {
  const d = day();
  return `<div class="pips" role="group" aria-label="Steps">${STEPS.map((s) => {
    const cls = [d.done[s.n] ? "done" : "", s.n === current ? "cur" : ""].filter(Boolean).join(" ");
    return `<button data-pip="${s.n}" class="${cls}" aria-label="Step ${s.n}: ${esc(s.short)}" aria-current="${s.n === current ? "step" : "false"}"></button>`;
  }).join("")}</div>`;
}

function stageButton(n) {
  const on = !!day().done[n];
  if (!on) return `<button class="go" data-advance="${n}"><span>Done</span>${CHECK}</button>`;
  if (n < 7) return `<button class="go next" data-pip="${n + 1}"><span>Keep going</span></button>`;
  return `<button class="go next" data-finish><span>Close the day</span></button>`;
}

function viewToday() {
  ensureFocus();
  const now = new Date();
  const when = now.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" });
  const run = streak();
  const stamp = when + (run ? ` · ${run} day${run === 1 ? "" : "s"}` : "");
  if (!focus) return viewComplete(when);
  const n = focus;
  const s = STEPS[n - 1];
  const note = day().notes[n] || "";
  const src = sparks(n);
  const north = n !== 3 ? "" : state.northStar.trim()
    ? `<p class="ns">“${esc(state.northStar.trim())}”</p>`
    : `<button type="button" class="hint" data-tab="me">Set your North Star on Mine</button>`;
  return `
    <section class="stage" style="--c:${COL[n - 1]}">
      <header class="stage-top">
        ${mast(stamp)}
        ${pips(n)}
      </header>
      <div class="stage-body">
        <p class="kick">${LIFT}</p>
        <div class="stage-num" aria-hidden="true">${pad2(n)}</div>
        <h2>${esc(s.short)}</h2>
        <p class="lead">${esc(s.daily)}</p>
        ${north}
        <p class="kick spark">${src.label}</p>
        <div class="eg">${src.items.map((e) => `<button data-eg="${esc(e)}" class="${e === note ? "on" : ""}">${esc(e)}</button>`).join("")}</div>
        <label class="kick" for="note">${esc(s.prompt)}</label>
        <textarea id="note" data-note="${n}" rows="1" maxlength="140" placeholder="e.g. ${esc(s.examples[0])}">${esc(note)}</textarea>
      </div>
      <footer class="stage-foot">
        <p class="ins"><b>Insight</b>${esc(s.tip.insight)}</p>
        ${stageButton(n)}
        ${day().done[n] ? `<button class="texty" data-undo="${n}">Undo this step</button>` : ""}
      </footer>
    </section>`;
}

function viewComplete(when) {
  const q = QUOTES[new Date().getDate() % QUOTES.length];
  const run = streak();
  const stamp = when + (run ? ` · ${run} day${run === 1 ? "" : "s"}` : "");
  return `
    <section class="stage finale" style="--c:#ffc53d">
      <header class="stage-top">
        ${mast(stamp)}
        ${pips(0)}
      </header>
      <div class="stage-body">
        <p class="kick">Day complete</p>
        <div class="stage-num" aria-hidden="true">07</div>
        <h2>A day designed <em>on purpose.</em></h2>
        <p class="lead">${esc(q)}</p>
      </div>
      <footer class="stage-foot">
        <button class="go next" data-pip="1"><span>Look back at the start</span></button>
        <button class="texty" data-undo="7">Undo the last step</button>
      </footer>
    </section>`;
}

function viewSteps() {
  const s = STEPS[methodN - 1];
  const i = methodN - 1;
  return `
    <section class="fit method" style="--c:${COL[i]}">
      <header class="fit-head">
        ${mast("The method")}
        <h1>Seven moves, <em>one direction.</em></h1>
      </header>
      <div class="stairs">${STEPS.map((x, k) => `<button class="${x.n === methodN ? "on" : ""}" style="--c:${COL[k]}" data-jump="${x.n}" aria-label="Step ${x.n}">${x.n}</button>`).join("")}</div>
      <article class="detail">
        <p class="kick">${LIFT}</p>
        <h2>${esc(s.name)}</h2>
        <ol>${s.actions.map((a) => `<li>${esc(a)}</li>`).join("")}</ol>
        <p class="ins"><b>Shortcut</b>${esc(s.tip.shortcut)}</p>
      </article>
      <button class="go next practise" data-practise="${s.n}"><span>Practise this step</span></button>
    </section>`;
}

function ringSvg(vals) {
  return `<svg viewBox="0 0 260 260" role="img" aria-label="Life areas">${AREAS.map((a, i) => {
    const r = 118 - i * 21, c = 2 * Math.PI * r, v = (vals[a.key] || 0) / 10;
    return `<circle class="tr" cx="130" cy="130" r="${r}"/>
      <circle class="fg" data-ring="${a.key}" cx="130" cy="130" r="${r}" stroke="${AREA_HEX[a.key]}" stroke-dasharray="${c}" style="stroke-dashoffset:${c * (1 - v)}" transform="rotate(-90 130 130)"/>`;
  }).join("")}</svg>`;
}
function avg(vals) {
  const s = AREAS.reduce((a, x) => a + (vals[x.key] || 0), 0);
  return s ? (Math.round((s / 5) * 10) / 10).toString() : "–";
}
function viewWeek() {
  const wk = weekKey(), cur = (state.checkins[wk] = state.checkins[wk] || {});
  const days = [...Array(7)].map((_, i) => { const d = shift(new Date(), i - 6); return { d, c: doneCount(dayKey(d)) }; });
  const m = (state.monthly[monthKey()] = state.monthly[monthKey()] || {});
  const prompts = [["reflect", "Reflect", "What stood out?"], ["learn", "Learn", "What did it teach?"], ["adapt", "Adapt", "What will change?"], ["elevate", "Elevate", "What standard rises?"]];
  return `
    <section class="fit week">
      <header class="fit-head">
        ${mast("Week " + wk.slice(6))}
        <h1>This <em>week.</em></h1>
      </header>
      <div class="week-grid">
        <div class="ringbox"><div id="ringsvg">${ringSvg(cur)}</div><div class="mid"><b id="avg">${avg(cur)}</b><span>Average</span></div></div>
        <div class="meters">
          ${AREAS.map((a) => `<div class="mrow" style="--c:${AREA_COL[a.key]}">
            <div class="mh"><span>${a.label}</span><span class="mv" id="mv-${a.key}">${cur[a.key] || "–"}</span></div>
            <div class="meter" data-area="${a.key}" role="slider" tabindex="0" aria-label="${a.label}" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${cur[a.key] || 0}">${[...Array(10)].map((_, i) => `<i class="${i < (cur[a.key] || 0) ? "on" : ""}"></i>`).join("")}</div>
          </div>`).join("")}
        </div>
      </div>
      <div class="cols" aria-label="Last seven days">${days.map((w, i) => `<div class="${i === 6 ? "t" : ""}" title="${w.c}/7"><i style="height:${Math.max(w.c / 7, 0.08) * 100}%"></i><span>${w.d.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2)}</span></div>`).join("")}</div>
      <div class="month">${prompts.map(([k, l, q]) => `<label><span class="kick">${l}</span><input data-monthly="${k}" value="${esc(m[k] || "")}" placeholder="${q}" maxlength="80"></label>`).join("")}</div>
    </section>`;
}
function setArea(key, v) {
  const wk = weekKey();
  state.checkins[wk] = state.checkins[wk] || {};
  state.checkins[wk][key] = v; save();
  const meter = $(`.meter[data-area="${key}"]`);
  if (!meter) return;
  meter.setAttribute("aria-valuenow", v);
  $$("i", meter).forEach((el, i) => el.classList.toggle("on", i < v));
  $(`#mv-${key}`).textContent = v || "–";
  const ring = $(`[data-ring="${key}"]`);
  if (ring) {
    const r = +ring.getAttribute("r");
    ring.style.strokeDashoffset = 2 * Math.PI * r * (1 - v / 10);
  }
  const avgEl = $("#avg");
  if (avgEl) avgEl.textContent = avg(state.checkins[wk]);
}

function viewMe() {
  const pri = state.priorities;
  return `
    <section class="fit mine">
      <header class="fit-head">
        ${mast("Yours")}
        <h1>Make it <em>yours.</em></h1>
      </header>
      <label class="starline">
        <span class="kick">North Star</span>
        <textarea data-north rows="2" maxlength="160" placeholder="A calm, healthy, adventurous life with time for the people I love.">${esc(state.northStar)}</textarea>
      </label>
      <div class="mine-row">
        <div>
          <p class="kick">Priorities · ${pri.length} of 5</p>
          ${pri.length ? `<div class="chips">${pri.map((p, i) => `<span>${esc(p)}<button class="x" data-del="pri:${i}" aria-label="Remove ${esc(p)}">×</button></span>`).join("")}</div>` : `<p class="empty">None yet. Five is the limit.</p>`}
          ${pri.length < 5 ? `<form class="add" data-add="pri"><input placeholder="Add a priority" maxlength="60" required aria-label="Add a priority"><button>Add</button></form>` : ""}
        </div>
        <div>
          <p class="kick">Joy list</p>
          ${state.joy.length ? `<div class="chips joys">${state.joy.map((p, i) => `<span>${esc(p)}<button class="x" data-del="joy:${i}" aria-label="Remove ${esc(p)}">×</button></span>`).join("")}</div>` : `<p class="empty">None yet. They show up on step two.</p>`}
          <form class="add" data-add="joy"><input placeholder="Something that lights you up" maxlength="80" required aria-label="Add a joy"><button>Add</button></form>
        </div>
      </div>
      <div class="design">
        <p class="kick">Life design</p>
        <div class="dgrid">${DESIGN_AREAS.map((a) => `<label><span>${a.label}</span><input data-design="${a.key}" value="${esc(state.design[a.key] || "")}" placeholder="One goal" maxlength="80"></label>`).join("")}</div>
      </div>
      <button class="texty" data-reset>Reset all data</button>
    </section>`;
}

const VIEWS = { today: viewToday, steps: viewSteps, week: viewWeek, me: viewMe };

function summaryHTML() {
  const d = day();
  const n = doneCount(dayKey());
  const star = (state.northStar || "").trim();
  const rows = STEPS.map((s) => {
    const on = !!d.done[s.n];
    const note = (d.notes[s.n] || "").trim();
    return `<li class="${on ? "on" : ""}"><b>${pad2(s.n)}</b><span><em>${esc(s.short)}</em>${note ? `<small>${esc(note)}</small>` : ""}</span>${on ? CHECK : ""}</li>`;
  }).join("");
  const list = (items) => items.length ? esc(items.join(" · ")) : "None yet.";
  return `
    <section class="summary" role="dialog" aria-label="Today's summary">
      <p class="kick">Today's summary</p>
      <h2>${n ? n + " of 7 kept" : "Still open"}</h2>
      <p class="sum-star">${star ? "“" + esc(star) + "”" : "No North Star yet."}</p>
      <ul class="sum-steps">${rows}</ul>
      <div class="sum-split">
        <div><p class="kick">Priorities</p><p>${list(state.priorities)}</p></div>
        <div><p class="kick">Joy</p><p>${list(state.joy)}</p></div>
      </div>
    </section>`;
}

function render() {
  const view = $("#view");
  view.innerHTML = VIEWS[tab]();
  if (summaryOpen) view.insertAdjacentHTML("beforeend", summaryHTML());
  $$(".tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === tab));
  $(".tabs").style.setProperty("--i", TABS.indexOf(tab));
  const sum = $(".sumbtn");
  if (sum) {
    sum.setAttribute("aria-expanded", summaryOpen);
    sum.textContent = summaryOpen ? "Close" : "Summary";
  }
  syncSky();
  const body = $(".stage-body, .detail");
  if (body && !reduced() && !summaryOpen) body.classList.add("swap");
}
function go(next) {
  if (!TABS.includes(next)) next = "today";
  summaryOpen = false;
  tab = next;
  history.replaceState(null, "", "#" + next);
  render();
}
function showStep(n) {
  focus = n;
  if (tab !== "today") tab = "today";
  history.replaceState(null, "", "#today");
  render();
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("button, a");
  if (!t) return;
  if (t.dataset.summary !== undefined) { summaryOpen = !summaryOpen; render(); return; }
  if (t.dataset.tab) return go(t.dataset.tab);
  if (t.dataset.advance) {
    const n = +t.dataset.advance;
    day().done[n] = true; save(); buzz();
    focus = n < 7 ? n + 1 : 0;
    render();
    return;
  }
  if (t.dataset.finish !== undefined) { focus = 0; render(); return; }
  if (t.dataset.pip) return showStep(+t.dataset.pip);
  if (t.dataset.undo) {
    const n = +t.dataset.undo;
    day().done[n] = false; save();
    focus = n;
    render();
    return;
  }
  if (t.dataset.eg !== undefined) {
    const ta = $("#note");
    if (!ta) return;
    ta.value = ta.value === t.dataset.eg ? "" : t.dataset.eg;
    day().notes[ta.dataset.note] = ta.value; save();
    $$("[data-eg]").forEach((b) => b.classList.toggle("on", b.dataset.eg === ta.value));
    return;
  }
  if (t.dataset.jump) { methodN = +t.dataset.jump; render(); return; }
  if (t.dataset.practise) { methodN = +t.dataset.practise; return showStep(methodN); }
  if (t.dataset.del) {
    const [k, i] = t.dataset.del.split(":");
    (k === "pri" ? state.priorities : state.joy).splice(+i, 1);
    save(); return render();
  }
  if (t.hasAttribute("data-reset")) {
    if (!resetArmed) {
      resetArmed = true;
      t.textContent = "Tap again to erase";
      setTimeout(() => {
        resetArmed = false;
        if (t.isConnected) t.textContent = "Reset all data";
      }, 2800);
      return;
    }
    localStorage.removeItem(KEY);
    location.reload();
  }
});

document.addEventListener("keydown", (e) => {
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
  save(); render();
  $(`[data-add="${f.dataset.add}"] input`)?.focus({ preventScroll: true });
});

document.addEventListener("input", (e) => {
  const t = e.target;
  if (t.dataset.note) {
    day().notes[t.dataset.note] = t.value; save();
    $$("[data-eg]").forEach((b) => b.classList.toggle("on", b.dataset.eg === t.value));
  } else if (t.dataset.north !== undefined) { state.northStar = t.value; save(); }
  else if (t.dataset.design) { state.design[t.dataset.design] = t.value; save(); }
  else if (t.dataset.monthly) { state.monthly[monthKey()][t.dataset.monthly] = t.value; save(); }
});

render();
