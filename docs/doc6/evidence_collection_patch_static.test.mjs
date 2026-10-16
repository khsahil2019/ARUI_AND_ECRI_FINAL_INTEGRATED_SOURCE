import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = process.cwd();
const backend = fs.readFileSync(path.join(root, 'src/modules/evidence/routes.ts'), 'utf8');
const iar = fs.readFileSync(path.resolve(root, '../university-insights-main/src/routes/arui.evidence.tsx'), 'utf8');
const ecri = fs.readFileSync(path.resolve(root, '../university-insights-main/src/routes/ecri.evidence.tsx'), 'utf8');
const types = fs.readFileSync(path.resolve(root, '../university-insights-main/src/api/types.ts'), 'utf8');

assert.doesNotMatch(backend, /requests\.slice\(0,\s*12\)/, 'Do not truncate evidence requests to 12');
assert.match(backend, /requests,\s*coverageAudit,/, 'Return complete request list and coverage audit');
assert.match(backend, /generatedFallbackMetricLinks/, 'Generate visible fallback requests for metrics missing explicit evidence requirements');
assert.match(backend, /metricsMissingQuestionMapping/, 'Report missing question-to-metric mappings');
assert.match(backend, /it\.status === 'accepted'.*r\.metric_link/s, 'Only accepted evidence may fulfil an explicit metric request');
assert.match(backend, /item\.status === 'accepted'.*fullCode/s, 'Only accepted evidence may fulfil a fallback metric request');
assert.match(backend, /fulfilsRequestIds: \[\]/, 'Do not fabricate evidence-request links');
for (const [name, source] of [['ARUI/IAR', iar], ['ECRI', ecri]]) {
  assert.match(source, /filteredRequests\.map\(\(r\)/, `${name}: render complete filtered request list`);
  assert.match(source, /Search all evidence requests/, `${name}: searchable collection screen`);
  assert.match(source, /Filter evidence requests by domain/, `${name}: domain filter`);
  assert.match(source, /r\.metricLink\)\.filter\(\(code\): code is string => Boolean\(code\)\)/, `${name}: save canonical metric links, not display labels`);
  assert.match(source, /view\.coverageAudit/, `${name}: show mapping coverage audit`);
  assert.match(source, /aria-pressed=\{selectedForEvidence\}/, `${name}: accessible selected state`);
}
assert.match(types, /interface EvidenceCoverageAudit/, 'Typed coverage audit response');
console.log('Evidence collection patch static checks: PASS');
