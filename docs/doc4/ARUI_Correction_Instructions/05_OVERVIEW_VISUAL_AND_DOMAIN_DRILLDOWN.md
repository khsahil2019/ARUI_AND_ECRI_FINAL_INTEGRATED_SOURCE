# Correction 05 — improve ARUI overview and make its domains explorable

## Goal

Bring ARUI to the visual quality of the stronger ECRI experience without copying ECRI's subject matter. The ARUI interface should feel like a premium institutional-intelligence product, not a static text page.

## Exact files

Within `university-insights-main/`:

1. `src/routes/arui.overview.tsx` — main institutional overview.
2. `src/components/ari/workspace-shell.tsx` — global header, navigation, product identity and page layout.
3. `src/engines/arui/config.ts` — ARUI domain names, counts and descriptions used by the UI.
4. `src/routes/arui.assessment.index.tsx` — assessment hub / domain list.
5. `src/routes/arui.assessment.$domain.tsx` — domain assessment route.
6. `src/routes/arui.intelligence.tsx` — intelligence/results view.
7. `src/styles.css` and existing components under `src/components/ari/` — design system and reusable cards/charts.
8. `src/api/hooks.ts` / `src/api/client.ts` — use actual workspace data; do not invent scores for the visual refresh.

## Required design direction

- Preserve the restrained navy/ivory visual identity and editorial typography, but improve hierarchy and visual communication.
- Show assessment completion and evidence coverage separately; neither should be presented as an institutional score.
- Display all 11 domains as distinct, clickable cards with a clear name, concise explanation, status/completion, and score/maturity only when valid data exists.
- Provide domain drill-downs for metrics, current maturity, evidence coverage, gaps and next steps, using the canonical metric data.
- Make it clear whether values are actual, provisional, assessor-reviewed or synthetic/illustrative.
- Use charts only when the underlying data is available and meaningful. Do not add decorative charts that imply unsupported precision.
- Use responsive layouts for laptop, tablet and mobile.
- Use useful empty states when assessment data is absent; never fill missing data with invented scores.
- Correct wording such as “1 items submitted” and display contributor roles/names without literal `(undefined)` values. If a field is missing, omit it or show a deliberate “Not provided” state.
- Ensure product naming follows the approved MIRA / Institutional AI Resilience Index wording.

## Step-by-step instructions

1. Inspect the real API payload used by `arui.overview.tsx`; list the data fields available for status, domains, scores, maturity, evidence and contributors.
2. Separate status indicators from assessment scores. Do not show a green check mark as if a domain has been scored merely because the workflow stage was visited.
3. Render domain cards from the canonical ARUI domain registry/configuration, not from a hand-maintained duplicate list.
4. Make each card navigate to the correct domain assessment route using the existing TanStack route definitions.
5. Add a clear “Continue assessment” action based on the actual next incomplete step, not a hard-coded destination if progress data can determine it.
6. Fix singular/plural labels and guard against `undefined`, `null`, missing values and stale data.
7. Keep sample/demo data visibly labelled synthetic/illustrative; never mix sample values into a live institutional workspace.
8. Verify the visual layout at desktop and mobile widths and with long institution names.
9. Check keyboard navigation, visible focus states, semantic headings, and adequate contrast.
10. Run ECRI regression screenshots/tests if a shared shell or component was changed.

## Acceptance checks

- Overview communicates progress and next actions within seconds.
- All 11 domains are individually discoverable and clickable.
- Each domain page opens the correct ARUI domain and shows its canonical metrics.
- No score, maturity level or evidence status is fabricated to fill a visual gap.
- No `undefined` text, broken navigation or confusing singular/plural copy appears.
- ECRI visual/layout behaviour is not unintentionally changed.
