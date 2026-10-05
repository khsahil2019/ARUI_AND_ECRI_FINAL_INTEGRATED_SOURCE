# ARUI FINAL DEVELOPMENT & RELEASE HANDOFF

## Objective
Bring ARUI to the same production maturity standard established for ECRI, while keeping ARUI as a distinct assessment engine with its own methodology, wording, flow, evidence expectations, reports and public profile.

## Source of truth
- ARUI registry: `arui-backend/src/methodology/registry/`
- ARUI engine metadata: `arui-backend/src/engines/arui/index.ts`
- Shared production infrastructure may be reused: PostgreSQL, authentication, tenant controls, evidence storage, document extraction/OCR, AI-provider abstraction, reconciliation, deterministic scoring, report infrastructure.
- Do not copy ECRI methodology into ARUI. Reuse infrastructure, not methodology.

## Frozen ARUI methodology
- 11 domains
- 143 canonical metrics
- 69 assessment cards
- 63 canonical questions
- ARUI v4.0
- Registry-driven and version-pinned
- Server-side scoring
- Historical runs remain tied to methodology version

## ARUI user experience
ARUI must have its own identity and flow. It must not look like a copy-pasted ECRI questionnaire.

Recommended flow:
1. ARUI public landing page
2. Explore complete ARUI sample
3. What is ARUI?
4. Why ARUI?
5. Methodology
6. 11 Domains
7. How Assessment Works
8. What the institution receives
9. Institution context/profile
10. ARUI pulse / initial signals
11. Domain assessment using plain-language questions
12. Evidence upload
13. AI-assisted evidence intelligence
14. Reconciliation / mismatch handling
15. Deterministic ARUI score run
16. Executive intelligence
17. Detailed 143-metric diagnostic
18. Board & Leadership Scorecard
19. Evidence & Integrity Dossier
20. Transformation Roadmap
21. Continuous assessment / reassessment
22. Public HTML institutional profile

## Plain-language respondent experience
Every ARUI question must show:
- QUESTION
- WHAT ARE WE ASKING?
- WHAT SHOULD I PROVIDE?
- EXAMPLES
- WHY DOES THIS MATTER?

Avoid technical methodology language in the respondent-facing question unless necessary. Technical metric names can remain available as secondary/internal labels.

## Evidence guidance
Use simple language:
"Please upload 2–3 recent records from the last 12–24 months that show this is actually being used. A policy alone is not enough when implementation evidence is available."

For numeric claims:
"If you are reporting a number, upload the underlying register, dataset, report or record that supports the number — not only a summary statement."

The institution can use 15 simple evidence categories:
1. Policy / approved framework
2. Strategy / institutional plan
3. Committee minutes / decision record
4. Implementation report
5. Recent audit / review report
6. Operational register / tracker
7. System screenshot / configuration export
8. Data / analytics export
9. Course or curriculum document
10. Assessment rubric / student work sample
11. Faculty development record
12. Student AI-use / capability record
13. Research / project evidence
14. Employer / stakeholder feedback
15. Outcome / performance dataset

## Evidence intelligence
Use the existing shared production architecture:
Frontend → ARUI Backend → Evidence Processing → Extraction/OCR → AI Provider → Structured Evidence Finding → Claim/Evidence Reconciliation → ARUI Scoring Engine → Reports/Profile.

The live paid AI API may remain inactive until API billing is configured. MockAIProvider must remain available for development. Provider credentials stay server-side.

Required formats:
- PDF
- scanned PDF/OCR
- DOC/DOCX
- XLS/XLSX
- image/OCR
- CSV/text where supported

Large documents must be processed using structured/chunked handling. Do not analyse only an arbitrary first text slice.

## Reconciliation
Never silently change an institutional claim.
Example:
Institution claim = 85
Evidence-supported identifiable value = 27
Variance = 58

Show both values and allow:
- Upload another document
- Replace
- Clarify
- Continue with current evidence

If the institution continues, preserve the original claim, supported value, variance and closure status.

## Assessor rule
Standard ARUI must not require an assessor to complete an assessment.

Standard mode:
**Institutional Self-Assessment with AI-Assisted Evidence Intelligence**

Independent human review may remain as an optional verification/advisory capability, but it must not block normal assessment completion.

Remove from the normal ARUI flow and standard reports:
- Assessor A/B
- Assessor approval/signature
- Assessor verified
- Assessor adjudication
- Assessor-scored language
- mandatory assessor workspace

## Reports
Five distinct reports are required and must derive from one canonical ARUI assessment result:
1. Executive Intelligence Report
2. Detailed 143-Metric Diagnostic
3. Board & Leadership Scorecard
4. Evidence & Integrity Dossier
5. Transformation Roadmap

No report may use stale hard-coded assessment values when generated for a real assessment.

## Public HTML profile
Required:
- institution name
- ARUI score
- assessment date / validity
- methodology version
- 11-domain profile
- evidence/assessment status
- selected insights
- transformation/reassessment information
- ARUI/MIRA branding

It must be generated from the same canonical assessment result as the reports.

## Canonical sample
Metropolitan Apex University
Illustrative Demonstration Institution
ARUI v4.0 · Synthetic / Illustrative Assessment

Illustrative baseline: 75.8 / 100, Level 4.
Illustrative reassessment: 82.1 / 100, delta +6.3.

These values are synthetic and must be clearly labelled as illustrative.

## No new methodology
Do not add metrics, dimensions or new scoring rules during closure. Fix implementation, integration, UX, evidence, report and QA defects only.

## Release condition
Do not send the build to the client for first-line defect discovery. Run the complete QA matrix, fix every P0/P1/P2 failure, retest and run regression. Deliver only after all required tests PASS.
