# ARII — Final Development Blueprint and Release Handoff
**Version:** 1.0 | **Status:** Methodology and product-scope freeze | **Date:** 23 December 2026

## 1. Executive decision

The product name displayed to users is **ARII**. Replace the former product label ARUI throughout the product UI, navigation, headings, emails, notification templates, report titles, metadata, public profiles and developer-facing labels. Preserve old route/API compatibility and historical database identifiers during migration; do not destructively rename database objects or rewrite immutable historical records.

Replace user-facing “University/Universities” with **Institution/Institutions**. The product serves institutions, not only universities. Do not alter external legal names, source document quotations, or historical evidence content where the word is part of an actual institution name or immutable record.

The assessment methodology is frozen at:
- 11 dimensions D01–D11
- 143 metrics
- 63 standard baseline questions
- 69 assessment cards
- 56 domain evidence items and 18 shared evidence requirements in the main assessment workbook
- metric-level evidence specifications and adaptive prompts in the integrated master
- P0-1 through P0-11 as the complete governing methodology and lifecycle architecture.

No dimension, metric, baseline question or evidence layer may be removed or weakened as a UI simplification. UI simplification is a presentation change only.

## 2. Controlling source files

Use the two attached ARII-labelled V2 workbooks as the controlling assessment specifications:
1. `ARII_Main_Assessment_63Q_and_Evidence_v2.xlsx` — institution-facing baseline instrument, 63 standard questions, response formats, evidence and verification requirements.
2. `ARII_P0-1_to_P0-11_Integrated_Master_v2.xlsx` — full methodology and technical master, including P0-1–P0-11, 143 metrics, metric/question/evidence mappings, longitudinal model, continuity rules and acceptance requirements.

The complete source repository ZIP is the software baseline. Existing report builders, report templates, public HTML profiles, sample payloads, PDF/HTML reports, evidence repository, metric registries and ECRI/IIRA code are to be preserved. Do not replace the repository with a new scaffold.

The V2 workbooks supersede V1 as the controlling specification. Keep V1 only as archive. Do not independently edit or fork the two controlling V2 workbooks without a versioned change request.

## 3. Methodology architecture — mandatory preservation

### P0-1 to P0-9
Implement the methodology as a connected pipeline:
- P0-1 maturity framework and anchors.
- P0-2 metric measurement definitions and methods.
- P0-3 scoring, aggregation and score-run reproducibility.
- P0-4 institution context and required maturity.
- P0-5 cross-domain intelligence and dependencies.
- P0-6 evidence intelligence, evidence sufficiency and anti-gaming.
- P0-7 reliability, validity, calibration and adjudication.
- P0-8 assessment execution, question routing and adaptive follow-ups.
- P0-9 institutional diagnosis, root causes, priorities, interventions and transformation roadmaps.

### P0-10 — quarterly and annual continuity
The first completed full assessment is the immutable baseline anchor. Subsequent quarterly reviews are targeted continuation cycles, not repeated full baselines:
- Q1: implementation and action progress.
- Q2: effectiveness of interventions.
- Q3: institutionalisation and spread.
- Q4: outcomes, impact and sustainability.
- Annual renewal: full continuity review and revalidation of changed/affected areas.

Preserve metric-level states: reaffirmed, reassessed, recalibrated, not comparable, deferred/not observable, not applicable, and full re-baseline. Do not blindly carry scores forward. Action completion alone never increases a metric score. Score movement requires metric-level evidence and the approved scoring logic. Stable scores trigger plateau diagnosis, not automatic penalty. Maximum scores trigger durability, spread, independence and sustained-outcome checks.

### P0-11 — adaptive question and evidence lifecycle
The 63 standard questions are the baseline respondent instrument. The 143 metric-specific prompts are adaptive/longitudinal follow-up instruments, not 143 additional mandatory baseline questions. Route probes only when triggered by weak/expired evidence, contradictions, risk, material change, action milestones, plateau or outcome validation. Keep evidence linked to metrics and questions with provenance and audit history.

## 4. Four-layer product architecture

### Layer 1 — Institution Experience
Registration, institutional profile, orientation, pulse, guided baseline, evidence upload, assessment status, reports, reminders and notifications.

### Layer 2 — ARII Assessment Engine
P0-1–P0-9, all 11 dimensions, 143 metrics, 63 questions, 69 cards, adaptive routing, evidence reconciliation, scoring, cross-domain intelligence, diagnosis and roadmap.

### Layer 3 — Longitudinal Intelligence
P0-10 and P0-11, quarterly cycles, annual continuity, evidence renewal, carry-forward register, renewal decisions, triggers, plateau detection and year-on-year report.

