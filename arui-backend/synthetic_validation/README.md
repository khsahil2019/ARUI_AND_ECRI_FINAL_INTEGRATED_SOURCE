# ARUI/IAR + ECRI Synthetic Validation Suite v1

## Purpose
Seed 20 fictional higher-education institutions into the actual application database, with one ARUI/IAR assessment and one ECRI assessment per institution (40 assessment records). Each assessment receives synthetic questionnaire responses, institutional context, metric-level assessor inputs, and mixed evidence files. The seeder calls the application's real scoring and report-payload functions and stores score runs/report payloads.

**All institutions, people, data, records and files are synthetic. Never present these as real evidence or real institutional outcomes.**

## Portfolio
- 01–04: strong but uneven institutions
- 05–08: policy-rich / implementation-poor
- 09–12: resource-constrained
- 13–16: mixed performance
- 17–18: adversarial / anti-gaming
- 19: evidence-quality stress case
- 20: missing-data / reuse stress case

Evidence-quality patterns are intentionally mixed across categories. Each engine has a separate set of artifacts. Across the suite, the set includes credible corroborated files, policy-only, partial, stale, numeric, narrative-only, weak-source, missing evidence, reuse, contradictions, inflated rates and duplicate-like records. Missing placeholders are manifest entries only and are not inserted as files.

## Package layout
- `data/institutions.json`: profiles and expected scenario truth
- `data/evidence_manifest.json`: every artifact, quality, status, linked metrics and intentional gaps
- `data/expected_results.csv`: 40 assessment-level expected-behaviour rows
- `data/canonical_metric_coverage_matrix.csv`: 143 ARUI + 132 ECRI metrics sourced from the supplied master workbooks; runtime mapping still needs verification
- `evidence_files/`: 296 synthetic PDFs, CSVs, JSON and TXT evidence files; 24 manifest entries intentionally have no file
- `data/Synthetic_Suite_Inventory.xlsx`: browseable institution, evidence, expected-result and metric-coverage workbook
- `scripts/run_synthetic_suite.ts`: database seeder and scoring/report runner
- `scripts/verify_synthetic_suite.ts`: post-seed database integrity checks
- `scripts/analyze_run_summary.py`: scenario assertions against actual scoring flags and report-score consistency
- `scripts/validate_package.py`: offline package/file integrity checks

## Prerequisites
1. Use a disposable/staging database, never production.
2. From `arui-backend`, install dependencies and run `npm run migrate` and `npm run seed` so ARUI v4.0 and ECRI v6.0 methodology registries exist.
3. Copy this suite into `arui-backend/synthetic_validation/` or adjust `SUITE_DIR` in the script.
4. Confirm `.env` points to the staging database.

## Run
From `arui-backend` after placing the suite folder at `synthetic_validation/`:
```bash
npx tsx synthetic_validation/scripts/run_synthetic_suite.ts --reset
npx tsx synthetic_validation/scripts/verify_synthetic_suite.ts
python synthetic_validation/scripts/analyze_run_summary.py
```
`--reset` deletes only institutions whose slugs begin `synthetic-v3-` and then recreates them. Do not run it against production.

The package contains 20 institutions, 296 actual evidence files and 24 intentional missing-evidence placeholders. The seeder creates 20 institutions × 2 engines = 40 assessments, seeds responses and metric-level assessor inputs, inserts evidence and metric links, records intentional contradictions, runs `calculateScoreRun`, stores score runs and canonical report payloads, and writes a run summary under `synthetic_validation/output/`. If a metric registry count differs from 143/132, the script stops rather than silently testing a different methodology.

Before connecting to a database, validate the package offline with `python scripts/validate_package.py` from the suite root.

## Critical interpretation
This is controlled synthetic validation. It can expose wiring, scoring, missing-data, evidence guard, contradiction, report traceability and cross-engine isolation defects. It does not prove empirical validity against real colleges, and it does not mean the synthetic evidence was independently verified. Metric-level M/I/O values are scenario ground-truth assessor inputs; the seeder is testing the engine's calculation and report pipeline, not claiming that raw PDF extraction autonomously determines all scores.
