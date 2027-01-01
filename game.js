{
/* Day 1 of the game: year, month (0 = January), day. Set once, then leave alone. */
const LAUNCH = [2026, 11, 29];
/* Where "Report a problem with this case" goes: paste a Google Form link between the quotes. While it is empty,
   reports go to GitHub Issues. */
const REPORT_FORM = "https://docs.google.com/forms/d/e/1FAIpQLSdCbTcRZT8bQ1dNhc4RxUMwn1aRcvbMmeqlWdY8GNowlTmLgQ/viewform";
const MAX = 6, KEY = "emtdle";
const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const norm = s => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/* ---- guess list ---- */
/* Daily cases are guessed from the daily list. Practice is guessed from the practice bank only, so the
   practice screen never shows a daily answer. Both lists include the decoys. */
const withKeys = list => {
  const seen = new Map();
  for (const p of list) if (!seen.has(p.name)) seen.set(p.name, { ...p, keys: [p.name, ...p.aka].map(norm) });
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name));
};
const decoyEntries = Object.entries(DECOYS).flatMap(([sys, l]) => l.map(name => ({ name, sys, aka: [] })));
const DAILY_POOL = withKeys([...CASES.map(c => ({ name: c.dx, sys: c.sys, aka: c.aka })), ...decoyEntries]);
const PRACTICE_POOL = withKeys([...BANK.map(c => ({ name: c.dx, sys: c.sys, aka: c.aka })), ...decoyEntries]);
const pool = () => practice ? PRACTICE_POOL : DAILY_POOL;
/* The arrow button lists only these common diagnoses, so the list stays short. Typing still searches the full pool.
   Practice uses bank names only, since bank names are never daily answers. */
const SHORT_DAILY = new Set([
  "Asthma attack", "COPD exacerbation", "Pulmonary embolism", "Spontaneous pneumothorax",
  "Foreign body airway obstruction", "Hypoglycemia", "Diabetic ketoacidosis",
  "Hyperosmolar hyperglycemic syndrome", "Hyperkalemia", "Insulin pump malfunction", "Tension pneumothorax",
  "Femur fracture", "Cervical spine fracture", "Hip fracture", "Gunshot wound to the chest",
  "Opioid overdose", "Carbon monoxide poisoning", "Alcohol withdrawal", "Stimulant overdose",
  "Acetaminophen overdose", "Ectopic pregnancy", "Placental abruption", "Eclampsia", "Early rupture of membranes",
  "Postpartum hemorrhage", "Heat stroke", "Hypothermia", "Drowning", "Frostbite", "Heat exhaustion",
  "Acute myocardial infarction", "Congestive heart failure", "Aortic dissection", "Ventricular tachycardia",
  "Anxiety racing heart", "Ischemic stroke", "Hemorrhagic stroke", "Status epilepticus",
  "Febrile seizure", "Concussion", "Anaphylaxis", "Angioedema", "Stevens-Johnson syndrome",
  "Penicillin allergic reaction", "Appendicitis", "Bowel obstruction", "Upper gastrointestinal bleed",
  "Pancreatitis", "Cholecystitis", "Sepsis", "Meningitis", "Pneumonia", "Influenza", "Necrotizing fasciitis",
  "Testicular torsion", "Kidney stones", "Acute urinary retention", "Pyelonephritis",
  "Urinary tract infection", "Hyperventilation syndrome", "Autism-related meltdown", "Suicidal ideation",
  "Opioid withdrawal", "Acute stress reaction", "Sickle cell crisis", "Acute chest syndrome",
  "Infection after chemotherapy", "Thrombocytopenia", "Bleeding disorder"
]);
const SHORT_PRACTICE = new Set([
  "Nursemaid's elbow", "Toddler's fracture", "Achilles tendon rupture", "Broken toe",
  "Cellulitis", "Rotavirus infection", "Gas gangrene", "Alcoholic ketoacidosis", "Peptic ulcer disease",
  "Cirrhosis", "Iron deficiency in a child", "First-degree heart block", "Opioid pulmonary edema",
  "Benign prostatic hyperplasia", "Chronic kidney disease", "Postpartum depression", "Bacterial vaginosis",
  "Chemical nerve agent poisoning", "Systemic lupus erythematosus", "Target-shaped rash",
  "Borderline personality crisis", "Major depression with psychotic features", "Stress-induced psychosis",
  "Binge eating disorder", "Heat syncope", "Several bee stings", "Rattlesnake envenomation",
  "Smoke inhalation injury", "Greenstick fracture", "Swimmer's ear", "Fifth disease",
  "Type 1 diabetes in a child", "Hashimoto thyroiditis", "Adrenal crisis", "Magnesium overdose", "Infant reflux",
  "Abdominal infection after surgery", "Lactose intolerance", "Childhood tic disorder", "Spinal stenosis", "Seizure after a head injury",
  "Post-viral fatigue", "Wrist drop", "Iron buildup from transfusions", "Multiple myeloma",
  "Blood clotting tendency", "Chronic leukemia", "Blood clot in the heart", "Heart block after heart surgery",
  "Coronary artery spasm", "Heart failure after pregnancy", "Black lung disease", "Vaping lung injury",
  "Sarcoidosis", "Reflux cough", "Chronic pelvic pain", "Testicular cancer",
  "Kidney-related high blood pressure", "Ovarian cancer", "Breast cancer", "Urine infection in pregnancy",
  "Mushroom poisoning", "Poisonous plant ingestion", "Anticholinergic poisoning", "Antibiotic overdose",
  "Autoimmune muscle weakness", "Autoimmune dry eyes and mouth", "Red meat allergy", "Dissociative identity disorder",
  "Diving ear injury"
]);
const BROWSE_DAILY = DAILY_POOL.filter(p => SHORT_DAILY.has(p.name));
const BROWSE_PRACTICE = PRACTICE_POOL.filter(p => SHORT_PRACTICE.has(p.name));
const browse = () => (practice ? BROWSE_PRACTICE : BROWSE_DAILY);
const exact = q => pool().find(p => p.keys.includes(norm(q)));
function search(q) {
  const n = norm(q); if (!n) return [];
  const score = p => Math.min(...p.keys.map(k => k === n ? 0 : k.startsWith(n) ? 1 : (" " + k).includes(" " + n) ? 2 : k.includes(n) && n.length > 2 ? 3 : 9));
  return pool().map(p => [score(p), p]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 8).map(x => x[1]);
}

