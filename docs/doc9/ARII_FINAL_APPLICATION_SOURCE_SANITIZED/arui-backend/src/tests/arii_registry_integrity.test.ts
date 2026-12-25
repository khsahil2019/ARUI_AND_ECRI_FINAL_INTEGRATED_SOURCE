import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const registry = path.resolve(process.cwd(),'src/methodology/registry');
const read = (name:string) => JSON.parse(fs.readFileSync(path.join(registry,name),'utf8'));
const domains=read('domains.json');
const metrics=read('metrics.json');
const questions=read('question_bank.json');
const cards=read('cards.json');
const completeMap=read('arii_complete_metric_question_map.json');
const evidence=read('arii_metric_evidence_specifications.json');
const p11=read('pl_question_bank_v2.json');
const quarter=read('arii_quarter_rules.json');
const annual=read('arii_annual_renewal_rules.json');

assert.equal(domains.length,11,'ARII must preserve 11 dimensions');
assert.equal(metrics.length,143,'ARII must preserve 143 metrics');
assert.equal(questions.length,63,'ARII baseline must remain 63 standard questions');
assert.equal(cards.length,69,'ARII must preserve 69 assessment cards');
assert.equal(evidence.length,143,'Every metric must have an evidence specification');
assert.equal(p11.length,143,'P0-11 must retain 143 metric-specific prompts');
assert.equal(quarter.length,8,'P0-10 quarter rules must be present');
assert.equal(annual.length,10,'Annual renewal rules must be present');
const covered=new Set(completeMap.map((x:any)=>`${x.Domain}-${x['Metric ID']}`));
assert.equal(covered.size,143,'Every metric must have baseline or adaptive question coverage');
assert.equal(completeMap.filter((x:any)=>x.question_layer==='P0_11_ADAPTIVE').length,25,
  'Metrics without a direct baseline link must be routed to P0-11 adaptive prompts');
console.log('ARII registry integrity: PASS (11 dimensions, 143 metrics, 63 baseline questions, 69 cards, 143 evidence specs, 143 metric prompts, 143/143 mapped).');
