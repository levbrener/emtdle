// Run with: node check-cases.js
const { CASES, DECOYS } = require("./cases.js");
const errs = [], seen = new Map();
const add = (n, who) => { const k = n.toLowerCase(); if (seen.has(k)) errs.push(`"${n}" used by ${seen.get(k)} and ${who}`); seen.set(k, who); };
for (const c of CASES) {
  for (const k of ["dx","sys","pt","cc","why","care"]) if (!c[k]) errs.push(`${c.dx}: missing ${k}`);
  if (c.f?.length !== 6) errs.push(`${c.dx}: needs exactly 6 findings`);
  if (new Set(c.f).size !== c.f.length) errs.push(`${c.dx}: repeated finding`);
  if (!DECOYS[c.sys]) errs.push(`${c.dx}: unknown system ${c.sys}`);
  for (const n of [c.dx, ...c.aka]) { add(n, c.dx);
    if (n.length > 3 && c.f.join(" ").toLowerCase().includes(n.toLowerCase())) errs.push(`${c.dx}: a finding gives away "${n}"`); }
}
for (const list of Object.values(DECOYS)) for (const n of list) add(n, "decoys");
if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
console.log(`${CASES.length} cases and ${Object.values(DECOYS).flat().length} decoys, all valid.`);
