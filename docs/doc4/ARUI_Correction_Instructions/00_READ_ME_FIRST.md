# ARUI correction instructions — read this first

## Purpose

This is a **separate correction brief** for the developer. It is not the application source code, and it does not replace or modify the integrated ARUI/ECRI archive.

The source archive reviewed was `ARUI_AND_ECRI_FINAL_INTEGRATED_SOURCE-main.tar.gz`. The application frontend is in:

`ARUI_AND_ECRI_FINAL_INTEGRATED_SOURCE-main/university-insights-main/`

The backend is in:

`ARUI_AND_ECRI_FINAL_INTEGRATED_SOURCE-main/arui-backend/`

## Non-negotiable boundaries

1. Keep the original integrated source archive unchanged. Work in a separate working copy or branch.
2. **Do not return the entire codebase as the correction deliverable.** Return only changed/new files as a patch or a small ZIP of changed files, plus a change log and test results.
3. Scope this correction cycle to the ARUI product experience and ARUI-specific shared-code behaviour. Do not change ECRI methodology, scoring, question wording, or UI except where a shared component is causing cross-engine leakage; any shared-component change must be regression-tested in ECRI.
4. Do not invent new ARUI methodology, questions, metrics, evidence requirements, maturity anchors, or scoring rules. Use the canonical approved ARUI methodology in the source repository.
5. Do not label a feature as working until it has been tested in the deployed build and its relevant API/backend path.
6. Preserve all 11 ARUI domains and 143 metrics. Do not silently change counts or IDs.
7. Do not place secrets, production `.env` files, passwords, or API keys in the correction package.

## Findings confirmed from the source and screenshots

- ARUI routes exist as separate files, including `src/routes/arui.login.tsx`, `arui.pulse.tsx`, `arui.evidence.tsx`, and `arui.overview.tsx`.
- The ARUI Pulse frontend gets its prompts from `queries.screening(assessmentId)` and displays the number returned by that API. It does not itself author the employer-demand question visible in the screenshot.
- The repository's ARUI mock screening prompts in `src/api/mock/content.ts` are AI/institutional-readiness oriented. Therefore, the employer-demand question visible in the ARUI workspace strongly suggests the deployed route is receiving ECRI data, the wrong assessment/engine context, or a misrouted API response. Trace this before changing question copy.
- The screenshot's “66 of 21 signals captured” cannot be correct as a count of unique responses to 21 prompts. Investigate response duplication, wrong assessment identity, and how the backend computes the screening payload.
- The login component has sign-in but no visible request-access/sign-up or password-recovery path.
- Evidence requests are defined in `src/api/mock/content.ts`, and the evidence screen renders the request labels it receives. Improve request language at the canonical request-definition layer; do not just rename the display labels if they remain ambiguous.
- The root route defines both not-found and runtime-error screens. A generic “This page didn't load” screen is a runtime error boundary, not proof of a 404. Diagnose the actual failed route/API/exception first.
- ARUI overview and root metadata still say “AI Resilient University”; some assessment records/screenshots also show `ecri-v6.0` in ARUI. Product naming and methodology identity must be separated and corrected.

## Recommended order

1. Reproduce and fix engine/assessment context leakage.
2. Trace and correct Pulse question source and counts.
3. Fix evidence-request clarity and evidence-to-request mapping.
4. Add a real first-time access route and password-recovery route (only if backend support is implemented).
5. Fix the reported route/runtime failure.
6. Improve the ARUI overview visuals and drill-downs.
7. Apply the approved product display name consistently.
8. Run ARUI end-to-end tests and ECRI regression tests.

See the numbered correction briefs for exact file locations and acceptance checks.
