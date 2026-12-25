# Correction 01 — Metropolitan Apex demo versus a real institution

## Problem seen in screenshots

The workspace opens on Metropolitan Apex University, but it is not consistently clear whether this is sample data or the institution's real record. The ECRI intelligence page shows 0/11 dimensions assessed and withholds the score, while the sample is presented elsewhere as a 74.8/100 canonical ECRI baseline. This makes the demo internally contradictory.

The same separation must be applied to MIRA / ARUI.

## Relevant frontend files

Under `university-insights-main/`:

- `src/routes/index.tsx` — public landing page and engine cards.
- `src/routes/ecri.sample.tsx` — ECRI sample hub and persistent demo navigation.
- `src/routes/ecri.sample.index.tsx` — ECRI sample overview and sample content.
- `src/routes/ecri.sample.institution.tsx` — sample institution view.
- `src/routes/ecri.sample.profile.tsx` — sample profile view.
- `src/routes/ecri.sample.reports.tsx` — sample report centre.
- `src/routes/ecri.overview.tsx` — ECRI live workspace overview.
- `src/routes/ecri.intelligence.tsx` — ECRI intelligence/results view.
- `src/routes/ecri.pulse.tsx`, `src/routes/ecri.evidence.tsx`, `src/routes/ecri.assessment.index.tsx`, `src/routes/ecri.assessment.$domain.tsx` — ECRI assessment journey.
- `src/routes/arui.sample.tsx`, `src/routes/arui.sample.index.tsx`, `src/routes/arui.sample.institution.tsx`, `src/routes/arui.sample.profile.tsx`, `src/routes/arui.sample.reports.tsx` — corresponding MIRA/ARUI sample routes, where present.
- `src/routes/arui.overview.tsx`, `src/routes/arui.intelligence.tsx`, `src/routes/arui.pulse.tsx`, `src/routes/arui.evidence.tsx`, `src/routes/arui.assessment.index.tsx`, `src/routes/arui.assessment.$domain.tsx` — live ARUI/MIRA workspace routes.
- `src/components/ari/workspace-shell.tsx` — shared workspace header/navigation; ensure it displays the correct engine and mode.
- `src/api/mock/content.ts`, `src/api/mock/index.ts`, `src/api/hooks.ts`, `src/api/http.ts` — inspect how sample/live data is selected and fetched.
- `src/engines/ecri/config.ts`, `src/engines/arui/config.ts` — canonical engine metadata.

Inspect the backend for assessment/session creation and retrieval:
`arui-backend/src/` — search for `assessmentId`, institution/session creation, demo/sample flags, engine/product identity, and assessment result payloads.

## Required behaviour

### Journey 1: Explore the sample

The landing page's sample/product-specification links should open the sample hub, not silently start or impersonate a live assessment.

Every sample page should display:
- “DEMO PROFILE — METROPOLITAN APEX UNIVERSITY”
- “Synthetic / illustrative data; not a real institutional assessment”
- The relevant product name and methodology/version
- A clear action to return to the sample hub
- A separate action to start/request a real assessment

All sample pages and reports must draw from one canonical demo dataset per engine. Do not maintain separate hand-coded scores in each page.

For ECRI, use the already-established canonical synthetic baseline (74.8/100) and illustrative reassessment (81.2) only where the canonical dataset supports the displayed output. Check all dimension scores, aggregate scores, narrative claims, evidence mappings and report values against the same source. Do not invent values to fill a missing section.

For MIRA/ARUI, use the approved canonical synthetic demo dataset for the 11-domain / 143-metric methodology. If no complete approved dataset exists for a particular output, clearly label that output as an illustrative preview or mark the missing output unavailable in the sample hub; do not pretend it is a completed institutional result.

The demo should be meaningfully complete: a populated overview, dimension-level examples, evidence examples with explicit synthetic labels, a results/intelligence view with consistent values, and working sample reports. Avoid a demo that shows “0 domains assessed” or “Withheld” while simultaneously advertising a completed score for the same assessment.

### Journey 2: Start a new institutional assessment

Create a fresh assessment context bound to the institution and selected engine. It should show:
- Institution profile: not yet completed
- Pulse: 0 responses captured out of the correct canonical total
- Domain assessments: not yet assessed
- Evidence: no items submitted
- Intelligence/results: pending/withheld until valid requirements for calculation are met

No demo institution name, answers, evidence, scores, benchmark cohort values or result narratives may leak into this live assessment.

A real institution may have a partially completed assessment. In that case, explain exactly why the overall score is unavailable and which dimensions/data are still required. Do not display a generic “Withheld” without a reason and next step.

## Step-by-step

1. Map the data source for each sample route and each live route. Record which APIs, fixtures, session IDs and datasets are used.
2. Add or confirm an explicit mode/type in the data/session model, such as `demo` versus `live`, using the project's established conventions. Avoid inferring demo mode from the institution name alone.
3. Ensure demo mode is read-only unless the sample experience explicitly intends a sandbox. If interactive, isolate changes from production records and reset/label the sandbox clearly.
4. Ensure live assessment creation generates a new institution/assessment identity and does not reuse a demo `assessmentId`.
5. Add the persistent demo banner to all sample routes and the generated PDFs/HTML profile.
6. Make the public landing-page buttons unambiguous: “Explore ECRI sample” / “Explore MIRA sample” and “Start a new assessment” (or the actual supported access/request wording).
7. Audit every “Continue”, “Preliminary Findings”, “Review”, and “View report” action so it routes to the correct mode and state.
8. Test demo and live sessions in separate browser contexts; switch engines and refresh saved URLs to verify no cross-contamination.

## Acceptance tests

- Demo overview, pulse, domains, evidence, intelligence and reports are recognisably demo pages.
- ECRI canonical demo values agree across the overview, scorecard, evidence dossier, transformation roadmap, public profile and any other sample outputs.
- The ECRI canonical baseline is not replaced with “Withheld” due to the live workflow's 0/11 completion state.
- A fresh live assessment starts with no Metropolitan Apex data.
- A live assessment with incomplete data explains the missing prerequisites.
- MIRA sample data never uses ECRI question text, metrics or evidence.
- Sample interactions cannot modify another institution's live record.
