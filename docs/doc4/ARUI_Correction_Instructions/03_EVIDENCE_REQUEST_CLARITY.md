# Correction 03 — ARUI evidence requests must tell people what to upload

## Problem

The evidence screen displays requests that are too generic or repetitive. The uploader cannot reliably tell what document is expected, what period it should cover, who should have approved it, or what part of the assessment it supports.

The screenshot showing “Employer Demand Coverage” and a corporate advisory council document appears to contain ECRI employability content inside the ARUI experience. Treat that as an engine-isolation defect as well as a wording defect.

## Exact files

Within `university-insights-main/`:

1. `src/routes/arui.evidence.tsx`
   - Evidence screen and the request list/form rendering.
2. `src/components/ari/evidence-card.tsx`
   - Existing evidence-item card and any status/mapping labels.
3. `src/components/ari/form-field.tsx`
   - Field labels/hints only if shared form components need a clarity improvement; do not make ARUI-only wording leak into ECRI.
4. `src/api/mock/content.ts`
   - Canonical mock `evidenceRequests`, `evidenceTypes`, `evidenceScopes`, and the `E()` helper.
5. `src/api/mock/index.ts`
   - Evidence view/request mapping and `fulfilledByIds` calculation.
6. `src/api/hooks.ts` and `src/api/http.ts`
   - Evidence retrieval and creation payload.
7. Backend evidence-request and assessment modules:
   - Search `arui-backend/src` for `evidence request`, `evidenceRequests`, `fulfilledByIds`, `fulfilsRequestIds`, `evidenceType`, and `assessmentId`.
   - Confirm whether production is using backend methodology definitions or the frontend mock definitions.
8. Approved ARUI methodology/workbooks:
   - Use the canonical source already included in the repository. Do not invent requirements to fill gaps.

## Required content structure for every evidence request

Each request should have the following fields, sourced from the approved methodology wherever available:

- **Plain-language title:** the specific record/document being requested.
- **Why it is needed:** which capability/metric or claim it helps assess.
- **What to provide:** one or more concrete examples of acceptable evidence.
- **Period:** required date range or “most recent available” where the methodology allows it.
- **Authority/status:** approval, owner, issuer or sign-off expected, if relevant.
- **Minimum coverage:** quantity/scope required, without asking for excessive paperwork.
- **Confidentiality guidance:** allow redacted or anonymised copies where appropriate and permitted.
- **Linked requirement(s):** metric/request IDs it supports.
- **Alternatives / not applicable:** what the institution should do if the record does not exist, only where the methodology permits it.

Do not make “dated operational evidence” the user-facing title. Date is a metadata/validity requirement, not a description of the document itself.

## Illustrative wording pattern — do not treat as a new methodology requirement

Weak: “Dated Operational Evidence for AI Direction.”

Clearer, if the approved requirement calls for it:
- **Document requested:** Approved institutional AI strategy / AI roadmap.
- **Please provide:** The latest approved version, including the approval date and the section identifying institutional priorities and responsible owners.
- **If not available:** Select “Not currently available” and briefly explain; do not upload an unrelated document just to satisfy the request.
- **Supports:** Show the exact ARUI domain and metric/request IDs from the canonical mapping.

This example is a wording pattern only. The developer must map each real request to the approved ARUI methodology and must not assume every institution has a standalone AI strategy.

## Step-by-step instructions

1. Inspect the live evidence API response and determine which engine's request registry it returns. Confirm ARUI requests are not ECRI requests.
2. Compare all request IDs, domain codes and linked metrics against the canonical ARUI evidence requirements. Flag any missing, duplicate, ECRI-labelled or untraceable requests.
3. Create a field-by-field wording/mapping table for every ARUI evidence request before changing the UI. The table must show: current ID, current title, approved requirement/source, revised title, examples, period/authority, linked metric IDs, and whether the wording is approved or needs methodology-owner confirmation.
4. Rewrite ambiguous titles and help text using the actual approved requirement. Keep IDs stable unless a documented migration is required.
5. Group requests by ARUI domain or assessment stage, with open/fulfilled status and a short explanation of what is outstanding.
6. In the upload form, clearly distinguish file upload, public/internal link, and description-only record. Label required and optional fields explicitly.
7. Keep the evidence form's “Responds to” checkboxes readable. Show domain + metric/request label; do not show opaque IDs alone.
8. Validate that selecting an evidence request actually stores the selected request IDs and that the saved evidence item appears as fulfilling the correct requests. Remove any hard-coded or default request linkage.
9. Explain that one item may support multiple metrics only when the assessor reviews and confirms the mapping; do not automatically treat upload as proof.
10. Test PDF, DOC/DOCX, XLS/XLSX and accepted file types/size against the actual backend validation. Keep UI and API limits consistent.

## Acceptance checks

- ARUI Evidence shows ARUI-only requests with clear document names and instructions.
- No ECRI-specific terms such as employer demand, placements or corporate advisory council appear in ARUI unless an approved ARUI requirement explicitly references them.
- Each request maps to a canonical ARUI requirement and has a stable ID.
- A user can understand what to upload without asking the developer.
- Uploading an item does not automatically certify its authenticity or prove a metric.
- Request fulfilment is based on stored links and review status, not on the mere existence of an uploaded file.
- Evidence can be linked to multiple requirements without duplicate uploads, with the mapping visible and auditable.
