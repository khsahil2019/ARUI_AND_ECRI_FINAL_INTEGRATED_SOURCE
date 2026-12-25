import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const registryCandidates = [
  path.resolve(__dirname, '../methodology/registry'),
  path.resolve(process.cwd(), 'src/methodology/registry'),
  path.resolve(process.cwd(), 'dist/methodology/registry'),
];
const registry = registryCandidates.find((dir) => fs.existsSync(dir)) ?? registryCandidates[0];
const read = (name: string) => JSON.parse(fs.readFileSync(path.join(registry, name), 'utf8'));

const domains = read('domains.json');
const metrics = read('metrics.json');
const questions = read('question_bank.json');
const cards = read('cards.json');
const completeMap = read('arii_complete_metric_question_map.json');
const evidence = read('arii_metric_evidence_specifications.json');
const p11 = read('pl_question_bank_v2.json');
const quarter = read('arii_quarter_rules.json');
const annual = read('arii_annual_renewal_rules.json');
const reconciliation = read('arii_metric_coverage_reconciliation.json');
const safeguardGates = read('arii_safeguard_gates.json');
const rootCauses = read('arii_p09_root_causes.json');
const priorityRules = read('arii_p09_priority_rules.json');
const interventions = read('arii_p09_interventions.json');
const plateauRules = read('arii_p10_plateau_rules.json');
const continuityTestCases = read('arii_p10_continuity_testcases.json');
const responseContracts = read('arii_63q_response_contract.json');
const evidence56 = read('arii_evidence_56_domain_items.json');
const shared18 = read('arii_shared_evidence_requirements_18.json');

assert.equal(domains.length, 11, 'ARII must preserve 11 dimensions');
assert.equal(metrics.length, 143, 'ARII must preserve 143 metrics');
assert.equal(questions.length, 63, 'ARII baseline must remain 63 standard questions');
assert.equal(cards.length, 69, 'ARII must preserve 69 assessment cards');
assert.equal(evidence.length, 143, 'Every metric must have an evidence specification');
assert.equal(p11.length, 143, 'P0-11 must retain 143 metric-specific prompts');
assert.equal(quarter.length, 8, 'P0-10 quarter rules must be present');
assert.equal(annual.length, 10, 'Annual renewal rules must be present');
assert.equal(safeguardGates.length, 6, 'Critical safeguard gates GATE-01..GATE-06 must be present');
assert.equal(rootCauses.length, 143, 'P0-9 root-cause entries must match all 143 metrics');
assert.equal(priorityRules.length, 143, 'P0-9 priority entries must match all 143 metrics');
assert.equal(interventions.length, 11, 'P0-9 intervention library INT01..INT11 must be present');
assert.equal(plateauRules.length, 8, 'P0-10 plateau rules P1..P8 must be present');
assert.equal(continuityTestCases.length, 10, 'P0-10 continuity test cases T01..T10 must be present');
assert.equal(responseContracts.length, 63, 'V2 63Q response contracts must cover all 63 questions');
assert.equal(evidence56.length, 56, 'Evidence inventory must preserve 56 domain items');
assert.equal(shared18.length, 18, 'Shared evidence requirements must preserve 18 items');

const covered = new Set(completeMap.map((x: any) => `${x.Domain}-${x['Metric ID']}`));
assert.equal(covered.size, 143, 'Every metric must have baseline or adaptive question coverage');
assert.equal(
  completeMap.filter((x: any) => x.question_layer === 'P0_11_ADAPTIVE').length,
  25,
  'Metrics without a direct baseline link must be routed to P0-11 adaptive prompts'
);
assert.ok(Array.isArray(reconciliation) && reconciliation.length >= 143, 'Coverage reconciliation must preserve explicit rows');

console.log(
  'ARII registry integrity: PASS (11 dimensions, 143 metrics, 63 baseline questions, 69 cards, 56 domain evidence items, 18 shared evidence reqs, 143 evidence specs, 143 P0-11 prompts, 143/143 mapped, 6 safeguard gates, P0-9 & P0-10 rules).'
);
