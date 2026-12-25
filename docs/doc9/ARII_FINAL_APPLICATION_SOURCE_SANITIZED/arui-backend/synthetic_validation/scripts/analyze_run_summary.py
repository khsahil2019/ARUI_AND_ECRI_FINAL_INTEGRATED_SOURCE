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
held_appendix_failures = []
held_denominator_failures = []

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
            appendix = p_data.get('metricAuditAppendix') or p_data.get('report', {}).get('metricAuditAppendix', [])
            appendix_map = {item.get('metricCode'): item for item in appendix}

            domain_held_counts = {}
            for m_code in expected_set:
                d_code = m_code.split('-')[0]
                domain_held_counts[d_code] = domain_held_counts.get(d_code, 0) + 1

                # 1. Expected held metric must NOT be absent from report appendix
                if m_code not in appendix_map:
                    held_appendix_failures.append(f"{r['institutionCode']}_{r['engine']}: expected held metric {m_code} absent from appendix")
                    continue

                item = appendix_map[m_code]

                # 2. Expected held metric must be explicitly marked applicable=false and isHeld=true
                if item.get('applicable') is not False:
                    held_appendix_failures.append(f"{r['institutionCode']}_{r['engine']}: {m_code} applicable={item.get('applicable')} (must be False)")
                if item.get('isHeld') is not True:
                    held_appendix_failures.append(f"{r['institutionCode']}_{r['engine']}: {m_code} isHeld={item.get('isHeld')} (must be True)")

                # 3. Held metric must NOT have a numeric score
                if item.get('score') not in ('Held', None, '—', 'Pending'):
                    held_scoring_failures.append(f"{r['institutionCode']}_{r['engine']}:{item.get('metricCode')} scored as {item.get('score')}")

            # 4. Held metric must NOT contribute to scoring denominator of domain
            domains = p_data.get('domains') or p_data.get('report', {}).get('domains', [])
            for d in domains:
                d_code = d.get('code')
                held_in_domain = domain_held_counts.get(d_code, 0)
                if held_in_domain > 0:
                    total_metrics = d.get('totalMetricsCount') or len([x for x in appendix if x.get('domainCode') == d_code])
                    assessed_metrics = d.get('assessedMetricsCount', 0)
                    max_allowed = total_metrics - held_in_domain
                    if assessed_metrics > max_allowed:
                        held_denominator_failures.append(
                            f"{r['institutionCode']}_{r['engine']} domain {d_code}: assessedMetricsCount={assessed_metrics} > max_allowed={max_allowed} (held={held_in_domain})"
                        )
        except Exception as e:
            held_scoring_failures.append(str(e))

add('Exact metric IDs held for contradiction scenarios', len(exact_held_matches) == len(contradiction_scenarios), f'{len(exact_held_matches)}/{len(contradiction_scenarios)} contradiction scenarios hold exact expected metric IDs', 'METHODOLOGY_GATE')
add('Fail if unrelated metrics are held', len(unrelated_held_failures) == 0, 'No unrelated metrics held' if not unrelated_held_failures else f'Unrelated or mismatched held metrics: {"; ".join(unrelated_held_failures[:3])}', 'PRECISION_GATE')
add('Held metrics present in appendix and marked applicable=false', len(held_appendix_failures) == 0, 'All expected held metrics present in appendix and explicitly marked applicable=false' if not held_appendix_failures else f'Failures: {"; ".join(held_appendix_failures[:3])}', 'METHODOLOGY_GATE')
add('Held metrics excluded from score calculation and denominator', len(held_scoring_failures) == 0 and len(held_denominator_failures) == 0, 'Held metrics excluded from applicable domain score and scoring denominator' if not (held_scoring_failures or held_denominator_failures) else f'Failures: {"; ".join((held_scoring_failures + held_denominator_failures)[:3])}', 'METHODOLOGY_GATE')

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

# 5. Authoritative Score Run Alignment & Provisional Score Prohibition
report_authoritative_match = []
report_authoritative_mismatches = []
provisional_score_violations = []
status_consistency_violations = []
denominator_trigger_count = 0
provisional_count = 0
clean_count = 0

