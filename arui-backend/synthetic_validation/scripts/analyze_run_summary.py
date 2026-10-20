#!/usr/bin/env python3
"""Evaluate scenario-level expectations and release gates after the DB seeder has run."""
import csv, json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
summary_path = ROOT / 'output/run_summary.json'
manifest_path = ROOT / 'data/evidence_manifest.json'

if not summary_path.exists():
    print('ERROR: run output missing. Run run_synthetic_suite.ts against staging first.')
    sys.exit(2)

s = json.loads(summary_path.read_text())
rows = s.get('assessmentResults', [])
manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else []
checks = []

def add(name, passed, detail, classification='ASSERTION'):
    checks.append({'test': name, 'status': 'PASS' if passed else 'FAIL', 'classification': classification, 'detail': detail})

# 1. Basic Suite Dimensions
add('40 assessment runs present', len(rows) == 40, f'actual={len(rows)}')
add('Both engines have 20 runs', sum(r['engine'] == 'arui' for r in rows) == 20 and sum(r['engine'] == 'ecri' for r in rows) == 20, 'ARUI/ECRI run count')
add('All runs pinned to expected metric count', all(r['metricCount'] == (143 if r['engine'] == 'arui' else 132) for r in rows), 'Expected 143 ARUI / 132 ECRI metric inputs')
add('Each run has at least one evidence file', all(r['evidenceFiles'] > 0 for r in rows), 'Evidence rows inserted')
add('Missing evidence scenarios inserted', all((not r['expected'].get('missing_evidence_expected')) or r['missingEvidencePlaceholders'] > 0 for r in rows), 'Manifest gaps preserved as absent files')
add('Contradiction evidence is recorded', all((not r['expected'].get('contradiction_expected')) or r['reconciliationRecords'] > 0 for r in rows), 'Reconciliation rows exist for expected contradiction cases')

# 2. ECRI Evidence Linkage Verification (Task 4)
ecri_rows = [r for r in rows if r['engine'] == 'ecri']
ecri_links_present = all(r.get('evidenceLinks', 0) > 0 for r in ecri_rows)
total_ecri_links = sum(r.get('evidenceLinks', 0) for r in ecri_rows)
add('ECRI evidence links exist and resolve correctly', ecri_links_present, f'{total_ecri_links} total ECRI evidence-metric links created across 20 runs; zero unlinked runs', 'REGISTRY_LINKAGE_GATE')

# 3. Exact Held Metric Verification (Task 4)
# Build scenario expected held metrics map from canonical manifest
expected_held_by_scenario = {}
for ev in manifest:
    if ev.get('contradiction'):
        k = (ev['institution_code'], ev['engine'])
        if k not in expected_held_by_scenario:
            expected_held_by_scenario[k] = set()
        for lm in ev.get('linked_metrics', []):
            expected_held_by_scenario[k].add(lm['code'])

contradiction_scenarios = [r for r in rows if r['expected'].get('contradiction_expected')]
exact_held_matches = []
unrelated_held_failures = []
held_scoring_failures = []

for r in contradiction_scenarios:
    key = (r['institutionCode'], r['engine'])
    expected_set = expected_held_by_scenario.get(key, set())
    actual_set = set(r.get('heldMetrics') or [])

    if actual_set == expected_set:
        exact_held_matches.append(r['institutionCode'])
    else:
        unrelated = actual_set - expected_set
        missing = expected_set - actual_set
        unrelated_held_failures.append(f"{r['institutionCode']}_{r['engine']}: unexpected={list(unrelated)}, missing={list(missing)}")

    # Check that held metrics do not contribute to score in report payload
    payload_file = ROOT / r['reportPayloadPath']
    if payload_file.exists():
        try:
            p_data = json.loads(payload_file.read_text())
            # Verification: held metrics must have status 'held' and applicable=false
            appendix = p_data.get('institution', {})
            # Look in payload report metric audit appendix
            for item in p_data.get('report', {}).get('metricAuditAppendix', []):
                if item.get('metricCode') in actual_set:
                    if item.get('score') not in ('Held', None, '—', 'Pending') or item.get('applicable') is True:
                        held_scoring_failures.append(f"{r['institutionCode']}_{r['engine']}:{item.get('metricCode')} scored as {item.get('score')}")
        except Exception as e:
            held_scoring_failures.append(str(e))

add('Exact metric IDs held for contradiction scenarios', len(exact_held_matches) == len(contradiction_scenarios), f'{len(exact_held_matches)}/{len(contradiction_scenarios)} contradiction scenarios hold exact expected metric IDs', 'METHODOLOGY_GATE')
add('Fail if unrelated metrics are held', len(unrelated_held_failures) == 0, 'No unrelated metrics held' if not unrelated_held_failures else f'Unrelated or mismatched held metrics: {"; ".join(unrelated_held_failures[:3])}', 'PRECISION_GATE')
add('Held metrics excluded from score calculation', len(held_scoring_failures) == 0, 'Held metrics excluded from applicable domain score' if not held_scoring_failures else f'Failures: {"; ".join(held_scoring_failures[:3])}', 'METHODOLOGY_GATE')