### Layer 4 — Intelligence and Reporting
Preserve all current report families and sample materials: executive intelligence, 143-metric diagnostic, board/leadership scorecard, evidence/integrity dossier, transformation report/roadmap, audience reports, public institution HTML profile, standalone HTML package, PDF and machine-readable payloads. Improve readability and visual hierarchy without deleting content or changing report semantics.

## 5. Institution journey and screen flow

### First-time institution
1. Register and verify account.
2. Create institution record and invite authorised users.
3. Complete institution profile/context (all 25 fields, grouped into clear sections).
4. Complete ARII orientation.
5. Complete Institutional Pulse.
6. Complete full baseline across D01–D11 using the 63-question instrument and relevant adaptive probes.
7. Upload/link evidence as part of the relevant question/metric workflow.
8. Review completeness, resolve missing items and submit.
9. Run evidence intelligence, reconciliation, assessor/verification and scoring workflow as defined by the approved methodology.
10. Generate and publish reports and transformation roadmap.
11. Freeze the baseline score run, methodology version, evidence snapshot and report versions.

### Returning institution
Show a single next-action landing page:
- current cycle and due date;
- previous baseline and latest approved score run;
- targeted questions/probes;
- actions and milestones due;
- evidence to renew or validate;
- unresolved contradictions and verification requests;
- progress and report history.

Do not send returning institutions back through the first-time baseline unless an explicit full re-baseline decision is recorded.

## 6. Quarterly reminder and assessment window

Default policy:
- Quarter length: 90 days from the accepted baseline/cycle anchor.
- Reminder: day 75 (configurable within 70–80 days).
- Window opens: day 90.
- The exact window duration and escalation cadence must be configurable by product administrators.
- Send both in-platform notification and email to institution assessment contacts.
- Use a durable database-backed scheduler/outbox. Never rely on a browser being open or on an in-memory timer as the only scheduler.
- Store scheduled time, sent time, delivery result, attempt count, recipient, template/version and idempotency key.
- Retry transient delivery failures with bounded exponential backoff; expose failures to administrators.
- Timezone defaults to Asia/Kolkata for Indian institutions, with institution-level timezone support.
- Avoid duplicate reminders across multiple backend instances using database locking/idempotency.
- If a cycle is completed early, recalculate the next cycle from the approved completion/anchor rule. If overdue, keep the cycle overdue and issue configured reminders; never silently create duplicate cycles.

Required notification events:
1. 15-day pre-due reminder (default day 75).
2. Assessment window opened (day 90).
3. Window approaching closure.
4. Window overdue.
5. Submission received.
6. Review/verification requested.
7. Assessment completed and reports published.
8. Annual renewal initiated and due.

## 7. Evidence repository and verification

Preserve evidence upload, storage, hash, metadata, metric links and reconciliation. Every evidence record should retain:
- institution and assessment/cycle;
- uploader and timestamp;
- file name, MIME type, size and cryptographic hash;
- evidence period and source/origin;
- linked question and metric(s);
- primary metric ownership where required;
- evidence level, status, review and verification history;
- recency/expiry state;
- extraction facts/confidence and reconciliation result where AI extraction is used.

Evidence reuse across metrics must be visible and governed by the primary-owner/double-count rules. Never treat an upload as proof by itself. Preserve original files and immutable audit history. Do not expose sensitive files through public HTML profiles.

## 8. Scoring and decision integrity

- Use the authoritative metric definitions, maturity anchors, measurement methods, context adjustments and scoring formula in the controlling master.
- Keep response state, evidence confidence, applicability, maturity, implementation and outcomes distinct.
- Missing, unanswered, not-sure, not-applicable-requested and not-applicable-approved must remain distinct states.
- Do not convert missing data to zero by default.
- Do not award score gains for spend, licenses, policy existence, training attendance or action completion alone.
- Critical safeguard gates are reported separately and are non-compensable; a strong aggregate score cannot hide a critical failure.
- Keep immutable score runs with methodology version, source data snapshot, evidence snapshot, scorer/assessor identity and timestamps.
- Resolve the existing conflict between self-assessment language and assessor-controlled M/I/O scoring by implementing the approved separation: institution claims/responses; AI evidence extraction as assistive; metric scoring under the defined authority and audit controls. AI must not silently make final scoring decisions.

## 9. UI and accessibility requirements

