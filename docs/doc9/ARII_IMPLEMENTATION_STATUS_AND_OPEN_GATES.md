# ARII implementation status — source patch review

**Scope:** Supplied ARUI/ECRI repository, updated to user-facing ARII naming and institution terminology.

## Implemented in the modified source package
- ARII/Institution user-facing text updates across frontend routes/components, HTML/JSON report assets, report-builder text and methodology registry wording.
- Preserved internal `/arui` route and `product_code='arui'` identifiers for compatibility.
- Added lifecycle database schema: cycle ledger, metric continuity states, in-app notifications and email outbox.
- Added authenticated institution-scoped cycle and notification APIs.
- Added baseline acceptance and next-cycle scheduling services.
- Added Q1/Q2/Q3/Q4/annual sequence logic.
- Added day-75 reminder and day-90 assessment-window scheduler logic with database advisory lock and idempotent notifications.
- Added Resend email outbox delivery with retries; requires deployment secrets.
- Extracted 173 baseline question-to-metric links from V2.
- Added 25 P0-11 adaptive probes for the 25 metrics without a direct 63Q baseline link. Combined mapping covers all 143 metrics without increasing the 63-question baseline.
- Added 143 metric evidence specifications, quarter rules, continuity triggers and annual renewal rules as runtime registries.
- Added registry integrity test.

## Not yet fully implemented or verified — do not mark release complete
1. P0-9 diagnostic/roadmap execution is not yet connected end-to-end to the score/report runtime.
2. Adaptive probes are retrievable through an API, but trigger generation and automatic UI routing from evidence/contradiction/action events are not fully connected.
3. P0-10 continuity states can be stored, but scoring/report calculations do not yet consume all continuity states and produce the full year-on-year continuity report.
4. Existing assessment submission/review workflow is not yet wired to call baseline acceptance and cycle completion APIs automatically.
5. Assessor/self-assessment authority and score adjudication conflict remains to be reconciled in the existing scoring paths.
6. Non-compensable safeguard gates are not yet fully enforced by all score/report endpoints.
7. Evidence sufficiency, denominator and contradiction findings need end-to-end integration with score caps/holds; existing source-level risk notes identify these gaps.
8. Binary sample PDFs have not been regenerated; report builder text has been updated, but PDF samples may still display old ARUI/University labels.
9. The new lifecycle UI panel/stepper is not fully connected to the frontend routes.
10. Clean backend/frontend build and browser E2E tests could not be run because dependencies are not installed in this environment.
11. Live PostgreSQL migration, scheduler, email delivery, tenant isolation and security tests require deployment/test environment credentials and services.

## Validation performed here
- JSON parsing for all registry JSON files: passed.
- Registry counts: 11 dimensions, 143 metrics, 63 baseline questions, 69 cards.
- Question mapping: 173 baseline links + 25 adaptive links; 143/143 unique metrics covered.
- Evidence specifications: 143.
- Quarter rules: 8.
- Continuity triggers: 11.
- Annual renewal rules: 10.
- TypeScript compile attempt: blocked by absent project dependencies/types (`pg`, `express`, `dotenv`, `@types/node`, etc.); no production build claim is made.

## Required developer action
Treat this as a concrete implementation patch and source baseline, not as a production-certified release. Complete the remaining items above in the same source branch before sign-off. No methodology dimension, metric, question, evidence requirement or report family may be removed.
