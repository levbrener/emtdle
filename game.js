{
/* Day 1 of the game: year, month (0 = January), day. Set once, then leave alone. */
const LAUNCH = [2026, 11, 29];
const MAX = 6, KEY = "emtdle";
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const norm = s => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/* ---- guess list ---- */
const POOL = [
  ...CASES.map(c => ({ name: c.dx, sys: c.sys, aka: c.aka })),
  ...Object.entries(DECOYS).flatMap(([sys, l]) => l.map(name => ({ name, sys, aka: [] })))
].sort((a, b) => a.name.localeCompare(b.name));
for (const p of POOL) p.keys = [p.name, ...p.aka].map(norm);
const exact = q => POOL.find(p => p.keys.includes(norm(q)));
function search(q) {
  const n = norm(q); if (!n) return [];
  const score = p => Math.min(...p.keys.map(k => k === n ? 0 : k.startsWith(n) ? 1 : (" " + k).includes(" " + n) ? 2 : k.includes(n) && n.length > 2 ? 3 : 9));
  return POOL.map(p => [score(p), p]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 8).map(x => x[1]);
}

/* ---- saved data (this browser only) ---- */
const blank = { today: null, seen: false, stats: { played: 0, won: 0, streak: 0, best: 0, last: 0, dist: [0, 0, 0, 0, 0, 0] } };
let store = blank;
try { store = { ...blank, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };

/* ---- which case ---- */
const dayNow = () => { const d = new Date(); return Math.max(1, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(...LAUNCH)) / 864e5) + 1); };
const at = i => CASES[((i % CASES.length) + CASES.length) % CASES.length];
let day, c, g, practice = false, lastPractice = 0;

function loadDaily() {
  practice = false; day = dayNow(); c = at(day - 1);
  if (store.today?.day !== day || store.today.dx !== c.dx) store.today = { day, dx: c.dx, guesses: [] };
  g = store.today.guesses; draw();
}
function loadPractice() {
  /* Practice uses the cases furthest from their next turn, so it never spoils the coming weeks. */
  const span = Math.floor(CASES.length / 2); let back;
  do back = 1 + Math.floor(Math.random() * span); while (back === lastPractice);
  lastPractice = back; practice = true; c = at(day - 1 - back); g = []; draw();
  scrollTo({ top: 0 }); $("guess").focus({ preventScroll: true });
}
const won = () => g.at(-1)?.r === "hit";
const over = () => won() || g.length >= MAX;

