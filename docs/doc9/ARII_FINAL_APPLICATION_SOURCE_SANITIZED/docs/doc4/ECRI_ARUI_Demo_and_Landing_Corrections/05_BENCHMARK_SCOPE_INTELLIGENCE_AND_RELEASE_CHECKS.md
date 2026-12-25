# Correction 05 — Benchmark Scope, intelligence results and final verification

## Problem seen

The user reports that Benchmark Scope looks like “just one page,” and the ECRI intelligence page presents an empty/incomplete result (“Withheld”) despite the sample institution being presented elsewhere with a canonical score. The live assessment may legitimately withhold a score when incomplete, but a populated demo must use its own complete, consistent dataset.

## Relevant frontend files

- `university-insights-main/src/routes/ecri.intelligence.tsx` — ECRI intelligence and multi-layer benchmarking.
- `university-insights-main/src/routes/ecri.overview.tsx` — workflow overview and next-stage action.
- `university-insights-main/src/routes/ecri.sample.tsx` — sample navigation and link labels.
- `university-insights-main/src/routes/ecri.sample.index.tsx` — sample scope and explanatory content.
- `university-insights-main/src/routes/ecri.sample.reports.tsx` — sample reports.
- `university-insights-main/src/routes/arui.intelligence.tsx`, `arui.overview.tsx`, `arui.sample.tsx`, `arui.sample.index.tsx`, and `arui.sample.reports.tsx` — corresponding MIRA/ARUI routes.
- `university-insights-main/src/engines/ecri/config.ts` and `src/engines/arui/config.ts` — canonical dimension/domain config.
- `university-insights-main/src/api/hooks.ts`, `src/api/http.ts`, `src/api/mock/content.ts`, `src/api/mock/index.ts` — data source and fallback behaviour.

## Required clarification and behaviour

1. A benchmark-scope page should explain what is being compared, the comparison levels, eligibility/sample-size limits, anonymisation, the minimum cohort needed, and what is unavailable at the current stage.
2. It must distinguish the institution's own score from peer/cohort/sector comparisons.
3. Do not display percentile/rank/peer statistics as live facts if the required dataset or sample size is unavailable. Show “Not available yet” with a reason.
4. “Continue to Preliminary Findings” must open meaningful results for a complete demo and a truthful pending/withheld state for a live incomplete assessment.
5. Every withheld result must explain:
   - what is withheld;
   - why;
   - what must be completed;
   - where to complete it.
6. Do not remove score gates just to make a demo look complete. Instead, route the demo to the canonical synthetic completed dataset and route live assessments to their real saved data.
7. If “Benchmark Scope” is a label for a navigation destination, make it open a dedicated scope/explanation page or a clearly identified section, not a dead link or an unrelated one-page placeholder.

## Step-by-step

1. Identify the exact deployed URL behind “Benchmark Scope” and inspect the corresponding source route/anchor.
2. Confirm whether it is intended to be a product-specification page, a scope configuration page, or a comparison dashboard. The label and page content must agree.
3. If the purpose is explanatory, provide a clear explanation of the comparison framework and eligibility rules.
4. If the purpose is to configure benchmark scope, provide the supported controls and saved state; do not present a static informational page as if it were a working configuration tool.
5. Trace the data source for all result cards, domain positions, transformation distance, evidence coverage and confidence.
6. Verify demo values against the canonical dataset and live values against the live assessment record.
7. Verify ECRI and MIRA/ARUI each use their own domain names, metrics, scoring and evidence.
8. Ensure sample reports are generated/served from the same canonical demo payload or an immutable version of it.

## Minimum end-to-end acceptance checklist

- [ ] Homepage clearly separates “Explore Sample” from “Start New Assessment” for ECRI and MIRA.
- [ ] Metropolitan Apex pages have a persistent synthetic/illustrative demo label.
- [ ] Sample overview, domain scores, intelligence, evidence examples and sample reports agree.
- [ ] New/live assessment begins with no demo institution data.
- [ ] “Withheld” in a live assessment explains why and what to do next.
- [ ] Pulse total and captured count are mathematically valid and engine-specific.
- [ ] Evidence requests name the expected document and show acceptable examples.
- [ ] Every domain Review button works for all 11 dimensions in both engines.
- [ ] Benchmark Scope link reaches a useful, correctly labelled destination.
- [ ] All five ECRI sample PDFs return the correct content and no 404; verify PDF content, not just HTTP 200.
- [ ] MIRA public name reads “MIRA — Institutional AI Resilience Index” where approved.
- [ ] ECRI remains “Employability & Career Readiness Index.”
- [ ] Build, lint, route tests and API tests pass in a clean environment.
- [ ] ECRI and MIRA regression tests show no cross-engine data or UI contamination.

## Required hand-back

Return only:
1. Small ZIP/patch of changed/new files.
2. `CHANGELOG_ECRI_ARUI_DEMO_FIXES.md` with each changed file and reason.
3. `TEST_RESULTS_ECRI_ARUI_DEMO_FIXES.md` with URLs, API checks, screenshots and test outputs.
4. Any database migration as a separate reviewed file with rollback instructions.

Do not return the whole repository and do not claim untested functionality is complete.