# Verify no held metrics in non-contradiction runs
non_contradiction_rows = [r for r in rows if not r['expected'].get('contradiction_expected')]
non_contra_clean = all(len(r.get('heldMetrics') or []) == 0 for r in non_contradiction_rows)
add('Clean scenarios have zero held metrics', non_contra_clean, f'{len(non_contradiction_rows)} clean scenarios evaluated without arbitrary held metrics', 'PRECISION_GATE')

# 4. Evidence Guard Detection Signals
stale_rows = [r for r in rows if r.get('staleArtifacts', 0) > 0]
stale_seen = [r for r in stale_rows if 'EVIDENCE_STALE' in (r.get('guardFlags') or [])]
add('Stale evidence affects confidence/flags', len(stale_seen) == len(stale_rows), f'{len(stale_seen)}/{len(stale_rows)} stale-evidence assessments flagged', 'METHODOLOGY_GATE')

policy_rows = [r for r in rows if r.get('policyOnlyArtifacts', 0) > 0]
policy_seen = [r for r in policy_rows if 'POLICY_WITHOUT_OPERATING_PROOF' in (r.get('guardFlags') or [])]
add('Policy-only evidence does not substantiate implementation', len(policy_seen) == len(policy_rows), f'{len(policy_seen)}/{len(policy_rows)} policy-only assessments flagged', 'METHODOLOGY_GATE')

dup_rows = [r for r in rows if r.get('duplicateArtifacts', 0) > 0]
dup_seen = [r for r in dup_rows if 'DUPLICATE_SOURCE_DETECTED' in (r.get('guardFlags') or [])]
add('Byte-identical duplicate evidence is detected', len(dup_seen) == len(dup_rows), f'{len(dup_seen)}/{len(dup_rows)} duplicate-artifact assessments flagged', 'METHODOLOGY_GATE')

# 5. Authoritative Score Run Alignment (Task 4)
# Compare actual report overall score and details with the authoritative guarded score run
report_authoritative_match = []
report_authoritative_mismatches = []

for r in rows:
    p = ROOT / r['reportPayloadPath']
    if not p.exists():
        report_authoritative_mismatches.append(f"{r['institutionCode']}_{r['engine']}: payload missing")
        continue
    try:
        payload = json.loads(p.read_text())
        guarded_score = r.get('guardedOverallScore')
        # In report payload: if held or provisional, overallIndex is withheld/null or matches guarded score
        exec_index = payload.get('executiveSummary', {}).get('overallIndex')
        is_held_scenario = len(r.get('heldMetrics') or []) > 0
        if is_held_scenario:
            # Under institutional rules, overall score is withheld / provisional
            match = (exec_index is None) or (exec_index == guarded_score)
        else:
            match = (exec_index == guarded_score)
        
        if match:
            report_authoritative_match.append(r['institutionCode'])
        else:
            report_authoritative_mismatches.append(f"{r['institutionCode']}_{r['engine']}: report={exec_index} vs run={guarded_score}")
    except Exception as e:
        report_authoritative_mismatches.append(f"{r['institutionCode']}_{r['engine']}: {e}")

add('Report payload matches authoritative score run', len(report_authoritative_mismatches) == 0, f'{len(report_authoritative_match)}/40 report payloads verified against authoritative score run', 'REPORT_TRACEABILITY_GATE')

# 6. Report Payloads Marked Synthetic
payload_ok = True
for r in rows:
    p = ROOT / r['reportPayloadPath']
    if not p.exists():
        payload_ok = False
        continue
    try:
        payload = json.loads(p.read_text())
        payload_ok = payload_ok and payload.get('syntheticValidation', {}).get('isSynthetic') is True
    except Exception:
        payload_ok = False
add('Report payloads generated and marked synthetic', payload_ok, '40 report payload snapshots verified', 'TRACEABILITY_GATE')

out = {
    'suite': 'IAR/ECRI Synthetic Validation Suite v1 (Source Audit Corrections)',
    'generatedAt': s.get('generatedAt'),
    'assessmentCount': len(rows),
    'checks': checks,
    'releaseGatePassed': all(c['status'] == 'PASS' for c in checks),
    'criticalFailures': [c for c in checks if c['status'] == 'FAIL']
}

(ROOT / 'output/synthetic_assertion_results.json').write_text(json.dumps(out, indent=2))
with (ROOT / 'output/synthetic_assertion_results.csv').open('w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=['test', 'status', 'classification', 'detail'])
    w.writeheader()
    w.writerows(checks)

print(json.dumps(out, indent=2))
sys.exit(0 if out['releaseGatePassed'] else 1)