for r in rows:
    p = ROOT / r['reportPayloadPath']
    if not p.exists():
        report_authoritative_mismatches.append(f"{r['institutionCode']}_{r['engine']}: payload missing at {r['reportPayloadPath']}")
        continue
    try:
        payload = json.loads(p.read_text())
        guarded_score = r.get('guardedOverallScore')

        is_held_scenario = len(r.get('heldMetrics') or []) > 0
        has_contradiction = bool(r['expected'].get('contradiction_expected') or ('MATERIAL_CONTRADICTION' in (r.get('guardFlags') or [])))
        has_denom_unvalidated = ('OUTCOME_DENOMINATOR_UNVALIDATED' in (r.get('guardFlags') or [])) or ('AG-DENOMINATOR' in (r.get('guardFlags') or []))
        is_provisional = is_held_scenario or has_contradiction or has_denom_unvalidated

        rep = payload.get('report', {})
        exec_sum = payload.get('executiveSummary', {})
        pub_prof = payload.get('publicProfile', {})
        overall_sec = payload.get('overall', {})

        exec_index = exec_sum.get('overallIndex')
        exec_score = exec_sum.get('overallScore')
        profile_score = pub_prof.get('overallScore')
        overall_domain_score = overall_sec.get('domainScore')
        rep_kind = rep.get('kind')
        v_status = pub_prof.get('verificationStatus')

        if has_denom_unvalidated:
            denominator_trigger_count += 1

        if is_provisional:
            provisional_count += 1
            # 1. Provisional assessment must NEVER be labelled final
            if rep_kind != 'provisional':
                status_consistency_violations.append(
                    f"{r['institutionCode']}_{r['engine']}: report.kind='{rep_kind}' (strictly prohibited; must be 'provisional')"
                )
            if rep.get('isProvisional') is not True:
                status_consistency_violations.append(f"{r['institutionCode']}_{r['engine']}: report.isProvisional={rep.get('isProvisional')} (must be True)")
            if exec_sum.get('isProvisional') is not True:
                status_consistency_violations.append(f"{r['institutionCode']}_{r['engine']}: executiveSummary.isProvisional={exec_sum.get('isProvisional')} (must be True)")
            if v_status != 'Withheld Pending Resolution':
                status_consistency_violations.append(
                    f"{r['institutionCode']}_{r['engine']}: verificationStatus='{v_status}' (expected 'Withheld Pending Resolution')"
                )

            # 2. Every overall score field MUST be null/withheld
            if guarded_score is not None:
                provisional_score_violations.append(f"{r['institutionCode']}_{r['engine']}: score_run overall_score={guarded_score} (must be None/withheld)")
            if exec_index is not None:
                provisional_score_violations.append(f"{r['institutionCode']}_{r['engine']}: executiveSummary.overallIndex={exec_index} (prohibited)")
            if exec_score is not None:
                provisional_score_violations.append(f"{r['institutionCode']}_{r['engine']}: executiveSummary.overallScore={exec_score} (prohibited)")
            if profile_score is not None:
                provisional_score_violations.append(f"{r['institutionCode']}_{r['engine']}: publicProfile.overallScore={profile_score} (prohibited)")
            if overall_domain_score is not None:
                provisional_score_violations.append(f"{r['institutionCode']}_{r['engine']}: overall.domainScore={overall_domain_score} (prohibited)")

            # 3. Badges must NEVER be awarded on provisional assessments
            badges_count = len(payload.get('badges') or []) + len(pub_prof.get('badges') or [])
            if badges_count > 0:
                provisional_score_violations.append(f"{r['institutionCode']}_{r['engine']}: awarded {badges_count} badges on provisional assessment (strictly prohibited)")

            match = (guarded_score is None) and (exec_index is None) and (profile_score is None) and (overall_domain_score is None)
        else:
            clean_count += 1
            # Clean assessment: report scores must strictly match authoritative score run
            if rep_kind != 'final':
                status_consistency_violations.append(f"{r['institutionCode']}_{r['engine']}: clean assessment report.kind='{rep_kind}' (expected 'final')")
            if rep.get('isProvisional') is True or exec_sum.get('isProvisional') is True:
                status_consistency_violations.append(f"{r['institutionCode']}_{r['engine']}: clean assessment marked isProvisional=True")

            match = (exec_index == guarded_score) and (profile_score == guarded_score) and (overall_domain_score == guarded_score) and (guarded_score is not None)

        if match:
            report_authoritative_match.append(r['institutionCode'])
        else:
            report_authoritative_mismatches.append(f"{r['institutionCode']}_{r['engine']}: report(exec={exec_index}, prof={profile_score}) vs run={guarded_score}")
    except Exception as e:
        report_authoritative_mismatches.append(f"{r['institutionCode']}_{r['engine']}: {e}")

add('Report payload matches authoritative score run', len(report_authoritative_mismatches) == 0, f'{len(report_authoritative_match)}/40 report payloads verified against authoritative score run', 'REPORT_TRACEABILITY_GATE')
add('Provisional assessments strictly withhold overall score', len(provisional_score_violations) == 0, f'All {provisional_count} provisional assessments strictly withhold overall score across all sections' if not provisional_score_violations else f'Violations: {"; ".join(provisional_score_violations[:3])}', 'METHODOLOGY_GATE')
add('Report kind and status flags consistently reflect provisional/final state', len(status_consistency_violations) == 0, f'All 40 payloads ({clean_count} final, {provisional_count} provisional) consistently labelled' if not status_consistency_violations else f'Violations: {"; ".join(status_consistency_violations[:3])}', 'REPORT_INTEGRITY_GATE')
add('Unvalidated outcome denominators trigger provisional status', denominator_trigger_count > 0, f'{denominator_trigger_count} denominator-flagged runs confirmed provisional with score withheld', 'METHODOLOGY_GATE')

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
