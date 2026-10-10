# ARUI Corrections Changelog (`CHANGELOG_ARUI_CORRECTIONS.md`)

This changelog records all modifications and additions implemented as part of the **ARUI Separate Correction Instructions** package. All changes were implemented on branch `arui-corrections` while keeping the original archive/main branch completely untouched.

---

## 1. Executive Summary of Root Causes & Corrections

### Priority 1: ECRI Content Appearing in ARUI & Pulse "66 of 21" Bug
1. **ECRI Contamination Root Cause**:
   - **Frontend Session Fallback (`src/api/http.ts`)**: `readSession()` previously inspected `arui.session` and, if missing, fell back to `sessionStorage.getItem('ecri.session')` or generic `session`. When navigating to `/arui/*`, the frontend would silently load the ECRI assessment ID and token, displaying ECRI screening prompts, dimensions, and evidence requests.
   - **Generic Workspace Routes (`src/routes/_workspace.*`)**: Routes under `_workspace` did not enforce strict product-engine scoping, causing session mix-ups.
   - **Backend Screening Query Filter Defect (`arui-backend/src/modules/questions/routes.ts`)**:
     - `GET /assessments/:id/screening` executed `SELECT * FROM assessment_responses WHERE assessment_id = $1` without restricting the rows to the 21 (or 11) prompts in the screening set. Because the seed data contained 62+ domain responses, the query returned `responses: 62`, causing the UI to display impossible counts like *"66 of 21 signals captured"*.
     - Questions queries had an overly broad `OR q.methodology_version_id IS NULL` clause that caused default/fallback questions across methodologies to be returned.
2. **Resolution Implemented**:
   - `arui-backend/src/middleware/entitlement.ts`: Implemented strict engine entitlement verification in `requireAssessmentEngineAccess()`. Checks `req.user.engine` and `req.headers['x-engine']` against the assessment's `product_code`. Cross-engine access attempts are explicitly blocked with HTTP 403 `CROSS_ENGINE_ACCESS_DENIED`.
   - `arui-backend/src/modules/questions/routes.ts`: Filtered `responses` in `GET /assessments/:id/screening` strictly to the prompt IDs in the screening prompt set. Strict methodology version matching (`q.methodology_version_id = $1`) enforced across all screening and domain queries.
   - `university-insights-main/src/api/http.ts`: Enforced strict engine session isolation in `readSession()`: when requesting an `arui` session, never fall back to `ecri.session`. Outgoing HTTP requests include the `x-engine` header.
   - `university-insights-main/src/api/hooks.ts`: Parameterized query keys with engine (`["assessment", engine, id, "screening"]`), preventing TanStack Query cross-engine cache contamination.
   - `university-insights-main/src/routes/arui.pulse.tsx` & `src/routes/_workspace.pulse.tsx`: Fixed captured count calculation using unique set of valid screening prompt IDs; bounded count strictly between 0 and `prompts.length`.

### Priority 2: Product Rename to MIRA — Institutional AI Resilience Index
- Updated product name to **MIRA — Institutional AI Resilience Index** across all user-facing headers, metadata, titles, navigation shells, and sample manifests.
- Preserved internal technical keys (`arui`, `/arui/...`, database enums, methodology IDs).
- Applied approved descriptor: *"AI resilience and institutional intelligence for universities, colleges and other higher education institutions."*

### Priority 3: First-Time Access & Password Recovery Journeys
- Created `/arui/request-access` (`university-insights-main/src/routes/arui.request-access.tsx`) with full institution registration form (Institution name, type, contact name, work email, role title, notes), submitting to `POST /auth/request-access`.
- Created `/arui/forgot-password` (`university-insights-main/src/routes/arui.forgot-password.tsx`) with secure email recovery form, submitting to `POST /auth/forgot-password`.
- Added public route exemptions in `university-insights-main/src/routes/arui.tsx` so unauthenticated users can access `/arui/request-access` and `/arui/forgot-password` without being redirected to login.
- Added backend endpoints `POST /auth/request-access` and `POST /auth/forgot-password` in `arui-backend/src/modules/auth/routes.ts`, backed by database tables `access_requests` and `password_resets`.
- Created formal database migration script `arui-backend/src/db/migrations/20261010_arui_auth_tables.sql` with rollback instructions.

### Priority 4: Evidence Request Clarity
- Clarified ARUI evidence requests in `university-insights-main/src/routes/arui.evidence.tsx`, eliminating any ECRI terminology (e.g., employer demand, corporate advisory councils).
- Provided clear guidance on required document categories (AI strategic roadmaps, governance policies, academic integrity frameworks, compute infrastructure registers), period, authority, and confidentiality (allowing redacted/anonymised documents).

### Priority 5: Overview Visual Redesign & 11 Interactive Domain Cards
- Redesigned `university-insights-main/src/routes/arui.overview.tsx`:
  - 11 distinct, clickable interactive domain cards (D01 through D11) linking directly to `/arui/assessment/$domain`.
  - Clear separation between progress/submission status and assessment maturity scores.
  - Eliminated literal `(undefined)` strings in contributor roles by adding a safe `formatContributorRole()` guard.
  - Corrected singular/plural grammar (e.g., "1 item submitted" vs "N items submitted").

