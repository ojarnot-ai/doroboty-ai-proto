#!/usr/bin/env node
// Builds the two counterbalanced E4 scenario files (see docs/tasks/e4-low-noise-view.md).
//
// Starts from the E1 scenarios (same 16 applications, IDs and list order), removes the scope
// fields and adds the candidate's original answer (`application_answer_raw` from the course
// applications.csv) to the version C job. The facilitator outcomes file of E1 applies unchanged.
//
// Usage: node scripts/e4-scenarios.mjs <path/to/applications.csv> [e1Dir=docs/case/e1] [outDir=docs/case/e4]
// Output: scenario-szum-K.json, scenario-szum-Z.json in outDir (import in /#/app/settings).
import fs from "node:fs";
import path from "node:path";

const [csvFile, e1Dir = "docs/case/e1", outDir = "docs/case/e4"] = process.argv.slice(2);
if (!csvFile) {
  console.error("Usage: node scripts/e4-scenarios.mjs <applications.csv> [e1Dir] [outDir]");
  process.exit(1);
}

// Minimal RFC 4180 parser: quoted fields may contain commas, quotes ("") and newlines.
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...data] = rows;
  return data
    .filter((r) => r.length === header.length)
    .map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
}

const rawById = new Map(
  parseCsv(fs.readFileSync(csvFile, "utf8")).map((r) => [
    r.application_id,
    r.application_answer_raw,
  ]),
);

// Any E1 file works as a base: the version C job is decided here, not by the E1 fields.
const base = JSON.parse(fs.readFileSync(path.join(e1Dir, "scenario-pola-K.json"), "utf8"));
const jobCode = { "e1-job-k": "K", "e1-job-z": "Z" };

function scenario(noiseOffOn) {
  return {
    ...base,
    applications: base.applications.map((application) => {
      if (!application.id.startsWith("e1-application-")) return application;
      const rest = { ...application };
      delete rest.ownership;
      if (jobCode[application.jobId] !== noiseOffOn) return rest;
      const sourceId = application.id.replace(/^e1-application-/, "app-");
      const original = rawById.get(sourceId);
      if (!original) throw new Error(`No raw answer for ${sourceId} in ${csvFile}`);
      return { ...rest, originalAnswer: original };
    }),
  };
}

fs.mkdirSync(outDir, { recursive: true });
for (const code of ["K", "Z"]) {
  const file = path.join(outDir, `scenario-szum-${code}.json`);
  fs.writeFileSync(file, JSON.stringify(scenario(code), null, 2) + "\n");
  console.log("wrote", file);
}
