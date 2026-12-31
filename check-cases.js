// Run with: node check-cases.js
const { CASES, DECOYS } = require("./cases.js");
const { BANK } = require("./bank.js");

const errs = [];
// Common diagnoses that appear twice in CASES on purpose. Each must keep the same sys.
const REPEATS = new Set(["Hypoglycemia", "Opioid overdose", "Pulmonary embolism", "Carbon monoxide poisoning", "Anaphylaxis", "Ischemic stroke"]);
// Two daily diagnoses are also accepted as answers for one practice case. These are the only names allowed to be shared that way.
const SHARED_IN_PRACTICE = new Map([
  ["organophosphate poisoning", "Chemical nerve agent poisoning"],
  ["pesticide poisoning", "Chemical nerve agent poisoning"],
]);
const ageOf = x => /month|week/.test(x.pt) ? 0 : parseInt(x.pt, 10);

const owner = new Map();   // lowercased name -> the diagnosis that owns it
const claim = (n, dx) => {
  const k = n.toLowerCase(), o = owner.get(k);
  if (o === undefined) owner.set(k, dx);
  else if (o !== dx) errs.push(`"${n}" used by ${o} and ${dx}`);
};
function checkCase(c) {
  for (const k of ["dx", "sys", "pt", "cc", "why", "care"]) if (!c[k]) errs.push(`${c.dx}: missing ${k}`);
  if (c.f?.length !== 6) errs.push(`${c.dx}: needs exactly 6 findings`);
  if (new Set(c.f).size !== c.f.length) errs.push(`${c.dx}: repeated finding`);
  if (!DECOYS[c.sys]) errs.push(`${c.dx}: unknown system ${c.sys}`);
  const practice = BANK.includes(c);
  for (const n of [c.dx, ...c.aka]) {
    const shared = practice ? SHARED_IN_PRACTICE.get(n.toLowerCase()) : undefined;
    if (shared === undefined) claim(n, c.dx);
    else if (shared !== c.dx) errs.push(`${c.dx}: "${n}" may only be a practice answer for ${shared}`);
    if (n.length > 3 && c.f.join(" ").toLowerCase().includes(n.toLowerCase())) errs.push(`${c.dx}: a finding gives away "${n}"`);
  }
}

// Daily schedule: every diagnosis is unique except the listed repeats, which must keep their sys.
const dailySys = new Map();
for (const c of CASES) {
  checkCase(c);
  if (dailySys.has(c.dx)) {
    if (!REPEATS.has(c.dx)) errs.push(`${c.dx}: appears twice in CASES but is not in REPEATS`);
    else if (dailySys.get(c.dx) !== c.sys) errs.push(`${c.dx}: repeats with a different sys`);
  }
  dailySys.set(c.dx, c.sys);
}

// Practice bank: 150 cases, never a daily diagnosis, 10 per topic.
const bankDx = new Set();
for (const c of BANK) {
  checkCase(c);
  if (dailySys.has(c.dx)) errs.push(`${c.dx}: BANK case reuses a daily diagnosis`);
  if (bankDx.has(c.dx)) errs.push(`${c.dx}: duplicated in BANK`);
  bankDx.add(c.dx);
}
if (BANK.length !== 150) errs.push(`BANK has ${BANK.length} cases, need 150`);
const peds = BANK.filter(x => ageOf(x) < 18).length;
if (peds !== 10) errs.push(`BANK has ${peds} cases for children and teens, need 10`);
for (const sys of Object.keys(DECOYS)) {
  const n = BANK.filter(x => ageOf(x) >= 18 && x.sys === sys).length;
  if (n !== 10) errs.push(`BANK has ${n} adult ${sys} cases, need 10`);
}

for (const list of Object.values(DECOYS)) for (const n of list) claim(n, "decoy " + n);

if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
console.log(`${CASES.length} daily cases, ${BANK.length} practice cases and ${Object.values(DECOYS).flat().length} decoys, all valid.`);
