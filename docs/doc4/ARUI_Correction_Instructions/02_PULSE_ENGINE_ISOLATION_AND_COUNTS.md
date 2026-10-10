# Correction 02 — ARUI Pulse question source, engine isolation and counts

## User-visible defect

The ARUI workspace shows a question about employer-demand intelligence / skill shifts. That is ECRI-style employability content, not the AI-resilience question set expected in ARUI. The screen also reports “66 of 21 signals captured,” which is impossible if the count means unique responses to 21 prompts.

**Do not fix this by editing the question text alone.** Trace the data flow and fix the source/context.

## Exact frontend files

Within `university-insights-main/`:

1. `src/routes/arui.pulse.tsx`
   - ARUI Pulse route. It reads `assessmentId` from route context and calls `queries.screening(assessmentId)`.
   - It displays the prompts and the count returned by the screening API.
2. `src/routes/ecri.pulse.tsx`
   - Compare only to establish the ECRI-specific flow. Do not copy ECRI prompts into ARUI.
3. `src/routes/_workspace.pulse.tsx`
   - Shared workspace Pulse route. Determine whether the deployed `/pulse` URL is using this shared route instead of `/arui/pulse`, and whether the engine context is correct.
4. `src/routes/_workspace.tsx`
   - Inspect how engine and `assessmentId` are resolved and passed to nested routes.
5. `src/components/ari/workspace-shell.tsx`
   - Inspect ARUI/ECRI route destinations and engine selection.
6. `src/api/hooks.ts`
   - Inspect `queries.screening()` and its query key. Ensure the query key cannot reuse cached ECRI screening data for ARUI or vice versa.
7. `src/api/http.ts`
   - Inspect `getScreening` and the actual API URL / request context.
8. `src/api/mock/index.ts`
   - Inspect `getScreening()` and the assessment/session lookup.
9. `src/api/mock/content.ts`
   - `screeningPrompts` is the mock screening set. Its ARUI wording is AI/institutional-readiness oriented. Do not replace it with ECRI employer-demand content.
10. Backend:
   - `arui-backend/src/modules/questions/routes.ts`
   - `arui-backend/src/engines/arui/index.ts`
   - `arui-backend/src/engines/ecri/index.ts`
   - Any assessment/session creation or retrieval module that resolves `assessmentId`, engine, product code, or question bank. Find these by searching for `getScreening`, `screening`, `assessmentId`, `productCode`, and engine discriminators.

## Step-by-step instructions

1. Reproduce the issue on the deployed site and record the exact URL. Confirm whether it is `/arui/pulse`, a shared `/pulse`, or another route.
2. Open browser developer tools → Network. Reload the Pulse page and inspect the screening request:
   - request URL and method;
   - assessment ID;
   - engine/product code in the request or session;
   - response `title`, prompt IDs, prompt text, and prompt count.
   Do not record passwords, cookies, tokens, or other secrets in the report.
3. Compare that response with the ARUI assessment/session record in the backend. Confirm that the assessment is explicitly bound to the ARUI engine and the correct institution.
4. Trace how the assessment ID was created and stored. Check whether a previously selected ECRI assessment ID is being reused in the ARUI workspace.
5. Check React Query cache keys in `src/api/hooks.ts`. The cache key must include enough identity to distinguish engine + assessment + resource. Do not allow ARUI and ECRI screening data to collide.
6. Check backend screening retrieval. The endpoint must validate that the assessment belongs to the requested engine and must select the corresponding approved prompt registry. Do not trust a frontend label alone.
7. Check duplicate responses and progress calculations. Count unique valid prompt IDs from the current assessment, not raw response rows across multiple assessments or repeated submissions. Enforce `0 <= captured <= total`.
8. Ensure the progress total is the actual number of approved ARUI screening prompts for that cycle. Do not hard-code 21 unless the approved ARUI methodology actually specifies 21. The current screenshot alone is not sufficient to establish the canonical total.
9. Ensure ARUI question labels, themes and early-signal copy are ARUI-specific. Ensure ECRI Pulse remains ECRI-specific.
10. Add regression tests with at least one ARUI assessment and one ECRI assessment, each having distinct prompt IDs and responses.
11. Deploy to staging and confirm the ARUI Pulse never displays ECRI question content, including after signing out/in, refreshing, switching engines, or opening a saved URL.

## Acceptance checks

- ARUI Pulse only displays the approved ARUI screening prompts for the current ARUI assessment.
- ECRI Pulse continues to display ECRI screening prompts.
- The prompt count and captured count are correct and captured never exceeds total.
- Switching between engines cannot show cached questions or responses from the other engine.
- The selected response persists to the same assessment and remains selected after refresh.
- Next/previous navigation, completion state and progress indicators agree with saved responses.
- Test evidence includes the API response shape and automated test results, with secrets redacted.
