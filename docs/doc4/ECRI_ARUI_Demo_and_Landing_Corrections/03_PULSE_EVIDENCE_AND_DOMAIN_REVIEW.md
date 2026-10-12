# Correction 03 — Pulse counts, evidence request language, and domain Review buttons

This file covers the specific workflow defects reported in the current screenshots.

## A. Pulse shows “66 of 21 signals captured”

### Relevant frontend files
- `university-insights-main/src/routes/ecri.pulse.tsx`
- `university-insights-main/src/routes/arui.pulse.tsx`
- `university-insights-main/src/routes/_workspace.pulse.tsx`
- `university-insights-main/src/routes/_workspace.tsx`
- `university-insights-main/src/api/hooks.ts`
- `university-insights-main/src/api/http.ts`
- `university-insights-main/src/api/mock/content.ts`
- `university-insights-main/src/api/mock/index.ts`

### Backend trace
Search under `arui-backend/src/` for `getScreening`, `screening`, `assessmentId`, response persistence, engine/product identity and progress/count calculations.

### Steps
1. Inspect the exact deployed route and the network response that supplies Pulse questions.
2. Confirm the assessment ID and engine are correct. ECRI must use ECRI prompts; MIRA/ARUI must use the approved AI-resilience prompts.
3. Identify the authoritative total from the approved question registry for the selected engine/cycle. Do not assume “21” is correct merely because the screenshot shows it.
4. Count unique valid prompt IDs answered for the current assessment, not duplicate rows or responses across sessions.
5. Enforce `0 <= captured <= total`.
6. Verify React Query keys and session context cannot reuse data across ECRI/MIRA or across institutions.
7. Test response save, refresh, next/previous, switching engines and opening a saved direct URL.

### Acceptance
- No screen can show more captured responses than the actual total.
- Question wording, prompt IDs, total and saved responses all belong to the same engine and assessment.

## B. Evidence asks for “Dated Operational Evidence for Employer Demand Coverage” without explaining the document

### Relevant frontend files
- `university-insights-main/src/routes/ecri.evidence.tsx`
- `university-insights-main/src/routes/arui.evidence.tsx`
- `university-insights-main/src/components/ari/evidence-card.tsx`
- `university-insights-main/src/api/mock/content.ts`
- `university-insights-main/src/api/mock/index.ts`
- `university-insights-main/src/api/hooks.ts`
- `university-insights-main/src/api/http.ts`

Trace the production backend evidence-request definitions under `arui-backend/src/` by searching for `evidenceRequests`, `evidence request`, `fulfilledByIds`, `fulfilsRequestIds`, `evidenceType`, and `assessmentId`.

### Required request format
Every request must clearly show:
1. **Document/record requested** — a specific name, not a generic “dated evidence” label.
2. **Why it is needed** — the claim/capability/metric it supports.
3. **Examples of acceptable documents** — examples that match the approved methodology.
4. **Period/date requirements** — where specified by the methodology.
5. **Approving authority/owner** — where relevant.
6. **Scope/minimum coverage** — if the methodology defines it.
7. **Confidentiality/redaction guidance** — where appropriate.
8. **Linked domain and metric/request ID**.
9. **If unavailable** — an honest “not currently available”/explanation path if supported by the methodology.

For example, where the approved requirement asks for a formal AI strategy, the request could say “Latest approved institutional AI strategy or roadmap, including the approval date, responsible owner and implementation priorities.” This is a wording example, not permission to add a new methodology requirement. Some institutions may not have a standalone AI strategy, so do not imply that an unrelated document is acceptable.

### Steps
1. Compare every request ID against the approved engine-specific evidence library.
2. Create a request-to-metric mapping sheet before editing labels.
3. Replace generic repeated titles with document-specific titles and examples.
4. Clearly distinguish ECRI employer/placement evidence from MIRA/ARUI AI-resilience evidence.
5. Ensure saved evidence actually stores the selected request IDs; remove any hard-coded default linkage.
6. A file upload must not itself certify evidence authenticity or automatically prove a metric.

### Acceptance
- An institutional uploader can understand what is being requested without asking the developer.
- ECRI has ECRI-specific requests; MIRA has MIRA-specific requests.
- Every request has a traceable methodology/metric mapping.

## C. 11 Dimensions Hub “Review” does not open the dimension

### Relevant frontend files
- `university-insights-main/src/routes/ecri.assessment.index.tsx`
- `university-insights-main/src/routes/ecri.assessment.$domain.tsx`
- `university-insights-main/src/routes/arui.assessment.index.tsx`
- `university-insights-main/src/routes/arui.assessment.$domain.tsx`
- `university-insights-main/src/engines/ecri/config.ts`
- `university-insights-main/src/engines/arui/config.ts`
- `university-insights-main/src/routeTree.gen.ts` (generated; inspect only, do not hand-edit)

### Steps
1. Reproduce by clicking Review for multiple domains and record the exact resulting URL.
2. Inspect the link/route parameters: ECRI domain IDs and MIRA/ARUI domain IDs must come from their own canonical engine configs.
3. Confirm the parameter matches the expected route format (for example `D01`) and that the detail route resolves the selected engine/domain.
4. Inspect loaders/hooks/API errors and browser console errors.
5. Ensure the route does not loop in a loading state when the domain data is absent; show a proper error/empty state with a retry or return link.
6. Verify the page shows the selected domain name, canonical metrics and valid assessment state.
7. Test all 11 domains in each engine, not just D01.

### Acceptance
- Every Review button opens the intended domain.
- No endless spinner or blank screen.
- Engine/domain identifiers remain isolated.
- Direct navigation and refresh work on a domain URL.