/* ---- saved data (this browser only) ---- */
const blank = { today: null, seen: false, stats: { played: 0, won: 0, streak: 0, best: 0, last: 0, dist: [0, 0, 0, 0, 0, 0] } };
let store = blank;
try { store = { ...blank, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };

/* ---- which case ---- */
const dayNow = () => { const d = new Date(); return Math.max(1, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(...LAUNCH)) / 864e5) + 1); };
const at = i => CASES[((i % CASES.length) + CASES.length) % CASES.length];
let day, c, g, practice = false, lastPractice = -1;

function loadDaily() {
  practice = false; day = dayNow(); c = at(day - 1);
  if (store.today?.day !== day || store.today.dx !== c.dx) store.today = { day, dx: c.dx, guesses: [] };
  g = store.today.guesses; resetInput(); draw();
}
/* A new case starts with an empty box and no open list. */
const resetInput = () => { $("guess").value = ""; closeList(); say(""); };
/* ---- practice and topics ---- */
/* Practice draws only from BANK (bank.js), which is never part of the daily schedule. Each topic has 10 cases:
   "Children and teens" is every patient under 18; each body system is its adult (18+) cases. */
const PEDS = "Children and teens";  /* topic for patients under 18 */
let topic = "";                     /* "" means all topics */
/* Read the leading age only, so "61-year-old man, two weeks after surgery" counts as an adult. */
const ageOf = x => { const m = /^(\d+)-(year|month|week|day)/.exec(x.pt); return !m ? NaN : m[2] === "year" ? +m[1] : 0; };
const inTopic = (x, t) => !t ? true : t === PEDS ? ageOf(x) < 18 : ageOf(x) >= 18 && x.sys === t;
const bankPool = t => BANK.map((x, i) => i).filter(i => inTopic(BANK[i], t));
/* The Practice screen (#hub) takes the place of the case while it is open. */
const main = document.querySelector("main");
function setView(v) { main.dataset.view = v; $("hub").hidden = v !== "hub"; }
function openHub() {
  const systems = [...new Set(BANK.map(x => x.sys))].sort();
  const choices = [["", "All topics"], ...systems.map(s => [s, s]), [PEDS, PEDS]];
  $("topic-list").replaceChildren(...choices.map(([t, label]) => {
    const n = bankPool(t).length, b = el("button", null, "topic");
    b.type = "button"; b.disabled = n === 0;
    b.append(el("span", label), el("small", n ? `${n} ${n === 1 ? "case" : "cases"}` : "none right now"));
    b.onclick = () => startPractice(t);
    return b;
  }));
  setView("hub"); scrollTo({ top: 0 }); $("hub").tabIndex = -1; $("hub").focus({ preventScroll: true });
}
function startPractice(t) { topic = t; loadPractice(); }
function loadPractice() {
  let choices = bankPool(topic);
  if (!choices.length) { topic = ""; choices = bankPool(""); }
  let choice;
  do choice = choices[Math.floor(Math.random() * choices.length)]; while (choices.length > 1 && choice === lastPractice);
  lastPractice = choice; practice = true; c = BANK[choice]; g = []; resetInput(); setView("game"); draw();
  scrollTo({ top: 0 }); $("guess").focus({ preventScroll: true });
}
const won = () => g.at(-1)?.r === "hit";
const over = () => won() || g.length >= MAX;

