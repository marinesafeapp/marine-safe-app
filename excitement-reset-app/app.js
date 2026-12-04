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
const SUN_Y0 = 186, SUN_Y1 = 108;
function sunY(n) { return SUN_Y0 - ((SUN_Y0 - SUN_Y1) / 7) * n; }

function scene() {
  let rays = "";
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i * Math.PI) / 6, c = Math.cos(a), s = Math.sin(a);
    rays += `<line class="ray" data-ray="${i + 1}" x1="${(c * 78).toFixed(1)}" y1="${(s * 78).toFixed(1)}" x2="${(c * 102).toFixed(1)}" y2="${(s * 102).toFixed(1)}"/>`;
  }
  return `<svg class="scene" viewBox="0 0 390 260" aria-hidden="true">
    <g class="sun" id="sun" style="transform:translate(195px,262px)">
      <circle class="glow" r="66"/>
      ${rays}
      <circle class="sunbody" r="62"/>
      <circle r="46" fill="none" stroke="#16130F" stroke-width="1.5" opacity=".25"/>
      <circle r="30" fill="none" stroke="#16130F" stroke-width="1.5" opacity=".18"/>
    </g>
    <path d="M0 170L46 132L98 100L168 160L200 176L254 150L306 120L354 152L390 136V260H0Z" fill="#0E4B47"/>
    <path d="M98 100V68" stroke="#16130F" stroke-width="3"/>
    <path d="M98 68L126 76L98 84Z" fill="#16130F"/>
    <path d="M0 208L68 178L128 200L200 186L262 204L330 178L390 198V260H0Z" fill="#16130F"/>
    <text class="lab" x="20" y="222">Today</text>
    <text x="20" y="254"><tspan class="cnt" id="cnt">0</tspan><tspan class="cnt-s">/7</tspan></text>
    <text class="lab" x="370" y="222" text-anchor="end">Day streak</text>
    <text x="370" y="254" text-anchor="end"><tspan class="cnt" id="str">0</tspan></text>
  </svg>`;
}

const CHECK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M4 12.5l5 5L20 6.5"/></svg>`;
function currentStep() {
  const d = day(), u = STEPS.find((s) => !d.done[s.n]);
  return u ? u.n : 0;
}
function nextHTML() {
  const n = currentStep();
  if (!n) {
    return `<div class="nx"><p class="kick">Day complete</p><h2>All seven.</h2><p class="nx-d">That's a day designed on purpose. See you tomorrow.</p><button class="link2" data-undo>Undo last step</button></div>`;
  }
  const s = STEPS[n - 1];
  return `<div class="nx">
    <div class="nx-h"><span class="tile">${pad2(n)}</span><p class="kick">Step ${n} of 7 \u2014 Up next</p></div>
    <button class="nx-t" data-select="${n}"><h2>${esc(s.short)}</h2><p class="nx-d">${esc(s.daily)}</p></button>
    <button class="go" data-toggle="${n}"><span>Done</span>${CHECK}</button>
    <button class="link2" data-select="${n}">Open step and add a note \u2192</button>
  </div>`;
}
function paintNext(anim) {
  const el = $("#next");
  if (!el) return;
  const n = currentStep(), i = n - 1;
  el.style.setProperty("--c", n ? COL[i][0] : "var(--ink)");
  el.style.setProperty("--on", n ? COL[i][1] : "var(--saffron)");
  if (!anim) { el.innerHTML = nextHTML(); return; }
  el.classList.add("out");
  setTimeout(() => { el.innerHTML = nextHTML(); el.classList.remove("out"); }, 170);
}
function paintList() {
  const d = day(), cur = currentStep();
  $$(".r").forEach((r) => {
    const n = +r.dataset.r, on = !!d.done[n];
    r.classList.toggle("done", on);
    r.classList.toggle("cur", n === cur && !on);
    $(".b", r).setAttribute("aria-pressed", on);
  });
}

function viewToday() {
  const d = day(dayKey()), now = new Date();
  const bars = [...Array(14)].map((_, i) => {
    const c = doneCount(dayKey(shift(now, i - 13)));
    const cls = i === 13 ? "t" : c === 0 ? "z" : "";
    return `<i class="${cls}" style="--i:${i};height:${c === 0 ? 4 : 8 + (c / 7) * 92}%" title="${c}/7"></i>`;
  }).join("");
  const rows = STEPS.map((s, i) => `
    <article class="r ${d.done[s.n] ? "done" : ""}" data-r="${s.n}" style="${stepStyle(i)}">
      <button class="t" data-select="${s.n}"><span class="n">${pad2(s.n)}</span><h3>${esc(s.short)}</h3></button>
      <button class="b" data-toggle="${s.n}" aria-pressed="${!!d.done[s.n]}" aria-label="Mark ${esc(s.short)} done">${CHECK}</button>
    </article>`).join("");
  return `
    <section class="hero" id="hero">
      ${mast(now.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" }))}
      <h2 class="headline" id="headline">${headlineHTML(0)}</h2>
      ${scene()}
    </section>
    <section class="next" id="next" aria-live="polite"></section>
    <section class="seven">
      <p class="kick"><span>All seven</span><span>Tap one to open it</span></p>
      <div class="list7">${rows}</div>
    </section>
    <section class="strip">
      <div class="top"><p class="kick">Last 14 days</p><p class="kick">Today in red</p></div>
      <div class="bars14">${bars}</div>
    </section>`;
}

