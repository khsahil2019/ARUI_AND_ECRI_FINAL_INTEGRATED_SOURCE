# Correction 04 — first-time access, sign-up/request access and password recovery

## Current behaviour observed in source

`src/routes/arui.login.tsx` implements an ARUI sign-in form and calls `useLogin()`. It does not display a sign-up/request-access link or password-recovery route. A first-time institutional user therefore has no clear route to begin.

## Exact files to inspect

Within `university-insights-main/`:

1. `src/routes/arui.login.tsx` — ARUI sign-in UI and submit behaviour.
2. `src/routes/ecri.login.tsx` — compare only to ensure ECRI is not changed by an ARUI-only UI change.
3. `src/api/hooks.ts` — login/session hooks and any registration/request-access hooks.
4. `src/api/client.ts` and `src/api/http.ts` — supported API contract and endpoints.
5. `src/api/mock/index.ts` — mock behaviour; do not mistake a mock success for real authentication.
6. Backend:
   - `arui-backend/src/middleware/auth.ts`
   - search `arui-backend/src` for login, invite, registration, password reset, institution creation, user creation and email verification routes/services.
7. `src/routeTree.gen.ts` is generated. Add route files according to the router's file-based convention and let the build regenerate this file; do not hand-edit it.

## Required user journey

The login page must offer clear choices:
- **Sign in** for an existing authorised user.
- **Request institutional access** for a new institution or authorised institutional representative.
- **Forgot password** for an existing account.

The request-access form should ask only for information needed to review a request, for example institution name/type, institutional email, applicant role, and a short reason/contact detail. The institution type must support universities, colleges and other higher education institutions.

The system should show a clear pending-review state after submission. Do not automatically grant access merely because a form was submitted.

## Step-by-step instructions

1. Inspect the backend and determine whether institutional registration, invitation, email verification and password reset already exist.
2. If supported, wire the UI to the real endpoints and document the API contract.
3. If not supported, implement the backend workflow and secure storage/validation before adding a front-end form. A front-end-only “Sign up” link is not a working feature.
4. Add dedicated route(s), following the current TanStack file-based routing convention, such as `src/routes/arui.request-access.tsx` and `src/routes/arui.forgot-password.tsx`, if that matches the existing API architecture.
5. Add visible links to these routes from `src/routes/arui.login.tsx`.
6. Validate institutional email format, required fields, rate-limit repeated submissions, and avoid revealing whether an email address already has an account.
7. Ensure request-access does not create an unrestricted assessor/admin account. Define approval and role assignment on the backend.
8. Add success, pending, validation and failure states. Provide accessible labels and keyboard navigation.
9. Add route tests and API tests; verify email delivery or the documented fallback in the target deployment.
10. ECRI login must remain unchanged unless the product owner explicitly approves a shared access flow.

## Acceptance checks

- A first-time institution can find and submit a request for access.
- Submission produces a clear pending-review or success state.
- Existing users can sign in normally.
- Password recovery works end-to-end if exposed; otherwise do not display a dead link.
- No self-service route grants privileged access without approval.
- ECRI login and authentication remain unaffected.