/* A small confetti burst on a win. Skipped when the reader prefers less motion. */
function celebrate() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#157f3d", "#f4c20d", "#d8232a", "#d9f03a", "#ffffff"];
  const box = el("div", null, "confetti-box");
  for (let i = 0; i < 40; i++) {
    const bit = el("span", null, "bit");
    bit.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % colors.length]};--dx:${(Math.random() - 0.5) * 160}px;--rot:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * 0.4}s;animation-duration:${1.8 + Math.random() * 0.9}s`;
    box.append(bit);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 3200);
}

/* ---- drawing ---- */
const LABEL = { hit: "Correct", near: "Right system", miss: "Wrong system", skip: "Skipped" };
function draw(fresh) {
  const done = over(), shown = done ? MAX : g.length + 1;
  $("case-no").textContent = practice ? "Practice case" : `Case ${day}, ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric" })}`;
  $("practice-label").textContent = `Topic: ${topic || "All topics"}`;
  $("practice-bar").hidden = !practice;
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
    $("share").hidden = practice; $("share").textContent = "Copy result";
    $("report").href = REPORT_FORM || ("https://github.com/levbrener/emtdle/issues/new?title=" + encodeURIComponent(`${practice ? "Practice" : "Case " + day}: ${c.dx}`));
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
  if (won()) celebrate();
  else { say(entry.r === "near" ? `Not ${entry.name}, but you have the right body system.` : entry.r === "miss" ? `Not ${entry.name}. Check the new finding.` : "New finding revealed."); $("findings").children[g.length]?.scrollIntoView({ block: "nearest" }); }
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
const toToday = () => { loadDaily(); setView("game"); scrollTo({ top: 0 }); };
/* The header button. If today's case is already on screen, it only scrolls to the top, so a half-typed guess stays. */
const goToday = () => { if (!practice && $("hub").hidden && dayNow() === day) return scrollTo({ top: 0 }); toToday(); };
$("practice").onclick = () => (practice ? loadPractice() : openHub());
$("open-practice").onclick = openHub;
$("pick-topic").onclick = openHub;
$("to-today").onclick = toToday;
$("hub-back").onclick = toToday;
$("open-today").onclick = goToday;

/* ---- suggestions ---- */
let hits = [], cur = -1;
function closeList() { $("options").hidden = true; $("guess").setAttribute("aria-expanded", "false"); $("guess").removeAttribute("aria-activedescendant"); $("show-all").setAttribute("aria-expanded", "false"); cur = -1; }
function renderList(list) {
  hits = list; cur = -1;
  $("options").replaceChildren(...hits.map((p, i) => { const li = el("li", p.name); li.id = "opt" + i; li.setAttribute("role", "option"); return li; }));
  $("options").hidden = false; $("guess").setAttribute("aria-expanded", "true"); $("show-all").setAttribute("aria-expanded", String(list === browse())); mark();
}
function openList() {
  const list = search($("guess").value); if (!list.length) return closeList();
  renderList(list);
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
/* The arrow at the end of the box lists the short list of common diagnoses, or closes that list if it is already open. */
$("show-all").onpointerdown = $("show-all").onmousedown = e => e.preventDefault();
$("show-all").onclick = () => { if (!$("options").hidden && hits === browse()) return closeList(); $("guess").focus({ preventScroll: true }); renderList(browse()); };

/* ---- share, dialogs ---- */
$("share").onclick = async () => {
  const sq = { hit: "🟩", near: "🟨", miss: "🟥", skip: "⬜" };
  const url = /^https?:$/.test(location.protocol) ? "\n" + location.origin + location.pathname : "";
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