- White/light interface; clean, modern, premium institutional software.
- One guided workflow with a visible stepper and “Continue assessment” primary action.
- Keep technical P0 labels in assessor/admin methodology views; do not force institutions to navigate P0 architecture.
- Display D01–D11 progress and completion status.
- Use progressive disclosure: explain only what is needed at the current step; allow “why are we asking this?” and “what evidence is accepted?” help.
- Group the 25 profile fields into sections.
- Save drafts automatically and show save status.
- Support save-and-resume, role-based assignment and review.
- Use plain “Institution” language in all user-facing text.
- Ensure mobile/tablet responsiveness, keyboard navigation, accessible labels and readable typography.
- Keep all existing report outputs and improve typography, charts, spacing, section navigation and executive readability.

## 10. Naming and compatibility migration

User-facing brand: ARII. User-facing entity noun: Institution.

Do not globally replace strings in source evidence, source quotations, external institution names, legal names, migration history, immutable report snapshots or historical audit records. Use a central product-brand configuration for labels and templates. Preserve legacy `/arui` routes and `product_code='arui'` identifiers as compatibility aliases until a separately tested migration is approved. New visible labels should show ARII. New database product code migration must be additive and backward-compatible; do not rename product identifiers in place where foreign keys or historic reports depend on them.

## 11. Security remediation

The uploaded source archive contains `.env` files. Never distribute them. Remove them from developer handoff archives and ensure `.env` is gitignored. Rotate any credentials that may have been live, including database credentials, JWT secrets, email/API keys and any admin passwords. Use `.env.example` with placeholders only and deployment secret management. Check git history and packaged ZIPs for secrets. Do not print secret values in logs or reports. Verify upload path traversal protection, MIME/size validation, private file access, RBAC, tenant isolation, CORS, rate limiting, JWT expiry/rotation, password reset, audit logging and backup/restore.

## 12. Known repository gaps to close

The current repository contains a strong foundation, but the following must be implemented/reconciled before release:
1. Integrate P0-9, P0-10 and P0-11 from the controlling V2 master into the live registries and runtime; do not stop at the older repository P0-8 state.
2. Connect all 63 standard questions and their mappings to the 143 metrics, 69 cards and evidence specifications. Preserve the known 33 mapping gaps and range-expansion discrepancies as explicit review items; do not silently mark them mapped. Resolve each against the controlling master.
3. Implement metric-level adaptive probes and evidence lifecycle routing.
4. Implement full Q1–Q4 lifecycle, annual renewal, carry-forward, renewal decisions, continuity triggers, plateau diagnosis and Year-on-Year Continuity Report.
5. Implement durable automated reminder, window-opening, escalation, in-app notification and email outbox.
6. Reconcile self-assessment versus assessor scoring permissions and ensure scoring is driven by the approved master.
7. Implement and test critical non-compensable safeguard gates.
8. Implement evidence sufficiency, recency, authenticity, sample/population, independence and contradiction controls.
9. Reconcile sample report payloads to one canonical synthetic institution dataset; preserve all report types and report content.
10. Correct QA inconsistencies: calibration test must reflect actual registered calibration rules; screening test must match the real question flow; tests must run against the final release build.
11. Complete clean backend/frontend builds and browser-based end-to-end tests.
12. Complete tenant-isolation, access-control, file-security and deployment verification.

## 13. Release acceptance criteria

Release is accepted only when all checks pass:
- Registry integrity: exactly 11 dimensions and 143 metrics; all 63 baseline questions; 69 cards; all evidence catalogues; mapping reconciliation signed off.
- No metric/question/evidence item disappears between workbook, registry, API, assessment UI and reports.
- First-time baseline can be completed, submitted, verified, scored and reported end-to-end.
- Baseline snapshot is immutable and versioned.
- Day-75 reminder and day-90 window open are verified with a controllable test clock; notifications are idempotent and durable.
- Quarterly cycles Q1–Q4 run without repeating the full baseline; annual continuity works.
- Carry-forward and renewal states are correct; no blind score carry-forward.
- Evidence upload, hash, links, review, expiry and reconciliation work end-to-end.
- Score runs are reproducible and traceable to approved methodology and evidence.
- All report families render and are consistent with the canonical dataset.
- Existing public HTML profile and standalone package remain functional.
- ARII and Institution labels appear in all user-facing surfaces; legacy routes remain compatible.
- No secrets in release package; credentials rotated; security tests pass.
- Backend and frontend clean builds pass; browser E2E tests pass; QA evidence and release notes are supplied.

## 14. Developer instruction

Do not interpret this handoff as permission to redesign or simplify the methodology. Preserve all dimensions, metrics, questions, evidence, scoring and longitudinal logic. Implement the four layers as one connected product. Deliver a change log, migration plan, API contract, test evidence, deployment notes, rollback instructions and a list of any unresolved blockers. If a source conflict is found, stop and record the conflict with exact source references; do not silently choose a convenient interpretation.
