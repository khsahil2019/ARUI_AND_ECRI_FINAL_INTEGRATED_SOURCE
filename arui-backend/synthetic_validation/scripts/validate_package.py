#!/usr/bin/env python3
import csv,json,hashlib,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]; errors=[]; checks=[]
def check(n,ok,d=''):
 checks.append({'check':n,'pass':bool(ok),'detail':d})
 if not ok: errors.append(n)
inst=json.loads((ROOT/'data/institutions.json').read_text()); manifest=json.loads((ROOT/'data/evidence_manifest.json').read_text())
check('20 unique institution profiles',len(inst)==20 and len({x['code'] for x in inst})==20,str(len(inst)))
check('320 evidence manifest rows',len(manifest)==320,str(len(manifest)))
actual=[x for x in manifest if not x['is_missing_placeholder']]; missing=[x for x in manifest if x['is_missing_placeholder']]
check('Missing evidence placeholders included',len(missing)>=20,str(len(missing))); check('At least 250 evidence files',len(actual)>=250,str(len(actual)))
counts={}
for a in actual:
 p=ROOT/a['relative_path']
 if not p.exists(): errors.append('missing file '+a['relative_path']); continue
 ext=p.suffix.lower();counts[ext]=counts.get(ext,0)+1;b=p.read_bytes()
 if ext=='.pdf' and not b.startswith(b'%PDF-'):errors.append('invalid PDF '+str(p))
 if ext=='.json':
  try:json.loads(b.decode())
  except Exception:errors.append('invalid JSON '+str(p))
 if not a.get('linked_metrics'):errors.append('no linked metrics '+str(p))
check('All evidence paths exist',all((ROOT/x['relative_path']).exists() for x in actual),str(len(actual)))
check('PDFs present',counts.get('.pdf',0)>=80,str(counts.get('.pdf',0)));check('CSVs present',counts.get('.csv',0)>=40,str(counts.get('.csv',0)));check('JSONs present',counts.get('.json',0)>=40,str(counts.get('.json',0)));check('TXTs present',counts.get('.txt',0)>=10,str(counts.get('.txt',0)))
dups=[x for x in manifest if x.get('duplicate_of')];dupok=bool(dups)
for x in dups:
 p=ROOT/x['relative_path'];q=ROOT/x['duplicate_of'];other=next(y for y in manifest if y['relative_path']==x['duplicate_of']);dupok=dupok and p.exists() and q.exists() and hashlib.sha256(p.read_bytes()).digest()==hashlib.sha256(q.read_bytes()).digest() and x['linked_metrics']==other['linked_metrics']
check('Byte-identical duplicate scenario',dupok,str(len(dups)))
with (ROOT/'data/canonical_metric_coverage_matrix.csv').open(newline='',encoding='utf-8') as f: cov=list(csv.DictReader(f))
check('Canonical matrix 275 rows',len(cov)==275,str(len(cov)));check('ARUI 143 rows',sum(x['engine']=='arui' for x in cov)==143);check('ECRI 132 rows',sum(x['engine']=='ecri' for x in cov)==132)
check('Both engines per institution',all({x['engine'] for x in manifest if x['institution_code']==i['code']}=={'arui','ecri'} for i in inst))
qualities={x['quality'] for x in manifest}
for q in ['credible','partial','stale','missing','reuse','numeric','narrative','contradiction','policy_only','weak_source','inflated_claim','duplicate_like']:check('Quality '+q,q in qualities)
result={'package':'IAR/ECRI Synthetic Validation Suite v1','offline_only':True,'checks':checks,'errors':errors,'evidence_type_counts':counts,'institutions':len(inst),'manifest_rows':len(manifest),'actual_files':len(actual),'missing_placeholders':len(missing),'metric_matrix_rows':len(cov)}
(ROOT/'QA_OFFLINE_PACKAGE_VALIDATION.json').write_text(json.dumps(result,indent=2));print(json.dumps(result,indent=2));sys.exit(1 if errors else 0)
