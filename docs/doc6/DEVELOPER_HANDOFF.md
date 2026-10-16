# ARUI/IAR + ECRI — Complete Evidence Collection Patch (Version 3)

## Objective
Provide one consolidated evidence-collection stage for each assessment engine. Preserve existing scoring/methodology, show the full methodology-version evidence request set rather than a 12-item sample, explain requirements, let institutions search/filter the list, and surface coverage gaps before submission.

## Which patch should be used?
Choose exactly one:

- **If the developer has the original source and has not applied Version 2:** apply `FULL_PATCH_FROM_ORIGINAL.diff`. This includes the Version 2 report/orientation/transformation changes plus this evidence-collection update.
- **If Version 2 is already applied:** apply `INCREMENTAL_AFTER_V2.diff` only.

Do not apply both patches. Do not apply the full patch on top of Version 2; it is based on the original source archive.

## What this patch changes

1. Removes the backend truncation `requests.slice(0, 12)`. The UI receives the complete evidence requirement set for the assessment's methodology version.
2. Adds a search field and domain filter to both `arui.evidence.tsx` and `ecri.evidence.tsx`. All requests remain part of the same evidence workspace; filters only change what is visible, not what is requested.
3. Adds a coverage audit comparing canonical metrics with questionnaire `metric_link` values and explicit `evidence_requirements.metric_link` values.
4. Adds a clearly labelled fallback evidence request for each canonical metric that lacks an exact explicit evidence requirement. Fallback requests are visible in the same list and are flagged **Coverage fallback — review**. Their wording uses the metric's `what_measured`/explanation fields and is a safety net, not a replacement for expert-approved metric-specific evidence guidance.
5. Shows mapping counts and warnings when question-to-metric mappings are missing. This exposes data-quality gaps rather than hiding them.
6. Fixes evidence mapping: selected requests map to canonical metric codes (`metricLink`), not domain display names. This makes stored `evidence_metric_links` align with the metrics being requested.
7. Stops fabricated request links (`['req-01']`). A request is marked fulfilled only when evidence is accepted/reviewed/verified and linked to the exact canonical metric. A draft or merely selected item does not count as fulfilled.
8. Adds `test:evidence-collection-patch` static regression checks.

## Files in the patch

- `arui-backend/src/modules/evidence/routes.ts`
- `arui-backend/package.json`
- `arui-backend/src/tests/evidence_collection_patch_static.test.mjs`
- `university-insights-main/src/api/types.ts`
- `university-insights-main/src/routes/arui.evidence.tsx`
- `university-insights-main/src/routes/ecri.evidence.tsx`
- Full patch additionally includes Version 2 orientation, reports, transformation and continuity files.

## Apply and test

1. Back up the current source and database; use a branch or staging copy.
2. From the repository root, use the appropriate patch above:

```bash
git apply --check FULL_PATCH_FROM_ORIGINAL.diff
git apply FULL_PATCH_FROM_ORIGINAL.diff
```

Or, when Version 2 is already applied:

```bash
git apply --check INCREMENTAL_AFTER_V2.diff
git apply INCREMENTAL_AFTER_V2.diff
```

3. Run the static evidence checks from `arui-backend`:

```bash
node src/tests/evidence_collection_patch_static.test.mjs
node src/tests/iar_index_patch_static.test.mjs
```

Or run `npm run test:evidence-collection-patch` for the first test.

4. Run the full backend build and relevant ARUI/ECRI tests in the developer's normal dependency environment:

```bash
npm run build
npm run test:ecri
npm run test:isolation
```

5. Install frontend dependencies using the lockfile, then run the frontend production build. Allow the TanStack route-tree generator to register the new Version 2 routes.
6. Apply any required migrations on staging, then test with real ARUI/IAR and ECRI assessment IDs. This evidence-collection patch itself adds no database migration.
7. Verify the following manually in both engines:
   - The count returned by the API equals the full request list, not 12.
   - Search and domain filter work; clearing filters reveals all requests.
   - The checkbox/circle and `Provide Artifact` selection show the checked state and can be toggled off.
   - Adding an evidence item with selected requests stores canonical metric codes in `evidence_metric_links`.
   - A draft item does not mark a request fulfilled; accepted/reviewed evidence only fulfils the exact linked metric.
   - Coverage counts agree with the canonical metrics and question/evidence mappings in the database.
   - Missing questionnaire mappings and generated fallback requests are reviewed and resolved before production release.
   - One uploaded artifact can support multiple selected metrics where appropriate, without implying it proves unrelated claims.

## Important limitations

- The patch can expose missing mappings and provide fallback requests, but it cannot determine by itself whether every fallback's evidence examples are methodologically sufficient. The generated fallback rows must be reviewed by the methodology owner.
- The coverage audit checks direct `metric_link` mappings. If the methodology intentionally maps questions/evidence through a many-to-many crosswalk or aliases, the canonical crosswalk must be incorporated before interpreting a mismatch as a real coverage gap.
- Static tests and syntax transpilation are not a substitute for full dependency builds, database-backed integration tests, or browser testing. Do not deploy until those pass.
- Existing `coreTarget` 8–12 remains a progress indicator, not a cap on evidence requests. The full request list may be longer; institutions can reuse an artifact across relevant metrics.