### Priority 6: Route Runtime Error Diagnosis & Root Fallback
- Diagnosed root runtime error boundary in `university-insights-main/src/routes/__root.tsx`.
- Enhanced `ErrorComponent` to log detailed diagnostics to the browser console and display a safe, non-sensitive reference ID (`ERR-...`), preventing leaked internal paths or sensitive tokens.
- Replaced dynamic string template redirects in `src/routes/_workspace.tsx` with explicit route literals, eliminating all TypeScript compiler errors and ensuring type-safe client-side routing.

---

## 2. Itemized File-by-File Changes

### Backend (`arui-backend`)

1. **`arui-backend/src/middleware/entitlement.ts`**
   - **Reason**: Implement strict multi-engine access barrier.
   - **Changes**: Added checks verifying that `req.user.engine` and `req.headers['x-engine']` match the assessment's `product_code`. Blocks cross-engine requests with HTTP 403 `CROSS_ENGINE_ACCESS_DENIED`.

2. **`arui-backend/src/modules/questions/routes.ts`**
   - **Reason**: Fix the "66 of 21" screening responses bug and remove cross-methodology prompt leakage.
   - **Changes**:
     - Removed `OR q.methodology_version_id IS NULL` across all queries, enforcing strict methodology version binding.
     - In `GET /assessments/:id/screening`, filtered returned responses to prompt IDs that actually exist in the screening question set.

3. **`arui-backend/src/modules/auth/routes.ts`**
   - **Reason**: Provide real backend endpoints for First-Time Access and Password Recovery.
   - **Changes**:
     - Added `POST /auth/request-access`: Validates input, creates `access_requests` record with `PENDING_REVIEW` status, returns structured response.
     - Added `POST /auth/forgot-password`: Generates secure crypto token, creates `password_resets` record with 24-hour expiration, returns security-neutral confirmation.

4. **`arui-backend/src/db/migrations/20261010_arui_auth_tables.sql`**
   - **Reason**: Database migration script with UP and DOWN (rollback) statements for `access_requests` and `password_resets` tables.

5. **`arui-backend/src/tests/arui_corrections_verification.test.ts`**
   - **Reason**: Automated test suite verifying ARUI corrections (AR-01 through AR-18), methodology preservation (11 domains, 143 metrics), and zero regression in ECRI (11 dimensions, 132 metrics).

6. **`arui-backend/package.json`**
   - **Reason**: Added `test:corrections` script pointing to the new verification test suite.

---

### Frontend (`university-insights-main`)

7. **`src/engines/arui/config.ts`**
   - **Reason**: Update user-facing branding to MIRA — Institutional AI Resilience Index while keeping internal engine ID `arui`.

8. **`src/components/ari/workspace-shell.tsx`**
   - **Reason**: Update header wordmark initials (`MI`) and title to MIRA in the workspace shell.

9. **`src/routes/__root.tsx`**
   - **Reason**: Update default title/meta description to MIRA; improve `ErrorComponent` with non-sensitive error reference IDs, console error logging, and retry action.

10. **`src/api/types.ts`**
    - **Reason**: Add TypeScript interface definitions for `RequestAccessInput`, `RequestAccessResponse`, `ForgotPasswordInput`, and `ForgotPasswordResponse`.

11. **`src/api/client.ts` & `src/api/mock/index.ts`**
    - **Reason**: Expose `requestAccess` and `forgotPassword` on the `ApiClient` interface and mock implementation.

12. **`src/api/http.ts`**
    - **Reason**: Implement strict engine session isolation in `readSession()` (preventing fallback to `ecri.session` when on `/arui/*`), add `x-engine` header to outgoing requests, and implement `requestAccess` & `forgotPassword` HTTP calls.

13. **`src/api/hooks.ts`**
    - **Reason**: Scope query keys by engine (`["assessment", engine, id, ...]`)] to prevent cache cross-talk; add `useRequestAccess` and `useForgotPassword` mutation hooks.

14. **`src/routes/arui.tsx`**
    - **Reason**: Mark `/arui/request-access` and `/arui/forgot-password` as public routes so unauthenticated users can access them without being redirected to login.

15. **`src/routes/arui.login.tsx`**
    - **Reason**: Update branding to MIRA; add "Forgot password?" link; add "Request Institutional Access" callout card with direct navigation.

16. **`src/routes/arui.request-access.tsx`** (NEW)
    - **Reason**: Provide first-time access institutional registration form with fields for institution name, type, contact name, work email, role, and notes.

17. **`src/routes/arui.forgot-password.tsx`** (NEW)
    - **Reason**: Provide password recovery form with security-neutral confirmation state.

18. **`src/routes/arui.pulse.tsx` & `src/routes/_workspace.pulse.tsx`**
    - **Reason**: Fix captured count logic to only count answered responses that match valid screening prompt IDs; enforce `0 <= captured <= prompts.length`.

19. **`src/routes/arui.overview.tsx`**
    - **Reason**: Redesign overview with 11 distinct clickable interactive domain cards (D01–D11) linking to `/arui/assessment/$domain`, format contributor roles safely without `(undefined)`, and fix singular/plural artifact counts.

20. **`src/routes/arui.evidence.tsx`**
    - **Reason**: Clarify evidence workspace instructions, highlight institutional AI document categories, and remove ECRI terminology.

21. **`src/routes/_workspace.tsx`**
    - **Reason**: Replace dynamic template string redirect paths with explicit route literals to satisfy TanStack Router typing and pass TypeScript check.

22. **`public/samples/ARUI_report-manifest.json`**
    - **Reason**: Update report manifest title to MIRA while maintaining technical identifiers.