let headKey = -1;
function paintToday() {
  const hero = $("#hero");
  if (!hero) return;
  const key = dayKey(), d = day(key);
  const n = doneCount(key);
  hero.style.setProperty("--p", n / 7);
  hero.classList.toggle("late", n >= 5);
  hero.classList.toggle("full", n === 7);
  $("#sun").style.transform = `translate(195px, ${sunY(n)}px)`;
  $$(".ray").forEach((r) => {
    const on = !!d.done[r.dataset.ray];
    r.style.setProperty("--d", on ? ".3s" : "0s");
    r.classList.toggle("on", on);
  });
  $("#cnt").textContent = n;
  $("#str").textContent = streak();
  if (headKey !== n) { headKey = n; $("#headline").innerHTML = headlineHTML(n); }
}
function setDone(n, v) {
  day().done[n] = v; save();
  if (v) buzz();
  paintToday(); paintList(); paintNext(true);
}
function tickStep(n) { setDone(n, !day().done[n]); }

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
          <span class="bn">${pad2(s.n)}</span><span class="bt">${esc(s.name)}</span><span class="pm" aria-hidden="true"></span>
        </button>
        <div class="bx"><div><div class="in">
          <ol>${s.actions.map((a) => `<li>${esc(a)}</li>`).join("")}</ol>
          <div class="tip">
            <p class="kick">Expert tip</p>
            <dl><dt>Insight</dt><dd>${esc(s.tip.insight)}</dd><dt>Mistake</dt><dd>${esc(s.tip.mistake)}</dd><dt>Shortcut</dt><dd>${esc(s.tip.shortcut)}</dd></dl>
          </div>
          <button class="practise" data-select="${s.n}">Practise this step <span aria-hidden="true">\u2192</span></button>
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

