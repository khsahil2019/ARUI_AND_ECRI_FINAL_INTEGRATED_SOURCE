# Correction 01 — ARUI product name and institutional scope

## Naming recommendation

Use **MIRA — Institutional AI Resilience Index** as the public-facing product name, with the descriptor:

**AI resilience and institutional intelligence for universities, colleges and other higher education institutions.**

This avoids limiting the product to universities and aligns the product with the wider MIRA assessment-engine brand. “MIRA” is the product/engine brand; “Institutional AI Resilience Index” describes this particular assessment. The name is a recommendation for implementation; the owner should approve the final public wording before production release.

Do not use “AI Resilient University Index” as the product's public expansion after the rename is approved. Do not imply that the index is only for universities.

## Scope of change

This is a **display-name and terminology migration**, not a methodology rewrite.

- Keep the 11-domain / 143-metric ARUI methodology unchanged.
- Keep internal route paths such as `/arui/...`, internal engine keys such as `arui`, API contracts, database enum values, and migration identifiers unchanged during this first correction cycle unless a separately reviewed migration is required. This avoids breaking existing sessions, URLs, data, or integrations.
- Change user-facing display strings and public-facing report/metadata labels after approval.
- Where a label has to retain “ARUI” for internal technical compatibility, make that label clearly technical and not the public product name.
- Never change ECRI wording as part of this task, other than correcting a proven shared-component leak.

## Files to inspect and update

Inside `university-insights-main/`:

1. `src/engines/arui/config.ts`
   - Update public `title` / `shortTitle` / descriptor if these are used for display.
   - Keep internal product/engine code `arui` unchanged.
2. `src/components/ari/workspace-shell.tsx`
   - Update the ARUI `engineConfig` title, wordmark and visible navigation/header labels.
3. `src/routes/__root.tsx`
   - Update page title, description, author and Open Graph metadata to describe MIRA / Institutional AI Resilience Index and higher education institutions broadly.
4. `src/routes/arui.login.tsx`
   - Update the page title, badge, heading, explanatory text and footer product name.
5. `src/routes/arui.overview.tsx`
   - Update the engine label, assessment record and visible methodology/product descriptors.
6. `src/routes/arui.pulse.tsx`, `src/routes/arui.evidence.tsx`, `src/routes/arui.orientation.tsx`, `src/routes/arui.profile.tsx`, `src/routes/arui.assessment.index.tsx`, `src/routes/arui.assessment.$domain.tsx`, `src/routes/arui.intelligence.tsx`
   - Update user-facing page titles and headings where the old expansion is displayed.
7. `src/routes/arui.sample*.tsx` and `public/samples/`
   - Update sample-page display labels, sample HTML, manifests and links, while preserving clearly marked synthetic/illustrative status.
8. `src/styles.css`
   - Update the design-system comment/name only if appropriate; this is not a visual fix by itself.
9. Report/document generators and public documents:
   - `university-insights-main/docs/samples/report_sample_generator.py`
   - `university-insights-main/docs/samples/report-payload.sample.json`
   - `university-insights-main/public/samples/ARUI_report-manifest.json`
   - `arui-backend/scripts/generate_executive_pdf.mjs`
   - `arui-backend/scripts/generate_pdf_report.mjs`
   - Other ARUI report templates found by searching the exact old phrase.
10. Root handoff and sample documents containing the old expansion should be reviewed, but do not rewrite historical audit records or client acceptance records without the owner's approval. Mark historical artefacts as historical where appropriate rather than silently changing signed/accepted records.

## Safe search procedure

From the repository root, search the old public phrase and variations:

```bash
grep -RInE "AI Resilient University|AI-Resilient University|AI Resilience assessment for universities" university-insights-main arui-backend \
  --exclude-dir=node_modules --exclude='*.lock' --exclude='.env'
```

Classify each match as:
- public display copy — update;
- internal code identifier / route / database key — preserve in this first pass;
- historical audit/acceptance artefact — review before changing;
- methodology source — do not change unless the approved methodology owner instructs it.

Do not perform an indiscriminate global replacement of `ARUI` with `MIRA`. Internal identifiers and stored records must remain compatible.

## Acceptance checks

- Every public ARUI-facing page identifies the product as MIRA — Institutional AI Resilience Index, after owner approval.
- The descriptor explicitly includes universities, colleges and other higher education institutions.
- No public-facing page implies that only universities are eligible.
- Existing `/arui/...` URLs, login sessions, assessment records and API calls continue to work.
- The ECRI login, title, wording and route are unchanged.
- Sample reports and PDFs use the same approved name and continue to say “synthetic/illustrative” where applicable.
