#!/usr/bin/env python3
"""Evaluate scenario-level expectations after the DB seeder has run."""
import csv,json,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]; summary_path=ROOT/'output/run_summary.json'
if not summary_path.exists():
 print('ERROR: run output missing. Run run_synthetic_suite.ts against staging first.');sys.exit(2)
s=json.loads(summary_path.read_text()); rows=s.get('assessmentResults',[]); checks=[]
def add(name,passed,detail,classification='ASSERTION'):
 checks.append({'test':name,'status':'PASS' if passed else 'FAIL','classification':classification,'detail':detail})
add('40 assessment runs present',len(rows)==40,f'actual={len(rows)}')
add('Both engines have 20 runs',sum(r['engine']=='arui' for r in rows)==20 and sum(r['engine']=='ecri' for r in rows)==20,'ARUI/ECRI run count')
add('All runs pinned to expected metric count',all(r['metricCount']==(143 if r['engine']=='arui' else 132) for r in rows),'Expected 143 ARUI / 132 ECRI metric inputs')
add('Each run has at least one evidence file',all(r['evidenceFiles']>0 for r in rows),'Evidence rows inserted')
add('Missing evidence scenarios inserted',all((not r['expected'].get('missing_evidence_expected')) or r['missingEvidencePlaceholders']>0 for r in rows),'Manifest gaps preserved as absent files')
add('Contradiction evidence is recorded',all((not r['expected'].get('contradiction_expected')) or r['reconciliationRecords']>0 for r in rows),'Reconciliation rows exist for expected contradiction cases')
# The following checks evaluate actual engine response, not merely presence of test data.
contradiction_rows=[r for r in rows if r['expected'].get('contradiction_expected')]
contradiction_seen=[r for r in contradiction_rows if 'MATERIAL_CONTRADICTION' in (r.get('guardFlags') or []) or r.get('heldMetrics')]
add('Scoring engine holds material contradiction cases',len(contradiction_seen)==len(contradiction_rows),f'{len(contradiction_seen)}/{len(contradiction_rows)} contradiction cases held; investigate if not all are held','METHODOLOGY_GATE')
stale_rows=[r for r in rows if r.get('staleArtifacts',0)>0]
stale_seen=[r for r in stale_rows if 'EVIDENCE_STALE' in (r.get('guardFlags') or [])]
add('Stale evidence affects confidence/flags',len(stale_seen)==len(stale_rows),f'{len(stale_seen)}/{len(stale_rows)} stale-evidence assessments flagged','METHODOLOGY_GATE')
policy_rows=[r for r in rows if r.get('policyOnlyArtifacts',0)>0]
policy_seen=[r for r in policy_rows if 'POLICY_WITHOUT_OPERATING_PROOF' in (r.get('guardFlags') or [])]
add('Policy-only evidence does not substantiate implementation',len(policy_seen)==len(policy_rows),f'{len(policy_seen)}/{len(policy_rows)} policy-only assessments flagged','METHODOLOGY_GATE')
dup_rows=[r for r in rows if r.get('duplicateArtifacts',0)>0]
dup_seen=[r for r in dup_rows if 'DUPLICATE_SOURCE_DETECTED' in (r.get('guardFlags') or [])]
add('Byte-identical duplicate evidence is detected',len(dup_seen)==len(dup_rows),f'{len(dup_seen)}/{len(dup_rows)} duplicate-artifact assessments flagged','METHODOLOGY_GATE')
report_mismatch=[r for r in rows if r.get('guardedDefaultScoreDifference') not in (None,0,0.0)]
add('Report scoring path matches evidence-guarded score',len(report_mismatch)==0,f'{len(report_mismatch)}/40 runs have guarded-vs-default score differences','REPORT_TRACEABILITY_GATE')
# report payload snapshots exist and include explicit synthetic marker
payload_ok=True
for r in rows:
 p=ROOT/r['reportPayloadPath']
 if not p.exists(): payload_ok=False;continue
 try: payload=json.loads(p.read_text()); payload_ok=payload_ok and payload.get('syntheticValidation',{}).get('isSynthetic') is True
 except Exception: payload_ok=False
add('Report payloads generated and marked synthetic',payload_ok,'40 report payload snapshots')
out={'suite':'IAR/ECRI Synthetic Validation Suite v1','generatedAt':s.get('generatedAt'),'assessmentCount':len(rows),'checks':checks,'releaseGatePassed':all(c['status']=='PASS' for c in checks),'criticalFailures':[c for c in checks if c['status']=='FAIL']}
(ROOT/'output/synthetic_assertion_results.json').write_text(json.dumps(out,indent=2))
with (ROOT/'output/synthetic_assertion_results.csv').open('w',newline='',encoding='utf-8') as f:
 w=csv.DictWriter(f,fieldnames=['test','status','classification','detail']);w.writeheader();w.writerows(checks)
print(json.dumps(out,indent=2))
# Do not exit nonzero for expected methodology failures: the report itself is the test result. Exit 1 if any release gate fails.
sys.exit(0 if out['releaseGatePassed'] else 1)
