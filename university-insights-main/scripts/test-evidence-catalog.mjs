import fs from "node:fs";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const catalogPath = path.resolve(__dirname, "../src/data/evidence_catalog_25.json");
const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));

assert.equal(catalog.length, 25, "Must have exactly 25 consolidated evidence packs");
assert.equal(new Set(catalog.map(x => x.id)).size, 25, "Evidence IDs must be unique");

for (const p of catalog) {
  for (const k of ["title", "what_to_provide", "suggested_filename", "where_to_find", "why_it_matters", "minimum_contents", "metric_scope", "guidance"]) {
    assert.ok(p[k] && p[k].trim().length > (k === "metric_scope" ? 1 : 8), `${p.id} missing detailed ${k}`);
  }
}

console.log("PASS: 25 evidence packs, unique IDs, required guidance fields present.");