/* ---------- Single-step view ---------- */
let svEl = null, svN = 0;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function svButton(n) {
  const on = !!day().done[n];
  return on ? `<button class="go undo" data-svdone><span>Done. Tap to undo</span></button>` : `<button class="go" data-svdone><span>Mark done</span>${CHECK}</button>`;
}
function svInner(n) {
  const s = STEPS[n - 1], d = day(), note = d.notes[n] || "";
  return `
    <div class="sv-top">
      <button class="sv-back" data-svclose><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Back</span></button>
      <span class="sv-count">${pad2(n)} / 07</span>
    </div>
    <div class="sv-pips" role="group" aria-label="Steps">${STEPS.map((x) => `<button data-svgo="${x.n}" class="${d.done[x.n] ? "done" : ""} ${x.n === n ? "cur" : ""}" aria-label="Step ${x.n}: ${esc(x.short)}"></button>`).join("")}</div>
    <div class="sv-body svin">
      <div class="sv-num" aria-hidden="true">${pad2(n)}</div>
      <h2>${esc(s.name)}</h2>
      <p class="sv-lead">${esc(s.daily)}</p>
      ${n === 3 && state.northStar ? `<p class="ns">\u201C${esc(state.northStar)}\u201D</p>` : ""}
      <p class="kick">Need a spark? Tap one</p>
      <div class="eg">${s.examples.map((e) => `<button data-eg="${esc(e)}" class="${e === note ? "on" : ""}">${esc(e)}</button>`).join("")}</div>
      <label class="kick" for="svnote">${esc(s.prompt)}</label>
      <textarea id="svnote" data-note="${n}" rows="2" maxlength="140" placeholder="e.g. ${esc(s.examples[0])}">${esc(note)}</textarea>
    </div>
    <div class="sv-foot svin">
      <p class="sv-ins"><b>Insight</b>${esc(s.tip.insight)}</p>
      ${svButton(n)}
    </div>`;
}
function openStep(n, origin) {
  if (svEl) return;
  const el = document.createElement("div");
  el.className = "sv"; el.id = "sv"; el.tabIndex = -1;
  el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", `Step ${n}: ${STEPS[n - 1].name}`);
  el.style.setProperty("--c", COL[n - 1][0]); el.style.setProperty("--on", COL[n - 1][1]);
  el.innerHTML = svInner(n);
  $(".app").appendChild(el);
  svEl = el; svN = n;
  document.body.style.overflow = "hidden";
  if (origin && !reduced()) {
    const r = origin.getBoundingClientRect(), b = el.getBoundingClientRect();
    el.style.clipPath = `inset(${Math.max(0, r.top)}px ${Math.max(0, b.right - r.right)}px ${Math.max(0, window.innerHeight - r.bottom)}px ${Math.max(0, r.left - b.left)}px)`;
    void el.offsetWidth;
    el.classList.add("opening");
    el.style.clipPath = "inset(0px 0px 0px 0px)";
    setTimeout(() => { el.classList.remove("opening"); el.style.clipPath = ""; }, 720);
  }
  history.pushState({ sv: n }, "");
  el.focus({ preventScroll: true });
}
function showStep(n, dir) {
  if (!svEl || n === svN) return;
  svN = n;
  svEl.style.setProperty("--c", COL[n - 1][0]); svEl.style.setProperty("--on", COL[n - 1][1]);
  svEl.style.setProperty("--dir", dir);
  svEl.setAttribute("aria-label", `Step ${n}: ${STEPS[n - 1].name}`);
  svEl.innerHTML = svInner(n);
}
function nextUndone(from) {
  const d = day();
  for (let k = 1; k < 7; k++) { const n = ((from - 1 + k) % 7) + 1; if (!d.done[n]) return n; }
  return 0;
}
function svDone() {
  const n = svN, was = !!day().done[n];
  setDone(n, !was);
  $$(".sv-pips button", svEl).forEach((b) => b.classList.toggle("done", !!day().done[+b.dataset.svgo]));
  const btn = $(".go", svEl);
  if (was) { btn.outerHTML = svButton(n); return; }
  btn.classList.add("ok");
  btn.innerHTML = `<span>Done</span>${CHECK}`;
  setTimeout(() => {
    if (!svEl || svN !== n) return;
    const nxt = nextUndone(n);
    nxt ? showStep(nxt, 1) : closeStep();
  }, reduced() ? 150 : 850);
}
function svExample(btn) {
  const ta = $("#svnote", svEl), v = btn.dataset.eg;
  ta.value = ta.value === v ? "" : v;
  day().notes[svN] = ta.value; save();
  $$("[data-eg]", svEl).forEach((b) => b.classList.toggle("on", b.dataset.eg === ta.value));
}
function closeStep() {
  if (!svEl) return;
  if (history.state && history.state.sv) history.back(); else closeStepNow();
}
function closeStepNow() {
  if (!svEl) return;
  const el = svEl; svEl = null; svN = 0;
  document.body.style.overflow = "";
  el.classList.add("closing");
  setTimeout(() => el.remove(), reduced() ? 0 : 320);
}
window.addEventListener("popstate", closeStepNow);
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && svEl) closeStep(); });

/* ---------- Shell ---------- */
const VIEWS = { today: viewToday, steps: viewSteps, week: viewWeek, me: viewMe };

function render(animate) {
  const view = $("#view");
  view.innerHTML = VIEWS[tab]();
  $$(".tab").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === tab));
  $(".tabs").style.setProperty("--i", TABS.indexOf(tab));
  if (animate) { view.classList.add("enter"); setTimeout(() => view.classList.remove("enter"), 900); }
  if (tab === "today") { headKey = -1; paintNext(false); paintList(); requestAnimationFrame(() => requestAnimationFrame(paintToday)); }
}
function go(next) {
  if (!TABS.includes(next)) next = "today";
  tab = next;
  history.replaceState(null, "", "#" + next);
  window.scrollTo(0, 0);
  render(true);
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("button, a");
  if (!t) return;
  if (t.dataset.tab) return go(t.dataset.tab);
  if (t.dataset.toggle) return tickStep(+t.dataset.toggle);
  if (t.dataset.select) return openStep(+t.dataset.select, t.closest(".r, .blk, .next") || t);
  if (t.dataset.svclose !== undefined) return closeStep();
  if (t.dataset.svgo) return showStep(+t.dataset.svgo, +t.dataset.svgo > svN ? 1 : -1);
  if (t.dataset.svdone !== undefined) return svDone();
  if (t.dataset.eg !== undefined) return svExample(t);
  if (t.dataset.undo !== undefined) {
    const d = day(), last = [...STEPS].reverse().find((s) => d.done[s.n]);
    if (last) { d.done[last.n] = false; save(); }
    paintToday(); paintList(); paintNext(true);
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
    $$("[data-eg]", svEl || document).forEach((b) => b.classList.toggle("on", b.dataset.eg === t.value));
  } else if (t.dataset.north !== undefined) { state.northStar = t.value; save(); }
  else if (t.dataset.design) { state.design[t.dataset.design] = t.value; save(); }
  else if (t.dataset.monthly) { state.monthly[monthKey()][t.dataset.monthly] = t.value; save(); }
});

render(false);
