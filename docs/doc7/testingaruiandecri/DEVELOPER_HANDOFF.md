# Developer Handoff — Synthetic Validation Suite v1

## Required order
1. Create/confirm a disposable staging PostgreSQL database.
2. Run migrations and the source methodology seed.
3. Copy the suite folder into `arui-backend/synthetic_validation/`.
4. Verify `.env` / `DATABASE_URL` points only to staging.
5. Run `npx tsx synthetic_validation/scripts/run_synthetic_suite.ts --reset`.
6. Run `npx tsx synthetic_validation/scripts/verify_synthetic_suite.ts`.
7. Run `python synthetic_validation/scripts/analyze_run_summary.py`; it writes scenario assertion results and exits nonzero when a release gate fails.
8. Inspect `synthetic_validation/output/run_summary.json`, `assessment_results.csv`, `synthetic_assertion_results.json`, `report_payloads/` and generated report payloads.
9. Run existing `npm run test:isolation`, `npm run test:reproducibility`, `npm run test:ecri:all`, `npm run test:adversarial` as environment permits.

## Safety
The `--reset` option deletes only institutions matching `synthetic-v3-%`; still use a staging database. The seeder refuses to continue if it cannot resolve active methodology versions or if metric counts are not exactly 143/132. No production credentials or API keys are included.

## What the developer must report
- DB target identifier (redact credentials), timestamp, commit hash and methodology versions
- institution / assessment / response / metric assessment / evidence / evidence-link / reconciliation / score-run / report counts
- score and domain result per assessment
- for every expected behaviour, PASS / FAIL / NOT ASSERTABLE with a reason
- full build and automated test output
- any failing scenario, especially policy-only uplift, stale evidence, contradictory numerators/denominators, missing evidence, cross-engine contamination and repeated-run stability
- screenshots from the actual app showing at least one institution per major scenario family in both engines

## Important implementation note
The application stores evidence file paths relative to the backend's `uploads` directory. The seeder copies synthetic files to `arui-backend/uploads/evidence/` and stores `uploads/evidence/<filename>`. Check the application's upload root before running.