/* ---- drawing ---- */
const LABEL = { hit: "Correct", near: "Right system", miss: "Wrong system", skip: "Skipped" };
function draw(fresh) {
  const done = over(), shown = done ? MAX : g.length + 1;
  $("case-no").textContent = practice ? "Practice case" : `Case ${day}, ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })}`;
  $("patient").textContent = c.pt;
  $("complaint").textContent = c.cc.toLowerCase();
  $("findings").replaceChildren(...c.f.map((t, i) => {
    const open = i < shown, li = el("li", null, open ? (fresh && i === g.length ? "new" : "") : "shut");
    const s = el("span", open ? t : null); if (!open) s.setAttribute("aria-label", "Not revealed yet");
    li.append(el("b", i + 1), s); return li;
  }));
  $("count").textContent = `Guess ${Math.min(g.length + 1, MAX)} of ${MAX}`;
  $("skip").textContent = g.length === MAX - 1 ? "Give up" : "Skip, show next finding";
  $("form").hidden = done; $("result").hidden = !done;
  $("log-wrap").hidden = !g.length;
  $("log").replaceChildren(...g.map(x => { const li = el("li"); li.append(el("i", null, x.r), el("span", x.name || "No guess"), el("small", LABEL[x.r])); return li; }));
  if (done) {
    $("verdict").textContent = won() ? (g.length === 1 ? "Correct on the first guess" : `Correct in ${g.length} guesses`) : "Out of guesses";
    $("answer").textContent = c.dx; $("why").textContent = c.why; $("care").textContent = c.care;
    $("share").hidden = practice; $("share").textContent = "Copy result"; $("back").hidden = !practice;
    $("practice").textContent = practice ? "Another practice case" : "Try a practice case";
    tick();
  }
}
function tick() {
  const n = new Date(), m = Math.ceil((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 6e4);
  $("next").textContent = practice ? "Practice cases do not change your stats." : `Next case in ${Math.floor(m / 60)} hr ${m % 60} min.`;
}

/* ---- playing ---- */
function play(entry) {
  if (!practice && dayNow() !== day) { loadDaily(); say("A new day started, so here is today's case."); return; }
  g.push(entry);
  $("guess").value = ""; closeList(); say("");
  if (over() && !practice) {
    const s = store.stats; s.played++;
    if (won()) { s.won++; s.dist[g.length - 1]++; s.streak = s.last === day - 1 ? s.streak + 1 : 1; s.last = day; s.best = Math.max(s.best, s.streak); }
    else s.streak = 0;
  }
  if (!practice) save();
  draw(true);
  if (over()) { $("result").focus({ preventScroll: true }); $("result").scrollIntoView({ block: "nearest" }); }
  else { say(entry.r === "near" ? `Not ${entry.name}, but you have the right body system.` : entry.r === "miss" ? `Not ${entry.name}. Check the new finding.` : "New finding revealed."); $("findings").children[g.length].scrollIntoView({ block: "nearest" }); }
}
const say = t => { $("msg").textContent = t; };
$("form").onsubmit = e => {
  e.preventDefault();
  const q = $("guess").value, p = exact(q);
  if (!q.trim()) return say("Type a diagnosis, then submit it.");
  if (!p) { openList(); return say("Pick a diagnosis from the list."); }
  if (g.some(x => x.name === p.name)) return say(`You already guessed ${p.name}.`);
  play({ name: p.name, r: p.name === c.dx ? "hit" : p.sys === c.sys ? "near" : "miss" });
};
$("skip").onclick = () => play({ r: "skip" });
$("practice").onclick = loadPractice;
$("back").onclick = () => { loadDaily(); scrollTo({ top: 0 }); };

/* ---- suggestions ---- */
let hits = [], cur = -1;
function closeList() { $("options").hidden = true; $("guess").setAttribute("aria-expanded", "false"); $("guess").removeAttribute("aria-activedescendant"); cur = -1; }
function openList() {
  hits = search($("guess").value); cur = -1; if (!hits.length) return closeList();
  $("options").replaceChildren(...hits.map((p, i) => { const li = el("li", p.name); li.id = "opt" + i; li.setAttribute("role", "option"); return li; }));
  $("options").hidden = false; $("guess").setAttribute("aria-expanded", "true"); mark();
}
function mark() {
  [...$("options").children].forEach((li, i) => li.setAttribute("aria-selected", i === cur));
  if (cur >= 0) { $("guess").setAttribute("aria-activedescendant", "opt" + cur); $("options").children[cur].scrollIntoView({ block: "nearest" }); }
}
const pick = i => { $("guess").value = hits[i].name; closeList(); say(""); };
$("guess").oninput = () => { say(""); openList(); };
$("guess").onfocus = () => { if (matchMedia("(pointer:coarse)").matches) setTimeout(() => $("form").scrollIntoView({ block: "start" }), 250); };
$("guess").onblur = () => setTimeout(closeList, 150);
$("guess").onkeydown = e => {
  if ($("options").hidden) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); cur = (cur + (e.key === "ArrowDown" ? 1 : cur < 0 ? 0 : -1) + hits.length) % hits.length; mark(); }
  else if (e.key === "Enter" && cur >= 0) { e.preventDefault(); pick(cur); }
  else if (e.key === "Escape") closeList();
};
$("options").onpointerdown = e => e.preventDefault();
$("options").onclick = e => { const li = e.target.closest("li"); if (li) { pick(+li.id.slice(3)); $("guess").focus({ preventScroll: true }); } };

/* ---- share, dialogs ---- */
$("share").onclick = async () => {
  const sq = { hit: "🟩", near: "🟨", miss: "🟥", skip: "⬜" };
  const url = location.protocol === "https:" && location.hostname.endsWith("github.io") ? "\n" + location.origin + location.pathname : "";
  const text = `EMT'dle ${day} ${won() ? g.length : "X"}/${MAX}\n${g.map(x => sq[x.r]).join("")}${url}`;
  try { await navigator.clipboard.writeText(text); $("share").textContent = "Copied"; }
  catch { $("next").textContent = text; }
};
const show = id => $(id).showModal();
$("open-help").onclick = () => show("help");
$("open-about").onclick = () => show("about");
$("open-stats").onclick = () => {
  const s = store.stats, live = s.last >= dayNow() - 1 ? s.streak : 0;
  $("nums").replaceChildren(...[["Played", s.played], ["Win %", s.played ? Math.round(100 * s.won / s.played) : 0], ["Streak", live], ["Best streak", s.best]].map(([k, v]) => { const d = el("div"); d.append(el("dt", k), el("dd", v)); return d; }));
  const top = Math.max(1, ...s.dist);
  $("dist").replaceChildren(...s.dist.map((n, i) => { const d = el("div"), b = el("span", n); b.style.width = 88 * n / top + "%"; d.append(el("strong", i + 1), b); return d; }));
  show("stats");
};
for (const d of document.querySelectorAll("dialog")) d.onclick = e => { if (e.target === d || e.target.classList.contains("close")) d.close(); };

loadDaily();
setInterval(tick, 30000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && !practice && dayNow() !== day) loadDaily(); });
if (!store.seen) { store.seen = true; save(); show("help"); }
}
