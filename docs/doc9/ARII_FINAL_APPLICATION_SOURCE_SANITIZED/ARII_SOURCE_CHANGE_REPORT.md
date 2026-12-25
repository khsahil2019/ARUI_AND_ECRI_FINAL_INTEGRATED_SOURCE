# ARII source-package changes

## Applied source changes
- Added additive database migration for assessment cycles, metric continuity states, in-app notifications and durable email outbox.
- Added authenticated ARII lifecycle API routes for cycle listing, notifications, mark-read, baseline acceptance, cycle completion, next-cycle scheduling, P0-11 adaptive probes, P0-10 metric continuity and methodology registry retrieval.
- Added database-backed scheduler using PostgreSQL advisory locking, idempotent reminder/window-open notifications, and Resend email outbox delivery/retries.
- Added P0-10 longitudinal rules, quarter rules, continuity triggers, annual renewal rules and 143 metric evidence specifications as runtime JSON registries.
- Extracted the 173 existing baseline question-to-metric links from the controlling V2 workbook.
- Added 25 P0-11 adaptive metric probes for the 25 metrics with no direct 63Q baseline link. This preserves exactly 63 baseline questions while ensuring all 143 metrics have a baseline or adaptive question route. The resulting complete map has 198 links across 143 unique metrics.
- Preserved the original 143-record P0-11 plain-language metric prompt registry.
- Replaced visible ARUI with ARII and generic University/Universities with Institution/Institutions in user-facing frontend routes/components, report HTML/JSON assets, report-builder copy and methodology question/evidence text. Internal route names, database product_code='arui', historical source identifiers and external proper names are retained for compatibility.
- Removed `.env` files and nested ZIP archives from the source package. Credentials must still be rotated if any were live in the original archive.

## User-facing branding audit
- Updated frontend/report/methodology files: 27.
- Remaining exact uppercase `ARUI`, `University` or `Universities` labels in the targeted user-facing surfaces: 0.
- Lowercase internal compatibility route/API identifiers remain intentionally.

## Registry integrity checks
- Dimensions: 11
- Metrics: 143
- Baseline questions: 63
- Assessment cards: 69
- Original baseline question-metric links: 173
- Complete baseline + adaptive question-metric links: 198
- Unique metrics covered by complete map: 143
- Metric evidence specifications: 143
- Quarter rules: 8
- Continuity triggers: 11
- Annual renewal rules: 10

## Remaining release boundary
The code package now contains the actual lifecycle service and APIs plus the runtime registries. The application still requires wiring the existing assessment submission/acceptance event to `POST /api/v1/arii/cycles/baseline/accept`, wiring the institution UI to the lifecycle APIs, and wiring the existing scoring/report generation to P0-9 diagnosis and P0-10 continuity state. These are not safely inferable from the repository's current submission flow without confirming the exact production workflow. No live PostgreSQL database, email provider credentials or deployed application were available in this execution; therefore the migration, production build, browser E2E and delivery checks have not been run here. This is an explicit technical boundary, not a claim that the assessment methodology is incomplete.
